/**
 * SilverStone's SETA D1: an ATX workstation tower with four 5.25-inch bays behind the top of its front, a mesh panel over the
 * fans below them, and solid steel sides. Read off SilverStone's straight-on pictures of all six sides, of the open main side
 * and of the steel behind the front; the motherboard's screws set the scale inside. Sources and guesses in docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [492.7, 232, 493.9];
/** The steel's back, where its sides end against the plastic front, the steel's front, the shroud's top and the floor. */
const [REAR, SEAM, STEEL, SHROUD, FLOOR] = [14, 451, 448.6, 373, 481];
/** The front's corners are cut: how far back and how far in. */
const CUT: Pt = [23, 22];
/** The frame's opening on both sides. */
const OPEN: Rect = [34, 19.4, 413.4, 463.6];
const HEX: Pattern = { k: 'hex', p: 7.2, open: 0.62 };
const FINE: Pattern = { k: 'round', p: 2.1, open: 0.34 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
/** The rows of the drive bays on the tray, 52.6 mm apart: each is a slot for air, a pressed field and a sunk nut. */
const BAYS = [0, 1, 2, 3, 4];

export const SETA_D1_TRAY: TrayDetails = {
  open: [
    { r: [44.2, 78.6, 215.7, 220.5], rad: 4 },
    ...([[58.7, 28.3, 114.5, 53.6], [184.8, 28.3, 240.8, 53.6], [326.3, 28.3, 383, 53.6]] as Rect[]).map((r) => ({ r, rad: 4, rim: 6, slit: 'cross' as const })),
    ...([[267.8, 101.8, 292.1, 197.6], [267.8, 249.4, 292.1, 346.4]] as Rect[]).map((r) => ({ r, rad: 3, rim: 6, slit: 'line' as const })),
  ],
  cuts: [
    { r: [334.8, 75.3, 398.4, 95.8], rad: 2 },
    { r: [334.8, 128.3, 398.4, 149.7], rad: 2 },
    { r: [334.8, 181.1, 398.4, 202.4], rad: 2 },
    { r: [334.8, 234.4, 398.4, 255.7], rad: 2 },
    { r: [334.8, 286.5, 398.4, 307.6], rad: 2 },
    { r: [334.8, 338.6, 398.4, 354.2], rad: 2 },
    ...([[272.7, 62.1, 309.3, 66.6], [323.6, 62.1, 386.9, 66.6], [400.2, 62.1, 414.8, 66.6], [272.7, 365.4, 309.3, 369.9], [323.6, 365.4, 386.9, 369.9], [400.2, 365.4, 414.8, 369.9], [323.6, 209.4, 386.9, 213.9], [323.6, 218.4, 386.9, 222.9], [415.4, 90.4, 418.7, 105.4], [414.5, 123.8, 421.1, 167.5], [415.4, 227.1, 418.7, 236.2], [414.5, 264.8, 421.1, 309.1], [415.4, 331.4, 418.7, 347.3]] as Rect[]).map((r) => pill(r)),
  ],
  holes: [...([[316.3, 66], [392.7, 66], [316.3, 118.7], [340.8, 110.3], [392.7, 118.7], [316.3, 171.1], [340.8, 160.9], [392.7, 171.1], [316.3, 223.2], [392.7, 223.2], [316.3, 276.2], [392.7, 276.2], [316.3, 328.6], [392.7, 328.6]] as Pt[]).filter(([, y]) => y > 70)].map(([x, y]): [number, number, number] => [x, y, 4]),
  tiesU: [[108.4, 66.3, 16], [283.9, 52.4, 18], [282.7, 216, 20]],
  tiesV: [[34.2, 92.5, 18], [226, 83.2, 14], [266.6, 83.2, 14], [291.8, 83.2, 14], [226, 171.7, 14], [271.8, 235, 14], [291.8, 235, 14], [33.6, 255.1, 18], [226, 264.8, 14], [45.7, 364.2, 15], [117.8, 364.2, 15], [212.1, 364.2, 15]],
  wells: BAYS.map((i): Pt => [316.3, 133.4 + i * 52.6]),
  taps: [[221.8, 64.5], [215.7, 70.8], [284.5, 70.8], [346.6, 70.8], [402.4, 71.4], [316.3, 80.7], [354.8, 172.6], [402.7, 164.5], [412.1, 194.6], [412.1, 211.8], [412.1, 220.8], [412.1, 242.5], [346.6, 228], [221.8, 211.5], [221.8, 220.5], [284.5, 228], [328.1, 266.9], [356, 266.9], [374.5, 266.9], [347.2, 274.1], [328.1, 326.5], [356, 326.5], [374.5, 326.5], [347.2, 359.4], [284.5, 353.6], [221.8, 367.5], [211.8, 273.8], [55.7, 70.5]],
  press: [
    [236.9, 78.3, 255.1, 351.8],
    [309.3, 101.2, 403.6, 124.7],
    [309.3, 153, 403.6, 178],
    [309.3, 205.4, 403.6, 230.7],
    [309.3, 258.2, 403.6, 282.6],
    [309.3, 310.9, 403.6, 335],
    [304.8, 85.6, 409.3, 352.4],
    [58.1, 339.2, 95.7, 350],
    [140.2, 339.2, 178.7, 350],
  ],
};

/** The front fans' bracket: slots for both sizes down both sides of three openings with their corners cut off. */
function bracket(k: CaseKit, d: number) {
  const slots = (us: number[], rows: Pt[]): Hole[] => us.flatMap((u) => rows.map(([a, b]) => pill([u - 1.9, a, u + 1.9, b])));
  k.plate('front', [41.4, 25.5, 190, 455], d - 1.2, d, k.m.shell, [
    { pts: [[86.3, 29.5], [143, 29.5], [157.5, 46.6], [157.5, 86.1], [179.9, 108.4], [179.9, 126.8], [158.8, 147.9], [158.8, 165], [68.6, 165], [68.6, 147.9], [50.1, 129.5], [50.1, 108.4], [71.2, 87.4], [71.2, 45.3]] },
    { pts: [[68.6, 171.6], [158.8, 171.6], [158.8, 208.4], [179.9, 229.5], [179.9, 249.2], [158.8, 268.9], [158.8, 308.4], [68.6, 308.4], [68.6, 268.9], [50.7, 249.2], [50.7, 229.5], [68.6, 213.7]] },
    { pts: [[68.6, 316.3], [158.8, 316.3], [158.8, 332.1], [179.9, 353.2], [179.9, 368.9], [158.8, 390], [158.8, 434.7], [143, 451.8], [86.3, 451.8], [71.2, 434.7], [71.2, 387.4], [50.7, 368.9], [50.7, 353.2], [68.6, 334.7]] },
    ...slots([53, 178], [[32, 58.4], [155, 201], [282, 327], [421.6, 448.4]]),
    ...slots([63, 168], [[44, 89], [151, 210.5], [272, 331.6], [392.6, 436.6]]),
  ], 2);
  for (const u of [47, 182]) for (const [a, b] of [[28, 102], [138, 224], [260, 346], [380, 453]] as Pt[]) line(k, 'front', [[u, a], [u, b]], d, 0.8, false);
}

export const SETA_D1: CaseStyle = {
  front1: STEEL,
  trayEnd: 426,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 101,
    covers: { k: 'bars', p: 4.1, open: 0.5 },
    vent: HEX,
    ventPts: [[112.4, 67.6], [196, 67.6], [196, 94], [207, 99.2], [217.3, 99.2], [217.3, 174.2], [207, 174.2], [196, 180], [196, 202], [112.4, 202], [112.4, 180], [102, 174.2], [88.6, 174.2], [88.6, 99.2], [102, 99.2], [112.4, 94]],
    ventScrews: at([90.4, 214.9], [73.8, 198.2]),
    cuts: at([90.4, 100.2, 205.2, 214.9], [72, 183]).map(([u, y]): Hole => pill([u - 1.9, y, u + 1.9, y + 17.4])),
    areas: [{ r: [29.2, 26.3, 202.3, 46.8], p: HEX }],
    sunk: { d: 5, pts: [[34.4, 57.4], [80, 57.4], [80, 221.4], [146.4, 221.4], [146.4, 368], [34.4, 368]] },
    outline: [[0.4, 2], [W - 0.4, 2], [W - 0.4, FLOOR - 1], [0.4, FLOOR - 1]],
  },
  tray: {},
  shroud: { top: [{ r: [212, 44, 266, 58], rad: 2 }], side: [] },
  front(k) {
    const { m } = k;
    const e = STEEL - D;
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    bracket(k, 443.2 - D);
    // The steel's front: one tall opening the bracket is screwed into, holes for the plastic front's clips, and three for cables.
    const tabs = at([35, 196], [116.6, 216.3, 263.9, 301.3, 364.5]);
    k.plate('front', [2, 4, W - 2, FLOOR - 2], e - 1.4, e, m.shell, [
      { r: [40.5, 25, 190.1, 458.7], rad: 4 },
      ...at([15.2, 215], [26.3, 51.8, 182.1, 243.4, 299.2, 432.1, 457.4]).map((c): Hole => ({ c, rad: 4.9 })),
      ...([[205.2, 81.6, 219.6, 126.3], [206.3, 252.6, 220.6, 288.9], [206.5, 371.6, 221.4, 417.1]] as Rect[]).map(([a, b, c, f]): Hole => pill([206, b, 220, f])),
    ]);
    for (const [u, v] of tabs) (line(k, 'front', box([u - 5.4, v - 7, u + 5.4, v + 7]), e, 1), k.disc('front', u, v, 1.6, e, e + 0.1, m.dark));
    for (const [u, v] of at([35, 196], [116.6, 364.5])) screw(k, 'front', u, v, e, 2.2);
    for (const [u, v] of [[205.7, 40], [206.5, 196.8], [207.6, 351.8], [197.9, 377.6], [31.6, 378.9], [19.8, 413.2], [23, 8.7], [206.3, 8.7], [33.4, 477.1], [200.5, 476.3]] as Pt[]) screw(k, 'front', u, v, e, 2.6);
    for (const u of [79, 150]) line(k, 'front', box([u - 4.8, 3, u + 4.8, 10.6]), e, 0.8);
    // The plastic front: sides square to the panels, corners cut off, and a middle in two parts.
    const [cx, cz] = CUT;
    const x0 = D - cx;
    const len = Math.hypot(cx, cz);
    for (const far of [false, true]) {
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number) => (far ? W - a : a);
      k.plate(far ? 'far' : 'side', ([[STEEL + 0.2, 0.4], [x0, 1.6], [x0, FLOOR - 3], [x0 - 5, FLOOR], [STEEL + 0.2, FLOOR]] as Pt[]).map(([p, q]): Pt => [x(p), q]), -1.6, 0, m.shell);
      // The cut corner: a dark groove along the side, then one plain face.
      const f = far ? k.corner([D, W - cz], [x0, W]) : k.corner([x0, 0], [D, cz]);
      const c = (p: number) => (far ? len - p : p);
      k.plate(f, ([[0, 2], [len, 1], [len, FLOOR - 1], [0, FLOOR - 4]] as Pt[]).map(([p, q]): Pt => [c(p), q]), -1.6, 0, m.shell);
      k.box(f, [Math.min(c(0.6), c(2.2)), 14, Math.max(c(0.6), c(2.2)), FLOOR - 12], 0, 0.1, m.dark);
      k.box('front', [Math.min(u(cz - 0.4), u(cz + 1.8)), 1, Math.max(u(cz - 0.4), u(cz + 1.8)), FLOOR - 1], -14, 0, m.shell);
    }
    const lid = (d: number, holes: Hole[] = []) => k.plate('top', [[SEAM + 0.4, 0.4], [x0, 0.4], [D, cz], [D, W - cz], [x0, W - 0.4], [SEAM + 0.4, W - 0.4]], d - 1.6, d, m.shell, holes);
    lid(0);
    lid(1.6 - FLOOR, [{ pts: [[SEAM + 1, 66], [462, 72], [465, 78], [465, 160], [462, 166], [SEAM + 1, 172]] }]);
    // The upper part: the strip with the ports, and the deep recess the bays' covers stand in.
    const rim: Pt[] = [[30.8, 46], [39.7, 39.5], [42.2, 30.4], [188, 30.4], [189.8, 39.5], [198.7, 46], [198.7, 204.4], [188.5, 220.8], [41.5, 220.8], [30.8, 203.1]];
    k.plate('front', [cz + 0.6, 1, W - cz - 0.6, 228], -1.8, 0, m.shell, [{ pts: rim }], 0);
    line(k, 'front', [[30.8, 5.2], [39.7, 30.4]], 0, 0.7, false);
    line(k, 'front', [[197.5, 5.2], [188, 30.4]], 0, 0.7, false);
    for (let i = 0; i < rim.length; i++) {
      // The recess's walls lean in to the covers.
      const [a, b] = [rim[i]!, rim[(i + 1) % rim.length]!];
      const inn = ([u, v]: Pt): Pt => [Math.min(Math.max(u, 42), 188), Math.min(Math.max(v, 33), 215)];
      const [p, q] = [inn(a), inn(b)];
      k.quad([[D - 0.4, a[1], W - a[0]], [D - 0.4, b[1], W - b[0]], [D - 13, q[1], W - q[0]], [D - 13, p[1], W - p[0]]], m.dark);
    }
    for (const [a, b] of [[33, 76.2], [77.4, 119.6], [127, 169], [170.2, 213.4]] as Pt[]) {
      k.plate('front', [41.6, a, 188.2, b], -14.6, -13.4, m.shell, [{ r: [43, a + 1.4, 186.8, b - 1.4] }]);
      k.mesh('front', [43, a + 1.4, 186.8, b - 1.4], -14, FINE, [], 0, m.shell);
      k.box('front', [44, a + 2, 185.8, b - 2], -24, -23, m.dark);
    }
    k.box('front', [41.6, 120.4, 188.2, 126.2], -14, -11.4, m.shell);
    // The lower part: a perforated panel over a plastic frame whose struts show through it.
    const net: Rect = [23.7, 228.6, 206.9, 471.9];
    k.plate('front', [cz + 0.6, 228.6, W - cz - 0.6, FLOOR - 1], -1.8, -0.8, m.shell, [{ r: net, rad: 1 }]);
    k.mesh('front', net, -1.2, FINE, [], 0, m.shell);
    const strut = k.paint(k.shade(0.05));
    for (const run of [[[25.2, 246], [94.4, 318.7], [135.1, 318.7], [205.1, 246]], [[94.4, 318.7], [25.2, 390.1]], [[135.1, 318.7], [205.1, 390.1]], [[25.2, 334.3], [94.4, 406.2], [135.1, 406.2], [205.1, 334.3]], [[94.4, 406.2], [37.2, 466]], [[135.1, 406.2], [194.1, 466]]] as Pt[][])
      run.slice(1).forEach(([c, e1], i) => {
        const [a, b] = run[i]!;
        const n = Math.hypot(c - a, e1 - b);
        const [p, q] = [((e1 - b) / n) * 2.8, ((c - a) / n) * 2.8];
        k.plate('front', [[a - p, b + q], [c - p, e1 + q], [c + p, e1 - q], [a + p, b - q]], -5, -2.4, strut);
      });
    k.plate('front', net, -6, -4.8, m.dark, [{ r: [net[0] + 9, net[1] + 9, net[2] - 9, net[3] - 9], rad: 3 }]);
    k.mesh('front', [net[0] + 9, net[1] + 9, net[2] - 9, net[3] - 9], -5.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    const ink = '#d4d8dc';
    snowflake(k, 'front', 91.2, 446, 15.6, -0.6, ink);
    k.text('front', 'SilverStone', 122.6, 446.4, 6.6, -0.55, { weight: 700, spacing: 0, color: ink });
    // Two USB, one USB-C, a headset jack, a small square button and a larger one.
    ports(k, 'front', 'u', 17.8, [['usb', 55.8], ['usb', 78], ['c', 100.8], ['jack', 116.3]], 0);
    for (const [u, a] of [[144.5, 4.4], [172.6, 7.4]] as Pt[]) {
      k.plate('front', [u - a, 17.8 - a, u + a, 17.8 + a], 0, 0.1, m.dark, [], 0.8);
      k.plate('front', [u - a + 0.6, 18.4 - a, u + a - 0.6, 17.2 + a], 0.1, 0.7, m.shell, [], 0.6);
    }
  },
  top(k) {
    const { m } = k;
    // A steel lid with a long filter let into it, over the roof's hexagons and the fans' slots.
    const lid: Rect = [42.4, 30, 422, 201.4];
    k.plate('top', [REAR, 0.4, SEAM + 0.2, W - 0.4], -1.6, 0, m.shell, [{ r: lid, rad: 6 }]);
    k.plate('top', [lid[0] + 0.8, lid[1] + 0.8, lid[2] - 0.8, lid[3] - 0.8], -2, -0.8, m.shell, [{ r: [52, 41, 412, 191] }], 5);
    k.mesh('top', [52, 41, 412, 191], -1.4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, m.shell);
    const slots = at([66.8, 87], [0]).flatMap(([z]) => ([[55.4, 110.5], [122.1, 187.7], [199.3, 265.9], [278.2, 343.1], [355.4, 410.1]] as Pt[]).map(([a, b]): Rect => [a, z! - 2.4, b, z! + 2.4]));
    const near = ([[55.4, 110.5], [122.1, 187.7], [199.3, 265.9], [278.2, 343.1], [355.4, 410.1]] as Pt[]).map(([a, b]): Rect => [a, 188.9, b, 193.7]);
    const field: Rect = [54, 43, 410, 184.6];
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    k.plate('top', [REAR + 2, 2, STEEL - 2, W - 2], -11.2, -10, m.shell, [{ r: field, rad: 2 }, ...near.map((r) => pill(r))]);
    const pads = slots.map(([a, b, c, d]) => pill([a - 3, b - 2.6, c + 3, d + 2.6]));
    k.mesh('top', field, -10.6, { k: 'hex', p: 7.4, open: 0.62 }, pads, 0, m.shell);
    for (const [a, b, c, d] of slots) k.plate('top', [a - 3, b - 2.6, c + 3, d + 2.6], -11.2, -10, m.shell, [pill([a, b, c, d])], 4.8);
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // The floor: slits under the power supply, two pressed strips that hold the drive cage, and screws.
    const net: Rect = [30.8, 58.9, 249.3, 173.8];
    k.plate('bottom', [REAR, 0.6, SEAM, W - 0.6], d - 1.6, d, m.shell, [
      ...Array.from({ length: 15 }, (_, i): Hole => pill([net[0] + 6 + i * 14.2, net[1] + 6, net[0] + 13 + i * 14.2, net[3] - 6])),
    ]);
    for (const r of [[394.4, 36, 409.5, 191.8], [263.3, 20.4, 278, 191.8]] as Rect[]) line(k, 'bottom', box(r), d, 1);
    for (const [x, z] of [[402.1, 160], [402.1, 49.9], [271, 160], [271, 49.9], [379.7, 211.9], [233.9, 211.9], [87.4, 211.9], [20.3, 188.4], [20.3, 44]] as Pt[]) screw(k, 'bottom', x, z, d, 2.4);
    line(k, 'bottom', [[REAR, 24], [24, 24], [24, 208], [REAR, 208]], d, 0.8, false);
    // The filter: a plastic frame of six-sided cells round a fine net, that slides out at the back by its grip.
    const f: Rect = [14, 48.5, 259.1, 184.2];
    const cells: Hole[] = [];
    const [r, sx, sz] = [14.2, 26.6, 29.9];
    for (let i = 0; i < 8; i++) for (let j = -1; j < 5; j++) {
      const [cx, cz1] = [net[2] - 12.6 - i * sx, net[1] + 14.6 + j * sz + (i % 2 ? 15 : 0)];
      // Cells at the sides are cut off by the frame.
      const pts = Array.from({ length: 6 }, (_, n): Pt => [cx + r * Math.cos((n * Math.PI) / 3), cz1 + r * Math.sin((n * Math.PI) / 3)]);
      const cut = pts.map(([p, q]): Pt => [Math.min(Math.max(p, net[0]), net[2]), Math.min(Math.max(q, net[1]), net[3])]);
      if (cz1 > net[1] + 3 && cz1 < net[3] - 3) cells.push({ pts: cut });
    }
    k.plate('bottom', f, d + 0.4, d + 3.4, m.trim, cells, 4);
    k.mesh('bottom', net, d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [8, 90, REAR + 2, 139], d - 1, d + 6, m.trim, [], 2);
    for (const [x0, z0, x1, z1] of [[147.9, 185.3, 174.1, 196.3], [147.9, 36, 174.1, 47.8], [32.5, 185.3, 58.1, 195.3], [32.5, 36.7, 58.1, 47.8]] as Rect[]) k.plate('bottom', [x0, z0, x1, z1], d, d + 2.4, m.trim, [{ r: [x0 + 3, z0 + 3, x1 - 3, z1 - 3], rad: 1 }], 2);
    // Round feet with a rubber ring.
    for (const [x, z] of at([49, 418], [21, W - 21])) {
      k.disc('bottom', x, z, 19, d, d + 8, m.dark, 18.6);
      k.ring('bottom', x, z, 14.6, 3, H - k.floor - 3.1, m.rubber);
      k.disc('bottom', x, z, 11.6, d + 8, d + 8.2, m.rubber);
      k.disc('bottom', x, z, 3, d + 8.2, d + 9, m.metal);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const d = -3.4;
      // The frame, with its rivets, and on the front post the slots and pins the panel hooks on.
      k.plate(f, r(REAR + 0.6, 2, STEEL, FLOOR - 1), d - 1.4, d, m.shell, [
        { r: r(...OPEN), rad: 2 },
        ...([[75.9], [241.5], [407.8]] as number[][]).map(([v]): Hole => ({ r: r(430.4, v! - 2.2, 440.6, v! + 2.2), rad: 2 })),
      ]);
      for (const [a, b] of [[27.7, 9.4], [27.7, 18.8], [422.1, 9.4], [435.5, 9.4], [435.5, 18.8], [26.1, 467.6], [422.6, 472.9], [436.1, 462.7], [436.1, 472.9]] as Pt[]) screw(k, f, x(a), b, d, 2.8);
      for (const [a, b] of [[26.1, 33.4], [26.1, 442.3], [437.4, 38.5], [438, 449], [421.8, 76.2], [421.8, 128.7], [421.8, 181.2], [421.8, 233.6], [421.8, 285.9], [421.8, 338.4]] as Pt[]) k.disc(f, x(a), b, 1.7, d, d + 0.1, m.dark);
      for (const b of [61.6, 114.1, 166.6, 219.4, 271.9, 324.4]) k.box(f, r(420.4, b - 0.5, 426.4, b + 0.5), d, d + 0.1, m.dark);
      for (const b of [96.1, 387.3]) (k.ring(f, x(439.6), b, 5.2, 0.9, d, m.shell), screw(k, f, x(439.6), b, d, 2.4));
      line(k, f, box(r(420.6, 6, 443, 26)), d, 0.7);
      line(k, f, box(r(424, 461, 443, 477)), d, 0.7);
      if (!far && o.open) continue;
      k.plate(f, r(REAR, 1, STEEL - 0.4, FLOOR - 0.6), -1.2, 0, m.shell);
    }
  },
  inside(k, L, o) {
    const { m } = k;
    // The shroud's side runs on to the front, and its lid too unless a radiator stands there.
    if (o.rad !== 'front') k.plate('top', [L.shroud?.x1 ?? 352, k.trayZ, OPEN[2], W - 6], -SHROUD - 1.4, -SHROUD, m.shell, [{ r: [382, k.trayZ + 1.4, 410, 66], rad: 2 }]);
    k.box('side', [L.shroud?.x1 ?? 352, SHROUD, OPEN[2], FLOOR - 4], -7, -5.8, m.shell);
    // The upright rail behind the front post that the bays' cages are screwed to.
    k.box('side', [413.4, 22, 414.6, 462], -40, -4.8, m.shell);
    const wide = L.boards.set === 'EATX';
    if (o.rad !== 'front' && !wide) {
      // Under the roof two 5.25-inch bays in one cage, screwed on from the glass side.
      const [a, b, z0, z1] = [314, 412, k.trayZ + 2, W - 37];
      const [y0, y1] = [66, 155.6];
      if (o.rad !== 'top') {
        k.plate('side', [a, y0, b, y1], z1 - 1.2 - W, z1 - W, m.shell, [87.4, 99.6, 130.8, 142.8].flatMap((y) => [[331, 366], [372, 406]].map(([p, q]) => pill([p!, y - 1.9, q!, y + 1.9]))), 0);
        for (const y of [y0, y1 - 1.2]) k.plate('top', [a, z0, b, z1], -y - 1.2, -y, m.shell, [{ r: [a + 14, z0 + 20, b - 14, z1 - 20], rad: 3 }]);
        for (const y of [112, 114]) line(k, 'side', [[a + 1, y], [b - 1, y]], z1 - W, 0.5, false);
        k.box('side', [a - 6, y0 + 4, a, y1 - 2], z1 - 7 - W, z1 - 1.2 - W, m.shell);
      }
      // Below it four trays for 3.5-inch drives, each hung from the tray; a long card needs the two beside it out.
      [161, 215.4, 269.8, 322.4].forEach((y, i) => {
        if (((o.card ?? 0) > 288 && (i === 1 || i === 2)) || (o.rad === 'top' && i === 0)) return;
        const e = y + 26;
        k.plate('top', [a - 6, z0, b, z1 - 8], -e - 1.2, -e, m.shell, [{ r: [a + 14, z0 + 18, b - 18, z1 - 34], rad: 3 }, ...at([a + 6, b - 8], [z0 + 24, z0 + 96]).map((c): Hole => ({ c, rad: 2 }))]);
        k.plate('side', [[a - 6, y + 3], [a + 24, y + 3], [a + 27, y + 6], [a + 80, y + 6], [a + 83, y + 3], [b, y + 3], [b, e + 1.2], [a - 6, e + 1.2]], z1 - 9.2 - W, z1 - 8 - W, m.shell);
        line(k, 'side', box([a + 14, y + 13, a + 86, y + 22]), z1 - 8 - W, 0.9);
        for (const p of [a - 6, b - 1.2]) k.box('back', [z0, y + 14, z1 - 8, e], -p - 1.2, -p, m.shell);
      });
    }
    // The cage for two drives on the floor, under the shroud: slits and eyes in both walls, held by a thumbscrew.
    if (o.rad !== 'front') {
      const [a, b, z0, z1, y0, y1] = [282, 396, k.trayZ + 4, W - 22, 392, 477];
      for (const p of [a, b]) k.plate('back', [z0, y0, z1, y1], -p - 1.2, -p, m.shell, [
        ...[430, 438].flatMap((y) => Array.from({ length: 22 }, (_, i): Hole => ({ r: [z0 + 14 + i * 5.6, y, z0 + 16.6 + i * 5.6, y + 6] }))),
        ...at([z0 + 44, z0 + 96], [412, 462]).map(([z, y]) => pill([z - 11, y - 3.4, z + 11, y + 3.4])),
      ]);
      k.plate('top', [a, z0, b, z1], -y0 - 1.2, -y0, m.shell);
      k.plate('top', [a - 2, z0, b + 2, z1 + 8], -y1 - 1.2, -y1, m.shell, [], 2);
      k.disc('top', (a + b) / 2 + 20, z1 + 3, 4, -y1, 6 - y1, m.metal, 3.7);
    }
    // The back: the clamp over the upright card slots, the two covers in their pressed field, and long handles on the panels.
    k.box('back', [156.3, 209.7, 217.8, 232.6], 0, 13.6, m.shell);
    line(k, 'back', box([157.4, 233.4, 216.8, 364.2]), 0, 1.4);
    line(k, 'back', [[160.5, 240], [160.5, 360.5], [209.6, 360.5], [209.6, 240]], 0, 1.2, false);
    for (const u of [170.8, 191.9]) {
      k.plate('back', [u - 8.8, 233.4, u + 8.8, 341], 0, 0.8, m.shell, [], 1);
      for (let i = 0; i < 21; i++) k.box('back', [u - 3.6, 240.6 + i * 4.6, u + 3.6, 243.4 + i * 4.6], 0.8, 0.85, m.dark);
      k.box('back', [u - 5.4, 347.6, u + 6.4, 353], 0, 0.1, m.dark);
      frameBar(k, [u - 6.6, 346.4, u + 7.6, 354.2]);
    }
    for (const r of [[86, 68.9, 106.2, 92.6], [201, 68.9, 218.9, 92.6], [86, 180.8, 106.2, 203.7], [201, 180.8, 218.9, 203.7]] as Rect[]) line(k, 'back', box(r), 0, 1.2);
    line(k, 'back', box([33.4, 56.4, 81, 220]), 0, 1.4);
    line(k, 'back', [[13.6, 2], [13.6, 17.6], [218, 17.6], [218, 2]], 0, 1, false);
    for (const [u, v] of [[85.5, 57.9], [23.3, 68.9], [23.5, 199.7], [95.1, 208.4], [149.4, 216.8], [24, 344.7], [149.4, 358.4], [46, 376.1], [155.8, 376.1], [211.4, 416.3], [24, 8.9], [207.5, 9.7], [115.8, 9.7]] as Pt[]) screw(k, 'back', u, v, 0, 2.2);
    for (const u of [8.2, W - 8.2]) {
      for (const v of [42, 437.4]) (k.plate('back', [u - 4.8, v - 5.4, u + 4.8, v + 5.4], 0, 0.8, m.dark, [], 1.4), thumb(k, 'back', u, v, 7));
      k.plate('back', [u - 3.2, 195.8, u + 3.2, 284.8], 0, 2, m.shell, [], 1);
      k.box('back', [u - 1.4, 199, u + 1.4, 281.6], 2, 6.4, m.shell);
    }
  },
};
/** A pressed rim round a small opening. */
function frameBar(k: CaseKit, r: Rect) {
  line(k, 'back', box(r), 0, 1);
}
