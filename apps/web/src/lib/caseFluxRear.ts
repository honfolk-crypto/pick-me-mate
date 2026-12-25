/**
 * Antec's Flux Rear: a mid tower with the power supply in a chamber at the bottom front, lying across the case with its
 * socket behind the right side panel, and two fans on a low deck behind it blowing up at the graphics card. Read off the
 * scale drawings in Antec's manual and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. Sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the steel back stands, where the front piece starts, the body's underside, and the lower edge of the glass. */
const BACK = 13;
const FRONT = 440;
const BASE = 450;
const SKIRT = 356;
/** The steel the front fans are screwed to, and the back wall and the lid of the power supply's chamber. */
const STEEL = 426.5;
const WALL = 271;
const LID = 340;
/** The deck the two bottom fans stand on. */
const DECK = 392;

const FINE: Pattern = { k: 'round', p: 3.2, q: 5.5, open: 0.36 };
const HEX: Pattern = { k: 'hex', p: 6, open: 0.66 };
const ring = (c: Pt[], by: number): Pt[] => {
  const [x, y] = [0, 1].map((i) => (Math.min(...c.map((p) => p[i]!)) + Math.max(...c.map((p) => p[i]!))) / 2) as Pt;
  return c.map(([a, b]): Pt => [a + Math.sign(a - x) * by, b + Math.sign(b - y) * by]);
};
/** Keyholes for a 2.5 inch drive: a wide top that narrows. */
const KEY: Pt[] = [[-5, -12], [5, -12], [5, 1], [1.6, 6], [1.6, 13], [-1.6, 13], [-1.6, 6], [-5, 1]];

export const FLUX_REAR_TRAY: TrayDetails = {
  open: [
    { r: [50.5, 24, 111, 41], rad: 4 },
    { r: [185.5, 24, 246.5, 41], rad: 4 },
    { r: [54.5, 55, 104.5, 77.5], rad: 3 },
    { r: [129, 55, 178.5, 77.5], rad: 3 },
    { pts: [[187, 55], [247, 55], [247, 69.5], [239.5, 77.5], [187, 77.5]] },
    // Behind the processor.
    { r: [36.5, 84.5, 201.5, 219], rad: 6 },
    { r: [33, 255.5, 61.5, 276.5], rad: 4 },
    { pts: [[243, 82], [251, 73], [268, 73], [268, 215.5], [243, 215.5]] },
    { r: [243, 231.5, 268, 338], rad: 3 },
    { r: [186.5, 291, 241.8, 312], rad: 3 },
    { r: [32, 291, 178.5, 312], rad: 4 },
    { r: [32, 344, 178.5, 369], rad: 4 },
    { r: [186.5, 344, 250, 369], rad: 4 },
    ...[112.5, 232.5].map((y) => ({ r: [283.5, y + 5, 321.5, y + 88] as Rect, rad: 5, rim: 5, slit: 'chevron' as const })),
  ],
  cuts: [
    { r: [338.5, 231, 343, 319], rad: 2.2 },
    { r: [368.5, 231, 373, 319], rad: 2.2 },
    ...[343.5, 383.5].flatMap((x) => [97, 151].map((y): Hole => ({ pts: KEY.map(([a, b]): Pt => [x + a, y + b]) }))),
  ],
  tiesU: [[159.5, 49.5, 20], [259.5, 55.5, 20]],
  tiesV: [[315, 94, 20], [222, 99, 20], [336.5, 216, 20], [159, 328.5, 20]],
  screws: [[226, 329], [403, 216]],
  taps: [[130, 32.5], [166, 32.5], [46, 76], [117, 76]],
  wells: [[386.5, 67]],
  press: [[[209.5, 84.5], [234.5, 84.5], [234.5, 276], [190, 276], [190, 264], [174, 264], [174, 276], [70, 276], [70, 247], [34, 247], [34, 227.5], [209.5, 227.5]]],
};

