/**
 * Thermaltake's V100: a plain steel mid tower with a chamfered lid, a closed door over the front that draws its air past
 * its edge, two 5.25 inch bays and a bar over the card slots' screws. Read off the line drawings in the manual, whose
 * angles were solved from the board's screw points, and off Thermaltake's straight-on pictures of every side; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { frame, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];
const [D, W, H] = [450, 190, 470];
/** The back panel, the front of the steel, the front's plastic on the glass side and on the far side, the frame's lower edge. */
const [REAR, STEEL, NEAR, LIP, FLOOR] = [8, 415, 436, 446, 463];
/** The lid: how far its sides slope in and down, and its lower edge. */
const [IN, DROP, SEAM] = [16, 19, 32];
/** The power supply's cover: its top and where it opens for a front radiator. */
const [COVER, OPEN] = [370, 360];

const FINE: Pattern = { k: 'square', p: 1.7, open: 0.5 };
const HEX: Pattern = { k: 'hex', p: 12, open: 0.72 };
/** The lid's honeycomb, stepped in round the fans' slots. */
const COMB: Pt[] = [[78, 40], [148, 40], [152, 52], [208, 52], [212, 40], [280, 40], [280, 52], [300, 52], [300, 139], [280, 139], [280, 151], [212, 151], [208, 139], [152, 139], [148, 151], [78, 151], [78, 139], [58, 139], [58, 52], [78, 52]];
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const TT_V100_TRAY: TrayDetails = {
  open: [
    { r: [37.8, 82, 157.5, 206], rad: 6 },
    { r: [200, 85, 223.6, 150], rad: 4 },
    { r: [200, 185.5, 223.6, 249.7], rad: 4 },
    { r: [263.6, 74.5, 286.4, 140], rad: 4 },
    { r: [263.6, 173, 286.4, 236.7], rad: 4 },
    { r: [263.6, 268, 286.4, 332.3], rad: 4 },
    { r: [45, 296.5, 101.4, 313], rad: 2 },
    { r: [151, 296.5, 205, 313], rad: 2 },
  ],
  cuts: [
    { r: [27, 47, 52, 62.6], rad: 2 },
    { r: [187, 49, 231.6, 61], rad: 3 },
    { r: [327, 49, 365.4, 57.8], rad: 3 },
    ...[[72.6, 2], [84.3, 2], [98, 5.4], [115.8, 2], [127, 2], [140.4, 5.4]].flatMap(([y, h]): Hole[] => [[302.5, 325.3], [376, 394.4]].map(([a, b]) => ({ r: [a!, y! - h! / 2, b!, y! + h! / 2], rad: 0.9 }))),
    pill([302.5, 159, 366.7, 164.4]),
    pill([302.5, 252.7, 366.7, 258]),
    { pts: [[401, 185], [390, 185], [387, 188], [387, 228], [390, 231], [401, 231]] },
    { pts: [[401, 282], [390, 282], [387, 285], [387, 324], [390, 327], [401, 327]] },
  ],
  tiesU: [[52.7, 342.8, 15], [137, 342.8, 15], [225.4, 342.8, 15]],
  tiesV: [...at([70, 160], [57]), ...at([205, 221.7], [166.4, 267.5]), ...at([267, 284], [62, 154, 252, 344.5])].map(([x, y]): [number, number, number] => [x, y, 17]),
  wells: [[318, 207.7], [363, 207.7]],
  screws: at([302, 377.8], [176, 238.5, 273, 335.5]),
  taps: [[129.8, 57.6], ...at([40, 142, 232, 280, 340], [359.4])],
  holes: [[195, 343.4, 3]],
  press: [[30, 79, 162.5, 210], [30, 224, 165.6, 286], [192, 76, 231.6, 286], [300, 186.7, 378.4, 229.3], [300, 281.7, 378.4, 327.4], [298, 66, 397, 148]],
  etch: [['ATX', 70, 243, 3.4], ['MICRO ATX', 84, 253, 3.4], ['MINI ITX', 76, 263, 3.4]],
};

