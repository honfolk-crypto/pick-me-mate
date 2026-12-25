/**
 * Antec's Flux M: a micro-ATX case with the power supply standing behind a wall at the front, its fan at the right side
 * panel, and three fans on the floor. Read off the scale drawings in Antec's manual and its straight-on pictures; sources
 * and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the steel back stands, where the front piece starts, the body's underside, and where the tray ends. */
const BACK = 12;
const FRONT = 448;
const BASE = 345.5;
const TRAY_END = 278;
/** The steel the front fans are screwed to, and the wall before the power supply [mm from the far side], down to its shelf. */
const STEEL = 433;
const WALL = 97;
const SHELF = 201;

const FINE: Pattern = { k: 'round', p: 3.6, q: 6.2, open: 0.36 };
const SLOTS: Pattern = { k: 'pill', p: 5.5, q: 13, open: 0.5 };
/** The three fans on the floor, and the two at the front [from the glass side, down]. */
const FLOOR_FANS = [112, 233, 354];
const FRONT_FANS: Pt[] = [[78, 122.5], [78, 243.5]];

export const FLUX_M_TRAY: TrayDetails = {
  open: [
    { r: [27, 24, 87.5, 49.5], rad: 5 },
    { r: [121.5, 24, 171.5, 49.5], rad: 5 },
    // Behind the processor, and beside the board for cables.
    { r: [38, 83, 221, 218], rad: 7 },
    { r: [250.5, 76.5, 276, 219.5], rad: 3 },
    { r: [250.5, 232.5, 276, 299.5], rad: 3 },
    ...([[31.5, 91], [112.5, 173], [192.5, 253.5]] as Pt[]).map(([a, b]) => ({ r: [a, 311.5, b, 328] as Rect, rad: 5 })),
  ],
  cuts: [97, 177].flatMap((x) => [{ r: [x, 24, x + 1.6, 42], rad: 0.6 }, { r: [x + 10.4, 24, x + 12, 42], rad: 0.6 }] as Hole[]),
  tiesV: [[103, 59, 13], [190.5, 59, 13], [234.5, 49, 13], [239.5, 169.5, 13], [234.5, 280, 13]],
  tiesU: [[127, 228, 13]],
  taps: [[180.5, 274.5], [180.5, 294.8]],
  press: [
    [31.5, 232.5, 161.5, 303],
    [34, 78, 226, 223],
    [[208.5, 14], [208.5, 53], [231.5, 76], [231.5, 228], [208.5, 252], [208.5, 302.5], [246.5, 302.5], [246.5, 68], [252, 62], [258.5, 62], [258.5, 33.5], [222, 33.5], [222, 14]],
  ],
};

const CROSS: Pt[] = [[133, 69.5], [215, 69.5], [215, 102.5], [220.5, 102.5], [220.5, 166.5], [215, 166.5], [215, 199.5], [133, 199.5], [133, 166.5], [127.5, 166.5], [127.5, 102.5], [133, 102.5]];

