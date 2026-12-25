/**
 * Thermaltake's View 370 TG ARGB: a mid tower with glass on the side, the front and the two slanting corners between, on a
 * vented steel base with the ports on its front. The outline, the tray, the drive plate and the bracket for the fans beside
 * the board are read off the scaled drawings in the manual, the back off Thermaltake's straight-on picture; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 471.4;
const W = 235;
/** The underside, without the feet; where the glass ends on the base, and where the base ends on its skirt. */
const FLOOR = 478.5;
const BASE = 379.5;
const SKIRT = 464.4;
const LID = 2.4;
/** Where the corners' slant starts, from the back, and how far in it ends. */
const SIDE = 440.7;
const IN = 28.5;
/** The bracket for the fans beside the board [from the back]. */
const BRACKET: Pt = [281.4, 408.2];

const ROUND: Pattern = { k: 'round', p: 8.05, open: 0.44 };

/** Rows of lying slots 13 mm apart, every other row half a step along with a short one at each end; none inside `keep`. */
const slots = (x0: number, x1: number, keep?: Rect): Hole[] =>
  Array.from({ length: 13 }, (_, i): Hole[] => {
    const y = 391.7 + i * 5.01;
    const out: Hole[] = [];
    for (let a = i % 2 ? x0 - 6.5 : x0; a < x1 - 3; a += 13) {
      const [b, c] = [Math.max(a, x0), Math.min(a + 11.6, x1)];
      if (!keep || c < keep[0] || b > keep[2] || y < keep[1] || y > keep[3]) out.push(pill([b, y - 1.95, c, y + 1.95]));
    }
    return out;
  }).flat();

export const VIEW_370_TRAY: TrayDetails = {
  // Behind the processor: the plate for the drives shows through this one.
  open: [{ r: [40.4, 87.3, 204.2, 219.8], rad: 9 }],
  cuts: [
    { r: [54.0, 43.6, 107.9, 79.4], rad: 4 },
    { r: [127.6, 43.6, 178.1, 79.4], rad: 4 },
    { pts: [[185.8, 45.9], [188.1, 43.6], [244.8, 43.6], [247.1, 45.9], [247.1, 69.8], [245.5, 73.7], [241.4, 77.8], [237.5, 79.4], [188.1, 79.4], [185.8, 77.1]] },
    { pts: [[249.3, 77.2], [253.3, 75.6], [261.8, 75.6], [264.1, 77.9], [264.1, 124.5], [265.1, 128.2], [265.3, 128.5], [266.4, 132.2], [266.4, 179.3], [265.3, 183.0], [265.1, 183.3], [264.1, 187.0], [264.1, 214.7], [261.8, 217.0], [244.0, 217.0], [241.7, 214.7], [241.7, 87.1], [243.3, 83.2]] },
    { pts: [[43.2, 242.5], [45.5, 240.2], [176.2, 240.2], [178.5, 242.5], [178.5, 279.5], [176.2, 281.8], [45.5, 281.8], [43.2, 279.5], [43.2, 278.3], [40.9, 276.0], [34.3, 276.0], [32.0, 273.7], [32.0, 261.8], [34.3, 259.4], [40.9, 259.4], [43.2, 257.1]] },
    { pts: [[28.9, 293.8], [31.2, 291.4], [171.2, 291.4], [175.0, 293.1], [176.9, 295.1], [178.5, 299.1], [178.5, 309.6], [176.2, 311.9], [31.2, 311.9], [28.9, 309.6]] },
    { pts: [[241.3, 235.5], [243.6, 233.2], [261.8, 233.2], [264.1, 235.5], [264.1, 327.3], [261.8, 329.6], [243.6, 329.6], [241.3, 327.3], [241.3, 318.0], [239.7, 314.1], [239.1, 313.5], [235.2, 311.9], [191.2, 311.9], [188.9, 309.6], [188.9, 293.0], [191.2, 290.7], [235.2, 290.7], [239.1, 289.0], [239.7, 288.4], [241.3, 284.5]] },
    { pts: [[31.2, 349.6], [33.5, 347.3], [171.2, 347.3], [174.8, 349.2], [177.5, 352.8], [178.9, 357.0], [178.9, 368.5], [176.6, 370.9], [33.5, 370.9], [31.2, 368.5]] },
    { pts: [[187.7, 349.5], [190.8, 347.3], [247.1, 347.3], [249.4, 349.6], [249.4, 353.9], [251.7, 356.2], [258.7, 356.2], [261.0, 358.5], [261.0, 368.5], [258.7, 370.9], [187.0, 370.9], [184.7, 368.5], [184.7, 360.1], [185.5, 355.6]] },
    { r: [274.5, 113.7, 280.3, 179.3], rad: 2 },
    { r: [274.5, 232.1, 280.3, 320.7], rad: 2 },
  ],
  tiesU: [[89.4, 329.6, 20], [150.0, 329.6, 20]],
  tiesV: [[25.1, 85.6, 18], [25.1, 205.9, 18], [26.6, 251.0, 18], [26.6, 328.8, 18], [228.6, 93.3, 18], [228.6, 205.9, 18], [228.6, 328.8, 18], [271.4, 92.1, 18], [271.4, 206.6, 18]],
  taps: [[89.4, 29.3], [116.8, 28.1], [147.3, 27.8], [212.4, 23.1], [276.0, 48.2], [28.1, 374.3], [181.6, 374.3], [269.5, 374.3]],
};

