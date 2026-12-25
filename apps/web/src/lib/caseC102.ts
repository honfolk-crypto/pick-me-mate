/**
 * Gigabyte's C102 GLASS: an mATX tower whose front frame is notched like armour around a flat mesh panel, with two fans
 * standing beside the board. Read off Gigabyte's straight-on 1024-pixel pictures of all five faces, the motherboard's
 * screws setting the scale. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
/** The body: its back, where the front frame starts, and its underside. */
const BACK = 2;
const FRONT = 417;
const FLOOR = 434;
const HEX: Pattern = { k: 'hex', p: 5.6, open: 0.62 };
/** The front panel's outline and its field of holes, seen from the front. */
const PANEL: Pt[] = [[12.4, 7.3], [53.5, 7.3], [62.6, 16.0], [147.8, 16.0], [156.2, 7.3], [196.7, 7.3], [196.7, 69.8], [187.3, 85.8], [187.3, 367.5], [196.7, 380.8], [196.7, 434.7], [173.3, 434.7], [157.2, 418.7], [51.8, 418.7], [35.8, 434.7], [12.4, 434.7], [12.4, 380.8], [22.1, 367.5], [22.1, 85.8], [12.4, 69.8]];
const FIELD: Rect = [35.5, 31.6, 174.6, 404.1];

export const C102_TRAY: TrayDetails = {
  cuts: [
    { r: [27.2, 42.7, 92.9, 64.7], rad: 4 },
    { r: [162.7, 42.7, 228.9, 64.7], rad: 4 },
    { r: [34.5, 81.7, 212.6, 211.2], rad: 7 },
    { r: [254.8, 82.1, 276.7, 176.7], rad: 4 },
    { r: [254.8, 212.8, 276.7, 307.3], rad: 4 },
    // The two side fans blow through these, narrowed at their screws.
    { pts: [[300.7, 61.8], [390.8, 61.8], [390.8, 82.1], [397.3, 89.4], [397.3, 151.1], [390.8, 158.0], [390.8, 177.5], [300.7, 177.5], [300.7, 158.0], [290.9, 151.1], [290.9, 89.4], [300.7, 82.1]] },
    { pts: [[300.7, 191.7], [390.8, 191.7], [390.8, 212.0], [400.5, 219.3], [400.5, 281.0], [390.8, 287.9], [390.8, 307.3], [300.7, 307.3], [300.7, 287.9], [290.9, 281.0], [290.9, 219.3], [300.7, 212.0]] },
  ],
  tiesU: [[127.8, 61.0, 19], [265.8, 61.0, 19]],
  tiesV: [[24.7, 91.9, 20], [221.2, 91.9, 20], [245.5, 91.9, 20], [24.7, 194.1, 20], [221.2, 194.1, 20], [245.5, 194.1, 20], [24.7, 296.4, 20], [221.2, 296.4, 20], [245.5, 296.4, 20]],
  holes: [[42.2, 231.0, 3.2], [103.5, 231.0, 3.2], [142.8, 231.0, 3.2], [204.5, 231.0, 3.2], [42.2, 307.3, 3.2], [103.5, 307.3, 3.2], [142.8, 307.3, 3.2], [204.5, 307.3, 3.2], [270.3, 43.2, 1.9], [278.0, 43.2, 1.9]],
  press: [[34.5, 223.3, 110.4, 237.5], [135.9, 223.3, 211.0, 237.5], [34.5, 300.4, 110.4, 314.2], [135.9, 300.4, 211.0, 314.2]],
  taps: [[178.1, 254.2], [178.1, 283.8], [38.5, 329.2], [150.9, 329.2], [265.8, 329.2]],
};

