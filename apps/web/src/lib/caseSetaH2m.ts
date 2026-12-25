/**
 * SilverStone's SETA H2M: the SETA H2's small sister for microATX boards. The same cut-off front corners and fine holes over
 * the front and the front of both steel side panels, with two 160 mm fans behind them. Read off SilverStone's own line
 * drawings in the manual, both open sides and the top to scale, and its straight-on pictures of the front, the back and the
 * sides. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W] = [451.2, 231.7];
/** The seam between the body and the front, where the frame's front posts start, the lid's rim, the shroud's top, the floor. */
const [SEAM, POST, LID, SHROUD, FLOOR] = [419.4, 403, 11.8, 324, 424.8];
/** The rear end of the frame's opening. */
const BACK = 15;
/** How far the front's corners are cut off: along the depth and across. */
const CUT: Pt = [31.8, 30.6];
/** The fine holes on the front and the panels: from the top, and to where. */
const NET: Pt = [12, 395];
const FINE: Pattern = { k: 'hex', p: 3, open: 0.5 };
const GRID: Pattern = { k: 'square', p: 6.6, open: 0.68 };

const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
/** The rubber-ringed holes for drives on the wall beside the board: 2.5" ones, then 3.5" ones. */
const RUBBER: Pt[] = [...at([311.1, 387.7], [72, 133.7, 147, 208.7, 221.6, 283.6]), ...at([292.3, 387.7], [161.8, 193.4]), [292.3, 238]];

export const SETA_H2M_TRAY: TrayDetails = {
  open: [
    { r: [40, 86.8, 209.8, 210], rad: 5 },
    { r: [56.8, 212.2, 177.4, 289.2], rad: 5.6 },
    ...[55.4, 122.9, 189.2].map((x) => ({ r: [x, 46.4, x + 52.8, 76.8] as Rect, rad: 2, rim: 2.4, slit: 'cross' as const })),
  ],
  cuts: [
    { r: [242.2, 82, 271.8, 214.2], rad: 3 },
    { pts: [[244.8, 231.6], [269.2, 231.6], [271.8, 234.2], [271.8, 313.6], [269, 316.4], [192, 316.4], [189.2, 313.6], [189.2, 291.6], [191.8, 289], [237.4, 289], [242.2, 284.2], [242.2, 234.2]] },
    { r: [30.2, 291.4, 176, 316.6], rad: 3 },
    { r: [33.2, 257.4, 53, 272.4], rad: 2.6 },
    { r: [250, 19, 402.6, 26.6], rad: 3 },
    ...at([283.8, 388.8], [63.2, 123.2, 183.2, 243.2]).map(([x, y]): Hole => ({ r: [x, y, x + 5, y + 54.8], rad: 2.4 })),
  ],
  tiesU: [[284.4, 45.2, 18], [389.6, 45.2, 18], [329.4, 313, 18]],
  tiesV: [[250.4, 45.2, 18]],
  holes: [...[57.3, 77, 138.2, 169.9, 229.4].map((x): [number, number, number] => [x, 24.3, 2]), ...[24.3, 134.3, 244.4, 284.3, 394.2].map((x): [number, number, number] => [x, 320.7, 1.9])],
  press: [[56, 211.4, 178.2, 290], [275.2, 56, 402.4, 304.6], [279, 59.6, 398.6, 301], [294, 65.4, 383.8, 295.4]],
  screws: [[338.6, 51.4]],
};

