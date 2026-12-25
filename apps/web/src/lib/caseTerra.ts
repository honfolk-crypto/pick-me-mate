/**
 * Fractal Design's Terra, a 10.4 litre Mini-ITX case with a walnut foot to its front: the motherboard hangs upside down
 * on one side of a sliding wall and the graphics card stands on the other. The outside is read from the scale drawings in
 * Fractal's manual, the inside from those and its straight-on photos; see docs/CASE_LOOKS.md. The wall is drawn in the
 * middle one of its seven places. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const D = 343;
const W = 153;
const H = 218;
/** Where the back frame ends and the front plate starts. */
const BACK = 8;
const FRONT = 335;
/** 35 slots across, each broken once, at two heights in turn. */
const SLOTS = Array.from({ length: 35 }, (_, i) => 35.2 + i * 8.012);
const far = (r: Pt[]): Pt[] => r.map(([x, y]): Pt => [D - x, y]).reverse();

export const TERRA_TRAY: TrayDetails = {
  // The motherboard's side of the wall, then the power supply's.
  open: [
    { r: [42, 55.8, 166.5, 192.9], rad: 3 },
    { pts: [[217, 86.9], [231.1, 86.9], [231.1, 66], [304.7, 66], [304.7, 80], [309.7, 86], [309.7, 156.3], [217, 156.3]] },
    { r: [180.6, 120.6, 206.1, 149.6], rad: 2 },
    { r: [180.6, 81.7, 206.1, 110.8], rad: 2 },
  ],
  cuts: [
    ...[[321.2, 325.1], [311.6, 315.5], [217.2, 221.1], [207.6, 211.8]].flatMap(([a, b]) => [[55.1, 71.7], [159.2, 175.7]].map(([c, d]): { r: Rect; rad: number } => ({ r: [a!, c!, b!, d!], rad: 1.9 }))),
    { r: [186, 170.2, 202.4, 174.2], rad: 2 },
  ],
  holes: [[35, 61.9, 1.6], [20.2, 61.2, 2.2], [290.5, 161.5, 1.4]],
};

/** A side panel: its outline down to the feet, and its slots, the last three cut short round the logo. */
const PANEL: Pt[] = [[BACK, 0], [334.8, 0], [334.8, H], [300.1, H], [282.4, 200], [278, 198.2], [68.1, 198.2], [62, 199.4], [56.1, 203.6], [47, 214.4], [43.1, H], [BACK, H]];
const sideSlots = (flip: boolean): Hole[] =>
  SLOTS.flatMap((x, i): Hole[] => {
    const u = flip ? D - x - 3.5 : x;
    const end = Math.min(165.3, 153.3 + i * 4);
    const [a, b] = i % 2 ? [89, 94] : [104, 109];
    return [{ r: [u, 18.7, u + 3.5, a], rad: 1.75 }, { r: [u, b, u + 3.5, end], rad: 1.75 }];
  });
/** Fractal's mark, as it is pressed into a side: its box is 14 x 27.5. */
const MARK: Pt[][] = [
  [[0, 10.9], [0, 5.5], [9.6, 0], [14, 2.6], [13.9, 2.9], [4.8, 8.1], [4.8, 13.4], [4.5, 13.6]],
  [[0, 24.7], [0, 19.3], [9.6, 13.8], [14, 16.4], [13.9, 16.7], [4.8, 22], [4.8, 27.1], [4.5, 27.4]],
];
export const fractalMark = (k: CaseKit, f: FaceId, u: number, v: number, h: number, d: number, col: string, turned = false) => {
  const s = h / 27.5;
  const ink = k.paint(col);
  for (const p of MARK) k.plate(f, p.map(([a, b]): Pt => (turned ? [u + b * s, v - a * s] : [u + a * s, v + b * s])), d, d + 0.15, ink);
};

/**
 * The included riser: from the motherboard's slot, over the wall, down behind it to the slot the card stands in.
 * Numbers are the Terra's; `dx`, `up` and `low` move it, its upper and its lower end for another case (Era 2).
 */
