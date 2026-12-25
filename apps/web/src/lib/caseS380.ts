/**
 * Thermaltake's S380 TG ARGB: a mid tower with a flat front of fine mesh in a frame with cut-back corners, a glass side over
 * a strip of mesh, and three fans in one sunk into the power supply's cover. The outline, the tray with its cable cover, the
 * frame and the fans' tray are read off the scaled drawings in the manual, the back, the mesh and the lid off Thermaltake's
 * pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 473;
const W = 238;
const FLOOR = 515;
/** Where the side panels end, and where the front's corners start to slant and meet its face. */
const SEAM = 434.5;
const CREASE = 444.6;
const LIP = 13.6;
/** The glass ends here, over the strip of mesh. */
const SPLIT = 413.5;
/** The rim round the fans in the power supply's cover, and the tray they lie on. */
const RIM = 378;
const TRAY = 405.4;

const MESH: Pattern = { k: 'square', p: 3.1, open: 0.42 };
const GRID: Pattern = { k: 'square', p: 5.8, open: 0.5 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** The case from above, `g` mm in. */
const plan = (g: number): Pt[] => [[g, g], [CREASE, g], [D - g, LIP + g / 2], [D - g, W - LIP - g / 2], [CREASE, W - g], [g, W - g]];

export const S380_TRAY: TrayDetails = {
  open: [{ r: [37.4, 83.0, 208.5, 220.9], rad: 9 }],
  cuts: [
    { r: [400.3, 92.3, 418.1, 162.2], rad: 3 },
    { r: [400.3, 181.8, 418.1, 251.4], rad: 3 },
    { r: [400.3, 271.3, 418.1, 340.9], rad: 3 },
    { r: [243.9, 75.8, 266.2, 215.1], rad: 3 },
    { r: [187.6, 58.3, 237.0, 78.9], rad: 3 },
    { r: [55.6, 58.3, 179.4, 78.9], rad: 3 },
    { r: [59.3, 251.4, 179.7, 280.6], rad: 3 },
    { r: [32.9, 285.7, 179.7, 312.8], rad: 3 },
    { r: [32.9, 346.8, 179.7, 369.4], rad: 3 },
    { r: [150.2, 26.1, 244.6, 39.1], rad: 3 },
    { r: [35.7, 26.1, 130.0, 39.1], rad: 3 },
    { r: [18.5, 113.5, 31.6, 196.9], rad: 3 },
    { pts: [[266.2, 236.7], [263.8, 234.3], [243.5, 234.3], [241.1, 236.7], [241.1, 283.3], [238.7, 285.7], [190.0, 285.7], [187.6, 288.1], [187.6, 310.4], [190.0, 312.8], [238.7, 312.8], [241.1, 315.2], [241.1, 335.1], [243.5, 337.5], [263.8, 337.5], [266.2, 335.1]] },
    { pts: [[250.0, 349.2], [247.6, 346.8], [190.0, 346.8], [187.6, 349.2], [187.6, 367.0], [190.0, 369.4], [260.0, 369.4], [262.4, 367.0], [262.4, 360.8], [260.0, 358.4], [252.4, 358.4], [250.0, 356.0]] },
    { r: [37.4, 262.1, 51.8, 276.8], rad: 1.5 },
    { r: [37.4, 323.1, 51.8, 337.9], rad: 1.5 },
  ],
  tiesU: [[271.0, 50.8, 20], [139.9, 50.8, 20], [221.2, 333.7, 20], [117.3, 333.7, 20]],
  tiesV: [[290.9, 95.4, 20], [290.9, 224.7, 20], [290.9, 347.8, 20], [227.1, 95.4, 20], [227.1, 224.7, 20], [29.5, 55.2, 20], [29.5, 211.6, 20], [29.5, 330.3, 20]],
};

export const S380: CaseStyle = {
  front1: SEAM,
  trayEnd: 432,
  back: {
    slots: 7,
    slotW: 108,
    covers: { ...GRID, at: [47, 226.4] },
    vent: GRID,
    ventPts: [[37.4, 21], [226, 21], [226, 368.6], [164.6, 368.6], [164.6, 217], [152.6, 217], [152.6, 204], [92.6, 204], [92.6, 48.6], [37.4, 48.6]],
    areas: [{ r: [15.6, 395, 219.6, 416], p: GRID }, { r: [178, 416, 219.6, 508.4], p: GRID }],
    screws: [],
    cuts: [],
    outline: [[1, 1.6], [W - 1, 1.6], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: RIM },
  shroud: {
    edge: 6,
    top: [80, 200, 320].map((x) => ({ r: [x - 56, 104, x + 56, 216] as Rect, rad: 55.9 })),
    side: [{ r: [20, 430, 258, 500], rad: 5 }, { r: [270, 430, 392, 500], rad: 5 }],
  },
  front(k, _L, o) {
    const { m } = k;
    // The frame: a slanting face at each side, a narrow lip at the sides and the bottom, and at the top a lip with a notch.
    const n = Math.hypot(D - CREASE, LIP);
    k.box(k.corner([CREASE, 0], [D, LIP]), [0, 1, n, FLOOR], -2, 0, m.shell);
    k.box(k.corner([D, W - LIP], [CREASE, W]), [0, 1, n, FLOOR], -2, 0, m.shell);
    k.plate('front', [[LIP, 0.4], [72.8, 0.4], [76, 4], [162, 4], [165.2, 0.4], [W - LIP, 0.4], [W - LIP, FLOOR], [LIP, FLOOR]], -3, 0, m.shell, [{ r: [LIP + 1.6, 7.4, W - LIP - 1.6, FLOOR - 6.4], rad: 0.5 }]);
    for (const u of [LIP, W - LIP - 1.6]) k.box('front', [u, 1, u + 1.6, FLOOR], -30, -3, m.shell);
    for (const v of [6, FLOOR - 6.4]) k.box('front', [LIP, v, W - LIP, v + 1.4], -30, -3, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [SEAM + 0.4, 1, CREASE, FLOOR] : [D - CREASE, 1, D - SEAM - 0.4, FLOOR], -2, 0, m.shell);
    // In it, 4 mm back, the panel that pulls off: a shallow tray of fine mesh with a filter behind.
    const p: Rect = [20.4, 9.4, W - 16.4, 507];
    const r: Rect = [27, 16.4, W - 26, 497];
    k.plate('front', p, -5.4, -4, m.shell, [{ r, rad: 2 }], 2);
    k.box('front', [LIP + 1.6, 7.4, W - LIP - 1.6, FLOOR - 6.4], -11, -9.4, m.dark);
    const sign: Rect = [104.4, 453, 134.4, 478];
    k.mesh('front', r, -4.6, MESH, [{ r: sign }], 2);
    k.plate('front', sign, -4.8, -3.8, m.shell, [], 1.5);
    badge(k, 'front', 119.4, 462, -3.8, o.white ? '#17181b' : '#e6e7ea');
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, with a field of the same mesh over the fans.
    const r: Rect = [17, 42, 414, 218];
    k.plate('top', [[0.4, 0.4], [CREASE, 0.4], [D - 3, LIP], [D - 0.4, LIP], [D - 0.4, 72.8], [D - 5, 76], [D - 5, 162], [D - 0.4, 165.2], [D - 0.4, W - LIP], [D - 3, W - LIP], [CREASE, W - 0.4], [0.4, W - 0.4]], -1.8, 0, m.shell, [{ r, rad: 2 }]);
    k.mesh('top', r, -0.9, MESH, [], 2);
    k.mesh('top', [r[0] - 2, r[1] - 2, r[2] + 2, r[3] + 2], -4, FINE, [], 0, o.white ? m.inner : m.dark);
    k.box('top', [SEAM - 0.2, 0.6, SEAM + 0.3, W - 0.6], 0, 0.06, k.paint(k.shade(-0.35)));
    // Along the far side: USB-C, one for sound, two for USB, and two square buttons, reset and power.
    const z = 30;
    ports(k, 'top', 'u', z, [['c', 299.6], ['jack', 316], ['usb3', 334.6], ['usb3', 357]], 0.05);
    for (const [x, s] of [[377.6, 5], [396.4, 7.6]] as Pt[]) (k.plate('top', [x - s, z - s, x + s, z + s], 0, 0.12, m.dark, [], 1), k.plate('top', [x - s + 0.6, z - s + 0.6, x + s - 0.6, z + s - 0.6], 0.12, 0.8, m.shell, [], 1));
    k.disc('top', 396.4, z, 0.9, 0.8, 0.9, m.logo);
    const ink = o.white ? '#2a2c30' : '#d9dbde';
    for (const [t, x] of [['TYPE-C', 299.6], ['USB3.0', 334.6], ['USB3.0', 357], ['R', 377.6]] as [string, number][]) k.text('top', t, x, z - 8.6, t === 'R' ? 3 : 2, 0.05, { color: ink });
    // The frame under it: two slotted rails along three wide windows.
    const c = 130;
    k.plate('top', [4, 5, 432, W - 5], -24.4, -23.2, m.inner, [
      ...[0, 1, 2].map((i): Hole => ({ r: [28 + i * 126, c - 44, 148 + i * 126, c + 44], rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([34 + i * 74, c + a - 2.2, 100 + i * 74, c + a + 2.2]))),
    ]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vents: Rect[] = [[24, 40, 194, 176], [206, 40, 396, 176]];
    k.plate('bottom', plan(0.8), d - 1.6, d, m.shell, vents.map((r): Hole => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, GRID, [], 3, m.shell);
    // The filter slides out under it, in a frame of fifteen windows.
    const [a, b, w, h] = [22, 402, 76, 48];
    k.plate('bottom', [a, 34, b, 182], d + 0.4, d + 4, m.dark, Array.from({ length: 15 }, (_, i): Hole => ({ r: [a + 3 + (i % 5) * w * 0.99, 37 + Math.floor(i / 5) * h, a - 1 + (1 + (i % 5)) * w * 0.99, 33 + (1 + Math.floor(i / 5)) * h], rad: 1.5 })), 3);
    k.mesh('bottom', [a + 2, 36, b - 2, 180], d + 2, FINE, [], 0, m.dark);
    for (const [z0, z1] of [[2, 26], [W - 26, W - 2]] as Pt[])
      for (const [x0, x1] of [[2, 91], [345.4, 434.4]] as Pt[]) {
        k.loft('bottom', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [[x0 + 1.6, z0 + 1], [x1 - 1.6, z0 + 1], [x1 - 1.6, z1 - 1], [x0 + 1.6, z1 - 1]], d, d + 20, m.shell);
        k.plate('bottom', [x0 + 24, z0 + 4, x1 - 20, z1 - 4], d + 20, d + 21, m.rubber, [], 3);
      }
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) {
      glassPanel(k, 'side', [0.6, 1.8, SEAM - 0.3, SPLIT - 0.4], -4, 0, [21, 22.6, 15.6, 18.4], 0.6, edge);
      doubleT(k, 'side', 200, 13, 6.4, 0.1, o.white ? m.dark : m.logo);
      k.text('side', 'thermaltake', 228, 13.4, 4.6, 0.1, { weight: 500, spacing: 0, color: o.white ? '#2a2c30' : '#c9ccd2' });
    }
    // Under the glass, a strip of mesh in a frame; the far panel is one sheet with the same mesh along its foot.
    const strip: Rect = [7.4, 421, 427.4, 505];
    k.plate('side', [0.6, SPLIT, SEAM - 0.3, FLOOR - 0.8], -1.6, 0, m.shell, [{ r: strip }]);
    k.mesh('side', strip, -0.8, MESH);
    const foot: Rect = [D - 425.6, 395, D - 9.8, 505];
    k.plate('far', [D - SEAM + 0.3, 1.8, D - 0.6, FLOOR - 0.8], -1.6, 0, m.shell, [{ r: foot }]);
    k.mesh('far', foot, -0.8, MESH);
    // The frame behind them: a rail along the top with clips and screws, posts at both ends and a rail along the foot.
    for (const f of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const x = (u: number) => (f === 'side' ? u : D - u);
      const e = f === 'side' ? -5.4 : -3.4;
      k.plate(f, g([2, 6.6, SEAM - 4, 23]), e - 1.2, e, m.inner, [35.6, 335.4].map((u): Hole => ({ c: [x(u), 14.4], rad: 3.4 })));
      k.box(f, g([2, 23, 17.8, 505]), e - 1.2, e, m.inner);
      k.box(f, g([418, 23, SEAM - 1, 505]), e - 1.2, e, m.inner);
      k.box(f, g([2, 505, SEAM - 1, FLOOR - 1.6]), e - 1.2, e, m.inner);
      for (const u of [80.6, 370.4]) {
        k.plate(f, g([u - 12.4, 10, u + 12.4, 18.6]), e, e + 0.6, m.dark, [], 1);
        k.box(f, g([u - 3, 9.6, u + 3, 19]), e + 0.6, e + 1.4, m.rubber);
      }
      for (const u of [17.4, 418.4]) for (const q of [-5, 5]) screw(k, f, x(u + q), 15, e);
      if (f === 'far') {
        for (const u of [38.8, 189, 348]) screw(k, f, x(u), 14.6, e);
        for (const [u, y] of [[12.8, 506], [424, 506]] as Pt[]) screw(k, f, x(u), y, e);
        // The wall of the power supply's room, with two windows behind the mesh.
        k.plate(f, g([17.8, 408, 418, 505]), e - 2.6, e - 1.4, m.inner, [{ r: g([20, 430, 258, 500]), rad: 5 }, { r: g([270, 430, 410, 500]), rad: 5 }]);
      }
    }
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The rim round the fans, which lie sunk in the cover, and its slanting side down to the strip.
    const [z0, z1] = [96, 224];
    k.plate('top', [18, zt, 432, W - 10], -RIM - 1.4, -RIM, m.inner, [
      { r: [19, z0, 383, z1], rad: 3 },
      { r: [24, 56, 100, 86], rad: 3 },
      ...[[128, 188], [204, 264], [280, 340]].flatMap(([a, b]): Hole[] => [{ pts: [[a!, 54], [b!, 54], [b! - 26, 86], [a!, 86]] }]),
      { r: [392, 70, 420, 200], rad: 4 },
    ]);
    k.box('side', [18, RIM, 432, TRAY + 2], z1 + 3 - W, z1 + 4.4 - W, m.inner);
    k.box('far', [D - 384, RIM, D - 18, TRAY], -z0, -z0 + 1.4, m.inner);
    k.box('side', [18, RIM, 432, SPLIT + 4], -11.2, -10, m.inner);
    for (const x of [18, 383]) k.plate('front', [W - z1, RIM, W - z0, TRAY], x - D, x + 1.2 - D, m.inner);
    for (const [p, q] of [[44, 74], [159, 189], [278, 308]] as Pt[]) k.plate('far', [D - q, 384.6, D - p, 399.6], -z0 + 1.4, -z0 + 1.5, m.dark, [], 2);
    // The cover for the cables beside the board: a long box slanting off at its front and ends, with a groove for the card's holder.
    k.loft('tray', [[300, 63.4], [375.6, 63.4], [375.6, 368], [300, 368]], [[300, 75.6], [335.6, 75.6], [335.6, 356], [300, 356]], 0, 24, m.inner);
    k.plate('tray', [313, 255.6, 316.8, 349], 24, 24.1, m.dark, [], 1);
    for (const y of [62, 369.4]) for (const x of [325, 350]) screw(k, 'tray', x, y, 0);
    // The plate for two drives behind the tray.
    k.plate('tray', [105.4, 80.6, 198.6, 232.6], -9.4, -8.2, m.inner, [[190.4, 89.2], [114, 89.2], [190.4, 224], [114, 224]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 2 })), 5);
    k.plate('tray', [[110, 232.4], [193.6, 232.4], [178, 245.4], [125, 245.4]], -9.4, -8.2, m.inner);
    screw(k, 'tray', 152.2, 241.6, -8.2);
    for (const x of [114, 190.4]) k.plate('tray', [x - 4.6, 147, x + 4.6, 167], -8.2, -8, m.dark, [], 4.4);
    // The drive cage on the floor.
    k.plate('top', [288, 40, 398, 176], -467.4, -466.2, m.inner, [[306, 60], [306, 130], [366, 60], [366, 130]].map(([x, z]): Hole => pill([x!, z!, x! + 14, z! + 4])));
    for (const x of [288, 396.8]) k.plate('tray', [x, 466.4, x + 1.2, FLOOR - 9], 40 - zt, 176 - zt, m.inner);
    for (const q of k.rails) if (q.zone === 'bottom') q.cut = 1;
    // The back: the lid's edge with its screws, slits for ties, the pressed rims, screws and the far panel's thumbscrew.
    line(k, 'back', [[2, 16], [W - 2, 16]], 0, 0.8, false);
    for (const [z, y] of [[53, 9.4], [184.6, 9.4], [12.6, 24.4], [12.6, 463]] as Pt[]) thumb(k, 'back', z, y, 9);
    for (const y of [82, 219, 329.6]) for (const z of [18, 24]) k.plate('back', [z - 0.9, y, z + 0.9, y + 21], 0, 0.14, m.dark, [], 0.8);
    line(k, 'back', box([38, 217, 151, 367]), 0, 1);
    line(k, 'back', box([17, 424, 170, 510]), 0, 1);
    for (const z of [106.6, 211.6]) for (const y of [82, 187]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[45, 53.6], [79, 53.6], [30.4, 76.4], [30.4, 246], [30.4, 356], [100.6, 211], [146.4, 211], [158, 217.6], [158, 353.4], [56, 382.4], [184, 382.4], [228, 408]] as Pt[]) k.disc('back', z, y, 1.6, 0, 0.1, m.dark);
    for (const [z, y] of [[23, 504], [162, 504], [23, 430], [162, 430]] as Pt[]) screw(k, 'back', z, y, 0);
  },
};
