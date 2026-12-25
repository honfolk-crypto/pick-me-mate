/**
 * InWin's 127: a mid tower with the power supply lying across the top of it over a shelf of its own, two drives beside it, and
 * the board set 30 mm in from the back. Read off InWin's straight-on pictures of the front and the open main side, and the
 * photos of the back, the far side, the floor and the roof in its manual laid flat. The motherboard's screws set the scale
 * inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import { mark } from './caseInwinN515';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [476, 210, 445];
/** Where the steel body ends, the wall the front fans are on, the shelf the power supply lies on, and the floor inside. */
const [SEAM, WALL, SHELF, FLOOR] = [471, 453, 101.5, 417];
/** How far in the board's ports and card slots are. */
const IN = 31;
const FINE: Pattern = { k: 'round', p: 2.6, open: 0.46 };
const HEX: Pattern = { k: 'hex', p: 13.4, open: 0.76 };
const COMB: Pattern = { k: 'hex', p: 29, open: 0.76 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

/** A star: arms `l` long and `w` wide (`w1` at their ends) from one point, at these angles (degrees). */
export const star = (u: number, v: number, angles: number[], l: number, w: number, w1 = w): Pt[] => {
  const pts: Pt[] = [];
  const rad = angles.map((a) => (a * Math.PI) / 180);
  rad.forEach((a, i) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    pts.push([u + c * l + (s * w1) / 2, v + s * l - (c * w1) / 2], [u + c * l - (s * w1) / 2, v + s * l + (c * w1) / 2]);
    // Where this arm's edge meets the next one's.
    const next = rad[(i + 1) % rad.length]! + (i === rad.length - 1 ? 2 * Math.PI : 0);
    const half = (next - a) / 2;
    const q = w / 2 / Math.sin(half);
    pts.push([u + Math.cos(a + half) * q, v + Math.sin(a + half) * q]);
  });
  return pts;
};
/** The far panel's vent: columns of six-sided cells, only parts of their sides cut, three together like a Y. */
const vent = (): Hole[] => {
  const [p, side] = [30, 30 / Math.sqrt(3)];
  const out: Hole[] = [];
  // Columns counted from the front; u on the far side runs from the front too.
  for (let c = 0; c < 5; c++)
    for (let j = -1; j < 12; j++) {
      if (j < 0 && (c === 0 || c % 2)) continue;
      const [u, v] = [46 + c * side * 1.5 - side, 75.5 + (j - (c % 2 ? 0.5 : 0)) * p];
      if (v > 390) continue;
      const l = side * 0.86;
      // The point where a cell's left corner is: the cell before it gives the level arm.
      const arms = c === 0 ? [60, 300] : j < 0 || (c % 2 && !j) ? [60, 180] : [60, 180, 300];
      out.push({ pts: star(u, v, arms, l, 5.2) });
    }
  return out;
};

export const I127_TRAY: TrayDetails = {
  open: [
    { r: [307.9, 186, 341.1, 247.4], rad: 4 },
    { r: [307.9, 348.7, 341.1, 388.9], rad: 4 },
    { r: [111.3, 390.6, 145.1, 407.6], rad: 4 },
  ],
  cuts: [
    { pts: [[83.3, 117.8], [193.1, 117.8], [221.1, 138.3], [221.1, 238.9], [193.1, 261], [83.3, 261], [72.5, 249.1], [72.5, 128.1]] },
    ...([[291.7, 253.5, 296.5, 295.8], [291.7, 300.2, 296.5, 342.9], [320.4, 253.5, 325.2, 295.8], [320.4, 300.2, 325.2, 342.9]] as Rect[]).map((r): Hole => ({ r, rad: 2 })),
    ...([[243.1, 170.7, 247.5, 184.3], [273.5, 170.7, 277.9, 184.3], [243.1, 240.6, 247.5, 254.2], [273.5, 240.6, 277.9, 254.2], [285.3, 122.6, 300.2, 126.4], [285.3, 152.6, 300.2, 156.4], [234, 335.4, 249.2, 339.8], [234, 397.4, 249.2, 401.9]] as Rect[]).map((r): Hole => ({ r, rad: 1.4 })),
    { r: [196.5, 278.1, 205.9, 317.3], rad: 4 },
    { r: [245.4, 347.3, 259.3, 391.3], rad: 5 },
    { pts: [[130.2, 352.4], [135.6, 349.7], [141.7, 352.4], [142.4, 360.9], [146.8, 366.7], [142.4, 373.6], [141.1, 381.1], [135.6, 384.1], [130.2, 381.1], [129.6, 373.6], [125.5, 366.7], [129.6, 360.9]] },
  ],
  taps: [[232.6, 116.5], [302.2, 116.5], [302.2, 274.7], [205.6, 320], [228.6, 320], [205.6, 340.1], [302.2, 399.1], [85.6, 337.8], [272.5, 338.8], [292.4, 161.5], [50.2, 319]],
};

