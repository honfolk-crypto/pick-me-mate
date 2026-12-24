/**
 * Fractal Design's Torrent Compact: the Torrent's bent fins in front of two 180 mm fans, seven slots and the power supply
 * under the roof, in a case 94 mm shorter. Read from the true side and front drawings on the cover of Fractal's manual
 * (vector lines, scaled by the motherboard's holes), its slanted drawings of the back, floor and roof, straightened, and
 * reviewers' photos of the far side and underside; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports, thumb } from './caseParts';
import { type CaseStyle, bar } from './caseStyle';
import { along, blade, chevrons } from './caseTorrent';

type Pt = [number, number];
type P3 = [number, number, number];

const [W, D] = [222, 450];
/** The back panel, the underside of the roof cover, the top of the base, and the front pillars' rear edge. */
const BACK = 17.8;
const EAVE = 37.6;
const BASE = 420.2;
const PILLAR = 409.5;
const HEX: Pattern = { k: 'hex', p: 10.4, open: 0.6 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The tray ends here; past it the steel steps back to the front frame. */
const TRAY = 338.4;
const STEP = 10;
/** Middles of the two front fans. */
const FANS = [139.5, 319.5];

export const TORRENT_COMPACT_TRAY = (white?: 1): TrayDetails => ({
  open: [
    { r: [43.9, 122.9, 240.8, 266.1], rad: 10.9 },
    { r: [58, 99.8, 118.4, 111.1], rad: 5 },
    { r: [293.1, 123.3, 336.2, 241.7], rad: 14, rim: 8, slit: 'zigzag', white },
    { r: [293.1, 278.4, 336.2, 396.6], rad: 14, rim: 8, slit: 'zigzag', white },
  ],
  cuts: [{ r: [286.6, 282.4, 290.1, 405], rad: 1.7 }],
  tiesU: [[167, 111.2, 20], [265.5, 155, 20], [265.5, 210.1, 20], [73.9, 276.2, 20], [149, 276.2, 20], [224.1, 276.2, 20]],
  tiesV: [[271.3, 102.1, 20], [331.9, 102.1, 20], [271.3, 260, 20], [331.9, 260, 20]],
  hooks: [60.1, 100.5, 137.6, 178.5, 215.6, 256].map((x): Pt => [x, 377.6]),
  screws: [[108.3, 296.4], [185.8, 296.4], [263.3, 296.4]],
  taps: [[47.7, 117.9], [230.3, 117.9], [298.7, 117.9], [240.9, 275.6], [265.7, 275.6], [298.7, 275.6], [226.2, 321.6], [275.7, 321.6], [298.7, 400]],
  press: [
    [48.6, 367.5, 272, 389],
    [140.4, 316.5, 181.7, 353.7],
    [204.2, 347.7, 267.5, 363.8],
    ...[108.3, 185.8, 263.3].map((x): Rect => [x - 12.9, 289.2, x + 12.9, 303.8]),
    ...[0, 25].map((v): Pt[] => [[71.6, 320.7 + v], [89, 310.6 + v], [97.7, 315.6 + v], [80.3, 325.7 + v], [80.3, 334.9 + v], [71.6, 329.9 + v]]),
  ],
  etch: [
    ['AMI', 62.9, 119.3, 2.6], ['AMI', 195.4, 117.6, 2.6], ['A', 281.8, 117.9, 2.6],
    ['AMI', 49.1, 270.7, 2.6], ['AMI', 204.2, 270.7, 2.6], ['A', 281.8, 276.7, 2.6],
    ['M', 42.7, 321.6, 2.6], ['M', 196.4, 321.6, 2.6], ['M', 196.4, 342, 2.6],
    ['A', 41.8, 400, 2.6], ['A', 197.3, 400, 2.6], ['A', 271.2, 396.6, 2.6],
    ['ATX', 150.5, 327.8, 3], ['Micro ATX', 156.2, 336, 3], ['Mini ITX', 154.6, 343.9, 3],
    ['A', 174.9, 327.8, 3], ['M', 174.9, 336, 3], ['I', 174.9, 343.9, 3],
  ],
});

/** The roof cover's section, from the far side over to the glass: short upright sides, flat shoulders, a low crown; in by `n`. */
const roof = (n = 0): Pt[] => {
  const half: Pt[] = [[n, EAVE], [n, 28.9 + n * 0.4], [24.5 + n * 0.4, 5 + n], [54, 2 + n], [84, 0.5 + n], [W / 2, n]];
  return [...half, ...half.slice(0, -1).map(([z, y]): Pt => [W - z, y]).reverse()];
};
/** The front seen straight on, `n` mm in from its outline: shoulders, a crown, and cut lower corners. */
const face = (n: number): Pt[] => {
  const half: Pt[] = [[24.5 + n * 0.45, 5 + n], [54, 2 + n], [84, 0.5 + n], [W / 2, n]];
  return [
    [n, 429.4 - n * 0.4], [n, 28.9 + n * 0.45], ...half, ...half.slice(0, -1).map(([u, v]): Pt => [W - u, v]).reverse(),
    [W - n, 28.9 + n * 0.45], [W - n, 429.4 - n * 0.4], [W - 24.5 - n * 0.4, 452.4 - n], [24.5 + n * 0.4, 452.4 - n],
  ];
};
/** Where the funnel behind the rim ends, corner for corner with `face`. */
const THROAT: Pt[] = [[25, 405], [25, 48], [35, 36], [60, 34.5], [85, 33.6], [W / 2, 33.4], [W - 85, 33.6], [W - 60, 34.5], [W - 35, 36], [W - 25, 48], [W - 25, 405], [W - 38, 419], [38, 419]];

/** A place on the front and on the side, read in dots of the drawing. */
const g = (x: number, y: number): Pt => [(x - 36.5) * 0.45878, y * 0.45878 - 88.1];
const FOOT = 444;
const FINS: Pt[][] = [
  ...([[60, 565, 103, 595], [60, 515, 137, 569], [60, 465, 173, 544], [60, 413, 209, 519], [60, 364, 244, 494], [60, 315, 280, 469], [60, 266, 315, 445], [90, 236, 351, 420], [498, 262, 388, 420], [498, 332, 423, 445], [498, 408, 459, 468]] as const)
    .map(([a, b, c, d]): Pt[] => {
      const [p, q] = [g(a, b), g(c, d)];
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const near: Pt = [q[0] - ((q[0] - p[0]) / n) * 5, q[1] - ((q[1] - p[1]) / n) * 5];
      return [p, near, [q[0] - Math.sign(q[0] - p[0]) * 0.8, q[1] + 1], [q[0], q[1] + 5.5], [q[0], FOOT]];
    }),
  ...([[206, 222, 163, 285], [259, 222, 208, 297], [312, 222, 243, 324], [366, 222, 279, 345], [418, 222, 315, 372], [466, 235, 351, 397], [66, 614, 66, 1118], [493, 484, 493, 1118]] as const).map(([a, b, c, d]): Pt[] => [g(a, b), g(c, d)]),
];

/** A place on the back, read in dots of the manual's slanted drawing of it; straightened by the rear fan's four holes. */
const b = (x: number, y: number): Pt => {
  const v = (y - 1225 - (1.183 * (x - 490)) / 4.46) / 4.457;
  return [94.8 + (x - 490) / 4.46 - v * 0.003, 137 + v];
};
/** From the underside of the base to the desk. */
const drop = (k: CaseKit) => k.H - k.floor;

const style = (lit: boolean): CaseStyle => ({
  front1: D - 58,
  trayEnd: TRAY,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [[79.5, 106], [210, 106], [210, 411], [148, 411], [148, 262], [79.5, 262]],
    ventScrews: [[94.8, 137], [199.8, 137], [94.8, 242], [199.8, 242]],
    covers: { k: 'hex', p: 10.3, open: 0.62 },
    outline: [[2, 424], [2, 30.5], [25.5, 7], [54, 3.8], [84, 2.3], [W / 2, 1.8], [W - 84, 2.3], [W - 54, 3.8], [W - 25.5, 7], [W - 2, 30.5], [W - 2, 424]],
  },
  tray: { bottom: 407, outline: [[BACK + 3, 98.6], [240.4, 98.6], [289, 50], [TRAY, 50], [TRAY, 407], [BACK + 3, 407]] },
  top(k) {
    const { m } = k;
    along(k, roof(), 0, D - 4, m.shell);
    along(k, roof(1.6).reverse(), 0, D - 40, m.inner);
    // The joints: where the cover lifts off, and where the front begins.
    const seam = (at: P3[]) => {
      for (let i = 0; i + 1 < at.length; i++) {
        const [p, q] = [at[i]!, at[i + 1]!];
        k.quad([p, q, [q[0] + 0.7, q[1], q[2]], [p[0] + 0.7, p[1], p[2]]], m.dark);
      }
    };
    for (const [x0, x1] of [[350, 374.2], [PILLAR, 433]] as const)
      seam(roof(-0.12).map(([z, y], i, all): P3 => [i < 2 || i > all.length - 3 ? x0 : x1, y, z]));
    // The pull at the rear end of the cover, and the wings that reach down beside the back.
    k.plate('back', [[82, 2.6], [140, 2.6], [136, 7], [86, 7]], BACK - 2, BACK, m.shell);
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      k.plate(f, [[u(0.6), EAVE - 0.5], [u(BACK), EAVE - 0.5], [u(BACK), 75], [u(0.6), 60]], -6.5, 0, m.shell);
    }
    ports(k, 'top', 'v', 401.8, [['jack', 164.8], ['jack', 151.8], ['usb', 134.9], ['usb', 87.3], ['c', 69.5], ['reset', 55.7, 5]], 0.4);
    k.disc('top', 401.8, W / 2, 11.9, -0.4, 0.5, m.dark);
    k.disc('top', 401.8, W / 2, 11, 0.5, 1.2, m.trim);
    k.ring('top', 401.8, W / 2, 2.6, 0.35, 1.2, m.logo);
    k.box('top', [398.6, W / 2 - 0.4, 401.4, W / 2 + 0.4], 1.2, 1.5, m.logo);
  },
  front(k) {
    const { m } = k;
    // The rim, and the funnel that leads in to the fans.
    k.plate('front', face(0), -4, 0, m.shell, [{ pts: face(5) }]);
    const rim = face(5);
    for (let i = 0; i < rim.length; i++) {
      const [p, q, r, s] = [rim[i]!, rim[(i + 1) % rim.length]!, THROAT[(i + 1) % rim.length]!, THROAT[i]!];
      const at = ([u, v]: Pt, x: number): P3 => [x, v, W - u];
      k.skin([[at(p, D - 4), at(q, D - 4)], [at(s, 414), at(r, 414)]], m.shell);
    }
    // The steel front the fans are screwed to, black in every colour, with its slots for the brackets of smaller fans.
    k.plate('front', face(6).map(([u, v]): Pt => [Math.min(W - 8, Math.max(8, u)), Math.min(416, v)]), -43, -41, k.paint('#16181d'), [
      ...FANS.map((v): Hole => ({ c: [W / 2, v], rad: 88.6 })),
      ...[163, 393].flatMap((x): Hole[] => [310, 1075].map((y): Hole => {
        const [u, v] = g(x, y);
        return { r: [u - 2.4, v - 6.5, u + 2.4, v + 6.5], rad: 2.4 };
      })),
    ]);
    for (const [x, y] of [[116, 289], [139, 289], [419, 289], [442, 289], [116, 1094], [139, 1094], [419, 1094], [442, 1094]] as Pt[]) k.disc('front', ...g(x, y), 2.4, -41, -39.8, m.dark);
    // The filter: fine mesh on ribs that bend with the fins.
    k.mesh('front', THROAT, -38.4, DUST, [], 0, m.dark);
    for (const y of [420, 600, 782, 966, 1150]) {
      const rib: Pt[] = [g(103, y + 172), g(351, y), g(388, y), g(459, y + 48)];
      for (let i = 0; i < 3; i++) if (rib[i]![1] < 417 && rib[i + 1]![1] < 417) bar(k, 'front', rib[i]!, rib[i + 1]!, 2.4, -38, -36.4, m.dark);
    }
    for (const f of FINS) k.plate('front', blade(f, 2.6), -35, -5, m.shell);
    // The brushed badge over the lower fins.
    const [u0, v0] = g(76, 942);
    const [u1, v1] = g(228, 993);
    k.plate('front', [[u0, v0], [u1 - 6, v0], [u1, v0 + 5.8], [u1, v1], [u0, v1]], -6, -2.4, k.paint('#d3d5d9', { metalness: 0.35, roughness: 0.4 }));
    chevrons(k, 'front', u0 + 10.3, v0 + 3.5, 16.4, -2.4, k.paint('#17181b'));
    k.text('front', 'Fractal', u0 + 44, (v0 + v1) / 2 + 0.2, 7.4, -2.3, { color: '#17181b', weight: 600 });
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      const p = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [u(x), y]);
      const r = (x0: number, y0: number, x1: number, y1: number): Rect => (f === 'side' ? [x0, y0, x1, y1] : [D - x1, y0, D - x0, y1]);
      // The front pillar: waisted between the roof and the base.
      k.plate(f, p([[PILLAR, EAVE - 0.5], [449.6, EAVE - 3], [446.9, 47], [445.8, 58], [445.8, 398], [447.5, 413], [449.6, 421], [449.6, 430], [PILLAR, 431]]), -3, 0, m.shell);
      // The panel: glass between two painted steel strips, or a sheet of steel.
      const steel = o.side === 'solid' || (f === 'far' && o.white);
      const at = r(BACK, EAVE + 0.4, PILLAR - 0.8, BASE - 0.4);
      if (steel) k.plate(f, at, -1.6, 0, m.shell);
      else if (f === 'far' || !o.open) {
        k.plate(f, at, -4, 0, f === 'far' ? k.paint('#07080a', { transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.2 }) : m.glass);
        for (const [y0, y1] of [[EAVE + 0.4, 54.5], [404, BASE - 0.4]] as Pt[]) k.box(f, r(BACK, y0, PILLAR - 0.8, y1), 0.02, 0.5, m.shell);
      }
      // The steel frame behind it, with the two latches at the top and the screws in its corners.
      k.plate(f, r(BACK, EAVE, 408.6, BASE), -8, -6.4, m.inner, [{ r: r(26.6, 53.4, 401, 408), rad: 3 }]);
      if (!steel || f === 'side') {
        for (const x of [67.9, 359.7]) {
          k.plate(f, r(x - 14, EAVE + 0.5, x + 14, 50.1), -6.4, -5.6, m.trim, [], 2.5);
          k.box(f, r(x - 10.5, 42, x + 10.5, 47), -5.6, -4.8, m.dark);
        }
        for (const [x, y] of [[33, 50.4], [397.3, 43.1], [397.3, 52.3], [33, 414.7], [397.3, 406], [397.3, 415.2]] as Pt[]) (k.disc(f, u(x), y, 4, -6.4, -5.6, m.metal), k.disc(f, u(x), y, 1.6, -5.6, -5.5, m.dark));
      }
    }
  },
  bottom(k) {
    const { m } = k;
    const f0 = k.floor;
    const low = f0 - BASE;
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      const p = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [u(x), y]);
      // The base along the side, then the feet, which lean in below it.
      k.plate(f, p([[BACK, BASE], [449.6, BASE], [449.6, f0 - 1], [BACK, f0 - 1]]), -3, 0, m.shell);
      k.box(f, f === 'side' ? [BACK, BASE - 0.3, PILLAR, BASE + 0.3] : [D - PILLAR, BASE - 0.3, D - BACK, BASE + 0.3], 0, 0.1, m.dark);
      // Leaning in 25 mm on the way down to the desk.
      const y0 = 430;
      const lean = (pts: Pt[]): P3[] => pts.map(([x, y]) => {
        const z = 25 * Math.min(1, Math.max(0, (y - y0) / 25));
        return [x, y, f === 'side' ? W - z : z];
      });
      const strut = (a: Pt, c: Pt, e: Pt, h: Pt) => (k.quad(lean([a, c, e, h]), m.shell), k.quad(lean([a, c, e, h]).map(([x, y, z]): P3 => [x, y, f === 'side' ? z - 3 : z + 3]), m.shell, true));
      // Rear foot, round its window.
      strut([18, y0], [26.6, 431.5], [26.6, 453.2], [18.6, 456]);
      strut([18, y0], [98, y0], [85.5, 431.5], [26.6, 431.5]);
      strut([98, y0], [75, 456], [64.8, 453.2], [85.5, 431.5]);
      strut([18.6, 456], [26.6, 453.2], [64.8, 453.2], [75, 456]);
      // Front foot.
      strut([351, y0], [366, 433.5], [384, 453.2], [377, 456]);
      strut([351, y0], [437, y0], [400.5, 433.5], [366, 433.5]);
      strut([437, y0], [449, 447], [413, 453.2], [400.5, 433.5]);
      strut([377, 456], [384, 453.2], [413, 453.2], [449, 447]);
      // The upright part below, and its pad.
      for (const pts of [[[18.6, 455.6], [75, 455.6], [68, 463], [19.5, 463]], [[377, 455.6], [444, 452], [424, 463], [383.5, 463]]] as Pt[][]) k.plate(f, p(pts), -28, -24.8, m.shell);
      for (const [x0, x1] of [[19.5, 68], [383.5, 424]] as const) {
        const z: Pt = f === 'side' ? [W - 42, W - 25] : [25, 42];
        k.plate('bottom', [x0, z[0], x1, z[1]], 30, 33, m.shell, [], 3);
        k.plate('bottom', [x0 + 1, z[0] + 1, x1 - 1, z[1] - 1], 33, drop(k) - 0.2, m.rubber, [], 2);
      }
    }
    // The rear end of the base: a frame with two big windows and a small one, and its feet.
    const y = (d: number) => BASE + d;
    const w: Pt[] = [[17, y(13)], [82, y(13)], [92, y(23)], [74, y(27.5)], [48, y(30)], [33, y(24)]];
    const turn = (p: Pt[]): Pt[] => p.map(([a, c]) => [W - a, c]);
    k.plate('back', [[2, y(0.5)], [2, y(10)], [27, y(37)], [27, y(43)], [43, y(43)], [51, y(37)], [W - 51, y(37)], [W - 43, y(43)], [W - 27, y(43)], [W - 27, y(37)], [W - 2, y(10)], [W - 2, y(0.5)]], -3, 0.6, m.shell, [
      { pts: w },
      { pts: turn(w) },
      { pts: [[92, y(13)], [130, y(13)], [124, y(21)], [98, y(21)]] },
    ]);
    // The floor: every fan size shares the row of slots by the glass; three windows, and the pierced strip by the tray.
    const row = (z: number): Hole[] => [[357, 395], [278, 352], [223, 270], [161, 216.5], [83, 154], [43, 77]].map(([x0, x1]): Hole => ({ r: [x0!, z - 2.2, x1!, z + 2.2], rad: 2.2 }));
    const tri = (z0: number, z1: number, n: number): Hole[] =>
      Array.from({ length: n }, (_, i): Hole => {
        const x = 62 + (i * 312) / n;
        const l = 312 / n;
        const [a, c] = i % 2 ? [z0, z1] : [z1, z0];
        return { pts: [[x + 2, a], [x + l * 1.35, a], [x + l, c], [x + l * 0.35, c]] };
      });
    k.plate('bottom', [BACK, 3, 404, W - 3], -low + 7.4, -low + 8.8, m.inner, [
      ...row(198.7), ...row(93.9), ...row(73.7), ...row(34.5),
      ...[[47, 152], [162, 266], [280, 390]].map(([x0, x1]): Hole => ({ r: [x0!, 101, x1!, 190], rad: 5 })),
      ...tri(39.5, 53, 13), ...tri(56, 69, 13), ...tri(78, 90, 13),
    ]);
    // The filter that pulls out below, and the painted ends of the base either side of it with their windows.
    k.plate('bottom', [30, 18, 398, W - 18], -4, -1.5, m.trim, [
      ...[34, 113, 218, 323].flatMap((x, i, all): Hole[] => {
        const x1 = (all[i + 1] ?? 400) - 7;
        return [[22, 40], [45, 66], [71, 99], [104, 145], [150, 194]].map(([z0, z1]): Hole => ({ r: [x, z0!, x1, z1!], rad: 3 }));
      }),
    ], 4);
    k.mesh('bottom', [33, 20, 395, W - 20], -3, DUST, [], 0, m.dark);
    for (const z of [10.5, W - 10.5]) k.box('bottom', [100, z - 8.5, 350, z + 8.5], -3, 0.4, m.shell);
    const end = (x0: number, x1: number, wide: number[][]) => {
      const flip = x0 > 200;
      const at = (d0: number, d1: number, z0: number, z1: number, rad = 3): Hole => ({ r: flip ? [x1 - d1, z0, x1 - d0, z1] : [x0 + d0, z0, x0 + d1, z1], rad });
      k.plate('bottom', [x0, 28, x1, W - 28], -1.4, 1.2, m.shell, wide.map(([a, c, z0, z1, rad]) => at(a!, c!, z0!, z1!, rad)));
    };
    end(26, 100, [[24, 71, 158, 175], [24, 71, 113, 152], [22, 72, 96, 103, 3.4], [22, 72, 76, 83, 3.4], [26, 72, 53, 69]]);
    end(350, 404, [[7, 34, 114, 153], [7, 46, 96, 103, 3.4], [7, 46, 76, 83, 3.4]]);
    // Under the front: closed between the feet.
    k.plate('bottom', [404, 6, D - 5, W - 6], 0, 1.5, m.shell);
  },
  inside(k, _L, o) {
    const { m, trayZ } = k;
    // Only the RGB version lights up; the others have the same milky strip, dark.
    const light = o.side === 'solid' ? null : lit ? o.light() : k.paint('#c9ccd2', { roughness: 0.5 });
    // The cover under the power supply: an upright face near the glass, a slanting edge with the light in it, and its floor.
    const [z0, z1] = [W - 28, W - 14];
    k.plate('side', [[26, 42], [278, 42], [264.7, 55], [234.4, 84], [26, 84]], z1 - W - 1.4, z1 - W, m.shell);
    k.quad([[26, 84, z1], [234.4, 84, z1], [240.4, 98.6, z0], [26, 98.6, z0]], m.shell, true);
    k.quad([[234.4, 84, z1], [264.7, 55, z1], [284.9, 55, z0], [240.4, 98.6, z0]], m.shell, true);
    k.quad([[264.7, 55, z1], [278, 42, z1], [298, 42, z0], [284.9, 55, z0]], m.shell, true);
    if (light) {
      const s = (y: number) => z1 - ((y - 84) / 14.6) * (z1 - z0) + 0.25;
      k.quad([[38.5, 88.6, s(88.6)], [225.5, 88.6, s(88.6)], [226.6, 91.8, s(91.8)], [38.5, 91.8, s(91.8)]], light, true);
    }
    const shelf = -98.6;
    const hexed: Rect = [54, trayZ + 14, 230, W - 38];
    k.plate('top', [BACK + 1, trayZ, 240.4, z0], shelf, shelf + 1.4, m.shell, [{ r: hexed, rad: 2 }]);
    k.mesh('top', hexed, shelf + 0.7, HEX);
    for (const [x, z] of [[40, trayZ + 24], [40, W - 48], [170, trayZ + 7], [170, W - 33]] as Pt[]) k.plate('top', [x - 9, z - 4, x + 9, z + 4], shelf + 1.4, shelf + 2.8, m.rubber, [], 3);
    k.quad([[240.4, 98.6, z0], [240.4, 98.6, trayZ], [289, 50, trayZ], [289, 50, z0]], m.shell, true);
    k.quad([[240.4, 97.2, z0], [240.4, 97.2, trayZ], [288, 49, trayZ], [288, 49, z0]], m.inner);
    // The steel roof in front of it, open for the front's cables, with the place for a filling port; and the tray over it
    // that takes one 3.5 inch drive or two small ones.
    const port: Pt = [383, 40];
    k.plate('top', [289, 8, 405, W - 8], -46.4, -45, m.inner, [{ pts: [[299, 62], [362, 62], [362, 30], [299, 30]] }, { r: [299, 74, 396, W - 24], rad: 5 }, { c: port, rad: 14.2 }]);
    k.ring('top', port[0], port[1], 16, 0.8, -45, m.inner);
    k.plate('top', [262, 42, 366, W - 42], -43.4, -42.2, m.inner, [{ r: [270, 52, 293, W - 52], rad: 2 }, { r: [306, 52, 329, W - 52], rad: 2 }, { r: [338, 56, 360, W - 56], rad: 3 }]);
    for (const x of [270, 306]) k.mesh('top', [x, 52, x + 23, W - 52], -42.8, { k: 'hex', p: 8.6, open: 0.62 }, [], 0, m.inner);
    for (const x of [262, 364.6]) k.box('top', [x, 42, x + 1.4, W - 42], -42.2, -18, m.inner);
    for (const [x, z] of [[298.5, 62], [298.5, W - 62], [333.5, 62], [333.5, W - 62]] as Pt[]) (k.disc('top', x, z, 4.4, -42.2, -40.6, m.rubber), k.disc('top', x, z, 1.8, -40.6, -40.4, m.metal));

    // Past the tray: the step down, and the steel beside the front fans, with the fan hub's place and its cable hole.
    k.skin([[TRAY, trayZ], [345.8, trayZ - STEP]].map(([x, z]) => [[x!, 407, z!], [x!, 50, z!]] as P3[]), m.inner);
    k.plate('tray', [345.8, 50, 403, 416], -STEP - 1.4, -STEP, m.inner, [{ r: [379, 203, 396, 232], rad: 4 }, { r: [379, 386, 396, 405], rad: 4 }]);
    k.plate('tray', [25, 409, 345.8, 416], -STEP - 1.4, -STEP, m.inner);
    k.skin([[[25, 407, trayZ], [TRAY, 407, trayZ]], [[25, 409, trayZ - STEP], [345.8, 409, trayZ - STEP]]], m.inner);
    for (const v of [93.2, 111.8, 251.2, 269.8]) k.box('tray', [342.6, v - 2.8, 347.6, v + 2.8], -STEP * 0.6, -STEP * 0.6 + 0.3, m.dark);
    for (const v of [92, 168, 270, 350, 392]) k.disc('tray', 368.4, v, 2.2, -STEP, -STEP + 0.7, m.dark);
    // Three raised rings where a pump or reservoir can be screwed on.
    for (const x of [60.1, 130.3, 213.3]) (k.disc('tray', x, 316.1, 5.6, 0, 0.9, m.shell), k.disc('tray', x, 316.1, 3.4, 0.9, 1, m.dark));

    // Behind the tray: three brackets for small drives, the fan hub on end by the front, and the straps for the cables.
    const far = (x: number) => D - x;
    const back = trayZ - 2;
    for (const x of [108.3, 185.8, 263.3]) {
      k.plate('far', [far(x + 7), 309, far(x - 63), 402], -back + 9, -back + 10.4, m.inner, [], 4);
      k.plate('far', [far(x + 6), 290, far(x - 9), 311], -back + 9, -back + 10.4, m.inner, [], 5);
      k.disc('far', far(x), 296.4, 5, -back + 10.4, -back + 14, m.dark);
      for (const [a, c] of [[2, 314], [-58, 314], [2, 397], [-58, 397]] as Pt[]) (k.disc('far', far(x + a), c, 5.4, -back + 10.4, -back + 11.4, m.inner), k.disc('far', far(x + a), c, 1.9, -back + 11.4, -back + 11.5, m.dark));
      k.plate('far', [[far(x - 28), 322], [far(x - 6), 334], [far(x - 6), 372], [far(x - 50), 372], [far(x - 50), 334]], -back + 10.4, -back + 10.9, m.inner);
      chevrons2(k, far(x - 28), 378, -back + 10.5);
    }
    k.box('far', [far(396), 243, far(385), 379], -back + STEP + 2, -back + STEP + 5, m.dark);
    for (const y of Array.from({ length: 11 }, (_, i) => 247 + i * 11.8)) k.box('far', [far(394.4), y, far(386.6), y + 8], -back + STEP + 5, -back + STEP + 11, m.rubber);
    const strap = (r: Rect, up?: boolean) => {
      k.plate('far', r, -back + 12, -back + 13.6, o.white ? m.shell : m.rubber, [], 1);
      if (!up) k.text('far', 'Fractal', (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 4.6, -back + 13.7, { color: o.white ? '#17181b' : '#c9ccd2', weight: 600 });
    };
    for (const y of [102.1, 260]) strap([far(336), y - 7, far(267), y + 7]);
    strap([far(272), 152, far(259), 213], true);

    // On the back: the power supply's opening, the raised frames, the rivets, and the strip that four cable straps slide on.
    const press = k.paint(k.shade(-0.25));
    const line = (pts: Pt[], n = 0.9) => {
      for (let i = 0; i < pts.length; i++) bar(k, 'back', pts[i]!, pts[(i + 1) % pts.length]!, n, 0, 0.25, press);
    };
    line([[7.6, 57], [18.6, 57], [20.6, 60], [20.6, 400], [18, 403], [9, 403], [7.6, 400]]);
    for (const s of [0, 1]) {
      const u = (x: number) => (s ? W - x : x);
      line([[u(17), 14], [u(27), 14], [u(29), 17], [u(29), 39], [u(27), 41], [u(17), 37], [u(16), 34], [u(16), 17]]);
      k.box('back', s ? [W - 25.5, 17, W - 19.5, 35] : [19.5, 17, 25.5, 35], 0, 0.8, m.dark);
    }
    for (const p of [b(115, 706), b(987, 922), b(195, 966), b(946, 1054), b(278, 1022), b(497, 1058), b(799, 1136), b(415, 1166), b(422, 1703), b(134, 1060), b(143, 1462), b(546, 1815), [8, 408], [111, 412], [214, 412]] as Pt[]) (k.disc('back', p[0], p[1], 2.6, 0, 0.9, m.dark), k.disc('back', p[0], p[1], 0.9, 0.9, 1, m.metal));
    for (const p of [[94.8, 137], [199.8, 137], [94.8, 242], [199.8, 242]] as Pt[]) (k.disc('back', p[0], p[1], 4.4, -0.2, 0.4, m.shell), k.ring('back', p[0], p[1], 3, 0.5, 0.4, m.rubber));
    for (const p of [b(105, 667), b(1000, 890)]) thumb(k, 'back', p[0], p[1], 5);
    for (const v of [99.1, 196.3, 291.3, 386.7]) {
      const r: Rect = [6.6, v - 4.6, 21.6, v + 4.6];
      k.box('back', r, 14.6, 16, m.rubber);
      for (const x of [r[0], r[2] - 1.4]) k.box('back', [x, r[1], x + 1.4, r[3]], 0, 15, m.rubber);
    }
  },
});
export const TORRENT_COMPACT = style(false);
export const TORRENT_COMPACT_RGB = style(true);

/** The two chevrons pressed in each drive bracket. */
function chevrons2(k: CaseKit, u: number, v: number, d: number) {
  for (const dy of [0, 7]) k.plate('far', ([[-6, 4], [2, 0], [5, 1.8], [-2, 5.6], [-2, 9], [-6, 7]] as Pt[]).map(([a, c]): Pt => [u + a, v + c + dy]), d, d + 0.3, k.m.inner);
}
