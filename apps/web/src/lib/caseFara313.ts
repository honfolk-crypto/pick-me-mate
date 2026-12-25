/**
 * SilverStone's FARA 313 and FARA 314: one small micro ATX body with the power supply at the top, two 5.25-inch bays and a
 * cage for three drives, behind two different plastic fronts. The ports and card slots lie 14 mm deep in the back. Read off
 * SilverStone's straight-on pictures of every side but the floor and of the open main side; the motherboard's screws set the
 * scale inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [410, 181, 360];
/** The steel's length, the floor, and how far down the front reaches. */
const [LEN, FLOOR, LOW] = [372.8, 350.5, 352];
/** The ports and slots lie this far in from the back. */
const DEEP = 14;
const HEX: Pattern = { k: 'hex', p: 6.9, open: 0.6 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
const move = (h: Hole, s: number): Hole => ('pts' in h ? { pts: h.pts.map(([x, y]): Pt => [x + s, y]) } : 'c' in h ? { c: [h.c[0] + s, h.c[1]], rad: h.rad } : { ...h, r: [h.r[0] + s, h.r[1], h.r[2] + s, h.r[3]] });

/** Slots of the two 5.25-inch bays, in the tray and in the plate across from it: measured from the back of the steel. */
const BAYS: Hole[] = [31, 42.4, 75, 86.6].flatMap((y) => [[266.6, 292.6], [338.6, 361.6]].map(([a, b]): Hole => pill([a!, y - 2, b!, y + 2])));
const EYES: Hole[] = at([286.6, 344.4], [57.6, 101.4]).map(([x, y]) => pill([x - 8.8, y - 4.6, x + 8.8, y + 4.6]));

/** The tray, with the steel's back `s` mm in from the back of the published depth. */
const tray = (s: number): TrayDetails => ({
  open: [{ r: [53.4 + s, 136.6, 192.4 + s, 248.6], rad: 4 }],
  cuts: [
    { r: [210.6, 136.6, 226.2, 208], rad: 3 },
    { r: [210.6, 237.4, 226.2, 308.8], rad: 3 },
    { r: [163.8, 35.6, 225.2, 84.6], rad: 3 },
    { r: [68, 77, 139.2, 91], rad: 3 },
    { r: [40.4, 93.4, 59.2, 104.2], rad: 1 },
    // Behind the drive cage, from the bays down to the plate for a small drive.
    { r: [262, 110, 361, 236.4], rad: 1 },
    ...BAYS.filter((_, i) => i % 2 === 0),
    ...EYES.slice(0, 1),
    // Air for the drive on that plate.
    ...Array.from({ length: 9 }, (_, i) => Array.from({ length: i % 2 ? 3 : 4 }, (__, j): Hole => ({ c: [303.4 + j * 8.8 + (i % 2 ? 4.4 : 0), 256 + i * 4.8], rad: 2.4 }))).flat().filter((_, i) => i < 31),
  ].map((h) => move(h as Hole, s)),
  tiesU: [[218.3 + s, 114, 13]],
  tiesV: ([[201.3, 157], [201.3, 237.4], [246.3, 142], [246.3, 171.8], [246.3, 222], [344, 261], [344, 314.4]] as Pt[]).map(([x, y]): [number, number, number] => [x + s, y, 12]),
  wells: at([286.4, 349], [252.2]).map(([x, y]): Pt => [x + s, y]),
  taps: [[241.7 + s, 110.2]],
  press: ([
    [[20, 36], [137.6, 36], [137.6, 71], [13.6, 71], [13.6, 42]],
    [[41.4, 121.8], [241.7, 121.8], [241.7, 322.6], [197, 322.6], [197, 263.4], [41.4, 263.4]],
    [[48.4, 129.4], [234, 129.4], [234, 315.2], [205.4, 315.2], [205.4, 255], [48.4, 255]],
    [[39.6, 272.8], [167.8, 272.8], [167.8, 323.6], [39.6, 323.6]],
    [[298.6, 251.4], [337.2, 251.4], [337.2, 329], [298.6, 329]],
  ] as Pt[][]).map((p) => p.map(([x, y]): Pt => [x + s, y])),
  etch: [['SSD', 317.4 + s, 309, 8]],
});

/** What the two share: everything but the plastic front. */
const body = (s: number): Omit<CaseStyle, 'front'> => ({
  front1: LEN + s,
  trayEnd: 362 + s,
  back: {
    slots: 4,
    slotW: 106,
    covers: { k: 'bars', p: 33, q: 1.8, open: 0.26, at: [19.7, 0] },
    vent: HEX,
    ventPts: [[63, 119.6], [172.6, 119.6], [172.6, 231], [63, 231]],
    ventScrews: [[64.5, 122.6], [171.2, 122.6], [64.5, 227.9], [171.2, 227.9]],
    sunk: { d: DEEP, pts: [[7.4, 98.6], [57, 98.6], [57, 260.4], [123.4, 260.4], [123.4, 345.4], [7.4, 345.4]] },
    cuts: [{ r: [176.2, 283.6, 178.6, 289.4], rad: 0.4 }],
  },
  tray: {},
  shroud: { top: [], side: [] },
  top(k) {
    const { m } = k;
    // One plain sheet, folded down over both edges and the back.
    k.plate('top', [s, 0.4, LEN + s, W - 0.4], -1.4, 0, m.shell);
    k.box('back', [0.6, 0.6, W - 0.6, 7], 0, 0.8, m.shell);
  },
  bottom(k) {
    const { m } = k;
    const x0 = s;
    // The floor's holes for a drive, and round fields pressed in over the feet.
    k.plate('bottom', [x0 + 0.5, 0.5, x0 + LEN, W - 0.5], -1.4, 0, m.shell, [
      ...at([126, 186, 228], [44, 139]).map(([x, z]): Hole => pill([x0 + x - 5, z - 1.8, x0 + x + 5, z + 1.8])),
      { r: [x0 + LEN - 30, 44, x0 + LEN - 12, 137], rad: 2 },
    ]);
    for (const x of [43.4, 328.6]) for (const z of [34.8, W - 34.8]) {
      line(k, 'bottom', Array.from({ length: 28 }, (_, i): Pt => [x0 + x + 24 * Math.cos((i * Math.PI) / 14), z + 24 * Math.sin((i * Math.PI) / 14)]), 0, 1);
      k.disc('bottom', x0 + x, z, 19, 0, 2.6, m.dark, 18.2);
      k.disc('bottom', x0 + x, z, 17.4, 2.6, 7, m.dark, 18.4);
      k.ring('bottom', x0 + x, z, 14.6, 2.6, H - FLOOR - 2.7, m.rubber);
      k.disc('bottom', x0 + x, z, 12.4, 7, 7.2, m.rubber);
      k.disc('bottom', x0 + x, z, 3.2, 7.2, 8, m.metal);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a - s : a + s);
      const r = (a: number, b: number, c: number, e: number): Rect => [Math.min(x(a), x(c)), b, Math.max(x(a), x(c)), e];
      // The frame, with the slots its panel's hooks slide into: long ones lying, each with a tongue, and stamped triangles.
      const lying = [55, 78.4, 101.8, 150, 174.6, 198, 293, 316].flatMap((a) => at([a], [19, 344.6]));
      const standing: Pt[] = [...[71, 111.4, 135, 158, 181, 204, 227.4, 251].map((y): Pt => [7.8, y]), ...[55.4, 79, 101.8, 125, 147.6, 170.8, 193, 216, 239.6, 263.4, 286.4, 309].map((y): Pt => [367, y])];
      const wedge = at([21.4, 116, 212.6, 331], [0]).flatMap(([a]) => [15, 341.4].map((y): Hole => ({ pts: ([[a!, y], [a! + 20, y], [a! + 20, y + 2.2], [a! + 15.4, y + 2.2], [a! + 11.4, y + 6.4], [a!, y + 6.4]] as Pt[]).map(([p, q]): Pt => [x(p), q]) })));
      // On the far side the tray stands close behind the frame.
      const d = far ? -2.2 : -4;
      k.plate(f, r(0.6, 5.8, LEN - 1, FLOOR), d - 1.4, d, m.shell, [
        { pts: ([[14.6, 33], [17, 33], [24, 27], [334, 27], [341, 30], [363.4, 30], [363.4, 330], [341, 330], [334, 333], [24, 333], [17, 326], [14.6, 326]] as Pt[]).map(([p, q]): Pt => [x(p), q]) },
        ...lying.map(([a, y]): Hole => ({ r: r(a - 6.4, y - 2.9, a + 6.4, y + 2.9), rad: 2.6 })),
        ...standing.map(([a, y]): Hole => ({ r: r(a - 2.9, y - 6.4, a + 2.9, y + 6.4), rad: 2.6 })),
        ...wedge,
      ]);
      for (const [a, y] of lying) k.box(f, r(a - 4, y - 1.3, a + 6.4, y + 1.3), d - 1.2, d - 0.2, m.shell);
      for (const [a, y] of standing) k.box(f, r(a - 1.3, y - 6.4, a + 1.3, y + 4), d - 1.2, d - 0.2, m.shell);
      for (const [a, y] of [[12.5, 18.7], [261, 18.7], [359.4, 18.7], [12.5, 344], [359.4, 344]] as Pt[]) (k.ring(f, x(a), y, 5, 0.7, d, m.shell), screw(k, f, x(a), y, d, 3.2));
      k.plate(f, r(0, 0.4, LEN, 11), -1.2, 0, m.shell);
      if (!far && o.open) continue;
      k.plate(f, r(0.3, 11.5, LEN - 0.4, FLOOR), -1.2, 0, m.shell);
    }
  },
  inside(k) {
    const { m } = k;
    const X = (a: number) => a + s;
    // The front's steel: open for the bays, and fine holes round the fan, whose own slots stand beside them.
    k.plate('front', [2, 6, W - 2, FLOOR - 2], LEN + s - D - 1.4, LEN + s - D, m.shell, [
      { r: [16, 12, W - 16, 98], rad: 1 },
      { r: [36, 112, W - 36, 212], rad: 4 },
      { r: [44, 226, W - 44, 342], rad: 4 },
      ...[38, W - 38].flatMap((u) => [234, 332].map((y) => pill([u - 2.4, y - 7, u + 2.4, y + 7]))),
    ]);
    for (const r of [[36, 112, W - 36, 212], [44, 226, W - 44, 342]] as Rect[]) k.mesh('front', r, LEN + s - D - 0.7, HEX, [], 4, m.shell);
    for (const q of k.rails) if (q.zone === 'front' || q.zone === 'rear') q.cut = 1;
    // The step across the tray under the power supply, and the ledge that holds it up.
    k.box('tray', [X(4), 92, X(262), 93.2], 0, 3, m.shell);
    for (const x of [286.4, 349]) (k.ring('tray', X(x), 329, 5.6, 1, 0, m.shell), screw(k, 'tray', X(x), 329, 0, 2.6));
    for (const x of [24, 152.6, 248, 285, 350]) screw(k, 'tray', X(x), 344.6, 0, 2.4);
    for (const y of [339, 342]) k.box('tray', [X(298), y - 0.7, X(313), y + 0.7], 0, 0.06, m.dark);
    k.plate('top', [X(3), 22, X(58), 162], -97, -95.8, m.shell, [{ r: [X(11), 32, X(50), 152], rad: 2 }]);
    // The bays' and drives' plate on the glass side, joined by a round bar and shelves to the tray behind.
    const [a, b, y0, y1] = [X(265), X(363.4), 23.4, 221.6];
    const z = 163.4 - W;
    const small = at([291.6, 351.8], [125.6, 152.8]);
    const ovals = at([276, 338.8], [135.6, 162.6, 192.6]);
    k.plate('side', [a, y0, b, y1], z - 1.2, z, m.shell, [
      ...BAYS.map((h) => move(h, s)),
      ...EYES.map((h) => move(h, s)),
      ...small.map(([x, y]) => pill([X(x) - 4.8, y - 1.5, X(x) + 4.8, y + 1.5])),
      ...ovals.map(([x, y]) => pill([X(x) - 5.7, y - 3.5, X(x) + 5.7, y + 3.5])),
      ...[271.8, 349.2].map((x) => pill([X(x) - 5, 214.4, X(x) + 5, 217.4])),
      ...[31, 75].map((y): Hole => ({ r: [X(307), y + 4.6, X(323), y + 6.4], rad: 0.6 })),
    ]);
    for (const [y, e] of [[25.8, 49], [68, 92.4]] as Pt[]) for (const [p, q] of [[266, 296.6], [334, 362.4]] as Pt[]) line(k, 'side', box([X(p), y, X(q), e]), z, 1.2);
    for (const y of [36.8, 81]) {
      k.ring('side', X(315), y, 11.4, 0.8, z, m.shell);
      screw(k, 'side', X(315), y, z, 2.2);
    }
    for (const [x, y] of ovals) line(k, 'side', Array.from({ length: 20 }, (_, i): Pt => { const t = (i * Math.PI) / 10; return [X(x) + Math.sign(Math.cos(t)) * 2.4 + 7 * Math.cos(t), y + 7 * Math.sin(t)]; }), z, 1);
    line(k, 'side', [[a, 112.6], [b, 112.6]], z, 0.8, false);
    line(k, 'side', [[a, 179.4], [X(283), 179.4], [X(288), 174], [X(296), 174], [X(301), 179.4], [X(344), 179.4], [X(349), 174], [X(357), 174], [b, 179.4]], z, 0.8, false);
    for (const x of [292, 353.6]) (k.ring('side', X(x), 183, 6, 0.9, z, m.shell), screw(k, 'side', X(x), 183, z, 2.4));
    k.box('side', [X(258.4), y0 + 3, X(264), y1 - 3], z - 7, z - 1.4, k.paint('#54585e', { metalness: 0.6, roughness: 0.35 }));
    for (const y of [104, y1 - 1.2]) k.plate('top', [a, 8, b, 163], -y - 1.2, -y, m.shell, [{ r: [a + 14, 30, b - 14, 142], rad: 4 }]);
    k.plate('far', [D - b, 104, D - a, y1], -14, -12.8, m.shell, [...ovals, ...small].map(([x, y]) => pill([D - X(x) - 5, y - 2.6, D - X(x) + 5, y + 2.6])));
    // On the back: ribs between the card slots, a band across, the pressed field for a serial port, and the handles.
    const f = k.corner([s + DEEP, W], [s + DEEP, 0]);
    for (const y of [283.8, 304.1, 324.4]) k.plate(f, [20, y - 1.4, 121, y + 1.4], 0, 0.9, m.shell, [], 1.3);
    line(k, 'back', [[10, 92.4], [16, 92.4], [25, 85.6], [60.6, 86.8], [73, 99.2], [167, 99.2], [169, 102], [169, 108], [167, 110.6], [70.6, 111.4], [58, 98.6], [12, 98]], 0, 1.4);
    line(k, 'back', [[70.6, 240], [166.4, 240], [170.8, 245], [170.8, 304], [164.6, 309], [164.6, 341], [158.8, 344.6], [137.6, 344.6], [130.6, 338], [130.6, 266], [123.6, 255], [70.6, 255], [65.6, 247.6]], 0, 1.4);
    line(k, 'back', [[140, 293.4], [159.4, 293.4], [159.4, 296.6], [164.4, 296.6], [164.4, 299.6], [159.4, 299.6], [159.4, 303.6], [140, 303.6], [140, 299.6], [135, 299.6], [135, 296.6], [140, 296.6]], 0, 0.6);
    k.ring('back', 117.9, 175.2, 52, 0.9, 0.1, m.shell);
    for (const [u, y] of at([82.4, 155.2], [140.2, 211])) (k.disc('back', u, y, 5, -0.6, 0.3, m.shell), k.disc('back', u, y, 2.4, 0.3, 0.4, m.dark));
    for (const [u, y] of [[10, 3.5], [170.8, 3.5], [58.7, 104.3], [61, 236.2], [99.6, 256.8], [125.9, 266.6], [125.6, 336.6]] as Pt[]) (k.disc('back', u, y, 2.8, 0, 0.9, m.dark, 2.4), k.disc('back', u, y, 1.2, 0.9, 1, m.metal));
    for (const [u, y] of at([4.2, W - 4.2], [58, 305.4])) thumb(k, 'back', u, y, 6);
    k.box('back', [5, 73.6, 7.6, 80.6], 0, 0.05, m.dark);
    for (const u of [5.6, W - 5.6]) {
      const [p, q] = [u - 4, u + 4];
      k.plate('back', [p, 135.6, q, 229.2], 0, 1.2, m.shell, [], 3.8);
      k.plate('back', [u < 90 ? p : q - 3.4, 138, u < 90 ? p + 3.4 : q, 226.8], 1.2, 5, m.shell, [], 1.6);
    }
  },
});

