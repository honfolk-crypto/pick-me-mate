/**
 * Jonsbo's TK-4: a glass wrapped round both corners of the main side between two bands of brushed aluminium, ribs or wood
 * down the front and along the lid, and one pattern of slanting strips over every opening. Read off Jonsbo's straight-on
 * pictures of all six sides and the inside; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { arc, screw } from './casePa602';
import { ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';
import { sheet } from './caseTk3';

type Pt = [number, number];

/** How tightly the four corners turn. */
const BEND = 12;
/** The bands round the lid and the floor: from the top to LID, and from FOOT to FLOOR. */
const LID = 28;
const FOOT = 444.6;
const FLOOR = 470.5;
/** Across the front from the glass side: where the glass ends and the ribs start. */
const GLASS = 193;
/** Across the back from the far side: where the glass starts. */
const REAR = 264;
/** The printed bands on the glass. */
const FRIT: Pt = [42.5, 429.5];
/** The far panel's front end. */
const SIDE = 464;
/** The fans' bracket beside the board, from the back. */
const BRACKET: Pt = [315.8, 460];

const DUST: Pattern = { k: 'round', p: 1.9, open: 0.4 };

/** The lid and the floor from above. */
function slab(k: CaseKit, g = 0): Pt[] {
  const { D, W } = k;
  const r = BEND - g;
  return [...arc(D - g - r, g + r, r, -90, 0, 6), ...arc(D - g - r, W - g - r, r, 0, 90, 6), ...arc(g + r, W - g - r, r, 90, 180, 6), ...arc(g + r, g + r, r, 180, 270, 6)];
}
/** Round both corners on the glass side, `g` mm in [from the back, from the far side]. */
function wrap(k: CaseKit, g: number, u1 = GLASS, z0 = REAR): Pt[] {
  const { D, W } = k;
  const r = Math.max(0.5, BEND - g);
  const turn = (cx: number, a: number) => Array.from({ length: 9 }, (_, i): Pt => [cx + r * Math.cos(a + (i * Math.PI) / 16), W - g - r + r * Math.sin(a + (i * Math.PI) / 16)]);
  return [[D - g, W - u1], ...turn(D - g - r, 0), ...turn(g + r, Math.PI / 2), [g, z0]];
}

/**
 * The slanting strips: the opening is split into `n` cells along its longer side, each cell by its two diagonals, and every
 * quarter is filled with strips along one of them. The next cell mirrors the last.
 */
export function facets(k: CaseKit, f: Face, r: Rect, n: number, pitch: number, w: number, main: number, d0: number, d1: number, m: THREE.Material) {
  const [a, b, c, d] = r;
  const long = c - a > d - b;
  const size = (long ? c - a : d - b) / n;
  for (let i = 0; i < n; i++) {
    const o = (long ? a : b) + i * size;
    const [cw, ch] = long ? [size, d - b] : [c - a, size];
    // A point of the cell in parts of its width and height; every other cell is turned over.
    const at = (s: number, t: number): Pt => (long ? [o + (i % 2 ? 1 - s : s) * cw, b + t * ch] : [a + s * cw, o + (i % 2 ? 1 - t : t) * ch]);
    bar(k, f, at(0, 0), at(1, 1), main, d0, d1, m);
    bar(k, f, at(1, 0), at(0, 1), main, d0, d1, m);
    if (i) bar(k, f, at(...((long ? [i % 2 ? 1 : 0, 0] : [0, i % 2 ? 1 : 0]) as Pt)), at(...((long ? [i % 2 ? 1 : 0, 1] : [1, i % 2 ? 1 : 0]) as Pt)), main, d0, d1, m);
    // Strips a set way apart, measured across them.
    const along = (cw * ch) / Math.hypot(cw, ch);
    const steps = Math.max(2, Math.round(along / pitch));
    for (let q = 1; q < steps; q++) {
      const s = q / steps;
      const pairs: [Pt, Pt][] = [
        [[s, 0], [s + (1 - s) / 2, (1 - s) / 2]],
        [[0, s], [s / 2, s / 2]],
        [[s, 1], [s / 2, 1 - s / 2]],
        [[1, s], [1 - (1 - s) / 2, s + (1 - s) / 2]],
      ];
      for (const [p, e] of pairs) if (Math.hypot((p[0] - e[0]) * cw, (p[1] - e[1]) * ch) > main) bar(k, f, at(...p), at(...e), w, d0, d1, m);
    }
  }
}

