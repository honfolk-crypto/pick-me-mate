/**
 * Antec's P20C, and the P20CE with a steel panel instead of glass: a front of square holes each cut in two by a diagonal,
 * beside a slanted pillar with a gold strip in its gap. Read off Antec's straight-on pictures of every side and both open
 * sides (their motherboard holes set the scale of the tray) and a review's photos of the inside; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The back panel, and where the side panels end and the front piece starts. */
const BACK = 14;
const FRONT = 427;
const FLOOR = 469;
/** The power supply cover's top, where it stops for a front radiator, and where its side goes on to. */
const LID = 367;
const LID_END = 398;
const SIDE_END = 411;
/** The front panel's edges and its holes, from the glass side. */
const PANEL: Pt = [24.5, 208];
const GRILLE: Rect = [43.5, 21, 188.5, 456];
/** The slanted corner on the glass side, seen from above [from the back, from the glass side], and how far down its gap turns outwards. */
const SLANT: [Pt, Pt] = [[431, 0.4], [463.5, 20]];
const TURN: Pt = [303.5, 325];

/** The rubber grommets [x0, y0, x1, y1], and which of them close with a bar at the bottom too. */
const GROMMETS: [Rect, 0 | 1][] = [
  [[281, 78, 315.5, 156.7], 0], [[281, 171, 315.5, 252], 0], [[281, 263.6, 315.5, 347.4], 0], [[374.4, 165.6, 405.8, 247.6], 1], [[374.4, 259.3, 405.8, 342], 1],
];

const TRAY: TrayDetails = {
  open: [
    ...GROMMETS.map(([r]) => ({ r, rad: 8, rim: 7 })),
    // The slot the card's holder slides in, and two along the front edge.
    { r: [341.5, 240.5, 345, 325], rad: 1.7 },
    { r: [408, 73, 421, 128], rad: 3 },
    { r: [408, 270, 421, 316], rad: 3 },
    { r: [38.5, 16, 42, 44], rad: 1.7 },
    { r: [225.5, 16, 229, 44], rad: 1.7 },
  ],
  cuts: [
    { pts: [[53.7, 78.2], [70.8, 61.1], [176.2, 61.1], [195.8, 75.4], [250, 75.4], [253, 78.4], [253, 210.7], [250, 213.7], [56.7, 213.7], [53.7, 210.7]] },
    { pts: [[60, 37.2], [115.5, 37.2], [119, 47.9], [56.5, 47.9]] },
    { pts: [[162, 37.2], [217, 37.2], [220.5, 47.9], [158.5, 47.9]] },
  ],
  tiesV: [
    ...[112, 206.6, 301].flatMap((y): [number, number, number][] => [[274.3, y, 17], [321.5, y, 17]]),
    [365.5, 206.6, 17], [365.5, 301, 17], [43, 106, 17], [43, 182.3, 17], [43, 291.4, 17],
  ],
  tiesU: [[65.5, 349.2, 17], [154.7, 349.2, 17], [244, 349.2, 17]],
  screws: [239.4, 316].flatMap((y) => [78.7, 139.7, 168, 230.8].map((x): Pt => [x, y])),
  taps: [[353, 64.7], [360.8, 102], [383.7, 125.3], [354.7, 145], [353, 220.8], [353, 349.9], [222.6, 64.7], [196, 266], [217, 266], [217, 286]],
  press: [
    [[56, 224.4], [250, 224.4], [253, 227.4], [253, 337.3], [250, 340.3], [56, 340.3], [53, 337.3], [53, 227.4]],
    [[277, 54], [325, 54], [328, 57], [328, 351], [271, 351], [265, 345], [265, 63], [270, 60]],
    [189.4, 259.3, 223.7, 293.9],
    [[236, 14], [236, 40], [242, 46], [404, 46], [404, 14]],
  ],
};
export const P20C_TRAY = TRAY;

