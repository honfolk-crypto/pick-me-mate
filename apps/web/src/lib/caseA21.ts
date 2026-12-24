/**
 * ASUS's A21 and A21 Plus: a steel box behind a framed mesh front with a handle notch and the name at its top. Both are one
 * body; the Plus comes with four lit fans. Read off ASUS's straight-on pictures of the front (with and without its mesh), the
 * back and both open sides (their motherboard holes set the scale of the tray); sources and guesses in docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the side panels end and the front piece starts. */
const FRONT = 429;
/** The underside of the body. */
const FLOOR = 430;
/** The top of the power supply cover, and where it stops for a front radiator. */
const LID = 333;
const LID_END = 352;
/** The mesh's flat part across the front, its edges folding back to these, and the notch cut out of its top. */
const FLAT: Pt = [21, 199];
const EDGE: Pt = [10, 210];
const RIM = 5;
const NOTCH: Pt[] = [[69, 9], [78, 20], [142, 20], [151, 9]];
/** The cover over the cable pocket beside the board. */
const COVER: Rect = [299, 73, 358, 331];

const FINE: Pattern = { k: 'round', p: 3, open: 0.4 };
const HEX = (at: Pt): Pattern => ({ k: 'hex', p: 6.2, q: 10.7, open: 0.72, at });

export const A21_TRAY: TrayDetails = {
  open: [
    { r: [35.8, 91.9, 205.3, 230.2], rad: 6 },
    { r: [53.8, 31.8, 104.9, 53.5], rad: 4 },
    { r: [214.2, 31.8, 265.1, 53.5], rad: 4 },
    // For the plugs of boards that have them on the back.
    { r: [53.1, 67, 102.2, 87.9], rad: 2 },
    { r: [127.4, 67, 176.6, 87.9], rad: 2 },
    { r: [185.3, 67, 234.7, 87.9], rad: 2 },
    { r: [241.3, 84.5, 264.6, 223.6], rad: 4 },
    { r: [31.8, 304.1, 178.8, 318.4], rad: 4 },
    { r: [32.5, 268.9, 52.8, 283.9], rad: 1.5 },
    // Along the front edge.
    { r: [397, 35.5, 415, 57], rad: 3 },
    { r: [397, 140.8, 415, 182.7], rad: 4 },
    { r: [397, 267.6, 415, 307.4], rad: 4 },
  ],
  cuts: [{ pts: [[241.3, 243.5], [264.6, 243.5], [264.6, 318.4], [190.4, 318.4], [190.4, 299.6], [241.3, 299.6]] }],
  tiesU: [[127.9, 34.5, 16], [192.9, 34.5, 16], [287.1, 34.5, 16], [127.9, 61.6, 16], [192.9, 61.6, 16], [287.1, 61.6, 16]],
  tiesV: [[28.8, 69.7, 16], [28.8, 191.6, 16], [23.9, 295.2, 16], [231.5, 102, 16], [231.5, 192.3, 16], [231.5, 281.9, 16], [269.8, 102, 16], [269.8, 192.3, 16], [269.8, 281.9, 16], [292.5, 102, 16], [292.5, 192.3, 16], [292.5, 281.9, 16], [387.6, 64.3, 16], [387.6, 187.4, 16], [387.6, 309.5, 16]],
  taps: [[170.5, 240], [170.5, 288]],
  holes: [[180.8, 281.7, 2.2], [64, 260, 1.6]],
  screws: [[33.3, 326], [113.3, 326], [193.2, 326], [273.2, 326]],
};

/** A rectangle given from the back, on the far side's own axis. */
const far = (k: CaseKit, [a, b, c, d]: Rect): Rect => [k.D - c, b, k.D - a, d];

