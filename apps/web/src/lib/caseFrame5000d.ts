/**
 * Corsair's FRAME 5000D: a pegboard tray in two pieces, screw slots for fans at the front, roof and side, and Corsair's
 * three-armed holes. Measured from the true side drawings in Corsair's guide, and its slanted drawings straightened by the
 * fans' own hole spacing; the back, and the Wood's and the Workstation's own parts, from Corsair's straight-on pictures.
 * Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb } from './caseParts';
import { type CaseStyle, bar, sails, sideFrame } from './caseStyle';

type Pt = [number, number];
const Y_BIG: Pattern = { k: 'y', p: 13.2, open: 0.31 };
const Y_FINE: Pattern = { k: 'y', p: 5.2, open: 0.3 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The back panel, the bottom of the body, and where the front frame starts. */
const BACK = 12;
const BASE = 511;
const FRONT = 526;

/** One of Corsair's square pegboard holes, its corners cut. */
export const pegHole = (x: number, y: number, a = 2.75, b = 1.7): Hole => ({
  pts: [[x - b, y - a], [x + b, y - a], [x + a, y - b], [x + a, y + b], [x + b, y + a], [x - b, y + a], [x - a, y + b], [x - a, y - b]],
});

/** The pegboard: every hole stands on one grid, counted from the front and from the top, across both pieces of the tray. */
const peg = (cols: [number, number], rows: [number, number], out: Pt[] = []): Hole[] => {
  const holes: Hole[] = [];
  for (let i = rows[0]; i <= rows[1]; i++)
    for (let j = cols[0]; j <= cols[1]; j++) {
      if (out.some(([c, r]) => c === j && r === i)) continue;
      holes.push(pegHole(346.9 - 10.98 * j, 27.5 + 10.98 * i));
    }
  return holes;
};
const wide = (cols: [number, number], out: number[] = []): Hole[] => peg(cols, [0, 0], out.map((c): Pt => [c, 0]));

