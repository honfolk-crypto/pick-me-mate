/**
 * MSI's MAG PANO 130R PZ: glass on the front and the main side over a base of slanting bars, three fans on a wall beside the
 * board, and a roof with the same bars round a plain raised strip. Read off MSI's straight-on pictures of the front, the
 * back, the roof, both sides and the far side open (their motherboard holes set the scale of the tray); sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The back panel; the body's underside; where the glass ends and the base starts on the main side. */
const BACK = 11;
const FLOOR = 476;
const GLASS = 405;
/** The roof's thickness, and the power supply cover's top and front end. */
const ROOF = 11;
const LID = 378;
const LID_END = 412;
/** The wall the side fans hang on, from the back, and the middles of the fans: across, then down. */
const WALL: Rect = [294, 12, 421, 472];
const FANS = [360, 77.5, 197.5, 317.5] as const;

/** The slanting bars with triangles between them, on the base and (running the other way) on the roof. */
const BASE: Pattern = { k: 'truss', p: 7.55, q: 8.8, side: 'v', lean: -1 };
const TOP: Pattern = { k: 'truss', p: 18.2, q: 11.5, side: 'u', lean: 1 };
const DOTS = (r: Rect): Pattern => ({ k: 'dots', p: 5.5, open: 0.34, at: [r[0], r[1]] });
const FINE: Pattern = { k: 'round', p: 2.7, open: 0.4 };

/** A perforated sheet with its bars laid over it a little higher. */
function truss(k: CaseKit, f: Face, pts: Pt[], d: number, p: Pattern, m: THREE.Material, back: THREE.Material) {
  k.mesh(f, pts, d, p, [], 0, m);
  k.mesh(f, pts, d + 0.4, { ...p, n: 1 }, [], 0, m);
  k.mesh(f, pts, d - 3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, back);
}

export const PANO130_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [66.7, 47.9, 121.3, 82.5], rad: 4 },
    { r: [144.6, 47.9, 188.8, 82.5], rad: 4 },
    { r: [199.9, 47.9, 250.2, 82.5], rad: 4 },
    { r: [52.8, 87.9, 216.3, 223.3], rad: 4 },
    { r: [47, 266, 63.5, 279.2], rad: 4 },
    { r: [28, 21.9, 47, 52.2], rad: 3 },
    { r: [43.1, 295, 189.6, 311.4], rad: 3 },
    { r: [253.5, 84.3, 275, 221], rad: 4 },
    { pts: [[201, 295], [247, 295], [253.5, 289], [253.5, 236.9], [275, 236.9], [275, 332.4], [253.5, 332.4], [253.5, 311.4], [201, 311.4]] },
    { r: [45.3, 351.7, 190.6, 372.3], rad: 3 },
    { r: [197.8, 350.2, 272, 372.3], rad: 3 },
    // Notches in the edge towards the fans.
    { r: [287, 33, 294, 53], rad: 0 },
    { r: [284.9, 118.2, 294, 182], rad: 0 },
    { r: [284.6, 236.9, 294, 323.2], rad: 0 },
  ],
  tiesV: [[39.6, 89.6, 20], [39.6, 209, 20], [39.6, 254, 20], [240.6, 97.5, 20], [240.6, 209.7, 20], [283.4, 97.5, 20], [283.4, 210, 20], [39.6, 331, 20], [240, 330.3, 20]],
  tiesU: [[102.4, 331.7, 20], [162, 331.7, 20]],
  screws: [[102.4, 33.3], [132, 28], [160.3, 32.2], [225, 28.3], [121, 277.2], [137.8, 277.2], [166.7, 277.2], [212.4, 277.2]],
  taps: [[281.7, 65.4], [39.9, 275.4], [193.8, 276], [193.8, 296], [41.4, 376], [194.2, 376], [280.3, 376]],
};