/** The hexagon vent round the rear fan, and the pads its slots are cut in. */
const CROSS: Pt[] = [[121.5, 62.5], [201.5, 62.5], [201.5, 105.5], [222.5, 105.5], [222.5, 157.5], [201.5, 157.5], [201.5, 196.5], [121.5, 196.5], [121.5, 157.5], [100, 157.5], [100, 105.5], [121.5, 105.5]];
const PADS: Rect[] = [94, 209].flatMap((u) => [60, 165].map((v): Rect => [u, v, u + 19.5, v + 38]));

export const FLUX_REAR: CaseStyle = {
  front1: FRONT,
  trayEnd: STEEL - 1,
  back: {
    slots: 7,
    slotW: 91,
    vent: HEX,
    ventPts: CROSS,
    ventScrews: [],
    covers: { k: 'hex', p: 4.4, open: 0.6 },
    coverMat: 'shell',
    cuts: [98.6, 108.6, 213.6, 223.8].flatMap((u) => [62.5, 167.5].map((v): Hole => ({ r: [u - 2.6, v, u + 2.6, v + 33], rad: 2.6 }))),
    areas: [
      { r: [34.5, 22, 216, 49], p: HEX },
      { r: [200.5, 213, 221.5, 357.5], p: HEX },
      { r: [24, 389.5, 214, 438.5], p: HEX },
    ],
  },
  tray: { outline: [[23.5, 6], [STEEL - 1, 6], [STEEL - 1, LID + 9], [WALL, LID + 9], [WALL, DECK], [23.5, DECK]] },
  front(k, _L, o) {
    const { W, D, m } = k;
    const at = (d: number) => d - D;
    // The front piece draws in 5.5 mm on both sides over its 20 mm.
    const out: Pt[] = [[0, 0], [W, 0], [W, BASE], [0, BASE]];
    const rim: Pt[] = [[5.5, 1.6], [W - 5.5, 1.6], [W - 5.5, BASE - 2.6], [5.5, BASE - 2.6]];
    const hole: Pt[] = [[14, 5], [187.5, 5], [187.5, BASE - 4], [14, BASE - 4]];
    for (let j = 0; j < 4; j++) {
      const q = (j + 1) % 4;
      const inward = (p: Pt): Pt => [Math.min(W - 9, Math.max(9, p[0])), Math.min(BASE - 5, Math.max(4.5, p[1]))];
      k.loft('front', [out[j]!, out[q]!, inward(out[q]!), inward(out[j]!)], [rim[j]!, rim[q]!, inward(rim[q]!), inward(rim[j]!)], at(FRONT + 0.4), 0, m.shell);
    }
    k.plate('front', [6, 2, W - 6, BASE - 3], -1.6, 0, m.shell, [{ pts: hole }]);
    // The wooden strip, and the mesh door beside it in a dark, sloping gap.
    k.plate('front', [178.8, 5.4, 187.3, BASE - 4.4], -4, -0.2, m.wood, [], 0.4);
    k.box('front', [177.4, 5.4, 178.8, BASE - 4.4], -9, -1, m.dark);
    k.plate('front', [14, 5, 178, BASE - 4], -13, -12, m.dark, [{ r: [30, 40, 166, 360] }]);
    const mesh: Rect = [17.5, 8, 176, BASE - 6];
    k.plate('front', [15.8, 6.4, 177.4, BASE - 5], -2, -0.2, m.shell, [{ r: mesh, rad: 1 }], 1);
    k.mesh('front', mesh, -1, FINE);
    k.text('front', 'Antec', 210.5, 425.5, 7.2, 0.05, { weight: 500, spacing: 0.06, color: o.white ? '#7d8085' : '#b4b7bc' });
    k.box('front', [48, BASE - 2.4, 138, BASE - 0.4], -6, -1.5, m.dark);
    // The steel behind it, open for two fans.
    const fans = [129, 269.5];
    k.plate('front', [2, 6, W - 2, BASE - 2], at(STEEL - 1.4), at(STEEL), m.inner, [
      ...fans.map((v): Hole => ({ c: [98.5, v], rad: 66 })),
      ...fans.flatMap((v) => [-62.2, 62.2].flatMap((u) => [-62.2, 62.2].map((y): Hole => ({ c: [98.5 + u, v + y], rad: 2.4 })))),
      { r: [180, 32, 190, 92], rad: 3 },
      { r: [30, 372, 205, 438], rad: 6 },
    ]);
    for (const [u, r] of [[1.5, 'l'], [W - 1.5, 'r']] as [number, string][]) k.box('front', r === 'l' ? [u, 6, u + 1.4, BASE - 2] : [u - 1.4, 6, u, BASE - 2], at(STEEL), at(FRONT), m.inner);
  },
  top(k) {
    const { W, m } = k;
    // The lift-off roof, a sheet of fine holes, over a frame with two bars across.
    const f: Rect = [30, W - 192.5, STEEL - 0.5, W - 22];
    k.plate('top', [BACK, 0.4, FRONT, W - 0.4], -1.4, 0.6, m.shell, [{ r: f }], 1);
    k.mesh('top', f, -0.4, FINE);
    k.plate('top', [BACK + 2, 3, FRONT - 1, W - 3], -7, -5.8, m.inner, [
      ...([[34, 150], [166, 282], [298, 414]] as Pt[]).map(([a, b]): Hole => ({ r: [a, 88, b, 194], rad: 5 })),
      ...[80, 202].flatMap((v) => ([[44, 78], [100, 134], [166, 200], [222, 256], [288, 322], [344, 378]] as Pt[]).map(([a, b]): Hole => ({ r: [a, v - 2.2, b, v + 2.2], rad: 2.2 }))),
    ]);
    const v = 24.5;
    ports(k, 'top', 'u', v, [['jack', 313.5], ['c', 331], ['usb', 353.5], ['usb', 375.5]], 0.6, true);
    for (const [x, s] of [[293, 4.2], [401, 6.8]] as Pt[]) {
      k.plate('top', [x - s, v - s, x + s, v + s], 0.6, 0.75, m.dark, [], 1.2);
      k.plate('top', [x - s + 0.6, v - s + 0.6, x + s - 0.6, v + s - 0.6], 0.75, 1.6, m.shell, [], 0.9);
    }
    k.ring('top', 401.4, v, 2.8, 0.6, 1.65, m.logo);
    k.box('top', [397.6, v - 0.35, 400.6, v + 0.35], 1.6, 1.8, m.logo);
  },
  bottom(k) {
    const { W, m } = k;
    const f: Rect = [33.6, 37, 428, 202.6];
    k.plate('bottom', [BACK, 0.4, FRONT, W - 0.4], -1.4, 0, m.shell, [{ r: f, rad: 4 }], 1);
    k.mesh('bottom', f, 0.4, { k: 'round', p: 2.6, open: 0.4 }, [], 4);
    line(k, 'bottom', box([f[0] - 2, f[1] - 2, f[2] + 2, f[3] + 2]), 0, 1);
    // The steel floor under the filter, a bar across it below the chamber's back wall.
    k.mesh('bottom', [40, 48, 402, 190], -2.6, { k: 'round', p: 7, open: 0.5 }, [{ r: [275, 48.6, 291, 189.4] }], 0, m.inner);
    for (const [a, b, z0, z1] of [[BACK + 1, 94, 23, 85.5], [360, FRONT - 0.5, 368, 431.5]] as [number, number, number, number][]) for (const v of [1, W - 29]) {
      k.taper('bottom', [a, v, b, v + 28], [z0, v + 5, z1, v + 23], 0, 9.4, m.shell);
      k.box('bottom', [z0 + 1, v + 6, z1 - 1, v + 22], 9.4, 11, m.rubber);
    }
    for (const x of [100, 226, 266, 352]) k.disc('bottom', x, 226, 1.6, 0, 0.1, m.dark);
  },
  sides(k, _L, { open }) {
    const { D, W, m } = k;
    // Both sides: a rail along the top with the panels' clips, posts, and a rail along the floor.
    for (const f of ['side', 'far'] as const) {
      const r = ([a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
      const e = -4.6;
      k.plate(f, r([BACK + 1, 5.6, FRONT - 1, BASE - 2]), e - 1.2, e, m.inner, [{ r: r([23.5, 22.6, STEEL - 1, 440]), rad: 2 }, ...[123, 330].map((x): Hole => ({ c: [f === 'side' ? x : D - x, 13.5], rad: 3.2 }))]);
      for (const x of [98, 355]) for (const [a, b] of [[-11, -5], [-4, 4], [5, 11]] as Pt[]) k.box(f, r([x + a, 10.8, x + b, 16.4]), e, e + 0.2, m.dark);
      for (const [x, y] of [[27, 15], [427, 14.5], [429, 442], [27, 440]] as Pt[]) screw(k, f, f === 'side' ? x : D - x, y, e, 3);
    }
    if (!open) glassPanel(k, 'side', [BACK + 0.4, 0.6, FRONT - 0.4, SKIRT - 0.4], -4, 0, [20, 26, 15, 18], 1.5);
    // Under the glass a panel of fine holes, held from the back; the right side panel has the same field in one sheet.
    const f: Rect = [18, 362, 434, 444];
    k.plate('side', [BACK, SKIRT, FRONT - 0.4, BASE], -1.4, 0, m.shell, [{ r: f }]);
    k.mesh('side', f, -0.7, FINE);
    const far: Rect = [D - f[2], f[1], D - f[0], f[3]];
    if (!open) {
      k.plate('far', [D - FRONT + 0.4, 0.6, D - BACK, BASE], -1.4, 0, m.shell, [{ r: far }]);
      k.mesh('far', far, -0.7, FINE);
    }
    for (const v of [373.5, 434.5]) thumb(k, 'back', W - 12, v, 11);
    k.box('back', [W - 13.5, SKIRT, W - 0.5, BASE - 2], 0, 1, m.shell);
    // Tabs the side panels hook on.
    for (const u of [[6, 28, 11.5, 54], [W - 11.5, 28, W - 6, 54]] as Rect[]) k.box('back', u, 0, 1.2, m.inner);
  },
  inside(k, L) {
    const { W, D, m } = k;
    const inner = m.inner;
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    // The chamber at the front: its lid and back wall, and the plate the power supply is screwed to at the far side.
    k.plate('top', [WALL, 9, STEEL - 1, W - 5], -LID - 1.4, -LID, inner, [], 1);
    k.plate('front', [5, LID, W - 9, BASE - 2], WALL - D, WALL + 1.2 - D, inner, [{ r: [20, 360, 120, 436], rad: 6 }]);
    line(k, 'top', box([WALL + 6, 14, STEEL - 6, W - 12]), -LID, 0.8);
    const back = (x: number) => D - x;
    k.plate('far', [back(STEEL - 1), LID + 9, back(WALL), 442], -6.6, -5.4, inner, [
      { pts: ([[412, 358], [311, 358], [311, 366], [276.5, 366], [276.5, 420], [286, 424], [286, 438], [391, 438], [391, 431], [415, 431], [421, 425], [421, 379], [412, 379]] as Pt[]).map(([x, y]): Pt => [back(x), y]) },
      ...([[418.5, 361], [304.5, 361], [280, 361], [418.5, 371], [280, 426], [418.5, 435], [394.5, 435.5], [280, 435]] as Pt[]).map(([x, y]): Hole => ({ c: [back(x), y], rad: 2 })),
    ]);
    // The fans' deck, sunk behind it: a tray with raised edges, open under both fans.
    const deck: Rect = [26, 42, WALL - 1, W - 8];
    k.plate('top', deck, -DECK - 1.2, -DECK, inner, [90, 210].map((x): Hole => ({ c: [x, 141], rad: 56 })), 1);
    k.box('side', [deck[0], 366, deck[2], DECK], deck[3] - W - 1.2, deck[3] - W, inner);
    k.box('side', [deck[0], 366, deck[2], DECK], deck[1] - W, deck[1] - W + 1.2, inner);
    // The plate over the drive bay behind the processor, with its two grips.
    k.plate('tray', [36, 71, 144.5, 219], -8, -6.8, inner, [{ r: [45, 95.5, 134, 211], rad: 5 }, ...[[36.6, 110, 41, 149], [36.6, 169, 41, 193.5], [138, 110, 143.5, 149], [138, 169, 143.5, 193.5]].map((r): Hole => ({ r: r as Rect, rad: 2 }))]);
    // Behind the tray: a 2.5 inch bracket, three straps, and the lead to the power supply.
    k.plate('tray', [328, 80, 401, 180], -9, -7.8, inner, [...[343.5, 383.5].flatMap((x) => [100, 154].map((y): Hole => ({ c: [x, y], rad: 2 })))], 2);
    for (const [a, b, y] of [[329, 415, 216], [329, 415, 334.5], [152, 238, 328.5]] as [number, number, number][]) {
      k.box('tray', [a, y - 5.5, b, y + 5.5], -11, -9.8, m.rubber);
      k.box('tray', [b - 33, y - 8, b - 19, y + 8], -12.6, -11, m.rubber);
    }
    // The label by the front, and the card's support on its two slots.
    k.plate('tray', [340.5, 183, 398.5, 201], 0, 0.3, k.paint('#c9cbce'), [], 0.8);
    k.text('tray', 'FLUX', 360, 192, 7, 0.35, { weight: 800, spacing: 0.02, color: '#3a3c40' });
    k.text('tray', 'REAR', 386, 193.8, 3.8, 0.35, { weight: 800, spacing: 0.02, color: '#3a3c40' });
    k.plate('tray', [363, 274.5, 379.5, 304], 0, 1.4, m.dark, [281, 293].map((y): Hole => ({ c: [371.2, y], rad: 2 })), 3);
    // It swings out under the card's end; without a card it lies along the tray.
    const reach = L.taken ? 60 : 14;
    k.box('tray', [349.5, 304, 399.5, 306], 0, reach, m.dark);
    k.box('tray', [310, 302.5, 349.5, 309.5], reach - 12, reach, m.rubber);
    // On the back: pressed outlines, the upright bracket for a card standing up, and the socket for the power lead.
    for (const p of PADS) line(k, 'back', box(p), 0, 0.8);
    line(k, 'back', ring(CROSS, 3.6), 0, 0.8);
    line(k, 'back', box([18, 385, 221, 442]), 0, 0.9);
    line(k, 'back', [[32, 363], [32, 52], [90, 52], [90, 207], [225, 207], [225, 364], [197, 364], [197, 209.5], [144, 209.5], [144, 222], [40, 222], [40, 363]], 0, 0.9);
    k.plate('back', [157, 212, 194.5, 366], 0, 4, m.shell, [{ r: [163, 220, 184.5, 359], rad: 3 }], 1);
    k.mesh('back', [163, 220, 184.5, 359], 3, HEX);
    k.box('back', [147, 217, 157, 362], 0, 15, m.shell);
    thumb(k, 'back', 191, 289, 9);
    const inlet: Pt[] = [[76, 425], [90, 411.5], [117, 411.5], [131.5, 425], [117, 438], [90, 438]];
    k.plate('back', inlet, 0.2, 1.6, m.rubber, [{ r: [89.5, 414, 119, 435.5], rad: 2 }]);
    k.plate('back', [89.5, 414, 119, 435.5], -1, 3.6, m.rubber, [{ pts: [[92.5, 416.5], [116, 416.5], [116, 428], [111, 433], [97.5, 433], [92.5, 428]] }], 2);
    k.box('back', [92.5, 416.5, 116, 433], -14, -12, m.dark);
    for (const [a, b] of [[96.6, 423], [103.5, 427], [110.5, 423]] as Pt[]) k.box('back', [a - 0.8, b - 2, a + 0.8, b + 2], -12, 1, m.metal);
    for (const [u, v] of [[80.3, 425], [126.8, 425], [26, 54], [26, 204.4], [26, 356.5], [48, 378.5], [188, 378.5], [218.5, 369]] as Pt[]) screw(k, 'back', u, v, u === 80.3 || u === 126.8 ? 1.6 : 0);
    // The latches of the roof.
    for (const u of [49, 189]) k.plate('back', [u - 4.6, 7, u + 4.6, 19], 0, 1.4, m.shell, [], 2);
    k.plate('back', [82, 13.5, 156, 19], 0, 5, m.shell, [], 2);
  },
};
