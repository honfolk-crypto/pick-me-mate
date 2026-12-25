/**
 * SilverStone's Sugo 16, a steel 13 litre cube. The motherboard hangs upside down on the left wall and faces the right
 * side panel, the graphics card goes in from the front above it, and the power supply stands on its edge behind the front
 * panel. Read off straight-on pictures and review photos; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
const D = 280;
const W = 200;
const H = 232;
/** Where the steel body ends and the front panel starts, and how round that panel's upright edges are. */
const FRONT = 260.7;
const ROUND = 6;
/** The motherboard's half is worked out turned over: a place on the back. */
const over = ([a, b, c, d]: Rect): Rect => [W - c, H - d, W - a, H - b];

/** The panels' holes: a grid of slots leaning up to the right, thinning out to dots. */
const PITCH = 6.55;
const dot = (u: number, v: number): Hole => ({ pts: [0, 60, 120, 180, 240, 300].map((t): Pt => [u + 1.25 * Math.cos((t * Math.PI) / 180), v + 1.25 * Math.sin((t * Math.PI) / 180)]) });
const slot = (u: number, v: number, l: number): Hole => {
  const [r, q] = [1.35, Math.SQRT1_2];
  const at = (a: number, b: number): Pt => [u + (a - b) * q, v - (a + b) * q];
  return { pts: [at(l, 0), at(l - r * 0.6, r), at(r * 0.6 - l, r), at(-l, 0), at(r * 0.6 - l, -r), at(l - r * 0.6, -r)] };
};
/** The front's dots, by row, read off its picture. */
const FRONT_DOTS: Record<number, number[]> = {
  0: [1, 3, 5, 6, 10, 15, 18, 20, 21, 24],
  1: [1, 2, 4, 5, 8, 9, 11, 12, 14, 16, 17, 18, 20, 23, 25],
  2: [0, 1, 3, 4, 6, 7, 8, 10, 11, 13, 15, 16, 17, 19, 20, 22, 24, 25],
  3: [1, 2, 4, 5, 7, 8, 9, 11, 12, 14, 16, 18, 19, 20, 21, 23, 24, 25],
  27: [0, 2, 3, 5, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 20, 22, 23, 25],
};
const FRONT_HOLES: Hole[] = Array.from({ length: 28 }, (_, r) => {
  const v = 37.4 + r * PITCH;
  const dots = FRONT_DOTS[r];
  if (dots) return dots.map((c) => dot(17.9 + c * PITCH, v));
  return Array.from({ length: 26 }, (_, c) => slot(17.9 + c * PITCH, v, r === 4 || r === 26 ? 2.1 : 3.7));
}).flat();
/** The side panel's, by column from the front: rows 0 and 24, and the last columns, thin out. */
const SIDE_HOLES: Hole[] = Array.from({ length: 29 }, (_, c) =>
  Array.from({ length: 25 }, (_, r): Hole[] => {
    const [u, v] = [47.6 + c * PITCH, 37.4 + r * PITCH];
    if (r === 0 || r === 24) return [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 19, 22, 25, 27, 28].includes(c) ? [dot(u, v)] : [];
    if (c > 23) return (r * 7 + c * 3) % 5 < 2 ? [dot(u, v)] : [];
    return [slot(u, v, c > 21 || r < 2 || r > 22 ? 2.1 : 3.7)];
  }).flat(),
).flat();

/** The snowflake in its hexagon, and the name: the badge's left edge at u, its middle at v. */
function name(k: CaseKit, u: number, v: number) {
  const color = k.m.logo instanceof THREE.MeshStandardMaterial ? `#${k.m.logo.color.getHexString()}` : '#8b9098';
  const c = u + 5.4;
  const at = (r: number, t: number): Pt => [c + r * Math.sin(t), v - r * Math.cos(t)];
  const six = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3);
  for (const [i, t] of six.entries()) bar(k, 'front', at(6.2, t), at(6.2, six[(i + 1) % 6]!), 0.45, 0, 0.1, k.m.logo);
  for (const t of six) {
    const arm = (a: Pt, b: Pt) => bar(k, 'front', a, b, 0.5, 0, 0.1, k.m.logo);
    arm(at(0.9, t), at(5, t));
    for (const r of [2.2, 3.4]) for (const s of [-1, 1]) arm(at(r, t), at(r + 1.1, t + (s * 0.95) / r));
  }
  k.text('front', 'S', u + 14.2, v, 5.4, 0.05, { weight: 700, spacing: 0, color });
  k.text('front', 'ILVER', u + 24.4, v + 0.4, 4.2, 0.05, { weight: 700, spacing: 0.02, color });
  k.text('front', 'S', u + 34, v, 5.4, 0.05, { weight: 700, spacing: 0, color });
  k.text('front', 'TONE', u + 44, v + 0.4, 4.2, 0.05, { weight: 700, spacing: 0.02, color });
}

