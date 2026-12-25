/**
 * Jonsbo's TK-3 (2024): one sheet of glass bent round the front corner under a flat lid with a slatted cover let into it.
 * Read off Jonsbo's straight-on pictures of the front, the back, the lid, both open sides and the far panel, and the drawings
 * in the manual; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { arc, box, line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import { type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** How tightly the front corners turn. */
const BEND = 26;
/** Under the lid, and the underside of the body. */
const LID = 2.4;
const FLOOR = 394;
/** Across the front from the glass side: where the glass ends and the column with the ports starts. */
const GLASS = 216.4;
const COLUMN = 217;
/** Up the far side, from the front: where the column ends. */
const SIDE = 31;

/** Round the front corner on the glass side, `g` mm in: from `x0` on the glass side to `u1` across the front [from the back, from the far side]. */
export function bend(k: CaseKit, r0: number, g: number, x0: number, u1: number): Pt[] {
  const { D, W } = k;
  const r = Math.max(0.5, r0 - g);
  const n = 12;
  return [[x0, W - g], ...Array.from({ length: n + 1 }, (_, i): Pt => [D - g - r + r * Math.sin((i * Math.PI) / 2 / n), W - g - r + r * Math.cos((i * Math.PI) / 2 / n)]), [D - g, W - u1]];
}
/** The same round the corner on the far side: from `x0` on the far side to `u1` across the front. */
export const bendFar = (k: CaseKit, r0: number, g: number, x0: number, u1: number): Pt[] => bend(k, r0, g, x0, k.W - u1).map(([x, z]): Pt => [x, k.W - z]);
/** An upright sheet along such a line, `t` mm thick, from one height to another. */
export function sheet(k: CaseKit, line: (g: number) => Pt[], g: number, t: number, [y0, y1]: Pt, m: THREE.Material) {
  k.plate('top', [...line(g), ...line(g + t).reverse()], -y1, -y0, m);
}

export const TK3_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [20, 28.8, 64.6, 53], rad: 2 },
    { r: [170.3, 28.8, 214.9, 53], rad: 2 },
    { r: [38.2, 62.7, 162, 90], rad: 3 },
    { r: [172.4, 62.7, 222.6, 90], rad: 3 },
    { pts: [[18, 97.7], [198.8, 97.7], [198.8, 229.8], [143.4, 229.8], [127.8, 245.2], [81.2, 245.2], [63.6, 229.8], [18, 229.8]] },
    { r: [226.8, 93.6, 259.9, 224.7], rad: 4 },
    { pts: [[226.8, 241.6], [259.9, 241.6], [259.9, 339.8], [234, 339.8], [226.8, 332.7], [226.8, 320.3], [172.4, 320.3], [172.4, 294.1], [226.8, 294.1]] },
    { r: [18, 250, 39.7, 285.4], rad: 3 },
    { r: [18, 294.1, 162, 320.3], rad: 3 },
    { r: [18, 354.2, 163, 381.5], rad: 3 },
    { pts: [[171.3, 354.2], [229, 354.2], [235, 364], [244.9, 364], [244.9, 381.5], [171.3, 381.5]] },
    { r: [265.1, 28.8, 269.8, 381.5], rad: 2.2 },
  ],
  tiesU: ([[80.1, 47.8], [230.4, 47.8], [58.4, 246.3], [188.9, 246.3], [58.4, 285.9], [123.7, 285.9], [188.9, 285.9], [58.4, 336.8], [123.7, 336.8], [188.9, 336.8]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 11]),
  tiesV: [[257.9, 232.9, 10], [257.9, 368.1, 10]],
  holes: [[204, 235.5, 2.4], [167.2, 280.7, 1.8], [167.2, 305, 1.8]],
  screws: [[138.2, 256]],
};

