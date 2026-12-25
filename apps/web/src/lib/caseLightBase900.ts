/**
 * be quiet! Light Base 900 DX and FX (2024), from be quiet!'s straight-on pictures of the front, the back and the lid
 * (3 px to the millimetre) and a photo of the open case, where the motherboard's holes set the scale. The two are the
 * same case; the FX comes with four lit fans. Heights are from the lid, depths from the back edge, widths across the
 * front from the glass side and across the back from the far side.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The steel back sits a little inside the lid and the base. */
const REAR = 5;
const BASE = 468;
/** The band with the ports, across the front from the glass side. */
const BAND = [229, 256] as const;
/** The five ribs beside it, by their near edge from the far side. */
const RIBS = [0, 15.6, 31.2, 46.8, 62.4];
const RIB = 8.6;
/** The bracket for the side fans, further back than the tray. */
const BRACKET = -12;

const HEX: Pattern = { k: 'hex', p: 6.7, open: 0.72 };
const FINE: Pattern = { k: 'round', p: 3.2, open: 0.36 };
/** The filters: small holes in a frame of level bars. */
const FILTER: Pattern = { k: 'round', p: 2.6, open: 0.4 };

const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

export const LIGHT_BASE_900_TRAY: TrayDetails = {
  open: [
    { r: [232, 97, 272, 243], rad: 6, rim: 3, slit: 'line', white: 1 },
    { r: [231, 253.5, 274, 353], rad: 6, rim: 3, slit: 'line', white: 1 },
    { r: [29, 388, 129, 438], rad: 6, rim: 3, slit: 'line', white: 1 },
    { r: [167, 388, 265.5, 438], rad: 6, rim: 3, slit: 'line', white: 1 },
  ],
  cuts: [
    { r: [45.8, 39.2, 132.5, 68.4], rad: 5 },
    { r: [170, 39.2, 256.4, 68.4], rad: 5 },
    { r: [40.7, 75, 165.6, 98.3], rad: 3 },
    { r: [178.4, 75, 226, 98.3], rad: 3 },
    { pts: [[22, 108], [215, 108], [215, 248], [182, 248], [182, 238], [22, 238]] },
    { r: [26.7, 301.6, 168.4, 328], rad: 3 },
    { r: [179, 303, 223.7, 329], rad: 3 },
    { r: [29.5, 360.5, 168.4, 383], rad: 3 },
    { pts: [[178, 362.6], [237, 362.6], [237, 377], [250, 377], [250, 383], [178, 383]] },
    { r: [292, 83, 315, 232], rad: 3 },
    { r: [292, 261, 309, 374], rad: 3 },
  ],
  taps: [[178.6, 272.5], [173.8, 291], [173.8, 311], [178.6, 345.5], [213.8, 345.5], [20.2, 289.6]],
  screws: [[286, 42.5], [283, 246], [281, 412]],
  hooks: [[213.8, 271]],
  press: [[73, 253.6, 135, 294], [288.6, 6, 289, 440]],
  etch: [['be quiet!', 104, 261, 5], ['M/B MOUNTING INDEX', 104, 270, 3.4], ['A - ATX', 88, 277, 3], ['E - E-ATX', 90, 282.5, 3], ['M - MICRO ATX', 95, 288, 3]],
};

