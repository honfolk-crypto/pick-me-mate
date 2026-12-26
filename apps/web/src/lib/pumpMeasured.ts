/**
 * AIO pump heads without a screen, built from measurements of the makers' pictures and drawings (docs/AIO_LOOKS.md):
 * the real outline and height, the face, what is printed on it, and which parts light up. Which catalogue coolers use
 * which design is in pumpLookList.ts.
 *
 * Same frame as pumpStyles.ts: x towards the front of the case, y up, z off the CPU towards the glass, in mm, origin on
 * the CPU's top face at the middle of the socket.
 */
import type { PumpSide } from './tubeRoute';
import * as THREE from 'three';

import { RAD, band, block, hueStrip, plate, shapeOf, turned, type P } from './fanKit';
import { ANTEC_MARK, arctic, beQuiet, both, coolerMaster, corsair, deepcool, digits, iconMark, printTexture, snowflake, thermalrightBlocks, TUF_SLABS, tufMark, word, type Draw } from './fanMarks';
import { merge } from './fanModel';
import { ASUS, ROG } from './gpuBadges';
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
  readonly prints: { key: string; w: number; h: number; draw: Draw; at: [number, number, number]; glow: boolean; side?: number; lean?: number }[] = [];
  /** Middle of the tube fittings' height, and how far the block's faces are from the middle there. */
  tube: { z: number; face: [number, number]; sides?: readonly PumpSide[] } = { z: 20, face: [30, 30] };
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
  /** Print on a slope on the right-hand side, `lean` degrees off lying flat, its words running down. */
  slope(key: string, w: number, h: number, draw: Draw, at: [number, number, number], lean: number) {
    this.prints.push({ key, w, h, draw, at, glow: false, lean });
  }
  /** Print on a side: 0 the right one, then on round to the left; u along it, z the height of the print's middle. The words' feet point to the cold plate. */
  stand(key: string, w: number, h: number, draw: Draw, side: number, u: number, z: number) {
    this.prints.push({ key, w, h, draw, at: [u, 0, z], glow: false, side });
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

/** The black bayonet ring under ID-COOLING's pumps, its lugs breaking into the bottom of the drum. */
function fxFoot(k: Head) {
  k.put('copper', ...solid([chamfered(56, 56, 14), 0], [chamfered(56, 56, 14), 1.6]));
  k.put('foot', turned([[31, 1.6], [31, 5]]), turned([[36.4, 5], [36.4, 9.5], [35.8, 11]]), turned([[31, 5], [36.4, 5]]));
  for (let i = 0; i < 8; i++) k.put('foot', new THREE.BoxGeometry(12, 1.4, 3.6).translate(0, 35.6, 12).rotateZ((i / 8) * Math.PI * 2));
}
/** ID-COOLING's filled shield with "ID" cut out of it. */
const idShield = (w: number, ink: string): Draw => (g) => {
  const k = w / 2;
  const path = (pts: P[]) => {
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x * k, y * k);
    g.closePath();
    g.fill();
  };
  g.fillStyle = ink;
  path([[-0.75, -0.85], [-0.24, -0.85], [-0.24, 0.62], [-1, -0.06]]);
  path([[-0.12, -0.85], [0.75, -0.85], [1, -0.06], [0, 0.88], [-0.12, 0.76]]);
  g.globalCompositeOperation = 'destination-out';
  path([[0.16, -0.5], [0.5, -0.5], [0.66, -0.05], [0.16, 0.42]]);
  g.globalCompositeOperation = 'source-over';
};
/** ID-COOLING SPACE LCD: a drum with a notched crown round the screen and a lit line round its side. */
function spaceDrum(k: Head) {
  const { h } = k;
  coldPlate(k, 54, 5);
  const R = k.w / 2;
  k.put('foot', turned([[R - 5, 4], [R - 1, 4], [R - 1, 11]]));
  k.put('body', turned([[R - 1, 11], [R - 0.4, 12], [R - 0.4, h - 18.6]], 96), turned([[R - 0.4, h - 17.4], [R, h - 16.8], [R, h - 6], [R - 3.4, h], [28.6, h], [28.2, h - 0.8]], 96));
  k.light(turned([[R - 0.3, h - 18.6], [R - 0.3, h - 17.4]], 96));
  // Eight notches cut into the crown, each with a small arrow in the one beside it.
  const dark = k.white ? '#c3c6cb' : '#060607';
  k.paint.black = { color: dark, roughness: 0.6 };
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const lean = Math.atan2(3.4, 6);
    k.put('black', new THREE.BoxGeometry(12, 0.5, 6.4).rotateX(lean).translate(0, R - 1.75, h - 3).rotateZ(a));
    k.put('body', new THREE.BoxGeometry(11, 3.4, 1).translate(0, R - 4.6, h - 0.35).rotateZ(a));
  }
  // Slanted hatching low on the sides.
  for (const side of [0, 1, 2, 3]) if (side) for (let i = -4; i <= 4; i++) k.put('black', new THREE.BoxGeometry(0.4, 1, 9).rotateX(0.5).translate(R - 0.65, 0, 25).rotateZ((side * Math.PI) / 2 + i * 0.055));
  k.put('gloss', turned([[28.4, h - 0.6], [0.01, h - 0.6]], 96));
  k.tube = { z: 20, face: [R - 0.6, R - 0.6] };
}
/** Thermalright's logos lit in changing colours: a drawing recoloured from left to right. */
const hued = (w: number, d: Draw): Draw => (g) => {
  d(g);
  const c = g.createLinearGradient(-w / 2, -w / 5, w / 2, w / 5);
  for (const [at, ink] of [[0, '#ff3d8b'], [0.35, '#b23dff'], [0.65, '#4a5bff'], [1, '#25d0ff']] as const) c.addColorStop(at, ink);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = c;
  g.fillRect(-w, -w, w * 2, w * 2);
  g.globalCompositeOperation = 'source-over';
};
const shifted = (y: number, d: Draw): Draw => (g) => {
  g.save();
  g.translate(0, y);
  d(g);
  g.restore();
};

const BODY: Record<'black' | 'white', Paint> = { black: { color: '#151618', roughness: 0.52, metalness: 0.12 }, white: { color: '#dfe1e4', roughness: 0.5, metalness: 0.02 } };
const CYAN = '#25e2dc';

/** Corsair's shell: a rounded square cap over a stepped body, a round plate with a fine three-armed pattern on it. */
type CorsairFace = 'rs' | 'rs-argb' | 'rs-lcd' | 'rx' | 'rx-lcd' | 'rx-ii';
function corsairHead(k: Head, kind: CorsairFace) {
  const { h } = k;
  const rx = kind.startsWith('rx');
  const cap = (i: number) => rrectPts(k.w - i, k.d - i, 24 - i / 2);
  const z = h - 26;
  k.put('body', ...solid([rrectPts(66, 66, 17), 8], [rrectPts(66, 66, 17), h - 45], [rrectPts(68, 68, 18), h - 44], [cap(0), h - 38], [cap(0), z]));
  coldPlate(k, 50, 8);
  k.tube = { z: Math.max(18, h - 48), face: [33, 33] };
  if (kind === 'rx-ii') return corsairRibs(k, cap, z);
  if (kind === 'rx') {
    // The frosted band runs all the way round between the top and the body.
    k.light(loft(cap(1), z, cap(1), h - 2), wheel, 1, true);
    k.put('cap', ...solid([cap(0), h - 2], [cap(0), h - 1.2], [cap(1.8), h - 0.4]));
  } else if (kind === 'rx-lcd') {
    // Frosted sides and face, lit all over, inside a thin rim; the screen is set in a pale ring.
    k.light(loft(cap(1), z, cap(1), h - 3), wheel, 1, true);
    k.put('cap', loft(cap(0), h - 3, cap(0), h - 1), loft(cap(0), h - 1, cap(2), h - 0.2), loft(cap(2), h - 0.2, cap(4), h - 0.8), loft(cap(1), h - 3, cap(0), h - 3));
    const wide = cap(4);
    const hole = wide.map(([x, y]) => [(x / Math.hypot(x, y)) * 29.4, (y / Math.hypot(x, y)) * 29.4] as P);
    k.light(loft(wide, h - 0.8, hole, h - 0.8), wheel, 0.95, true);
    k.light(turned([[29.4, h - 0.8], [29.2, h - 0.1], [28.4, h - 0.1]]), wheel, 1, true);
  } else k.put('cap', ...solid([cap(0.6), z], [cap(0.6), z + 0.5], [cap(0), z + 0.5], [cap(0), h - 4], [cap(1.6), h - 1.9], [cap(5), h - 0.7], [cap(9), h - 0.4]));
  if (kind === 'rs-lcd') k.put('cap', turned([[36.3, h - 0.39], [36.3, h - 0.1], [28.2, h - 0.1]]));
  if (kind === 'rs-lcd' || kind === 'rx-lcd') {
    k.put('gloss', turned([[28.4, h - 0.08], [0.01, h - 0.08]]));
    return;
  }
  const lit = kind !== 'rs';
  if (k.white) {
    k.paint.black = { color: '#aeb2b8', roughness: 0.6 };
    k.paint.plate = { ...BODY.white, color: '#d2d5d9' };
  }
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
}

/** The TITAN II LCD: the TITAN's body with smoky lit sides, carrying a tall screen in a wide sloping frame (straight-on pictures). */
function titanPanel(k: Head) {
  const { h } = k;
  const cap = (i: number) => rrectPts(78 - i, 78 - i, 24 - i / 2);
  const back = h - 13;
  k.put('body', ...solid([rrectPts(66, 66, 17), 8], [rrectPts(66, 66, 17), back - 32], [rrectPts(68, 68, 18), back - 31], [cap(0), back - 26], [cap(0), back - 18]));
  coldPlate(k, 50, 8);
  k.light(loft(cap(1), back - 18, cap(5), back), wheel, 0.55, true);
  const o = (i: number) => rrectPts(k.w - 2 * i, k.d - 2 * i, 8.5 - i / 2);
  const win = rrectPts(62.8, 111.2, 0.6);
  k.put('cap', face(o(1.5), back), loft(o(1.5), back, o(0), back + 1.5), loft(o(0), back + 1.5, o(0), h - 1), loft(o(0), h - 1, o(1.2), h), loft(o(1.2), h, win, h - 2.6));
  k.put('gloss', face(win, h - 2.6));
  k.tube = { z: Math.max(18, back - 35), face: [33, 33] };
}

/** The TITAN II's clear cap: lit ribs that run out from the badge in three directions, folding where they meet. */
function corsairRibs(k: Head, cap: (i: number) => P[], z: number) {
  const { h } = k;
  const PITCH = 4.6;
  k.light(loft(cap(3), z, cap(3), h - 5), wheel, 0.92, true);
  k.light(loft(cap(3), h - 5, cap(8), h - 1.6), wheel, 0.96, true);
  k.light(face(cap(8), h - 1.6), wheel, 1, true);
  // The clear shell shows as a bright line along its edges.
  k.put('silver', loft(cap(0), z, cap(0), z + 0.8), loft(cap(0.4), h - 4, cap(3), h - 0.6), loft(cap(3), h - 0.6, cap(4.6), h - 0.3));
  k.paint.silver = { color: '#c9ccd1', roughness: 0.15, metalness: 0.4 };
  const inside = ([x, y]: P) => {
    const [a, b] = [Math.abs(x), Math.abs(y)];
    const [s, r] = [k.w / 2 - 4, 20];
    return (Math.max(a, b) <= s && (a < s - r || b < s - r || Math.hypot(a - s + r, b - s + r) <= r)) && !(a < 14.6 && b < 14.6 && (a < 10.6 || b < 10.6 || Math.hypot(a - 10.6, b - 10.6) < 4));
  };
  const groove = (path: P[]) => {
    let run: P[] = [];
    const end = () => {
      if (run.length > 2) k.light(face(band(run, 1.3), h - 1.5), wheel, 0.62, true);
      run = [];
    };
    for (const p of path) if (inside(p)) run.push(p);
      else end();
    end();
  };
  const at = (deg: number, r: number): P => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
  for (const fold of [90, 210, 330]) {
    const out = at(fold - 60, 1);
    // The rib down the middle of the third between two folds, then the folded ones, each a pitch further out.
    groove(Array.from({ length: 60 }, (_, i) => [out[0] * i, out[1] * i] as P));
    for (let n = 1; n < 10; n++) {
      const t = (n * PITCH) / Math.sin(60 * RAD);
      const v = at(fold, t);
      const [l, r] = [at(fold + 60, 1), at(fold - 60, 1)];
      const arm = (u: P): P[] => Array.from({ length: 60 }, (_, i) => [v[0] + u[0] * (4 + i), v[1] + u[1] * (4 + i)] as P);
      // A rounded fold: a curve from one arm to the other, pulled towards the corner.
      const [a, b] = [arm(l)[0]!, arm(r)[0]!];
      const bend = [0.2, 0.4, 0.6, 0.8].map((q) => [0, 1].map((c) => (1 - q) ** 2 * a[c]! + 2 * q * (1 - q) * v[c]! + q * q * b[c]!) as P);
      groove([...arm(l).reverse(), ...bend, ...arm(r)]);
    }
  }
  // The ribs carry on down the sides.
  for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
    for (let u = -4; u <= 4; u++) {
      const c = u * PITCH;
      const e = k.w / 2 - 1.4;
      const [x, y] = [nx * e + ny * c, ny * e + nx * c];
      k.light(new THREE.PlaneGeometry(1.3, h - 6 - z).rotateX(Math.PI / 2).rotateZ(Math.atan2(ny, nx) + Math.PI / 2).translate(x, y, (z + h - 6) / 2), wheel, 0.62, true);
    }
  const badge = (i: number) => rrectPts(26 - i, 26 - i, 4 - i / 2);
  k.put('plate', ...solid([badge(0), h - 1.6], [badge(0), h - 0.9], [badge(0.8), h - 0.6]));
  k.paint.plate = { color: '#2a2a2d', roughness: 0.4, metalness: 0.2 };
  k.print('corsair titan ii', 19, 19, corsair(18, '#f6c9d6'), 0, 0, h - 0.5, true);
}

