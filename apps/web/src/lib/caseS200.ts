/**
 * Thermaltake's S200 TG ARGB: a narrow tower whose front is one sheet of fine mesh between a rounded top and foot, with a
 * plain strip down its left. The tray, the frame, the back and the outside are read off the scaled drawings in the manual,
 * the back's holes off a straight-on photo; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { arc, box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';

type Pt = [number, number];
const D = 380.85;
const W = 210;
/** Down to the underside, without the feet. */
const FLOOR = 445;
/** Where the side panels and the lid end and the front starts, and where the glass ends and the steel under it starts. */
const FRONT = 340.2;
const LID = 347;
const HEX = { k: 'hex' as const, p: 6.3, open: 0.62 };
/** The middle of the fan at the back [from the far side, down]. */
const FAN: Pt = [138.5, 103];

export const S200_TRAY: TrayDetails = {
  open: [{ r: [33.2, 54.2, 192.5, 197.7], rad: 8 }],
  cuts: [
    { r: [273.4, 78, 296.3, 145.3], rad: 4 },
    { r: [273.4, 234.1, 296.3, 301.4], rad: 4 },
    { r: [138, 262, 158, 280], rad: 2 },
    ...[56, 183.2, 310.3].map((y): Hole => ({ r: [279.9, y, 283.3, y + 12.6], rad: 1 })),
  ],
  tiesU: [[225.7, 40.2, 19.6], [110.3, 40.2, 19.6], [263.1, 330.8, 19.6], [102.3, 330.8, 19.6]],
  screws: [[155.1, 214], [66.4, 214]],
  taps: [[327, 60], [327, 190], [327, 316]],
};

