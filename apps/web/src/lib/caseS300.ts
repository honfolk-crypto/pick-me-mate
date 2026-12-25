/**
 * Thermaltake's S300 TG: a mid tower with one steel sheet bent over the roof's edge, down the front and under it, drilled
 * plastic down both sides of it, and feet to match. Read off the line drawings in the manual, laid flat from their two
 * angles, with the roof off a photograph and the back and glass off Thermaltake's pictures; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { arc, box, line } from './casePa602';
import { frame, glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
type P3 = [number, number, number];
const [D, W, H] = [493, 230, 508];
/** The back panel, the front sheet of the frame, where the front starts, and the frame's lower edge. */
const [REAR, STEEL, SEAM, FLOOR] = [13, 447, 452.5, 472];
/** How round the front is where it turns in at the top and the bottom. */
const BEND = 26;
/** The power supply's cover: its top, its front end, its side [from the far side]; and the drive cage. */
const [COVER, END, SIDE] = [374, 281, 208];
const CAGE = { x0: 297, x1: 413, z0: 28, z1: 183, y: 372 };

const HEX: Pattern = { k: 'hex', p: 12, open: 0.76 };
const FINE: Pattern = { k: 'square', p: 1.7, open: 0.5 };

/** The honeycomb's windows in the tray, beside the board. */
const WINDOWS: Rect[] = [[326, 90, 408.6, 111.6], [326, 117.4, 408.6, 199.4], [346, 204, 408.6, 285.6], [326, 229, 343.4, 285.6], [326, 290, 343.4, 347.4], [346, 290, 408.6, 373], [326, 376.6, 408.6, 445]];

export const S300_TRAY: TrayDetails = {
  open: [
    { r: [59, 76.4, 231, 214], rad: 8 },
    { r: [264, 123.6, 301, 206], rad: 18.4 },
    { r: [264, 233.4, 301, 316], rad: 18.4 },
    { r: [168.4, 350.4, 203, 369.6], rad: 4 },
    { r: [233, 350.4, 267.6, 369.6], rad: 4 },
    { r: [62, 385, 259, 452], rad: 7 },
    ...WINDOWS.map((r) => ({ r, rad: 4.4 })),
  ],
  cuts: [
    ...[309.4, 414.4].flatMap((x) => [[91, 110], [198, 231], [317, 351], [423, 456]].map(([a, b]): Hole => pill([x, a!, x + 4.6, b!]))),
    // Room for the edges of 200 mm fans at the front, and the front's cables between them.
    { pts: [[442, 94.6], [437, 98], [434.6, 105], [434.6, 188], [437, 194], [442, 196.6], [446, 196.6], [446, 94.6]] },
    { pts: [[442, 294.6], [437, 298], [434.6, 305], [434.6, 388], [437, 394], [442, 396.6], [446, 396.6], [446, 294.6]] },
    { r: [427, 229, 440, 263], rad: 1.6 },
    { r: [84.6, 34, 124, 38.6], rad: 1.6 },
    { r: [222, 34, 261.4, 38.6], rad: 1.6 },
  ],
  tiesU: [[88, 57, 17], [218.4, 57, 17], [281, 109.4, 16], [281, 218.4, 16], [88, 358, 17], [218.4, 358, 17], [281, 358, 16]],
  tiesV: [[280, 404, 16]],
  screws: [[236.6, 88.6], [266.6, 88.6], [129.4, 287], [236, 287]],
  taps: [[320.6, 117.3], [320.6, 162.3], [416.6, 117.3], [416.6, 162.3], [306.6, 126.3], [306.6, 194.3], [411.6, 126.3], [411.6, 194.3], [306.6, 280.3], [411.6, 280.3], [306.6, 299.3], [411.6, 299.3], [320.6, 311.3], [416.6, 311.3], [320.6, 355.3], [416.6, 355.3], [306.6, 367.3], [411.6, 367.3], [340.6, 64.3], [340.6, 222], [340.6, 351.4], [29.2, 267.6], [184, 267.6], [184, 289]],
  etch: [['HDD', 332, 162, 2.6], ['HDD', 428, 162, 2.6], ['HDD', 332, 311, 2.6], ['HDD', 428, 311, 2.6], ['A/M', 40, 222, 2.6], ['A/M', 172, 222, 2.6], ['A', 247, 346, 2.6], ['MICRO ATX', 91, 280, 3], ['STANDARD ATX', 91, 287, 3], ['EXTEND ATX', 91, 294, 3]],
};

