/**
 * Thermaltake's CTE C750 Air and C750 TG ARGB: a wide case with the motherboard turned a quarter, its ports up under the
 * roof and its top edge at the front, and the power supply on its side behind it. Read off the scaled drawings in the
 * manual, and the back, the roof and the glass version's front off Thermaltake's pictures; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the back, down from the top].
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { slotField } from './caseTower';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const [D, W] = [599.2, 327];
/** The roof's lower edge, the body's, and the desk. */
const LID = 35.2;
const FLOOR = 530.2;
const DESK = 565.2;
/** Where the steel back and the front piece start. */
const BACK = 4;
const FRONT = 565;
/** The motherboard tray, from the far side; and the middle of the fans at the front, the back and the top. */
const TRAY = 97;
const MID = 189;
const STEEL = 11;

const SLOTS: Pattern = { k: 'pill', p: 18.1, q: 22.9, open: 0.7 };
const HEX: Pattern = { k: 'hex', p: 6.2, open: 0.6 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

export const C750_TRAY: TrayDetails = {
  open: [
    { r: [140.7, 510.7, 297.1, 551.4], rad: 13, rim: 6 },
    { r: [354.6, 215.4, 395.3, 369.6], rad: 13, rim: 6 },
    { r: [354.6, 371.9, 395.3, 525.3], rad: 13, rim: 6 },
    { r: [439.7, 215.4, 480.4, 369.6], rad: 13, rim: 6 },
    { r: [439.7, 371.9, 480.4, 525.3], rad: 13, rim: 6 },
    { r: [55.2, 275.2, 87.7, 337.9], rad: 8 },
    { r: [53.4, 432.7, 87.7, 497.7], rad: 8 },
    { pts: [[119.4, 213.6], [122.9, 215.6], [123.1, 216.1], [126.6, 218.1], [129.5, 218.1], [133.0, 216.1], [133.1, 215.6], [136.6, 213.6], [251.6, 213.6], [255.1, 215.6], [255.2, 216.1], [258.7, 218.1], [261.7, 218.1], [265.2, 216.1], [265.3, 215.6], [268.8, 213.6], [278.8, 213.6], [281.8, 216.6], [281.8, 367.7], [278.8, 370.7], [268.8, 370.7], [265.3, 368.4], [265.2, 367.8], [261.7, 365.5], [258.7, 365.5], [255.2, 367.8], [255.1, 368.4], [251.6, 370.7], [108.6, 370.7], [105.6, 367.7], [105.6, 216.6], [108.6, 213.6]] },
    { r: [132.9, 388.3, 274.0, 485.3], rad: 5 },
  ],
  holes: [[65.9, 345.9, 2.3], [74.5, 345.9, 2.3], [65.9, 354.5, 2.3], [74.5, 354.5, 2.3], [65.9, 416.1, 2.3], [74.5, 416.1, 2.3], [65.9, 424.7, 2.3], [74.5, 424.7, 2.3], [65.9, 502.7, 2.3], [74.5, 502.7, 2.3], [65.9, 511.3, 2.3], [74.5, 511.3, 2.3], [115.9, 526.6, 2.3], [124.5, 526.6, 2.3], [115.9, 535.2, 2.3], [124.5, 535.2, 2.3], [335.8, 289.2, 2.3], [344.4, 289.2, 2.3], [335.8, 297.8, 2.3], [344.4, 297.8, 2.3], [335.8, 443.0, 2.3], [344.4, 443.0, 2.3], [335.8, 451.6, 2.3], [344.4, 451.6, 2.3], [335.8, 526.6, 2.3], [344.4, 526.6, 2.3], [335.8, 535.2, 2.3], [344.4, 535.2, 2.3], [413.1, 229.4, 2.3], [421.6, 229.4, 2.3], [413.1, 238.0, 2.3], [421.6, 238.0, 2.3], [413.1, 345.5, 2.3], [421.6, 345.5, 2.3], [413.1, 354.1, 2.3], [421.6, 354.1, 2.3], [313.7, 543.7, 1.3], [313.7, 519.3, 1.3], [58.3, 531.4, 1.3], [82.4, 531.4, 1.3]],
  taps: [[417.3, 213.2], [417.3, 370.7], [105.3, 416.3]],
};

/** The plate the fans or a radiator hang on at the front and at the back: columns of slots on each side of tall openings. */
function bracket(k: CaseKit, f: 'front' | 'back', d: number) {
  const { m } = k;
  const c = f === 'front' ? W - MID : MID;
  const [v0, v1] = [66, 508];
  const slots: Hole[] = [62.2, 52.4, 36].flatMap((u) => [-u, u]).flatMap((u) => Array.from({ length: 11 }, (_, i) => pill([c + u - 2.2, v0 + 9 + i * 39, c + u + 2.2, v0 + 44 + i * 39])));
  const win = Array.from({ length: 3 }, (_, i): Hole => ({ r: [c - 29, v0 + 8 + i * 144, c + 29, v0 + 146 + i * 144], rad: 4 }));
  k.plate(f, [c - 82, v0, c + 82, v1], d - 1.4, d, m.inner, [...slots, ...win]);
  for (const s of [-1, 1]) k.box(f, [c + s * 82 - 0.7, v0, c + s * 82 + 0.7, v1], d - 1.4, d + 7, m.inner);
}

const c750 = (tg: boolean): CaseStyle => ({
  front1: DESK,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    ventOpen: 1,
    mat: 'inner',
    coverMat: 'inner',
    // The shelf the ports and the slots are in, as the motherboard reads [from the far side, from the front].
    outline: [[TRAY, 200], [150, 200], [150, 363.6], [245, 363.6], [245, 515], [TRAY, 515]],
  },
  tray: { outline: [[50, D - 401], [515, D - 401], [515, D - 29], [50, D - 29]] },
  front(k, _L, o) {
    const { m } = k;
    const ink = o.white ? '#26282c' : '#e4e6ea';
    // The front piece: its rim slants back along the top, and it is notched out between the feet.
    k.plate(k.slope([D - 8.4, 0.4], [D, 12]), [0.4, 0, W - 0.4, Math.hypot(8.4, 11.6)], -1.6, 0, m.shell);
    const rim: Pt[] = [[0.4, 12], [W - 0.4, 12], [W - 0.4, 561], [W - 4, DESK - 1], [254, DESK - 1], [247, 557], [84, 557], [77, DESK - 1], [4, DESK - 1], [0.4, 561]];
    const strap: Rect = [270.4, 12.6, W - 0.6, 556];
    if (!tg) {
      // The mesh panel lies in it, its lower corner on the glass side cut off slantwise.
      const p: Pt[] = [[6.9, 12.8], [268, 12.8], [268, 551.6], [51, 551.6], [6.9, 517]];
      const r: Pt[] = [[24.6, 43.6], [251, 43.6], [251, 520], [193, 520], [193, 509], [184, 498], [99, 498], [90, 509], [90, 520], [24.6, 520]];
      k.plate('front', rim, -2, -0.4, m.shell, [{ pts: p }]);
      k.plate('front', p.map(([u, v]): Pt => [u + (u < 100 ? 0.7 : -0.7), v + (v < 100 ? 0.7 : -0.7)]), -1.8, 0, m.shell, [{ pts: r }]);
      k.mesh('front', r, -1, { ...SLOTS, at: [24.6, 43.6] }, [], 0);
      k.mesh('front', [18, 30, 258, 528], -12, FINE, [], 0, m.dark);
      doubleT(k, 'front', 115.5, 520, 8.4, 0.05, k.paint(ink, { roughness: 0.4 }));
      k.text('front', 'thermaltake', 147, 520.6, 5.1, 0.05, { weight: 500, spacing: 0, color: ink });
      line(k, 'front', [[279, 13], [W - 2, 46]], -0.4, 0.8, false);
    } else {
      // The TG: four faces falling back to a panel of long slots, and a sheet of glass standing in front of it.
      const [a, b, t, e] = [3, 268, 14, 554];
      const [a1, b1, t1, e1] = [18, 254, 44.5, 520];
      const deep = 26;
      k.plate('front', rim, -2, -0.4, m.shell, [{ r: [a, t, b, e] }]);
      const w = Math.hypot(deep, a1 - a);
      k.plate(k.corner([D, a], [D - deep, a1]), [[0, t], [w, t1], [w, e1], [0, e]], -1.4, 0, m.shell);
      const w2 = Math.hypot(deep, b - b1);
      k.plate(k.corner([D - deep, b1], [D, b]), [[0, t1], [w2, t], [w2, e], [0, e1]], -1.4, 0, m.shell);
      const up = Math.hypot(deep, t1 - t);
      k.plate(k.slope([D - deep, t1], [D, t]), [[a1, 0], [b1, 0], [b, up], [a, up]], -1.4, 0, m.shell);
      const down = Math.hypot(deep, e - e1);
      k.plate(k.slope([D, e], [D - deep, e1]), [[a, 0], [b, 0], [b1, down], [a1, down]], -1.4, 0, m.shell);
      const r: Rect = [24, 58, 248, 506];
      k.plate('front', [a1 + 0.6, t1 + 0.6, b1 - 0.6, e1 - 0.6], -deep + 0.4, -deep + 2, m.shell, [{ r }], 3);
      k.mesh('front', r, -deep + 1.2, { k: 'pill', p: 41.6, q: 63, open: 0.72, at: [r[0], r[1]] }, [], 0);
      k.mesh('front', [a1 + 4, t1 + 4, b1 - 4, e1 - 4], -deep - 1, FINE, [], 0, m.dark);
      glassPanel(k, 'front', [44, 29, 228, 543], -4.4, -0.4, [1.4, 22, 1.4, 23], 1, o.white ? m.shell : m.frit);
      for (const v of [60, 500]) for (const u of [64, 208]) k.disc('front', u, v, 5, -deep + 2, -5, m.shell);
      doubleT(k, 'front', 115.5, 532, 8.4, -0.35, k.paint(ink, { roughness: 0.4 }));
      k.text('front', 'thermaltake', 147, 532.6, 5.1, -0.35, { weight: 500, spacing: 0, color: ink });
    }
    line(k, 'front', box(strap), -0.4, 0.6);
    // The steel behind it, open round the fans.
    k.plate('front', [2, LID, W - 2, FLOOR], FRONT - D - 1.6, FRONT - D, m.shell, [{ r: [W - 304, 56, W - 100, 512], rad: 4 }]);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, slanted at the back, its slots, and the groove along it on the glass side.
    const [g0, g1] = [93, 514];
    const n = 21;
    const r: Rect = [21, 50, 21 + n * 22.95 + 7, 306];
    const face: Pt[] = [[19.6, 0.4], [FRONT, 0.4], [FRONT, W - 0.4], [g1, W - 0.4], [g1 - 3, W - 9], [g0 + 3, W - 9], [g0, W - 0.4], [19.6, W - 0.4]];
    k.plate('top', face, -1.8, 0, m.shell, [{ r }]);
    k.slotted('top', r, 0, m.shell, slotField(25, 56, n, 28, { row: 8.86, h: 3.1, len: 20.4 }));
    k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -3.6, FINE, [], 0, m.dark);
    k.box('top', [FRONT + 0.6, 0.4, D - 8.4, W - 0.4], -1.8, 0, m.shell);
    k.plate(k.slope([6.2, 13], [19.6, 0]), [0.4, 0, W - 0.4, Math.hypot(13.4, 13)], -1.6, 0, m.shell);
    // Ports in a row along the far side, the power button nearest the front.
    const z = 25;
    k.disc('top', 304, z, 3.4, 0, 0.1, m.dark);
    k.disc('top', 304, z, 2.8, 0.1, 0.8, m.shell);
    ports(k, 'top', 'u', z, [['jack', 319], ['jack', 334], ['c', 351], ['usb3', 372], ['usb3', 393], ['usb3', 414], ['usb3', 435]], 0.05, true);
    k.disc('top', 451, z, 0.9, 0, 0.3, m.logo);
    const hexa = (g: number): Pt[] => [[461 + g, z - 8 + g * 0.4], [466 + g * 0.6, z - 13 + g], [487 - g * 0.6, z - 13 + g], [492 - g, z - 8 + g * 0.4], [492 - g, z + 8 - g * 0.4], [487 - g * 0.6, z + 13 - g], [466 + g * 0.6, z + 13 - g], [461 + g, z + 8 - g * 0.4]];
    k.plate('top', hexa(0), 0, 0.14, m.dark);
    k.plate('top', hexa(0.8), 0.14, 1, m.shell);
    for (const [t, x] of [['R', 304], ['TYPE-C', 351], ['USB3.0', 372], ['USB3.0', 393], ['USB3.0', 414], ['USB3.0', 435]] as [string, number][]) k.text('top', t, x, z + 10.4, t === 'R' ? 3 : 2, 0.05, { turn: 180, color: o.white ? '#2a2c30' : '#d9dbde' });
    // Its walls. On the glass side the groove has a strip of mesh in it.
    const side: Pt[] = [[BACK, LID - 0.3], [6.2, 13], [19.6, 0.6], [g0, 0.6], [g0 + 10, 15.6], [g1 - 10, 15.6], [g1, 0.6], [FRONT, 0.6], [FRONT, LID - 0.3]];
    k.plate('side', side, -1.6, 0, m.shell);
    k.box('side', [g0 + 2, 1.8, g1 - 2, 17], -10.4, -9, m.dark);
    k.mesh('side', [g0 + 14, 4, g1 - 14, 14], -8.8, { k: 'slot', p: 9, q: 4.4, open: 0.5 }, [], 0);
    k.box('top', [g0 + 8, W - 9, g1 - 8, W - 0.4], -17, -15.6, m.shell);
    k.plate('far', [[D - FRONT, 0.6], [D - 19.6, 0.6], [D - 6.2, 13], [D - BACK, LID - 0.3], [D - FRONT, LID - 0.3]], -1.6, 0, m.shell);
    // A grip in its rear edge, over the panel that lifts out.
    k.plate('back', [[0.6, 13], [W - 0.6, 13], [W - 0.6, LID - 0.4], [228, LID - 0.4], [217, 18.6], [115, 18.6], [104, LID - 0.4], [0.6, LID - 0.4]], -BACK - 3.4, -BACK - 1.8, m.shell);
    k.mesh('back', [108, 16, 224, LID], -16, HEX, [], 0, m.dark);
  },
  bottom(k) {
    const { m } = k;
    const f: Rect = [60, MID - 80, 508, W - 8];
    k.plate('bottom', [BACK + 0.6, 0.6, FRONT - 0.6, W - 0.6], -1.6, 0, m.shell, [{ r: [72, MID - 68, 280, MID + 70], rad: 3 }, { r: [288, MID - 68, 496, MID + 70], rad: 3 }]);
    for (const x of [72, 288]) k.mesh('bottom', [x, MID - 68, x + 208, MID + 70], -0.8, HEX, [], 3, m.shell);
    // One long filter, pulled out on the glass side by its handle.
    const w = (f[2] - f[0]) / 6;
    k.plate('bottom', f, 0, 4.4, m.dark, Array.from({ length: 12 }, (_, i): Hole => ({ r: [f[0] + 3 + (i % 6) * w, i < 6 ? f[1] + 4 : 217, f[0] - 3 + ((i % 6) + 1) * w, i < 6 ? 211 : f[3] - 14], rad: 1.5 })), 3);
    k.mesh('bottom', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], 2, FINE, [], 0, m.dark);
    k.loft('bottom', [[260, W - 10], [310, W - 10], [310, W - 0.6], [260, W - 0.6]], [[266, W - 7], [304, W - 7], [304, W - 0.6], [266, W - 0.6]], 0, 15, m.shell);
    // A skirt across each end, its feet at the corners, all cut off slantwise.
    const h = DESK - FLOOR;
    const ends: [Pt, Pt, Pt][] = [[[BACK + 0.6, 57], [7, 35], [8, 28]], [[508, D - 2.4], [530, D - 2.4], [536, D - 2.4]]];
    for (const [a, b, c] of ends) {
      k.loft('bottom', [[a[0], 0.6], [a[1], 0.6], [a[1], W - 0.6], [a[0], W - 0.6]], [[b[0], 1.6], [b[1], 1.6], [b[1], W - 1.6], [b[0], W - 1.6]], 0, 26.8, m.shell);
      for (const [z0, z1] of [[1.6, 76], [W - 76, W - 1.6]] as Pt[]) {
        k.loft('bottom', [[b[0], z0], [b[1], z0], [b[1], z1], [b[0], z1]], [[c[0], z0 + 1], [c[1], z0 + 1], [c[1], z1 - 5], [c[0], z1 - 5]], 26.8, h - 1.6, m.shell);
        k.plate('bottom', [c[0] + 3, z0 + 8, Math.min(c[1] - 3, c[0] + 24), z1 - 12], h - 1.6, h, m.rubber, [], 3);
      }
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) glassPanel(k, 'side', [14, LID + 0.4, 554, FLOOR - 0.8], -4, 0, [13, 17, 16, 14], 0.8, edge);
    // The front piece's sides; the Air's has a groove down it where the mesh panel is pulled out.
    const nose = (cut: boolean): Pt[] => [[FRONT + 0.6, 0.6], [D - 8.4, 0.6], [D - 0.2, 12], ...(cut ? ([[D - 0.2, 78], [583, 99], [583, 466], [D - 0.2, 487]] as Pt[]) : []), [D - 0.2, 552], [D - 5.6, 562], [FRONT + 0.6, DESK - 1.6]];
    k.plate('side', nose(!tg), -1.6, 0, m.shell);
    if (!tg) k.box('side', [582, 80, D - 2.4, 485], -8.4, -7, m.dark);
    if (!tg) k.mesh('side', [586, 104, D - 3, 462], -6.8, { ...SLOTS, p: 9 }, [], 0);
    k.plate('far', nose(false).map(([x, y]): Pt => [D - x, y]).reverse(), -1.6, 0, m.shell);
    // The far panel: a tall field of slots for the fans beside the motherboard, and one for the power supply.
    const [a, b]: [Rect, Rect] = [[D - 529, 66, D - 411.6, 500], [D - 183.4, 370, D - 30, 507]];
    k.plate('far', [D - 554, LID + 0.4, D - 14, FLOOR - 0.8], -1.6, 0, m.shell, [{ r: a }, { r: b }]);
    for (const r of [a, b]) k.mesh('far', r, -0.8, { ...SLOTS, at: [r[0], r[1]] });
    for (const [x0, x1] of [[BACK, 13.4], [554.6, FRONT]] as Pt[]) {
      k.box('side', [x0, LID, x1, FLOOR], -1.6, 0, m.shell);
      k.box('far', [D - x1, LID, D - x0, FLOOR], -1.6, 0, m.shell);
    }
    // The panels' grips at the back, up at the corners.
    for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [0.4, 35.6, 13.4, 84.6] : [D - 13.4, 35.6, D - 0.4, 84.6], -9, 0.4, m.shell, [], 1.5);
    // The steel box behind the glass: a rail along the top and the foot, and a post at each end with its catches.
    const d = -STEEL;
    k.plate('side', [15, LID, 553, 50.2], d - 1.4, d, m.inner);
    k.plate('side', [15, 515, 553, FLOOR - 1.6], d - 1.4, d, m.inner);
    for (const [x0, x1] of [[15, 28.7], [539.3, 553]] as Pt[]) {
      const x = (x0 + x1) / 2;
      const pins = [99.7, 171.4, 242.4, 322.6, 394, 465];
      k.plate('side', [x0, 50.2, x1, 515], d - 1.4, d, m.inner, [{ r: [x - 3, 73, x + 3, 91], rad: 0.6 }, { r: [x - 3, 295.6, x + 3, 314], rad: 0.6 }]);
      for (const y of pins) k.disc('side', x, y, 5, d, d + 0.6, m.dark, 3.4);
      k.plate('side', [x0 + 1, 110, x1 - 1, 163], d, d + 1, m.shell, [], 1.5);
      k.box('side', [x - 3, 115, x + 3, 131.6], d + 1, d + 1.1, m.dark);
      k.box('side', [x - 3, 138, x + 3, 160], d + 1, d + 1.1, m.dark);
      for (const y of [62.9, 282.7, 502.4]) screw(k, 'side', x, y, d);
    }
    for (const x of [21.8, 29.6, 538.4, 546.2]) for (const y of [43, 522.6]) screw(k, 'side', x, y, d);
  },
  inside(k, _L, o) {
    const { m } = k;
    // The steel back: a panel that lifts out over the fans, a grommet for cables, and the power supply's opening.
    const p: Rect = [96.4, LID + 0.6, 318, 532];
    const r: Rect = [120.6, 65.6, 293, 500];
    const psu: Rect = [11, 367.6, 91, 511];
    const gr: Rect = [10.6, 308, 86, 349];
    k.plate('back', [0.8, LID, p[0] - 0.4, FLOOR], -BACK - 1.6, -BACK, m.shell, [{ r: gr, rad: 5 }, { pts: [[22, 367.6], [91, 367.6], [91, 386], [87, 388], [87, 393], [91, 395], [91, 511], [84, 511], [82, 505], [76, 505], [74, 511], [20, 511], [18, 505], [11, 503], [11, 376], [20, 374]] }]);
    k.box('back', [p[2] + 0.4, LID, W - 0.8, FLOOR], -BACK - 1.6, -BACK, m.shell);
    k.plate('back', [p[0], p[1], p[2], FLOOR], -BACK - 1.6, -BACK + 0.2, m.shell, [{ r }]);
    k.mesh('back', r, -BACK - 0.6, { ...SLOTS, at: [r[0], r[1]] });
    k.mesh('back', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], -BACK - 6, FINE, [], 0, m.dark);
    const rub = m.dark;
    k.plate('back', [gr[0] - 1.6, gr[1] - 1.6, gr[2] + 1.6, gr[3] + 1.6], -BACK, -BACK + 1.6, rub, [], 5);
    const [mu, mv] = [(gr[0] + gr[2]) / 2, (gr[1] + gr[3]) / 2];
    for (const s of [-1, 1]) {
      line(k, 'back', [[mu, mv], [mu + s * 24, mv]], -BACK + 1.6, 0.8, false);
      line(k, 'back', [[mu, mv + s * 15], [mu + s * 9, mv], [mu + s * 9, mv - s * 15]], -BACK + 1.6, 0.8, false);
      line(k, 'back', [[mu + s * 32, mv - 14], [mu + s * 23, mv], [mu + s * 32, mv + 14]], -BACK + 1.6, 0.8, false);
    }
    for (const [z, y] of [[14.6, 370.6], [88, 390.4], [14.6, 507.6], [79, 508]] as Pt[]) k.disc('back', z, y, 1.6, -BACK, -BACK + 0.1, m.dark);
    const ink = o.white ? '#9da0a5' : '#8d9095';
    k.text('back', 'CTE Form Factor', 48, 68.4, 6.4, -BACK + 0.05, { weight: 500, spacing: 0, color: ink });
    k.text('back', 'Designed by Thermaltake', 48, 77, 3.4, -BACK + 0.05, { weight: 500, spacing: 0.06, color: ink });
    // What the fans hang on at both ends.
    bracket(k, 'front', 526 - D);
    bracket(k, 'back', -43);
    // The steel roof under the lid with the fans' opening, and the hood over the card's slots.
    k.plate('top', [15, 4, 553, W - 4], -LID - 1.6, -LID, m.inner, [{ r: [256, MID - 66, 392, MID + 66], rad: 24 }, { r: [400, MID - 66, 536, MID + 66], rad: 24 }, { r: [40, 24, 90, 60], rad: 6 }, { r: [440, 40, 500, 70], rad: 6 }]);
    k.plate('side', [84, 50, 237, 92.8], 245 - W, 246.4 - W, m.inner);
    k.box('back', [TRAY, 50, 245, 92.8], -84.6, -83.2, m.inner);
    k.box('front', [W - 245, 50, W - TRAY, 92.8], 236 - D, 237.4 - D, m.inner);
    for (const x of [89.8, 231]) for (const y of [72, 88]) screw(k, 'side', x, y, 246.4 - W);
    for (let i = 0; i < 7; i++) k.disc('side', 110 + i * 20.32, 88, 4, 246.4 - W, 252 - W, m.dark, 3.8);
    // The front part of the tray: two pairs of slotted rails for fans behind it, and the plate for five drives over them.
    const [f0, f1] = [402, 537];
    const t = (x0: number, y0: number, x1: number, y1: number): Rect => [y0, D - x1, y1, D - x0];
    const rows = Array.from({ length: 9 }, (_, i): Pt => [80 + i * 47.6, 122 + i * 47.6]);
    k.plate('tray', t(f0, 50, f1, 515), -2, 0, m.inner, [523.8, 418.8, 408.8].flatMap((x) => rows.map(([a, b]) => pill(t(x - 2.2, a, x + 2.2, b)))).concat([{ r: t(430, 80, 512, 505), rad: 4 }]));
    k.plate('tray', t(406, 75, 536, 511), 0, 5, m.inner, [], 4);
    k.plate('tray', t(470, 84, 499.6, 507), 5, 6.4, m.inner, [], 3);
    k.plate('tray', [[75, D - 519.4], [56, D - 508], [55, D - 504], [55, D - 434], [56, D - 430], [75, D - 422]], 0, 1.4, m.inner);
    k.disc('tray', 64.8, D - 471, 6, 1.4, 6, m.dark);
    for (const s of [-10, 10]) k.disc('tray', 64.8, D - 471 + s, 1.6, 1.4, 1.5, m.dark);
    const grom: Pt[] = [...[97, 192, 226, 321.4, 355, 450].flatMap((y) => [430.8, 462.4, 507].map((x): Pt => [x, y])), ...[130, 162, 206.6, 365, 397, 441].flatMap((y) => [423.6, 517].map((x): Pt => [x, y]))].filter(([x, y]) => !(x === 430.8 && y === 450));
    for (const [x, y] of grom) (k.disc('tray', y, D - x, 4.4, 5, 5.9, m.dark), k.disc('tray', y, D - x, 1.6, 5.9, 6, m.shell));
    for (const y of [97, 158.6, 181.8, 243.4, 266.6, 328, 351, 413, 436, 498]) for (const x of [451, 527.4]) if (y < 450 || x > 500) k.disc('tray', y, D - x, 1.6, 5, 5.1, m.dark);
    // Behind the tray, the plate two more drives go on.
    k.plate('tray', [[81.6, D - 162.4], [93, D - 178], [128, D - 192], [128, D - 216], [279, D - 216], [279, D - 108.6], [128, D - 108.6], [128, D - 132.6], [93, D - 147], [81.6, D - 147]].reverse() as Pt[], -5, -3.8, m.inner);
    // Straps for the cables behind it, with the maker's name.
    const strap = k.paint('#17181a', { roughness: 0.9 });
    for (const [x, y] of [[359.4, 71.6], [224, 71.6], [68.6, 71.6], [68, 313.6], [307.6, 417]] as Pt[]) k.plate('tray', t(x - 24, y - 14, x + 24, y + 14), -7.4, -5.6, strap, [], 3);
  },
});

export const C750_AIR: CaseStyle = c750(false);
export const C750_TG: CaseStyle = c750(true);
