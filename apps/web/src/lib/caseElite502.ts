/**
 * Cooler Master's Elite 502: a flat front punched with slanting slots and dots over three fans that stand ahead of the
 * steel. Read off Cooler Master's straight-on pictures of the front, the back and both open sides, the motherboard's
 * screws setting the scale. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { glassPanel, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
/** The body: its back, where the steel ends and the front piece starts, and its underside. */
const BACK = 8;
const FRONT = 438;
const FLOOR = 462.3;
const HEX: Pattern = { k: 'hex', p: 10.9, open: 0.76 };

export const ELITE_502_TRAY: TrayDetails = {
  cuts: [
    { r: [69.8, 52.6, 190.4, 74.6], rad: 3 },
    { r: [201.2, 53.1, 249.7, 74.1], rad: 3 },
    { r: [64.2, 83.3, 220.1, 214.6], rad: 5 },
    { r: [31.0, 107.8, 43.8, 189.6], rad: 3 },
    { r: [254.3, 72.0, 278.8, 214.6], rad: 5 },
    { r: [299.3, 73.6, 325.8, 214.6], rad: 6 },
    { r: [299.3, 230.4, 324.8, 323.4], rad: 6 },
    { r: [45.3, 281.0, 189.9, 304.5], rad: 3 },
    { r: [43.8, 340.8, 190.4, 363.8], rad: 3 },
    { r: [52.5, 17.3, 116.9, 31.1], rad: 3 },
    { r: [172.5, 17.3, 221.6, 31.1], rad: 3 },
    { pts: [[46.3, 230.4], [71.9, 230.4], [74.9, 233.5], [74.9, 246.3], [190.4, 246.3], [190.4, 273.4], [46.3, 273.4]] },
    { pts: [[245.1, 228.4], [278.3, 228.4], [278.3, 325.5], [243.1, 325.5], [241.0, 323.4], [241.0, 307.1], [238.5, 305.0], [198.6, 305.0], [198.6, 283.1], [239.5, 283.1], [242.0, 280.0], [242.0, 231.5]] },
    { pts: [[199.1, 341.8], [254.8, 341.8], [270.2, 351.5], [270.2, 364.3], [199.1, 364.3]] },
  ],
  tiesU: [[93.3, 45.5, 19], [213.4, 46.0, 19], [310.5, 61.3, 19], [90.3, 333.7, 19], [163.9, 333.7, 19], [242.0, 333.7, 19], [309.0, 353.6, 19], [411.2, 353.6, 19]],
  tiesV: [[54.5, 51.6, 19], [53.5, 178.3, 19], [247.2, 90.9, 19], [247.2, 172.7, 19], [287.5, 90.9, 19], [286.5, 172.7, 19], [286.0, 254.5, 19], [286.0, 329.1, 19], [39.2, 237.6, 19], [38.2, 325.5, 19], [419.9, 100.6, 22]],
  holes: [[84.7, 239.1, 3.6], [146.5, 239.1, 3.6], [163.9, 239.1, 3.6], [225.7, 239.1, 3.6], [84.7, 316.3, 3.6], [146.5, 316.3, 3.6], [163.9, 316.3, 3.6], [225.7, 316.3, 3.6], [342.7, 123.6, 3.2], [418.9, 123.6, 3.2], [342.7, 185.0, 3.2], [418.9, 185.0, 3.2], [342.7, 197.7, 3.2], [418.9, 197.7, 3.2], [342.7, 259.6, 3.2], [418.9, 259.6, 3.2], [342.7, 272.8, 3.2], [418.9, 272.8, 3.2], [342.7, 334.2, 3.2], [418.9, 334.2, 3.2], [39.2, 265.2, 1.5], [194.0, 266.2, 1.5], [194.0, 286.6, 1.5]],
  press: [[335.0, 71.0, 435.7, 342.3], [77.0, 232.5, 235.4, 246.3], [77.0, 309.1, 239.5, 323.4], [228.8, 80.2, 237.4, 220.2]],
  taps: [[360.6, 79.7], [390.2, 79.7], [294.2, 21.9], [379.0, 22.5]],
};

