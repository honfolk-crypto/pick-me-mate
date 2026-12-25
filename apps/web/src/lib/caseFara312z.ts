/**
 * SilverStone's FARA 312Z and 312X: one small steel tower for micro ATX boards behind two fronts of the FARA 511Z's kind, a
 * bulging mesh between two strips, lit on the 312Z and painted on the 312X. Read off the line drawings in their manual (the
 * open far side and the roof to scale; the back, the shroud, the lid's steel and the floor laid flat from slanted views) and
 * SilverStone's own straight-on pictures. Sources in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { litFront } from './caseFara51xz';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];

/** Wedge-shaped feet, one on each side: from x0 to x1 where they meet the floor and where they stand, and each one's [from, to] across at both heights, off the case's edge. */
export function wedgeFeet(k: CaseKit, x: { top: Pt; foot: Pt }, y0: number, h: number, across: [number, number, number, number][]) {
  const { W, m } = k;
  const y1 = y0 + h - 0.8;
  const [[a, b], [c, e]] = [x.top, x.foot];
  for (const [p, q, r, s] of across) for (const [z0, z1, w0, w1] of [[p, q, r, s], [W - q, W - p, W - s, W - r]] as [number, number, number, number][]) {
    const at = (u: number, y: number, z: number): P3 => [u, y, z];
    k.skin([[at(a, y0, z1), at(b, y0, z1)], [at(c, y1, w1), at(e, y1, w1)]], m.dark);
    k.skin([[at(b, y0, z0), at(a, y0, z0)], [at(e, y1, w0), at(c, y1, w0)]], m.dark);
    k.skin([[at(b, y0, z1), at(b, y0, z0)], [at(e, y1, w1), at(e, y1, w0)]], m.dark);
    k.skin([[at(a, y0, z0), at(a, y0, z1)], [at(c, y1, w0), at(c, y1, w1)]], m.dark);
    k.plate('bottom', [c, w0, e, w1], h - 1, h - 0.6, m.dark);
    k.plate('bottom', [c + 4, w0 + 4, e - 4, w1 - 4], h - 0.6, h, m.rubber, [], 3);
  }
}
const FLOOR = 389.6;
/** The steel ends here, and the plastic front starts. */
const STEEL = 370;

export const FARA_312Z_TRAY: TrayDetails = {
  cuts: [
    // For the processor's cable, then behind the processor, one corner cut off; and the corner for the cables from the ports.
    { r: [23, 12, 83.4, 28], rad: 4 },
    { r: [109, 12, 169.6, 28], rad: 4 },
    { pts: [[28.6, 57.4], [189.2, 57.4], [194.3, 62.6], [194.3, 166.8], [171, 191.4], [167.6, 193], [28.6, 193], [23.6, 188], [23.6, 62.4]] },
    { pts: [[315.6, 20], [334, 20], [334, 16.6], [348, 16.6], [351.6, 19.6], [351.6, 36.4], [321, 36.4], [315.6, 31]] },
    // Two tall openings beside the board.
    { r: [250.6, 64.8, 274.4, 175.8], rad: 4 },
    { r: [250.6, 194.8, 274.4, 275.6], rad: 4 },
  ],
  tiesV: ([[231.7, 80], [231.7, 148], [231.7, 242], [290.6, 60.4], [330.6, 60.4], [290.6, 193.4], [330.6, 193.4], [290.6, 267.6], [330.6, 267.6]] as Pt[]).map(([x, y]) => [x, y, 20]),
  screws: [[26.4, 291], [126.4, 291], [226.2, 291], [266.6, 291], [338.6, 291]],
  wells: [[288.9, 83], [288.9, 159.6], [349, 83], [349, 159.6], [111, 242.6], [206.5, 242.6], [204.6, 210]],
  taps: [[309, 111.6], [309, 141.4], [320, 152.8], [287.8, 93], [190.8, 21.4], [217.6, 23.2], [272.6, 25], [304.6, 23.2]],
  press: [[280.8, 73.6, 352, 174], [280.8, 213.6, 352, 254], [23.6, 197.6, 218.6, 283]],
};

const HEX: Pattern = { k: 'hex', p: 8.7, open: 0.72 };

