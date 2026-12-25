/**
 * Thermaltake's Arcus 380 and Arcus 280 TG ARGB: dual-chamber cases with one sheet of glass bent round the front corner, a
 * strip of mesh beside it that carries on round the far corner, and the side fans turned 31 degrees behind that. The 280 is
 * the same case 82 mm lower, for smaller boards, its slots' cover in a box on the back. The outline, trays, fans and frame
 * are read off the scaled drawings in the manuals, the backs and the mesh off Thermaltake's straight-on pictures; sources
 * and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { Material } from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const W = 285;
const LID = 10;
/** The bend at the front corners. */
const R = 15;
/** Where the glass ends and the strip starts, from the glass side. */
const STRIP = 197.8;

/** The outer panels' holes, and the frame's square ones. */
const FINE: Pattern = { k: 'square', p: 3.1, open: 0.36 };
const GRID: Pattern = { k: 'square', p: 5.3, open: 0.56 };

export const ARCUS_380_TRAY: TrayDetails = {
  open: [
    { r: [32.2, 33.6, 134.9, 54.7], rad: 4, rim: 4.6, slit: 'grid' },
    { r: [145.9, 33.6, 248.6, 54.7], rad: 4, rim: 4.6, slit: 'grid' },
    { pts: [[42.9, 148.8], [48.6, 143.1], [199.2, 143.1], [205.0, 148.8], [205.0, 256.5], [200.5, 265.7], [166.9, 292.3], [156.7, 295.8], [48.6, 295.8], [42.9, 290.1]] },
  ],
  cuts: [
    { r: [57.2, 101.9, 108.4, 136.6], rad: 4 },
    { r: [127.3, 101.9, 178.5, 136.6], rad: 4 },
    { r: [37.6, 380.2, 52.9, 395.3], rad: 4 },
    { r: [33.6, 406.3, 181.0, 431.4], rad: 4 },
    { pts: [[190.3, 104.8], [193.2, 101.9], [247.5, 101.9], [250.4, 104.8], [250.4, 124.8], [248.4, 129.8], [243.8, 134.6], [238.9, 136.6], [193.2, 136.6], [190.3, 133.8]] },
    { pts: [[248.9, 139.0], [253.5, 136.8], [264.1, 136.8], [267.0, 139.7], [267.0, 172.1], [268.0, 177.0], [268.2, 177.5], [269.3, 182.5], [269.3, 240.0], [267.8, 245.3], [267.5, 246.0], [266.0, 251.3], [266.0, 276.7], [263.2, 279.6], [245.2, 279.6], [242.3, 276.7], [242.3, 149.9], [244.1, 144.8]] },
    { pts: [[242.3, 295.5], [245.2, 292.6], [264.1, 292.6], [267.0, 295.5], [267.0, 395.3], [264.1, 398.2], [245.2, 398.2], [242.3, 395.3], [242.3, 380.6], [240.2, 376.0], [239.7, 375.6], [234.8, 374.0], [192.2, 374.0], [189.3, 371.1], [189.3, 352.7], [192.2, 349.8], [234.8, 349.8], [239.7, 347.8], [240.3, 347.2], [242.3, 342.3]] },
    { pts: [[37.6, 305.8], [40.4, 303.0], [55.1, 303.0], [57.9, 305.8], [57.9, 310.8], [60.8, 313.7], [174.2, 313.7], [177.1, 316.6], [177.1, 331.6], [174.2, 334.4], [40.4, 334.4], [37.6, 331.6]] },
    { pts: [[32.9, 350.9], [35.8, 348.0], [177.4, 348.0], [180.3, 350.9], [180.3, 369.1], [177.4, 372.0], [35.8, 372.0], [32.9, 369.1]] },
    { pts: [[185.6, 409.2], [188.5, 406.3], [257.5, 406.3], [260.4, 409.2], [260.4, 415.3], [257.8, 419.2], [249.8, 422.4], [245.2, 425.6], [241.9, 429.3], [237.2, 431.4], [188.5, 431.4], [185.6, 428.5]] },
  ],
  tiesU: [[34.7, 60.5, 18], [140.2, 60.5, 18], [113.4, 390.3, 18], [247.0, 61.0, 18], [218.1, 391.6, 18]],
  tiesV: [[28.6, 390.3, 18], [228.8, 161.0, 18], [228.8, 285.6, 18]],
  taps: [[66.5, 398.8], [145.2, 398.8], [48.6, 89.1], [188.2, 89.1]],
};

