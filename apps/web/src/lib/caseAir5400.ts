/**
 * Corsair's AIR 5400: two glass doors bent round the corners, clear ducts over the fans, and a chamber of its own for the
 * front radiator with an open side. Measured from the true drawings of the glass side, the far side and the underside in
 * Corsair's guide and its photo of the front; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import { pegHole } from './caseFrame5000d';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, ports, thumb } from './caseParts';
import { type CaseStyle, bar, sails } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
const Y: Pattern = { k: 'y', p: 6.8, open: 0.32 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };

const [W, D] = [340, 470];
/** The back panel, the underside of the body, and the painted bands along the top and bottom of every door. */
const BACK = 10;
const BASE = 443;
const [SILL, HEAD] = [425, 18];
/** The corners seen from above, where the two glass doors meet, and where the front's glass gives way to its mesh. */
const R = 28;
const SEAM = 433;
const SPLIT = 176;
/** How far the glass doors turn in across the back, from the glass side, and the far door from the far side. */
const [TURN, FAR_TURN] = [88, 43];
/** The far door ends here, and the front panel here: the radiator's air leaves between them. */
const [DOOR, WRAP] = [292, 406];
/** Where the tray's steel ends. */
const TRAY = 322;

/** The pegboard's own grid on the tray. */
const col = (j: number) => 39.9 + 10.95 * j;
const row = (i: number) => 105.3 + 10.95 * i;
const pegs = (cols: Pt, i: number, out: number[] = []): Hole[] =>
  Array.from({ length: cols[1] - cols[0] + 1 }, (_, n) => cols[0] + n).filter((j) => !out.includes(j)).map((j) => pegHole(col(j), row(i)));
const rows = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, n) => a + n);

export const AIR_5400_TRAY: TrayDetails = {
  open: [
    { r: [66.2, 69.7, 189.9, 91.1], rad: 2 },
    { r: [199, 69.7, 249.6, 91.1], rad: 2 },
    { r: [49.7, 98.4, 220.4, 226.6], rad: 8 },
    { r: [253.6, 88.4, 278.3, 232], rad: 2 },
    { r: [45.4, 271.5, 65.9, 286.9], rad: 1 },
    { r: [44.5, 297.4, 190.5, 322.8], rad: 2 },
    { pts: [[252, 245.3], [278.3, 245.3], [278.3, 343.6], [252, 343.6], [252, 322.8], [198.9, 322.8], [198.9, 297.4], [252, 297.4]] },
    { r: [46.6, 357.8, 190.5, 381.3], rad: 2 },
    { pts: [[198.9, 357.8], [260.2, 357.8], [260.2, 372], [272, 372], [272, 381.3], [198.9, 381.3]] },
  ],
  cuts: [
    // Up under the roof, the way to the top fans' cables.
    { r: [58, 16, 137, 50], rad: 2 },
    { r: [165, 16, 266, 50], rad: 2 },
    ...rows(0, 11).flatMap((i) => [...pegs([0, 0], i), ...pegs([17, 19], i)]),
    ...pegs([1, 5], 12),
    ...pegs([15, 19], 12),
    ...pegs([0, 19], 13),
    ...pegs([0, 19], 14),
    ...pegs([3, 19], 15),
    ...pegs([0, 0], 15),
    ...pegs([3, 19], 16, [14]),
    ...pegs([1, 19], 17),
    ...pegs([0, 3], 21),
    ...pegs([16, 19], 21),
    ...pegs([0, 19], 22),
    // Slots a strap goes through.
    ...[[83.7, 98.1], [121.1, 135.6], [156.4, 170.9], [193.8, 208.3]].map(([a, b]): Hole => ({ r: [a!, 331, b!, 335.6], rad: 0.5 })),
  ],
  screws: [[277.5, 363.8], [193.8, 377.5]],
  wells: [],
  press: [[56.6, 326.8, 231.9, 353]],
  holes: [[109.7, 234.7, 2.6], [182.4, 234.7, 2.6]],
  etch: [
    ['CORSAIR', 146, 234.7, 7.2],
    ['AIME', 193.9, 95, 3.2], ['AME', 276.4, 82, 3.2],
    ['AIME', 50, 242.4, 3], ['AIME', 204.3, 242.4, 3], ['AME', 257.6, 238.6, 3.2],
    ['AM', 38.8, 277.4, 3.2], ['AM', 194.6, 298.4, 3.2], ['AE', 193.9, 357, 3], ['AE', 266, 356, 3.2],
    ...(['A    ATX', 'M    M-ATX', 'I    ITX', 'E    E-ATX'] as const).map((t, i): [string, number, number, number] => [t, 130, 253.4 + 10.95 * i, 2.8]),
  ],
};