export const TK4_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [40.4, 72.9, 85, 97.1], rad: 3 },
    { r: [190.6, 72.5, 234.8, 97.1], rad: 3 },
    { r: [59.4, 107.1, 181.9, 133.4], rad: 3 },
    { pts: [[192.3, 107.1], [244.3, 107.1], [244.3, 127.5], [240.8, 133.4], [192.3, 133.4]] },
    { r: [38.6, 141.7, 218.6, 273.9], rad: 4 },
    { pts: [[247, 129.6], [267.4, 129.6], [267.4, 158.7], [280.5, 158.7], [280.5, 224.4], [267.4, 224.4], [267.4, 270.8], [247, 270.8]] },
    { r: [39.3, 313, 59.1, 327.9], rad: 2 },
    { r: [71.9, 309.9, 116.5, 326.1], rad: 2 },
    { r: [38.6, 339.3, 182.9, 364.6], rad: 3 },
    { pts: [[247, 286.4], [267.4, 286.4], [267.4, 385.3], [249, 385.3], [247, 382.9], [247, 364.6], [193, 364.6], [193, 339.3], [247, 339.3]] },
    { pts: [[38.6, 399.2], [182.9, 399.2], [182.9, 424.4], [126.2, 424.4], [116.9, 433.4], [78.4, 433.4], [65.6, 424.4], [38.6, 424.4]] },
    { pts: [[190.9, 399.2], [264.3, 399.2], [264.3, 424.4], [254.9, 424.4], [245.6, 433.4], [209.2, 433.4], [200.6, 424.4], [190.9, 424.4]] },
  ],
  press: [[39.7, 34, 246.3, 45.9], [94, 78.7, 156, 99.8], [131.4, 292.6, 217.5, 313.7], [131.4, 54.2, 156, 65.6], [131.4, 324.1, 156, 335.1], [287.1, 40.7, 306.1, 434.5]],
  screws: [[144.2, 59.7], [144.2, 329.6]],
  tiesU: [[171.5, 98.5, 13], [108.9, 300.2, 22], [171.5, 328.9, 13], [231.4, 328.9, 13], [171.5, 388.8, 13], [231.4, 388.8, 13], [296.4, 188.8, 13]],
  tiesV: [[231.7, 168.4, 13], [231.7, 237.9, 13], [236.6, 307.8, 13]],
  holes: [[32.1, 325.5, 1.8], [187.1, 330, 1.8], [187.1, 351, 1.8]],
};

/** A row of slots for the fans' screws from `x` on; the outer rows, for 140 mm fans, reach a little further each way. */
const slotRow = (z: number, x: number): Hole[] => Array.from({ length: x < 30 ? 9 : 8 }, (_, i): Hole => ({ r: [x + i * 53, z - 2, Math.min(470, x + 43 + i * 53), z + 2], rad: 1.9 }));