export function sandwichRiser(k: CaseKit, dx = 0, up = 0, low = 0) {
  const { m } = k;
  const ribbon = k.paint('#1b1c20', { roughness: 0.75 });
  k.plate('tray', [48.1 + dx, 192.7 + up, 144.6 + dx, 195.2 + up], 9, 22, m.dark);
  k.plate('tray', [51 + dx, 192.2 + up, 140.8 + dx, 205.6 + up], 22, 33, m.rubber, [], 2);
  for (const [a, b] of [[60.1, 72.5], [81.9, 101.9], [115.3, 135.6]] as Pt[]) {
    k.box('tray', [a + dx, 205.6 + up, b + dx, 206.4 + up], -8, 31, ribbon);
    k.box('tray', [a + dx, 57 + low, b + dx, 206.4 + up], -8.6, -8, ribbon);
  }
  // Its board lies level, on two screws, and the slot stands on it.
  k.box('tray', [44.8 + dx, 55 + low, 164.3 + dx, 56.7 + low], -22, -4, m.dark);
  k.plate('tray', [57.2 + dx, 56.7 + low, 160.6 + dx, 68 + low], -15, -6, m.rubber);
  for (const x of [52, 152]) k.box('tray', [x - 3 + dx, 56.7 + low, x + 3 + dx, 58.7 + low], -21, -16, m.metal);
}