export const SUGO_16_TRAY: TrayDetails = {
  // The big opening behind the processor, its corners cut.
  open: [],
  cuts: [{ pts: ([[47, 62.6], [141, 62.6], [165, 87], [165, 186], [141, 209.5], [47, 209.5], [22.6, 186], [22.6, 87]] as Pt[]).map(([x, y]): Pt => [x, H - y]).reverse() }],
};

/** Hexagonal holes in the back and behind the front. */
const HEX = { k: 'hex', p: 6.6, open: 0.72 } as const;

export const SUGO_16: CaseStyle = {
  front1: FRONT,
  inner: 'shell',
  back: {
    slots: 2,
    vent: HEX,
    ventPts: ([[26.5, 69.6], [120, 69.6], [120, 116.6], [126.6, 116.6], [126.6, 171], [120, 171], [120, 216.6], [26.5, 216.6], [26.5, 171], [20, 171], [20, 116.6], [26.5, 116.6]] as Pt[]).map(([u, v]): Pt => [W - u, H - v]),
    covers: { k: 'hex', p: 3.6, open: 0.6 },
    coverMat: 'dark',
    mat: 'shell',
    rad: 1,
    cuts: [
      // Where a fan is screwed on, at any height.
      ...([[18.1, 68, 23.5, 112.8], [18.1, 174, 23.5, 218.3], [123.2, 67, 128.8, 112.8], [123.2, 173.6, 128.8, 218.3]] as Rect[]).map((r): Hole => ({ r: over(r), rad: 2.6 })),
      { r: over([15.5, 27, 33, 50.5]), rad: 1 },
      { r: over([4.7, 62, 7.3, 69.5]), rad: 1.3 },
      { r: over([191, 161, 194, 169]), rad: 1.4 },
    ],
  },
  tray: { outline: [[2, 3], [FRONT - 2, 3], [FRONT - 2, H - 3], [2, H - 3]] },
  front(k) {
    const { m } = k;
    // The front panel lifts off: a sheet bent round its upright edges.
    k.plate('front', [ROUND, 0.4, W - ROUND, H - 0.4], -1.4, 0, m.shell, FRONT_HOLES);
    k.mesh('front', [12, 32, W - 12, 219], -2.6, { k: 'square', p: 1.6, open: 0.28 }, [], 0, m.dark);
    const bend = (t: number): Pt => [D - ROUND * (1 - Math.sin(t)), ROUND * (1 - Math.cos(t))];
    const arcs = Array.from({ length: 7 }, (_, i) => bend((i * Math.PI) / 12));
    for (const far of [false, true]) {
      const z = (w: number) => (far ? w : W - w);
      for (const [i, [x0, w0]] of arcs.slice(0, -1).entries()) {
        const [x1, w1] = arcs[i + 1]!;
        const q: [number, number, number][] = [[x0, 0.4, z(w0)], [x1, 0.4, z(w1)], [x1, H - 0.4, z(w1)], [x0, H - 0.4, z(w0)]];
        k.quad((far ? [q[1], q[0], q[3], q[2]] : q) as [number, number, number][], m.shell);
      }
      k.box(far ? 'far' : 'side', far ? [ROUND, 0.4, D - FRONT - 0.4, H - 0.4] : [FRONT + 0.4, 0.4, D - ROUND, H - 0.4], -1.4, 0, m.shell);
    }
    const cap: Pt[] = [[FRONT + 0.4, 0], ...arcs, ...[...arcs].reverse().map(([x, w]): Pt => [x, W - w]), [FRONT + 0.4, W]];
    k.plate('top', cap, -1.4, 0, m.shell);
    k.plate('bottom', cap, -1.4, 0, m.shell);
    name(k, 10.6, 13.6);
    // The steel wall behind it: the card's way in at the top, vents, the power supply's opening and its screw holes.
    const d = FRONT - D;
    const hexes: Rect[] = [[4, 92, 115, 212], [118.5, 71.5, 183, 102]];
    k.plate('front', [1.5, 1.5, W - 1.5, H - 1.5], d - 1.4, d, m.shell, [
      { pts: [[27, 10], [175, 10], [178.8, 14], [178.8, 63], [175, 68], [72, 68], [67.5, 73], [67.5, 80.5], [64.5, 83.4], [9, 83.4], [6, 80.5], [6, 53.5], [9, 50.3], [21.7, 50.3], [21.7, 15]] },
      ...hexes.map((r): Hole => ({ r })),
      { pts: [[123, 108.4], [185, 108.4], [188, 111.3], [188, 205], [181, 212.5], [124, 212.5], [120, 208], [120, 111.3]] },
      ...([[189.9, 74], [189.9, 104.4], [128, 208 + 7.6]] as Pt[]).map((c): Hole => ({ c, rad: 1.9 })),
      { r: [8.6, 88.5, 12, 91], rad: 1.2 },
    ]);
    for (const r of hexes) k.mesh('front', r, d - 0.7, HEX);
    // The bosses and pressed lines round the fan's place.
    for (const [u, v] of [[72, 98.6], [105, 127.5], [72, 176]] as Pt[]) k.disc('front', u, v, 4.6, d, d + 1.4, m.shell, 3.6);
    line(k, 'front', [[17, 100], [24, 92], [94, 92], [108, 108], [108, 168], [96, 184], [88, 201], [24, 201], [17, 190]], d + 0.3, 1.2);
    // The balls the panel snaps onto, and the lamps' light pipe.
    for (const c of [[3.8, 20.5], [194, 22.5], [4.2, 153.5], [189, 192.8]] as Pt[]) k.disc('front', ...c, 3.1, d, d + 5.2, m.shell, 1.9);
    k.plate('front', [8.2, 25.8, 20, 46.2], d, d + 3, m.shell, [], 1.2);
    k.disc('front', 12.2, 34.7, 2.6, d + 3, d + 3.4, m.trim);
    for (const [u, v] of [[37, 4.4], [161, 5.8], [17.4, 7], [110, 227], [157, 226.6]] as Pt[]) screw(k, 'front', u, v, d);
    screw(k, 'front', 92, 76.5, d);
    // The shelf the card's end rests on.
    k.box('front', [73, 68.6, 112, 70], d - 28, d - 1.4, m.shell);
  },
  top(k) {
    const { m } = k;
    const vent: Rect = [14, 35, 250, 165];
    k.plate('top', [0.4, 0, FRONT, W], -1.4, 0, m.shell, [{ r: vent, rad: 1 }]);
    k.mesh('top', vent, -0.7, { k: 'round', p: 5.6, open: 0.5 });
    // The magnetic dust filter over it.
    const f: Rect = [11, 32, 256, 168];
    k.plate('top', f, 0, 0.7, m.rubber, [{ r: [f[0] + 2.2, f[1] + 2.2, f[2] - 2.2, f[3] - 2.2], rad: 1 }], 1.5);
    k.mesh('top', [f[0] + 2.2, f[1] + 2.2, f[2] - 2.2, f[3] - 2.2], 0.4, { k: 'round', p: 1.9, open: 0.45 }, [], 0, m.dark);
    const v = 184;
    k.disc('top', 250.5, v, 9, 0, 0.15, m.metal);
    k.disc('top', 250.5, v, 8.5, 0.15, 0.3, m.dark);
    k.disc('top', 250.5, v, 8, 0.3, 1.1, m.shell, 7.7);
    k.ring('top', 250.5, v, 2.4, 0.5, 1.12, m.logo);
    k.box('top', [247.4, v - 0.3, 250, v + 0.3], 1.1, 1.3, m.logo);
    k.plate('top', [225.4, v - 5.4, 230.2, v + 5.4], 0, 0.2, m.metal, [], 2.4);
    k.plate('top', [225.9, v - 4.9, 229.7, v + 4.9], 0.2, 0.9, m.shell, [], 1.9);
    ports(k, 'top', 'u', v, [['usb', 211], ['usb', 197]], 0, true);
    k.disc('top', 182, v, 3.8, 0, 0.3, m.metal);
    k.disc('top', 182, v, 2.9, 0.3, 0.4, m.dark);
    // The board under the ports, its leads hanging from it.
    k.box('top', [172, v - 11, 258, v + 9], -12, -1.4, m.shell);
  },
  bottom(k) {
    const { m } = k;
    k.plate('bottom', [0.4, 0, FRONT, W], -1.4, 0, m.shell);
    // The foam the power supply rests on.
    k.box('bottom', [205, 34, 247, 76], -13.4, -1.4, m.rubber);
  },
  sides(k, _L, { open }) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const r = ([a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
      // The frame: rails with keyholes the panels hang in, and posts.
      const keys = [30, 119, 213].flatMap((x) => [5.4, 224].map((y): Hole => ({ r: r([x, y, x + 15, y + 3.6]), rad: 0.6 })));
      k.plate(f, r([1.5, 1.5, FRONT - 1.5, H - 1.5]), -3.4, -2.2, m.shell, [{ r: r(f === 'far' ? [15, 13.4, 246, 220] : [9, 13.4, 252, 220]), rad: 1 }, ...keys]);
      for (const x of [12, 82, 165, 251]) for (const y of [7.4, 225]) screw(k, f, f === 'side' ? x : D - x, y, -2.2);
      if (open) continue;
      // Both panels have the same outline and can change places; the vented one covers the parts.
      k.plate(f, r([0.4, 1.6, FRONT - 0.3, H - 1.6]), -1.4, 0, m.shell, f === 'far' ? SIDE_HOLES : []);
      if (f === 'far') k.mesh(f, r([42, 32, 242, 200]), -2, { k: 'square', p: 1.6, open: 0.28 }, [], 0, m.dark);
      // Bent in at the back, with a grip to pull it by.
      const u = f === 'far' ? 5 : W - 5;
      k.box('back', [u - 4.6, 14, u + 4.6, H - 14], 0, 1, m.shell);
      k.plate('back', [u - 2.6, 80, u + 2.6, 150], 1, 7, m.shell, [], 2.5);
      for (const v of [38.6, 193.4]) thumb(k, 'back', f === 'far' ? 7.4 : W - 7.4, v, 10);
    }
    // The back's folded ends, and its screws.
    for (const [u, v] of [[40, 6], [160.6, 6], [40, 226.4], [135.4, 226.4]] as Pt[]) screw(k, 'back', u, v, 0);
    line(k, 'back', [[24, 67.5], [122, 67.5], [122, 114], [131, 114], [131, 174], [122, 174], [122, 219], [24, 219], [24, 174], [16.5, 174], [16.5, 114], [24, 114]], 0.1, 0.8);
    // The cover over the slots' screws, with its square holes.
    k.plate('back', [48, 18, 72, 66], 0, 1.4, m.shell, [24.8, 39, 46, 53, 60, 31.8].flatMap((v) => [59, 66].map((c): Hole => ({ r: [c - 2.3, v - 2.3, c + 2.3, v + 2.3], rad: 0.4 }))), 1);
    k.box('back', [56, 21, 69, 63], 0, 0.2, m.dark);
    k.box('back', [72, 17, 77, 67], 0, 9, m.shell);
    screw(k, 'back', 53, 41, 1.4);
    for (const v of [16.6, 38.3, 58.9]) k.plate('back', [83, v, 187, v + 5.4], 0, 1.2, m.shell, [], 2.4);
    // The power socket, screwed on above and below.
    k.plate('back', [[21, 18.5], [27.5, 18.5], [36, 25.5], [36, 52.5], [27.5, 59.5], [21, 59.5], [12.6, 52.5], [12.6, 25.5]], 0, 1.6, m.rubber, [{ r: [15.7, 27.2, 32.8, 50.3], rad: 1 }]);
    k.plate('back', [15.7, 27.2, 32.8, 50.3], -1, 3.4, m.rubber, [{ pts: [[17.4, 32], [20.6, 29], [31.2, 29], [31.2, 48.6], [20.6, 48.6], [17.4, 45.6]] }], 1);
    k.box('back', [17.4, 29, 31.2, 48.6], -15, -13, m.dark);
    for (const [a, b] of [[27.4, 32.6], [22, 38.8], [27.4, 45]] as Pt[]) k.box('back', [a - 2, b - 0.7, a + 2, b + 0.7], -13, 0, m.metal);
    for (const v of [21.5, 56.4]) screw(k, 'back', 24.2, v, 1.6);
  },
};
