/**
 * Shape helpers for the graphics card models: flat outlines cut round the fan openings, turned into bevelled solids,
 * thin raised lines, and swept fan blades. All sizes in mm. Used by gpuStyles.ts and gpuShrouds.ts.
 */
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Pt = [number, number];
export interface Circle {
  x: number;
  y: number;
  r: number;
}
/** An outline with whole circles cut out of it. */
export interface Region {
  outer: Pt[];
  holes: Circle[];
}

const TAU = Math.PI * 2;

const area = (p: Pt[]) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * y, 0) / 2;
/** The outline anticlockwise, without repeated points. */
function tidy(p: Pt[]): Pt[] {
  const q = p.filter(([x, y], i) => {
    const [a, b] = p[(i + 1) % p.length]!;
    return Math.hypot(a - x, b - y) > 1e-3;
  });
  return area(q) < 0 ? q.reverse() : q;
}

export function inside(p: Pt[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** What is left of an outline after cutting one circle out of it (none, one or several pieces). */
function cutOne(reg: Region, c: Circle): Region[] {
  const P = tidy(reg.outer);
  if (P.length < 3) return [];
  // Walk the outline, keeping the runs outside the circle; each starts where the outline leaves it.
  type Node = { p: Pt; cross?: 'in' | 'out' };
  const nodes: Node[] = [];
  for (let i = 0; i < P.length; i++) {
    const [x0, y0] = P[i]!;
    const [x1, y1] = P[(i + 1) % P.length]!;
    nodes.push({ p: [x0, y0] });
    const dx = x1 - x0;
    const dy = y1 - y0;
    const fx = x0 - c.x;
    const fy = y0 - c.y;
    const A = dx * dx + dy * dy;
    const B = 2 * (fx * dx + fy * dy);
    const D = B * B - 4 * A * (fx * fx + fy * fy - c.r * c.r);
    if (D <= 1e-9) continue;
    const s = Math.sqrt(D);
    for (const [t, cross] of [[(-B - s) / (2 * A), 'in'], [(-B + s) / (2 * A), 'out']] as const)
      if (t > 0 && t < 1) nodes.push({ p: [x0 + dx * t, y0 + dy * t], cross });
  }
  if (!nodes.some((n) => n.cross)) {
    if (inside(P, c.x, c.y)) {
      const [x, y] = P[0]!;
      return Math.hypot(x - c.x, y - c.y) < c.r ? [] : [{ outer: P, holes: [...reg.holes, c] }];
    }
    const [x, y] = P[0]!;
    return Math.hypot(x - c.x, y - c.y) < c.r ? [] : [{ outer: P, holes: reg.holes }];
  }
  const runs: Pt[][] = [];
  const first = nodes.findIndex((n) => n.cross === 'out');
  if (first < 0) return [reg];
  let run: Pt[] | null = null;
  for (let k = 0; k <= nodes.length; k++) {
    const n = nodes[(first + k) % nodes.length]!;
    if (n.cross === 'out') {
      if (k < nodes.length) run = [n.p];
    } else if (n.cross === 'in') {
      if (run) runs.push([...run, n.p]);
      run = null;
    } else run?.push(n.p);
  }
  // Join the end of each run to the start of the next one, going clockwise round the circle.
  const ang = ([x, y]: Pt) => Math.atan2(y - c.y, x - c.x);
  const used = runs.map(() => false);
  const out: Region[] = [];
  for (let s = 0; s < runs.length; s++) {
    if (used[s]) continue;
    const loop: Pt[] = [];
    let i = s;
    for (let guard = 0; guard <= runs.length && !used[i]; guard++) {
      used[i] = true;
      loop.push(...runs[i]!);
      const a = ang(runs[i]!.at(-1)!);
      let best = i;
      let gap = Infinity;
      runs.forEach((r, j) => {
        const d = (((a - ang(r[0]!)) % TAU) + TAU) % TAU;
        if (d < gap) [best, gap] = [j, d];
      });
      const steps = Math.ceil(gap / 0.09);
      for (let q = 1; q < steps; q++) loop.push([c.x + Math.cos(a - (gap * q) / steps) * c.r, c.y + Math.sin(a - (gap * q) / steps) * c.r]);
      i = best;
    }
    if (Math.abs(area(loop)) > 3) out.push({ outer: loop, holes: reg.holes.filter((h) => inside(loop, h.x, h.y)) });
  }
  return out;
}

/** An outline cut round every circle (circles must not overlap one another). */
export function cutRound(outer: Pt[], circles: Circle[]): Region[] {
  let regs: Region[] = [{ outer: tidy(outer), holes: [] }];
  for (const c of circles) regs = regs.flatMap((r) => cutOne(r, c));
  return regs;
}

function toShape(r: Region, slots: Pt[][] = []): THREE.Shape {
  const s = new THREE.Shape(tidy(r.outer).map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of r.holes) {
    // Each circle starts at its own odd angle: openings lined up point for point confuse the triangulation.
    const a0 = 0.7 + h.x * 0.013;
    s.holes.push(new THREE.Path(Array.from({ length: 80 }, (_, i) => new THREE.Vector2(h.x + Math.cos(a0 - (i / 80) * TAU) * h.r, h.y + Math.sin(a0 - (i / 80) * TAU) * h.r))));
  }
  for (const q of slots) s.holes.push(new THREE.Path(tidy(q).reverse().map(([x, y]) => new THREE.Vector2(x, y))));
  return s;
}

/** The narrowest strip between two round openings, or between one and the edge. */
function thinnest({ outer, holes }: Region): number {
  let least = Infinity;
  for (const h of holes) {
    for (const o of holes) if (o !== h) least = Math.min(least, Math.hypot(o.x - h.x, o.y - h.y) - o.r - h.r);
    outer.forEach(([x0, y0], i) => {
      const [x1, y1] = outer[(i + 1) % outer.length]!;
      const [dx, dy] = [x1 - x0, y1 - y0];
      const t = Math.min(1, Math.max(0, ((h.x - x0) * dx + (h.y - y0) * dy) / (dx * dx + dy * dy || 1)));
      least = Math.min(least, Math.hypot(x0 + dx * t - h.x, y0 + dy * t - h.y) - h.r);
    });
  }
  return Math.max(0, least);
}

/** A solid from z0 to z1 with softened edges. `slope` lifts or drops the face at a point, for slanted facets. */
export function solid(r: Region, z0: number, z1: number, opt: { bevel?: number; round?: boolean; slope?: (x: number, y: number) => number; slots?: Pt[][] } = {}): THREE.BufferGeometry {
  // Softening eats into the strip between an opening and the edge from both sides; where they met, the face would close up.
  const b = Math.min(opt.bevel ?? 0.7, (z1 - z0) / 2 - 0.05, thinnest(r) * 0.4);
  const g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(toShape(r, opt.slots), {
    depth: z1 - z0 - 2 * b,
    bevelEnabled: b > 0.05,
    bevelThickness: b,
    bevelSize: b,
    bevelOffset: -b,
    bevelSegments: opt.round ? 4 : 1,
    curveSegments: 48,
  });
  g.translate(0, 0, z0 + b);
  if (opt.slope) {
    const p = g.getAttribute('position');
    const mid = (z0 + z1) / 2;
    for (let i = 0; i < p.count; i++) if (p.getZ(i) > mid) p.setZ(i, Math.max(mid, p.getZ(i) + opt.slope(p.getX(i), p.getY(i))));
  }
  return toCreasedNormals(g, 0.5);
}

/** A flat outline as the edge of a ribbon this wide along a run of points. */
export function ribbon(pts: Pt[], w: number): Pt[] {
  const side = (s: number) =>
    pts.map(([x, y], i): Pt => {
      const a = pts[Math.max(0, i - 1)]!;
      const b = pts[Math.min(pts.length - 1, i + 1)]!;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / l) * w * 0.5 * s, y + ((b[0] - a[0]) / l) * w * 0.5 * s];
    });
  return [...side(-1), ...side(1).reverse()];
}

