/**
 * Thermaltake's Core P3 TG Pro: an open frame. A steel box 50 mm deep carries everything on its glass side, four steel posts
 * hold the glass in front of it, and it stands on a frame of its own. Read off the scaled drawings in Thermaltake's manual
 * (every hole of the tray, the brackets, the far side and the port strip) and a reviewer's photos; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { arc, screw } from './casePa602';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';

type Pt = [number, number];

/** The box: its depth, its height and length, and where the cover on its far side meets it. */
const BOX = 50;
const SIZE = 500;
const SEAM = 14.4;
/** The posts, from the back and down, and how thick they are. */
const POSTS: Pt[] = [[14.4, 14.4], [485.5, 14.4], [14.4, 485.4], [485.5, 485.4]];
const POST = 9.5;
/** The glass, off the outer ends of the posts. */
const GLASS: Pt = [-17, -12];
/** The bay beside the board. */
const BAY: Rect = [313.7, 12.9, 465.2, 483.5];
/** How far behind the tray the bay's fan rails stand. */
const DEEP = 30;
/** The slot bracket: where it ends across the case, and its heights. */
const SLOTS: Pt = [215.5, 388.7];
const SLOT_END = 163;

/** Slots 5 mm wide running down, given by their middle across and their ends. */
const down = (u: number, spans: Pt[]): Hole[] => spans.map(([a, b]): Hole => ({ r: [u - 2.5, a, u + 2.5, b], rad: 2.4 }));
const OUTER: Pt[] = [[32.3, 67.3], [72.3, 102.3], [107.3, 137.3], [142.3, 172.3], [177.5, 207.5], [212.5, 242.5], [247.5, 277.5], [282.5, 312.5], [317.5, 347.5], [352.5, 382.5], [387.5, 417.5], [422.5, 470.5]];
const INNER: Pt[] = [[37.3, 64.2], [69.2, 104.2], [109.2, 144.2], [151.2, 183.2], [188.2, 223.2], [227.5, 262.5], [267.5, 302.5], [307.5, 342.5], [347.5, 382.5], [387.5, 422.5], [427.5, 452.5]];
/** The same on the bracket at the front. */
const F_OUTER: Pt[] = Array.from({ length: 12 }, (_, i): Pt => [42 + i * 35.05, 72.3 + i * 35.05]);
const F_INNER: Pt[] = [[42, 69.7], [74, 109.7], [114, 149.7], [156, 188.7], [193, 229], [232, 267.4], [272, 307.6], [312, 347.6], [352, 387.6], [392, 427.6], [432.3, 457.5]];

export const CORE_P3_TRAY: TrayDetails = {
  open: [{ r: [275.5, 71.9, 311, 190.4], rad: 5, rim: 7, slit: 'grid' }],
  cuts: [
    { r: BAY, rad: 6 },
    { r: [49.6, 35.1, 107, 53.1], rad: 8.8 },
    { r: [180.6, 26.1, 259.2, 54.1], rad: 13.8 },
    { pts: [[53.8, 75.7], [55.8, 70.9], [60.6, 68.9], [73.9, 68.9], [77.3, 61.9], [81.9, 60.9], [164.6, 60.9], [169.2, 62.8], [170.3, 70.4], [172.4, 71.9], [195.7, 71.9], [197.7, 69.9], [197.7, 65.4], [201.7, 63.9], [236.5, 63.9], [241.3, 65.9], [243.3, 70.7], [243.3, 201.7], [241.3, 206.5], [236.5, 208.5], [60.6, 208.5], [55.8, 206.5], [53.8, 201.7]] },
    { r: [255.3, 91.4, 267.4, 108], rad: 1.5 },
    { r: [255.3, 171, 267.4, 188], rad: 1.5 },
    { r: [13.8, 193, 25.8, 213], rad: 5.9 },
    { r: [62.2, 226.3, 117.7, 242.8], rad: 8.1 },
    { r: [103, 320, 158.5, 336.4], rad: 8.1 },
    { r: [103, 394.3, 158.5, 410.8], rad: 8.1 },
    { r: [262, 354.8, 282.4, 405.4], rad: 10 },
    { r: [165, 439, 271.8, 469], rad: 14.8 },
  ],
  press: [[250, 84.4, 272.7, 194.8], [58.6, 253.2, 72.6, 366], [289, 264, 302, 366]],
  screws: [[65.6, 270], [65.6, 315], [65.6, 360], [296.5, 270], [296.5, 315], [296.5, 360], [37.6, 140.7]],
  tiesU: [[25.9, 40.1, 18], [141.8, 40.1, 18], [271.8, 40.1, 18], [282.8, 482.8, 28]],
  tiesV: [[30.2, 66.6, 18], [30.6, 205, 18]],
  holes: [
    ...([[74.1, 56.5], [82.1, 56.5], [86, 247], [94, 247]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 2.4]),
    ...([[49.6, 21.1], [209.6, 21.1], [185, 309.3], [202, 309.3], [215, 309.3], [225, 309.3], [25, 336], [84, 336], [185, 403.8], [202, 403.8]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 1.8]),
    ...[208.8, 228.8, 248.8, 268.8, 288.8, 308.8, 328.8, 350.8, 411, 431].map((y): [number, number, number] => [278.2, y, 1.9]),
    ...[208.8, 228.8, 248.8, 268.8, 288.8, 308.8, 350.8, 370.8, 390.8, 411, 431].map((y): [number, number, number] => [307, y, 1.9]),
  ],
};

