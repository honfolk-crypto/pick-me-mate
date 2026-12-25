/**
 * Thermaltake's AX500: a full tower with slotted front and roof, a glass side, eight card slots set back in a deep recess, a
 * post that holds the card up, and a plate of cable openings that comes out for fans. The outline, the slots, the frame and
 * the tray from both sides are read off the scaled drawings in the manual, the back, the inside and the roof off
 * Thermaltake's pictures of the bare case; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { slotField } from './caseTower';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const [D, W, FLOOR] = [535, 248, 531];
/** Where the side panels end and the front starts, the inside edge of the front post, and the power supply's cover. */
const SEAM = 500.6;
const POST = 483.6;
const COVER = 431.6;
/** How far in from the back the ports and the card's slots are. */
const RECESS = 35;
/** The middle of the front fans, the top ones and the back one [from the far side], and the back one's height. */
const [MID, TOP, REAR] = [124, 132, 170];
const REAR_Y = 171;

const SLOTS: Pattern = { k: 'pill', p: 18.05, q: 22.8, open: 0.7 };
const HEX: Pattern = { k: 'hex', p: 7.2, open: 0.68 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

const AX_HOLES: Pick<TrayDetails, 'cuts' | 'tiesV' | 'taps'> = {
  cuts: [
    { r: [260.8, 110.8, 285.4, 258.6], rad: 3 },
    { r: [51.5, 383.0, 198.4, 408.2], rad: 3 },
    { r: [51.5, 330.8, 198.4, 347.0], rad: 3 },
    { r: [51.5, 278.0, 72.8, 317.2], rad: 3 },
    { r: [51.5, 353.8, 72.8, 375.8], rad: 3 },
    { r: [205.5, 92.3, 256.3, 115.7], rad: 3 },
    { r: [147.6, 92.3, 198.4, 115.7], rad: 3 },
    { r: [73.8, 92.3, 124.3, 115.7], rad: 3 },
    { pts: [[285.4, 370.3], [281.5, 374.2], [264.7, 374.2], [260.8, 370.3], [260.8, 350.9], [256.9, 347.0], [210.0, 347.0], [206.1, 343.1], [206.1, 330.2], [210.0, 326.3], [256.9, 326.3], [260.8, 322.4], [260.8, 272.8], [264.7, 268.9], [281.5, 268.9], [285.4, 272.8]] },
    { pts: [[269.6, 389.4], [273.4, 393.3], [281.5, 393.3], [285.4, 397.2], [285.4, 404.4], [281.5, 408.2], [210.0, 408.2], [206.1, 404.4], [206.1, 386.9], [210.0, 383.0], [265.7, 383.0], [269.6, 386.9]] },
    { r: [461.0, 61.9, 465.8, 74.2], rad: 2.4 },
    { r: [461.0, 166.9, 465.8, 179.2], rad: 2.4 },
    { r: [461.0, 181.8, 465.8, 194.1], rad: 2.4 },
    { r: [461.0, 287.1, 465.8, 299.4], rad: 2.4 },
    { r: [461.0, 302.3, 465.8, 314.6], rad: 2.4 },
    { r: [461.0, 407.3, 465.8, 419.6], rad: 2.4 },
    { r: [355.8, 61.9, 360.7, 74.2], rad: 2.4 },
    { r: [355.8, 166.9, 360.7, 179.2], rad: 2.4 },
    { r: [355.8, 181.8, 360.7, 194.1], rad: 2.4 },
    { r: [355.8, 287.1, 360.7, 299.4], rad: 2.4 },
    { r: [355.8, 302.3, 360.7, 314.6], rad: 2.4 },
    { r: [355.8, 407.3, 360.7, 419.6], rad: 2.4 },
    { r: [471.0, 100.4, 475.9, 110.8], rad: 2.4 },
    { r: [471.0, 225.5, 475.9, 235.9], rad: 2.4 },
    { r: [471.0, 245.6, 475.9, 256.0], rad: 2.4 },
    { r: [345.8, 100.4, 350.6, 110.8], rad: 2.4 },
    { r: [345.8, 225.5, 350.6, 235.9], rad: 2.4 },
    { r: [345.8, 245.6, 350.6, 256.0], rad: 2.4 },
  ],
  tiesV: [[218.4, 70.0, 19], [183.5, 70.0, 19], [50.2, 70.0, 19], [55.7, 99.5, 19], [246.3, 131.9, 19], [246.3, 212.2, 19], [246.3, 292.6, 19], [202.9, 292.6, 19], [83.5, 292.6, 19], [246.3, 364.8, 19], [202.9, 364.8, 19], [83.5, 364.8, 19], [299.3, 396.3, 19]],
  taps: [[313.2, 105.9], [313.2, 263.7], [313.2, 388.5], [224.9, 309.4], [202.2, 329.8], [359.5, 105.9], [359.5, 393.7]],
};
export const AX500_TRAY: TrayDetails = {
  open: [
    { r: [51.1, 120.9, 232.3, 260.2], rad: 7 },
    { r: [242.1, 59.3, 325.9, 82.9], rim: 6.6, slit: 'zigzag', white: 1 },
    { r: [74.1, 59.3, 157.9, 82.9], rim: 6.6, slit: 'zigzag', white: 1 },
    { r: [421.7, 117.9, 452.1, 251.7], rim: 6.6, slit: 'chevron', white: 1 },
    { r: [421.7, 279.0, 452.1, 378.4], rim: 6.6, slit: 'chevron', white: 1 },
    { r: [369.6, 117.9, 400.0, 251.7], rim: 6.6, slit: 'chevron', white: 1 },
    { r: [369.6, 279.0, 400.0, 378.4], rim: 6.6, slit: 'chevron', white: 1 },
    { r: [299.3, 117.9, 329.7, 251.7], rim: 6.6, slit: 'chevron', white: 1 },
    { r: [299.3, 279.0, 329.7, 378.4], rim: 6.6, slit: 'chevron', white: 1 },
  ],
  ...AX_HOLES,
};

/** The cross of holes behind the back's fan, `g` mm out from the holes. */
const cross = (g: number): Pt[] => {
  const [a, b, c, e] = [40 + g, 62 + g, 67 + g, 43 + g];
  const at = (z: number, y: number): Pt => [REAR + z, REAR_Y + y];
  return [at(-a, -c), at(a, -c), at(a, -e), at(b, -e), at(b, e), at(a, e), at(a, c), at(-a, c), at(-a, e), at(-b, e), at(-b, -e), at(-a, -e)];
};
/** The holes for a fan's screws at the back's corners, in pairs. */
const pairs = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-5.4, 5.4].map((s): Hole => pill([REAR + a * 58 + s - 2.6, REAR_Y + b * 58 - 7, REAR + a * 58 + s + 2.6, REAR_Y + b * 58 + 7]))));

