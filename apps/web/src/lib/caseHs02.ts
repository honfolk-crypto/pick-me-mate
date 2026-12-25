/**
 * Montech's HS02 and HS02 PRO: glass bent round the front corner over a plinth with a line of light, a rounded post at each
 * corner, and drilled diamonds everywhere inside. The power supply hangs under the roof behind a wall beside the board; two
 * rear fans stand out of a back that is pressed in round the ports and slots. The plain one comes without fans. Read off
 * three reviewers' photographs; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];

const [D, W] = [480, 235];
/** The glass's lower edge, the plinth, and the foot of the corner posts. */
const [SILL, BASE, FOOT] = [411, 416, 462];
/** How deep the back is pressed in, and the front end of the power supply's bay. */
const [DEEP, BAY] = [20.5, 448];
/** The two walls before the bay: from the far side, the upper one over the power supply and the lower one; where they start. */
const [UPPER, LOWER, WALL_X] = [96, 69, 284];
const GEM: Pattern = { k: 'gem', p: 9.4, open: 0.46 };
const SMALL: Pattern = { k: 'gem', p: 5.6, open: 0.4 };

/** A quarter turn r mm out round a corner, seen from outside from left to right. */
const arc = (cx: number, cz: number, r: number, from: number) =>
  Array.from({ length: 7 }, (_, i): Pt => {
    const a = from + (i * Math.PI) / 12;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  });
const up = (p: Pt[], y0: number, y1: number): P3[][] => [y0, y1].map((y) => p.map(([x, z]): P3 => [x, y, z]));
/** Round the front corner at the glass side, from the glass side to the front. */
const near = (r: number, inset = 0) => arc(D - r, W - r, r - inset, 0).reverse();

export const HS02_TRAY: TrayDetails = {
  open: [{ r: [39.4, 118.5, 219, 253.7], rad: 4 }],
  cuts: [
    { r: [65.5, 88.7, 190.3, 110.3], rad: 3 },
    { r: [199.6, 89.1, 248.8, 110.3], rad: 3 },
    { r: [253.6, 108.5, 278.9, 251.1], rad: 3 },
    { r: [43.2, 317, 190.3, 342.7], rad: 3 },
    { r: [43.2, 378.5, 190.3, 401.9], rad: 3 },
    { pts: [[278.9, 352.4], [278.7, 354.3], [277.9, 355.9], [276.7, 357.3], [273.7, 359.8], [272.2, 360.9], [270.4, 361.5], [268.5, 361.7], [256.6, 361.7], [254.9, 361.4], [253.9, 360.4], [253.6, 358.7], [253.6, 344.6], [253.3, 342.9], [252.3, 341.9], [250.6, 341.6], [202.6, 341.6], [200.9, 341.3], [199.9, 340.3], [199.6, 338.6], [199.6, 319.3], [199.9, 317.6], [200.9, 316.6], [202.6, 316.3], [250.6, 316.3], [252.3, 315.9], [253.3, 314.9], [253.6, 313.3], [253.6, 269], [253.9, 267.3], [254.9, 266.3], [256.6, 266], [275.9, 266], [277.6, 266.3], [278.6, 267.3], [278.9, 269]] },
    { pts: [[190.3, 308.8], [190, 310.5], [189, 311.5], [187.3, 311.8], [46.1, 311.8], [44.5, 311.5], [43.5, 310.5], [43.2, 308.8], [43.2, 294.3], [43.5, 292.6], [44.5, 291.7], [46.1, 291.3], [54.3, 291.3], [56, 291], [57, 290], [57.3, 288.3], [57.3, 275.3], [57.7, 273.6], [58.6, 272.7], [60.3, 272.3], [187.3, 272.3], [189, 272.7], [190, 273.6], [190.3, 275.3]] },
    { pts: [[272.6, 397.1], [272.3, 398.7], [271.3, 399.7], [269.6, 400.1], [201.8, 400.1], [200.2, 399.7], [199.2, 398.7], [198.8, 397.1], [198.8, 380.7], [199.2, 379], [200.2, 378.1], [201.8, 377.7], [254.7, 377.7], [256.4, 378.1], [257.4, 379], [257.7, 380.7], [257.7, 385.2], [258, 386.8], [259, 387.8], [260.7, 388.2], [269.6, 388.2], [271.3, 388.5], [272.3, 389.5], [272.6, 391.1]] },
  ],
  tiesU: [[244.7, 133.8, 13], [147.8, 362.5, 13], [52.9, 363.2, 13], [44.3, 278.7, 13], [241.7, 362.1, 13]],
  taps: [[194.4, 302.5], [194.4, 322.6], [38.7, 304.4]],
  screws: [],
};