export const ARCUS_280_TRAY: TrayDetails = {
  open: [
    { r: [39.5, 32.3, 142.1, 55.0], rad: 4, rim: 4.6, slit: 'grid' },
    { r: [153.1, 32.3, 255.8, 55.0], rad: 4, rim: 4.6, slit: 'grid' },
    { pts: [[47.2, 97.7], [195.5, 97.7], [202.7, 104.0], [202.7, 214.4], [194.5, 222.2], [160.9, 242.7], [52.9, 245.1], [47.2, 238.8]] },
  ],
  cuts: [
    { r: [58.7, 70.0, 109.1, 91.3], rad: 4 },
    { r: [128.3, 70.0, 179.1, 91.3], rad: 4 },
    { r: [34.5, 297.6, 181.5, 324.9], rad: 4 },
    { r: [38.8, 273.8, 53.7, 289.1], rad: 4 },
    { r: [55.1, 332.4, 141.1, 348.0], rad: 4 },
    { r: [60.8, 263.5, 181.5, 292.6], rad: 4 },
    { r: [158.5, 332.4, 244.0, 348.0], rad: 4 },
    { pts: [[239.2, 249.4], [242.0, 246.5], [263.7, 246.5], [266.6, 249.4], [266.6, 322.5], [263.7, 325.4], [190.2, 325.4], [187.3, 322.5], [187.3, 300.5], [190.2, 297.6], [236.4, 297.6], [239.2, 294.8]] },
    { pts: [[189.7, 72.8], [192.6, 70.0], [245.5, 70.0], [248.3, 72.8], [248.3, 81.7], [246.2, 86.4], [242.3, 90.0], [237.3, 91.8], [192.6, 91.8], [189.7, 89.0]] },
    { pts: [[239.2, 105.9], [241.1, 100.9], [247.9, 93.0], [252.6, 90.9], [263.7, 90.9], [266.6, 93.7], [266.6, 231.1], [263.7, 233.9], [242.0, 233.9], [239.2, 231.1]] },
  ],
  tiesU: [[147.5, 61.8, 18]],
  tiesV: [],
  taps: [[83.2, 64.3], [203.9, 64.3]],
};

interface Size {
  /** The whole depth, and where the back plate stands: the 280's slot box sticks out 15 mm behind it. */
  D: number;
  x0: number;
  /** The underside without the feet, the inside floor, and the foot of the case. */
  floor: number;
  sill: number;
  H: number;
  slots: number;
  /** The middles of the rear fans, and of the windows and slots behind the side ones [mm down]. */
  wins: Pt[];
  long: Pt[];
}
const BIG: Size = { D: 463, x0: 0, floor: 448, sill: 432.4, H: 469, slots: 7, wins: [[58, 172], [177.8, 292], [298, 412]], long: [[58.6, 124.2], [130.6, 196], [202.2, 267.4], [273.8, 339.4], [345.8, 411.4]] };
const SMALL: Size = { D: 478, x0: 15, floor: 365.4, sill: 350, H: 387, slots: 5, wins: [[75, 191.8], [199.4, 316.4]], long: [[75, 129.4], [137.4, 191.4], [199.4, 253.4], [261.8, 315.6]] };

/** A corner seen from outside: the glass one from the side round to the front, or the far one on from the front to the far side. */
const bend = (D: number, far: boolean, g: number): Pt[] => Array.from({ length: 9 }, (_, i): Pt => {
  const a = (Math.PI / 2) * (far ? -i / 8 : 1 - i / 8);
  return [D - R + (R - g) * Math.cos(a), (far ? R : W - R) + (R - g) * Math.sin(a)];
});
const wrap = (k: CaseKit, far: boolean, y0: number, y1: number, g: number, m: Material, pat?: Pattern) =>
  k.skin([y0, y1].map((y) => bend(k.D, far, g).map(([x, z]): [number, number, number] => [x, y, z])), m, pat && { pat, at: [y0, y1].map((y) => Array.from({ length: 9 }, (_, i): Pt => [(i * Math.PI * R) / 16, y])) });

