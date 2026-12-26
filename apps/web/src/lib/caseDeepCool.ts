/** DeepCool's cases, drawn as the real thing. All sizes in mm, in each side's own frame (see caseKit.ts); sources and guesses in docs/CASE_LOOKS.md. */
import type * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb, type Port } from './caseParts';
import { tempScreen } from './caseScreens';
import { blocks, cells, floorFilter } from './caseMakers';
import { plus, sideFans, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

const TEAL = '#17c3b2';
/** DeepCool's small square holes. */
const SQUARES: Pattern = { k: 'square', p: 6.4, open: 0.45 };
const FINE: Pattern = { k: 'square', p: 3, open: 0.44 };

/** DeepCool's mark: two leaning strokes, `h` mm tall, centred on (u, v). */
function mark(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, turn = false, m: THREE.Material = k.paint(TEAL, { roughness: 0.4 })) {
  const s = h / 10;
  for (const pts of [
    [[-0.6, -5], [1.6, -5], [-0.6, -0.8], [1, -0.8], [-0.4, 1.4], [-3.2, 1.4]],
    [[0.4, -1.4], [3.2, -1.4], [0.6, 5], [-1.6, 5], [0.6, 0.8], [-1, 0.8]],
  ] as Pt[][]) k.plate(f, pts.map(([a, b]): Pt => (turn ? [u - b * s, v + a * s] : [u + a * s, v + b * s])), d, d + 0.25, m);
}

/** DeepCool's square buttons, pressed into four triangles, and the ports between them, along the tray side of the roof. */
function strip(k: CaseKit, at: number, buttons: [number, string][], list: [Port, number, string?][]) {
  const { m } = k;
  for (const [d, name] of buttons) {
    k.plate('top', [d - 6, at - 6, d + 6, at + 6], 0, 0.9, m.trim, [], 1);
    for (const g of [-1, 1]) k.plate('top', [[d - 5, at + g * 5], [d, at], [d + 5, at + g * 5]], 0.9, 1.4, m.trim);
    k.text('top', name, d, at - 9.5, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
  }
  ports(k, 'top', 'u', at, list.map(([t, d]) => [t, d]), 0, true);
  for (const [, d, name] of list) if (name) k.text('top', name, d, at - 9.5, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
}

/** The holes in the CH500 cases' steel. */
const VENT: Pattern = { k: 'square', p: 5.5, open: 0.52 };

/**
 * What the CH510 and CH560 share: one frame, with other fronts and doors. `black` is a black frame on every colour.
 * Measured on the scale drawings in DeepCool's own manuals.
 */
function ch500(black: boolean): Pick<CaseStyle, 'back' | 'tray' | 'shroud' | 'bottom' | 'accent'> {
  const mat = black ? ('inner' as const) : ('shell' as const);
  return {
    accent: TEAL,
    back: {
      slots: 7,
      slotW: 104,
      vent: VENT,
      ventPts: [[102, 41.8], [195.6, 41.8], [195.6, 73.8], [211.6, 73.8], [211.6, 149], [195.6, 149], [195.6, 182], [102, 182], [102, 149], [86, 149], [86, 73.8], [102, 73.8]],
      // Slots for a 120 mm fan, which slides up and down, and round holes for a 140 mm one.
      cuts: [
        ...[96.2, 201.2].flatMap((u): Hole[] => [[46.2, 69.4], [153.2, 176.4]].map(([a, b]) => ({ r: [u - 2.6, a!, u + 2.6, b!], rad: 2.6 }))),
        ...[86.3, 211].flatMap((u): Hole[] => [49.3, 173.7].map((v) => ({ c: [u, v], rad: 2.4 }))),
      ],
      covers: VENT,
      areas: [{ r: [155.3, 199, 215.6, 341], p: VENT, rad: 6 }],
      mat,
      coverMat: mat,
    },
    tray: {},
    shroud: {
      top: [
        { r: [40, 64, 289, 191], p: { k: 'square', p: 7.45, open: 0.54 } },
        { r: [66.5, 32.5, 136.5, 57], rad: 5 },
        { r: [176, 32.5, 246, 57], rad: 5 },
        { r: [338, 31, 396, 195], rad: 5 },
      ],
      side: [],
      bevel: [5, 6.4],
      mat: 'inner',
    },
    bottom(k) {
      const { D, W, m } = k;
      const f: Rect = [30, W - 165, 173, W - 67];
      const steel = black ? m.inner : m.shell;
      k.plate('bottom', [0, 0, D - 20, W], -2, 0, steel, [{ r: f, rad: 3 }]);
      k.mesh('bottom', f, -1, VENT, [], 3, steel);
      cells(k, f, [1, 1]);
      k.plate('bottom', [212, W - 193, 377, W - 37], 0, 1.4, steel, [], 6);
      frame(k, 'bottom', [222, W - 183, 367, W - 47], 1.4, 1.4, 1.9, steel);
      blocks(k, [17, 96], [317, 398], 25, 5, black ? m.inner : m.shell, 12);
    },
  };
}
/** The small things on the CH500 cases' back: the far panel's thumbscrews and handle, the glass's tab, and the rivets. */
function ch500Back(k: CaseKit, black: boolean) {
  const { m } = k;
  const steel = black ? m.inner : m.shell;
  for (const v of [29.5, 418.7]) thumb(k, 'back', 8.9, v, 10);
  for (const a of [44, 390.4]) for (let i = 0; i < 3; i++) k.box('back', [7.2, a + i * 5, 11.2, a + 4 + i * 5], 0, 0.1, m.rubber);
  k.plate('back', [3, 184, 13, 264.4], 0, 5.6, m.shell, [], 1);
  k.plate('back', [213.2, 2.8, 224, 36.4], 0, 1.6, m.shell, [], 1);
  k.disc('back', 218.4, 29.5, 3.4, 1.6, 2.6, m.metal, 3);
  k.disc('back', 218.4, 29.5, 1.5, 2.6, 2.7, m.dark);
  for (const [u, v] of [[72.8, 30], [23.4, 55.1], [23.4, 190.2], [82.7, 190.2], [122.8, 192.9], [148.6, 202.7], [23.4, 216.5], [148.6, 318], [23.4, 318], [48.5, 345.4], [122.8, 345.4], [207.6, 402.7]] as const) {
    k.disc('back', u, v, 3, 0, 0.3, steel);
    k.disc('back', u, v, 0.9, 0.3, 0.4, m.dark);
  }
}
/**
 * The steel front the fans screw to: one tall opening, two columns of slots each side of it for 120 and 140 mm fans, and
 * round holes and cable openings beside them. `rows` are the slots' ends (mm down); it sits at `d` (mm from the back).
 */
function ch500Front(k: CaseKit, d: number, rows: [number, number][]) {
  const { D, W, m } = k;
  k.plate('front', [4, 4, W - 4, 446], d - D, d + 1.5 - D, m.inner, [
    { r: [71, rows[0]![0], 160.6, rows[rows.length - 1]![1]], rad: 5 },
    ...[53.3, 63.3, 168.3, 178.3].flatMap((u) => rows.map(([a, b]): Hole => ({ r: [u - 2.5, a, u + 2.5, b], rad: 2.5 }))),
    ...[21, 210.6].flatMap((u): Hole[] => [[24.9, 5], [49.8, 3.8], [224.6, 5], [249.7, 3.8], [399.5, 3.8], [424.3, 5]].map(([v, rad]) => ({ c: [u, v!], rad }))),
    { r: [206, 154.7, 220, 184.7], rad: 4 },
    { r: [206, 264.5, 220, 294.5], rad: 4 },
  ]);
}
/** The graphics card's support arm on a bracket that slides in an upright slot: the arm's free end (mm from the back) and its top. */
function supportArm(k: CaseKit, d: number, h: number) {
  const { m } = k;
  k.plate('tray', [d + 59.4, h - 23, d + 76.6, h + 5.2], 0, 3, m.inner, [], 1.5);
  k.box('tray', [d + 59.4, h + 2.2, d + 76.6, h + 5.2], 3, 26, m.inner);
  for (const v of [h - 18, h - 2]) k.disc('tray', d + 68, v, 1.8, 3, 4.6, m.dark);
  k.plate('tray', [d, h, d + 67.4, h + 3.6], 5, 23, m.inner, [], 1.5);
}
/** The CH500 cases' roof: a fine filter in a recessed frame over the steel the fans screw to, the port strip beside it. */
function ch500Roof(k: CaseKit, D1: number) {
  const { W, m } = k;
  // Everything here is given from the glass side, as measured.
  const g = (a: number, w0: number, b: number, w1: number): Rect => [a, W - w1, b, W - w0];
  const frameR = g(14, 18.3, 401.7, 195);
  k.plate('top', [0, 0, D1, W], -2, 0, m.shell, [{ r: frameR, rad: 7 }], 1);
  const r = g(27, 30.2, 388.6, 182.9);
  k.plate('top', g(14.6, 19, 401, 194.4), -1.2, -0.4, m.shell, [{ r, rad: 2 }], 6);
  k.mesh('top', r, -0.8, FINE, [], 2);
  // Slots 105 and 124.8 mm from the outer row, for 120 and 140 mm fans; square holes all round them.
  const P: Pattern = { k: 'square', p: 8.05, open: 0.52 };
  const open = [g(23, 31.5, 401, 120), g(23, 137.5, 401, 144.5), g(23, 161, 401, 185), ...[[74, 128], [177, 249], [297, 354]].map(([a, b]) => g(a!, 121.5, b!, 136)), ...[[23, 63], [115, 186], [239, 310], [363, 401]].map(([a, b]) => g(a!, 146, b!, 159.5))];
  const slot = (w: number, spans: [number, number][]) => spans.map(([a, b]): Hole => ({ r: g(a, w - 2.6, b, w + 2.6), rad: 2.6 }));
  k.plate('top', [3, 6, 410, W - 6], -3, -2, m.inner, [
    ...open.map((q) => ({ r: q, rad: 1 })),
    ...slot(26.1, [[26.6, 108.6], [131.6, 172.6], [192, 232.6], [252, 292.6], [316, 397]]),
    ...slot(131, [[26.6, 68.6], [132, 173], [252.6, 293], [357.6, 396]]),
    ...slot(150.9, [[68.6, 109.6], [192, 233], [316, 357]]),
  ]);
  for (const q of open) k.mesh('top', q, -2.5, P, [], 1, m.inner);
}

/** The CH510's low vent on the far panel, from the front: '#' is a hole. */
const CH510_VENT = [
  '#.#.#.##.#.###.#.##.#.#.##.#.###.#.###.#.##.#.#.##.#.###.#.##.#.#.#',
  '##.#.##.###.#.###.##.#.##.###.#.###.#.###.##.#.##.###.#.###.##.#.##',
  '###.#####.#####.#####.#####.###########.#####.#####.#####.#####.###',
  '##.#.###############.#.#####################.#.###############.#.##',
  '###################################################################',
];

/** The CH560's hinged door: glass over a band of mesh, with a `window` through the mesh in the Digital. */
function door(k: CaseKit, window?: Rect) {
  const { m } = k;
  glassPanel(k, 'side', [0, 0, 420, 338], -4, 0, [20, 22, 18, 8]);
  const r: Rect = [16, 348, 406, 440];
  k.plate('side', [0, 338.6, 420, 452], -3, 0, m.shell, [{ r, rad: 1 }], 1);
  k.mesh('side', r, -1, { k: 'square', p: 4, open: 0.42 }, window ? [{ r: window, rad: 7 }] : [], 1);
}
const CH560: CaseStyle = {
  ...ch500(false),
  front1: 418,
  front(k) {
    const { D, W, m } = k;
    const r: Rect = [16, 14, 214, 443];
    k.plate('front', [0, 10, W, 452], -5, 0, m.shell, [{ r, rad: 1 }], 1);
    k.mesh('front', r, -1, { k: 'square', p: 4.6, open: 0.42 }, [], 1);
    k.box('front', [0, 10, 3, 452], -11, -5, m.shell);
    k.box('front', [W - 3, 10, W, 452], -11, -5, m.shell);
    // The slanted strip above, with the name.
    const lip = k.slope([420, 0], [D, 10]);
    k.plate(lip, [0, 0, W, Math.hypot(D - 420, 10)], -3, 0, m.shell, [], 1);
    k.text(lip, 'DEEPCOOL', 110, 19, 5, 0.15, { weight: 800, spacing: 0.02, color: k.shade(-0.75) });
    mark(k, lip, 137, 19, 7, 0.1);
    // Two level bars cross the open channel behind the front.
    for (const f of ['side', 'far'] as const) for (const v of [149, 300]) k.box(f, f === 'side' ? [420, v - 1.5, 448, v + 1.5] : [D - 448, v - 1.5, D - 420, v + 1.5], -4, -1, m.trim);
    ch500Front(k, 418, [[32.4, 90.6], [93.4, 137.7], [140.8, 185], [188, 232.3], [235.4, 279.5], [282.6, 326.6], [329.7, 374], [376.8, 432]]);
    // Two brackets carry the three 140 mm fans.
    for (const g of [-1, 1]) {
      const at = (list: Pt[]) => list.map(([u, v]): Pt => [114.9 + g * u, v]);
      const waist: Pt[] = [[53.7, 26], [66, 42.6], [66, 133], [53.7, 147], [53.7, 169], [66, 183], [66, 274], [53.7, 287], [53.7, 309], [66, 322], [66, 414], [53.7, 430], [53.7, 436]];
      k.plate('front', at([[71, 21], [53.7, 21], ...waist, [71, 436]]), 419.8 - D, 421.3 - D, m.inner, [25.3, 150.5, 165, 290, 305, 430].map((v) => ({ c: at([[62.4, v]])[0]!, rad: 2.5 })));
    }
  },
  top(k) {
    ch500Roof(k, 420);
    strip(k, 18.8, [[295.4, 'LED'], [393, 'POWER']], [['led', 274], ['usbY', 321.4, 'USB'], ['jack', 344.2, 'MIC AUDIO'], ['c', 367, 'TYPE-C']]);
  },
  sides(k) {
    const { D, m } = k;
    sideFrame(k, 419, [16, 20, 404, 430]);
    door(k);
    k.plate('far', [D - 420, 0, D, 452], -2.5, 0, m.shell, [], 1);
  },
  inside: (k) => (supportArm(k, 200.6, 290.4), ch500Back(k, false)),
};
/**
 * The CH560 Digital: the readout stands on the cover over the power supply and shows through a window in the door's mesh.
 * Read off DeepCool's straight-on picture of the open side, and one at an angle for the window.
 */
const CH560_DIGITAL: CaseStyle = {
  ...CH560,
  sides(k, _L, o) {
    const { D, m } = k;
    const [x, y] = [341.3, 375.6];
    const box = (w: number, h: number): Rect => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    sideFrame(k, 419, [16, 20, 404, 430]);
    k.plate('side', box(87.2, 33), -9, -3.6, m.dark, [], 2);
    if (o.open) tempScreen(k, 'side', box(68.2, 23.6), -3.4);
    else {
      door(k, box(106.6, 46.8));
      k.plate('side', box(106.6, 46.8), -1.4, 0, m.shell, [{ r: box(101.6, 41.6), rad: 5.8 }], 7);
      k.plate('side', box(100.2, 40.4), -2.4, -1.3, k.paint('#050607', { roughness: 0.15 }), [], 5.2);
      tempScreen(k, 'side', box(68.2, 23.6), -1.2);
    }
    k.plate('far', [D - 420, 0, D, 452], -2.5, 0, m.shell, [], 1);
  },
};

export const DEEPCOOL: Record<Extract<CaseLookId, 'cc560-v2' | 'ch510' | 'ch560' | 'ch560-digital' | 'ch780'>, CaseStyle> = {
  'cc560-v2': {
    front1: 390,
    inner: '#17181b',
    accent: TEAL,
    back: {
      slots: 7,
      slotW: 104,
      vent: SQUARES,
      ventPts: plus(215, [18, 52, 135, 200], 16),
      covers: SQUARES,
      mat: 'inner',
      coverMat: 'inner',
      screws: [12, 450],
      screwLen: 9,
    },
    tray: {},
    shroud: { top: Array.from({ length: 9 }, (_, i) => ({ r: [30, 44 + i * 15, 350, 50 + i * 15] as Rect })), side: [], mat: 'inner' },
    front(k) {
      const { D, W, m } = k;
      const far = W - 12;
      // Strips of square holes slope back from the raised middle to the frame round them.
      for (const [a, b, da, db] of [[24, 58, -15, -4], [162, 196, -4, -15]] as const) {
        k.facets('front', [[[a - 3, 14, da], [b + 3, 14, db], [b + 3, 453, db], [a - 3, 453, da]]], { k: 'square', p: 6.8, open: 0.42 }, [[a - 3, 14], [b + 3, 14], [b + 3, 453], [a - 3, 453]]);
      }
      k.plate('front', [60, 15, 160, 452], -7, -0.6, m.shell, [], 2);
      // The frame, its top and bottom dipping in the middle.
      const inner: Pt[] = [[21, 14], [56, 14], [62, 20], [158, 20], [164, 14], [199, 14], [199, 453], [164, 453], [158, 447], [62, 447], [56, 453], [21, 453]];
      k.plate('front', [[14, 2], [W - 14, 2], [far, 12], [far, 455], [W - 14, 464], [14, 464], [6, 455], [6, 12]], -26, -14, m.shell, [{ pts: inner }]);
      for (const [a, b] of [[6, 21], [199, far]] as const) k.box('front', [a, 14, b, 453], -20, -3, m.shell);
      k.box('front', [21, 452, 199, 463], -20, -2, m.shell);
      // The slanted lip above, with the name on it.
      const lip = k.slope([402, 0], [D - 5, 15]);
      k.plate(lip, [6, 0, far, Math.hypot(D - 407, 15)], -3, 0, m.shell, [], 1);
      k.text(lip, 'DEEPCOOL', 107, 13, 4.4, 0.15, { weight: 800, spacing: 0.02, color: k.shade(-0.75) });
      mark(k, lip, 131, 13, 6, 0.1);
      for (const f of ['side', 'far'] as const) k.plate(f, ([[390, 1], [404, 1], [426, 14], [429, 120], [429, 350], [426, 455], [420, 464], [390, 464]] as Pt[]).map(([d, h]) => [f === 'side' ? d : D - d, h]), -4 - (f === 'side' ? 2 : 0), f === 'side' ? -2 : 0, m.shell);
      k.plate('front', [6, 6, W - 6, 460], 390 - D, 391.5 - D, m.inner, [100, 224, 348].map((v) => ({ c: [100, v] as Pt, rad: 57 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, 46, 384, W - 18];
      k.plate('top', [0, 0, 404, W], -2.5, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.6, FINE, [], 3);
      strip(k, 20, [[302, 'RESET'], [386, 'POWER']], [['led', 288], ['usb', 322, 'USB2.0'], ['jack', 343, 'AUDIO'], ['usbY', 364, 'USB3.0']]);
    },
    bottom(k) {
      const { W, m } = k;
      k.plate('bottom', [0, 0, 412, W], -2, 0, m.inner, [{ r: [30, W - 165, 175, W - 60], rad: 3 }]);
      k.mesh('bottom', [30, W - 165, 175, W - 60], -1, SQUARES, [], 3, m.inner);
      cells(k, [30, W - 165, 175, W - 60], [1, 1]);
      blocks(k, [25, 100], [300, 375], 25, 5, m.inner, 14);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 389, [14, 18, 376, 445]);
      glassPanel(k, 'side', [1, 1, 390, 464], -4, -1, [14, 24, 14, 22], 1, m.dark);
      for (const u of [30, 372]) for (const v of [12, 450]) {
        k.disc('side', u, v, 7, -1, 0, m.rubber);
        k.disc('side', u, v, 5.4, 0, 3.6, m.dark, 4.6);
      }
      k.plate('far', [D - 390, 1, D, 465], -2.5, 0, m.shell, [], 1);
    },
    inside(k) {
      const { W, m } = k;
      // The plate over the slots' screws, held by two thumbscrews.
      k.plate('back', [W - 75, 212, W - 27, 364], 0, 1.6, m.inner, [], 2);
      for (const v of [226, 350]) k.disc('back', W - 50, v, 4.6, 1.6, 6, m.dark);
    },
  },

  ch510: {
    ...ch500(true),
    front1: 415.5,
    inner: '#17181b',
    front(k) {
      const { D, W, m } = k;
      // A plain solid panel; air comes in through a strip of small holes down both sides.
      k.plate('front', [0, 0, W, 450], -3, 0, m.shell, [], 1);
      mark(k, 'front', 172, 395, 17, 0.1);
      const dark = m.inner;
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, d: number): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
        // Four columns of holes; on the glass side they start below the headset hook.
        const v = f === 'side' ? 22.6 : 3.6;
        k.plate(f, r(416, 0, 432, 450), -3, -1, dark, [{ r: r(417.4, v, 431.6, 446.6), rad: 1 }]);
        k.mesh(f, r(417.4, v, 431.6, 446.6), -2, { k: 'square', p: 3.6, open: 0.45 }, [], 1, dark);
      }
      // The pull-out headset hook.
      k.box('side', [417, 5.5, 431.5, 20], -2, 0, m.trim);
      k.box('side', [417, 18.6, 431.5, 20], 0, 0.4, k.paint(TEAL));
      ch500Front(k, 415.5, Array.from({ length: 8 }, (_, i): [number, number] => [46.3 + i * 47.23, 90.4 + i * 47.23]));
    },
    top(k) {
      ch500Roof(k, 432);
      strip(k, 18.8, [[295.4, 'RESET'], [393, 'POWER']], [['led', 274], ['usbY', 321.4, 'USB'], ['jack', 344.2, 'MIC AUDIO'], ['usbY', 367, 'USB']]);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 414.5, [19, 21.7, 397, 431]);
      glassPanel(k, 'side', [0, 0, 415.5, 450], -4, 0, [20, 22, 17, 22]);
      // A low vent of square holes, its upper rows broken up like pixels, hole for hole as in the manual's drawing.
      const holes: Hole[] = CH510_VENT.flatMap((row, i) => [...row].flatMap((c, j): Hole[] => (c === '#' ? [{ r: [43.4 + j * 5.508 - 2, 406 + i * 5.55 - 2, 43.4 + j * 5.508 + 2, 406 + i * 5.55 + 2] }] : [])));
      k.plate('far', [D - 415.5, 0, D, 450], -2.5, 0, m.shell, holes, 1);
    },
    inside: (k) => (supportArm(k, 200.6, 290.4), ch500Back(k, true)),
  },

  ch560: CH560,
  'ch560-digital': CH560_DIGITAL,

  ch780: {
    front1: 526,
    trayEnd: 299,
    accent: TEAL,
    back: {
      slots: 9,
      slotW: 98,
      vent: SQUARES,
      covers: SQUARES,
      areas: [{ r: [160, 110, 220, 262], p: SQUARES }, { r: [38, 110, 91, 262], p: SQUARES }],
      screws: [80, 500],
    },
    tray: { areas: [{ r: [46, 14, 292, 104], p: SQUARES }, { r: [46, 470, 292, 522], p: SQUARES }] },
    front(k) {
      const { W, m } = k;
      k.plate('front', [0.5, 37, 214, 499], -4, 0, m.glass);
      k.box('front', [0, 0, W, 36.4], -3, 0, m.shell);
      k.box('front', [0, 499.6, W, 531], -3, 0, m.shell);
      k.box('front', [214.6, 36.4, W, 499.6], -8, 0, m.shell);
      k.box('far', [0, 0, 10, 531], -3, 0, m.shell);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [18, 56, 506, W - 14];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, SQUARES, [], 2);
      strip(k, 28, [[300, 'LED'], [446, 'POWER']], [['led', 282], ['usbY', 320, 'USB'], ['usbY', 340, 'USB'], ['jack', 360, 'AUDIO'], ['usbY', 380, 'USB'], ['usbY', 400, 'USB'], ['c', 422, 'TYPE-C']]);
      mark(k, 'top', 492, 28, 24, 0.1, true);
    },
    bottom(k) {
      const { W, D, m } = k;
      const f: Rect = [38, 100, 490, W - 14];
      floorFilter(k, [0, D], f, [3, 1], SQUARES);
      blocks(k, [27, 107], [420, 500], 24, 5, m.shell, 6);
    },
    sides(k) {
      const { D, m } = k;
      k.box('side', [0, 0, D - 3, 36.4], -3, 0, m.shell);
      k.box('side', [0, 499.6, D - 3, 531], -3, 0, m.shell);
      glassPanel(k, 'side', [0, 37, D - 0.5, 499], -4, 0, [16, 0.4, 0.2, 0.4]);
      k.box('side', [2, 37, 12, 499], -8, -5, m.inner);
      // Tall mesh over the side fans and over the power supply.
      const v: Rect[] = [[18, 48, 188, 484], [D - 210, 48, D - 22, 484]];
      k.plate('far', [10.5, 0, D, 531], -2.5, 0, m.shell, v.map((r) => ({ r, rad: 2 })), 1);
      for (const r of v) k.mesh('far', r, -1, { k: 'square', p: 4.6, open: 0.42 }, [], 2);
    },
    inside(k) {
      const { W, m } = k;
      sideFans(k, [302, 24, 500, 508], 395, [139, 279, 419], 28, 66);
      supportArm(k, 202, 379);
      // Bars like handles along the back's top and bottom edges.
      for (const v of [10, 518]) k.plate('back', [W - 172, v - 3, W - 80, v + 3], 0, 7, m.shell, [], 2);
    },
  },
};