export const S200: CaseStyle = {
  front1: FRONT,
  trayEnd: 326,
  rubber: 'black',
  inner: 'shell',
  back: {
    slots: 7,
    covers: { k: 'hex', p: 4.6, open: 0.6 },
    coverMat: 'shell',
    slotW: 104,
    vent: HEX,
    ventPts: ([[-39.5, -67.5], [40, -67.5], [40, -35.5], [57, -35.5], [57, 34], [40, 34], [40, 67.5], [-39.5, 67.5], [-39.5, 34], [-56, 34], [-56, -35.5], [-39.5, -35.5]] as Pt[]).map(([a, b]): Pt => [FAN[0] + a, FAN[1] + b]),
    ventScrews: [],
    cuts: [-52.5, 52.5].flatMap((a) => [-52.5, 52.5].map((b): Hole => ({ r: [FAN[0] + a - 2.1, FAN[1] + b - 12, FAN[0] + a + 2.1, FAN[1] + b + 12], rad: 2 }))),
    outline: [[1, 1], [W - 1, 1], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: 348.6 },
  shroudTo: [279, 279],
  shroud: { top: [{ r: [16, 40, 262, 176], p: { k: 'hex', p: 7, open: 0.5 }, rad: 2 }, { r: [205, 12, 262, 32], rad: 4 }, { r: [60, 12, 117, 32], rad: 4 }], side: [], open: 1 },
  front(k, _L, o) {
    const { m } = k;
    // The rounded shell, seen from the side: flat, a quarter turn, down, and back the same way.
    const top: Pt[] = [[FRONT + 0.6, 0.5], [358, 0.8], ...arc(359, 22.5, 21.8, -88, 0, 7)];
    const foot: Pt[] = top.map(([x, y]): Pt => [x, FLOOR - y]).reverse();
    const profile: Pt[] = [...top, ...foot];
    const skin = (list: Pt[]) => list.slice(1).forEach((p, i) => {
      const a = list[i]!;
      k.plate(k.slope(a, p), [0, 0, W, Math.hypot(p[0] - a[0], p[1] - a[1]) + 0.1], -1.8, 0, m.shell);
    });
    skin(top);
    skin(foot);
    for (const d of [0, 4.6 - W]) k.plate('side', profile, d - 4.6, d, m.shell);
    // The mesh, with the plain strip that carries the maker's name.
    const r: Rect = [4.8, 21.8, W - 4.8, FLOOR - 21.8];
    k.mesh('front', r, -1.4, { k: 'round', p: 2.9, open: 0.5 });
    k.box('front', [r[0], r[1], r[0] + 1.6, r[3]], -3, -0.9, m.shell);
    k.box('front', [r[2] - 1.6, r[1], r[2], r[3]], -3, -0.9, m.shell);
    k.box('front', [r[0], r[1], r[2], r[1] + 1.6], -3, -0.9, m.shell);
    k.box('front', [r[0], r[3] - 1.6, r[2], r[3]], -3, -0.9, m.shell);
    k.box('front', [18, r[1] + 1.6, 46.5, r[3] - 1.6], -2.2, -0.9, m.shell);
    badge(k, 'front', 32.4, 400, -0.8, o.white ? '#17181b' : '#e6e7ea');
    // The filter behind it, and the steel the fans are hung on.
    k.mesh('front', [8, 24, W - 8, FLOOR - 24], -8, { k: 'square', p: 1.7, open: 0.55 }, [], 0, o.white ? m.inner : m.dark);
  },
  top(k, _L, o) {
    const { m } = k;
    // One steel lid with a window for the fans, under a magnetic filter, and the ports along its far side.
    const r: Rect = [20, 43, 330, 190];
    const slots: Hole[] = [53.75, 63.5, 168.5, 178.25].flatMap((z) => [26, 101, 176, 251].map((x): Hole => ({ r: [x, z - 2.2, x + 69, z + 2.2], rad: 2.1 })));
    k.plate('top', [0.6, 0.6, FRONT - 0.2, W - 0.6], -1.6, 0, m.shell, [{ r: [26, 71, 320, 161], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    k.mesh('top', r, 0.9, { k: 'square', p: 1.8, open: 0.5 }, [], 0, o.white ? m.shell : m.dark);
    for (const q of [[r[0], r[1], r[2], r[1] + 3], [r[0], r[3] - 3, r[2], r[3]], [r[0], r[1], r[0] + 3, r[3]], [r[2] - 3, r[1], r[2], r[3]]] as Rect[]) k.box('top', q, 0, 1.1, o.white ? m.shell : m.dark);
    ports(k, 'top', 'u', 20, [['power', 326, 14], ['reset', 304, 7], ['usb3', 286], ['jack', 269], ['jack', 254], ['usb3', 237]], 0);
    for (const z of [17, 23]) ports(k, 'top', 'u', z, [['led', 314.5]], 0);
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // Vented under the power supply, behind a filter; the drive cage's holes further forward.
    const r: Rect = [22, 42, 162, 168];
    const spots = [186, 214, 292, 320].flatMap((x) => [58, 92, 126, 160].map((z): Hole => ({ r: [x - 5, z - 3, x + 5, z + 3], rad: 0.5 })));
    k.plate('bottom', [k.rx, 0.6, FRONT, W - 0.6], d - 1.5, d, m.shell, [{ r, rad: 2 }, ...spots, { r: [232, 60, 274, 150], rad: 2 }]);
    k.mesh('bottom', r, d - 0.8, { k: 'hex', p: 6.5, open: 0.55 }, [], 2);
    k.plate('bottom', [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5], d, d + 1.6, m.dark, [{ r: [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], rad: 1 }], 2);
    k.mesh('bottom', r, d + 0.8, { k: 'square', p: 1.7, open: 0.5 }, [], 0, m.dark);
    for (const x of [30, 310.2]) for (const z of [21.3, W - 21.3]) {
      k.disc('bottom', x, z, 16, d, d + 10.5, m.shell);
      k.disc('bottom', x, z, 16, d + 10.5, d + 12.5, m.shell, 14);
      k.disc('bottom', x, z, 13.6, d + 12.5, d + 15, m.rubber);
    }
    k.disc('bottom', 194, 126, 5, d, d + 7, m.dark, 4.6);
  },
  sides(k, _L, { open, white }) {
    const { m } = k;
    const x0 = 0.6;
    if (!open) glassPanel(k, 'side', [x0, 0.6, FRONT - 0.4, LID - 0.4], -3.6, 0, [26, 22, 26, 32], 1, white ? m.shell : m.frit);
    k.plate('far', [D - FRONT + 0.4, 0.6, D - x0, FLOOR - 0.6], -1.4, 0, m.shell, [], 1);
    k.plate('side', [x0, LID + 0.2, FRONT - 0.4, FLOOR - 0.6], -1.4, 0, m.shell, [], 1);
    // The frame behind them: a rail along the top, two posts, and their screws.
    for (const f of ['side', 'far'] as const) {
      const q = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -4.4 : -2;
      const end = f === 'side' ? LID : FLOOR - 1;
      k.box(f, q([1.6, 1.6, FRONT - 1, 13.6]), e - 1.2, e, m.inner);
      k.box(f, q([1.6, 13.6, 14, end]), e - 1.2, e, m.inner);
      k.box(f, q([326.2, 13.6, FRONT - 1, end]), e - 1.2, e, m.inner);
      if (f === 'far') k.box(f, q([14, 436.6, 326.2, FLOOR - 1]), e - 1.2, e, m.inner);
      for (const x of f === 'side' ? [10.3, 330.6] : [10.3, 32.7, 143, 211.2, 309, 330.6]) screw(k, f, q([x, 0, x, 0])[0], 7, e);
    }
    // The two drive plates on the tray's back, each on a thumbscrew.
    for (const x of [27.1, 116.3]) {
      const at = (u: number, v: number): Pt => [x + 78 - u, v];
      k.plate(k.corner([D, W - k.trayZ], [0, W - k.trayZ]), [[0, 217.5], [16, 217.5], [23, 208.4], [55, 208.4], [62, 217.5], [78, 217.5], [78, 320], [0, 320]].map(([u, v]): Pt => [D - at(u!, v!)[0], v!]), 3, 4.2, m.inner, [{ r: [D - x - 64, 236.4, D - x - 14, 302.3], rad: 4 }]);
    }
  },
  inside(k) {
    const { m } = k;
    // The steel front the fans stand before: a wide window between slotted rails.
    const slots: Hole[] = [42.75, 52.5, 157.5, 167.25].flatMap((u) => Array.from({ length: 7 }, (_, i): Hole => ({ r: [u - 2.2, 44 + i * 53, u + 2.2, 92 + i * 53], rad: 2.1 })));
    k.plate('front', [3, 3, W - 3, FLOOR - 3], 337.6 - D, 339 - D, m.inner, [{ r: [60, 26, 150, 420], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The drive cage on the floor, open at both ends.
    const [a, b, y] = [198, 308, 402];
    k.plate('top', [a, 42, b, 168], -y - 1.2, -y, m.inner, [], 1);
    for (const x of [a, b - 1.2]) k.box('tray', [x, y, x + 1.2, 436.6], 42 - k.trayZ, 168 - k.trayZ, m.inner);
    for (const x of [195.3, 303]) k.box('top', [x, 42, x + 8, 168], -437.6, -436.6, m.inner);
    // The back: the pressed frame round the slot screws, the door over them, and the side panels' thumbscrews.
    line(k, 'back', box([139, 178, 190, 341]), 0, 1);
    k.plate('back', [142, 192, 146.5, 341], 0, 13, m.shell, [], 1);
    k.plate('back', [146.5, 193, 170, 340], 0, 1.2, m.shell, [], 2);
    thumb(k, 'back', 167, 267, 8);
    for (const v of [46, 304]) thumb(k, 'back', W - 8, v, 10);
    for (const [u, v] of [[8, 41], [9.7, 404]] as Pt[]) thumb(k, 'back', u, v, 10);
    for (const [u, v] of [[17, 50], [18, 197], [19, 343], [37, 352], [176, 352], [200, 360], [200, 429], [105, 7]] as Pt[]) screw(k, 'back', u, v, 0);
    k.plate('back', [6, 178, 13, 268], 0, 7, m.shell, [], 2);
  },
};