/** The upright plate at the front: one piece with the far side's box, holding the button and the ports. */
function strip(k: CaseKit, white: boolean) {
  const { W, m } = k;
  const u0 = W - BOX;
  k.plate('front', [u0, 0.4, W - 0.2, SIZE - 0.4], -1.2, 0, m.shell, [], 1);
  for (const [u, v] of [[227.1, 20.6], [219.5, 471.5], [235.5, 471.5]] as Pt[]) screw(k, 'front', u, v, 0, 2.6);
  for (const u of [228.6, 238.6]) k.disc('front', u, 104.3, 1.7, 0, 0.2, m.logo);
  k.ring('front', 233.6, 123.4, 9.1, 0.5, 0.2, m.dark);
  k.disc('front', 233.6, 123.4, 8.6, 0, 1.2, m.shell, 8.2);
  ports(k, 'front', 'v', 233.6, [['usb', 150.2], ['usb', 166.8], ['c', 183.4], ['jack', 200], ['jack', 215]], 0);
  k.ring('front', 233.6, 235, 5.9, 0.4, 0.2, m.dark);
  k.disc('front', 233.6, 235, 5.5, 0, 0.9, m.shell, 5.2);
  badge(k, 'front', 233.6, 436, 0.1, white ? '#55585d' : '#dfe2e6');
}

/** A clamp of the stand round a lower post, with the groove the glass stands in: seen from the glass side. */
function clamp(k: CaseKit, turned: boolean) {
  const { D, W, m } = k;
  const x = (v: number) => (turned ? D - v : v);
  const shape: Pt[] = [[1, 521], [3, 485], ...arc(14.4, 485, 12.5, 185, 335, 12), [32, 492], [36, 495], [47, 495.5], [50.5, 521]];
  const p = shape.map(([a, b]): Pt => [x(a), b]);
  k.plate('side', turned ? p.reverse() : p, 214 - W, 238 - W, m.shell);
  const box = (a: number, b: number, c: number, e: number, d0: number, d1: number) => k.box('side', [Math.min(x(a), x(c)), b, Math.max(x(a), x(c)), e], d0, d1, m.rubber);
  box(36, 500.4, 47, 520, -20, -9);
  box(36, 494, 38.4, 520, -12, -3);
  box(41, 494, 43, 520, -12, -3);
  box(45.4, 494, 47, 520, -12, -3);
}