export const LIGHT_BASE_900: CaseStyle = {
  front1: 524,
  trayEnd: 322,
  paleFilter: 1,
  back: {
    slots: 8,
    slotW: 104,
    rotates: 1,
    vent: HEX,
    ventPts: [[203.6, 86.6], [287, 86.6], [287, 120.8], [315.4, 120.8], [315.4, 195], [287, 195], [287, 228.8], [203.6, 228.8], [203.6, 195], [176.4, 195], [176.4, 120.8], [203.6, 120.8]],
    cuts: [
      ...[179.3, 190, 295.6, 305.7].flatMap((z) => [87, 203].map((y) => ({ r: [z, y, z + 5.6, y + 25.6] as Rect, rad: 2.7 }))),
      { r: [121, 407.5, 155.5, 420], rad: 2 },
      { r: [241.7, 411.6, 276, 420], rad: 2 },
      { pts: [[102, 286], [108.4, 286], [108.4, 293.4], [104, 293.4]] },
      { pts: [[277, 286], [283, 286], [280.6, 293.4], [277, 293.4]] },
    ],
    covers: { k: 'hex', p: 3.2, open: 0.62 },
    screws: [],
  },
  tray: { bottom: BASE - 20 },
  front(k, _L, o) {
    const { W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    // The glass, printed along its top and its foot.
    k.plate('front', [3.8, 0.4, BAND[0] - 0.4, BASE - 0.4], -6, 0, m.glass, [], 0.6);
    k.plate('front', [3.8, 0.4, BAND[0] - 0.4, BASE - 0.4], -6.5, -6.1, frit, [{ r: [4.4, 34.4, BAND[0] - 1, 434] }], 0.6);
    // The steel behind it: along the top and the foot, and the post beside the glass.
    k.box('front', [6, 2, W - 2, 20], -40, -8, m.inner);
    k.box('front', [6, BASE - 20, W - 2, BASE - 2], -40, -8, m.inner);
    k.box('front', [213, 20, BAND[0], BASE - 20], -40, -9, m.inner);
    // The band with the buttons and the ports: brushed silver on the white case.
    const band = o.white ? k.paint('#bcb9b3', { metalness: 0.6, roughness: 0.45 }) : m.shell;
    k.box('front', [BAND[0], 0.3, BAND[1], BASE], -40, -0.4, band);
    const u = 242.8;
    const ink = k.paint(k.shade(o.white ? -0.5 : 1.2));
    k.ring('front', u, 154, 3.2, 0.35, -0.3, ink);
    k.disc('front', u, 154, 3, -0.4, 0, band);
    ports(k, 'front', 'v', u, [['c', 174], ['usb', 197.5], ['usb', 271], ['jack', 290.5]], -0.4);
    k.ring('front', u, 309.6, 3.2, 0.35, -0.3, ink);
    k.ring('front', u, 309.6, 1.1, 0.3, -0.3, ink);
    // The power button is a square with a lit bar.
    line(k, 'front', box([BAND[0] + 0.4, 220.8, BAND[1] - 0.4, 247]), -0.4, 0.5);
    k.box('front', [BAND[0] + 0.9, 221.4, BAND[1] - 0.6, 246.4], -0.4, 0, m.shell);
    k.box('front', [u - 1.6, 225.4, u + 1.6, 242], 0, 0.2, o.light());
    // Five ribs with a strip of light between each two.
    k.box('front', [BAND[1], 8, W - 0.6, BASE - 8], -40, -8, m.shell);
    for (const z of RIBS) k.box('front', [W - z - RIB, 0, W - z, BASE], -8, 0, m.shell);
    for (const z of RIBS.slice(1)) k.box('front', [W - z, 4.6, W - z + 15.6 - RIB, BASE - 4.6], -8, -4.6, o.light());
  },
  top(k, _L, o) {
    lid(k, 'top', o.white);
    const { D } = k;
    for (const z of RIBS.slice(1)) k.box('top', [4, z - 15.6 + RIB, D - 4.6, z], -8, -4.6, o.light());
    k.text('top', 'be quiet!', 442, 84.8, 11, 0.1, { weight: 800, spacing: -0.02, color: o.white ? '#ffffff' : k.shade(3) });
  },
  bottom(k, _L, o) {
    lid(k, 'bottom', o.white);
    const { W, m } = k;
    // Four hoops of steel for feet, that can be moved to stand the case on its side.
    const f = k.H - k.floor;
    for (const [a, b] of [[8, 56], [476, 524]] as const) for (const [p, q] of [[13, 45], [W - 49.5, W - 17.5]] as const) {
      k.box('bottom', [a + 4, p, b - 4, q], 0, 1.8, m.shell);
      k.box('bottom', [a, p, a + 2.4, q], 1, f, m.shell);
      k.box('bottom', [b - 2.4, p, b, q], 1, f, m.shell);
      k.box('bottom', [a, p, b, q], f - 3.4, f - 1.2, m.shell);
      k.box('bottom', [a + 4, p + 2, b - 4, q - 2], f - 1.2, f, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [REAR, 0.6, D - 0.2, BASE - 0.6], -6, 0, [26, 34, 0.4, 34], 0.6, o.white ? m.shell : m.frit);
    // The frame the glass hangs on, with the keyholes for its pegs.
    const pegs = [[37, 6], [262, 6], [488, 6]].flatMap(([x, y]) => [y, BASE - y - 14].map((v) => ({ r: [x - 5, v + 2, x + 5, v + 9] as Rect, rad: 2 })));
    k.plate('side', [REAR + 1, 3, D - 8, BASE - 3], -10, -8, m.inner, [{ r: [28, 22, D - 32, BASE - 22], rad: 3 }, ...pegs], 1);
    // The far panel: small holes to its edges, a filter behind them, and four pegs.
    const r = on(k, 'far', [REAR + 1, 9.5, 524, BASE - 9.5]);
    const area: Rect = [r[0] + 7, r[1] + 7, r[2] - 7, r[3] - 7];
    k.plate('far', r, -3, -0.8, m.shell, [{ r: area, rad: 2 }], 1.5);
    k.mesh('far', area, -1.6, FINE, [], 2);
    k.mesh('far', area, -5, FILTER, [], 2, o.white ? m.inner : m.dark);
    for (const x of [46, 484]) for (const y of [21, BASE - 21]) {
      const u = D - x;
      k.plate('far', [u - 8.5, y - 3.6, u + 8.5, y + 3.6], -2, 0, m.shell, [], 3.4);
    }
    for (let i = 1; i < 8; i++) {
      const y = area[1] + (i * (area[3] - area[1])) / 8;
      k.box('far', [area[0], y - 2, area[2], y + 2], -7, -5.2, o.white ? m.inner : m.dark);
    }
  },
  inside(k, _L, o) {
    const { D, m } = k;
    for (const q of k.rails) q.cut = 1;
    // The bracket for the side fans: a window between two double rows of slots.
    const win: Rect = [354, 40, 439, 430];
    const slots = [334.2, 343.8, 448.8, 458.4].flatMap((x) => [0, 1, 2, 3, 4, 5, 6].map((i) => ({ r: [x - 2.1, 24 + i * 60, x + 2.1, 78 + i * 60] as Rect, rad: 2 })));
    k.plate('tray', [322, 12, D - 41, BASE - 20], BRACKET - 1.4, BRACKET, m.inner, [{ r: win, rad: 3 }, ...slots], 1);
    k.plate('tray', [320.8, 12, 322, BASE - 20], BRACKET, 0, m.inner);
    // The slot the card holder slides in, and the holder.
    k.plate('tray', [310, 206, 320, 374], 0, 1.4, m.inner, [{ r: [313.4, 209, 316.6, 371], rad: 1.6 }], 2);
    k.box('tray', [305, 392, 321, 404], 1.4, 9, m.inner);
    k.box('tray', [308.5, 393.5, 316.5, 402.5], 9, 74, m.inner);
    k.box('tray', [294, 390, 317, 406], 74, 81, m.inner);
    k.disc('tray', 312.5, 398, 5.4, 9, 18, m.dark);
    // Behind the tray: the plate two drives hang on, over the cables, and the cage under the power supply.
    const flap = -88;
    k.plate('tray', [245, 14, 322, BASE - 16], flap, flap + 1.4, m.inner, [], 8);
    line(k, 'tray', box([252, 28, 315, BASE - 30]), flap, 0.8);
    for (const x of [257.5, 306]) for (const y of [73, 146, 236, 296]) {
      k.disc('tray', x, y, 5, flap - 2, flap, o.white ? m.shell : m.rubber);
      k.disc('tray', x, y, 1.8, flap - 3, flap - 1.9, m.metal);
    }
    k.plate('tray', [10, 256, 136, 257.6], -92, -22, m.inner);
    k.plate('tray', [20, 268, 126, 366], -84, -82.6, m.inner, [], 2);
    k.plate('tray', [20, 366, 126, 367.4], -84, -40, m.inner);
    for (const x of [20, 124.8]) k.plate('tray', [x, 258, x + 1.2, 367], -84, -40, m.inner, [], 0);
    // The hub for fans and lights on the floor of the rear chamber.
    k.box('bottom', [150, 30, 246, 52], -30, -28.4, k.paint('#23352a'));
    for (let i = 0; i < 6; i++) k.box('bottom', [156 + i * 14.4, 34, 166 + i * 14.4, 41], -38, -30, o.white ? m.shell : m.dark);
    // The back: the pressed places for the fan's screws, the cover beside the slots, and the screws.
    for (const z of [174.5, 289.4]) for (const y of [82.4, 198.4]) line(k, 'back', box([z, y, z + 25.6, y + 34.6]), 0, 0.9);
    k.plate('back', [230, 249, 268, 399], 0, 1, m.shell, [], 2);
    line(k, 'back', [[224, 234], [276.5, 234], [276.5, 412], [226, 412]], 0, 0.7, false);
    line(k, 'back', box([15, 82, 94, 88.4]), 0, 0.8);
    for (const [a, b] of [[11, 18.7], [310.6, 318]] as const) k.plate('back', [a, 262.6, b, 323], 0, 2.4, m.shell, [], 2.4);
    for (const y of [19, 433]) for (const z of [15.5, 314.5]) thumb(k, 'back', z, y, 6);
    for (const y of [20.7, 447]) thumb(k, 'back', 210.5, y, 6);
    for (const y of [14.5, 453]) k.plate('back', [195, y - 8, 226, y + 8], 0, 0.8, m.shell, [], 2);
    for (const [z, y] of [[30.7, 20], [103.4, 20], [161.9, 20], [294.4, 20], [30.7, 448], [103.4, 448], [161.9, 448], [294.4, 448], [135.7, 70.8], [166, 80.2], [166, 234.9], [99.8, 265.6], [261.7, 236.8], [235.9, 271.4], [235.9, 371.9], [279.5, 308.2], [279.5, 391.6], [28.4, 382.6], [72, 382.6]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};

/** The lid and the underside are the same: slots along the glass side, the band, and the ribs from the front. */
function lid(k: CaseKit, f: 'top' | 'bottom', white?: boolean) {
  const { D, W, m } = k;
  const v0 = W - BAND[0];
  const slots = Array.from({ length: 14 }, (_, i) => ({ r: [12, v0 + 13.3 + i * 15.55 - 3.4, D - 17, v0 + 13.3 + i * 15.55 + 3.4] as Rect, rad: 2.6 }));
  k.plate(f, [2, v0 + 0.2, D - 6.6, W - 6.6], -2, 0, m.shell, slots, 1);
  k.box(f, [2, W - BAND[1], D - 40, v0], -8, -0.3, white ? k.paint('#bcb9b3', { metalness: 0.6, roughness: 0.45 }) : m.shell);
  k.box(f, [2, 2, D - 40, W - BAND[1]], -10, -8, m.shell);
  for (const z of RIBS) k.box(f, [0, z, D - 8, z + RIB], -8, 0, m.shell);
  // The rim round the lid, down to the back and the glass.
  k.box(f, [2, W - BAND[1], 4, W - 6.6], -10, -1.9, m.shell);
  // The dust filter: three windows with level bars and slanted struts, in a plastic frame.
  const y: Rect = [26, v0 + 6, D - 34, W - 12];
  k.mesh(f, y, -5, { k: 'round', p: 2.2, open: 0.42 }, [], 2, white ? m.inner : m.dark);
  const bar = white ? m.inner : m.dark;
  for (const c of [116, 156, 278, 316, 440, 478]) for (let i = 0; i < 14; i++) {
    const v = v0 + 13.3 + i * 15.55;
    const x = c + (i % 2 ? 9 : 0);
    if (x > y[0] + 8 && x < y[2] - 12) k.quad([[x, h(k, f, -3.4), v - 5], [x + 5, h(k, f, -3.4), v - 5], [x + 11, h(k, f, -3.4), v + 5], [x + 6, h(k, f, -3.4), v + 5]], bar);
  }
  // The steel under it, with three openings and rows of slots for the fans' screws.
  const open: Rect[] = [[61, v0 + 44, 187, W - 40], [195, v0 + 44, 323, W - 40], [331, v0 + 44, 461, W - 40]];
  const c = 217;
  const lines = [c - 62.3, c - 52.5, c + 52.5, c + 62.3].flatMap((v) => [0, 1, 2, 3, 4, 5].map((i) => ({ r: [36 + i * 76, v - 2.2, 106 + i * 76, v + 2.2] as Rect, rad: 2 })));
  k.plate(f, [REAR + 1, W - BAND[1], D - 40, W - 8], -16, -14.6, m.inner, [...open.map((r) => ({ r: [r[0], Math.max(r[1], c - 48), r[2], Math.min(r[3], c + 48)] as Rect, rad: 3 })), ...lines], 1);
}

/** A height below the lid, or above the underside, as the height the kit's four-cornered pieces are given in. */
function h(k: CaseKit, f: 'top' | 'bottom', d: number): number {
  return f === 'top' ? -d : k.floor + d;
}