/** The rear fan's middle [from the far side, down], and the honeycomb over it: 23 mm rows of cells standing on a flat side. */
const FAN: Pt = [216, 145.5];
const VENT: Pt[] = [[173.3, 81], [258, 81], [258, 126], [272, 126], [272, 167], [258, 167], [258, 209], [173.3, 209], [173.3, 167], [160, 167], [160, 126], [173.3, 126]];

export const TK_3: CaseStyle = {
  paleFilter: 1,
  front1: 432,
  trayEnd: 424,
  back: {
    slots: 7,
    slotW: 99,
    vent: { k: 'round', p: 5 },
    ventPts: VENT,
    ventOpen: 1,
    covers: { k: 'round', p: 4.1, open: 0.52 },
    cuts: [
      { pts: VENT },
      ...[163.9, 268.7].flatMap((z) => [[77, 109.4], [181, 214]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.4 }))),
      ...[22.8, 33.1, 52.8, 62.7, 73, 82.8].flatMap((z) => [264, 297, 329.5].map((y): Hole => ({ r: [z - 2.1, y, z + 2.1, y + 26.8], rad: 2.1 }))),
      { r: [241, 291, 247, 304], rad: 0.5 },
    ],
    screws: [],
  },
  tray: { bottom: FLOOR - 10 },
  front(k, _L, o) {
    const { W, D, m } = k;
    const glass = (g: number) => bend(k, BEND, g, 0.5, GLASS);
    // The column with the button and the ports: metal rolled round the far corner.
    const col = (g: number) => bendFar(k, BEND, g, D - SIDE, COLUMN);
    sheet(k, col, 0, 2, [LID, FLOOR], m.shell);
    k.box('front', [COLUMN, LID, COLUMN + 1.6, FLOOR], -20, -1.9, m.shell);
    const u = 248.5;
    k.ring('front', u, 37.4, 8, 0.7, 0.2, m.metal);
    k.disc('front', u, 37.4, 7.6, -0.6, 0.5, m.metal);
    ports(k, 'front', 'v', u, [['jack', 66], ['usb', 86], ['usb', 106.6], ['c', 125]], 0);
    // The steel behind the glass: rails along the top and the foot, and a post beside the column with the glass's catches.
    sheet(k, (g) => glass(g).map(([x, z], i): Pt => [i ? x : 2, z]), 5.4, 1.2, [LID, 24], m.inner);
    sheet(k, (g) => glass(g).map(([x, z], i): Pt => [i ? x : 2, z]), 5.4, 1.2, [372, FLOOR], m.inner);
    k.box('front', [196, LID, COLUMN, FLOOR], -8, -6.8, m.inner);
    k.box('front', [195, LID, 196.2, FLOOR], -24, -6.8, m.inner);
    for (const y of [37.5, 334.2]) {
      k.box('side', [411, y, 425, y + 29.3], -195, -193.8, m.inner);
      screw(k, 'side', 420, y + 15, -193.8, 1.6);
    }
  },
  top(k) {
    const { W, D, m } = k;
    // The lid: flat, with the slatted cover let into it and a notch at the back of that to lift it by.
    const lid: Pt[] = [[0, 0], ...arc(D - BEND, BEND, BEND, -90, 0, 10), ...bend(k, BEND, 0, 0, W / 2).slice(1, -1).reverse(), [0, W]];
    const r: Rect = [21, 81, 415, 265.6];
    k.plate('top', lid, -LID, 0, m.shell, [{ r, rad: 8 }]);
    const cover: Pt[] = [[23, 83], [413, 83], [413, 263.6], [23, 263.6], [23, 207], [38.7, 198], [38.7, 149], [23, 140]];
    const hole: Pt[] = [[26, 86], [410, 86], [410, 260.6], [26, 260.6], [26, 209], [41.7, 200], [41.7, 147], [26, 138]];
    k.plate('top', cover, -1.8, -0.4, m.shell, [{ pts: hole }]);
    k.plate('top', [24.4, 143.6, 36.5, 203.4], -3.4, -2.4, m.shell, [], 2);
    // The slats, slanting across.
    const step = 10.45;
    const [w, a0, a1, v0, v1] = [2.6, 26, 410, 86, 260.6];
    const len = v1 - v0;
    for (let x = a0 - len + 4; x < a1; x += step) {
      // Each runs forwards as it nears the far side; clipped to the opening.
      const cut = (s: number): Pt[] => {
        const [t0, t1] = [Math.max(0, a0 - s), Math.min(len, a1 - s)];
        return t1 > t0 ? [[s + t0, v1 - t0], [s + t1, v1 - t1]] : [];
      };
      const [p, q] = [cut(x), cut(x + w * Math.SQRT2)];
      if (p.length && q.length) k.plate('top', [p[0]!, p[1]!, q[1]!, q[0]!], -1.8, -0.5, m.shell);
    }
    k.mesh('top', [22, 82, 414, 264.6], -3.2, { k: 'round', p: 2, open: 0.4 }, [], 6, m.dark);
    // The steel under it: a honeycomb between two rows of slots each side.
    const rows = [111.5, 121, 226, 235.6].flatMap((v) => [0, 1, 2].map((i): Hole => ({ r: [44 + i * 117, v - 2.3, 154 + i * 117, v + 2.3], rad: 2.2 })));
    k.plate('top', [3, 3, D - 34, W - 8], -13.2, -12, m.inner, [{ r: [36, 128, 400, 219], rad: 3 }, ...rows]);
    k.mesh('top', [35, 127, 401, 220], -12.6, { k: 'hex', p: 11.6, open: 0.7 }, [], 0, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = FLOOR - k.floor;
    const base: Pt[] = [[0.5, 0.5], ...arc(D - BEND - 0.5, BEND + 0.5, BEND, -90, 0, 10), ...bend(k, BEND, 0.5, 0.5, W / 2).slice(1, -1).reverse(), [0.5, W - 0.5]];
    const pills = [118, 159, 200].flatMap((v) => Array.from({ length: 12 }, (_, i): Hole => ({ r: [41 + i * 30, v, 64 + i * 30, v + 35], rad: 5 })));
    const slots = [107, 246].flatMap((v) => [44, 164, 284, 380].map((x): Hole => ({ r: [x - 12, v - 2.4, x + 12, v + 2.4], rad: 2.4 })));
    k.plate('bottom', base, d - 1.6, d, m.shell, [...pills, ...slots, { r: [250, 76, 268, 84] }, { r: [90, 76, 108, 84] }]);
    // The filter that hooks on under it.
    k.plate('bottom', [30, 96, 408, 258], d, d + 2.2, m.dark, [{ r: [36, 102, 402, 252], rad: 3 }], 5);
    k.mesh('bottom', [36, 102, 402, 252], d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    for (const x of [118, 219]) k.box('bottom', [x - 12, 257, x + 12, 266], d, d + 3, m.dark);
    const tall = k.H - FLOOR;
    for (const [x0, x1, a, b] of [[4, 42, 8, 38], [388.5, 427.8, 392, 423.5]] as const) for (const [z0, z1, c, e] of [[17, 56, 20.5, 52], [W - 62.7, W - 23.8, W - 58.5, W - 28.5]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [a, c, b, e], d, d + tall - 1.5, m.shell);
      k.box('bottom', [a + 1.5, c + 1.5, b - 1.5, e - 1.5], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const all = (g: number) => bend(k, BEND, g, 0.5, GLASS);
    const frit = o.white ? m.shell : m.frit;
    if (!o.open) {
      sheet(k, all, 0, 4, [LID + 0.3, FLOOR - 0.5], m.glass);
      sheet(k, all, 4.1, 0.6, [LID + 0.3, 26], frit);
      sheet(k, all, 4.1, 0.6, [371, FLOOR - 0.5], frit);
      const r = 3;
      k.plate('side', [[0.5, 26], [23.6 + r, 26], ...arc(23.6 + r, 26 + r, r, 270, 180, 4), ...arc(23.6 + r, 371 - r, r, 180, 90, 4), [23.6 + r, 371], [0.5, 371]], -4.7, -4.1, frit);
      k.plate('front', [[GLASS, 26], [192 - r, 26], ...arc(192 - r, 26 + r, r, -90, 0, 4), ...arc(192 - r, 371 - r, r, 0, 90, 4), [192 - r, 371], [GLASS, 371]], -4.7, -4.1, frit);
      // Four thumbscrews through the glass, with a slot for a coin.
      for (const [f, u] of [['side', 14.2], ['front', 202.4]] as const) for (const y of [37.5, 360]) {
        k.disc(f, u, y, 6.2, 0, 4.5, m.metal);
        k.box(f, [u - 6, y - 0.6, u + 6, y + 0.6], 4.5, 4.6, m.dark);
      }
    }
    // The far panel, square holes all over but for its rim.
    const r: Rect = [59, 29.6, 411, 369];
    k.plate('far', [SIDE + 0.6, LID, D, FLOOR], -2, 0, m.shell, [{ r }], 0.6);
    k.mesh('far', r, -1, { k: 'square', p: 4.15, open: 0.4 });
  },
  inside(k, _L, o) {
    const { D, W, m } = k;
    // The fans beside the board stand on the tray's own front end: a window for each, ears for the screws' slots.
    for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
    const ends: Pt[] = [[28.8, 36], [73.5, 81.2], [87.4, 142.4], [149.6, 201], [208.7, 260.2], [268.4, 321.9], [328.5, 336.2], [373.8, 381.5]];
    k.plate('tray', [268.7, 3, D - 14, FLOOR - 10], -8.5, -6.5, m.inner, [
      { pts: [[288.9, 28.8], [377, 28.8], [377, 43.2], [392.1, 43.2], [392.1, 62.2], [383, 68.4], [377, 74], [377, 142.4], [288.9, 142.4], [288.9, 74], [282.4, 68.4], [272.9, 62.2], [272.9, 43.2], [288.9, 43.2]] },
      { r: [288.9, 149.6, 377, 260.2], rad: 4 },
      { pts: [[288.9, 268.4], [377, 268.4], [377, 332], [383, 337.5], [392.1, 344.5], [392.1, 365], [386, 370.2], [377, 370.2], [377, 381.5], [288.9, 381.5], [288.9, 370.2], [282, 370.2], [272.9, 365], [272.9, 344.5], [282.4, 337.5], [288.9, 332]] },
      ...[280.1, 385.3].flatMap((x) => ends.map(([a, b]): Hole => ({ r: [x - 2.3, a, x + 2.3, b], rad: 2.2 }))),
    ], 1);
    // The frame round the far opening.
    k.plate('far', [SIDE, LID, D - 3, FLOOR - 2], -5, -3.8, m.inner, [{ r: [48, 19, D - 20, 376], rad: 2 }], 1);
    for (const x of [38, D - 11]) for (const y of [15, 378]) screw(k, 'far', x, y, -3.8, 2.6);
    // The hard disk's cage below the power supply.
    k.plate('tray', [18, 262, 155, 263.2], -88, -34, m.inner);
    k.plate('tray', [18, 262, 155, 368], -89.2, -88, m.inner, [{ r: [40, 280, 72, 290], rad: 4 }, { r: [100, 280, 132, 290], rad: 4 }, { r: [40, 338, 72, 348], rad: 4 }, { r: [100, 338, 132, 348], rad: 4 }], 2);
    for (const x of [18, 153.8]) k.box('tray', [x, 262, x + 1.2, 368], -88, -34, m.inner);
    // The back: the honeycomb's bars.
    const inside = ([z, y]: Pt) => (z > 173.3 && z < 258 && y > 81 && y < 209) || (z > 160 && z < 272 && y > 126 && y < 167);
    const s = 13.3;
    const seen = new Set<string>();
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const c: Pt = [FAN[0] + i * 1.5 * s, FAN[1] + (j + (i % 2 ? 0.5 : 0)) * s * Math.sqrt(3)];
      for (let e = 0; e < 6; e++) {
        const at = (n: number): Pt => [c[0] + s * Math.cos((n * Math.PI) / 3), c[1] + s * Math.sin((n * Math.PI) / 3)];
        let [p, q] = [at(e), at(e + 1)];
        const mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const key = mid.map((n) => Math.round(n)).join();
        if (seen.has(key)) continue;
        seen.add(key);
        // Bars that cross the opening's edge stop in the steel just past it.
        if (!inside(p) && !inside(q) && !inside(mid)) continue;
        if (!inside(q)) q = [mid[0] + (q[0] - mid[0]) * 0.9, mid[1] + (q[1] - mid[1]) * 0.9];
        if (!inside(p)) p = [mid[0] + (p[0] - mid[0]) * 0.9, mid[1] + (p[1] - mid[1]) * 0.9];
        const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const [a, b] = [((p[1] - q[1]) / n) * 1.5, ((q[0] - p[0]) / n) * 1.5];
        k.plate('back', [[p[0] + a, p[1] + b], [q[0] + a, q[1] + b], [q[0] - a, q[1] - b], [p[0] - a, p[1] - b]], -1, -0.1, m.shell);
      }
    }
    k.plate('back', Array.from({ length: 6 }, (_, n): Pt => [FAN[0] + 12.6 * Math.cos((n * Math.PI) / 3), FAN[1] + 12.6 * Math.sin((n * Math.PI) / 3)]), -1, -0.1, m.shell);
    for (const z of [163.9, 268.7]) for (const y of [75, 179]) line(k, 'back', box([z - 4.6, y, z + 4.6, y + 37]), 0, 0.9);
    // The lower three slot covers are pressed plates with little windows; the cards' screws sit outside, on a rail.
    for (const i of [4, 5, 6]) {
      const y = 244.5 + i * 20.32;
      const dots = [120, 154, 178, 202].flatMap((z) => [[-3.4, -2.4], [0, -2.4], [3.4, -2.4], [-1.7, 0], [1.7, 0], [-3.4, 2.4], [0, 2.4], [3.4, 2.4]].map(([a, b]): Hole => ({ c: [z + a!, y + b!], rad: 1.1 })));
      k.plate('back', [111.5, y - 5.6, 208, y + 5.6], 0, 0.9, m.shell, [...dots, { r: [131, y - 1.8, 143, y + 1.8] }, { r: [186, y - 1.8, 194, y + 1.8] }], 0.8);
    }
    k.box('back', [213.6, 222, 215, 373], 0, 9, m.shell);
    k.box('back', [213.6, 222, 219.8, 373], 8, 9, m.shell);
    line(k, 'back', [[220, 222], [252, 222], [252, 373]], 0, 0.6, false);
    line(k, 'back', box([239, 290, 253.5, 305]), 0, 0.8);
    screw(k, 'back', 249.6, 298, 0, 1.6);
    // The frame the power supply is screwed to.
    line(k, 'back', [[11, 90], [93, 90], [95, 118], [95, 236], [84, 242], [11, 242]], 0, 1);
    for (const y of [23, 371.5]) thumb(k, 'back', 12, y, 7);
    for (const [z, y] of [[19.7, 6.7], [143.7, 6.7], [267, 6.7], [94, 25.4], [94, 81], [94, 377], [43, 269], [43, 353], [143.7, 388], [19.7, 388], [267, 388]] as Pt[]) screw(k, 'back', z, y, 0, 1.8);
    line(k, 'back', [[2, 12], [W - 6, 12]], 0, 0.7, false);
    line(k, 'back', [[2, 381.6], [W - 6, 381.6]], 0, 0.7, false);
  },
};
