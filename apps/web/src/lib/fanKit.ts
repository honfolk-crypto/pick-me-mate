/**
 * Building blocks shared by the fans and pumps drawn in their own look (fanStyles.ts, fanMeasured.ts, pumpMeasured.ts):
 * the rainbow and spun-metal textures, light strips, turned shapes and slabs.
 */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { merge } from './fanModel';

export type P = [number, number];
export const RAD = Math.PI / 180;

// ---------- shared textures (made once, never disposed, like the cooler fin textures) ----------

function dataTex(w: number, h: number, px: (x: number, y: number) => [number, number, number, number]): THREE.DataTexture {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = px(x, y);
      const i = (y * w + x) * 4;
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = a;
    }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export const hue = (h: number): [number, number, number] => {
  const c = new THREE.Color().setHSL(((h % 1) + 1) % 1, 1, 0.55);
  return [c.r * 255, c.g * 255, c.b * 255];
};

const strips: Partial<Record<'full' | 'soft', THREE.DataTexture>> = {};
/**
 * A hue ramp along u, repeating: strips map their length onto it (scrolled by the viewer). `soft` is the paler ramp of
 * light behind frosted plastic.
 */
export function hueStrip(kind: 'full' | 'soft' = 'full'): THREE.DataTexture {
  const have = strips[kind];
  if (have) return have;
  const t = dataTex(256, 1, (x) => {
    const [r, g, b] = hue(x / 256);
    const w = kind === 'soft' ? 0.38 : 0;
    return [r + (255 - r) * w, g + (255 - g) * w, b + (255 - b) * w, 255];
  });
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.hue = 'scroll';
  strips[kind] = t;
  return t;
}

/** Glow across a disc of blades: none over the hub, brightest just outside it, fading to the tips. */
const discAlpha = (r: number) => {
  if (r > 1) return 0;
  const inner = Math.min(1, Math.max(0, (r - 0.26) / 0.08));
  return inner * (1 - 0.6 * Math.max(0, (r - 0.3) / 0.7)) * (r > 0.96 ? (1 - r) / 0.04 : 1);
};
let wheelTex: THREE.DataTexture | null = null;
/** A colour wheel (hue by angle round the hub) with the blade-disc glow; turned by the viewer. */
export function hueWheel(): THREE.DataTexture {
  if (wheelTex) return wheelTex;
  const N = 128;
  wheelTex = dataTex(N, N, (x, y) => {
    const dx = (x + 0.5) / N - 0.5;
    const dy = (y + 0.5) / N - 0.5;
    const r = Math.hypot(dx, dy) * 2;
    return [...hue(Math.atan2(dy, dx) / (Math.PI * 2)), Math.round(255 * discAlpha(r))];
  });
  wheelTex.center.set(0.5, 0.5);
  wheelTex.colorSpace = THREE.SRGBColorSpace;
  wheelTex.userData.hue = 'turn';
  return wheelTex;
}
let whiteDiscTex: THREE.DataTexture | null = null;
/** The same blade-disc glow in white, tinted by the material colour for one-colour lighting. */
export function whiteDisc(): THREE.DataTexture {
  if (whiteDiscTex) return whiteDiscTex;
  const N = 128;
  whiteDiscTex = dataTex(N, N, (x, y) => {
    const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2;
    return [255, 255, 255, Math.round(255 * discAlpha(r))];
  });
  return whiteDiscTex;
}
const spunTex: Partial<Record<'light' | 'dark', THREE.DataTexture>> = {};
/** Spun or brushed metal: fine concentric rings, for aluminium hub caps. */
export function spun(kind: 'light' | 'dark'): THREE.DataTexture {
  const have = spunTex[kind];
  if (have) return have;
  const N = 128;
  const base = kind === 'light' ? 186 : 58;
  const t = dataTex(N, N, (x, y) => {
    const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2;
    // Rings of slightly different brightness, a few px apart, plus a faint sheen across the disc.
    const v = base + 16 * Math.sin(r * 140) * Math.sin(r * 23 + 1) + 14 * Math.cos(Math.atan2(y - N / 2, x - N / 2) * 2);
    return [v, v, v + 4, 255];
  });
  t.colorSpace = THREE.SRGBColorSpace;
  spunTex[kind] = t;
  return t;
}

