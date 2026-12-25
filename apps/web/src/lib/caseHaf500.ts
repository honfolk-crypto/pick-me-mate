/**
 * Cooler Master's HAF 500: two 200 mm fans behind a mesh in a faceted front, and a fan on a hinge over the drive cage.
 * Read off the scaled drawings in Cooler Master's manual and its straight-on pictures; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** [from the back, down, from the glass side] */
type P3 = [number, number, number];

/** The back plate, where the steel body ends, where the front's flat sides turn in, and the body's underside. */
const BACK = 11;
const BODY = 459;
const TURN = 480;
const FLOOR = 475;
const FINE: Pattern = { k: 'hex', p: 4.1, open: 0.66 };

const DIMPLES = [71, 132, 169, 230].flatMap((x) => [250, 327].map((y): Pt => [x, y]));
export const HAF_500_TRAY: TrayDetails = {
  open: [83, 177.5, 272.5].map((y) => ({ r: [278, y, 312, y + 74.5] as Rect, rad: 8, rim: 6, slit: 'chevron' as const })),
  cuts: [
    { r: [47, 77, 255, 223], rad: 7 },
    { r: [124, 370, 158, 382], rad: 6 },
    ...[86, 215, 344].map((x): Hole => ({ c: [x, 56], rad: 1.8 })),
  ],
  tiesV: [[37, 95, 23], [37, 208.5, 23], [37, 324, 23], [265.5, 102, 23], [265.5, 201, 23], [265.5, 298, 23]],
  tiesU: [[149, 359, 23], [241, 359, 23]],
  taps: DIMPLES,
  press: [[47, 240, 255, 346], [74, 269, 227, 317], [104, 281, 155, 305]],
  etch: [['ATX', 114, 286, 3.4], ['Micro ATX', 120, 292.5, 3.4], ['Mini ITX', 118, 299, 3.4], ['A', 149, 286, 3.4], ['M', 149, 292.5, 3.4], ['I', 149, 299, 3.4]],
};

/** The front piece's flat faces, on both sides: chamfers at the top, sides that turn in, and the strip beside the mesh. */
function facets(k: CaseKit) {
  const { W, m } = k;
  const shapes: P3[][] = [
    [[BODY, 0, 0.5], [468, 1, 19], [504, 21, 42], [505, 24, 30]],
    [[BODY, 0, 0.5], [505, 24, 30], [512, 34, 30], [470, 8, 0]],
    [[470, 8, 0], [512, 34, 30], [508, 45, 22], [TURN, 24, 0]],
    // The side that turns in, and the narrow face beside the mesh.
    [[TURN, 24, 0], [508, 45, 22], [508, FLOOR - 14, 22], [TURN, FLOOR, 0]],
    [[508, 45, 22], [513, 34, 30], [513, FLOOR - 16, 30], [508, FLOOR - 14, 22]],
    [[513, 34, 30], [506, 34, 31], [506, FLOOR - 16, 31], [513, FLOOR - 16, 30]],
    // Under the brow, where the piece ends in a foot.
    [[TURN, FLOOR, 0], [508, FLOOR - 14, 22], [478, 508, 16]],
    [[508, FLOOR - 14, 22], [513, FLOOR - 16, 30], [513, 460, 57], [479, 508, 36], [478, 508, 16]],
  ];
  for (const mirror of [false, true])
    for (const s of shapes) {
      const pts = s.map(([x, y, w]): P3 => [x, y, mirror ? w : W - w]);
      // A quad draws four corners: longer outlines go in fans of triangles.
      for (let i = 1; i < pts.length - 1; i++) k.quad([pts[0]!, pts[i]!, pts[i + 1]!, pts[0]!], m.shell);
    }
  k.quad([[BODY, 0, 0.5], [BODY, 0, W - 0.5], [468, 1, W - 19], [468, 1, 19]], m.shell);
  k.quad([[468, 1, 19], [468, 1, W - 19], [504, 21, W - 42], [504, 21, 42]], m.shell);
  k.quad([[504, 21, 42], [504, 21, W - 42], [506, 29, W - 30], [506, 29, 30]], m.shell);
}