export const TT_V100: CaseStyle = {
  front1: STEEL,
  trayEnd: 402,
  back: {
    slots: 7,
    slotW: 102,
    covers: { k: 'bars', p: 6.4, open: 0.5 },
    vent: { k: 'hex', p: 8.9, open: 0.7, at: [125, 131.5] },
    ventPts: [[82, 69], [168, 69], [168, 97], [178, 101], [178, 162], [168, 166], [168, 196], [82, 196], [82, 166], [72, 162], [72, 101], [82, 97]],
    ventScrews: at([72.5, 177.5], [71, 176]),
    cuts: at([72.5, 177.5], [70, 173]).map(([z, y]): Hole => pill([z - 2.2, y, z + 2.2, y + 24])),
    outline: [[1.2, SEAM - 8], [W - 1.2, SEAM - 8], [W - 1.2, FLOOR - 1], [1.2, FLOOR - 1]],
    screws: [],
  },
  tray: { outline: [[21, 45], [402, 45], [402, 366], [21, 366]] },
  shroud: { edge: 6, side: [], mat: 'inner', top: [{ r: [186, 14, 226, 25], rad: 1 }, { r: [269, 18, 331, 35], rad: 3 }, { r: [255, 65, 340, 149], p: HEX, rad: 3 }, { r: [220, 46, 227, 52], rad: 0.6 }] },
  front(k) {
    const { m } = k;
    const u = (z: number) => W - z;
    // The plastic round the door: the lid's slope carried on over the ports, stepped back beside the door on the glass side.
    k.plate('front', [[7, 26], [7, 9], [IN + 2, 3], [W - IN, 3], [W - 1, DROP], [W - 1, FLOOR - 4], [W - 9, FLOOR + 3], [15, FLOOR + 3], [7, FLOOR - 4], [7, 437], [W - 6, 437], [W - 6, 26]], LIP - 2 - D, LIP - D, m.trim);
    k.quad([[STEEL, 0, u(IN)], [LIP, 3, u(IN + 2)], [LIP, 3, IN], [STEEL, 0, IN]], m.shell);
    k.quad([[STEEL, 0, IN], [LIP, 3, IN], [LIP, DROP, 1], [STEEL, DROP, 0.4]], m.trim);
    k.quad([[LIP, 3, u(IN + 2)], [STEEL, 0, u(IN)], [STEEL, DROP, u(0.4)], [LIP, 9, u(7)]], m.trim);
    k.quad([[LIP, 9, u(7)], [STEEL, DROP, u(0.4)], [NEAR, 28, u(0.6)], [LIP, 26, u(7)]], m.trim);
    k.plate('far', [[D - STEEL - 0.4, DROP], [D - LIP, DROP], [D - LIP, FLOOR - 4], [D - STEEL - 0.4, FLOOR]], -2, -0.6, m.shell);
    // Beside the door: a strip of air holes, and the plain wall behind it.
    const strip = Array.from({ length: 34 }, (_, i): Hole => ({ r: [NEAR - 5, 160 + i * 7.6, NEAR - 1.6, 164.4 + i * 7.6], rad: 0.8 }));
    k.plate('side', [[STEEL + 0.4, DROP], [NEAR, 28], [NEAR, FLOOR - 26], [LIP, FLOOR - 22], [LIP, FLOOR - 4], [STEEL + 0.4, FLOOR]], -2, -0.6, m.shell, strip);
    k.box('side', [NEAR, 28, NEAR + 1.4, FLOOR - 26], -8, -0.6, m.trim);
    k.mesh('side', [NEAR + 1.4, 30, LIP - 2, 436], -8, { k: 'level', p: 7.6, open: 0.5 }, [], 0, m.trim);
    k.plate('bottom', [STEEL + 0.4, 1, LIP, W - 1], FLOOR + 1 - H, FLOOR + 2.4 - H, m.trim, [{ pts: [[LIP - 5, 48], [LIP - 5, 142], [LIP - 18, 134], [LIP - 18, 56]] }]);
    // The door, over the whole front: two bay covers in it, set in a thin gap.
    const door: Rect = [7.6, 27, u(6.6), 437];
    k.plate('front', door, -7, 0, m.shell, [{ r: [15.6, 46, 175, 135], rad: 1 }], 1.2);
    for (const [a, b] of [[46.8, 90.4], [91.2, 134.2]]) k.plate('front', [16.4, a!, 174.2, b!], -3, -0.4, m.shell, [], 0.6);
    k.box('front', [15, 45, 176, 136], -8.4, -7.2, m.dark);
    // The row of ports in the lid's end: USB 3, two USB 2, microphone, headphones, reset, drive lamp, power.
    const [y, d] = [14.4, LIP - D];
    ports(k, 'front', 'u', y, [['usb3', 54], ['usb', 72], ['usb', 90], ['jack', 104.8], ['jack', 117.4]], d, true);
    k.disc('front', 135, y, 4.8, d, d + 0.3, m.dark);
    k.disc('front', 135, y, 4.2, d + 0.3, d + 1.2, m.trim, 3.8);
    k.disc('front', 148, y, 1.2, d, d + 0.2, k.paint('#5a2a1c', { roughness: 0.4 }));
    k.plate('front', [156, 6.4, 176, 21.6], d, d + 0.3, m.dark, [], 2);
    k.plate('front', [156.8, 7.2, 175.2, 20.8], d + 0.3, d + 1.6, m.trim, [], 1.8);
    k.text('front', 'tt', 166, 14.4, 4, d + 1.7, { weight: 600, spacing: 0, color: '#77797e' });
    // The steel behind it: ears for three 120 mm or two 140 mm fans each side of one opening, two thin bars across.
    const e = STEEL - D;
    const half: Pt[] = [[44, 64], [44, 90], [62, 98], [62, 170], [42, 178], [42, 200], [62, 208], [64, 246], [62, 288], [42, 297], [42, 318], [62, 326], [62, 404], [44, 412], [44, 446]];
    k.plate('front', [1.6, SEAM, W - 1.6, FLOOR - 1], e - 1.2, e, m.inner, [
      { pts: [...half.map(([q, v]): Pt => [94 + q, v]), ...[...half].reverse().map(([q, v]): Pt => [94 - q, v])] },
      ...[-1, 1].flatMap((s) => [[52.5, 62, 86], [52.5, 176, 202], [52.5, 295, 321], [52.5, 414, 434]].map(([q, a, b]): Hole => pill([94 + s * q! - 2.2, a!, 94 + s * q! + 2.2, b!]))),
      ...[-1, 1].flatMap((s) => [[70, 180, 198], [70, 299, 317]].map(([q, a, b]): Hole => pill([94 + s * q! - 2.2, a!, 94 + s * q! + 2.2, b!]))),
      ...[[40, 40, 84, 56], [106, 40, 150, 56]].map((r): Hole => ({ r: r as Rect, rad: 2 })),
    ]);
    for (const v of [188, 307]) k.box('front', [40, v - 3, 148, v + 3], e - 1.4, e - 0.2, m.inner);
  },
  top(k) {
    const { m } = k;
    const r: Rect = [36, 22, 328, 167];
    // The lid: chamfered down both sides, a pressed well with a honeycomb and fan slots, and a magnetic filter in it.
    k.plate('top', [REAR, IN, STEEL, W - IN], -1.4, 0, m.shell, [{ r, rad: 7 }]);
    for (const [z0, z1] of [[IN, 0.4], [W - IN, W - 0.4]] as Pt[]) {
      const a: P3[] = [[REAR, 0, z0], [STEEL, 0, z0], [STEEL, DROP, z1], [REAR, DROP, z1]];
      k.quad(z0 < 90 ? [a[1]!, a[0]!, a[3]!, a[2]!] : a, k.paint(k.shade(-0.25)));
    }
    k.box('side', [REAR, DROP, STEEL, SEAM - 0.5], -1.8, -0.4, m.shell);
    k.box('far', [D - STEEL, DROP, D - REAR, SEAM - 0.5], -1.8, -0.4, m.shell);
    k.plate('back', [[IN, 0], [W - IN, 0], [W - 0.6, DROP], [W - 0.6, SEAM], [W - 15, SEAM], [W - 15, 43], [15, 43], [15, SEAM], [0.6, SEAM], [0.6, DROP]], 0, 1.2, m.shell);
    const cut: Hole[] = [
      ...at([48, 309], [33.4, 158]), ...at([68, 291], [43, 147.6]),
      ...at([169, 191], [33.4, 158]), ...at([170, 190], [43, 147.6]),
    ].map(([x, z]): Hole => pill([x - 7, z - 2.2, x + 7, z + 2.2]));
    k.plate('top', r, -3.4, -2.4, m.shell, [...cut, { pts: COMB }], 7);
    k.mesh('top', COMB, -2.9, HEX);
    frame(k, 'top', [r[0] + 10, r[1] + 10, r[2] - 10, r[3] - 10], 9, -0.7, -0.2, m.dark);
    k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -0.5, FINE, [], 6, m.dark);
    k.text('top', 'Thermaltake', 430, 106, 6, 0.1 - 1.8, { weight: 600, spacing: 0, color: '#7d7f84', turn: Math.PI / 2 });
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const net: Rect = [13, 39, 161, 149];
    k.plate('bottom', [REAR, 0.6, STEEL, W - 0.6], d - 1.6, d, m.shell, [
      ...Array.from({ length: 7 }, (_, i): Hole => pill([26 + i * 18.4, 50, 34 + i * 18.4, 138])),
      ...at([18, 204.5, 394], [20, 170]).map((c): Hole => ({ c, rad: 3.4 })),
    ]);
    k.mesh('bottom', net, d + 1.2, FINE, [], 3, m.dark);
    frame(k, 'bottom', [net[0] + 1.6, net[1] + 1.6, net[2] - 1.6, net[3] - 1.6], 1.6, d, d + 1.6, m.dark);
    for (const [a, b] of at([13, 161], [82, 106])) k.box('bottom', [a - 2, b - 3, a + 2, b + 3], d, d + 1.8, m.dark);
    // Pressed panels round the drive cage's screws, and grips for the filter.
    line(k, 'bottom', [[183, 39.7], [380, 39.7], [383, 43], [383, 145], [380, 147.8], [183, 147.8], [180, 145], [180, 43]], d, 1.2);
    line(k, 'bottom', [[232, 51.5], [358, 51.5], [362, 56], [362, 134], [358, 138.7], [232, 138.7], [228, 134], [228, 56]], d, 1.2);
    for (const [x, z] of at([238, 336], [65, 110])) (k.disc('bottom', x, z, 5.6, d, d + 1.4, m.shell, 4.4), k.disc('bottom', x, z, 2.8, d + 1.4, d + 1.9, m.metal));
    for (const [x, z] of at([225, 349], [46, 142])) k.disc('bottom', x, z, 3, d, d + 0.9, m.metal, 2.6);
    for (const [x, z] of [[205, 154], [260, 156], [303, 156], [337, 142]] as Pt[]) k.disc('bottom', x, z, 1.7, d, d + 0.1, m.dark);
    for (const z of [26, 164]) line(k, 'bottom', box([112, z - 7, 148, z + 7]), d, 1.2);
    for (const z of [58, 130]) line(k, 'bottom', box([3 + REAR, z - 15, 17 + REAR, z + 15]), d, 1.2);
    // The feet: wedges with rubber pads.
    for (const [a, b, c, e] of [[41, 102, 49, 88], [319, 380, 333, 372]] as const) for (const [z0, z1] of [[5, 36], [W - 36, W - 5]] as Pt[]) {
      k.taper('bottom', [a, z0, b, z1], [c, z0 + 3, e, z1 - 3], d, H - 2 - k.floor, m.trim);
      k.box('bottom', [c + 2, z0 + 5, e - 2, z1 - 5], H - 2 - k.floor, H - k.floor, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const x = (q: number) => (f === 'side' ? q : D - q);
      const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const p = (pts: Pt[]) => pts.map(([a, b]): Pt => [x(a), b]);
      // The steel round the opening: folded corners with screws, slots for the panel's hooks.
      k.plate(f, r(REAR + 1, SEAM, STEEL - 1, FLOOR - 0.6), -4.4, -3.2, m.inner, [
        { r: r(22, 45, 399, 452), rad: 1.6 },
        ...[43, 188, 341].flatMap((a) => [36.6, 456].map((y): Hole => ({ r: r(a, y - 1.3, a + 20, y + 1.3), rad: 1.2 }))),
      ]);
      for (const [a, s] of [[14, 1], [407, -1]] as Pt[]) for (const [y, t] of [[38, 1], [456, -1]] as Pt[]) {
        k.plate(f, p([[a - s * 4, y - t * 3], [a + s * 11, y - t * 3], [a + s * 11, y + t * 7], [a + s * 4, y + t * 14], [a - s * 4, y + t * 14]]), -3.2, -2.4, m.inner);
        screw(k, f, x(a + s * 4), y + t * 2, -2.4);
        for (const [q, v] of [[1, 9], [8, 4]] as Pt[]) k.disc(f, x(a + s * q), y + t * v, 1.3, -2.4, -2.3, m.dark);
      }
      for (const a of [57, 160, 229, 288]) if (f === 'far') screw(k, f, x(a), 36.6, -3.2);
      for (const [a, y] of at([13, 408], [60, 427])) k.disc(f, x(a), y, 1.6, -3.2, -3.1, m.dark);
      if (f === 'side' && o.open) continue;
      // The panel: one large raised field, folded round the back with a grip, two thumbscrews.
      k.plate(f, r(REAR, SEAM, STEEL, FLOOR - 0.6), -1.6, -0.4, m.shell, [], 0.6);
      const field = (g: number): Pt[] => {
        const [a, b, c, e, q] = [43 + g, 75 + g, 361 - g, 415 - g, 9];
        return p([[a + q, b], [c - q, b], [c - 2.6, b + 2.6], [c, b + q], [c, e - q], [c - 2.6, e - 2.6], [c - q, e], [a + q, e], [a + 2.6, e - 2.6], [a, e - q], [a, b + q], [a + 2.6, b + 2.6]]);
      };
      k.loft(f, field(0), field(2.4), -0.4, 0, m.shell);
      line(k, f, field(-0.4), -0.35, 0.7);
    }
    for (const s of [0, 1]) {
      if (s && o.open) continue;
      const z = (q: number) => (s ? W - q : q);
      k.box('back', s ? [W - 9, SEAM, W - 0.5, FLOOR - 1] : [0.5, SEAM, 9, FLOOR - 1], 0, 1.2, m.shell);
      k.plate('back', ([[0.5, 206], [3, 206], [6.4, 213], [6.4, 282], [3, 289], [0.5, 289]] as Pt[]).map(([a, b]): Pt => [z(a), b]), 1.2, 5, m.trim);
      for (const y of [63, 435]) thumb(k, 'back', z(4), y, 7);
      for (const y of [142, 356]) k.disc('back', z(4), y, 1.6, 1.2, 1.3, m.dark);
    }
  },
  inside(k) {
    const { m } = k;
    // The cover runs on to the front past the opening for a radiator.
    const s = W - 6;
    k.plate('side', [OPEN, COVER, 399, FLOOR - 3], s - 1.5 - W, s - W, m.inner);
    k.box('top', [OPEN, 152, 399, s], -COVER - 1.5, -COVER, m.inner);
    k.box('top', [OPEN, k.trayZ, 399, 17], -COVER - 1.5, -COVER, m.inner);
    for (const [x, z] of at([244, 350], [54, 158.6])) (k.disc('top', x, z, 5.6, -COVER, -COVER + 1.6, m.inner, 4.6), k.disc('top', x, z, 2.2, -COVER + 1.6, -COVER + 1.7, m.dark));
    for (const [x, z] of [[238, 62], [320, 60], [255, 154], [335, 154], [120, 168], [260, 168]] as Pt[]) k.disc('top', x, z, 1.7, -COVER, -COVER + 0.1, m.dark);
    // The plate that holds the glass side of the two 5.25 inch bays: its far side is slotted in the tray.
    const bay = -11;
    k.plate('side', [[385, 56], [392, 50], [STEEL - 2, 50], [STEEL - 2, 146], [381, 146], [381, 60]], bay - 1.2, bay, m.inner, [72, 82, 97, 113, 123, 138].map((y, i): Hole => ({ r: [387, y - (i % 3 === 2 ? 3 : 1.2), 410, y + (i % 3 === 2 ? 3 : 1.2)], rad: 1 })));
    k.plate('front', [-bay, 50, 24, 146], 381 - D, 382.2 - D, m.inner);
    // The drive cage on the floor: two plastic trays that slide out on the far side.
    const [x0, x1] = [230, 351];
    for (const x of [x0, x1 - 1.4]) k.plate('front', [W - 160, COVER + 6, W - 14, FLOOR - 3], x - D, x + 1.4 - D, m.inner, [{ r: [60, COVER + 20, 140, FLOOR - 20], rad: 8 }]);
    k.plate('top', [x0, 14, x1, 160], -COVER - 7.4, -COVER - 6, m.inner, [{ r: [250, 40, 330, 130], rad: 6 }]);
    for (const y of [COVER + 32, COVER + 70]) {
      k.plate('top', [x0 + 3, 16, x1 - 3, 156], -y - 3, -y, m.dark, [0, 1, 2, 3].map((i): Hole => ({ r: [x0 + 12 + i * 26, 30, x0 + 30 + i * 26, 142], rad: 3 })));
      for (const x of [x0 + 3, x1 - 6]) k.box('side', [x, y - 18, x + 3, y], 16 - W, 156 - W, m.dark);
      k.plate('far', [[D - x1 + 4, y - 8], [D - x1 + 26, y - 3], [D - x0 - 26, y - 3], [D - x0 - 4, y - 8], [D - x0 - 4, y + 4], [D - x1 + 4, y + 4]], -16, -13, m.dark);
    }
    // Rubber pads for the power supply on the floor.
    for (const [x, z] of at([22, 158], [46, 146])) k.disc('top', x, z, 6, -FLOOR + 1.6, -FLOOR + 3.4, m.rubber, 5.4);
    // The back: the lid's screws, the bar over the card slots' screws, pressed panels.
    for (const z of [29, 94.6, 160.4]) screw(k, 'back', z, 40.4, 1.2);
    k.plate('back', [125, 206, 157, 355], 0, 7, m.trim, [], 1);
    k.box('back', [144, 207, 145, 354], 7, 7.1, k.paint(k.shade(-0.4)));
    for (let i = 0; i < 7; i++) k.plate('back', [147, 213 + i * 19.6, 156, 222 + i * 19.6], 7, 7.1, m.dark, [], 4);
    k.disc('back', 151, 281, 4.6, 7.1, 12, m.dark, 4.2);
    line(k, 'back', [[161, 212], [178, 212], [180, 215], [180, 348], [178, 351], [161, 351], [159, 348], [159, 215]], 0, 1);
    for (const [a, b] of [[14, 78], [94, 169]] as Pt[]) line(k, 'back', [[a, 362], [b, 362], [b + 1.6, 365], [b, 368], [a, 368], [a - 1.6, 365]], 0, 0.9);
    line(k, 'back', [[78, 64], [172, 64], [172, 92], [183, 98], [183, 165], [172, 171], [172, 201], [78, 201], [78, 171], [67, 165], [67, 98], [78, 92]], 0, 0.9);
    k.box('back', [67.6, 47, 74, 56], 0, 0.1, m.dark);
    for (const [z, y] of [[86, 365], [177, 386], [177, 436]] as Pt[]) screw(k, 'back', z, y, 0);
    k.text('back', 'MADE IN CHINA', 124, 54, 4.6, 0.1, { weight: 600, color: k.shade(-0.25) });
  },
};
