/**
 * AIO pump heads without a screen, built from measurements of the makers' pictures and drawings (docs/AIO_LOOKS.md):
 * the real outline and height, the face, what is printed on it, and which parts light up. Which catalogue coolers use
 * which design is in pumpLookList.ts.
 *
 * Same frame as pumpStyles.ts: x towards the front of the case, y up, z off the CPU towards the glass, in mm, origin on
 * the CPU's top face at the middle of the socket.
 */
import * as THREE from 'three';

import { RAD, band, block, hueStrip, plate, shapeOf, turned, type P } from './fanKit';
import { arctic, beQuiet, corsair, deepcool, printTexture, thermalrightBlocks, word, type Draw } from './fanMarks';
import { merge } from './fanModel';
import type { MeasuredPumpId } from './pumpLookList';
import type { PumpRegistry, StyledPump } from './pumpStyles';

type Mat = 'body' | 'cap' | 'plate' | 'black' | 'gloss' | 'foot' | 'silver' | 'copper' | 'rib';
type Paint = THREE.MeshStandardMaterialParameters;
/** Hue (in turns) at a point of the head. */
type Hue = (x: number, y: number, z: number) => number;

const wheel: Hue = (x, y) => Math.atan2(y, x) / (Math.PI * 2);
const across = (span: number): Hue => (x) => x / span;

/** Collects the head's pieces by material, and its lit pieces with their own hue and brightness. */
class Head {
  readonly parts = new Map<Mat, THREE.BufferGeometry[]>();
  readonly lights: Record<'full' | 'soft', THREE.BufferGeometry[]> = { full: [], soft: [] };
  readonly prints: { key: string; w: number; h: number; draw: Draw; at: [number, number, number]; glow: boolean }[] = [];
  /** Middle of the tube fittings' height, and how far the block's faces are from the middle there. */
  tube: { z: number; face: [number, number] } = { z: 20, face: [30, 30] };
  readonly paint: Partial<Record<Mat, Paint>> = {};
  constructor(
    readonly w: number,
    readonly d: number,
    readonly h: number,
    readonly white: boolean,
  ) {}
  put(m: Mat, ...g: THREE.BufferGeometry[]) {
    this.parts.set(m, [...(this.parts.get(m) ?? []), ...g]);
  }
  /** A lit piece: `dim` 1 is full brightness, `soft` the paler light of frosted plastic. */
  light(g: THREE.BufferGeometry, hue: Hue = wheel, dim = 1, soft = false) {
    const n = g.index ? g.toNonIndexed() : g;
    const p = n.getAttribute('position');
    const uv = new Float32Array(p.count * 2);
    const col = new Float32Array(p.count * 3).fill(dim);
    for (let i = 0; i < p.count; i += 3) {
      const u = [0, 1, 2].map((j) => hue(p.getX(i + j), p.getY(i + j), p.getZ(i + j)));
      // A triangle across the wheel's seam would run through every hue: keep its corners within half a turn.
      for (let j = 0; j < 3; j++) uv[(i + j) * 2] = u[j]! - Math.round(u[j]! - u[0]!);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', p);
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.lights[soft ? 'soft' : 'full'].push(out);
  }
  /** Print w x h mm at (x, y), flat on height z. */
  print(key: string, w: number, h: number, draw: Draw, x: number, y: number, z: number, glow = false) {
    this.prints.push({ key, w, h, draw, at: [x, y, z], glow });
  }
}

// ---------- shapes ----------

/** A rectangle w x d with corners rounded r, as points (always the same number, so two can be joined by `loft`). */
function rrectPts(w: number, d: number, r: number, n = 8): P[] {
  const out: P[] = [];
  const x = w / 2 - r;
  const y = d / 2 - r;
  for (const [cx, cy, a0] of [[x, y, 0], [-x, y, 90], [-x, -y, 180], [x, -y, 270]] as const)
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (i / n) * 90) * RAD;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  return out;
}
const circle = (r: number, n = 64): P[] => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), r * Math.sin((i / n) * Math.PI * 2)]);
const chamfered = (w: number, d: number, c: number): P[] => [[w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c], [-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c]];
const move = (pts: P[], x: number, y: number): P[] => pts.map(([a, b]) => [a + x, b + y]);

/**
 * The wall between two closed outlines with the same number of points, at heights za and zb: shaded round where the
 * outline curves, with a crisp edge at its corners.
 */
