/**
 * Thermaltake's View 380 XL and its wooden version, the XL WS: glass on the side and the front over a steel base, a strip
 * of mesh or of wooden slats beside the front glass, and three fans turned 25 degrees behind it. The tray, frame and
 * outline are read off the scaled drawings in the manual, the rest off Thermaltake's straight-on pictures; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';

type Pt = [number, number];
const D = 456.5;
const W = 288;
/** The underside, without the feet, and where the glass ends on the base. */
const FLOOR = 445;
const BASE = 410.5;
/** Where the front glass ends and the strip starts, from the glass side, and where the far panel's front part ends, from the back. */
const STRIP = 191.3;
const SPLIT = 308.5;
/** The fans' bracket, seen from outside: its end at the front, then the one by the tray [from the back, from the glass side]. */
const BRACKET: [Pt, Pt] = [[445.2, 218.7], [331, 271.9]];

/** The outer panels' holes, and the frame's square ones. */
const FINE: Pattern = { k: 'dots', p: 3.8, open: 0.36 };
const GRID: Pattern = { k: 'square', p: 5.3, open: 0.56 };

export const VIEW_380_XL_TRAY: TrayDetails = {
  open: [
    { r: [33.9, 24, 137.6, 51.7], rad: 3, rim: 6, slit: 'grid' },
    { r: [150, 24, 253.8, 51.7], rad: 3, rim: 6, slit: 'grid' },
    { r: [56.8, 79.5, 107.2, 101], rad: 4 },
    { r: [130.9, 79.5, 178.4, 101], rad: 4 },
    { r: [192, 79.5, 239.7, 101], rad: 4 },
    { r: [242.4, 100.5, 268.8, 243], rad: 4 },
    { pts: [[52, 106], [200, 106], [206, 112], [206, 224], [201, 232], [174, 252], [160, 260.5], [52, 260.5], [46, 254], [46, 112]] },
    { pts: [[37.8, 268.5], [58.6, 268.5], [58.6, 279.2], [178.4, 279.2], [178.4, 300.3], [37.8, 300.3]] },
    { r: [33.9, 314, 182.1, 340], rad: 4 },
    { pts: [[242.4, 256.7], [268.8, 256.7], [268.8, 360.8], [242.4, 360.8], [242.4, 340], [189.5, 340], [189.5, 314], [242.4, 314]] },
    { r: [33.9, 371.5, 182.1, 403.5], rad: 4 },
    { pts: [[189.5, 371.5], [251, 371.5], [251, 380], [268.8, 380], [268.8, 403.5], [189.5, 403.5]] },
    { r: [38.2, 346, 53.6, 361], rad: 2 },
  ],
  cuts: [{ r: [272.7, 257.6, 276.8, 359.8], rad: 1 }],
  tiesU: [[202, 57.7, 18], [86, 57.7, 18], [168.7, 355.8, 18], [72.2, 355.8, 18]],
  tiesV: [[228, 124.7, 18], [228, 210.4, 18], [228, 295.6, 18], [266.8, 57.7, 18]],
};