/** A rectangle whose corners are each cut (`cut`) or rounded (`round`), from bottom left anticlockwise. */
export function plate(x0: number, x1: number, y0: number, y1: number, corners: ({ cut: number } | { round: number } | 0)[]): Pt[] {
  const out: Pt[] = [];
  const at: [number, number, number, number, number][] = [
    [x0, y0, 1, 1, Math.PI],
    [x1, y0, -1, 1, Math.PI * 1.5],
    [x1, y1, -1, -1, 0],
    [x0, y1, 1, -1, Math.PI / 2],
  ];
  at.forEach(([x, y, sx, sy, a0], i) => {
    const c = corners[i] || 0;
    if (!c) return void out.push([x, y]);
    if ('cut' in c) {
      const p: Pt = [x + sx * c.cut, y];
      const q: Pt = [x, y + sy * c.cut];
      out.push(...(i % 2 ? [p, q] : [q, p]));
      return;
    }
    for (let k = 0; k <= 10; k++) {
      const a = a0 + (k / 10) * (Math.PI / 2);
      out.push([x + sx * c.round + Math.cos(a) * c.round, y + sy * c.round + Math.sin(a) * c.round]);
    }
  });
  return out;
}

/** A turned (lathed) shape about z from [radius, z] points. */
export function turned(pts: Pt[], seg = 64): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}