/** The raised armour on the two sides that turn in: a long six-sided plate and three slashes under it. */
function armour(k: CaseKit) {
  const { W, m } = k;
  const len = Math.hypot(508 - TURN, 22);
  const near = k.corner([TURN, 0], [508, 22]);
  const far = k.corner([508, W - 22], [TURN, W]);
  for (const [f, flip] of [[near, false], [far, true]] as const) {
    const u = (x: number) => (flip ? len - x : x);
    k.plate(f, ([[4, 189], [32, 161], [len, 161], [len, 315], [32, 315], [4, 288]] as Pt[]).map(([a, b]): Pt => [u(a), b]), 0, 2, m.shell);
    for (const y of [306, 333, 360]) {
      // Each stands out along its upper edge and falls back into the side.
      const low: Pt[] = ([[4, y], [len, y + 28], [len, y + 41], [4, y + 13]] as Pt[]).map(([a, b]): Pt => [u(a), b]);
      const high: Pt[] = ([[4.6, y + 0.8], [len - 0.4, y + 28.4], [len - 0.4, y + 31], [4.6, y + 6]] as Pt[]).map(([a, b]): Pt => [u(a), b]);
      k.loft(f, low, high, 0, 2.2, m.shell);
    }
  }
  for (const [a, b] of [[22, 30.5], [W - 30.5, W - 22]] as const) k.plate('front', [[a, 161], [b, 161], [b, 319], [a, 319]], -6, -0.6, m.shell);
}

/** The brow over the mesh with the HAF name, and the teeth under it. */
function brow(k: CaseKit) {
  const { W, m } = k;
  const c = W / 2;
  const half: Pt[] = [[-82, 30], [-68, 27], [-54, 37], [-29, 37], [-20, 28]];
  const top = [...half, ...[...half].reverse().map(([a, b]): Pt => [-a, b])];
  k.plate('front', [...top.map(([a, b]): Pt => [c + a, b]), [c + 82, 40], [c + 55, 45], [c - 55, 45], [c - 82, 40]], -12, -2, m.shell);
  k.plate('front', [[c - 26, 40], [c - 19, 30.5], [c + 19, 30.5], [c + 26, 40]], -2, -1, m.shell);
  k.text('front', 'HAF', c, 35.6, 6.4, -0.9, { color: k.shade(0.3), weight: 800, spacing: 0.3 });
  k.plate('front', [57, 458, W - 57, 463], -12, -1, m.shell);
  for (let i = 0; i < 8; i++) {
    const u = 65 + i * 13.1;
    k.loft('front', box([u - 1, 462, u + 7, 490]), box([u, 462, u + 6, 474]), -14, -2, m.shell);
  }
  k.box('front', [58, 462, W - 58, 492], -22, -20, m.dark);
}

/** One of the frame's rails at the top and bottom of a side, with the clips the panel hangs on. */
function frame(k: CaseKit) {
  const { D, m } = k;
  const rim: Pt[] = [[BACK, 2], [BODY, 2], [BODY, FLOOR], [BACK, FLOOR]];
  const hole: Pt[] = [[41, 48], [41, 31], [51, 25], [51, 19], [420, 19], [420, 26], [430, 32], [430, 60], [439, 71], [441, 71], [441, 450], [433, 459], [37, 459], [27, 450], [27, 71], [41, 60]];
  k.plate('side', rim, -5, -3.6, m.inner, [{ pts: hole }]);
  for (const x of [68, 397]) {
    k.box('side', [x - 11, 6, x + 11, 13.5], -3.7, -2.4, m.dark);
    for (const u of [x - 6, x + 6]) k.box('side', [u - 2.2, 7, u + 2.2, 12.5], -2.4, -1.6, m.trim);
  }
  for (const x of [95, 252, 355]) k.box('side', [x, 463, x + 26, 470], -3.7, -3.3, m.dark);
  for (const [u, v] of [[43.5, 11], [427, 11], [33, 55], [24.5, 63.5], [437.5, 55], [446, 63.5], [24.5, 460], [33, 468.5], [446, 460], [437.5, 468.5]] as Pt[]) screw(k, 'side', u, v, -3.6, 3.2);
  k.plate('far', rim.map(([a, b]): Pt => [D - a, b]), -5, -3.6, m.inner, [{ r: [D - 440, 20, D - 28, 459] }]);
}