const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 10): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / n), cz + r * Math.sin(a0 + ((a1 - a0) * i) / n)]);
/** The plan of the case [mm from the back, mm from the far side], in by `g`. */
const plan = (g = 0): Pt[] => [
  ...arc(R, R, R - g, Math.PI, 1.5 * Math.PI),
  ...arc(D - R, R, R - g, 1.5 * Math.PI, 2 * Math.PI),
  ...arc(D - R, W - R, R - g, 0, 0.5 * Math.PI),
  ...arc(R, W - R, R - g, 0.5 * Math.PI, Math.PI),
];
/** The bends, each running left to right as seen from outside. */
const FRONT_GLASS = (g: number) => arc(D - R, W - R, R - g, Math.PI / 2, 0);
const FRONT_FAR = (g: number) => arc(D - R, R, R - g, 0, -Math.PI / 2);
const BACK_GLASS = (g: number) => arc(R, W - R, R - g, Math.PI, Math.PI / 2);
const BACK_FAR = (g: number) => arc(R, R, R - g, 1.5 * Math.PI, Math.PI);
function bent(k: CaseKit, at: (g: number) => Pt[], [y0, y1]: Pt, g: number, m: THREE.Material) {
  k.skin([y0, y1].map((y) => at(g).map(([x, z]): P3 => [x, y, z])), m);
}

/** A clear duct: four walls from the case's edge in to the edge of the fans, the one by the tray upright. */
function duct(k: CaseKit, y0: number, y1: number) {
  const clear = k.paint('#cfd8e2', { transparent: true, opacity: 0.16, roughness: 0.15, depthWrite: false, side: 2 });
  const rim = k.paint('#dfe6ee', { transparent: true, opacity: 0.4, roughness: 0.2, depthWrite: false });
  const [o, i]: [Rect, Rect] = [[14, 160, 456, W - 8], [44, 160, 424, W - 42]];
  const at = (r: Rect, y: number): P3[] => [[r[0], y, r[1]], [r[0], y, r[3]], [r[2], y, r[3]], [r[2], y, r[1]]];
  const [a, b] = [at(o, y0), at(i, y1)];
  for (let n = 0; n < 3; n++) k.quad([a[n]!, a[n + 1]!, b[n + 1]!, b[n]!], clear);
  // Its thin upright lip, which catches the light.
  const lip = y1 > y0 ? 1.6 : -1.6;
  for (let n = 0; n < 3; n++) {
    const [p, q] = [b[n]!, b[n + 1]!];
    k.quad([p, q, [q[0], q[1] + lip, q[2]], [p[0], p[1] + lip, p[2]]], rim);
  }
}

/** One of the filter's fields on the underside, read in the drawing's own dots. */
const under = ([a, b]: Pt): Pt => [(1478 - b) / 2.9, W - (a - 66) / 2.92];
const FIELDS: Pt[][] = [
  [[167, 277], [282, 277], [282, 284], [167, 410]],
  [[303, 277], [548, 277], [548, 285], [365, 498], [167, 498], [167, 437]],
  [[548, 322], [548, 690], [540, 690], [380, 508]],
  [[167, 515], [360, 515], [548, 715], [548, 785], [360, 785], [167, 578]],
  [[167, 608], [174, 608], [332, 795], [174, 978], [167, 978]],
  [[360, 802], [548, 802], [548, 875], [360, 1072], [167, 1072], [167, 1010]],
  [[548, 897], [548, 1262], [540, 1262], [380, 1080]],
  [[167, 1088], [360, 1088], [548, 1290], [548, 1310], [305, 1310], [167, 1150]],
  [[167, 1182], [282, 1303], [282, 1310], [167, 1310]],
];

