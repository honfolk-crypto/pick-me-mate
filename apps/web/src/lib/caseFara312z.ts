/**
 * SilverStone's FARA 312Z: a small steel tower for micro ATX boards behind the FARA 511Z's kind of front, a bulging
 * mesh between two lit strips. Read off SilverStone's own straight-on pictures of the front, back, main side through its
 * glass, and open far side; the motherboard's screws set the scale inside. No picture shows its roof or floor: those
 * are guesses, drawn like the FARA 511Z's. Sources in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { litFront } from './caseFara51xz';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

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
const STEEL = 366;

export const FARA_312Z_TRAY: TrayDetails = {
  cuts: [
    { r: [27.1, 11, 85.9, 29], rad: 3 },
    { r: [112.2, 11, 171.1, 29], rad: 3 },
    // Behind the processor, one corner cut off; and the corner for the cables from the ports.
    { pts: [[31, 60.2], [193, 60.2], [195.9, 63], [195.9, 168.4], [170.6, 193.3], [31, 193.3], [28, 190.3], [28, 63.2]] },
    { pts: [[319, 30], [328, 30], [332, 17], [352, 17], [355, 21], [355, 37], [319, 37]] },
    // Two tall openings beside the board.
    { r: [252.3, 67, 275.2, 176.2], rad: 4 },
    { r: [252.3, 196.7, 275.2, 275.7], rad: 4 },
  ],
  tiesV: ([[233.8, 82.6], [233.8, 150.4], [233.8, 244.5], [292.7, 53], [333.6, 53], [292.7, 195.3], [333.6, 195.3], [292.7, 269.9], [333.6, 269.9]] as Pt[]).map(([x, y]) => [x, y, 15]),
  screws: [[28.5, 292.3], [128.7, 292.3], [228, 292.3], [268.9, 292.3], [340.9, 292.3]],
  wells: [[291.2, 84.6], [291.2, 161.6], [113.7, 244], [209.5, 244], [206.5, 210]],
  taps: [[302.9, 111.4], [302.9, 141.1], [321.4, 153.8], [289.8, 94.8], [193.9, 22.7], [220.2, 24.6], [274.7, 26.1], [306.8, 26.1]],
  press: [[283.5, 75.3, 344.3, 174.8], [283.5, 214.8, 344.3, 255.2], [27.1, 199.7, 220.2, 283]],
};

const HEX: Pattern = { k: 'hex', p: 8.7, open: 0.72 };

export const FARA_312Z: CaseStyle = {
  front1: 366,
  trayEnd: 364,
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
    top: [
      ...([[37, 92], [109, 170], [186, 256]] as Pt[]).map(([a, b]) => ({ r: [a, 26, b, 31] as Rect, rad: 2 })),
      { r: [286, 28, 326, 100], rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel front: open in the middle, with slots for the fans' screws on both edges.
    const slots: Hole[] = [42, 54, W - 54, W - 42].flatMap((u) => Array.from({ length: 3 }, (_, i): Hole => ({ r: [u - 2.2, 40 + i * 104, u + 2.2, 124 + i * 104], rad: 2.2 })));
    k.plate('front', [3, 6, W - 3, FLOOR - 4], STEEL - 1.5 - D, STEEL - D, m.shell, [{ r: [62, 40, W - 62, 354], rad: 8 }, ...slots], 1);
    // The plastic frame the fans sit in, and the fine filter behind the mesh.
    k.plate('front', [0.4, 0.6, W - 0.4, FLOOR], STEEL + 0.6 - D, STEEL + 2 - D, m.dark, [{ r: [24, 26, W - 24, 364], rad: 4 }], 2);
    for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [STEEL + 0.5, 0.4, 381, FLOOR] : [D - 381, 0.4, D - STEEL - 0.5, FLOOR], -1.5, 0, m.shell, [], 1);
    const lean = (x: number, y: number): Pt => [x, y];
    // The sides run on to the strips, bevelled at the top and bottom.
    const edge = [lean(380, 0.8), lean(385.6, 9), lean(396.8, 27), lean(396.8, 361), lean(385.6, 384), lean(380, FLOOR)];
    k.plate('side', [[379, 0.8], ...edge, [379, FLOOR]], -1.5, 0, m.shell);
    k.plate('far', [[D - 379, 0.8], ...edge.map(([x, y]): Pt => [D - x, y]), [D - 379, FLOOR]], -1.5, 0, m.shell);
    litFront(k, o, { side: 397, ends: 408.5, w: 23.5, lit: 5, y: [34, 356, FLOOR], lean: [[17, 28], [17, 26]], steel: STEEL });
    k.plate('bottom', [[STEEL + 0.6, 0.5], [382, 0.5], [390, 14], [393, W / 2], [390, W - 14], [382, W - 0.5], [STEEL + 0.6, W - 0.5]], -0.5, 1, m.shell, [{ r: [STEEL + 1, 60, 386, W - 60], rad: 3 }]);
  },
  top(k) {
    const { W, m } = k;
    const cover: Rect = [20, 14, 316, 206];
    k.plate('top', [0, 0.4, STEEL, W - 0.4], -1.4, 0, m.shell, [{ r: cover, rad: 5 }], 1);
    k.box('back', [1, 0.8, W - 1, 9], -1.4, 0.2, m.shell);
    k.plate('top', cover, -1.8, -0.4, m.dark, [{ r: [28, 24, 308, 196], rad: 3 }], 4);
    k.mesh('top', [28, 24, 308, 196], -1, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    const near: Rect = [34, 82, 304, 190];
    k.plate('top', [3, 4, 360, W - 4], -6.4, -5, m.shell, [...([[34, 150], [184, 300]] as Pt[]).flatMap(([a, b]) => [58, 72].map((z): Hole => ({ r: [a, z - 3, b, z + 3], rad: 3 }))), { r: near }], 1);
    k.mesh('top', near, -5.6, { k: 'hex', p: 9, open: 0.6 }, [], 0, m.shell);
    const x = 344;
    ports(k, 'top', 'v', x, [['jack', 46], ['jack', 58.2], ['usb3', 73], ['usb3', 90]], 0, true);
    k.ring('top', x, 152.3, 4.2, 0.6, 0.2, m.dark);
    k.disc('top', x, 152.3, 3.8, 0, 0.6, m.shell);
    for (const s of [-4, 4]) k.disc('top', x + s, 162, 0.9, 0, 0.2, m.dark);
    k.ring('top', x, 180, 9.8, 0.8, 0.3, m.dark);
    k.disc('top', x, 180, 9.2, 0, 0.8, m.metal);
  },
  bottom(k) {
    const { W, H, m } = k;
    const f: Rect = [36, 44, 176, 172];
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.mesh('bottom', f, -1, { k: 'slot', p: 7, open: 0.5 }, [], 3, m.shell);
    const q: Rect = [28, 36, 184, 180];
    k.plate('bottom', q, 0, 1, m.dark, [{ r: [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], rad: 3 }], 4);
    k.mesh('bottom', [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], 0.6, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    // Four wedge feet, 23 mm wide.
    const h = H - FLOOR;
    wedgeFeet(k, { top: [0, 57], foot: [0, 46.7] }, FLOOR, h, [[1, 24, 1, 24]]);
    wedgeFeet(k, { top: [307, STEEL], foot: [318.3, STEEL] }, FLOOR, h, [[1, 24, 1, 24]]);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR), -5.4, -4, m.shell, [{ r: u(17, 17, 351, 372), rad: 3 }], 1);
      for (const [a, b] of [[12, 12], [355, 12], [12, 378], [355, 378], [220, 9], [316, 9], [32, 9]] as Pt[]) (k.disc(f, x(a), b, 3.2, -4, -3, m.dark, 2.7), k.disc(f, x(a), b, 1.3, -3, -2.9, m.metal));
      if (far) for (const y of [76, 310]) k.disc(f, x(356), y, 3, -4, -1.4, m.dark, 2.4);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 1, STEEL - 0.3, FLOOR], -4, 0, [27.6, 26, 31, 27], 1);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside a front radiator, as a strip along the glass.
    k.plate('side', [327, 296, 364, FLOOR - 3], -6.5, -5, m.shell);
    k.plate('top', [327, 184, 364, W - 5], -297.5, -296, m.shell);
    // The tray's rear part is folded up along its edge, and along its top.
    k.box('tray', [249.6, 43, 251.4, 296], 0, 3, m.shell);
    k.box('tray', [21, 41.6, 249, 43.2], 0, 3, m.shell);
    // Behind the tray: two plates for small drives, each on a tab and a thumbscrew, and the fans' hub.
    for (const a of [36.5, 131.7]) {
      const r: Rect = [a, 199.6, a + 69, 290.8];
      k.plate('tray', r, -7, -5.6, m.shell, [], 3);
      k.plate('tray', [a + 66, 226, a + 84, 254], -7, -5.6, m.shell, [], 4);
      thumb(k, 'tray', a + 78, 244, -5);
      const line = k.paint(k.shade(-0.3));
      for (const [d, y] of [[12, 15], [20, 22]] as Pt[]) k.plate('tray', [r[0] + d, r[1] + y, r[2] - d, r[3] - y], -7.3, -7, line, [{ r: [r[0] + d + 0.8, r[1] + y + 0.8, r[2] - d - 0.8, r[3] - y - 0.8], rad: 2 }], 3);
      for (const x of [a + 4, a + 65]) for (const y of [206, 284]) k.disc('tray', x, y, 1.5, -7.4, -7, m.dark);
    }
    k.box('tray', [285, 92, 313, 164], -7, -5.4, k.paint('#17201b'));
    for (const y of [100, 115, 130, 145]) for (const x of [286, 305]) k.box('tray', [x, y, x + 7, y + 8], -13, -7, m.dark);
    // The drive cage in front of the power supply.
    const [c0, y0, c1, y1] = [198, 334, 312, 381];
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
    frame([17, 12, 203, 38], 1);
    frame([31, 295, 186, 383], 3);
    for (const u of [90.4, 195.4]) for (const [p, q] of [[37.5, 83], [142, 187.5]] as Pt[]) frame([u - 5.6, p, u + 5.6, q], 5.5);
    for (const [u, y] of [[54, 4.5], [163.7, 4.5], [19.3, 105.7], [19.3, 189.7], [49, 289.6], [128, 290], [199, 301.5], [40, 375.6], [152.6, 374.6], [64, 301.5], [54, 382], [163.7, 382]] as Pt[]) (k.disc('back', u, y, 2.7, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const u of [10.5, W - 10.5]) for (const y of [29.3, 356.5]) thumb(k, 'back', u, y, 5);
    for (const [u, q] of [[8.6, 1], [W - 9, -1]] as Pt[]) (k.plate('back', [u - 6, 145, u + 6, 246], 0, 3, m.shell, [], 5.5), k.plate('back', [u - 3 + q, 150, u + 3 + q, 241], 3, 6.5, m.shell, [], 3));
  },
};