/** The plastic front over the steel one: its strips lit, or `plain`. */
const front = (plain?: 1): CaseStyle['front'] => (k, _L, o) => {
  const { W, D, m } = k;
  // The steel front: open in the middle, with slots for the fans' screws on both edges.
  const slots: Hole[] = [42, 54, W - 54, W - 42].flatMap((u) => Array.from({ length: 3 }, (_, i): Hole => ({ r: [u - 2.2, 40 + i * 104, u + 2.2, 124 + i * 104], rad: 2.2 })));
  k.plate('front', [3, 6, W - 3, FLOOR - 4], STEEL - 1.5 - D, STEEL - D, m.shell, [{ r: [62, 40, W - 62, 354], rad: 8 }, ...slots], 1);
  // The plastic frame the fans sit in, and the fine filter behind the mesh.
  k.plate('front', [0.4, 0.6, W - 0.4, FLOOR], STEEL + 0.6 - D, STEEL + 2 - D, m.dark, [{ r: [24, 26, W - 24, 364], rad: 4 }], 2);
  for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [STEEL + 0.5, 0.4, 381, FLOOR] : [D - 381, 0.4, D - STEEL - 0.5, FLOOR], -1.5, 0, m.shell, [], 1);
  // The sides run on to the strips, bevelled at the top and bottom.
  const edge: Pt[] = [[381, 0.8], [401, 23], [401, FLOOR - 23], [381, FLOOR]];
  k.plate('side', [[379, 0.8], ...edge, [379, FLOOR]], -1.5, 0, m.shell);
  k.plate('far', [[D - 379, 0.8], ...edge.map(([x, y]): Pt => [D - x, y]), [D - 379, FLOOR]], -1.5, 0, m.shell);
  const bend = { side: 401, ends: 407, lean: [[12, 40], [12, 40]] as [Pt, Pt], flat: 1, wing: [20, 23] as Pt, steel: STEEL } as const;
  litFront(k, o, plain ? { ...bend, w: 26, lit: 6, y: [35, 354, FLOOR], plain } : { ...bend, w: 23.5, lit: 5, y: [34, 356, FLOOR] });
  k.plate('bottom', [[STEEL + 0.6, 0.5], [381, 0.5], [394, 14], [399, W / 2], [394, W - 14], [381, W - 0.5], [STEEL + 0.6, W - 0.5]], -0.5, 1, m.shell, [{ r: [STEEL + 2, 60, 390, W - 60], rad: 3 }]);
};

