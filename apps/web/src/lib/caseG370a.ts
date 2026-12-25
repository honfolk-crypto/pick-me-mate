/**
 * Phanteks' Eclipse G370A: a mid tower behind a mesh front that is folded into three facets and leans out towards the
 * floor. Both sides, the front and the tray are read off Phanteks' straight-on pictures, the back and the top off its
 * slanted ones made straight by their corners; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, FLOOR] = [450, 220, 456];
/** Where the side panels end and the front's frame starts. */
const SEAM = 410.8;
const COVER = 364;

/** Phanteks' brick pattern on the back, the roof and the floor. */
const BRICK: Pattern = { k: 'brick', p: 13.1, q: 12.3, open: 0.55 };
const ROUND: Pattern = { k: 'round', p: 3.4, open: 0.5 };

export const G370A_TRAY: TrayDetails = {
  open: [{ r: [46.2, 65.8, 193.7, 208.1], rad: 7 }],
  cuts: [
    { r: [189.9, 18.6, 290.6, 51.5], rad: 6 },
    { r: [22.2, 20.3, 78.5, 51.5], rad: 6 },
    { r: [272.2, 103.3, 294.1, 214.4], rad: 10.5 },
    { r: [272.2, 243.2, 294.1, 322.0], rad: 10.5 },
    { r: [261.4, 255.0, 265.6, 348.4], rad: 2 },
    { r: [377.4, 40.4, 397.2, 75.2], rad: 5 },
    { r: [377.4, 183.8, 397.2, 218.5], rad: 5 },
    { r: [377.4, 285.2, 397.2, 319.9], rad: 5 },
    { r: [111.4, 249.4, 122.5, 270.6], rad: 1 },
    { r: [71.9, 249.4, 82.3, 270.6], rad: 1 },
    { r: [111.4, 284.2, 122.5, 305.3], rad: 1 },
    { r: [71.9, 284.2, 82.3, 305.3], rad: 1 },
  ],
  tiesV: [[215.2, 94.2, 18], [215.2, 199.1, 18], [215.2, 337.6, 18], [150.3, 337.6, 18], [35.1, 337.6, 18], [138.5, 273.8, 18]],
  hooks: [[361.4, 47.4], [126.0, 43.9]],
  taps: [[326.4, 58.1], [326.4, 215.8], [326.4, 261.6], [169.1, 261.6], [169.1, 281.7], [342.0, 22.7]],
  screws: [[326.4, 340.1]],
};

/** Across the front, from its middle (mm), as the front picture has it. */
const at = (n: number) => W / 2 + n;

/** A round-headed rivet. */
const rivet = (k: CaseKit, f: 'back' | 'side' | 'far' | 'tray', u: number, v: number, d = 0) => k.disc(f, u, v, 2.8, d, d + 1.1, k.m.metal, 1.6);