/** A post at a corner of the case, its outside edge rounded: over the rear edge or the front one, at the far or the glass side. */
function post(k: CaseKit, front: boolean, glass: boolean, y: Pt, deep: number, wide: number, r = 8) {
  const x = (n: number) => (front ? D - n : n);
  const z = (n: number) => (glass ? W - n : n);
  const bend = Array.from({ length: 6 }, (_, i): Pt => { const a = (i * Math.PI) / 10; return [x(r - Math.sin(a) * r), z(r - Math.cos(a) * r)]; });
  k.plate('top', [[x(deep), z(0)], ...bend, [x(0), z(wide)], [x(deep), z(wide)]], -y[1], -y[0], k.m.shell);
}

export const HS02: CaseStyle = {
  front1: BAY,
  trayEnd: BAY,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 105,
    covers: GEM,
    vent: GEM,
    ventPts: [[95, 9], [219, 9], [219, 243], [95, 243]],
    ventScrews: [15, 120, 137, 242].flatMap((y) => [102.5, 207.5].map((z): Pt => [z, y])).filter(([, y]) => y < 240),
    sunk: { d: DEEP, pts: [[17, 6], [91.5, 6], [91.5, 247], [218, 247], [218, 413], [17, 413]] },
    cuts: Array.from({ length: 7 }, (_, i): Hole => ({ r: [161, 257 + i * 20.32, 169, 268 + i * 20.32], rad: 1 })),
    outline: [[2, 2], [W - 2, 2], [W - 2, BASE], [2, BASE]],
    screws: [],
  },
  tray: { outline: [[34, 80], [WALL_X, 80], [WALL_X, 407], [34, 407]] },
  front(k, _L, o) {
    const { m } = k;
    const R = 12;
    // The glass runs from the bent corner to the far post, printed along its top and foot, over a line of light.
    const y: Pt = [2.4, SILL];
    const end = 221;
    k.plate('front', [R, y[0], end, y[1]], -4, 0, m.glass, [], 0.6);
    k.skin(up(near(R), ...y), m.glass);
    k.plate('front', [R, y[0], end, y[1]], -4.6, -4.2, m.frit, [{ r: [R, y[0] + 27, end - 0.6, y[1] - 27], rad: 0.5 }]);
    for (const [a, b] of [[y[0], y[0] + 27], [y[1] - 27, y[1]]] as Pt[]) k.skin(up(near(R, 4.4), a, b), m.frit);
    k.box('front', [R, SILL + 1.4, W - 9.5, BASE - 1.2], -9, -2.4, o.light());
    // The far post, the panel beside the glass, and the bay's own front, drilled where air comes in.
    post(k, true, false, [2.4, FOOT], 16, 13);
    const at = BAY - D;
    k.plate('front', [W - 36, 3, W - 1, BASE - 2], at + 13, at + 14.4, m.shell);
    k.box('front', [W - 36, 3, W - 34.6, BASE - 2], at, at + 13, m.shell);
    const bay: Pt[] = [[W - UPPER, 4], [W - 36, 4], [W - 36, 409], [W - LOWER, 409], [W - LOWER, 250], [W - UPPER, 217]];
    const hi: Pt[] = [[W - 91, 24], [W - 53, 24], [W - 53, 240], [W - 66, 240], [W - 91, 210]];
    const lo: Rect = [W - 65, 253, W - 52, 398];
    k.plate('front', bay, at - 1.2, at, m.inner, [{ pts: hi }, { r: lo }]);
    k.mesh('front', hi, at - 0.6, GEM, [], 0, m.inner);
    k.mesh('front', lo, at - 0.6, SMALL, [], 0, m.inner);
    k.quad([[BAY, 217, UPPER], [BAY, 250, LOWER], [BAY + 1.4, 250, LOWER - 1.6], [BAY + 1.4, 217, UPPER - 1.6]], m.inner);
    // The plinth between two posts: USB, USB-C and sound, the long power button with its bar of light, the microphone, the
    // light's button and the other USB.
    k.plate('front', [11.2, BASE, W - 9.4, FOOT - 0.8], -2, 0, m.shell, [], 0.6);
    k.plate('top', [...near(R), [D - 11, W - R + 1], [D - 11, W - 11], [D - R - 0.6, W - 11], [D - R - 0.6, W]], -FOOT, -SILL - 0.4, m.shell);
    const v = 440.5;
    k.plate('front', [108, v - 6, 132.6, v + 6], 0, 0.2, m.dark, [], 6);
    k.plate('front', [108.7, v - 5.3, 131.9, v + 5.3], 0.2, 0.8, m.shell, [], 5.3);
    k.plate('front', [112.4, v - 1.1, 128.2, v + 1.1], 0.8, 0.95, o.light(), [], 1.1);
    k.plate('front', [150.2, v - 4.8, 154, v + 4.8], 0, 0.2, m.dark, [], 1.9);
    k.plate('front', [150.7, v - 4.3, 153.5, v + 4.3], 0.2, 0.7, m.shell, [], 1.4);
    ports(k, 'front', 'u', v, [['usb', 74.6], ['c', 87.7], ['jack', 100], ['jack', 139.9], ['usb', 165]], 0.05, true);
    for (const q of k.rails) q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // A drilled lid with a leather tab at the back, over a roof open along its middle.
    const r: Rect = [26, 24, D - 28, W - 24];
    k.plate('top', [[1, 1], ...arc(D - 10, 10, 9.4, -Math.PI / 2), ...arc(D - 10, W - 10, 9.4, 0), [1, W - 1]], -2.2, 0, m.shell, [{ r, rad: 2 }]);
    k.mesh('top', r, -0.6, { k: 'gem', p: 4.6, open: 0.42 }, [], 2, m.shell);
    const hide = k.paint('#7c4a2d', { roughness: 0.85 });
    k.box('top', [-7, W / 2 - 9, 3, W / 2 + 9], -2.6, -0.4, hide);
    k.box('back', [W / 2 - 9, 0.6, W / 2 + 9, 7], k.rx + 5.6, k.rx + 7, hide);
    const slots = [40, 82, 160, 202, 280, 322, 400].flatMap((x) => [109, 219].map((z): Hole => pill([x, z - 2.2, x + 30, z + 2.2])));
    k.plate('top', [20, 3, BAY + 12, W - 3], -5.4, -4, m.inner, [{ r: [38, 118, 436, 210], rad: 8 }, { r: [298, 14, 440, 88], rad: 6 }, { r: [48, 18, 150, 88], rad: 8 }, { r: [166, 18, 278, 88], rad: 8 }, ...slots]);
  },
  bottom(k) {
    const { m } = k;
    const d = FOOT - k.floor;
    const at = (y: number) => y - k.floor;
    // The floor, cut out round the fans, with four openings for cables and the ties' loops.
    const open: Hole[] = [[94, 23, 146, 44], [200, 23, 252, 44], [94, 53, 147, 75], [200, 53, 252, 75]].map((r) => ({ r: r as Rect, rad: 5 }));
    const well: Rect = [54, 88, 420, 212];
    k.plate('bottom', [4, 2, D - 6, W - 2], at(407.4), at(408.8), m.inner, [{ r: well, rad: 2 }, ...open, ...[60, 160, 300, 356].map((x): Hole => ({ r: [x, 78, x + 10, 79.6] }))]);
    for (const z of [91, 197]) k.plate('bottom', [well[0], z, well[2], z + 12], at(434.6), at(436), m.inner, [59, 177, 297].flatMap((x) => [pill([x, z + 3.8, x + 30, z + 8.2]), pill([x + 78, z + 3.8, x + 116, z + 8.2])]));
    for (const z of [well[1] - 1.2, well[3]]) k.box('bottom', [well[0], z, well[2], z + 1.2], at(408.8), at(436), m.inner);
    // The filter: a mesh in a frame with crossing bars, its tab to the far side.
    const f: Rect = [55, 80, 416, 215];
    const e = at(446);
    k.plate('bottom', f, e, e + 3, m.shell, [{ r: [68, 95, 403, 200], rad: 2 }], 3);
    k.mesh('bottom', [68, 95, 403, 200], e + 1.4, { k: 'square', p: 1.8, open: 0.55 }, [], 0, m.shell);
    const bar = (a: Pt, b: Pt) => {
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [x, z] = [((a[1] - b[1]) / n) * 2.6, ((b[0] - a[0]) / n) * 2.6];
      k.plate('bottom', [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]], e + 0.4, e + 3, m.shell);
    };
    for (const [a, b] of [[[68, 180], [152, 96]], [[112, 96], [204, 199]], [[148, 199], [240, 96]], [[222, 96], [314, 199]], [[254, 199], [356, 96]], [[316, 96], [403, 184]]] as [Pt, Pt][]) bar(a, b);
    k.plate('bottom', [[200, 81], [212, 76], [260, 76], [272, 81], [246, 104], [226, 104]], e + 0.4, e + 3, m.shell);
    k.text('bottom', 'MONTECH', 236, 86, 5, e + 3.1, { weight: 500, spacing: 0.06, color: k.shade(-0.12), turn: Math.PI });
    // The plinth's inner folds, with tabs, and the cover over the front's ports.
    for (const [a, b] of [[125, 145], [310, 330]] as Pt[]) for (const z of [2, W - 20] as const) k.plate('bottom', [[a - 14, z < 9 ? z : z + 18], [b + 14, z < 9 ? z : z + 18], [b, z < 9 ? z + 18 : z], [a, z < 9 ? z + 18 : z]], d - 2, d - 0.8, m.shell, [{ c: [(a + b) / 2, z + 9], rad: 2.8 }]);
    k.plate('bottom', [[D - 50, 20], [D - 14, 20], [D - 14, 190], [D - 42, 190], [D - 42, 84], [D - 82, 84], [D - 82, 48], [D - 50, 48]], at(409), at(452), m.shell);
    // Four slanting feet under the posts, each with a rubber sole.
    for (const front of [false, true]) for (const glass of [false, true]) {
      const x = (n: number) => (front ? D - n : n);
      const z = (n: number) => (glass ? W - n : n);
      const foot = (r: number): Pt[] => {
        const [p, q] = [[9.5, 9.5], [45, 33]] as Pt[];
        const t = Math.atan2(q![1] - p![1], q![0] - p![0]);
        const cap = (c: Pt, s: number) => Array.from({ length: 6 }, (_, i): Pt => { const a = t + s + (i * Math.PI) / 5; return [x(c[0] + Math.cos(a) * r), z(c[1] + Math.sin(a) * r)]; });
        const all = [...cap(p!, Math.PI / 2), ...cap(q!, -Math.PI / 2)];
        return front === glass ? all : all.reverse();
      };
      k.loft('bottom', foot(8.8), foot(8), d, k.H - k.floor - 1, m.shell);
      k.plate('bottom', foot(7), k.H - k.floor - 1, k.H - k.floor, m.rubber, [{ c: [x(13), z(12)], rad: 2 }, { c: [x(33), z(25.4)], rad: 2 }]);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const F = D - 12;
    if (!o.open) {
      k.plate('side', [7, 2.4, F, SILL], -4, 0, m.glass);
      k.plate('side', [7, 2.4, F, SILL], -4.6, -4.2, m.frit, [{ r: [26, 29.4, F, SILL - 27], rad: 0.5 }]);
    }
    k.box('side', [9, SILL + 1.4, F, BASE - 1.2], -9, -2.4, o.light());
    k.plate('side', [12, BASE, D - 11.4, FOOT - 0.8], -2, 0, m.shell, [], 0.6);
    post(k, false, true, [0.6, FOOT], 6.6, 18, 6);
    post(k, false, false, [0.6, FOOT], 17.6, 17, 8);
    // The far panel, drilled before the power supply, over its own strip of the plinth.
    k.plate('far', [12, BASE - 1, D - 12, FOOT - 0.8], -2, 0, m.shell, [], 0.6);
    const v: Rect = [46, 24, 190, 380];
    k.plate('far', [16.6, 2.4, D - 18, BASE - 1.8], -1.4, 0, m.shell, [{ r: v }]);
    k.mesh('far', v, -0.7, { k: 'gem', p: 4.6, open: 0.42 }, [], 0, m.shell);
    // The frame's beams, with clips, holes and screws; plates over the posts' fixings.
    const e = -5.6;
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      const span = (a: number, b: number): Pt => (f === 'side' ? [a, b] : [u(b), u(a)]);
      const [a, b] = span(18, 462);
      k.plate(f, [a, 4, b, 19], e - 1.2, e, m.inner);
      for (const x of [45, 300, 393]) {
        if (f === 'side' && x === 300) continue;
        k.box(f, [u(x) - 13, 6, u(x) + 13, 15], e, e + 0.3, m.dark);
        for (const n of [-8, 8]) k.box(f, [u(x) + n - 3.6, 5, u(x) + n + 3.6, 16], e + 0.3, e + 1.8, m.inner);
      }
      for (const x of [73, 372]) k.disc(f, u(x), 10.6, 2.8, e, e + 0.2, m.dark);
      for (const x of [26, 455]) screw(k, f, u(x), 11, e);
    }
    k.plate('side', [6, 19, 32, 407], e - 1.2, e, m.inner, Array.from({ length: 7 }, (_, i): Hole => ({ r: [14, 257 + i * 20.32, 27, 267 + i * 20.32], rad: 3 })));
    k.plate('far', [D - 34, 19, D - 18, 407], e - 1.2, e, m.inner);
    k.plate('far', [16, 19, 34, 407], e - 1.2, e, m.inner);
    for (const y of [38, 218, 396]) (screw(k, 'far', D - 25, y, e), screw(k, 'far', 27, y, e), screw(k, 'side', 20, y === 396 ? 246 : y, e));
  },
  inside(k, L) {
    const { m } = k;
    const inner = m.inner;
    const side = (z: number) => z - W;
    const tz = k.trayZ;
    // One drilled wall over the tray and before the power supply, sloping back to a lower one pressed with small diamonds.
    const wall: Pt[] = [[34, 20], [BAY - 1.4, 20], [BAY - 1.4, 217], [WALL_X, 217], [WALL_X, 80], [34, 80]];
    const holes: Pt[] = [[44, 25], [438, 25], [438, 209], [293, 209], [293, 74], [44, 74]];
    k.plate('side', wall, side(UPPER - 1.2), side(UPPER), inner, [{ pts: holes }]);
    k.mesh('side', holes, side(UPPER - 0.6), GEM, [[86, 36, 116, 50], [212, 36, 244, 50]].map((r): Hole => ({ r: r as Rect, rad: 3 })), 0, inner);
    k.plate('top', [34, tz, WALL_X, UPPER], -81.2, -80, inner);
    k.plate('front', [W - UPPER, 20, W - tz, 217], WALL_X - D, WALL_X + 1.2 - D, inner);
    const slope: P3[] = [[WALL_X, 217, UPPER], [BAY - 1.4, 217, UPPER], [BAY - 1.4, 248, LOWER], [WALL_X, 248, LOWER]];
    k.quad(slope, inner);
    k.quad(slope, inner, true);
    k.plate('side', [WALL_X, 248, BAY - 1.4, 407], side(LOWER - 1.2), side(LOWER), inner);
    k.mesh('side', [298, 256, 436, 398], side(LOWER) + 0.4, { k: 'gem', p: 9.4, open: 0.34 }, [], 0, k.paint(k.shade(-0.07), { roughness: 0.6 }));
    k.plate('front', [[W - UPPER, 217], [W - tz, 217], [W - tz, 407], [W - LOWER, 407], [W - LOWER, 248]], WALL_X - D, WALL_X + 1.2 - D, inner);
    for (const y of [296, 313, 329, 346, 377]) k.disc('side', 290, y, 1.7, side(LOWER), side(LOWER) + 0.2, m.dark);
    // The cover along the tray's foot, which comes off for a full-size board.
    if (!L.board) {
      const r: Rect = [38, 371, WALL_X - 2, 407];
      k.plate('side', r, side(LOWER - 1.2), side(LOWER), inner, [{ r: [46, 375, 274, 399] }]);
      k.mesh('side', [46, 375, 274, 399], side(LOWER - 0.6), GEM, [], 0, inner);
      k.plate('top', [38, tz, WALL_X - 2, LOWER], -372.2, -371, inner);
    }
    // Behind the board, a plate for the drives with two openings.
    const at = (x: number) => D - x;
    const p = -20;
    const flip = (r: Rect): Rect => [at(r[2]), r[1], at(r[0]), r[3]];
    k.plate('far', flip([31, 134.5, 229, 240]), p - 1.2, p, inner, [
      ...[[[211.3, 155.8], [163, 155.8], [154.9, 163.9], [154.9, 210], [163, 218.1], [211.3, 218.1], [219.4, 210], [219.4, 163.9]], [[104.7, 155.8], [54.9, 155.8], [46.8, 163.9], [46.8, 210], [54.9, 218.1], [104.7, 218.1], [112.8, 210], [112.8, 163.9]]].map((q): Hole => ({ pts: (q as Pt[]).map(([x, y]): Pt => [at(x), y]) })),
      ...([[157.8, 140.4, 1.8], [113.5, 140.4, 1.8], [81.6, 140.4, 1.8], [157.8, 234.6, 1.8], [113.5, 234.6, 1.8], [81.6, 234.6, 1.8], [201.8, 146.7, 1.5], [141, 146.7, 1.5], [123, 146.7, 1.5], [61.1, 146.7, 1.5], [201.8, 222.1, 1.5], [141, 222.1, 1.5], [123, 222.1, 1.5], [61.1, 222.1, 1.5], [222.3, 151.8, 2.4], [152, 151.8, 2.4], [116.1, 151.8, 2.4], [43.9, 151.8, 2.4], [222.3, 222.1, 2.4], [152, 222.1, 2.4], [116.1, 222.1, 2.4], [43.9, 222.1, 2.4]] as P3[]).map(([x, y, r]): Hole => ({ c: [at(x), y], rad: r })),
    ]);
    k.text('far', '1 HDD', at(134), 184, 5, p + 0.05, { weight: 400, spacing: 0.1, color: k.shade(-0.1) });
    k.text('far', '2 SSD', at(134), 192, 5, p + 0.05, { weight: 400, spacing: 0.1, color: k.shade(-0.1) });
    k.plate('far', flip([229, 180, 247, 196]), p - 1.2, p, inner, [], 3);
    screw(k, 'far', at(239), 188, p);
    // The fan hub, behind the drilled wall.
    k.plate('far', flip([106, 63, 218, 78]), -tz - 4, -tz - 2.4, m.dark);
    for (let x = 114; x < 214; x += 14) k.box('far', [at(x) - 5, 64, at(x) + 5, 72], -tz - 2.4, -tz + 3, m.dark);
    // The rear fans' plate, with their screws, behind the pressed-in part of the back.
    const f = k.corner([31, W], [31, 0]);
    k.plate(f, [89, 19, W - 6, 252], -1.4, 0, inner, [[155, 68], [155, 190]].map((c): Hole => ({ c: c as Pt, rad: 57.5 })));
    const g = k.corner([k.rx + DEEP, W], [k.rx + DEEP, 0]);
    // The lead's socket, on end, a rubber-edged hole beside it, and rivets.
    k.plate(g, [31, 34, 57, 84], 0, 2, m.shell, [], 8);
    k.plate(g, [33.6, 41, 54.4, 77], 2, 3.2, m.shell, [{ r: [36.4, 44, 51.6, 74], rad: 3 }], 3);
    k.box(g, [36.4, 44, 51.6, 74], 2, 2.1, m.dark);
    for (const [z, y] of [[41, 52], [47, 59], [41, 66]] as Pt[]) k.box(g, [z - 2.6, y - 0.8, z + 2.6, y + 0.8], 2.1, 2.9, m.metal);
    for (const y of [37.6, 80.4]) screw(k, g, 44, y, 2);
    k.plate(g, [62, 40, 84, 80], 0, 1.6, m.shell, [], 4);
    k.plate(g, [64.4, 42.4, 81.6, 77.6], 1.6, 1.8, m.dark, [], 3);
    for (const s of [1, -1]) k.plate(g, [[73 - 4.6, 60 - s * 14], [73 - 2.8, 60 - s * 14.6], [74.4, 60 - s * 7], [73 + 2.8, 60 - s * 14.6], [73 + 4.6, 60 - s * 14], [74.4, 60 - s * 4], [71.6, 60 - s * 4]] as Pt[], 1.8, 2.2, m.shell);
    for (const [z, y] of [[31, 102], [85, 84], [34, 237], [30, 398], [96, 408], [176, 402]] as Pt[]) k.disc(g, z, y, 2.6, 0, 1.4, m.metal, 2);
    // The slots sit in a frame that turns a quarter: loops down one side, and a lever down the other.
    line(k, g, [[33, 252], [214, 252], [214, 406], [209, 410], [38, 410], [33, 406]], 0, 1);
    for (let i = 0; i < 7; i++) {
      const y = 255.5 + i * 20.32;
      line(k, g, [[36.4, y], [42, y], [42, y + 14], [36.4, y + 14]], 0, 0.8);
    }
    k.box(g, [153, 249, 158.6, 412], 0, 8, m.shell);
    for (const z of [143, 187]) screw(k, g, z, 401, 0);
    // The plinth's back, with a notch at its foot.
    k.plate('back', [[12, BASE - 1], [W - 13, BASE - 1], [W - 13, FOOT - 0.8], [133, FOOT - 0.8], [133, 456], [103, 456], [103, FOOT - 0.8], [12, FOOT - 0.8]], -1.6, 2.6, m.shell);
  },
};