export const FARA_312Z: CaseStyle = {
  front1: 366,
  trayEnd: 353.6,
  back: {
    slots: 4,
    slotW: 104,
    vent: HEX,
    ventPts: [[101, 43.7], [186, 43.7], [186, 83], [194, 83], [194, 142], [186, 142], [186, 181.5], [101, 181.5], [101, 142], [94, 142], [94, 83], [101, 83]],
    ventScrews: [[90.4, 60], [195.4, 60], [90.4, 165], [195.4, 165]],
    covers: { k: 'hex', p: 5.4, open: 0.5 },
    cuts: ([[41, 79.5], [145.5, 184]] as Pt[]).flatMap(([a, b]) => [90.4, 195.4].map((u): Hole => ({ r: [u - 3, a, u + 3, b], rad: 3 }))),
  },
  tray: {},
  shroud: {
    // Holes over the power supply, bare where two screws sit, and one opening for cables.
    top: [{ r: [244, 150.6, 294, 175], rad: 2 }, { r: [18, 27, 224.6, 182], p: { k: 'hex', p: 7, open: 0.62 }, pts: [[18, 27], [224.6, 27], [224.6, 182], [140.6, 182], [140.6, 175.4], [103.6, 175.4], [103.6, 182], [18, 182]] }],
    side: [],
  },
  front: front(),
  top(k) {
    const { W, m } = k;
    const cover: Rect = [15, 63, 356, 210.4];
    k.plate('top', [0, 0.4, STEEL, W - 0.4], -1.4, 0, m.shell, [{ r: cover, rad: 4 }], 1);
    k.box('back', [1, 0.8, W - 1, 9], -1.4, 0.2, m.shell);
    k.plate('top', cover, -1.6, -0.2, m.dark, [{ r: [21, 69, 350, 204.4], rad: 3 }], 4);
    k.mesh('top', [21, 69, 350, 204.4], -0.8, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    // The steel under the lid: three rows of slots for the fans' screws, a narrow band of holes between two of them, and holes over the rest.
    const slots = [76, 97, 205.6].flatMap((z) => Array.from({ length: 6 }, (_, i) => pill([18.4 + i * 55.4, z - 2.7, 68.4 + i * 55.4, z + 2.7])));
    const [band, field]: Rect[] = [[20, 83, 348, 90], [13, 101.6, 353, 198.4]];
    k.plate('top', [3, 4, 364, W - 4], -6.4, -5, m.shell, [...slots, { r: band! }, { r: field! }], 1);
    for (const r of [band!, field!]) k.mesh('top', r, -5.6, { k: 'hex', p: 6.9, open: 0.6 }, [], 0, m.shell);
    // The buttons and ports, in one row along the far side.
    const z = 17.5;
    const square = (x: number, a: number, mt = m.shell) => {
      k.plate('top', [x - a, z - a, x + a, z + a], 0, 0.3, m.dark, [], 0.8);
      k.plate('top', [x - a + 0.7, z - a + 0.7, x + a - 0.7, z + a - 0.7], 0.3, 0.9, mt, [], 0.6);
    };
    square(338, 8);
    square(318, 4.4);
    square(182.7, 4.4);
    for (const s of [-4.4, 4.4]) k.disc('top', 304.8, z + s, 0.9, 0, 0.2, m.dark);
    ports(k, 'top', 'u', z, [['usb3', 285.4], ['jack', 269], ['jack', 254.7], ['usb3', 237.6]], 0);
  },
  bottom(k) {
    const { W, H, m } = k;
    // Holes under the power supply, with its four rubber feet, behind a filter held in six lugs.
    const f: Rect = [16.6, 37, 156, 164.4];
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [{ r: f, rad: 3 }, ...[292, 315].flatMap((x) => [62, 104, 145].map((z): Hole => (z === 104 ? { c: [x, z], rad: 2 } : { r: [x - 3, z - 7, x + 3, z + 7], rad: 1 }))), ...[178, 202].flatMap((x) => [62, 145].map((z): Hole => ({ r: [x - 3, z - 7, x + 3, z + 7], rad: 1 }))), { c: [178, 104], rad: 2 }, { c: [202, 100], rad: 2 }], 1);
    k.mesh('bottom', f, -1, { k: 'hex', p: 8.6, open: 0.66 }, [], 3, m.shell);
    for (const [x, z] of [[27.4, 51], [110.6, 51], [27.4, 153], [110.6, 153]] as Pt[]) k.disc('bottom', x, z, 7.4, -4.4, -0.8, m.rubber, 6.6);
    const q: Rect = [12, 28, 160, 172];
    k.plate('bottom', q, 0, 1, m.dark, [{ r: [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], rad: 3 }], 4);
    k.mesh('bottom', [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], 0.6, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    for (const r of [[28, 22, 38, 30], [102, 22, 112, 30], [28, 170, 38, 178], [102, 170, 112, 178], [6, 62, 14, 74], [6, 138, 14, 150]] as Rect[]) k.plate('bottom', r, 1, 2, m.shell, [], 2);
    // Four wedge feet, 23 mm wide.
    const h = H - FLOOR;
    wedgeFeet(k, { top: [0, 59.6], foot: [0, 48.6] }, FLOOR, h, [[1, 24, 1, 24]]);
    wedgeFeet(k, { top: [309.4, STEEL], foot: [321, STEEL] }, FLOOR, h, [[1, 24, 1, 24]]);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR), -5.4, -4, m.shell, [{ r: u(17, 17, 351, 372), rad: 3 }], 1);
      for (const [a, b] of [[12.7, 10.8], [356, 10.8], [12.7, 379.4], [356, 379.4], [32.2, 6.8], [189, 6.8], [222.3, 6.8], [318, 6.8]] as Pt[]) (k.disc(f, x(a), b, 3.2, -4, -3, m.dark, 2.7), k.disc(f, x(a), b, 1.3, -3, -2.9, m.metal));
      if (far) for (const y of [76, 310]) k.disc(f, x(356), y, 3, -4, -1.4, m.dark, 2.4);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 1, STEEL - 0.3, FLOOR], -4, 0, [27.6, 26, 31, 27], 1);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside a front radiator, as a strip along the glass.
    k.plate('side', [304, 295, 364, FLOOR - 3], -6.5, -5, m.shell);
    k.plate('top', [304, 187, 364, W - 5], -296.5, -295, m.shell);
    // The tray's rear part is folded up along its edge, and along its top.
    k.box('tray', [248.4, 41, 250.2, 295], 0, 3, m.shell);
    k.box('tray', [16, 39.2, 248, 41], 0, 3, m.shell);
    // Behind the tray: two plates for small drives, each on a tab and a thumbscrew, and the fans' hub.
    const dent = k.paint(k.shade(-0.3));
    for (const a of [31.6, 127.4]) {
      const r: Rect = [a, 195.6, a + 71, 289];
      k.plate('tray', r, -7, -5.6, m.shell, [], 4);
      k.plate('tray', [a + 68, 232.4, a + 89.4, 252.6], -7, -5.6, m.shell, [], 5);
      thumb(k, 'tray', a + 79.4, 242.6, -5);
      for (const [d, y, e] of [[12.4, 15.4, 11.4], [20.4, 23, 19.6]] as P3[]) k.plate('tray', [r[0] + d, r[1] + y, r[2] - e, r[3] - y], -7.3, -7, dent, [{ r: [r[0] + d + 0.8, r[1] + y + 0.8, r[2] - e - 0.8, r[3] - y - 0.8], rad: 2 }], 3);
      for (const x of [a + 4.4, a + 66.8]) for (const y of [204, 280.8]) k.disc('tray', x, y, 1.9, -7.4, -7, m.dark);
    }
    k.box('tray', [285, 92, 313, 164], -7, -5.4, k.paint('#17201b'));
    for (const y of [100, 115, 130, 145]) for (const x of [286, 305]) k.box('tray', [x, y, x + 7, y + 8], -13, -7, m.dark);
    // The drive cage in front of the power supply.
    const [c0, y0, c1, y1] = [194.6, 343.6, 306.4, 384];
    for (const x of [c0, c1 - 1.4]) k.plate('back', [6, y0, 154, y1], -x - 1.4, -x, m.shell, [{ r: [24, y0 + 10, 136, y1 - 10], rad: 3 }], 2);
    k.plate('top', [c0, 6, c1, 154], -y0 - 1.4, -y0, m.shell, [{ r: [c0 + 14, 24, c1 - 14, 136], rad: 3 }], 2);
    k.box('top', [c0 + 3, 8, c1 - 3, 150], -y1 + 4, -y1 + 8, m.dark);
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // On the back: the cover over the slots' screws, its two sliding locks, pressed outlines, screws and grips.
    k.plate('back', [136, 195, 161, 287], 0.2, 3, m.shell, [], 1.5);
    const line = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.8, q + 0.8, s - 0.8, t - 0.8], rad: Math.max(0.4, rad - 0.8) }], rad);
    for (const y of [213.8, 274]) (k.plate('back', [161, y - 3, 191, y + 3], 0, 0.2, m.dark, [], 3), thumb(k, 'back', 166, y, 5));
    frame([165.5, 224, 201, 261], 2);
    // Pressed into the steel over the slots.
    k.text('back', 'MADE IN CHINA', 103, 197.4, 4, 0.12, { color: k.shade(-0.4), weight: 700 });
    frame([17, 12, 203, 38], 1);
    frame([31, 295, 186, 383], 3);
    for (const u of [90.4, 195.4]) for (const [p, q] of [[37.5, 83], [142, 187.5]] as Pt[]) frame([u - 5.6, p, u + 5.6, q], 5.5);
    for (const [u, y] of [[54, 4.5], [163.7, 4.5], [19.3, 105.7], [19.3, 189.7], [49, 289.6], [128, 290], [199, 301.5], [40, 375.6], [152.6, 374.6], [64, 301.5], [54, 382], [163.7, 382]] as Pt[]) (k.disc('back', u, y, 2.7, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const u of [10.5, W - 10.5]) for (const y of [29.3, 356.5]) thumb(k, 'back', u, y, 5);
    for (const [u, q] of [[8.6, 1], [W - 9, -1]] as Pt[]) (k.plate('back', [u - 6, 145, u + 6, 246], 0, 3, m.shell, [], 5.5), k.plate('back', [u - 3 + q, 150, u + 3 + q, 241], 3, 6.5, m.shell, [], 3));
  },
};

/** The same case behind the plainer front. */
export const FARA_312X: CaseStyle = { ...FARA_312Z, front: front(1) };