const style = (wood: boolean, inner: string, ink?: string): CaseStyle => ({
  front1: 452,
  trayEnd: 279,
  inner,
  accent: '#2f78c8',
  back: {
    slots: 8,
    slotW: 100,
    mat: 'inner',
    vent: GRID,
    ventPts: [[109.8, 37], [267, 37], [267, 409], [230, 409], [230, 229.7], [158.6, 229.7], [158.6, 75.5], [109.8, 75.5]],
    covers: { k: 'square', p: 4.9, open: 0.52 },
    coverMat: 'inner',
    sunk: { d: 14, pts: [[104.6, 79], [153.8, 79], [153.8, 238], [219.5, 238], [219.5, 411], [104.6, 411]] },
    areas: [{ r: [28, 37, 87.5, 101.6], p: GRID }, { r: [28, 267.5, 87.5, 409], p: GRID }],
    screws: [],
    cuts: [],
    outline: [[2, 4], [W - 2, 4], [W - 2, FLOOR - 0.5], [2, FLOOR - 0.5]],
  },
  tray: { bottom: 428 },
  front(k, _L, o) {
    const { m } = k;
    if (!o.open) glassPanel(k, 'front', [0.6, 4.2, STRIP - 0.8, BASE - 0.6], -4, -0.2, [0.4, 21, 0.4, 0.4], 0.6, o.white || k.m.shell !== k.m.inner ? m.shell : m.frit);
    // The base under it, with the button and the ports.
    k.plate('front', [0, BASE, STRIP - 0.6, FLOOR], -2, 0, m.shell);
    const v = 430.7;
    const mark = ink ?? '#e6e7ea';
    for (const [u, s] of [[55.6, 6.4], [72, 4.6]] as Pt[]) {
      k.plate('front', [u - s, v - s, u + s, v + s], 0, 0.3, m.dark, [], 0.8);
      k.plate('front', [u - s + 0.5, v - s + 0.5, u + s - 0.5, v + s - 0.5], 0.3, 0.9, m.shell, [], 0.6);
    }
    k.disc('front', 55.6, v, 0.7, 0.9, 1, m.logo);
    ports(k, 'front', 'u', v, [['usbY', 89], ['usbY', 109.7], ['jack', 126.6], ['c', 142]], 0);
    for (const [t, u] of [['R', 72], ['USB3.0', 89], ['USB3.0', 109.7], ['TYPE-C', 142]] as [string, number][]) k.text('front', t, u, 420.6, t === 'R' ? 3 : 1.9, 0.1, { color: mark });
    // The strip beside the glass.
    k.box('front', [STRIP, 0, STRIP + 1.6, FLOOR], -30, -1.6, m.shell);
    if (wood) {
      // Seven slats of wood, the gaps between them open in four lengths.
      const [a, b] = [STRIP + 3, W - 11];
      const gaps = Array.from({ length: 6 }, (_, i) => 207.6 + i * 12.15);
      const runs = [[25, 112.5], [132, 219.5], [238.5, 324.5], [345.5, 431.5]] as Pt[];
      const slots: Hole[] = gaps.flatMap((u) => runs.map(([p, q]): Hole => ({ r: [u - 1.5, p, u + 1.5, q], rad: 1 })));
      k.plate('front', [STRIP, 0, W - 9, FLOOR], -7, -5.4, m.shell, slots);
      const edges = [a, ...gaps, b];
      for (let i = 0; i < 7; i++) k.plate('front', [edges[i]! + (i ? 2.9 : 0), 3.6, edges[i + 1]! - (i < 6 ? 2.9 : 0), FLOOR - 3.6], -5.4, 0, m.wood, [], 0.8);
      k.box('front', [STRIP, 0, W - 5, 3.4], -7, 0, m.shell);
      k.box('front', [STRIP, FLOOR - 3.4, W - 5, FLOOR], -7, 0, m.shell);
      // The mesh of the far panel turns the corner beside them.
      k.box('front', [W - 9.4, 3.4, W - 8, FLOOR - 3.4], -7, -1, m.shell);
      k.mesh(k.corner([D - 1.6, W - 8.4], [D - 9, W]), [0, 12, 11, FLOOR - 12], -0.2, FINE);
      for (const p of [[0, 0, 11.2, 12], [0, FLOOR - 12, 11.2, FLOOR]] as Rect[]) k.plate(k.corner([D - 1.6, W - 8.4], [D - 9, W]), p, -1.4, 0, m.shell);
      const at = k.paint('#d9dbde', { roughness: 0.4 });
      for (const x of [0, 9.8]) (k.box('front', [70.6 + x, 393.4, 79 + x, 396.6], 0, 0.15, at), k.box('front', [73.2 + x, 396.6, 76.4 + x, 403.2], 0, 0.15, at));
      k.text('front', 'thermaltake', 119.5, 398.6, 6.7, 0.1, { weight: 500, spacing: 0, color: '#d9dbde' });
    } else {
      const r: Rect = [199.6, 10, 282.5, 438];
      const sign: Rect = [227.5, 388, 252.5, 411];
      k.plate('front', [STRIP, 0, W - 3, FLOOR], -1.5, 0, m.shell, [{ r }]);
      k.mesh('front', r, -0.8, FINE, [{ r: sign }]);
      k.plate('front', sign, -1, -0.1, m.shell, [], 1);
      badge(k, 'front', 240, 397, 0, mark);
      k.plate(k.corner([D, W - 3], [D - 3, W]), [0, 0, 4.2, FLOOR], -1, 0, m.shell);
      k.mesh('front', [STRIP + 4, 8, W - 6, 440], -6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
  },
  top(k, _L, o) {
    const { m } = k;
    // Two lids side by side: mesh over the main chamber, plain over the rear one.
    const z = W - STRIP;
    const r: Rect = [12, z + 9, 446, W - 9];
    k.plate('top', [0, z + 0.4, D, W], -1.6, 0, m.shell, [{ r }]);
    k.mesh('top', r, -0.8, { k: 'dots', p: 3.2, open: 0.36 });
    k.mesh('top', [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4], -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    k.plate('top', [0, 0, D, z - 0.2], -1.6, 0, m.shell);
    for (const q of [[0, W - 1.6, D, W], [0, 0, D, 1.6], [D - 1.6, 1.6, D, W - 1.6]] as Rect[]) k.box('top', q, -4, -1.6, m.shell);
    // The steel under it: three windows between slotted rails.
    const c = 195;
    const slots: Hole[] = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 6 }, (_, i): Hole => ({ r: [42 + i * 61, c + a - 2.2, 99 + i * 61, c + a + 2.2], rad: 2.1 })));
    const wins = [0, 1, 2].map((i): Hole => ({ r: [50 + i * 120, c - 45, 162 + i * 120, c + 45], rad: 4 }));
    k.plate('top', [5, 4, 446, W - 5], -22.6, -21.4, m.inner, [...wins, ...slots, { r: [40, 30, 130, 60], rad: 4 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const r: Rect = [52, 122, 420, 254];
    k.plate('bottom', [1, 1, D - 1, W - 1], d - 1.6, d, m.shell, [{ r, rad: 2 }]);
    k.mesh('bottom', r, d - 0.8, { k: 'square', p: 6.4, open: 0.6 }, [], 2, m.inner);
    // The filter slides out at the front, its frame a grid of twelve windows.
    const f: Rect = [46, 116, 436, 260];
    const [w, h] = [(f[2] - f[0] - 8) / 6, (f[3] - f[1] - 8) / 2];
    const wins = Array.from({ length: 12 }, (_, i): Hole => ({ r: [f[0] + 5 + (i % 6) * w, f[1] + 5 + (i > 5 ? h : 0), f[0] + 3 + ((i % 6) + 1) * w, f[1] + 3 + (i > 5 ? h : 0) + h], rad: 1.5 }));
    k.plate('bottom', f, d, d + 3, m.dark, wins, 3);
    k.mesh('bottom', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.box('bottom', [f[2], 128, D - 3, 248], d, d + 5, m.dark);
    for (const [a, b] of [[16.5, 74.5], [379, 437]] as Pt[]) for (const [p, q] of [[10, 41], [250, 277.5]] as Pt[]) {
      k.taper('bottom', [a, p, b, q], [a + 2, p + 3, b - 2, q - 3], d, d + 24.6, m.shell);
      k.box('bottom', [a + 5, p + 5, b - 5, q - 5], d + 24.6, d + 26, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const two = k.m.shell !== k.m.inner;
    if (!o.open) glassPanel(k, 'side', [0.8, 4.2, D - 4.6, BASE - 0.6], -4, -0.2, [22, 21, 0.4, 0.4], 0.6, o.white || two ? m.shell : m.frit);
    k.box('side', [0, BASE, D, FLOOR], -2, 0, m.shell);
    // The frame behind the glass: a rail along the top, a post at the back and one at the front.
    k.plate('side', [2, 4, D - 5, 23.4], -6.4, -5.2, m.inner, [39, 424].map((x): Hole => ({ c: [x, 15.6], rad: 3.9 })), 1);
    for (const x of [64, 397]) k.box('side', [x - 12, 11.6, x + 12, 19.6], -5.2, -4.4, m.dark);
    k.box('side', [2, 23.4, 16, BASE], -6.4, -5.2, m.inner);
    k.box('side', [433, 23.4, 446, BASE], -30, -28.8, m.inner);
    // The far side: a part over the fans and a long one over the rear chamber, both fine holes nearly to their edges.
    const far = ([a, b, c, e]: Rect): Rect => [D - c, b, D - a, e];
    for (const [q, r] of [[[SPLIT + 0.4, 4.2, D - (wood ? 9 : 3), FLOOR - 0.4], [314.7, 10, 446, 438]], [[0.6, 4.2, SPLIT - 0.4, FLOOR - 0.4], [6.5, 10, 302.8, 440]]] as [Rect, Rect][]) {
      k.plate('far', far(q), -1.5, 0, m.shell, [{ r: far(r) }]);
      k.mesh('far', far(r), -0.8, FINE);
      k.mesh('far', far([r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3]), -4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
    }
  },
  inside(k) {
    const { m } = k;
    // The floor stands over the pit the bottom fans lie in.
    k.plate('top', [16, 100, 446, W - 7], -418.6, -417.4, m.inner, [{ r: [50, 124, 422, 252], rad: 3 }]);
    for (const z of [122.6, 252.2]) k.box('top', [50, z, 422, z + 1.2], -FLOOR + 1.6, -418.6, m.inner);
    for (const x of [48.8, 422]) k.box('top', [x, 122.6, x + 1.2, 253.4], -FLOOR + 1.6, -418.6, m.inner);
    for (let i = 0; i < 24; i++) for (let j = 0; j < 5; j++) if (i + 3 * j < 24) k.disc('top', 300 + i * 5.6, 104 + j * 4.2, 1.3, -417.4, -417.3, m.dark);
    // The bracket behind the turned fans: a window for each, and the slots their screws slide in.
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    const f = k.corner(...BRACKET);
    const w = Math.hypot(BRACKET[1][0] - BRACKET[0][0], BRACKET[1][1] - BRACKET[0][1]);
    const c = w / 2;
    k.plate(f, [0, 24, w, 417], 0, 1.2, m.inner, [
      { r: [c - 44, 37, c + 44, 411], rad: 4 },
      ...[-52.5, 52.5].flatMap((a) => [46, 140, 166, 260, 288, 382].map((y): Hole => ({ r: [c + a - 2.2, y - 9, c + a + 2.2, y + 9 + (y > 380 ? 12 : 0)], rad: 2.1 }))),
    ]);
    // The hump between the tray and the fans, with three flaps for cables on its slope.
    const slope = k.corner([279, W - k.trayZ], [301, 172]);
    const s = Math.hypot(22, W - k.trayZ - 172);
    k.plate(slope, [0, 24, s, 417], -1.2, 0, m.inner, [[72, 166], [188.5, 283], [304, 399]].map(([a, b]): Hole => ({ r: [s / 2 - 6, a!, s / 2 + 6, b!], rad: 2 })));
    for (const [a, b] of [[72, 166], [188.5, 283], [304, 399]] as Pt[]) {
      k.box(slope, [s / 2 - 5.4, a + 0.6, s / 2 + 5.4, b - 0.6], -2, -1.4, m.rubber);
      k.box(slope, [s / 2 - 0.4, a + 3, s / 2 + 0.4, b - 3], -1.4, -1.2, m.dark);
    }
    k.plate(k.corner([301, 172], [317, 172]), [0, 24, 16, 417], -1.2, 0, m.inner);
    k.plate(k.corner([317, 172], BRACKET[1]), [0, 24, Math.hypot(BRACKET[1][0] - 317, BRACKET[1][1] - 172), 417], -1.2, 0, m.inner);
    // The plate behind the tray that three drives are screwed to, on its two hinges.
    k.plate('tray', [180, 28, 300, 428], 28 - k.trayZ, 29.2 - k.trayZ, m.inner, [46, 92, 150, 196, 260, 320, 380].flatMap((y) => [206, 274].map((x): Hole => ({ c: [x, y], rad: 1.9 }))), 4);
    for (const y of [91, 364]) k.box('tray', [300, y - 16, 307, y + 16], 27 - k.trayZ, 31 - k.trayZ, m.dark);
    // The back: the lids' tabs and thumbscrews, the panels' own, and the pressed lines.
    k.plate('back', [0.4, 1.6, 96.4, 20], 0, 1.4, m.shell, [], 1);
    k.plate('back', [97, 1.6, W - 0.4, 20], 0, 1.4, m.shell, [{ r: [153, 8, 231, 19.4], rad: 2 }], 1);
    k.box('back', [153, 8, 231, 19.4], 0, 0.2, m.dark);
    for (const [u, v] of [[20, 11.6], [83, 11.6], [119, 11.6], [268, 11.6], [9.6, 46], [278.5, 26]] as Pt[]) thumb(k, 'back', u, v, 10);
    k.plate('back', [[0.5, 20], [14, 20], [14, 58], [8, 66], [0.5, 66]], 0, 1.4, m.shell);
    k.plate('back', [W - 14, 20, W - 0.5, 60], 0, 1.4, m.shell, [], 1);
    line(k, 'back', box([17.5, 28, 274, 418]), 0, 0.9);
    for (const [u, v] of [[97.5, 100], [97.5, 269], [97.5, 399], [112, 76], [146, 76], [167, 235], [212, 235], [224, 267], [224, 396]] as Pt[]) screw(k, 'back', u, v, 0, 1.9);
  },
});

const DARK = '#2c2d31';
export const VIEW_380_XL: CaseStyle = {
  ...style(false, 'shell'),
  versions: { Snow: style(false, 'shell', '#17181b'), 'Gravel Sand': style(false, '#b8522f', '#17181b'), 'Future Dusk': style(false, DARK), Bumblebee: style(false, DARK, '#17181b'), 'Flaming Orange': style(false, '#e9eaed') },
};
export const VIEW_380_XL_WS: CaseStyle = { ...style(true, 'shell'), versions: { Snow: style(true, 'shell', '#17181b'), 'Matcha Green': style(true, DARK, '#17181b') } };
