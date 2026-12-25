/**
 * Jonsbo's TK-1 and TK-2 (the 2.0 versions): a glass wrapped from the front round to the back, between an aluminium lid and
 * floor with four round corners, and an aluminium wall behind. Read off the scaled drawings in the manuals and Jonsbo's
 * pictures; sources and guesses in docs/CASE_LOOKS.md. The two share everything but their length, height and tray.
 * All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { arc, screw } from './casePa602';
import { ports } from './caseParts';
import { type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** What sets one size apart from the other. */
interface Tk {
  /** The underside of the body. */
  floor: number;
  /** Fans in a row, and the middle of the first from the back. */
  fans: number;
  first: number;
  /** The far wall's fields of round holes: the first and last column from the back; the first and last row down. */
  far: { x: Pt[]; y: Pt };
  /** Down the front: the button, USB-C, headphones and USB-A. */
  io: [number, number, number, number];
  /** The hard disk's cage behind the tray, when there is one [from the back, down]. */
  cage?: Rect;
}

/** How tightly the four corners turn. */
const BEND = 26;
/** The lid's thickness, and the printed bands along the top and foot of the glass. */
const LID = 5;
const BANDS: Pt = [27, 22];
/** Across the front from the glass side: where the glass ends. */
const GLASS = 212;
/** Across the back from the far side: where the glass starts. */
const REAR = 245;
/** The printed strip at both ends of the glass. */
const STRIP = 22;
/** The middle of the fans on the roof and the floor, from the far side. */
const FANS = 198;

/** Round both corners on the glass side, `g` mm in: from `u1` across the front to `z0` across the back [from the back, from the far side]. */
function wrap(k: CaseKit, g: number, u1 = GLASS, z0 = REAR): Pt[] {
  const { D, W } = k;
  const r = Math.max(0.5, BEND - g);
  const turn = (cx: number, a: number) => Array.from({ length: 11 }, (_, i): Pt => [cx + r * Math.cos(a + (i * Math.PI) / 20), W - g - r + r * Math.sin(a + (i * Math.PI) / 20)]);
  return [[D - g, W - u1], ...turn(D - g - r, 0), ...turn(g + r, Math.PI / 2), [g, z0]];
}
const sheet = (k: CaseKit, line: (g: number) => Pt[], g: number, t: number, [y0, y1]: Pt, m: THREE.Material) => k.plate('top', [...line(g), ...line(g + t).reverse()], -y1, -y0, m);
/** The lid and the floor from above. */
const slab = (k: CaseKit, g = 0): Pt[] => {
  const { D, W } = k;
  const r = BEND - g;
  return [...arc(D - g - r, g + r, r, -90, 0, 10), ...arc(D - g - r, W - g - r, r, 0, 90, 10), ...arc(g + r, W - g - r, r, 90, 180, 10), ...arc(g + r, g + r, r, 180, 270, 10)];
};