/** Cooler Master's hexagon with a point at the top: w wide between its flat sides, d tall over its rounded points, drawn in by so many mm. */
const hexagon = (w: number, d: number) => {
  const r0 = (w / Math.sqrt(3) - d / 2) / (2 / Math.sqrt(3) - 1);
  return (inset: number): P[] => {
    const r = Math.max(r0 - inset, 2);
    const c = ((w / 2 - inset - r) * 2) / Math.sqrt(3);
    const out: P[] = [];
    for (let i = 0; i < 6; i++)
      for (let j = 0; j <= 6; j++) {
        const [a, b] = [(90 + i * 60) * RAD, (60 + i * 60 + j * 10) * RAD];
        out.push([c * Math.cos(a) + r * Math.cos(b), c * Math.sin(a) + r * Math.sin(b)]);
      }
    return out;
  };
};
/** A closed outline as n points the same distance apart. */
const even = (pts: P[], n: number): P[] => {
  const len = pts.map((p, i) => Math.hypot(pts[(i + 1) % pts.length]![0] - p[0], pts[(i + 1) % pts.length]![1] - p[1]));
  const step = len.reduce((a, b) => a + b, 0) / n;
  const out: P[] = [];
  let run = 0;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]!;
    while (out.length < n && out.length * step < run + len[i]! + 1e-6) {
      const f = len[i]! > 0 ? (out.length * step - run) / len[i]! : 0;
      out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
    }
    run += len[i]!;
  });
  return out;
};
/** The badge deep in Cooler Master's mirrors: pink to blue, with fainter copies behind it. */
const deepBadge = (k: Head, w: number, z: number, step: number, n: number) => {
  for (let i = n - 1; i >= 0; i--) {
    const s = w * 0.95 ** i;
    k.print(`cooler master ${i}`, s + 2, s + 2, (g) => {
      const c = g.createLinearGradient(-s / 2, 0, s / 2, 0);
      c.addColorStop(0, '#d765f2');
      c.addColorStop(1, '#7fb4f7');
      g.globalAlpha = 0.95 * 0.55 ** i;
      coolerMaster(s, c)(g);
      g.globalAlpha = 1;
    }, 0, 0, z - i * step, true);
  }
};
/** MasterLiquid Atmos II: a low hexagon, 39 mm, its face an infinity mirror or a round screen in a lit rim. */
function atmosHead(k: Head, screen: boolean) {
  const { h } = k;
  const o = hexagon(k.w, k.d);
  coldPlate(k, 54, 7);
  k.put('foot', ...solid([o(9), 7], [o(6), 9], [o(6), h - 26]));
  k.put('body', loft(o(6), h - 26, o(3.4), h - 26), loft(o(3.4), h - 26, o(2.2), h - 25), loft(o(2.2), h - 25, o(2.2), h - 15.4));
  k.put('body', loft(o(1.2), h - 15.4, o(0), h - 14.4), loft(o(0), h - 14.4, o(0), h - 2), loft(o(0), h - 2, o(1.6), h - 0.5), loft(o(2.2), h - 15.4, o(1.2), h - 15.4));
  k.paint.foot = { color: '#1b1c1e', roughness: 0.6, metalness: 0.1 };
  k.tube = { z: 17, face: [k.w / 2 - 2.2, k.w / 2 - 2.2] };
  if (screen) {
    // Lit all round the face, then the flat glass with the round screen in it (added by pumpStyles.ts).
    k.put('body', loft(o(1.6), h - 0.5, o(2.2), h - 0.5));
    k.light(loft(o(2.2), h - 0.5, o(3.4), h - 0.2), wheel, 0.75, true);
    k.light(loft(o(3.4), h - 0.2, o(6.6), h - 0.5), wheel, 0.95, true);
    k.paint.gloss = k.white ? { color: '#e4e6e9', roughness: 0.2 } : { color: '#0a0b0c', roughness: 0.16, metalness: 0.2 };
    k.put('gloss', ...solid([o(6.6), h - 0.6], [o(7), h - 0.3]));
    return;
  }
  k.put('body', loft(o(1.6), h - 0.5, o(3.2), h - 1.2));
  // Thin lines crowd the edge of the glass, then the wide ring and its copies going down.
  k.put('gloss', loft(o(3.2), h - 1.2, o(3.4), h - 5));
  for (let i = 0; i < 4; i++) {
    k.put('gloss', loft(o(3.4 + i * 1.6), h - 5 - i * 0.4, o(5 + i * 1.6), h - 5.4 - i * 0.4));
    k.light(loft(o(4 + i * 1.6), h - 4.9 - i * 0.4, o(4.35 + i * 1.6), h - 5 - i * 0.4), wheel, 0.42);
  }
  k.put('gloss', loft(o(9.8), h - 6.6, o(9.8), h - 2));
  k.light(loft(o(9.8), h - 2, o(13.2), h - 2.4), wheel, 1);
  k.light(loft(o(13.2), h - 2.4, o(13.4), h - 5), wheel, 0.8);
  mirror(k, (i) => o(13.4 + i), h - 5, { n: 6, step: 3.4, shrink: 0.7, w: 0.9, fade: 0.78 });
  deepBadge(k, 25, h - 3.4, 2.4, 5);
  // The violet fabric tag on the side facing the rear, lettering reading down.
  const tag = new THREE.BoxGeometry(0.9, 19, 9).translate(-k.w / 2 - 0.2, 0, h - 8.5);
  k.paint.rib = { color: '#4d49b4', roughness: 0.95 };
  k.put('rib', tag);
}
/** Phanteks Glacier One D30: a block folded down at the top and bottom, with a lit rim along both folds and four lit bars. */
function glacierD30(k: Head) {
  const { h } = k;
  const [w, d] = [k.w / 2, k.d / 2];
  coldPlate(k, 56, 7);
  const drop = 5.4;
  const fold = 19;
  const zt = (y: number) => h - Math.max(0, Math.abs(y) - fold) * (drop / (d - fold));
  const drape = (pts: P[], up = 0) => {
    const g = new THREE.ShapeGeometry(shapeOf(pts));
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setZ(i, zt(p.getY(i)) + up);
    g.computeVertexNormals();
    return g;
  };
  const [cx, cy] = [w - 11, d - 8];
  const rim: P[] = [[w, -cy], [w, -fold], [w, fold], [w, cy], [cx, d], [-cx, d], [-w, cy], [-w, fold], [-w, -fold], [-w, -cy], [-cx, -d], [cx, -d]];
  k.put('foot', ...solid([rrectPts(58, 58, 6), 7], [rrectPts(58, 58, 6), 16]));
  const out = chamfered(k.w, k.d, 9);
  k.put('body', loft(chamfered(k.w - 4, k.d - 4, 8), 15, out, 17), face(chamfered(k.w - 4, k.d - 4, 8), 15));
  const wall: number[] = [];
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % rim.length]!;
    const [a, b, c, e] = [[...p, 17], [...q, 17], [...q, zt(q[1])], [...p, zt(p[1])]];
    wall.push(...a, ...b, ...c, ...a, ...c, ...e);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(wall, 3));
  g.computeVertexNormals();
  k.put('body', g, drape([[w, -fold], [w, fold], [-w, fold], [-w, -fold]]));
  for (const s of [1, -1]) {
    const up = (pts: P[]): P[] => (s > 0 ? pts : pts.map(([x, y]) => [-x, -y] as P));
    k.put('body', drape(up([[w, fold], [w, cy], [cx, d], [-cx, d], [-w, cy], [-w, fold]])));
    k.light(drape(up([[w, cy], [cx, d], [-cx, d], [-w, cy], [-w, cy - 2.4], [-cx - 0.6, d - 1.8], [cx + 0.6, d - 1.8], [w, cy - 2.4]]), 0.06), across(150), 1);
    for (const [y, l] of [[4.7, 54], [2.2, 50]] as const) k.light(face([[-l / 2, s * y - 0.45], [l / 2, s * y - 0.45], [l / 2, s * y + 0.45], [-l / 2, s * y + 0.45]], h + 0.06), across(150), 1);
  }
  for (const s of [1, -1])
    k.print(`glacier one ${k.white} ${s}`, 34, 5, (g) => {
      if (s < 0) g.rotate(Math.PI);
      word('PHANTEKS', 27, 0, k.white ? '#a4a8ae' : '#0a0b0c', 'italic 700')(g);
    }, 0, s * 25.4, zt(23.6) + 0.1);
  k.tube = { z: 20, face: [w - 0.4, d - 0.4] };
}
/** Phanteks's three-part mark, each part a list of points in mm (y up). */
const PHANTEKS_MARK: P[][] = [
  [[174, 1060], [248, 1017], [248, 983], [272, 969], [272, 1032], [198, 1075], [198, 1090], [272, 1048], [272, 1080], [174, 1137]],
  [[290, 969], [357, 1008], [357, 1084], [386, 1100], [386, 1137], [332, 1106], [332, 1030], [314, 1019], [314, 1094], [290, 1080]],
  [[281, 1097], [377, 1152], [309, 1191], [240, 1151], [207, 1167], [184, 1152], [240, 1119], [309, 1160], [323, 1152], [252, 1113]],
].map((p) => p.map(([x, y]) => [(x! - 280) * 0.123, (1080 - y!) * 0.123] as P));
/** Phanteks Glacier One S25 SE: a plain rounded block, a lit square ring sunk round its face and the lit mark. */
function glacierS25(k: Head) {
  const { h } = k;
  const o = (i: number) => rrectPts(k.w - 2 * i, k.d - 2 * i, 16 - i);
  coldPlate(k, 54, 6);
  k.put('body', ...solid([o(1.4), 6], [o(0), 7.6], [o(0), h - 1.4]).slice(0, 2), face(o(1.4), 6), loft(o(0), h - 1.4, o(1.4), h), loft(o(1.4), h, o(2.2), h), loft(o(2.2), h, o(2.2), h - 1.6));
  k.light(loft(o(2.2), h - 1.6, o(6), h - 1.6), across(110), 1);
  k.put('body', loft(o(6), h - 1.6, o(6), h - 0.6), loft(o(6), h - 0.6, o(6.6), h - 0.2), face(o(6.6), h - 0.2));
  for (const p of PHANTEKS_MARK) k.light(new THREE.ShapeGeometry(shapeOf(p)).translate(0, 0, h - 0.14), across(110), 0.9);
  k.tube = { z: 20, face: [k.w / 2, k.d / 2] };
}
/** The MasterLiquid L Core's sunken slants and stripes, off the maker's straight-on picture (y down). */
const L_CORE: P[][] = [
  [[-12.0, -24.1], [-8.8, -24.1], [-16.8, -16.2], [-20.0, -16.2]],
  [[-7.6, -22.1], [22.1, -22.1], [21.7, -21.5], [-1.0, -21.5], [-13.9, -8.9], [-24.1, -8.9], [-23.8, -9.3], [-20.3, -9.3]],
  [[13.6, -20.3], [20.2, -20.3], [18.6, -18.6], [12.0, -18.6]],
  [[16.8, -6.3], [20.7, -6.3], [14.1, 0.4], [14.1, -3.4]],
  [[-17.5, 6.5], [-15.9, 6.5], [-20.2, 10.9], [-22.1, 10.9]],
  [[-15.7, 9.2], [-9.9, 9.2], [-10.2, 9.7], [-12.8, 9.7], [-23.0, 20.0], [-23.0, 16.6]],
  [[-1.0, 11.5], [3.2, 11.2], [-5.8, 20.3], [-5.8, 16.5]],
  [[-5.8, 27.2], [36.6, -15.2], [40.6, -15.2], [-5.8, 31.2]],
  [[-2.1, 34.6], [42.4, -9.9], [46.9, -9.9], [2.4, 34.6]],
  [[9.0, 34.6], [47.1, -3.6], [47.1, 2.6], [15.2, 34.6]],
];
/** MasterLiquid L Core: a drum with slants cut into its face and a lit hexagon, on a black four-cornered bracket. */
function lCore(k: Head) {
  const { h } = k;
  const R = k.w / 2;
  coldPlate(k, 54, 7);
  const quarter: P[] = [[33.4, 30.2], [25.6, 38], [14.1, 38], [12.6, 36.5]];
  const right = [...quarter.map(([x, y]) => [x, -y] as P).reverse(), ...quarter];
  const bracket = shapeOf([...right, ...right.map(([x, y]) => [-x, -y] as P)]);
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const p = new THREE.Path();
    p.absarc(x * 29.6, y * 30, 1.9, 0, Math.PI * 2, true);
    bracket.holes.push(p);
  }
  k.put('foot', block(bracket, 7, 9.6, 6, 0.3), turned([[34.5, 7], [34.5, 23], [R - 1.4, 23], [R - 1.4, 25]]));
  k.paint.foot = { color: '#1b1c1e', roughness: 0.6, metalness: 0.1 };
  k.put('body', turned([[34, 25], [R, 25], [R, h - 3.6], [R - 1.2, h - 1.6], [34.8, h], [0.01, h]], 72));
  const ink = k.white ? '#9a9ea4' : '#0a0b0c';
  k.print(`l core ${k.white}`, 70, 70, (g) => {
    g.save();
    g.beginPath();
    g.arc(0, 0, 34.3, 0, Math.PI * 2);
    g.clip();
    for (const p of L_CORE) {
      const c = g.createLinearGradient(-10, 20, 25, -20);
      c.addColorStop(0, k.white ? '#b4b8be' : '#0d0e0f');
      c.addColorStop(1, k.white ? '#dfe1e5' : '#4a4c50');
      g.fillStyle = c;
      g.beginPath();
      for (const [x, y] of p) g.lineTo(x, y);
      g.closePath();
      g.fill();
    }
    g.restore();
    for (const [text, y] of [['MASTER', -2.2], ['LIQUID', 2.4]] as const) {
      g.save();
      g.translate(-22.8, 0);
      word(text, 15.5, y, ink, '700', 1.15)(g);
      g.restore();
    }
  }, 0, 0, h + 0.05);
  const hex = (r: number): P[] => [[-12 + r, 5.2 - r * 0.4], [-12 + r, -5.2 + r * 0.4], [0, -9.4 + r], [12 - r, -5.2 + r * 0.4], [12 - r, 5.2 - r * 0.4], [0, 9.4 - r]].reverse().map(([x, y]) => [x!, y!] as P);
  k.light(loft(hex(0), h + 0.1, hex(2), h + 0.1), wheel, 1);
  k.tube = { z: 18, face: [35, 35] };
}
/** The first MasterLiquid Atmos: a clear hexagon over a silver tray of slanted ribs, lit from under its edge. */
function atmosFirst(k: Head) {
  const { h } = k;
  const o = hexagon(k.w, k.d);
  coldPlate(k, 54, 7);
  k.put('foot', turned([[37, 7], [37, 12], [36, 14]]));
  k.put('body', ...solid([o(4), 9], [o(2), 14], [o(0.4), 17], [o(0.4), h - 19]));
  // The clear cap, brightest at its foot where the light comes in.
  k.light(loft(o(0.2), h - 19, o(0), h - 14), wheel, 0.95);
  k.light(loft(o(0), h - 14, o(0), h - 8), wheel, 0.42, true);
  k.light(loft(o(0), h - 8, o(1.4), h - 1), wheel, 0.18, true);
  k.light(loft(o(1.4), h - 1, o(2.4), h), wheel, 0.5, true);
  k.light(loft(o(2.4), h, o(4.4), h - 6), wheel, 0.3, true);
  k.light(loft(o(4.4), h - 6, o(6), h - 6), wheel, 1);
  k.put('silver', loft(o(6), h - 6, o(6.6), h - 5), loft(o(6.6), h - 5, o(12.6), h - 5), loft(o(12.6), h - 5, o(14), h - 13));
  k.paint.silver = { color: '#b4b7bb', roughness: 0.5, metalness: 0.45 };
  k.light(face(o(14), h - 13), wheel, 0.55, true);
  // Slanted ribs across the tray; the lower ones turn down at a corner on the left.
  const inside = (p: P): boolean => o(13.4).every((a, i, all) => { const b = all[(i + 1) % all.length]!; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0; });
  const run = (from: P, dir: P): P => { let t = 0; while (t < 80 && inside([from[0] + dir[0] * (t + 0.5), from[1] + dir[1] * (t + 0.5)])) t += 0.5; return [from[0] + dir[0] * t, from[1] + dir[1] * t]; };
  const rib = (pts: P[]) => k.put('silver', plate(band(pts, 1.7), h - 12, h - 6.2, 0.2));
  const [cx, cy] = [Math.cos(28 * RAD), Math.sin(28 * RAD)];
  for (let i = 0; i < 8; i++) {
    const m: P = [cy * (i * 5.4 - 9), -cx * -1 * (i * 5.4 - 9)];
    const at: P = [-m[0], m[1]];
    if (inside(at)) rib([run(at, [-cx, -cy]), run(at, [cx, cy])]);
  }
  for (let i = 0; i < 4; i++) {
    const at: P = [-14 + i * 7.4, -9 - i * 2];
    if (inside(at)) rib([run(at, [0, -1]), at, run(at, [cx, cy])]);
  }
  const mid = (r: number): P[] => hexagon(23 - 2 * r, 20 - 2 * r)(0);
  k.light(loft(mid(0), h - 12, mid(0), h - 5), wheel, 0.9, true);
  k.light(loft(mid(0), h - 5, mid(0.7), h - 4.4), wheel, 1, true);
  k.put('plate', face(mid(0.7), h - 4.4));
  k.paint.plate = { color: '#9a9da1', roughness: 0.6, metalness: 0.4 };
  k.print('atmos', 5, 22, (g) => {
    g.rotate(Math.PI / 2);
    word('ATMOS', 18, 0, '#2b2c2f', '800', 0.9)(g);
  }, -k.w / 2 + 9.6, 0, h - 4.9);
  k.tube = { z: 17, face: [k.w / 2 - 1, k.w / 2 - 1] };
}
/** MasterLiquid Core Nex: a deep hexagon cap with a lit line round it, over a round black pump. */
function coreNex(k: Head, digital: boolean) {
  const { h } = k;
  const o = hexagon(k.w, k.d);
  coldPlate(k, 52, 6);
  k.put('foot', turned([[36, 6], [36, 20], [34, 22]]));
  // The bracket: a square plate with a lug in each corner.
  const lugs = shapeOf(chamfered(76, 80, 9));
  for (const [x, y] of [[-33, -35], [33, -35], [33, 35], [-33, 35]] as const) {
    const p = new THREE.Path();
    p.absarc(x, y, 2.4, 0, Math.PI * 2, true);
    lugs.holes.push(p);
  }
  k.put('foot', block(lugs, 6, 8.4, 6, 0.3));
  const line = h - 17;
  k.put('body', loft(o(5.4), 20, o(1.6), 27), loft(o(1.6), 27, o(0.4), line), face(o(5.4), 20));
  k.light(loft(o(0.4), line, o(0.4), line + 1.5), wheel, 1);
  k.put('body', loft(o(0.4), line + 1.5, o(0), line + 2), loft(o(0), line + 1.4, o(0), h - 5), loft(o(0), h - 5, o(3.4), h - 1.4));
  k.tube = { z: 16, face: [36, 36] };
  if (digital) {
    k.put('body', loft(o(3.4), h - 1.4, o(4.4), h - 0.2), loft(o(4.4), h - 0.2, o(5.8), h - 0.2), loft(o(5.8), h - 0.2, o(6.4), h - 1.2));
    k.put('plate', face(o(6.3), h - 1.2));
    k.paint.plate = { color: '#0c0d0f', roughness: 0.25, metalness: 0.2 };
    k.print('core nex digital', k.w, k.d, coreNexReadout(even(o(10.2), 180)), 0, 0, h - 1.1, true);
    return;
  }
  const R = 29.5;
  const top = even(o(4.6), 144);
  const hole = top.map(([x, y]) => [(x / Math.hypot(x, y)) * R, (y / Math.hypot(x, y)) * R] as P);
  k.put('body', loft(o(3.4), h - 1.4, o(4.6), h - 0.4), loft(top, h - 0.4, hole, h - 0.4));
  k.put('gloss', turned([[R, h - 0.4], [R, h - 4], [R - 2.4, h - 4.2], [R - 2.4, h - 3], [R - 3.4, h - 3], [R - 3.4, h - 6]]));
  k.light(turned([[R - 3.4, h - 5], [R - 5.6, h - 5.6]]), wheel, 1);
  mirror(k, (i) => circle(R - 5.6 - i), h - 6.4, { n: 7, step: 4, shrink: 0.75, w: 0.85, fade: 0.78 });
  deepBadge(k, 21, h - 5, 2.8, 5);
}
/** The Core Nex Digital's fixed display, with the readings on Cooler Master's own pictures. */
const coreNexReadout = (edge: P[]): Draw => (g) => {
  // Bars along the edge, amber on the upper left where the load climbs.
  const run = (from: number, to: number, ink: string, w: number) => {
    const at = (t: number): P => {
      const n = edge.length;
      const [i, f] = [Math.floor(t * n), (t * n) % 1];
      const [p, q] = [edge[i % n]!, edge[(i + 1) % n]!];
      return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    };
    g.strokeStyle = ink;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i <= 8; i++) {
      const [x, y] = at((from + ((to - from) * i) / 8 + 1) % 1);
      g.lineTo(x, -y);
    }
    g.stroke();
  };
  const N = 18;
  for (let i = 1; i < N; i++) run((i + 0.56) / N, (i + 1.44) / N, i === 1 ? '#ff7a1f' : i === 2 || i === 3 ? '#ff9d2b' : '#7a45ff', i < 4 ? 1.5 : 1.1);
  const put = (text: string, w: number, x: number, y: number, ink: string, tall = 1, style = '700') => {
    g.save();
    g.translate(x, 0);
    word(text, w, y, ink, style, tall)(g);
    g.restore();
  };
  const [white, grey, violet] = ['#f6f7fa', '#5d5f66', '#7a45ff'];
  put('52', 13, 9, -14.6, white, 1.05);
  put('°C', 4, 18.4, -11.4, white);
  put('CPU', 7, -13, -15, grey, 1, '500');
  g.strokeStyle = white;
  g.lineWidth = 0.5;
  g.beginPath();
  g.roundRect?.(-6.6, -19.5, 2.2, 10, 1.1);
  g.stroke();
  g.fillStyle = violet;
  g.fillRect(-6, -14.6, 1, 4.6);
  g.strokeStyle = grey;
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-19, -5.6);
  g.lineTo(20, -5.6);
  g.stroke();
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [x, y] of [[-20, 12.2], [-20, 2.4], [-11, -2.4], [-2, 2.4], [-2, 12.2], [-11, 17]] as const) g.lineTo(x, y);
  g.closePath();
  g.stroke();
  put('88', 8.4, -12, 5.6, white, 1.1);
  put('%', 2.6, -5.6, 7.4, white);
  put('CPU', 6.4, -11, 12.4, violet, 1, '500');
  put('2860', 12.4, 12, -0.6, white, 1.1);
  put('RPM', 6.6, 15, 4.6, grey, 1, '500');
  put('5.22', 9.6, 13.4, 10.6, white, 1.1);
  put('GHz', 6.6, 15, 16, grey, 1, '500');
};