const make = (wood: boolean): CaseStyle => ({
  paleFilter: 1,
  front1: 490,
  trayEnd: 311,
  back: {
    slots: 8,
    slotW: 106,
    vent: DUST,
    ventOpen: 1,
    covers: { k: 'round', p: 4.4, open: 0.52 },
    outline: [[14, LID], [REAR + 2, LID], [REAR + 2, FOOT], [14, FOOT]],
    cuts: [{ r: [168.5, 72, 252.8, 253], rad: 3 }, { r: [33.8, 73, 91.6, 149.4], rad: 2 }, { r: [33.8, 344.6, 91.6, 420], rad: 2 }],
    ventScrews: [],
    screws: [],
  },
  tray: { bottom: FOOT - 4 },
  front(k, _L, o) {
    const { D, W, m } = k;
    const [y0, y1] = [LID, FOOT];
    const u = 239.6;
    if (wood) {
      // One piece of wood round the far corner, the steel's edge showing behind it on the far side.
      const col = (g: number): Pt[] => [[D - g, W - GLASS - 0.6], ...arc(D - BEND, BEND, BEND - g, 0, -90, 8), [D - 15.7, g]];
      sheet(k, col, 0, 8, [y0 + 0.3, y1 - 0.3], m.wood);
      k.box('far', [15.7, y0, D - SIDE - 0.6, y1], -2.2, 0, m.shell);
    } else {
      const col = (g: number): Pt[] => [[D - g, W - 272.4], ...arc(D - BEND, BEND, BEND - g, 0, -90, 8), [SIDE + 0.6, g]];
      sheet(k, col, 0, 2.6, [y0, y1], m.shell);
      k.box('front', [GLASS + 0.6, y0, W - BEND, y1], -7, -5.6, o.white ? m.inner : m.dark);
      for (const [a, b] of [[195.6, 204], [207, 216.8], [220, 231.8], [235.2, 244], [247.4, 256.4], [259.6, 269]] as Pt[]) k.box('front', [a, y0, b, y1], -5.6, 0, m.shell);
      // The two grooves behind the ports are filled.
      k.box('front', [231.7, 83.8, 247.5, 215.2], -5.6, 0, m.shell);
    }
    k.box('front', [GLASS + 1, y0, W - BEND, y1], -10, -8.6, m.inner);
    k.ring('front', u, 106.2, 8.1, 0.7, 0.2, m.metal);
    k.disc('front', u, 106.2, 7.6, -0.4, 0.5, m.metal);
    k.box('front', [u - 0.35, 101.8, u + 0.35, 106.4], 0.5, 0.6, m.dark);
    ports(k, 'front', 'v', u, [['jack', 138], ['usb', 155], ['usb', 175], ['c', 194.5]], 0);
  },
  top(k) {
    const { D, W, m } = k;
    // An aluminium band, hollow, with a step down to the lid inside it.
    sheet(k, (g) => [...slab(k, g), slab(k, g)[0]!], 0, 4, [0, LID], m.shell);
    k.plate('top', slab(k, 3), -3.4, -1.6, m.shell, [{ r: [16.4, 17, D - 16.4, W - 17], rad: 5 }]);
    k.plate('top', slab(k, 4), -9.6, -8, m.dark, [{ r: [26, 116, D - 26, W - 26], rad: 2 }]);
    // Ribs along the far side, over the power supply.
    const ribs = Array.from({ length: 7 }, (_, i) => 17.4 + i * 12.75);
    if (wood) k.plate('top', [17, 17.4, D - 17, 105], -8, -1.2, m.wood, [], 2);
    else for (const z of ribs) k.box('top', [17.4, z, D - 17.4, z + 8.2], -8, -1.6, m.shell);
    // The cover over the fans lifts off.
    const r: Rect = [25.7, 114, D - 25.7, 274.6];
    k.plate('top', [17.4, 107.4, D - 17.4, W - 17.4], -3.6, -0.6, m.shell, [{ r }], 2);
    facets(k, 'top', r, 2, 5.2, 1.7, 3.4, -3.6, -0.8, m.shell);
    k.mesh('top', r, -5, { k: 'square', p: 1.9, open: 0.42 }, [], 0, m.dark);
  },
  bottom(k, _L, o) {
    const { D, W, m } = k;
    const foot = o.white ? m.shell : m.dark;
    const d = FLOOR - k.floor;
    sheet(k, (g) => [...slab(k, g), slab(k, g)[0]!], 0, 4, [FOOT, FLOOR], m.shell);
    const r: Rect = [32.6, 118, 462, 262];
    k.plate('bottom', slab(k, 3.5), d - 3, d - 1.2, m.shell, [{ r, rad: 3 }]);
    // The steel floor over it, open in slanting strips, with the fans' slots along both sides.
    const up = FOOT + 1 - k.floor;
    const slots = [...slotRow(128.8, 25), ...slotRow(138.5, 34), ...slotRow(243.5, 34), ...slotRow(253.2, 25)];
    const field: Rect = [34, 146, 461, 236];
    k.plate('bottom', slab(k, 5), up - 1.4, up, m.inner, [{ r: field }, ...slots]);
    facets(k, 'bottom', field, 2, 9.4, 4, 5, up - 1.4, up, m.inner);
    // The filter: a row of windows down each side of a lattice, pulled out by the tab in the middle.
    const win: Rect[] = [[126.4, 144.8], [239, 257.4]].flatMap(([a, b]) => Array.from({ length: 7 }, (_, i): Rect => [38.5 + i * 60.3, a!, 95 + i * 60.3, b!]));
    const mid: Rect = [38.5, 148.6, 456.8, 235.2];
    k.plate('bottom', r, d - 3, d + 0.6, m.dark, [...win, mid].map((q): Hole => ({ r: q, rad: 1.4 })), 2);
    facets(k, 'bottom', mid, 2, 30, 2.6, 3.4, d - 2, d + 0.4, m.dark);
    for (const q of [...win, mid]) k.mesh('bottom', q, d - 1, { k: 'square', p: 1.7, open: 0.5 }, [], 1.4, m.dark);
    k.taper('bottom', [221, 105, 273, 117], [225, 105, 269, 116], d, d + 6, m.dark);
    for (const x of [96, 248, 401]) {
      k.box('bottom', [x - 11, 263.5, x + 11, 277], d - 1.2, d - 1.1, m.dark);
      k.box('bottom', [x - 10, 261, x + 10, 266], d - 1, d + 1.6, m.dark);
    }
    for (const [x, z] of [[37, 81], [126, 81], [216, 81], [232, 92], [21, 98], [251, 103], [358, 103], [464, 103]] as Pt[]) screw(k, 'bottom', x, z, d - 1.2, 1.7);
    // An L-shaped foot round each corner, tapering to a rubber sole, with two screws.
    const tall = k.H - FLOOR;
    for (const fx of [0, 1]) for (const fz of [0, 1]) {
      const at = ([a, b, c, e]: Rect): Rect => [fx ? D - c : a, fz ? W - e : b, fx ? D - a : c, fz ? W - b : e];
      for (const q of [[3, 3, 82, 33], [3, 3, 33, 60]] as Rect[]) {
        k.taper('bottom', at(q), at([q[0] + 5, q[1] + 5, q[2] - 6, q[3] - 5]), d - 0.5, d + tall - 1.6, foot);
        k.plate('bottom', at([q[0] + 6, q[1] + 6, q[2] - 7, q[3] - 6]), d + tall - 1.6, d + tall, m.rubber, [], 6);
      }
      for (const p of [[52, 17], [15, 33]] as Pt[]) {
        const [x, z] = [fx ? D - p[0] : p[0], fz ? W - p[1] : p[1]];
        k.disc('bottom', x, z, 3.4, d + tall, d + tall + 0.05, m.dark);
      }
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    const y: Pt = [LID + 0.4, FOOT - 0.4];
    if (!o.open) {
      sheet(k, (g) => wrap(k, g), 0, 4, y, m.glass);
      for (const q of [[y[0], FRIT[0]], [FRIT[1], y[1]]] as Pt[]) sheet(k, (g) => wrap(k, g), 4.1, 0.6, q, frit);
      k.box('front', [172.5, FRIT[0], GLASS, FRIT[1]], -4.7, -4.1, frit);
      k.box('back', [REAR, FRIT[0], 283, FRIT[1]], -4.7 + k.rx, -4.1 + k.rx, frit);
    }
    // The far panel turns in round the back corner; it breathes through two fields of the slanting strips.
    const roll = (g: number): Pt[] => [[24, g], ...arc(BEND, BEND, BEND - g, 270, 180, 8), [g, 13]];
    sheet(k, roll, 0, 1.4, y, m.shell);
    const fields: Rect[] = [[47, 44, 176, 430], [312, 44, 434, 430]].map(([a, b, c, d]): Rect => [D - c!, b!, D - a!, d!]);
    k.plate('far', [D - SIDE, y[0], D - 24, y[1]], -1.4, 0, m.shell, fields.map((r) => ({ r })), 0);
    for (const r of fields) {
      facets(k, 'far', r, 2, 9.4, 4.4, 4.4, -1.4, 0, m.shell);
      k.mesh('far', r, -1, DUST, [], 0, m.shell);
      k.mesh('far', r, -2.4, { k: 'round', p: 1.5, open: 0.42 }, [], 0, m.dark);
    }
    void W;
  },
  inside(k, _L, o) {
    const { D, W, m } = k;
    for (const q of k.rails) q.cut = 1;
    // Steel rings behind the bands, that the glass and the far panel hook on to.
    for (const [a, b] of [[LID + 1, FRIT[0] - 1], [FRIT[1] + 1, FOOT - 1]] as Pt[]) {
      sheet(k, (g) => wrap(k, g, GLASS - 2, REAR + 4), 6, 1.2, [a, b], m.inner);
      k.box('far', [30, a, D - 14, b], -5, -3.8, m.inner);
      for (const x of [95, 255, 417]) k.box('far', [x - 3.4, (a + b) / 2 - 4, x + 3.4, (a + b) / 2 + 4], -3.8, -3.6, m.dark);
    }
    for (const x of [30, D - 28]) k.box('far', [x, LID, x + 14, FOOT], -5, -3.8, m.inner);
    // The roof: open over the fans, with their screws' slots along both sides.
    const slots = [...slotRow(131.8, 25), ...slotRow(141.5, 34), ...slotRow(246.5, 34), ...slotRow(256.2, 25)];
    const wins: Hole[] = [[36, 172], [180, 316], [324, 460]].map(([a, b]) => ({ r: [a!, 149, b!, 239], rad: 4 }));
    k.plate('top', slab(k, 5), -31.6, -30.4, m.inner, [...slots, ...wins]);
    // The bracket for the fans beside the board: the strips again between two pairs of slots.
    const col = (x: number): Hole[] => [[44, 99], [107, 165], [173, 225], [233, 288], [296, 348], [356, 412], [416, 434]].map(([a, b]) => ({ r: [x - 2.2, a!, x + 2.2, b!], rad: 2.1 }));
    const grid: Rect = [343, 42, 427, 434];
    k.plate('tray', [BRACKET[0], LID + 4, BRACKET[1], FOOT - 2], -11, -9.5, m.inner, [{ r: grid }, ...[322.7, 332.5, 437.5, 447.3].flatMap(col)], 1);
    facets(k, 'tray', grid, 2, 9.6, 4.4, 5, -11, -9.5, m.inner);
    k.box('tray', [311, LID + 4, 315.8, FOOT - 2], -11, -1.2, m.inner);
    k.box('tray', [BRACKET[1], LID + 4, D - 12, FOOT - 2], -11, -9.5, m.inner);
    // The back's three openings, and the screws round it.
    facets(k, 'back', [168.5, 72, 252.8, 253], 2, 7, 2.4, 3, -1.5, 0, m.shell);
    for (const y of [74.5, 250.5]) for (const z of [169.4, 252]) k.disc('back', z, y, 2.4, -0.4, 0.05, m.dark);
    for (const y of [73, 344.6]) {
      facets(k, 'back', [33.8, y, 91.6, y + 76], 2, 6.4, 2.6, 3.2, -1.5, 0, m.shell);
      for (const e of [-5, 80.6]) screw(k, 'back', 51, y + e, 0, 2.2);
    }
    for (const [z, y] of [[44.6, 33], [44.6, 51], [103, 32], [140, 100], [103, 143.7], [103, 337], [103, 436], [191, 259], [229, 276], [229, 406.6], [241.5, 43], [241.5, 61.4], [241.5, 404.5], [241.5, 423]] as Pt[]) screw(k, 'back', z, y, 0, 2);
    // Screws through the bands at the back, where the two halves meet.
    for (const y of [19.5, 463]) {
      for (const z of [42.5, 136, 162, 256]) k.disc('back', z, y, 2.8, k.rx - 0.1, k.rx + 0.4, m.metal);
      k.box('back', [149.4, y < 100 ? 2 : FOOT, 149.8, y < 100 ? LID : FLOOR], k.rx, k.rx + 0.1, m.dark);
    }
    k.text('back', 'MADE IN CHINA', 60.5, 436, 6, 0.1, { weight: 400, spacing: 0.12, color: k.shade(o.white ? -0.15 : 0.25) });
    // Notches to pull the far panel and the glass off by.
    k.box('back', [14.2, 28.4, 26, 56], 0, 0.1, m.dark);
    for (const y of [LID + 10, 399]) k.box('back', [249.5, y, REAR + 1, y + 31], 0, 3, m.inner);
    // Two boxes for hard disks behind the tray, one over the other.
    for (const y of [50, 334]) {
      const [a, b] = [22, 152];
      k.plate('tray', [a, y, b, y + 103], -88, -86.8, m.inner, [[41, 21], [116, 21], [41, 84], [116, 84]].flatMap(([x, v]): Hole[] => [{ c: [a + x! - 4, y + v!], rad: 4 }]), 1);
      k.box('tray', [a, y, b, y + 1.2], -86.8, -40, m.inner);
      k.box('tray', [a, y + 101.8, b, y + 103], -86.8, -40, m.inner);
      k.box('tray', [b - 1.2, y, b, y + 103], -86.8, -40, m.inner);
    }
    void W;
  },
});

export const TK_4 = make(false);
export const TK_4_WOOD = make(true);