function loft(a: P[], za: number, b: P[], zb: number): THREE.BufferGeometry {
  const n = a.length;
  const faces = a.map((p, i) => {
    const q = a[(i + 1) % n]!;
    const [e, f] = Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-6 ? [p, q] : [b[i]!, b[(i + 1) % n]!];
    const along = new THREE.Vector3(f[0] - e[0], f[1] - e[1], 0);
    const up = new THREE.Vector3((b[i]![0] + b[(i + 1) % n]![0] - p[0] - q[0]) / 2, (b[i]![1] + b[(i + 1) % n]![1] - p[1] - q[1]) / 2, zb - za);
    return along.cross(up).normalize();
  });
  const corner = (i: number, own: number) => {
    const [p, q] = [faces[(i + n - 1) % n]!, faces[i % n]!];
    return p.dot(q) > 0.9 ? p.clone().add(q).normalize() : faces[own]!;
  };
  const pos: number[] = [];
  const nor: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [ni, nj] = [corner(i, i), corner(i + 1, i)];
    for (const [p, z, m] of [[a[i]!, za, ni], [a[j]!, za, nj], [b[i]!, zb, ni], [a[j]!, za, nj], [b[j]!, zb, nj], [b[i]!, zb, ni]] as const) {
      pos.push(p[0], p[1], z);
      nor.push(m.x, m.y, m.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
/** A flat face of this outline at height z. */
const face = (pts: P[], z: number) => new THREE.ShapeGeometry(shapeOf(pts)).translate(0, 0, z);
/** A solid through these outlines, from the lowest to the closed top. */
const solid = (...levels: [P[], number][]): THREE.BufferGeometry[] => {
  const top = levels[levels.length - 1]!;
  return [...levels.slice(1).map(([p, z], i) => loft(levels[i]![0], levels[i]![1], p, z)), face(...top)];
};
/** The part of a convex outline between x·n = lo and hi (n at 45 degrees: along (1, s)/√2). */
function slice(pts: P[], s: 1 | -1, lo: number, hi: number): P[] {
  const at = ([x, y]: P) => (x + s * y) * Math.SQRT1_2;
  const cut = (poly: P[], keep: (p: P) => number): P[] => {
    const out: P[] = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length]!;
      const [a, b] = [keep(p), keep(q)];
      if (a >= 0) out.push(p);
      if (a >= 0 !== b >= 0) out.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
    });
    return out;
  };
  return cut(cut(pts, (p) => at(p) - lo), (p) => hi - at(p));
}

/**
 * An infinity mirror as a real well: lit rings, each deeper, smaller and dimmer than the last, on black walls. `ring`
 * gives the outline drawn in by so many mm.
 */
function mirror(k: Head, ring: (inset: number) => P[], z: number, o: { n: number; step: number; shrink: number; w: number; hue?: Hue; fade?: number; floor?: boolean }) {
  for (let i = 0; i < o.n; i++) {
    const a = i * (o.shrink + o.w);
    const zi = z - i * o.step;
    k.light(loft(ring(a), zi, ring(a + o.w), zi - 0.5), o.hue, (o.fade ?? 0.76) ** i);
    k.put('gloss', loft(ring(a + o.w), zi - 0.5, ring(a + o.w + o.shrink), zi - o.step));
  }
  if (o.floor !== false) k.put('gloss', face(ring(o.n * (o.shrink + o.w)), z - o.n * o.step));
}

/** The copper cold plate and the block it is screwed to. */
const coldPlate = (k: Head, s: number, z: number) => {
  k.put('copper', ...solid([rrectPts(s, s, 5), 0], [rrectPts(s, s, 5), 1.6]));
  k.put('foot', ...solid([rrectPts(s + 3, s + 3, 6), 1.6], [rrectPts(s + 3, s + 3, 6), z]));
};
/** A mounting tab with its sprung screw at the top and bottom of the head. */
const tabs = (k: Head, m: Mat, screw: Mat, w: number, from: number, to: number, z: number) => {
  for (const s of [1, -1]) {
    const pts = rrectPts(w, to - from, 2.4, 4).map(([x, y]) => [x, s * ((from + to) / 2 + y)] as P);
    k.put(m, ...solid([pts, z], [pts, z + 2.4]));
    const y = s * (to - 6.5);
    k.put(screw, turned([[4.4, z + 2], [4.4, z + 4.6], [3.8, z + 5.2], [0.01, z + 5.2]], 24).translate(0, y, 0));
    for (const [a, b] of [[5.4, 1], [1, 5.4]] as const) k.put('black', new THREE.BoxGeometry(a, b, 0.2).translate(0, y, z + 5.25));
  }
};

// ---------- the designs ----------

const BODY: Record<'black' | 'white', Paint> = { black: { color: '#151618', roughness: 0.52, metalness: 0.12 }, white: { color: '#dfe1e4', roughness: 0.5, metalness: 0.02 } };
const CYAN = '#25e2dc';

/** Corsair's shell: a rounded square cap over a stepped body, a round plate with a fine three-armed pattern on it. */
function corsairHead(k: Head, lit: boolean) {
  const { h } = k;
  const cap = (i: number) => rrectPts(k.w - i, k.d - i, 24 - i / 2);
  const z = h - 26;
  k.put('body', ...solid([rrectPts(66, 66, 17), 8], [rrectPts(66, 66, 17), h - 45], [rrectPts(68, 68, 18), h - 44], [cap(0), h - 38], [cap(0), z]));
  coldPlate(k, 50, 8);
  if (lit) {
    // The frosted band runs all the way round between the black top and the body.
    k.light(loft(cap(1), z, cap(1), h - 2), wheel, 1, true);
    k.put('cap', ...solid([cap(0), h - 2], [cap(0), h - 1.2], [cap(1.8), h - 0.4]));
  } else k.put('cap', ...solid([cap(0.6), z], [cap(0.6), z + 0.5], [cap(0), z + 0.5], [cap(0), h - 4], [cap(1.6), h - 1.9], [cap(5), h - 0.7], [cap(9), h - 0.4]));
  k.put('black', turned([[34, h - 0.36], [33.2, h - 0.36]]));
  k.put('plate', turned([[33.2, h - 0.35], [33, h - 0.1], [0.01, h - 0.1]]));
  // Rings of small three-armed stars, growing outwards.
  const stars: P[][] = [];
  const N = 46;
  for (let r = 14.8, i = 0; r < 31.6; i++) {
    const s = (r * Math.PI * 2) / N;
    for (let j = 0; j < N; j++) {
      const a = ((j + (i % 2) / 2) / N) * Math.PI * 2;
      const [x, y] = [r * Math.cos(a), r * Math.sin(a)];
      for (const t of [0, 120, 240]) {
        const b = a + (t + 30) * RAD;
        stars.push(band([[x, y], [x + s * 0.5 * Math.cos(b), y + s * 0.5 * Math.sin(b)]], Math.max(0.22, s * 0.16)));
      }
    }
    r += s * 0.86;
  }
  const pattern = stars.map((p) => face(p, h - 0.04));
  if (lit) k.light(merge(pattern), wheel, 0.85, true);
  else k.put('black', ...pattern);
  const w = lit ? 16 : 13;
  k.print(`corsair ${lit}`, w + 1, w + 1, corsair(w, lit ? '#f2f3f5' : '#3c3d40'), 0, 0, h, lit);
  k.tube = { z: Math.max(18, h - 48), face: [33, 33] };
}

