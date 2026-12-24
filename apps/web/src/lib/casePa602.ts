/**
 * ASUS's ProArt PA602: a tower with two handles along its roof, fins running down its front, and wheels under its back.
 * The Wood Editions have walnut handles, a walnut board beside nine wider walnut fins, and a square badge. Read off ASUS's
 * straight-on pictures of every side, with the panels on and off, and the drawings in its support pages; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the body starts: the lid's catch and the thumbscrew stick out behind it. */
const BACK = 11;
/** Where the steel ends and the plastic column round the front starts, and where that one ends. */
const FRONT = 532;
const COLUMN = 581;
/** The steel's floor; the plastic skirt runs on down to the feet. */
const FLOOR = 519;
const SKIRT = 556;
/** The underside of the lid with the handles. */
const LID = 59;
/** The side panels' upper and lower edges. */
const PANEL: Pt = [61.5, 515.5];
/** The lid's blocks at its corners [from the back]: the handles run between them. */
const REAR: Pt = [BACK, 63];
const FORE: Pt = [496, FRONT];
/** The mesh between the handles [from the far side]. */
const NET: Pt = [36, 209];
/** The power supply cover's top, where it starts to slope down to the fans, and its end. */
const COVER = 418;
const SLOPE = 378;
const END = 480;

/** Round holes in staggered columns. */
const HOLES = (at: Pt): Pattern => ({ k: 'round', p: 14.45, q: 8.4, open: 0.56, at });
const FINE: Pattern = { k: 'square', p: 1.9, open: 0.42 };

export const PA602_TRAY: TrayDetails = {
  open: [
    { r: [77, 72, 112, 89.5], rad: 3 },
    { r: [188, 72, 222, 89.5], rad: 3 },
    // Behind the processor: a loose plate with holes.
    { r: [77, 119, 211, 227], rad: 2 },
    { r: [322, 118, 357, 270.5], rad: 2 },
    { r: [322, 288, 357, 396], rad: 2 },
    { r: [75, 397.5, 109.5, 415], rad: 4 },
    { r: [196, 397.5, 231, 415], rad: 4 },
  ],
  tiesU: [[155, 77.3, 26], [157, 402.5, 26], [272, 402.5, 26]],
  tiesV: [[233.8, 184.8, 27], [233.8, 275.7, 27], [233.8, 359.2, 27], [308.5, 184.8, 27], [308.5, 275.7, 27], [308.5, 359.2, 27]],
  screws: [[144, 103.8], [113, 269.5]],
};

/** A small round-headed screw or rivet. */
export const screw = (k: CaseKit, f: Face, u: number, v: number, d: number, r = 2.4) => {
  k.disc(f, u, v, r + 0.7, d, d + 0.15, k.paint(k.shade(-0.25)));
  k.disc(f, u, v, r, d + 0.15, d + 0.8, k.m.metal, r - 0.5);
  k.disc(f, u, v, 0.9, d + 0.8, d + 0.85, k.m.dark);
};
/** A closed line pressed into a plate. */
export const line = (k: CaseKit, f: Face, pts: Pt[], d: number, w = 1, shut = true) => {
  const m = k.paint(k.shade(-0.3));
  pts.forEach((p, i) => {
    if (shut || i < pts.length - 1) bar(k, f, p, pts[(i + 1) % pts.length]!, w, d, d + 0.12, m);
  });
};
export const box = ([a, b, c, d]: Rect): Pt[] => [[a, b], [c, b], [c, d], [a, d]];
/** Points on a circle's arc, from one angle to another (degrees, clockwise from the right). */
export const arc = (u: number, v: number, r: number, a: number, b: number, n = 6): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [u + r * Math.cos(t), v + r * Math.sin(t)];
  });
/** The same place on both sides of the case: x from the back. */
const both = (k: CaseKit, draw: (f: FaceId, u: (x: number) => number) => void) => {
  draw('side', (x) => x);
  draw('far', (x) => k.D - x);
};