export const SETA_H2M: CaseStyle = {
  front1: SEAM,
  trayEnd: POST,
  rubber: 'black',
  back: {
    slots: 5,
    slotW: 104,
    covers: { k: 'square', p: 3, open: 0.6 },
    vent: GRID,
    ventPts: [[117.4, 62.6], [203, 62.6], [203, 101.8], [215.8, 101.8], [215.8, 160.8], [203, 160.8], [203, 200.6], [117.4, 200.6], [117.4, 160.8], [104.2, 160.8], [104.2, 101.8], [117.4, 101.8]],
    ventScrews: at([107.5, 212.5], [62.4, 167.4]),
    cuts: [
      ...at([107.5, 212.5], [66.4, 171]).map(([z, y]): Hole => pill([z - 2.3, y, z + 2.3, y + 31.4])),
      { r: [30.6, 384.6, 33, 394.4] },
      { r: [26.8, 388.3, 30.6, 390.7] },
      { r: [33, 388.3, 36.8, 390.7] },
      pill([48, 415, 52, 421.4]),
      pill([184.2, 415.6, 190.6, 419.6]),
    ],
    areas: [{ r: [202.8, 215.4, 216, 321.8], p: GRID }, { r: [196.4, 228, 202.6, 310], p: GRID }, { r: [160.6, 220, 187.2, 318], p: GRID }],
    sunk: { d: 9, pts: [[46.2, 57], [91.2, 57], [91.2, 217.4], [157, 217.4], [157, 323], [50.4, 323], [50.4, 219], [46.2, 219]] },
    outline: [[1.4, LID], [W - 1.4, LID], [W - 1.4, FLOOR - 1], [1.4, FLOOR - 1]],
    screws: [],
  },
  tray: { outline: [[BACK + 1, 18.6], [POST, 18.6], [POST, SHROUD], [BACK + 1, SHROUD]] },
  shroud: { edge: 6, side: [], mat: 'inner', top: [[84, 134], [205, 262]].map(([a, b]) => ({ r: [a!, 47, b!, 74] as Rect, rad: 2 })) },
  front(k) {
    const { m } = k;
    const [cx, cz] = CUT;
    const x0 = D - cx;
    // The cover: a flat middle and two corners cut off, fine holes over all three between the lid and a plain foot.
    const faces: [Parameters<CaseKit['plate']>[0], number][] = [['front', 0], [k.corner([D, W - cz], [x0, W]), Math.hypot(cx, cz)], [k.corner([x0, 0], [D, cz]), Math.hypot(cx, cz)]];
    for (const [f, w] of faces) {
      const [a, b] = w ? [0, w] : [cz, W - cz];
      k.plate(f, [a, 0.4, b, FLOOR], -1.2, 0, m.shell, [{ r: [a + 0.2, NET[0], b - 0.2, NET[1]] }]);
      k.mesh(f, [a, NET[0], b, NET[1]], -0.6, FINE, [], 0, m.shell);
      k.box(f, [a, NET[0] - 0.8, b, NET[0] - 0.2], 0, 0.1, m.dark);
    }
    const lid: Pt[] = [[SEAM + 0.4, 0], [x0 + 0.4, 0], [D, cz], [D, W - cz], [x0 + 0.4, W], [SEAM + 0.4, W]];
    k.plate('top', lid, -2, 0, m.shell);
    k.plate('top', lid, -FLOOR, -FLOOR + 1.6, m.dark);
    // The maker's snowflake in its hexagon, and the name beside it, low on the front.
    const ink = k.paint('#d4d8dd', { roughness: 0.4 });
    const [su, sv] = [90.6, 411];
    const hex = (r: number): Pt[] => Array.from({ length: 6 }, (_, i): Pt => [su + r * Math.sin((i * Math.PI) / 3), sv + r * Math.cos((i * Math.PI) / 3)]);
    line(k, 'front', hex(6.8), 0, 0.7, true);
    for (let i = 0; i < 6; i++) {
      const [s, c] = [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)];
      const p = (r: number, q: number): Pt => [su + r * s + q * c, sv + r * c - q * s];
      k.plate('front', [p(0.8, 0.4), p(5.2, 0.4), p(5.2, -0.4), p(0.8, -0.4)], 0, 0.1, ink);
      for (const q of [1, -1]) k.plate('front', [p(2.4, 0), p(4, 1.6 * q), p(4.6, 1.2 * q), p(3.2, 0)], 0, 0.1, ink);
    }
    k.text('front', 'SilverStone', 123, sv, 6, 0.05, { weight: 600, spacing: 0, color: '#d4d8dd' });
    // The steel's front: a frame with holes down both sides, and slots for every size of fan round the opening.
    const e = SEAM - 0.4 - D;
    const mid = W / 2;
    const slot = (u: number, spans: Pt[]): Hole[] => spans.map(([a, b]) => pill([u - 2.5, a, u + 2.5, b]));
    const long: Pt[] = [[26, 62], [68, 104], [111, 184], [190, 234], [240, 282], [288, 362], [368, 404]];
    const short: Pt[] = [[26, 104], [111, 156], [163, 234], [240, 312], [318, 404]];
    k.plate('front', [1.4, LID, W - 1.4, FLOOR - 0.6], e - 1.4, e, m.inner, [
      { r: [mid - 44, 26, mid + 44, 404], rad: 3 },
      ...[-1, 1].flatMap((s) => [...slot(mid + s * 62.25, long), ...slot(mid + s * 52.5, short)]),
      ...at([13, W - 13], [28, 176, 306]).map((c): Hole => ({ c, rad: 5.4 })),
      ...at([25, W - 25], [46, 200, 330]).map((c): Hole => ({ c, rad: 4 })),
      ...at([9.6, W - 9.6], [96, 226]).map(([u, v]): Hole => pill([u - 3.6, v, u + 3.6, v + 26])),
      ...[-1, 1].flatMap((s) => at([mid + s * 77], [68.4, 205.6, 228.4, 365.6])).map((c): Hole => ({ c, rad: 2.6 })),
    ]);
    line(k, 'front', box([mid - 90, 20, mid + 90, 411]), e, 1.4);
    for (const [u, v] of at([6.8, W - 6.8], [41.6, 213])) clip(k, 'front', u, v, e, true);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // The lid's rim, and the dust filter laid in its opening.
    const v = (u: number) => W - u;
    const net: Rect = [17.8, v(206.6), 392, v(14.2)];
    k.plate('top', [0, 0, SEAM, W], -1.6, 0, m.shell, [{ r: net, rad: 7 }]);
    k.plate('top', [net[0] + 0.3, net[1] + 0.3, net[2] - 0.3, net[3] - 0.3], -1.2, -0.3, m.trim, [{ r: [net[0] + 1.8, net[1] + 1.8, net[2] - 1.8, net[3] - 1.8], rad: 6 }], 6.6);
    k.mesh('top', [net[0] + 1.6, net[1] + 1.6, net[2] - 1.6, net[3] - 1.6], -0.7, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // The steel roof under it: three fields of fine holes between two rows of slots down each side.
    const mid = W / 2;
    const rows = (z: number, n: number): Hole[] => Array.from({ length: n }, (_, i) => pill([28 + (362 / n) * i + 3, z - 2.4, 28 + (362 / n) * (i + 1) - 3, z + 2.4]));
    const fields: Rect[] = [0, 1, 2].map((i): Rect => [28 + i * 122, mid - 44, 144 + i * 122, mid + 44]);
    k.plate('top', [1.4, 1.4, SEAM - 1, W - 1.4], -4.6, -3.6, m.inner, [...fields.map((r) => ({ r })), ...[-1, 1].flatMap((s) => [...rows(mid + s * 52.5, 5), ...rows(mid + s * 62.25, 7)])]);
    for (const r of fields) k.mesh('top', r, -4.1, { k: 'hex', p: 4.4, open: 0.6 }, [], 0, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Buttons and ports along the far side of the lid.
    const z = v(217.3);
    ports(k, 'top', 'u', z, [['c', 263.8], ['jack', 282.8], ['usb', 298.2], ['usb', 316.3]], 0);
    k.box('top', [328, z - 1.6, 331, z + 1.6], 0, 0.2, k.paint('#dfe6ee', { roughness: 0.4 }));
    for (const x of [338, 349]) (k.plate('top', [x - 3.8, z - 3.4, x + 3.8, z + 3.4], 0, 0.2, m.dark, [], 0.8), k.plate('top', [x - 3.2, z - 2.8, x + 3.2, z + 2.8], 0.2, 1, m.trim, [], 0.6));
    k.plate('top', [359, z - 5.4, 372, z + 5.4], 0, 0.2, m.dark, [], 1);
    k.plate('top', [359.8, z - 4.6, 371.2, z + 4.6], 0.2, 1.2, m.trim, [], 0.8);
    k.ring('top', 365.5, z, 2, 0.5, 1.21, m.dark);
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const nets: Rect[] = [[24, 52, 164, 182], [226, 52, 336, 182]];
    k.plate('bottom', [1, 1.4, SEAM, W - 1.4], d - 1.4, d, m.inner, nets.map((r) => ({ r })));
    for (const r of nets) k.mesh('bottom', r, d - 0.7, GRID, [], 0, m.inner);
    // The filter: a plastic frame of nine by four under the whole floor, pulled out at the back by its grip.
    k.plate('bottom', [3, 43, 346, 189], d + 0.4, d + 3.2, m.trim, Array.from({ length: 36 }, (_, i): Hole => {
      const [a, b] = [9 + (i % 9) * 37, 49 + Math.floor(i / 9) * 34];
      return { r: [a, b, a + 34, b + 31], rad: 1 };
    }), 3);
    k.mesh('bottom', [6, 46, 343, 186], d + 1.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [[3, 100], [-3, 104], [-4.4, 107], [-4.4, 126], [-3, 129], [3, 133]], d + 4, d + 9.6, m.trim);
    for (const [a, z] of [[134, 39.6], [289, 39.6], [134, 189.4], [289, 189.4]] as Pt[]) k.box('bottom', [a, z, a + 30, z + 2.6], d, d + 4.6, m.trim);
    k.disc('bottom', 274.4, 26, 3.4, d, d + 1.2, m.metal);
    // The feet: wedges with a rubber pad each; the front pair runs on under the cover's cut-off corners.
    const g = (y: number) => y - k.floor;
    for (const s of [0, 1]) {
      const z = (a: number, b: number): Pt => (s ? [W - b, W - a] : [a, b]);
      const r = (a: number, b: number, c: number, e: number): Rect => [a, z(b, e)[0], c, z(b, e)[1]];
      k.taper('bottom', r(9.4, 2.6, 80, 40.6), r(11.2, 14.4, 66, 36), d, g(445.8), m.trim);
      k.taper('bottom', r(348.4, 2.6, SEAM, 40.6), r(361.8, 14.4, SEAM, 36), d, g(445.8), m.trim);
      k.box('bottom', r(13, 16, 64.4, 34), g(445.8), g(447.5), m.rubber);
      k.box('bottom', r(364, 16, 416, 34), g(445.8), g(447.5), m.rubber);
      const nose = (a: number, b: number, c: number, e: number): Pt[] => ([[SEAM + 0.3, a], [SEAM + 1.4, a], [b, c], [b, e], [SEAM + 0.3, e]] as Pt[]).map(([x, q]) => (s ? [x, W - q] : [x, q]));
      k.loft('bottom', nose(1.6, 449.4, 31, 34), nose(14, 437.8, 26, 32), d, g(445.8), m.shell);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const s = f === 'side';
      const x = (v: number) => (s ? v : D - v);
      const r = (a: number, b: number, c: number, e: number): Rect => (s ? [a, b, c, e] : [D - c, b, D - a, e]);
      const pts = (p: Pt[]): Pt[] => p.map(([a, b]) => [x(a), b]);
      // The frame round the opening, with a plate in each corner and the clips the panel snaps to.
      const e = -3;
      k.plate(f, r(1, 0.8, SEAM - 1, FLOOR - 0.6), e - 1.2, e, m.inner, [
        { r: r(BACK, 18.7, POST, 410.2) },
        ...(s ? [] : at([39.2, 189.4, 235.2], [9]).map(([a, b]): Hole => ({ c: [x(a), b], rad: 4 }))),
      ]);
      for (const [a, c] of [[3, 22], [396.4, 416]] as Pt[]) line(k, f, box(r(a, 3.2, c, 20.6)), e, 1.2);
      for (const p of [[[6, 399], [15, 399], [26, 411], [26, 416.4], [23, 418.4], [6, 418.4]], [[412.6, 399], [403, 399], [392.4, 411], [392.4, 416.4], [395.4, 418.4], [412.6, 418.4]]] as Pt[][]) line(k, f, pts(p), e, 1.2);
      for (const [a, b] of [[16.8, 8], [9, 15.8], [402.4, 8], [410.2, 15.8], [11.2, 404.6], [19.2, 412.6], [407.4, 404.6], [399.4, 412.6]] as Pt[]) screw(k, f, x(a), b, e, 2.6);
      for (const v of [64.4, 354]) clip(k, f, x(v), 7.7, e, false);
      for (const [v, y] of [[7.6, 198.4], [412.4, 41.6], [412.4, 213]] as Pt[]) clip(k, f, x(v), y, e, true);
      if (s) {
        // The shroud's side, plain down to the frame's lower rail.
        k.box(f, [BACK, SHROUD, POST, 410.4], e - 2.6, e - 1.4, m.inner);
        if (o.open) continue;
      } else for (const y of [104.8, 177.8, 300.8]) k.disc(f, x(8.8), y, 4, e, e + 1.6, m.rubber);
      // The panel: plain steel, with fine holes over its front part.
      const net = r(249, NET[0], 416.6, NET[1]);
      k.plate(f, r(0.8, 1.8, SEAM, FLOOR - 0.4), -1.2, 0, m.shell, [{ r: net }]);
      k.mesh(f, net, -0.6, FINE, [], 0, m.shell);
      // Its catch at the back: two folded tabs with a thumbscrew between them.
      const z = (a: number, b: number): Pt => (s ? [W - b, W - a] : [a, b]);
      const [a, b] = z(5, 17.4);
      for (const [y0, y1] of [[14, 28], [42.6, 56.6]] as Pt[]) k.box('back', [a, y0, b, y1], 0, 1.2, m.shell);
      k.box('back', [a, 29.6, b, 41], 0, 1.8, m.inner);
      thumb(k, 'back', s ? W - 11 : 11, 34.6, 5);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The wall beside the board: rubber rings for drives, and the 2.5" drive's holder in the opening under the cooler's.
    for (const [x, y] of RUBBER) (k.disc('tray', x, y, 4.7, 0, 1, m.rubber, 4.2), k.disc('tray', x, y, 1.9, 1, 1.1, m.dark));
    k.plate('tray', [54, 209.4, 180, 292], -8, -6.8, m.inner, [{ r: [88.8, 249, 177, 277.4] }]);
    for (const [x, y] of at([78.8, 158.6], [219.8, 281.6])) (k.box('tray', [x - 5, y - 2.6, x + 5, y + 2.6], -6.8, -6.5, m.dark), k.box('tray', [x - 1, y - 2.2, x + 4, y + 2.2], -6.5, -3.4, m.trim));
    for (const x of [258.2, 267.2]) k.box('tray', [x - 0.3, 27, x + 0.3, 81.6], 0, 0.3, m.inner);
    // The bar that props a long card, on its foot on the shroud; with a card in it moves to that card's end.
    if (!o.card) {
      k.plate('tray', [298.8, 144.8, 319.6, SHROUD], 20, 21.2, m.inner, [pill([306.9, 155, 311.5, 309])], 0.4);
      for (const x of [298.8, 318.4]) k.box('tray', [x, 144.8, x + 1.2, SHROUD], 12, 20, m.inner);
      k.box('tray', [280, SHROUD - 1.4, 338, SHROUD], 10, 34, m.inner);
      k.disc('tray', 309.2, 288.6, 5, 21.2, 27, m.dark, 4.6);
      for (const x of [285, 333]) k.disc('top', x, k.trayZ + 26, 3, -SHROUD + 1.4, -SHROUD + 2.8, m.dark);
    }
    // The shroud's lid: a field of holes for two more fans, and a way through at the front for a long radiator.
    for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) k.box('top', [32 + i * 6.6, 94 + j * 8.6, 36.8 + i * 6.6, 100.6 + j * 8.6], -SHROUD, -SHROUD + 0.06, m.dark);
    if (o.rad !== 'front') k.plate('top', [343, k.trayZ, POST, W - 6], -SHROUD - 1.4, -SHROUD, m.inner, [{ r: [343.4, k.trayZ + 8, POST - 1, W - 26] }]);
    // The drive cage, under the lid on the far side: sheet steel with slots, and a flange at each end.
    for (const x of [242.2, 347.6]) k.plate('back', [12, 344, 134, 415], -x, -x + 1, m.inner, [{ r: [30, 354, 60, 366] }, { r: [30, 382, 60, 394] }, { r: [80, 354, 112, 372] }, { r: [80, 382, 112, 400] }]);
    k.plate('top', [242.2, 12, 347, 134], -345.6, -344.6, m.inner, at([256, 280, 304, 328], [30]).map(([x, z]): Hole => ({ r: [x - 3.6, z, x + 3.6, z + 84] })));
    // The back: a rim round the fan's holes and the card slots, a plate over the slots' screws, a lock's knock-out, loops.
    line(k, 'back', [[115, 58.6], [205, 58.6], [205, 100.4], [219, 100.4], [219, 162.4], [205, 162.4], [205, 204.4], [115, 204.4], [115, 162.4], [100.4, 162.4], [100.4, 100.4], [115, 100.4]], 0, 1.6);
    line(k, 'back', [[50, 223], [114, 223], [131, 214.6], [190.6, 214.6], [190.6, 323.4], [50, 323.4]], 0, 1.4);
    for (const z of [157.2, 188.6]) k.box('back', [z - 0.4, 215.4, z + 0.4, 322.4], 0, 1.4, m.inner);
    for (let i = 0; i < 5; i++) k.disc('back', 155, 222 + i * 20.2, 1.8, -7, -1, m.metal);
    line(k, 'back', box([20.6, 374.4, 43, 405]), 0, 0.5);
    for (const [y, q] of [[370.2, 1.8], [410, 1.5]] as Pt[]) k.disc('back', 31.6, y, q, 0, 0.1, m.dark);
    for (const [z, y] of [[14.4, 73.6], [14.4, 170], [14.8, 266], [15.2, 362]] as Pt[]) {
      k.box('back', [z - 2.8, y - 8.8, z + 2.8, y + 8.8], 0, 0.1, m.dark);
      k.box('back', [z - 1.2, y - 6.4, z + 1.2, y + 6.4], 0.1, 2.4, m.inner);
    }
    for (const [z, y] of [[20.6, 6.8], [116, 6.8], [211, 6.8], [37.6, 56], [38, 207.6], [38, 272], [46.2, 330], [120, 330], [206.6, 330], [210.6, 347], [210.6, 406.6], [211, 420.4], [22, 420.6], [41.4, 228.8], [41.4, 317.6], [198.8, 218.6], [198.8, 317.2]] as Pt[]) screw(k, 'back', z, y, 0, 2.7);
    for (const [z, y] of [[97.6, 63.2], [98, 212.6]] as Pt[]) k.disc('back', z, y, 1.8, 0, 0.1, m.dark);
    k.box('back', [0.6, LID - 0.4, W - 0.6, LID], 0, 0.3, m.dark);
  },
};

/** A clip on the frame that a panel's pin snaps into: two springs in a dark slot. */
function clip(k: CaseKit, f: 'front' | 'side' | 'far', u: number, v: number, d: number, up: boolean) {
  const r = (a: number, b: number): Rect => (up ? [u - b, v - a, u + b, v + a] : [u - a, v - b, u + a, v + b]);
  k.box(f, r(8.8, 3.6), d, d + 0.3, k.m.dark);
  k.box(f, r(3, 3.2), d + 0.3, d + 1.4, k.m.trim);
  const [a, b] = [r(8, 3), r(5.2, 3)];
  if (up) (k.box(f, [a[0], a[1], a[2], b[1]], d + 0.3, d + 1.4, k.m.trim), k.box(f, [a[0], b[3], a[2], a[3]], d + 0.3, d + 1.4, k.m.trim));
  else (k.box(f, [a[0], a[1], b[0], a[3]], d + 0.3, d + 1.4, k.m.trim), k.box(f, [b[2], a[1], a[2], a[3]], d + 0.3, d + 1.4, k.m.trim));
}