function galahad(k: Head, performance: boolean) {
  const { h } = k;
  const line = h - 21;
  // Brushed metal ring with a polished edge, on both colours.
  k.put('silver', turned([[36.8, line], [37, line + 0.6], [37, h - 1.2], [36, h], [31, h - 0.4], [30, h - 1.6]]));
  k.light(turned([[36.2, line - 1.5], [36.2, line]]));
  if (performance) {
    const oct = (w: number, c: number) => chamfered(w, w, c);
    k.put('body', ...solid([oct(68, 15), 4], [oct(72, 15), 7], [oct(72, 15), line - 11], [oct(64, 17), line - 5]));
    k.put('body', turned([[35.4, line - 12], [35.4, line - 1.5]]));
  } else {
    k.put('body', turned([[34.4, 9], [35.4, line - 8], [35.4, line - 1.5]]));
    const s = rrectPts(67, 67, 14);
    k.put('body', ...solid([rrectPts(66, 66, 14), 6], [s, 6.6], [s, 12], [rrectPts(64, 64, 14), 13.5]));
  }
  k.put('foot', ...solid([rrectPts(60, 60, 9), 0], [rrectPts(62, 62, 10), 1], [rrectPts(62, 62, 10), 6]));
  // The Duo-Infinity cap: one mirror between the ring and a lit circle, a second one inside that circle.
  mirror(k, (i) => circle(29.8 - i), h - 2, { n: 6, step: 4.6, shrink: 0.7, w: 0.9, floor: false });
  k.put('gloss', turned([[20.4, h - 30], [19.6, h - 5]]), turned([[20.6, h - 30], [0.01, h - 30]]));
  const inner: Hue = (x, y) => wheel(x, y, 0) + 0.45;
  mirror(k, (i) => circle(19.6 - i), h - 4.4, { n: 6, step: 3.8, shrink: 0.8, w: 0.8, hue: inner });
  k.print('lian li', 25, 6, word('LIAN LI', 24, 0, '#ffffff', 'italic 800', 1), 0, 0, h - 3.6, true);
  k.tube = { z: 22, face: performance ? [36, 36] : [34.8, 34.8] };
}

