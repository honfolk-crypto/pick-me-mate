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
/** The two sizes of the shell. */
export interface Shell {
  D: number;
  W: number;
  /** The roof's lower edge, the body's, and the desk. */
  LID: number;
  FLOOR: number;
  DESK: number;
  /** Where the steel back and the front piece start. */
  BACK: number;
  FRONT: number;
  /** The slants at the top rear and the top front edge: how far along the roof, and how far down. */
  rear: Pt;
  nose: Pt;
  /** The roof's groove: where it starts and ends, how far its ends slant, and how deep it goes. */
  groove: [number, number, number, number];
  /** The one down the front piece's glass side: where it starts, and from where to where. */
  grip: [number, number, number, number];
  /** The Air's mesh panel and its cut corner; the slots in it and the gap in them over the name; and the notch between the feet. */
  mesh: { p: Rect; cut: Pt; r: Rect; gap: [number, number, number]; notch: [number, number, number] };
  /** The TG's opening, the panel at its bottom, the slots in that, and the glass. */
  glass: { a: Rect; b: Rect; r: Rect; g: Rect };
  /** The roof's slots: the first one's middle, how many a row, rows; the ports' line, and where each is from the back. */
  roof: { x: number; z: number; n: number; rows: number };
  ports: { z: number; reset: number; at: [Port, number][]; led: number; power: Pt[] };
  /** The floor's filter and its handle, and the feet: at the floor, where the skirt ends, and at the desk. */
  filter: Rect;
  handle: Pt;
  skirt: number;
  feet: { a: Pt; b: Pt; c: Pt; z: number }[];
  /** The side panels, from the back; and the slotted fields in the far one, from the front. */
  panel: Pt;
  vents: Rect[];
}
type Port = 'usb3' | 'c' | 'jack';
const C750: Shell = {
  D: 599.2,
  W: 327,
  LID: 35.2,
  FLOOR: 530.2,
  DESK: 565.2,
  BACK: 4,
  FRONT: 565,
  rear: [15.6, 13],
  nose: [8.4, 12],
  groove: [93, 514, 10, 15.6],
  grip: [583, 78, 487, 21],
  mesh: { p: [6.9, 12.8, 268, 551.6], cut: [51, 517], r: [24.6, 43.6, 251, 520], gap: [90, 193, 498], notch: [77, 254, 557] },
  glass: { a: [3, 14, 268, 554], b: [18, 44.5, 254, 520], r: [24, 58, 248, 506], g: [44, 29, 228, 543] },
  roof: { x: 25, z: 56, n: 21, rows: 28 },
  ports: { z: 25, reset: 304, at: [['jack', 319], ['jack', 334], ['c', 351], ['usb3', 372], ['usb3', 393], ['usb3', 414], ['usb3', 435]], led: 451, power: [[461, 17], [466, 12], [487, 12], [492, 17], [492, 33], [487, 38], [466, 38], [461, 33]] },
  filter: [60, 109, 508, 319],
  handle: [260, 310],
  skirt: 26.8,
  feet: [{ a: [4.6, 57], b: [7, 35], c: [8, 28], z: 76 }, { a: [508, 596.8], b: [530, 596.8], c: [536, 596.8], z: 76 }],
  panel: [14, 554],
  vents: [[70.2, 66, 187.6, 500], [415.8, 370, 569.2, 507]],
};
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
export function bracket(k: CaseKit, f: 'front' | 'back', d: number, mid: number, W: number) {
  const { m } = k;
  const c = f === 'front' ? W - mid : mid;
  const [v0, v1] = [66, 508];
  const slots: Hole[] = [62.2, 52.4, 36].flatMap((u) => [-u, u]).flatMap((u) => Array.from({ length: 11 }, (_, i) => pill([c + u - 2.2, v0 + 9 + i * 39, c + u + 2.2, v0 + 44 + i * 39])));
  const win = Array.from({ length: 3 }, (_, i): Hole => ({ r: [c - 29, v0 + 8 + i * 144, c + 29, v0 + 146 + i * 144], rad: 4 }));
  k.plate(f, [c - 82, v0, c + 82, v1], d - 1.4, d, m.inner, [...slots, ...win]);
  for (const s of [-1, 1]) k.box(f, [c + s * 82 - 0.7, v0, c + s * 82 + 0.7, v1], d - 1.4, d + 7, m.inner);
}

