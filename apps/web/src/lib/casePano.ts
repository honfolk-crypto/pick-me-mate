/**
 * MSI's MAG PANO cases. The 130R PZ: glass on the front and the main side over a base of slanting bars, three fans on a wall beside the
 * board, and a roof with the same bars round a plain raised strip. Read off MSI's straight-on pictures of the front, the
 * back, the roof, both sides and the far side open (their motherboard holes set the scale of the tray); sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import { Matrix4, Vector3 } from 'three';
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
export function shield(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material) {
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
    for (const v of [82.5, 92.5, 197.5, 207.5]) for (let x = 24; x < 410; x += 46) slots.push({ r: [x, v - 2, Math.min(x + 38, 420), v + 2], rad: 2 });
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

/**
 * The PANO 100R: the back panel; the front corners on both sides and the point where the two front panes meet; the roof's
 * edge along both sides (its ridge, 63 mm in from the far side, is the top of the case); the underside of the body.
 */
const B2 = 15;
const EDGE = 466;
const TIP: Pt = [518.7, 63];
const EAVE = 24;
const RIDGE = 63;
const F2 = 460;
/** The step from the tray back to the wall the side fans hang on. */
const STEP = 296.7;
const SQUARES: Pattern = { k: 'square', p: 5.9, open: 0.42 };

/** A slope of the roof from (mm down, mm from the far side) to another point: u from the back, v down the slope. */
function roofSlope(k: CaseKit, [h0, z0]: Pt, [h1, z1]: Pt): THREE.Matrix4 {
  const n = Math.hypot(h1 - h0, z1 - z0);
  const [s, c] = [(h1 - h0) / n, (z1 - z0) / n];
  // Across the page: the depth of the case; up it: back towards the first point; out of it: the slope's own upright.
  return new Matrix4().makeBasis(new Vector3(1, 0, 0), new Vector3(0, s, -c), new Vector3(0, c, s)).setPosition(-k.D / 2, k.H / 2 - h0, z0 - k.W / 2);
}

export const PANO100_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [39.6, 43.4, 79.8, 62.6], rad: 3 },
    { r: [236.3, 43.4, 277, 62.6], rad: 3 },
    { r: [68, 76.6, 122.6, 112.5], rad: 4 },
    { r: [142.3, 76.6, 191.3, 112.5], rad: 4 },
    { r: [203, 76.6, 254, 107], rad: 4 },
    { r: [49.6, 117, 214.5, 252.4], rad: 4 },
    { r: [256, 109.4, 278.7, 248], rad: 4 },
    { pts: [[256, 265.5], [277, 265.5], [277, 361.7], [257, 361.7], [257, 344], [252, 339], [204.8, 339], [204.8, 322.3], [252, 322.3], [256, 318]] },
    { r: [47, 322.3, 194, 339], rad: 3 },
    { r: [50.5, 378, 194, 400], rad: 3 },
    { r: [200, 378, 275.7, 400], rad: 3 },
    { r: [57, 416.4, 121.8, 436], rad: 5 },
    { r: [210, 416.4, 273.5, 436], rad: 5 },
    { r: [51.4, 295, 66, 306], rad: 3 },
  ],
  tiesV: [[236, 131, 20], [236, 234, 20], [236, 294, 20], [236, 354, 20], [284.4, 86, 20], [284.4, 232.5, 20], [284.4, 413, 20]],
  tiesU: [[71, 361.7, 20], [165, 361.7, 20], [165, 429.5, 20]],
  screws: [[140, 44.7], [170, 44.7], [79, 270.8], [113, 270.8]],
  taps: [[31, 58], [31, 288], [284, 288]],
};

