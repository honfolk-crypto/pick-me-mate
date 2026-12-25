/**
 * Jonsbo's TK-0: a Mini-ITX cube with one bent glass round the front corner, and a column of walnut beside it for the
 * button and the ports. Read off the scaled drawing in the manual and Jonsbo's pictures; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { arc, screw } from './casePa602';
import { ports } from './caseParts';
import { type CaseStyle } from './caseStyle';
import { bend, sheet } from './caseTk3';

type Pt = [number, number];

/** How tightly the glass turns at the front corner, and the lid at the other three. */
const BEND = 20;
const SOFT = 11;
/** Down the outside: the lid, and the underside of the floor. */
const LID = 2.5;
const FLOOR = 268.5;
/** Across the front from the glass side: where the glass ends and the wooden column starts. */
const GLASS = 163;
/** The printed bands along the top and the foot of the glass. */
const BANDS: Pt = [25, 20];
/** The middle of the fans in the roof and the floor, from the back and from the far side. */
const FAN: Pt = [125, 152];

const SQUARES: Pattern = { k: 'square', p: 9.6, open: 0.42 };

const COVER = (D: number, W: number, g: number): Pt[] => [
  ...arc(D - SOFT, SOFT, SOFT - g, -90, 0, 6),
  ...arc(D - BEND, W - BEND, BEND - g, 0, 90, 10),
  ...arc(SOFT, W - SOFT, SOFT - g, 90, 180, 6),
  ...arc(SOFT, SOFT, SOFT - g, 180, 270, 6),
];
/** Slots for the screws of a 120 or a 140 mm fan. */
const SLOTS: Hole[] = [-1, 1].flatMap((a) => [-62.2, -52.5, 52.5, 62.2].map((b): Hole => ({ r: [FAN[0] + a * 57.4 - 12.5, FAN[1] + b - 2.2, FAN[0] + a * 57.4 + 12.5, FAN[1] + b + 2.2], rad: 2.1 })));

export const TK0_TRAY: TrayDetails = {
  open: [
    { r: [199.6, 48.5, 219.4, 121], rad: 5, rim: 5, slit: 'grid' },
    { r: [199.6, 175.2, 219.4, 247.6], rad: 5, rim: 5, slit: 'grid' },
  ],
  cuts: [
    { r: [26.3, 18.9, 204.6, 36.9], rad: 5 },
    // The big window behind the processor.
    { r: [36, 52, 170, 192], rad: 5 },
    { r: [30.2, 239, 54, 252.6], rad: 4 },
    { r: [93.7, 236, 118, 250], rad: 5 },
    { r: [151.7, 213.1, 187.1, 232.9], rad: 5 },
  ],
  tiesV: [[186, 84, 12], [186, 153, 12]],
};