/** A slot 3.4 mm wide along a line of points. */
function lane(pts: Pt[], w = 3.4): Pt[] {
  const side = (s: number) => pts.map(([x, y], i): Pt => {
    const [a, b] = [pts[Math.max(0, i - 1)]!, pts[Math.min(pts.length - 1, i + 1)]!];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x - (s * (b[1] - a[1]) * w) / 2 / l, y + (s * (b[0] - a[0]) * w) / 2 / l];
  });
  return [...side(1), ...side(-1).reverse()];
}
/** Level slots in a foot: rows of [first slot's start, how many] with their heights. */
const footSlots = (rows: [number, number, number][]): Rect[] => rows.flatMap(([y, x, n]) => Array.from({ length: n }, (_, i): Rect => [x + i * 19.5, y - 1.7, x + 14.6 + i * 19.5, y + 1.7]));
/** The feet, seen from the glass side, and their slots. */
const FEET: { pts: Pt[]; low: number; slots: Rect[] }[] = [
  { pts: [[14.4, FLOOR], [136, FLOOR], [91, 506], [32, 506], [21, 501], [15, 488]], low: 91, slots: footSlots([[476.4, 26, 5], [483.4, 19, 5], [490.4, 26, 4], [497.4, 22, 4]]) },
  { pts: [[357, FLOOR], [SEAM, FLOOR], [SEAM, 506], [401, 506]], low: 401, slots: [...footSlots([[476.4, 374, 4], [483.4, 383, 3], [490.4, 393, 3], [497.4, 403, 2]]), [443, 481.7, 449.6, 485.1], [443, 495.7, 449.6, 499.1]] },
];

