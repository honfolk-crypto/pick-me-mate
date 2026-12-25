/**
 * Cooler Master's Elite 301: a flat front cut into slanting slots, closed along both edges, over a plain steel box. Read off
 * the scaled drawings in Cooler Master's manual; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the front piece starts, the body's underside, the power supply cover, and where that stops for the front fans. */
const FRONT = 369;
const FLOOR = 410;
const COVER = 311;
const COVER_END = 331;

const HEX: Pattern = { k: 'hex', p: 6.5, open: 0.72 };
const SLATS: Pattern = { k: 'diag', p: 12.6, open: 0.62, lean: -1 };

export const ELITE_301_TRAY: TrayDetails = {
  open: [
    { r: [45.5, 84.5, 206, 217], rad: 3 },
    { r: [263, 94, 294, 167], rad: 15.4 },
    { r: [263, 194, 294, 267], rad: 15.4 },
    { r: [16, 28.5, 57, 48.5], rad: 5 },
    { r: [135, 28.5, 176, 48.5], rad: 5 },
  ],
  cuts: [{ r: [268.5, 62, 279, 68.5], rad: 1 }, { r: [328.5, 62, 339, 68.5], rad: 1 }],
  tiesV: [[21, 87, 21], [21, 206, 21], [249, 89, 21], [249, 212.5, 21], [307, 89, 21], [307, 212.5, 21]],
  tiesU: [[96, 39, 21], [23.5, 300, 21], [232, 300, 21]],
  hooks: [[267.5, 35.5], [346, 35.5]],
  taps: [[267.5, 47], [346, 47], [168, 275], [78, 306.5], [151.5, 306.5], [248, 306.5]],
  screws: [[49, 232], [125, 232], [49, 292.5], [125, 292.5]],
  press: [
    [39.5, 78, 231.5, 221],
    [[39.5, 241.5], [160.5, 241.5], [160.5, 252.5], [175, 252.5], [175, 237], [257, 237], [257, 78], [300, 78], [300, 283], [175, 283], [175, 264.5], [160.5, 264.5], [160.5, 283], [39.5, 283]],
    [332.5, 78, 348.5, 283],
    [60.5, 251.5, 110, 272],
  ],
  etch: [['Micro ATX   M', 85, 257.5, 4], ['Mini ITX      I', 84, 267, 4]],
};