export const PANO_100R: CaseStyle = {
  front1: F2,
  trayEnd: STEP,
  paleFilter: 1,
  back: {
    slots: 8,
    rotates: 1,
    vent: SQUARES,
    ventPts: [[177, 86], [268, 86], [268, 135], [275.6, 135], [275.6, 192.6], [268, 192.6], [268, 238], [177, 238], [177, 192.6], [166, 192.6], [166, 135], [177, 135]],
    covers: SQUARES,
    slotW: 103,
    areas: [
      { r: [15, 47, 82, 71], p: SQUARES },
      { r: [106, 47, 278, 71], p: SQUARES },
      { r: [15, 280, 84, 404], p: SQUARES },
      { r: [238, 262, 272, 410], p: SQUARES },
    ],
    cuts: [168, 275].flatMap((z) => [[90, 128], [199, 237]].map(([a, b]): Hole => ({ r: [z - 2.2, a!, z + 2.2, b!], rad: 2.1 }))),
    screws: [],
    from: EAVE + 6,
  },
  tray: { bottom: F2 - 2 },
  front(k, _L, o) {
    const { W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    // Two panes: a narrow one across the corner and a wide one falling away to the far side, under the roof's slopes.
    const cut = k.corner([EDGE, 0], TIP);
    const wide = k.corner(TIP, [EDGE, W]);
    const [a, b] = [Math.hypot(TIP[0] - EDGE, TIP[1]), Math.hypot(TIP[0] - EDGE, W - TIP[1])];
    const apex = (EAVE * (W - TIP[1] - RIDGE)) / (W - RIDGE);
    const top = (b * (W - TIP[1] - RIDGE)) / (W - TIP[1]);
    k.plate(cut, [[0, EAVE], [a, apex], [a, apex + 7], [0, EAVE + 7]], -4, 0, m.shell);
    k.plate(wide, [[0, apex], [top, 0], [b, EAVE], [b, EAVE + 7], [top, 7], [0, apex + 7]], -4, 0, m.shell);
    const p1: Pt[] = [[0.4, EAVE + 7.4], [a - 0.4, apex + 7.4], [a - 0.4, F2 - 0.4], [0.4, F2 - 0.4]];
    const p2: Pt[] = [[0.4, apex + 7.4], [top, 7.5], [b - 0.4, EAVE + 7.4], [b - 0.4, F2 - 0.4], [0.4, F2 - 0.4]];
    k.plate(cut, p1, -4.4, -0.4, m.glass);
    k.plate(wide, p2, -4.4, -0.4, m.glass);
    k.plate(cut, p1, -4.9, -4.5, frit, [{ pts: [[1.2, 50], [a - 1.2, 45], [a - 1.2, 432], [1.2, 436]] }]);
    k.plate(wide, p2, -4.9, -4.5, frit, [{ pts: [[1.2, 45], [160, 31], [208, 50], [208, 436], [1.2, 432]] }]);
    // Inside: a panel from the wide pane back to the side fans, and the deck behind the glass with a lit shield and lines.
    k.plate(k.corner([453, W - 80], [464, W - 25]), [0, 36, 56, 437], -1.4, 0, m.inner);
    k.plate('bottom', [[424, 24], [468, 24], [510, W - 64], [462, W - 8], [424, W - 8]], 437 - k.floor, 438.4 - k.floor, m.inner);
    const deck = k.slope([424, 437], [512, 437]);
    shield(k, deck, 70, 45, 20, 0.2, o.light());
    for (const [p, q] of [[[14, 36], [62, 76]], [[66, 76], [196, 44]]] as [Pt, Pt][]) bar(k, deck, p, q, 1.6, 0.1, 0.5, o.light());
  },
  top(k) {
    const { W, m } = k;
    const far = roofSlope(k, [EAVE, 0], [0, RIDGE]);
    const near = roofSlope(k, [0, RIDGE], [EAVE, W]);
    const [lf, ln] = [Math.hypot(EAVE, RIDGE), Math.hypot(EAVE, W - RIDGE)];
    const tip = (ln * (W - TIP[1] - RIDGE)) / (W - RIDGE);
    // Where the wide pane crosses the ridge.
    const x = TIP[0] - ((TIP[0] - EDGE) * (W - TIP[1] - RIDGE)) / (W - TIP[1]);
    k.plate(far, [[B2 - 1, 0], [EDGE, 0], [x, lf], [B2 - 1, lf]], -2.4, 0, m.shell);
    const holes: Pt[] = [[28, 14], [x - 16, 14], [TIP[0] - 20, tip - 2], [EDGE - 9, ln - 14], [28, ln - 14]];
    k.plate(near, [[B2 - 1, 0], [x, 0], [TIP[0], tip], [EDGE, ln], [B2 - 1, ln]], -2.4, 0, m.shell, [{ pts: holes }]);
    k.mesh(near, holes, -1.2, SQUARES);
    // The roof's edges: a band along both sides, and a flange at the back with a grip and two thumbscrews.
    for (const s of ['side', 'far'] as const) k.box(s, on(k, s, [B2 - 1, EAVE + 0.2, EDGE, EAVE + 7]), -4, 0, m.shell);
    k.plate('back', [[0.5, EAVE], [RIDGE, 0.6], [W - 0.5, EAVE], [W - 0.5, 44], [0.5, 44]], -1, 1, m.shell);
    k.taper('back', [98, 20, 190, 42], [104, 23, 184, 42], 1, 5, m.shell);
    for (const z of [19, W - 21]) thumb(k, 'back', z, 33, 11);
    // The steel under it, with the slots the fans or a radiator screw to.
    const slots: Hole[] = [];
    for (const v of [135, 145, 154, 246, 255, 265]) for (let u = 40; u < 420; u += 50) slots.push({ r: [u, v - 1.8, u + 40, v + 1.8], rad: 1.7 });
    k.plate('top', [B2 + 1, 110, EDGE - 6, W - 6], -39.6, -38.4, m.inner, [{ r: [36, 160, 440, 240], rad: 3 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, m } = k;
    const d = F2 - k.floor;
    // The floor, in squares, over a fine filter that slides out at the back.
    const f: Rect = [64, 128, 432, 262];
    k.plate('bottom', [[B2, 1], [EDGE - 1, 1], [TIP[0] - 3, W - TIP[1]], [EDGE - 1, W - 1], [B2, W - 1]], d - 1.6, d, m.shell, [{ r: f, rad: 2 }]);
    k.mesh('bottom', f, d - 0.8, SQUARES, [], 2);
    k.plate('bottom', [30, 112, 446, 276], d, d + 2, m.shell, [{ r: [42, 124, 436, 266], rad: 2 }], 3);
    k.mesh('bottom', [42, 124, 436, 266], d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    // The front foot runs right round the front, further back on the main side where the ports are; two short feet behind.
    k.loft('bottom', [[366, 1], [EDGE - 1, 1], [TIP[0] - 1, W - TIP[1]], [EDGE - 1, W - 1], [281, W - 1], [281, W - 40], [446, W - 48], [454, 52], [366, 46]],
      [[377, 6], [450, 6], [500, W - TIP[1] - 3], [450, W - 7], [296, W - 7], [296, W - 38], [446, W - 50], [454, 50], [377, 44]], d, d + 21, m.shell);
    for (const [z0, z1] of [[1, 46], [W - 46, W - 1]] as const) k.taper('bottom', [21, z0, 111, z1], [36, z0 + 5, 98, z1 - 2], d, d + 21, m.shell);
    for (const r of [[42, 10, 92, 40], [42, W - 40, 92, W - 10], [384, 10, 444, 40], [392, W - 38, 444, W - 10]] as Rect[]) k.box('bottom', r, d + 21, d + 22, m.rubber);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    const frit = o.white ? m.shell : m.frit;
    if (!o.open) {
      const pane: Rect = [B2, EAVE + 7.4, EDGE - 0.4, F2 - 0.4];
      k.plate('side', pane, -4.4, -0.4, m.glass, [], 0.8);
      k.plate('side', pane, -4.9, -4.5, frit, [{ pts: [[36, 50], [EDGE - 1.2, 50], [EDGE - 1.2, 437], [91, 437], [36, 385]] }], 0.8);
      // Little squares printed in the corner by the back.
      for (let i = 0; i < 8; i++) for (let j = 0; j <= i; j++) k.box('side', [33 + j * 5.6, 399 + i * 5.6, 36 + j * 5.6, 402 + i * 5.6], -0.4, -0.3, o.white ? m.dark : m.inner);
    }
    // The steel frame round the opening, seen at the glass's edges.
    k.plate('side', [B2, EAVE + 8, EDGE - 2, F2 - 1], -8, -6.8, m.inner, [{ r: [34, 46, EDGE - 12, 440], rad: 4 }]);
    // The ports, in the foot.
    const foot = k.lean(F2, 0.6, 481, 6.6);
    const y = 9.6;
    ports(k, foot, 'u', y, [['c', 314.7], ['usb', 340], ['usb', 365.9], ['jack', 392.5]]);
    k.plate(foot, [410.2, y - 2.6, 413.8, y + 2.6], 0, 0.5, m.dark, [], 0.8);
    k.plate(foot, [427.5, y - 3.4, 440.5, y + 3.4], 0, 0.5, m.dark, [], 0.6);
    for (const [p, q] of [[[430, y - 2.6], [438, y + 2.6]], [[430, y + 2.6], [438, y - 2.6]]] as [Pt, Pt][]) bar(k, foot, p, q, 0.6, 0.5, 0.6, m.shell);
    const ink = { weight: 600, color: k.shade(o.white ? -0.5 : 1.1) };
    k.text(foot, 'LED', 412, y + 6.2, 1.9, 0.1, ink);
    k.text(foot, 'POWER', 434, y + 6.2, 1.9, 0.1, ink);
    // The far panel, in squares, one lower corner cut off; the strip in front of it.
    const area: Pt[] = [[54, 70], [412, 70], [412, 438], [72, 438], [54, 420]];
    const far = area.map(([u, v]): Pt => [D - u, v]);
    k.plate('far', on(k, 'far', [B2, EAVE + 7.4, 451.6, F2 - 0.4]), -1.8, 0, m.shell, [{ pts: far }], 0.8);
    k.mesh('far', far, -0.9, SQUARES);
    k.mesh('far', far, -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    k.box('far', on(k, 'far', [452.4, EAVE + 7.4, EDGE, F2 - 0.4]), -3, 0, m.shell);
  },
  inside(k) {
    const { m } = k;
    // The wall the side fans hang on, stepped back behind the tray, with a ladder of slots up both sides of it.
    const wall = -53.2;
    const [cx, ...ys] = [385.4, 145.4, 265.4, 385.4] as const;
    const holes: Hole[] = [{ r: [cx - 44, 92, cx + 44, 436], rad: 4 }];
    for (const x of [cx - 52.5, cx + 52.5]) for (const y of ys) holes.push({ r: [x - 2.2, y - 48, x + 2.2, y + 14], rad: 2.1 }, { r: [x - 2.2, y + 22, x + 2.2, y + 46], rad: 2.1 });
    holes.push({ r: [330, 48, 366, 72], rad: 3 }, { r: [404, 48, 440, 72], rad: 3 });
    k.plate('tray', [STEP, 34, 460, 446], wall, wall + 1.2, m.inner, holes, 1);
    k.box('tray', [STEP - 1.2, 34, STEP, 446], wall, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // Two covers over the cables on the step, with MSI's branching lines facing the front.
    const face = k.corner([STEP + 5, k.W - 121], [STEP + 5, k.W - 88]);
    const lines = k.paint(k.shade(0.45, m.inner));
    for (const y0 of [125, 257]) {
      k.box('tray', [282, y0, STEP + 5, y0 + 88], -20.8, 8, m.inner);
      for (let i = 0; i < 4; i++) {
        const y = y0 + 6 + i * 20;
        for (const [p, q] of [[[4, y], [12, y + 6]], [[12, y + 6], [22, y]], [[12, y + 6], [12, y + 14]]] as [Pt, Pt][]) bar(k, face, p, q, 0.8, 0.05, 0.4, lines);
      }
    }
    // The back: the badge, folds round the openings, the plate that turns with the card slots, and the screws.
    k.plate('back', [28, 82, 76, 103], 0, 0.6, m.shell, [], 2);
    line(k, 'back', box([29.5, 83.5, 74.5, 101.5]), 0.6, 0.8);
    const ink = { weight: 900, color: k.shade(-0.35) };
    k.text('back', 'MAG', 52, 90, 9, 0.85, ink);
    k.text('back', 'MSI ARSENAL GAMING', 52, 98.4, 2.4, 0.85, { ...ink, weight: 700 });
    for (const z of [168, 275]) for (const y of [109, 218]) line(k, 'back', box([z - 5.2, y - 24, z + 5.2, y + 24]), 0, 0.8);
    line(k, 'back', [[96, 418], [96, 254], [278, 254], [284, 262], [284, 412], [278, 418], [96, 418]], 0, 1, false);
    for (const z of [103, 279]) thumb(k, 'back', z, 340, 9);
    for (const [z, y] of [[94, 53], [94, 86], [159, 86], [103, 249], [159, 249], [45, 273], [78, 273], [106, 412], [46, 440], [140, 440], [240, 440]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};

/** The PANO M110R: the back panel; the body's underside; where the glass ends and the base starts; the power supply cover. */
const B3 = 14;
const F3 = 430;
const G3 = 336.5;
const L3 = 326;

/** MSI's MAG mark: two halves of a leaning hexagon round three slanted strokes, `h` mm tall. */
function magMark(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material) {
  const at = ([a, b]: Pt): Pt => [u + a * h, v + b * h];
  for (const run of [[[-0.42, 0.3], [-0.55, 0.05], [-0.25, -0.5], [0.3, -0.5]], [[-0.3, 0.5], [0.25, 0.5], [0.55, -0.05], [0.42, -0.3]], [[-0.3, 0.2], [0.02, -0.34]], [[-0.1, 0.26], [0.22, -0.28]], [[0.1, 0.3], [0.38, -0.18]]] as Pt[][])
    run.slice(1).forEach((p, i) => bar(k, f, at(run[i]!), at(p), h * 0.1, d, d + 0.2, m));
}

export const PANOM110_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [34, 19, 63.5, 33], rad: 2 },
    { r: [219.6, 19, 248.7, 33], rad: 2 },
    { r: [49, 45, 99, 67], rad: 3 },
    { r: [124.2, 45, 171.7, 67], rad: 3 },
    { r: [186, 45, 232, 67], rad: 3 },
    { r: [36.7, 90.2, 189.2, 200], rad: 4 },
    { r: [237, 66, 262, 190], rad: 3 },
    { pts: [[237, 225.6], [262, 225.6], [262, 292.5], [188, 292.5], [188, 280], [237, 280]] },
    { r: [27, 280, 173.6, 292.5], rad: 2 },
    { r: [27, 249.7, 49, 267], rad: 3 },
    { r: [160, 242, 175, 267], rad: 2 },
  ],
  tiesV: [[222, 110, 18], [222, 170, 18]],
  tiesU: [[60, 306, 18], [140, 306, 18]],
  screws: [[110, 27], [170, 27], [252, 214]],
  taps: [[30, 78], [205, 90], [205, 250], [60, 318], [160, 318]],
};

export const PANO_M110R: CaseStyle = {
  front1: 417,
  trayEnd: 266,
  paleFilter: 1,
  back: {
    slots: 5,
    vent: COMB,
    ventPts: [[120, 37], [205.5, 37], [205.5, 66], [216.5, 73], [216.5, 139.5], [205.5, 146.8], [205.5, 173], [120, 173], [120, 146.8], [109, 139.5], [109, 73], [120, 66]],
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    slotW: 100,
    cuts: [111, 215].flatMap((z) => [[40, 63], [148, 171]].map(([a, b]): Hole => ({ r: [z - 2.2, a!, z + 2.2, b!], rad: 2.1 }))),
    screws: [],
    from: 3,
  },
  tray: { bottom: L3 - 1 },
  shroud: {
    top: [
      { r: [24, 84, 404, 206], p: { k: 'round', p: 6.4, open: 0.42 }, rad: 2 },
      { r: [112, 54, 148, 76], rad: 3 },
      { r: [178, 54, 244, 76], rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, m } = k;
    // One sheet of glass right across, printed along the top, the foot and the fans' side.
    const frit = o.white ? m.shell : m.frit;
    const pane: Rect = [0.6, 3, W - 0.8, G3 - 0.4];
    k.plate('front', pane, -4, 0, m.glass, [], 0.8);
    k.plate('front', pane, -4.5, -4.1, frit, [{ r: [2.8, 22, 184, 317] }], 0.8);
    // The base: a plain sheet set back under the pressed parts, which are laid on it.
    k.plate('front', [0.6, G3 + 0.6, W - 0.6, F3], -4, -2, m.shell, [], 0.8);
    // The band under the glass, with slanted slots, a notch round two rows of hexagons, and the slope down to the ribs.
    const slots: Hole[] = [];
    for (let i = 0; i < 10; i++) slots.push({ pts: [[4 + i * 11.6, 347.5], [10 + i * 11.6, 347.5], [22 + i * 11.6, 364.5], [16 + i * 11.6, 364.5]] });
    k.plate('front', [[0.6, G3 + 0.6], [W - 0.6, G3 + 0.6], [W - 0.6, 347.6], [207, 347.6], [188, 366], [153, 366], [147, 364], [140, 369.5], [0.6, 369.5]], -2, 0, m.shell, slots);
    line(k, 'front', [[139, 364], [147, 364], [152.6, 366.8], [187.7, 366.8], [207, 348.4], [W - 0.8, 348.4]], 0, 0.3, false);
    const comb = (x: number, y: number, n: number, r: number, f: Face) => {
      for (let i = 0; i < n * 2 - 1; i++) {
        const [cx, cy] = [x + (i < n ? i : i - n + 0.5) * r * 2.5, y + (i < n ? 0 : r * 2.4)];
        k.plate(f, [0, 1, 2, 3, 4, 5].map((q): Pt => [cx + Math.sin((q * Math.PI) / 3) * r, cy - Math.cos((q * Math.PI) / 3) * r]), 0, 0.15, o.white ? k.paint(k.shade(-0.3)) : m.dark);
      }
    };
    comb(155, 351, 5, 2.7, 'front');
    // Ribs running down to the far corner, the plain panel beside them, and the plinth along the foot.
    for (let i = 0; i < 14; i++) {
      const u = 147 + i * 7.4;
      const y0 = 370;
      const end = Math.min(W - 0.8, u + (F3 - y0) * 0.86);
      const y1 = y0 + (end - u) / 0.86;
      if (end - u > 4) k.plate('front', [[u, y0], [Math.min(end, u + 4.2), y0], [end, Math.min(y1, y0 + (end - u - Math.min(4.2, end - u)) / 0.86 + 0.01)], [end, y1], [end - Math.min(3.4, (end - u) / 3), y1]], -2, -0.2, m.shell);
    }
    k.plate('front', [[0.6, 373], [132, 373], [181, 422], [0.6, 422]], -2, -1, m.shell);
    k.box('front', [0.6, 423.5, 188, F3], -2, 0, m.shell);
    k.text('front', 'MSI ARSENAL GAMING', 132.5, 407, 5, -0.95, { weight: 700, spacing: 0.04, color: o.white ? '#5c6066' : '#d9ee52' });
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    // The steel roof, a wide plain edge on the far side and in front, a flat filter over its holes.
    const area: Rect = [24, 36, 407, W - 24];
    k.plate('top', [B3, 0, D, W], -2.4, 0, m.shell, [{ r: [22, 34, 409, W - 22], rad: 3 }], 0.8);
    k.mesh('top', [22, 34, 409, W - 22], -0.9, { k: 'square', p: 1.6, open: 0.24 }, [], 3, o.white ? m.shell : m.dark);
    k.plate('top', [B3 + 1, 1, D - 1, W - 1], -4.4, -3, m.inner, [{ r: area, rad: 3 }], 1);
    const slots: Hole[] = [];
    for (const v of [92, 102, 197]) for (let x = 34; x < 380; x += 60) slots.push({ r: [x, v - 2, x + 46, v + 2], rad: 2 });
    k.mesh('top', area, -3.7, COMB, slots, 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = F3 - k.floor;
    const f: Rect = [30, 45, 200, 200];
    k.plate('bottom', [B3, 1, D - 4, W - 1], d - 1.6, d, m.shell, [{ r: f, rad: 2 }], 2);
    k.mesh('bottom', f, d - 0.8, { k: 'round', p: 6, open: 0.4 }, [], 2);
    k.plate('bottom', [B3 + 1, 38, 208, 207], d, d + 2, m.dark, [{ r: f, rad: 3 }], 3);
    k.mesh('bottom', f, d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    for (const [x0, x1, a, b] of [[B3, 75, 26, 61], [368.5, 431, 381.7, 416]] as const) for (const [z0, z1] of [[1.5, 27], [W - 27, W - 1.5]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [a, z0 + 1.5, b, z1 - 2], d, d + 13, m.shell);
      k.box('bottom', [a + 3, z0 + 4, b - 3, z1 - 4], d + 13, d + 14, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [B3 + 0.5, 3, D - 0.6, G3 - 0.4], -4, 0, [16, 18.5, 0.5, 21.5], 0.8, o.white ? m.shell : m.frit);
    // The base: a sheet with two pressed panels, a plinth, and the ports above the front one.
    k.plate('side', [B3, G3 + 0.6, D - 0.6, F3], -3, -1, m.shell, [], 0.8);
    k.plate('side', [[B3, 355], [244, 355], [205, 395], [157, 395], [164, 404.5], [98, 404.5], [105, 395], [100, 395], [B3, 395]], -1, 0, m.shell);
    k.plate('side', [B3, 394, D - 0.6, 417], -1, -0.4, m.shell);
    k.plate('side', [[260, G3 + 0.6], [D - 0.6, G3 + 0.6], [D - 0.6, 359.5], [251, 359.5], [226, 385], [216, 385]], -1, 0, m.shell);
    k.quad([[B3, 343, k.W - 1], [258, 343, k.W - 1], [244.6, 354.6, k.W], [B3, 354.6, k.W]], m.shell);
    k.box('side', [B3, 418.6, D - 0.4, F3 - 1], -1, 0.2, m.shell);
    line(k, 'side', [[B3, 343], [258.6, 343], [205, 395.6], [157.5, 395.6]], 0, 0.3, false);
    line(k, 'side', [[105, 396], [157.5, 396], [164.5, 405], [97.5, 405]], 0, 0.3, true);
    line(k, 'side', [[D - 1, 360], [252, 360], [227, 386]], 0, 0.3, false);
    const press = k.paint(k.shade(o.white ? -0.3 : 0.32));
    k.text('side', 'AUG 1986 2FSP-3X', 131, 400.6, 3.8, 0.1, { weight: 800, color: k.shade(o.white ? -0.3 : 0.32) });
    shield(k, 'side', 193.6, 375, 25, 0, press);
    magMark(k, 'side', 409.6, 387, 15, -0.4, press);
    for (let i = 0; i < 9; i++) {
      const [cx, cy] = [28 + (i < 5 ? i : i - 4.5) * 6.8, 367.5 + (i < 5 ? 0 : 6.6)];
      k.plate('side', [0, 1, 2, 3, 4, 5].map((q): Pt => [cx + Math.sin((q * Math.PI) / 3) * 2.7, cy - Math.cos((q * Math.PI) / 3) * 2.7]), 0, 0.15, o.white ? press : m.dark);
    }
    k.plate('side', [[B3, 381], [19.5, 386], [B3, 391]], 0, 0.3, k.paint('#d9ee52'));
    k.ring('side', 23.8, 403, 4, 1, 0.4, m.shell);
    k.disc('side', 23.8, 403, 3, -0.4, -0.2, m.dark);
    const y = 351;
    ports(k, 'side', 'u', y, [['c', 305.8], ['jack', 323.9], ['usb', 346.2]]);
    for (const v of [345.5, 356.5]) k.disc('side', 364.3, v, 0.9, 0, 0.15, m.dark);
    for (const [x, s] of [[376.5, 4.6], [397, 7.4]] as const) (k.plate('side', [x - s, y - s, x + s, y + s], 0, 0.2, m.dark, [], 1.4), k.plate('side', [x - s + 0.6, y - s + 0.6, x + s - 0.6, y + s - 0.6], 0.2, 0.8, m.shell, [], 1));
    const ink = { weight: 600, color: k.shade(o.white ? -0.4 : 0.6) };
    k.text('side', 'LED', 376.5, 361.4, 1.9, 0.1, ink);
    k.text('side', 'POWER', 397, 361.4, 1.9, 0.1, ink);
    // The far panel, in fine holes above and below a plain band.
    const areas: Rect[] = [[23, 25.5, 417, 295.5], [23, 340, 417, 403]];
    k.plate('far', on(k, 'far', [B3 + 0.5, 3, D - 1, F3]), -1.8, 0, m.shell, areas.map((r): Hole => ({ r: on(k, 'far', r) })), 0.8);
    for (const r of areas) k.mesh('far', on(k, 'far', r), -0.9, PERF);
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The wall the two side fans hang on, open behind them, with a row of holes above.
    const slots: Hole[] = [];
    for (const x of [288, 406]) for (const y of [109.4, 254.4]) slots.push({ r: [x - 2.2, y - 62, x + 2.2, y - 20], rad: 2.1 }, { r: [x - 2.2, y + 20, x + 2.2, y + 62], rad: 2.1 });
    const strip: Rect = [272, 17, 404, 30];
    k.plate('tray', [268, 4, 417, L3 - 1], -28.4, -27, m.inner, [{ r: [294, 46, 400, 316], rad: 4 }, { r: strip }, ...slots], 1);
    k.mesh('tray', strip, -27.7, FINE, [], 0, m.inner);
    k.box('tray', [266.6, 4, 268, L3], -28.4, 0, m.inner);
    k.box('tray', [417, 4, 418.4, G3], -28.4, 0, m.inner);
    k.plate('tray', [417, 4, D - 5, G3 + 6], -1.4, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // The front rail of the frame, and the frame behind the far panel.
    k.box('front', [4, 4, W - 4, 19], -9, -6, m.inner);
    k.plate('far', on(k, 'far', [B3 + 2, 4, D - 3, F3 - 1]), -5, -3.6, m.inner, [{ r: on(k, 'far', [28, 20, 412, 415]), rad: 5 }]);
    const strap = o.white ? k.paint('#c9cbce', { roughness: 0.9 }) : k.paint('#222326', { roughness: 0.9 });
    for (const y of [120, 210]) k.plate('tray', [234, y - 6, 266, y + 6], -14, -12.6, strap, [], 1);
    // The back: folds round the openings, the plate that locks the cards in, and the screws.
    for (const z of [111, 215]) for (const y of [52.5, 158.5]) line(k, 'back', box([z - 5.2, y - 15.5, z + 5.2, y + 15.5]), 0, 0.8);
    line(k, 'back', [[47, 183], [47, 28], [220, 28]], 0, 0.9, false);
    k.plate('back', [[159, 189], [163, 185], [217, 185], [217, 203], [191, 203], [188, 206], [188, 280], [191, 283], [215, 283], [215, 302], [159, 302]], 0, 1, m.shell);
    k.box('back', [159.6, 188, 161, 302], 1, 8, m.shell);
    for (const y of [193.6, 294]) (k.plate('back', [194, y - 2, 212, y + 2], 1, 1.1, m.dark, [], 1.9), thumb(k, 'back', 189, y, 11));
    line(k, 'back', box([39, 333, 201, 424]), 0, 1);
    for (const [z, y] of [[31, 90], [31, 190], [55, 9], [170, 9], [31, 321], [124, 322], [208, 321], [33, 420], [208, 420]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};

/**
 * The PANO M100R: the back panel; the front corners and the point where the two front panes meet; the roof's edge along
 * both sides and its ridge, from the far side; the underside of the body.
 */
const B4 = 8;
const EDGE4 = 449;
const TIP4: Pt = [482, 49];
const EAVE4 = 24;
const RIDGE4 = 46;
const F4 = 429;
const STEP4 = 298.4;
const HOLES: Pattern = { k: 'round', p: 5.9, open: 0.42 };

export const PANOM100_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [57.4, 53, 111.4, 86], rad: 4 },
    { r: [135.6, 53, 180.2, 86], rad: 4 },
    { r: [190.7, 53, 242, 86], rad: 4 },
    { r: [244.8, 86.6, 268.6, 222.4], rad: 4 },
    { pts: [[246, 241], [268.6, 241], [268.6, 316], [195.6, 316], [195.6, 299.4], [240, 299.4], [246, 293]] },
    { r: [36.7, 301, 183.7, 317], rad: 3 },
    { r: [40.2, 272, 56.3, 285.4], rad: 3 },
    { r: [272.8, 117, 294, 187], rad: 4 },
    { r: [272.8, 241, 294, 290], rad: 4 },
  ],
  tiesV: [[229, 99.6, 18], [229, 205, 18], [229, 279.6, 18], [279, 99.6, 18], [279, 205, 18], [279, 309, 18]],
  tiesU: [[262, 54.6, 18]],
  screws: [[123.4, 83], [139.4, 122.6], [140.4, 198], [116, 289], [145.6, 289]],
  taps: [[51, 327], [145.5, 327], [270.5, 326], [258.8, 76.6]],
};

export const PANO_M100R: CaseStyle = {
  front1: 424,
  trayEnd: STEP4,
  paleFilter: 1,
  back: {
    slots: 5,
    vent: HOLES,
    ventPts: [[116, 77.5], [199, 77.5], [199, 115], [220, 115], [220, 176.5], [199, 176.5], [199, 215], [116, 215], [116, 176.5], [91, 176.5], [91, 115], [116, 115]],
    covers: { k: 'dots', p: 4.4, open: 0.36 },
    slotW: 95,
    areas: [{ r: [155, 230.5, 217, 329.5], p: HOLES }],
    cuts: [102, 211].flatMap((z) => [[80, 109], [181, 212]].flatMap(([a, b]) => [z - 5, z + 5].map((x): Hole => ({ r: [x - 1.9, a!, x + 1.9, b!], rad: 1.8 })))),
    screws: [],
    from: EAVE4 + 6,
  },
  tray: { outline: [[B4 + 3, 34], [STEP4, 34], [STEP4, F4 - 2], [B4 + 3, F4 - 2]] },
  shroud: {
    top: [
      { r: [16, 44, 44, 68], p: HOLES },
      { r: [48, 48, 112, 63], rad: 3 },
      { r: [119, 44, 180, 68], p: HOLES },
      { r: [185, 48, 250, 63], rad: 3 },
      { r: [256, 44, 285, 68], p: HOLES },
      { r: [16, 68, 285, 166], p: HOLES },
      { r: [16, 168, 190, 203], p: HOLES },
      { r: [198, 174, 258, 193], rad: 4 },
      { r: [265, 168, 285, 203], p: HOLES },
    ],
    side: [],
    end: 1,
    edge: 10,
    bevel: [8, 14],
  },
  front(k, _L, o) {
    const { W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    // As on the PANO 100R: a narrow pane across the corner, a wide one falling away to the far side.
    const cut = k.corner([EDGE4, 0], TIP4);
    const wide = k.corner(TIP4, [EDGE4, W]);
    const [a, b] = [Math.hypot(TIP4[0] - EDGE4, TIP4[1]), Math.hypot(TIP4[0] - EDGE4, W - TIP4[1])];
    const apex = (EAVE4 * (W - TIP4[1] - RIDGE4)) / (W - RIDGE4);
    const top = (b * (W - TIP4[1] - RIDGE4)) / (W - TIP4[1]);
    k.plate(cut, [[0, EAVE4], [a, apex], [a, apex + 5], [0, EAVE4 + 5]], -4, 0, m.shell);
    k.plate(wide, [[0, apex], [top, 0], [b, EAVE4], [b, EAVE4 + 5], [top, 5], [0, apex + 5]], -4, 0, m.shell);
    const p1: Pt[] = [[0.4, EAVE4 + 5.4], [a - 0.4, apex + 5.4], [a - 0.4, F4 - 0.4], [0.4, F4 - 0.4]];
    const p2: Pt[] = [[0.4, apex + 5.4], [top, 5.5], [b - 0.4, EAVE4 + 5.4], [b - 0.4, F4 - 0.4], [0.4, F4 - 0.4]];
    k.plate(cut, p1, -4.4, -0.4, m.glass);
    k.plate(wide, p2, -4.4, -0.4, m.glass);
    k.plate(cut, p1, -4.9, -4.5, frit, [{ pts: [[1.2, 47], [a - 1.2, 43], [a - 1.2, 404], [1.2, 407]] }]);
    k.plate(wide, p2, -4.9, -4.5, frit, [{ pts: [[1.2, 43], [120, 33], [154, 46], [154, 407], [1.2, 404]] }]);
    // Inside: the panel from the wide pane back to the side fans, and the deck behind the glass.
    k.plate(k.corner([434, W - 62], [443, W - 20]), [0, 36, 42, 412], -1.4, 0, m.inner);
    k.plate('bottom', [[426, 20], [450, 20], [474, W - 52], [446, W - 8], [426, W - 8]], 412 - k.floor, 413.4 - k.floor, m.inner);
  },
  top(k, _L, o) {
    const { W, m } = k;
    const far = roofSlope(k, [EAVE4, 0], [0, RIDGE4]);
    const near = roofSlope(k, [0, RIDGE4], [EAVE4, W]);
    const [lf, ln] = [Math.hypot(EAVE4, RIDGE4), Math.hypot(EAVE4, W - RIDGE4)];
    const tip = (ln * (W - TIP4[1] - RIDGE4)) / (W - RIDGE4);
    const x = TIP4[0] - ((TIP4[0] - EDGE4) * (W - TIP4[1] - RIDGE4)) / (W - TIP4[1]);
    k.plate(far, [[B4 - 1, 0], [EDGE4, 0], [x, lf], [B4 - 1, lf]], -2.4, 0, m.shell);
    // Thirty rows of short slots, each a little further forward than the one before, then turning back near the glass.
    const slots: Hole[] = [];
    for (let i = 0; i < 30; i++) {
      const start = i < 25 ? 404 + i * 0.9 : 425.6 - (i - 24) * 3.03;
      const v = 7.6 + i * 5.41;
      const s = i < 24 ? 0.3 : -0.8;
      for (let j = 0; j < 22; j++) {
        const u = start - j * 17.5;
        slots.push({ pts: [[u - 14.4 - s, v - 1], [u - s, v - 1], [u + s, v + 1], [u - 14.4 + s, v + 1]] });
      }
    }
    k.plate(near, [[B4 - 1, 0], [x, 0], [TIP4[0], tip], [EDGE4, ln], [B4 - 1, ln]], -2.4, 0, m.shell, slots);
    k.mesh(near, [18, 4, 428, 170], -2.8, { k: 'square', p: 1.6, open: 0.4 }, [], 0, o.white ? m.shell : m.dark);
    for (const s of ['side', 'far'] as const) k.box(s, on(k, s, [B4 - 1, EAVE4 + 0.2, EDGE4, EAVE4 + 5]), -4, 0, m.shell);
    // The flange at the back with a grip and two thumbscrews.
    k.plate('back', [[0.5, EAVE4], [RIDGE4, 0.6], [W - 0.5, EAVE4], [W - 0.5, 30], [217, 30], [217, 45.5], [21, 45.5], [21, 30], [0.5, 30]], -1, 1, m.shell);
    k.taper('back', [80, 21.5, 160, 45], [85, 24, 155, 45], 1, 6, m.shell);
    for (const z of [34, 207]) thumb(k, 'back', z, 32, 9);
    // The steel under it: three large openings and the slots the fans or a radiator screw to.
    const cuts: Hole[] = [0, 1, 2].map((i): Hole => ({ r: [44 + i * 124, 112, 160 + i * 124, 196], rad: 4 }));
    for (const v of [92, 101, 205, 214]) for (let u = 30; u < 420; u += 48) cuts.push({ r: [u, v - 1.8, Math.min(u + 38, 432), v + 1.8], rad: 1.7 });
    k.plate('top', [B4 + 1, 84, EDGE4 - 14, W - 5], -34.6, -33.4, m.inner, cuts, 1);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, m } = k;
    const d = F4 - k.floor;
    // The floor in round holes, with pressed pads and tabs for the two fans or a drive, over a filter in a frame of bars.
    const f: Rect = [28, 38, 406, 199];
    const pads: Hole[] = [];
    for (const u of [32, 134]) for (const z of [45, 176]) pads.push({ r: [u, z, u + 28, z + 14], rad: 7 });
    k.plate('bottom', [[B4, 1], [EDGE4 - 1, 1], [TIP4[0] - 3, W - TIP4[1]], [EDGE4 - 1, W - 1], [B4, W - 1]], d - 1.6, d, m.shell, [{ r: f, rad: 5 }]);
    k.mesh('bottom', f, d - 0.8, HOLES, [], 5);
    for (const q of pads) if ('r' in q) k.box('bottom', q.r!, d - 1.2, d - 0.2, m.shell);
    const [x0, z0, x1, z1] = [20, 30, 410, 203];
    k.plate('bottom', [x0, z0, x1, z1], d, d + 2, m.shell, [{ r: [x0 + 5, z0 + 5, x1 - 5, z1 - 5], rad: 2 }], 3);
    k.mesh('bottom', [x0 + 5, z0 + 5, x1 - 5, z1 - 5], d + 0.6, { k: 'square', p: 1.6, open: 0.5 }, [], 2);
    const rows = 7;
    const h = (z1 - z0 - 10) / rows;
    for (let i = 1; i < rows; i++) k.box('bottom', [x0 + 5, z0 + 5 + i * h - 1, x1 - 5, z0 + 5 + i * h + 1], d + 0.8, d + 2, m.shell);
    for (const u of [54, 81, 166, 256, 341, 372]) k.box('bottom', [u - 1, z0 + 5, u + 1, z1 - 5], d + 0.8, d + 1.9, m.shell);
    for (let i = 0; i < rows; i++) for (const u of [104, 194, 284]) {
      const at = u + (i % 2 ? 36 : 0) + ((i * 7) % 11);
      k.box('bottom', [at - 1, z0 + 5 + i * h, at + 1, z0 + 5 + (i + 1) * h], d + 0.8, d + 1.8, m.shell);
    }
    // The front foot runs round the front and further back on the main side, where the ports are; two short feet behind.
    k.loft('bottom', [[314, 1], [EDGE4 - 1, 1], [TIP4[0] - 1, W - TIP4[1]], [EDGE4 - 1, W - 1], [247, W - 1], [247, W - 30], [412, W - 30], [418, 30], [314, 28]],
      [[330, 5], [436, 5], [468, W - TIP4[1] - 3], [436, W - 6], [262, W - 6], [262, W - 29], [412, W - 31], [418, 29], [330, 26]], d, d + 19, m.shell);
    for (const [a, b] of [[1, 34], [W - 34, W - 1]] as const) k.taper('bottom', [13, a, 100, b], [26, a + 4, 88, b - 2], d, d + 19, m.shell);
    for (const r of [[29, 7, 85, 29], [29, W - 29, 85, W - 7], [364, 6, 420, 24], [364, W - 40, 420, W - 18]] as Rect[]) k.box('bottom', r, d + 19, d + 20, m.rubber);
  },
  sides(k, _L, o) {
    const { m } = k;
    const frit = o.white ? m.shell : m.frit;
    const top = EAVE4 + 5.4;
    if (!o.open) {
      const pane: Rect = [B4 + 1, top, EDGE4 - 0.4, F4 - 0.4];
      k.plate('side', pane, -4.4, -0.4, m.glass, [], 0.8);
      k.plate('side', pane, -4.9, -4.5, frit, [{ r: [31, 52.7, EDGE4 - 1.2, 403.7] }], 0.8);
    }
    // The steel frame round the opening, with the glass's clips along its top.
    k.plate('side', [B4 + 1, top, EDGE4 - 4, F4 - 1], -8, -6.8, m.inner, [{ r: [28, 47, EDGE4 - 22, 411], rad: 4 }]);
    for (const u of [57, 366]) for (const s of [-1, 1]) k.box('side', [u + s * 8 - 3, 33, u + s * 8 + 3, 41], -6.8, -5.4, m.inner);
    // The ports, in the foot.
    const foot = k.lean(F4, 0.6, 449, 5.6);
    const y = 9.4;
    ports(k, foot, 'u', y, [['c', 305.5], ['usb', 334], ['jack', 361.5]]);
    for (const [x, s] of [[380.6, 2.6], [403, 5.6]] as const) k.plate(foot, [x - s, y - 2.6, x + s, y + 2.6], 0, 0.5, o.white ? m.shell : m.dark, [], 0.6), line(k, foot, box([x - s, y - 2.6, x + s, y + 2.6]), 0.5, 0.2);
    k.disc(foot, 403, y, 0.7, 0.5, 0.6, m.dark);
    const ink = { weight: 600, color: k.shade(o.white ? -0.5 : 1.1) };
    k.text(foot, 'LED', 380.6, y + 5.6, 2.2, 0.1, ink);
    k.text(foot, 'POWER', 403, y + 5.6, 2.2, 0.1, ink);
    // The far panel, in two upright bands of fine holes.
    const bands: Rect[] = [[20, 45, 150, 416], [299, 45, 430, 416]];
    k.plate('far', on(k, 'far', [B4 + 1, top, EDGE4 - 0.4, F4 - 0.4]), -1.8, 0, m.shell, bands.map((r): Hole => ({ r: on(k, 'far', r) })), 0.8);
    for (const r of bands) k.mesh('far', on(k, 'far', r), -0.9, { k: 'round', p: 3.6, open: 0.32 });
  },
  inside(k, _L, o) {
    const { m } = k;
    // The wall the side fans hang on, just behind the tray.
    const wall = -30.4;
    const [cx, ...ys] = [359, 113.5, 234.2, 354.9] as const;
    const holes: Hole[] = [{ r: [cx - 44, 62, cx + 44, 406], rad: 4 }];
    for (const x of [cx - 52.5, cx + 52.5]) for (const y of ys) holes.push({ r: [x - 2.2, y - 56, x + 2.2, y - 24], rad: 2.1 }, { r: [x - 2.2, y + 24, x + 2.2, y + 56], rad: 2.1 });
    k.plate('tray', [STEP4, 34, 426, F4 - 2], wall, wall + 1.2, m.inner, holes, 1);
    k.box('tray', [STEP4 - 1.2, 34, STEP4, F4 - 2], wall, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // The drive plate behind the tray shows through as two pressed panels, joined by a straight edge.
    k.plate('tray', [42.3, 91.7, 213.2, 228], 0, 0.8, m.inner, [], 4);
    for (const p of [
      [[64.8, 104.7], [191.4, 104.7], [191.4, 157.3], [153, 157.3], [153, 144.3], [111, 144.3], [111, 157.3], [64.8, 157.3]],
      [[64.8, 173.8], [191.4, 173.8], [191.4, 224.7], [64.8, 224.7]],
    ] as Pt[][]) line(k, 'tray', p, 0.8, 0.6);
    const strap = o.white ? k.paint('#c9cbce', { roughness: 0.9 }) : k.paint('#222326', { roughness: 0.9 });
    for (const y of [100, 206]) k.plate('tray', [245, y - 7, 268, y + 7], -14, -12.6, strap, [], 1);
    // The cover: MSI's shield on its side, the ribs on its front end and a grommet for the card's cables.
    shield(k, 'side', 57, 383, 34, -9.9, k.paint(k.shade(o.white ? -0.35 : 0.5)));
    for (let i = 0; i < 14; i++) k.box('front', [60 + i * 7, 342 + i * 5.6, 190, 343 + i * 5.6], 290 - k.D, 290.8 - k.D, m.inner);
    const [gu, gz] = [228, 183.5];
    k.plate('top', [gu - 34, gz - 13, gu + 34, gz + 13], -331, -328.6, m.inner, [{ r: [gu - 28, gz - 8, gu + 28, gz + 8], rad: 3 }], 4);
    k.box('top', [gu - 29, gz - 9, gu + 29, gz + 9], -332.4, -331.4, m.inner);
    k.box('top', [gu - 23, gz - 0.4, gu + 23, gz + 0.4], -331.4, -331.2, m.dark);
    for (const s of [-1, 0, 1]) k.box('top', [gu + s * 20 - 0.4, gz - 6, gu + s * 20 + 0.4, gz + 6], -331.4, -331.2, m.dark);
    // The back: the badge, folds round the openings, hooks for the far panel and the screws.
    k.plate('back', [155, 52, 202, 72], 0, 0.6, k.paint('#a9abae', { metalness: 0.8, roughness: 0.4 }), [], 1.5);
    const steel = k.paint('#4a4c50');
    magMark(k, 'back', 167, 62, 13, 0.65, steel);
    k.text('back', 'MAG', 187, 62, 7, 0.7, { weight: 900, color: '#4a4c50' });
    for (const z of [102, 211]) for (const y of [94.5, 196.5]) line(k, 'back', box([z - 10.5, y - 17, z + 10.5, y + 17]), 0, 0.8);
    line(k, 'back', [[33, 226], [33, 67], [84, 67], [84, 220]], 0, 0.9, false);
    line(k, 'back', [[33, 226], [33, 330], [142, 330], [142, 228], [84, 228]], 0, 0.9, false);
    line(k, 'back', box([32, 343, 199, 428]), 0, 0.9);
    for (const y of [111, 197, 281, 367]) (k.box('back', [17, y - 8, 19, y + 8], 0, 0.15, m.dark), k.box('back', [19.4, y - 8.5, 22, y + 8.5], 0, 2.4, m.shell));
    for (const [z, y] of [[89.6, 67], [28, 91.5], [48.7, 337], [187, 337], [24.6, 307], [148, 328.6], [216.6, 401], [87, 219], [117, 224], [150, 224]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};