/** The cage for two big drives in the front corner, the drives' trays with the maker's badge on their handles. */
function cage(k: CaseKit, dark: boolean) {
  const { W, m } = k;
  const [x0, x1] = [276, 391];
  const [z0, z1] = [42, 196];
  for (const x of [x0, x1 - 1.2]) k.plate('side', [x, 379, x + 1.2, 473], -(W - z0), -(W - z1), m.inner);
  k.plate('top', [x0, z0, x1, z1], -380.2, -379, m.inner, [{ r: [x0 + 12, z0 + 12, x1 - 12, z1 - 14], rad: 4 }]);
  const tray = dark ? k.paint('#303236', { roughness: 0.6 }) : m.inner;
  for (const y of [401, 432]) {
    k.box('side', [x0 + 3, y + 1, x1 - 3, y + 18], -(W - z0 - 4), -(W - z1 + 2), tray);
    k.plate('side', [[261, y + 2], [263, y], [389, y], [389, y + 20.5], [263, y + 20.5], [261, y + 18]], -(W - z1), -(W - z1 - 4), tray);
    k.plate('side', [[321.5, y + 5.2], [332, y + 1.5], [342.5, y + 5.2], [342.5, y + 14.8], [332, y + 18.5], [321.5, y + 14.8]], -(W - z1 - 4), -(W - z1 - 4.6), k.paint(k.shade(-0.25, tray)));
    k.text('side', 'COOLER', 332, y + 7.8, 3.2, -(W - z1 - 4.7), { color: k.shade(0.25, tray), weight: 800 });
    k.text('side', 'MASTER', 332, y + 12.4, 3.2, -(W - z1 - 4.7), { color: k.shade(0.25, tray), weight: 800 });
  }
  // The hinge that the fan over the cage stands up on.
  for (const z of [z0 + 14, z1 - 6]) {
    k.plate('side', [278, 349.5, 309, 379], -(W - z), -(W - z - 1.4), m.inner, [{ c: [294, 361], rad: 3 }], 3);
    k.disc('side', 294, 361, 4.4, -(W - z - 1.4), -(W - z - 4), m.metal, 3.6);
  }
}