export const C102: CaseStyle = {
  front1: FRONT,
  trayEnd: 414,
  trayPast: 1,
  back: {
    slots: 5,
    slotW: 103,
    vent: HEX,
    ventPts: [[96.1, 61.6], [181.4, 61.6], [181.4, 91.8], [193.6, 91.8], [193.6, 162.6], [181.4, 162.6], [181.4, 194.5], [96.1, 194.5], [96.1, 165.2], [84.3, 165.2], [84.3, 92.6], [96.1, 92.6]],
    ventScrews: [[78, 55.9], [82, 55.9]],
    covers: { k: 'round', p: 3.7, open: 0.4 },
    areas: [{ r: [27, 21.8, 188, 49], p: HEX }],
    cuts: [86.5, 191].flatMap((z) => [[63, 88], [170, 193]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.4 }))),
  },
  tray: {},
  shroud: {
    top: [
      { r: [12, 48, 340, 190], p: { k: 'hex', p: 6.4, open: 0.55 }, rad: 2 },
      ...([[21.9, 88], [116.5, 182.6], [211.9, 278]] as Pt[]).map(([a, b]) => ({ r: [a, 30, b, 40] as Rect, rad: 3 })),
      { r: [350, 40, 386, 188], pts: [[350, 40], [386, 40], [386, 188], [350, 150]] },
    ],
    side: [{ r: [10, 346, 144, 428], rad: 8 }],
  },
  front(k) {
    const { W, D, m } = k;
    // The steel behind the front, with slots for the fans' screws either side of one tall opening.
    const slots: Hole[] = [34, 44, W - 44, W - 34].flatMap((u) => [30, 150, 270].map((y): Hole => ({ r: [u - 2.2, y, u + 2.2, y + 106], rad: 2.2 })));
    k.plate('front', [2, 6, W - 2, FLOOR - 1], FRONT - 1.5 - D, FRONT - D, m.shell, [{ r: [51, 26, W - 51, 396], rad: 6 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The frame: a sloping top, sides that turn in and are notched between two shoulders, and a wall around the panel.
    const top = 4;
    const foot = 437;
    k.skin([[[FRONT, 0, 0], [FRONT, 0, W]], [[D - 1, top, 5.4], [D - 1, top, W - 5.4]]] as P3[][], m.shell);
    k.text(k.slope([FRONT, 0], [D - 1, top]), 'GAMING', W / 2, 17, 4.6, 0.2, { color: k.shade(-0.12), weight: 600, spacing: 0.5 });
    const rows: [number, number, number][] = [[0, FRONT + 0.2, 0], [top, D - 1, 5.4], [74, D - 1, 5.4], [86, D - 1, 12.5], [355, D - 1, 12.5], [367, D - 1, 5.4], [foot, D - 1, 5.4], [449, 422, 0.8]];
    for (const far of [false, true]) {
      const z = (n: number) => (far ? n : W - n);
      k.skin(rows.map(([y, x, n]) => { const p: P3[] = [[FRONT, y, z(0)], [Math.min(441, x - 0.1), y, z(Math.min(0.6, n))], [x, y, z(n)]]; return far ? p.reverse() : p; }), m.shell);
    }
    const edge: Pt[] = [[5.4, top], [W - 5.4, top], ...rows.slice(2, 7).map(([y, , n]): Pt => [W - n, y]), ...rows.slice(2, 7).reverse().map(([y, , n]): Pt => [n, y])];
    const grow = PANEL.map(([u, v]): Pt => [u + (u < W / 2 ? -1.2 : 1.2), v + (v < 200 ? -1.2 : 1.2)]);
    k.plate('front', edge, -9, -1, m.shell, [{ pts: grow }]);
    // The panel itself, a little below the frame, punched in straight rows, with fine mesh behind.
    k.plate('front', PANEL, -4.4, -3, m.shell, [{ r: FIELD }]);
    k.mesh('front', FIELD, -3.7, { k: 'dots', p: 2.43, open: 0.24 }, [], 0, m.shell);
    // Its underside, with a foot at each end.
    k.plate('side', [[FRONT, FLOOR - 2], [D - 1.2, FLOOR - 2], [D - 1.2, foot], [FRONT, foot + 2]], 19 - W, -19, m.shell);
    for (const z of [1, W - 20]) k.plate('side', [[FRONT, FLOOR - 2], [D - 1.6, FLOOR - 2], [D - 1.6, foot], [422, 449], [FRONT, 449]], z - W, z + 19 - W, m.shell);
    k.text('side', 'GIGABYTE', 430, 42, 7.4, -0.1, { color: k.shade(-0.14), weight: 700, spacing: 0.08, turn: -Math.PI / 2 });
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const f: Rect = [23, 31.6, 397, 188.3];
    k.plate('top', [BACK, 0.4, FRONT, W - 0.4], -2, 0, m.shell, [{ r: f, rad: 4 }], 1);
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [BACK, 0.4, FRONT, 5.2] : [D - FRONT, 0.4, D - BACK, 5.2], -1.5, 0, m.shell);
    k.mesh('top', f, -0.8, { k: 'round', p: 1.9, open: 0.42 }, [], 4, o.white ? k.paint('#d4d7d8', { metalness: 0.2, roughness: 0.6 }) : m.shell);
    // The steel under it: honeycomb down the middle and slots for the fans' screws on both sides.
    const open: Rect = [30, 62, 390, 158];
    k.plate('top', [BACK + 2, 4, FRONT - 1, W - 4], -6.8, -5.4, m.shell, [{ r: open, rad: 3 }, ...[42, 52, 168, 178].flatMap((z) => [28, 150, 272].map((x): Hole => ({ r: [x, z - 2.2, x + 112, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('top', open, -6.1, { k: 'hex', p: 7, open: 0.62 }, [], 3);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Along the far side: USB, sound, USB, reset, two lights and power.
    const v = 15.4;
    ports(k, 'top', 'u', v, [['usb3', 283], ['jack', 306.6], ['usb3', 330], ['led', 369]], 0);
    k.plate('top', [351, v - 4.8, 360.6, v + 4.8], 0, 0.3, m.trim, [], 1.8);
    k.plate('top', [351.8, v - 4, 359.8, v + 4], 0.3, 0.8, m.metal, [], 1.4);
    k.plate('top', [376.6, v - 7.4, 391.4, v + 7.4], 0, 0.3, m.trim, [], 2);
    k.plate('top', [377.4, v - 6.6, 390.6, v + 6.6], 0.3, 0.9, m.metal, [], 1.6);
    k.ring('top', 384, v, 2.6, 0.25, 0.95, m.dark);
    k.box('top', [380.6, v - 0.25, 384, v + 0.25], 0.95, 1.1, m.dark);
  },
  bottom(k) {
    const { W, H, m } = k;
    const vent: Rect = [28, 44, 170, 180];
    k.plate('bottom', [BACK, 0.4, FRONT, W - 0.4], -1.6, 0, m.shell, [{ r: vent, rad: 3 }], 1);
    k.mesh('bottom', vent, -0.8, { k: 'hex', p: 6.4, open: 0.6 }, [], 3);
    k.plate('bottom', [20, 36, 178, 188], 0, 1.6, m.dark, [{ r: vent, rad: 3 }], 4);
    k.mesh('bottom', vent, 0.9, { k: 'square', p: 1.7, open: 0.48 }, [], 3, m.dark);
    // Four wedge feet, running into the front frame's own.
    for (const z of [1, W - 26]) {
      k.plate('side', [[BACK, FLOOR], [63, FLOOR], [49, H - 1.2], [BACK, H - 1.2]], z - W, z + 25 - W, m.shell);
      k.plate('side', [[357, FLOOR], [FRONT, FLOOR], [FRONT, H - 1.2], [371, H - 1.2]], z - W, z + 25 - W, m.shell);
      for (const [a, b] of [[8, 44], [376, 412]] as const) k.plate('bottom', [a, z + 4, b, z + 21], H - FLOOR - 1.2, H - FLOOR, m.rubber, [], 2);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const [y0, y1] = [5.8, 427.6];
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The base's strip, then the steel frame the panel closes on, with the holes for its pins.
      k.plate(f, u(BACK, y1 + 0.6, FRONT, FLOOR), -1.6, 0, m.shell);
      k.plate(f, u(BACK + 1, y0, FRONT - 0.5, y1), -5, -3.8, m.shell, [{ r: u(16, 20, 404, 416), rad: 2 }, ...[60, 210, 360].flatMap((a) => [13, 421.5].map((y): Hole => ({ r: [x(a) - 9, y - 2, x(a) + 9, y + 2], rad: 1 })))], 1);
      if (far) {
        const vent: Rect[] = [u(308, 90.7, 345, 343.8), u(349, 90.7, 386, 343.8)];
        k.plate(f, u(BACK, y0, FRONT - 0.5, y1), -1.4, 0, m.shell, vent.map((r): Hole => ({ r })), 1);
        for (const r of vent) k.mesh(f, r, -0.7, { k: 'hex', p: 6.2, open: 0.66 }, []);
      } else if (!o.open) {
        glassPanel(k, 'side', [BACK, y0, FRONT - 0.5, y1], -4, 0, [25.5, 26.8, 26, 25.6], 1, m.shell);
        // The armour print across the lower back corner.
        const ink = k.paint(o.white ? '#c9cccd' : '#5b5e62', { metalness: 0.2, roughness: 0.5 });
        const at = ([p, q]: Pt): Pt => [(p - 27) * 0.3395, (q - 1) * 0.3395];
        for (const pts of [[[47, 938], [105, 938], [105, 985], [350, 1212], [350, 1244], [340, 1244], [47, 975]], [[45, 1120], [96, 1180], [45, 1232]]] as Pt[][]) k.plate('side', pts.map(at), 0, 0.1, ink);
        for (const [p, q, r, s] of [[112, 950, 122, 1000], [122, 988, 190, 994], [190, 1018, 200, 1072], [200, 1080, 268, 1086], [268, 1108, 278, 1150], [278, 1160, 345, 1166]] as Rect[]) k.box('side', [...at([p, q]), ...at([r, s])] as Rect, 0, 0.1, ink);
        for (let i = 0; i < 9; i++) k.plate('side', ([[50, 1040 + i * 9], [58, 1040 + i * 9], [58 + 14 * (9 - i), 1040 + i * 9 + 13 * (9 - i)], [50 + 14 * (9 - i), 1040 + i * 9 + 13 * (9 - i)]] as Pt[]).map(at), 0, 0.1, ink);
        for (let i = 0; i < 14; i++) k.plate('side', ([[86 + i * 9, 1224], [89 + i * 9, 1224], [80 + i * 9, 1234], [77 + i * 9, 1234]] as Pt[]).map(at), 0, 0.1, ink);
      }
    }
    k.plate('side', [2, FLOOR - 0.4, FRONT, FLOOR], 1 - W, -1, m.shell);
  },
  inside(k) {
    const { W, m } = k;
    // The power supply cover goes on past the front fans as a strip along the glass.
    k.plate('side', [374, 335, FRONT - 1, FLOOR - 2], -6.5, -5, m.shell);
    k.box('tray', [8, 44, 402, 45.2], 0, 3, m.shell);
    // On the back: the frame around the slots, the flap that covers their screws, the power supply's plate, grips and rivets.
    k.plate('back', [141, 211, 193, 328.6], 0, 2.4, m.shell, [], 2);
    k.box('back', [141, 217, 164, 328.6], 2.4, 3.2, m.shell);
    for (const y of [215, 325]) (k.plate('back', [170, y - 1.8, 191, y + 1.8], 2.4, 2.5, m.dark, [], 1.8), thumb(k, 'back', 169.5, y, 5));
    k.plate('back', [36, 341, 192, 430], 0, 1.3, m.shell, [{ pts: [[52, 346], [181, 346], [186.6, 367], [186.6, 406], [177, 420], [177, 425.2], [46, 425.2], [40.2, 413], [40.2, 363]] }], 3);
    for (const [u, y] of [[43.7, 349], [67.7, 348.5], [160, 349], [181.6, 349], [191, 352], [43.7, 422.6], [158, 422.6], [181.6, 422.6], [192, 428], [17.5, 6.5], [179.6, 6.5], [19.7, 72], [19.7, 219], [19.7, 324.7], [38.5, 339], [177, 339]] as Pt[]) (k.disc('back', u, y, 2.4, 0, 1, m.metal), k.disc('back', u, y, 1, 1, 1.1, m.dark));
    for (const [u, y] of [[10.5, 46.8], [W - 10.5, 46.8], [10.5, 387.6], [W - 10.5, 387.6]] as Pt[]) thumb(k, 'back', u, y, 8);
    for (const u of [8.8, W - 11]) k.plate('back', [u - 4.6, 168, u + 4.6, 267], 0, 4, m.shell, [], 2);
  },
};
