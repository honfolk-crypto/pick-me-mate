/**
 * Corsair's 9000D RGB Airflow. Read from Corsair's straight-on pictures of the front, the back and both sides (scaled by
 * the published size; the tray by the motherboard's screw places); sources and guesses in docs/CASE_LOOKS.md. All sizes in
 * mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { type CaseStyle, sails } from './caseStyle';

type Pt = [number, number];
/** The spacing of Corsair's three-armed holes on the outside, and down a column. */
const P = 22.7;
const Q = P / Math.sqrt(3);
const HEX: Pattern = { k: 'hex', p: 6.9, open: 0.62 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The steel body, inside the two doors: its back, front, top and bottom, and how far in its sides are. */
const [BACK, FRONT, TOP, BASE, IN] = [14, 653, 14, 681, 14.4];
/** The wall on the far side, seen above the tray and ahead of it. */
const WALL = 17;

/** Columns of short upright slots in the tray, the first of three groups: middle, and each slot's ends. */
const SLOTS: [number, Pt[]][] = [
  [424.0, [[200.9, 214.8], [217.0, 230.5], [232.9, 246.4], [248.8, 262.6]]],
  [429.9, [[200.9, 218.7], [220.7, 238.8], [240.8, 258.7], [260.6, 274.1], [276.5, 290.5], [292.9, 306.4]]],
  [436.0, [[200.4, 208.3], [210.9, 224.8], [226.8, 240.8], [242.7, 256.7], [258.7, 272.6], [274.6, 288.5], [290.5, 304.5]]],
  [474.0, [[203.9, 217.7], [219.8, 233.6], [235.8, 249.5], [251.7, 265.4], [267.6, 281.6], [283.7, 297.5], [301.6, 309.0]]],
  [479.9, [[202.8, 216.6], [218.7, 232.5], [234.7, 248.6], [250.8, 268.7], [270.9, 288.5], [290.7, 308.4]]],
  [485.8, [[262.6, 276.5], [278.7, 292.5], [294.6, 308.4]]],
  [488.8, [[200.9, 214.6], [216.8, 230.5], [232.7, 246.4], [248.6, 260.4]]],
  [494.9, [[260.6, 274.4], [276.5, 290.7], [292.9, 306.6]]],
];
/** How far down the other two groups are. */
const NEXT = 109.9;
/** A short slot at 45 degrees, for a cable tie. */
const slant = (x: number, y: number): Hole => ({ pts: ([[-5.6, -3.4], [-3.4, -5.6], [5.6, 3.4], [3.4, 5.6]] as Pt[]).map(([a, b]) => [x + a, y + b]) });

export const CORSAIR_9000D_TRAY: TrayDetails = {
  open: [
    { pts: [[73.3, 220.6], [75.6, 218.4], [260.3, 218.4], [263.0, 212.1], [282.8, 212.1], [285.0, 214.3], [285.0, 350.5], [282.8, 352.7], [75.6, 352.7], [73.3, 350.5]] },
    { r: [74.2, 193.6, 122.1, 213.9], rad: 2.5 },
    { r: [148.4, 193.6, 196.7, 213.9], rad: 2.5 },
    { r: [206.4, 193.6, 254.7, 213.9], rad: 2.5 },
    { r: [262.1, 369.8, 285.0, 463.3], rad: 2.5 },
    { r: [51.8, 484.2, 197.2, 503.7], rad: 2.5 },
    { pts: [[206.4, 484.2], [267.0, 484.2], [267.0, 492.9], [279.6, 492.9], [279.6, 503.7], [206.4, 503.7]] },
    { r: [190.6, 512.0, 284.8, 550.5], rim: 7, slit: 'wave', white: 1 },
    { r: [316.1, 212.0, 354.7, 306.2], rim: 7.3, slit: 'wave', white: 1 },
    { r: [316.1, 311.9, 354.7, 406.1], rim: 7.3, slit: 'wave', white: 1 },
    { r: [316.1, 411.8, 354.7, 506.0], rim: 7.3, slit: 'wave', white: 1 },
    { r: [381.1, 212.0, 419.7, 306.2], rim: 7.3, slit: 'wave', white: 1 },
    { r: [381.1, 311.9, 419.7, 406.1], rim: 7.3, slit: 'wave', white: 1 },
    { r: [381.1, 411.8, 419.7, 506.0], rim: 7.3, slit: 'wave', white: 1 },
  ],
  cuts: [
    { r: [301.2, 392.4, 304.7, 478.1], rad: 1.7 }, { r: [366.2, 392.4, 369.7, 478.1], rad: 1.7 },
    ...([[61.0, 219.5], [61.0, 319.0], [58.3, 424.0], [58.3, 518.6], [455.0, 210.9], [455.0, 310.8], [455.0, 410.9], [455.0, 510.1]] as Pt[]).map(([x, y]) => slant(x, y)),
    // The first column's last group is a slot short.
    ...[0, 1, 2].flatMap((g) => SLOTS.flatMap(([u, s], i) => s.slice(0, g === 2 && i === 0 ? 3 : undefined).map(([a, b]): Hole => ({ r: [u - 1.8, a + g * NEXT, u + 1.8, b + g * NEXT], rad: 1.8 })))),
  ],
  tiesU: [[88.4, 512.7, 17], [183.2, 512.7, 17], [88.4, 550.0, 17], [183.2, 550.0, 17]],
  tiesV: [[308.2, 208.7, 17], [308.2, 308.6, 17], [368.0, 308.6, 17], [308.2, 508.2, 17], [368.0, 508.2, 17]],
  taps: [[201.2, 408.0], [201.2, 428.2], [454.8, 278.5], [454.8, 438.4], [296.2, 204.8], [296.2, 362.5], [296.2, 487.0], [358.4, 204.8], [358.4, 362.5], [358.4, 492.0]],
  press: [
    [[70.4, 482.4], [70.4, 393.6], [83.9, 379.5], [110.9, 379.5], [114.7, 375.6], [114.7, 358.8], [182.1, 358.8], [182.1, 375.6], [186.1, 379.5], [260.3, 379.5], [260.3, 482.4]],
    [[88.9, 482.4], [88.9, 400.4], [91.8, 397.7], [112.0, 397.7], [114.7, 400.4], [114.7, 413.8], [117.6, 416.5], [179.4, 416.5], [182.1, 413.8], [182.1, 400.4], [185.0, 397.7], [210.9, 397.7], [214.2, 400.8], [214.2, 482.4]],
    [121.4, 393.6, 135.4, 407.6],
    [161.4, 393.6, 175.4, 407.6],
    [223.2, 393.6, 237.2, 407.6],
    [223.2, 438.6, 237.2, 452.0],
    [76.0, 523.3, 94.5, 532.9],
    [296.7, 387.1, 309.5, 482.9],
    [361.7, 387.1, 374.5, 482.9],
  ],
  etch: [['CORSAIR', 139.2, 429.6, 10], ['A  ATX', 109.1, 442.4, 5.4], ['M  MATX', 111.5, 453.2, 5.4], ['C  SSI-CEB', 114.0, 464.0, 5.4], ['E  SSI-EEB', 114.0, 475.0, 5.4]],
};

/** The slots a fan slides in, in pairs down both sides of the back's fan place. */
const REAR_SLOTS: Hole[] = [154.6, 165.6, 268.5, 278.8].flatMap((u) => ([[81.8, 104], [152, 225], [287, 342]] as Pt[]).map(([a, b]): Hole => ({ r: [u - 2.7, a, u + 2.7, b], rad: 2.7 })));

/** The window for three fans in the far wall: tabs for the fan screws reach in from its long edges. */
const WINDOW: Pt[] = (() => {
  const top: Pt[] = [[77.5, 75.1], [95.4, 75.1], [104, 60.8]];
  const low: Pt[] = [[104, 179.7], [95.4, 165], [77.5, 165]];
  for (const c of [201.5, 321]) {
    top.push([c - 22, 60.8], [c - 13.8, 75.1], [c + 13.8, 75.1], [c + 22, 60.8]);
    low.unshift([c + 22, 179.7], [c + 13.8, 165], [c - 13.8, 165], [c - 22, 179.7]);
  }
  top.push([418.5, 60.8], [427, 75.1], [445, 75.1]);
  low.unshift([445, 165], [427, 165], [418.5, 179.7]);
  return [...top, ...low];
})();

/** A run of the front's holes between two heights, in columns from the glass side: narrower near the top and the bottom. */
function holes(k: CaseKit, v0: number, v1: number, open: number) {
  const u0 = 153.5 - 4.5 * P;
  k.mesh('front', [u0 - 2, v0, u0 + 9 * P + 2, v1], -0.6, { k: 'y-up', p: P, open, at: [u0 - P / 2, 372] });
}

const BLACK: CaseStyle = {
  front1: FRONT,
  trayEnd: 503.6,
  back: {
    slots: 8,
    slotW: 101,
    vent: HEX,
    ventPts: [[179.4, 83.2], [254.8, 83.2], [254.8, 235.5], [262, 239], [262, 276.5], [254.8, 280], [254.8, 325.6], [179.4, 325.6], [179.4, 280], [171.5, 276.5], [171.5, 239], [179.4, 235.5], [179.4, 147], [171.5, 143], [171.5, 118], [179.4, 114.6]],
    ventScrews: [],
    covers: { k: 'y-up', p: 10.4, open: 0.2 },
    vertical: 2,
    vertAt: [245.6, 470.9, 286.2, 568.4],
    sunk: { d: 21, pts: [[87.7, 193.4], [139.7, 193.4], [139.7, 356.4], [200.5, 356.4], [200.5, 523], [87.7, 523]] },
    outline: [[IN, TOP], [307 - IN, TOP], [307 - IN, BASE], [IN, BASE]],
    areas: [
      { r: [24, 221.4, 44.2, 306.8], p: HEX },
      { r: [24, 325.6, 44.2, 405.3], p: HEX },
      { r: [24, 421.6, 44.2, 501.4], p: HEX },
      { r: [58.2, 209.3, 72.3, 502.8], p: HEX },
    ],
    cuts: [
      ...REAR_SLOTS,
      ...([[264.6, 299.8], [367.7, 400.6], [449.8, 483.5]] as Pt[]).map(([a, b]): Hole => ({ r: [48.4, a, 53, b], rad: 2.3 })),
      ...[213.5, 313.8, 412.3].map((v) => slant(32, v)),
      { r: [32.5, 541.3, 81.6, 657.4], rad: 1 },
      { r: [87.7, 533.3, 243, 577.3], rad: 1 },
    ],
  },
  tray: { outline: [[37, 189.5], [503.6, 189.5], [503.6, 678], [46, 678], [46, 528], [37, 528]] },
  shroud: {
    top: [{ r: [262, 226, 291, 246], rad: 3, rim: 5, white: 1 }],
    side: [],
    end: 1,
    edge: 55,
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const at = FRONT - D;
    // The steel frame behind the front panel: a hexagon for each of eight fans, smaller holes round them, and dust filters.
    const cut: Hole[] = [];
    for (const v of [192, 312, 432, 552])
      for (const s of [-1, 1]) {
        const p = (x: number, y: number): Pt => [153.5 + s * x, v + y];
        cut.push({ pts: [p(30, -57), p(103, -57), p(113, -34), p(113, 34), p(103, 57), p(30, 57), p(4, 29), p(4, -29)] });
        cut.push({ r: s < 0 ? [23.3, v - 34, 27.5, v + 34] : [W - 27.5, v - 34, W - 23.3, v + 34], rad: 1.5 });
      }
    for (const v of [252, 372, 492]) {
      for (const s of [0, 1]) cut.push({ pts: ([[23.3, -17], [29.5, -21], [35, -18], [35, 18], [29.5, 21], [23.3, 17]] as Pt[]).map(([u, y]) => [s ? W - u : u, v + y]) });
      if (v !== 372) cut.push({ pts: [[153.5, v - 22], [174, v], [153.5, v + 22], [133, v]] });
    }
    for (const s of [0, 1])
      for (const [a, b] of [[106, 146], [598, 638]] as Pt[]) cut.push({ r: s ? [W - 35, a, W - 23.3, b] : [23.3, a, 35, b], rad: 3 });
    k.plate('front', [IN, TOP, W - IN, BASE], at - 1.5, at, m.shell, cut);
    k.mesh('front', [18, 100, W - 18, 642], at - 2, DUST, [], 0, m.dark);
    // The panel stands off the frame on a solid piece at the top and one at the bottom, open between them.
    const run = Math.hypot(37, 17);
    for (const f of [k.corner([FRONT, 16], [690, 33]), k.corner([690, W - 33], [FRONT, W - 16])]) {
      const near = f.elements[0]! > 0;
      const p = (pts: Pt[]) => pts.map(([u, v]): Pt => [near ? u : run - u, v]);
      k.plate(f, p([[0, TOP], [run, 25], [run, 108], [11, 94], [0, 94]]), -1.5, 0, m.shell);
      k.plate(f, p([[0, 648], [run, 628], [run, BASE], [0, BASE]]), -1.5, 0, m.shell);
    }
    k.plate('bottom', [[FRONT, 16], [690, 33], [690, W - 33], [FRONT, W - 16]], -1.5, 0, m.shell);
    // The steel front panel, folded back round its edge, its holes in columns.
    const u0 = 153.5 - 4.5 * P - 2;
    const field: Rect = [u0, 372 - 26 * Q, W - u0, 372 + 23 * Q];
    k.plate('front', [32.5, 20, W - 32.5, BASE], -1.4, 0, m.shell, [{ r: field, rad: 2 }], 2);
    for (const [a, b, w] of [[-26, -23, 0.12], [-23, -19, 0.145], [-19, 15, 0.18], [15, 19, 0.16], [19, 23, 0.13]] as const) holes(k, 372 + a * Q, 372 + b * Q, w);
    for (const u of [32.5, W - 33.7]) k.box('front', [u, 21, u + 1.2, BASE - 1], -8, -1.4, m.shell);
    for (const v of [20, BASE - 1.2]) k.box('front', [32.5, v, W - 32.5, v + 1.2], -8, -1.4, m.shell);
    // Corsair's sails glow behind it, on a plate where four fans meet.
    k.plate('front', [[153.5, 343], [181, 372], [153.5, 401], [126, 372]], -24, -22.6, m.shell);
    sails(k, 'front', 153.5, 372, 21, -5, o.light());
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    // The body's top is open under a raised roof.
    k.plate('top', [BACK, IN, FRONT, W - IN], -TOP - 1.5, -TOP, m.shell, [{ r: [40, 34, 628, W - 34], rad: 3 }]);
    // The roof: two level wings and a perforated valley between them, on four rubber posts.
    for (const s of [0, 1]) {
      const p = (pts: Pt[]) => pts.map(([u, v]): Pt => [s ? W - u : u, v]);
      k.plate('front', p([[13.5, 0], [96, 0], [108.6, 10.4], [108.6, 13], [107, 13], [95, 3], [13.5, 3]]), BACK - D, FRONT - D, m.shell);
      for (const x of [29, 638]) k.disc('top', x, s ? W - 25 : 25, 8, -TOP, -3, m.rubber);
    }
    const vent: Rect = [30, 128, 640, 179];
    k.plate('top', [BACK, 107, FRONT, W - 107], -13, -10.4, m.shell, [{ r: vent, rad: 2 }]);
    k.mesh('top', vent, -11, { k: 'y', p: 11, q: 19, open: 0.28 });
    k.mesh('top', vent, -12.6, DUST, [], 0, m.dark);
    // The strip with the ports slopes down to the front panel.
    const f = k.slope([FRONT, TOP], [691, 25]);
    k.plate(f, [[16, 0], [W - 16, 0], [W - 33, 39.5], [33, 39.5]], -1.5, 0, m.shell);
    const v = 20;
    k.plate(f, [84, v - 5, 98.7, v + 5], 0, 0.5, o.light(), [{ r: [85.4, v - 3.6, 97.3, v + 3.6], rad: 2.6 }], 3.6);
    k.plate(f, [85.4, v - 3.6, 97.3, v + 3.6], 0, 0.8, m.shell, [], 2.6);
    k.ring(f, 91.3, v, 2, 0.3, 0.9, m.logo);
    k.plate(f, [107, v - 2.6, 112.4, v + 2.6], 0, 0.6, o.white ? m.shell : m.trim, [], 2.6);
    ports(k, f, 'u', v, [['usb3', 124.7], ['usb3', 141], ['usb3', 156.8], ['usb3', 172.9], ['c', 190.6], ['c', 204]], 0, true);
    for (const y of [v - 4, v + 4]) k.disc(f, 219.6, y, 2.6, 0, 0.4, m.dark);
  },
  bottom(k) {
    const { W, D, H, m } = k;
    const vent: Rect = [44, 88, 262, 250];
    k.plate('bottom', [BACK, IN, FRONT, W - IN], -2, 0, m.shell, [{ r: vent, rad: 3 }]);
    k.mesh('bottom', vent, -1, HEX);
    k.plate('bottom', [vent[0] - 6, vent[1] - 6, vent[2] + 6, vent[3] + 6], 0, 3, m.dark, [{ r: vent, rad: 2 }], 3);
    k.mesh('bottom', vent, 1.5, DUST, [], 2, m.dark);
    // Four feet, each cut away towards the middle.
    for (const [a, b] of [[15.7, 56], [612, 652]] as Pt[])
      for (const s of [0, 1]) {
        const p = (pts: Pt[]) => pts.map(([u, v]): Pt => [s ? W - u : u, v]);
        k.plate('front', p([[16.4, BASE], [64, BASE], [41, H - 2], [17, H - 2]]), a - D, b - D, m.shell);
        k.box('front', s ? [W - 38, H - 2, W - 20, H] : [20, H - 2, 38, H], a - D + 3, b - D - 3, m.rubber);
      }
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    // The body's frame on both sides, screwed together at the corners.
    const open: Rect = [31, 40, 636, 661];
    k.plate('side', [BACK, TOP, FRONT, BASE], -IN - 1.5, -IN, m.shell, [{ r: open, rad: 9 }]);
    k.plate('far', [D - FRONT, TOP, D - BACK, BASE], -IN - 1.5, -IN, m.shell, [{ r: [D - open[2], open[1], D - open[0], open[3]], rad: 9 }]);
    for (const [x, y] of [[23, 30], [48, 30], [23, 55], [645, 30], [620, 30], [645, 55], [23, 670], [48, 670], [23, 645], [645, 670], [620, 670], [645, 645]] as Pt[]) k.disc('side', x, y, 3.6, -IN, -IN + 1, m.shell, 3);
    for (const y of [102, 344, 584]) k.disc('side', 645, y, 4.4, -IN, -IN + 3, m.dark, 4);
    // Both doors: a flat strip at the back, a wider one at the front that turns in to meet the panel, glass or steel between.
    for (const near of [true, false]) {
      if (near && o.open) continue;
      const f = near ? 'side' : 'far';
      const r = (a: number, b: number): Rect => (near ? [a, 9, b, 679] : [D - b, 9, D - a, 679]);
      const w = (u: number) => (near ? u : W - u);
      k.plate(f, r(8, 46), -1.6, 0, m.shell);
      k.box(f, r(8, 9.6), -13, -1.6, m.shell);
      k.plate(f, r(602, 652), -1.6, 0, m.shell);
      k.plate(near ? k.corner([652, w(0)], [687, w(13)]) : k.corner([687, w(13)], [652, w(0)]), [0, 9, Math.hypot(35, 13), 679], -1.6, 0, m.shell);
      if (near) glassPanel(k, 'side', [46, 9, 602, 679], -5, 0, [0, 0, 0, 0]);
      else {
        // Steel, with Corsair's holes over the side fans' place.
        const hole: Rect = [D - 91 - 16 * P, 372 - 24.5 * Q, D - 91, 372 - 13.5 * Q];
        k.plate('far', [D - 602, 9, D - 46, 679], -3, -1.4, m.shell, [{ r: hole, rad: 2 }]);
        k.mesh('far', hole, -2, { k: 'y-up', p: P, open: 0.18, at: [hole[0], 372] });
      }
    }
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    const inTray = (z: number) => z - k.trayZ;
    // The far wall, with a window for three fans above the motherboard, and the shelf over the cable space.
    k.plate('tray', [BACK + 2, TOP + 2, FRONT - 2, 678], inTray(WALL) - 1.4, inTray(WALL), m.inner, [
      { pts: WINDOW },
      ...[67.9, 172.4].flatMap((v) => ([[77.2, 93.9], [189.5, 213.5], [309, 332.5], [428, 445]] as Pt[]).map(([a, b]): Hole => ({ r: [a, v - 2.1, b, v + 2.1], rad: 2.1 }))),
    ]);
    k.box('top', [36, WALL, 503.6, k.trayZ - 2], -191, -189.5, m.inner);
    k.box('tray', [502.1, 189.5, 503.6, 678], inTray(WALL), -2, m.inner);
    // The doors behind the tray that hold the drives, seen through its openings.
    const door = inTray(46);
    k.plate('tray', [52, 194, 296, 520], door - 1.4, door, m.inner, [
      ...[236, 320, 487].map((v): Hole => ({ r: [120, v, 156, v + (v > 480 ? 25 : 36)], rad: 3 })),
      ...([[236, 252], [266, 281], [314, 330], [351, 366]] as Pt[]).map(([a, b]): Hole => ({ r: [86, a, 90, b] })),
      { c: [237, 234], rad: 14 },
    ], 4);
    k.ring('tray', 237, 234, 15.5, 1, door, m.inner);
    for (const v of [256, 340]) (k.disc('tray', 191.8, v, 4.8, door, door + 1.2, m.inner), k.disc('tray', 191.8, v, 1.7, door + 1.2, door + 1.3, m.dark));
    // On the wall ahead of the tray: the light controller, and a cover over the front panel's cables.
    k.plate('tray', [514, 321, 606, 371], inTray(WALL), inTray(WALL) + 9, m.inner, [], 3);
    k.plate('tray', [560, 340, 570.5, 350.5], inTray(WALL) + 9, inTray(WALL) + 9.4, m.shell, [], 2);
    k.plate('tray', [[516, 147], [587, 78], [587, 122], [517, 194]], inTray(WALL), inTray(WALL) + 16, m.inner);
    // The box for hard drives beside the power supply's cover.
    const face = -55;
    k.plate('side', [320, 525, 502, 677], face - 1.4, face, m.inner);
    k.plate('side', [341.6, 551, 481.5, 634], face, face + 0.8, m.inner, [{ r: [343, 552.4, 480.1, 632.6], rad: 3.6 }], 5);
    k.plate('top', [320, k.trayZ, 502, W + face - 1.4], -526.4, -525, m.inner, [0, 1, 2, 3].flatMap((i) => [128, 196].map((z): Hole => ({ c: [349 + i * 41.5, z], rad: 5.5 }))));
    for (const x of [320, 500.6]) k.box('front', [-face + 1.4, 526.4, W - k.trayZ, 677], x - D, x + 1.4 - D, m.inner);
    for (const x of [345, 477]) (k.disc('side', x, 534, 4.6, face, face + 7, m.metal), k.disc('side', x, 534, 2, face + 7, face + 7.1, m.dark));
    for (const x of [331, 411, 491]) k.disc('side', x, 655, 2.6, face, face + 1, m.metal);
    // A rest for a long graphics card, sliding in a slot of the tray.
    if (!L.taken || (o.card ?? 0) < 320) {
      k.plate('tray', [355.6, 448, 381, 468], 0, 2, m.inner, [], 1);
      k.box('tray', [355.6, 448, 381, 450], 2, 24, m.inner);
      for (const x of [355.6, 379]) k.box('tray', [x, 450, x + 2, 466], 2, 18, m.inner);
      k.disc('tray', 368, 459, 3, 2, 4, m.metal);
    }
    // Corsair's sliding rails: channels across the case, and bars between them that the fans are screwed to.
    for (const [x, y] of [[34, 40], [592, 40], [612, 92], [612, 642]] as Pt[]) {
      k.box('front', [18, y, W - 17, y + 11], x - D, x + 11 - D, m.inner);
      k.box('front', [17.6, y + 3.4, W - 16.6, y + 7.6], x - D - 0.2, x + 11.2 - D, m.dark);
    }
    const bars = (rad: string): Pt[] => [[19, 32], ...(o.rad === rad ? [] : [[149, 159] as Pt]), [282, 290]];
    for (const [a, b] of bars('top')) k.box('front', [a, 42, b, 54], 46 - D, 591 - D, m.shell);
    for (const [a, b] of bars('front')) k.box('front', [a, 104, b, 641], 615 - D, 624.5 - D, m.shell);
    // The front's fans are screwed to these bars, not to ears of the steel.
    for (const q of k.rails) if (q.zone.startsWith('front')) q.cut = 1;
    k.text('side', 'CORSAIR', 330, 48, 6.4, -16.9, { spacing: 0.12, color: o.white ? '#2b2e35' : '#8d929b' });
    // On the back: the doors' hinges, the place for a second, Mini-ITX system's power button, a cover for iCUE LINK cables, and
    // the thumbscrew cap over the upright slots.
    k.plate('back', [48.9, 94.4, 136.9, 175.6], 0, 1.2, m.shell, [], 5);
    k.plate('back', [59.1, 110, 128.9, 160.6], 1.2, 7, m.shell, [], 1.5);
    k.plate('back', [81.8, 132.6, 95.6, 146.4], 7, 7.3, o.white ? m.trim : m.dark, [{ r: [83, 133.8, 94.4, 145.2], rad: 2.4 }], 3.4);
    k.ring('back', 88.7, 139.5, 2.6, 0.3, 7.1, m.logo);
    k.disc('back', 107, 139.5, 2.8, 7, 7.6, o.white ? m.trim : m.dark);
    k.text('back', 'ITX', 97, 117, 6.4, 7.05, { spacing: 0.2, color: k.shade(-0.18) });
    k.plate('back', [28.3, 505.1, 72.3, 519.2], 0, 5, m.shell, [], 1.5);
    k.text('back', 'LINK', 50, 512, 5.2, 5.05, { spacing: 0.1, color: k.shade(-0.18) });
    k.plate('back', [222, 494.4, 243, 508.4], 0, 0.3, m.dark, [{ r: [223, 495.4, 242, 507.4], rad: 1.6 }], 2.4);
    k.plate('back', [238.4, 442.8, 289.8, 469.4], 0, 9, m.shell, [], 3);
    k.disc('back', 264, 446.6, 4.4, 9, 15, m.metal, 4.1);
    for (const s of [0, 1])
      for (const y of [78.5, 582.5]) {
        const r = (a: number, b: number, c: number, d: number): Rect => (s ? [W - c, b, W - a, d] : [a, b, c, d]);
        k.plate('back', r(22, y + 26, 46, y + 67), 0, 1.4, m.shell, [], 2);
        for (const [u, v] of [[39.5, 33.5], [26, 48], [39.5, 63.5]] as Pt[]) k.disc('back', s ? W - u : u, y + v, 3.6, 1.4, 3, m.metal, 2.8);
        k.disc('top', 7, s ? 18 : W - 18, 4.6, -(y + 66), -y, m.shell);
        k.box('back', r(14.6, y + 2, 21.6, y + 64), 0, 7, m.shell);
      }
    for (const [x, y] of [[34, 27.5], [153.5, 27.5], [273, 27.5], [54, 61.6], [253, 61.6], [21.2, 181], [28.7, 200], [79, 200], [112.5, 185], [143, 211.6], [143, 315], [170.6, 349.5], [204.2, 374.8], [205.6, 415.6], [205.6, 505.6], [235, 527], [77.8, 216.8], [77.8, 362], [77.8, 506.4], [22.6, 529.4], [52, 527], [89.6, 611.5], [89.6, 667], [25.5, 668.6], [236, 667], [272.5, 671]] as Pt[]) (k.disc('back', x, y, 3, 0, 1.2, m.metal, 2.6), k.disc('back', x, y, 1.1, 1.2, 1.3, m.dark));
  },
};
export const CORSAIR_9000D: CaseStyle = BLACK;