/** The row under the bays: sockets, a light, a small button and a large one with a bright lower edge. */
function row(k: CaseKit, y: number, d: number, at_: { led: number; reset: number; power: number }) {
  const { m } = k;
  k.box('front', [at_.led - 1.4, y - 1.6, at_.led + 1.4, y + 1.2], d, d + 0.2, k.paint('#e8ecf0', { roughness: 0.3 }));
  for (const [u, a] of [[at_.reset, 3.2], [at_.power, 5.4]] as Pt[]) {
    k.plate('front', [u - a - 0.3, y - a - 0.3, u + a + 0.3, y + a + 0.3], d, d + 0.1, m.dark);
    k.plate('front', [u - a, y - a, u + a, y + a], d + 0.1, d + 0.8, m.shell, [], 0.4);
  }
  k.box('front', [at_.power - 5.2, y + 4.2, at_.power + 5.2, y + 5.3], d + 0.8, d + 0.9, k.paint('#c9ced4', { roughness: 0.4 }));
}

const S313 = 5;
const S314 = 10;
export const FARA_313_TRAY = tray(S313);
export const FARA_314_TRAY = tray(S314);

export const FARA_313: CaseStyle = {
  ...body(S313),
  front(k) {
    const { m } = k;
    const x0 = LEN + S313 + 0.4;
    // Cut like a gem: flat sides whose corners slant in to a smaller face.
    const [e1, e2, w1, t, b] = [x0 + 3.6, x0 + 21.2, 7, 6.4, LOW - 6.4];
    const V = (x: number, y: number, w: number, far: boolean): [number, number, number] => [x, y, far ? w : W - w];
    for (const far of [false, true]) {
      const x = (a: number) => (far ? D - a : a);
      k.plate(far ? 'far' : 'side', ([[x0, 0.4], [e1, 0.4], [e2, 12], [e2, LOW - 12], [e1, LOW], [x0, LOW]] as Pt[]).map(([p, q]): Pt => [x(p), q]), -1.4, 0, m.shell);
      for (const q of [
        [V(e2, 12, 0, far), V(D, t, w1, far), V(D, b, w1, far), V(e2, LOW - 12, 0, far)],
        [V(e1, 0.4, 0, far), V(D, t, w1, far), V(e2, 12, 0, far), V(e2, 12, 0, far)],
        [V(e1, LOW, 0, far), V(e2, LOW - 12, 0, far), V(D, b, w1, far), V(D, b, w1, far)],
      ]) k.quad(far ? q : [...q].reverse(), m.shell);
    }
    k.quad([[x0, 0.4, 0], [e1, 0.4, 0], [e1, 0.4, W], [x0, 0.4, W]], m.shell);
    k.quad([[e1, 0.4, 0], [D, t, w1], [D, t, W - w1], [e1, 0.4, W]], m.shell);
    k.quad([[e1, LOW, W], [D, b, W - w1], [D, b, w1], [e1, LOW, 0]], m.shell);
    k.quad([[x0, LOW, W], [e1, LOW, W], [e1, LOW, 0], [x0, LOW, 0]], m.shell);
    // In the face a deep recess holds the bays' covers and the row of ports; under it, a honeycomb.
    const net: Rect = [30, 126, 151, 337];
    const deep = -7;
    const well: Pt[] = [[10.6, 9], [W - 10.6, 9], [W - 10.6, 117.4], [net[2], 126], [net[2], net[3]], [net[0], net[3]], [net[0], 126], [10.6, 117.4]];
    k.plate('front', [w1, t, W - w1, b], -1.4, 0, m.shell, [{ pts: well }]);
    const [i0, i1, i2] = [14.4, W - 14.4, 12.4];
    const back = D + deep;
    k.quad([[D, 9, W - 10.6], [back, i2, W - i0], [back, i2, W - i1], [D, 9, 10.6]].reverse() as [number, number, number][], m.shell);
    k.quad([[D, 9, W - 10.6], [D, 117.4, W - 10.6], [back, 116, W - i0], [back, i2, W - i0]].reverse() as [number, number, number][], m.shell);
    k.quad([[D, 9, 10.6], [back, i2, W - i1], [back, 116, W - i1], [D, 117.4, 10.6]].reverse() as [number, number, number][], m.shell);
    k.quad([[D, 117.4, W - 10.6], [D, 126, W - net[0]], [back, 124, W - net[0]], [back, 116, W - i0]].reverse() as [number, number, number][], m.shell);
    k.quad([[D, 126, W - net[2]], [D, 117.4, 10.6], [back, 116, W - i1], [back, 124, W - net[2]]].reverse() as [number, number, number][], m.shell);
    k.plate('front', [[i0, 98.8], [i1, 98.8], [i1, 116], [net[2], 126.4], [net[0], 126.4], [i0, 116]], deep - 1.4, deep, m.shell);
    k.plate('front', [i0 - 1, i2 - 1, i1 + 1, 99], deep - 2.4, deep - 1.2, m.dark);
    for (const [p, q] of [[i2 + 0.4, 54.4], [55.1, 98.3]] as Pt[]) k.plate('front', [i0 + 0.3, p, i1 - 0.3, q], deep - 1.2, deep, m.shell, [], 0.4);
    for (const r of [[net[0] - 0.6, 126, net[0], net[3]], [net[2], 126, net[2] + 0.6, net[3]], [net[0], net[3], net[2], net[3] + 0.6]] as Rect[]) k.box('front', r, -8, 0, m.shell);
    k.mesh('front', net, -3, { k: 'hex', p: 3.7, open: 0.58 }, [], 0, m.shell);
    k.mesh('front', net, -6.6, { k: 'square', p: 1.4, open: 0.6 }, [], 0, m.dark);
    for (const far of [0, 1]) line(k, 'front', [[far ? W - 14 : 14, 351 - 5.4], [far ? net[2] : net[0], net[3]]], 0, 0.5, false);
    ports(k, 'front', 'u', 113, [['usb', 36.6], ['jack', 53.6], ['jack', 68], ['usb', 85.3]], deep);
    row(k, 113, deep, { led: 106.3, reset: 123.3, power: 144 });
    const ink = '#a9adb3';
    k.ring('front', 53.6, 121.6, 1.1, 0.18, deep + 0.05, k.paint(ink));
    k.box('front', [67.4, 120, 68.6, 122.4], deep, deep + 0.05, k.paint(ink));
    snowflake(k, 'front', 72, 344.4 - 3, 7.6, 0, ink);
    k.text('front', 'SilverStone', 97, 341.4, 4.4, 0.05, { weight: 600, spacing: 0, color: ink });
  },
};