/** The lid: rounded blocks at its four corners, the handles between them, and a recess for fingers behind each. */
function lid(k: CaseKit, wood: boolean) {
  const { W, D, m } = k;
  for (const [x0, x1] of [REAR, FORE]) {
    const outer = [...arc(11, 11, 11, 180, 270), ...arc(W - 11, 11, 11, 270, 360), [W, LID], [W - 4, LID], [W - 4, 4], [4, 4], [4, LID], [0, LID]] as Pt[];
    k.plate('front', outer, x0 - D, x1 - D, m.shell);
    for (const z of [4, W - 30]) k.box('side', [x0, 4, x1, LID], z - W, z + 26 - W, m.shell);
  }
  both(k, (f, u) => {
    const r = (a: number, b: number, c: number, d: number): Rect => (f === 'side' ? [a, b, c, d] : [u(c), b, u(a), d]);
    const grip = wood ? m.wood : m.shell;
    // The handle, its upper outer edge rounded.
    const a = f === 'side' ? 1 : -1;
    const [z0, z1] = [2, 26];
    const pts = [[z1, 0.6], ...arc(z0 + 7, 7.6, 7, 270, 180), [z0, 19], [z0 + 2, 21], [z1, 21]].map(([z, y]): Pt => [a > 0 ? z! : W - z!, y!]);
    k.plate('front', pts, REAR[1] - D, FORE[0] - D, grip);
    k.box(f, r(REAR[1], 21, FORE[0], 23), -24, -6, m.dark);
    // The wall behind it, and the ledge under it.
    k.box(f, r(REAR[1], 4, FORE[0], LID), -32, -30.6, m.shell);
    k.box(f, r(REAR[1], 52, FORE[0], 57.6), -30.6, 0, m.shell);
    k.box(f, r(BACK, 58.4, FRONT, PANEL[0] - 0.4), -5, -0.6, m.shell);
    // The button that frees the lid, in the handle's front end.
    k.box(f, r(490, 35, FORE[0], 48), -20, -8, k.paint(k.shade(0.12)));
  });
}

/** Behind the fins: bars across, and the rings and slanted lines that ASUS hides there. */
function lines(k: CaseKit, wood: boolean) {
  const [a, b] = wood ? [50, 236] : [15, 231];
  const [d0, d1] = [-34, -31];
  const mat = k.m.shell;
  const rod = (pts: Pt[]) => pts.slice(1).forEach((p, i) => bar(k, 'front', pts[i]!, p, 2.4, d0, d1, mat));
  for (const y of wood ? [93, 111, 272, 372, 382, 437, 506] : [92, 371.5, 506]) k.box('front', [a, y - 1.2, b, y + 1.2], d0, d1, mat);
  k.box('front', [115, 25, 117.4, 95], d0, d1, mat);
  const clip = (pts: Pt[]) => pts.filter(([u, v]) => u >= a && u <= b && v > 25 && v < 530);
  rod(clip([[15, 195], [50, 158.5], [115, 93]]));
  rod(clip([[15, 206], [50, 233], [230, 371]]));
  rod(clip([[15, 474], [50, 440], [115, 372]]));
  rod(clip(arc(178, 97, 63, 180, 15, 12)));
  rod(clip(arc(178, 166, 62, 200, 0, 14)));
  rod(clip(arc(145, 271, 88, 0, 360, 30)));
  rod(clip(arc(178, 446, 60, 210, 0, 14)));
}

