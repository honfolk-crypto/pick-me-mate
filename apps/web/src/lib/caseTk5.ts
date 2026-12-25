/**
 * Jonsbo's TK-5: a glass wrapped round both front corners over a tall band of mesh that hides the power supply. Read off
 * Jonsbo's straight-on pictures of the front, the back and the open main side, and its pictures at an angle; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { arc, screw } from './casePa602';
import { ports } from './caseParts';
import { type CaseStyle } from './caseStyle';
import { sheet } from './caseTk3';

type Pt = [number, number];

/** How tightly the two front corners turn. */
const BEND = 22;
/** Down the outside: the lid, the glass and the mesh band under it. */
const LID = 15;
const GLASS: Pt = [16, 420];
const FLOOR = 518;
/** The printed bands on the glass, down from the top and up from its foot. */
const FRIT: Pt = [34.4, 408.4];
/** Where the glass ends on the far side, from the back. */
const FAR = 399;

const FINE: Pattern = { k: 'round', p: 3.2, open: 0.36 };
const WIDE: Pattern = { k: 'square', p: 7.1, open: 0.45 };

/** Round the front, `g` mm in: from `a` on the glass side to `b` on the far side [mm from the back]. */
function wrap(k: CaseKit, g: number, a: number, b: number): Pt[] {
  const { D, W } = k;
  const r = BEND - g;
  return [[a, W - g], ...arc(D - g - r, W - g - r, r, 90, 0, 10), ...arc(D - g - r, g + r, r, 0, -90, 10), [b, g]];
}
/** The lid from above: square corners at the back. */
const slab = (k: CaseKit, g = 0): Pt[] => [...wrap(k, g, g, g)];

export const TK5_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [21.6, 34.4, 65.8, 58.7], rad: 3 },
    { r: [171.4, 34.4, 215.6, 58.7], rad: 3 },
    { r: [40.1, 69.2, 162.3, 95.3], rad: 3 },
    { pts: [[173.4, 69.2], [230.1, 69.2], [230.1, 87], [224, 95.3], [173.4, 95.3]] },
    { r: [19.8, 103.7, 198.9, 235.7], rad: 4 },
    { pts: [[227.6, 100], [234, 93.5], [265.3, 93.5], [265.3, 232.8], [227.6, 232.8]] },
    { r: [19, 275.2, 39, 289.7], rad: 2 },
    { r: [19, 301.4, 162.6, 326.4], rad: 3 },
    { pts: [[227.6, 252.8], [230.9, 248.8], [265.3, 248.8], [265.3, 347.4], [230.9, 347.4], [227.6, 344.5], [227.6, 326.4], [173.2, 326.4], [173.2, 301.4], [227.6, 301.4]] },
    { pts: [[19, 361.2], [162.3, 361.2], [162.3, 386.2], [104.6, 386.2], [95.6, 394.6], [61.1, 394.6], [51.7, 386.2], [19, 386.2]] },
    { pts: [[173, 361.2], [233.4, 361.2], [236.3, 371.4], [244.6, 371.4], [244.6, 386.2], [234.5, 386.2], [226.1, 394.6], [192.8, 394.6], [183.7, 386.2], [173, 386.2]] },
  ],
  tiesU: [[228, 354.3, 13]],
  tiesV: [[222, 47.1, 13], [213.5, 134.5, 13], [213.5, 194.4, 13], [213.5, 284.3, 13]],
  holes: [[167.7, 287.6, 1.8], [167.7, 309, 1.8], [25.2, 405.5, 1.6], [134.4, 405.5, 1.6], [243.9, 405.5, 1.6]],
};