const tk = (S: Tk): Pick<CaseStyle, 'front' | 'top' | 'bottom' | 'sides' | 'inside'> => ({
  front(k) {
    const { D, W, m } = k;
    // The aluminium wall with the button and the ports: from the glass round the far corner, and up the far side.
    const u0 = GLASS + 1;
    const col = (g: number): Pt[] => [[D - g, W - u0], ...arc(D - BEND, BEND, BEND - g, 0, -90, 10), [D - 40, g]];
    sheet(k, col, 0, 2.5, [LID, S.floor], m.shell);
    k.box('front', [u0, LID, u0 + 2, S.floor], -26, -2.4, m.inner);
    const u = 231;
    const [b, c, j, a] = S.io;
    k.ring('front', u, b, 6.6, 0.6, 0.2, m.metal);
    k.disc('front', u, b, 6.2, -0.6, 0.4, m.metal);
    ports(k, 'front', 'v', u, [['c', c], ['jack', j], ['usb', a]], 0);
    // The steel post behind the glass's far edge.
    k.box('front', [GLASS - STRIP + 2, LID, GLASS, S.floor], -9, -7.8, m.inner);
  },
  top(k) {
    const { D, W, m } = k;
    // The lid slides off to the back; under it lies a steel plate with a window over each fan.
    k.plate('top', slab(k, 1.5), -2.6, 0, m.shell, [{ r: [30, 122, D - 30, W - 26], rad: 1 }]);
    k.mesh('top', [29, 121, D - 29, W - 25], -1.2, { k: 'round', p: 9, q: 9, open: 0.2 });
    k.mesh('top', [30, 122, D - 30, W - 26], -3.4, { k: 'round', p: 2, open: 0.42 }, [], 0, m.dark);
    k.plate('top', slab(k, 3), -8, -2.8, m.dark, [{ r: [8, 8, D - 8, W - 8], rad: 20 }]);
    const wins: Hole[] = Array.from({ length: S.fans }, (_, i): Hole => {
      const [a, b] = [S.first + i * 120 - 54, S.first + i * 120 + 54];
      const [c, d] = [FANS - 46, FANS + 46];
      return { pts: [[a + 14, c - 8], [b - 14, c - 8], [b - 14, c], [b, c + 8], [b, d - 8], [b - 14, d], [b - 14, d + 8], [a + 14, d + 8], [a + 14, d], [a, d - 8], [a, c + 8], [a + 14, c]] };
    });
    const slots: Hole[] = [];
    for (let i = 0; i <= S.fans; i++) for (const v of [FANS - 62.2, FANS + 62.2]) {
      const x = S.first - 60 + i * 120;
      slots.push({ r: [Math.max(16, x - 24), v - 3, Math.min(D - 16, x + 24), v + 3], rad: 2.8 });
    }
    for (let i = 0; i < S.fans; i++) for (const v of [FANS - 70, FANS + 70]) slots.push({ r: [S.first + i * 120 - 9, v - 2.4, S.first + i * 120 + 9, v + 2.4], rad: 2.2 });
    k.plate('top', slab(k, 3), -LID - 4.2, -LID - 3, m.inner, [...wins, ...slots]);
    for (const [x, v] of [[20, 40], [D - 20, 40], [20, W - 20], [D - 20, W - 20], [D / 2, 60]] as Pt[]) k.disc('top', x, v, 4, -LID - 3, -LID - 2.9, m.dark);
  },
  bottom(k) {
    const { D, W, m } = k;
    const d = S.floor - k.floor;
    // Round openings with curved spokes over the fans, small round holes over the rest.
    const holes: Hole[] = [];
    for (let i = 0; i < S.fans; i++) {
      const [cx, cz] = [S.first + i * 120, FANS];
      const q = (r: number, a: number): Pt => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
      // Four petals between the spokes round a hub.
      for (let n = 0; n < 4; n++) {
        const a = (n * Math.PI) / 2 + Math.PI / 4;
        const span = Array.from({ length: 9 }, (_, s) => a - 0.7 + (s * 1.4) / 8);
        holes.push({ pts: [...span.map((t) => q(55, t)), ...[...span].reverse().map((t) => q(22, a + (t - a) * 0.72))] });
      }
      for (const [u, v] of [[-52.5, -52.5], [52.5, -52.5], [-52.5, 52.5], [52.5, 52.5]] as Pt[]) holes.push({ r: [cx + u - 3.6, cz + v - 2.4, cx + u + 3.6, cz + v + 2.4], rad: 2.3 });
    }
    const field: Rect = [34, 24, D - 34, 122];
    k.plate('bottom', slab(k, 0), d - 2.5, d, m.shell, [...holes, { r: field, rad: 4 }]);
    k.mesh('bottom', [field[0] - 1, field[1] - 1, field[2] + 1, field[3] + 1], d - 1.4, { k: 'round', p: 12, open: 0.5 }, [], 4, m.shell);
    // The filter held on by magnets.
    k.plate('bottom', [30, 20, D - 30, W - 30], d, d + 2, m.dark, [{ r: [37, 27, D - 37, W - 37], rad: 3 }], 6);
    k.mesh('bottom', [37, 27, D - 37, W - 37], d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // Four round aluminium feet on rubber.
    const tall = k.H - S.floor;
    for (const x of [28, D - 28]) for (const z of [28, W - 28]) {
      k.disc('bottom', x, z, 20, d, d + tall - 1.5, m.metal);
      k.ring('bottom', x, z, 19.6, 0.5, d + tall - 2, m.metal);
      k.disc('bottom', x, z, 18, d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    const [y0, y1] = [LID, S.floor - 2.5];
    if (!o.open) {
      sheet(k, (g) => wrap(k, g), 0, 4, [y0, y1], m.glass);
      for (const y of [[y0, BANDS[0]], [S.floor - BANDS[1], y1]] as Pt[]) sheet(k, (g) => wrap(k, g), 4.1, 0.6, y, frit);
      k.box('front', [GLASS - STRIP, BANDS[0], GLASS, S.floor - BANDS[1]], -4.7, -4.1, frit);
      k.box('back', [REAR, BANDS[0], REAR + STRIP, S.floor - BANDS[1]], -4.7 + k.rx, -4.1 + k.rx, frit);
      // Four thumbscrews through the glass, two at the front and two at the back.
      for (const y of [13.5, S.floor - 12]) {
        k.disc('front', GLASS - 11, y, 5, 0, 4.5, o.white ? m.metal : m.dark);
        k.box('front', [GLASS - 15.8, y - 0.5, GLASS - 6.2, y + 0.5], 4.5, 4.6, m.dark);
        k.disc('back', REAR + 11, y, 5, k.rx, k.rx + 4.5, o.white ? m.metal : m.dark);
      }
    }
    // The far wall: a panel between the round corners, screwed on at its own corners.
    const [a, b] = [40.6, D - 40.6];
    const p = 14.15;
    const r = 4.75;
    const holes: Hole[] = [];
    for (const [c, e] of S.far.x) for (let x = c; x < e + 1; x += p) for (let y = S.far.y[0]; y < S.far.y[1] + 1; y += p) holes.push({ c: [D - x, y], rad: r });
    k.plate('far', [a, LID, b, S.floor], -2.5, 0, m.shell, holes);
    for (const x of [a + 6, b - 6]) for (const y of [LID + 9, S.floor - 9]) screw(k, 'far', x, y, 0, 1.9);
    for (const [c, e] of S.far.x) k.mesh('far', [D - e - 12, S.far.y[0] - 12, D - c + 12, S.far.y[1] + 12], -3.4, { k: 'round', p: 2.2, open: 0.42 }, [], 0, m.dark);
    // The far rear corner, rolled like the front one, and the wall on to the back.
    const turn = (g: number): Pt[] => [[40, g], ...arc(BEND, BEND, BEND - g, 270, 180, 10), [g, 34]];
    sheet(k, turn, 0, 2.5, [LID, S.floor], m.shell);
  },
  inside(k) {
    const { D, m } = k;
    for (const q of k.rails) q.cut = 1;
    // Steel rails that carry the glass's bands, along the roof and the floor.
    for (const y of [[LID + 4, BANDS[0] - 2], [S.floor - BANDS[1] + 2, S.floor - 3]] as Pt[]) sheet(k, (g) => wrap(k, g, GLASS - 2, REAR + 6), 6, 1.2, y, m.inner);
    // The back's screws, and the edge the glass closes against.
    for (const [z, y] of [[40, 14], [100, 14], [182, 14], [236, 14], [40, S.floor - 10], [104, S.floor - 10], [182, S.floor - 10], [236, S.floor - 10], [108, k.H - 340]] as Pt[]) screw(k, 'back', z, y, 0, 1.8);
    k.box('back', [REAR - 1.4, LID + 22, REAR - 0.2, S.floor - 22], -14, 0, m.inner);
    if (S.cage) {
      const [a, b, c, d] = S.cage;
      k.plate('tray', [a, b, c, b + 1.2], -92, -34, m.inner);
      k.plate('tray', [a, b, c, d], -93.2, -92, m.inner, [{ r: [a + 20, b + 20, a + 52, b + 28], rad: 3.8 }, { r: [c - 52, b + 20, c - 20, b + 28], rad: 3.8 }], 2);
      for (const x of [a, c - 1.2]) k.box('tray', [x, b, x + 1.2, d], -92, -34, m.inner);
    }
    if (S.fans === 3) {
      // The three windows for the side fans, in the tray's front end; it steps back so a long card clears them.
      const wins = [82, 202, 322].map((y): Hole => ({ pts: [[310, y - 54], [396, y - 54], [396, y - 47], [410.6, y - 34], [410.6, y + 34], [396, y + 47], [396, y + 54], [310, y + 54], [310, y + 47], [296, y + 34], [296, y - 34], [310, y - 47]] }));
      const at = [82, 202, 322].flatMap((y) => [300.9, 405.9].flatMap((x) => [-52.5, 52.5].map((e): Hole => ({ c: [x, y + e], rad: 2.3 }))));
      k.plate('tray', [289.3, 7, D - 20, S.floor - 5], -8.5, -6.5, m.inner, [...wins, ...at], 1);
      k.box('tray', [288, 7, 289.3, S.floor - 5], -8.5, -1.2, m.inner);
    }
  },
});

const BACK: Pattern = { k: 'square', p: 9, open: 0.3 };

export const TK2_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [41.4, 25.6, 86.3, 49.9], rad: 3 },
    { r: [191.7, 25.6, 236.5, 49.9], rad: 3 },
    { r: [59.8, 60.2, 183, 86.7], rad: 3 },
    { r: [193.3, 60.2, 244.1, 86.7], rad: 3 },
    { pts: [[39.8, 94.8], [219.2, 94.8], [219.2, 227.2], [168.4, 227.2], [159.8, 243.4], [104.1, 243.4], [89.5, 228.3], [39.8, 228.3]] },
    { r: [247.4, 90.5, 281.9, 222.9], rad: 5 },
    { pts: [[247.4, 240.2], [281.9, 240.2], [281.9, 339.7], [256, 339.7], [247.4, 326.7], [247.4, 318], [193.3, 318], [193.3, 292.6], [247.4, 292.6]] },
    { r: [39.8, 247, 61.4, 283.4], rad: 4 },
    { r: [39.8, 292.6, 183, 318], rad: 4 },
    { pts: [[39.8, 352.6], [183, 352.6], [183, 382.9], [54, 382.9], [47, 377], [39.8, 377]] },
    { pts: [[192.8, 352.6], [250, 352.6], [257, 364], [265.7, 364], [265.7, 382.9], [192.8, 382.9]] },
  ],
  tiesU: ([[101.4, 45.6], [80.3, 244.5], [209.5, 244.5], [80.3, 284.5], [145.2, 284.5], [209.5, 284.5], [80.3, 335.9], [145.2, 335.9], [209.5, 335.9]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 11]),
  tiesV: [[278.2, 230.5, 10], [278.2, 366.7, 10]],
  holes: [[224.6, 233.2, 2.4], [187.9, 279.1, 1.8], [187.9, 299.1, 1.8]],
  screws: [[146.3, 254.8]],
};