/** The pieces `make` draws on the head's right side (u along the side, v up it), put on all four sides. */
const sides = (k: Head, m: Mat, make: (half: number) => THREE.BufferGeometry[], only: number[] = [0, 1, 2, 3], w = k.w, d = k.d) => {
  for (const i of only) {
    const [out, half] = i % 2 ? [d / 2, w / 2] : [w / 2, d / 2];
    for (const g of make(half)) k.put(m, g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(out, 0, 0).rotateZ((i * Math.PI) / 2));
  }
};
/** ASUS Prime LC: a tiled body under a smaller block, whose face is a grid of lit dots with ASUS across it. */
function primeHead(k: Head) {
  const { h } = k;
  const o = (i: number) => rrectPts(k.w - 2 * i, k.d - 2 * i, 9 - i / 2);
  const step = h - 18;
  k.put('copper', turned([[27, 0], [27, 2.4]]), turned([[27, 0], [0.01, 0]]));
  k.put('foot', ...solid([o(1.5), 2.4], [o(1), 6.5]));
  k.put('body', ...solid([o(1), 6.5], [o(0.5), 7.5], [o(0.5), step - 1], [o(1.4), step]));
  const top = (i: number) => rrectPts(53 - 2 * i, 57 - 2 * i, 7 - i);
  k.put('body', loft(top(0), step, top(0), h - 1), loft(top(0), h - 1, top(1), h), loft(top(1), h, top(4.4), h), loft(top(4.4), h, top(4.4), h - 0.6));
  const glass = rrectPts(44.2, 48.2, 2.6);
  k.put('gloss', face(glass, h - 0.6));
  // Two rows of tiles down each side.
  const row = (step - 9.5) / 2;
  sides(k, 'body', (half) => {
    const n = 6;
    const pitch = (2 * half - 11) / n;
    return Array.from({ length: n * 2 }, (_, i) => plate(rrectPts(pitch - 0.8, row - 0.8, 0.8, 2), -0.6, 0, 0.2).translate(((i % n) - (n - 1) / 2) * pitch, 8.2 + row * (i < n ? 0.5 : 1.5), 0));
  });
  for (const y of [-16, 16]) k.put('black', new THREE.CircleGeometry(1.5, 16).rotateY(-Math.PI / 2).translate(-k.w / 2 - 0.02, y, 9.6));
  const NX = 10;
  const NY = 11;
  const dots: THREE.BufferGeometry[] = [];
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < NY; j++) {
      const [x, y] = [(i - (NX - 1) / 2) * 4.2, (j - (NY - 1) / 2) * 4.2];
      // The name takes the place of the dots on the right of the middle row.
      if (Math.abs(y) < 3 && x > -8) continue;
      dots.push(face(rrectPts(1.4, 1.4, 0.3, 2).map(([a, b]) => [a + x, b + y] as P), h - 0.5));
    }
  k.light(merge(dots), (x, y) => (x + y) / 160, 0.9);
  k.light(new THREE.PlaneGeometry(29, 6.6).translate(7, 0, h - 0.55), (x, y) => (x + y) / 160, 0.9);
  k.print('asus prime', 30, 7.4, (g) => {
    g.fillStyle = '#060708';
    g.fillRect(-15, -3.7, 30, 7.4);
    g.globalCompositeOperation = 'destination-out';
    iconMark(ASUS, 28, '#000')(g);
    g.globalCompositeOperation = 'source-over';
  }, 7, 0, h - 0.45, true);
  k.tube = { z: 18, face: [k.w / 2 - 0.5, k.w / 2 - 0.5] };
}
/** TUF Gaming LC III: a square block with cut corners, armoured sides and the lit TUF mark under black glass. */
function tufHead(k: Head) {
  const { h } = k;
  const o = (i: number) => chamfered(k.w - 2 * i, k.d - 2 * i, 13 - i * 0.6);
  k.put('copper', ...solid([rrectPts(56, 56, 6), 0], [rrectPts(56, 56, 6), 2]));
  k.put('foot', ...solid([o(1), 2], [o(1), 6]));
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) k.put('foot', turned([[4, 2], [4, 5.4], [0.01, 5.4]], 20).translate(x * 32, y * 33.6, 0));
  k.put('body', ...solid([o(2.2), 6], [o(1.6), h - 6], [o(3.4), h - 4.4]));
  // Shells over the four flat sides, a groove down the middle of each, and the rim's segments round the face.
  const panel = (half: number, lo: number, hi: number) => {
    const b = half - 13.6;
    return [-1, 1].map((s) => plate([[s * 0.6, lo], [s * b, lo], [s * b, hi], [s * 0.6, hi]], -1.6, 0, 0.5));
  };
  sides(k, 'body', (half) => panel(half, 23, h - 5));
  sides(k, 'body', (half) => {
    const b = half - 13.6;
    return [plate([[-b, 7], [b, 7], [b, 22], [b - 4, 22], [b - 6, 25], [6 - b, 25], [4 - b, 22], [-b, 22]], -1.6, 0.1, 0.5)];
  });
  k.put('cap', loft(o(1.6), h - 6, o(0.4), h - 5), loft(o(0.4), h - 5, o(0.4), h - 2.4), loft(o(0.4), h - 2.4, o(2.4), h - 1.2), loft(o(2.4), h - 1.2, o(3.2), h - 1.2));
  k.put('foot', loft(o(3.2), h - 1.2, o(3.2), h - 0.4), loft(o(3.2), h - 0.4, o(5), h - 0.1), loft(o(5), h - 0.1, o(5.2), h - 0.4));
  k.put('gloss', face(o(5.2), h - 0.4));
  const rim: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++)
    for (let j = -2; j <= 2; j++) {
      const along = i % 2 ? k.w : k.d;
      const out = (i % 2 ? k.d : k.w) / 2 - 1.5;
      rim.push(plate(rrectPts(0.5, 2.2, 0.2, 1), h - 2.2, h - 0.9, 0).translate(j * (along / 2 - 13) * 0.42, -out, 0).rotateZ((i * 90 + 90) * RAD));
    }
  k.put('black', ...rim);
  // The mark is a window over the lights: a hue across it, as in ASUS's own pictures.
  const W = 46;
  k.light(merge(TUF_SLABS.map((p) => face([...p].reverse().map(([x, y]) => [x * W, -y * W] as P), h - 0.3))), (x, y) => 0.3 - x / 130 + y / 400, 0.95);
  // Prints on the sides: TUF up the rear one, the mark on the top one.
  const dark = k.white ? '#a4a8ae' : '#0b0c0d';
  k.stand(`tuf side ${k.white}`, 40, 40, (g) => {
    g.save();
    g.rotate(-Math.PI / 2);
    word('TUF', 30, 7, dark, '900', 1.1)(g);
    word('GET TUF · GAME TOUGH', 34, -8, dark, '700')(g);
    g.restore();
  }, 2, 0, 42);
  k.stand(`tuf mark ${k.white}`, 18, 18, tufMark(16, dark), 1, 0, 15.6);
  k.stand(`tuf mark ${k.white}`, 18, 18, tufMark(16, dark), 3, 0, 15.6);
  k.tube = { z: 18, face: [k.w / 2 - 1.6, k.w / 2 - 1.6] };
}
/** Black glass r mm round with this mark left clear. */
const clearMark = (r: number, mark: Draw): Draw => (g) => {
  g.fillStyle = '#060708';
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  mark(g);
  g.globalCompositeOperation = 'source-over';
};
/** ROG Strix LC III: a round head in a bayonet collar, the ROG eye lit under black glass, or a round screen. */
function strixHead(k: Head, screen: boolean) {
  const { h } = k;
  const R = k.w / 2;
  k.put('copper', turned([[27, 0], [27, 2]]), turned([[27, 0], [0.01, 0]]));
  k.put('foot', turned([[31, 2], [31, 7]]));
  legs(k, 33.4);
  k.put('body', turned([[33.4, 6], [33.8, 7], [33.8, h - 20], [32.8, h - 19], [32.8, h - 17]]));
  // A knurled band under the collar.
  k.put('cap', turned([[33.8, h - 24], [34.4, h - 23.6], [34.4, h - 21.4], [33.8, h - 21]]));
  const teeth: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 90; i++) teeth.push(new THREE.BoxGeometry(0.5, 1, 2).translate(34.3, 0, h - 22.5).rotateZ(i * 4 * RAD));
  k.put('cap', merge(teeth));
  const face0 = screen ? 28 : 29.4;
  k.put('body', turned([[32.8, h - 17], [R - 1.4, h - 16.4], [R - 1.4, h - 1.4], [R - 2.4, h - 0.5], [face0 + 0.8, h - 0.5], [face0, h - 1.2]]));
  // The collar's three claws, each with a ribbed grip at one end.
  for (let i = 0; i < 3; i++) {
    const [a, b] = [i * 120 - 6, i * 120 + 86];
    const arc = (r: number, from: number, to: number): P[] => Array.from({ length: 25 }, (_, j) => [r * Math.cos((from + ((to - from) * j) / 24) * RAD), r * Math.sin((from + ((to - from) * j) / 24) * RAD)]);
    k.put('body', plate([...arc(R, a, b), ...arc(R - 4, b, a)], h - 15.5, h, 0.5));
    for (let j = 0; j < 6; j++) k.put('cap', new THREE.BoxGeometry(1.2, 0.7, 8).translate(R - 1.1, 0, h - 9).rotateZ((b + 4 + j * 3.2) * RAD));
  }
  k.tube = { z: 17, face: [33.4, 33.4] };
  k.put('gloss', new THREE.CircleGeometry(face0, 64).translate(0, 0, h - 1.2));
  if (screen) {
    for (const turn of [0, 1])
      k.print(`strix rim ${k.white} ${turn}`, 66, 66, (g) => {
        g.save();
        g.rotate(turn * Math.PI + 0.45);
        [...'ROG STRIX'].forEach((ch, i) => {
          g.save();
          g.rotate((i - 4) * 0.075);
          g.translate(0, -31.2);
          if (ch !== ' ') word(ch, ch === 'I' ? 0.5 : 1.7, 0, k.white ? '#9ea2a8' : '#5b5d62', '700')(g);
          g.restore();
        });
        g.restore();
      }, 0, 0, h + 0.02 - 0.5);
    return;
  }
  // The eye is clear glass over the lights, the rest of the glass is black.
  k.light(new THREE.CircleGeometry(27, 48).translate(0, 0, h - 1.15), (x, y) => 0.7 + x / 90 + y / 200);
  k.print('rog strix eye', 56, 56, clearMark(28, iconMark(ROG, 48, '#000')), 0, 0, h - 1.05);
}

