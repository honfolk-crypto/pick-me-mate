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

/** A solid from z0 to z1 with softened edges. `slope` lifts or drops the face at a point, for slanted facets. */
export function solid(r: Region, z0: number, z1: number, opt: { bevel?: number; round?: boolean; slope?: (x: number, y: number) => number; slots?: Pt[][] } = {}): THREE.BufferGeometry {
  const b = Math.min(opt.bevel ?? 0.7, (z1 - z0) / 2 - 0.05);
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

/** All the blades of a graphics card fan: broad, swept back and twisted, almost touching, as on current cards. */
export function gpuBlades(rh: number, rt: number, depth: number, n: number): THREE.BufferGeometry[] {
  const U = 12;
  const V = 6;
  const spacing = TAU / n;
  const one = () => {
    const pos: number[] = [];
    const idx: number[] = [];
    for (const skin of [-1, 1])
      for (let i = 0; i <= U; i++) {
        const u = i / U;
        const r = rh + (rt - rh) * u;
        const chord = spacing * (0.72 + 0.2 * Math.sin(u * Math.PI * 0.6));
        const sweep = 0.85 * u ** 1.35;
        const pitch = depth * (0.9 - 0.42 * u);
        for (let j = 0; j <= V; j++) {
          const v = j / V - 0.5;
          const thin = 0.25 + 0.55 * (1 - 4 * v * v);
          pos.push(Math.cos(sweep + v * chord) * r, Math.sin(sweep + v * chord) * r, -v * pitch - (1 - 4 * v * v) * depth * 0.13 + skin * thin);
        }
      }
    const row = V + 1;
    const N = (U + 1) * row;
    for (let i = 0; i < U; i++)
      for (let j = 0; j < V; j++) {
        const a = i * row + j;
        const b = a + row;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
        idx.push(N + a, N + b, N + a + 1, N + b, N + b + 1, N + a + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const first = one().toNonIndexed();
  return Array.from({ length: n }, (_, i) => first.clone().rotateZ(i * spacing));
}