const view370 = (ink: string): CaseStyle => ({
  front1: SIDE,
  trayEnd: BRACKET[0] - 0.4,
  back: {
    slots: 7,
    slotW: 98,
    rotates: 1,
    covers: { k: 'hex', p: 6.1, open: 0.5 },
    vent: ROUND,
    ventPts: [[120.4, 66.6], [206, 66.6], [206, 109.6], [221.8, 109.6], [221.8, 167.6], [206, 167.6], [206, 210.6], [120.4, 210.6], [120.4, 167.6], [104.6, 167.6], [104.6, 109.6], [120.4, 109.6]],
    areas: [{ r: [46.6, 25, 219.4, 54.4], p: ROUND }, { r: [181, 224, 222.4, 359.6], p: ROUND }],
    cuts: [110.4, 215.6].flatMap((z) => [[69, 80.4], [198, 210]].map(([a, b]): Hole => pill([z - 2.7, a!, z + 2.7, b!]))),
    screws: [],
    outline: [[1, LID], [W - 1, LID], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: BASE },
  shroudTo: [SIDE, SIDE],
  shroud: {
    open: 1,
    edge: 8,
    top: [
      { r: [16, 84, 398, 210], p: { k: 'brick', p: 7.4, q: 6.2, open: 0.42 }, rad: 2 },
      { r: [50, 56, 105, 77], rad: 4 },
      { r: [172, 56, 225, 77], rad: 4 },
      { r: [114, 56, 164, 78], p: { k: 'brick', p: 7.4, q: 6.2, open: 0.42 }, rad: 2 },
      { r: [290, 56, 392, 78], p: { k: 'brick', p: 7.4, q: 6.2, open: 0.42 }, rad: 2 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    // Both corners, seen from outside: u starts at the end on the viewer's left.
    const long = Math.hypot(D - SIDE, IN);
    const near = k.corner([SIDE, 0], [D, IN]);
    const farCorner = k.corner([D, W - IN], [SIDE, W]);
    if (!o.open) glassPanel(k, 'front', [IN + 0.3, LID + 0.4, W - IN - 0.3, BASE - 0.4], -4, 0, [0.4, 24, 0.4, 22.4], 0.6, edge);
    if (!o.open) glassPanel(k, near, [0.4, LID + 0.4, long - 0.4, BASE - 0.4], -4, 0, [0.4, 24, 0.4, 22.4], 0.6, edge);
    glassPanel(k, farCorner, [0.4, LID + 0.4, long - 0.4, BASE - 0.4], -4, 0, [0.4, 24, 0.4, 22.4], 0.6, edge);
    // The base with its slots, over filters, and the plain field the ports sit in.
    k.plate('front', [IN, BASE, W - IN, SKIRT], -2, 0, m.shell, slots(33, 202.4, [52, 415, 182, 430]));
    k.mesh('front', [30, 386, 205, 457], -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    for (const f of [near, farCorner]) {
      k.plate(f, [0, BASE, long, SKIRT], -2, 0, m.shell, slots(10, 34.6));
      k.mesh(f, [7, 386, 37, 457], -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
    const v = 422.8;
    k.plate('front', [61.4, v - 4.4, 78.6, v + 4.4], 0, 0.25, m.dark, [], 4.4);
    k.plate('front', [62, v - 3.8, 78, v + 3.8], 0.25, 1, m.shell, [], 3.8);
    k.disc('front', 70, v, 0.8, 1, 1.1, m.logo);
    k.disc('front', 89.6, v, 4.4, 0, 0.25, m.dark);
    k.disc('front', 89.6, v, 3.9, 0.25, 0.9, m.shell);
    ports(k, 'front', 'u', v, [['jack', 104.6], ['c', 121], ['usb3', 142.6], ['usb3', 166.4]], 0.1);
    // The maker's name on the printed edge of the glass.
    doubleT(k, 'front', 101, 367.4, 9.2, 0.05, k.paint(ink, { roughness: 0.4 }));
    k.text('front', 'thermaltake', 134, 367.8, 5.4, 0.1, { weight: 500, spacing: 0, color: ink });
    // Behind the far corner, the post the far panel shuts on; and the frame's edge behind the base.
    k.box('far', [D - 436, LID, D - 421, BASE], -8, -3, m.inner);
    k.box('front', [IN + 4, BASE - 1.4, W - IN - 4, BASE], -30, -6, m.inner);
  },
  top(k) {
    const { m } = k;
    // One flat lid with its corners cut like the glass, and a sheet of fine mesh let into it.
    const hole: Rect = [15, 37.4, 407, 215.6];
    k.plate('top', [[0.4, 0.4], [SIDE, 0.4], [D - 0.2, IN], [D - 0.2, W - IN], [SIDE, W - 0.4], [0.4, W - 0.4]], -LID, 0, m.shell, [{ r: hole, rad: 4 }]);
    k.mesh('top', hole, -1, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.shell);
    // The steel under it: rows of slots for two sizes of fan, and windows between them.
    const c = 164;
    const rail: Hole[] = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([26 + i * 78, c + a - 2.3, 98 + i * 78, c + a + 2.3])));
    const wins = [0, 1, 2].map((i): Hole => ({ r: [30 + i * 126, c - 44, 148 + i * 126, c + 44], rad: 5 }));
    k.plate('top', [6, 4, 418, W - 5], -17.4, -16.2, m.inner, [...rail, ...wins, { r: [40, 52, 130, 88], rad: 5 }, { r: [150, 52, 240, 88], rad: 5 }, { r: [260, 52, 350, 88], rad: 5 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const plan: Pt[] = [[1, 1], [SIDE - 2, 1], [463, IN - 5], [463, W - IN + 5], [SIDE - 2, W - 1], [1, W - 1]];
    const vent: Rect = [22, 48, 396, 186];
    k.plate('bottom', plan, d - 1.6, d, m.shell, [{ r: vent, rad: 3 }]);
    k.mesh('bottom', vent, d - 0.8, { k: 'hex', p: 7.4, open: 0.55 }, [], 2, m.inner);
    // The filter in its thin frame.
    k.plate('bottom', [16, 42, 402, 192], d, d + 1.6, m.dark, [{ r: [21, 47, 207, 187], rad: 2 }, { r: [211, 47, 397, 187], rad: 2 }], 3);
    k.mesh('bottom', [20, 46, 398, 188], d + 0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // Four feet, cut back towards the ground.
    for (const s of [0, 1]) {
      const p = (list: Pt[]): Pt[] => (s ? list.map(([x, z]): Pt => [x, W - z]).reverse() : list);
      k.loft('bottom', p([[0.6, 0.8], [88, 0.8], [88, 33], [0.6, 33]]), p([[8.6, 3], [73, 3], [73, 31], [8.6, 31]]), d, d + 12.4, m.shell);
      k.loft('bottom', p([[352, 0.8], [440, 0.8], [440, 33], [352, 33]]), p([[366, 3], [431, 3], [431, 31], [366, 31]]), d, d + 12.4, m.shell);
      for (const a of [13, 370]) k.plate('bottom', p([[a, 6], [a + 57, 6], [a + 57, 28], [a, 28]]), d + 12.4, d + 14, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) glassPanel(k, 'side', [0.6, LID + 0.4, SIDE - 0.4, BASE - 0.4], -4, 0, [23, 24, 0.4, 22.4], 0.6, edge);
    // The base: two steel panels with lying slots, over filters.
    for (const [a, b, x0, x1] of [[0.4, 229.6, 11.3, 218.2], [230.2, SIDE - 0.3, 241, 429]] as const) {
      k.plate('side', [a, BASE, b, SKIRT], -1.6, 0, m.shell, slots(x0, x1));
      k.mesh('side', [x0 - 5, 386, x1 + 5, 457], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
    // The skirt under it, running on round the front, where it leans in.
    k.box('side', [0.4, SKIRT, SIDE, FLOOR], -2.4, -0.6, m.shell);
    k.plate(k.corner([SIDE, 0.6], [464, IN - 4]), [0, SKIRT, Math.hypot(464 - SIDE, IN - 4.6), FLOOR], -2, 0, m.shell);
    k.plate(k.corner([464, W - IN + 4], [SIDE, W - 0.6]), [0, SKIRT, Math.hypot(464 - SIDE, IN - 4.6), FLOOR], -2, 0, m.shell);
    k.box('front', [IN - 4, SKIRT, W - IN + 4, FLOOR], 462 - D, 464 - D, m.shell);
    // The far panel, one sheet, its small holes beside the fans.
    const r: Rect = [58, 19.6, 178, 459];
    k.plate('far', [D - SIDE + 0.4, LID + 0.3, D - 0.6, FLOOR - 0.3], -1.6, 0, m.shell, [{ r }]);
    k.mesh('far', r, -0.8, { k: 'hex', p: 3.2, open: 0.36 });
    k.mesh('far', [55, 17, 181, 462], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    // The frame behind the panels: a rail along the top with clips and screws, a post at the back, a lip along the bottom.
    for (const f of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -5.4 : -3.6;
      const low = f === 'side' ? BASE : 474;
      k.box(f, g([4, LID, 418, 17.3]), e - 1.2, e, m.inner);
      k.box(f, g([4, 17.3, 17, low]), e - 1.2, e, m.inner);
      if (f === 'far') k.box(f, g([4, 461, 418, 474]), e - 1.2, e, m.inner);
      for (const x of [61, 379]) {
        k.box(f, g([x - 12, 5.6, x + 12, 13.2]), e, e + 0.1, m.dark);
        k.box(f, g([x - 9.6, 6.4, x + 9.6, 12.4]), e + 0.1, e + 1.2, m.rubber);
      }
      for (const [x, y] of [[12.6, 10.2], [407.4, 9.6], ...(f === 'far' ? [[8.2, 27], [90, 10.2], [277, 10.2], [322, 10.2], [357, 10.2], [12.6, 468.8], [407.4, 468.8]] : [])] as Pt[]) screw(k, f, g([x, 0, x, 0])[0], y, e);
    }
  },
  inside(k) {
    const { m } = k;
    // The bracket for the fans beside the board: one long opening, a row of slots down each side, small holes lower down.
    const [a, b] = BRACKET;
    const long = [[18, 99], [102, 157.6], [160, 216], [219, 274.6], [282, 332], [335.4, 384.2], [387.4, 451.8]] as Pt[];
    k.plate('tray', [a, 17.6, b, 474], -2, -0.4, m.inner, [
      ...[296.4, 401.7].flatMap((x) => long.map(([p, q]) => pill([x - 2.7, p + 0.6, x + 2.7, q]))),
      { r: [306.8, 21.6, 391.3, 378.6], rad: 4 },
      ...Array.from({ length: 165 }, (_, i): Hole => ({ c: [309.6 + (i % 15) * 5.64, 394.7 + Math.floor(i / 15) * 5.6], rad: 1.95 })),
    ]);
    for (const x of [a, b - 1.2]) k.box('tray', [x, 17.6, x + 1.2, 474], -0.4, 4, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // Behind the opening at the processor: the plate for the drives, its two windows and the raised rings for their screws.
    k.plate('tray', [37.2, 82.4, 208.9, 227.4], -9, -7.8, m.inner, [{ r: [60.1, 96, 185.8, 129.5], rad: 3 }, { r: [60.1, 165, 185.8, 204.3], rad: 3 }]);
    for (const [x, y] of [[42.6, 141.9], [130.3, 141.9], [192.4, 141.9], [206, 145], [42.6, 218.6], [102.9, 218.6], [130.3, 218.6], [192.4, 218.6], [206, 190], [110.6, 190]] as Pt[]) {
      k.ring('tray', x, y, 4, 1, -7.4, m.inner);
      k.disc('tray', x, y, 2.2, -7.8, -7.6, m.dark);
    }
    k.plate('tray', [97.9, 136.9, 116.8, 151.1], -7.8, -6.6, m.inner, [[102.7, 141.6], [111, 145.4]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.8 })), 4);
    k.disc('tray', 119.8, 73.6, 4.6, 0, 2.4, m.dark, 4.2);
    // The back: its top edge with two thumbscrews, the pressed rims round the vents and the screws.
    k.plate('back', [[3, 2.4], [W - 6, 2.4], [W - 6, 9], [W - 14, 15], [13, 15], [3, 9]], 0, 1.2, m.shell);
    for (const z of [46, 190]) thumb(k, 'back', z, 8, 7);
    line(k, 'back', [[44.4, 23], [221.6, 23], [221.6, 56.4], [44.4, 56.4]], 0, 1.2);
    line(k, 'back', [[118.4, 64.6], [208, 64.6], [208, 107.6], [223.8, 107.6], [223.8, 169.6], [208, 169.6], [208, 212.6], [118.4, 212.6], [118.4, 169.6], [102.6, 169.6], [102.6, 107.6], [118.4, 107.6]], 0, 1.2);
    line(k, 'back', [[179, 222], [224.4, 222], [224.4, 361.6], [179, 361.6]], 0, 1.2);
    line(k, 'back', [[44, 385], [217, 385], [217, 474], [44, 474]], 0, 1.2);
    for (const [z, y] of [[41.4, 60.8], [40.6, 211], [100.6, 215.6], [46.6, 228.4], [173.6, 228.4], [46.4, 354.6], [173.4, 354.6], [52, 381], [192, 381], [225, 413.6]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const y of [211, 353]) k.box('back', [23.4, y - 8, 29.8, y + 8], 0, 1.4, m.shell);
  },
});

export const VIEW_370: CaseStyle = {
  ...view370('#d9dbde'),
  versions: { Snow: view370('#17181b') },
};