/** A rectangle given from the back, on either side panel. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

/** MSI's shield with a dragon in it, `h` mm tall. */
function shield(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material) {
  const at = ([a, b]: Pt): Pt => [u + a * h, v + b * h];
  const edge = ([[-0.48, -0.36], [0, -0.5], [0.48, -0.36], [0.44, 0.1], [0.27, 0.36], [0, 0.5], [-0.27, 0.36], [-0.44, 0.1]] as Pt[]).map(at);
  edge.forEach((p, i) => bar(k, f, p, edge[(i + 1) % edge.length]!, 0.7, d, d + 0.15, m));
  // The dragon: a head turned left over a curled body.
  const parts: Pt[][] = [
    [[-0.34, -0.12], [-0.12, -0.24], [0.04, -0.3], [0, -0.2], [0.12, -0.18], [0.02, -0.1], [-0.08, -0.08], [-0.2, -0.02]],
    [[0.1, -0.12], [0.26, -0.02], [0.31, 0.12], [0.24, 0.26], [0.08, 0.34], [-0.08, 0.3], [-0.18, 0.18], [-0.06, 0.23], [0.06, 0.24], [0.16, 0.16], [0.17, 0.05], [0.05, -0.05]],
    [[-0.16, 0.02], [-0.02, 0.0], [0.06, 0.1], [-0.04, 0.14], [-0.12, 0.1]],
  ];
  for (const p of parts) k.plate(f, p.map(at), d, d + 0.15, m);
}