export const ELITE_502: CaseStyle = {
  front1: FRONT,
  trayEnd: 436,
  back: {
    slots: 7,
    slotW: 103,
    sunk: { d: 13, pts: [[38.6, 50.7], [88.4, 50.7], [88.4, 213], [150.5, 213], [150.5, 361], [38.6, 361]] },
    vent: HEX,
    ventPts: [[114.5, 50.5], [192, 50.5], [192, 97], [208, 97], [208, 146], [192, 146], [192, 193], [114.5, 193], [114.5, 146], [99.5, 146], [99.5, 97], [114.5, 97]],
    ventScrews: [[64, 44.5], [109.5, 203.6]],
    covers: null,
    areas: [{ r: [171.5, 224, 203, 349], p: HEX, rad: 1 }],
    cuts: [101.4, 206].flatMap((z) => [[52, 87], [156, 191.5]].map(([a, b]): Hole => ({ r: [z - 2.6, a!, z + 2.6, b!], rad: 2.6 }))),
  },
  tray: {},
  shroud: {
    top: [{ r: [50, 44, 104, 54], rad: 3 }, { r: [180, 44, 234, 54], rad: 3 }, { r: [40, 80, 290, 196], p: { k: 'round', p: 6.4, open: 0.42 }, rad: 3 }],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel: one tall opening with slots for the fans' screws, which go on from the front.
    const slots: Hole[] = [35, 45, W - 65, W - 55].flatMap((u) => [30, 170, 310].map((y): Hole => ({ r: [u - 2.2, y, u + 2.2, y + 118], rad: 2.2 })));
    k.plate('front', [2, 18, W - 2, FLOOR - 1], FRONT - 1.5 - D, FRONT - D, m.shell, [{ r: [52, 28, W - 72, 446], rad: 6 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The front piece: rounded down both edges, a flat face of slanting slots and dots, and fine mesh behind them.
    const R = 9;
    const face = D - 1;
    const [y0, y1] = [0.6, FLOOR - 1.5];
    const field: Rect = [21, 18.9, 205.8, 444.4];
    k.plate('front', [R, y0, W - R, y1], -2.6, -1, m.shell, [{ r: field }]);
    k.mesh('front', field, -1.7, { k: 'herring', p: 26.4, q: 55.35, at: [21, 24] }, [], 0, m.shell);
    k.plate('front', [83.5, 433.8, 137.5, 445], -1.9, -1, m.shell);
    k.text('front', 'eLiTe', 110.5, 439.5, 6.4, -0.9, { color: o.white ? '#c3c8cc' : '#3a3d41', weight: 500, spacing: 0.08 });
    k.mesh('front', [14, 12, W - 14, 450], -4, { k: 'round', p: 1.8, open: 0.45 }, [], 0, m.dark);
    const arc = (far: boolean): Pt[] => Array.from({ length: 9 }, (_, i): Pt => { const t = (i * Math.PI) / 16; const p: Pt = [face - R + R * Math.sin(t), R - R * Math.cos(t)]; return far ? p : [p[0], W - p[1]]; });
    for (const far of [false, true]) {
      const line = far ? arc(true).reverse() : arc(false);
      const row = (y: number): P3[] => line.map(([x, z]): P3 => [x, y, z]);
      k.skin([row(y0), row(y1)], m.shell);
      const f = far ? 'far' : 'side';
      k.plate(f, far ? [D - face + R, y0, D - FRONT - 0.8, y1] : [FRONT + 0.8, y0, face - R, y1], -1.6, 0, m.shell);
    }
    for (const y of [y0, y1 - 1.6]) k.plate('top', [[FRONT + 0.8, 0], ...arc(true), ...arc(false).reverse(), [FRONT + 0.8, W]], -y - 1.6, -y, m.shell);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const f: Rect = [30, 34, 404, W - 18];
    k.plate('top', [BACK, 0.4, FRONT, W - 0.4], -2, 0, m.shell, [{ r: f, rad: 3 }], 1);
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [BACK, 0.4, FRONT, 16.4] : [D - FRONT, 0.4, D - BACK, 16.4], -1.5, 0, m.shell);
    k.box('back', [0.6, 0.4, W - 0.6, 16.4], -1.4, 0, m.shell);
    k.plate('top', [f[0] + 1, f[1] + 1, f[2] - 1, f[3] - 1], -2.6, -0.7, m.dark, [{ r: [f[0] + 5, f[1] + 5, f[2] - 5, f[3] - 5], rad: 2 }], 3);
    k.mesh('top', [f[0] + 5, f[1] + 5, f[2] - 5, f[3] - 5], -1.5, { k: 'square', p: 1.7, open: 0.48 }, [], 2, o.white ? k.paint('#8d9092', { metalness: 0.3, roughness: 0.5 }) : m.dark);
    // The steel under the filter: honeycomb between rows of slots for the fans' screws.
    const near: Rect = [40, 98, 400, 196];
    k.plate('top', [BACK + 3, 24, FRONT - 2, W - 4], -10.4, -9, m.shell, [{ r: near, rad: 3 }, ...[80, 89, 203].flatMap((z) => [40, 162, 284].map((x): Hole => ({ r: [x, z - 2.2, x + 112, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('top', near, -9.7, { k: 'hex', p: 9, open: 0.7 }, [], 3);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Along the far side: USB, USB-C, sound, the light, reset, and the hexagon that is the power button.
    const v = 19;
    k.plate('top', [293.5, v - 3, 306.5, v + 3], 0, 0.3, m.rubber, [], 0.6);
    k.box('top', [294.5, v - 0.2, 305.5, v + 1.6], 0.3, 0.4, k.paint('#2b62b8'));
    k.plate('top', [314.4, v - 1.7, 323.6, v + 1.7], 0, 0.3, m.rubber, [], 1.6);
    k.disc('top', 338, v, 3.6, 0, 0.3, m.metal);
    k.disc('top', 338, v, 2, 0.3, 0.4, m.rubber);
    k.disc('top', 353, v, 0.9, 0, 0.2, m.dark);
    k.ring('top', 369, v, 3.6, 0.3, 0.05, m.trim);
    k.disc('top', 369, v, 3.4, 0, 0.4, m.shell);
    const key = (e: number): Pt[] => [[391 - 8 - e, v - 4.6 - e / 2], [391, v - 7 - e], [391 + 8 + e, v - 4.6 - e / 2], [391 + 8 + e, v + 4.6 + e / 2], [391, v + 7 + e], [391 - 8 - e, v + 4.6 + e / 2]];
    k.plate('top', key(0.7), 0, 0.15, m.trim);
    k.plate('top', key(0), 0.15, 0.9, m.shell);
  },
  bottom(k) {
    const { W, H, m } = k;
    const vent: Rect = [34, 44, 176, 184];
    k.plate('bottom', [BACK + 0.6, 0.8, FRONT, W - 0.8], -1.6, 0, m.shell, [{ r: vent, rad: 3 }, ...[232, 296].flatMap((x) => [60, 150].map((z): Hole => ({ r: [x, z - 2.2, x + 34, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('bottom', vent, -0.8, { k: 'hex', p: 9, open: 0.7 }, [], 3);
    k.plate('bottom', [26, 36, 184, 192], 0, 1.6, m.dark, [{ r: vent, rad: 3 }], 4);
    k.mesh('bottom', vent, 0.9, { k: 'square', p: 1.7, open: 0.48 }, [], 3, m.dark);
    // Four round feet.
    const h = H - k.floor;
    for (const x of [41, 404]) for (const z of [25, W - 25]) {
      k.disc('bottom', x, z, 18.6, 0, 5, m.dark, 19);
      k.disc('bottom', x, z, 18.4, 5, h - 1, m.dark, 17.8);
      k.disc('bottom', x, z, 15, h - 1, h, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      const hook = (a: number, y: number): Hole => ({ pts: ([[a, y - 1.4], [a + 7, y - 1.4], [a + 7, y - 2.8], [a + 20, y - 2.8], [a + 20, y + 0.2], [a + 14, y + 0.2], [a + 14, y + 2], [a, y + 2]] as Pt[]).map(([p, q]): Pt => [x(p), q]) });
      k.plate(f, u(BACK + 1, 17, FRONT, FLOOR - 0.6), -5, -3.8, m.shell, [{ r: u(25, 33, 423, 446), rad: 2 }, ...[88, 217, 345].map((a) => hook(a, 22.5)), ...[84, 213, 343].map((a) => hook(a, 454))], 1);
      if (!far) for (const a of [68, 384.5]) {
        k.plate(f, u(a - 13, 18.6, a + 13, 27), -3.8, -3, m.shell, [], 1);
        k.plate(f, u(a - 4, 18, a + 4, 27.6), -3, -1.4, m.shell, [], 2.4);
      }
      for (const [a, y] of far ? ([[15, 22.4], [47, 22.4], [182, 22.4], [316, 22.4], [387, 22.4], [429, 22.4], [13, 453], [429, 453]] as Pt[]) : ([[20.5, 23], [430, 23], [15.5, 453], [428.5, 455]] as Pt[])) (k.disc(f, x(a), y, 3.4, -3.8, -3, m.shell, 2.8), k.disc(f, x(a), y, 1.7, -3, -2.9, m.metal), k.disc(f, x(a), y, 0.8, -2.9, -2.8, m.dark));
      if (far) k.plate(f, u(BACK, 17, FRONT - 0.4, FLOOR), -1.4, 0, m.shell, [], 1);
      else if (!o.open) glassPanel(k, 'side', [BACK, 17, FRONT - 0.4, FLOOR], -4, 0, [14, 14, 14, 14], 1, k.paint('#0b0c0e', { roughness: 0.3 }));
    }
    // The far panel's grip, a fold that stands out at the back.
    k.plate('back', [7, 178, 15, 297], 0, 5, m.shell, [], 3);
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside the front fans, as a strip along the glass, with the maker's words pressed in.
    k.plate('side', [396, 363, FRONT - 2, FLOOR - 3], -6.5, -5, m.shell);
    k.plate('top', [396, 176, FRONT - 2, W - 5], -364.5, -363, m.shell);
    // The ledge over the board.
    k.box('tray', [30, 41, 252, 42.4], 0, 3, m.shell);
    // The covers over the slots: a rib and two pressed crosses on each.
    for (let i = 0; i < 7; i++) {
      const y = 226.7 + i * 20.15;
      for (const z of [73.8, 123.5]) (k.box('back', [z - 4, y - 0.4, z + 4, y + 0.4], -12.6, -12.3, m.dark), k.box('back', [z - 0.4, y - 3, z + 0.4, y + 3], -12.6, -12.3, m.dark));
      k.plate('back', [52, y + 7.4, 144, y + 9.4], -12.9, -12, m.shell, [], 1);
    }
    // On the back: the pressed frames, the power supply's plate, rivets and thumbscrews.
    k.plate('back', [167, 217, 208.5, 356], 0, 0.8, m.shell, [{ r: [169.6, 222, 205, 351] }], 3);
    k.plate('back', [34.5, 373, 187.7, 459.5], 0, 1.3, m.shell, [{ pts: [[55, 377], [178, 377], [178, 389], [185, 391], [185, 397], [182, 400], [182, 447], [172, 456], [55, 456], [41, 444], [41, 390]] }], 3);
    for (const [u, y] of [[44, 379], [182, 379], [44, 454.5], [181.5, 455.6], [25.5, 22.5], [116.5, 22.5], [207, 22.5], [31.8, 70.5], [31, 205], [161.5, 226.7], [160, 348], [29.5, 352], [57, 368], [177.5, 369], [207, 406.5], [22.7, 456], [203, 457]] as Pt[]) (k.disc('back', u, y, 2.6, 0, 1, m.metal), k.disc('back', u, y, 1.1, 1, 1.1, m.dark));
    for (const [u, y] of [[11, 47], [W - 7, 47], [11, 430], [W - 7, 430]] as Pt[]) thumb(k, 'back', u, y, 7);
    // The cage for two drives.
    const [a, b, c, d] = [268, 386, 372, 460];
    for (const z of [48, 152]) k.plate('side', [a, b, c, d], z - W - 1, z - W, m.shell, [404, 432].flatMap((y) => [a + 8, a + 56].map((p): Hole => ({ r: [p, y, p + 34, y + 12], rad: 2 }))), 2);
    for (const y of [b, 422]) k.plate('top', [a, 48, c, 152], -y - 1, -y, m.shell, [{ r: [a + 14, 66, c - 14, 134], rad: 5 }], 2);
  },
};