export const AX500: CaseStyle = {
  front1: SEAM,
  trayEnd: POST,
  back: {
    slots: 8,
    slotW: 107,
    covers: { k: 'hex', p: 3.9, open: 0.6 },
    vent: HEX,
    ventPts: cross(0),
    areas: [{ r: [46.6, 30, 216.6, 80], p: HEX }, { r: [173, 261, 216, 428.6], p: HEX }],
    cuts: pairs,
    screws: [],
    outline: [[0.6, 1.4], [W - 0.6, 1.4], [W - 0.6, FLOOR - 1], [0.6, FLOOR - 1]],
    // The ports and the card's slots are set back in a deep recess.
    sunk: { d: RECESS - 1.4, pts: [[31, 95.6], [91.6, 95.6], [91.6, 257], [155.6, 257], [155.6, 431], [31, 431]] },
  },
  tray: { bottom: COVER },
  shroud: {
    edge: 4,
    top: [{ r: [46, 76, 176, 200], rad: 3 }, { r: [186, 76, 316, 200], rad: 3 }, { r: [326, 76, 456, 200], rad: 3 }, ...[50, 190, 332].map((x) => ({ r: [x, 47, x + 78, 60] as Rect, rad: 4 }))],
    side: [{ r: [20, 451, 151, 511.6], rad: 5 }],
  },
  front(k, _L, o) {
    const { m } = k;
    // The front panel: a box 34 mm deep whose face is slotted in three lengths, the maker's sign under them.
    const fields: Rect[] = [[30.2, 28, 219.6, 185.4], [30.2, 188.6, 219.6, 346], [30.2, 349.2, 219.6, 494.6]];
    k.plate('front', [0.2, 0, W - 0.2, FLOOR], -2, 0, m.shell, fields.map((r) => ({ r })), 0.8);
    fields.forEach((r) => k.mesh('front', r, -1, { ...SLOTS, at: [r[0], r[1]] }));
    k.mesh('front', [22, 20, W - 22, 502], -4.4, FINE, [], 0, m.dark);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [SEAM + 0.6, 0.2, D - 2, FLOOR] : [2, 0.2, D - SEAM - 0.6, FLOOR], -2, 0, m.shell);
    const ink = o.white ? '#8d9096' : '#dfe1e5';
    doubleT(k, 'front', 103, 508, 8.4, 0.05, k.paint(ink, { roughness: 0.4 }));
    k.text('front', 'thermaltake', 133, 508.6, 5.1, 0.05, { weight: 500, spacing: 0, color: ink });
    // The steel behind it, with the fans screwed on from outside: slots on both sides of three windows, and clip holes.
    const c = W - MID;
    k.plate('front', [2, 20, W - 2, FLOOR - 1], SEAM - D, SEAM + 1.2 - D, m.inner, [
      ...[[32, 113], [118, 257], [262, 401], [406, 486]].map(([a, b]): Hole => ({ r: [c - 46, a!, c + 46, b!], rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 7 }, (_, i) => pill([c + a - 2.4, 32 + i * 66, c + a + 2.4, 92 + i * 66]))),
      ...[13, W - 13].flatMap((u): Hole[] => [70, 176, 194, 346, 364, 462].map((v): Hole => ({ c: [u, v], rad: 3.6 }))),
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, slotted in three lengths, over a fine filter; its back edge sticks out a little to lift it by.
    const [z0, rows] = [58, 17];
    const fields = [18.4, 169.6, 320.8].map((x): Rect => [x, z0 - 5, x + 150, z0 + (rows - 1) * 9.03 + 5]);
    k.plate('top', [0.4, 0.4, SEAM, W - 0.4], -2.2, 0, m.shell, fields.map((r) => ({ r })), 0.6);
    for (const r of fields) k.slotted('top', r, 0, m.shell, slotField(r[0] + 3, z0, 6, rows, { row: 9.03, h: 3.3, len: 20.4 }));
    k.mesh('top', [16, 50, 478, 212], -3.6, FINE, [], 0, m.dark);
    k.box('top', [SEAM + 0.6, 0.4, D - 2, W - 0.4], -2, 0, m.shell);
    k.box('back', [87, 1.6, 163, 4.6], 0, 5.4, m.shell);
    // Along the far side: USB-C, two for USB, one for sound, reset and a round power button.
    const z = 34;
    ports(k, 'top', 'u', z, [['c', 317], ['usb3', 333], ['usb3', 349], ['jack', 363]], 0.05, true);
    for (const [x, r] of [[379, 4.6], [412, 7.6]] as Pt[]) (k.disc('top', x, z, r, 0, 0.1, m.dark), k.disc('top', x, z, r - 0.5, 0.1, 0.8, m.shell));
    k.disc('top', 394, z, 0.9, 0, 0.2, m.logo);
    const ink = o.white ? '#2a2c30' : '#d9dbde';
    for (const [t, x] of [['TYPE-C', 317], ['USB3.0', 333], ['USB3.0', 349], ['R', 379]] as [string, number][]) k.text('top', t, x, z - 10.6, t === 'R' ? 3 : 2, 0.05, { color: ink });
    // The steel roof: three windows between two pairs of slotted rails.
    k.plate('top', [2, 3, SEAM - 1, W - 3], -11.4, -10, m.inner, [
      ...[0, 1, 2].map((i): Hole => ({ r: [26 + i * 146, TOP - 46, 166 + i * 146, TOP + 46], rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 6 }, (_, i) => pill([28 + i * 73, TOP + a - 2.4, 94 + i * 73, TOP + a + 2.4]))),
    ]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vents: Rect[] = [[44, 46, 246, 196], [258, 46, 460, 196]];
    k.plate('bottom', [0.8, 0.8, D - 1, W - 0.8], d - 1.6, d, m.shell, vents.map((r): Hole => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, { k: 'hex', p: 6, open: 0.66 }, [], 3, m.shell);
    // The long filter that slides out from under it.
    const f: Rect = [40, 42, 464, 200];
    k.plate('bottom', f, d + 0.3, d + 3, m.dark, Array.from({ length: 6 }, (_, i): Hole => ({ r: [f[0] + 4 + i * 69.6, f[1] + 4, f[0] + 70 + i * 69.6, f[3] - 4], rad: 2 })), 3);
    k.mesh('bottom', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], d + 1.4, FINE, [], 0, m.dark);
    // Feet that narrow downwards, a pair at each end.
    for (const [z0, z1] of [[1, 27], [W - 27, W - 1]] as Pt[])
      for (const [a, b, p, q] of [[11.7, 71.8, 29, 57], [427.5, 488.5, 446, 474]] as Rect[]) {
        k.taper('bottom', [a, z0, b, z1], [p, z0 + 1.6, q, z1 - 1.6], d, d + 17.6, m.shell);
        k.plate('bottom', [p + 2, z0 + 4, q - 2, z1 - 4], d + 17.6, d + 19, m.rubber, [], 1);
      }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) glassPanel(k, 'side', [0.4, 2, SEAM - 0.2, FLOOR - 2], -4, 0, [25, 27, 28, 25], 0.8, o.white ? m.shell : m.frit);
    // The far panel, with a field of holes over the place for the side fans.
    const r: Rect = [64.4, 61, 184.6, 420];
    k.plate('far', [D - SEAM + 0.2, 2, D - 0.6, FLOOR - 2], -1.4, 0, m.shell, [{ r }]);
    k.mesh('far', r, -0.7, { k: 'round', p: 6.2, open: 0.62 });
    k.mesh('far', [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4], -2.6, FINE, [], 0, m.dark);
    // The frame behind both: rails along the roof and the floor with clips and corner screws, and a post at each end.
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -5 : -3.2;
      k.plate(f, g([4, 6, SEAM - 2, 27.4]), e - 1.2, e, m.inner, [100.4, 401].map((u): Hole => ({ c: [x(u), 15.6], rad: 3.4 })));
      k.box(f, g([4, 515.6, SEAM - 2, FLOOR - 1.6]), e - 1.2, e, m.inner);
      k.box(f, g([2, 27.4, 17.6, 515.6]), e - 1.2, e, m.inner);
      k.box(f, g([POST, 27.4, SEAM - 0.6, 515.6]), e - 1.2, e, m.inner);
      for (const u of [70, 430.4]) {
        k.plate(f, g([u - 12, 11, u + 12, 20.4]), e, e + 0.6, m.dark, [], 1);
        k.box(f, g([u - 4, 12, u + 4, 19.4]), e + 0.6, e + 1.4, m.rubber);
      }
      for (const u of [11, 490]) for (const y of [17.6, 522]) screw(k, f, x(u), y, e);
      for (const y of [40, 190.4, 341, 491.4]) k.box(f, g([POST + 0.6, y - 2.8, POST + 12, y + 2.8]), e, e + 0.8, m.dark);
    }
  },
  inside(k) {
    const { m } = k;
    // The back: a bar across the recess between the ports and the slots.
    k.box('back', [31, 257.4, 97, 262], -1.4, 0, m.shell);
    // Pressed edges, screws, the lid's lip, and the far panel's edge with its grip and thumbscrews.
    line(k, 'back', cross(4), 0, 1.2);
    line(k, 'back', box([43.6, 27.4, 219.4, 83]), 0, 1.2);
    line(k, 'back', box([169.6, 257.6, 219.4, 431.6]), 0, 1.2);
    for (const z of [31, 206]) k.plate('back', [z, 446, z + 13.4, 525.6], 0, 0.7, m.shell, [], 4);
    line(k, 'back', [[15.4, 20.4], [234, 20.4], [236, 18.4], [236, 9]], 0, 0.8, false);
    line(k, 'back', [[15.2, 6], [15.2, FLOOR - 4]], 0, 0.8, false);
    k.plate('back', [7.4, 218, 14.4, 318], 0, 5, m.shell, [], 1);
    for (const y of [74.4, 460]) thumb(k, 'back', 9.6, y, 8);
    for (const y of [131, 282.6, 434]) k.box('back', [14.6, y - 9, 19, y + 9], 0, 1, m.shell);
    k.plate('back', [232.6, 25, 246.4, 45.4], 0, 1.2, m.shell, [], 1.4);
    thumb(k, 'back', 239.6, 33, 5);
    for (const [z, y] of [[24.4, 13.6], [125, 13.6], [225.6, 13.6], [221.6, 438], [225, 464], [225, 520.4]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[42.6, 26.6], [36, 86], [71.6, 89.4], [24, 100], [98, 100], [24, 252], [98, 248.4], [135, 251.4], [24, 270], [26, 320.4], [26, 411], [24, 424.6], [162, 264], [160.6, 320.4], [160.6, 411], [162, 424.6], [36, 438], [129, 438], [239.6, 76], [239.6, 459]] as Pt[]) k.disc('back', z, y, 1.6, 0, 0.1, m.dark);
    // The power supply's cover: three fields of holes for fans, and three framed cable openings along the tray.
    for (const x of [46, 186, 326]) k.mesh('top', [x, 76, x + 130, 200], -COVER - 0.6, HEX, [], 3, m.inner);
    for (const x of [50, 190, 332]) line(k, 'top', box([x - 4.6, 42.4, x + 82.6, 64.6]), -COVER, 1.8);
    for (const x of [230, 260.4, 290.4, 320.4]) k.disc('side', x, 437.4, 1.7, -9, -8.9, m.dark);
    // The seam in the tray, where the plate with four of the cable openings screws on over the place for side fans.
    k.box('tray', [337.6, 51, 338.4, COVER - 1], 0, 0.1, m.dark);
    k.box('tray', [18, 49.4, POST, 50.6], 0, 0.8, m.inner);
    // Behind it, the plate for drives over the processor's opening.
    k.plate('tray', [54, 118.6, 230.4, 267.6], -8, -6.8, m.inner, [{ r: [60, 124.6, 224.4, 149], rad: 4 }, { r: [60, 238, 224.4, 262], rad: 4 }, ...[59.4, 121.2, 146.4, 208].flatMap((x) => [155.2, 232].map((y): Hole => ({ c: [x + 0.6, y], rad: 2 }))), ...[129.4, 224.6].flatMap((x) => [181.4, 226].map((y): Hole => ({ c: [x, y], rad: 2 })))], 5);
    k.plate('tray', [[121.6, 118.4], [125.6, 101.4], [146, 101.4], [150, 118.4]], -8, -6.8, m.inner);
    k.disc('tray', 136, 108.4, 5, -11.4, -8, m.dark);
    // The two drive cages on the floor, side by side, each for two drives.
    for (const x of [215, 331.7]) {
      k.box('top', [x, 8, x + 113.4, 150], -450.2, -449, m.inner);
      for (const s of [x, x + 112.2]) k.plate('front', [W - 150, 449, W - 8, FLOOR - 2], s - D, s + 1.2 - D, m.inner, [[20, 64], [76, 120]].flatMap(([a, b]): Hole[] => [456, 484].map((y): Hole => ({ r: [W - 150 + a!, y, W - 150 + b!, y + 10], rad: 4 }))));
      for (const y of [480, 509]) k.box('top', [x + 2, 10, x + 111, 148], -y - 1.2, -y, m.dark);
    }
    // The post that holds the card up: screwed to the rails at the top and the foot, bent inwards between them.
    const [a, b] = [212.6, 248.6];
    k.box('side', [a, 15.6, b, 84], -8, -6.4, m.inner);
    k.box(k.lean(84, 6.6, 100, 24.8), [a, 0, b, 24.2], -1.4, 0, m.inner);
    k.plate('side', [a, 100, b, COVER], -26, -24.6, m.inner, [pill([b - 21, 112, b - 15, 232]), pill([b - 21, 246, b - 15, 420])], 1);
    for (const u of [a, b - 1.2]) k.box('side', [u, 100, u + 1.2, COVER], -34, -26, m.inner);
    for (const r of [[a + 6, 108, b - 6, 236], [a + 6, 242, b - 6, 424]] as Rect[]) line(k, 'side', box(r), -24.6, 1.2);
    screw(k, 'side', 230.6, 21.4, -6.4);
  },
};