export const ELITE_301: CaseStyle = {
  front1: FRONT,
  trayEnd: 354,
  inner: 'shell',
  back: {
    slots: 4,
    vent: HEX,
    ventPts: [[92, 62.5], [176, 62.5], [181, 74], [188, 85], [188, 159], [181, 170], [176, 181.5], [92, 181.5], [87, 170], [80, 159], [80, 85], [87, 74]],
    covers: null,
    slotW: 104,
    screws: [],
    from: 13,
  },
  tray: { bottom: COVER - 1 },
  shroud: {
    top: [
      { r: [86.5, 20, 136.5, 30], rad: 3 },
      { r: [167, 20, 217, 30], rad: 3 },
      { r: [60, 60, 210, 160], p: { k: 'round', p: 6, open: 0.4 }, rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, H, m } = k;
    const field: Rect = [13.5, 14, W - 16, 392];
    const window: Rect = [41, 21, 160.5, 386.5];
    // The panel with its slots; along both edges they are only pressed in, and two posts run up behind them.
    k.plate('front', [0.4, 0.6, W - 0.4, FLOOR - 2.5], -1.6, 0, m.shell, [{ r: field }], 1.2);
    k.mesh('front', field, -0.8, SLATS);
    k.plate('front', [2, 3, W - 2, FLOOR - 5], -3.4, -2.2, o.white ? m.shell : m.inner, [{ r: window }]);
    for (const [a, b] of [[70, 73.5], [127, 130.5]] as Pt[]) k.box('front', [a, window[1], b, window[3]], -3.4, -0.9, m.shell);
    k.mesh('front', window, -4, { k: 'round', p: 2.4, open: 0.45 }, [], 0, m.dark);
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [FRONT + 0.7, 0.8, D - 0.4, FLOOR - 2.5] : [0.4, 0.8, D - FRONT - 0.7, FLOOR - 2.5], -1.6, 0, m.shell);
    for (const y of [0.6, FLOOR - 4]) k.box('front', [1, y, W - 1, y + 1.5], -D + FRONT + 0.7, -0.4, m.shell);
    // Pressed corners at the top left and bottom right, and the name.
    line(k, 'front', [[4.5, 4.5], [15, 4.5], [4.5, 15.5]], 0, 0.7);
    line(k, 'front', [[W - 17, 402.5], [W - 6.5, 402.5], [W - 6.5, 392]], 0, 0.7);
    k.text('front', 'COOLER MASTER', 101, 400, 6.6, 0.05, { color: o.white ? '#33353a' : '#0b0c0e', weight: 800, spacing: 0.03 });
    // The steel behind it: one tall opening with slots for three fans.
    const slots: Hole[] = [48, 153].flatMap((u) => Array.from({ length: 6 }, (_, i): Hole => ({ r: [u - 2.2, 26 + i * 61, u + 2.2, 74 + i * 61], rad: 2.1 })));
    k.plate('front', [2, 3, W - 2, FLOOR - 2], FRONT - D - 3.2, FRONT - D - 1.8, m.inner, [{ r: [54, 24, 147, 386], rad: 6 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // Four feet, cut away inwards, with a pad under each.
    for (const [a, b] of [[0.5, 62], [311, D - 2]] as Pt[])
      for (const s of ['side', 'far'] as const) {
        const foot: Pt[] = a < 100 ? [[a, FLOOR], [b, FLOOR], [47, H - 1.6], [a + 0.5, H - 1.6]] : [[a, FLOOR], [b, FLOOR], [b - 1, H - 1.6], [327, H - 1.6]];
        k.plate(s, s === 'side' ? foot : foot.map(([x, y]): Pt => [D - x, y]), -29, -0.8, m.shell);
        const [x0, x1] = a < 100 ? [10.5, 36.5] : [338, 364];
        k.box('bottom', s === 'side' ? [x0!, W - 20, x1!, W - 9] : [x0!, 9, x1!, 20], H - 1.6 - k.floor, H - k.floor, m.rubber);
      }
  },
  top(k, _L, o) {
    const { W, m } = k;
    const r: Rect = [40, 24, 324, 182];
    k.plate('top', [0.4, 0.3, FRONT, W - 0.3], -1.6, 0, m.shell, [{ r, rad: 2 }], 0.6);
    k.plate('top', [r[0] + 0.6, r[1] + 0.6, r[2] - 0.6, r[3] - 0.6], -1.6, -0.3, m.dark, [{ r: [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], rad: 2 }], 2);
    k.mesh('top', [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], -0.9, { k: 'round', p: 2.4, open: 0.4 }, [], 2, o.white ? k.paint('#8d9092', { metalness: 0.3, roughness: 0.5 }) : m.dark);
    k.box('back', [0.5, 1.6, W - 0.5, 12.4], -1.6, 0, m.shell);
    // The steel under the filter: honeycomb with rows of slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const z of [55, 64.5, 178, 187.5]) for (let x = 34; x < 320; x += 62) slots.push({ r: [x, z - 2.2, x + 50, z + 2.2], rad: 2.1 });
    k.plate('top', [3, 24, 354, W - 5], -11.4, -10, m.inner, [{ r: [36, 72, 324, 170], rad: 3 }, ...slots]);
    k.mesh('top', [36, 72, 324, 170], -10.7, { k: 'hex', p: 8, open: 0.68 }, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Along the far side: USB-C, USB, sound, a light, reset, and the hexagon that is the power button.
    const v = 17;
    ports(k, 'top', 'u', v, [['c', 233.5], ['usb', 258], ['jack', 281.5], ['led', 300]]);
    k.plate('top', [311, v - 3, 317.5, v + 3], 0, 0.8, m.dark, [], 0.8);
    const key: Pt[] = [[332, v - 4.5], [339, v - 7], [346, v - 4.5], [346, v + 4.5], [339, v + 7], [332, v + 4.5]];
    k.plate('top', key, 0, 1.2, m.dark);
  },
  bottom(k) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [26, 34, 160, 164];
    const cage: Hole[] = [205, 255, 305].flatMap((x) => [46, 140].map((z): Hole => ({ r: [x - 12, z - 2.2, x + 12, z + 2.2], rad: 2.1 })));
    k.plate('bottom', [0.5, 0.8, FRONT, W - 0.8], d - 1.4, d, m.shell, [{ r: vent, rad: 2 }, ...cage], 0.6);
    k.mesh('bottom', vent, d - 0.7, HEX, [], 2);
    k.plate('bottom', [18, 31, 168, 172], d, d + 2, m.dark, [{ r: vent, rad: 3 }], 3);
    k.mesh('bottom', vent, d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [0.5, 2, FRONT - 0.4, FLOOR], -4, 0, [19, 16, 20, 18], 1, k.paint('#08090b', { roughness: 0.3 }));
    k.plate('far', [D - FRONT + 0.4, 2, D - 0.5, FLOOR], -1.4, 0, m.shell);
    // Its grip, a fold that stands out at the back.
    k.plate('back', [3, 145, 10, 264], 0, 4.4, m.shell, [], 4);
    for (const z of [5.5, k.W - 9]) for (const y of [30, 379]) thumb(k, 'back', z, y, z < 9 ? 8 : 5);
  },
  inside(k, L, o) {
    const { D, m } = k;
    const hole: Pt[] = [[20, 17], [349, 17], [349, 34], [354, 40], [354, 374], [349, 381], [349, 396], [20, 396], [20, 381], [15, 374], [15, 40], [20, 34]];
    k.plate('side', [1, 2, FRONT - 2, FLOOR - 1], -6, -4.6, m.inner, [{ pts: hole }]);
    k.plate('far', [D - FRONT + 2, 2, D - 2, FLOOR - 2], -4, -2.8, m.inner, [{ pts: hole.map(([x, y]): Pt => [D - x, y]) }]);
    for (const [x, y] of [[9.5, 17], [355, 12], [12, 401.5], [357.5, 401.5]] as Pt[]) (k.plate('side', [x - 6.5, y - 6, x + 6.5, y + 6], -4.6, -4.3, m.inner, [], 2), screw(k, 'side', x, y, -4.3, 2));
    // The side of the cover runs on past its top, in front of the lowest fan.
    k.box('side', [COVER_END, COVER + 9, 355, FLOOR - 2], -6.4, -6.1, m.inner);
    line(k, 'side', [[15, 321], [330, 321]], -4.9, 0.5, false);
    // The drive cage under the cover, with a tray for a big drive.
    for (const z of [38, 142]) k.plate('far', [D - 306, 350, D - 196, FLOOR - 2], -z - 1.2, -z, m.inner, [{ r: [D - 294, 360, D - 208, 398], rad: 3 }]);
    k.box('top', [198, 40, 304, 141], -404, -380, k.paint(o.white ? '#c9ccd0' : '#141517', { roughness: 0.8 }));
    // The back: folds round the openings, and the door that covers the cards' screws.
    line(k, 'back', box([14, 23, 185, 53]), 0, 1.4);
    line(k, 'back', [[73.5, 193.5], [185.5, 193.5], [185.5, 303.5], [174, 303.5], [174, 209], [127, 209], [127, 222.5]], 0, 1.1, false);
    line(k, 'back', [[73, 220.5], [18.5, 220.5], [18.5, 303], [124, 303]], 0, 1.1, false);
    k.plate('back', [68.4, 63, 73.4, 218], 0, 1, m.shell);
    k.plate('back', [133.5, 212, 168, 303], 3.6, 4.8, m.shell, [{ pts: [[142, 218], [147, 218], [149, 222], [149, 233], [161, 233], [161, 282], [149, 282], [149, 294], [146, 297], [142, 297], [140, 294], [140, 221]] }], 3);
    k.box('back', [133.5, 212, 134.9, 303], 0, 4.8, m.shell);
    k.box('back', [134, 224, 160, 291], 0, 0.6, m.dark);
    for (const y of [226, 289.5]) thumb(k, 'back', 162, y, 9);
    for (let i = 0; i < 4; i++) {
      if (L.taken && i >= L.taken[0] && i <= L.taken[1]) continue;
      const y = L.bd.y + 168.5 + i * 20.32;
      for (const u of [51, 109]) (k.box('back', [u - 3.4, y - 0.8, u + 3.4, y + 0.8], -0.15, 0, m.dark), k.box('back', [u - 0.8, y - 3.4, u + 0.8, y + 3.4], -0.15, 0, m.dark));
    }
    for (const [z, y] of [[34.5, 7], [105.5, 7], [164, 7], [35, 313.5], [93.5, 313.5], [152, 313.5], [184, 369]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
    for (const [z, y] of [[15, 73], [15, 304.5]] as Pt[]) (k.disc('back', z, y, 5, 0, 0.5, m.shell), screw(k, 'back', z, y, 0.5, 2.2));
    if (!L.rear) for (const z of [81.5, 186]) for (const y of [69.8, 174.2]) k.disc('back', z, y, 2.4, 0, 0.1, m.dark);
  },
};