export const FARA_314: CaseStyle = {
  ...body(S314),
  front(k) {
    const { m } = k;
    const x0 = LEN + S314 + 0.4;
    // Two straight sides that lean in to the face, and a strip along the top.
    const w1 = 8;
    const len = Math.hypot(D - x0, w1);
    for (const far of [false, true]) {
      const f = far ? k.corner([D, W - w1], [x0, W]) : k.corner([x0, 0], [D, w1]);
      k.plate(f, [0, 4, len, LOW], -1.6, 0, m.shell);
    }
    const plan: Pt[] = [[x0, 0.3], [D, w1], [D, W - w1], [x0, W - 0.3]];
    k.plate('top', plan, -3.4, 0, m.shell);
    k.plate('top', plan.map(([x, z]): Pt => [x - 0.5, z < 90 ? z + 0.6 : z - 0.6]), -4.2, -3.4, m.dark);
    k.plate('bottom', plan, -(FLOOR - LOW) - 3, FLOOR - LOW + 3, m.shell);
    const net: Rect = [14.4, 130.4, 166, 325];
    const bay: Rect = [14.4, 12, 166, 99];
    k.plate('front', [w1, 3.9, W - w1, LOW], -1.6, 0, m.shell, [{ r: bay, rad: 0.6 }, { r: net }]);
    k.plate('front', [bay[0] - 1, bay[1] - 1, bay[2] + 1, bay[3] + 1], -3.4, -2.6, m.dark);
    for (const [p, q] of [[bay[1] + 0.7, 55.1], [55.9, bay[3] - 0.7]] as Pt[]) k.plate('front', [bay[0] + 0.7, p, bay[2] - 0.7, q], -2.6, -0.2, m.shell, [], 0.5);
    k.mesh('front', net, -0.8, { k: 'round', p: 3.5, open: 0.36 }, [], 0, m.shell);
    k.mesh('front', net, -5, { k: 'square', p: 1.4, open: 0.6 }, [], 0, m.dark);
    ports(k, 'front', 'u', 112.4, [['usb', 34.7], ['usb', 55], ['jack', 72], ['c', 87.3]], 0);
    row(k, 112.4, 0, { led: 109.3, reset: 126.2, power: 146.4 });
    const ink = '#a9adb3';
    snowflake(k, 'front', 64.6, 339, 15, 0, ink);
    k.text('front', 'SilverStone', 96.4, 339.6, 6, 0.05, { weight: 600, spacing: 0, color: ink });
  },
};