export const TK_0: CaseStyle = {
  paleFilter: 1,
  front1: 232,
  trayEnd: 230,
  back: {
    slots: 2,
    slotW: 104,
    vent: SQUARES,
    ventOpen: 1,
    // One field of squares behind both fans, then the narrow one over the power supply and the row under the slots.
    areas: [{ r: [129, 14, 224, 194], p: SQUARES }, { r: [16, 16, 42, 106], p: SQUARES }, { r: [82, 251, 186, 259], p: SQUARES }],
    outline: [[SOFT, LID], [231, LID], [231, FLOOR], [SOFT, FLOOR]],
    covers: { k: 'round', p: 4.1, open: 0.5 },
    screws: [],
  },
  tray: { bottom: FLOOR - 4 },
  front(k) {
    const { D, W, m } = k;
    // The column: 16 mm of walnut set in a thin bright edge.
    const [u0, u1] = [GLASS + 1, W];
    const line = (g: number): Pt[] => [[D - g, W - u0], ...arc(D - 7, 7, Math.max(0.5, 7 - g), 0, -90, 8), [D - 16, g]];
    sheet(k, line, 0, 6, [LID + 1, FLOOR - 1], m.wood);
    k.box('front', [u0, LID + 1, u1 - 8, FLOOR - 1], -16, -5.9, m.wood);
    for (const y of [LID, FLOOR - 1]) sheet(k, line, -0.1, 1, [y, y + 1], m.metal);
    k.box('front', [u0 - 0.8, LID, u0, FLOOR], -8, 0.2, m.metal);
    k.box('far', [16, LID, 16.8, FLOOR], -6, 0.1, m.metal);
    k.box('front', [u0, LID + 3, u1 - 6, FLOOR - 3], -19, -16.2, m.inner);
    const u = 199;
    k.ring('front', u, 147, 6.4, 0.6, 0.1, m.metal);
    k.disc('front', u, 147, 6, -0.6, 0.3, m.metal);
    ports(k, 'front', 'v', u, [['usb', 184], ['jack', 206], ['c', 227]], 0);
  },
  top(k) {
    const { D, W, m } = k;
    // The aluminium lid hangs on the steel roof by keyholes.
    const field: Rect = [33, 62, 214, 200];
    k.plate('top', COVER(D, W, 0), -LID, 0, m.shell, [{ r: field, rad: 1 }]);
    k.mesh('top', [field[0] - 1, field[1] - 1, field[2] + 1, field[3] + 1], -0.8, { k: 'round', p: 7.8, open: 0.21 });
    const [x, z] = FAN;
    const window: Hole = { pts: [[x - 41, z - 57], [x + 41, z - 57], [x + 41, z - 48], [x + 55, z - 40], [x + 55, z + 40], [x + 41, z + 48], [x + 41, z + 57], [x - 41, z + 57], [x - 41, z + 48], [x - 55, z + 40], [x - 55, z - 40], [x - 41, z - 48]] };
    k.plate('top', COVER(D, W, 3), -LID - 3.4, -LID - 2.2, m.inner, [window, ...SLOTS, ...([[22, 40], [D - 28, 40], [22, W - 22], [D - 28, W - 26]] as Pt[]).map((c): Hole => ({ c, rad: 4 })), { c: [96, 45], rad: 2 }]);
    k.plate('top', COVER(D, W, 1.5), -LID - 2.2, -LID, m.inner, [{ r: [9, 9, D - 9, W - 9], rad: 10 }]);
  },
  bottom(k) {
    const { D, W, m } = k;
    const d = FLOOR - k.floor;
    // Rows of square openings under the card, with the filter below them.
    const field: Rect = [26, 90, 224, 222];
    const p = 22;
    const holes: Hole[] = [];
    for (let a = field[0] + p / 2; a < field[2]; a += p) for (let b = field[1] + p / 2; b < field[3]; b += p) {
      if (Math.abs(Math.abs(a - FAN[0]) - 57.4) < 24 && Math.abs(Math.abs(b - FAN[1]) - 57.4) < 13) continue;
      holes.push({ r: [a - 8.4, b - 8.4, a + 8.4, b + 8.4], rad: 1.6 });
    }
    k.plate('bottom', COVER(D, W, 0), d - 2, d, m.shell, [...holes, ...SLOTS]);
    k.plate('bottom', [18, 84, D - 18, 226], d, d + 1.8, m.dark, [{ r: [24, 90, D - 24, 220], rad: 3 }], 4);
    k.mesh('bottom', [24, 90, D - 24, 220], d + 0.9, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    const tall = k.H - FLOOR;
    for (const x of [21, D - 21]) for (const z of [21, W - 21]) {
      k.disc('bottom', x, z, 14.5, d, d + tall - 1.5, m.metal);
      k.ring('bottom', x, z, 14.2, 0.5, d + tall - 2, m.metal);
      k.disc('bottom', x, z, 13, d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    const [y0, y1] = [LID, FLOOR - 2];
    const line = (g: number): Pt[] => bend(k, BEND, g, 0.5, GLASS);
    if (!o.open) {
      sheet(k, line, 0, 3.6, [y0, y1], m.glass);
      for (const y of [[y0, BANDS[0]], [FLOOR - BANDS[1], y1]] as Pt[]) sheet(k, line, 3.7, 0.6, y, frit);
      k.box('front', [GLASS - 21, BANDS[0], GLASS, FLOOR - BANDS[1]], -4.3, -3.7, frit);
      k.box('side', [0.5, BANDS[0], 6, FLOOR - BANDS[1]], -4.3, -3.7, frit);
    }
    // The far wall: aluminium, held by a screw near each corner, with one field of holes over the power supply.
    const field: Rect = [D - 128, 20, D - 16, 206];
    k.plate('far', [17, LID, D - SOFT, FLOOR], -2.5, 0, m.shell, [{ r: field, rad: 1 }]);
    k.mesh('far', [field[0] - 1, field[1] - 1, field[2] + 1, field[3] + 1], -1.2, { k: 'round', p: 8, open: 0.36 });
    k.mesh('far', [field[0] - 3, field[1] - 3, field[2] + 3, field[3] + 3], -3.2, { k: 'round', p: 2.2, open: 0.42 }, [], 0, m.dark);
    for (const x of [24, D - SOFT - 5]) for (const y of [LID + 10, FLOOR - 10]) screw(k, 'far', x, y, 0, 1.9);
    sheet(k, (g) => [[SOFT + 1, g], ...arc(SOFT, SOFT, Math.max(0.5, SOFT - g), 270, 180, 6), [g, SOFT + 4]], 0, 2.5, [LID, FLOOR], m.shell);
  },
  inside(k, _L, o) {
    const { m } = k;
    for (const q of k.rails) q.cut = 1;
    // Steel rails behind the glass's bands, and the post at the front.
    for (const y of [[LID + 4, BANDS[0] - 2], [FLOOR - BANDS[1] + 2, FLOOR - 3]] as Pt[]) sheet(k, (g) => bend(k, BEND, g, 12, GLASS - 2), 5.5, 1.2, y, m.inner);
    // The maker's tab at the back edge, red on the black case and blue on the white one.
    k.box('side', [16.5, 190, 30, 253], -8, -6.8, k.paint(o.white ? '#1c63c8' : '#c8332b', { roughness: 0.55 }));
    k.text('side', 'JONSBO', 23.2, 224, 7, -6.7, { turn: -Math.PI / 2, weight: 700, color: '#f2f2f2' });
    // The bracket that hangs a hard disk over the power supply.
    k.plate('tray', [28, 12, 152, 58], -34, -33, m.inner, [{ r: [44, 24, 68, 36], rad: 5 }, { r: [112, 24, 136, 36], rad: 5 }], 2);
    k.box('tray', [28, 12, 152, 13], -58, -34, m.inner);
    for (const [z, y] of [[14, 12], [100, 12], [180, 12], [224, 12], [14, 262], [100, 262], [180, 262], [224, 262]] as Pt[]) screw(k, 'back', z, y, 0, 1.8);
  },
};
