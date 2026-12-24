/**
 * Fractal Design's Ridge (PCIe 4.0), a slim Mini-ITX case on a foot, 95 mm wide: the graphics card stands on its edge in
 * a chamber over the motherboard, which hangs upside down facing the perforated side. Read from Fractal's straight-on
 * photos of every side, with and without its panels, and the scale drawings in its manual; see docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { fractalMark } from './caseTerra';

type Pt = [number, number];
const D = 374;
const W = 110;
const H = 395;
/** The body stands in from the foot's edges by this much at the back and front, and on both sides. */
const X0 = 9.5;
const Z0 = 7.5;
const X1 = X0 + 355;
/** The body's underside, where the front frame starts, and the shell's corners. */
const FLOOR = 375;
const FRAME = X1 - 6;
const R = 12.5;
/** The side panels lie between the folded edges of the roof and the floor. */
const [SILL, FOOT] = [11.2, 363.6];
/** The graphics card's back, from the solid side. */
const CARD = 93;
/** Round holes, 3 mm wide, in a square grid of 5 mm; `at` is a point between four of them. */
const dots = (at: Pt): Pattern => ({ k: 'dots', p: 5, open: Math.PI * 0.09, at });

/** A place in the photo of the bare case without its solid panel, as the motherboard reads (turned over): from the back, and up from the desk. */
const px = (x: number, y: number): Pt => [(x - 40) / 4.99 + X0, H - (y - 15) / 4.99];
const box = (x0: number, y0: number, x1: number, y1: number): Rect => [px(x0, y1)[0], px(x0, y1)[1], px(x1, y0)[0], px(x1, y0)[1]];

export const RIDGE_TRAY: TrayDetails = {
  open: [
    // The two side fans blow through here, past the ears they are screwed to.
    {
      pts: [
        [190, 318], [400, 318], [413, 300], [413, 205], [425, 190], [655, 190], [668, 205], [668, 300], [682, 318], [1185, 318], [1198, 300], [1198, 205], [1212, 190], [1440, 190], [1452, 205], [1452, 300], [1465, 318], [1640, 318],
        [1640, 757], [1465, 757], [1452, 775], [1452, 865], [1440, 877], [1212, 877], [1198, 865], [1198, 775], [1185, 757], [190, 757],
      ].map(([x, y]) => px(x!, y!)),
    },
    { pts: [[222, 950], [845, 950], [845, 985], [860, 1000], [917, 1000], [917, 1628], [905, 1640], [845, 1652], [845, 1690], [335, 1690], [335, 1652], [320, 1640], [170, 1640], [170, 1010], [205, 1000], [222, 985]].map(([x, y]) => px(x!, y!)) },
    { pts: [[1064, 935], [1150, 935], [1150, 980], [1165, 990], [1165, 1597], [1117, 1597], [1117, 1710], [1064, 1710]].map(([x, y]) => px(x!, y!)) },
  ],
  cuts: [
    { r: box(425, 805, 657, 846), rad: 4 },
    { r: box(1002, 992, 1018, 1105), rad: 1 },
    { r: box(1002, 1541, 1018, 1655), rad: 1 },
    { r: box(1266, 1605, 1523, 1640), rad: 1.5 },
  ],
};