export const HAF_500: CaseStyle = {
  front1: BODY,
  trayEnd: 394,
  inner: 'shell',
  back: {
    slots: 7,
    vent: { k: 'hex', p: 10, open: 0.72 },
    ventPts: [[111, 71], [190.5, 71], [205, 84], [205, 164], [190.5, 178.5], [111, 178.5], [97.5, 164], [97.5, 84]],
    covers: { k: 'truss', p: 21, q: 11, open: 0.55 },
    coverMat: 'dark',
    slotW: 105,
    screws: [],
  },
  tray: { outline: [[BACK + 3, 48], [394, 48], [394, FLOOR - 3], [BACK + 3, FLOOR - 3]] },
  shroud: {
    top: [
      ...Array.from({ length: 9 }, (_, i) => ({ r: [58 + i * 18, 62, 65 + i * 18, 186] as Rect, rad: 3 })),
      { r: [220, 92, 246, 140], rad: 3 },
      { r: [78, 33, 108, 40], rad: 1 },
      { r: [180, 33, 209, 40], rad: 1 },
    ],
    side: [],
    end: 1,
  },
  front(k, _L, o) {
    const { D, W, m } = k;
    facets(k);
    armour(k);
    brow(k);
    k.mesh('front', [[30, 39], [57, 45], [W - 57, 45], [W - 30, 39], [W - 30, 459], [30, 459]], 507 - D, FINE, [], 0, o.white ? m.shell : m.dark);
    // The 200 mm fans hang on the wall behind. No picture shows the brackets for smaller ones, so none are drawn.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    k.plate('front', [3, 4, W - 3, FLOOR - 3], BODY - 1.4 - D, BODY - D, m.inner, [{ pts: [[33, 48], [W - 33, 48], [W - 16, 65], [W - 16, 450], [W - 33, 466], [33, 466], [16, 450], [16, 65]] }]);
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [BODY + 0.6, 8, TURN, FLOOR] : [D - TURN, 8, D - BODY - 0.6, FLOOR], -3, 0, m.shell);
    // Ports on the slope at the top: two USB, a light, the hexagon that is the power button, sound, reset and USB-C.
    const slope = k.slope([468, 1], [504, 21]);
    const at = 17;
    for (const u of [56, 79]) (k.box(slope, [u - 7.5, at - 3.4, u + 7.5, at + 3.4], 0, 0.2, m.dark), k.box(slope, [u - 6, at - 1.8, u + 6, at + 0.6], 0.2, 0.4, m.metal));
    k.disc(slope, 94, at, 0.8, 0, 0.2, k.paint('#e6e8ea'));
    const hex = (n: number): Pt[] => ([[-10.5, -3], [-6, -7], [6, -7], [10.5, -3], [10.5, 3], [6, 7], [-6, 7], [-10.5, 3]] as Pt[]).map(([a, b]) => [113 + a * n, at + b * n]);
    k.plate(slope, hex(1), 0, 0.9, m.metal, [{ pts: hex(0.86) }]);
    k.plate(slope, hex(0.84), 0, 1.1, m.shell);
    k.disc(slope, 137, at, 3.6, 0, 0.4, m.dark, 1.8);
    k.plate(slope, [150, at - 4.5, 159.5, at + 4.5], 0, 0.8, m.shell, [], 0.8);
    line(k, slope, box([149.4, at - 5.1, 160.1, at + 5.1]), 0, 0.6);
    k.plate(slope, [168.5, at - 1.9, 178, at + 1.9], 0, 0.3, m.dark, [], 1.8);
  },
  top(k) {
    const { W, m } = k;
    const r: Rect = [34, 23, 441, W - 23];
    k.plate('top', [4, 0, BODY, W], -2, 0, m.shell, [{ r, rad: 6 }], 2);
    k.mesh('top', r, -1.2, { k: 'square', p: 1.8, open: 0.42 }, [], 6, m.dark);
    // The steel roof under the filter, cut in rows of slots.
    k.mesh('top', [40, 27, 435, W - 27], -5, { k: 'pill', p: 20, open: 0.5 }, [], 2, m.inner);
  },
  bottom(k) {
    const { W, m } = k;
    const r: Rect = [34, 48, 186, 184];
    k.plate('bottom', [BACK, 1, BODY, W - 1], -2, 0, m.shell, [{ r, rad: 4 }], 1);
    k.box('bottom', [BODY, 40, 502, W - 40], -3, -1, m.shell);
    k.mesh('bottom', r, -1.8, { k: 'hex', p: 8, open: 0.6 }, [], 4);
    k.plate('bottom', [28, 42, 196, 190], 0, 3, m.dark, [{ r: [36, 50, 184, 182], rad: 3 }], 4);
    k.mesh('bottom', [36, 50, 184, 182], 1.4, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // Four feet with slanting sides; the front pair runs into the front piece.
    for (const far of [false, true]) {
      const at = (pts: Pt[]) => pts.map(([x, z]): Pt => [x, far ? W - z : z]);
      k.loft('bottom', at([[12, 0.5], [152, 0.5], [152, 52], [12, 52]]), at([[26, 16], [122, 16], [122, 36], [26, 36]]), 0, 33.5, m.shell);
      k.loft('bottom', at([[357, 0.5], [TURN, 0.5], [TURN, 57], [357, 57]]), at([[390, 16], [477, 16], [477, 36], [390, 36]]), 0, 33.5, m.shell);
      k.plate('bottom', at([[52, 18], [116, 18], [116, 34], [52, 34]]), 33.4, 34.9, m.dark);
      k.plate('bottom', at([[398, 18], [463, 18], [463, 34], [398, 34]]), 33.4, 34.9, m.dark);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    frame(k);
    if (o.side === 'glass') {
      const pane: Rect = [BACK, 2, BODY - 1, FLOOR];
      glassPanel(k, 'side', pane, -3.4, 0, null, 2);
      k.plate('side', pane, -3.6, -3.4, k.paint('#25292c'), [{ pts: [[79, 27], [401, 27], [446, 69], [446, 452], [434, 463], [111, 463], [35, 388], [35, 67]] }], 2);
    }
    k.plate('far', [D - BODY + 1, 2, D - BACK, FLOOR], -2, 0, m.shell, [], 2);
    // The long pull on the far panel's back edge.
    k.plate('back', [[3, 211], [12, 203], [12, 319], [3, 311]], 0, 5.5, m.shell);
  },
  inside(k, _L, o) {
    const { m } = k;
    line(k, 'back', [[1, 47], [218, 47]], 0, 1, false);
    line(k, 'back', [[24, 2], [24, 10], [27, 12.5], [192, 12.5], [195, 10], [195, 2]], 0, 0.9, false);
    line(k, 'back', [[12, 48], [12, FLOOR - 1]], 0, 0.9, false);
    for (const v of [62, 461]) thumb(k, 'back', 7, v, 11);
    thumb(k, 'back', 213, 28, 7);
    thumb(k, 'back', 200, 386, 7);
    for (const [u, v] of [[7, 44], [74.5, 41.5], [147, 41.5], [214, 44], [41, 53], [74.5, 53], [214, 62], [26.5, 72.5], [86, 197], [131.5, 211.5], [26.5, 235.5], [152, 236], [152, 341], [26.5, 341], [48, 369], [131.5, 369], [26.5, 390], [26.5, 451], [26.5, 470], [200, 470], [214, 461]] as Pt[]) k.disc('back', u, v, 2.4, 0, 1.4, m.dark, 1.7);
    // The raised frame round the power supply.
    k.plate('back', [[34, 372], [200, 372], [200, 380], [41, 380], [41, 445], [34, 445]], 0, 1, m.shell);
    k.plate('back', [192.5, 390, 200.5, 445], 0, 1, m.shell, [], 2);
    // The cover over the cables beside the board, its upper part standing further out, with lines pressed in.
    k.plate('tray', [317, 67, 394, 353], 5, 6.4, m.inner, [], 1);
    k.box('tray', [317, 67, 318.4, 353], 0, 5, m.inner);
    k.plate('tray', [317, 67, 394, 222], 6.4, 10, m.inner, [], 1);
    line(k, 'tray', [[326, 91], [385, 91], [385, 115], [330, 148], [326, 146]], 10, 1);
    line(k, 'tray', [[326, 222], [326, 163], [383, 131], [385, 133], [385, 222]], 10, 1, false);
    line(k, 'tray', [[326, 224], [326, 285], [383, 318], [385, 316], [385, 224]], 6.4, 1, false);
    line(k, 'tray', [[326, 352], [326, 301], [330, 301], [385, 333], [385, 352]], 6.4, 1, false);
    if (o.rad !== 'front') cage(k, !o.white);
    k.text('side', 'Designed by Cooler Master', 208, 447, 4.2, -4.8, { color: k.shade(-0.2) });
  },
};