export const FRAME_5000D_TRAY: TrayDetails = {
  open: [
    { r: [54.3, 68.3, 178.4, 89.2], rad: 2 },
    { r: [187.8, 68.3, 238.3, 89.2], rad: 2 },
    { r: [243.8, 87.2, 267.6, 230.8], rad: 2 },
    { r: [38.6, 98, 208.7, 225], rad: 8 },
    { r: [33.7, 271.9, 53.3, 286.2], rad: 1 },
    { r: [32.8, 298, 179.3, 323.4], rad: 2 },
    { pts: [[242.2, 245.8], [267.6, 245.8], [267.6, 343.5], [242.2, 343.5], [242.2, 323.4], [188, 323.4], [188, 298], [242.2, 298]] },
    { r: [32.8, 359.2, 179.3, 381.6], rad: 2 },
    { pts: [[188.1, 359.2], [249.4, 359.2], [249.4, 369.3], [261.8, 369.3], [261.8, 381.6], [188.1, 381.6]] },
    // The way to the power supply's chamber.
    { r: [33, 405, 342.4, 470], rad: 4 },
    { r: [276.6, 99.8, 318, 207.4], rim: 6.5, slit: 'zigzag', white: 1 },
    { r: [276.6, 243, 318, 350], rim: 6.5, slit: 'zigzag', white: 1 },
  ],
  cuts: [
    // Along the top, three wider openings between the small ones.
    ...wide([1, 26], [1, 2, 3, 14, 15, 16]),
    { r: [311.2, 19.7, 338.7, 33.6], rad: 1 },
    { r: [168, 19.7, 196, 33.6], rad: 1 },
    { r: [36.6, 19.7, 55, 33.6], rad: 1 },
    // The fixed part of the tray, behind the plate with the support arm.
    ...peg([0, 6], [5, 5], [[3, 5]]),
    ...peg([0, 6], [6, 6]).slice(0, 7),
    ...peg([0, 2], [7, 30]),
    ...peg([3, 6], [17, 19]),
    ...peg([0, 6], [31, 33]),
    // The part the motherboard sits on.
    ...peg([10, 12], [7, 18]),
    ...peg([10, 28], [19, 19], [[15, 19], ...Array.from({ length: 8 }, (_, i): Pt => [16 + i, 19])]),
    ...peg([10, 29], [20, 21]),
    ...peg([10, 29], [22, 22], [[27, 22], [28, 22]]),
    ...peg([10, 26], [23, 23], [[15, 23]]),
    ...peg([10, 28], [24, 24]),
    ...peg([10, 29], [28, 28], Array.from({ length: 12 }, (_, i): Pt => [14 + i, 28])),
    ...peg([10, 29], [29, 29]),
    // Slots a strap goes through.
    ...[79, 116.5, 152, 189.8].map((x): Hole => ({ r: [x - 6.8, 331.4, x + 6.8, 335], rad: 0.5 })),
  ],
  screws: [[25.4, 226], [268.4, 238], [268.4, 363], [25.4, 382.7], [182.8, 383]],
  wells: [],
  press: [[45, 328, 219, 354]],
  holes: [[97.9, 234.7, 2.6], [171.2, 234.7, 2.6]],
  etch: [
    ['CORSAIR', 134.4, 234.7, 7.2],
    ['AIME', 50, 93.6, 3.2], ['AIME', 183, 93.6, 3.2], ['AME', 262, 80.4, 3.2],
    ['AIME', 38, 241.6, 3], ['AIME', 193, 241.6, 3], ['AME', 250, 238.6, 3.2],
    ['AM', 27.4, 276, 3.2], ['AM', 183.4, 304, 3.2], ['AE', 183.4, 354.6, 3], ['AE', 255.6, 355, 3.2], ['AE', 26.6, 368, 3.2],
    ...(['A    ATX', 'M    M-ATX', 'I    ITX', 'E    E-ATX'] as const).map((t, i): [string, number, number, number] => [t, 118, 252.8 + 11 * i, 2.8]),
  ],
};

/**
 * Half of a fan opening's edge, `u0` its middle: standing back beside each fan, and in towards the row between them, where
 * the screw slots are.
 */
const scallops = (u0: number, [y0, y1]: Pt, mids: number[]): Pt[] => {
  const side = (s: number): Pt[] => [[u0 + s * 46, y0], ...mids.flatMap((v): Pt[] => [[u0 + s * 46, v - 28], [u0 + s * 66, v - 16], [u0 + s * 66, v + 16], [u0 + s * 46, v + 28]]), [u0 + s * 46, y1]];
  return [...side(1), ...side(-1).reverse()];
};
const FANS = [131, 251, 371];

/** Behind the front panel: the dust filter's fine mesh, in all three. */
const filter = (k: CaseKit) => k.mesh('front', [32, 32, 218, 472], -25, DUST, [], 0, k.m.dark);
/** The panel of pressed steel: a second layer behind gives its holes their depth. */
function meshPanel(k: CaseKit) {
  const { m } = k;
  const r: Rect = [39, 38.5, 211, 466.5];
  const big: Pattern = { ...Y_BIG, at: [39, 38.5] };
  k.plate('front', [24.8, 23.3, 224.8, 482.5], -16, -14, m.shell, [{ r, rad: 2 }], 1);
  k.mesh('front', r, -14.2, big, [], 2);
  k.mesh('front', r, -17.6, big, [], 2, m.trim);
  k.text('front', 'CORSAIR', 124.8, 474.5, 4.3, -13.8, { spacing: 0.22, weight: 600 });
}
/** The Wood's: eleven slats, over a plate that steps back between its two ends and is open between the slats. */
function woodPanel(k: CaseKit) {
  const { W, D, m } = k;
  const at = (i: number) => 25 + i * 19.08;
  for (let i = 0; i < 11; i++) k.plate('front', [at(i), 24, at(i) + 9, 482.4], -26, -8, m.wood, [], 1);
  for (const [a, b, c] of [[24.4, 43.5, 52], [482.4, 460, 452.5]] as const) k.plate('side', [[D - 14, a], [D - 14, b], [D - 26, c], [D - 27.5, c], [D - 27.5, a]], 25.4 - W, -25.4, m.shell);
  k.plate('front', [25, 24.4, 225, 482.4], -27.5, -26, m.shell, Array.from({ length: 10 }, (_, i): Hole => ({ r: [at(i) + 9.4, 57.5, at(i + 1) - 0.4, 446], rad: 4.6 })));
}