export const CORE_P3: CaseStyle = {
  front1: 474,
  trayEnd: 310,
  rubber: 'black',
  inner: 'shell',
  back: {
    bare: 1,
    open: 1,
    slots: 8,
    slotW: 100,
    vent: { k: 'round', p: 6, open: 0.4 },
    covers: { k: 'square', p: 8, q: 9, open: 0.5 },
    outline: [[BOX, SLOTS[0]], [SLOT_END, SLOTS[0]], [SLOT_END, SLOTS[1]], [BOX, SLOTS[1]]],
    screws: [],
  },
  tray: { outline: [[1, 1], [SIZE - 1, 1], [SIZE - 1, SIZE - 1], [1, SIZE - 1]], bottom: SIZE - 1 },
  front(k, _L, o) {
    const { m, D } = k;
    strip(k, o.white);
    // The fan bracket hung between the two front posts, its slots every 35 mm, folded back along both ends and the box.
    const d = 474 - D;
    const window: Pt[] = [[54, 52], [55.4, 48.8], [58.6, 47.5], [139, 47.5], [142.2, 48.8], [143.6, 52], [143.6, 61.5], [136, 61.5], [136, 79.5], [143.6, 79.5], [143.6, 166.5], [136, 166.5], [136, 200.5], [143.6, 200.5], [143.6, 288], [136, 288], [136, 321.5], [143.6, 321.5], [143.6, 408.5], [136, 408.5], [136, 426.5], [143.6, 426.5], [143.6, 448], [142.2, 451.2], [139, 452.5], [58.6, 452.5], [55.4, 451.2], [54, 448]];
    const holes: Hole[] = [
      { pts: window },
      ...down(36, F_OUTER), ...down(161.4, F_OUTER), ...down(46.1, F_INNER), ...down(151.3, F_INNER),
      ...([[65, 76], [170, 197], [291.5, 318], [412, 423]] as Pt[]).map(([a, b]): Hole => ({ r: [139, a, 143, b], rad: 1.9 })),
      ...([[50.5, 81], [235, 265.5], [419.5, 449.5]] as Pt[]).map(([a, b]): Hole => ({ r: [187, a, 197, b], rad: 4.9 })),
      ...([[44, 88], [228, 272], [412, 456]] as Pt[]).flatMap((q) => q.flatMap((v) => [188, 196].map((u): Hole => ({ c: [u, v], rad: 2.4 })))),
      { r: [24.5, 37.4, 57.5, 41], rad: 1.7 }, { r: [24.5, 459, 57.5, 462.4], rad: 1.7 },
    ];
    k.plate('front', [22, 36.4, 207.4, 463.4], d - 1.2, d, m.shell, holes);
    const fold = [472, 484] as const;
    k.box('front', [45.6, 32.8, 202.4, 34], fold[0] - D, fold[1] - D, m.shell);
    k.box('front', [43.4, 466, 204, 467.2], fold[0] - D, fold[1] - D, m.shell);
    for (const [u, a, b] of [[45, 14.4, 34], [201.4, 14.4, 34], [43, 466, 485.4], [203.2, 466, 485.4]] as [number, number, number][]) k.box('front', [u, a, u + 1.2, b], fold[0] - D, fold[1] - D, m.shell);
    k.box('front', [206.6, 40, 207.8, 460], 472 - D, 498 - D, m.shell);
  },
  inside(k, L) {
    const { W, m } = k;
    // The bay beside the board: walls down to two rails full of slots, open to the far side's vents between them.
    const [x0, y0, x1, y1] = BAY;
    const rail = (turn: boolean) => {
      const x = (v: number) => (turn ? x0 + x1 - v : v);
      const p: Pt[] = [[x0, 27.4], [334, 27.4], [336.8, 29.5], [342, 36.4], [344.4, 41], [344.4, 454], [337, 460], [334, 470], [332, 476.4], [x0, 476.4]];
      const q = p.map(([a, b]): Pt => [x(a), b]);
      k.plate('tray', turn ? q.reverse() : q, -DEEP - 1.2, -DEEP, m.inner, [...down(x(326.7), OUTER), ...down(x(336.7), INNER)]);
    };
    rail(false);
    rail(true);
    for (const x of [x0 - 1.2, x1]) k.box('tray', [x, y0 + 6, x + 1.2, y1 - 6], -DEEP, -0.1, m.inner);
    for (const y of [y0 - 1.2, y1]) k.box('tray', [x0, y, x1, y + 1.2], -DEEP, -0.1, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'front') q.cut = 1;
    // Behind the opening for the cooler's bracket: a plate for two 2.5" drives, its middle raised.
    const keys: Hole[] = [71, 166.3].flatMap((x) => [102.8, 178.6].map((y): Hole => ({ r: [x - 4.6, y - 2.3, x + 4.6, y + 2.3], rad: 2.2 })));
    const dots: Hole[] = [112.1, 122.2, 184, 194].flatMap((x) => [102.5, 179].map((y): Hole => ({ c: [x, y], rad: 2 })));
    k.plate('tray', [47, 95.9, 252, 185.6], -13.4, -12.2, m.inner, [...keys, ...dots]);
    k.box('tray', [47, 127, 252, 154.6], -12.2, -10.4, m.inner);
    for (const x of [146.6, 159]) for (const y of [118.6, 163]) (k.disc('tray', x, y, 4.8, -12.2, -11, m.dark), k.disc('tray', x, y, 2.2, -11, -10.9, m.metal));
    // Lower down, the plate for a 3.5" drive.
    k.plate('tray', [54, 256, 307, 372], -28, -26.8, m.inner);
    // The slot bracket stands out from the box, folded towards the back along its free edge, with eight thumbscrews.
    k.box('side', [1, SLOTS[0], 17.5, SLOTS[1]], SLOT_END - W - 1.2, SLOT_END - W, m.shell);
    k.box('tray', [1, SLOTS[0], 17.5, SLOTS[1]], 0, 1.2, m.shell);
    for (let i = 0; i < 8; i++) {
      const y = 219.4 + i * 20.32;
      k.disc('side', 9.6, y, 4.6, SLOT_END - W + 1.6, SLOT_END - W + 6, m.dark, 4.3);
      k.disc('side', 9.6, y, 2.4, SLOT_END - W, SLOT_END - W + 1.6, m.metal);
    }
    // The power supply is screwed to a frame that moves along the tray to suit its length; a strap holds its other end.
    const px = L.psuFrom ?? 35;
    const at = k.corner([px - 0.2, W], [px - 0.2, 0]);
    k.plate(at, [BOX, 411.5, 205, 501.5], 0, 1.2, m.shell, [{ pts: [[60, 420], [89, 420], [93, 418], [197, 418], [197, 429], [192, 431], [192, 496], [60, 496]] }]);
    k.plate('tray', [px - 19, 414, px - 1.4, 499], 0, 1.4, m.shell, [], 5);
    for (const y of [421, 470]) screw(k, 'tray', px - 13, y, 1.4, 2.4);
    k.box('top', [218, BOX, 232, 206.4], -413.2, -411.9, m.shell);
    k.box('side', [218, 411.9, 232, 502.2], 205 - W, 206.4 - W, m.shell);
    k.box('bottom', [218, BOX, 232, 206.4], 0.9, 2.2, m.shell);
    k.plate('tray', [218, 396.4, 232, 413], 0, 1.4, m.shell, [], 5);
    screw(k, 'tray', 225, 403.6, 1.4, 2.6);
    // The posts, with their nuts outside the glass.
    for (const [x, y] of POSTS) {
      k.disc('side', x, y, POST, BOX - W, -18.4, m.metal);
      k.disc('side', x, y, 5, -18.4, -11, m.dark);
      k.disc('side', x, y, 9.8, -11.9, -10.4, m.rubber);
      k.disc('side', x, y, POST, -10.4, 0, m.metal, POST - 0.7);
    }
  },
  top(k) {
    // The box is closed along the top, where the far side's cover meets it.
    const { m } = k;
    k.plate('top', [0.4, 0.2, SIZE - 0.4, SEAM - 0.3], -1.2, 0, m.shell);
    k.plate('top', [0.4, SEAM + 0.3, SIZE - 0.4, BOX], -1.2, 0, m.shell);
    k.box('top', [0.4, SEAM - 0.6, SIZE - 0.4, SEAM + 0.6], -1.4, -0.7, m.dark);
    for (const [x, z] of [[6, 24], [6, 39.4], [493.8, 24], [493.8, 39.4], [20.6, 31.6], [479.4, 31.6]] as Pt[]) screw(k, 'top', x, z, 0, 2.6);
  },
  bottom(k) {
    const { D, W, m } = k;
    k.plate('bottom', [0.4, 0.2, SIZE - 0.4, SEAM - 0.3], -1.2, 0, m.shell);
    k.plate('bottom', [0.4, SEAM + 0.3, SIZE - 0.4, BOX], -1.2, 0, m.shell);
    // The stand: a frame round one big opening, on two feet under the box and two clamps round the lower posts.
    const out: Rect = [0, 1, D, W - 11];
    const hole: Hole = { r: [54, 41, D - 54, W - 58], rad: 8 };
    k.plate('bottom', [out[0] + 1.5, out[1] + 1.5, out[2] - 1.5, out[3] - 1.5], 20, 22, m.shell, [hole], 8);
    k.plate('bottom', out, 22, 31.4, m.shell, [hole], 9);
    for (const [a, b] of [[23, 51], [449, 477]] as Pt[]) k.taper('bottom', [a + 2.4, 18.5, b - 2.4, 43], [a, 16.5, b, 45], 0, 20, m.shell);
    for (const [a, b] of [[18, 56], [444, 482]] as Pt[]) for (const [z0, z1] of [[12, 50], [W - 61, W - 23]] as Pt[]) k.plate('bottom', [a, z0, b, z1], 31.4, 35, m.rubber, [{ c: [(a + b) / 2, (z0 + z1) / 2], rad: 8 }]);
    for (const x of [167, 333]) for (const z of [22, W - 34]) screw(k, 'bottom', x, z, 31.4, 2.6);
    clamp(k, false);
    clamp(k, true);
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    if (!o.open) k.plate('side', [0, 0, SIZE, SIZE], GLASS[0], GLASS[1], m.glass, POSTS.map((c): Hole => ({ c, rad: 5.2 })), 8);
    // The back edge of the box.
    const edge = k.corner([0, W], [0, 0]);
    k.plate(edge, [0.2, 0.4, BOX, SIZE - 0.4], 0, 1.2, m.shell, [], 1);
    for (const z of [22.7, 38.7]) k.disc('back', z, 471.5, 2.6, k.rx, k.rx + 0.9, m.dark, 2.1);
    // The far side: a vent of level slots beside the fans, holes for a VESA mount and a wall, and six thumbscrews.
    const field: Rect = [37.4, 28.9, 179.4, 466.3];
    const ring: Pt[] = [[219, 265.5], [269.3, 265.5], [282, 278], [357, 278], [369.7, 265.5], [419.6, 265.5], [219, 365.5], [269.3, 365.5], [282, 353], [357, 353], [369.7, 365.5], [419.6, 365.5]];
    k.plate('far', [0.4, 0.4, SIZE - 0.4, SIZE - 0.4], -1.2, 0, m.shell, [{ r: field }, ...ring.map((c): Hole => ({ c, rad: 3 }))], 2);
    for (const [u, v] of ring) k.ring('far', u, v, 4.4, 0.35, -0.1, m.shell);
    k.mesh('far', field, -0.6, { k: 'brick', p: 16, q: 12.06, open: 0.5, at: [field[0] - 1, field[1]] });
    k.mesh('far', [field[0] - 6, field[1] - 6, field[2] + 6, field[3] + 6], -3, { k: 'square', p: 1.5, open: 0.3 }, [], 0, m.dark);
    for (const u of [8, D - 7.4]) for (const v of [72.3, 268.7, 428.6]) {
      k.disc('far', u, v, 4.8, 3, 9.4, m.dark, 4.5);
      k.disc('far', u, v, 2.6, 0, 3, m.metal);
    }
    for (const u of [28.6, 471.5]) for (const v of [28.7, 471.6]) screw(k, 'far', u, v, 0, 1.4);
  },
};
