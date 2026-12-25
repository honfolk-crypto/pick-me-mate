/**
 * Thermaltake's View 200 Plus TG ARGB: a glass front on a frame of short slots, with a slanting corner of the case's own
 * colour at its top and its foot. Read off Thermaltake's straight-on pictures of all four upright faces, the motherboard's
 * screws setting the scale. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The body: its back, where the front piece starts, and its underside. */
const BACK = 10;
const FRONT = 356;
const FLOOR = 446.9;
/** Where the glass side stops over the solid base. */
const BASE = 354;
const HEX: Pattern = { k: 'hex', p: 6, open: 0.62 };

export const VIEW_200_TRAY: TrayDetails = {
  cuts: [
    { r: [38.3, 12.4, 78.6, 29.4], rad: 1.5 },
    { r: [129.4, 12.4, 169.7, 29.4], rad: 1.5 },
    { r: [44.5, 58.9, 202.2, 199.9], rad: 5 },
    { r: [57.3, 283.2, 97.2, 302.2], rad: 2 },
    { r: [146.4, 283.2, 185.9, 302.2], rad: 2 },
    { r: [285.9, 83.7, 304.1, 146.5], rad: 1 },
    { r: [285.9, 238.7, 304.1, 301.4], rad: 1 },
    { r: [296.4, 30.6, 349.1, 33.3], rad: 0.5 },
  ],
  tiesU: [[120.1, 43.8, 17], [235.2, 43.8, 17], [113.1, 332.1, 17], [273.1, 332.1, 17]],
  tiesV: [[291.4, 66.6, 13], [291.4, 192.6, 13], [291.4, 317.7, 13], [23.6, 191.0, 13], [23.6, 315.0, 13]],
  press: [[296.4, 36.4, 348.3, 342.5], [70.1, 210.0, 83.3, 222.4], [159.2, 210.0, 172.4, 222.4]],
  hooks: [[49.2, 320.4], [105.7, 320.4], [136.7, 320.4], [194.9, 320.4]],
  taps: [[76.7, 216.2], [165.4, 216.2], [33.7, 317.0], [250.3, 284.0], [250.3, 330.9], [178.6, 272.8], [205.3, 12.4], [284.4, 12.4], [192.2, 13.1], [192.2, 24.4], [320.0, 13.1], [319.2, 24.8]],
};

