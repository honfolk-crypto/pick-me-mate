/**
 * DeepCool's CH270 Digital: a tall, short Micro-ATX tower whose motherboard stands on its end, ports down, with the
 * graphics card upright at the front, the power supply above the board, and fans down the back. Read off the line drawings
 * in DeepCool's manual (their motherboard holes are at the standard spacing) and its straight-on pictures; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the back, down from the top], widths
 * from the right side. `turned` and `at` give them as the motherboard reads them.
 */
import type { TrayDetails } from './caseDetails';
import { TEAL, screw } from './caseCc360';
import { sign } from './caseCh160';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { loadScreen } from './caseScreens';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const [D, W, H] = [296, 225, 486];
/** Where the lid ends, where the base starts, and how far the panels stand in from the base. */
const LID = 7;
const BASE = 435;
const IN = -0.8;
/** The floor, and the raised part of it that the board's ports and the cards' slots are in. */
const FLOOR = 431;
const PORTS = 422;
/** The face of the steel the power supply hangs on, over the motherboard tray, and the tray's lower edge up there. */
const SHELF = 5;
const STEP = 168.5;
const TRAY = 31.4;

const SQUARE: Pattern = { k: 'square', p: 5.5, open: 0.56 };
const FILTER: Pattern = { k: 'square', p: 1.7, open: 0.5 };

const turned = ([a, b, c, d]: Rect): Rect => [H - d, a, H - b, c];
const at = (x: number, y: number): Pt => [H - y, x];
/** A slit across a corner, for cable ties. */
const slit = (x: number, y: number): Hole => ({ pts: ([[-6, 4.4], [-4.4, 6], [6, -4.4], [4.4, -6]] as Pt[]).map(([a, b]) => at(x + a, y + b)) });

export const CH270_TRAY: TrayDetails = {
  open: [
    { r: turned([53.6, 171, 193.4, 193.7]), rad: 5 },
    // Behind the processor.
    { r: turned([58.2, 206.5, 198.2, 388.4]), rad: 7 },
    { r: turned([19.6, 195.7, 53.6, 248.4]), rad: 5 },
    { r: turned([34.6, 258.4, 53.6, 308.4]), rad: 5 },
    { r: turned([19.6, 331.4, 53.6, 381.5]), rad: 5 },
    { r: turned([227.1, 257.4, 254, 404.3]), rad: 5 },
  ],
  // Lying flat on the case, so standing the way the motherboard reads; and the other way round.
  tiesV: [[160.6, 200], [55.6, 410], [190.6, 410], [247, 200]].map(([x, y]) => [...at(x!, y!), 13]),
  tiesU: [[215.6, 245], [215.6, 365]].map(([x, y]) => [...at(x!, y!), 13]),
  cuts: [slit(32.4, 184), slit(36.9, 188.5), ...[207, 227.3, 247.6].map((x): Hole => ({ r: turned([x - 5, 414.2, x + 5, 415.8]), rad: 0.5 }))],
  etch: [['ITX', H - 332, 210, 5.2], ['I', H - 296, 210, 5.2], ['MICRO-ATX', H - 321, 218, 5.2], ['I+M', H - 292, 218, 5.2]],
};

/** The front's and the back's sheet: 35 columns and 72 rows of square holes, over a filter. */
const sheet = (k: CaseKit, f: 'front' | 'back', white: boolean) => {
  const field: Rect = [16.3, 23.2, 208.8, 419.2];
  k.plate(f, [1.4, LID + 0.4, W - 1.4, BASE - 1], IN - 1.2, IN, k.m.shell, [{ r: field }], 1);
  k.mesh(f, field, IN - 0.6, SQUARE);
  // Its edges are folded back, and the filter lies between them.
  k.plate(f, [2, LID + 1, W - 2, BASE - 1.6], IN - 8, IN - 1.2, k.m.shell, [{ r: [4, LID + 4, W - 4, BASE - 4] }], 1);
  k.mesh(f, [4, LID + 4, W - 4, BASE - 4], IN - 5, FILTER, [], 0, white ? k.m.shell : k.m.dark);
};