/** How far off the socket's middle the Ryujin III's box sits (away from its tubes), and its screen off the socket's middle. */
const RYUJIN_BOX = 5;
export const RYUJIN_SCREEN: P = [0, RYUJIN_BOX + 2.4];
/** Slanted slots over w x h, thin ones and, inside `mark`, `thick` ones: how the Ryujin III's vents show the ROG eye. */
const vents = (w: number, h: number, ink: string, mark: Draw, thick: number): Draw => (g) => {
  const slots = (t: number) => {
    g.strokeStyle = ink;
    g.lineCap = 'round';
    g.lineWidth = t;
    for (let x = -w; x < w; x += 3.1) {
      // Each slot runs down to the right and stops at the panel's edges.
      const [a, b] = [Math.max(-w / 2, x - h / 3), Math.min(w / 2, x + h / 3)];
      if (b - a < 1.5) continue;
      g.beginPath();
      g.moveTo(a, (a - x) * 1.5);
      g.lineTo(b, (b - x) * 1.5);
      g.stroke();
    }
  };
  slots(thick || 1.5);
  g.globalCompositeOperation = thick ? 'destination-in' : 'destination-out';
  mark(g);
  g.globalCompositeOperation = 'source-over';
  if (thick) slots(0.95);
};
/** ASUS ROG Ryujin III: a cooling fan under a vented box whose top is a wide screen; the Extreme's box is rounder, with a raised eye. */
function ryujin(k: Head, x: boolean) {
  const { h, white } = k;
  const [W, D] = [k.w, 80];
  const z0 = x ? 45 : 42.5;
  const lid = h - (x ? 10 : 8);
  const box = (i: number): P[] => move(x ? rrectPts(W - 2 * i, D - 2 * i, Math.max(0.5, 5 - i)) : chamfered(W - 2 * i, D - 2 * i, Math.max(0.4, 1.6 - i * 0.5)), 0, RYUJIN_BOX);
  const win = (i: number): P[] => rrectPts(71.6 + 2 * i, 54 + 2 * i, x ? 1 + i * 0.6 : 0.5).map(([a, b]) => [a + RYUJIN_SCREEN[0], b + RYUJIN_SCREEN[1]]);
  // Cold plate, pump and the bracket, then the eight-sided fan housing the box sits on.
  coldPlate(k, 53, 12);
  legs(k, 33);
  k.put('body', ...solid([chamfered(62, 62, 12), 14], [chamfered(72, 72, 13), 17], [chamfered(72, 72, 13), 30], [chamfered(64, 64, 12), z0]));
  k.put('body', face(box(1), z0), loft(box(0.6), z0, box(0), z0 + 0.8), loft(box(0), z0 + 0.8, box(0), lid));
  const top = x ? 'body' : 'plate';
  k.put(top, loft(box(0), lid, box(0), h - 0.8), loft(box(0), h - 0.8, box(0.8), h));
  // The face round the screen: flat on the Ryujin III, a rounded rim stepping down to the glass on the Extreme.
  const ring = shapeOf(box(0.8));
  ring.holes.push(new THREE.Path(win(x ? 3.4 : 0.4).map(([a, b]) => new THREE.Vector2(a, b))));
  k.put(top, new THREE.ShapeGeometry(ring).translate(0, 0, h));
  if (x) k.put(top, loft(win(3.4), h, win(2.4), h - 1.6), loft(win(2.4), h - 1.6, win(0.4), h - 1.6));
  k.put('gloss', face(win(0.4), h - (x ? 1.6 : 0.5)));
  k.paint.body = white ? { color: '#e9ebee', roughness: 0.5 } : x ? { color: '#2b2c2f', roughness: 0.6, metalness: 0.15 } : { color: '#3a3b3e', roughness: 0.5, metalness: 0.45 };
  k.paint.plate = white ? { color: '#eef0f2', roughness: 0.42, metalness: 0.1 } : { color: '#5a5b5e', roughness: 0.4, metalness: 0.7 };
  const dark = white ? '#a9adb3' : '#08090a';
  const [vh, vz] = [lid - z0 - 5, (lid + z0) / 2];
  for (const side of [0, 1, 2, 3]) {
    const w = (side % 2 ? W : D) - 7;
    // The right and left faces carry the eye, the other two the letters.
    const mark: Draw = side % 2 ? word('ROG', w * 0.86, 0, '#000', '900') : iconMark(ROG, 50, '#000');
    // The box sits off the socket's middle: the prints on its two long sides follow it.
    const u = side === 0 ? RYUJIN_BOX : side === 2 ? -RYUJIN_BOX : 0;
    if (!x) k.stand(`ryujin vent ${side % 2} ${white}`, w, vh, vents(w - 2, vh - 1, dark, mark, 2.1), side, u, vz);
    else {
      k.stand(`ryujin x vent ${side % 2} ${white}`, w, vh, (g) => {
        vents(w - 2, vh - 1, dark, side % 2 ? mark : iconMark(ROG, 56, '#000'), 0)(g);
        if (side % 2) word('ROG', w * 0.8, 0, dark, '900')(g);
        else {
          const c = g.createLinearGradient(3, 5, 21, 20);
          c.addColorStop(0, white ? '#8f939a' : '#5f6166');
          c.addColorStop(0.5, white ? '#d8dadd' : '#2a2b2e');
          c.addColorStop(1, white ? '#9a9ea5' : '#46474b');
          iconMark(ROG, 50, c)(g);
        }
      }, side, u, vz);
    }
  }
  if (!x) k.stand(`ryujin rog ${white}`, 14, 4, word('ROG', 11, 0, white ? '#a9adb3' : '#c9ccd1', '900'), 1, -W / 2 + 10, lid + 3);
  const low = RYUJIN_BOX - 40;
  k.print(`ryujin name ${x} ${white}`, 74, 4, (g) => {
    // Low, wide letters, set well apart.
    g.scale(1, x ? 0.42 : 0.55);
    word('REPUBLIC OF GAMERS', x ? 66 : 68, 0, white ? '#b3b7bd' : '#0c0d0e', '700', 1.4)(g);
  }, 0, low + (x ? 2.6 : 8), h + 0.03);
  if (x)
    k.print(`ryujin badge ${white}`, 34, 7, (g) => {
      const edge: P[] = [[-16, -3], [16, -3], [16, 2.8], [-11, 2.8]];
      g.strokeStyle = white ? '#b3b7bd' : '#0c0d0e';
      g.lineWidth = 0.5;
      g.beginPath();
      for (const [a, b] of edge) g.lineTo(a, b);
      g.closePath();
      g.stroke();
      g.translate(3, 0);
      word('ROG', 17, 0, white ? '#2a2c30' : '#0c0d0e', '900', 1)(g);
    }, 25, low + 8.4, h + 0.03);
  k.tube = { z: 21, face: [36, 36] };
}

