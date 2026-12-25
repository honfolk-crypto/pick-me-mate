/**
 * Thermaltake's View 290 TG ARGB: a mid tower with one bent sheet of glass from the front round the corner to the side, over
 * a steel base, with the ports along the far edge of its lid. The outline, the tray, the wall for the fans beside the board
 * and the lid are read off the scaled drawings in the manual, the back, the vents and the glass's border off Thermaltake's
 * straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { Material } from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 473;
const W = 242;
/** The underside, without the feet, and where the glass ends on the base. */
const FLOOR = 474.6;
const BASE = 394;
const COVER = 386;
const LID = 1.6;
/** Where the side panels meet the front one; the bend's radius; and the steel strip at the front's far edge. */
const SEAM = 428.4;
const R = 30;
const STRIP = 15.2;
/** The wall for the fans beside the board stands back from the tray: how far, and where it runs [from the back]. */
const BACK = -23;
const WALL: Pt = [290, 413];

const GEM: Pattern = { k: 'gem', p: 10, open: 0.66 };
const DOTS: Pattern = { k: 'dots', p: 3.4, open: 0.24 };

/** The bend seen from outside, from the side's end to the front's, `g` mm in from the surface [from the back, from the far side]. */
const bend = (g: number): Pt[] => Array.from({ length: 11 }, (_, i): Pt => {
  const a = (Math.PI / 2) * (1 - i / 10);
  return [D - R + (R - g) * Math.cos(a), W - R + (R - g) * Math.sin(a)];
});
/** An upright strip round the bend and on along the side to the seam, from y0 to y1. */
const wrap = (k: CaseKit, y0: number, y1: number, g: number, m: Material) =>
  k.skin([y0, y1].map((y) => [[SEAM + 0.3, W - g] as Pt, ...bend(g)].map(([x, z]): [number, number, number] => [x, y, z])), m);

export const VIEW_290_TRAY: TrayDetails = {
  open: [{ r: [29.7, 86.1, 199.0, 221.9], rad: 5 }],
  cuts: [
    { r: [20.6, 31.1, 42.6, 46.9], rad: 4 },
    { r: [53.1, 24.9, 108.6, 46.9], rad: 4 },
    { r: [121.5, 24.9, 177.0, 46.9], rad: 4 },
    { r: [53.1, 56.0, 108.6, 80.8], rad: 4 },
    { r: [121.5, 56.0, 177.0, 80.8], rad: 4 },
    { r: [186.5, 56.0, 238.7, 80.8], rad: 4 },
    { r: [33.5, 264.5, 49.7, 277.4], rad: 4 },
    { r: [28.2, 292.7, 178.4, 311.4], rad: 4 },
    { r: [30.6, 348.2, 178.9, 372.6], rad: 4 },
    { pts: [[240.6, 83.2], [243.5, 80.4], [263.5, 80.4], [268.4, 82.4], [273.5, 87.4], [275.5, 92.3], [275.5, 207.1], [273.5, 212.0], [268.4, 217.0], [263.5, 219.1], [243.5, 219.1], [240.6, 216.2]] },
    { pts: [[240.6, 238.2], [243.5, 235.3], [263.5, 235.3], [268.4, 237.4], [273.5, 242.4], [275.5, 247.3], [275.5, 318.5], [273.5, 323.4], [268.4, 328.5], [263.5, 330.5], [243.5, 330.5], [240.6, 327.6], [240.6, 314.2], [237.7, 311.4], [191.8, 311.4], [188.9, 308.5], [188.9, 295.6], [191.8, 292.7], [237.7, 292.7], [240.6, 289.8]] },
    { pts: [[185.6, 351.1], [188.5, 348.2], [244.4, 348.2], [247.3, 351.1], [247.3, 354.9], [250.2, 357.8], [266.9, 357.8], [269.8, 360.6], [269.8, 369.7], [266.9, 372.6], [188.5, 372.6], [185.6, 369.7]] },
  ],
  tiesU: [[31.6, 56.0, 18], [53.6, 330.5, 18], [172.7, 330.5, 18]],
  tiesV: [[233.9, 43.0, 18], [199.5, 263.1, 18], [223.8, 331.5, 18]],
  taps: [[99.0, 258.8], [113.8, 258.8], [144.0, 258.8], [233.9, 154.5], [28.7, 378.3], [252.1, 378.3]],
};