export const VIEW_200: CaseStyle = {
  front1: FRONT,
  trayEnd: 354,
  back: {
    slots: 7,
    slotW: 105,
    vent: HEX,
    ventPts: [[97.5, 35.8], [177.2, 35.8], [177.2, 69.3], [193.4, 69.3], [193.4, 137.0], [177.2, 137.0], [177.2, 169.9], [97.5, 169.9], [97.5, 137.0], [81.9, 137.0], [81.9, 69.3], [97.5, 69.3]],
    covers: { k: 'round', p: 3.7, open: 0.42 },
    areas: [],
    cuts: [85, 190.4].flatMap((z) => [[39.5, 62.5], [144.5, 168]].map(([a, b]): Hole => ({ r: [z - 2.6, a!, z + 2.6, b!], rad: 2.6 }))),
  },
  tray: {},
  shroud: {
    top: [
      { r: [18, 48, 272, 186], p: { k: 'round', p: 4.6, open: 0.42 }, rad: 2 },
      { r: [54.6, 28, 109.6, 38], rad: 2 },
      { r: [166.6, 28, 221.2, 38], rad: 2 },
      { r: [290, 34, 312, 186], pts: [[290, 34], [312, 34], [312, 186], [302, 186]] },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel behind the front, with slots for the fans' screws either side of one tall opening.
    const slots: Hole[] = [38, 48, W - 48, W - 38].flatMap((u) => [44, 164, 284].map((y): Hole => ({ r: [u - 2.2, y, u + 2.2, y + 106], rad: 2.2 })));
    k.plate('front', [2, 14, W - 2, FLOOR - 1], FRONT - 1.5 - D, FRONT - D, m.shell, [{ r: [55, 40, W - 55, 408], rad: 6 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The frame that holds the glass off the steel, open down both sides through rows of short slots.
    const wall = D - 4.6;
    const comb = (y0: number, y1: number): Hole[] => Array.from({ length: Math.floor((y1 - y0) / 7.5) + 1 }, (_, i): Hole => ({ r: [365.4, y0 + i * 7.5, 384.6, y0 + 3 + i * 7.5] }));
    k.plate('side', [FRONT, 0.8, wall, BASE], -3, -1.4, m.shell, comb(12.6, 345));
    k.plate('side', [[FRONT, BASE], [D - 3, BASE], [D - 3, FLOOR - 2], [FRONT, FLOOR]], -3, 0, m.shell);
    const flip = (h: Hole): Hole => ('r' in h ? { r: [D - h.r[2], h.r[1], D - h.r[0], h.r[3]] } : h);
    k.plate('far', [D - wall, 95, D - FRONT, FLOOR - 1], -3, -1.4, m.shell, comb(102.6, 432).map(flip));
    k.plate('far', [2.4, 0.8, D - FRONT, 95.4], -3, 0, m.shell);
    k.plate('top', [FRONT, 0.6, wall, W - 0.6], -2, -0.4, m.shell);
    k.plate('bottom', [FRONT, 0.6, wall, W - 0.6], -2, 0, m.shell);
    for (const f of ['side', 'far'] as const) for (const x of [FRONT + 4, wall - 3]) k.plate(f, f === 'side' ? [x - 2, 3, x + 2, FLOOR - 3] : [D - x - 2, 3, D - x + 2, FLOOR - 3], -10, -3, m.dark);
    // The glass, its printed edge, and the two slanting corners over it.
    const [x0, x1, y0, y1] = [0.6, W - 0.6, 0.6, 459];
    k.plate('front', [x0, y0, x1, y1], -4.4, -1, m.glass, [], 1);
    const view = [[23.6, 24.0], [117.9, 24.0], [186.0, 77.2], [186.0, 433.8], [93.7, 433.8], [23.6, 379.2]] as Pt[];
    k.plate('front', [x0, y0, x1, y1], -4.9, -4.5, o.white ? m.shell : m.frit, [{ pts: view }], 1);
    k.plate('front', [[91.4, y0], [x1, y0], [x1, 95]] as Pt[], -1, 0, m.shell);
    k.plate('front', [[x0, 364.4], [121.1, y1], [x0, y1]] as Pt[], -1, 0, m.shell);
    const ink = o.white ? '#3a3c40' : '#e6e8ea';
    const paint = k.paint(ink, { metalness: 0.1, roughness: 0.6 });
    const [a, b] = [137, 443];
    for (const r of [[a, b, a + 7.2, b + 1.8], [a + 3.8, b, a + 5.6, b + 7.6], [a + 7.2, b, a + 15.6, b + 1.8], [a + 9, b, a + 10.8, b + 7.6]] as Rect[]) k.box('front', r, -1, -0.8, paint);
    k.text('front', 'thermaltake', 171.6, 447, 5, -0.9, { color: ink, weight: 300, spacing: -0.04 });
  },
  top(k) {
    const { W, m } = k;
    const f: Rect = [24, 22, 330, W - 22];
    k.plate('top', [BACK, 0.4, FRONT, W - 0.4], -2, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.box('side', [BACK, 0.4, FRONT, 14.6], -1.6, 0, m.shell);
    // A filter with a soft edge that magnets hold down.
    k.plate('top', [f[0] - 6, f[1] - 6, f[2] + 6, f[3] + 6], 0, 1, m.dark, [{ r: [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], rad: 3 }], 4);
    k.mesh('top', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], 0.5, { k: 'square', p: 1.7, open: 0.48 }, [], 3, m.dark);
    const open: Rect = [36, 58, 318, 152];
    k.plate('top', [BACK + 2, 4, FRONT - 1, W - 4], -6.4, -5, m.shell, [{ r: open, rad: 3 }, ...[44, 166].flatMap((z) => [36, 180].map((x): Hole => ({ r: [x, z - 2.2, x + 126, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('top', open, -5.7, { k: 'hex', p: 7, open: 0.62 }, [], 3);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Along the front edge: power, reset, sound and USB.
    const x = 345;
    ports(k, 'top', 'v', x, [['jack', 92], ['jack', 104], ['usb3', 126], ['usb3', 148]], 0);
    for (const [z, r] of [[50, 6], [70, 3.4]] as Pt[]) (k.ring('top', x, z, r, 0.4, 0.1, m.trim), k.disc('top', x, z, r - 0.4, 0, 0.6, m.shell));
  },
  bottom(k) {
    const { W, H, m } = k;
    const vent: Rect = [30, 40, 172, 164];
    k.plate('bottom', [BACK, 0.4, FRONT, W - 0.4], -1.8, 0, m.shell, [{ r: vent, rad: 3 }], 1);
    k.mesh('bottom', vent, -0.9, { k: 'slot', p: 8, q: 28, open: 0.45 }, [], 3);
    k.plate('bottom', [22, 32, 180, 172], 0, 1.6, m.dark, [{ r: vent, rad: 3 }], 4);
    k.mesh('bottom', vent, 0.9, { k: 'square', p: 1.7, open: 0.48 }, [], 3, m.dark);
    // Four round feet.
    const h = H - k.floor;
    for (const x of [45, 324]) for (const z of [25, W - 25]) {
      k.disc('bottom', x, z, 16, 0, h - 1.2, m.shell, 14.6);
      k.disc('bottom', x, z, 13, h - 1.2, h, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The steel frame round the open side: a rail along the top, a post at each end, and the solid base.
    k.plate('side', [BACK + 1, 14.8, FRONT, BASE], -5.4, -4.2, m.shell, [{ r: [26, 17, 340, 346], rad: 1 }], 1);
    for (const x of [20, 344]) (k.disc('side', x, 8, 3, 0, 0.8, m.metal), k.disc('side', x, 8, 1.2, 0.8, 0.9, m.dark));
    if (!o.open) glassPanel(k, 'side', [BACK, 15, FRONT - 0.6, BASE - 0.6], -4, 0, [25, 8, 27, 20], 1, o.white ? m.shell : m.frit);
    k.plate('side', [BACK, BASE, FRONT, FLOOR], -1.6, 0, m.shell);
    // The far panel, plain all over.
    k.plate('far', [D - FRONT + 0.6, 1, D - BACK, FLOOR], -1.4, 0, m.shell, [], 1);
    k.plate('far', [D - FRONT + 2, 3, D - BACK - 1, FLOOR - 1], -5, -3.8, m.shell, [{ r: [D - FRONT + 14, 22, D - 26, FLOOR - 18], rad: 3 }], 1);
  },
  inside(k) {
    const { W, m } = k;
    // The cover goes on beside the front fans as a strip along the base.
    k.plate('side', [313, 347, FRONT - 2, FLOOR - 2], -6.5, -5, m.shell);
    k.box('tray', [14, 22, 350, 23.2], 0, 3, m.shell);
    // On the back: pressed frames, the flap over the slots' screws, the power supply's plate, thumbscrews, rivets, a grip.
    k.plate('back', [134.5, 186, 174.5, 344], 0, 1.4, m.shell, [], 3);
    k.box('back', [139, 194, 141, 344], 1.4, 3, m.shell);
    k.plate('back', [30, 356, 179, 442], 0, 1.3, m.shell, [{ pts: [[36.4, 372], [42, 367.4], [60, 367.4], [64, 362.8], [167.6, 362.8], [167.6, 440], [46, 440], [44, 430], [36.4, 428]] }], 3);
    for (const [u, y] of [[17, 51], [16.7, 199.8], [17.6, 346], [36, 354.7], [176, 354.7], [199.6, 363.4], [199.6, 431.7], [104, 7.2]] as Pt[]) (k.disc('back', u, y, 2.5, 0, 1, m.metal), k.disc('back', u, y, 1.1, 1, 1.1, m.dark));
    for (const [u, y] of [[173.5, 371.6], [173.5, 434], [36, 434]] as Pt[]) k.disc('back', u, y, 1.9, 0, 0.1, m.dark);
    for (const [u, y] of [[8, 42.4], [W - 10, 47], [W - 10, 306.6], [9.4, 408], [166, 270]] as Pt[]) thumb(k, 'back', u, y, 9);
    k.plate('back', [4, 180, 13, 270.6], 0, 4.4, m.shell, [], 3);
    // The cage for two drives.
    const [a, b, c, d] = [214, 366, 318, 442];
    for (const z of [40, 144]) k.plate('side', [a, b, c, d], z - W - 1, z - W, m.shell, [380, 412].flatMap((y) => [a + 8, a + 56].map((p): Hole => ({ r: [p, y, p + 34, y + 14], rad: 2 }))), 2);
    for (const y of [b, 404]) k.plate('top', [a, 40, c, 144], -y - 1, -y, m.shell, [{ r: [a + 14, 58, c - 14, 126], rad: 5 }], 2);
  },
};