/** ASUS ProArt LC: a plain metal block, ribbed on the right of a white light bar with six gold marks beside it. */
function proartHead(k: Head) {
  const { h } = k;
  const [x, y] = [k.w / 2, k.d / 2];
  coldPlate(k, 56, 8);
  // The face's profile from left to right: flat, then six ribs with narrow grooves between them.
  const [from, n] = [-3.6, 6];
  const pitch = (x - from) / n;
  const top: P[] = [[-x, 8], [-x, h - 0.5], [-x + 0.5, h], [from - 1, h]];
  for (let i = 0; i < n; i++) top.push([from + i * pitch, h - 1.6], [from + i * pitch + 1.2, h - 0.3], [from + (i + 0.5) * pitch, h], [from + (i + 1) * pitch - 1.4, h - 0.3]);
  top.push([x, h - 1.6], [x, 8]);
  // Drawn upright, x along and height up, then laid back so it runs from the bottom edge to the top one.
  k.put('body', new THREE.ExtrudeGeometry(shapeOf([...top].reverse()), { depth: k.d, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y, 0));
  k.paint.body = { color: '#2e2f32', roughness: 0.5, metalness: 0.55 };
  // The bracket: a strip down each side with an eye at both ends.
  for (const s of [1, -1]) {
    k.put('foot', plate(rrectPts(8, 84, 2).map(([a, b]) => [a + s * 39, b] as P), 4, 6, 0.2));
    for (const t of [1, -1]) {
      const ear = shapeOf(move(circle(5, 24), s * 40.6, t * 44));
      ear.holes.push(new THREE.Path(move(circle(2.6, 20), s * 40.6, t * 44).map(([a, b]) => new THREE.Vector2(a, b))));
      k.put('foot', block(ear, 4, 6, 6, 0.2));
    }
    for (const b of [-9, 9]) k.put('silver', new THREE.CylinderGeometry(1.8, 1.8, 2, 16).rotateZ(Math.PI / 2).translate(s * (x + 1), b, 14));
  }
  k.put('rib', plate(rrectPts(2.6, 67, 1.29), h - 0.4, h + 0.25, 0.1));
  k.paint.rib = { color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.6 };
  const gold = '#c8a878';
  k.print('proart face', 34, 74, (g) => {
    g.fillStyle = gold;
    for (let i = 0; i < 6; i++) g.fillRect(11, -33.4 + i * 13.36 - 0.3, 2.3, 0.6);
    g.translate(-4, 31.4);
    word('ProArt', 16.4, 0, gold, '400')(g);
  }, -21, 0, h + 0.04);
  k.tube = { z: 24, face: [x, y] };
}

/**
 * MSI MPG CoreLiquid P22 and P13: a round screen on a drum that flares into a square plate, open on one side for the
 * tubes. The P22's plate has cut corners and brushed parts, the P13's is plain with rounded corners under a domed glass.
 */
function msiDrum(k: Head, p13: boolean) {
  const { h } = k;
  coldPlate(k, 54, 9);
  const [x, y] = [k.w / 2, k.d / 2];
  // One side is open where the tubes come out.
  const outline = (i: number): P[] => {
    const pts = p13 ? rrectPts(k.w - 2 * i, k.d - 2 * i, 8 - i) : chamfered(k.w - 2 * i, k.d - 2 * i, 4 - i * 0.6);
    const at = pts.findIndex(([a, b], n) => a > x - i - 0.01 && b < 0 && pts[(n + 1) % pts.length]![1] > 0);
    const from = at < 0 ? pts.length - 1 : at;
    return [...pts.slice(from + 1), ...pts.slice(0, from + 1), [x - i, -18 - i], [x - 13, -18 - i], [x - 13, 19 + i], [x - i, 19 + i]];
  };
  const T = 21;
  if (p13) k.put('body', loft(outline(0.4), 9, outline(0), 10), loft(outline(0), 10, outline(0), T - 2.4), loft(outline(0), T - 2.4, outline(0.8), T - 0.7), loft(outline(0.8), T - 0.7, outline(2.4), T), face(outline(2.4), T));
  else k.put('body', loft(outline(1), 9, outline(0), 10), loft(outline(0), 10, outline(0), T - 3), loft(outline(0), T - 3, outline(3), T), face(outline(3), T));
  k.put('black', face(outline(1).map(([a, b]) => [a - 0.2, b * 0.99] as P), 9.2));
  const R = p13 ? 32 : 29.7;
  if (p13) {
    k.put('body', turned([[30.5, T - 0.1], [29.6, T + 1.5], [29.8, T + 10], [R - 1, h - 8], [R - 0.3, h - 6.4]], 96));
    k.put('silver', turned([[R - 0.3, h - 6.4], [R, h - 6], [R, h - 5.4]], 96));
    k.paint.silver = { color: k.white ? '#d8dadd' : '#4d4e52', roughness: 0.25, metalness: 0.7 };
    k.put('gloss', turned([[R, h - 5.4], [R - 0.4, h - 3.4], [R - 1.6, h - 1.7], [R - 3.2, h - 0.6], [27.4, h - 0.1], [0.01, h - 0.1]], 96));
  } else {
    k.put('body', turned([[33.4, T - 0.1], [31.6, T + 1.8], [30.4, T + 5], [29.7, T + 10], [R, h - 4.2]], 96));
    k.put('black', turned([[R, h - 4.2], [R - 0.7, h - 4], [R - 0.7, h - 3.3], [R, h - 3.1]], 96));
    k.put('body', turned([[R, h - 3.1], [R, h - 0.6], [R - 0.5, h], [28.5, h], [28.3, h - 0.4]], 96));
    k.put('gloss', turned([[28.4, h - 0.4], [0.01, h - 0.4]], 96));
    const ink = k.white ? '#c3c6cb' : '#0f1011';
    // Finely brushed towards two of the corners, and the series' name in one.
    const brush = (key: string, s: 1 | -1) =>
      k.print(`msi brushed ${key} ${ink}`, 30, 30, (g) => {
        g.strokeStyle = ink;
        g.globalAlpha = 0.4;
        g.lineWidth = 0.16;
        for (let i = 0; i < 52; i++) {
          const a = -14.6 + i * 0.56;
          g.beginPath();
          g.moveTo(s * a, -s * -14.6);
          g.lineTo(s * a, -s * Math.min(14.6, a + 14.6 + 2.2 * Math.sin(i * 1.9)) + s * 0);
          g.stroke();
        }
        g.globalAlpha = 1;
      }, -s * (x - 18.4), s * (y - 18.4), T + 0.04);
    brush('a', 1);
    brush('b', -1);
    k.print(`mpg ${ink}`, 6, 17, (g) => {
      g.rotate(-Math.PI / 2);
      g.transform(1, 0, -0.35, 1, 0, 0);
      word('MPG', 13.5, 0, ink, '700')(g);
    }, -x + 6.6, 21.5, T + 0.08);
  }
  k.tube = { z: 27.6, face: p13 ? [30.4, 30.4] : [31, 31] };
}

/** Noctua's owl, as it is cut into the faceplate: half filled in, half in line. 25 mm wide. */
const noctuaOwl = (ink: string, hole: string): Draw => (g) => {
  g.scale(25.2 / 985, 25.2 / 985);
  g.translate(-562, -486);
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(64, 158);
  g.lineTo(470, 136);
  g.quadraticCurveTo(545, 140, 553, 215);
  g.lineTo(566, 850);
  g.lineTo(180, 865);
  g.quadraticCurveTo(105, 840, 101, 780);
  g.lineTo(96, 460);
  g.quadraticCurveTo(105, 330, 172, 262);
  g.closePath();
  g.fill();
  g.fillStyle = hole;
  // The shade under the brow, the pupil and the eye's rim.
  g.beginPath();
  g.moveTo(503, 535);
  g.lineTo(560, 585);
  g.lineTo(566, 746);
  g.lineTo(438, 640);
  g.quadraticCurveTo(490, 600, 503, 535);
  g.fill();
  g.beginPath();
  g.moveTo(298, 362);
  g.lineTo(364, 420);
  g.arc(400, 455, 42, 3.9, 1.0, true);
  g.lineTo(436, 484);
  g.lineTo(468, 510);
  g.quadraticCurveTo(440, 562, 385, 562);
  g.bezierCurveTo(310, 550, 280, 450, 298, 362);
  g.fill();
  g.strokeStyle = hole;
  g.lineWidth = 15;
  g.beginPath();
  g.moveTo(238, 314);
  g.bezierCurveTo(130, 420, 170, 640, 345, 650);
  g.quadraticCurveTo(400, 650, 440, 632);
  g.stroke();
  g.strokeStyle = g.fillStyle = ink;
  g.lineWidth = 34;
  for (const [y, x] of [[133, 1032], [189, 975]] as const) {
    g.beginPath();
    g.moveTo(582, y + 90);
    g.quadraticCurveTo(586, y + 10, 645, y + 8);
    g.lineTo(x, y - 2);
    g.stroke();
    g.beginPath();
    g.arc(x, y - 2, 24, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.moveTo(585, 200);
  g.lineTo(606, 832);
  g.lineTo(960, 822);
  g.quadraticCurveTo(1030, 815, 1032, 750);
  g.lineTo(1012, 430);
  g.quadraticCurveTo(1000, 290, 918, 240);
  g.lineTo(650, 248);
  g.quadraticCurveTo(600, 255, 588, 310);
  g.moveTo(596, 490);
  g.quadraticCurveTo(610, 450, 715, 450);
  g.stroke();
  for (const [x, y] of [[715, 450], [618, 728]] as const) {
    g.beginPath();
    g.arc(x, y, 23, 0, 7);
    g.fill();
  }
};
/** Noctua NL-LC1: a round sound-damping shell with thin fins and a scoop for each screw, cut flat where the tubes leave. */
function noctuaHead(k: Head) {
  const { h } = k;
  const R = k.d / 2 - 2.6;
  // The tubes leave to the right; the magnetic faceplate is turned so that the owl stays upright.
  const put = (m: Mat, ...g: THREE.BufferGeometry[]) => k.put(m, ...g.map((q) => q.rotateZ(Math.PI / 2)));
  coldPlate(k, 55.5, 13);
  // The bracket: a rounded wing on each side.
  put('black', ...solid([rrectPts(k.d - 1, 52, 25), 13], [rrectPts(k.d - 1, 52, 25), 15.2]));
  const N = 360;
  const near = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
  const ease = (t: number) => {
    const u = Math.min(1, Math.max(0, t));
    return u * u * (3 - 2 * u);
  };
  /** The shell at height z: `r` its round part, `flat` how far off the tube side is. */
  const ring = (r: number, flat: number, fin: number, scoop: number): P[] =>
    Array.from({ length: N }, (_, i) => {
      const a = (i / N) * 360;
      let q = r;
      // Each fin rises slowly on one side and drops sharply on the other, towards the scoop or the top.
      for (const [at, dir] of [[66, 1], [114, -1], [21, -1], [159, 1], [-21, 1], [201, -1]] as const) {
        const d = ((a - at + 540) % 360) - 180;
        const away = d * dir;
        if (away >= 0 && away < 9) q = Math.max(q, r + fin * (1 - away / 9) ** 2);
        else if (away < 0 && away > -2) q = Math.max(q, r + fin * (1 + away / 2));
      }
      const s = Math.min(near(a, 0), near(a, 180));
      q -= scoop * (1 - ease((s - 7) / 5));
      const [x, y] = [q * Math.cos(a * RAD), q * Math.sin(a * RAD)];
      if (y > -flat) return [x, y];
      return [x, -flat];
    });
  const levels: [P[], number][] = [];
  for (const [z, inset, flat, fin, scoop] of [
    [18, 0, 38, 0, 11], [30, 0.1, 37.4, 0.2, 10.4], [42, 0.3, 36.6, 1, 9.6], [50, 0.5, 36, 1.8, 8.6], [55, 0.8, 35.6, 2.4, 7], [59, 1.4, 35.2, 2.6, 4.6],
    [62, 2.2, 34.6, 2.4, 2.2], [64.5, 3.2, 34, 2, 0.6], [66.5, 4.4, 33.2, 1.4, 0], [68.2, 6, 32.2, 0.8, 0], [69.3, 7.8, 31.2, 0.2, 0], [h - 0.1, 10, 30, 0, 0],
  ] as const) levels.push([ring(R - inset, flat, fin, scoop), z]);
  // One skin through all of them, shaded round.
  const skin = new THREE.BufferGeometry();
  skin.setAttribute('position', new THREE.Float32BufferAttribute(levels.flatMap(([p, z]) => p.flatMap(([x, y]) => [x, y, z])), 3));
  const idx: number[] = [];
  for (let l = 1; l < levels.length; l++)
    for (let i = 0; i < N; i++) {
      const [q, r] = [(l - 1) * N + i, (l - 1) * N + ((i + 1) % N)];
      idx.push(q, r, r + N, q, r + N, q + N);
    }
  skin.setIndex(idx);
  skin.computeVertexNormals();
  put('body', skin.toNonIndexed());
  const last = levels[levels.length - 1]!;
  const lip = 25.4;
  const top = shapeOf(last[0]);
  top.holes.push(new THREE.Path(circle(lip, 96).map(([x, y]) => new THREE.Vector2(x, y))));
  put('body', new THREE.ShapeGeometry(top).translate(0, 0, last[1]));
  put('body', turned([[lip, h - 1.6], [lip, h - 0.1]], 96).scale(-1, 1, 1));
  k.paint.body = { color: '#3a3c41', roughness: 0.62, metalness: 0.05 };
  put('black', face(ring(R - 1, 37, 0, 11), 18));
  // The tab at the edge that lets the faceplate out.
  for (const s of [1, -1]) put('black', new THREE.BoxGeometry(0.35, 4.6, 0.3).translate(s * 9, -26, h - 0.12));
  put('body', plate(rrectPts(8.6, 2, 0.6, 3).map(([x, y]) => [x, y - 27.1] as P), h - 0.2, h + 0.15, 0.1));
  // The magnetic metal faceplate.
  k.put('plate', turned([[24.8, h - 1.4], [24.8, h - 0.5], [24.4, h - 0.3], [0.01, h - 0.3]], 96));
  k.paint.plate = { color: '#5a3a26', roughness: 0.38, metalness: 0.75 };
  k.print('noctua face', 48, 48, (g) => {
    g.strokeStyle = '#f3f2ef';
    g.lineWidth = 1.7;
    g.beginPath();
    g.arc(0, 0, 22.4, 0, 7);
    g.stroke();
    noctuaOwl('#f3f2ef', '#5b5f6b')(g);
  }, 0, 0, h - 0.24);
  // The sprung screws down in the scoops.
  for (const s of [1, -1]) {
    put('foot', new THREE.CylinderGeometry(3.4, 3.4, 9, 20).rotateX(Math.PI / 2).translate(s * (R - 5.5), 0, 19.6));
    put('silver', new THREE.CylinderGeometry(2, 2, 0.4, 16).rotateX(Math.PI / 2).translate(s * (R - 5.5), 0, 24.2));
  }
  k.paint.silver = { color: '#55585e', roughness: 0.35, metalness: 0.7 };
  k.tube = { z: 29, face: [36.5, R - 11] };
}

/** A rounded square whose sides bulge a little, `w` wide. */
const bulged = (w: number, n = 96): P[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const r = (w / 2) * (Math.abs(c) ** 5.2 + Math.abs(s) ** 5.2) ** (-1 / 5.2);
    return [r * c, r * s];
  });
/** DeepCool LP: a dot matrix behind black glass in a wide lit rim, on a grey metal block. */
function deepcoolLp(k: Head) {
  const { h } = k;
  const o = (i: number) => bulged(k.w - 2 * i);
  coldPlate(k, 56, 8);
  k.put('foot', ...solid([o(9), 8], [o(4), 14], [o(1.4), 17]));
  k.put('body', ...solid([o(1.2), 17], [o(0.6), h - 14], [o(0.6), h - 13.6]));
  k.paint.body = k.white ? { color: '#e9ebee', roughness: 0.5 } : { color: '#85878a', metalness: 0.65, roughness: 0.42 };
  k.light(loft(o(0.2), h - 13.6, o(0), h - 5), wheel, 0.85, true);
  k.put('gloss', loft(o(0), h - 5, o(0.4), h - 4.2));
  k.light(loft(o(0.4), h - 4.2, o(2.6), h - 2.2), wheel, 1, true);
  k.light(loft(o(2.6), h - 2.2, o(6.2), h - 0.8), wheel, 0.9, true);
  k.put('gloss', ...solid([o(6.2), h - 0.9], [o(6.4), h - 0.2]));
  k.print('deepcool lp', 60, 60, lpDots, 0, 0, h, true);
  k.tube = { z: 19, face: [k.w / 2 - 1, k.w / 2 - 1] };
}
/** The LP's 14 x 13 dots as DeepCool pictures them: the CPU temperature over a bar for each core. */
const LP_DOTS = ['.###.###.#....', '.#.....#...##.', '.###..##..#...', '.#.#...#..#...', '.###.###...##.', '..............', '..............', '...#..........', '#..#.....#..#.', '#..#...#.#..##', '#.###..###.###', '#####.########', '##############'];
const lpDots: Draw = (g) => {
  g.fillStyle = '#f4f6f8';
  LP_DOTS.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== '#') return;
      g.beginPath();
      g.roundRect?.((x - 6.5) * 3.83 - 1.62, (y - 6) * 3.83 + 0.35, 3.24, 3.24, 0.5);
      g.fill();
    }),
  );
};
/** DeepCool LQ: a dashboard of lit figures behind black glass, a lit rim in two steps, black block. */
function deepcoolLq(k: Head) {
  const { h } = k;
  const o = (i: number) => rrectPts(k.w - 2 * i, k.d - 2 * i, 15.5 - i);
  coldPlate(k, 56, 8);
  k.put('foot', ...solid([o(9), 8], [o(3), 15]));
  k.put('body', ...solid([o(2), 15], [o(1.4), h - 13], [o(1.4), h - 12.6]));
  k.light(loft(o(0.6), h - 12.6, o(0), h - 11), wheel, 0.7, true);
  k.light(loft(o(0), h - 11, o(0), h - 2), wheel, 0.85, true);
  k.light(loft(o(0), h - 2, o(2), h - 0.4), wheel, 1, true);
  k.light(loft(o(2), h - 0.4, o(5.2), h - 0.4), wheel, 0.6, true);
  k.put('gloss', ...solid([o(5.2), h - 0.5], [o(5.4), h - 0.1]));
  k.print('deepcool lq', 60, 60, lqDash, 0, 0, h, true);
  k.tube = { z: 20, face: [k.w / 2 - 1.6, k.w / 2 - 1.6] };
}
/** The LD's three rows as DeepCool pictures them: power, processor temperature and load. */
const ldRows: Draw = (g) => {
  const ink = '#f4f6f8';
  const small = (t: string, w: number, x: number, y: number, turn = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    word(t, w, 0, ink, '600')(g);
    g.restore();
  };
  ([['176', 'POWER', 'W'], ['058', 'TEMP.', '°C'], ['100', 'USAGE', '%']] as const).forEach(([n, label, unit], i) => {
    const y = -24 + i * 16.4;
    digits(n, -11, y + 0.8, 13.6, ink)(g);
    small(label, 8.4, -16.4, y + 7.6, -Math.PI / 2);
    small(unit, unit === '°C' ? 4 : 2.8, 21.6, y + 12.8);
  });
  small('CPU', 6, -21.4, 0, -Math.PI / 2);
};
/** The LQ's dashboard as DeepCool pictures it: load, clock, power and temperature. */
const lqDash: Draw = (g) => {
  const [teal, white] = ['#4fb8bd', '#f4f6f8'];
  const put = (t: string, w: number, x: number, y: number, ink = white, tall = 1.15) => {
    g.save();
    g.translate(x, 0);
    word(t, w, y, ink, '700', tall)(g);
    g.restore();
  };
  // The load gauge: segments round to 85 %, the last one amber.
  for (let i = 0; i < 22; i++) {
    const a = (130 + i * 13.2) * RAD;
    g.strokeStyle = i < 18 ? teal : i === 18 ? '#d9a441' : '#3a3d42';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(-17.5, -16, 10.2, a, a + 10.8 * RAD);
    g.stroke();
  }
  put('85', 7.6, -18.6, -16.4);
  put('%', 2.8, -12.8, -14.6);
  put('5.47', 11.4, 3.6, -17.8);
  put('GHz', 5.4, 5.2, -10.4, white, 1);
  put('104', 9.4, 20.4, -17.8);
  put('W', 2.6, 21.6, -10.4, white, 1);
  g.strokeStyle = teal;
  g.lineWidth = 0.7;
  g.strokeRect(-1.8, -12, 3, 3);
  g.strokeRect(16, -12, 3, 3);
  g.strokeStyle = '#4a4d52';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-3, -4.8);
  g.lineTo(26, -4.8);
  g.stroke();
  // Thermometer.
  g.strokeStyle = '#a9adb3';
  g.lineWidth = 0.5;
  g.beginPath();
  g.roundRect?.(-22.4, 1, 3, 14, 1.5);
  g.stroke();
  g.fillStyle = teal;
  g.fillRect(-21.6, 7, 1.4, 9);
  g.beginPath();
  g.arc(-20.9, 17, 2.1, 0, Math.PI * 2);
  g.fill();
  put('55', 19.5, 6, 9.4, white, 1.25);
  put('°C', 5.4, 20, 15, white, 1);
};
/** DeepCool LM: a deep sloping bezel round a wide screen, on a cut-corner block with a lit bar down each side. */
function deepcoolLm(k: Head) {
  const { h } = k;
  const o = (i: number) => chamfered(k.w - 2 * i, k.d - 2 * i, 12.6 - i * 0.58);
  const win = (i: number) => chamfered(58 - 2 * i, 43.6 - 2 * i, 1.2);
  coldPlate(k, 56, 8);
  k.put('foot', ...solid([o(7), 8], [o(2), 13]));
  k.put('body', loft(o(2.4), 13, o(1.2), 14.2), loft(o(1.2), 14.2, o(0.4), h - 3), loft(o(0.4), h - 3, o(0), h - 2), loft(o(0), h - 2, o(1.6), h));
  k.put('body', loft(o(1.6), h, win(0), h - 8));
  k.put('gloss', loft(win(0), h - 8, win(0), h - 8.7), face(win(0), h - 8.6));
  k.paint.body = k.white ? { color: '#e4e6e9', roughness: 0.55 } : { color: '#37393c', metalness: 0.35, roughness: 0.55 };
  // A lit slot near the face on every side.
  for (let i = 0; i < 4; i++) {
    const half = (i % 2 ? k.d : k.w) / 2;
    k.light(new THREE.PlaneGeometry(2.4, 40).rotateY(Math.PI / 2).translate(half + 0.1, 0, h - 13).rotateZ((i * Math.PI) / 2), wheel, 1);
  }
  k.tube = { z: 20, face: [k.w / 2 - 1, k.d / 2 - 1] };
}
/** DeepCool MYSTIQUE: a tall glass plate on a faceted metal block, the name down the right-hand slope. */
function mystique(k: Head) {
  const { h } = k;
  // Straight-on outline: flat top and bottom, long sides, corners cut back.
  const o = (i: number, a = 24.5, c = 29.5): P[] => {
    const [x, y] = [k.w / 2 - i, k.d / 2 - i];
    return [[a, y], [-a, y], [-x, c], [-x, -c], [-a, -y], [a, -y], [x, -c], [x, c]];
  };
  const plateAt = (i: number): P[] => {
    const [x, y, r] = [28.4 - i, 35.8 - i, 1.6];
    return [[x - r, y], [-x + r, y], [-x, y - r], [-x, -y + r], [-x + r, -y], [x - r, -y], [x, -y + r], [x, y - r]];
  };
  coldPlate(k, 56, 8);
  k.put('foot', ...solid([o(7), 8], [o(2.4), 14]));
  k.put('body', ...solid([o(1), 14], [o(0.4), h - 20], [o(0), h - 12]));
  k.put('body', loft(o(0), h - 12, plateAt(0), h - 1.4));
  k.paint.body = k.white ? { color: '#e9ebee', roughness: 0.5 } : { color: '#7f8286', metalness: 0.7, roughness: 0.38 };
  k.put('silver', loft(plateAt(0), h - 1.4, plateAt(0.7), h - 0.1), loft(plateAt(0.7), h - 0.1, plateAt(1.2), h - 0.4));
  k.put('gloss', face(plateAt(1.2), h - 0.4));
  // The dark vents down the long sides with a teal line beside them.
  for (const s of [1, -1]) {
    k.put('black', new THREE.BoxGeometry(0.5, 46, 4).translate(s * (k.w / 2 + 0.05), 0, h - 18));
    k.put('rib', new THREE.BoxGeometry(0.5, 46, 1.2).translate(s * (k.w / 2 + 0.1), 0, h - 21.4));
  }
  k.paint.rib = { color: '#3f9ea3', roughness: 0.4 };
  const ink = k.white ? '#a9adb3' : '#dfe1e4';
  const name: Draw = (g) => {
    g.save();
    g.translate(-3, 0);
    word('DEEPCOOL', 20, 0, ink, '600')(g);
    g.translate(14, 0);
    deepcool(4.4, ink)(g);
    g.restore();
  };
  k.slope(`deepcool mystique ${ink}`, 30, 6, name, [33.5, 14, h - 6.6], 46.4);
  k.tube = { z: 20, face: [k.w / 2 - 0.8, k.d / 2 - 0.8] };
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

/** Antec Symphony: a slanted dark plate with the lit sign, eleven bars that shorten down the right, a ribbed edge (straight-on picture). */
function symphonyHead(k: Head) {
  const { h } = k;
  const [w, d] = [k.w / 2, k.d / 2];
  const o = (i: number): P[] => [[w - 3 - i / 2, d - i], [-w + 1.6 + i / 2, d - i], [-w + i, d - 1.6 - i / 2], [-w + i, -12 - i / 4], [-w + 15 + i / 4, -d + i], [w - 4 - i / 2, -d + i], [w - i, -d + 4 + i / 2], [w - i, d - 3 - i / 2]];
  coldPlate(k, 54, 6);
  // The lower left corner is cut back only near the face; under it the block is square.
  if (k.white) k.paint.foot = BODY.white;
  const under = (i: number): P[] => chamfered(k.w - i, k.d - i, 3);
  k.put('foot', ...solid([under(6), 6], [under(2.4), 12], [under(2.4), h - 9]));
  k.put('body', ...solid([o(0), h - 14], [o(0), h - 1.2], [o(1.4), h]));
  const px = (x: number, y: number): P => [(x - 881.5) * 0.1675, (1013 - y) * 0.174];
  const plateOf = (z: number) => face([px(985, 1201), px(877, 829), px(690, 829), px(686, 834), px(686, 1078), px(773, 1201)].reverse(), z);
  k.put('plate', plateOf(h + 0.12));
  k.paint.plate = k.white ? { color: '#dcdee1', roughness: 0.4, metalness: 0.15 } : { color: '#3a3b3e', roughness: 0.36, metalness: 0.45 };
  for (let i = 0; i < 11; i++) {
    const y = 837 + i * 33.6;
    const hue: Hue = () => 0.3 - i * 0.075;
    k.light(face([px(879 + i * 10.8, y), px(885 + i * 10.8, y + 18), px(1002 + i * 3.6, y + 18), px(999 + i * 3.6, y)], h + 0.14), hue);
    if (i === 10) break;
    // The ribs between the bars run on over the right edge and down that side.
    k.put('body', new THREE.BoxGeometry(13 - i * 0.5, 2.6, 1).translate(w - 6.9 + i * 0.25, px(0, y + 26)[1], h + 0.1));
    k.put('body', new THREE.BoxGeometry(1, 2.6, 26).translate(w - 0.1, px(0, y + 26)[1], h - 14));
  }
  const [mx, my] = px(817, 1008);
  for (const p of ANTEC_MARK) k.light(new THREE.ShapeGeometry(shapeOf(p.map(([x, y]): P => [x + mx, y + my]))).translate(0, 0, h + 0.18), (_, y) => 0.78 + ((y - my) / 22) * 0.2);
  // Sprung clip ears at the top, seen past the face.
  for (const x of [-7, 11]) k.put('foot', new THREE.CylinderGeometry(3, 3, 5, 16).rotateX(Math.PI / 2).translate(x, d - 2.6, h - 26));
  k.tube = { z: 22, face: [w - 1.2, d - 1.2] };
}
/** Antec Skeleton: a square foot that twists into a round face with a lit C round it and the name on a bar from the right. */
function skeletonHead(k: Head) {
  const { h } = k;
  const R = k.w / 2;
  coldPlate(k, 54, 6);
  const sq = (s: number, r: number) => rrectPts(s, s, r);
  k.put('body', ...solid([sq(k.w - 3, 6), 6], [sq(k.w - 0.6, 6), 9], [sq(k.w - 0.6, 6), h - 38], [sq(k.w - 10, R - 5.2), h - 17], [sq(k.w - 10, R - 5.2), h - 14]));
  k.put('foot', turned([[R - 5, h - 15], [R - 0.8, h - 13.6], [R, h - 12.4]]));
  k.paint.foot = k.white ? { color: '#c9ccd1', roughness: 0.55 } : { color: '#0e0f10', roughness: 0.6 };
  k.put('cap', turned([[R, h - 12.4], [R, h - 0.8], [R - 0.8, h], [R - 3, h], [R - 3, h - 1]], 96));
  // The bar's two edges run out to the rim, so the ring and the bright line stop short of it.
  const c = (r: number, y: number) => Math.asin(y / r) / RAD;
  const arc = (r: number, y: number): P[] => Array.from({ length: 73 }, (_, i) => {
    const a = (c(r, y) + (i / 72) * (360 - 2 * c(r, y))) * RAD;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const ring = (r0: number, r1: number, y: number, z: number) => face([...arc(r1, y), ...arc(r0, y).reverse()], z);
  k.put('silver', ring(R - 3.9, R - 3, 8.6, h - 0.7));
  k.paint.silver = { color: '#d9dbde', roughness: 0.3, metalness: 0.7 };
  k.light(ring(R - 7, R - 4.6, 9.4, h - 1));
  k.put(k.white ? 'plate' : 'gloss', turned([[R - 3, h - 1.2], [R - 7.2, h - 1.3], [R - 10, h - 2.6], [0.01, h - 3.4]], 96));
  if (k.white) k.paint.plate = { color: '#d9dbde', roughness: 0.25, metalness: 0.4 };
  const bar = (e: number): P[] => [[2 - e, -7 - e], [R - 5.4, -7 - e], [R - 3.2, -8.4 - e], [R - 3.2, 8.4 + e], [R - 5.4, 7 + e], [2 - e, 7 + e]];
  k.put('silver', ...solid([bar(0.7), h - 3.2], [bar(0.7), h - 0.5]));
  k.put('cap', ...solid([bar(0), h - 3], [bar(0), h - 0.2], [bar(-0.4), h + 0.1]));
  k.print(`antec skeleton ${k.white}`, 25, 8, word('Antec', 22.5, 0, k.white ? '#5d6066' : '#f1f2f4', 'italic 700', 0.95), 17, 0, h + 0.16);
  k.tube = { z: 20, face: [R - 0.4, R - 0.4] };
}
/** SilverStone IceMyst: a gunmetal drum with a lit line round it and a flat turning cap with the snowflake. */
function icemystHead(k: Head) {
  const { h } = k;
  const R = k.w / 2;
  coldPlate(k, 54, 6);
  const sq = (s: number) => rrectPts(s, s, 13);
  k.put('foot', ...solid([sq(k.w - 7), 6], [sq(k.w - 5), 8], [sq(k.w - 5), 25], [sq(k.w - 8), 27]));
  k.paint.body = { color: '#3c3e42', roughness: 0.34, metalness: 0.65 };
  k.put('black', turned([[R - 3, 26], [R - 3, 32]], 72));
  k.put('body', turned([[R - 1, 31], [R, 32], [R, h - 21]], 96), turned([[R, h - 19], [R, h - 1.4], [R - 1.4, h], [R - 3, h]], 96));
  k.light(turned([[R - 0.2, h - 21], [R - 0.2, h - 19]], 96));
  // Notches round the bottom of the drum, and the shallow grips on the cap's edge.
  for (let i = 0; i < 16; i++) k.put('black', new THREE.BoxGeometry(5, 0.5, 5).translate(0, R - 0.1, 34).rotateZ((i / 16) * Math.PI * 2));
  k.put('black', turned([[R - 3, h], [R - 3.2, h - 0.5], [R - 3.8, h - 0.5], [R - 4, h]], 96));
  k.put('plate', turned([[R - 4, h], [0.01, h]], 96));
  k.paint.plate = { color: '#2d2f33', roughness: 0.4, metalness: 0.55 };
  k.print('silverstone', 34, 34, snowflake(32, '#d5d8dd'), 0, 0, h + 0.05);
  k.tube = { z: 17, face: [R - 2.5, R - 2.5] };
}

const DESIGNS: Record<MeasuredPumpId, (k: Head) => void> = {
  'antec-symphony': symphonyHead,
  'antec-skeleton': skeletonHead,
  icemyst: icemystHead,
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
  'atmos-ii': (k) => atmosHead(k, false),
  'asus-prime': primeHead,
  'asus-tuf': tufHead,
  'rog-strix': (k) => strixHead(k, false),
  'asus-proart': proartHead,
  'noctua-lc1': noctuaHead,
  'glacier-one-d30': glacierD30,
  'glacier-one-s25': glacierS25,
  'l-core': lCore,
  atmos: atmosFirst,
  'core-nex': (k) => coreNex(k, false),
  'core-nex-digital': (k) => coreNex(k, true),
  nautilus: (k) => corsairHead(k, 'rs'),
  'nautilus-argb': (k) => corsairHead(k, 'rs-argb'),
  'titan-rx': (k) => corsairHead(k, 'rx'),
  'titan-rx-ii': (k) => corsairHead(k, 'rx-ii'),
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
    k.paint.plate = { color: k.white ? '#e6e8ea' : '#4a4a4c', roughness: 0.5 };
    k.print(`be quiet pump 28 ${k.white}`, 30, 8, beQuiet(28, k.white ? '#a9adb3' : '#ffffff'), 0, 0, h + 0.05);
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
  'frozen-prism': (k) => {
    const { h } = k;
    const o = (i: number) => chamfered(61.7 - i, 61.7 - i, 10.4 - i * 0.29);
    k.put('copper', ...solid([rrectPts(46, 46, 4), 0], [rrectPts(46, 46, 4), 1.6]));
    k.put('silver', ...solid([rrectPts(64, 60, 5), 1.6], [rrectPts(64, 60, 5), 4]));
    tabs(k, 'silver', 'silver', 18, 29, 45, 1.8);
    k.put('body', loft(o(1.2), 4, o(1.2), h - 7), loft(o(1.2), h - 7, o(0), h - 6), loft(o(0), h - 6, o(0), h - 0.7), loft(o(0), h - 0.7, o(1.2), h), loft(o(1.2), h, o(4), h));
    // A light channel sinks between the rim and a raised slab of glass.
    k.light(loft(o(4), h, o(5), h - 1.2));
    k.light(loft(o(5), h - 1.2, o(9.4), h - 1.2));
    if (k.white) k.paint.gloss = { color: '#dfe5ec', roughness: 0.18 };
    k.put('gloss', loft(o(9.4), h - 1.2, o(9.6), h - 0.4), loft(o(9.6), h - 0.4, o(11), h - 0.1), face(o(11), h - 0.1));
    k.print('frozen prism', 44, 18, hued(44, both(shifted(-3.4, thermalrightBlocks(8.6, '#fff')), word('THERMALRIGHT', 41, 5.2, '#fff', '600', 0.9))), 0, 0, h - 0.04, true);
    k.tube = { z: 20, face: [30.8, 30.8] };
  },
  'frozen-horizon': (k) => {
    const { h } = k;
    // A square with bulging sides.
    const o = (i: number): P[] => circle(1, 72).map(([x, y]) => {
      const q = (36.5 - i) / (Math.abs(x) ** 3.6 + Math.abs(y) ** 3.6) ** (1 / 3.6);
      return [x * q, y * q];
    });
    k.put('foot', ...solid([o(9), 0], [o(3), 3.6]));
    k.put('body', ...solid([o(2.4), 3.6], [o(0), 7], [o(0), h - 1.6]));
    k.put('silver', loft(o(0), h - 1.6, o(0), h - 0.7), loft(o(0), h - 0.7, o(0.5), h - 0.2));
    k.light(loft(o(0.5), h - 0.2, o(1.9), h));
    // Black glass on the white one too.
    k.paint.gloss = { color: '#060708', roughness: 0.12, metalness: 0.2 };
    k.put('gloss', face(o(1.9), h));
    k.print('frozen horizon', 20, 20, hued(20, thermalrightBlocks(18.6, '#fff')), 0, 0, h + 0.05, true);
    k.tube = { z: 16, face: [36.5, 36.5] };
  },
  'frozen-magic': (k) => {
    const { h } = k;
    k.put('foot', turned([[24, 0], [30, 0.6], [34, 3.4]]));
    k.put('body', turned([[34, 3.4], [36, 4.4], [36, h - 1.6]]));
    for (let i = 0; i < 6; i++) k.put('black', new THREE.BoxGeometry(11, 1, 2.6).translate(0, 35.3, 5).rotateZ(((i + 0.5) / 6) * Math.PI * 2));
    k.put('silver', turned([[36, h - 1.6], [36, h - 0.7], [35.5, h - 0.2]]));
    k.light(turned([[35.5, h - 0.2], [34.4, h]]));
    k.paint.gloss = k.white ? { color: '#c9ccd2', roughness: 0.12, metalness: 0.35 } : { color: '#232427', roughness: 0.14, metalness: 0.25 };
    k.put('gloss', face(circle(34.4), h));
    k.print('frozen magic', 22, 22, hued(22, thermalrightBlocks(20.6, '#fff')), 0, 0, h + 0.05, true);
    k.tube = { z: 16, face: [36, 36] };
  },
  'id-fx': (k) => {
    const { h } = k;
    fxFoot(k);
    k.put('body', turned([[36, 11], [36, h - 0.5], [35.4, h]], 96));
    // A turned metal top: bright wedges fan out from the middle.
    k.paint.plate = k.white ? { color: '#d9dbdf', roughness: 0.32, metalness: 0.35 } : { color: '#3a3b3e', roughness: 0.34, metalness: 0.6 };
    k.put('plate', turned([[35.4, h], [34.8, h - 0.3], [0.01, h - 0.3]], 96));
    k.print(`id fx spun ${k.white}`, 70, 70, (g) => {
      for (let i = 0; i < 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        const v = Math.sin(a * 4 + 0.6) * 0.5 + Math.sin(a * 6 + 2) * 0.3 + Math.sin(a * 10) * 0.2;
        g.fillStyle = v > 0 ? `rgba(255,255,255,${(v * (k.white ? 0.8 : 0.24)).toFixed(3)})` : `rgba(0,0,0,${(-v * (k.white ? 0.16 : 0.4)).toFixed(3)})`;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 34.7, a, a + Math.PI / 88);
        g.closePath();
        g.fill();
      }
    }, 0, 0, h - 0.24);
    k.tube = { z: 20, face: [36, 36] };
  },
  'id-fx-argb': (k) => {
    const { h } = k;
    fxFoot(k);
    k.put('body', turned([[36, 11], [36, h - 3.4], [33.6, h], [28.8, h]], 96));
    k.light(turned([[28.8, h], [27.9, h]], 96));
    k.put('body', face(circle(27.9), h));
    k.print('id fx logo', 18, 18, hued(18, idShield(16, '#fff')), 0, 0, h + 0.05, true);
    k.tube = { z: 18, face: [36, 36] };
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
  'kraken-core-plain': (k) => {
    const { h } = k;
    const R = k.w / 2;
    // The body is square at the foot and round at the top, with a dished lid held by magnets.
    k.put('foot', ...solid([rrectPts(52, 52, 5), 0], [rrectPts(52, 52, 5), 3]));
    legs(k, 32.4);
    const ring = (r: number, square: number) => rrectPts(2 * r, 2 * r, r * (1 - square) - 0.01, 14);
    k.put('body', ...solid([ring(R - 2, 0.45), 3], [ring(R - 0.6, 0.42), 6], [ring(R - 0.3, 0.3), 16], [ring(R, 0.12), 28], [ring(R, 0), 40], [ring(R, 0), h - 6.4]));
    k.put('silver', turned([[R, h - 6.4], [R - 0.7, h - 5.7]]));
    k.put('cap', turned([[R - 0.7, h - 5.7], [R - 0.7, h - 1.4], [R - 2.4, h], [R - 5, h - 0.4], [R - 8.6, h - 1.7], [R - 11.4, h - 3.4]]));
    k.put('plate', turned([[R - 11.4, h - 3.4], [0.01, h - 3.4]]));
    k.paint.cap = { color: '#2f3033', roughness: 0.42, metalness: 0.15 };
    k.paint.plate = { color: '#4a4b4e', roughness: 0.6 };
    k.paint.silver = { color: '#55575b', roughness: 0.35, metalness: 0.4 };
    k.print('nzxt core plain', 36, 11, word('NZXT', 32, 0, '#1b1c1e', '800', 1.05), 0, 0, h - 3.35);
    k.tube = { z: 20, face: [R, R] };
  },
  'glacier-one-m25': (k) => {
    const { h, w, d } = k;
    const C = 11;
    const cap = (i: number) => chamfered(w - 2 * i, d - 2 * i, C - i * 0.59);
    coldPlate(k, 56, 6);
    // A narrower foot with raised ribs under the wide cap.
    k.put('foot', ...solid([rrectPts(64, 66, 8), 6], [rrectPts(66, 68, 8), h - 31]));
    for (const x of [-22, -8, 8, 22])
      for (const s of [1, -1]) {
        k.put('foot', new THREE.BoxGeometry(4, 5, h - 40).translate(x, s * 34.5, h / 2 - 11.5));
        k.put('foot', new THREE.BoxGeometry(5, 4, h - 40).translate(s * 33.5, x, h / 2 - 11.5));
      }
    k.put('body', ...solid([cap(1.2), h - 31], [cap(0), h - 30], [cap(0), h - 4.6]).slice(0, 2), loft(cap(0), h - 4.6, cap(0.9), h - 3.6), loft(cap(0.9), h - 3.6, cap(0.9), h - 1), loft(cap(0.9), h - 1, cap(1.9), h));
    // The grille drops round a raised panel that carries the name.
    const bx = w / 2 - 3.6;
    const by = d / 2 - 3.6;
    const c = C - 1;
    const panel = 12.5;
    const grille: P[] = [[bx - c, by], [-bx + c, by], [-bx, by - c], [-bx, -by + c], [-bx + c, -by], [-29, -by], [-24, -by + panel - 4], [24, -by + panel - 4], [29, -by], [bx - c, -by], [bx, -by + c], [bx, by - c]];
    const rim = shapeOf(cap(1.9));
    rim.holes.push(new THREE.Path(grille.map(([x, y]) => new THREE.Vector2(x, y))));
    k.put('body', new THREE.ShapeGeometry(rim).translate(0, 0, h));
    const within = (x: number, y: number) => {
      const [a, b] = [Math.abs(x) + 0.9, Math.abs(y) + 0.9];
      if (a > bx || b > by || a + b > bx + by - c) return false;
      return !(y - 0.9 < -by + panel - 4 && Math.abs(x) - 0.9 < 29 - ((y - 0.9 + by) / (panel - 4)) * 5);
    };
    const plateShape = shapeOf(grille);
    const [SX, SY, PX, PY] = [5.2, 1.75, 6.9, 3.05];
    for (let row = -12; row <= 12; row++)
      for (let i = -6; i <= 6; i++) {
        const x = (i + (row % 2 ? 0.5 : 0)) * PX;
        const y = row * PY;
        const slot: P[] = [[x - SX / 2, y - SY / 2], [x - SX / 2, y + SY / 2], [x + SX / 2, y + SY / 2], [x + SX / 2, y - SY / 2]];
        if (slot.every(([a, b]) => within(a, b))) plateShape.holes.push(new THREE.Path(slot.map(([a, b]) => new THREE.Vector2(a, b))));
      }
    k.put('plate', block(plateShape, h - 1.5, h - 0.5, 4, 0));
    k.put('black', loft(grille, h - 6, grille, h), face(grille, h - 6));
    // The light under it: brightest in a ring, fading out to the edges, dark in the middle.
    const glow: [number, number, number][] = [[7.5, 10, 0.35], [10, 13, 0.75], [13, 20, 1], [20, 25, 0.8], [25, 29, 0.5], [29, 33, 0.25]];
    for (const [a, b, dim] of glow) k.light(turned([[b, h - 5.6], [a, h - 5.6]]), wheel, dim);
    k.paint.foot = { color: k.white ? '#d3d5d9' : '#141517', roughness: 0.6 };
    k.paint.plate = k.white ? { ...BODY.white, color: '#e9ebee' } : { color: '#4b4d52', roughness: 0.38, metalness: 0.65 };
    k.print(`phanteks ${k.white}`, 44, 7, word('PHANTEKS', 40, 0, k.white ? '#8d9197' : '#050506', '700', 1), 0, -by + 3.4, h + 0.05);
    k.tube = { z: 20, face: [33, 33] };
  },
  'liquid-freezer-iii': (k) => liquidFreezer(k, { ink: '#e9eaec' }),
  'liquid-freezer-iii-pro': (k) => liquidFreezer(k, { ink: '#34363a' }),
  'liquid-freezer-iii-argb': (k) => liquidFreezer(k, { ink: '#34363a', lit: true }),
  'deepcool-ls': (k) => {
    const { h } = k;
    const o = (i: number, r = 16) => rrectPts(74 - i, 74 - i, r);
    coldPlate(k, 50, 6);
    k.put('body', ...solid([o(16, 14), 6], [o(4, 15), 18], [o(0), h - 8]), loft(o(0), h - 8, o(0), h - 1), loft(o(0), h - 1, o(1.4), h), loft(o(1.4), h, o(7, 14), h));
    k.paint.body = k.white ? { color: '#e9ebee', roughness: 0.4 } : { color: '#6c6d6f', metalness: 0.75, roughness: 0.38 };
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
    k.put(k.white ? 'body' : 'gloss', face(o(14), h - 0.02));
    k.print(`deepcool 10 ${k.white}`, 11, 12, deepcool(11, k.white ? '#5b9fe0' : '#8fdcff'), 13, -13, h + 0.05, true);
    k.tube = { z: 22, face: [37.5, 37.5] };
  },
  'deepcool-le-v2': (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(78 - i, 78 - i, Math.max(6, 18 - i * 0.3));
    coldPlate(k, 52, 6);
    k.put('body', ...solid([o(12), 6], [o(4), 12], [o(0), 18], [o(0), h - 34]));
    // The smoky upper half glows from inside, brighter towards the top.
    for (let i = 0; i < 6; i++) k.light(loft(o(0), h - 34 + i * 5, o(0), h - 29 + i * 5), wheel, (k.white ? 0.5 : 0.06) + i * 0.07, true);
    k.put('body', loft(o(0), h - 4, o(1.6), h - 0.6), loft(o(1.6), h - 0.6, o(5), h));
    // The lit slope down to the raised plate in the middle.
    k.light(loft(o(5), h, o(9), h - 1.6), wheel, 0.6, true);
    k.light(loft(o(9), h - 1.6, o(16), h - 3.6), wheel, 1, true);
    k.light(loft(o(16), h - 3.6, o(24), h - 4.2), wheel, 0.85, true);
    k.light(loft(o(24), h - 4.2, o(24), h - 1.4), wheel, 1);
    k.light(loft(o(24), h - 1.4, o(25), h - 1), () => 0, 0);
    k.put(k.white ? 'body' : 'gloss', face(o(24.6), h - 1.1));
    k.print(`deepcool le2 ${k.white}`, 11, 12, deepcool(10.5, k.white ? '#3f9fe6' : '#35c3f3'), 14.5, -14.5, h - 1, true);
    k.tube = { z: 22, face: [36.5, 36.5] };
  },
  'deepcool-ld': (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(78 - i, 78 - i, Math.max(6, 18 - i * 0.4));
    coldPlate(k, 52, 6);
    k.put('body', ...solid([o(20), 6], [o(4), 14], [o(0), 17], [o(0), h - 3]), loft(o(0), h - 3, o(3), h));
    k.put('gloss', face(o(3), h - 0.1));
    // Three lit lines side by side under the glass.
    for (const [i, dim] of [[8.4, 0.7], [10.8, 1], [13.6, 0.8]] as const) k.light(loft(o(i), h - 0.04, o(i + 1.9), h - 0.04), wheel, dim, true);
    k.print('deepcool ld', 56, 56, ldRows, 0, 0, h, true);
    k.tube = { z: 20, face: [37, 37] };
  },
  'deepcool-ls-digital': (k) => {
    const { h } = k;
    const o = (i: number) => rrectPts(73 - i, 73 - i, Math.max(6, 17 - i * 0.35));
    coldPlate(k, 50, 6);
    k.put('body', ...solid([o(14), 6], [o(4), 18], [o(0), h - 8]).slice(0, 2), loft(o(0), h - 8, o(0), h - 1.4), loft(o(0), h - 1.4, o(1.6), h));
    k.put('gloss', face(o(1.6), h - 0.1));
    k.light(loft(o(5), h - 0.04, o(8.4), h - 0.04), wheel, 1, true);
    k.light(loft(o(8.4), h - 0.04, o(10), h - 0.04), wheel, 0.45, true);
    k.print('deepcool ls digital', 54, 54, both(
      (g) => {
        g.save();
        g.translate(0.5, -9.5);
        deepcool(17, '#1fb5b0')(g);
        g.restore();
        g.fillStyle = '#1fb5b0';
        g.fillRect(-13.6, 6, 2.4, 2.2);
        g.fillRect(-10, 6, 2.4, 2.2);
        g.save();
        g.translate(14.6, 13);
        word('°C', 3.6, 0, '#f4f6f8', '600')(g);
        g.restore();
      },
      digits('28', -5, 11.6, 10, '#f4f6f8'),
    ), 0, 0, h, true);
    k.tube = { z: 20, face: [35, 35] };
  },
  'deepcool-lp': deepcoolLp,
  'deepcool-lq': deepcoolLq,
  'deepcool-lt': (k) => {
    const { h } = k;
    const E = 40;
    /** Points in mm from the face's top left corner. */
    const c = (...p: P[]): P[] => p.map(([x, y]) => [x - E, E - y]);
    coldPlate(k, 56, 6);
    k.put('body', ...solid([rrectPts(72, 72, 1), 6], [rrectPts(80, 80, 0.6), 10], [rrectPts(80, 80, 0.6), h - 31]));
    k.paint.body = k.white ? { color: '#e9ebee', roughness: 0.5 } : { color: '#8f9092', metalness: 0.6, roughness: 0.45 };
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

/** The ROG Strix LC III LCD's head without the picture on its screen. */
export const mystiqueHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw(mystique, pump, white, reg);
export const lmHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw(deepcoolLm, pump, white, reg);
export const titanPanelHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw(titanPanel, pump, white, reg);
/** The ROG Ryujin III's heads: `x` is the Extreme. The picture is added by pumpStyles.ts, RYUJIN_SCREEN above the middle. */
export const ryujinHead = (x: boolean, pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw((k) => ryujin(k, x), pump, white, reg);
/** MSI's CoreLiquid P22 and P13 without the picture on the screen. */
export const spaceScreenHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw(spaceDrum, pump, white, reg);
export const msiScreenHead = (p13: boolean, pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw((k) => msiDrum(k, p13), pump, white, reg);
export const strixScreenHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw((k) => strixHead(k, true), pump, white, reg);
/** The Atmos II LCD's head without the picture on its screen (pumpStyles.ts adds that). */
export const atmosScreenHead = (pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump => draw((k) => atmosHead(k, true), pump, white, reg);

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
  return draw(DESIGNS[design], pump, white, reg, design === 'deepcool-lt');
}

/** Corsair's head with a round screen on it (pumpStyles.ts adds the picture). */
export const corsairScreenHead = (lit: boolean, pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry): StyledPump =>
  draw((k) => corsairHead(k, lit ? 'rx-lcd' : 'rs-lcd'), pump, white, reg);

function draw(design: (k: Head) => void, pump: { w: number; d: number; h: number }, white: boolean, reg: PumpRegistry, panes = false): StyledPump {
  const k = new Head(pump.w, pump.d, pump.h, white);
  design(k);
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
  if (panes) {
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
    const g = new THREE.PlaneGeometry(p.w, p.h);
    if (p.lean !== undefined) g.rotateZ(-Math.PI / 2).rotateY(p.lean * RAD).translate(...p.at);
    else if (p.side === undefined) g.translate(...p.at);
    else g.translate(p.at[0], p.at[2], 0.05).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate((p.side % 2 ? pump.d : pump.w) / 2, 0, 0).rotateZ((p.side * Math.PI) / 2);
    mesh(g, reg.mat(p.glow ? new THREE.MeshBasicMaterial({ ...o, toneMapped: false }) : new THREE.MeshStandardMaterial({ ...o, roughness: 0.4 }))).castShadow = false;
  }
  return { group, hueMaps, tube: { at: new THREE.Vector3(0, 0, k.tube.z), face: k.tube.face, sides: k.tube.sides } };
}