/** The slots in the back panel, as seen from behind: across from the body's edge, and down. */
const vents: Rect[] = [
  ...[11.3, 16.3, 21.4, 26.4].flatMap((v): Rect[] => [[12.1, v, 46.5, v + 3], [49.8, v, 82.7, v + 3]]),
  ...Array.from({ length: 27 }, (_, i): Rect => [70.6, 31.4 + i * 5.04, 82.7, 34.4 + i * 5.04]),
  ...Array.from({ length: 26 }, (_, i): Rect => [12.1, 184.2 + i * 5.04, 27, 187.2 + i * 5.04]),
];
/** The same places as the motherboard reads, turned over. */
const over = ([a, b, c, d]: Rect): Rect => [W - Z0 - c, H - d, W - Z0 - a, H - b];
/** A quarter of the way round a corner, in 6 steps. */
const bow = (x: number, y: number, r: number, from: number): Pt[] => Array.from({ length: 7 }, (_, i): Pt => [x + r * Math.cos(from + (i * Math.PI) / 12), y + r * Math.sin(from + (i * Math.PI) / 12)]);
const rounded = ([a, b, c, d]: Rect, r: number): Pt[] => [...bow(a + r, b + r, r, Math.PI), ...bow(c - r, b + r, r, -Math.PI / 2), ...bow(c - r, d - r, r, 0), ...bow(a + r, d - r, r, Math.PI / 2)];

/** The roof and the floor: a sheet bent down along both sides, perforated in between. */
function shell(k: CaseKit, f: 'top' | 'bottom', field: Rect) {
  const { m } = k;
  const [a, b] = [Z0 + R, W - Z0 - R];
  k.plate(f, [X0, a, FRAME, b], -1.4, 0, m.shell, [{ r: field }]);
  k.mesh(f, field, -0.7, dots([field[0], field[1]]));
  // The bent edges, from inside as well.
  const y = (d: number) => (f === 'top' ? d : FLOOR - d);
  const steps = Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 16);
  for (const near of [true, false]) {
    const at = (q: number, r: number): Pt => [near ? b + r * Math.sin(q) : a - r * Math.sin(q), y(R - r * Math.cos(q))];
    const rows = (r: number) => steps.map((q) => [X0, FRAME].map((x): [number, number, number] => [x, at(q, r)[1], at(q, r)[0]]));
    const flip = near === (f === 'top');
    const turn = (rs: [number, number, number][][], back: boolean) => (back ? rs.map((r) => [...r].reverse()) : rs);
    k.skin(turn(rows(R), !flip), m.shell);
    k.skin(turn(rows(R - 1.4), flip), m.shell);
  }
}

