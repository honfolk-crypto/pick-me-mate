/**
 * Thermaltake's S370 WS: a mid tower with a flat front of steel mesh between two rounded wooden posts that run down to the
 * desk, over a base with the ports. The outline, the tray, the frame and the front are read off the scaled drawings in the
 * manual, the back and the holes off Thermaltake's straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All
 * sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const D = 473.1;
const W = 236;
/** The body's underside, where the base starts; the foot of the case. */
const FLOOR = 480;
const COVER = 383;
/** Where the side panels end, and the far one, which leaves a strip of the front's steel beside the post. */
const SEAM = 461.4;
const FAR = 439.6;
/** The wooden posts, and the front between them. */
const POST = 12.4;
const PANEL: Pt = [18, W - 18];

const MESH: Pattern = { k: 'round', p: 5.1, open: 0.4 };
const DOTS: Pattern = { k: 'dots', p: 7, open: 0.33 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** One post: a flat side and front, joined by a round edge. */
const post = (k: CaseKit, far: boolean) => {
  const n = 8;
  const r = 9;
  const s = far ? -1 : 1;
  const z = far ? 0 : W;
  const pts: Pt[] = [[SEAM, z], ...Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = (Math.PI / 2) * (1 - i / n);
    return [D - r + r * Math.cos(a), z - s * (r - r * Math.sin(a))];
  }), [D, z - s * POST], [SEAM, z - s * POST]];
  const ring = far ? pts : [...pts].reverse();
  k.loft('top', ring, ring, -517 + 0.6, 0, k.m.wood);
};

export const S370_WS_TRAY: TrayDetails = {
  open: [{ r: [42.7, 95.4, 201.5, 231.0], rad: 8 }],
  cuts: [
    { r: [186.8, 20.1, 252.1, 43.0], rad: 4 },
    { r: [53.7, 20.1, 119.0, 43.0], rad: 4 },
    { r: [372.3, 31.4, 417.2, 48.7], rad: 4 },
    { r: [187.7, 60.0, 248.0, 84.8], rad: 4 },
    { r: [127.8, 60.0, 178.9, 84.8], rad: 4 },
    { r: [55.6, 60.0, 107.0, 84.8], rad: 4 },
    { r: [362.6, 109.6, 396.8, 205.0], rad: 4 },
    { r: [296.9, 109.6, 330.9, 205.0], rad: 4 },
    { r: [362.6, 237.6, 396.8, 333.4], rad: 4 },
    { r: [296.9, 237.6, 330.9, 333.4], rad: 4 },
    { r: [32.6, 302.6, 179.9, 318.3], rad: 4 },
    { r: [35.8, 354.4, 179.2, 377.9], rad: 4 },
    { pts: [[266.5, 85.1], [264.3, 82.9], [253.6, 82.9], [249.9, 84.4], [242.6, 91.7], [241.1, 95.4], [241.1, 227.6], [243.3, 229.8], [264.3, 229.8], [266.5, 227.6]] },
    { pts: [[266.5, 243.0], [264.3, 240.8], [243.3, 240.8], [241.1, 243.0], [241.1, 295.7], [238.9, 297.9], [189.9, 297.9], [187.7, 300.1], [187.7, 316.1], [189.9, 318.3], [238.9, 318.3], [241.1, 320.5], [241.1, 336.2], [243.3, 338.4], [264.3, 338.4], [266.5, 336.2]] },
    { pts: [[178.3, 250.8], [176.1, 248.6], [47.7, 248.6], [45.5, 250.8], [45.5, 259.6], [43.3, 261.8], [35.2, 261.8], [33.0, 264.0], [33.0, 291.9], [35.2, 294.1], [176.1, 294.1], [178.3, 291.9]] },
    { pts: [[249.9, 356.6], [247.7, 354.4], [189.9, 354.4], [187.7, 356.6], [187.7, 375.7], [189.9, 377.9], [260.9, 377.9], [263.0, 375.7], [263.0, 367.6], [260.9, 365.4], [252.1, 365.4], [249.9, 363.2]] },
    { r: [374.5, 73.1, 382.3, 81.9], rad: 0.5 },
    { r: [374.5, 355.3, 382.3, 364.1], rad: 0.5 },
  ],
  tiesU: [[271.5, 29.5, 16], [153.2, 29.5, 16], [37.4, 69.7, 16]],
  tiesV: [[29.5, 112.7, 16], [29.5, 211.6, 16], [198.7, 269.6, 16], [30.4, 336.5, 16]],
  screws: [[411.8, 94.2], [411.8, 170.8], [411.8, 269.3], [411.8, 345.6], [350.0, 94.2], [350.0, 170.8], [350.0, 269.3], [350.0, 345.6]],
  holes: [[348.1, 62.2, 2.4], [309.2, 62.2, 2.4]],
};

