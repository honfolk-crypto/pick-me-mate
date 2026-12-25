/**
 * Montech's KING 45 and KING 45 PRO: glass bent round the front corner beside a brushed column and a strip of light, on a
 * deep plinth with the ports in it. The power supply hangs under the roof behind a wall beside the board, its fan to the
 * far side. The plain one comes without fans. Read off two reviewers' photographs; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];

const [D, W] = [450, 245];
/** Where the side panels end and the rounded front starts; the glass's lower edge, and the plinth's. */
const [FRONT, SILL, FOOT] = [434, 411, 456];
/** The wall before the power supply: how far from the far side, its rear edge, and how far down it goes. */
const [WALL, WALL_X, SHELF] = [95.5, 260, 253];
const SQ: Pattern = { k: 'square', p: 6.9, open: 0.7 };
const FINE: Pattern = { k: 'square', p: 3.3, open: 0.55 };

/** A quarter turn round (x, z), r mm out, seen from outside from left to right: the corner at the glass side, or at the far side. */
const turn = (r: number, far = false, out = 0) =>
  Array.from({ length: 9 }, (_, i): Pt => {
    const a = (i * Math.PI) / 16;
    const [s, c] = [Math.sin(a) * (r - out), Math.cos(a) * (r - out)];
    return far ? [D - r + c, r - s] : [D - r + s, W - r + c];
  });
const up = (p: Pt[], y0: number, y1: number): P3[][] => [y0, y1].map((y) => p.map(([x, z]): P3 => [x, y, z]));

export const KING_45_TRAY: TrayDetails = {
  open: [{ r: [40.2, 116.2, 215.2, 248], rad: 6 }],
  cuts: [
    { r: [48.5, 88.8, 100.2, 111.2], rad: 4 },
    { r: [123.5, 88.8, 170.5, 111.2], rad: 4 },
    { r: [26, 282, 171.5, 312.5], rad: 4 },
    { r: [25.2, 325.5, 172.8, 342], rad: 4 },
    { r: [26, 378.8, 166.5, 403.8], rad: 4 },
    { pts: [[181, 92.2], [181.3, 90.6], [182.3, 89.6], [184, 89.2], [239.5, 89.2], [241.2, 89.6], [242.2, 90.6], [242.5, 92.2], [242.5, 102], [242.3, 103.9], [241.6, 105.6], [240.5, 107.2], [238, 109.8], [236.6, 111], [234.9, 111.8], [233, 112], [184, 112], [182.3, 111.7], [181.3, 110.7], [181, 109]] },
    { pts: [[237, 268.8], [237.3, 267.1], [238.3, 266.1], [240, 265.8], [267.2, 265.8], [268.9, 266.1], [269.9, 267.1], [270.2, 268.8], [270.2, 340], [269.9, 341.7], [268.9, 342.7], [267.2, 343], [188.2, 343], [186.6, 342.7], [185.6, 341.7], [185.2, 340], [185.2, 325], [185.6, 323.3], [186.6, 322.3], [188.2, 322], [231.9, 322], [233.2, 321.8], [234.4, 321.3], [235.5, 320.5], [235.5, 320.5], [236.3, 319.4], [236.8, 318.2], [237, 316.9]] },
    { pts: [[179, 381.8], [179.3, 380.1], [180.3, 379.1], [182, 378.8], [235.5, 378.8], [237.2, 379.1], [238.2, 380.1], [238.5, 381.8], [238.5, 387], [238.8, 388.7], [239.8, 389.7], [241.5, 390], [251.5, 390], [253.2, 389.7], [254.2, 388.7], [254.5, 387], [254.5, 373], [254.8, 371.3], [255.8, 370.3], [257.5, 370], [266.5, 370], [268.2, 370.3], [269.2, 371.3], [269.5, 373], [269.5, 401.5], [269.2, 403.2], [268.2, 404.2], [266.5, 404.5], [182, 404.5], [180.3, 404.2], [179.3, 403.2], [179, 401.5]] },
  ],
  tiesV: [[111.5, 90, 18], [210.8, 285.5, 18], [30.2, 360.5, 18], [210.2, 361.2, 18], [242.2, 361.2, 18], [349.8, 265.8, 18], [407, 265.8, 18]],
  tiesU: [[112, 113.5, 12], [39, 113.5, 12], [37.8, 319.5, 12], [111, 320, 12], [321, 397, 12], [404, 397, 12]],
  taps: [[22, 100], [21, 303.8], [176, 305], [176, 325]],
  screws: [],
};