/** The blades of one line's fan, measured from straight-on photos opened out flat (angle against radius). */
export interface BladeShape {
  /** How many. */
  n: number;
  /** Width of a blade as a share of the space it has (over 1 they overlap), at the hub and at the tip. */
  root: number;
  tip: number;
  /** How far the tip leans ahead of the hub, in degrees. */
  sweep: number;
  /** How far the foot of the blade curls back along the hub, in degrees. */
  curl?: number;
  /** Tips end in a rounded corner (no ring joining them). */
  round?: 1;
  /** Raised ridges running along each blade. */
  ribs?: number;
  /** Raised ridges running across each blade, on its inner half. */
  hoops?: number;
  /** Straight edges with a sharp bend: how far out it sits (0 hub, 1 tip) and how far it leans there, in degrees. */
  bend?: [at: number, lean: number];
}

/**
 * All the blades of a graphics card fan: broad, leaning forwards and twisted from a steep foot to a flatter tip. The
 * inlet is at -z; `hand` 1 turns anticlockwise about z, -1 is the same fan mirrored.
 */
export function gpuBlades(rh: number, rt: number, depth: number, b: BladeShape, hand: 1 | -1 = 1): THREE.BufferGeometry[] {
  const U = b.bend ? 12 : b.hoops ? 20 : 13;
  const V = b.ribs ? 10 : 7;
  const spacing = TAU / b.n;
  const rad = Math.PI / 180;
  const pos: number[] = [];
  const idx: number[] = [];
  /** The lean along a straight line from one point (radius, angle) to the next. */
  const straight = (r: number, r0: number, a0: number, r1: number, a1: number) => {
    const [x0, y0, x1, y1] = [r0 * Math.cos(a0), r0 * Math.sin(a0), r1 * Math.cos(a1), r1 * Math.sin(a1)];
    let [lo, hi] = [0, 1];
    for (let k = 0; k < 24; k++) {
      const t = (lo + hi) / 2;
      if (Math.hypot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) < r) lo = t;
      else hi = t;
    }
    return Math.atan2(y0 + (y1 - y0) * lo, x0 + (x1 - x0) * lo);
  };
  const rb = b.bend ? rh + (rt - rh) * b.bend[0] : 0;
  for (const skin of [-1, 1])
    for (let i = 0; i <= U; i++) {
      const u = i / U;
      const r = rh + (rt - rh) * u;
      const end = b.round ? Math.sqrt(1 - Math.max(0, (u - 0.8) / 0.2) ** 2 * 0.86) : 1;
      const chord = spacing * (b.root + (b.tip - b.root) * Math.sin((u * Math.PI) / 2)) * end;
      const lean = b.bend
        ? r <= rb + 0.01 ? straight(r, rh, 0, rb, b.bend[1] * rad) : straight(r, rb, b.bend[1] * rad, rt, b.sweep * rad)
        : (b.sweep * u ** 1.5 - (b.curl ?? 0) * (1 - u) ** 4) * rad + (b.round ? spacing * (1 - end) * 0.25 : 0);
      const pitch = depth * (0.94 - 0.3 * u);
      for (let j = 0; j <= V; j++) {
        const v = j / V - 0.5;
        const thin = 0.22 + 0.6 * (1 - 4 * v * v);
        const a = (lean + v * chord) * hand;
        // Cupped: the front face bulges towards the inlet just behind the leading edge.
        const bulge = (1 - 4 * v * v) * (1 + v * 0.7) * depth * 0.16 + (b.ribs && u > 0.2 && j % 3 === 2 && j / 3 < b.ribs ? 0.7 : 0) + (b.hoops && i > 3 && i % 2 === 0 && i / 2 < b.hoops + 2 && j > 0 && j < V ? 1.1 : 0);
        pos.push(Math.cos(a) * r, Math.sin(a) * r, -v * pitch - bulge + skin * thin);
      }
    }
  const row = V + 1;
  const N = (U + 1) * row;
  const tri = (a: number, c: number, d: number) => (hand > 0 ? idx.push(a, c, d) : idx.push(a, d, c));
  for (let i = 0; i < U; i++)
    for (let j = 0; j < V; j++) {
      const a = i * row + j;
      const c = a + row;
      tri(a, a + 1, c);
      tri(c, a + 1, c + 1);
      tri(N + a, N + c, N + a + 1);
      tri(N + c, N + c + 1, N + a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const first = g.toNonIndexed();
  return Array.from({ length: b.n }, (_, i) => first.clone().rotateZ(i * spacing));
}