export const TERRA: CaseStyle = {
  front1: FRONT,
  // Black inside, whichever colour the panels are.
  inner: '#1b1c1f',
  // The wall's own back, as the motherboard reads: the I/O opening beside the card's bracket, the power socket over it.
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: [[19, 18], [134.2, 18], [134.2, 192], [61.5, 192], [61.5, 180.4], [66.3, 178], [66.3, 161.4], [19, 161.4]],
    cuts: [{ r: [28.3, 62.7, 63.4, 158.8], rad: 2 }, { r: [29.6, 23.4, 57.5, 43.1], rad: 2 }, { r: [65.3, 45.4, 68.3, 52.6], rad: 1.5 }],
  },
  tray: {
    outline: [
      [9.4, 25.3], [185.6, 25.3], [185.6, 44.9], [192.2, 50.8], [332, 50.8], [332, 79.7], [321.6, 80.5], [321.6, 152.6], [330.4, 158], [330.4, 181.3], [193.3, 181.3], [184.1, 188.5], [184.1, 209.2],
      // Notched along its edge, where cables are tied.
      ...[0, 1, 2, 3, 4, 5].flatMap((i): Pt[] => [[179.1 - i * 9.6, 215], [175.1 - i * 9.6, 215], [172.7 - i * 9.6, 212.6], [170.5 - i * 9.6, 212.6]]),
      [124.7, 205], [72.5, 205], [72.5, 215], [66, 215], [63.6, 212.6], [61, 212.6], [58.4, 215], [54, 215], [51.6, 212.6], [49, 212.6], [46.6, 215], [44, 215], [40.5, 205.9], [9.4, 205.9],
    ],
  },
  front(k) {
    const { m } = k;
    // 8 mm of aluminium over a strip of walnut, a fine groove between them.
    k.plate('front', [0, 0, W, 164.8], FRONT - D, 0, m.shell, [], 5);
    k.box('front', [0, 6, W, 164.8], FRONT - D, -0.02, m.shell);
    k.box('front', [0.8, 164.5, W - 0.8, 166.2], FRONT - D, -1, m.dark);
    k.plate('front', [0, 165.8, W, H - 0.5], FRONT - D, 0, m.wood, [], 4.5);
    k.box('front', [0, 165.8, W, 207], FRONT - D, -0.02, m.wood);
    // The power button is the case's own metal, set in a ring.
    k.disc('front', 20.9, 189, 10.2, -0.1, 0.1, m.dark);
    k.disc('front', 20.9, 189, 9.7, -0.1, 0.5, m.shell);
    fractalMark(k, 'front', 18.6, 184.4, 9, 0.5, k.shade(-0.3));
    ports(k, 'front', 'v', 40.5, [['usb3', 189]], 0);
    ports(k, 'front', 'v', 52, [['c', 189]], 0);
    k.plate('front', [6, 8, W - 6, 205], FRONT - D - 1.2, FRONT - D, m.inner);
  },
  top(k) {
    const { m } = k;
    // The lid slides out to the back between the side panels' folded edges, a tab at its end.
    const holes = SLOTS.flatMap((x, i): Hole[] => {
      const [a, b] = i === 0 || i === 34 ? [74.4, 78.6] : i % 2 ? [79.6, 83.7] : [69.3, 73.7];
      return [{ r: [x, W - a, x + 3.5, W - 23.7], rad: 1.75 }, { r: [x, W - 129.3, x + 3.5, W - b], rad: 1.75 }];
    });
    k.plate('top', [0.4, 12.4, 334.6, W - 12.4], -1.6, 0, m.shell, holes);
    k.plate('back', [12.4, 0.2, W - 12.4, 11.6], 5.4, 7, m.shell, [], 4);
    k.box('back', [12.4, 0.2, W - 12.4, 6], 5.4, 7, m.shell);
    k.plate('back', [66.3, 0, 86.7, 8.2], 7, 9.6, m.rubber, [], 1);
    k.box('back', [66.3, 0, 86.7, 1.2], 7, 14, m.rubber);
  },
  bottom(k) {
    const { m } = k;
    // The floor: rows of long slots, and rounder ones by the fan at the front, the same on both sides of the wall.
    const row = (z: number, spans: [number, number][]): Hole[] => [z, W - z].flatMap((c) => spans.map(([a, b]): Hole => ({ r: [a, c - 3, b, c + 3], rad: 3 })));
    const slots = [
      ...row(138, [[89, 136.4]]), ...row(130.7, [[44.3, 80.8]]), ...row(125.8, [[89, 136.6]]), ...row(118.6, [[27.8, 80.8], [153.8, 183]]), ...row(113.5, [[89, 145.6], [205, 315]]),
      ...row(108.5, [[27.8, 80.8]]), ...row(103.4, [[89, 159.4], [203, 315]]), ...row(98.4, [[45.8, 80.8]]), ...row(93.4, [[89, 159.4]]), ...row(92, [[199, 315]]), ...row(86.2, [[45.8, 80.8]]), ...row(81.2, [[89, 159.4]]), ...row(80.6, [[199, 315]]),
    ];
    // Two rows would touch at the middle: one is enough.
    const clear = slots.filter((h, i) => !slots.slice(0, i).some((q) => 'r' in q && 'r' in h && q.r[0] < h.r[2] + 1 && q.r[2] > h.r[0] - 1 && q.r[1] < h.r[3] + 1 && q.r[3] > h.r[1] - 1));
    k.plate('bottom', [17, 3, 332, W - 3], -1.6, 0, m.inner, clear);
    for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [17, 188, 331, 197.5] : [D - 331, 188, D - 17, 197.5], -4, -2.6, m.inner);
    for (const x of [23, 51, 254, 311]) for (const z of [8.6, W - 8.6]) (k.disc('bottom', x, z, 3, 0, 1, m.metal), k.disc('bottom', x, z, 1.1, 1, 1.1, m.dark));
    // Four feet inside the panels' own.
    for (const x of [[17.4, 58], [283.7, 325.8]] as Pt[]) for (const z of [[4, 30], [W - 30, W - 4]] as Pt[]) k.taper('bottom', [x[0], z[0], x[1], z[1]], x[0] < 100 ? [17.4, z[0] + 1, 34, z[1] - 1] : [308, z[0] + 1, 325.8, z[1] - 1], 0, 16.5, m.inner);
    for (const x of [[10, 40], [303, 333]] as Pt[]) for (const z of [[2, 34], [W - 34, W - 2]] as Pt[]) k.box('bottom', [x[0], z[0], x[1], z[1]], 16.5, 20.5, m.rubber);
  },
  sides(k, _L, { open }) {
    const { m } = k;
    // The frame round the back, 8 mm deep, with Fractal's name under its opening.
    const hole: Hole = { pts: [[10.2, 25.5], [151.1, 25.5], [151.1, 54], [146.3, 56], [146.3, 200.1], [10.2, 200.1]] };
    k.plate('back', [0, 0, W, H - 1], k.rx - BACK, k.rx, m.shell, [hole, { r: [12.1, 0.6, W - 12.1, 12], rad: 5 }, { c: [76.4, 14.2], rad: 1.6 }], 5);
    fractalMark(k, 'back', 61.2, 204.8, 8.4, k.rx, k.shade(-0.28));
    k.text('back', 'Fractal', 77.5, 209.3, 5.6, k.rx + 0.15, { weight: 600, spacing: 0, color: k.shade(-0.28) });
    for (const f of ['side', 'far'] as const) {
      if (open) continue;
      const flip = f === 'far';
      k.plate(f, flip ? far(PANEL) : PANEL, -1.6, 0, m.shell, sideSlots(flip));
      // Folded over at the top, up to the lid.
      k.box('top', flip ? [BACK, 0.2, 334.8, 12] : [BACK, W - 12, 334.8, W - 0.2], -1.6, 0, m.shell);
    }
    if (!open) fractalMark(k, 'side', 28.7, 166.3, 27.5, 0, k.shade(-0.22));
  },
  inside(k) {
    const { m } = k;
    sandwichRiser(k);
    // The bracket the power supply hangs from by its socket end.
    k.plate('top', [195.7, W - 135.7, 318.7, W - 69.8], -39.3, -36.7, m.inner, [{ r: [208.9, 24.5, 318.6 - 6, 75.3], rad: 2 }, { r: [198.5, 21, 202.1, 40], rad: 1.8 }, { r: [198.5, 45, 202.1, 62], rad: 1.8 }]);
    // The lead from the socket at the back: in at the front end, with an angled plug.
    const z = 104 - k.trayZ;
    k.box('tray', [217.2, 186, 242.9, 201.6], z - 12, z + 12, m.rubber);
    k.box('tray', [242.9, 189.5, 258.6, 200], z - 7, z + 7, m.rubber);
    k.box('tray', [258.6, 191, 331, 198.5], z - 3.8, z + 3.8, m.rubber);
    // Sockets, screws and the graphics card's shelf at the back.
    k.plate('back', [[81.2, 182], [90, 172.4], [123, 170.6], [133.8, 176], [133.8, 188], [122, 199], [91, 199], [81.2, 190]], 0, 1.8, m.rubber, [{ pts: [[96, 180], [101, 175.4], [118, 175.4], [123, 180], [123, 194], [96, 194]] }]);
    k.box('back', [96, 175.4, 123, 194], -16, -14, m.dark);
    for (const [u, v] of [[109.4, 181.4], [102.5, 185.3], [116.3, 185.3]] as Pt[]) k.box('back', [u - 0.7, v - 2, u + 0.7, v + 2], -14, -1, m.metal);
    for (const [u, v] of [[82.5, 74.7], [84.4, 184.8], [127.4, 174.6]] as Pt[]) (k.disc('back', u, v, 3.4, 0, 2, m.inner, 2.9), k.disc('back', u, v, 1.4, 2, 2.1, m.dark));
    k.box('top', [-2, 88.5, 6, 129], -54.4, -53, m.inner);
    for (const z of [91.5, 111.2]) (k.disc('top', 2.6, z, 4.2, -52, -46.4, m.rubber), k.disc('top', 2.6, z, 1.6, -58, -46, m.metal));
  },
};