/** The parts the Workstation's back has for Corsair's LINK hub, the side panels' catches and a second way in for the power cable. */
function workstationBack(k: CaseKit) {
  const { m } = k;
  k.plate('back', [21.6, 412, 35.7, 455], 0, 1.6, m.shell, [], 1.5);
  for (const [a, b, c] of [[142, 226, 182], [343, 388, 353]] as const) {
    k.plate('back', [20.3, a, 37.9, b], 0, 1.4, m.shell, [{ r: [22, a + 1.7, 36.2, b - 1.7], rad: 2 }], 3);
    k.box('back', [22.4, c - 6, 35.6, c + 6], 0, 1.1, m.inner);
  }
  k.plate('back', [39, 420.6, 215, 424.8], 0, 1.2, m.shell, [], 1);
  k.text('back', 'LINK', 28.6, 433.5, 6, 1.7, { color: k.shade(-0.35), turn: Math.PI / 2, weight: 700 });
}

/** 'mesh' for the RS, 'wood' for the Wood RS, 'work' for the Workstation: steel on both sides, no power supply cover, and a ninth slot. */
type Kind = 'mesh' | 'wood' | 'work';
const frame5000 = (kind: Kind): CaseStyle => ({
  front1: FRONT,
  trayEnd: 354,
  back: {
    slots: kind === 'work' ? 9 : 8,
    vent: Y_BIG,
    ventPts: [[126.5, 75], [212.7, 75], [212.7, 108.5], [231.5, 120], [231.5, 178], [212.7, 188], [212.7, 212], [126.5, 212], [126.5, 188], [107, 178], [107, 120], [126.5, 108.5]],
    covers: { k: 'y', p: 6.4, open: 0.3 },
    areas: [{ r: [49, 27.5, 231.5, 60.5], p: Y_BIG }, { r: [221, 427, 231.4, 497.5], p: Y_BIG, rad: 1 }, ...(kind === 'work' ? [{ r: [188.6, 233, 231.4, 393] as Rect, p: Y_BIG, rad: 1 }] : [])],
    // The open strip beside the slot covers, and two slots at each corner of the fan, for 120 and 140 mm.
    cuts: [
      { r: [170.4, kind === 'work' ? 228 : 236, 180.4, kind === 'work' ? 417.7 : 398] },
      ...([[106.5, 71.8, 104, 186], [116.4, 72, 104, 192], [221.4, 72, 104, 192], [231.3, 71.8, 104, 186]] as const).flatMap(([z, a, b, c]): Hole[] => [{ r: [z - 2.3, a, z + 2.3, b], rad: 2.3 }, { r: [z - 2.3, c, z + 2.3, 213.9], rad: 2.3 }]),
      ...(kind === 'work' ? [{ r: [24.4, 465, 44.5, 495] as Rect, rad: 1.5 }] : []),
    ],
  },
  feet: { len: 27, wid: 28, h: 31, rear: 10, front: 0, side: 0, frontPair: null, cap: 'shell', rad: 2 },
  tray: {},
  ...(kind === 'work' ? {} : {
    shroud: {
      ...(kind === 'wood' ? { nose: { rad: 9, p: Y_FINE, over: [66, 218], front: [54, 414, 218, 502] } } : { open: 1 as const }),
      edge: 21,
      top: [
        kind === 'wood' ? { r: [40, 111, 276, 212], p: Y_FINE } : { r: [40, 65, 337, 212], pts: [[40, 111], [284, 111], [284, 65], [337, 65], [337, 208], [40, 208]], p: Y_FINE },
        { r: [42, 57, 143, 95], rim: 6, white: 1 },
        { r: kind === 'wood' ? [163, 57, 264, 95] : [163, 57, 274, 95], rim: 6, white: 1 },
      ],
      side: [],
      mat: 'inner',
    },
  }),
  front(k, _L, o) {
    const { W, D, H, m } = k;
    // The frame: four square edges, sloping in to a panel set back 14 mm; its legs are the front feet.
    for (const g of [0, 1]) {
      const z = (w: number) => (g ? w : W - w);
      k.plate('top', [[FRONT, z(0)], [D, z(0)], [D, z(8)], [D - 14, z(24.6)], [FRONT, z(24.6)]], -H + 4, 0, m.shell);
      k.box('front', g ? [W - 23.6, H - 4, W - 1, H] : [1, H - 4, 23.6, H], -30, -1, m.rubber);
    }
    k.plate('side', [[FRONT, 0], [D, 0], [D, 6], [D - 14, 23], [FRONT, 23]], 24.6 - W, -24.6, m.shell);
    if (kind === 'wood') woodPanel(k);
    else meshPanel(k);
    filter(k);
    // The lit line over the ports.
    k.box('front', [32, 483, 218, 485], -15, -13.6, o.light());
    k.box('front', [24.8, 485.4, 224.8, 514], -30, -13, m.shell);
    k.disc('front', 68.7, 499.7, 8.4, -13, -12.2, m.logo);
    k.disc('front', 68.7, 499.7, 7, -12.2, -11.9, m.trim);
    for (const a of [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]) k.disc('front', 68.7 + Math.cos(a) * 4.4, 499.7 - Math.sin(a) * 4.4, 1, -11.9, -11.7, m.logo);
    ports(k, 'front', 'u', 499.7, kind === 'mesh' ? [['jack', 87.7], ['usb', 104.3], ['usb', 124.8], ['usb', 145], ['usb', 165.6], ['c', 184]] : [['jack', 99], ['c', 123.7], ['c', 155], ['cY', 183.6]], -13);
    k.plate('front', [6, 6, W - 6, 484], FRONT - 1.8 - D, FRONT - 0.2 - D, m.inner, [{ pts: scallops(125, [32, 466], FANS) }]);
    // The clips that hold the panel.
    for (const u of [47, 203]) for (const v of [31, 475]) k.box('front', [u - 9, v - 4.5, u + 9, v + 4.5], FRONT - 0.2 - D, FRONT + 1.6 - D, m.trim);
  },
  top(k) {
    const { W, m } = k;
    // A lift-off cover with small three-armed holes, 10 mm above the steel roof.
    const r: Rect = [36, 31, 508, 230];
    k.plate('top', [BACK, 0.5, FRONT, W - 0.5], -1.6, 0, m.shell, [{ r }], 1);
    k.mesh('top', r, -0.8, Y_FINE);
    for (const z of [0.5, W - 1.7]) k.box('top', [BACK, z, FRONT, z + 1.2], -10, -1.6, m.shell);
    for (const u of [37, 213]) thumb(k, 'back', u, 10.5, 9);
    // The roof: one opening shaped round the fans, a row of screw slots on the glass side and a rail that slides.
    const w = (n: number) => W - 4 - n * 0.968;
    const open: Pt[] = ([[48, 40], [44, 57], [48.8, 186], [70.7, 203], [203, 203], [220, 185.5], [467.5, 182], [474.3, 174], [472.5, 45], [461, 38.5]] as Pt[]).map(([x, q]) => [x, w(q)]);
    const spans: Pt[] = [[50, 133], [137.5, 227], [230.6, 305], [309, 388.4], [393.6, 473]];
    const slots = (z: number): Hole[] => spans.map(([a, b]): Hole => ({ r: [a, z - 2.3, b, z + 2.3], rad: 2.3 }));
    const clips = [44, 262.6, 480.3].flatMap((x): Hole[] => [{ r: [x - 9, w(246) - 3, x + 9, w(246) + 3], rad: 2 }, { r: [x - 9, w(8) - 3, x + 9, w(8) + 3], rad: 2 }]);
    const [glassRow, railRow] = [221.3, 116.3];
    k.plate('top', [BACK + 2, 3, FRONT - 1, W - 3], -11.8, -10.4, m.inner, [{ pts: open }, ...slots(glassRow), ...clips, { r: [317, w(197) - 2.5, 341, w(197) + 2.5], rad: 1 }, { r: [453, w(197) - 2.5, 477, w(197) + 2.5], rad: 1 }]);
    k.plate('top', [42, railRow - 6.5, 478, railRow + 9], -13.4, -12, m.inner, slots(railRow), 1);
    for (const x of [37, 481]) {
      k.plate('top', [x - 4.5, railRow - 14, x + 4.5, railRow + 13], -10.4, -9, m.shell, [], 4.5);
      for (const z of [railRow - 9, railRow + 8]) k.disc('top', x, z, 3, -9, -8.2, m.metal);
    }
  },
  bottom(k) {
    const { W, m } = k;
    const vents: Rect[] = [[62, 34, 338, 206], [352, 34, 505, 206]];
    k.plate('bottom', [BACK, 0.5, FRONT, W - 0.5], -2, 0, m.shell, vents.map((r) => ({ r, rad: 2 })), 2);
    for (const r of vents) k.mesh('bottom', r, -1, Y_BIG, [], 2);
    // The filter that slides out on the glass side, its fine mesh in fields between slanting bars.
    const [a, b, c, d]: Rect = [58, 24, 484, W - 6];
    const rim: Pt[] = [[a + 5, b], [c - 5, b], [c, b + 5], [c, d - 5], [c - 5, d], [a + 5, d], [a, d - 5], [a, b + 5]];
    const field: Rect = [a + 8, b + 8, c - 8, d - 8];
    k.plate('bottom', rim, 0, 5, m.trim, [{ r: field, rad: 2 }]);
    k.mesh('bottom', field, 2.5, DUST, [], 2, m.dark);
    const at = (p: number, q: number): Pt => [field[0] + p * (field[2] - field[0]), field[3] - q * (field[3] - field[1])];
    const [p1, p2, p3] = [at(0.2, 0.42), at(0.47, 0.52), at(0.8, 0.52)];
    for (const [s, e] of [[at(0, 0), p1], [p1, at(0.13, 1)], [p1, at(0.27, 0)], [at(0.33, 1), p2], [at(0.47, 0), p2], [p2, at(0.72, 0.48)], [at(0.6, 1), p3], [at(0.72, 0.48), at(0.8, 0)], [p3, at(1, 0.94)]] as [Pt, Pt][]) bar(k, 'bottom', s, e, 4, 2.6, 5, m.trim);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    sideFrame(k, FRONT, [30, 30, 508, 502], 3, 11);
    if (!o.open && kind === 'work') k.plate('side', [BACK, 11, FRONT, BASE - 1], -2, 0, m.shell, [], 1);
    if (!o.open && kind !== 'work') glassPanel(k, 'side', [BACK, 11, FRONT, kind === 'wood' ? BASE - 1 : 399.5], -4, 0, [14, 14, 14, kind === 'wood' ? 14 : 4]);
    if (kind !== 'work' || o.open) k.text('side', 'CORSAIR', 270, 19.5, 4.2, o.open ? -4.5 : -0.05, { spacing: 0.22, weight: 600 });
    // The perforated skirt over the power supply.
    if (!o.open && kind === 'mesh') {
      const v: Rect = [24, 409, 502, 503];
      k.plate('side', [BACK, 400.5, FRONT, BASE - 1], -2, 0, m.shell, [{ r: v }], 1);
      k.mesh('side', v, -1, Y_FINE);
    }
    if (kind === 'work') {
      k.plate('far', [D - FRONT, 11, D - BACK, BASE - 1], -2, 0, m.shell, [], 1);
      return;
    }
    const f: Rect = [D - 507, 36, D - 346, 489];
    k.plate('far', [D - FRONT, 11, D - BACK, BASE - 1], -2, 0, m.shell, [{ r: f }], 1);
    k.mesh('far', f, -1, Y_FINE);
    k.mesh('far', f, -2.4, DUST, [], 0, m.dark);
    // The bracket for the side fans, just inside it.
    k.plate('far', [D - 494, 14, D - 350, BASE - 14], -4.4, -3.2, m.inner, [{ pts: scallops(D - 422, [40, 462], FANS) }], 2);
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    // The roof cover's pull tab at the back, between its two screws.
    const tab: Pt[] = [[62, 4], [189, 4], [189, 24.5], [181, 24.5], [181, 22], [70, 22], [70, 24.5], [62, 24.5]];
    k.plate('back', tab, 0, 2.6, m.shell);
    k.plate('back', [70, 9.5, 181, 23.5], 2.6, 3.4, m.shell);
    for (const u of [77.5, 172.7]) k.disc('back', u, 16.5, 2.6, 3.4, 4.6, m.metal);
    k.text('back', 'CORSAIR', 125, 15.8, 4.6, 3.55, { color: k.shade(-0.35), spacing: 0.15, weight: 600 });
    // The steel piece round the slot covers, held by thumbscrews.
    const at = L.boardZ + 1;
    if (kind === 'work') workstationBack(k);
    else {
      k.plate('back', [[at - 3, 234.2], [184, 234.2], [184, 236], [at, 236], [at, 400], [184, 400], [184, 234.2], [206, 234.2], [213, 241], [213, 332], [222, 341], [222, 404], [at - 3, 404]], 0, 0.9, m.shell);
      for (const [u, v] of [[213.5, 224.5], [226, 352]] as Pt[]) thumb(k, 'back', u, v, 9);
    }
    for (const v of [31.5, 489]) for (const u of [12.6, 237.8]) thumb(k, 'back', u, v, 9);

    // The cover along the top of the tray, dropped so its cable openings show.
    k.plate('tray', [[24.5, 13], [40, 13], [50, 34.6], [328, 34.6], [340, 13], [353.8, 13], [353.8, 66], [24.5, 66]], 2.4, 3.6, m.shell);
    if (kind === 'work') {
      // No plate over the grommets: a slotted bar carries the graphics card's support.
      k.plate('tray', [282.6, 231, 302, 393], 2.4, 5, m.shell, [{ r: [289.2, 269, 295.4, 378], rad: 3.1 }], 1);
      k.disc('tray', 292.3, 331, 9.5, 5, 9, m.shell, 8.6);
      k.disc('tray', 292.3, 331, 4, 9, 9.6, m.metal);
    } else {
      // The plate over the grommets, with the graphics card's support arm in its slot.
      k.plate('tray', [274.6, 66.8, 353.6, 392], 2.4, 3.6, m.shell, [{ r: [311.8, 270, 318.4, 377.5], rad: 3.3 }], 1);
      k.disc('tray', 315.2, 331, 8, 3.6, 8, m.shell, 7.2);
      if (L.taken || L.vertical) k.disc('tray', 315.2, 331, 2.2, 8, 8.6, m.metal);
      else {
        k.box('tray', [312.6, 328, 317.8, 334], 8, 76, m.shell);
        k.disc('tray', 315.2, 331, 5.6, 68, 80, m.shell);
      }
    }
    // The tall cover in front of the side fans' place, folded back towards the front. It comes out for them.
    if (kind === 'work' || (!o.fans('sidepanel') && o.rad !== 'sidepanel')) {
      k.plate('tray', [354.4, 69, 436, 450], -1.4, 0, m.shell);
      k.plate(k.corner([436, W - k.trayZ], [456, W - k.trayZ + 13]), [0, 69, Math.hypot(20, 13), 450], -1.4, 0, m.shell);
      k.plate('tray', [456, 69, 481, 450], -14.4, -13, m.shell);
      // The plate that closes the fans' bracket behind it.
      k.plate('far', [D - 478, 14, D - 352, BASE - 14], -5.8, -4.6, m.inner);
      sails(k, 'tray', 401, 361, 42, 0.05, k.paint(k.shade(-0.12)));
    }
    // The plate for drives or a lighting hub, seen through the opening behind the processor.
    const small = (x: number, y: number): Hole => ({ c: [x, y], rad: 1.7 });
    k.plate('tray', [[40.3, 110.3], [51.7, 110.3], [51.7, 99.5], [163, 99.5], [163, 110.3], [187.5, 110.3], [187.5, 224], [40.3, 224]], -8.4, -7.2, m.inner, [
      { r: [53.3, 111.5, 66.7, 122.4], rad: 3 }, { r: [151.7, 111.5, 166.3, 122.4], rad: 3 }, { r: [51.7, 212.9, 95.3, 222], rad: 1 }, { r: [119.7, 212.9, 166.3, 222], rad: 1 },
      ...[121.7, 198.6].flatMap((y) => [46.1, 108.3, 119.4, 181].map((x) => small(x, y === 121.7 && x === 46.1 ? 127 : y))),
    ]);
    const edge = k.paint(k.shade(-0.2));
    const step: Pt[] = [[64, 132.5], [178.5, 132.5], [178.5, 188], [123, 188], [123, 173], [64, 173]];
    k.plate('tray', step, -7.2, -6.9, edge, [{ pts: [[64.7, 133.2], [177.8, 133.2], [177.8, 187.3], [123.7, 187.3], [123.7, 172.3], [64.7, 172.3]] }]);
    // Two trays for 2.5" drives behind the lower openings.
    for (const x of [61.7, 135.7]) k.plate('tray', [x, 240.3, x + 70.5, 335.4], -9.6, -8.4, m.inner, [{ r: [x + 12, 252, x + 58.5, 323], rad: 4 }, ...[245.5, 330].flatMap((y) => [x + 4.5, x + 66].map((q) => small(q, y)))], 3);

    if (kind === 'mesh') {
    // The front of the power supply's cover: perforated, and open below it.
    const end: Rect = [38, 407, W - k.trayZ - 8, 455];
    k.plate('front', [21, 401.5, W - k.trayZ, 460], 350 - D, 351.4 - D, m.inner, [{ r: end, rad: 2 }], 2);
    k.mesh('front', end, 350.8 - D, Y_FINE, [], 2, m.inner);
    // Its edge on the glass side runs on to the front.
    k.box('side', [BACK + 4, 400, 508, 410], -22.4, -21, m.inner);
    }
    // The second drive plate, on the floor between its two vents.
    if (!o.fans('floor')) {
      k.plate('bottom', [238, 78, 346, 190], -6.4, -5.2, m.inner, [{ r: [252, 80, 266, 90], rad: 2 }, { r: [318, 80, 332, 90], rad: 2 }, small(246, 134), small(338, 134)], 3);
      frame(k, 'bottom', [260, 104, 326, 164], 0.7, -6.8, -6.4, edge);
    }
  },
});
export const FRAME_5000D = frame5000('mesh');
export const FRAME_5000D_WOOD = frame5000('wood');
export const FRAME_5000D_WORKSTATION = frame5000('work');