function liquidFreezer(k: Head, o: { ink: string; lit?: boolean }) {
  const { h } = k;
  // The cap: flat rim, a wider band below it.
  k.put('body', turned([[39.4, h - 9], [39.4, h - 0.4], [39.9, h], [44, h], [44.7, h - 0.7], [44.7, h - 12.5], [45.5, h - 13], [45.5, h - 25.4], [45, h - 26], [36, h - 26]]));
  k.put('black', turned([[39.4, h - 9], [0.01, h - 9]]));
  k.put('body', turned([[21.5, h - 9], [21.5, h - 0.5], [21, h], [0.01, h]]));
  // 27 fixed vanes, tilted like a turbine's: these are what glows on the A-RGB version.
  const vanes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 27; i++) {
    const a0 = (i / 27) * Math.PI * 2;
    const a1 = a0 + ((0.82 / 27) * Math.PI * 2);
    const q = (r: number, a: number): P => [r * Math.cos(a), r * Math.sin(a)];
    const lo = h - 6;
    const hi = h - 1;
    const pos: number[] = [];
    const quad = (...v: [P, number][]) => {
      for (const n of [0, 1, 2, 0, 2, 3]) pos.push(v[n]![0][0], v[n]![0][1], v[n]![1]);
    };
    quad([q(21.4, a0), lo], [q(38.8, a0), lo], [q(38.8, a1), hi], [q(21.4, a1), hi]);
    quad([q(21.4, a1), hi], [q(38.8, a1), hi], [q(38.8, a1), lo - 1], [q(21.4, a1), lo - 1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    if (o.lit) {
      // The sloped face glows; the edge between two vanes is darker.
      const p = pos.slice(0, 18);
      const f = new THREE.BufferGeometry();
      f.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      k.light(f, wheel, 0.95, true);
      const e = new THREE.BufferGeometry();
      e.setAttribute('position', new THREE.Float32BufferAttribute(pos.slice(18), 3));
      k.light(e, wheel, 0.4);
    } else vanes.push(g);
  }
  if (vanes.length) k.put('rib', ...vanes);
  // Below the cap an open cage of curved ribs round the pump, narrowing to the cold plate.
  k.put('black', turned([[27, 7], [29, h - 26]]));
  for (let i = 0; i < 14; i++) {
    const rib = plate([[25, 6], [30, 6], [34, 10], [39, 24], [44.2, h - 26], [25, h - 26]], -1.3, 1.3, 0.3);
    rib.rotateX(Math.PI / 2).rotateZ((i / 14) * Math.PI * 2);
    k.put('body', rib);
  }
  k.put('foot', ...solid([rrectPts(44, 44, 4), 1.6], [rrectPts(52, 52, 8), 7]));
  k.put('copper', ...solid([rrectPts(40, 40, 3), 0], [rrectPts(40, 40, 3), 1.6]));
  k.print(`arctic pump ${o.ink}`, 20, 20, arctic(18, o.ink), 0, 0, h + 0.05);
  k.tube = { z: 26, face: [42, 42] };
}

function pureLoop(k: Head, lit: boolean) {
  const { h } = k;
  // The bracket: a tall hexagon, open between the cap and its points, with a screw near each point.
  const half: P[] = [[33.2, 0], [33.2, 25], [31.5, 29.5], [8.5, 43], [4.5, 44.9], [0, 45.7], [-4.5, 44.9], [-8.5, 43], [-31.5, 29.5], [-33.2, 25], [-33.2, 0]];
  const s = shapeOf([...half, ...half.slice(1, -1).map(([x, y]) => [-x, -y] as P)]);
  for (const f of [1, -1]) s.holes.push(new THREE.Path(([[-17, 33], [17, 33], [6, 38.6], [-6, 38.6]] as P[]).map(([x, y]) => new THREE.Vector2(x * f, y * f))));
  k.put('foot', block(s, h - 20, h - 9, 12, 1));
  for (const f of [1, -1]) k.put('cap', turned([[3.8, h - 9.2], [3.8, h - 8], [0.01, h - 8]], 24).translate(0, f * 42, 0));
  for (const f of [1, -1]) for (const [a, b] of [[4.4, 1], [1, 4.4]] as const) k.put('black', new THREE.BoxGeometry(a, b, 0.2).translate(0, f * 42, h - 7.95));
  coldPlate(k, 50, 6);
  const o = (i: number, r = 7) => rrectPts(68 - i, 68 - i, r);
  k.put('body', ...solid([o(6), 6], [o(2), 12], [o(2), h - 8]));
  k.put('cap', loft(o(2), h - 8, o(2.4), h - 3), loft(o(2.4), h - 3, o(6), h - 0.4), loft(o(6), h - 0.4, o(8, 5), h - 0.4));
  k.put(lit ? 'gloss' : 'plate', loft(o(8, 5), h - 0.4, o(8.4, 5), h - 1), face(o(8.4, 5), h - 1));
  if (!lit) k.paint.plate = { color: '#2e2e30', roughness: 0.5, metalness: 0.3 };
  // Slanted slots across the face, narrower towards two corners, with the square badge standing in the middle.
  const q = Math.SQRT1_2;
  const [out, badge] = [29 * Math.SQRT2, 15 * Math.SQRT2];
  for (let u = -36; u <= 36; u += 4.5) {
    const a = Math.abs(u);
    const w = 2.5 - (a / 36) * 1.3;
    const [v1, v0] = [out - a - w, badge - a];
    if (v1 < 3) continue;
    for (const [from, to] of v0 > 0 ? [[-v1, -v0], [v0, v1]] : [[-v1, v1]]) {
      const pts = rrectPts(w, to! - from!, w / 2 - 0.01, 4).map(([x, y]): P => {
        const [uu, vv] = [u + x, (from! + to!) / 2 + y];
        // Slots run from the upper left to the lower right.
        return [(uu + vv) * q, (uu - vv) * q];
      });
      if (lit) k.light(face(pts, h - 0.9), wheel, 1, true);
      else k.put('black', face(pts, h - 0.92));
    }
  }
  const b = (i: number) => rrectPts(28 - i, 28 - i, 4);
  k.put(lit ? 'gloss' : 'plate', ...solid([b(0), h - 1], [b(0), h - 0.4], [b(0.8), h]));
  k.print('be quiet pump 20', 22, 6, beQuiet(20, '#f4f5f7'), 0, 0, h + 0.05);
  k.tube = { z: 16, face: [33, 34] };
}

const DESIGNS: Record<MeasuredPumpId, (k: Head) => void> = {
  a13: (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(k.w - i, k.d - i, 10 - i * 0.3);
    coldPlate(k, 50, 6);
    // Cut corners at the back, opening out to the rounded cap.
    const back = (w: number) => rrectPts(w, w - 1, 12, 8);
    k.put('body', ...solid([back(60), 6], [back(67), 13], [back(68), h - 15], [o(0), h - 11], [o(0), h - 1]));
    k.put('body', loft(o(0), h - 1, o(1.6), h), loft(o(1.6), h, o(4), h));
    k.light(loft(o(4), h - 0.3, o(15), h - 1.4), wheel, 0.8, true);
    k.put('plate', ...solid([rrectPts(56, 55, 6), h - 1.6], [rrectPts(56, 55, 6), h - 0.3], [rrectPts(55, 54, 5.6), h]));
    k.paint.plate = { color: '#6f7072', metalness: 0.55, roughness: 0.42 };
    k.print('msi', 15, 6, word('msi', 13, 0, '#ffffff', 'italic 800', 0.85), 12.5, 4, h + 0.05);
    k.tube = { z: 20, face: [32.4, 32] };
  },
  'galahad-trinity': (k) => galahad(k, false),
  'galahad-performance': (k) => galahad(k, true),
  nautilus: (k) => corsairHead(k, false),
  'titan-rx': (k) => corsairHead(k, true),
  'light-loop': (k) => {
    const { h } = k;
    const o = (i: number, r = 12) => rrectPts(68 - i, 70 - i, r);
    coldPlate(k, 52, 8);
    k.put('body', ...solid([o(6), 8], [o(1), 12], [o(1), 32]));
    tabs(k, 'foot', 'cap', 15, 31, 47, 18);
    // A frosted cover all lit from behind: smooth at its foot, then slanted grooves that carry on down the sides.
    k.light(loft(o(0), 32, o(0), 52), wheel, 0.9, true);
    k.light(face(o(0), 52), wheel, 0.75, true);
    const top = o(0);
    const sunk = o(3, 10.5);
    for (let u = -51.3; u < 51; u += 5.7) {
      const piece = (from: P[], lo: number, hi: number, z: number, dim: number) => {
        const pts = slice(from, -1, lo, hi);
        if (pts.length < 3) return;
        k.light(loft(pts, 52, pts, z), wheel, dim * 0.85, true);
        // In short lengths, so the colours turn smoothly round the face.
        for (let v = -52; v < 52; v += 5) {
          const bit = slice(pts, 1, v, v + 5);
          if (bit.length > 2) k.light(face(bit, z), wheel, dim, true);
        }
      };
      piece(top, u, u + 2.4, h - 1, 1);
      piece(top, u + 2.4, u + 4.3, h - 1.6, 0.8);
      piece(sunk, u + 4.3, u + 5.7, h - 3.4, 0.46);
    }
    const badge = (i: number) => chamfered(37 - i, 11 - i, 2.2);
    k.put('silver', ...solid([badge(-0.8), h - 3], [badge(-0.8), h - 0.5]));
    k.put('plate', ...solid([badge(0), h - 3], [badge(0), h - 0.3], [badge(0.6), h]));
    k.paint.plate = { color: '#4a4a4c', roughness: 0.5 };
    k.print('be quiet pump 28', 30, 8, beQuiet(28, '#ffffff'), 0, 0, h + 0.05);
    k.tube = { z: 26, face: [33.4, 34.4] };
  },
  'pure-loop-3': (k) => pureLoop(k, false),
  'pure-loop-3-lx': (k) => pureLoop(k, true),
  'silent-loop-3': (k) => {
    const { h } = k;
    const o = (i: number) => chamfered(80 - i, 93.5 - i, 11 - i * 0.29);
    coldPlate(k, 54, 7);
    k.put('body', ...solid([o(16), 7], [o(4), 14], [o(4), h - 12], [o(0), h - 8]), loft(o(0), h - 8, o(0), h - 1.6), loft(o(0), h - 1.6, o(3), h), loft(o(3), h, o(10), h - 0.8), loft(o(10), h - 0.8, o(12), h - 5));
    k.put('black', face(o(11), h - 5));
    // Rounded screw tabs half way along the top and bottom.
    for (const s of [1, -1]) {
      k.put('foot', ...solid([move(rrectPts(12, 14, 5.8), 0, s * 44.5), h - 22], [move(rrectPts(12, 14, 5.8), 0, s * 44.5), h - 10]));
    }
    // Two windows of 15 frosted ribs each, their outer corners cut.
    for (const s of [1, -1])
      for (let i = 0; i < 15; i++) {
        const x = (i - 7) * 4.4;
        const cut = Math.max(0, Math.abs(x) - 25) * 0.95;
        const y0 = s * (6.2 + Math.max(0, Math.abs(x) - 22) * 0.24);
        const y1 = s * (39 - cut);
        const rib = rrectPts(3, Math.abs(y1 - y0), 0.8, 3).map(([a, b]) => [a + x, b + (y0 + y1) / 2] as P);
        k.light(loft(rib, h - 5, rib, h - 2.6), across(82), 0.55, true);
        k.light(face(rib, h - 2.6), across(82), 1, true);
      }
    // The solid bar across the middle, wider at its ends, with the name raised in black.
    const bar: P[] = [[-36, 9], [-30, 9], [-23, 5.6], [23, 5.6], [30, 9], [36, 9], [36, -9], [30, -9], [23, -5.6], [-23, -5.6], [-30, -9], [-36, -9]];
    k.put('body', block(shapeOf(bar), h - 5, h - 0.9, 4, 0.5));
    k.print('be quiet pump 38', 40, 11, beQuiet(38, '#060607'), 0, 0, h - 0.84);
    k.tube = { z: 22, face: [37.8, 44.6] };
  },
  'aqua-elite-v3': (k) => {
    const { h } = k;
    const o = (i: number) => chamfered(62 - i, 62 - i, 10 - i * 0.29);
    k.put('copper', ...solid([rrectPts(46, 46, 4), 0], [rrectPts(46, 46, 4), 1.6]));
    // A bright metal foot plate, with a tab and a big cross screw at the top and bottom.
    k.put('silver', ...solid([rrectPts(66, 64, 5), 1.6], [rrectPts(66, 64, 5), 4.2]));
    tabs(k, 'silver', 'silver', 16, 30, 47, 1.8);
    k.put('body', loft(o(0), 4.2, o(0), h - 0.6), loft(o(0), h - 0.6, o(0.8), h), loft(o(0.8), h, o(2.2), h), loft(o(4.6), h, o(6), h - 2));
    k.light(loft(o(2.2), h, o(4.6), h));
    k.put('cap', face(o(6), h - 2));
    // Eight lit lines in a pinwheel round an octagon (mm from the top left corner of the face).
    const lines: [P, P][] = [[[19, 4], [19, 36]], [[42, 4], [20, 25]], [[59, 19], [27, 19]], [[59, 43], [35, 19]], [[43, 59], [43, 27]], [[20, 59], [43, 36]], [[3, 43], [35, 43]], [[3, 20], [26, 42]]];
    for (const l of lines) k.light(face(band(l.map(([x, y]) => [x - 31, 31 - y] as P), 1), h - 1.9));
    k.print('thermalright 11', 12, 12, thermalrightBlocks(11, '#d9ecff'), 0, 0, h - 1.85, true);
    k.tube = { z: 24, face: [31, 31] };
  },
  'frozen-notte': (k) => {
    const { h } = k;
    k.put('body', turned([[34, 2], [36, 3], [36, h - 1.2]]), turned([[35, h], [33.4, h], [33, h - 0.6]]));
    k.put('silver', turned([[36, h - 1.2], [35.7, h - 0.1], [35, h]]));
    k.put('foot', ...solid([circle(26), 0], [circle(30), 2], [circle(34), 2]));
    for (let i = 0; i < 6; i++) k.put('black', new THREE.BoxGeometry(8, 0.6, 3).translate(0, 35.8, 4.4).rotateZ((i / 6) * Math.PI * 2));
    mirror(k, (i) => circle(33 - i), h - 0.8, { n: 8, step: 4.6, shrink: 0.35, w: 0.9, fade: 0.82, floor: false });
    // The disc in the middle stands on a column whose lit edge repeats down with the rings.
    const base = h - 38;
    k.put('gloss', turned([[33, base], [0.01, base]]));
    for (let i = 0; i < 7; i++) {
      const z = h - 1.6 - i * 4.6;
      k.light(turned([[15, z], [15, z - 0.9]]), wheel, 0.82 ** i);
      k.put('gloss', turned([[14.95, z - 0.9], [14.95, z - 4.6]]));
    }
    k.light(turned([[15, h - 1.6], [14.3, h - 1.55]]));
    k.put('gloss', turned([[14.3, h - 1.55], [0.01, h - 1.55]]));
    k.print('thermalright 15', 16, 16, thermalrightBlocks(15, '#d9ecff'), 0, 0, h - 1.5, true);
    k.tube = { z: 18, face: [36, 36] };
  },
  'kraken-core': (k) => {
    const { h } = k;
    const R = k.w / 2;
    k.put('body', turned([[33, 3], [34.6, 5], [R, 14], [R, h - 15.6]]), turned([[R, h - 14.5], [R, h - 0.5], [R - 0.5, h]]));
    k.light(turned([[R + 0.02, h - 15.6], [R + 0.02, h - 14.5]]), (x, y) => wheel(x, y, 0) * 0.6 + 0.85);
    k.put('cap', turned([[R - 0.5, h], [30.5, h - 1.6], [30.5, h - 5]]));
    k.put('black', turned([[30.5, h - 5], [0.01, h - 5]]));
    k.put('foot', ...solid([rrectPts(52, 52, 5), 0], [rrectPts(52, 52, 5), 3]));
    // Four slotted legs in an X.
    legs(k, 32.4);
    // Nine lit ribs with pointed ends, stacked like lenses, colour running left to right.
    for (let i = -4; i <= 4; i++) {
      const y = i * 6.1;
      const L = [27, 26.4, 25.6, 23, 17][Math.abs(i)]!;
      const run = across(105);
      const hue: Hue = (x, yy) => 0.72 - run(x, yy, 0);
      const up: P[] = [[-L, y], [-L + 4, y + 1.9], [-L * 0.5, y + 2.95], [L * 0.5, y + 2.95], [L - 4, y + 1.9], [L, y]];
      const dn: P[] = up.map(([x, yy]) => [x, 2 * y - yy]);
      k.light(face([...up].reverse(), h - 3.4), hue, 1, true);
      k.light(face(dn, h - 3.4), hue, 0.84, true);
      if (i < 4) for (const s of [1, -1]) k.put('rib', new THREE.BoxGeometry(6, 0.35, 0.3).translate(s * (Math.sqrt(30 ** 2 - (y + 3) ** 2) - 3.4), y + 3.05, h - 3.6));
    }
    k.print('nzxt core', 36, 11, word('NZXT', 34, 0, 'rgba(38,16,92,0.62)', '800', 1.05), 0, 0, h - 3.2);
    k.tube = { z: 20, face: [R, R] };
  },
  'liquid-freezer-iii': (k) => liquidFreezer(k, { ink: '#e9eaec' }),
  'liquid-freezer-iii-pro': (k) => liquidFreezer(k, { ink: '#34363a' }),
  'liquid-freezer-iii-argb': (k) => liquidFreezer(k, { ink: '#34363a', lit: true }),
  'deepcool-ls': (k) => {
    const { h } = k;
    const o = (i: number, r = 16) => rrectPts(74 - i, 74 - i, r);
    coldPlate(k, 50, 6);
    k.put('body', ...solid([o(16, 14), 6], [o(4, 15), 18], [o(0), h - 8]), loft(o(0), h - 8, o(0), h - 1), loft(o(0), h - 1, o(1.4), h), loft(o(1.4), h, o(7, 14), h));
    k.paint.body = { color: '#6c6d6f', metalness: 0.75, roughness: 0.38 };
    // The lit channel steps down in four levels to the glass in the middle.
    for (let i = 0; i < 4; i++) {
      const [a, b, z] = [7 + i * 4.2, 7 + (i + 1) * 4.2, h - 1 - i * 1.5];
      const r = (x: number) => 14 - (x - 7) * 0.3;
      k.light(loft(o(a, r(a)), z + (i ? 1.5 : 1), o(a, r(a)), z), wheel, 0.6 - i * 0.08, true);
      k.light(loft(o(a, r(a)), z, o(b, r(b)), z - 0.3), wheel, 1 - i * 0.16, true);
    }
    k.put('gloss', ...solid([rrectPts(50, 50, 9), h - 6], [rrectPts(50, 50, 9), h - 1.6], [rrectPts(49.2, 49.2, 8.6), h - 1.2]));
    k.print('deepcool 12', 12, 14, deepcool(13, CYAN), 11, -10, h - 1.15, true);
    k.tube = { z: 24, face: [36, 36] };
  },
  'deepcool-ls-se': (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(73 - i, 73 - i, Math.max(6, 16 - i * 0.28));
    coldPlate(k, 50, 6);
    k.put('body', ...solid([o(14), 6], [o(4), 18], [o(0), h - 8]).slice(0, 2), loft(o(0), h - 8, o(0), h - 1), loft(o(0), h - 1, o(1.4), h), loft(o(1.4), h, o(4), h), loft(o(4), h, o(4), h - 1.4));
    mirror(k, (i) => o(4 + i * 2), h - 1.4, { n: 7, step: 4.4, shrink: 0.6, w: 1.1, fade: 0.78 });
    k.print('deepcool 12', 12, 14, deepcool(13, CYAN), 12, -11, h - 6, true);
    k.tube = { z: 20, face: [35, 35] };
  },
  'deepcool-le': (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(80 - i, 80 - i, 18 - i * 0.35);
    coldPlate(k, 54, 6);
    k.put('body', ...solid([o(12), 6], [o(6), 16], [o(0), h - 5]), loft(o(0), h - 5, o(1), h - 2.4), loft(o(1), h - 2.4, o(10), h));
    k.light(loft(o(10), h, o(14), h));
    k.put('gloss', face(o(14), h - 0.02));
    k.print('deepcool 10', 11, 12, deepcool(11, '#8fdcff'), 13, -13, h + 0.05, true);
    k.tube = { z: 22, face: [37.5, 37.5] };
  },
  'deepcool-lt': (k) => {
    const { h } = k;
    const E = 40;
    /** Points in mm from the face's top left corner. */
    const c = (...p: P[]): P[] => p.map(([x, y]) => [x - E, E - y]);
    coldPlate(k, 56, 6);
    k.put('body', ...solid([rrectPts(72, 72, 1), 6], [rrectPts(80, 80, 0.6), 10], [rrectPts(80, 80, 0.6), h - 31]));
    k.paint.body = { color: '#8f9092', metalness: 0.6, roughness: 0.45 };
    // The metal shell keeps the lower left of the face; the glass box fills the rest and carries on round two sides.
    k.put('body', block(shapeOf(c([0, 80], [80, 80], [80, 55], [62, 55], [17, 24], [0, 24])), h - 31.2, h, 1));
    const glass = c([80, 55], [80, 0], [0, 0], [0, 24], [17, 24], [62, 55]);
    k.put('gloss', face(glass, h - 30.8));
    const inset = c([79, 54], [79, 1], [1, 1], [1, 23], [17.3, 23], [62.3, 54]);
    const inset2 = c([78.2, 53.2], [78.2, 1.8], [1.8, 1.8], [1.8, 22.2], [17.6, 22.2], [62.6, 53.2]);
    k.light(loft(inset, h - 0.4, inset2, h - 0.4), wheel, 0.75);
    k.put('gloss', loft(glass, h - 0.3, inset, h - 0.3));
    // Rectangular tunnels: the same lit frame again and again, deeper and dimmer.
    for (const [x0, y0, x1, y1] of [[11, 9, 45, 30], [48, 9, 70, 30], [20, 34, 42, 54], [46, 34, 66, 54]] as const)
      for (let i = 0; i < 6; i++) {
        const z = h - 2.5 - i * 4.4;
        const s = i * 0.45;
        const box = (t: number) => c([x0 + s + t, y0 + s + t], [x0 + s + t, y1 - s - t], [x1 - s - t, y1 - s - t], [x1 - s - t, y0 + s + t]);
        k.light(loft(box(0), z, box(1.1), z), wheel, 0.8 ** i);
        k.light(loft(box(0), z, box(0), z - 0.7), wheel, 0.8 ** i);
      }
    // The two glass sides: a lit line along their lower edge and one down the shared corner.
    k.light(new THREE.BoxGeometry(0.7, 0.7, 29).translate(E - 0.6, E - 0.6, h - 15.5), wheel, 0.6);
    // The tunnels seen through the two sides.
    for (const side of [0, 1])
      for (const [a, b] of [[-30, -4], [2, 24]] as const)
        for (let i = 0; i < 4; i++) {
          const s = i * 1.5;
          const ring = (t: number): P[] => [[a + s + t, 6 + s + t], [b - s - t, 6 + s + t], [b - s - t, 25 - s - t], [a + s + t, 25 - s - t]];
          // Drawn lying flat, then stood up against the side.
          const g = loft(ring(0), 0, ring(0.8), 0).rotateX(Math.PI / 2).translate(0, E + 0.06, h - 31);
          k.light(side ? g.rotateZ(-Math.PI / 2) : g, wheel, 0.85 * 0.7 ** i);
        }
    k.print('deepcool 11', 12, 13, deepcool(12, CYAN), 15 - E, E - 62, h + 0.05, true);
    k.tube = { z: 20, face: [40, 40] };
  },
};

/** NZXT's mounting plate: four legs in an X, each with a slot, kept within the cap's width. */
export function legs(k: Pick<Head, 'put'>, r: number) {
  for (let i = 0; i < 4; i++) {
    const leg = shapeOf([[r - 6, -5.5], [r * 1.36, -5.5], [r * 1.4 - 0.5, 0], [r * 1.36, 5.5], [r - 6, 8]]);
    const slot = rrectPts(9, 4.4, 2.1, 4).map(([x, y]) => new THREE.Vector2(x + r * 1.22, y));
    leg.holes.push(new THREE.Path(slot));
    k.put('foot', block(leg, 1, 3, 6, 0.3).rotateZ((45 + i * 90) * RAD));
  }
}

/** The sides of the LT's glass box, dark but not quite black. */
const LT_GLASS: [P, P][] = [[[80, 0], [0, 0]], [[80, 55], [80, 0]], [[0, 0], [0, 24]]];

/** Build one measured pump head at its catalogue size. */
export function measuredPump(design: MeasuredPumpId, pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump {
  const k = new Head(pump.w, pump.d, pump.h, white);
  DESIGNS[design](k);
  const group = new THREE.Group();
  const hueMaps: THREE.Texture[] = [];
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const o = new THREE.Mesh(reg.geo(g), m);
    o.castShadow = true;
    group.add(o);
    return o;
  };
  const PAINT: Record<Mat, Paint> = {
    body: BODY[white ? 'white' : 'black'],
    cap: white ? BODY.white : { color: '#17181a', roughness: 0.48, metalness: 0.15 },
    plate: { color: '#1d1e20', roughness: 0.55, metalness: 0.15 },
    black: { color: '#08090a', roughness: 0.6 },
    gloss: { color: '#040506', roughness: 0.14, metalness: 0.3, envMapIntensity: 0.4 },
    foot: { color: '#17181a', roughness: 0.6, metalness: 0.1 },
    silver: { color: '#9a9b9e', roughness: 0.42, metalness: 0.8 },
    copper: { color: '#b8734a', roughness: 0.4, metalness: 0.8 },
    rib: { color: '#2c2d30', roughness: 0.4, metalness: 0.2 },
  };
  for (const [m, geos] of k.parts) mesh(merge(geos), reg.mat(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...PAINT[m], ...k.paint[m] })));
  for (const kind of ['full', 'soft'] as const) {
    const list = k.lights[kind];
    if (!list.length) continue;
    const t = hueStrip(kind);
    hueMaps.push(t);
    const g = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['uv', 2], ['color', 3]] as const) {
      const all = list.map((q) => q.getAttribute(name).array as Float32Array);
      const out = new Float32Array(all.reduce((n, a) => n + a.length, 0));
      let at = 0;
      for (const a of all) (out.set(a, at), (at += a.length));
      g.setAttribute(name, new THREE.BufferAttribute(out, size));
    }
    mesh(g, reg.mat(new THREE.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false, side: THREE.DoubleSide })));
  }
  if (design === 'deepcool-lt') {
    const pane = reg.mat(new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: 0.12, metalness: 0.3, envMapIntensity: 0.5, side: THREE.DoubleSide }));
    for (const [[ax, ay], [bx, by]] of LT_GLASS) {
      const g = new THREE.PlaneGeometry(Math.hypot(bx - ax, by - ay), 30.6).rotateX(Math.PI / 2);
      g.rotateZ(Math.atan2(-(by - ay), bx - ax)).translate((ax + bx) / 2 - 40, 40 - (ay + by) / 2, pump.h - 15.6);
      mesh(g, pane);
    }
  }
  for (const p of k.prints) {
    const map = printTexture(p.key, p.w, p.h, p.draw);
    if (!map) continue;
    const o = { map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 };
    mesh(new THREE.PlaneGeometry(p.w, p.h).translate(...p.at), reg.mat(p.glow ? new THREE.MeshBasicMaterial({ ...o, toneMapped: false }) : new THREE.MeshStandardMaterial({ ...o, roughness: 0.4 }))).castShadow = false;
  }
  return { group, hueMaps, tube: { at: new THREE.Vector3(0, 0, k.tube.z), face: k.tube.face } };
}