/** A rectangle given from the back, on either side panel. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

const p20c = (solid: boolean): CaseStyle => ({
  front1: FRONT,
  trayEnd: 426,
  paleFilter: 1,
  back: {
    slots: 7,
    vent: { k: 'hex', p: 6.9, open: 0.6 },
    ventPts: [[104.6, 63], [185, 63], [185, 88], [193, 92], [193, 156], [185, 160], [185, 186], [104.6, 186], [104.6, 160], [92.5, 156], [92.5, 92], [104.6, 88]],
    covers: { k: 'round', p: 4.6, open: 0.4 },
    slotW: 103,
    cuts: [92.2, 196.8].flatMap((z) => [[58.5, 80], [168, 191]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.3 }))),
    screws: [],
  },
  tray: { bottom: LID - 2 },
  shroud: {
    top: [
      { r: [36, 60, 268, 182], p: { k: 'hex', p: 8.6, open: 0.55 }, rad: 3 },
      ...[52, 122, 192].map((x) => ({ r: [x, 33, x + 50, 53] as Rect, rad: 5, rim: 4 })),
      { r: [285, 160, 343, 186], rad: 4 },
      { r: [364, 32, LID_END - 1, 108], rad: 2 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const deep = FRONT - D;
    const metal = o.white ? m.shell : k.paint('#5d6065', { metalness: 0.6, roughness: 0.38 });
    // The slanted corner: the frame's pillar, and below the gap's turn the front panel's own edge with the name down it.
    const [a, b] = SLANT;
    const face = k.corner(a, b);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.plate(face, [[0, 0], [len - 1.5, 0], [len - 1.5, TURN[0] - 2], [10.5, TURN[1] - 2], [10.5, FLOOR], [0, FLOOR]], -1.6, 0, m.shell);
    k.plate(face, [[len + 1, TURN[0]], [len + 1, FLOOR - 3], [13.5, FLOOR - 3], [13.5, TURN[1]]], -1.6, 0.6, metal);
    k.plate('front', [20.2, TURN[0], PANEL[0] - 0.4, FLOOR - 3], -1.6, -0.1, metal);
    k.text(face, 'Antec', 22, 363, 8, 0.7, { weight: 500, spacing: 0.06, turn: -Math.PI / 2, color: k.shade(o.white ? -0.25 : -0.5, metal) });
    k.box('side', [FRONT, 0, a[0], FLOOR], -1.8, -0.4, m.shell);
    // The gap, with the strip standing in it.
    k.box('front', [18, 1, 26, FLOOR - 3], -9, -7.5, m.dark);
    k.box('front', [20.6, 9.5, 23.4, 312], -7.5, -2.4, o.white ? m.dark : k.paint('#b8934a', { metalness: 0.7, roughness: 0.35 }));
    // The far edge, rounded back to the side.
    k.plate(k.corner([D - 2, 209], [442, W - 0.5]), [0, 0, Math.hypot(D - 444, W - 209.5), FLOOR], -1.6, 0, m.shell);
    k.box('far', [D - 442, 0, D - FRONT, FLOOR], -1.8, -0.4, m.shell);
    // The panel, its holes and the filter behind them.
    k.plate('front', [PANEL[0], 3, PANEL[1], FLOOR - 3], -1.6, 0, m.shell, [{ r: GRILLE }], 0.6);
    k.mesh('front', GRILLE, -0.8, { k: 'half', p: 10.357, open: 0.62, lean: 1, at: [GRILLE[0], GRILLE[1]] });
    k.mesh('front', [PANEL[0] + 8, 10, PANEL[1] - 8, FLOOR - 10], -5, { k: 'square', p: 1.6, open: 0.55 }, [], 0, m.dark);
    // The steel the fans are screwed on from the front: two rails full of slots either side of one tall opening.
    const slots: Hole[] = [];
    for (const u of [47.5, 57.5, 162.5, 172.5]) for (let y = 30; y < 440; y += 45) slots.push({ r: [u - 2, y, u + 2, y + 34], rad: 2 });
    k.plate('front', [3, 3, W - 3, FLOOR - 3], deep + 1, deep + 2.4, m.inner, [{ r: [66, 26, 154, 454], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const r: Rect = [29, 61.4, 415, 205];
    k.plate('top', [BACK, 0, FRONT, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
    k.plate('top', [[FRONT + 0.6, 0.4], [442, 0.4], [D - 2, W - 209], [D - 2, W - SLANT[1][1]], [SLANT[0][0], W - 0.4], [FRONT + 0.6, W - 0.4]], -2, 0, m.shell);
    k.box('top', [D - 3, W - PANEL[1], D - 0.2, W - PANEL[0]], -4.6, -3, m.shell);
    // The magnetic filter lies sunk in the roof, over steel with six-sided holes and slots for the fans.
    k.plate('top', r, -2.2, -1, o.white ? m.shell : m.dark, [{ r: [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], rad: 2 }], 3);
    const net: Rect = [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4];
    k.mesh('top', net, -1.6, { k: 'square', p: 1.6, open: 0.55 }, [], 2, o.white ? m.inner : m.dark);
    const hex: Rect = [33, 97, 411, 172];
    const slots: Hole[] = [];
    for (const v of [72, 80, 88, 180, 188]) for (let x = 35; x < 400; x += 48) slots.push({ r: [x, v - 2, x + 40, v + 2], rad: 2 });
    k.plate('top', [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4], -5.4, -4.2, m.inner, [{ r: hex }, ...slots]);
    k.mesh('top', hex, -4.8, { k: 'hex', p: 8.4, open: 0.6 }, [], 0, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Everything to press and plug in, along the far edge.
    const z = 18.8;
    ports(k, 'top', 'u', z, [['c', 267], ['usb', 300], ['jack', 317], ['jack', 331], ['usb', 348]]);
    for (const s of [-4.4, 4.4]) k.disc('top', 367, z + s, 1.3, 0, 0.3, m.logo);
    for (const [x, s] of [[380, 8], [401, 16]] as Pt[]) {
      k.plate('top', [x - s / 2, z - s / 2, x + s / 2, z + s / 2], 0, 0.3, m.dark, [], 1.2);
      k.plate('top', [x - s / 2 + 0.6, z - s / 2 + 0.6, x + s / 2 - 0.6, z + s / 2 - 0.6], 0.3, 1.1, m.shell, [], 0.8);
    }
    k.ring('top', 401, 8.2, 1.5, 0.3, 0.1, m.logo);
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = FLOOR - k.floor;
    const f: Rect = [30, 44, 182, 178];
    k.plate('bottom', [[BACK, 0.4], [442, 0.4], [D - 4, W - 206], [D - 4, W - 20], [SLANT[0][0], W - 0.4], [BACK, W - 0.4]], d - 1.6, d, m.shell, [
      { r: f, rad: 2 },
      // Where the drive cage hooks in, at either of two places.
      ...[228.5, 248, 346.5, 366].flatMap((x) => [[67.6, 86], [141, 159]].map(([a, b]): Hole => ({ r: [x - 3, a!, x + 3, b!], rad: 0.8 }))),
    ]);
    k.mesh('bottom', f, d - 0.8, { k: 'hex', p: 8.6, open: 0.55 }, [], 2);
    for (const x of [228.5, 248, 346.5, 366]) screw(k, 'bottom', x, 110, d, 2);
    line(k, 'bottom', box([197, 38, 392, 180]), d, 1);
    // The filter slides out at the back; bars cross its mesh in slanting lines.
    k.plate('bottom', [BACK + 1, 38, 193, 184], d, d + 2.6, m.dark, [{ r: f, rad: 2 }], 3);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    const at = (px: number, py: number): Pt => [464 - (py - 45) / 2.22, (1988 - px) / 2.22];
    for (const run of [[[1685, 676], [1745, 720], [1805, 676]], [[1592, 740], [1640, 775], [1745, 720], [1850, 775], [1896, 740]], [[1592, 925], [1745, 845], [1896, 925]], [[1592, 885], [1745, 965], [1896, 885]]] as Pt[][]) {
      run.slice(1).forEach((p, i) => bar(k, 'bottom', at(...run[i]!), at(...p), 2.4, d + 1.2, d + 2.6, m.dark));
    }
    // Four feet at the corners, cut slanting on their inner ends.
    const tall = k.H - FLOOR;
    for (const [x0, x1, a, b] of [[BACK, 72, BACK + 0.5, 62], [369, 428, 380, 427]] as const) for (const [z0, z1] of [[0.6, 23], [W - 23, W - 0.6]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [a, z0 + 0.5, b, z1 - 0.5], d, d + tall - 1.5, m.shell);
      k.box('bottom', [a + 8, z0 + 4, b - 6, z1 - 4], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      if (solid) k.plate('side', [BACK, 0.4, FRONT - 0.6, FLOOR], -2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [BACK, 0.4, FRONT - 0.6, FLOOR], -4, 0, [19, 21, 20, 22], 1, o.white ? m.shell : m.frit);
    }
    k.plate('far', on(k, 'far', [BACK, 0.4, FRONT - 0.6, FLOOR]), -2, 0, m.shell, [], 1);
    sideFrame(k, FRONT - 1, [31, 14.5, 410, 452], 4, 2);
    k.plate('far', on(k, 'far', [BACK, 2, FRONT - 1, FLOOR - 1]), -6, -4.6, m.inner, [{ r: on(k, 'far', [31, 14.5, 410, 452]), rad: 4 }]);
    for (const f of ['side', 'far'] as const) for (const [x, y] of [[24, 9], [419, 9], [24, 458], [419, 458]] as Pt[]) screw(k, f, on(k, f, [x, y, x, y])[0], y, -4.6, 2.2);
  },
  inside(k, _L, o) {
    const { W, m } = k;
    // The slits in the grommets' rubber: a zigzag down the middle with a short bar at each turn.
    for (const [[a, b, c, e], both] of GROMMETS) {
      const x = (a + c) / 2;
      const h = e - b - 16;
      const pts = [[-3, 0], [4.5, 0.2], [-6, 0.5], [4, 0.77], [-4.5, 1]].map(([s, t]): Pt => [x + s!, b + 8 + h * t!]);
      pts.slice(1).forEach((p, i) => bar(k, 'tray', pts[i]!, p, 1.1, 0.6, 0.8, m.dark));
      pts.slice(1, 4).forEach(([u, v], i) => k.box('tray', i % 2 ? [u - 4, v - 0.5, u, v + 0.5] : [u, v - 0.5, u + 5, v + 0.5], 0.6, 0.8, m.dark));
      for (const v of both ? [b + 8, e - 8] : [b + 8]) k.box('tray', [x - 7, v - 0.5, x + 7, v + 0.5], 0.6, 0.8, m.dark);
    }
    // The card's holder on its slot: a bent plate with two thumbscrews on the other side of the tray.
    k.plate('tray', [335, 266, 352, 294], 0, 1.6, m.inner, [], 1.5);
    k.box('tray', [335, 266, 352, 268], 1.6, 14, m.inner);
    k.disc('tray', 343.3, 276, 2.4, 1.6, 2.6, m.metal);
    for (const y of [274, 286]) k.disc('tray', 343.3, y, 4.2, -9, -1.6, m.metal);
    // Behind the tray: the ports' board up at the front, and the straps with the name on them.
    k.box('tray', [282, 14, 357, 24], -14, -4, k.paint('#17191c', { roughness: 0.6 }));
    const strap = o.white ? k.paint('#d4d5d4', { roughness: 0.9 }) : k.paint('#26282b', { roughness: 0.9 });
    for (const y of [112, 206.6, 301]) {
      k.plate('tray', [272, y - 6, 324, y + 6], -12, -10.6, strap, [], 1);
      k.text('tray', 'Antec', 298, y, 5, -12.1, { weight: 600, color: '#c9a04c' });
    }
    // The lip along the tray's foot with its screws, and the cover's side running on to the front.
    for (const x of [63, 167.2, 277.2, 381.5]) screw(k, 'tray', x, 361, 0, 2);
    k.box('side', [LID_END - 1, LID, SIDE_END, FLOOR - 2], -6.2, -5, m.shell);
    // The drive cage low in the front, open at both ends, a tray in each of its two bays.
    const [x0, x1, y0, y1] = [226, 348, 410, 463];
    for (const y of [y0, 436, y1 - 1.2]) k.plate('top', [x0, 40, x1, 175], -y - 1.2, -y, m.inner, [{ r: [x0 + 16, 60, x0 + 50, 155], rad: 2 }, { r: [x1 - 50, 60, x1 - 16, 155], rad: 2 }]);
    for (const x of [x0, x1 - 1.2]) k.box('far', on(k, 'far', [x, y0, x + 1.2, y1]), -175, -40, m.inner);
    for (const y of [416, 441]) k.box('far', on(k, 'far', [x0 + 6, y, x1 - 6, y + 17]), -41, -38, m.dark);
    // The back: the pocket beside the slots, the grips either side, the frame the power supply is screwed to, and the screws.
    line(k, 'back', [[W - 14, 210], [165, 210], [161, 214], [161, 364], [165, 368], [W - 14, 368]], 0, 1, false);
    line(k, 'back', box([35, 53, 77, 214]), 0, 0.8);
    for (const z of [5, W - 14]) line(k, 'back', box([z, 185, z + 9, 284]), 0, 1);
    for (const z of [16, W - 16]) k.box('back', [z - 0.4, 2, z + 0.4, FLOOR - 2], 0, 0.3, k.paint(k.shade(-0.35)));
    line(k, 'back', [[16, 46], [W - 16, 46]], 0, 0.9, false);
    for (const [z, y] of [[55, 5], [165, 5], [19.5, 12], [82.3, 55], [21.3, 79], [21.3, 199], [21.3, 324], [145, 228.5], [145, 340], [83.7, 363], [49.6, 370], [130, 370], [200.4, 384], [200.4, 438]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
    for (const z of [9.2, W - 9.2]) for (const y of [29, 439.5]) (screw(k, 'back', z, y, 0, 4), y > 100 && thumb(k, 'back', z, y, 12));
    for (const z of [25.5, 194.5]) thumb(k, 'back', z, 420, 7);
  },
});

export const P20C = p20c(false);
export const P20CE = p20c(true);