export const FLUX_M: CaseStyle = {
  front1: FRONT,
  trayEnd: TRAY_END,
  back: {
    slots: 5,
    slotW: 95,
    vent: SLOTS,
    ventPts: CROSS,
    ventScrews: [],
    covers: { k: 'pill', p: 5, q: 9.5, open: 0.5 },
    coverMat: 'shell',
    cuts: [121.5, 227].flatMap((u) => [71, 177].map((v): Hole => ({ r: [u - 2.5, v, u + 2.5, v + 21], rad: 2.5 }))),
    areas: [{ r: [57, 24.5, 218, 46.5], p: { k: 'dots', p: 5.5, q: 10.4, open: 0.5 }, rad: 2 }],
  },
  tray: { outline: [[25, 14], [TRAY_END, 14], [TRAY_END, 330], [25, 330]] },
  front(k) {
    const { W, D, m } = k;
    const at = (d: number) => d - D;
    // A thin frame, a mesh door, and a ribbed strip with the ports in it.
    const mesh: Rect = [3.6, 4, 180.4, BASE - 3];
    k.plate('front', [0, 0, W, BASE], at(FRONT + 0.4), 0, m.shell, [{ r: [1.8, 1.8, W - 1.8, BASE - 1.8] }], 1);
    k.plate('front', [1.8, 1.8, 181.8, BASE - 1.8], -2, -0.4, m.shell, [{ r: mesh, rad: 1 }]);
    k.mesh('front', mesh, -1, FINE);
    k.box('front', [181.8, 1.8, W - 1.8, BASE - 1.8], -10.4, -6, m.dark);
    const pod: Rect = [200, 212.5, 230.4, 309];
    for (let u = 185; u < W - 3; u += 3.25) {
      const cut = u + 2.1 > pod[0] && u < pod[2];
      for (const [a, b] of (cut ? [[1.8, pod[1]], [pod[3], BASE - 1.8]] : [[1.8, BASE - 1.8]]) as Pt[]) k.taper('front', [u, a, u + 2.2, b], [u + 0.5, a, u + 1.7, b], -6, -0.6, m.shell);
    }
    k.box('front', pod, -6, -0.8, m.shell);
    const u = 215.3;
    for (const [v, s, r] of [[229.2, 7.8, 2], [244.7, 4, 1.2]] as [number, number, number][]) {
      k.plate('front', [u - s, v - s, u + s, v + s], -0.8, -0.6, m.dark, [], r);
      k.plate('front', [u - s + 0.6, v - s + 0.6, u + s - 0.6, v + s - 0.6], -0.6, 0.2, m.trim, [], r - 0.4);
    }
    ports(k, 'front', 'u', 264.3, [['jack', u]], -0.8);
    ports(k, 'front', 'u', 280, [['usb', u]], -0.8);
    ports(k, 'front', 'u', 296, [['c', u]], -0.8);
    // The steel behind it, open for two fans.
    k.plate('front', [2, 2, W - 2, BASE - 2], at(STEEL - 1.4), at(STEEL), m.inner, FRONT_FANS.flatMap((c): Hole[] => [{ c, rad: 57.5 }, ...[-52.5, 52.5].flatMap((a) => [-52.5, 52.5].map((b): Hole => ({ c: [c[0] + a, c[1] + b], rad: 2.2 })))]));
    for (const x of [1.4, W - 2.8]) k.box('front', [x, 2, x + 1.4, BASE - 2], at(STEEL), at(FRONT), m.inner);
  },
  top(k) {
    const { W, m } = k;
    // The dust filter, a sheet of round holes set in the roof, over the steel's own slots.
    const f: Rect = [21, W - 230, 439, W - 15.8];
    k.plate('top', [BACK, 0.2, FRONT, W - 0.2], -1.4, 0, m.shell, [{ r: f, rad: 3 }]);
    k.mesh('top', f, -0.6, { k: 'round', p: 5, q: 8, open: 0.36 }, [], 3);
    const under: Rect[] = [[24, W - 126, 428, W - 20], [284, W - 208, 428, W - 153]];
    k.plate('top', [BACK, 2, FRONT, W - 2], -3.4, -2.2, m.inner, under.map((r): Hole => ({ r })));
    for (const r of under) k.mesh('top', r, -2.8, { k: 'brick', p: 13, q: 11, open: 0.55 }, [], 0, m.inner);
  },
  bottom(k) {
    const { W, m } = k;
    const wide: Rect = [24, W - 134, 427, W - 16];
    const fine: Rect = [24, 25, 427, W - 138];
    k.plate('bottom', [BACK, 0.2, FRONT, W - 0.2], -1.4, 0, m.shell, [{ r: wide, rad: 2 }, { r: fine, rad: 2 }]);
    k.mesh('bottom', wide, -0.8, { k: 'brick', p: 13, q: 11, open: 0.55 }, [], 2);
    k.mesh('bottom', fine, -0.8, { k: 'round', p: 3, open: 0.3 }, [], 2);
    line(k, 'bottom', box([20, 21, 431, W - 12]), 0, 1);
    // Feet in the corners, their inner ends sloping.
    for (const [a, b, c, d] of [[BACK, 62, BACK + 1, 50], [398, FRONT, 409.5, FRONT - 1]] as [number, number, number, number][]) for (const far of [false, true]) {
      const [v0, v1, w0, w1] = far ? [0.6, 50, 1.6, 38.5] : [W - 50, W - 0.6, W - 38.5, W - 1.6];
      k.taper('bottom', [a, v0!, b, v1!], [c, w0!, d, w1!], 0, 18.6, m.shell);
      k.box('bottom', [c + 2, w0! + 3, d - 2, w1! - 3], 18.6, 19.5, m.rubber);
    }
    k.plate('bottom', [FRONT, 0.6, 458, 49], 0, 1.2, m.shell);
    k.plate('bottom', [FRONT, W - 49, 458, W - 0.6], 0, 1.2, m.shell);
    for (const x of FLOOR_FANS) for (const a of [-52.5, 52.5]) for (const v of [W - 14.5 + 2, 119.8]) screw(k, 'bottom', x + a, v, 0, 2);
  },
  sides(k, _L, { open }) {
    const { D, W, m } = k;
    // The frame on both sides: rails at the top and along the floor, with the corner plates screwed on.
    for (const f of ['side', 'far'] as const) {
      const r = ([a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
      const e = -4.4;
      k.plate(f, r([BACK + 0.6, 1.4, FRONT - 0.4, BASE - 1.4]), e - 1.2, e, m.inner, [{ r: r([27, 16.6, STEEL - 1, 329.6]), rad: 1 }]);
      for (const x of [22, 439]) for (const [y, s] of [[11, 1], [335, -1]] as Pt[]) {
        k.plate(f, r([x - 6, y - 8, x + 6, y + 8]), e, e + 0.8, m.inner, [], 1.5);
        screw(k, f, f === 'side' ? x + (x < 99 ? 3 : -3) : D - x, y - 4 * s, e + 0.8, 1.8);
      }
    }
    for (const x of [54.5, 405.5]) {
      line(k, 'side', box([x - 12.5, 3.6, x + 12.5, 15]), -4.3, 0.6);
      for (const [a, b] of [[-10, -5], [-4, 4], [5, 10]] as Pt[]) k.box('side', [x + a, 6.2, x + b, 12.6], -4.4, -4.1, m.dark);
    }
    for (const x of [82, 378.5]) k.disc('side', x, 9.4, 3.6, -4.4, -4.2, m.dark);
    if (!open) {
      const d = 0;
      glassPanel(k, 'side', [BACK + 0.4, 0.4, FRONT - 0.4, BASE - 0.4], -4, d, [18, 20, 28, 26], 1.2);
      k.text('side', 'Antec', 34, 332.5, 4.4, 0.05, { weight: 500, spacing: 0.06, color: '#9b9ea3' });
      // The right side panel, with fine holes where the power supply breathes.
      const v: Rect = [42, 20, 174, 187];
      k.plate('far', [D - FRONT + 0.4, 0.4, D - BACK, BASE - 0.4], -1.4, 0, m.shell, [{ r: v }]);
      k.mesh('far', v, -0.7, { k: 'round', p: 3, open: 0.38 });
      k.plate('back', [0.4, 1.5, 12.4, BASE - 1.5], 0, 1, m.shell);
      k.plate('back', [3, 122, 12.4, 224.5], 1, 4.4, m.shell, [], 2.5);
    }
    k.box('back', [W - 4.6, 1.5, W - 0.4, BASE - 1.5], 0, 1, m.shell);
    for (const v of [23.8, 328]) thumb(k, 'back', 8.2, v, 10);
  },
  inside(k) {
    const { W, D, m } = k;
    const inner = m.inner;
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    // The wall before the power supply, down to a shelf; under it the wall is back in line with the tray.
    const side = (z: number) => z - W;
    k.plate('side', [TRAY_END, 14, STEEL - 1.4, SHELF], side(WALL - 1.2), side(WALL), inner);
    k.plate('top', [TRAY_END, 3, STEEL - 1.4, WALL], -SHELF - 1.2, -SHELF, inner);
    k.plate('front', [W - WALL, 14, W - 47, SHELF], TRAY_END - D, TRAY_END + 1.2 - D, inner);
    k.plate('side', [TRAY_END, SHELF, STEEL - 1.4, 330], side(k.trayZ - 1.2), side(k.trayZ), inner);
    // Its bay from the right side: a frame, a clip at the top, and the cover of the lower half.
    const back = (x: number) => D - x;
    k.plate('far', [back(STEEL - 1), 27, back(268), SHELF], -5.8, -4.6, inner, [{ r: [back(STEEL - 1) + 4, 40, back(280), SHELF - 1] }]);
    k.plate('far', [back(STEEL - 1), SHELF, back(268), 327], -5.8, -4.6, inner);
    line(k, 'far', box([36, 212, 171, 316]), -4.6, 1.2);
    k.box('far', [118, 8, 176, 26], -14, -6, inner);
    // The drive plate behind the processor, on hinges.
    k.plate('tray', [32, 95, 268, 192], -30, -28.8, inner, [
      ...[57.5, 119.7, 168].flatMap((x) => [107.5, 184.3].map((y): Hole => ({ c: [x, y], rad: 2 }))),
      ...[137.5, 152].flatMap((x) => [131, 175.7].map((y): Hole => ({ c: [x, y], rad: 2 }))),
    ]);
    line(k, 'tray', [[51.5, 118], [127, 118], [127, 138], [162, 138], [162, 118], [238, 118], [238, 169], [51.5, 169]], -28.8, 0.8);
    for (const x of [16, 268]) k.plate('tray', [x, 90, x + 16, 188], -34, -32.8, inner, [], 3);
    // The card's support, on a plate beside the board.
    k.plate('tray', [286, 236, 301.5, 316], 0, 1.4, inner, [{ r: [292, 242, 295.8, 296], rad: 1.8 }], 1);
    k.box('tray', [287, 297, 302, 300], 1.4, 12, m.dark);
    for (const y of [306.5, 312.5]) k.disc('tray', 294, y, 2.6, 1.4, 2.4, m.dark);
    // The bars the floor's fans are screwed to.
    for (const v of [W - 137, W - 13]) k.box('bottom', [30, v, STEEL - 2, v + 6], -5, -1.4, inner);
    // On the back: pressed outlines, the cover over the slots' screws, and the socket for the power lead.
    line(k, 'back', [[128, 65.5], [220.5, 65.5], [220.5, 95.5], [227, 95.5], [227, 173], [220.5, 173], [220.5, 203], [128, 203], [128, 173], [121.5, 173], [121.5, 95.5], [128, 95.5]], 0, 0.9);
    for (const u of [121.5, 227]) for (const v of [70, 176]) line(k, 'back', box([u - 4, v, u + 4, v + 23]), 0, 0.7);
    line(k, 'back', box([54, 23.5, 221, 48]), 0, 0.9);
    line(k, 'back', [[52.5, 329], [52.5, 223.5], [110, 223.5], [110, 207], [227, 207], [227, 329]], 0, 0.9);
    line(k, 'back', [[12.5, 4], [12.5, 14.5], [234, 14.5], [234, 4]], 0, 0.8, false);
    line(k, 'back', [[12.5, 342], [12.5, 332], [234, 332], [234, 342]], 0, 0.8, false);
    k.plate('back', [170, 216, 191.5, 325], 0, 1.6, m.shell, [], 2);
    k.box('back', [166, 218, 169.5, 322], 0, 14, m.shell);
    k.plate('back', [180, 267, 193, 278.5], 1.6, 2.4, m.shell, [], 5);
    k.disc('back', 186.5, 272.8, 3, 2.4, 4.4, m.metal);
    k.plate('back', [[25.5, 17], [36.5, 27], [36.5, 57.5], [25.5, 67], [14.5, 57.5], [14.5, 27]], 0.2, 1.6, m.rubber, [{ r: [16.5, 29.5, 34.5, 55], rad: 1 }]);
    k.plate('back', [16.5, 29.5, 34.5, 55], -1, 3.4, m.rubber, [{ pts: [[18.5, 34.5], [22, 31.5], [33, 31.5], [33, 53], [22, 53], [18.5, 50]] }], 1);
    k.box('back', [18.5, 31.5, 33, 53], -14, -12, m.dark);
    for (const [a, b] of [[27.4, 35], [23.5, 42], [27.4, 49]] as Pt[]) k.box('back', [a - 2, b - 0.8, a + 2, b + 0.8], -12, 1, m.metal);
    for (const v of [21.8, 62]) screw(k, 'back', 25.5, v, 1.6);
    for (const [u, v] of [[24, 7], [123, 7], [223, 7], [24, 339], [123, 339], [223, 339]] as Pt[]) screw(k, 'back', u, v, 0, 3);
    for (const v of [100, 246]) for (const u of [30.2, 35]) k.box('back', [u - 0.8, v - 10, u + 0.8, v + 10], 0, 0.2, m.dark);
  },
};
