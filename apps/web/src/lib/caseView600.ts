/**
 * Thermaltake's View 600 TG: a full tower with glass on the side, the front and the two slanting corners between, on a
 * vented steel base, under a lid that slopes down to the front. The outline, the tray, the bracket for the fans beside the
 * board and the frame are read off the scaled drawings in the manual, the back off Thermaltake's straight-on pictures;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 571;
const W = 249;
/** The underside, without the feet, and where the glass ends on the base. */
const FLOOR = 533;
const BASE = 438.4;
/** The lid: where its slopes end, and where it ends on the panels. */
const EAVE = 15;
const LID = 20;
/** Where the corners' slant starts, from the back, and how far in it ends. */
const SIDE = 528;
const IN = 41.5;
/** The plate over the power supply, and the bracket for the fans beside the board [from the back]. */
const COVER = 413.6;
const BRACKET: Pt = [349, 498.5];

const GRID: Pattern = { k: 'square', p: 6.94, open: 0.68 };

/** Rows of lying slots 13 mm apart, every other row half a step along with a short one at each end. */
const slots = (x0: number, x1: number, v: number, rows: number): Hole[] =>
  Array.from({ length: rows }, (_, i): Hole[] => {
    const y = v + i * 5.03;
    const out: Hole[] = [];
    for (let a = i % 2 ? x0 - 6.5 : x0; a < x1 - 3; a += 13) out.push(pill([Math.max(a, x0), y - 2.05, Math.min(a + 11.6, x1), y + 2.05]));
    return out;
  }).flat();

export const VIEW_600_TRAY: TrayDetails = {
  open: [{ r: [37.2, 107.5, 208, 246.6], rad: 10 }],
  cuts: [
    { r: [37.5, 47, 158.4, 71.8], rad: 4 },
    { r: [208.4, 47, 330, 71.8], rad: 4 },
    { r: [54.4, 77.6, 179.4, 104], rad: 4 },
    { pts: [[190, 77.6], [245, 77.6], [248, 80.6], [248, 96], [240, 104], [190, 104], [187, 101], [187, 80.6]] },
    { pts: [[249.4, 100.4], [265, 100.4], [268.2, 103.6], [268.2, 242], [265, 245.2], [245, 245.2], [242, 242], [242, 108]] },
    { r: [292.2, 109, 329.4, 244.2], rad: 4 },
    { pts: [[245, 258], [265, 258], [268.2, 261], [268.2, 363], [265, 366], [245, 366], [242, 363], [242, 336.4], [190.6, 336.4], [187.6, 333.4], [187.6, 318], [190.6, 315], [242, 315], [242, 261]] },
    { r: [292.2, 261.2, 329.4, 396], rad: 4 },
    { pts: [[48, 265.2], [175, 265.2], [178, 268.2], [178, 304.6], [175, 307.6], [36, 307.6], [33, 304.6], [33, 278.2], [45, 278.2], [45, 268.2]] },
    { r: [33, 315, 179.4, 336.4], rad: 4 },
    { r: [33.6, 345.6, 55.6, 361.4], rad: 1 },
    { r: [33, 373, 179.4, 393.4], rad: 4 },
    { pts: [[191, 373], [247, 373], [250, 376], [250, 381], [265, 381], [268.2, 384], [268.2, 390.4], [265, 393.4], [191, 393.4], [188, 390.4], [188, 376]] },
  ],
  tiesV: [[183, 58.2, 13], [26, 110, 13], [226, 115, 13], [280, 115, 13], [226, 245, 13], [280, 245, 13], [26, 268, 13], [226, 353.4, 13], [280, 353.4, 13]],
  taps: [[340.4, 94.5], [340.4, 252], [340.4, 297.6], [340.4, 381.4]],
};