/** The opening of the steel roof for two fans, with a waist between them: [from the left side, from the back]. */
const waist: Pt[] = [
  [22.8, 26.1], [22.1, 50.6], [13.8, 65.3], [10.9, 83.5], [10.9, 96.3], [13.8, 114.5], [22.1, 129.2], [22.1, 170.2], [13.8, 184.9], [10.9, 203.1], [10.9, 216], [13.8, 234.2], [22.1, 248.8], [22.8, 274.1],
  [116.6, 274.1], [117.5, 248.3], [125, 234], [127.5, 216], [127.5, 203.1], [125, 185], [117.5, 170.7], [117.5, 128.7], [125, 114], [127.5, 96.3], [127.5, 83.5], [125, 65], [117.5, 51.1], [116.6, 26.1],
];
const roof = ([w, y]: Pt): Pt => [y + 2, W - 1.8 - w];

/** An outline pressed into a plate. */
const press = (k: CaseKit, f: Face, r: Rect, d: number, rad: number, m = k.paint(k.shade(-0.25, k.m.inner))) =>
  k.plate(f, r, d, d + 0.15, m, [{ r: [r[0] + 0.7, r[1] + 0.7, r[2] - 0.7, r[3] - 0.7], rad: rad - 0.5 }], rad);

export const DEEPCOOL_CH270_DIGITAL: CaseStyle = {
  front1: H,
  accent: TEAL,
  back: {
    slots: 4,
    slotW: 100,
    vent: { k: 'round', p: 6 },
    ventOpen: 1,
    covers: { k: 'square', p: 5.5, open: 0.56 },
    mat: 'inner',
    coverMat: 'inner',
    // The raised part of the floor round the board's ports and the slots [from the right side, from the back].
    outline: [[34, 36], [82.5, 36], [82.5, 197.4], [144, 197.4], [144, 282.4], [34, 282.4]],
  },
  tray: {
    // From the slots up to the power supply, with a corner left open for its cables at the front.
    outline: ([[14, STEP], [210.4, STEP], [210.4, 192.7], [262, 192.7], [262, 418], [14, 418]] as Pt[]).map(([x, y]) => at(x, y)),
  },
  front(k, _L, o) {
    sheet(k, 'front', o.white);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, full of square holes over a filter, with a lip at the front to lift it by.
    const field: Rect = [15.4, 14.7, 281.4, 210.3];
    k.plate('top', [0, 0, D, W], -1.4, 0, m.shell, [{ r: field }], 1);
    k.mesh('top', field, -0.7, SQUARE);
    k.plate('top', [0, 0, D, W], -LID, -1.4, m.shell, [{ r: [1.4, 1.4, D - 1.4, W - 1.4] }], 1);
    k.mesh('top', [2, 2, D - 2, W - 2], -4.4, FILTER, [], 0, o.white ? m.shell : m.dark);
    k.plate('front', [[62, LID], [64.4, 2.8], [160.6, 2.8], [163, LID]], 0, 0.3, m.dark);
    // The steel roof.
    const slots: Hole[] = [18, 122.2].flatMap((w) => ([[29.2, 46.7], [133.3, 166.2], [252.8, 270.5]] as Pt[]).map(([a, b]): Hole => ({ r: [a + 2, W - 1.8 - w - 2.5, b + 2, W - 1.8 - w + 2.5], rad: 2.5 })));
    k.plate('top', [4, 5, 290, W - 5], -9, -7.6, m.inner, [{ pts: waist.map(roof) }, ...slots]);
    for (const x of [27, 192, 271]) for (const w of [9, 216.4]) if (w < 100 || x !== 192) screw(k, 'top', x, W - w, -7.6, 3.2);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - H + 1;
    // The floor: open for the cards' slots and the board's ports, square holes over the rest, and slots for one fan.
    const field: Pt[] = [[16.7, 97], [190.8, 97], [190.8, 163], [279, 163], [279, 205.8], [16.7, 205.8]];
    const slots: Hole[] = [98.5, 202.6].flatMap((z) => ([[68, 83.8], [172, 187.8]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.5, b, z + 2.5], rad: 2.5 })));
    const ties: Hole[] = [22, 87].flatMap((z) => [59, 159, ...(z < 50 ? [239] : [])].flatMap((x) => [z, z + 3.4].map((v): Hole => ({ r: [x - 6, v, x + 6, v + 1.8], rad: 0.9 }))));
    k.plate('bottom', [4, 3, 292, W - 3], d - 1.4, d, m.inner, [{ pts: field }, { r: [37.5, 35.5, 196, 81] }, { r: [198.9, 35.5, 281, 142.5] }, { r: [19, 43.5, 37, 72.8], rad: 8 }, ...ties]);
    k.mesh('bottom', field, d - 0.7, SQUARE, slots.filter((h) => 'r' in h && h.r[1] > 98), 0, m.inner);
    for (const h of slots) if ('r' in h) k.plate('bottom', [h.r[0] - 1.6, h.r[1] - 1.6, h.r[2] + 1.6, h.r[3] + 1.6], d - 1.5, d + 0.1, m.inner, [h], 4);
    // The sides of the raised part.
    for (const r of [[36, 34, 282.4, 35.2], [36, 81.3, 197.4, 82.5], [197.4, 142.8, 282.4, 144], [36, 34, 37.2, 82.5], [197.4, 82.5, 198.6, 144], [281.2, 34, 282.4, 144]] as Rect[]) k.box('bottom', r, PORTS - H + 1, d - 1.4, m.inner);
    // A filter slides in under the fan's place.
    k.plate('bottom', [30, 92, 286, 211], d + 2, d + 4.4, m.dark, [{ r: [36, 98, 280, 205], rad: 2 }], 3);
    k.mesh('bottom', [36, 98, 280, 205], d + 3.4, FILTER, [], 2, m.dark);
    // The base: four walls, open at the back for the cables, turned in underneath, on four flat pads.
    k.plate('front', [0, BASE, W, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('side', [0, BASE, D, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('far', [0, BASE, D, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('back', [0, BASE, W, H - 1], -2, 0, m.shell, [{ r: [41.8, 443.5, 183, 480.4], rad: 5 }, ...[16.7, 29.2].map((u): Hole => ({ r: [u, 452.6, u + 7.8, 470.6], rad: 1.4 }))], 0.6);
    for (const u of [20.6, 33.1]) for (const v of [448.2, 474.7]) (k.disc('back', u, v, 2.9, 0, 0.3, m.shell), k.disc('back', u, v, 1.7, 0.3, 0.4, m.dark));
    k.plate('bottom', [0, 0, D, W], -1.6, 0, m.shell, [{ r: [13, 13, D - 13, W - 13], rad: 3 }], 0.6);
    for (const [a, c] of [[2, 6], [W - 6, W - 2]] as Pt[]) k.box('top', [2, a, D - 2, c], -BASE, 1 - BASE, m.dark);
    for (const [a, c] of [[2, 6], [D - 6, D - 2]] as Pt[]) k.box('top', [a, 2, c, W - 2], -BASE, 1 - BASE, m.dark);
    for (const x of [42, 232]) for (const z of [5, W - 16.4]) k.plate('bottom', [x, z, x + 19.4, z + 11.4], 0, 1, m.rubber, [], 1);
  },
  sides(k, _L, o) {
    const { m } = k;
    // The strip with the ports, beside the glass.
    k.plate('side', [246.6, LID + 0.4, D - 1.4, BASE - 1], IN - 1.4, IN, m.shell, [], 0.8);
    const u = 268.8;
    ports(k, 'side', 'v', u, [['usbY', 79.6], ['usbY', 93.6], ['c', 108.2], ['jack', 121.5]], IN, true);
    // The power button is a flat pyramid in a lit ring, whose four sides each catch the light on their own.
    const v = 61.1;
    k.plate('side', [u - 6.7, v - 6.7, u + 6.7, v + 6.7], IN, IN + 0.3, k.paint(TEAL), [{ r: [u - 5.7, v - 5.7, u + 5.7, v + 5.7], rad: 0.8 }], 1.6);
    const shades = (o.white ? ['#c9cbce', '#a9abaf', '#b9bbbf', '#d8dadc'] : ['#1b1c1f', '#56585c', '#131416', '#6b6d72']).map((c) => k.paint(c, { roughness: 0.35, metalness: 0.6 }));
    const q: Pt[] = [[u - 5.6, v - 5.6], [u + 5.6, v - 5.6], [u + 5.6, v + 5.6], [u - 5.6, v + 5.6]];
    q.forEach((a, i) => k.plate('side', [a, q[(i + 1) % 4]!, [u, v]], IN, IN + 0.4, shades[i]!));
    k.plate('side', [u - 4.6, 133.3, u + 4.6, 137.7], IN, IN + 0.2, m.dark, [], 2);
    k.plate('side', [u - 4.1, 133.8, u + 4.1, 137.2], IN + 0.2, IN + 0.5, m.trim, [], 1.7);
    // The readout behind the base's face, which shows only where it is lit.
    loadScreen(k, 'side', [53, 447, 223, 470.6], 0.1, o.white);
    sign(k, 'side', 236.4, 463, k.paint(TEAL), 12, 0.1);

    // The steel round the open side: tabs with holes, a post beside the strip, and catches for the glass.
    const d = -5.6;
    const top: Pt[] = [[13.6, 24.4], [55, 24.4], [57.1, 20], [57.1, 11.1], [120, 11.1], [121.1, 20], [123, 22.6], [159, 22.6], [161, 20], [162.1, 11.1], [235, 11.1]];
    const low: Pt[] = [[235, 430.9], [162.1, 430.9], [161, 422], [159, 419.8], [123, 419.8], [121.1, 422], [120, 430.9], [57.1, 430.9], [56, 420], [13.6, 418]];
    const holes = [26.6, 46.6, 131.6, 151.6].flatMap((x) => [18.6, 424.4].map((y): Hole => ({ c: [x, y], rad: 2.2 })));
    k.plate('side', [3.7, LID, 244.8, BASE - 1.8], d - 1.4, d, m.inner, [{ pts: [...top, ...low] }, ...holes, { c: [240.4, 49.6], rad: 0.9 }, { c: [240.4, 134.4], rad: 0.9 }]);
    k.box('side', [235, LID, 236.4, BASE - 1.8], d - 14, d - 1.4, m.inner);
    for (const [x, y] of [[8.6, 17.6], [8.6, 424.3], [240.4, 14.6], [240.7, 61.6], [240.7, 121.6], [240.4, 430]] as Pt[]) screw(k, 'side', x, y, d, 3, m.metal);
    for (const y of [91.6, 351.5]) k.box('side', [2.6, y - 5.6, 7.2, y + 5.6], d, d + 1.2, m.metal);
    if (!o.open) glassPanel(k, 'side', [1.4, LID + 0.6, 246, BASE - 1.2], IN - 4, IN, [15.2, 16.9, 14.5, 13.4], 0.8, o.white ? m.shell : m.frit);
    // The other side: a sheet with fine holes over the power supply.
    const f: Rect = [17, 20, 279, 164.6];
    k.plate('far', [1.4, LID + 0.4, D - 1.4, BASE - 1], IN - 1.2, IN, m.shell, [{ r: f }], 1);
    k.mesh('far', f, IN - 0.6, { k: 'square', p: 3, open: 0.46 });
  },
  inside(k, _L, o) {
    const { m } = k;
    sheet(k, 'back', o.white);
    // The steel at the back, and the two rails fans or a radiator are screwed to.
    k.plate('back', [4, LID + 1, W - 4, BASE - 3], -14, -12.6, m.inner, [{ r: [11, 25, 214, 420] }]);
    for (const z of [103.7, 208.3]) {
      const holes: Hole[] = ([[32, 123], [128, 219], [224, 315], [320, 411]] as Pt[]).map(([a, b]) => ({ r: [z - 2.6, a + 1.6, z + 2.6, b - 1.6], rad: 2.6 }));
      k.plate('back', [z - 8, 15.5, z + 8, 430], -15.4, -14, m.inner, holes, 3);
      press(k, 'back', [z - 5.4, 29, z + 5.4, 415], -14, 5);
      for (const v of [20.6, 425]) screw(k, 'back', z, v, -14, 3, m.metal);
    }
    for (const q of k.rails) if (q.zone === 'side') q.cut = 1;

    // The steel over the tray that the power supply's bracket hangs on, with places for it every 15 mm.
    const face = SHELF - W;
    const rows: Hole[] = [28.1, 153.1].flatMap((y) => Array.from({ length: 16 }, (_, i): Hole => ({ r: [28.6 + i * 15, y - 2.5, 40.6 + i * 15, y + 2.5], rad: 0.4 })));
    const round: Hole[] = [38.1, 143.1].flatMap((y) => [
      ...([[68, 97.1], [99.9, 129], [131.4, 160.5], [163.5, 192.7], [234.9, 264]] as Pt[]).map(([a, b]): Hole => ({ r: [a, y - 2.5, b, y + 2.5], rad: 2.5 })),
      ...[25, 32.5, 40, 47.5, 55, 62.5, 198.2, 205.7, 213.2, 220.7, 228.2].map((x): Hole => ({ c: [x, y], rad: 2.5 })),
    ]);
    k.plate('side', [14, 18.6, 279, STEP], face - 1.4, face, m.inner, [{ r: [28, 45.6, 143.6, 135.6], rad: 6 }, { r: [152.7, 45.6, 270, 135.6], rad: 6 }, ...rows, ...round]);
    k.box('side', [14, STEP - 1.4, 262, STEP], face, TRAY - W, m.inner);
    // The two brackets joining it to the tray.
    for (const [a, b, xs] of [[17, 54.6, [23, 48.2]], [192.4, 211.4, [201.8]]] as [number, number, number[]][]) {
      k.plate('side', [a, STEP, b, 177.7], TRAY - W, TRAY - W + 1.4, m.inner, [], 1.5);
      for (const x of xs) screw(k, 'side', x, 173.6, TRAY - W + 1.4, 2.8, m.metal);
    }
    // The bracket: a plate behind the power supply's fan, and the part at the back its own screws go through.
    k.plate('side', [20.5, 22.6, 127.6, 167], face, face + 1.2, m.inner, [{ r: [38.6, 38.1, 117.6, 143.1], rad: 5 }]);
    for (const x of [96.4, 118.4]) for (const y of [28.1, 153.1]) k.plate('side', [x - 4, y - 4.6, x + 4, y + 4.6], face + 1.2, face + 1.5, m.inner, [{ r: [x - 2.5, y - 2.5, x + 2.5, y + 2.5] }], 1);
    k.plate('back', [[SHELF, 14], [35, 14], [35, 25], [15.7, 43], [15.7, 127], [31, 142], [31, 167], [SHELF, 167]], -21.7, -20.4, m.inner, [{ c: [11.2, 137.6], rad: 3 }, { c: [11.2, 161.6], rad: 3 }]);
    for (const u of [20.4, 30.2]) screw(k, 'back', u, 18.8, -20.4, 2.8, m.metal);
    // The power lead: from the inlet over the hole in the floor, up the back to the power supply.
    k.plate('side', [16, 384, 40, FLOOR - 1.4], 44 - W, 73 - W, m.dark, [], 2.5);
    k.plate('side', [[21, 384], [29, 384], [17, 180], [17, 66], [9, 66], [9, 180]], 54 - W, 61.5 - W, m.dark);
    k.plate('side', [4, 40, 20, 68], 45 - W, 70 - W, m.dark, [], 3);

    // The drive plate behind the processor's opening, as the motherboard reads it.
    const back = -3.2;
    k.plate('tray', ([[57, 219], [71, 219], [71, 218], [79.5, 209.6], [178.5, 209.6], [187, 218], [187, 219], [199.4, 219], [199.4, 376.7], [179, 376.7], [179, 359.8], [79, 359.8], [79, 376.7], [57, 376.7]] as Pt[]).map(([x, y]) => at(x, y)), back - 1.2, back, m.inner,
      ([[81.4, 274.8], [176.6, 274.8], [98.1, 269.2], [159.8, 269.2], [81.4, 319.2], [176.6, 319.2], [98.1, 345.8], [159.8, 345.8], [66.5, 235], [191.5, 235], [66.5, 360], [191.5, 360]] as Pt[]).map(([x, y]): Hole => ({ c: at(x, y), rad: 2 })));
    press(k, 'tray', turned([73, 213.4, 184.9, 376]), back, 6);
    for (const [a, b, c] of [[81, 222.1, 176.2], [97.7, 254.1, 159.4], [114.5, 286, 142.7]] as [number, number, number][]) press(k, 'tray', turned([a, b, c, 359]), back, 4);
    for (const x of [63.2, 193.2]) for (const y of [225, 370]) {
      k.disc('tray', ...at(x, y), 2.8, back, back + 1, m.metal);
      k.disc('tray', ...at(x, y), 4, back - 4.4, back - 1.2, m.dark);
    }
    // A thumbscrew for each slot, on the raised part's left.
    for (let i = 0; i < 4; i++) screw(k, 'side', 209.1 + i * 20.32, 426.8, 144 - W, 3.4, m.metal);
  },
};