export const G370A: CaseStyle = {
  front1: SEAM,
  trayEnd: 398,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 100,
    covers: BRICK,
    vent: { ...BRICK, at: [106.3, 62.3] },
    ventPts: [[107.5, 63.5], [196.5, 63.5], [196.5, 94.5], [202, 94.5], [202, 160.5], [196.5, 160.5], [196.5, 191.5], [107.5, 191.5], [107.5, 160.5], [94.5, 160.5], [94.5, 94.5], [107.5, 94.5]],
    screws: [],
    areas: [{ r: [186.2, 200, 203.8, 347.5], p: { ...BRICK, at: [180.4, 198.8] } }],
    cuts: [pill([95, 65.5, 100, 84.5]), pill([95, 169, 100, 189]), pill([203.4, 65.5, 208, 84.5]), pill([203.4, 169, 208, 189])],
    outline: [[3.6, 8], [W - 3.6, 8], [W - 3.6, FLOOR - 2], [3.6, FLOOR - 2]],
  },
  tray: { bottom: COVER },
  shroud: { edge: 5, top: [{ r: [230, 150, 257, 166], rad: 5 }], side: [] },
  front(k) {
    const { m } = k;
    // The frame round the mesh: two upright sides, and a lip above that is folded back at its corners.
    for (const [a, b] of [[0.3, 9.4], [W - 9.4, W - 0.3]] as Pt[]) k.box('front', [a, 0.4, b, 452], SEAM + 0.4 - D, -26, m.trim);
    k.box('front', [0.3, 0.3, W - 0.3, 8], SEAM + 0.4 - D, -32, m.trim);
    k.loft('front', [[0.3, 0.3], [W - 0.3, 0.3], [W - 0.3, 14], [0.3, 14]], [[at(-86), 5.6], [at(86), 5.6], [at(86), 8.4], [at(-86), 8.4]], -32, -17, m.trim);
    // The dark gap between the frame and the mesh panel, and the panel's own rim.
    const hole: Pt[] = [[at(-94.6), 19.8], [at(-84), 14], [at(84), 14], [at(94.6), 19.8], [at(98.3), 435], [at(62.7), 448], [at(-62.7), 448], [at(-98.3), 435]];
    k.plate('front', [[9.4, 14], [W - 9.4, 14], [W - 9.4, 452], [9.4, 452]], -32, -30.8, m.dark, [{ pts: hole }]);
    for (const s of [-1, 1]) k.loft('front', [[at(s * 97), 21], [at(s * 94.6), 21], [at(s * 98.3), 435], [at(s * 101), 437]], [[at(s * 96.4), 21], [at(s * 94.8), 21], [at(s * 98.5), 435], [at(s * 100.4), 437]], -31, -24.6, m.trim);
    // The mesh, folded along two lines that come together towards the floor.
    const side = -25;
    const [up, low] = [-17, -1.6];
    k.facets('front', [
      [[at(-84), 14, up], [at(84), 14, up], [at(62.7), 448, low], [at(-62.7), 448, low]],
      [[at(-94.6), 19.8, side], [at(-84), 14, up], [at(-62.7), 448, low], [at(-98.3), 435, side]],
      [[at(84), 14, up], [at(94.6), 19.8, side], [at(98.3), 435, side], [at(62.7), 448, low]],
    ], ROUND, [[0, 0], [W, 0], [W, FLOOR], [0, FLOOR]], m.shell);
    k.box('front', [9, 450.4, W - 9, 452], SEAM + 0.4 - D, -4, m.trim);
    // The foot of the panel, with the tab it is pulled off by.
    const low0: Pt[] = [[at(-101), 437], [at(-62.7), 449.6], [at(62.7), 449.6], [at(101), 437], [at(105), 446], [at(63), 459.6], [at(-63), 459.6], [at(-105), 446]];
    const low1: Pt[] = [[at(-99), 439], [at(-62.7), 450], [at(62.7), 450], [at(99), 439], [at(99), 444], [at(62), 459], [at(-62), 459], [at(-99), 444]];
    k.loft('front', low0, low1.map(([u, v]) => [at((u - W / 2) * 0.99), v] as Pt), -34, -1.2, m.trim);
    k.plate('front', [[at(-36), 453], [at(-29), 445], [at(29), 445], [at(36), 453]], -3, -0.4, m.trim);
    // The steel the fans are screwed to, open behind all three.
    const c = W / 2;
    k.plate('front', [2, 8, W - 2, 455], 407.6 - D, 408.8 - D, m.inner, [
      { r: [c - 49, 76, c + 49, 432], rad: 4 },
      ...[-52.5, 52.5].flatMap((a) => [0, 1, 2].map((i) => pill([c + a - 2.2, 76 + i * 120, c + a + 2.2, 189 + i * 120]))),
      { r: [c - 6, 57, c + 6, 66], rad: 1.5 },
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    const r: Rect = [18.8, 34.5, 388.6, 210.5];
    k.plate('top', [0.4, 0.4, SEAM - 0.2, W - 0.4], -1.8, 0, m.shell, [{ r: [r[0], r[1], r[2], r[3]], rad: 7 }], 0.8);
    k.plate('top', [SEAM + 0.2, 0.4, 418, W - 0.4], -1.8, 0, m.trim);
    k.mesh('top', r, -0.7, ROUND, [], 7, m.shell);
    // Beside the filter: power, reset, USB, USB-C and sound.
    const z = 18.5;
    k.disc('top', 389.4, z, 7.4, 0, 0.3, m.dark);
    k.disc('top', 389.4, z, 6.6, 0.3, 1.2, o.white ? m.trim : m.metal);
    k.disc('top', 373.9, z, 3.4, 0, 0.3, m.dark);
    k.disc('top', 373.9, z, 2.7, 0.3, 0.9, o.white ? m.trim : m.metal);
    ports(k, 'top', 'u', z, [['usb', 337.4], ['c', 325.4], ['jack', 311]], 0.05, true);
    // The steel roof under the filter: bricks between the wells the fans are screwed in.
    const c = 122.5;
    const wells = [0, 1, 2].flatMap((i) => [24, 129].flatMap((x) => [c - 52.5, c + 52.5].map((v): Pt => [x + 7.5 + i * 120, v])));
    const field: Rect = [22, 48, 384, 197];
    // Where one fan's well meets the next, the two are one long slot.
    const holes = [c - 52.5, c + 52.5].flatMap((v) => [[22.5, 40.5], [127.5, 160.5], [247.5, 280.5], [367.5, 383.5]].map(([a, b]) => pill([a!, v - 3.6, b!, v + 3.6])));
    k.plate('top', [2, 3, SEAM - 2, W - 3], -9.6, -8.4, m.inner, [{ r: field }]);
    k.mesh('top', field, -8.6, BRICK, holes, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // Bricks under the power supply, behind a filter on a wire frame that pulls out at the back.
    const v: Rect = [16, 54, 170, 192];
    const cage = [230, 332].flatMap((x) => [52, 148].map((z) => [x, z] as Pt));
    k.plate('bottom', [0.8, 0.8, SEAM - 0.6, W - 0.8], d - 1.6, d, m.shell, [{ r: v, rad: 2 }, ...cage.map((c): Hole => ({ c, rad: 1.8 })), pill([250, 96, 270, 101]), pill([292, 96, 312, 101])]);
    k.mesh('bottom', v, d - 0.8, BRICK, [], 2, m.shell);
    k.plate('bottom', [10, 50, 176, 196], d + 0.4, d + 1.8, m.dark, [{ r: [13, 53, 173, 193], rad: 2 }], 3);
    k.mesh('bottom', [13, 53, 173, 193], d + 1, { k: 'square', p: 1.4, open: 0.5 }, [], 0, m.dark);
    for (const z of [109, 134]) k.box('bottom', [-7, z, 11, z + 1.8], d + 0.6, d + 2.2, m.dark);
    k.box('bottom', [-8.6, 109, -7, 135.8], d + 0.6, d + 2.2, m.dark);
    k.plate('bottom', [SEAM - 0.4, 1, 440, W - 1], d - 6, d - 4.6, m.trim);
    // Four feet: the rear pair cut away forwards, the front pair part of the front and cut away both ways.
    for (const far of [true, false]) {
      const z = (n: number) => (far ? n : W - n);
      k.loft('bottom', [[0, z(0.4)], [61, z(0.4)], [61, z(30)], [0, z(30)]], [[0, z(1.4)], [43, z(1.4)], [43, z(27)], [0, z(27)]], d, d + 17, m.trim);
      k.box('bottom', [1, Math.min(z(2), z(26)), 42, Math.max(z(2), z(26))], d + 17, d + 20, m.rubber);
      k.loft('bottom', [[351, z(0.4)], [431, z(0.4)], [431, z(51)], [351, z(51)]], [[369, z(3)], [418, z(3)], [418, z(37)], [369, z(37)]], d, d + 17, m.trim);
      k.box('bottom', [370, Math.min(z(4), z(36)), 417, Math.max(z(4), z(36))], d + 17, d + 20, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    // One sheet of glass from edge to edge, printed over the power supply's cover and round the window.
    if (!o.open) glassPanel(k, 'side', [0.4, 0.4, SEAM - 0.2, FLOOR - 0.6], -4, 0, [26, 27.3, 26, FLOOR - 0.6 - 369.5], 1, o.white ? m.shell : m.frit);
    k.box('far', [D - SEAM + 0.2, 0.6, D - 0.4, FLOOR - 0.6], -1.6, 0, m.shell);
    // The frame behind the glass, with the clips that hold it and its screws.
    const e = -5.4;
    k.plate('side', [2, 2, SEAM - 1, FLOOR - 3], e - 1.2, e, m.inner, [{ r: [14.6, 16.4, 394.6, 440], rad: 2 }]);
    for (const x of [41.4, 332.2]) {
      k.box('side', [x - 9, 5.6, x + 9, 12.4], e, e + 0.4, m.dark);
      for (const n of [-7, -3.4, 3.4, 7]) k.box('side', [x + n - 0.8, 5.8, x + n + 0.8, 12.2], e + 0.4, e + 1, m.inner);
      k.box('side', [x - 2.4, 5, x + 2.4, 13], e + 0.4, e + 1.2, m.inner);
    }
    for (const [x, v] of [[12.6, 9.6], [397.4, 9.6], [12.6, 446], [397.4, 446]] as Pt[]) (k.ring('side', x, v, 3.8, 0.5, e, m.inner), screw(k, 'side', x, v, e));
    for (const x of [97, 315.4]) k.disc('side', x, 9, 2, e, e + 0.1, m.dark);
    k.box('side', [399.6, 220, 404.8, 242], e, e + 0.6, m.dark);
    k.box('side', [400.4, 226, 404, 236], e + 0.6, e + 1.2, m.inner);
  },
  inside(k, _L, o) {
    const { m } = k;
    const zt = k.trayZ;
    // The tray: the raised part round the processor's opening and the two beside it, and the well round the cable holes.
    for (const p of [[[354.1, 65.8], [201.4, 65.8], [201.4, 201.9], [197.5, 209.5], [188.2, 215.1], [175.7, 215.1], [175.7, 281.7], [173.6, 286.2], [169.1, 288.7], [163.9, 286.2], [161.4, 281.7], [161.4, 215.1], [22.9, 215.1], [22.9, 354.0], [253.1, 354.0], [253.1, 108.1], [260.0, 99.8], [268.4, 96.0], [285.7, 96.0], [294.8, 99.8], [301.0, 108.1], [301.0, 354.0], [354.1, 354.0]], [[333.6, 215.8], [331.6, 210.6], [326.4, 208.5], [321.5, 210.6], [319.4, 215.8], [319.4, 261.6], [321.5, 266.8], [326.4, 268.9], [331.6, 266.8], [333.6, 261.6]]] as Pt[][]) line(k, 'tray', p, 0, 0.9);
    // Rivets where the tray meets the cover of the power supply.
    for (const x of [358.6, 258.6, 138.5, 28.5]) rivet(k, 'tray', x, 359.6);
    // The graphics card's holder, on two screws in a long slot.
    k.box('tray', [254.5, 300, 272.5, 338], 0.4, 1.8, m.inner);
    k.plate('tray', [271.3, 300, 272.5, 338], 1.8, 38, m.inner);
    for (const v of [306, 330.4]) k.disc('tray', 263.5, v, 2.2, 1.8, 3, m.metal);
    // Behind the tray: the plate for two 2.5 inch drives.
    k.plate('tray', [58.7, 228.6, 131.6, 319.9], -9, -7.8, m.inner, [], 3);
    // The drive cage at the front of the floor, under the cover.
    for (const x of [224, 338]) k.plate('tray', [x, 412, x + 1.2, FLOOR - 3], 24 - zt, 130 - zt, m.inner);
    k.plate('top', [224, 24, 339, 130], -412, -410.8, m.inner, [40, 76, 112].map((z): Hole => pill([240, z, 322, z + 6])));
    // The back: the lid's folded edge, the panels' edges with a hollow to pull them by, and their screws.
    k.box('back', [0.4, 0.3, W - 0.4, 9], 0, 0.8, m.shell);
    for (const [a, b] of [[0.4, 3.6], [W - 3.6, W - 0.4]] as Pt[]) k.box('back', [a, 9, b, FLOOR - 1], 0, 1.2, m.shell);
    for (const a of [3.8, W - 10.8]) k.plate('back', [a, 22, a + 7, 52], 0, 0.3, m.dark, [], 2);
    for (const z of [10.3, W - 10.3]) thumb(k, 'back', z, 16.3, 3.4);
    // Rivets, and the lines pressed round the ports, the slots and the vents.
    for (const [z, v] of [[22, 5], [209, 5], [24, 18.5], [24, 105], [23, 203], [22.6, 289], [22.6, 354.6], [42, 358], [124.4, 358], [203, 358], [14, 450], [208.6, 450]] as Pt[]) rivet(k, 'back', z, v, v < 9 ? 0.8 : 0);
    for (const v of [5, 451]) k.disc('back', 111, v, 1.4, v < 9 ? 0.8 : 0, v < 9 ? 1 : 0.2, m.dark);
    line(k, 'back', [[31, 41], [31, 15.4], [207, 15.4], [207, 60]], 0, 0.9, false);
    line(k, 'back', [[31, 41], [85, 41], [87, 43], [87, 206]], 0, 0.9, false);
    line(k, 'back', [[29, 350], [29, 209], [36, 209]], 0, 0.9, false);
    line(k, 'back', [[180.6, 350], [180.6, 197.6], [207, 197.6], [207, 350]], 0, 0.9, false);
    for (const v of [65.5, 169]) line(k, 'back', box([93, v - 2.6, 102, v + 22.4]), 0, 0.8);
    for (let i = 0; i < 7; i++) line(k, 'back', [[35, 228.6 + i * 20.32], [142, 228.6 + i * 20.32]], 0, 0.8, false);
    k.text('back', 'PHANTEKS', 116, 200.6, 5.6, 0.2, { color: k.shade(o.white ? -0.1 : 0.1), weight: 700, spacing: 0.16 });
    // The cover over the cards' screws makes the case 465 mm deep, one of its edges cut away.
    k.loft('back', [[144, 205], [174.6, 205], [174.6, 356], [144, 356]], [[147, 210.6], [163, 210.6], [163, 355], [147, 355]], 0, 16.4, m.trim);
    },
};