const style: CaseStyle = {
  front1: STEEL,
  trayEnd: 446,
  back: {
    slots: 7,
    slotW: 98,
    covers: { k: 'round', p: 2.6, open: 0.5 },
    vent: { k: 'pill', p: 13.9, q: 18.9, open: 0.5, at: [104.6, 27] },
    ventPts: [[107, 27], [191, 27], [191, 70], [196, 76], [214, 76], [214, 145], [196, 145], [191, 150], [191, 197], [107, 197], [107, 150], [102, 145], [89, 145], [89, 76], [102, 76], [107, 70]],
    cuts: [
      ...[83, 93.4, 197, 207.4].flatMap((z) => [[25, 67], [151, 194]].map(([a, b]): Hole => pill([z, a!, z + 5, b!]))),
      ...[0, 1, 2, 3, 4, 5, 6].map((i): Hole => ({ r: [20.6, 217 + i * 20.32, 23.4, 233 + i * 20.32], rad: 1 })),
    ],
    outline: [[6, 1], [224, 1], [224, FLOOR - 1], [6, FLOOR - 1]],
    sunk: { d: 5, pts: [[27, 50], [79, 50], [79, 209], [142, 209], [142, 371], [27, 371]] },
    screws: [],
  },
  tray: { outline: [[18, 34], [370, 34], [370, 42], [356.6, 42], [357.6, 56], [364, 63.6], [372, 65.6], [446, 65.6], [446, 469], [18, 469]] },
  shroud: { edge: W - SIDE, side: [{ r: [35.4, 388.6, 152.6, 446.4], rad: 5 }], top: [{ r: [225, 48, 263, 60], rad: 1 }] },
  front(k, _L, o) {
    const { m } = k;
    // One sheet, bent at both ends; its lower edge is cut away between the feet.
    const row = (a: number): Pt => [D - BEND + BEND * Math.cos(a), BEND - BEND * Math.sin(a)];
    const top = Array.from({ length: 10 }, (_, i) => row(Math.PI / 2 - (i * Math.PI) / 18));
    const low = Array.from({ length: 10 }, (_, i): Pt => [D - BEND + BEND * Math.cos((i * Math.PI) / 18), H - BEND + BEND * Math.sin((i * Math.PI) / 18)]);
    const sheet = (rows: Pt[], a: number, b: number) => k.skin(rows.map(([x, y]) => [W - a, W - b].map((z): P3 => [x, y, z])), m.shell);
    sheet([[SEAM, 0], ...top, ...low.slice(0, 4)], 0, W);
    for (const [a, b] of [[0, 43], [W - 43, W]] as Pt[]) sheet([...low.slice(3), [SEAM, H]], a, b);
    // The drilled plastic down each side.
    const edge: Pt[] = [[SEAM, 0.6], ...top.map(([x, y]): Pt => [x - 0.6, y + 0.6]), ...low.map(([x, y]): Pt => [x - 0.6, y - 0.6]), [SEAM, H - 0.6]];
    const cols: [number, number, number][] = [[460.4, 3.4, 466], [467.4, 13, 470], [474.4, 3.4, 473], [481, 12.4, 478]];
    const slots: Pt[][] = cols.flatMap(([x, y0, y1]) => Array.from({ length: 26 }, (_, i): Rect => [x - 1.7, y0 + i * 19.1, x + 1.7, y0 + 13.4 + i * 19.1]).filter((r) => r[3] < y1).map((r) => (pill(r) as { pts: Pt[] }).pts ?? box(r)));
    // At the foot they turn with the corner.
    for (const [r, a, b] of [[13, 14, 76], [20, 4, 88], [26.4, 0, 70]] as const) slots.push(lane(arc(454, 474, r, a, b)));
    slots.push(lane(arc(454, 474, 6, 20, 80)), ...[[455, 501.6, 459.4, 504.8], [463, 502.4, 471, 505.4]].map(([a, b, c, e]) => box([a!, b!, c!, e!])));
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const flip = (p: Pt[]): Pt[] => p.map(([a, b]) => [x(a), b]);
      k.slotted(f, flip(edge), -0.8, m.trim, slots.map((p) => ({ pts: flip(p) })));
      k.plate(f, flip([[SEAM + 1, 4], [480, 4], [488, 14], [488, 494], [480, 503], [SEAM + 1, 503]]), -3.4, -2.6, m.dark, [{ r: f === 'side' ? [455, 15, 484, 492] : [D - 484, 15, D - 455, 492] }]);
      k.mesh(f, f === 'side' ? [455, 15, 484, 492] : [D - 484, 15, D - 455, 492], -3, FINE, [], 0, m.dark);
    }
    // The maker's name.
    const ink = o.white ? '#3a3c41' : '#e8e9ec';
    doubleT(k, 'front', 94.6, 462.6, 7.2, 0.15, k.paint(ink, { roughness: 0.4 }));
    k.text('front', 'thermaltake', 125, 462.8, 5.9, 0.15, { weight: 600, spacing: 0, color: ink });
    // The steel behind it: five openings over a filter, and slots both sides for fans of 120, 140 and 200 mm.
    const u = (z: number) => W - z;
    const run = (z: number, y0: number, y1: number, len: number, step: number): Hole[] => Array.from({ length: Math.floor((y1 - y0 - len) / step) + 1 }, (_, i) => pill([u(z) - 2.4, y0 + i * step, u(z) + 2.4, y0 + len + i * step]));
    k.plate('front', [6, 3, W - 6, FLOOR - 3], STEEL - 1.2 - D, STEEL - D, m.inner, [
      ...[[22, 116.6], [122, 197.6], [203, 279.6], [285, 362], [367.4, 441]].map(([a, b]): Hole => ({ r: [u(166), a!, u(77), b!], rad: 1.6 })),
      ...[58.6, 182.4].flatMap((z) => run(z, 24, 446, 24.6, 28.6)),
      ...[68.6, 172.4].flatMap((z) => run(z, 22, 446, 19, 22.6)),
      ...[[96, 196], [296, 396]].flatMap(([a, b]): Hole[] => [[u(212), u(199)], [u(42), u(29)]].map(([p, q]) => ({ r: [p!, a!, q!, b!], rad: 6 }))),
    ]);
    k.plate('front', [u(192), 44, u(165), 86.6], STEEL - 2.6 - D, STEEL - 1.4 - D, m.inner, [58.4, 77.4].flatMap((y) => [u(182.4), u(172.4)].map((a): Hole => pill([a - 2.4, y - 7.4, a + 2.4, y + 7.4]))), 2);
    k.mesh('front', [u(170), 18, u(73), 446], STEEL + 1.4 - D, FINE, [], 0, m.dark);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    const r: Rect = [24, 15, 404, 220];
    // The roof: slots for every size of fan, and a fine filter over them, held by magnets in a shallow well.
    const X = (y: number) => 428 - y;
    const slots: Hole[] = [];
    for (const z of [208.6, 181, 170.6, 103.4, 83, 64.4, 54.4]) for (let i = 0; i < 13; i++) slots.push(pill([X(69.6 + i * 26.4), z - 2.1, X(45.2 + i * 26.4), z + 2.1]));
    const bolts: Pt[] = [[X(186.4), 193.6], [X(186.4), 38.4], [X(340), 193.6], [X(340), 38.4]];
    const free = (x: number, z: number) => !bolts.some(([a, b]) => Math.abs(x - a) < 17 && Math.abs(z - b) < 7);
    [200.4, 193.6, 161.4, 154.8, 148.2, 141.6, 135, 128.4, 121.8, 115.2, 42, 35.4, 28.6, 22].forEach((z, j) => {
      for (let i = 0; i < 18; i++) {
        const y = 42 + i * 20.6 + (j % 2 ? 10.3 : 0);
        if (y < 400 && free(X(y + 7.6), z)) slots.push(pill([X(y + 15.4), z - 1.6, X(y), z + 1.6]));
      }
    });
    k.slotted('top', r, -1.4, m.shell, slots, 7);
    k.plate('top', [REAR - 3, 0, SEAM, W], -1.4, 0, m.shell, [{ r, rad: 7 }], 0.6);
    for (const [x, z] of bolts) (k.disc('top', x, z, 6, -1.4, -0.9, m.shell, 5), k.disc('top', x, z, 2, -0.9, -0.8, m.dark));
    const net = o.white ? k.paint('#4b4d52', { roughness: 0.8 }) : m.dark;
    frame(k, 'top', [r[0] + 0.6, r[1] + 0.6, r[2] - 0.6, r[3] - 0.6], 1.6, -0.5, 0.2, net);
    k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -0.1, FINE, [], 6, net);
    // Reset, headphones, microphone, drive lamp, power, two USB 2 and one USB 3.
    const x = 430;
    ports(k, 'top', 'v', x, [['usb3', 47], ['usb', 76.4], ['usb', 90], ['jack', 157.6], ['jack', 172.4]], 0.05, true);
    k.disc('top', x, 118, 11.6, 0, 0.3, m.dark);
    k.disc('top', x, 118, 10.8, 0.3, 1.4, k.paint(o.white ? '#8e9095' : '#6f7176', { metalness: 0.75, roughness: 0.32 }), 10.4);
    k.disc('top', x, 189.8, 4.4, 0, 0.3, m.dark);
    k.disc('top', x, 189.8, 3.9, 0.3, 1.2, m.trim);
    k.box('top', [x - 2.4, 140, x + 2.4, 142.6], 0, 0.15, k.paint('#5a1f1c', { roughness: 0.4 }));
    for (const z of [47, 76.4, 90, 141.4, 157.6, 172.4, 189.8]) k.box('top', [x + 12.4, z - 2, x + 13, z + 2], 0, 0.1, k.paint(o.white ? '#8c8f95' : '#9da0a6'));
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const rear: Rect = [28, 62, 172, 166];
    const front: Rect = [213, 46, 437, 188];
    k.plate('bottom', [REAR, 1, SEAM, W - 1], d - 1.6, d, m.shell, [{ r: rear, rad: 3 }, { r: front, rad: 3 }]);
    k.mesh('bottom', rear, d - 0.8, { k: 'brick', p: 19.5, q: 13.9 }, [], 3);
    // Four rows of slots across under the drives.
    const rows = [0, 1, 2, 3].flatMap((j) => Array.from({ length: 40 }, (_, i): Hole => pill([front[0] + 5 + i * 5.44, front[1] + 7 + j * 33.6, front[0] + 8.2 + i * 5.44, front[1] + 34 + j * 33.6])));
    k.slotted('bottom', front, d - 0.8, m.shell, rows, 3);
    for (const [f, n] of [[rear, 2], [front, 3]] as const) {
      const w = (f[2] - f[0]) / n;
      k.plate('bottom', [f[0] - 5, f[1] - 5, f[2] + 5, f[3] + 5], d + 0.2, d + 2.4, m.dark, Array.from({ length: n }, (_, i): Hole => ({ r: [f[0] + i * w + 1.4, f[1], f[0] + (i + 1) * w - 1.4, f[3]], rad: 2 })), 3);
      k.mesh('bottom', f, d + 1.2, FINE, [], 0, m.dark);
    }
    // The feet: hollow plastic on a slant, with the front's slots pressed in their outer sides.
    for (const { pts, low, slots } of FEET) {
      const [a, b] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];
      for (const f of ['side', 'far'] as const) {
        const x = (v: number) => (f === 'side' ? v : D - v);
        k.loft(f, pts.map(([p, q]): Pt => [x(p), q]), pts.map(([p, q]): Pt => [x(p), q > 480 ? Math.min(q, 500) : q]), 0, -40, m.trim);
        for (const [p, q, r, t] of slots) k.plate(f, f === 'side' ? [p, q, r, t] : [D - r, q, D - p, t], 0, 0.12, k.paint(k.shade(-0.45)), [], 1.6);
        const z: Pt = f === 'side' ? [W - 34, W - 6] : [6, 34];
        k.box('bottom', low < 200 ? [a + 22, z[0], low - 6, z[1]] : [low + 6, z[0], b - 5, z[1]], 506 - k.floor, H - k.floor, m.rubber);
      }
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const [a, b] = [REAR + 1, SEAM - 0.6];
    if (!o.open) glassPanel(k, 'side', [a, 1, b, FLOOR - 0.6], -4, 0, [25, 24, 27.6, 24.6], 0.8, m.frit);
    if (!o.open) for (const [x, y, s, t] of [[a + 25, 25, 1, 1], [b - 27.6, 25, -1, 1], [a + 25, FLOOR - 25.2, 1, -1], [b - 27.6, FLOOR - 25.2, -1, -1]] as const) k.plate('side', [[x, y], [x + s * 10, y], [x, y + t * 10]], -4.5, -4.1, m.frit);
    // The far panel: honeycomb steel under a filter held on by magnets.
    const v: Rect = [65, 49, 195.6, 427];
    k.plate('far', [D - b, 1, D - a, FLOOR - 0.6], -1.4, 0, m.shell, [{ r: v, rad: 5 }], 0.6);
    k.mesh('far', [v[0] + 5, v[1] + 5, v[2] - 5, v[3] - 5], -1.2, HEX);
    frame(k, 'far', v, 5, -1.4, -0.8, m.shell);
    k.mesh('far', [v[0] + 0.5, v[1] + 0.5, v[2] - 0.5, v[3] - 0.5], -0.3, FINE, [], 5, m.dark);
    // The steel round both openings: screws in the corners, slots for the panels' hooks.
    for (const f of ['side', 'far'] as const) {
      const x = (q: number) => (f === 'side' ? q : D - q);
      const e = f === 'side' ? -6 : -3.6;
      const win: Pt[] = [[29, 28], [38, 22], [432, 22], [440, 30], [440, 440], [430, 447], [38, 447], [29, 440]];
      k.plate(f, ([[REAR + 1, 2], [450, 2], [450, FLOOR - 1], [REAR + 1, FLOOR - 1]] as Pt[]).map(([p, q]): Pt => [x(p), q]), e - 1.2, e, m.inner, [
        { pts: win.map(([p, q]): Pt => [x(p), q]) },
        ...[[120, 6], [295, 6], [120, 456], [295, 456]].map(([p, q]): Hole => ({ r: f === 'side' ? [p!, q!, p! + 25, q! + 5] : [D - p! - 25, q!, D - p!, q! + 5], rad: 0.8 })),
      ]);
      for (const [p, q] of [[23.4, 9.4], [30, 16], [434, 9.4], [427, 16], [440.6, 16], [24.4, 459], [31, 465.4], [430, 465.4], [437, 459]] as Pt[]) screw(k, f, x(p), q, e);
      for (const y of [46, 230, 422]) k.box(f, f === 'side' ? [440, y, 449, y + 7] : [D - 449, y, D - 440, y + 7], e, e + 1.4, m.inner);
    }
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The step in the tray under the roof, where the top radiator goes.
    k.plate('side', [62, 20, 370, 34], zt + 13 - W, zt + 14.2 - W, m.inner);
    k.quad([[62, 34, zt + 14], [62, 42, zt], [370, 42, zt], [370, 34, zt + 14]], m.inner);
    for (const x of [71, 211, 351]) screw(k, 'side', x, 27, zt + 14.2 - W);
    // A plate for the cards' own feet over the cover: a folded bracket for an upright graphics card.
    k.plate('top', [20, 82, 210, 160], -COVER + 8, -COVER + 9.2, m.inner, [{ r: [58, 100, 190, 108], rad: 1 }, { r: [58, 124, 190, 136], rad: 1 }], 2);
    for (const z of [82, 159]) k.box('top', [20, z, 210, z + 1.2], -COVER, -COVER + 14, m.inner);
    for (const z of [90, 150]) (k.disc('top', 202, z, 3.4, -COVER + 9.2, -COVER + 16, m.dark, 3.1), k.disc('top', 168, z, 1.6, -COVER + 9.2, -COVER + 9.3, m.dark));
    // A plate for a 2.5 inch drive beside it, on one thumbscrew; keyholes and slots round it.
    k.plate('top', [213, 66, 276, 190], -COVER, -COVER + 1.2, m.inner, [], 1);
    k.disc('top', 272, 122, 4.4, -COVER + 1.2, -COVER + 9, m.dark, 4);
    for (const [x, z] of [[220, 74], [268, 74], [268, 92], [268, 104], [268, 142], [268, 158], [268, 180], [220, 160], [220, 180]] as Pt[]) k.disc('top', x, z, 2, -COVER + 1.2, -COVER + 1.3, m.dark);
    // The drive cage: a box with two windows in its roof, open to the glass, over two trays with sprung handles.
    const { x0, x1, z0, z1, y } = CAGE;
    k.plate('top', [x0, z0, x1, z1], -y - 1.2, -y, m.inner, [{ r: [332, 37, 387, 88], rad: 8 }, { r: [332, 109, 387, 160], rad: 8 }]);
    for (const [x, z] of [[326, 45], [326, 73], [326, 91], [393, 45], [393, 73], [393, 91], [326, 118], [326, 140], [326, 163], [393, 118], [393, 140], [393, 163]] as Pt[]) k.disc('top', x, z, 2.2, -y, -y + 0.1, m.dark);
    k.disc('top', 401, 102, 4.4, -y, -y + 7.6, m.dark, 4);
    for (const x of [x0, x1 - 1.2]) k.plate('front', [W - z1, y, W - z0, FLOOR - 4], x - D, x + 1.2 - D, m.inner, [{ r: [W - 150, y + 14, W - 60, y + 40], rad: 13 }]);
    k.plate('side', [x0, y, x0 + 9, FLOOR - 4], z1 - 1.2 - W, z1 - W, m.inner);
    k.plate('side', [x1 - 7, y, x1, FLOOR - 4], z1 - 1.2 - W, z1 - W, m.inner);
    for (const v of [y + 8, y + 54]) {
      k.box('top', [x0 + 6, z0 + 6, x1 - 6, z1 - 4], -v - 25, -v - 21, m.dark);
      for (const x of [x0 + 4, x1 - 6]) k.box('side', [x, v + 8, x + 2, v + 25], z0 + 8 - W, z1 - W, m.dark);
      const f = z1 - W;
      const at = (q: number) => x0 + 9 + q;
      k.plate('side', [[at(0), v + 1], [at(9), v + 1], [at(16), v + 7], [at(84), v + 7], [at(91), v + 1], [at(100), v + 1], [at(100), v + 25], [at(90), v + 25], [at(86), v + 22], [at(14), v + 22], [at(10), v + 25], [at(0), v + 25]], f - 4, f + 3, m.dark, [{ r: [at(3), v + 6, at(9), v + 20], rad: 1 }, { r: [at(91), v + 6, at(97), v + 20], rad: 1 }]);
      k.box('side', [at(18), v + 9, at(82), v + 20], f + 3, f + 3.8, k.paint('#2f3034', { roughness: 0.7 }));
      k.text('side', 'thermaltake', at(50), v + 14.6, 4.4, f + 3.9, { weight: 500, spacing: 0, color: '#54565b' });
    }
    // The back: the fan vent's pressed edges, the hood round the cards' screws, grips, screws.
    line(k, 'back', [[106, 22], [192, 22], [196, 27], [196, 68], [200, 71], [219, 71], [219, 150], [200, 150], [196, 153], [196, 197], [192, 202], [106, 202], [102, 197], [102, 153], [98, 150], [84, 150], [84, 71], [98, 71], [102, 68], [102, 27]], 0, 1);
    for (const z of [80, 194]) for (const y of [21, 147.6]) line(k, 'back', box([z, y, z + 21.4, y + 50]), 0, 0.9);
    k.box('back', [143.4, 203, 147.4, 374], 0, 9, m.shell);
    k.box('back', [147.4, 203, 148.4, 374], 0, 2, m.shell);
    for (let i = 0; i < 7; i++) (k.plate('back', [150.4, 219 + i * 20.32, 160, 229 + i * 20.32], 0, 0.1, m.dark), k.disc('back', 155, 224 + i * 20.32, 3.3, 0.1, 5, m.metal, 2.9));
    line(k, 'back', [[16, 214], [80, 214], [92, 206], [176, 206], [176, 258], [174, 264], [176, 270], [176, 372], [16, 372]], 0, 1);
    for (const [z, y] of [[168.6, 209], [168.6, 366]] as Pt[]) thumb(k, 'back', z, y, 7);
    for (const z of [1.4, W - 9.4]) k.plate('back', [z, 192, z + 8, 282], 0, 5, m.shell, [{ r: [z + 1.8, 198, z + 6.2, 276], rad: 1 }], 2.4);
    for (const y of [74, 399]) for (const z of [5.4, W - 5.4]) thumb(k, 'back', z, y, 8);
    for (const [z, y] of [[20, 5.4], [115, 5.4], [210, 5.4], [21.6, 76], [21.6, 204], [17, 226], [17, 364], [129, 210], [129, 366], [21.6, 417], [202, 434], [18, 465.6], [208, 465.6]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[93.6 + 2.2, 63], [201, 63], [95.8, 168], [201, 168]] as Pt[]) screw(k, 'back', z, y, -0.6);
    k.text('back', 'Made in China', 148, 13.6, 5.4, 0.1, { weight: 500, color: k.shade(-0.3) });
  },
};
/** The Snow one's slot covers are bare grey steel. */
export const S300: CaseStyle = { ...style, versions: { Snow: { ...style, back: { ...style.back, coverMat: '#6a6c71' } } } };