const arcus = (s: Size, white: boolean): CaseStyle => {
  const { D, x0, floor, sill, H } = s;
  const small = s === SMALL;
  const X = (x: number) => x0 + x;
  /** Square corners with the glass and the strip's bends cut round them. */
  const plan = (a: number, g: number): Pt[] => [[a, g], ...bend(D, true, g).reverse(), ...bend(D, false, g).reverse(), [a, W - g]];
  const BRACKET: [Pt, Pt] = [[X(440.2), W - 103.2], [X(316), W - 29.8]];
  return {
    front1: D - 6,
    trayEnd: X(270),
    trayPast: 1,
    back: small
      ? {
          slots: 5,
          slotW: 100,
          covers: { k: 'square', p: 5.3, open: 0.56 },
          vent: GRID,
          ventPts: [[155, 73], [271, 73], [271, 333], [249, 333], [249, 224], [155, 224]],
          areas: [{ r: [106, 30, 259, 69], p: GRID }],
          screws: [],
          cuts: [],
          outline: [[1, LID], [W - 1, LID], [W - 1, floor - 1], [1, floor - 1]],
        }
      : {
          slots: 7,
          slotW: 104,
          covers: { k: 'square', p: 5.3, open: 0.56 },
          vent: GRID,
          ventPts: [[158, 26], [272, 26], [272, 424], [228, 424], [228, 269], [158, 269]],
          areas: [{ r: [102, 26, 152, 107], p: GRID }, { r: [22, 26, 87, 134.4], p: GRID }, { r: [23, 306, 88, 425], p: GRID }],
          screws: [],
          cuts: [],
          outline: [[1, LID], [W - 1, LID], [W - 1, floor - 1], [1, floor - 1]],
        },
    tray: { bottom: sill },
    front(k, _L, o) {
      const { m } = k;
      const edge = o.white ? m.shell : m.frit;
      const [y0, y1] = [LID + 0.4, floor - 0.4];
      if (!o.open) {
        // The glass: flat across the front, and round the corner to the side panel, in one sheet.
        k.plate('front', [R, y0, STRIP - 0.6, y1], -4, 0, m.glass);
        k.plate('front', [R, y0, STRIP - 0.6, y1], -4.6, -4.1, edge, [{ r: [R + 0.01, 28, STRIP - 19, floor - 17.4], rad: 0.2 }]);
        wrap(k, false, y0, y1, 0, m.glass);
        wrap(k, false, y0, 28, 4.1, edge);
        wrap(k, false, floor - 17.4, y1, 4.1, edge);
      }
      // The strip of mesh beside it, over a filter, and on round the far corner.
      const r: Rect = [STRIP + 6.4, LID + 6.8, W - R, floor - 6.6];
      const sign: Rect = [226, floor - 46.4, 256, floor - 21];
      k.plate('front', [STRIP, LID, W - R, floor], -1.6, 0, m.shell, [{ r: [r[0], r[1], r[2] - 0.01, r[3]] }]);
      k.mesh('front', r, -0.8, FINE, [{ r: sign }]);
      k.plate('front', sign, -1, 0.3, m.shell, [], 1);
      badge(k, 'front', 241, floor - 36.6, 0.3, o.white ? '#17181b' : '#e6e7ea');
      wrap(k, true, r[1], r[3], 0.8, m.shell, FINE);
      wrap(k, true, LID, r[1], 0, m.shell);
      wrap(k, true, r[3], floor, 0, m.shell);
      k.box('front', [STRIP, LID, STRIP + 1.6, floor], -26, -1.6, m.shell);
      k.mesh('front', [r[0] - 2, r[1] - 2, W - 12, r[3] + 2], -6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
      // The base, in one with the front feet: the ports and the buttons along it.
      k.box('front', [R, floor, W - R, H - 0.6], -2, 0, m.shell);
      for (const far of [false, true]) wrap(k, far, floor, H - 0.6, 0, m.shell);
      const v = floor + 11;
      ports(k, 'front', 'u', v, [['c', 83.4], ['usb3', 103.2], ['usb3', 124], ['jack', 142.4]], 0.1);
      k.disc('front', 159.4, v, 3.9, 0, 0.2, m.dark);
      k.disc('front', 159.4, v, 3.4, 0.2, 0.9, m.shell);
      k.plate('front', [170.4, v - 4, 187.6, v + 4], 0, 0.2, m.dark, [], 4);
      k.plate('front', [171, v - 3.4, 187, v + 3.4], 0.2, 0.9, m.shell, [], 3.4);
      k.disc('front', 183, v, 0.8, 0.9, 1, m.logo);
      const ink = o.white ? '#2a2c30' : '#d9dbde';
      for (const [t, u] of [['TYPE-C', 83.4], ['USB3.0', 103.2], ['USB3.0', 124], ['R', 159.4]] as [string, number][]) k.text('front', t, u, v + 6.6, 1.7, 0.1, { color: ink });
      // The frame's upright behind the edge of the glass, with its catch and holes along the top.
      k.box('front', [W - 103.2, LID + 18, STRIP + 4, sill], -24, -22.6, m.inner);
      k.plate('front', [R, LID, STRIP, 28.4], -7, -5.6, m.inner, [{ c: [42, 19.6], rad: 3.4 }, { r: [84, 14.6, 122, 23.4], rad: 1.5 }]);
      k.box('front', [R, sill, STRIP, floor], -7, -5.6, m.inner);
    },
    top(k) {
      const { m } = k;
      // The lid, 10 mm tall: mesh over the main chamber, plain over the rear one.
      const r: Rect = [X(13), 92, X(430), W - 11];
      k.plate('top', plan(x0, 0), -1.6, 0, m.shell, [{ r, rad: 1 }]);
      k.mesh('top', r, -0.8, { k: 'dots', p: 2.7, open: 0.34 }, [], 1);
      k.mesh('top', [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3], -4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      k.box('front', [R, 0, W - R, LID], -1.6, 0, m.shell);
      for (const far of [false, true]) wrap(k, far, 0, LID, 0, m.shell);
      k.box('side', [x0, 0, D - R, LID], -1.6, 0, m.shell);
      k.box('far', [R, 0, D - x0, LID], -1.6, 0, m.shell);
      // The steel under it: three windows between slotted rails, and a window for cables.
      const c = 204;
      const rail: Hole[] = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([X(43 + i * 76), c + a - 2.3, X(113 + i * 76), c + a + 2.3])));
      const wins = [0, 1, 2].map((i): Hole => ({ r: [X(47 + i * 124), c - 45, X(163 + i * 124), c + 45], rad: 5 }));
      k.plate('top', [[X(4), 4], [X(312), 4], [X(446), 88], [X(446), W - 6], [X(4), W - 6]], -28.4, -27.2, m.inner, [...wins, ...rail, { r: [X(40), 30, X(140), 82], rad: 4 }, { r: [X(160), 30, X(260), 82], rad: 4 }]);
      for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    },
    bottom(k) {
      const { m } = k;
      const d = floor - k.floor;
      const vent: Rect = [X(44), 138, X(414), 270];
      k.plate('bottom', plan(x0 + 1, 1), d - 1.6, d, m.shell, [{ r: vent, rad: 3 }]);
      // The filter slides out under it, in a frame of windows.
      const w = (vent[2] - vent[0] - 4) / 8;
      k.plate('bottom', [vent[0] - 6, vent[1] - 6, vent[2] + 6, vent[3] + 6], d, d + 2.6, m.dark, Array.from({ length: 16 }, (_, i): Hole => ({ r: [vent[0] + 4 + (i % 8) * w, vent[1] + (i > 7 ? 68 : 2), vent[0] + (1 + (i % 8)) * w, vent[1] + (i > 7 ? 130 : 64)], rad: 2 })), 3);
      k.mesh('bottom', [vent[0] - 3, vent[1] - 3, vent[2] + 3, vent[3] + 3], d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      // Feet: one right across the front with a block reaching back from its middle, two at the back.
      const h = H - floor;
      k.plate('bottom', [[X(352), 1], [D - R, 1], ...bend(D, true, 1).reverse(), ...bend(D, false, 1).reverse(), [X(352), W - 1]], d + h - 4, d + h - 2.4, m.shell);
      k.plate('bottom', [X(352), 1, X(353.6), W - 1], d, d + h - 2.4, m.shell);
      k.loft('bottom', [[X(232), 98], [X(270), 70], [X(352), 70], [X(352), W - 70], [X(270), W - 70], [X(232), W - 98]], [[X(236), 102], [X(272), 74], [X(352), 74], [X(352), W - 74], [X(272), W - 74], [X(236), W - 102]], d + 3, d + h - 2.4, m.shell);
      for (const [a, b] of [[1, 43], [W - 43, W - 1]] as Pt[]) k.loft('bottom', [[X(0.6), a], [X(106), a], [X(106), b], [X(0.6), b]], [[X(4), a + 1.4], [X(100), a + 1.4], [X(100), b - 1.4], [X(4), b - 1.4]], d, d + h - 2.4, m.shell);
      for (const z of [22, W - 22]) for (const x of [46, 420]) k.plate('bottom', [X(x - 16), z - 8, X(x + 16), z + 8], d + h - 2.4, d + h, m.rubber, [], 2);
    },
    sides(k, _L, o) {
      const { m } = k;
      const edge = o.white ? m.shell : m.frit;
      if (!o.open) glassPanel(k, 'side', [X(0.6), LID + 0.4, D - R, floor - 0.4], -4, 0, [18, 18, 0.01, 17], 0.4, edge);
      // The frame behind the glass: rails along the top and the bottom with their catches, and a post at the back.
      const e = -5.6;
      k.plate('side', [X(1), LID, X(446), 28.4], e - 1.4, e, m.inner, [{ c: [X(183), 19.6], rad: 3.9 }, { c: [X(389), 19.6], rad: 3.9 }, { r: [X(206), 12, X(232), 16], rad: 1 }]);
      for (const x of [71, 361]) (k.box('side', [X(x - 12.6), 14.4, X(x + 12.6), 25], e, e + 0.1, m.dark), k.box('side', [X(x - 8), 16.6, X(x + 8), 22.8], e + 0.1, e + 1, m.rubber));
      for (const x of [15, 432]) for (const q of [-4, 4]) screw(k, 'side', X(x + q), 19.6 + (x < 99 ? -q / 2 : 0), e);
      k.box('side', [X(1), 28.4, X(16), sill], e - 1.4, e, m.inner);
      k.box('side', [X(1), sill, X(446), floor], e - 1.4, e, m.inner);
      for (const x of [51.6, 115.4, 320.6, 394]) k.plate('side', [[4.6, 0], [2.3, 4], [-2.3, 4], [-4.6, 0], [-2.3, -4], [2.3, -4]].map(([a, b]): Pt => [X(x + a!), (sill + floor) / 2 + b!]), e, e + 0.12, m.dark);
      // The far side: the strip's mesh carried on beside the fans, and a long panel over the rear chamber.
      const far = ([a, b, c, q]: Rect): Rect => [D - X(c), b, D - X(a), q];
      const [t, b] = [LID + 6.8, floor - 6.6];
      const split = 308.7;
      for (const [q, r] of [[[split + 0.4, LID, D - x0 - R, floor], [315.6, t, D - x0 - R - 0.01, b]], [[0.6, LID, split - 0.4, floor], [6.4, t, 302.4, b]]] as [Rect, Rect][]) {
        k.plate('far', far(q), -1.6, 0, m.shell, [{ r: far(r) }]);
        k.mesh('far', far(r), -0.8, FINE);
        k.mesh('far', far([r[0] + 2, r[1] + 2, Math.min(r[2] - 2, 446), r[3] - 2]), -4.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
      }
    },
    inside(k) {
      const { m } = k;
      const zt = k.trayZ;
      for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
      // The inside floor: sixteen windows between the slots of the fans that lie on it.
      const c = 204;
      const w = 46.2;
      k.plate('top', [[X(2), 2], [X(312), 30], [X(440), 105], [D - 8, 105], [D - 8, W - 8], [X(2), W - 8]], -sill - 1.4, -sill, m.inner, [
        ...Array.from({ length: 16 }, (_, i): Hole => ({ r: [X(46 + (i % 8) * w), c + (i > 7 ? 3 : -44), X(46 + (i % 8) * w + 39), c + (i > 7 ? 44 : -3)], rad: 3 })),
        ...[-52.5, 52.5].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([X(50 + i * 74), c + a - 2.3, X(114 + i * 74), c + a + 2.3]))),
      ]);
      // The bracket behind the turned fans: a window for each, and the slots their screws slide in.
      const f = k.corner(...BRACKET);
      const n = Math.hypot(BRACKET[1][0] - BRACKET[0][0], BRACKET[1][1] - BRACKET[0][1]);
      const mid = n / 2;
      k.plate(f, [0, 28.4, n, sill], 0, 1.2, m.inner, [
        ...s.wins.map(([p, q]): Hole => ({ r: [mid - 44, p, mid + 44, q], rad: 5 })),
        ...[-52.5, 52.5].flatMap((a) => s.long.map(([p, q]) => pill([mid + a - 2.4, p, mid + a + 2.4, q]))),
      ]);
      // The slanting wall from the tray to it, with two openings for cables.
      const slope = k.corner([X(270), W - zt], BRACKET[1]);
      const l = Math.hypot(46, zt - 29.8);
      const open: Pt[] = small ? [[110, 194], [230, 313]] : [[164, 259], [283, 378]];
      k.plate(slope, [0, 28.4, l, sill], -1.4, 0, m.inner, open.map(([p, q]): Hole => ({ r: [l * 0.32, p, l * 0.6, q], rad: 4 })));
      for (const [p, q] of open) {
        k.plate(slope, [l * 0.32, p, l * 0.6, q], -2.4, 0.8, m.rubber, [{ r: [l * 0.32 + 3.4, p + 3.4, l * 0.6 - 3.4, q - 3.4], rad: 1.6 }], 4);
        k.plate(slope, [l * 0.32 + 3.4, p + 3.4, l * 0.6 - 3.4, q - 3.4], -1.6, -1, m.rubber);
        for (let y = p + 18; y < q - 10; y += 18) k.box(slope, [l * 0.32 + 4, y, l * 0.6 - 4, y + 0.7], -1, -0.6, m.dark);
      }
      // The plate behind the tray that the drives are screwed to.
      const y1 = small ? 335 : 416;
      k.plate('tray', [X(184), 36, X(290), y1], 26 - zt, 27.2 - zt, m.inner, (small ? [76, 153, 235, 312] : [45, 107, 157, 233, 317, 393]).flatMap((y) => [200, 276].map((x): Hole => ({ c: [X(x), y], rad: 1.9 }))), 4);
      // The back: the lid's end with its handle and thumbscrews, the far panel's own, and the screws.
      k.plate('back', [1, 0.6, W - 1, 22], 0, 1.2, m.shell, [{ r: [102, 11, 183, 21], rad: 1.5 }]);
      k.box('back', [102, 11, 183, 21], 0, 0.14, m.dark);
      k.plate('back', [100.6, 9, 184.4, 12.4], 1.2, 5, m.shell, [], 1);
      for (const [z, y] of [[52, 15.4], [231, 15.4], [10.6, 50.6], ...(small ? [[270, 48], [241, 284], [270, 332]] : [])] as Pt[]) thumb(k, 'back', z, y, z === 241 ? 28 : 11);
      k.plate('back', [[1, 22], [17, 22], [17, 64], [5, 73], [1, 73]], 0, 1.2, m.shell, []);
      const spots: Pt[] = small
        ? [[94.6, 41], [94.6, 86], [14.6, 101], [88, 124], [14.6, 239], [78, 239], [94, 256.6], [94, 339], [41, 355.4], [142, 356.4], [243, 356.4]]
        : [[95, 41], [109, 112.4], [143, 112.4], [95, 136], [14.6, 150], [88.6, 174], [14.6, 288.4], [79, 288.4], [96, 305], [164.6, 271], [210, 271], [222.4, 277], [222.4, 411.6], [96, 414], [42.6, 437], [143, 437], [244, 437]];
      for (const [z, y] of spots) screw(k, 'back', z, y, 0);
      if (small) {
        // Two pressed panels, the pads of the fan's screws, and the box over the slots' screws.
        for (const [p, q] of [[29, 87], [257, 335]] as Pt[]) line(k, 'back', [[22.6, p], [83.4, p], [83.4, q], [22.6, q]], 0, 1);
        for (const z of [160, 266]) for (const y of [81, 187]) k.plate('back', [z - 5, y - 5, z + 5, y + 5], 0, 0.6, m.shell, [{ c: [z, y], rad: 2 }], 1.5);
        k.box('back', [213, 226, 215, 336], 0, x0, m.shell);
        k.box('back', [215, 226, 226, 336], x0 - 1.4, x0, m.shell);
        k.box('back', [226, 226, 247.6, 336], 0, 1.4, m.shell);
        k.box('back', [224.6, 226, 226, 336], 0, x0, m.shell);
      } else for (const z of [162, 267.4]) for (const [p, q] of [[26, 57.6], [130, 162], [235, 266]] as Pt[]) (k.plate('back', [z - 5, p, z + 5, q], 0, 0.8, m.shell, [pill([z - 2.6, p + 4, z + 2.6, q - 4])], 3), k.plate('back', [z - 3, p + 3.6, z + 3, q - 3.6], 0, 0.1, m.dark, [], 3));
    },
  };
};

export const ARCUS_380: CaseStyle = arcus(BIG, false);
export const ARCUS_280: CaseStyle = arcus(SMALL, false);