export const KING_45: CaseStyle = {
  front1: FRONT,
  trayEnd: FRONT,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 103,
    covers: SQ,
    vent: SQ,
    ventPts: [[95, 26], [224, 26], [224, 85.6], [203, 85.6], [203, 134], [224, 134], [224, 193], [203, 193], [203, 233], [115.5, 233], [115.5, 193], [95, 193], [95, 134], [115.5, 134], [115.5, 85.6], [95, 85.6]],
    ventScrews: [105.7, 212.5].flatMap((z) => [123, 228].map((y): Pt => [z, y])),
    cuts: [94, 200].flatMap((y) => [[93.3, 98], [102.6, 108.8], [209.4, 215.6], [220.5, 225.5]].map(([a, b]): Hole => ({ r: [a!, y, b!, y + 31.5], rad: 0.6 }))),
    areas: [{ r: [191, 254, 225, 404], p: SQ }, { r: [163, 258, 184, 409], p: SQ }],
    outline: [[2, 9], [W - 2, 9], [W - 2, 413], [2, 413]],
    screws: [],
  },
  tray: { outline: [[8, 72], [WALL_X + 2, 72], [WALL_X + 2, 114.6], [237, 114.6], [237, 249.5], [WALL_X + 2, 249.5], [WALL_X + 2, SHELF], [FRONT, SHELF], [FRONT, 411], [8, 411]] },
  front(k, _L, o) {
    const { m } = k;
    const R = 16;
    const lit = [54, 57.6] as const;
    // The brushed column at the far side, rounded into it, with the strip of light down its edge.
    const col: Pt[] = [[FRONT + 0.4, 1], ...turn(R, true).reverse(), [D, lit[0] - 2.5], [D - 2.5, lit[0]], [FRONT + 0.4, lit[0]]];
    k.plate('top', col, -SILL + 2, -9.6, m.shell);
    k.box('front', [W - lit[1], 11, W - lit[0], SILL - 2], -9, -1, o.light());
    k.box('front', [W - lit[1] - 0.8, 10, W - lit[1], SILL - 1], -10, -0.6, m.shell);
    // The glass, bent round the other corner, over its printed border.
    const edge = W - lit[1] - 1;
    const y: Pt = [10, SILL];
    k.plate('front', [R, y[0], edge, y[1]], -4, 0, m.glass, [], 0.6);
    k.skin(up(turn(R), ...y), m.glass);
    k.plate('front', [R, y[0], edge, y[1]], -4.6, -4.2, m.frit, [{ r: [R, y[0] + 20, edge - 27, y[1] - 21], rad: 2 }]);
    for (const [a, b] of [[y[0], y[0] + 20], [y[1] - 21, y[1]]] as Pt[]) k.skin(up(turn(R, false, 4.4), a, b), m.frit);
    // The plinth, rounded at both corners, with the power and reset buttons, sound, two USB sockets and USB-C.
    k.plate('front', [R, SILL + 2.5, W - R, FOOT], -2, 0, m.shell);
    k.skin(up(turn(R), SILL + 2.5, FOOT), m.shell);
    k.skin(up(turn(R, true), SILL + 2.5, FOOT), m.shell);
    k.plate('top', [[FRONT, 1], ...turn(R, true).reverse(), ...turn(R).reverse(), [FRONT, W - 1]], -SILL - 3.6, -SILL - 2.5, m.shell);
    const v = 434;
    for (const [a, b, h] of [[70.5, 93.6, 8.4], [103.6, 113.6, 5]] as P3[]) {
      k.plate('front', [a, v - h, b, v + h], 0, 0.2, m.dark, [], 3);
      k.plate('front', [a + 0.6, v - h + 0.6, b - 0.6, v + h - 0.6], 0.2, 0.7, m.shell, [], 2.4);
    }
    k.ring('front', 82, v, 2.2, 0.5, 0.7, o.light());
    ports(k, 'front', 'u', v, [['jack', 127], ['usb', 145.8], ['usb', 165.6], ['c', 185]], 0.05, true);
    // Behind the column: the steel the power supply's bay ends at.
    k.plate('front', [W - WALL, 24, W - 1, SHELF], FRONT - D - 1.2, FRONT - D, m.inner);
    k.plate('front', [W - lit[0], SHELF, W - 1, 411], FRONT - D - 1.2, FRONT - D, m.inner);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // A lid that stands out all round, drilled to its edges, over the roof's own steel.
    const lid: Pt[] = [[0.4, 0.6], ...turn(16, true, 0.4).reverse(), ...turn(16, false, 0.4).reverse(), [0.4, W - 0.6]];
    const r: Rect = [14, 14, 432, W - 14];
    k.plate('top', lid, -2.4, 0, m.shell, [{ r, rad: 6 }]);
    k.mesh('top', r, -0.5, { k: 'hex', p: 3.4, open: 0.5 }, [], 6, m.shell);
    k.plate('top', [[5, 5], [FRONT + 4, 5], [FRONT + 4, W - 5], [5, W - 5]], -9, -2.4, m.shell, [{ r: [8, 8, FRONT + 1, W - 8] }]);
    const psu: Rect = [284, 18, 424, 84];
    const bays = [102, 124, 208, 230];
    const slots = [16, 88, 160, 232, 304, 376].flatMap((x) => bays.map((z): Hole => pill([x, z - 2.4, x + 54, z + 2.4])));
    k.plate('top', [5, 1, FRONT, W - 1], -11.4, -10, m.inner, [{ r: psu, rad: 4 }, { r: [20, 134, 420, 198], rad: 5 }, { r: [40, 22, 120, 78], rad: 6 }, { r: [150, 22, 250, 78], rad: 6 }, ...slots]);
    for (const [x, z] of [[272, 26], [272, 80], [430, 26], [430, 80]] as Pt[]) k.disc('top', x, z, 4.4, -10, -5, m.metal, 4);
  },
  bottom(k) {
    const { m } = k;
    const d = FOOT - k.floor;
    // The plinth's underside: open to the far side between its feet, round a well with the filter in it.
    const well: Rect = [40, 34, 412, 205];
    k.plate('bottom', [[2, 1], [85, 1], [85, 30], [357, 30], [357, 1], ...turn(16, true, 0.6).reverse(), ...turn(16, false, 0.6).reverse(), [2, W - 1]], d - 1.6, d, m.shell, [{ r: well, rad: 2 }, { c: [226, 222], rad: 5 }]);
    const [a, b, c, e] = well;
    for (const r of [[a - 1.2, b, a, e], [c, b, c + 1.2, e], [a, b - 1.2, c, b], [a, e, c, e + 1.2]] as Rect[]) k.box('bottom', r, 0, d - 1.6, m.shell);
    k.box('bottom', [85, 28.8, 357, 30], -18, d, m.shell);
    const f: Rect = [a + 2, b + 2, c - 2, e - 2];
    const cw = (f[2] - f[0] - 10 - 6 * 6) / 7;
    const cells = Array.from({ length: 7 }, (_, i) => f[0] + 8 + i * (cw + 5)).flatMap((x) => [f[1] + 11, (f[1] + f[3]) / 2 + 3].map((z): Hole => ({ r: [x, z, x + cw, z + (f[3] - f[1]) / 2 - 14], rad: 2 })));
    k.plate('bottom', f, 6, 9, m.shell, cells, 2);
    k.mesh('bottom', [f[0] + 4, f[1] + 4, f[2] - 4, f[3] - 4], 6.6, { k: 'square', p: 1.7, open: 0.6 }, [], 0, m.shell);
    k.box('bottom', [208, f[1] - 5, 246, f[1] + 3], 9, 11, m.shell);
    for (const x of [10, 402]) for (const z of [8, W - 38]) {
      k.taper('bottom', [x, z, x + 38, z + 30], [x + 2, z + 2, x + 36, z + 28], d, d + 5, m.shell);
      k.plate('bottom', [x + 4, z + 4, x + 34, z + 26], d + 5, d + 6, m.rubber, [{ c: [x + 13, z + 15], rad: 6 }], 2);
    }
    // The floor the fans lie in, and the rails they are screwed to.
    const y = 413 - k.floor;
    k.plate('bottom', [6, 30, FRONT, W - 2], y - 1.4, y, m.inner, [{ r: [11, 48, 414, 200], rad: 3 }]);
    for (const z of [56, 172]) k.plate('bottom', [8, z, 418, z + 16], -4, -2.6, m.inner, [18, 92, 166, 240, 314].map((x) => pill([x, z + 5.8, x + 60, z + 10.2])));
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      k.plate('side', [1, 10, FRONT, SILL], -4, 0, m.glass);
      k.plate('side', [1, 10, FRONT, SILL], -4.6, -4.2, m.frit, [{ r: [11, 30, FRONT - 0.4, SILL - 21], rad: 1 }]);
    }
    // The plinth's sides, that to the far side cut away between the feet.
    k.plate('side', [1, SILL + 2.5, FRONT, FOOT], -2, 0, m.shell);
    k.box('side', [4, SILL - 1, FRONT, SILL + 2.5], -8, -6, m.dark);
    for (let x = 16; x < 420; x += 58) k.box('side', [x, SILL, x + 4, SILL + 2.5], -6, -1, m.inner);
    k.plate('far', [[D - FRONT, SILL + 2.5], [D - 1, SILL + 2.5], [D - 1, FOOT], [D - 38, FOOT], [D - 85, 417], [93, 417], [51, FOOT], [D - FRONT, FOOT]], -2, 0, m.shell);
    k.box('far', [200, 417, 246, 422], -6, -2, m.shell);
    const v: Rect = [22, 30, 170, 401];
    k.plate('far', [D - FRONT + 0.6, 9, D - 1, SILL + 1.6], -1.4, 0, m.shell, [{ r: v }]);
    k.mesh('far', v, -0.7, FINE, [], 0, m.shell);
    // The steel frame: clips, holes and corner screws in its beams.
    const e = -5.6;
    k.plate('side', [2, 10, FRONT, 26], e - 1.2, e, m.inner);
    k.plate('side', [2, 26, 14, 405], e - 1.2, e, m.inner);
    k.plate('side', [2, 402, FRONT, 412], e - 1.2, e, m.inner);
    k.plate('far', [D - FRONT, 10, D - 2, 26], e - 1.2, e, m.inner);
    for (const f of ['side', 'far'] as const) for (const x of [46, 342]) {
      const u = f === 'side' ? x : D - x;
      k.box(f, [u - 13, 13, u + 13, 23], e, e + 0.3, m.dark);
      for (const n of [-7.5, 7.5]) k.box(f, [u + n - 3.4, 12, u + n + 3.4, 24], e + 0.3, e + 1.8, m.inner);
      k.disc(f, f === 'side' ? (x < 100 ? 86 : 310) : D - (x < 100 ? 86 : 310), 17, 3, e, e + 0.2, m.dark);
    }
    for (const x of [6, 16]) for (const y of [17, 407]) screw(k, 'side', x, y, e);
  },
  inside(k) {
    const { m } = k;
    const inner = m.inner;
    const side = (z: number) => z - W;
    const tz = k.trayZ;
    // Above the board the tray leans back, so a radiator fits under the roof, with openings along the slope.
    const lean = k.lean(50, W - tz + 12, 72, W - tz);
    k.plate(lean, [8, 0, WALL_X, Math.hypot(22, 12)], -1.2, 0, inner, [
      ...([[13, 79], [106, 162], [189, 254]] as Pt[]).map(([a, b]): Hole => ({ pts: [[a, 6], [b - 6, 6], [b, 10], [b, 17], [a + 6, 17], [a, 13]] })),
      ...[88, 168].map((x): Hole => ({ r: [x, 5, x + 4, 15] })),
    ]);
    k.plate('side', [8, 11, WALL_X, 50], side(tz - 13.2), side(tz - 12), inner);
    // The wall before the power supply, down to a shelf.
    k.plate('side', [WALL_X, 12, FRONT - 1.4, SHELF], side(WALL - 1.2), side(WALL), inner);
    k.plate('top', [WALL_X, tz, FRONT - 1.4, WALL], -SHELF - 1.2, -SHELF, inner);
    k.plate('front', [W - WALL, 12, W - tz + 13, SHELF], WALL_X - D, WALL_X + 1.2 - D, inner);
    line(k, 'tray', [[278, SHELF + 2], [278, 409]], 0, 0.8, false);
    // The graphics card's rest slides in a toothed slot; beside it the maker's plate.
    line(k, 'tray', [[291.5, 265], [291.8, 263.3], [292.8, 262.3], [294.5, 262], [306, 262], [307.7, 262.3], [308.7, 263.3], [309, 265], [309, 399.5], [308.7, 401.2], [307.7, 402.2], [306, 402.5], [294.5, 402.5], [292.8, 402.2], [291.8, 401.2], [291.5, 399.5]], 0, 1);
    k.plate('tray', [297.8, 267, 301.4, 367.5], 0, 0.3, m.dark, [], 1.2);
    for (let y = 270; y < 366; y += 3) k.box('tray', [297, y, 298.8, y + 1.2], 0.3, 0.6, inner);
    k.box('tray', [288, 368, 308, 372], 0.4, 34, m.shell);
    k.disc('tray', 299.6, 378, 4.6, 0, 8, m.metal, 4);
    k.box('tray', [295, 392, 303, 399], 0, 0.3, m.dark);
    k.plate('tray', [358.5, 362, 428, 382], 0, 1, m.dark, [], 0.6);
    k.plate('tray', [381, 362.6, 427.4, 381.4], 1, 1.3, k.paint('#c9ccd1', { roughness: 0.25, metalness: 0.9 }));
    k.text('tray', 'MONTECH', 404.2, 372, 6.2, 1.4, { weight: 700, spacing: 0.04, color: '#17181a' });
    for (const s of [7.4, 4.4]) line(k, 'tray', [[369.8, 372 - s], [369.8 + s * 0.95, 372 + s * 0.8], [369.8 - s * 0.95, 372 + s * 0.8]], 1, 0.8);
    // Behind the board: a door on two hinges that holds the drives.
    const at = (x: number) => D - x;
    const plate = -tz + 14;
    k.plate('far', [at(262), 122, at(23), 322], plate - 1.2, plate, inner);
    line(k, 'far', [[at(50.8), 138.2], [at(39.5), 138.2], [at(39.5), 307.7], [at(50.8), 307.7]], plate, 1);
    for (const [x, y] of [[167.8, 142.6], [167.8, 203.8], [167.8, 243.5], [167.8, 303.6], [91.3, 142.6], [91.3, 203.8], [91.3, 243.5], [91.3, 303.6], [153.8, 126.4], [153.8, 320.1], [109, 126.4], [109, 320.1], [77.2, 126.4], [77.2, 320.1]] as Pt[]) (k.ring('far', at(x), y, 5, 1.4, plate, inner), k.disc('far', at(x), y, 2, plate, plate + 0.3, m.dark));
    for (const [x, y] of [[154.5, 223.7], [110.2, 223.7], [78.7, 223.7]] as Pt[]) {
      line(k, 'far', [[at(x) - 5, y - 6], [at(x), y - 9], [at(x) + 5, y - 6], [at(x) + 5, y + 6], [at(x), y + 9], [at(x) - 5, y + 6]], plate, 1);
      for (const n of [-3.6, 3.6]) k.disc('far', at(x), y + n, 1.8, plate, plate + 0.3, m.dark);
    }
    for (const y of [162, 265]) {
      k.plate('far', [at(26), y - 16, at(9), y + 16], plate, plate + 1.2, inner, [], 1.5);
      for (const n of [-10.6, 10.6]) screw(k, 'far', at(17.4), y + n, plate + 1.2);
    }
    // The fan hub over the board.
    k.plate('far', [at(236), 74, at(112), 92], -tz + 4, -tz + 6, m.dark, [], 1);
    for (let x = 122; x < 230; x += 13) k.box('far', [at(x) - 4.4, 84, at(x) + 4.4, 92], -tz + 6, -tz + 12, m.dark);
    // On the back: the socket for the lead inside, the ties' loops, pressed outlines, and the cover over the slots' screws.
    k.plate('back', [[16, 44], [25, 36], [25, 32], [57, 32], [57, 36], [66, 44], [57, 52], [57, 55], [25, 55], [25, 52]], 0.2, 1.8, m.rubber);
    k.plate('back', [26.5, 33.5, 55.5, 53.5], 1.8, 2.4, m.rubber, [{ r: [29, 36, 53, 51], rad: 2 }], 1.5);
    k.box('back', [29, 36, 53, 51], 1.8, 1.9, m.dark);
    for (const [z, y] of [[34.5, 46], [41, 41], [47.5, 46]] as Pt[]) k.box('back', [z - 0.8, y - 2.4, z + 0.8, y + 2.4], 1.9, 2.3, m.metal);
    for (const z of [20, 62]) screw(k, 'back', z, 44, 1.8);
    for (const y of [121, 240]) for (const z of [7.6, 23]) {
      for (const n of [0, 5.4]) k.box('back', [z + n, y, z + n + 1, y + 19], 0, 0.2, m.dark);
      k.box('back', [z + 1, y + 1.4, z + 5.4, y + 17.6], 0, 1.4, m.shell);
    }
    for (const y of [92, 198]) for (const [a, b] of [[91, 111.4], [206.8, 228.4]] as Pt[]) line(k, 'back', [[a, y], [b, y], [b, y + 35.4], [a, y + 35.4]], 0, 0.9);
    line(k, 'back', [[91, 247], [91, 240.4], [116.4, 240.4], [116.4, 236], [202, 236], [202, 239.4]], 0, 0.9, false);
    for (const [z, y] of [[19.6, 14], [117.5, 13], [218, 12], [84.6, 41.4], [27.5, 78], [28.7, 221], [28.4, 404]] as Pt[]) k.disc('back', z, y, 2.6, 0, 1.2, m.metal, 2);
    for (const z of [214, 228]) screw(k, 'back', z, 409, 0);
    k.text('back', 'MADE   IN   CHINA', 92, 407, 6, 0.05, { weight: 400, spacing: 0.06, color: k.shade(-0.1) });
    k.box('back', [147.4, 252, 157, 413], 0, 9, m.shell);
    k.plate('back', [155, 247, 189.4, 413], 0, 1.8, m.shell, [{ r: [163, 258, 184, 409] }], 2);
    k.mesh('back', [163, 258, 184, 409], 1, SQ, [{ pts: [[183.6, 325.8], [180.4, 325], [176.9, 325.9], [174.3, 328.5], [173.4, 332], [174.3, 335.5], [176.9, 338.1], [180.4, 339], [183.6, 338.2]] }], 0, m.shell);
    k.disc('back', 180.4, 332, 7.4, 0.6, 1.9, m.shell);
    thumb(k, 'back', 180.4, 332, 13);
    // The plinth's back, with a low notch between its feet.
    k.plate('back', [[1, 413.6], [W - 1, 413.6], [W - 1, FOOT], [192, FOOT], [176, 446], [80, 446], [64, FOOT], [1, FOOT]], -k.rx - 1, 3, m.shell);
  },
};