/** The front, the roof, the floor and the sides of either size, for the Air or the TG. */
export const shell = (b: Shell, tg: boolean): Pick<CaseStyle, 'front' | 'top' | 'bottom' | 'sides'> => {
  const { D, W, LID, FLOOR, DESK, BACK, FRONT } = b;
  return {
    front(k, _L, o) {
      const { m } = k;
      const ink = o.white ? '#26282c' : '#e4e6ea';
      // The front piece: its rim slants back along the top, and it is notched out between the feet.
      k.plate(k.slope([D - b.nose[0], 0.4], [D, b.nose[1]]), [0.4, 0, W - 0.4, Math.hypot(b.nose[0], b.nose[1] - 0.4)], -1.6, 0, m.shell);
      const [n0, n1, ny] = b.mesh.notch;
      const rim: Pt[] = [[0.4, b.nose[1]], [W - 0.4, b.nose[1]], [W - 0.4, DESK - 4], [W - 4, DESK - 1], [n1, DESK - 1], [n1 - 5, ny], [n0 + 5, ny], [n0, DESK - 1], [4, DESK - 1], [0.4, DESK - 4]];
      const { p: q, cut, r: field, gap } = b.mesh;
      const strap: Rect = [q[2] + 2.4, b.nose[1] + 0.6, W - 0.6, ny - 1];
      if (!tg) {
        // The mesh panel lies in it, its lower corner on the glass side cut off slantwise.
        const p: Pt[] = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [cut[0], q[3]], [q[0], cut[1]]];
        const [r0, r1, r2, r3] = field;
        const [g0, g1, gy] = gap;
        const r: Pt[] = [[r0, r1], [r2, r1], [r2, r3], [g1, r3], [g1, gy + 11], [g1 - 9, gy], [g0 + 9, gy], [g0, gy + 11], [g0, r3], [r0, r3]];
        k.plate('front', rim, -2, -0.4, m.shell, [{ pts: p }]);
        k.plate('front', p.map(([u, v]): Pt => [u + (u < 100 ? 0.7 : -0.7), v + (v < 100 ? 0.7 : -0.7)]), -1.8, 0, m.shell, [{ pts: r }]);
        k.mesh('front', r, -1, { ...SLOTS, at: [r0, r1] }, [], 0);
        k.mesh('front', [r0 - 6, r1 - 13, r2 + 7, r3 + 8], -12, FINE, [], 0, m.dark);
        doubleT(k, 'front', 115.5, r3, 8.4, 0.05, k.paint(ink, { roughness: 0.4 }));
        k.text('front', 'thermaltake', 147, r3 + 0.6, 5.1, 0.05, { weight: 500, spacing: 0, color: ink });
        line(k, 'front', [[q[2] + 5, b.nose[1] + 1], [W - 2, 46]], -0.4, 0.8, false);
      } else {
        // The TG: four faces falling back to a panel of long slots, and a sheet of glass standing in front of it.
        const [a, t, c, e] = b.glass.a;
        const [a1, t1, c1, e1] = b.glass.b;
        const deep = 26;
        k.plate('front', rim, -2, -0.4, m.shell, [{ r: [a, t, c, e] }]);
        const w = Math.hypot(deep, a1 - a);
        k.plate(k.corner([D, a], [D - deep, a1]), [[0, t], [w, t1], [w, e1], [0, e]], -1.4, 0, m.shell);
        const w2 = Math.hypot(deep, c - c1);
        k.plate(k.corner([D - deep, c1], [D, c]), [[0, t1], [w2, t], [w2, e], [0, e1]], -1.4, 0, m.shell);
        const up = Math.hypot(deep, t1 - t);
        k.plate(k.slope([D - deep, t1], [D, t]), [[a1, 0], [c1, 0], [c, up], [a, up]], -1.4, 0, m.shell);
        const down = Math.hypot(deep, e - e1);
        k.plate(k.slope([D, e], [D - deep, e1]), [[a, 0], [c, 0], [c1, down], [a1, down]], -1.4, 0, m.shell);
        const { r, g } = b.glass;
        k.plate('front', [a1 + 0.6, t1 + 0.6, c1 - 0.6, e1 - 0.6], -deep + 0.4, -deep + 2, m.shell, [{ r }], 3);
        k.mesh('front', r, -deep + 1.2, { k: 'pill', p: 41.6, q: 63, open: 0.72, at: [r[0], r[1]] }, [], 0);
        k.mesh('front', [a1 + 4, t1 + 4, c1 - 4, e1 - 4], -deep - 1, FINE, [], 0, m.dark);
        glassPanel(k, 'front', g, -4.4, -0.4, [1.4, 22, 1.4, 23], 1, o.white ? m.shell : m.frit);
        for (const v of [t1 + 16, e1 - 20]) for (const u of [g[0] + 20, g[2] - 20]) k.disc('front', u, v, 5, -deep + 2, -5, m.shell);
        doubleT(k, 'front', 115.5, g[3] - 11, 8.4, -0.35, k.paint(ink, { roughness: 0.4 }));
        k.text('front', 'thermaltake', 147, g[3] - 10.4, 5.1, -0.35, { weight: 500, spacing: 0, color: ink });
      }
      line(k, 'front', box(strap), -0.4, 0.6);
      // The steel behind it, open round the fans.
      k.plate('front', [2, LID, W - 2, FLOOR], FRONT - D - 1.6, FRONT - D, m.shell, [{ r: [field[0] - 1, 56, field[2] + 1, 512], rad: 4 }]);
    },
    top(k, _L, o) {
      const { m } = k;
      // The lid, slanted at the back, its slots, and the groove along it on the glass side.
      const [g0, g1, gs, gd] = b.groove;
      const { x, z: z0, n, rows } = b.roof;
      const r: Rect = [x - 4, z0 - 6, x + n * 22.95 + 3, z0 + rows * 8.86 + 1.9];
      const back = BACK + b.rear[0];
      const face: Pt[] = [[back, 0.4], [FRONT, 0.4], [FRONT, W - 0.4], [g1, W - 0.4], [g1 - 3, W - 9], [g0 + 3, W - 9], [g0, W - 0.4], [back, W - 0.4]];
      k.plate('top', face, -1.8, 0, m.shell, [{ r }]);
      k.slotted('top', r, 0, m.shell, slotField(x, z0, n, rows, { row: 8.86, h: 3.1, len: 20.4 }));
      k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -3.6, FINE, [], 0, m.dark);
      k.box('top', [FRONT + 0.6, 0.4, D - b.nose[0], W - 0.4], -1.8, 0, m.shell);
      k.plate(k.slope([BACK + 2.2, b.rear[1]], [back, 0]), [0.4, 0, W - 0.4, Math.hypot(b.rear[0] - 2.2, b.rear[1])], -1.6, 0, m.shell);
      // Ports in a row along the far side, the power button nearest the front.
      const { z, reset, at, led, power } = b.ports;
      k.disc('top', reset, z, 3.4, 0, 0.1, m.dark);
      k.disc('top', reset, z, 2.8, 0.1, 0.8, m.shell);
      ports(k, 'top', 'u', z, at, 0.05, true);
      k.disc('top', led, z, 0.9, 0, 0.3, m.logo);
      const [px, pz] = [0, 1].map((i) => power.reduce((n, q) => n + q[i]!, 0) / power.length);
      k.plate('top', power, 0, 0.14, m.dark);
      k.plate('top', power.map(([x, y]): Pt => [px! + (x - px!) * 0.95, pz! + (y - pz!) * 0.95]), 0.14, 1, m.shell);
      const small = { turn: Math.PI, color: o.white ? '#2a2c30' : '#d9dbde' };
      k.text('top', 'R', reset, z + 10.4, 3, 0.05, small);
      for (const [t, x] of at) if (t !== 'jack') k.text('top', t === 'c' ? 'TYPE-C' : 'USB3.0', x, z + 10.4, 2, 0.05, small);
      // Its walls. On the glass side the groove has a strip of mesh in it.
      const side: Pt[] = [[BACK, LID - 0.3], [BACK + 2.2, b.rear[1]], [back, 0.6], [g0, 0.6], [g0 + gs, gd], [g1 - gs, gd], [g1, 0.6], [FRONT, 0.6], [FRONT, LID - 0.3]];
      k.plate('side', side, -1.6, 0, m.shell);
      k.box('side', [g0 + 2, 1.8, g1 - 2, gd + 1.4], -10.4, -9, m.dark);
      k.mesh('side', [g0 + gs + 4, 4, g1 - gs - 4, gd - 1.6], -8.8, { k: 'slot', p: 9, q: 4.4, open: 0.5 }, [], 0);
      k.box('top', [g0 + gs - 2, W - 9, g1 - gs + 2, W - 0.4], -gd - 1.4, -gd, m.shell);
      k.plate('far', [[D - FRONT, 0.6], [D - back, 0.6], [D - BACK - 2.2, b.rear[1]], [D - BACK, LID - 0.3], [D - FRONT, LID - 0.3]], -1.6, 0, m.shell);
      // A grip in its rear edge, over the panel that lifts out.
      const v = b.rear[1];
      k.plate('back', [[0.6, v], [W - 0.6, v], [W - 0.6, LID - 0.4], [226, LID - 0.4], [215, v + 5], [115, v + 5], [104, LID - 0.4], [0.6, LID - 0.4]], -BACK - 3.4, -BACK - 1.8, m.shell);
      k.mesh('back', [108, 16, 224, LID], -16, HEX, [], 0, m.dark);
    },
    bottom(k) {
      const { m } = k;
      const f = b.filter;
      const half = (f[2] - f[0]) / 2;
      const vents = [0, half].map((x): Rect => [f[0] + x + 8, f[1] + 12, f[0] + x + half - 6, f[1] + 150]);
      k.plate('bottom', [BACK + 0.6, 0.6, FRONT - 0.6, W - 0.6], -1.6, 0, m.shell, vents.map((r) => ({ r, rad: 3 })));
      for (const r of vents) k.mesh('bottom', r, -0.8, HEX, [], 3, m.shell);
      // One long filter, pulled out on the glass side by its handle.
      const w = (f[2] - f[0]) / 6;
      k.plate('bottom', f, 0, 4.4, m.dark, Array.from({ length: 12 }, (_, i): Hole => ({ r: [f[0] + 3 + (i % 6) * w, i < 6 ? f[1] + 4 : f[1] + 108, f[0] - 3 + ((i % 6) + 1) * w, i < 6 ? f[1] + 102 : f[3] - 14], rad: 1.5 })), 3);
      k.mesh('bottom', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], 2, FINE, [], 0, m.dark);
      const [h0, h1] = b.handle;
      k.loft('bottom', [[h0, W - 10], [h1, W - 10], [h1, W - 0.6], [h0, W - 0.6]], [[h0 + 6, W - 7], [h1 - 6, W - 7], [h1 - 6, W - 0.6], [h0 + 6, W - 0.6]], 0, 13, m.shell);
      // A skirt across each end, its feet at the corners, all cut off slantwise.
      const h = DESK - FLOOR;
      for (const { a, b: e, c, z } of b.feet) {
        k.loft('bottom', [[a[0], 0.6], [a[1], 0.6], [a[1], W - 0.6], [a[0], W - 0.6]], [[e[0], 1.6], [e[1], 1.6], [e[1], W - 1.6], [e[0], W - 1.6]], 0, b.skirt, m.shell);
        for (const [z0, z1] of [[1.6, z], [W - z, W - 1.6]] as Pt[]) {
          k.loft('bottom', [[e[0], z0], [e[1], z0], [e[1], z1], [e[0], z1]], [[c[0], z0 + 1], [c[1], z0 + 1], [c[1], z1 - 5], [c[0], z1 - 5]], b.skirt, h - 1.6, m.shell);
          k.plate('bottom', [c[0] + 3, z0 + 8, Math.min(c[1] - 3, c[0] + 24), z1 - 12], h - 1.6, h, m.rubber, [], 3);
        }
      }
    },
    sides(k, _L, o) {
      const { m } = k;
      const edge = o.white ? m.shell : m.frit;
      const [s0, s1] = b.panel;
      if (!o.open) glassPanel(k, 'side', [s0, LID + 0.4, s1, FLOOR - 0.8], -4, 0, [13, 17, 16, 14], 0.8, edge);
      // The front piece's sides; the Air's has a groove down it where the mesh panel is pulled out.
      const [gx, y0, y1, ys] = b.grip;
      const nose = (cut: boolean): Pt[] => [[FRONT + 0.6, 0.6], [D - b.nose[0], 0.6], [D - 0.2, b.nose[1]], ...(cut ? ([[D - 0.2, y0], [gx, y0 + ys], [gx, y1 - ys], [D - 0.2, y1]] as Pt[]) : []), [D - 0.2, DESK - 13], [D - 5.6, DESK - 3], [FRONT + 0.6, DESK - 1.6]];
      k.plate('side', nose(!tg), -1.6, 0, m.shell);
      if (!tg) k.box('side', [gx - 1, y0 + 2, D - 2.4, y1 - 2], -8.4, -7, m.dark);
      if (!tg) k.mesh('side', [gx + 3, y0 + ys + 5, D - 3, y1 - ys - 4], -6.8, { ...SLOTS, p: 9 }, [], 0);
      k.plate('far', nose(false).map(([x, y]): Pt => [D - x, y]).reverse(), -1.6, 0, m.shell);
      // The far panel: a tall field of slots for the fans beside the motherboard, and one for the power supply.
      k.plate('far', [D - s1, LID + 0.4, D - s0, FLOOR - 0.8], -1.6, 0, m.shell, b.vents.map((r) => ({ r })));
      for (const r of b.vents) k.mesh('far', r, -0.8, { ...SLOTS, at: [r[0], r[1]] });
      for (const [x0, x1] of [[BACK, s0 - 0.6], [s1 + 0.6, FRONT]] as Pt[]) {
        k.box('side', [x0, LID, x1, FLOOR], -1.6, 0, m.shell);
        k.box('far', [D - x1, LID, D - x0, FLOOR], -1.6, 0, m.shell);
      }
      // The panels' grips at the back, up at the corners.
      for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [0.4, 35.6, s0 - 0.6, 84.6] : [D - s0 + 0.6, 35.6, D - 0.4, 84.6], -9, 0.4, m.shell, [], 1.5);
      // The steel box behind the glass: a rail along the top and the foot, and a post at each end with its catches.
      const d = -STEEL;
      k.plate('side', [s0 + 1, LID, s1 - 1, 50.2], d - 1.4, d, m.inner);
      k.plate('side', [s0 + 1, 515, s1 - 1, FLOOR - 1.6], d - 1.4, d, m.inner);
      for (const [x0, x1] of [[s0 + 1, s0 + 14.7], [s1 - 14.7, s1 - 1]] as Pt[]) {
        const x = (x0 + x1) / 2;
        const pins = [99.7, 171.4, 242.4, 322.6, 394, 465];
        k.plate('side', [x0, 50.2, x1, 515], d - 1.4, d, m.inner, [{ r: [x - 3, 73, x + 3, 91], rad: 0.6 }, { r: [x - 3, 295.6, x + 3, 314], rad: 0.6 }]);
        for (const y of pins) k.disc('side', x, y, 5, d, d + 0.6, m.dark, 3.4);
        k.plate('side', [x0 + 1, 110, x1 - 1, 163], d, d + 1, m.shell, [], 1.5);
        k.box('side', [x - 3, 115, x + 3, 131.6], d + 1, d + 1.1, m.dark);
        k.box('side', [x - 3, 138, x + 3, 160], d + 1, d + 1.1, m.dark);
        for (const y of [62.9, 282.7, 502.4]) screw(k, 'side', x, y, d);
      }
      for (const x of [s0 + 7.8, s0 + 15.6, s1 - 15.6, s1 - 7.8]) for (const y of [43, 522.6]) screw(k, 'side', x, y, d);
    },
  };
};

const { D, W, LID, FLOOR, BACK } = C750;

const c750 = (tg: boolean): CaseStyle => ({
  front1: C750.DESK,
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
  ...shell(C750, tg),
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
    bracket(k, 'front', 526 - D, MID, W);
    bracket(k, 'back', -43, MID, W);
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