export const TK_5: CaseStyle = {
  paleFilter: 1,
  front1: 450,
  trayEnd: 264,
  back: {
    slots: 7,
    slotW: 98,
    vent: WIDE,
    // The holes end in steps, clear of four long slots for the fan's screws.
    ventPts: [[122.4, 75], [212.8, 75], [212.8, 117.6], [226.6, 117.6], [226.6, 181], [212.8, 181], [212.8, 223.4], [122.4, 223.4], [122.4, 181], [107.4, 181], [107.4, 117.6], [122.4, 117.6]],
    ventScrews: [],
    areas: [{ r: [46.4, 31, 227, 66.5], p: WIDE, rad: 0 }, { r: [199, 238, 227, 371.3], p: WIDE, rad: 0 }],
    covers: { k: 'round', p: 4.4, open: 0.52 },
    outline: [[3, LID], [242, LID], [242, FLOOR], [3, FLOOR]],
    screws: [],
  },
  tray: { bottom: GLASS[1] - 2 },
  shroud: { top: [{ r: [40, 112, 428, 188], p: { k: 'round', p: 9, open: 0.46 }, rad: 1 }, ...([[88.8, 30], [98.5, 24], [203.5, 24], [213.2, 30]] as Pt[]).flatMap(([z, x]) => Array.from({ length: 8 }, (_, i) => ({ r: [x + i * 53, z - 2, x + 44 + i * 53, z + 2] as Rect, rad: 1.9 })))], side: [], open: 1, mat: 'inner', end: 1, edge: 8 },
  front(k, _L, o) {
    const { m } = k;
    // The band of mesh: one sheet round the front, its ends on both sides, over a dark liner.
    const band: Pt = [GLASS[1] + 1.5, FLOOR];
    const [a, b] = [0.5, FAR];
    for (const y of [[band[0], band[0] + 5.4], [band[1] - 5.6, band[1]]] as Pt[]) sheet(k, (g) => wrap(k, g, a, b), 0, 1.2, y, m.shell);
    const u: Rect = [73, 463.6, 171.6, 481.7];
    const [h0, h1] = [band[0] + 5.4, band[1] - 5.6];
    const { D, W } = k;
    k.mesh('front', [BEND, h0, W - BEND, h1], -0.6, FINE, [{ r: u, rad: 2 }]);
    k.mesh('side', [5, h0, D - BEND, h1], -0.6, FINE);
    k.box('side', [a, h0, 5, h1], -1.2, 0, m.shell);
    k.mesh('far', [BEND, h0, D - FAR, h1], -0.6, FINE);
    // The two bends, in upright strips.
    const n = 5;
    const ang = (i: number) => (i * Math.PI) / 2 / n;
    for (const far of [0, 1]) for (let i = 0; i < n; i++) {
      const at = (t: number): Pt => {
        const [x, z] = [D - BEND + (BEND - 0.6) * Math.sin(t), W - BEND + (BEND - 0.6) * Math.cos(t)];
        return [x, far ? W - z : z];
      };
      const [p, q] = far ? [at(ang(i + 1)), at(ang(i))] : [at(ang(i)), at(ang(i + 1))];
      k.mesh(k.corner(p, q), [0, h0, Math.hypot(q[0] - p[0], q[1] - p[1]), h1], 0, FINE);
    }
    sheet(k, (g) => wrap(k, g, a, b), 5, 0.8, [band[0], band[1] - 2], m.dark);
    // The button and the ports in a plate of their own.
    k.plate('front', u, -1.4, 0.4, m.shell, [], 2.4);
    const v = 472.6;
    k.ring('front', 85, v, 5.2, 0.6, 0.6, m.metal);
    k.disc('front', 85, v, 4.8, 0.2, 0.9, m.metal);
    k.box('front', [84.7, 469.4, 85.3, 472.6], 0.9, 1, m.dark);
    ports(k, 'front', 'u', v, [['jack', 105.9], ['usb', 123.2], ['usb', 143.4], ['c', 162.5]], 0.4);
    void o;
  },
  top(k) {
    const { D, W, m } = k;
    // The lid slides off to the back: a rim, and a raised sheet of mesh inside it.
    sheet(k, (g) => slab(k, g), 0, 2.4, [1.6, LID], m.shell);
    k.box('back', [2.4, 1.6, W - 2.4, LID], -2.4, 0, m.shell);
    k.plate('top', slab(k), -3.6, -1.6, m.shell, [{ r: [16, 14, D - 16, W - 14], rad: 14 }]);
    const r: Rect = [18, 14.5, D - 16.5, W - 14.5];
    k.plate('top', [13, 9.5, D - 11.5, W - 9.5], -1.6, 0, m.shell, [{ r, rad: 9 }], 13);
    k.mesh('top', r, -0.6, { k: 'round', p: 3, open: 0.4 }, [], 9);
    k.mesh('top', r, -3.4, { k: 'round', p: 1.8, open: 0.42 }, [], 0, m.dark);
  },
  bottom(k) {
    const { D, W, m } = k;
    const d = FLOOR - k.floor;
    // The floor: solid but for the power supply's filter and the holes the drive cages hang from.
    const r: Rect = [30, 60, 196, 192];
    k.plate('bottom', wrap(k, 1.4, 1, 1), d - 1.4, d - 0.2, m.inner, [{ r, rad: 4 }, ...[250, 282, 314, 346, 378, 410].flatMap((x): Hole[] => [88, 168].map((z) => ({ r: [x - 6, z - 2.2, x + 6, z + 2.2], rad: 2 })))]);
    k.mesh('bottom', r, d - 0.8, { k: 'round', p: 6, open: 0.5 }, [], 4, m.inner);
    k.plate('bottom', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], d - 0.2, d + 1.8, m.dark, [{ r: [r[0], r[1], 111, r[3]], rad: 3 }, { r: [115, r[1], r[2], r[3]], rad: 3 }], 4);
    for (const q of [[r[0], r[1], 111, r[3]], [115, r[1], r[2], r[3]]] as Rect[]) k.mesh('bottom', q, d + 0.8, { k: 'square', p: 1.7, open: 0.5 }, [], 3, m.dark);
    const tall = k.H - FLOOR;
    for (const x of [1, D - 98]) for (const z of [7, W - 52]) {
      k.taper('bottom', [x, z, x + 79, z + 45], [x + 6, z + 5, x + 72, z + 40], d - 0.5, d + tall - 1.6, m.shell);
      k.plate('bottom', [x + 7, z + 6, x + 71, z + 39], d + tall - 1.6, d + tall, m.rubber, [], 5);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    const frit = o.white ? m.shell : m.frit;
    if (!o.open) {
      const line = (g: number) => wrap(k, g, 0.5, FAR);
      sheet(k, line, 0, 4, GLASS, m.glass);
      for (const y of [[GLASS[0], FRIT[0]], [FRIT[1], GLASS[1]]] as Pt[]) sheet(k, line, 4.1, 0.6, y, frit);
      k.box('side', [0.5, FRIT[0], 21.2, FRIT[1]], -4.7, -4.1, frit);
      k.box('far', [D - FAR - 13, FRIT[0], D - FAR, FRIT[1]], -4.7, -4.1, frit);
    }
    // The far panel, its mesh over the fans' bracket, and the lift-off piece of the band under it.
    const r: Rect = [D - 387, 38, D - 270, 412];
    k.plate('far', [D - FAR + 0.8, GLASS[0], D - 0.5, GLASS[1]], -1.2, 0, m.shell, [{ r }]);
    k.mesh('far', r, -0.6, FINE);
    k.mesh('far', r, -2.4, { k: 'round', p: 1.8, open: 0.42 }, [], 0, m.dark);
    const low: Rect = [D - FAR + 0.8, GLASS[1] + 1.5, D - 0.5, FLOOR];
    const q: Rect = [low[0] + 5, low[1] + 5.4, low[2] - 5, low[3] - 5.6];
    k.plate('far', low, -1.2, 0, m.shell, [{ r: q }]);
    k.mesh('far', q, -0.6, FINE);
    k.box('far', [low[0], low[1], low[2], low[3] - 2], -5.8, -5, m.dark);
  },
  inside(k, _L, o) {
    const { W, m } = k;
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    // The roof's frame: a window over the fans between rows of slots.
    const rows = (z: number, n: number, a: number, step: number, len: number): Hole[] => Array.from({ length: n }, (_, i): Hole => ({ r: [a + i * step, z - 2, a + i * step + len, z + 2], rad: 1.9 }));
    k.plate('top', slab(k, 6), -LID - 5, -LID - 3.8, m.inner, [{ r: [30, 108, 448, 192], rad: 4 }, ...rows(87.7, 8, 30, 53, 44), ...rows(97.5, 8, 24, 53, 44), ...rows(202.5, 8, 24, 53, 44), ...rows(212.3, 8, 30, 53, 44)]);
    sheet(k, (g) => wrap(k, g, 1, FAR + 4), 6, 1.2, [LID, FRIT[0] - 2], m.inner);
    // The bracket for the fans beside the board: three windows of mesh between two pairs of slot rows.
    const col = (x: number): Hole[] => [[38, 91], [98, 150], [158, 210], [217, 270], [277, 331], [336, 394]].map(([a, b]) => ({ r: [x - 2.1, a!, x + 2.1, b!], rad: 2 }));
    const wins: Rect[] = [[286.4, 38, 371.2, 151.2], [286.4, 160.3, 371.2, 272.7], [286.4, 282.1, 371.2, 394.9]];
    k.plate('tray', [265.3, 28, 399, 416], -11, -9.5, m.inner, [...wins.map((r): Hole => ({ r, rad: 3 })), ...[276.3, 381.3].flatMap(col)], 1);
    for (const r of wins) k.mesh('tray', r, -10.3, { k: 'round', p: 4.4, open: 0.5 }, [], 3, m.inner);
    k.box('tray', [264, 28, 265.3, 416], -11, -1.2, m.inner);
    for (const x of [270.5, 387]) {
      k.box('tray', [x - 0.6, 36, x + 0.6, 396], -9.5, -8.3, m.inner);
    }
    // The thumbscrew that holds the lift-out floor over the power supply, and the seam round that floor.
    const y = GLASS[1] + 0.5;
    for (const r of [[15, 77, 447, 78], [15, 222, 447, 223], [446, 78, 447, 222]] as Rect[]) k.box('top', r, -y, -y + 0.3, m.inner);
    k.disc('top', 434, 131, 3.4, -y, -y + 2, m.metal);
    // Two drive cages in the space in front of the power supply.
    for (const x of [262, 350]) {
      for (const e of [0, 82]) k.box('bottom', [x + e, 62, x + e + 1.2, 190], FLOOR - k.floor - 76, FLOOR - k.floor - 2, m.inner);
      k.plate('bottom', [x, 62, x + 83, 190], FLOOR - k.floor - 77.2, FLOOR - k.floor - 76, m.inner, [{ r: [x + 14, 78, x + 70, 174], rad: 4 }], 2);
    }
    // The back: a pressed rim round each of the fan's four slots.
    for (const z of [114, 220]) for (const v of [96.4, 202.6]) {
      k.plate('back', [z - 3, v - 20, z + 3, v + 20], 0, 0.1, m.dark, [], 3);
    }
    // The cover over the card slots' screws, held by one thumbscrew.
    k.box('back', [154, 231, 155.2, 385], 0, 11, m.shell);
    k.plate('back', [154, 231, 186.5, 385], 9.8, 11, m.shell, [], 1.5);
    k.box('back', [185.3, 231, 186.5, 385], 0, 11, m.shell);
    k.disc('back', 181.5, 308, 5.6, 11, 12.6, m.metal);
    for (const v of [249, 368]) k.box('back', [188, v - 6.5, 190, v + 6.5], 0, 1, m.dark);
    // Pressed bars, the screws round the edge, and the lid's thumbscrew.
    for (const [a, b, c, e] of [[98, 230, 149, 238.4], [40, 389, 223, 397]] as Rect[]) k.plate('back', [a, b, c, e], 0, 0.5, m.shell, [{ r: [a + 1, b + 1, c - 1, e - 1], rad: 3 }], 4);
    for (const [z, v] of [[21.6, 19.8], [122.5, 19.8], [223.7, 19.8], [35.3, 34.4], [35.3, 134.3], [35.3, 238], [35.3, 363.7], [35.3, 399.6], [48.5, 419.8], [139.4, 419.8], [230.4, 419.8], [19.5, 515.6 - 2], [225.6, 513.6]] as Pt[]) screw(k, 'back', z, v, 0, 1.9);
    k.disc('back', 122.5, 9.6, 4.8, 0, 4.4, m.metal);
    k.text('back', 'MADE IN CHINA', 26.5, 495.5, 4, 0.1, { weight: 500, color: k.shade(o.white ? -0.2 : 0.3) });
    void W;
  },
};