export const PANO_130R: CaseStyle = {
  front1: 449,
  trayEnd: 294,
  paleFilter: 1,
  back: {
    slots: 7,
    rotates: 1,
    vent: { k: 'dots', p: 5.5, open: 0.36, at: [122.5, 74.5] },
    ventPts: [[122.5, 74.5], [204.8, 74.5], [204.8, 118.5], [221.5, 118.5], [221.5, 174], [204.8, 174], [204.8, 218.5], [122.5, 218.5], [122.5, 174], [106, 174], [106, 118.5], [122.5, 118.5]],
    covers: { k: 'round', p: 4.6, open: 0.42 },
    slotW: 103,
    areas: [{ r: [46.5, 31.5, 218, 56], p: DOTS([46.5, 31.5, 0, 0]) }, { r: [184, 236, 222, 368], p: DOTS([184, 236, 0, 0]) }],
    cuts: [109.9, 216.8].flatMap((z) => [[74, 111], [181.5, 216]].map(([a, b]): Hole => ({ r: [z - 2.2, a!, z + 2.2, b!], rad: 2.1 }))),
    screws: [],
    from: ROOF,
  },
  tray: { bottom: LID - 1 },
  shroud: {
    top: [
      { r: [24, 66, 408, 204], p: { k: 'round', p: 6, open: 0.36 }, rad: 2 },
      { r: [60.6, 47, 119, 61], rad: 3 },
      { r: [186, 47, 245, 61], rad: 3 },
    ],
    side: [],
    bevel: [20, 22],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The front glass, its lower edge falling away from the main side, printed round its edge.
    const glass: Pt[] = [[1, ROOF], [226, ROOF], [227.5, 13], [227.5, 449], [224, 451.5], [24, 412], [1, 410]];
    k.plate('front', glass, -4, 0, m.glass);
    const frit = o.white ? m.shell : m.frit;
    k.plate('front', glass, -4.5, -4.1, frit, [{ pts: [[4.8, 35], [206.7, 35], [206.7, 419.5], [4.8, 389.5]] }]);
    k.box('front', [227.8, ROOF, W, FLOOR], -8, -0.6, m.shell);
    // The base under it, leaning back towards the floor.
    const y0 = 405.6;
    const f = k.slope([D, y0], [D - 9, FLOOR]);
    const stretch = Math.hypot(9, FLOOR - y0) / (FLOOR - y0);
    const on2 = (list: Pt[]): Pt[] => list.map(([u, y]) => [u, (y - y0) * stretch]);
    const holes = on2([[26.5, 424], [44.6, 425.5], [198, 451], [218.5, 458.5], [204.5, 474], [10.6, 474], [10.6, 440]]);
    k.plate(f, on2([[0.2, 410.8], [24, 412.6], [224.5, 452.2], [234.6, 452.2], [234.6, FLOOR], [0.2, FLOOR]]), -2, 0, m.shell, [{ pts: holes }]);
    truss(k, f, holes, -0.9, BASE, m.shell, m.dark);
    // Solid breaks across the pattern near both ends.
    for (const [a, b] of [[[34, 474], [59, 446]], [[186, 474], [206, 455]]] as [Pt, Pt][]) {
      const [p, q] = on2([a, b]);
      bar(k, f, p!, q!, 5, -0.8, -0.05, m.shell);
    }
    // Inside, the wall between the side fans and the glass.
    k.box('tray', [WALL[2], ROOF, WALL[2] + 1.4, GLASS], -28, 0, m.inner);
    k.plate('tray', [WALL[2], ROOF + 1, D - 5, 430], -1.4, 0, m.inner);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    // The bars and triangles, from the main side over to the far edge in front of the raised strip.
    const grid: Pt[] = [[16.3, 60.5], [265, 60.5], [272.7, 56], [302, 6], [443, 6], [443, 219.8], [16.3, 219.8]];
    k.plate('top', [[BACK, 2], [D - 8, 2], [D - 2, 8], [D - 2, W - 8], [D - 8, W - 1], [BACK, W - 1]], -4, -2.6, m.shell, [{ pts: grid }]);
    truss(k, 'top', grid, -3.3, TOP, m.shell, o.white ? m.inner : m.dark);
    // The roof's edge, bevelled on the outside.
    for (const s of ['side', 'far'] as const) k.box(s, on(k, s, [BACK, 3.4, D - 4, ROOF - 0.6]), -3, -0.2, m.shell);
    k.box('front', [2, 4.6, W - 2, ROOF - 0.6], -5, -1.4, m.shell);
    // The plain strip along the far side, a little higher, with a row of slanting marks and MSI's gaming mark.
    const strip: Pt[] = [[BACK, 1], [292, 1], [270, 45], [262, 52], [BACK, 52]];
    k.plate('top', strip, -2.8, 0, m.shell, [], 2);
    const ink = k.paint(k.shade(o.white ? -0.22 : 0.3));
    for (let x = 22; x < 205; x += 8) bar(k, 'top', [x, 16.5], [x + 5, 24.5], 1, 0, 0.1, ink);
    const [cx, cz] = [241, 31];
    for (const run of [[[-14, -9], [-9, -13], [6, -13], [14, -4], [14, 9], [9, 13], [-6, 13], [-14, 4], [-14, -3]], [[-8, -5], [5, -5], [8, -2], [8, 6]], [[-8, -5], [-8, 3], [-4, 7], [3, 7]], [[-2, -5], [-2, 2], [2, 6]]] as Pt[][]) {
      run.slice(1).forEach((p, i) => bar(k, 'top', [cx + run[i]![0], cz + run[i]![1]], [cx + p[0], cz + p[1]], 1.2, 0, 0.1, ink));
    }
    // The steel under it: slots along the fans' screws.
    const slots: Hole[] = [];
    for (const v of [82.5, 92.5, 197.5, 207.5]) for (let x = 24; x < 410; x += 46) slots.push({ r: [x, v - 2, x + 38, v + 2], rad: 2 });
    k.plate('top', [BACK + 2, 40, D - 34, W - 6], -13, -11.8, m.inner, [{ r: [24, 100, 420, 190], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = FLOOR - k.floor;
    const f: Rect = [30, 50, 200, 200];
    k.plate('bottom', [BACK, 1, D - 10, W - 1], d - 1.6, d, m.shell, [{ r: f, rad: 2 }], 2);
    k.mesh('bottom', f, d - 0.8, { k: 'round', p: 6, open: 0.4 }, [], 2);
    // The filter slides out at the back.
    k.plate('bottom', [BACK + 1, 42, 210, 208], d, d + 2.4, m.dark, [{ r: f, rad: 3 }], 3);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    k.box('bottom', [114, 43, 116, 207], d + 1.2, d + 2.4, m.dark);
    const tall = k.H - FLOOR;
    for (const [x0, x1, a, b] of [[14, 100.6, 24, 92.6], [361.6, 450, 370, 442]] as const) for (const [z0, z1] of [[2, 31], [W - 31, W - 2]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [a, z0 + 1, b, z1 - 1], d, d + tall - 1.5, m.shell);
      k.box('bottom', [a + 5, z0 + 4, b - 5, z1 - 4], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [BACK + 1, ROOF, D - 1, GLASS - 0.6], -4, 0, [25, 23.5, 0.5, 21], 0.8, o.white ? m.shell : m.frit);
    // The base on the main side: bars at both ends, and a plain part between with the ports.
    const holes: Pt[][] = [[[17, 443], [46, 415], [282, 415], [221, 473.5], [17, 473.5]], [[382, 473.5], [444.5, 421], [444.5, 440], [416, 473.5]]];
    k.plate('side', [[BACK, GLASS], [D - 0.4, GLASS], [D - 9.4, FLOOR], [BACK, FLOOR]], -2, 0, m.shell, holes.map((pts): Hole => ({ pts })));
    for (const pts of holes) truss(k, 'side', pts, -0.9, BASE, m.shell, m.dark);
    const y = 437.4;
    ports(k, 'side', 'u', y, [['usb', 284.7], ['usb', 308.3], ['c', 329.8], ['jack', 345.3]]);
    k.disc('side', 359.7, y, 3.9, 0, 0.3, m.dark);
    k.disc('side', 359.7, y, 3.4, 0.3, 0.9, m.shell);
    k.plate('side', [370.8, y - 3.7, 386, y + 3.7], 0, 0.3, m.dark, [], 3.6);
    k.plate('side', [371.4, y - 3.1, 385.4, y + 3.1], 0.3, 0.9, m.shell, [], 3);
    k.disc('side', 378.4, y, 0.5, 0.9, 1, m.logo);
    const ink = { weight: 600, color: k.shade(o.white ? -0.6 : 1.1) };
    k.text('side', 'RESET', 359.7, 444, 1.9, 0.1, ink);
    k.text('side', 'POWER', 378.6, 444, 2.2, 0.1, ink);
    // The lines pressed into the plain part.
    line(k, 'side', [[276, 429], [306, 429], [310, 425], [326, 425], [330, 429], [412, 429], [427, 416], [427, 411], [398, 411], [394, 415], [348, 415], [342, 410], [292, 410], [280, 420]], 0, 0.8, false);
    line(k, 'side', [[395, 448], [330, 448], [327, 450], [256, 450], [232, 471], [298, 471], [302, 474], [370, 474], [374, 470], [374, 462], [386, 451]], 0, 0.8, false);
    // The far panel, in fine holes over and under a plain band.
    const areas: Rect[] = [[37, 28.8, 425, 390], [37, 409, 425, 468.5]];
    k.plate('far', [D - 449, ROOF, D - BACK, FLOOR], -1.8, 0, m.shell, areas.map((r): Hole => ({ r: on(k, 'far', r) })), 1);
    for (const r of areas) k.mesh('far', on(k, 'far', r), -0.9, FINE);
    k.plate('far', [[0.4, ROOF], [D - 449.6, ROOF], [D - 449.6, FLOOR], [9.4, FLOOR], [0.4, 406]], -1.8, 0, m.shell);
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The wall the side fans hang on, set back behind the tray: open but for its rails, with a grid of holes low down.
    const [cx, ...ys] = FANS;
    const wide: Rect = [317.7, 28, 401.5, 382];
    const grid: Rect = [317.7, 395, 317.7 + 5.5 * 15, 395 + 5.5 * 11];
    const slots: Hole[] = [];
    for (const x of [cx - 52.5, cx + 52.5]) for (const y of ys) slots.push({ r: [x - 2.2, y - 48, x + 2.2, y + 22], rad: 2.1 }, { r: [x - 2.2, y + 28, x + 2.2, y + 45], rad: 2.1 });
    k.plate('tray', WALL, -28.4, -27, m.inner, [{ r: wide, rad: 4 }, { r: grid }, ...slots], 1);
    k.mesh('tray', grid, -27.7, { k: 'dots', p: 5.5, open: 0.34, at: [grid[0], grid[1]] }, [], 0, m.inner);
    k.box('tray', [WALL[0] - 1.4, WALL[1], WALL[0], LID], -28, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // The frame behind the far panel.
    k.plate('far', [D - 449, ROOF + 1, D - BACK, FLOOR - 1], -5, -3.6, m.inner, [{ r: on(k, 'far', [28, 28, 430, 466]), rad: 5 }]);
    // The cover's front falls away towards the glass, with MSI's shield on it.
    const [nx, ny] = [D - 12, 424];
    k.quad([[LID_END, LID, 44], [LID_END, LID, W - 26], [nx, ny, W - 6], [nx, ny, 44]], m.inner);
    k.quad([[LID_END, LID, W - 26], [LID_END, LID + 22, W - 6], [nx, ny, W - 6]].concat([[nx, ny, W - 6]]) as [number, number, number][], m.inner);
    shield(k, k.slope([LID_END, LID], [nx, ny]), W - 72, 24, 25, 0.3, k.paint(o.white ? '#f4f5f6' : '#6a6d73'));
    // Straps behind the tray with the name on them.
    const strap = o.white ? k.paint('#c9cbce', { roughness: 0.9 }) : k.paint('#222326', { roughness: 0.9 });
    for (const y of [97.5, 209.8]) {
      k.plate('tray', [233, y - 6, 291, y + 6], -14, -12.6, strap, [], 1);
      k.text('tray', 'msi', 262, y, 5, -14.1, { weight: 800, color: o.white ? '#4a4d52' : '#c9ccd2' });
    }
    // The back: a tab to lift the roof by, thumbscrews either side, folds round the fan and the power supply, and the screws.
    k.taper('back', [68, 13, 165, 25], [71, 14, 162, 25], 0, 5, m.shell);
    for (const z of [30, W - 31]) (thumb(k, 'back', z, 21.5, 11), k.box('back', [z - 7, 17, z + 7, 26], 0, 0.6, m.shell));
    line(k, 'back', box([44.5, 29.5, 220, 58]), 0, 0.9);
    line(k, 'back', box([46, 62.5, 95.5, 228]), 0, 0.9);
    line(k, 'back', box([181.5, 233.5, 224, 371]), 0, 0.9);
    for (const z of [109.9, 216.8]) for (const y of [92.5, 199]) line(k, 'back', box([z - 6, y - 21.5, z + 6, y + 21.5]), 0, 0.8);
    line(k, 'back', box([45, 379, 218, 468]), 0, 1);
    for (const [z, y] of [[39, 65.5], [39, 219.4], [45.8, 237.2], [174.6, 237.2], [99.8, 224.2], [45.8, 364.5], [173.7, 364.5], [51.2, 374], [192.5, 374], [100, 54.5]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
    for (const y of [220, 365]) k.box('back', [22.5, y - 8.5, 27.5, y + 8.5], 0, 0.8, m.dark);
  },
};

/** The PANO 110R: the back panel; the body's underside; where the glass ends and the base starts; the power supply cover. */
const B1 = 4;
const F1 = 466;
const G1 = 370.6;
const L1 = 370;
/** Round holes in the base and the far panel. */
const PERF: Pattern = { k: 'round', p: 3.2, open: 0.36 };
const COMB: Pattern = { k: 'hex', p: 6.4, open: 0.62 };

export const PANO110_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [36.5, 21, 66, 41], rad: 3 },
    { r: [219, 24, 246, 44], rad: 3 },
    { r: [50.6, 54, 101, 76.5], rad: 4 },
    { r: [125, 54, 171, 76.5], rad: 4 },
    { r: [182.5, 54, 234, 76.5], rad: 4 },
    { r: [35, 88, 201, 207], rad: 5 },
    { r: [42, 239, 167.6, 277], rad: 4 },
    { r: [25, 286, 226, 307], rad: 3 },
    { r: [25, 339, 177, 361], rad: 3 },
    { r: [184, 339, 229, 361], rad: 3 },
    { r: [237, 84, 254, 178], rad: 4 },
    { r: [237, 188, 254, 216], rad: 4 },
    { r: [237, 232, 254, 247], rad: 3 },
    { r: [237, 257, 254, 338], rad: 4 },
    { r: [193.5, 249, 195.5, 264], rad: 0.9 },
    { r: [198, 249, 200, 264], rad: 0.9 },
  ],
  tiesV: [[29, 100, 18], [29, 190, 18], [231, 100, 18], [231, 262, 18]],
  tiesU: [[60, 321, 20], [140, 321, 20]],
  screws: [[95, 30], [200, 33], [57, 226], [145, 226]],
  taps: [[30, 47], [212, 47], [215, 320], [30, 366], [180, 366], [240, 366]],
};

export const PANO_110R: CaseStyle = {
  front1: 400,
  trayEnd: 262,
  paleFilter: 1,
  back: {
    slots: 7,
    vent: COMB,
    ventPts: [[110.3, 61.4], [195.8, 61.4], [195.8, 90], [206.8, 97.2], [206.8, 163.7], [195.8, 171], [195.8, 197], [110.3, 197], [110.3, 171], [98.9, 163.7], [98.9, 97.2], [110.3, 90]],
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    slotW: 100,
    cuts: [100.8, 205.6].flatMap((z) => [[63.3, 87], [172, 195.4]].map(([a, b]): Hole => ({ r: [z - 2.2, a!, z + 2.2, b!], rad: 2.1 }))),
    screws: [],
    from: 3,
  },
  tray: { bottom: L1 - 1 },
  shroud: {
    top: [
      { r: [20, 62, 250, 206], p: { k: 'round', p: 6, open: 0.36 }, rad: 2 },
      { r: [262, 62, 396, 206], p: { k: 'round', p: 6, open: 0.36 }, rad: 2 },
      { r: [60, 43, 118, 56], rad: 3 },
      { r: [180, 43, 238, 56], rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // One sheet of glass right across, printed along the top, the foot and the fans' side.
    const frit = o.white ? m.shell : m.frit;
    k.plate('front', [0.6, 3, W - 0.8, G1 - 0.4], -4, 0, m.glass, [], 0.8);
    k.plate('front', [0.6, 3, W - 0.8, G1 - 0.4], -4.5, -4.1, frit, [{ r: [2.8, 21.5, 183, 351] }], 0.8);
    // The base under it: plain above, holes right across below, and MSI's shield.
    const holes: Rect = [2.4, 414, W - 2.4, 453.5];
    k.plate('front', [0.6, G1 + 0.6, W - 0.6, F1 - 2], -2, 0, m.shell, [{ r: holes }], 0.8);
    k.mesh('front', holes, -1, PERF);
    shield(k, 'front', 31.2, 392, 24, 0, k.paint(o.white ? '#a9adb2' : '#e6e8ea'));
    // The strip of light along its foot, round to the main side.
    k.box('front', [0.4, F1 - 2, W - 0.4, F1 + 1], -4, 0.4, o.light());
    k.box('side', [1, F1 - 2, D - 0.4, F1 + 1], -4, 0.4, o.light());
    // Inside, the post between the side fans and the glass, with two columns of slots in it.
    const post: Hole[] = [];
    for (const x of [381.5, 391.5]) for (let y = 14; y < 340; y += 29.5) post.push({ r: [x - 2.2, y, x + 2.2, y + 25], rad: 2.1 });
    k.plate('tray', [375, 4, 401, L1 - 4], -28.4, -27, m.inner, post);
    k.box('tray', [401, 4, 402.4, G1], -28.4, 0, m.inner);
    k.plate('tray', [401, 4, D - 5, G1 + 8], -1.4, 0, m.inner);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    // The steel roof, in hexagons nearly to its edges, slots pressed for the fans' screws; the filter lies over it.
    const area: Rect = [18, 12, D - 14, W - 14];
    k.plate('top', [0.5, 0.5, D - 0.5, W - 0.5], -4, -2.6, m.shell, [{ r: area, rad: 3 }], 1);
    const screws: Hole[] = [];
    for (const v of [85.5, 95.5, 190.5, 200.5]) for (let x = 26; x < 370; x += 62) screws.push({ r: [x, v - 2, x + 48, v + 2], rad: 2 });
    k.mesh('top', area, -3.3, COMB, screws, 3);
    k.plate('top', [0, 0, D, W], -2.4, 0, m.shell, [{ r: [16, 10, D - 12, W - 12], rad: 4 }], 1);
    k.mesh('top', [16, 10, D - 12, W - 12], -1.2, { k: 'square', p: 1.6, open: 0.24 }, [], 4, o.white ? m.shell : m.dark);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = F1 - k.floor;
    const f: Rect = [22, 45, 192, 200];
    k.plate('bottom', [B1, 1, D - 6, W - 1], d - 1.6, d, m.shell, [{ r: f, rad: 2 }], 2);
    k.mesh('bottom', f, d - 0.8, { k: 'round', p: 6, open: 0.4 }, [], 2);
    k.plate('bottom', [B1 + 1, 38, 200, 207], d, d + 2.4, m.dark, [{ r: f, rad: 3 }], 3);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // A skirt round the front and both sides, deeper where it makes the feet.
    const skirt: Pt[] = [[0.6, F1 + 1], [D - 0.6, F1 + 1], [D - 1.5, 475.5], [D - 13, 485], [362, 485], [348, 476], [71, 476], [52, 485], [5, 485], [0.6, 476]];
    for (const s of ['side', 'far'] as const) k.plate(s, s === 'side' ? skirt : skirt.map(([u, v]): Pt => [D - u, v]), -30, -0.6, m.shell);
    k.box('front', [30, F1 + 1, W - 30, 476], -12, -0.6, m.shell);
    for (const s of ['side', 'far'] as const) for (const [a, b] of [[10, 48], [366, 402]] as const) k.box(s, [s === 'side' ? a : D - b, 484.6, s === 'side' ? b : D - a, 485.6], -26, -5, m.rubber);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [1, 3, D - 0.6, G1 - 0.4], -4, 0, [18, 18.5, 0.5, 20.5], 0.8, o.white ? m.shell : m.frit);
    // The base: a strip of holes along its foot and the ports on a plate let into the plain part.
    const holes: Rect = [5, 414, D - 4, 453.5];
    const plate: Rect = [237, 383.5, 400, 403.5];
    k.plate('side', [1, G1 + 0.6, D - 0.6, F1 - 2], -2, 0, m.shell, [{ r: holes }, { r: plate, rad: 2.5 }], 0.8);
    k.mesh('side', holes, -1, PERF);
    k.plate('side', [plate[0] + 0.5, plate[1] + 0.5, plate[2] - 0.5, plate[3] - 0.5], -2, -0.3, m.shell, [], 2.2);
    const y = 392.6;
    ports(k, 'side', 'u', y, [['c', 257.4], ['usb', 282.6], ['usb', 310.8], ['jack', 330]]);
    const led: Pt[] = [[344.6, y - 4.2], [352, y - 4.2], [356.4, y + 4.2], [349, y + 4.2]];
    const power: Pt[] = [[363.5, y - 4.2], [391.5, y - 4.2], [391.5, y + 4.2], [367.5, y + 4.2]];
    for (const p of [led, power]) (k.plate('side', p, -0.3, 0.5, m.shell), line(k, 'side', p, -0.3, 0.8, true));
    k.disc('side', 378.5, y, 0.7, 0.5, 0.6, m.logo);
    const ink = { weight: 600, color: k.shade(o.white ? -0.5 : 1.1) };
    k.text('side', 'LED', 350.5, y + 7.4, 2.4, -0.2, ink);
    k.text('side', 'POWER', 379, y + 7.4, 2.4, -0.2, ink);
    // The steel behind it, with two openings into the power supply's room.
    k.plate('side', [B1 + 1, G1 + 2, D - 6, F1 - 2], -13, -11.6, m.inner, [{ r: [47, 385, 138, 452], rad: 3 }, { r: [146, 385, 235, 452], rad: 3 }]);
    // The far panel: holes down the front beside the fans and right along the foot, plain between.
    const lie: Pt[] = [[273, 16], [408, 16], [408, 454], [8, 454], [8, 376], [273, 376]];
    const far = lie.map(([u, v]): Pt => [D - u, v]);
    k.plate('far', [0.6, 3, D - 1, F1 - 1], -1.8, 0, m.shell, [{ pts: far }], 0.8);
    k.mesh('far', far, -0.9, { k: 'round', p: 3.4, open: 0.4 });
  },
  inside(k, _L, o) {
    const { D, m } = k;
    // The wall the side fans hang on: open behind them between rails with slots for the screws.
    const [cx, ...ys] = [326, 63.5, 183.5, 303.5] as const;
    const slots: Hole[] = [];
    for (const x of [cx - 52.5, cx + 45]) for (const y of ys) slots.push({ r: [x - 2.2, y - 48, x + 2.2, y + 14], rad: 2.1 }, { r: [x - 2.2, y + 22, x + 2.2, y + 48], rad: 2.1 });
    k.plate('tray', [264, 4, 374, L1 - 4], -28.4, -27, m.inner, [{ r: [283, 16.5, 366, 355.4], rad: 4 }, ...slots], 1);
    k.box('tray', [262.6, 4, 264, L1], -28.4, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    k.plate('far', [2, 4, D - B1, F1 - 1], -5, -3.6, m.inner, [{ r: [18, 17, D - 26, 452], rad: 5 }]);
    // Two drive plates behind the tray, seen through its openings.
    for (const [a, b] of [[28, 105.5], [109, 182]] as const) {
      const [p, q] = a === 28 ? [42, 91.5] : [123, 167.6];
      k.plate('tray', [a, 229, b, 330], -9, -7.6, m.inner, [{ r: [p, 239, q, 277], rad: 4 }, { r: [p, 286, q, 307], rad: 4 }], 3);
    }
    // Straps behind the tray with the name on them.
    const strap = o.white ? k.paint('#c9cbce', { roughness: 0.9 }) : k.paint('#222326', { roughness: 0.9 });
    for (const y of [183, 252]) k.plate('tray', [231, y - 6, 260, y + 6], -14, -12.6, strap, [], 1);
    // The back: the badge, folds round the openings, the plate that locks the cards in, and the screws.
    k.plate('back', [155.9, 30.7, 204.3, 50.7], 0, 0.5, o.white ? m.shell : m.dark, [], 2);
    line(k, 'back', box([155.9, 30.7, 204.3, 50.7]), 0.5, 0.7);
    k.text('back', 'MAG', 180.1, 38, 9, 0.75, { weight: 900, color: o.white ? '#3a3c40' : '#ffffff' });
    k.text('back', 'MSI ARSENAL GAMING', 180.1, 46.6, 2.5, 0.75, { weight: 700, color: o.white ? '#3a3c40' : '#ffffff' });
    line(k, 'back', [[16.5, 454], [16.5, 29], [153, 29]], 0, 1, false);
    line(k, 'back', [[207, 29], [207, 204]], 0, 1, false);
    line(k, 'back', [[38, 207], [38, 54], [204, 54], [204, 58]], 0, 0.9, false);
    line(k, 'back', [[38, 221], [148, 221]], 0, 0.9, false);
    for (const z of [100.8, 205.6]) for (const y of [77.5, 181.5]) line(k, 'back', box([z - 5.2, y - 17, z + 5.2, y + 17]), 0, 0.8);
    k.plate('back', [[149.8, 214], [153.5, 209.6], [207.5, 209.6], [207.5, 227], [181, 227], [178, 230], [178, 346], [181, 349], [205, 349], [205, 366], [149.8, 366]], 0, 1, m.shell);
    k.box('back', [150.4, 212, 151.8, 366], 1, 9, m.shell);
    for (const y of [218.5, 358.5]) (k.plate('back', [183.7, y - 2, 201.8, y + 2], 1, 1.1, m.dark, [], 1.9), thumb(k, 'back', 179, y, 5));
    line(k, 'back', box([39, 377, 195, 462]), 0, 1);
    for (const [z, y] of [[31.4, 110], [31.4, 205], [55.5, 6], [169.8, 6], [31.4, 369.5], [123.9, 371.5], [204.3, 369.5], [38, 461.4], [204.3, 461.4]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};