export const S370_WS: CaseStyle = {
  front1: 438,
  trayEnd: 422,
  shroudTo: [358, 384],
  back: {
    slots: 7,
    slotW: 102,
    rotates: 1,
    covers: { k: 'slot', p: 9.2, q: 20.32, open: 0.22, at: [46, 229.7] },
    vent: DOTS,
    ventPts: [[110, 69.4], [200, 69.4], [200, 101], [224.6, 101], [224.6, 186], [200, 186], [200, 221], [110, 221], [110, 186], [88.4, 186], [88.4, 101], [110, 101]],
    areas: [{ r: [35.6, 22, 206.6, 57], p: DOTS }, { r: [181.6, 232, 223.6, 379], p: DOTS }],
    screws: [],
    cuts: [[91, 71, 94.6, 97], [205, 71, 208.6, 97], [91, 190, 94.6, 216], [205, 190, 208.6, 216]].map((r): Hole => pill(r as Rect)),
    outline: [[1, 1.6], [W - 1, 1.6], [W - 1, FLOOR + 1], [1, FLOOR + 1]],
  },
  tray: { bottom: COVER },
  shroud: {
    edge: 6,
    top: [
      { r: [26, 62, 352, 214], p: { k: 'round', p: 6.4, open: 0.44 }, rad: 2 },
      { r: [52, 38, 124, 56], rad: 4 },
      { r: [150, 38, 222, 56], rad: 4 },
      { r: [248, 38, 320, 56], rad: 4 },
      { r: [372, 60, 394, 190], rad: 4 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    for (const far of [false, true]) post(k, far);
    // The mesh between the posts, bent back at its sides, over a dust filter.
    const [a, b] = PANEL;
    const field: Rect = [a + 7.4, 8.6, b - 7.4, 472];
    k.plate('front', [a, 1.6, b, FLOOR], -1.4, 0, m.shell, [{ r: field }]);
    for (const u of [a, b - 1.4]) k.box('front', [u, 1.6, u + 1.4, FLOOR], -12, -1.4, m.shell);
    k.box('front', [a, 1.6, b, 3], -12, -1.4, m.shell);
    const sign: Rect = [103.6, 432, 136.4, 463.6];
    k.mesh('front', field, -0.7, MESH, [{ r: sign }]);
    k.plate('front', sign, -0.9, 0.3, m.shell, [], 2);
    badge(k, 'front', 120, 442.6, 0.3, o.white ? '#17181b' : '#e6e7ea');
    k.mesh('front', [field[0] - 2, field[1] - 2, field[2] + 2, field[3] + 2], -5, FINE, [], 0, m.dark);
    // The gaps beside the posts, where the panel's two catches show.
    for (const [u0, u1] of [[POST, a], [b, W - POST]] as Pt[]) {
      k.box('front', [u0, 1.6, u1, FLOOR], -14, -12, m.shell);
      for (const y of [16, 466]) k.box('front', [u0, y - 9, u1, y + 9], -12, -4, m.dark);
    }
    // The base: USB-C, two for USB, one for sound, the drive light, reset and power.
    k.box('front', [POST + 0.2, FLOOR + 0.6, W - POST - 0.2, 515.4], -30, 0, m.shell);
    const v = 498.4;
    ports(k, 'front', 'u', v, [['c', 43.8], ['usb3', 72], ['usb3', 99.6], ['jack', 123]], 0.1);
    k.disc('front', 143.4, v, 1.3, 0, 0.2, m.logo);
    k.disc('front', 163.2, v, 3.9, 0, 0.2, m.dark);
    k.disc('front', 163.2, v, 3.4, 0.2, 0.9, m.shell);
    k.plate('front', [179.4, v - 5.2, 198.6, v + 5.2], 0, 0.2, m.dark, [], 5.2);
    k.plate('front', [180, v - 4.6, 198, v + 4.6], 0.2, 1, m.shell, [], 4.6);
    k.plate('front', [185, v - 1.2, 193, v + 1.2], 1, 1.1, m.logo, [], 1.2);
    const ink = o.white ? '#2a2c30' : '#d9dbde';
    for (const [t, u] of [['TYPE-C', 43.8], ['USB3.0', 72], ['USB3.0', 99.6], ['R', 163.2]] as [string, number][]) k.text('front', t, u, v + 9.4, t === 'R' ? 3.2 : 2, 0.1, { color: ink });
    // The steel the fans hang on: one tall window between two pairs of slotted rails, holes for the rest of the front.
    const c = W - 122;
    const cuts = Array.from({ length: 9 }, (_, i): Pt => [33 + i * 46.4, 71 + i * 46.4]);
    k.plate('front', [6, 21, W - 6, FLOOR - 2], -34.4, -33.2, m.inner, [
      { r: [c - 46, 42, c + 46, 446], rad: 6 },
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((q) => cuts.map(([p, s]) => pill([c + q - 2.2, p, c + q + 2.2, s]))),
      ...[50, 150, 250, 350, 440].map((y): Hole => ({ c: [W - 24, y], rad: 2 })),
    ]);
    // Cable openings in the bent edge between that steel and the far panel.
    for (const [p, q] of [[120, 160], [232, 272]] as Pt[]) k.box('far', [D - 436, p, D - 420, q], -5, -4.6, m.dark);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, with a thin filter lying in a shallow bed.
    const bed: Rect = [22, 34, 408, 208];
    k.plate('top', [0.4, 0.6, SEAM + 0.2, W - 0.6], -1.6, 0, m.shell, [{ r: bed, rad: 9 }]);
    k.plate('top', [SEAM, POST, D - 0.4, W - POST], -1.6, 0, m.shell);
    k.mesh('top', bed, -0.5, FINE, [], 9, o.white ? m.shell : m.dark);
    k.box('top', [439.4, 0.8, 439.9, W - 0.8], 0, 0.06, k.paint(k.shade(-0.35)));
    // The steel under it: two fields of holes beside the slotted rails for the fans.
    const c = 122;
    const at = [-62.25, -52.5, 52.5, 62.25];
    const fields: Rect[] = [[34, c + 72 - 122, 398, c - 68], [34, c - 46, 398, c + 46], [34, c + 68, 398, c + 84]].map(([x0, z0, x1, z1]): Rect => [x0!, Math.max(z0!, 38), x1!, z1!]);
    const steel: Hole[] = at.flatMap((q) => Array.from({ length: 5 }, (_, i) => pill([31 + i * 74, c + q - 2.2, 97 + i * 74, c + q + 2.2])));
    k.plate('top', [6, 5, 438, W - 5], -19.2, -18, m.inner, [...steel, ...fields.filter(([, a, , b]) => b - a > 8).map((r): Hole => ({ r, rad: 2 }))]);
    for (const r of fields) if (r[3] - r[1] > 8) k.mesh('top', r, -18.6, { k: 'round', p: 6.4, open: 0.44 }, [], 2, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [44, 34, 424, 202];
    k.plate('bottom', [[1, 1], [SEAM, 1], [SEAM, W - 1], [1, W - 1]], d - 1.6, d, m.shell, [{ r: vent, rad: 3 }]);
    k.mesh('bottom', vent, d - 0.8, { k: 'round', p: 6.4, open: 0.44 }, [], 2, m.shell);
    // The filter in its frame of eight windows, on two runners, with a pull in the middle of its long side.
    const [a, b] = [38.6, 430];
    const w = (b - a - 6) / 4;
    k.plate('bottom', [a, 30, b, 206], d + 1, d + 5.6, m.dark, Array.from({ length: 8 }, (_, i): Hole => ({ r: [a + 6 + (i % 4) * w, i > 3 ? 121 : 36, a + (1 + (i % 4)) * w, i > 3 ? 200 : 115], rad: 2 })), 3);
    k.mesh('bottom', [a + 3, 33, b - 3, 203], d + 3, FINE, [], 0, m.dark);
    k.box('bottom', [193, 200, 272.6, W - 10], d + 5.6, d + 12.6, m.dark);
    for (const x of [a - 4, b]) k.box('bottom', [x, 26, x + 4, W - 8], d, d + 8, m.shell);
    // The back foot, right across and hollowed towards the front, and two under the front.
    const h = 516 - FLOOR;
    k.box('bottom', [0.6, 1, 2.2, W - 1], d, d + h, m.shell);
    for (const s of [0, 1]) {
      const p = (list: Pt[]): Pt[] => (s ? list.map(([x, z]): Pt => [x, W - z]).reverse() : list);
      k.loft('bottom', p([[2, 0.8], [46, 0.8], [46, 22], [2, 22]]), p([[2, 0.8], [32.8, 0.8], [32.8, 21], [2, 21]]), d, d + h, m.shell);
      k.loft('bottom', p([[FAR - 8, 0.8], [SEAM, 0.8], [SEAM, 22], [FAR - 8, 22]]), p([[FAR, 0.8], [SEAM, 0.8], [SEAM, 21], [FAR, 21]]), d, d + h, m.shell);
      for (const [x, y] of [[4, 28], [447, 461]] as Pt[]) k.plate('bottom', p([[x, 24], [y, 24], [y, 52], [x, 52]]), d + h - 1, d + h + 1, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) glassPanel(k, 'side', [0.4, 1.6, SEAM - 0.4, FLOOR - 0.6], -4, 0, [22, 24, 46, 17], 0.4, o.white ? m.shell : m.frit);
    // The far panel, plain, and the strip of the front's steel beside the post.
    k.box('far', [D - FAR + 0.3, 1.6, D - 0.6, FLOOR - 0.6], -1.6, 0, m.shell);
    k.box('far', [D - SEAM + 0.2, 1.6, D - FAR - 0.3, FLOOR], -1.6, 0, m.shell);
    // The frame behind both: a rail along the top with clips and screws, posts at the ends and a rail along the bottom.
    for (const f of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const x = (u: number) => (f === 'side' ? u : D - u);
      const e = f === 'side' ? -5.4 : -3.4;
      k.plate(f, g([1, 1.6, FAR, 19.2]), e - 1.2, e, m.inner, [94.6, 345.2].map((u): Hole => ({ c: [x(u), 11.9], rad: 3.2 })));
      k.box(f, g([1, 19.2, 18, 465.6]), e - 1.2, e, m.inner);
      k.box(f, g([422.4, 19.2, FAR, 465.6]), e - 1.2, e, m.inner);
      k.box(f, g([1, 465.6, FAR, FLOOR - 1.6]), e - 1.2, e, m.inner);
      if (f === 'side') k.box(f, [FAR, 1.6, SEAM, FLOOR - 1.6], e - 1.2, e, m.inner);
      for (const u of [64.4, 375.2]) {
        k.plate(f, g([u - 11.8, 8.4, u + 11.8, 15.4]), e, e + 0.6, m.dark, [], 1.5);
        k.box(f, g([u - 4.4, 8, u + 4.4, 16]), e + 0.6, e + 1.4, m.rubber);
      }
      for (const [u, y] of [[12.8, 9.6], [427, 9.6], [10.4, 466], [429.4, 466]] as Pt[]) screw(k, f, x(u), y, e);
      if (f === 'far') for (const u of [416, 323, 282.8, 233, 107.6]) screw(k, f, x(u), 9.8, e);
    }
    // The power supply cover's side, up to the front post.
    k.box('side', [394, COVER, 424, 466], -9, -7.8, m.inner);
  },
  inside(k, _L, o) {
    const { m } = k;
    const zt = k.trayZ;
    // The plate for two drives behind the tray, hung on a tab at its top.
    const [x0, y0, x1, y1] = [76.9, 86, 171.7, 292.9];
    k.plate('tray', [x0, y0, x1, y1], -9.4, -8.2, m.inner, [
      { r: [97, 116.5, 151.3, 160], rad: 4 },
      { r: [97, 219, 151.3, 262.7], rad: 4 },
      ...[90.3, 185.9, 192.8, 288.6].flatMap((y) => [[88.6, 112.8], [133, 157.4]].map(([a, b]) => pill([a!, y - 1.8, b!, y + 1.8]))),
      ...[107.4, 169.4, 210, 272].flatMap((y) => [86.4, 162.8].map((x): Hole => ({ c: [x, y], rad: 1.9 }))),
    ], 4);
    k.plate('tray', [[107.4, y0 + 0.2], [111, 75.4], [123.4, 75.4], [127.6, y0 + 0.2]], -9.4, -8.2, m.inner, [{ c: [117.4, 80.6], rad: 1.8 }]);
    // Three straps for the cables, on the back of the tray.
    for (const y of [93.2, 221.4, 349.8]) {
      k.box('tray', [266.8, y - 11, 338.4, y + 11], -3.2, -1.8, m.rubber);
      k.box('tray', [269.6, y - 5.4, 276, y + 5.4], -4, -3.2, m.dark);
    }
    // The drive cage under the cover, open at both ends.
    k.plate('top', [257, 30, 362.6, 170], -437.4, -436.2, m.inner, [50, 100].flatMap((z) => [276, 330].map((x): Hole => pill([x, z, x + 14, z + 4]))));
    for (const x of [257, 361.4]) k.plate('tray', [x, 436.4, x + 1.2, 473.6], 30 - zt, 170 - zt, m.inner);
    k.box('far', [D - 352, 443, D - 268, 470], -34, -32, m.dark);
    // The back: the lid's turned edge, rims pressed round the vents and slots, screws, and the far panel's catches.
    line(k, 'back', [[2, 13.4], [W - 2, 13.4]], 0, 0.8, false);
    for (const r of [[84.6, 70.4, 98.6, 98], [201, 70.4, 215, 98], [84.6, 189.4, 98.6, 217], [201, 189.4, 215, 217]] as Rect[]) line(k, 'back', box(r), 0, 0.8);
    line(k, 'back', box([37, 230.6, 175.4, 379.6]), 0, 1);
    line(k, 'back', [[37, 226], [222, 226], [222, 223]], 0, 0.8, false);
    for (const [z, y] of [[25.6, 62], [73.6, 62], [28.6, 224], [36, 392.6], [122, 392.6], [189, 402], [213, 470], [213, 405]] as Pt[]) k.disc('back', z, y, 1.5, 0, 0.1, m.dark);
    for (const [z, y] of [[68, 7], [170, 7]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const y of [240, 372]) for (const z of [41, 169]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[50, 402], [188.6, 402], [50, 470], [188.6, 470]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const z of [1, W - 8]) k.plate('back', [[z, 26], [z + 7, 32], [z + 7, 52], [z, 58]], 0, 0.14, m.dark);
    k.text('back', 'MADE IN CHINA', 165, 308, 4.6, 0.1, { weight: 600, color: o.white ? '#c3c5c9' : '#4a4c50', turn: Math.PI / 2 });
  },
};