function front(k: CaseKit, wood: boolean) {
  const { W, D, m } = k;
  const at = (x: number) => x - D;
  // The column round the front: buttons and ports on top, a line of light down its near side.
  k.plate('front', [0, 0, W, 557], at(FRONT + 0.4), at(COLUMN), m.shell, [{ r: [13, 24, W - 13, 531], rad: 3 }], 11);
  k.plate('front', [2.4, 2.4, W - 2.4, 554.6], at(COLUMN), at(COLUMN) + 0.3, m.dark, [{ r: [13, 24, W - 13, 531], rad: 3 }], 9);
  // The steel front, with an opening for each fan.
  k.plate('front', [10, 57, W - 10, 530], at(FRONT) - 1.5, at(FRONT), m.inner, [202, 403].map((y): Hole => ({ c: [122.5, y], rad: 97 })));
  for (const y of [202, 403]) for (const u of [-1, 1]) for (const v of [-1, 1]) screw(k, 'front', 122.5 + u * 82, y + v * 82, at(FRONT), 3);
  // The filter, and the panel over it with its fins.
  k.mesh('front', [16, 41, W - 16, 520], at(COLUMN) - 24, FINE, [], 0, m.dark);
  for (const y of [38, 520]) k.box('front', [15, y, W - 15, y + 4], at(COLUMN) - 26, at(COLUMN) - 22, m.dark);
  const open: Rect = [wood ? 49 : 14.5, 25, wood ? 236 : 231, 531];
  k.plate('front', [4.2, 4.2, W - 4.2, 554.4], at(COLUMN) - 4, at(COLUMN) + 2.4, m.shell, [{ r: open }], 8);
  lines(k, wood);
  const list = wood ? [72.2, 92.1, 112.2, 132.3, 152.4, 172.5, 192.6, 212.7, 232.6] : Array.from({ length: 15 }, (_, i) => 14.4 + i * 15.55);
  const t = wood ? 2.9 : 1.35;
  const grip = wood ? m.wood : m.shell;
  // Seen from the side: the ends curve back into the panel.
  const fin = (y0: number, y1: number): Pt[] => [
    [COLUMN - 26, y0 + 20], [COLUMN - 26, y0 + 4], [COLUMN, y0], [COLUMN + 2.4, y0],
    ...arc(COLUMN + 1.5, y0 + 10.5, 10.5, 285, 360, 4), ...arc(COLUMN + 1.5, y1 - 10.5, 10.5, 0, 75, 4),
    [COLUMN + 2.4, y1], [COLUMN, y1], [COLUMN - 26, y1 - 4], [COLUMN - 26, y1 - 20],
  ];
  // The name plate covers three of the fins.
  for (const u of list) k.plate('side', fin(5, 553), -u - t, -u + t, grip);
  if (wood) {
    k.plate('side', fin(4.6, 554), -49.6, -10, m.wood);
    k.plate('side', fin(6.5, 552).map(([x, y]): Pt => [x - 2.5, y]), -10, -6, m.wood);
    const gold = k.paint('#d8b36c', { metalness: 0.6, roughness: 0.35 });
    const [a, b, c, d] = [15.7, 495, 40.3, 520];
    k.box('front', [a, b, c, d], -1.4, 0.2, gold);
    k.box('front', [a + 0.9, b + 0.9, c - 0.9, d - 0.9], 0.2, 0.4, k.paint('#17171a', { roughness: 0.3 }));
    const thin = (pts: Pt[]) => pts.slice(1).forEach((p, i) => bar(k, 'front', pts[i]!, p, 0.7, 0.4, 0.55, gold));
    thin(arc(a + 1, b + 8, 8, -88, 88, 8));
    thin(arc(a + 9, b + 8, 8.4, -80, 88, 8));
    thin([[a + 1, d - 8.5], [c - 1, d - 8.5]]);
    thin(arc(c - 1, d - 1, 15, 182, 268, 7));
    thin([[a + 2, d - 8.5], [a + 10, d - 1]]);
  } else {
    k.plate('front', [27, 489, 62.5, 523], -2, 0.6, m.shell, [], 0.8);
    k.text('front', 'ProArt', 44.4, 505.6, 8.2, 0.7, { weight: 400, spacing: 0, color: '#e6c793' });
  }
  // On top: fan speed, headset, five USB sockets, reset, the lock and power.
  line(k, 'top', box([527, 14, 567, 232]), 0.02, 0.5);
  const steel = k.paint(k.shade(0.08), { metalness: 0.35, roughness: 0.45 });
  const X = 547;
  const knob = (u: number, r: number) => {
    k.disc('top', X, W - u, r + 0.5, 0, 0.1, m.dark);
    k.disc('top', X, W - u, r, 0.1, 0.9, steel, r - 0.4);
  };
  knob(39, 8.5);
  knob(205, 10);
  knob(180, 3.6);
  k.ring('top', X, W - 205, 2.2, 0.35, 0.95, k.paint('#d9dbde'));
  ports(k, 'top', 'v', X, [['jack', W - 62], ['usb', W - 82], ['usb', W - 103], ['c', W - 121], ['usb', W - 140], ['usb', W - 160.5]], 0);
  k.plate('top', [X - 6, W - 194, X + 6, W - 190], 0, 0.15, m.dark, [], 2);
  k.disc('top', X + 3.6, W - 192, 1.9, 0.15, 1.2, steel);
  const ink = { turn: Math.PI / 2, weight: 500, color: '#a9abb0' };
  for (const [u, s] of [[82, '2.0'], [103, '2.0'], [121, 'TYPE C'], [140, '3.0'], [160.5, '3.0']] as const) k.text('top', s, X - 10, W - u, 1.9, 0.08, ink);
  k.text('top', 'MAX', X - 12, W - 39, 1.9, 0.08, ink);
  k.text('top', 'AUTO', X + 12, W - 39, 1.9, 0.08, ink);
  k.text('top', 'FAN', X, W - 25, 1.9, 0.08, ink);
  // The groove down each side of the column.
  both(k, (f, u) => {
    const [a, b] = [u(554.6) - 5.8, u(554.6) + 5.8];
    k.plate(f, [a, 58, b, 519], 0, 0.12, k.paint(k.shade(-0.35)), [{ r: [a + 0.8, 58.8, b - 0.8, 518.2], rad: 5 }], 5.8);
  });
  k.plate('side', [552.4, 70, 556.4, 83.6], 0, 0.5, k.paint('#c9ccd3', { roughness: 0.3 }), [], 2);
  k.disc('side', 554.4, 93, 0.9, 0, 0.3, k.paint('#c9ccd3'));
  k.text('side', 'SMART FILTER', 554.6, 289, 3, 0.1, { turn: -Math.PI / 2, weight: 500, color: '#a4a6ab' });
  k.text('far', 'ASUS PROART CHASSIS', D - 554.6, 288, 3, 0.1, { turn: Math.PI / 2, weight: 500, color: '#a4a6ab' });
}