// ---------- geometry helpers ----------

/**
 * A flat strip `w` mm wide following a polyline in the plane z (facing -z), with u running along it from `u0`, in
 * hue turns per mm `k`. `closed` joins the last point back to the first.
 */
export function ribbon(pts: [number, number][], w: number, z: number, u0 = 0, k = 1 / 360, closed = false): THREE.BufferGeometry {
  const P = closed ? [...pts, pts[0]!] : pts;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let len = 0;
  for (let i = 0; i < P.length; i++) {
    const [x, y] = P[i]!;
    // Mitred normal: average of the two segment normals (each turned 90° from its direction).
    const prev = P[i - 1] ?? (closed ? P[P.length - 2]! : undefined);
    const next = P[i + 1] ?? (closed ? P[1]! : undefined);
    const nrm = (a: [number, number], b: [number, number]) => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l] as const;
    };
    const n1 = prev ? nrm(prev, P[i]!) : null;
    const n2 = next ? nrm(P[i]!, next) : null;
    let nx = (n1?.[0] ?? 0) + (n2?.[0] ?? 0);
    let ny = (n1?.[1] ?? 0) + (n2?.[1] ?? 0);
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl;
    ny /= nl;
    // Keep the strip the same width through a corner.
    const ref = n2 ?? n1!;
    const miter = (w / 2) / Math.max(0.5, nx * ref[0] + ny * ref[1]);
    if (i > 0) len += Math.hypot(x - P[i - 1]![0], y - P[i - 1]![1]);
    pos.push(x + nx * miter, y + ny * miter, z, x - nx * miter, y - ny * miter, z);
    uv.push(u0 + len * k, 1, u0 + len * k, 0);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * A light line on the outer side face at y = sign * h (turn it about z for the ±x faces): from x = a to b, centred
 * at depth z, `w` mm across, with u running along it from u0 at k hue turns per mm.
 */
export function sideLine(sign: 1 | -1, h: number, a: number, b: number, z: number, w: number, u0: number, k: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(b - a, w);
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * (b - a) * k);
  g.rotateX(Math.PI / 2); // along x, across z
  g.translate((a + b) / 2, sign * h, z);
  return g;
}

/** An octagon: a square of half-width h with corners cut off c mm along each edge. */
export function octagon(h: number, c: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-h + c, -h);
  s.lineTo(h - c, -h);
  s.lineTo(h, -h + c);
  s.lineTo(h, h - c);
  s.lineTo(h - c, h);
  s.lineTo(-h + c, h);
  s.lineTo(-h, h - c);
  s.lineTo(-h, -h + c);
  s.closePath();
  return s;
}

export const withHole = (s: THREE.Shape, r: number) => {
  const p = new THREE.Path();
  p.absarc(0, 0, r, 0, Math.PI * 2, true);
  s.holes.push(p);
  return s;
};

/** A slab of shape s from z0 to z1. */
export function slab(s: THREE.Shape, z0: number, z1: number, curve = 32, bevel = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(s, {
    depth: z1 - z0 - 2 * bevel,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: curve,
  });
  g.translate(0, 0, z0 + bevel);
  return g;
}

/** Points along the lit edge at +y of an octagon frame: down the left chamfer, along the edge, down the right one. */
export function edgePath(h: number, c: number, inset: number): [number, number][] {
  const H = h - inset;
  const C = Math.max(2, c - inset * 0.586);
  return [
    [-H, H - C],
    [-H + C, H],
    [H - C, H],
    [H, H - C],
  ];
}

/** An octagon's outline as points (a square of half-width h, corners cut c mm along each edge). */
export function octPath(h: number, c: number): [number, number][] {
  return [
    [-h + c, -h],
    [h - c, -h],
    [h, -h + c],
    [h, h - c],
    [h - c, h],
    [-h + c, h],
    [-h, h - c],
    [-h, -h + c],
  ];
}