/** A long round-ended shape, half `a` long and half `b` high. */
const oval = (u: number, v: number, a: number, b: number): Pt[] =>
  Array.from({ length: 16 }, (_, i): Pt => {
    const t = ((i + 0.5) * Math.PI) / 8;
    return [u + Math.sign(Math.cos(t)) * (a - b) + b * Math.cos(t), v + b * Math.sin(t)];
  });
/** One front fan's opening: a square with its corners cut. */
const window8 = (c: number, r = 60, h = 55.6, q = 22): Pt[] =>
  ([[-r, -h + q], [-r + q, -h], [r - q, -h], [r, -h + q], [r, h - q], [r - q, h], [-r + q, h], [-r, h - q]] as Pt[]).map(([a, b]) => [103 + a, c + b]);

export const I127: CaseStyle = {
  front1: SEAM - 2,
  trayEnd: 342,
  back: {
    slots: 7,
    slotW: 111,
    covers: { k: 'round', p: 5.6, open: 0.42 },
    vent: HEX,
    ventPts: [[103.3, 127.8], [172.8, 127.8], [196.4, 150.6], [199.2, 172.8], [199.2, 200.6], [196.4, 222.8], [172.8, 247.2], [103.3, 247.2], [81.1, 225.6], [81.1, 150.6]],
    cuts: [[84.4, 125.6, 89.4, 144.4], [188.3, 125, 193.6, 142.8], [82.2, 230.6, 87.5, 248.9], [188.3, 230, 193.6, 248.1]].map((r) => ({ r: r as Rect, rad: 2.5 })),
    sunk: { d: IN, pts: [[25, 105], [74.8, 105], [74.8, 266.8], [143.4, 266.8], [143.4, 412.8], [25, 412.8]] },
    outline: [[0.6, 11], [W - 0.6, 11], [W - 0.6, 423], [0.6, 423]],
  },
  tray: {},
  shroud: { top: [], side: [] },
  front(k, _L, o) {
    const { m } = k;
    // The upper pane: black glass on a thin steel edge, InWin's mark lit behind it.
    k.plate('front', [0.4, 0, W - 0.4, 129.6], -4.6, -3, m.shell, [], 1);
    k.plate('front', [0.4, 0.2, W - 0.4, 129.6], -3, 0, k.paint('#07080a', { roughness: 0.12 }), [], 1);
    mark(k, 'front', 17, 17, 39, 0.05, o.light());
    // The lower door: one sheet of fine mesh, folded back at its edges, that pulls off.
    k.mesh('front', [0.6, 130.4, W - 0.6, 427.6], -1, FINE, [], 1.4, m.shell);
    k.plate('front', [0.4, 130, W - 0.4, 428], -4.6, -1.8, m.shell, [{ r: [2, 131.6, W - 2, 426.4], rad: 1 }], 1);
    // The steel wall behind, one opening with cut corners for each fan.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const e = WALL - D;
    const screws = [206, 326].flatMap((c) => at([103 - 52.5, 103 + 52.5], [c - 52.5, c + 52.5])).map((c): Hole => ({ c, rad: 2.3 }));
    k.plate('front', [5, 13, W - 5, FLOOR], e - 1.4, e, m.shell, [{ pts: window8(206) }, { pts: window8(326) }, ...screws]);
    for (const u of [5, W - 6.4]) k.box('front', [u, 13, u + 1.4, FLOOR], e, SEAM - 2 - D, m.shell);
    k.plate('front', [0.6, 131, W - 0.6, 423], SEAM - 2 - D, SEAM - 1 - D, m.shell, [{ r: [9, 137, W - 9, 414], rad: 2 }]);
    // The two catches at each edge that hold the door.
    for (const [u, v] of at([4, W - 11], [172, 372])) k.box('front', [u, v, u + 7, v + 16], e, e + 6, m.dark);
  },
  top(k) {
    const { m } = k;
    // A plain lid, folded down all round, with the button and ports in a row beside the far edge.
    k.plate('top', [0, 0.3, SEAM, W - 0.3], -1.4, 0, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 1, SEAM, 10.6] : [D - SEAM, 1, D, 10.6], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, 10.6], -1, 0.4, m.shell);
    const z = 21;
    ports(k, 'top', 'u', z, [['usb', 436], ['usb', 416.5], ['jack', 398.5], ['jack', 380.5], ['c', 357]], 0);
    for (const x of [398.5, 380.5]) k.ring('top', x, z, 6, 0.5, 0, m.dark);
    const six = (r: number): Pt[] => [0, 1, 2, 3, 4, 5].map((i): Pt => [456 + r * Math.cos((i * Math.PI) / 3 + 0.62), z + r * Math.sin((i * Math.PI) / 3 + 0.62)]);
    k.plate('top', six(9), 0, 0.15, m.dark);
    k.plate('top', six(8.4), 0, 1.4, m.shell, [], 0.6);
    k.ring('top', 456, z, 2.3, 0.22, 1.4, m.dark);
    k.box('top', [456.4, z - 0.25, 459, z + 0.25], 1.4, 1.6, m.dark);
  },
  bottom(k) {
    const { m } = k;
    // The floor: large six-sided holes all along it, and a filter under them that slides out on the main side.
    const net: Rect = [34, 50, 400, 198];
    const up = FLOOR - k.floor;
    k.plate('bottom', [1, 2, WALL, W - 2], up - 1.4, up, m.shell, [{ r: net, rad: 3 }]);
    k.mesh('bottom', net, up - 0.7, COMB, [], 3, m.shell);
    k.plate('bottom', [0.6, 0.6, SEAM, W - 0.6], -6, 0, m.shell, [{ r: [12, 12, 459, W - 6], rad: 2 }]);
    const [x0, x1, z0, z1] = [36, 408, 46, 206];
    k.plate('bottom', [x0, z0, x1, z1], -4.6, -2, m.dark, [{ r: [x0 + 5, z0 + 5, x1 - 5, z1 - 8], rad: 3 }], 2);
    k.mesh('bottom', [x0 + 4, z0 + 4, x1 - 4, z1 - 7], -3.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // Its ribs: three gables side by side, two deep.
    const w = (x1 - x0 - 10) / 3;
    for (let i = 0; i < 3; i++)
      for (const q of [0, 26]) {
        const [a, c] = [x0 + 5 + i * w, x0 + 5 + (i + 0.5) * w];
        for (const s of [-1, 1]) {
          const foot = s < 0 ? a + q : a + w - q;
          k.plate('bottom', [[foot, z1 - 8], [foot - s * 8, z1 - 8], [c, z0 + 8 + q * 1.9], [c, z0 + q * 1.9]] as Pt[], -4.4, -2.2, m.dark);
        }
      }
    // Two bars across it for feet, their inner ends stepped up.
    const low = H - k.floor;
    for (const back of [true, false]) {
      const g = (x: number) => (back ? x : 473 - x);
      const r = (a: number, b: number, c: number, d: number): Rect => [Math.min(g(a), g(c)), b, Math.max(g(a), g(c)), d];
      k.box('bottom', r(8, 5, 74, W - 5), 0, 7, m.dark);
      k.taper('bottom', r(4, 3, 84, W - 3), r(-2, 0.6, 58, W - 0.6), 7, low - 11, m.shell);
      k.plate('bottom', r(-3, 0.4, 32, W - 0.4), low - 11, low - 1.4, m.shell, [], 1.5);
      k.taper('bottom', r(32, 0.4, 56, W - 0.4), r(32, 0.4, 33, W - 0.4), low - 11, low - 3, m.shell);
      k.box('bottom', r(4, 8, 28, W - 8), low - 1.4, low, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The body's outer frame, and the front's cheek ahead of it.
      k.plate(f, r(0, 11, SEAM - 0.8, 423), -1.4, 0, m.shell, [{ r: r(9, 11.4, 462, 415.6) }]);
      k.plate(f, r(SEAM, 0.4, D - 1, 427.6), -1.4, -0.2, m.shell);
      // Behind it a second frame the panels lie on: a rail across the top, a plate in each lower corner.
      const d = -5;
      const rail: Pt[] = far
        ? [[9, 11.4], [462, 11.4], [462, 34], [324, 34], [308, 17], [84, 17], [62, 34], [9, 34]]
        : [[9, 11.4], [462, 11.4], [462, 34], [323.6, 34], [323.6, 27.5], [308, 27.5], [308, 34], [188, 34], [188, 29.5], [168.4, 29.5], [168.4, 34], [9, 34]];
      k.plate(f, rail.map(([a, b]): Pt => [x(a), b]), d - 1.2, d, m.shell);
      for (const [a, b] of (far ? [[18, 26], [52, 26], [326, 22], [404, 22], [430, 27], [452, 27]] : [[27.6, 28], [71, 18.7], [206, 27.5], [250, 18.2], [338, 18.2], [372, 27.5], [423.5, 18.2], [443, 28]]) as Pt[]) screw(k, f, x(a), b, d, 1.7);
      k.plate(f, r(9, 34, 13, 415), d - 1.2, d, m.shell);
      k.plate(f, r(454, 34, 462, 415), d - 1.2, d, m.shell);
      for (const v of [58, 159, 336]) screw(k, f, x(458), v, d, 1.7);
      for (const q of [0, 1]) {
        const g = (a: number) => x(q ? 471 - a : a);
        k.plate(f, ([[9, 390.5], [62, 390.5], [85, 413], [85, 415], [9, 415]] as Pt[]).map(([a, b]): Pt => [g(a), b]), d - 0.9, d + 0.3, m.shell, q ? [] : [{ c: [g(36), 402], rad: 4.3 }]);
        for (const [a, b] of [[28, 397], [67, 397]] as Pt[]) screw(k, f, g(a), b, d + 0.3, 1.8);
      }
      if (far) {
        // The far panel: plain steel, a vent beside the front fans, two thumbscrews at its upper edge.
        k.plate('far', r(9.4, 11.6, 461.6, 415.2), -1.4, -0.2, m.shell, vent());
        for (const a of [61, 410]) thumb(k, 'far', x(a), 25, 7);
        continue;
      }
      // The slides that hold the glass: a screw in an oblong recess each, and the clips beside them.
      for (const c of [121, 228, 351]) {
        k.plate('side', oval(c, 21.3, 10.6, 6.3), d, d + 0.7, m.shell);
        k.plate('side', oval(c, 21.3, 7.6, 3.9), d + 0.7, d + 0.9, m.dark);
        screw(k, 'side', c - 1.4, 21.4, d + 0.9, 3.2);
        k.box('side', [c - 9, 12, c + 9, 14.6], d, d + 1.6, m.dark);
      }
      k.box('side', [79, 17, 92, 27], d, d + 0.4, m.dark);
      k.box('side', [92, 14, 107, 29], d, d + 2, m.shell);
      k.box('side', [378, 17, 389, 26.6], d, d + 0.4, m.dark);
      k.box('side', [389, 17, 393, 26.6], d, d + 2, m.shell);
      if (!o.open) glassPanel(k, 'side', [9.4, 11.6, 461.6, 415.2], -4, -0.2, [2, 2, 2, 2], 1);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const z = k.trayZ;
    // The power supply's shelf, a round opening under its fan and a slot for its cables, and the wall that hides it.
    const round: Pt[] = Array.from({ length: 40 }, (_, i): Pt => [100 + 64 * Math.cos((i * Math.PI) / 20), 118 + 64 * Math.sin((i * Math.PI) / 20)]);
    k.plate('top', [2, 4, WALL - 2, W - 12], -SHELF, -SHELF + 1.2, m.shell, [
      { pts: round },
      { r: [178, z + 14, 306, z + 34], rad: 5 },
    ]);
    const d = -11;
    k.plate('side', [13, 33, 325, SHELF], d - 1.2, d, m.shell);
    mark(k, 'side', 16, 71, 50, d, k.paint(k.shade(0.08)));
    for (const [u, v] of [[321, 35], [321, 74]] as Pt[]) screw(k, 'side', u, v, d, 1.8);
    // Beside it two trays for 3.5-inch drives, one above the other, their fronts to the main side.
    k.plate('top', [327, 60, 446, W - 12], -44.4, -43.4, m.shell);
    k.box('top', [326, 40, 327.2, W - 12], -SHELF, -36, m.shell);
    k.box('top', [446, 40, 447.2, W - 12], -SHELF, -36, m.shell);
    const grip = k.paint(k.shade(0.03));
    for (const v of [48.6, 79.6]) {
      k.box('side', [329, v + 2, 444, v + 19], d - 118, d - 3, m.dark);
      k.plate('side', [334, v, 443, v + 21.4], d - 3, d, grip, [], 1);
      k.plate('side', [[354, v + 11.6], [365, v + 2.4], [409, v + 2.4], [424, v + 14], [443, v + 14], [443, v + 21.4], [334, v + 21.4], [334, v + 11.6]] as Pt[], d, d + 1.2, grip);
      for (const q of [3.4, 5.6, 7.8, 10]) line(k, 'side', [[335, v + q], [361 - q, v + q]], d, 0.4, false);
      k.text('side', 'IN WIN', 387.5, v + 11.6, 5.4, d + 1.25, { color: k.shade(0.16) });
      k.box('side', [326, v - 1, 332.6, v + 20], d - 3, d + 1, m.shell);
      k.box('side', [444, v, 446, v + 20], d - 3, d, m.metal);
    }
    // In front of the tray's end a cover over the cables, a field of small stars pressed in it.
    const [a, e] = [343, WALL - 3];
    k.box('side', [342, 104, 343.2, FLOOR], -(W - z), -(W - z) + 7, m.shell);
    k.plate('tray', [a, SHELF, e, FLOOR], -4.4, -3, m.shell);
    k.plate('tray', [a, SHELF, e, FLOOR], -5, -4.5, m.dark);
    const [p, s] = [39.2, 39.2 / Math.sqrt(3)];
    for (let c = 0; c < 4; c++)
      for (let j = 0; j < 9; j++) {
        const u0 = 359 + c * s * 1.5;
        const v = 128 + (j - (c % 2 ? 0.5 : 0)) * p;
        for (const [u, arms] of [[u0, [60, 180, 300]], [u0 + s, [0, 120, 240]]] as [number, number[]][])
          if (u > a + 12 && u < e - 12 && v > 118 && v < FLOOR - 13) k.plate('tray', star(u, v, arms, 10.4, 3, 0.5), -3, -2.8, m.dark);
      }
    // Two plates for small drives on the back of the tray, InWin's mark pressed in each, and the ends of them that show in front.
    for (const [r, t] of [[[108, 265, 198, 332], 106], [[154, 336, 245, 402], 150]] as [Rect, number][]) {
      const [x0, y0, x1, y1] = r;
      k.plate('tray', r, -5.6, -4.4, m.shell, [], 1.6);
      for (const [u, v] of at([x0 + 14, x1 - 14], [y0 + 4.6, y1 - 4.6])) (k.disc('tray', u, v, 4.4, -6.4, -5.6, m.shell, 4), k.disc('tray', u, v, 1.7, -6.6, -6.4, m.dark));
      k.disc('tray', t - 4, (y0 + y1) / 2, 5.4, -10.6, -3, m.dark, 5);
    }
    k.ring('tray', 85.6, 296.8, 5.6, 0.8, 0, m.shell);
    screw(k, 'tray', 85.6, 296.8, 0, 3.4);
    screw(k, 'tray', 137.3, 367.4, -1, 3.4);
    // The holder for a long card stands on the floor until one is fitted: an upright with four slots, a foot across the floor.
    if (!o.card) {
      const [x0, x1, y0] = [310, 348, 282];
      const q = 138 - z;
      const slot = (u: number, v0: number, v1: number) => pill([u - 1.8, v0, u + 1.8, v1]);
      k.plate('tray', [x0, y0, x1, FLOOR - 1], q, q + 1.4, m.shell, [slot(x0 + 11, 300, 350), slot(x0 + 28, 288, 338), slot(x0 + 11, 362, 408), slot(x0 + 28, 350, 396)], 1);
      for (const u of [x0, x1 - 1.2]) k.box('tray', [u, y0, u + 1.2, FLOOR - 1], q - 11, q, m.shell);
      k.box('top', [x0, 60, x1, 138], -FLOOR + 0.2, -FLOOR + 1.6, m.shell);
      for (const u of [x0, x1 - 1.2]) k.box('top', [u, 60, u + 1.2, 138], -FLOOR + 1.6, -FLOOR + 12, m.shell);
      for (const v of [322, 336]) screw(k, 'tray', x0 + 11, v, q + 1.4, 3);
    }
    // On the back: the button that lets the glass go, and the body's rivets.
    k.box('back', [25, 267, 74.8, 273.4], -1.4, 0, m.shell);
    k.box('back', [183, 17, 205, 30], 0, 7.6, m.shell);
    k.disc('back', 194, 23.5, 3.2, 7.6, 7.9, m.dark);
    for (const [u, v] of [[192.2, 31.1], [192.2, 86.1], [107.5, 108.9], [20, 125], [19.4, 256.1], [19.2, 403.9]] as Pt[]) screw(k, 'back', u, v, 0, 1.8);
    for (const u of [27.5, 67.8, 102.5, 137.2, 177.8]) k.disc('back', u, 6, 1.7, 0.4, 1, m.dark);
  },
};