export const TK_2: CaseStyle = {
  paleFilter: 1,
  front1: 428,
  trayEnd: 289,
  back: {
    slots: 7,
    slotW: 104,
    vent: BACK,
    // No fan at the back: fields of small holes instead.
    areas: [{ r: [186, 37, 240, 226], p: BACK }, { r: [36, 38, 98, 82], p: BACK }, { r: [36, 284, 98, 380], p: BACK }],
    outline: [[26, 5], [245, 5], [245, 398], [26, 398]],
    covers: { k: 'round', p: 4.1, open: 0.5 },
    screws: [],
  },
  tray: { bottom: 393 },
  ...tk({ floor: 398, fans: 3, first: 97.5, far: { x: [[66.6, 152], [280, 365.5]], y: [59.5, 342.6] }, io: [259, 299, 318, 341], cage: [30, 270, 160, 376] }),
};

export const TK1_TRAY: TrayDetails = {
  open: [
    { r: [271.6, 109, 299.5, 194.6], rad: 14, rim: 5, slit: 'cross' },
    { r: [271.6, 226.4, 299.5, 311], rad: 14, rim: 5, slit: 'cross' },
  ],
  cuts: [
    { r: [39, 22, 84.5, 43.4], rad: 3 },
    { r: [191, 22, 236, 43.4], rad: 3 },
    { r: [58, 57.6, 182.8, 84], rad: 3 },
    { r: [193, 57.6, 244.5, 84], rad: 3 },
    { pts: [[38, 92], [217, 92], [217, 225], [166, 225], [158, 241], [102, 241], [88, 226], [38, 226]] },
    { r: [38, 284, 181, 306], rad: 4 },
    { r: [191, 284, 255, 306], rad: 4 },
  ],
  tiesU: ([[99.4, 42.7], [251, 42.7], [78, 242], [207, 242]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 11]),
  screws: [[144, 252.5]],
};

export const TK_1: CaseStyle = {
  paleFilter: 1,
  front1: 303,
  trayEnd: 304,
  back: {
    slots: 4,
    slotW: 104,
    vent: BACK,
    areas: [{ r: [186, 24, 240, 213], p: BACK }, { r: [36, 24, 98, 122], p: BACK }],
    outline: [[26, 5], [245, 5], [245, 335], [26, 335]],
    covers: { k: 'round', p: 4.1, open: 0.5 },
    screws: [],
  },
  tray: { bottom: 330 },
  ...tk({ floor: 335, fans: 2, first: 95, far: { x: [[120, 205]], y: [40, 295] }, io: [203, 243, 262, 285] }),
};