export const RIDGE: CaseStyle = {
  front1: FRAME,
  // Black inside and at the back, whichever colour the shell is.
  inner: '#1c1d20',
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: rounded([Z0 + 1.5, H - FLOOR + 1.5, W - Z0 - 1.5, H - 1.5], R - 1.5),
    cuts: [
      ...vents.map((r): Hole => ({ r: over(r), rad: 1.45 })),
      // Over the card's bracket, and the slots.
      { r: over([6.2, 34.7, 68, 57]) },
      { r: over([12.5, 63.7, 67.8, 164.8]) },
      { r: over([57.8, 365.4, 65, 368.4]), rad: 1 },
      ...[13.1, 33.5, 53.7].flatMap((u): Hole[] => [0, 13.4].map((q) => ({ r: over([u + q, 171.8, u + q + 1.4, 175]) }))),
    ],
  },
  tray: {
    outline: [
      [182, 145], [1650, 145], [1650, 935], [1690, 965], [1690, 1712], [1190, 1712], [1190, 1748], [100, 1748], [100, 965], [148, 860], [150, 770], [182, 757],
    ].map(([x, y]) => px(x!, y!)),
  },
  front(k, _L, o) {
    const { m } = k;
    const [a, b] = [FRAME - D, X1 - D];
    k.plate('front', [Z0, 0, W - Z0, FLOOR], a, b, m.shell, [{ r: [Z0 + 8.7, 9, W - Z0 - 8.7, 343.8], rad: 6.5 }], R);
    // Woven fabric, set 2 mm into the frame.
    const cloth = k.paint(o.white ? '#a3a5a6' : '#2c2d30', { roughness: 0.95 });
    k.plate('front', [Z0 + 8, 8.4, W - Z0 - 8, 344.4], a - 0.5, b - 2.4, m.rubber, [], 6.5);
    k.mesh('front', [Z0 + 8.7, 9, W - Z0 - 8.7, 343.8], b - 2, { k: 'square', p: 1.1, open: 0.3 }, [], 6.5, cloth);
    ports(k, 'front', 'u', 359.3, [['c', 22.1], ['usb', 38.3], ['usb', 71.7], ['jack', 89]], b);
    k.disc('front', 55, 359.3, 6.7, b, b + 0.15, m.dark);
    k.disc('front', 55, 359.3, 6.3, b, b + 0.7, m.shell);
  },
  top(k) {
    shell(k, 'top', [31.6, 27.5, 336.6, 82.5]);
  },
  bottom(k) {
    const { m } = k;
    shell(k, 'bottom', [211.6, 27.5, 336.6, 82.5]);
    // The foot, on two brackets.
    for (const x of [86, 300]) {
      k.box('bottom', [x - 1, 24, x + 1, W - 24], 0, 8, m.inner);
      k.box('bottom', [x - 14, 24, x, W - 24], 0, 1.4, m.inner);
      for (const z of [38, W - 38]) k.disc('bottom', x - 7, z, 3, 1.4, 3, m.metal);
    }
    k.plate('bottom', [0.5, 0.5, D - 0.5, W - 0.5], 8, 18.6, m.shell, [], 5);
    fractalMark(k, 'bottom', D - 14, 12, 8, 18.7, k.shade(-0.3));
    for (const x of [18, D - 58]) for (const z of [10, W - 26]) k.plate('bottom', [x, z, x + 40, z + 16], 18.6, 20, m.rubber, [], 3);
  },
  sides(k, L, { open }) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const r = (x0: number, y0: number, x1: number, y1: number): Rect => (f === 'side' ? [x0, y0, x1, y1] : [D - x1, y0, D - x0, y1]);
      const u = (x: number) => (f === 'side' ? x : D - x);
      const d = -Z0;
      if (!open) {
        // 61 holes across; 28 rows by the fans on one side, 23 by the card and 29 by the motherboard on the other.
        const fields = (f === 'side' ? [[37.8, 177.8]] : [[37.8, 152.8], [193.1, 338.1]]).map(([a, b]) => r(31.6, a!, 336.6, b!));
        k.plate(f, r(X0, SILL + 0.4, FRAME, FOOT - 0.4), d - 1.4, d, m.shell, fields.map((q): Hole => ({ r: q })));
        for (const q of fields) k.mesh(f, q, d - 0.7, dots([q[0], q[1]]));
        if (f === 'side') fractalMark(k, f, 31.5, 316.5, 22, d, k.shade(-0.25));
      }
      // The frame behind the panel: a rail over and under, an upright at both ends, and the clips the panel hangs on.
      const e = d - 2.6;
      k.box(f, r(k.rx, SILL, FRAME, 26.2), e - 1.2, e, m.inner);
      k.box(f, r(k.rx, 346.7, FRAME, FOOT), e - 1.2, e, m.inner);
      k.box(f, r(k.rx, 26.2, 29, 346.7), e - 1.2, e, m.inner);
      k.box(f, r(341, 26.2, FRAME, 346.7), e - 1.2, e, m.inner);
      for (const y of [18, 354.4]) {
        for (const x of [143.6, 225.6]) {
          k.plate(f, r(x - 7, y - 5.5, x + 7, y + 5.5), e, e + 1, m.inner, [], 1);
          screw(k, f, u(x), y, e + 1);
        }
        k.plate(f, r(47, y - 3.5, 70, y + 3.5), e, e + 0.8, m.rubber, [], 0.8);
        k.box(f, r(55.5, y - 3.4, 61, y + 3.4), e + 0.8, e + 2, m.metal);
      }
      for (const [x, y] of [[26, 21.5], [26, 29.5], [349.8, 21.5], [349.8, 29.5], [26, 344], [26, 352], [350.5, 344], [350.5, 352]] as Pt[]) screw(k, f, u(x), y, e);
    }
    // The slot covers, those a graphics card leaves; the first is nearest the perforated panel.
    [[12.7, 30.1, 20.1], [30.5, 50.5, 40.4], [50.9, 67.6, 60.6]].forEach(([a, b, c], i) => {
      if (L.taken && i >= L.taken[0] && i <= L.taken[1]) return;
      k.plate('back', [a! + Z0, 63.9, b! + Z0, 164.6], -1.2, -0.1, m.inner, Array.from({ length: 17 }, (_, j): Hole => ({ r: [c! - 5.5 + Z0, 69.8 + j * 5.04, c! + 5.5 + Z0, 72.8 + j * 5.04], rad: 1.45 })));
      k.plate('back', [c! - 7.3 + Z0, 66.2, c! + 7.3 + Z0, 157], -0.1, 0.4, m.inner, [{ r: [c! - 6.5 + Z0, 67, c! + 6.5 + Z0, 156.2], rad: 3 }], 3.5);
    });
    // The shelf they are screwed to stands out of the back, with its three thumbscrews.
    k.box('back', [6.4 + Z0, 55.2, 67.8 + Z0, 56.6], -2, 11, m.inner);
    k.box('back', [62.6 + Z0, 40, 64 + Z0, 55.2], -2, 6, m.inner);
    const n = X0 + 9 - k.rx;
    for (const z of [10.6, 30.9, 51.3]) {
      k.disc('top', n + 3.6, z + Z0, 4.4, -53.6, -46, m.inner);
      k.disc('top', n + 3.6, z + Z0, 1.6, -60, -46, m.metal);
    }
    // The thumbscrews that hold the panels, a pressed line round the sockets, and the power socket.
    for (const z of [8, 87]) (k.disc('back', z + Z0, 190.3, 4.4, 0, 5, m.inner), k.disc('back', z + Z0, 190.3, 3, 5, 5.1, m.dark));
    const bend: Pt[] = [[31, 326], [31, 192], [33, 188], [37, 186], [81, 186], [81, 191.4], [39, 191.4], [37, 193], [37, 326]];
    k.plate('back', bend.map(([a, b]): Pt => [a + Z0, b]), 0, 0.6, m.inner);
    fractalMark(k, 'back', 17 + Z0, 314.5, 9.5, 0, '#0d0d0f');
    const plug: Pt[] = [[18, 327.6], [28, 327.6], [37.5, 338], [37.5, 373], [14, 373], [7.9, 367], [7.9, 338]];
    const socket: Pt[] = [[13.5, 338.9], [27.3, 338.9], [33.3, 344.9], [33.3, 360.8], [27.3, 366.8], [13.5, 366.8]];
    k.plate('back', plug.map(([a, b]): Pt => [a + Z0, b]), 0, 1.8, m.rubber, [{ pts: socket.map(([a, b]): Pt => [a + Z0, b]) }]);
    k.box('back', [13.5 + Z0, 338.9, 33.3 + Z0, 366.8], -14, -12, m.dark);
    for (const [a, b] of [[25.4, 352.8], [20.5, 345.4], [20.5, 360.2]] as Pt[]) k.box('back', [a - 2.2 + Z0, b - 0.7, a + 2.2 + Z0, b + 0.7], -12, 0, m.metal);
    for (const [a, b] of [[22.5, 332], [33.3, 370]] as Pt[]) screw(k, 'back', a + Z0, b, 1.8);
  },
  inside(k) {
    const { m } = k;
    // The bar across the middle, with Fractal's name pressed into it.
    const bar = -Z0 - 5.5;
    const far = (x0: number, y0: number, x1: number, y1: number): Rect => [D - x1, y0, D - x0, y1];
    k.plate('far', far(23, 156, 349, 180.4), bar - 1.4, bar, m.inner, [], 2);
    k.box('far', far(41, 150.4, 322, 157), bar - 1.4, bar, m.inner);
    k.box('far', far(41, 150.4, 322, 151.6), bar - 14, bar - 1.4, m.inner);
    k.plate('far', far(38.6, 157.5, 322, 174), bar, bar + 0.6, m.inner, [], 3);
    k.text('far', 'Fractal', D - 105, 166, 6.4, bar + 0.65, { weight: 600, spacing: 0, color: '#33343a' });
    fractalMark(k, 'far', D - 131.5, 162, 7.6, bar + 0.6, '#33343a');
    for (const [x, y] of [[342.5, 157], [342.5, 174.6], [28.5, 171.4]] as Pt[]) screw(k, 'far', D - x, y, bar);
    // The riser is a board: a plug in the motherboard's slot, up to the slot the graphics card stands in.
    const card = CARD - k.trayZ;
    k.plate('tray', [59, 199.5, 151, 210.5], 19.5, 29, m.rubber, [], 1);
    k.box('tray', [55, 210.5, 158, 243], 23, 24.6, m.dark);
    k.box('tray', [44, 243, 330, 244.6], 23, card + 3, m.inner);
    k.plate('tray', [60, 244.6, 163, 256], card - 6, card + 3, m.rubber);
    // The bracket for an SFX power supply, its sockets facing the floor, and its lead from the socket at the back.
    const [p, q] = [14.5, 78];
    k.plate('bottom', [209.5, p - 1, 337, q + 6], 341.4 - FLOOR, 342.8 - FLOOR, m.inner, [{ r: [217, p + 6, 331, q - 6], rad: 2 }]);
    k.box('tray', [209.5, H - 341.4, 210.7, H - 312], W - q - 6 - k.trayZ, W - p - k.trayZ, m.inner);
    k.box('tray', [335.8, H - 341.4, 337, H - 312], W - q - 6 - k.trayZ, W - p - k.trayZ, m.inner);
    const z = W - 31 - k.trayZ;
    k.box('tray', [k.rx + 2, 32, 48, 52], z - 11, z + 11, m.rubber);
    k.box('tray', [48, 38, 62, 48], z - 6.5, z + 6.5, m.rubber);
    k.box('tray', [62, 39.5, 290, 46.5], z - 3.6, z + 3.6, m.rubber);
    k.box('tray', [290, 36, 318, 52], z - 9, z + 9, m.rubber);
    // The clips for four 2.5 inch drives, two on this wall and two behind the front.
    for (const x of [245, 317.4]) for (const y of [198.4, 255.9, 266.3, 323.6]) {
      const v = H - y;
      k.disc('tray', x, v, 5.4, 0, 1.6, m.rubber);
      k.box('tray', [x - 6.5, v - 1.6, x + 6.5, v + 1.6], 1.6, 3, m.rubber);
    }
    // The frame's front, open in two fields of rounded squares.
    const f0 = FRAME - D - 7;
    const fields: Rect[] = [[36, 40, 74, 146], [36, 192, 74, 306]];
    k.plate('front', [Z0 + 4, 12, W - Z0 - 4, 362], f0, f0 + 1.2, m.inner, fields.flatMap(([a, b, c, d]): Hole[] =>
      Array.from({ length: Math.floor((d - b) / 7.6) }, (_, i) => i).flatMap((i) => Array.from({ length: Math.round((c - a) / 7.6) }, (_, j): Hole => ({ r: [a + j * 7.6 + 0.8, b + i * 7.6 + 0.8, a + j * 7.6 + 6.8, b + i * 7.6 + 6.8], rad: 2 }))),
    ));
    k.plate('front', [30, 351, 80, 366], f0 + 1.2, FRAME - D - 1, m.dark, [], 1);
  },
};

function screw(k: CaseKit, f: 'front' | 'back' | 'side' | 'far', u: number, v: number, d: number) {
  k.disc(f, u, v, 2.9, d, d + 1, k.m.inner, 2.5);
  k.disc(f, u, v, 1.2, d + 1, d + 1.1, k.m.dark);
}