/** Rounded-square outline as points, for the Air Fusion front light. */
export function squirclePath(h: number, r: number): [number, number][] {
  const out: [number, number][] = [];
  const corners: [number, number, number][] = [
    [h - r, h - r, 0],
    [-h + r, h - r, Math.PI / 2],
    [-h + r, -h + r, Math.PI],
    [h - r, -h + r, Math.PI * 1.5],
  ];
  for (const [cx, cy, a0] of corners) for (let i = 0; i <= 8; i++) out.push([cx + r * Math.cos(a0 + (i / 8) * (Math.PI / 2)), cy + r * Math.sin(a0 + (i / 8) * (Math.PI / 2))]);
  return out;
}

/** A profile of [radius, z] points turned round the axis, shaded as one curve. */
export function smooth(pts: P[], seg = 64): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  // Lathe's y is now z; turning it this way mirrors nothing, only the start angle moves.
  return g;
}
/** The same with crisp edges between the points. */
export function turned(pts: P[], seg = 64): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 1; i < pts.length; i++) out.push(smooth([pts[i - 1]!, pts[i]!], seg));
  return merge(out);
}
/** A flat block of this outline from z0 to z1 with slightly eased edges. */
export const block = (s: THREE.Shape, z0: number, z1: number, curve = 32, bevel = 0) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: curve });
  g.translate(0, 0, z0 + bevel);
  return g;
};
export const turnPts = (pts: P[], quarter: number): P[] => {
  let p = pts;
  for (let i = 0; i < quarter; i++) p = p.map(([x, y]) => [-y, x]);
  return p;
};
export const shapeOf = (pts: P[]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export const plate = (pts: P[], z0: number, z1: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth: Math.max(0.05, z1 - z0 - bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 });
  g.translate(0, 0, z0);
  return g;
};
/** The outline of a band w mm wide along a path. */
export const band = (path: P[], w: number): P[] => {
  const l: P[] = [];
  const r: P[] = [];
  path.forEach(([x, y], i) => {
    const a = path[Math.max(0, i - 1)]!;
    const b = path[Math.min(path.length - 1, i + 1)]!;
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(-(b[1] - a[1]) / n) * (w / 2), ((b[0] - a[0]) / n) * (w / 2)];
    l.push([x + nx, y + ny]);
    r.unshift([x - nx, y - ny]);
  });
  return [...r, ...l];
};
/** Points round part of a circle, degrees. */
export const arcPts = (r: number, a0: number, a1: number, n = 12): P[] => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((a0 + ((a1 - a0) * i) / n) * RAD), r * Math.sin((a0 + ((a1 - a0) * i) / n) * RAD)]);
/** The front of a fan cover: from a round edge `open` mm out, at height f, down to this outline, `drop` mm further back. */
export function dome(open: number, front: P[], f: number, drop: number): THREE.BufferGeometry {
  const rim = Array.from({ length: 96 }, (_, i) => (i / 96) * Math.PI * 2);
  const edge = (a: number): P => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    let t = Infinity;
    front.forEach((p, i) => {
      const q = front[(i + 1) % front.length]!;
      const det = c * (p[1] - q[1]) - s * (p[0] - q[0]);
      if (Math.abs(det) < 1e-9) return;
      const r = (p[0] * (p[1] - q[1]) - p[1] * (p[0] - q[0])) / det;
      const m = (c * p[1] - s * p[0]) / det;
      if (r > 0 && m >= -1e-6 && m <= 1 + 1e-6) t = Math.min(t, r);
    });
    return [t * c, t * s];
  };
  const pos: number[] = [];
  rim.forEach((a, i) => {
    const e = rim[(i + 1) % rim.length]!;
    const o: P = [open * Math.cos(a), open * Math.sin(a)];
    const q: P = [open * Math.cos(e), open * Math.sin(e)];
    const [oa, qa] = [edge(a), edge(e)];
    pos.push(...o, f, ...oa, f - drop, ...qa, f - drop, ...o, f, ...qa, f - drop, ...q, f);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const joined = mergeVertices(g, 1e-3);
  joined.computeVertexNormals();
  return joined;
}