export const AIR_5400: CaseStyle = {
  front1: 436,
  trayEnd: TRAY,
  accent: '#ece81a',
  back: {
    slots: 7,
    slotW: 103,
    rad: 1,
    vent: Y,
    ventPts: [[198, 80.5], [268, 80.5], [268, 225], [198, 225]],
    ventScrews: [[210.3, 93.1], [248, 93.1], [210.3, 211.9], [248, 211.9]],
    to: 275.6,
    covers: Y,
    cuts: [
      ...Array.from({ length: 14 }, (_, i) => [98.5, 109.5, 120.5].map((z) => pegHole(z, 251 + 10.95 * i))).flat(),
      { r: [82.5, 262, 91, 305], rad: 1 },
      { r: [187, 22, 212, 30.5], rad: 1 },
      { r: [172, 29.5, 183.5, 33], rad: 1 },
      { r: [260, 30.5, 272.5, 34], rad: 1 },
      ...([[54, 21.7], [160.5, 22.5], [267.8, 23.4], [130.2, 39.3], [141, 69.3], [159.8, 69.7], [180.1, 70.4], [52.4, 246], [72, 420], [160, 432], [250, 432]] as Pt[]).map((c): Hole => ({ c, rad: 1.7 })),
    ],
  },
  tray: {},
  front(k) {
    const { m } = k;
    // The glass door on this side: glass with a painted band along the top and bottom and a wide one by the seam.
    k.plate('front', [R, 2, SPLIT - 0.6, BASE], -4, 0, m.glass);
    k.plate('front', [R, 2, SPLIT - 0.6, BASE], -4.6, -4.1, m.frit, [{ r: [R + 0.1, HEAD, 154, SILL], rad: 1 }]);
    bent(k, FRONT_GLASS, [2, BASE], 0, m.glass);
    for (const y of [[2, HEAD], [SILL, BASE]] as Pt[]) bent(k, FRONT_GLASS, y, 4.2, m.frit);
    // The mesh panel, bent round the far corner in one sheet with it.
    const u0 = 194;
    k.plate('front', [SPLIT + 0.6, 2, W - R, BASE], -2, 0, m.shell, [{ r: [u0, HEAD - 1, W - R - 0.1, SILL + 1] }]);
    k.mesh('front', [u0, HEAD - 1, W - R, SILL + 1], -1, { ...Y, at: [u0, HEAD] });
    const bend = FRONT_FAR(1);
    const long = (R * Math.PI) / 2;
    k.skin([HEAD - 1, SILL + 1].map((y) => bend.map(([x, z]): P3 => [x, y, z])), m.shell, {
      pat: { ...Y, at: [u0, HEAD] },
      at: [HEAD - 1, SILL + 1].map((y) => bend.map((_, i): Pt => [W - R + (long * i) / (bend.length - 1), -y])),
    });
    for (const y of [[2, HEAD - 1], [SILL + 1, BASE]] as Pt[]) bent(k, FRONT_FAR, y, 0, m.shell);
    k.plate('far', [R, 2, D - WRAP, BASE], -2, 0, m.shell, [{ r: [R + 0.1, HEAD - 1, 43, SILL + 1] }]);
    k.mesh('far', [R, HEAD - 1, 43, SILL + 1], -1, Y);
    // The filter behind it, its fine mesh held by ribs that branch.
    k.mesh('front', [u0 - 4, 16, W - R + 4, 428], -7, DUST, [], 0, m.dark);
    const rib = (a: Pt, b: Pt) => bar(k, 'front', a, b, 3, -6.6, -4.6, m.trim);
    const [n1, n2, n3]: Pt[] = [[255, 112], [259, 236], [255, 356]];
    for (const [a, b] of [[[u0, 112], n1], [n1, [318, 49]], [n1, [321, 177]], [[197, 170], n2], [n2, [319, 235]], [n2, [197, 298]], [[u0, 356], n3], [n3, [318, 296]], [n3, [321, 422]], [[197, 52], [233, 17]]] as Pt[][]) rib(a!, b!);

    // The upright steel post between the two, with the door's latches.
    k.plate('side', [430, HEAD, 464, SILL], -174, -172, m.inner, [{ r: [443, 62, 455, 89], rad: 1 }, { r: [443, 354, 455, 381], rad: 1 }]);
    k.box('front', [172, HEAD, 192, SILL], -40, -38, m.inner);
    // The bracket the front fans and the radiator are screwed to: open round each fan, closing in where their screws are.
    const mid = W - 83;
    const side = (s: number): Pt[] => [[mid + s * 45, 30], ...[101, 221, 341].flatMap((v): Pt[] => [[mid + s * 45, v - 30], [mid + s * 58, v - 20], [mid + s * 58, v + 20], [mid + s * 45, v + 30]]), [mid + s * 45, 412]];
    k.plate('front', [mid - 65, 20, mid + 67, 424], 434.4 - D, 435.8 - D, m.inner, [{ pts: [...side(1), ...side(-1).reverse()] }], 3);
    for (const s of [-65, 66]) k.box('front', [mid + s, 20, mid + s + 1.2, 424], 420 - D, 435 - D, m.inner);
  },
  top(k) {
    const { m } = k;
    // The lift-off cover: one sheet with a field of holes over the main chamber.
    const r: Rect = [38, W - 165, 427, W - 38];
    k.plate('top', plan(), -1.8, 0, m.shell, [{ r }]);
    k.mesh('top', r, -0.9, Y);
    k.text('top', 'AIR 5400', 434.5, W - 48, 3, 0.05, { turn: Math.PI / 2, spacing: 0.2, weight: 700 });
    ports(k, 'top', 'u', 34, [['cY', 357.6], ['c', 372.4], ['c', 388], ['jack', 403.7]], 0, true);
    k.disc('top', 424, 34, 8.2, 0, 0.7, m.logo);
    k.disc('top', 424, 34, 6.8, 0.7, 0.9, m.trim);
    for (const a of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) k.disc('top', 424 + Math.cos(a) * 4.2, 34 + Math.sin(a) * 4.2, 1.3, 0.9, 1.1, m.logo);
    // The steel frame under it, its rim following the corners, and the tray that carries the fans and lifts out.
    const w = (n: number) => W - n;
    k.plate('top', plan(5), -9, -7.6, m.inner, [{ r: [30, w(172), 440, w(29)], rad: 10 }, { r: [40, 24, 280, 118], rad: 6 }]);
    const z = W - 239.5;
    const half = (s: number): Pt[] => [[52, w(z + s * 45)], ...[113.5, 233.5, 353.5].flatMap((x): Pt[] => [[x - 30, w(z + s * 45)], [x - 20, w(z + s * 57)], [x + 20, w(z + s * 57)], [x + 30, w(z + s * 45)]]), [415, w(z + s * 45)]];
    k.plate('top', [32, w(170), 438, w(31)], -10.6, -9.2, m.inner, [{ pts: [...half(1), ...half(-1).reverse()] }], 8);
    for (const x of [38, 432]) k.disc('top', x, w(z), 3, -9.2, -8, m.metal);
  },
  bottom(k) {
    const { m } = k;
    // The floor, open under the fans, with a row of pegboard holes each side of them and a field of them at the far side.
    const row1 = (w: number) => Array.from({ length: 32 }, (_, i) => pegHole(63 + 11.06 * i, W - w));
    k.plate('bottom', plan(3), -2, 0, m.shell, [
      { r: [47, W - 143.5, 409, W - 59.6], rad: 2 },
      ...row1(48.6),
      ...row1(153.4),
      ...Array.from({ length: 21 }, (_, i) => Array.from({ length: 8 }, (_, j) => pegHole(67 + 11.08 * i, W - 216.4 - 11 * j))).flat(),
    ]);
    // The steel tray the fans are screwed to.
    const z = 239.5;
    k.plate('bottom', [32, z - 68, 438, z + 68], -11.8, -10.4, m.inner, [{ r: [52, z - 45, 415, z + 45], rad: 8 }], 6);
    // The filter that slides out at the glass side, stiffened by bars that branch.
    k.plate('bottom', [47.6, W - 175.3, 424, W - 19.5], 0, 6, m.trim, FIELDS.map((f) => ({ pts: f.map(under) })), 2);
    k.mesh('bottom', [58, W - 165.5, 414, W - 34], 3, DUST, [], 0, m.dark);
    for (const x of [100, 230, 361]) k.box('bottom', [x - 16, W - 175.6, x + 16, W - 168], 6, 6.6, m.shell);
    for (const [a, b] of [[182, 432], [182, 446], [187.5, 308], [208.6, 308], [187.5, 177], [187.5, 46], [187.5, 16], [77, 17]] as Pt[]) k.disc('bottom', b, W - a, 2.6, 0, 0.8, m.metal);
    // A foot in each corner: two sloped loops meeting in an upright, on a rubber pad.
    const h = k.H - k.floor;
    for (const [sx, x0] of [[1, 8], [-1, D - 8]] as const)
      for (const [sz, z0] of [[1, 8], [-1, W - 8]] as const) {
        const loop = (s: number, o: number, up: (v: number) => number): Pt[] => ([[0, 0], [38, 0], [22, h - 2], [1, h - 2]] as Pt[]).map(([a, b]) => [o + s * a, up(b)]);
        const hole = (s: number, o: number, up: (v: number) => number): Pt[] => ([[14, 2], [29, 2], [19, h - 8], [14, h - 8]] as Pt[]).map(([a, b]) => [o + s * a, up(b)]);
        const y = (v: number) => BASE + v;
        const [d0, d1] = sz > 0 ? [z0 - W, z0 + 12 - W] : [z0 - 12 - W, z0 - W];
        k.plate('side', loop(sx, x0, y), d0, d1, m.shell, [{ pts: hole(sx, x0, y) }]);
        const [e0, e1] = sx > 0 ? [x0 - D, x0 + 12 - D] : [x0 - 12 - D, x0 - D];
        k.plate('front', loop(-sz, W - z0, y), e0, e1, m.shell, [{ pts: hole(-sz, W - z0, y) }]);
        const pad = (a: number, b: number): Rect => [Math.min(x0, x0 + sx * a), Math.min(z0, z0 + sz * b), Math.max(x0, x0 + sx * a), Math.max(z0, z0 + sz * b)];
        k.box('bottom', pad(21, 12), h - 2, h, m.rubber);
        k.box('bottom', pad(12, 21), h - 2, h, m.rubber);
        k.plate('bottom', pad(38, 38), 0, 1.2, m.shell, [], 3);
      }
  },
  sides(k, _L, o) {
    const { m } = k;
    // The big glass door: flat along the side, round the rear corner and in across the back to its hinges.
    if (!o.open) {
      k.plate('side', [R, 2, SEAM, BASE], -4, 0, m.glass);
      k.plate('side', [R, 2, SEAM, BASE], -4.6, -4.1, m.frit, [{ r: [R + 0.1, HEAD, SEAM - 0.1, SILL] }]);
      bent(k, BACK_GLASS, [2, BASE], 0, m.glass);
      for (const y of [[2, HEAD], [SILL, BASE]] as Pt[]) bent(k, BACK_GLASS, y, 4.2, m.frit);
      k.plate('back', [W - TURN, 2, W - R, BASE], 6, BACK, m.glass);
      k.plate('back', [W - TURN, 2, W - R, BASE], 5.4, 5.9, m.frit, [{ r: [W - TURN + 7, HEAD, W - R - 0.1, SILL] }]);
    }
    // The other door's glass goes on from here to the front corner.
    k.plate('side', [SEAM + 0.8, 2, D - R, BASE], -4, 0, m.glass);
    k.plate('side', [SEAM + 0.8, 2, D - R, BASE], -4.6, -4.1, m.frit, [{ r: [SEAM + 0.9, HEAD, D - R - 0.1, SILL] }]);
    // The frame's edge behind the doors, with their latches.
    for (const [a, b] of [[3, HEAD - 2], [SILL + 2, BASE - 2]] as Pt[]) {
      k.box('side', [BACK, a, D - R, b], -9, -7.5, m.inner);
      for (const x of [336, 348, 376]) k.disc('side', x, (a + b) / 2, 2.4, -7.5, -6.6, m.metal);
      k.box('side', [357, (a + b) / 2 - 4.5, 367, (a + b) / 2 + 4.5], -7.5, -6.4, m.dark);
    }
    // The far door: solid, with a window of holes for the power supply, turning in across the back.
    const f: Rect = [D - 189, 98, D - 32, 238];
    k.plate('far', [D - DOOR, 2, D - R, BASE], -2, 0, m.shell, [{ r: f, rad: 2 }]);
    k.mesh('far', f, -1, Y, [], 2);
    k.mesh('far', f, -3, DUST, [], 2, m.dark);
    bent(k, BACK_FAR, [2, BASE], 0, m.shell);
    k.plate('back', [R, 2, FAR_TURN, BASE], 7, BACK, m.shell);
    // Between that door and the front panel only the bands run on: the radiator's air leaves here.
    k.box('far', [D - WRAP + 0.6, 2, D - DOOR - 0.6, HEAD], -2, 0, m.shell);
    k.box('far', [D - WRAP + 0.6, SILL, D - DOOR - 0.6, BASE], -2, 0, m.shell);
  },
  inside(k, L, o) {
    const { m } = k;
    // Hinges on the back: a plate and its knuckle for each door.
    for (const [y0, y1] of [[32, 70], [370, 424]] as Pt[])
      for (const [a, b, kn] of [[46, 77, 43], [215, 249, 252]] as P3[]) {
        k.plate('back', [a, y0, b, y1], 0, 1.4, m.shell, [], 2);
        for (const [u, v] of [[0.3, 0.2], [0.72, 0.2], [0.5, 0.5], [0.3, 0.8], [0.72, 0.8]] as Pt[]) k.disc('back', a + (b - a) * u, y0 + (y1 - y0) * v, 2, 1.4, 2, m.metal);
        k.box('back', [kn - 3.5, y0, kn + 3.5, y1], 0, 7, m.shell);
      }
    for (const v of [249, 333]) thumb(k, 'back', 70, v, 8);

    // The ducts over the fans at the top and bottom.
    duct(k, HEAD + 2, 66);
    duct(k, SILL - 1, 353);

    // The channel in front of the tray, with the graphics card's support arm in its slot.
    k.plate('tray', [285, 248.6, 305, 382], 18.6, 20, m.shell, [{ r: [292, 288, 298, 372], rad: 3 }], 1);
    for (const x of [285, 303.6]) k.box('tray', [x, 248.6, x + 1.4, 382], 0, 19, m.shell);
    k.disc('tray', 295, 332, 8.5, 20, 24, m.shell, 7.6);
    if (L.taken) k.disc('tray', 295, 332, 2.4, 24, 24.6, m.metal);
    else {
      k.box('tray', [292.4, 329, 297.6, 335], 24, 82, m.shell);
      k.disc('tray', 295, 332, 5.6, 74, 86, m.shell);
    }

    // Brushes from the tray's edge to the radiator's chamber, which cables pass through.
    const bristle = k.paint(k.shade(o.white ? -0.18 : 0.02), { roughness: 0.95 });
    const wall = k.corner([TRAY, W - k.trayZ], [345, W - k.trayZ + 42]);
    const len = Math.hypot(23, 42);
    k.plate(wall, [0, 14, len, 428], -3, -1, bristle);
    for (let u = 1.5; u < len; u += 3) k.box(wall, [u - 0.4, 14, u + 0.4, 428], -1, -0.4, m.inner);
    // The curved wall between the main chamber and the radiator's: clear, with five ribs cables are strapped to.
    const curve: Pt[] = [[430, 164], [410, 158], [396, 149], [384, 137], [374, 124], [365, 110], [355, 98], [345, 86], [332, 70], [320, 52], [309, 32], [297, 8]];
    const clear = k.paint('#cfd8e2', { transparent: true, opacity: 0.14, roughness: 0.15, depthWrite: false, side: 2 });
    if (!o.fans('front') && o.rad !== 'front') k.skin([HEAD, SILL].map((y) => curve.map(([x, z]): P3 => [x, y, z])), clear);
    for (const y of [121, 184, 247, 310, 373]) for (let i = 7; i + 1 < curve.length; i++) {
      const [[x0, z0], [x1, z1]] = [curve[i]!, curve[i + 1]!];
      k.box(k.corner([x0, W - z0], [x1, W - z1]), [0, y - 1, Math.hypot(x1 - x0, z1 - z0), y + 1], -1, 4, m.trim);
    }

    // Behind the tray: the slanting pegboard cables are strapped down, with two tall windows.
    const board = k.corner([291, W - k.trayZ + 3], [264, W - 34]);
    const wide = Math.hypot(27, k.trayZ - 37);
    const at = (i: number) => 30 + 10.95 * i;
    k.plate(board, [0, 20, wide, 428], -1.4, 0, m.inner, [
      { r: [10, 60, 38, 222], rad: 2 },
      { r: [10, 266, 38, 388], rad: 2 },
      ...rows(0, 35).flatMap((i) => [50, 61, 72].map((u) => pegHole(u, at(i)))),
      ...[...rows(19, 20), ...rows(34, 35)].flatMap((i) => [14, 24, 34].map((u) => pegHole(u, at(i)))),
    ]);
    for (const y of [94, 247, 400]) {
      k.box(board, [60, y - 9, wide + 6, y + 9], 0, 3, m.trim);
      sails(k, board, 78, y, 8, 3.1, m.inner);
    }
    // The shelf the power supply stands on.
    k.plate('top', [12, 40, 120, k.trayZ - 3], -241.6, -240.2, m.inner, [], 3);
    // The drive plate under it, a tray on legs: two 2.5" drives or one 3.5".
    const deep = 40 - k.trayZ;
    k.plate('tray', [17, 247, 184, 353], deep, deep + 1.4, m.inner, [
      ...[256, 343].flatMap((y) => [25, 97, 110, 172].map((x): Hole => ({ c: [x, y], rad: 2 }))),
    ], 3);
    const far = (x: number) => D - x;
    for (const [y0, y1] of [[247, 248.4], [351.6, 353]] as Pt[]) k.box('tray', [17, y0, 184, y1], deep, -3, m.inner);
    const mark = k.paint(k.shade(-0.3));
    const step: Pt[] = [[153, 271], [40, 271], [40, 326], [98, 326], [98, 311], [153, 311]];
    for (let i = 0; i < step.length; i++) bar(k, 'far', [far(step[i]![0]), step[i]![1]], [far(step[(i + 1) % step.length]![0]), step[(i + 1) % step.length]![1]], 0.8, -40, -39.6, mark);
    for (const y of [256, 343]) for (const x of [156, 127, 83, 52]) k.text('far', 'SSD', far(x), y, 4.4, -39.8, { color: k.shade(-0.35), weight: 700 });
    frame(k, 'back', [L.boardZ - 6, 76, L.boardZ + 45, 230], 1.4, 0, 0.8, m.shell);
  },
};