const make = (wood: boolean): CaseStyle => ({
  front1: FRONT,
  ...(wood ? { inner: '#1d1d20' } : {}),
  trayEnd: 530,
  back: {
    slots: 8,
    slotW: 100,
    vent: HOLES([129.6, 91.5]),
    ventPts: [[126, 88], [206, 88], [206, 109], [216, 112], [227, 117], [227, 191], [216, 196], [206, 200], [206, 221], [126, 221], [126, 200], [116, 196], [104.7, 191], [104.7, 117], [116, 112], [126, 109]],
    ventScrews: [],
    covers: { k: 'round', p: 9.45, q: 5.5, open: 0.46 },
    coverMat: 'shell',
    areas: [
      { r: [10.6, 97.5, 25.2, 507.5], p: HOLES([14.5, 101.5]) },
      { r: [25.7, 106, 32.4, 246.5], p: HOLES([14.5, 101.5]) },
      { r: [25.7, 266, 32.4, 390], p: HOLES([14.5, 101.5]) },
      { r: [25.7, 408.5, 32.4, 507.5], p: HOLES([14.5, 101.5]) },
      { r: [32.9, 437, 39.7, 503.5], p: HOLES([14.5, 101.5]) },
      { r: [201.6, 231, 231, 507], p: HOLES([212.4, 232.5]) },
      { r: [165, 322, 201.1, 426], p: HOLES([212.4, 232.5]) },
    ],
    cuts: ([[114, 102.5], [219, 102.5], [114, 207], [219, 207]] as Pt[]).map((c): Hole => ({ c, rad: 2.7 })),
    // The ports and slots lie deep inside: the covers come out from within.
    sunk: { d: 21, pts: [[40, 85.5], [91, 85.5], [91, 240], [152, 240], [152, 415.5], [40, 415.5]] },
    outline: [[6, 59.5], [238.5, 59.5], [238.5, 522], [6, 522]],
  },
  tray: { outline: [[14, 62], [528, 62], [528, 437], [372, 437], [372, 425], [14, 425]] },
  shroud: { open: 1, edge: 9, top: [{ r: [285, 120, 325, 135], rad: 3 }], side: [], mat: 'inner' },
  shroudTo: [SLOPE, SLOPE],
  front: (k) => front(k, wood),
  top(k) {
    const { W, D, m } = k;
    // The mesh panel between the handles, a plain strip at its back where it is lifted.
    k.plate('top', [52, NET[0], FORE[0], NET[1]], -4, -0.4, m.shell, [{ r: [54, NET[0] + 1.6, FORE[0] - 1, NET[1] - 1.6] }]);
    k.mesh('top', [54, NET[0] + 1.6, FORE[0] - 1, NET[1] - 1.6], -1, { k: 'round', p: 3.7, q: 6.4, open: 0.46 });
    k.box('top', [BACK, NET[0], 52, NET[1]], -3, 0, m.shell);
    k.text('top', 'PRO SPACE', 32, W / 2, 3.2, 0.1, { turn: Math.PI / 2, weight: 500, color: '#a4a6ab' });
    for (const x of [140, 229, 318, 407]) k.box('top', [x, NET[0], x + 2, NET[1]], -5, -4, m.dark);
    // The rails that the radiator is screwed to, open between them.
    for (const [a, b] of [[NET[0] - 2, 62], [185, NET[1] + 2]] as Pt[]) {
      const mid = (a + b) / 2;
      k.plate('top', [44, a, 500, b], -LID - 3, -LID - 1.6, m.inner, [[60, 150], [166, 256], [272, 362], [378, 468]].flatMap(([p, q]): Hole[] => [-6, 6].map((s): Hole => ({ r: [p!, mid + s - 2.4, q!, mid + s + 2.4], rad: 2.4 }))));
    }
    for (const x of [14, 500]) k.box('top', [x, 8, x + 30, W - 8], -LID - 3, -LID - 1.6, m.inner);
    k.box('front', [0.8, 36, W - 0.8, LID], BACK - D + 1, BACK - D + 1.4, m.dark);
  },
  bottom(k) {
    const { W, D, m } = k;
    const f = (y: number) => y - FLOOR;
    // The steel floor, with the long filter that slides out of the back.
    k.plate('bottom', [BACK + 1, 6, FRONT, W - 6], -1.5, 0, m.inner, [{ r: [70, 45, 230, 200], rad: 3 }, { r: [250, 45, 480, 200], rad: 3 }], 1);
    const [a, b, c, e]: Rect = [18, 34, 492, 211];
    k.plate('bottom', [a, b, c, e], 0.4, 4.5, m.dark, [{ r: [a + 8, b + 7, c - 8, e - 7] }], 2);
    k.mesh('bottom', [a + 8, b + 7, c - 8, e - 7], 2, { k: 'square', p: 1.7, open: 0.4 }, [], 0, m.dark);
    for (let i = 1; i < 6; i++) k.box('bottom', [a + (i * (c - a)) / 6 - 1.4, b, a + (i * (c - a)) / 6 + 1.4, e], 2.4, 5, m.dark);
    for (let i = 1; i < 14; i++) k.box('bottom', [a, b + (i * (e - b)) / 14 - (i === 7 ? 1.6 : 0.6), c, b + (i * (e - b)) / 14 + (i === 7 ? 1.6 : 0.6)], 2.2, 4.2, m.dark);
    // The skirt down both sides, hollow, with its row of slots in a shallow recess.
    const slots = Array.from({ length: 43 }, (_, i) => 74 + i * 9.98);
    both(k, (s, u) => {
      const q = (x0: number, y0: number, x1: number, y1: number): Rect => (s === 'side' ? [x0, y0, x1, y1] : [u(x1), y0, u(x0), y1]);
      const field = q(63, 519, 503, 538);
      const o = ([[BACK, PANEL[1] + 0.5], [FRONT, PANEL[1] + 0.5], [FRONT, SKIRT], ...arc(BACK + 12, SKIRT - 12, 12, 90, 180, 5)] as Pt[]).map(([x, y]): Pt => [u(x), y]);
      k.plate(s, o, -2.4, 0, m.shell, [{ r: field, rad: 0.8 }]);
      k.plate(s, field, -3.4, -1.4, m.shell, slots.map((x): Hole => ({ r: q(x - 1.9, 521.2, x + 1.9, 534.6), rad: 1.9 })), 0.8);
      k.box(s, q(24, SKIRT - 2, FRONT, SKIRT), -25, -2.4, m.shell);
      k.box(s, q(24, FLOOR, 60, SKIRT - 2), -24, -2.4, m.shell);
      k.plate(s, q(60, FLOOR, FRONT, SKIRT - 2), -25, -23.4, m.shell, [{ r: q(70, 525, 495, 541), rad: 2 }]);
      const v = (z0: number, z1: number): Pt => (s === 'side' ? [W - z1, W - z0] : [z0, z1]);
      const [z0, z1] = v(3, 25);
      for (const [x0, x1] of [[70, 128], [469, 527]] as Pt[]) k.plate('bottom', [x0, z0, x1, z1], f(SKIRT), f(560), m.rubber, [], 2);
      // A wheel of two discs behind the skirt's rear corner.
      for (const [p, r] of [[-33.6, 1], [-42, -1]] as Pt[]) {
        k.disc(s, u(37), 541.4, 17.6, p, p + 7.6, m.dark, 17.6);
        k.disc(s, u(37), 541.4, 11, r > 0 ? p + 7.6 : p - 1, r > 0 ? p + 8.4 : p, k.paint(k.shade(0.05)));
      }
      k.box(s, q(30, FLOOR, 44, 534), -34, -26, m.dark);
    });
    for (const u of [14, W - 14]) k.box('back', [u - 13, FLOOR + 1, u + 13, 546], -4, 0, m.shell);
    k.box('back', [34, FLOOR, 212, 524], -2, 0, m.shell);
    k.box('bottom', [FRONT - 14, 6, D - 14, W - 6], f(551), f(556), m.shell);
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    // The frame behind the panel: rails along the top and bottom with the clips' openings, and a post at each end.
    const d = -5.4;
    const clips: Hole[] = [[80, 98], [270, 288], [457, 475]].map(([a, b]): Hole => ({ r: [a!, 64, b!, 70], rad: 0.8 }));
    k.plate('side', [BACK + 1, 59, FRONT, FLOOR], d - 1.4, d, m.inner, [{ r: [35, 77, 520, 499], rad: 2 }, ...clips]);
    for (const [x, y] of [[20, 74], [26, 68], [518, 67], [525, 73], [20, 503], [26, 510], [518, 509], [525, 502]] as Pt[]) screw(k, 'side', x, y, d, 1.8);
    if (!o.open) glassPanel(k, 'side', [BACK + 1, PANEL[0], FRONT - 0.6, PANEL[1]], -4, 0, [20.5, 5, 20.5, 5], 0.8);
    k.plate('far', [D - FRONT + 0.6, PANEL[0], D - BACK - 1, PANEL[1]], -1.4, 0, m.shell, [], 0.6);
    lid(k, wood);
    // The back of the lid: its catch, the captive screw, and the fine holes under them.
    k.plate('back', [...arc(11, 11, 11, 180, 270), ...arc(W - 11, 11, 11, 270, 360), [W, LID], [0, LID]] as Pt[], -1.5, 0.1, m.shell, [{ r: [4, 38, W - 4, 57] }]);
    k.mesh('back', [4, 38, W - 4, 57], -0.6, { k: 'round', p: 3.6, q: 3.6, open: 0.36 });
    line(k, 'back', [[36, 0.5], [36, 10], [209.5, 10], [209.5, 0.5]], 0.1, 0.7, false);
    k.plate('back', [93, 5, 152.5, 12], 0.1, 7, m.shell, [], 1.5);
    k.box('back', [94, 4.4, 151.5, 5.6], 0.1, 0.4, m.dark);
    k.ring('back', 56, 23.5, 9, 0.3, 0.15, k.paint(k.shade(-0.3)));
    k.disc('back', 56, 23.5, 5.2, 0.1, 0.8, k.paint(k.shade(0.1)), 4.8);
    for (const r of [[51.5, 23, 60.5, 24], [55.5, 19, 56.5, 28]] as Rect[]) k.box('back', r, 0.8, 0.9, m.dark);
    k.box('back', [55, 10, 57, 14], 0.1, 0.2, m.dark);
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    const inner = m.inner;
    k.mesh('tray', [77, 119, 211, 227], -3, { k: 'round', p: 12.2, q: 10.4, open: 0.22, at: [77, 119] }, [], 2, inner);
    line(k, 'tray', box([67, 111, 222, 234.5]), 0, 1);
    // The covers over the cable openings: ribbed, falling away to the front; the upper one stands further out.
    const tz = k.trayZ;
    for (const [y0, y1, z] of [[85, 234, 30], [234, 390, 12]] as [number, number, number][]) {
      const v = k.shade(-0.12, inner);
      k.box('tray', [318, y0, 356, y1], 0, z, inner);
      for (let i = 0; i < 12; i++) k.box('tray', [319.4 + i * 3.1, y0 + 1, 321 + i * 3.1, y1 - 1], z, z + 0.5, k.paint(v));
      k.quad([[356, y0, tz + z], [356, y1, tz + z], [394, y1, tz + 2], [394, y0, tz + 2]], inner, true);
      k.quad([[356, y0, tz + z], [394, y0, tz + 2], [394, y0, tz], [356, y0, tz]], inner, true);
      k.quad([[356, y1, tz], [394, y1, tz], [394, y1, tz + 2], [356, y1, tz + z]], inner, true);
    }
    // The slots and the hooks for the graphics card holder, and the holder where a card leaves room for it.
    for (const y of [274, 392]) k.box('tray', [391, y - 8, 434, y + 8], 0, 3, inner);
    if ((o.card ?? 0) < 350) {
      k.box('tray', [399, 270, 404, 404], 3, 30, inner);
      k.box('tray', [404, 270, 428, 406], 3, 16, k.paint(k.shade(0.06, inner)));
      k.disc('tray', 412, 279, 4, 16, 18, m.dark);
    }
    // The power supply cover's front part, sloping down to the fans.
    if (L.shroud) {
      const zs = W - 9;
      const side: Pt[] = [[SLOPE, COVER], [468, 447.5], [476, 452], [END, 460], [END, FLOOR - 2], [SLOPE, FLOOR - 2]];
      k.plate('side', side, zs - W - 1.5, zs - W, inner);
      for (let i = 0; i < 4; i++) {
        const [p, q] = [side[i]!, side[i + 1]!];
        k.quad([[p[0], p[1], zs], [q[0], q[1], zs], [q[0], q[1], tz], [p[0], p[1], tz]], inner, true);
      }
      k.box('side', [BACK + 6, COVER, SLOPE, FLOOR - 2], zs - W - 1.5, zs - W, inner);
      k.box('side', [312, COVER, 313, FLOOR - 2], zs - W, zs - W + 0.08, m.dark);
      // The trim that stands on it beside the graphics card.
      const t = W - 16;
      const trim = k.paint(k.shade(0.12));
      k.plate('side', [75, 376, 377, 417.6], t - W, t - W + 3, trim, [], 3);
      const dot = m.dark;
      k.mesh('side', [80, 383, 372, 411], t - W + 3.1, { k: 'round', p: 9.6, q: 8.2, open: 0.3, at: [80, 383] }, [], 0, trim);
      k.box('side', [80, 383, 372, 411], t - W + 3, t - W + 3.05, dot);
      k.text('side', 'ProArt', 112, 398, 11, t - W + 3.5, { weight: 400, spacing: 0, color: '#e6c793' });
    }
    // On the back: the pressed line round the fan's holes, its screws, the rivets, and the door over the upright slots.
    line(k, 'back', [[120, 84], [212, 84], [212, 108.5], [232.5, 108.5], [232.5, 200], [212, 200], [212, 225], [120, 225], [120, 200], [100, 200], [100, 108.5], [120, 108.5]], 0, 1.2);
    for (const [u, v] of [[104.4, 92.2], [228.8, 92.2], [104.4, 216.4], [228.8, 216.4]] as Pt[]) screw(k, 'back', u, v, 0, 2.8);
    for (const [u, v] of [[35.5, 65.5], [122.5, 65.5], [209.5, 65.5], [64, 81.5], [33.3, 97.5], [95, 115], [95, 194.5], [121, 234], [148, 234], [32, 256.5], [32, 399.5], [158, 344], [158, 401], [27, 515], [223, 515]] as Pt[]) screw(k, 'back', u, v, 0, 1.8);
    for (const u of [19, 226]) k.plate('back', [u - 3.4, 69, u + 3.4, 82], 0, 3, m.shell, [], 1);
    line(k, 'back', [[157, 236.5], [190, 236.5], [196, 242], [196, 313], [193, 316], [157, 316]], 0, 1.4);
    k.plate('back', [158, 239, 191, 313], 0, 1.2, k.paint(k.shade(0.03)), [], 1);
    k.plate('back', [185, 238, 192, 259], 1.2, 2.4, m.shell, [], 0.8);
    k.disc('back', 186.5, 276, 4, 0, 4.5, m.metal, 3.6);
    k.disc('back', 186.5, 276, 1.4, 4.5, 4.6, m.dark);
    // Each card slot's screw, on the bracket that faces the glass side.
    for (let i = 0; i < 8; i++) screw(k, 'side', 28, 258 + i * 20.32, 149 - W, 2.6);
    k.box('front', [W - 152, 250, W - 149, 414], 22 - D, 33 - D, inner);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
  },
});

export const PROART_PA602 = make(false);
export const PROART_PA602_WOOD = make(true);