const view290 = (ink: string): CaseStyle => ({
  front1: SEAM,
  trayEnd: 277,
  trayPast: 1,
  back: {
    slots: 7,
    slotW: 104,
    rotates: 1,
    covers: GEM,
    vent: GEM,
    ventPts: [[121, 61], [207, 61], [207, 95], [228, 95], [228, 167], [207, 167], [207, 198], [121, 198], [121, 167], [100, 167], [100, 95], [121, 95]],
    areas: [{ r: [177, 238, 226, 356.6], p: GEM }],
    cuts: [101, 111.3, 216.4, 226.9].flatMap((z) => [[56.4, 87], [172, 202.4]].map(([a, b]): Hole => pill([z - 2.8, a!, z + 2.8, b!]))),
    screws: [],
    outline: [[1, LID], [W - 1, LID], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
  },
  tray: { bottom: COVER },
  shroudTo: [SEAM - 4, SEAM - 4],
  shroud: {
    open: 1,
    edge: 8,
    top: [
      { r: [12, 94, 396, 212], p: { k: 'square', p: 7.2, open: 0.42 }, rad: 2 },
      { r: [51, 56, 120, 77], rad: 4 },
      { r: [172, 56, 241, 77], rad: 4 },
      { r: [172, 217, 241, 233], rad: 4 },
      { r: [334, 40, 398, 50], rad: 4 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    const [y0, y1] = [LID + 0.4, BASE - 0.4];
    if (!o.open) {
      // The glass: flat across the front, bent round the corner, and on to the seam with the side panel.
      glassPanel(k, 'front', [R, y0, W - STRIP, y1], -4, 0, null, 0.2);
      k.plate('front', [R, y0, W - STRIP, y1], -4.4, -4.1, edge, [{ r: [R + 0.01, 30, W - STRIP - 12, 366], rad: 0.2 }], 0.2);
      wrap(k, y0, y1, 0, m.glass);
      wrap(k, y0, 30, 4.1, edge);
      wrap(k, 366, y1, 4.1, edge);
    }
    // The base under it, bent the same way, and the steel strip along the far edge.
    k.box('front', [R, BASE, W - STRIP + 0.4, FLOOR - 1.6], -2, 0, m.shell);
    wrap(k, BASE, FLOOR - 1, 0, m.shell);
    k.box('front', [W - STRIP + 0.4, LID, W - 5, FLOOR - 1.6], -8, 0, m.shell);
    k.plate(k.corner([D, W - 5], [D - 5, W]), [0, LID, Math.hypot(5, 5), FLOOR - 1.6], -2, 0, m.shell);
    k.box('far', [5, LID, D - SEAM - 0.4, FLOOR - 1.6], -2, 0, m.shell);
    // The maker's name on the base.
    doubleT(k, 'front', 98, 431, 8.6, 0.1, k.paint(ink, { roughness: 0.4 }));
    k.text('front', 'thermaltake', 131, 431.4, 5.6, 0.12, { weight: 500, spacing: 0, color: ink });
    // The frame behind the glass: a post at the far side with its catches, and the ledge the glass stands on.
    k.box('front', [W - 44, LID, W - STRIP - 2, BASE], -30, -28, m.inner);
    k.plate('top', [[SEAM - 4, 16], [D - 6, 16], ...bend(6).reverse(), [SEAM - 4, W - 6]], -COVER - 1.4, -COVER, m.inner);
    k.box('front', [R, COVER, W - 16, BASE], -7.4, -6, m.inner);
    wrap(k, COVER, BASE, 6, m.inner);
  },
  top(k) {
    const { m } = k;
    // The lid, bent at the glass corner like the glass, with a sheet of small round holes let into it.
    const hole: Rect = [15, 38, 407.6, 220];
    k.plate('top', [[0.4, 0.4], [D - 5, 0.4], [D - 0.2, 5], ...bend(0.2).reverse(), [0.4, W - 0.4]], -LID, 0, m.shell, [{ r: hole, rad: 5 }]);
    k.mesh('top', hole, -0.9, DOTS, [], 4, m.shell);
    // Its seam with the front.
    k.box('top', [SEAM - 0.3, 0.4, SEAM + 0.3, W - 0.4], 0, 0.06, k.paint(k.shade(-0.35)));
    // Along the far edge: power, reset, two sockets for sound, two for USB and one for USB-C.
    const z = 21.6;
    k.disc('top', 401.4, z, 8.4, 0, 0.14, m.dark);
    k.disc('top', 401.4, z, 7.9, 0.14, 0.7, m.shell);
    k.ring('top', 401.4, z, 2.9, 0.35, 0.72, m.logo);
    k.box('top', [401.4, z - 0.4, 405.4, z + 0.4], 0.7, 0.8, m.logo);
    k.disc('top', 376.6, z, 2.9, 0, 0.14, m.dark);
    k.disc('top', 376.6, z, 2.3, 0.14, 0.5, m.shell);
    ports(k, 'top', 'u', z, [['jack', 358.6], ['jack', 342.6], ['usb3', 322.4], ['usb3', 300.6], ['c', 272.6]], 0.05);
    for (const [t, x] of [['R', 376.6], ['USB3.0', 322.4], ['USB3.0', 300.6], ['TYPE-C', 272.6]] as [string, number][]) k.text('top', t, x, z - 9, t === 'R' ? 3 : 2, 0.05, { color: ink });
    // The box they are wired in, under the lid, and the steel that carries the fans: slots for two sizes, windows between.
    k.box('top', [255, 8, 414, 35], -40, -18, m.inner);
    const c = 160;
    const rail: Hole[] = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([26 + i * 78, c + a - 2.3, 98 + i * 78, c + a + 2.3])));
    const wins = [0, 1, 2].map((i): Hole => ({ r: [30 + i * 126, c - 44, 148 + i * 126, c + 44], rad: 5 }));
    k.plate('top', [6, 4, 424, W - 5], -23.4, -22.2, m.inner, [...rail, ...wins, { r: [40, 46, 130, 88], rad: 5 }, { r: [150, 46, 240, 88], rad: 5 }, { r: [260, 46, 350, 88], rad: 5 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [24, 44, 390, 186];
    k.plate('bottom', [[1, 1], [D - 6, 1], [D - 2, 5], ...bend(1.2).reverse(), [1, W - 1]], d - 1.6, d, m.shell, [{ r: vent, rad: 3 }, { r: [446, 76, 456, 160], rad: 4 }]);
    k.mesh('bottom', vent, d - 0.8, { k: 'square', p: 7.2, open: 0.5 }, [], 2, m.inner);
    // The filter in its thin frame, which slides out.
    k.plate('bottom', [18, 38, 396, 192], d, d + 1.8, m.dark, [{ r: [23, 43, 205, 187], rad: 2 }, { r: [209, 43, 391, 187], rad: 2 }], 3);
    k.mesh('bottom', [22, 42, 392, 188], d + 0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // Four feet, cut back on their inner ends.
    for (const s of [0, 1]) {
      const p = (list: Pt[]): Pt[] => (s ? list.map(([x, z]): Pt => [x, W - z]).reverse() : list);
      k.loft('bottom', p([[0.6, 0.8], [57.6, 0.8], [57.6, 30], [0.6, 30]]), p([[1.2, 2], [43, 2], [43, 29], [1.2, 29]]), d, d + 20.8, m.shell);
      k.loft('bottom', p([[368, 0.8], [425, 0.8], [425, 30], [368, 30]]), p([[384, 2], [424.4, 2], [424.4, 29], [384, 29]]), d, d + 20.8, m.shell);
      for (const a of [10, 387]) k.plate('bottom', p([[a, 6], [a + 30, 6], [a + 30, 25], [a, 25]]), d + 20.8, d + 22.4, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) glassPanel(k, 'side', [0.6, LID + 0.4, SEAM - 0.3, BASE - 0.4], -4, 0, [20, 28, 0.4, 28], 0.6, edge);
    // The base: one steel panel covered in small round holes, over a filter.
    k.plate('side', [0.4, BASE, SEAM - 0.3, FLOOR], -1.6, 0, m.shell, [{ r: [3, BASE + 2, SEAM - 3, FLOOR - 3] }]);
    k.mesh('side', [3, BASE + 2, SEAM - 3, FLOOR - 3], -0.8, DOTS, [], 0, m.shell);
    k.mesh('side', [6, BASE + 3, SEAM - 6, FLOOR - 5], -4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // The far panel, one sheet, its small holes beside the fans.
    const r: Rect = [D - 401, 77.6, D - 307, 371];
    k.plate('far', [D - SEAM + 0.3, LID + 0.3, D - 0.6, FLOOR - 0.3], -1.6, 0, m.shell, [{ r }]);
    k.mesh('far', r, -0.8, { k: 'hex', p: 4.8, open: 0.3 });
    k.mesh('far', [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3], -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // The frame behind the panels: a rail along the top with clips and screws, a post at the back, and rails along the base.
    for (const f of ['side', 'far'] as const) {
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -5.4 : -3.6;
      k.box(f, g([4, LID, 424, 24.4]), e - 1.2, e, m.inner);
      k.box(f, g([4, 24.4, 17, f === 'side' ? COVER : 467]), e - 1.2, e, m.inner);
      if (f === 'side') {
        k.plate(f, [4, 374.4, 424, 393], e - 1.2, e, m.inner, [pill([386, 381, 408, 388])]);
        k.plate(f, [385, 380, 409, 389], e, e + 0.8, m.rubber, [pill([387.4, 382.4, 406.6, 386.6])], 4.4);
      } else k.box(f, g([4, 467, 424, 473.6]), e - 1.2, e, m.inner);
      for (const x of [52.4, 372.6]) {
        k.box(f, g([x - 12, 10.6, x + 12, 18.4]), e, e + 0.1, m.dark);
        k.box(f, g([x - 9.6, 11.4, x + 9.6, 17.6]), e + 0.1, e + 1.2, m.rubber);
      }
      for (const [x, y] of [[12.6, 16.2], [412.6, 16.2], ...(f === 'side' ? [[9, 392.4]] : [[77.6, 14.8], [246.8, 14.8], [302.4, 16.2], [398, 16.2], [416, 32], [12.6, 465.6], [412.6, 465.6]])] as Pt[]) screw(k, f, g([x, 0, x, 0])[0], y, e);
    }
  },
  inside(k) {
    const { m } = k;
    // The wall for the fans beside the board, set back from the tray by a slanting strip with three hooks for cables.
    const [a, b] = WALL;
    const zt = k.trayZ;
    const at = (x: number, y: number, z: number): [number, number, number] => [x, y, z];
    k.quad([at(277, 24.4, zt), at(277, COVER, zt), at(a, COVER, zt + BACK), at(a, 24.4, zt + BACK)], m.inner);
    k.quad([at(277, 24.4, zt - 1.2), at(a, 24.4, zt + BACK - 1.2), at(a, COVER, zt + BACK - 1.2), at(277, COVER, zt - 1.2)], m.inner);
    for (const y of [79.4, 227.6, 337.8]) k.box('tray', [280, y - 9.6, 285, y + 9.6], -12, -5.4, m.inner);
    const rows = [[28.7, 76.4], [79.6, 127], [130.2, 178], [180.6, 228], [231.2, 279], [281.8, 329.4], [333, 380]] as Pt[];
    k.plate('tray', [a, 24.4, b, COVER], BACK - 1.4, BACK, m.inner, [
      ...[300.4, 405.6].flatMap((x) => rows.map(([p, q]) => pill([x - 2.6, p, x + 2.6, q]))),
      ...[[37.8, 144], [151.2, 257.4], [264.2, 370]].map(([p, q]): Hole => ({ r: [315.7, p!, 390.8, q!], rad: 5 })),
    ]);
    line(k, 'tray', box([309, 31.6, 397.6, 376]), BACK, 1.4);
    k.box('tray', [b - 1.2, 24.4, b, COVER], BACK, 6, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // Pressed into the tray round the opening at the processor.
    line(k, 'tray', [[29.7, 236.3], [206.6, 236.3], [211.9, 231.0], [211.9, 86.6], [229.1, 86.6], [229.1, 281.7], [189.4, 281.7], [189.4, 270.7], [185.1, 266.4], [176.5, 266.4], [172.2, 270.7], [172.2, 281.7], [55.0, 281.7], [55.0, 258.8], [29.7, 258.8]], 0, 1.6);
    // The drive cage under the cover, open at both ends, with its tray.
    const [c0, c1, y0, y1, z0, z1] = [240, 353.6, 424, 468, 8, 154];
    k.plate('top', [c0, z0, c1, z1], -y0 - 1.2, -y0, m.inner, [[262, 40], [262, 100], [312, 40], [312, 100]].map(([x, z]): Hole => pill([x!, z!, x! + 24, z! + 5])));
    for (const x of [c0, c1 - 1.2]) k.plate('tray', [x, y0, x + 1.2, y1], z0 - zt, z1 - zt, m.inner);
    k.box('far', [D - c1 + 3, y0 + 9, D - c0 - 3, y1 - 8], -10, -8, m.dark);
    // The back: its top edge with three screws, the pressed rims round the vents, the hooks of the far panel and the screws.
    line(k, 'back', [[13, 10], [13, 20], [228, 20], [228, 10]], 0, 1, false);
    for (const z of [26, 121, 216.6]) thumb(k, 'back', z, 13.2, 4);
    line(k, 'back', [[119, 59], [209, 59], [209, 93], [230, 93], [230, 169], [209, 169], [209, 200], [119, 200], [119, 169], [98, 169], [98, 93], [119, 93]], 0, 1);
    line(k, 'back', box([174, 235, 229, 359.4]), 0, 1);
    line(k, 'back', box([42.6, 226.4, 154, 368]), 0, 1);
    for (const [z, y] of [[43.6, 53.4], [86.6, 53.4], [94.2, 215.4], [35.2, 215.8], [170, 226.6], [170, 369.4], [26.6, 369.4], [228, 380.4], [228, 450.6]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const y of [101, 242, 403]) k.box('back', [11.4, y - 9.6, 20.4, y + 9.6], 0, 1.4, m.dark);
  },
});

export const VIEW_290: CaseStyle = {
  ...view290('#d9dbde'),
  versions: { Snow: view290('#2a2c30') },
};