export const ASUS_A21: CaseStyle = {
  front1: FRONT,
  paleFilter: 1,
  trayEnd: 424,
  back: {
    slots: 5,
    vent: HEX([41.5, 26]),
    // Mesh from the roof down past the fan and on beside the slots, stepping round the fan's four screw slots.
    ventPts: [
      [38.8, 23], [203.6, 23], [203.6, 74], [195.5, 74], [195.5, 103], [203.6, 103], [203.6, 181], [195.5, 181], [195.5, 211], [203.6, 211], [203.6, 333], [160.8, 333], [160.8, 221],
      [92.3, 221], [92.3, 211], [101.5, 211], [101.5, 181], [92.3, 181], [92.3, 103], [101.5, 103], [101.5, 74], [92.3, 74], [92.3, 57], [38.8, 57],
    ],
    covers: { k: 'hex', p: 3.75, open: 0.62 },
    slotW: 106,
    cuts: [96, 200.6].flatMap((z) => [78.6, 185.5].map((y): Hole => ({ r: [z - 2.8, y, z + 2.8, y + 21], rad: 1.4 }))),
    screws: [],
  },
  tray: { bottom: 332 },
  shroud: { top: [{ r: [30, 42, 338, 196], p: { k: 'round', p: 9, q: 6.4, open: 0.44 }, rad: 3 }], side: [] },
  front(k, _L, o) {
    const { W, D, m } = k;
    const deep = FRONT - D;
    // The frame: a thin rim round the mesh, with plain walls back to the side panels.
    k.plate('front', [0, 0, W, FLOOR], -12, 0, m.shell, [{ r: [RIM, RIM, W - RIM, FLOOR - RIM], rad: 1 }]);
    k.box('side', [FRONT + 0.7, 0.02, D - 1, FLOOR - 0.02], -2.2, 0, m.shell);
    k.box('far', [1, 0.02, D - FRONT - 0.7, FLOOR - 0.02], -2.2, 0, m.shell);
    k.box('bottom', [FRONT + 0.7, 0, D - 12, W], FLOOR - k.floor - 2.2, FLOOR - k.floor, m.shell);
    // The mesh stands back in the frame, its two long edges folded back.
    k.mesh('front', [[FLAT[0], 9], ...NOTCH, [FLAT[1], 9], [FLAT[1], 421], [FLAT[0], 421]], -7, FINE);
    const n = Math.hypot(FLAT[0] - EDGE[0], 9);
    for (const [f, a, b] of [[k.corner([D - 16, EDGE[0]], [D - 7, FLAT[0]]), 15, 9], [k.corner([D - 7, FLAT[1]], [D - 16, EDGE[1]]), 9, 15]] as const) {
      k.mesh(f, [[0, a], [n, b], [n, FLOOR - b], [0, FLOOR - a]], 0, FINE);
    }
    for (const y of [9, 421]) k.box('front', [FLAT[0], y - 0.6, FLAT[1], y + 0.6], -11, -6.6, m.shell);
    // The handle: a sunk tab in the notch, with the name on it.
    k.plate('front', [[66, 4], [154, 4], [154, 8], [143.5, 21.5], [76.5, 21.5], [66, 8]], -8.4, -5.6, m.shell);
    k.plate('front', [[70, 5.5], [150, 5.5], [150, 7.5], [141.5, 19], [78.5, 19], [70, 7.5]], -5.6, -5.2, k.paint(k.shade(-0.22)));
    k.text('front', 'ASUS', 104, 12.6, 4.4, -5.1, { weight: 700, spacing: 0.03, color: k.shade(o.white ? -0.45 : 1) });
    k.text('front', 'CASE', 123.2, 12.6, 4.4, -5.1, { weight: 400, spacing: 0.03, color: k.shade(o.white ? -0.45 : 1) });
    // The plastic behind the mesh, open for the fans.
    k.plate('front', [2.2, 2, W - 2.2, FLOOR - 2], deep, deep + 1.6, m.shell, [{ r: [33, 37, 187, 421], rad: 10 }]);
    // The steel behind that: its opening steps in beside the screw slots for 120 and 140 mm fans.
    const edge: Pt[] = [[65, 54], [65, 71], [49.5, 84], [49.5, 144], [65, 159], [65, 193], [49.5, 206], [49.5, 263], [65, 278], [65, 312], [49.5, 326], [49.5, 381], [65, 397], [65, 411]];
    const slots: Hole[] = [];
    for (const [u, y0, y1] of [[46.3, 45, 63], [56.3, 53, 70], [46.3, 150, 192], [56.3, 157, 190], [46.3, 274, 315], [56.3, 277, 308], [56.3, 397, 414], [46.3, 404, 422]] as const) for (const c of [u, W - u]) slots.push({ r: [c - 2.6, y0, c + 2.6, y1], rad: 2.6 });
    k.plate('front', [3, 3, W - 3, 427], deep - 4, deep - 2.8, m.inner, [{ pts: [...edge, ...edge.map(([u, y]): Pt => [W - u, y]).reverse()] }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k) {
    const { W, D, m } = k;
    const r: Rect = [14, 17, 417, W - 17];
    k.plate('top', [0, 0, FRONT, W], -2, 0, m.shell, [{ r, rad: 6 }], 1);
    k.mesh('top', [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1], -1, FINE, [], 6);
    // The front piece's own top, with the ports in a strip let into it.
    const s: Rect = [FRONT + 0.7, 12, 453, W - 12];
    k.plate('top', [FRONT + 0.7, 0, D, W], -2, 0, m.shell, [{ r: s }], 0.6);
    k.plate('top', [s[0], s[1] + 0.5, s[2] - 0.5, s[3] - 0.5], -2, -0.4, m.shell);
    const x = 441;
    const at = (u: number) => W - u;
    k.plate('top', [x - 2.2, at(51) - 5, x + 2.2, at(51) + 5], -0.4, 0.1, m.dark, [], 2.2);
    k.plate('top', [x - 1.7, at(51) - 4.5, x + 1.7, at(51) + 4.5], 0.1, 0.5, m.shell, [], 1.7);
    ports(k, 'top', 'v', x, [['jack', at(70)], ['jack', at(86.6)], ['usb', at(139.7)], ['usb', at(170.6)]], -0.4);
    k.disc('top', x, at(97.4), 0.9, -0.4, -0.2, m.dark);
    k.plate('top', [x - 5.9, at(110.6) - 5.9, x + 5.9, at(110.6) + 5.9], -0.4, 0, m.dark, [], 0.9);
    k.plate('top', [x - 5.3, at(110.6) - 5.3, x + 5.3, at(110.6) + 5.3], 0, 0.4, m.shell, [], 0.6);
    k.ring('top', x, at(110.6), 2, 0.35, 0.45, m.logo);
    for (const u of [139.7, 170.6]) k.text('top', '3.0', x + 6.5, at(u), 1.8, -0.35, { weight: 600, turn: Math.PI / 2, color: k.shade(1.1) });
  },
  bottom(k) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    const areas: Rect[] = [[34, 34, 184, 186], [196, 34, 330, 186]];
    k.plate('bottom', [0, 0, FRONT, W], d - 1.5, d, m.shell, areas.map((r): Hole => ({ r, rad: 2 })), 1);
    for (const r of areas) k.mesh('bottom', r, d - 0.7, { k: 'round', p: 9, q: 6.4, open: 0.44 }, [], 2);
    // The power supply's own filter slides out at the back.
    const [a, b, c, e] = areas[0]!;
    k.plate('bottom', [a - 6, b - 5, c + 5, e + 5], d, d + 2, m.dark, [{ r: [a, b, c, e], rad: 2 }], 2);
    k.mesh('bottom', [a, b, c, e], d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    // Feet: short wedges, long at the top.
    const tall = k.H - FLOOR;
    for (const [x0, x1, p, q] of [[1, 77, 14, 65], [352, 428, 366, 413]] as const) for (const [z0, z1, s, t] of [[2, 34, 3.5, 32], [W - 34, W - 2, W - 32, W - 3.5]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [p, s, q, t], d, d + tall - 1.5, m.shell);
      k.box('bottom', [p + 2, s + 2, q - 2, t - 2], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const frit = k.paint(o.white ? '#dfe5e6' : '#08090b', { roughness: 0.3 });
    glassPanel(k, 'side', [0, 1, FRONT, FLOOR], -4, 0, [26.5, 25, 27, 26], 1, frit);
    k.plate('far', far(k, [0, 1, FRONT, FLOOR]), -1.6, 0, m.shell, [], 1);
    // Each panel folds round the back into a finger grip.
    for (const u of [k.W - 8, 8]) k.plate('back', [u - 4, 170, u + 4, 271], 0, 4.5, m.shell, [], 2);
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The frame behind each side panel, with its screws.
    const hole: Rect = [16, 17.5, 413, 414];
    sideFrame(k, FRONT - 1, hole, 5, 2);
    k.plate('far', far(k, [3, 2, FRONT - 1, FLOOR - 2]), -4, -2.8, m.inner, [{ r: far(k, hole), rad: 5 }]);
    for (const [x, y] of [[11.5, 10], [417, 10], [11.5, 423], [417, 423]] as Pt[]) (k.disc('side', x, y, 2.6, -4.65, -4.55, m.metal), screw(k, 'far', D - x, y, -2.8));
    for (const x of [65.5, 215.5, 365.5]) screw(k, 'far', D - x, 10, -2.8);
    for (const y of [67, 368]) (k.box('side', [414, y - 3, 421, y + 3], -4.6, -4.4, m.dark), k.box('far', far(k, [414, y - 3, 421, y + 3]), -2.8, -2.6, m.dark));
    // The roof: perforated under the lid's mesh, with raised rows of slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const v of [59, 71, 165, 177]) for (let i = 0; i < 4; i++) slots.push({ r: [30 + i * 98, v - 2.2, 84 + i * 98, v + 2.2], rad: 2.2 });
    k.plate('top', [3, 4, FRONT - 3, W - 5], -17.2, -16, m.inner, [{ r: [30, 78, 398, 158], rad: 3 }, ...slots]);
    k.mesh('top', [30, 78, 398, 158], -16.6, { k: 'round', p: 7, q: 5, open: 0.5 }, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // The power supply cover's side runs on to the front, past the gap a radiator goes down in.
    k.box('side', [LID_END - 1, LID, 424, FLOOR - 2], -6.2, -5, m.shell);
    k.text('side', 'ASUS', 353.5, 393.5, 7.2, -4.9, { weight: 700, spacing: 0.03, color: k.shade(o.white ? -0.3 : 1.2) });
    k.text('side', 'CASE', 384.5, 393.5, 7.2, -4.9, { weight: 400, spacing: 0.03, color: k.shade(o.white ? -0.3 : 1.2) });
    // The cover over the cable pocket, its lower half a step lower for a long card.
    const [a, b, c, e] = COVER;
    k.box('tray', [a, b, c, 209], 0, 18, m.inner);
    k.quad([[a, 209, k.trayZ + 18], [c, 209, k.trayZ + 18], [c, 226, k.trayZ + 13], [a, 226, k.trayZ + 13]], k.paint(o.white ? '#a9adb0' : '#0d0e10'), true);
    k.box('tray', [a, 209, c, e], 0, 12.8, m.inner);
    // Behind the tray: the drive plate with its thumbscrew and four holes, and the pocket's dark mouth.
    const plate: Pt[] = [[77, 231.5], [166, 231.5], [169.5, 235], [169.5, 299.5], [166, 303], [77, 303], [74, 300], [74, 290], [64, 283], [64, 256], [74, 246], [74, 234.5]];
    k.plate('tray', plate, -7, -5.8, m.inner, [[79, 236.1], [155.6, 236.1], [79, 297.9], [155.6, 297.9]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.7 })));
    k.disc('tray', 60, 268, 5, -11, -7, m.metal);
    k.plate('tray', [303.6, 88.9, 350.8, 314.7], -1.9, -1.7, k.paint(k.shade(-0.4, m.inner)), [], 4);
    line(k, 'tray', box([303.6, 88.9, 350.8, 314.7]), -2.1, 1);
    // The tray's folded lower edge.
    k.box('tray', [22, 330.8, 414, 332], -20, 0, m.inner);
    // The drive cage: a perforated lid over an open box.
    k.plate('top', [238, 40, 342, 150], -371, -369.8, m.inner, [{ r: [252, 52, 328, 138], rad: 2 }]);
    k.mesh('top', [252, 52, 328, 138], -370.4, { k: 'round', p: 9, q: 6.4, open: 0.5 }, [], 2, m.inner);
    k.plate('top', [238, 40, 342, 150], -416, -414.8, m.inner);
    for (const x of [238, 341]) k.plate('far', far(k, [x, 369.8, x + 1.2, 416]), -150, -40, m.inner);
    // The back: pressed screws, the panels' thumbscrews, tabs for cable ties, the name over the power supply.
    for (const [q, y] of [[31, 69], [88, 69], [30.5, 218], [152.5, 226], [30, 326.5], [44, 335], [177.5, 335], [198.5, 344.5], [198.5, 410]] as Pt[]) screw(k, 'back', q, y, 0, 2);
    for (const y of [24, 418]) for (const q of [8, W - 8]) thumb(k, 'back', q, y, 9);
    for (const y of [143, 265, 387]) for (const q of [17.5, 29.5]) {
      k.plate('back', [q - 2.4, y - 8, q + 2.4, y + 8], 0, 1.6, m.shell, [], 1);
      for (const s of [-10, 10]) k.box('back', [q - 2.4, y + s - 1.6, q + 2.4, y + s + 1.6], 0, 0.15, m.dark);
    }
    line(k, 'back', [[18, 14], [203, 14], [207, 18], [207, 421], [203, 425], [18, 425], [14, 420], [14, 18]], 0, 0.9);
    k.text('back', 'ASUS CASE', 110.5, 341, 4, 0.1, { weight: 600, spacing: 0.2, color: k.shade(-0.2) });
  },
};