const view600 = (ink: string, inner: string): CaseStyle => ({
  front1: SIDE,
  trayEnd: 348,
  inner,
  accent: '#2f78c8',
  paleFilter: 1,
  back: {
    slots: 8,
    slotW: 100,
    mat: 'inner',
    covers: { k: 'square', p: 6.6, open: 0.6 },
    coverMat: 'inner',
    rotates: 1,
    vent: GRID,
    ventPts: [[46, 47.5], [232.5, 47.5], [232.5, 409], [190.6, 409], [190.6, 234], [107.5, 234], [107.5, 74], [46, 74]],
    sunk: { d: 13.6, pts: [[43, 80], [99, 80], [99, 242], [158, 242], [158, 411.5], [43, 411.5]] },
    screws: [],
    cuts: [],
    outline: [[1, LID], [W - 1, LID], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: COVER },
  shroudTo: [SIDE, SIDE],
  shroud: {
    open: 1,
    edge: 8,
    mat: 'inner',
    top: [
      { r: [24, 122, 436, 218], p: { k: 'square', p: 6.94, open: 0.68 }, rad: 2 },
      { r: [352, 44, 498, 98], rad: 3 },
      { r: [60, 52, 178, 76], rad: 5 },
      { r: [212, 52, 330, 76], rad: 5 },
      ...[107.75, 117.5, 222.5, 232.25].flatMap((z) => [26, 130, 234, 338].map((x) => ({ r: [x, z - 2.2, x + 96, z + 2.2] as Rect, rad: 2.1 }))),
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    const pale = o.white || k.m.shell !== k.m.inner;
    // Both corners, seen from outside: u starts at the end on the viewer's left.
    const long = Math.hypot(D - SIDE, IN);
    const near = k.corner([SIDE, 0], [D, IN]);
    const farCorner = k.corner([D, W - IN], [SIDE, W]);
    if (!o.open) glassPanel(k, 'front', [IN + 0.3, LID + 0.4, W - IN - 0.3, BASE - 0.4], -4, 0, [0.4, 20, 0.4, 17], 0.6, pale ? m.shell : m.frit);
    if (!o.open) glassPanel(k, near, [0.4, LID + 0.4, long - 0.4, BASE - 0.4], -4, 0, [0.4, 20, 0.4, 17], 0.6, pale ? m.shell : m.frit);
    glassPanel(k, farCorner, [0.4, LID + 0.4, long - 0.4, BASE - 0.4], -4, 0, [0.4, 20, 12, 17], 0.6, pale ? m.shell : m.frit);
    // The lid's band, and the base with its slots, over filters.
    k.box('front', [IN, EAVE, W - IN, LID], -4, 0, m.shell);
    k.plate('front', [IN, BASE, W - IN, FLOOR], -2, 0, m.shell, slots(53.6, 195.6, 456.6, 13));
    k.mesh('front', [48, 450, 201, 522], -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    for (const f of [near, farCorner]) {
      k.box(f, [0, EAVE, long, LID], -4, 0, m.shell);
      k.plate(f, [0, BASE, long, FLOOR], -2, 0, m.shell, slots(10.9, 48.5, 456.6, 13));
      k.mesh(f, [7, 450, 53, 522], -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
    // The maker's name on the printed edge of the glass.
    const c = k.paint(ink, { roughness: 0.4 });
    doubleT(k, 'front', 106, 429.8, 9.6, 0.05, c);
    k.text('front', 'thermaltake', 137, 430.2, 5.4, 0.1, { weight: 500, spacing: 0, color: ink });
    // The pillar at the tray's end, and the frame's ledge along the front.
    k.box('far', [D - 534, LID, D - BRACKET[1] - 3, BASE], -9, -3, m.inner);
    k.box('front', [IN + 4, COVER, W - IN - 4, COVER + 1.4], -40, -6, m.inner);
    k.box('front', [IN + 4, COVER, W - IN - 4, BASE], -7.4, -6, m.inner);
    k.plate(near, [2, COVER, long - 2, BASE], -7.4, -6, m.inner);
  },
  top(k) {
    const { m } = k;
    // The lid: a flat top with lying slots, two slopes down the sides, one down to the front with the ports on it.
    const e = 17;
    const run = Math.hypot(e, EAVE);
    for (const f of [k.lean(0, e, EAVE, 0), k.lean(EAVE, W, 0, W - e)]) k.plate(f, [0.4, 0, SIDE, run], -1.6, 0, m.shell);
    const top: Hole[] = [];
    for (let i = 0; i < 24; i++) for (let a = i % 2 ? 23.5 : 35; a < 505; a += 23) top.push(pill([a, 32 + i * 8.05 - 2.7, Math.min(a + 21, 512), 32 + i * 8.05 + 2.7]));
    k.plate('top', [0.4, e, SIDE, W - e], -1.6, 0, m.shell, top);
    k.mesh('top', [14, 24, 520, W - 24], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    const at = (x: number, y: number, u: number): [number, number, number] => [x, y, W - u];
    k.quad([at(SIDE, 0, e), at(SIDE, 0, W - e), at(D, EAVE, W - IN), at(D, EAVE, IN)], m.shell);
    k.quad([at(SIDE, 0, e), at(SIDE, EAVE, 0), at(D, EAVE, IN), at(D, EAVE, IN)], m.shell);
    k.quad([at(SIDE, 0, W - e), at(SIDE, EAVE, W), at(D, EAVE, W - IN), at(D, EAVE, W - IN)], m.shell);
    const f = k.slope([SIDE, 0], [D, EAVE]);
    const v = 18;
    k.plate(f, [44, v - 9, 205, v + 9], 0, 0.3, m.shell, [], 2);
    k.plate(f, [113.4, v - 6.4, 134.6, v + 6.4], 0.3, 0.5, m.metal, [], 2);
    k.plate(f, [114.4, v - 5.4, 133.6, v + 5.4], 0.5, 1.4, m.shell, [], 1.4);
    k.disc(f, 124, v, 0.8, 1.4, 1.5, m.logo);
    k.disc(f, 60.5, v, 3.6, 0.3, 0.4, m.dark);
    k.disc(f, 60.5, v, 3.1, 0.4, 1, m.shell);
    ports(k, f, 'u', v, [['jack', 80.5], ['jack', 101], ['led', 109.4], ['usbY', 149.5], ['usbY', 170.6], ['c', 190.4]], 0.3, true);
    for (const [t, u] of [['R', 60.5], ['USB3.0', 149.5], ['USB3.0', 170.6], ['TYPE-C', 190.4]] as [string, number][]) k.text(f, t, u, v + (t === 'R' ? 6.4 : 10.2), t === 'R' ? 2.6 : 1.7, 0.4, { color: ink });
    // The frame under it: four windows between slotted rails, for fans of two sizes.
    const c = 160;
    const rail: Hole[] = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 6 }, (_, i) => pill([44 + i * 74, c + a - 2.3, 112 + i * 74, c + a + 2.3])));
    const wins = [0, 1, 2, 3].map((i): Hole => ({ r: [46 + i * 111.5, c - 40, 150 + i * 111.5, c + 40], rad: 5 }));
    k.plate('top', [4, 3, 514, W - 3], -24.2, -23, m.inner, [...rail, ...wins, { r: [60, 24, 150, 60], rad: 4 }, { r: [300, 24, 390, 60], rad: 4 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const plan: Pt[] = [[1, 0.6], [SIDE - 1, 0.6], [D - 2, IN + 0.6], [D - 2, W - IN - 0.6], [SIDE - 1, W - 0.6], [1, W - 0.6]];
    const vents: Rect[] = [[24, 52, 232, 198], [262, 52, 500, 198]];
    k.plate('bottom', plan, d - 1.6, d, m.shell, vents.map((r) => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, { k: 'square', p: 6.4, open: 0.6 }, [], 2, m.inner);
    // The filter, in one long frame of windows.
    const q: Rect = [18, 46, 508, 204];
    const [w, h] = [(q[2] - q[0] - 5) / 7, (q[3] - q[1] - 5) / 2];
    k.plate('bottom', q, d, d + 2.4, m.dark, Array.from({ length: 14 }, (_, i): Hole => {
      const [a, b] = [q[0] + 5 + (i % 7) * w, q[1] + 5 + (i > 6 ? h : 0)];
      return { r: [a, b, a + w - 5, b + h - 5], rad: 2 };
    }), 3);
    k.mesh('bottom', [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // The skirt, and four feet, the front ones cut back like the corners above them.
    k.box('bottom', [2, 2, 526, 3.6], d, d + 10.5, m.shell);
    k.box('bottom', [2, W - 3.6, 526, W - 2], d, d + 10.5, m.shell);
    k.box('bottom', [2, 3.6, 3.6, W - 3.6], d, d + 6, m.shell);
    k.box('bottom', [560, 40, 561.6, W - 40], d, d + 6, m.shell);
    for (const s of [0, 1]) {
      const p = (list: Pt[]): Pt[] => (s ? list.map(([x, z]): Pt => [x, W - z]).reverse() : list);
      k.loft('bottom', p([[1, 1], [71, 1], [71, 40], [1, 40]]), p([[1, 5], [51, 5], [51, 38], [1, 38]]), d, d + 24.6, m.shell);
      k.loft('bottom', p([[456, 1], [526, 1], [562, 36], [562, 40], [456, 40]]), p([[475.5, 5], [523, 5], [546, 28], [546, 38], [475.5, 38]]), d, d + 24.6, m.shell);
      for (const [a, b] of [[3, 49], [478, 543]] as const) k.plate('bottom', p(a < 9 ? [[a, 7], [b, 7], [b, 36], [a, 36]] : [[a, 7], [521, 7], [b, 29], [b, 36], [a, 36]]), d + 24.6, d + 27, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const pale = o.white || k.m.shell !== k.m.inner;
    if (!o.open) glassPanel(k, 'side', [0.6, LID + 0.4, SIDE - 0.4, BASE - 0.4], -4, 0, [15, 24, 0.4, 17], 0.6, pale ? m.shell : m.frit);
    // The lid's band and the base: two steel panels with lying slots, over filters.
    k.box('side', [0, EAVE, SIDE, LID], -4, 0, m.shell);
    k.box('far', [D - SIDE, EAVE, D, LID], -4, 0, m.shell);
    for (const [a, b, x0, x1] of [[0.4, 313.2, 27, 287], [313.8, SIDE - 0.4, 332.6, 500.6]] as const) {
      k.plate('side', [a, BASE, b, FLOOR], -1.6, 0, m.shell, slots(x0, x1, 456.6, 13));
      k.mesh('side', [x0 - 6, 450, x1 + 6, 522], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
    // The far panel, one sheet down to the skirt, its slots beside the fans.
    const r: Rect = [82, 59.4, 211.4, 494.2];
    k.plate('far', [D - SIDE + 0.4, LID + 0.3, D - 0.6, FLOOR - 0.3], -1.6, 0, m.shell, [{ r }]);
    k.mesh('far', r, -0.8, { k: 'brick', p: 13, q: 10.06, open: 0.6 });
    k.mesh('far', [78, 55, 216, 498], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    // The frame behind them: rails along the top and the base, with clips and screws, and a post at the back.
    for (const f of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -5.4 : -3.6;
      k.box(f, g([4, 24.4, 514, 45]), e - 1.2, e, m.inner);
      k.box(f, g([4, 45, 15.6, f === 'side' ? COVER : 523]), e - 1.2, e, m.inner);
      if (f === 'side') k.box(f, g([4, 423, 514, BASE]), e - 1.2, e, m.inner);
      else k.box(f, g([4, 516, 514, FLOOR - 1]), e - 1.2, e, m.inner);
      for (const x of [43, 262.4, 482]) {
        k.box(f, g([x - 12, 29.6, x + 12, 39.6]), e, e + 0.1, m.dark);
        k.box(f, g([x - 9.6, 31, x + 9.6, 38.2]), e + 0.1, e + 1.2, m.rubber);
      }
      for (const [x, y] of [[10.4, 30.6], [10.4, 39.6], [505, 30.6], [505, 39.6], ...(f === 'side' ? [[10.4, 431], [136.6, 431], [262.8, 431], [389.4, 431], [505, 431]] : [[10.4, 525], [505, 525]])] as Pt[]) screw(k, f, g([x, 0, x, 0])[0], y, e);
    }
    // From the cover over the power supply down to that rail.
    k.plate(k.lean(COVER, 8, 423, 6.6), [4, 0, 514, 9.6], -1.2, 0, m.inner);
  },
  inside(k) {
    const { m } = k;
    // The bracket for the fans beside the board: four windows, slots for two sizes, and a ladder of holes for cable ties.
    const [a, b] = BRACKET;
    const long = [[62, 121.4], [127.4, 146.6], [155.4, 185.4], [191.4, 249.6], [255.6, 264.4], [273, 313], [319, 377.4], [393.6, 440], [446, 500]] as Pt[];
    k.plate('tray', [a, 45.6, b, 505], -2, -0.4, m.inner, [
      ...[361.4, 381.5, 487.4].flatMap((x) => long.map(([p, q]) => pill([x - 2.5, p, x + 2.5, q]))),
      ...[[65.4, 169.4], [176.8, 281], [287.8, 392], [398.8, 494]].map(([p, q]): Hole => ({ r: [396.4, p!, 472, q!], rad: 5 })),
      ...Array.from({ length: 63 }, (_, i): Hole => ({ r: [368.6, 62.4 + i * 7, 374.4, 67.4 + i * 7] })),
    ]);
    for (const x of [a, b - 1.2]) k.box('tray', [x, 45.6, x + 1.2, 505], -0.4, 4, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // Behind the opening at the processor: the plate two drives are screwed to, on four hooks and a thumbscrew.
    k.plate('tray', [22, 134, 220, 239], -18, -16.8, m.inner, [[39.4, 151], [100.8, 151], [144, 151], [206, 151], [110.4, 143], [110.4, 174.6], [110.4, 219], [39.4, 228], [100.8, 228], [144, 228], [206, 228]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.7 })), 2);
    for (const [x, y] of [[28.4, 155], [28.4, 210], [216, 155]] as Pt[]) (k.box('tray', [x - 4.8, y - 4.6, x + 4.8, y + 4.6], 0, 0.2, m.dark), k.box('tray', [x - 1.6, y - 4, x + 1.6, y + 3.4], 0.2, 1.6, m.metal));
    k.disc('tray', 216, 216, 4.8, 0, 3, m.dark, 4.4);
    // The drive cage under the cover, at the front.
    const [c0, c1, z0, z1] = [354, 470, 40, 190];
    k.plate('top', [c0, z0, c1, z1], -476.2, -475, m.inner, [{ r: [c0 + 12, z0 + 20, c1 - 12, z1 - 20], rad: 4 }]);
    for (const x of [c0, c1 - 1.2]) k.box('tray', [x, 475, x + 1.2, 526], z0 - k.trayZ, z1 - k.trayZ, m.inner);
    // The back: the lid's end with its handle and thumbscrews, slots for two sizes of fan, the pressed rims and the screws.
    k.plate('back', [[1, EAVE], [17, 0.6], [W - 17, 0.6], [W - 1, EAVE], [W - 1, 34], [1, 34]], 0, 1.4, m.shell);
    k.box('back', [74, 13, 160, 22], 1.4, 9, m.shell);
    k.box('back', [74, 22, 160, 27], 1.4, 1.6, m.dark);
    for (const z of [26, 214]) thumb(k, 'back', z, 29, 11);
    for (const z of [107.5, 127.5, 232]) for (const y of [104, 217]) k.plate('back', [z - 4.4, y - 16, z + 4.4, y + 16], 0, 0.8, m.inner, [pill([z - 2.6, y - 13.6, z + 2.6, y + 13.6])], 3);
    line(k, 'back', [[41, 78], [101, 78], [101, 240], [160, 240], [160, 413.5], [41, 413.5]], 0, 1.6);
    line(k, 'back', box([44, 432, 206, 531]), 0, 1.4);
    for (const z of [47, 203]) thumb(k, 'back', z, 482, 10);
    for (const [z, y] of [[36, 78], [36, 240], [36, 412], [168, 262], [168, 398], [60, 424], [130, 424], [200, 424]] as Pt[]) screw(k, 'back', z, y, 0);
  },
});

export const VIEW_600: CaseStyle = {
  ...view600('#d9dbde', 'shell'),
  versions: {
    Snow: view600('#17181b', 'shell'),
    'Future Dusk': view600('#d9dbde', '#2c2d31'),
    'Butter Caramel': view600('#8f2f22', '#8f2f22'),
    'Mint Strawberry': view600('#c23440', '#c23440'),
    'Transformative Teal': view600('#d9dbde', '#b5e6df'),
  },
};
