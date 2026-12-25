/**
 * Thermaltake's Vision 330 CR ARGB: a dual-chamber case with one sheet of glass bent round the front corner, and an armoured
 * corner of plastic on the far side of it, cut back at a slant with eight deep grooves. The outline, the tray, the plate for
 * the fans beside the board and the frame are read off the scaled drawings in the manual, the back and the vents off
 * Thermaltake's straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { Material } from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 479.4;
const W = 295;
/** The back plate stands this far in from the box over the slots' screws. */
const X0 = 16.4;
const FLOOR = 368;
/** Where the steel body ends and the plastic of the front starts; the glass's bend; and where it ends on the front. */
const SEAM = 431.5;
const R = 40;
const G = 474.8;
const GLASS = 230.6;
/** The far corner: flat on the front up to here, then slanting back to here. */
const FLAT = 254.5;
const SLANT = D - 20.9;
/** The plate for the fans beside the board stands back from the tray. */
const BACK = -35;
const WALL: Pt = [283.4, 416];

/** Hexagons with a corner at each side: 7.2 mm apart on the back, 5.8 on the far panel. */
const HEX: Pattern = { k: 'hex', p: 12.5, q: 7.2, open: 0.6 };
const FAR: Pattern = { k: 'hex', p: 10.2, q: 5.9, open: 0.5 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** The bend seen from outside, from the side round to the front, `g` mm in from the surface [from the back, from the far side]. */
const bend = (g: number): Pt[] => Array.from({ length: 11 }, (_, i): Pt => {
  const a = (Math.PI / 2) * (1 - i / 10);
  return [G - R + (R - g) * Math.cos(a), W - R + (R - g) * Math.sin(a)];
});
const wrap = (k: CaseKit, y0: number, y1: number, g: number, m: Material) => k.skin([y0, y1].map((y) => bend(g).map(([x, z]): [number, number, number] => [x, y, z])), m);
/** The case from above, `g` mm in. */
const plan = (g: number): Pt[] => [[X0 + g, g], [SLANT - g / 2, g], [D - g, W - FLAT + g / 2], [D - g, W - GLASS], [G - g, W - GLASS], ...bend(g).reverse(), [X0 + g, W - g]];

export const VISION_330_TRAY: TrayDetails = {
  open: [{ r: [33, 79.6, 208.6, 217.6], rad: 6 }],
  cuts: [
    { r: [56.1, 22, 106.6, 40], rad: 3 },
    { r: [188.2, 22, 239, 40], rad: 3 },
    { r: [56.1, 53.5, 105.9, 75], rad: 3 },
    { r: [130.8, 53.5, 180.2, 75], rad: 3 },
    { r: [188.4, 53.5, 238.4, 75], rad: 3 },
    { r: [33.2, 227.4, 56.7, 281.4], rad: 3 },
    { r: [32.6, 290.8, 183, 306], rad: 3 },
    { r: [243.9, 70.5, 267.8, 211.2], rad: 4 },
    { pts: [[267.8, 232.0], [264.8, 229.0], [246.9, 229.0], [243.9, 232.0], [243.9, 282.8], [240.9, 285.8], [195.6, 285.8], [192.6, 288.8], [192.6, 303.2], [195.6, 306.2], [240.9, 306.2], [243.9, 309.2], [243.9, 330.2], [246.9, 333.2], [264.8, 333.2], [267.8, 330.2]] },
  ],
  tiesU: [[123.5, 39, 15], [171, 39, 15], [123.3, 317, 15], [170.9, 317, 15], [123.3, 336, 15], [170.9, 336, 15]],
  tiesV: [[232.2, 95.0, 15], [232.2, 180.5, 15], [232.2, 265.8, 15], [220.2, 95.0, 15], [220.2, 180.5, 15], [220.2, 265.8, 15], [250.9, 30, 14], [43.4, 325.6, 15]],
  press: [[34.5, 20, 266.3, 48], [212.4, 79.4, 239.7, 281.9], [65.3, 227.4, 173.9, 281.6]],
  taps: [[45, 247], [184, 247], [44, 30.6]],
};

const vision330 = (ink: string): CaseStyle => ({
  front1: SEAM,
  trayEnd: 277,
  trayPast: 1,
  back: {
    slots: 6,
    slotW: 100,
    covers: { k: 'round', p: 6, open: 0.42 },
    vent: HEX,
    ventPts: [[173, 58.7], [261, 58.7], [261, 88.5], [278, 88.5], [278, 164.5], [261, 164.5], [261, 196], [173, 196], [173, 164.5], [160, 164.5], [160, 88.5], [173, 88.5]],
    areas: [{ r: [97, 25, 265, 50], p: HEX, rad: 2 }, { r: [16.6, 25, 83, 126.4], p: HEX, rad: 3 }, { r: [17, 298.4, 83, 349], p: HEX, rad: 3 }],
    screws: [],
    cuts: [[154.6, 60, 158.6, 90], [165, 60, 169, 90], [274, 60, 278.6, 84], [154.6, 166, 158.6, 195], [165, 166, 169, 195], [274, 169, 278.6, 195]].map((r): Hole => pill(r as Rect)),
    outline: [[1, 1], [W - 1, 1], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: 347 },
  front(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    const [y0, y1] = [1.6, FLOOR - 1.4];
    const e = G - D;
    if (!o.open) {
      // The glass: flat across the front and bent round the corner, with its printed border and the maker's name.
      k.plate('front', [R, y0, GLASS, y1], e - 4, e, m.glass);
      k.plate('front', [R, y0, GLASS, y1], e - 4.6, e - 4.1, edge, [{ r: [R + 0.01, 28.4, GLASS - 18.4, FLOOR - 20], rad: 0.2 }]);
      wrap(k, y0, y1, 0, m.glass);
      wrap(k, y0, 28.4, 4.1, edge);
      wrap(k, FLOOR - 20, y1, 4.1, edge);
    }
    // The far corner: a flat strip, a slanting face and a short side, all in plastic, with a step down to the glass.
    const slant = k.corner([D, FLAT], [SLANT, W]);
    const n = Math.hypot(D - SLANT, W - FLAT);
    const f = (u: number) => ((u - FLAT) / (W - FLAT)) * n;
    k.box('front', [GLASS + 0.3, 1.2, FLAT, FLOOR], -2, 0, m.shell);
    k.box('side', [G - 5, 1.2, D, FLOOR], -GLASS - 2, -GLASS - 0.3, m.shell);
    k.box(slant, [0, 1.2, n, FLOOR], -2, 0, m.shell);
    k.box('far', [D - SLANT, 1.2, D - SEAM - 0.4, FLOOR], -2, 0, m.shell);
    // On it a cut-cornered plate at the top, and the armour: a lower layer with a stepped edge, grooved across eight times.
    k.plate(slant, [[f(257), 12.4], [f(283), 32.2], [f(283), 128], [f(257), 148.6]], 0, 0.9, m.shell);
    line(k, slant, [[f(257), 12.4], [f(283), 32.2], [f(283), 128], [f(257), 148.6]], 0.9, 0.5);
    const low = (u: number) => 143 + (u - GLASS) * 0.79;
    const step: Pt[] = [[293.4, 194], [293.4, 255], [288, 261], [281.6, 265], [281.6, 297], [286, 301], [292.4, 325], [292.4, 342], [280, 366.6]];
    k.plate('front', [[GLASS + 0.4, low(GLASS)], [FLAT, low(FLAT)], [FLAT, FLOOR - 0.4], [GLASS + 0.4, FLOOR - 0.4]], 0, 1.1, m.shell);
    k.plate(slant, [[0, low(FLAT)], [f(290), low(290)], ...step.map(([u, y]): Pt => [f(u), y]), [0, FLOOR - 0.4]], 0, 1.1, m.shell);
    line(k, slant, step.map(([u, y]): Pt => [f(u) - 5, y + 2]), 1.1, 0.6, false);
    const groove = o.white ? k.paint(k.shade(-0.35)) : m.dark;
    for (let i = 0; i < 8; i++) {
      const y = (u: number) => 160.4 + i * 23.3 + (u - GLASS) * 0.79;
      k.plate('front', [[GLASS + 0.6, y(GLASS)], [FLAT, y(FLAT)], [FLAT, y(FLAT) + 7], [GLASS + 0.6, y(GLASS) + 7]], 1.1, 1.2, groove);
      k.plate(slant, [[0, y(FLAT)], [f(261), y(261)], [f(261), y(261) + 7], [0, y(FLAT) + 7]], 1.1, 1.2, groove);
      k.plate(slant, [[f(261), y(261) - 1], [f(262), y(262) - 1], [f(262), y(262) + 8], [f(261), y(261) + 8]], 1.1, 2, m.shell);
    }
    // The name reads upwards, the double T first.
    const t = 0.7;
    for (const x of [-11.2, 0.8]) {
      k.box(slant, [f(275) - 6 * t, 101 - (x + 10.4) * t, f(275) - 2.2 * t, 101 - x * t], 0.9, 1.3, k.paint(ink, { roughness: 0.4 }));
      k.box(slant, [f(275) - 2.2 * t, 101 - (x + 7.2) * t, f(275) + 6 * t, 101 - (x + 3.2) * t], 0.9, 1.3, k.paint(ink, { roughness: 0.4 }));
    }
    k.text(slant, 'thermaltake', f(275), 69, 5, 1, { weight: 500, spacing: 0, color: ink, turn: Math.PI / 2 });
    // Behind the glass: the frame's edges with their catches, and the upright beside the armour.
    k.plate('front', [R, 1.6, GLASS, 20.6], e - 7.4, e - 6, m.inner, [{ r: [58, 8, 76, 16], rad: 1.5 }, { c: [82, 12], rad: 3 }, { r: [176, 8, 194, 16], rad: 1.5 }, { c: [200, 12], rad: 3 }]);
    k.plate('front', [R, 347, GLASS, FLOOR - 1.6], e - 7.4, e - 6, m.inner, [{ r: [58, 352, 76, 360], rad: 1.5 }, { c: [82, 356], rad: 3 }, { r: [176, 352, 194, 360], rad: 1.5 }, { c: [200, 356], rad: 3 }]);
    for (const [a, b] of [[1.6, 20.6], [347, FLOOR - 1.6]] as Pt[]) wrap(k, a, b, 6, m.inner);
    k.box('front', [219, 20.6, GLASS + 2, 347], -32, -30.6, m.inner);
    k.box('side', [D - 32, 20.6, D - 6, 347], -GLASS - 2.4, -GLASS - 1, m.inner);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, with a filter on magnets let into it.
    const hole: Rect = [35, 58, 442, 271];
    k.plate('top', plan(0), -1.6, 0, m.shell, [{ r: hole, rad: 4 }]);
    k.mesh('top', hole, -0.6, { k: 'square', p: 1.6, open: 0.42 }, [], 4, o.white ? m.shell : m.dark);
    line(k, 'top', box([hole[0] + 1, hole[1] + 1, hole[2] - 1, hole[3] - 1]), -0.4, 1.6);
    // Along the far side: USB-C, two for USB, one for sound, reset and power.
    const z = 30;
    ports(k, 'top', 'v', 347, [['c', z]], 0.05);
    for (const x of [361, 375]) ports(k, 'top', 'v', x, [['usb3', z]], 0.05);
    ports(k, 'top', 'u', z, [['jack', 389.4]], 0.05);
    k.disc('top', 406, z, 3.9, 0, 0.12, m.dark);
    k.disc('top', 406, z, 3.3, 0.12, 0.6, m.shell);
    k.disc('top', 430, z, 7.8, 0, 0.12, m.dark);
    k.disc('top', 430, z, 7.2, 0.12, 0.9, o.white ? m.shell : m.dark);
    k.ring('top', 430, z, 4, 0.35, 0.92, m.logo);
    // The steel under the filter: full of hexagons, but for the islands with the slots for the fans' screws.
    const [a, b, c, e] = [44, 104, 436, 276] as Rect;
    const isles: Rect[] = [149, 267].flatMap((q): Rect[] => [[52, q - 11, 114, q + 11], [150, q - 11, 212, q + 11], [222, q - 11, 284, q + 11], [330, q - 11, 420, q + 11]]);
    k.plate('top', [X0 + 5, 4, SEAM + 4, W - 6], -22, -20.8, m.inner, [{ r: [a, b, c, e], rad: 3 }, { r: [60, 34, 150, 74], rad: 4 }, { r: [190, 34, 280, 74], rad: 4 }]);
    k.mesh('top', [a, b, c, e], -21.4, { k: 'hex', p: 6.4, open: 0.5 }, isles.map((r): Hole => ({ r: [r[0], Math.max(r[1], b + 0.3), r[2], Math.min(r[3], e - 0.3)], rad: 4 })), 3, m.inner);
    for (const [p, q, s, t] of isles) k.plate('top', [p, q, s, t], -22, -20.8, m.inner, [pill([p + 5, q + 4, s - 5, q + 8.4]), pill([p + 5, t - 8.4, s - 5, t - 4])], 4);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [44, 104, 436, 276];
    const isles: Rect[] = [149, 267].flatMap((q): Rect[] => [[52, q - 11, 114, q + 11], [150, q - 11, 212, q + 11], [222, q - 11, 284, q + 11], [330, q - 11, 420, q + 11]]);
    k.plate('bottom', plan(0.6), d - 1.6, d, m.shell, [{ r: vent, rad: 3 }]);
    k.mesh('bottom', vent, d - 0.8, { k: 'hex', p: 6.4, open: 0.5 }, isles.map((r): Hole => ({ r: [r[0], Math.max(r[1], vent[1] + 0.3), r[2], Math.min(r[3], vent[3] - 0.3)], rad: 4 })), 3, m.shell);
    for (const [p, q, s, t] of isles) k.plate('bottom', [p, q, s, t], d - 1.6, d - 0.2, m.shell, [pill([p + 5, q + 4, s - 5, q + 8.4]), pill([p + 5, t - 8.4, s - 5, t - 4])], 4);
    // Its filter, a sheet of mesh with a magnetic edge.
    k.mesh('bottom', [38, 98, 442, 282], d + 0.3, FINE, [], 0, m.dark);
    line(k, 'bottom', box([39, 99, 441, 281]), d + 0.3, 2.4);
    // Four feet, cut back at both ends.
    for (const [z0, z1] of [[0.6, 27], [W - 27, W - 0.6]] as Pt[])
      for (const [p, q, s, t] of [[16.8, 76.2, 30, 62], [371.8, 431.2, 385.2, 417.6]] as Rect[]) {
        k.loft('bottom', [[p, z0], [q, z0], [q, z1], [p, z1]], [[s, z0 + 1], [t, z0 + 1], [t, z1 - 1], [s, z1 - 1]], d, d + 18.6, m.shell);
        k.plate('bottom', [s + 3, z0 + 4, t - 3, z1 - 4], d + 18.6, d + 20, m.rubber, [], 2);
      }
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) {
      glassPanel(k, 'side', [X0 + 0.6, 1.6, G - R, FLOOR - 1.4], -4, 0, [21, 28.4, 0.01, 20], 0.4, edge);
      if (!o.white) {
        doubleT(k, 'side', 222, 14, 7, 0.1, m.logo);
        k.text('side', 'thermaltake', 254, 14.6, 5, 0.1, { weight: 500, spacing: 0, color: '#c9ccd2' });
      }
    }
    // The far panel, one sheet, with hexagons beside the fans and the power supply.
    const vents: Rect[] = [[296, 54, 411, 314], [35, 146, 181, 283.6]].map(([a, b, c, e]): Rect => [D - c!, b!, D - a!, e!]);
    k.plate('far', [D - SEAM + 0.3, 1.4, D - X0, FLOOR - 0.6], -1.6, 0, m.shell, vents.map((r): Hole => ({ r })));
    for (const r of vents) k.mesh('far', r, -0.8, { ...FAR, at: [r[0], r[1]] });
    // The frame behind the panels: a rail along the top and the bottom with clips and screws, and a post at the back.
    for (const s of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (s === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = s === 'side' ? -5.6 : -3.4;
      k.box(s, g([X0 + 1, 20.6, 32.1, 347]), e - 1.2, e, m.inner);
      if (s === 'far') k.plate(s, g([420.4, 20.6, SEAM, 347]), e - 1.2, e, m.inner, [{ c: [D - 425, 50], rad: 1.8 }, { c: [D - 425, 184], rad: 1.8 }]);
      for (const [y0, y1, y] of [[1.6, 20.6, 11.7], [347, FLOOR - 1.6, 355.6]] as [number, number, number][]) {
        k.plate(s, g([X0 + 1, y0, SEAM, y1]), e - 1.2, e, m.inner, [101.4, 346.4].map((x): Hole => ({ c: [g([x, 0, x, 0])[0], y], rad: 3.3 })));
        for (const x of [71.4, 376.4]) {
          k.box(s, g([x - 11.6, y - 5, x + 11.6, y + 5]), e, e + 0.1, m.dark);
          k.box(s, g([x - 7.6, y - 3.4, x + 7.6, y + 3.4]), e + 0.1, e + 1.2, m.metal);
        }
        for (const x of [27.2, 420.4]) for (const q of [-3.8, 3.8]) k.disc(s, g([x, 0, x, 0])[0], y + q, 2, e, e + 0.5, m.metal);
        for (const x of [38.2, 409.4]) k.disc(s, g([x, 0, x, 0])[0], y, 1.8, e, e + 0.1, m.dark);
      }
    }
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    const [a, b] = WALL;
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // The step from the tray down to the plate for the fans, with three openings for cables.
    k.box('tray', [276, 20.6, a, 347], -1.2, 0, m.inner);
    k.box('tray', [a - 1.2, 20.6, a, 347], BACK, 0, m.inner);
    for (const [y0, y1] of [[78, 165], [214, 300]] as Pt[]) k.box('tray', [a, y0, a + 0.14, y1], BACK + 7, -7, m.dark);
    // That plate: a window with cut corners behind each fan, the slots for their screws, and two pressed panels.
    const win = (y: number): Hole => {
      const p: Pt[] = [[307.8, y - 60.2], [398.4, y - 60.2], [398.4, y - 38], [408.6, y - 30.6], [408.6, y + 31.6], [398.4, y + 38], [398.4, y + 59.8], [307.8, y + 59.8], [307.8, y + 38], [297.8, y + 31.6], [297.8, y - 30.6], [307.8, y - 38]];
      return { pts: p };
    };
    k.plate('tray', [a, 20.6, b, 347], BACK - 1.2, BACK, m.inner, [
      win(123.8),
      win(244.2),
      ...[300.8, 405.8].flatMap((x) => ([[61.8, 81.4], [166.8, 201.6], [286.8, 306.6]] as Pt[]).map(([p, q]) => pill([x - 2.5, p, x + 2.5, q]))),
      ...[116.4, 131.6, 236.6, 251.6].map((y): Hole => ({ c: [291.4, y], rad: 2.4 })),
    ]);
    k.box('tray', [b - 1.2, 20.6, b, 347], BACK - 22, BACK, m.inner);
    for (const [y0, y1] of [[21.6, 48], [318.4, 346]] as Pt[]) line(k, 'tray', box([294, y0, 413, y1]), BACK, 1.4);
    for (const y of [50.4, 148.4, 228.4, 326.6]) k.box('tray', [286.4, y - 7.6, 289.4, y + 7.6], BACK, BACK + 2, m.inner);
    // The plate for drives behind the tray, on its four screws.
    k.plate('tray', [32, 21, 153, 130.6], -20.2, -19, m.inner, ([[43.4, 44.6], [43.4, 106.4], [120.4, 44.6], [120.4, 106.4]] as Pt[]).map((c): Hole => ({ c, rad: 2 })), 1);
    for (const x of [64, 93, 137]) for (const y of [33.6, 124]) (k.disc('tray', x, y, 4.6, -19, -18.4, m.inner), k.disc('tray', x, y, 2.6, -18.4, -17.4, m.metal));
    // The back: rims pressed round the vents, the box over the slots' screws, the hinges' catches and the screws.
    line(k, 'back', [[13, 12], [W - 13, 12]], 0, 0.8, false);
    for (const r of [[14, 22.4, 86, 129], [94.4, 22.4, 268, 52.6], [14.4, 295.6, 86, 351.6], [97.6, 206, 268, 352]] as Rect[]) line(k, 'back', box(r), 0, 1);
    line(k, 'back', [[97.6, 54.6], [282, 54.6], [282, 94], [285, 97], [285, 158], [282, 161], [282, 200], [151, 200], [151, 216], [97.6, 216]], 0, 1);
    k.box('back', [208.7, 207.4, 210.2, 346], 0, X0, m.shell);
    k.box('back', [210.2, 207.4, 226, 346], X0 - 1.4, X0, m.shell);
    k.box('back', [224.6, 207.4, 226, 346], 0, X0, m.shell);
    k.plate('back', [226, 207.4, 262, 346], 0, 1.4, m.shell, [], 3);
    k.disc('back', 240, 278, 5, 1.4, 9, m.dark);
    k.text('back', 'MADE IN CHINA', 180, 211.4, 3.4, 0.1, { weight: 600, color: ink === '#d9dbde' ? '#4a4c50' : '#c3c5c9' });
    for (const [z, y] of [[18.6, 6], [175.6, 6], [274, 6], [53, 6], [18.6, 16], [53, 16], [89.6, 16.4], [20, 134.6], [53, 134.6], [89.6, 130.4], [84, 166], [12, 166], [12, 284], [83, 284], [89.6, 347], [20, 361.6], [76, 361.6], [175.6, 361.6], [273, 361.6]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [p, q] of [[14, 57], [200, 243], [312, 356]] as Pt[]) (k.box('back', [285.6, p, 292.6, q], 0, 3.4, m.shell), [p + 7, q - 7].forEach((y) => screw(k, 'back', 280.4, y, 0)));
  },
});

export const VISION_330: CaseStyle = {
  ...vision330('#d9dbde'),
  versions: { Snow: vision330('#2a2c30') },
};
