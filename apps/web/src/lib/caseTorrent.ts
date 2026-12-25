/**
 * Fractal Design's first Torrent: bent fins in front of two 180 mm fans, three 140 mm fans on the floor, and the power
 * supply under the roof. Read from the true side and front drawings on the cover of Fractal's manual (0.22 mm a pixel)
 * and its product photos; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports, thumb } from './caseParts';
import { type CaseStyle, bar } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];

const [W, D] = [242, 544];
/** The back panel, the underside of the roof cover, the top of the base, and the front pillars' rear edge. */
const BACK = 16;
const EAVE = 44;
const BASE = 481.5;
const PILLAR = 499;
const HEX: Pattern = { k: 'hex', p: 10.5, open: 0.6 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The tray's raised part ends here; past it the steel steps back to where the drive brackets sit. */
const TRAY = 382;
const STEP = 10;
/** Middles of the two front fans. */
const FANS = [148, 328];

export const TORRENT_TRAY = (white?: 1): TrayDetails => ({
  open: [
    { r: [43, 144.3, 239.3, 287.2], rad: 10 },
    { r: [78.4, 105.7, 161.8, 143], rad: 11, rim: 8, slit: 'zigzag', white },
    { pts: [[310.1, 82.7], [357, 82.7], [365, 86], [369, 94], [369, 122], [366, 131], [357, 135.1], [296, 135.1], [287, 131], [283.8, 123], [283.8, 108.6], [288.1, 98.7]], rim: 8, slit: 'zigzag', white },
    { r: [282.7, 156.5, 335, 274.8], rad: 14, rim: 8, slit: 'zigzag', white },
    { r: [282.7, 299.7, 335, 417.9], rad: 14, rim: 8, slit: 'zigzag', white },
  ],
  cuts: [
    ...[152.1, 200.1, 210.1, 244.1, 305.2, 335.2, 384.2, 399.3].map((y): Hole => ({ r: [348, y - 2.5, 380, y + 2.5], rad: 2.5 })),
    { r: [54.8, 419.9, 99.9, 427.8], rad: 2 },
    { r: [220.3, 419.9, 265.4, 427.8], rad: 2 },
  ],
  tiesU: [[54.6, 123, 20], [196.9, 123, 20], [263.6, 188.3, 20], [263.6, 243.2, 20], [309, 147.3, 20], [309, 287.5, 20]],
  tiesV: [[249.6, 167.5, 20], [249.6, 262.7, 20], [340.6, 167.9, 20], [340.6, 263, 20], [340.6, 358.2, 20]],
  hooks: [311.8, 404.4].flatMap((y) => [65.7, 129, 191.2, 254.4].map((x): Pt => [x, y])),
  screws: [[48.9, 109.2], [201, 109.2], [289, 73.1], [160.1, 334.7], [160.1, 381.4]],
  taps: [[228.4, 139], [238.9, 296.4], [263.8, 296.4], [297.2, 296.4], [297.2, 139], [297.2, 421.2], [359.3, 139], [359.3, 296.4], [359.3, 342.4], [359.3, 426.2], [224.4, 342.4], [274.1, 342.4]],
  press: [
    [150, 324.5, 170.1, 391.7],
    [228.6, 350.7, 270, 391.9],
    ...[0, 32].map((v): Pt[] => [[75.6, 338.9 + v], [97.9, 326.2 + v], [109.1, 332.6 + v], [86.8, 345.3 + v], [86.8, 358 + v], [75.6, 351.6 + v]]),
  ],
  etch: [
    ['EAMI', 60.5, 139, 2.6], ['EAMI', 192.3, 139, 2.6], ['EAM', 282, 139, 2.6], ['E', 353.4, 139, 2.6],
    ['EAMI', 46.5, 291.4, 2.6], ['EAMI', 201.5, 291.4, 2.6], ['EAM', 269.5, 291.4, 2.6], ['E', 353.4, 296.4, 2.6],
    ['M', 41.4, 342.4, 2.6], ['M', 207.8, 342.4, 2.6], ['M', 207.8, 362.8, 2.6],
    ['EA', 39.6, 421, 2.6], ['EA', 195.1, 421, 2.6], ['EA', 268.7, 416.6, 2.6],
    ['E-ATX', 240.4, 359.5, 3], ['ATX', 238, 367.6, 3], ['Micro ATX', 244, 375.7, 3], ['Mini ITX', 242, 383.8, 3],
    ['E', 263.4, 359.5, 3], ['A', 263.4, 367.6, 3], ['M', 263.4, 375.7, 3], ['I', 263.4, 383.8, 3],
  ],
});

/** The roof cover's section, from the far side over to the glass: short upright sides, flat shoulders, a low crown; in by `n`. */
const roof = (n = 0): Pt[] => {
  const half: Pt[] = [[n, EAVE], [n, 32.4 + n * 0.4], [26.8 + n * 0.4, 5.5 + n], [58, 2.2 + n], [90, 0.6 + n], [W / 2, n]];
  return [...half, ...half.slice(0, -1).map(([z, y]): Pt => [W - z, y]).reverse()];
};
/** A sheet with the same section all along the case, from x0 to x1. */
export const along = (k: CaseKit, line: Pt[], x0: number, x1: number, m: THREE.Material) => {
  // Flat facets, each shaded on its own so the shoulders keep their edges.
  for (let i = 0; i + 1 < line.length; i++) k.skin([line[i]!, line[i + 1]!].map(([z, y]): P3[] => [[x0, y, z], [x1, y, z]]), m);
};

/** The front seen straight on, `n` mm in from its outline: shoulders, a crown, and cut lower corners. */
const face = (n: number): Pt[] => {
  const half: Pt[] = [[26.8 + n * 0.45, 5.5 + n], [58, 2.2 + n], [90, 0.6 + n], [W / 2, n]];
  return [
    [n, 493 - n * 0.4], [n, 32.4 + n * 0.45], ...half, ...half.slice(0, -1).map(([u, v]): Pt => [W - u, v]).reverse(),
    [W - n, 32.4 + n * 0.45], [W - n, 493 - n * 0.4], [W - 26.8 - n * 0.4, 519.5 - n], [26.8 + n * 0.4, 519.5 - n],
  ];
};
/** Where the funnel behind the rim ends, corner for corner with `face`. */
const THROAT: Pt[] = [[27, 462], [27, 58], [40, 44], [66, 42], [92, 41], [W / 2, 41], [W - 92, 41], [W - 66, 42], [W - 40, 44], [W - 27, 58], [W - 27, 462], [W - 42, 478], [42, 478]];

/** The fins: from their slanting upper end down to the foot [from the glass side, down], and the short ones between. */
const g = (x: number, y: number): Pt => [x / 4.568 - 8.43, y / 4.568 - 9.2];
const FOOT = 502;
const FINS: Pt[][] = [
  ...([[91, 900, 183, 965], [91, 785, 266, 908], [91, 671, 348, 855], [91, 556, 430, 797], [91, 442, 512, 740], [91, 328, 594, 683], [96, 212, 676, 625], [157, 145, 757, 567], [1090, 205, 839, 570], [1097, 370, 921, 625], [1097, 545, 1003, 690]] as const)
    .map(([a, b, c, d]): Pt[] => {
      const [p, q] = [g(a, b), g(c, d)];
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const near: Pt = [q[0] - ((q[0] - p[0]) / n) * 5, q[1] - ((q[1] - p[1]) / n) * 5];
      return [p, near, [q[0] - Math.sign(q[0] - p[0]) * 0.8, q[1] + 1], [q[0], q[1] + 5.5], [q[0], FOOT]];
    }),
  ...([[430, 110, 332, 255], [552, 110, 430, 283], [673, 110, 490, 375], [795, 110, 592, 400], [915, 115, 657, 482], [1018, 135, 757, 515], [104, 1010, 104, 2270], [1084, 710, 1084, 2270]] as const).map(([a, b, c, d]): Pt[] => [g(a, b), g(c, d)]),
];
/** An upright blade `w` mm thick standing on a line. */
export const blade = (line: Pt[], w: number): Pt[] => {
  const side = (s: number): Pt[] =>
    line.map(([x, y], i) => {
      const [a, b] = [line[Math.max(0, i - 1)]!, line[Math.min(line.length - 1, i + 1)]!];
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [x + (s * w * (a[1] - b[1])) / n / 2, y + (s * w * (b[0] - a[0])) / n / 2];
    });
  return [...side(1), ...side(-1).reverse()];
};

/** A place on the back, read in dots of the straight-on photo of it. */
const b = (x: number, y: number): Pt => [W / 2 + (x - 720) / 5.72, 481.3 + (y - 2813) / 5.72];
const flip = (p: Pt[]): Pt[] => p.map(([x, y]) => [W - x, y]);
/** The logo's two chevrons, `h` mm tall. */
export function chevrons(k: CaseKit, f: 'front', u: number, v: number, h: number, d: number, m: THREE.Material) {
  const s = h / 56;
  for (const dy of [0, 29]) k.plate(f, ([[0, 11], [22, 0], [30, 5], [9, 17], [9, 27], [0, 22]] as Pt[]).map(([a, c]): Pt => [u + a * s, v + (c + dy) * s]), d, d + 0.2, m);
}

/** From the underside of the base to the desk. */
const drop = (k: CaseKit) => k.H - k.floor;

const style = (lit: boolean): CaseStyle => ({
  front1: 486,
  trayEnd: TRAY,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [b(611, 740), b(1347, 740), b(1347, 2735), b(255, 2735), b(255, 2590), b(970, 2590), b(970, 1640), b(611, 1640)],
    ventScrews: [b(609, 801), b(1322, 801), b(609, 1515), b(1322, 1515)],
    areas: [{ r: [...b(255, 634), ...b(1347, 733)] as Rect, p: HEX }],
    covers: { k: 'hex', p: 10.3, open: 0.62 },
    outline: [[2, 485], [2, 34], [28, 7.5], [58, 4], [90, 2.4], [W / 2, 1.8], [W - 90, 2.4], [W - 58, 4], [W - 28, 7.5], [W - 2, 34], [W - 2, 485]],
  },
  tray: { bottom: 433, outline: [[BACK + 3, 104], [249.8, 104], [306, 49], [TRAY, 49], [TRAY, 433], [BACK + 3, 433]] },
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
    for (const [x0, x1] of [[433.8, 461.1], [PILLAR, 526]] as const)
      seam(roof(-0.12).map(([z, y], i, all): P3 => [i < 2 || i > all.length - 3 ? x0 : x1, y, z]));
    // The pull at the rear end of the cover, and the wings that reach down beside the back.
    k.plate('back', [b(550, 75), b(890, 75), b(865, 100), b(575, 100)], BACK - 2, BACK, m.shell);
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      k.plate(f, [[u(0), EAVE - 0.5], [u(BACK), EAVE - 0.5], [u(BACK), 81.5], [u(0), 66.5]], -6.5, 0, m.shell);
      k.box(f, f === 'side' ? [6.5, 54, 9.8, 61.5] : [D - 9.8, 54, D - 6.5, 61.5], 0, 0.1, m.dark);
    }
    ports(k, 'top', 'v', 491.4, [['jack', 174.2], ['jack', 161.5], ['usb', 144.7], ['usb', 97.3], ['c', 79.7], ['reset', 65.8, 5]], 0.4);
    k.disc('top', 491.4, 121, 9.6, -0.4, 0.5, m.dark);
    k.disc('top', 491.4, 121, 8.8, 0.5, 1.2, m.trim);
    k.ring('top', 491.4, 121, 2.6, 0.35, 1.2, m.logo);
    k.box('top', [488.2, 120.6, 491, 121.4], 1.2, 1.5, m.logo);
  },
  front(k) {
    const { m } = k;
    // The rim, and the funnel that leads in to the fans.
    k.plate('front', face(0), -4, 0, m.shell, [{ pts: face(5) }]);
    const rim = face(5);
    for (let i = 0; i < rim.length; i++) {
      const [p, q, r, s] = [rim[i]!, rim[(i + 1) % rim.length]!, THROAT[(i + 1) % rim.length]!, THROAT[i]!];
      const at = ([u, v]: Pt, x: number): P3 => [x, v, W - u];
      k.skin([[at(p, D - 4), at(q, D - 4)], [at(s, 507), at(r, 507)]], m.shell);
    }
    // The steel front the 180 mm fans are screwed to, with the plates above and below them that come out for smaller ones.
    k.plate('front', face(6).map(([u, v]): Pt => [Math.min(W - 8, Math.max(8, u)), Math.min(478, v)]), -44, -42, m.inner, FANS.map((v): Hole => ({ c: [W / 2, v], rad: 88.6 })));
    for (const [u, v] of [[47, 66], [195, 66], [47, 412], [195, 412], [47, 238], [195, 238]] as Pt[]) k.disc('front', u, v, 3, -42, -40.6, m.dark);
    // The filter: fine mesh on ribs that bend with the fins.
    k.mesh('front', THROAT, -39.4, DUST, [], 0, m.dark);
    for (const y of [205, 567, 930, 1292, 1653, 2015]) {
      const rib: Pt[] = [g(183, y + 400), g(752, y), g(840, y), g(1003, y + 112)];
      for (let i = 0; i < 3; i++) if (rib[i]![1] < 476 && rib[i + 1]![1] < 476) bar(k, 'front', rib[i]!, rib[i + 1]!, 2.4, -39, -37.4, m.dark);
    }
    for (const f of FINS) k.plate('front', blade(f, 2.6), -36, -5, m.shell);
    // The brushed badge over the lower fins.
    const badge: Pt[] = [[22.9, 412.7], [86.5, 412.7], [92.5, 418.5], [92.5, 436.1], [22.9, 436.1]];
    k.plate('front', badge, -6, -2.4, k.paint('#d3d5d9', { metalness: 0.35, roughness: 0.4 }));
    const ink = k.paint('#17181b');
    chevrons(k, 'front', 33.2, 416.2, 16.4, -2.4, ink);
    k.text('front', 'Fractal', 67, 424.6, 7.4, -2.3, { color: '#17181b', weight: 600 });
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      const p = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [u(x), y]);
      const r = (x0: number, y0: number, x1: number, y1: number): Rect => (f === 'side' ? [x0, y0, x1, y1] : [D - x1, y0, D - x0, y1]);
      // The front pillar: waisted between the roof and the base.
      k.plate(f, p([[PILLAR, EAVE - 0.5], [543.6, EAVE - 5], [540.5, 52], [539.6, 64], [539.6, 462], [541.5, 477], [543.6, 485], [543.6, 493], [PILLAR, 494]]), -3, 0, m.shell);
      // The panel: glass between two painted steel strips, or a sheet of steel.
      const steel = o.side === 'solid' || (f === 'far' && o.white);
      const at = r(BACK, EAVE + 0.4, PILLAR - 0.8, BASE - 0.4);
      if (steel) k.plate(f, at, -1.6, 0, m.shell);
      else if (f === 'far' || !o.open) {
        k.plate(f, at, -4, 0, f === 'far' ? k.paint('#07080a', { transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.2 }) : m.glass);
        for (const [y0, y1] of [[EAVE + 0.4, 61], [464, BASE - 0.4]] as Pt[]) k.box(f, r(BACK, y0, PILLAR - 0.8, y1), 0.02, 0.5, m.shell);
      }
      // The steel frame behind it, with the two latches at the top and the screws in its corners.
      k.plate(f, r(BACK, EAVE, 498, BASE), -8, -6.4, m.inner, [{ r: r(25.4, 61, 488, 468), rad: 3 }]);
      if (!steel || f === 'side') {
        for (const x of [87, 427]) {
          k.plate(f, r(x - 14, EAVE + 0.5, x + 14, 56.5), -6.4, -5.6, m.trim, [], 2.5);
          k.box(f, r(x - 10.5, 48, x + 10.5, 53), -5.6, -4.8, m.dark);
        }
        for (const [x, y] of [[31.8, 56.3], [486.3, 49.2], [486.3, 58.2], [31.8, 475.5], [486.3, 467.8], [486.3, 476.8]] as Pt[]) (k.disc(f, u(x), y, 4, -6.4, -5.6, m.metal), k.disc(f, u(x), y, 1.6, -5.6, -5.5, m.dark));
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
      k.plate(f, p([[BACK, BASE], [543.6, BASE], [543.6, f0 - 1], [BACK, f0 - 1]]), -3, 0, m.shell);
      k.box(f, f === 'side' ? [BACK, BASE - 0.3, PILLAR, BASE + 0.3] : [D - PILLAR, BASE - 0.3, D - BACK, BASE + 0.3], 0, 0.1, m.dark);
      // Leaning in 27 mm on the way down to the desk, given as depth below the base's lower edge.
      const lean = (pts: Pt[]): P3[] => pts.map(([x, y]) => {
        const t = Math.max(0, (y - 493.5) / 26);
        const z = 27 * Math.min(1, t);
        return [x, y, f === 'side' ? W - z : z];
      });
      const strut = (a: Pt, c: Pt, e: Pt, h: Pt) => (k.quad(lean([a, c, e, h]), m.shell), k.quad(lean([a, c, e, h]).map(([x, y, z]): P3 => [x, y, f === 'side' ? z - 3 : z + 3]), m.shell, true));
      // Rear foot, round its window.
      strut([16, 493.5], [24.4, 498], [24.4, 515.6], [17, 519.5]);
      strut([16, 493.5], [103, 493.5], [83.5, 498], [24.4, 498]);
      strut([103, 493.5], [77, 519.5], [69.2, 515.6], [83.5, 498]);
      strut([17, 519.5], [24.4, 515.6], [69.2, 515.6], [77, 519.5]);
      // Front foot.
      strut([432, 493.5], [451.3, 498], [466.6, 514.2], [458, 519.5]);
      strut([432, 493.5], [532, 493.5], [487.4, 498], [451.3, 498]);
      strut([532, 493.5], [540, 512], [503.2, 514.2], [487.4, 498]);
      strut([458, 519.5], [466.6, 514.2], [503.2, 514.2], [540, 512]);
      // The upright part below, and its pad.
      for (const pts of [[[17, 519], [77, 519], [66.6, 528], [17.6, 528]], [[458, 519], [534, 517], [513.7, 528], [468.8, 528]]] as Pt[][]) k.plate(f, p(pts), -30, -26.8, m.shell);
      for (const [x0, x1] of [[17.6, 66.6], [468.8, 513.7]] as const) {
        const z: Pt = f === 'side' ? [W - 44, W - 27] : [27, 44];
        k.plate('bottom', [x0, z[0], x1, z[1]], 30, 33, m.shell, [], 3);
        k.plate('bottom', [x0 + 3, z[0] + 2, x1 - 3, z[1] - 2], 33, drop(k) - 0.2, m.rubber, [], 3);
      }
    }
    // The rear end of the base: a frame with two big windows and a small one, and its feet.
    const w: Pt[] = [b(120, 2892), b(505, 2892), b(565, 2952), b(455, 2980), b(300, 2995), b(215, 2960)];
    k.plate('back', [b(28, 2814), b(28, 2870), b(205, 3050), b(205, 3080), b(305, 3080), b(350, 3040), b(1090, 3040), b(1135, 3080), b(1235, 3080), b(1235, 3050), b(1412, 2870), b(1412, 2814)], -3, 0.6, m.shell, [
      { pts: w },
      { pts: flip(w) },
      { pts: [b(605, 2892), b(835, 2892), b(800, 2940), b(645, 2940)] },
    ]);
    k.plate('back', [b(510, 3015), b(600, 2985), b(840, 2985), b(930, 3015)], 0.6, 0.7, m.dark);
    // The floor, open under the fans; the bracket they are screwed to, which lifts out; and the filter that slides in below.
    k.plate('bottom', [BACK, 3, 505, W - 3], -low + 9, -low + 10.4, m.inner, [{ r: [36, 30, 468, 214], rad: 4 }]);
    const row = (z: number): Hole[] => [[44, 176], [182, 314], [320, 452]].map(([x0, x1]): Hole => ({ r: [x0!, z - 2.3, x1!, z + 2.3], rad: 2.3 }));
    k.plate('bottom', [35, 27, 459, 214], -low + 7.4, -low + 8.8, m.inner, [
      ...row(39),
      ...[[42, 176], [184, 312], [320, 454]].flatMap(([x0, x1]): Hole[] => [{ r: [x0!, 49, x1!, 68], rad: 4 }, { r: [x0!, 106, x1!, 196], rad: 6 }]),
    ], 3);
    for (const x of [100, 394]) k.disc('bottom', x, 218, 4.2, -low + 8.8, -low + 12.6, m.dark);
    k.plate('bottom', [30, 24, 474, 218], -4, -1.5, m.trim, [
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3].map((j): Hole => {
        const x = 38 + i * 72;
        const z = 32 + j * 45.5;
        return { r: [x, z, x + 66, z + 41], rad: 2 };
      })),
    ], 6);
    k.mesh('bottom', [33, 27, 471, 215], -3, DUST, [], 0, m.dark);
    for (const z of [12, W - 12]) k.box('bottom', [112, z - 5, 422, z + 5], -3, -1, m.shell);
    // Under the front: closed between the feet.
    k.plate('bottom', [476, 6, D - 5, W - 6], 0, 1.5, m.shell);
  },
  inside(k, _L, o) {
    const { m, trayZ } = k;
    // Only the RGB version lights up; the others have the same milky strip, dark.
    const light = o.side === 'solid' ? null : lit ? o.light() : k.paint('#c9ccd2', { roughness: 0.5 });
    // The cover under the power supply: an upright face near the glass, a slanting edge with the light in it, and its floor.
    const [z0, z1] = [W - 28, W - 14];
    k.plate('side', [[25, 48], [301, 48], [294.1, 61], [271.3, 61], [243.3, 87.8], [25, 87.8]], z1 - W - 1.4, z1 - W, m.shell);
    k.quad([[25, 87.8, z1], [243.3, 87.8, z1], [249.8, 104, z0], [25, 104, z0]], m.shell, true);
    k.quad([[243.3, 87.8, z1], [271.3, 61, z1], [294.1, 61, z0], [249.8, 104, z0]], m.shell, true);
    k.quad([[271.3, 61, z1], [284, 48, z1], [307, 48, z0], [294.1, 61, z0]], m.shell, true);
    if (light) {
      const s = (y: number) => z1 - ((y - 87.8) / 16.2) * (z1 - z0) + 0.25;
      k.quad([[37, 94.4, s(94.4)], [236.4, 94.4, s(94.4)], [237.6, 98, s(98)], [37, 98, s(98)]], light, true);
    }
    const shelf = -104;
    k.plate('top', [BACK + 1, trayZ, 249.8, z0], shelf, shelf + 1.4, m.shell, [{ r: [60, trayZ + 13, 243, 193], rad: 2 }]);
    k.mesh('top', [60, trayZ + 13, 243, 193], shelf + 0.7, HEX);
    k.quad([[249.8, 104, z0], [249.8, 104, trayZ], [306, 49, trayZ], [306, 49, z0]], m.shell, true);
    k.quad([[249.8, 102.6, z0], [249.8, 102.6, trayZ], [305, 48, trayZ], [305, 48, z0]], m.inner);
    // The steel roof in front of it, with three places for a filling port and the opening the front's cables come through.
    const ring = [81.3, 121.2, 161];
    k.plate('top', [306, 8, 497, W - 8], -49.4, -48, m.inner, [
      { pts: [[351.8, 68], [379, 40.7], [455.5, 40.7], [455.5, 201], [379, 201], [351.8, 174]] },
      ...ring.map((z, i): Hole => ({ c: [329.9, z], rad: i === 1 ? 12.7 : 10.5 })),
    ]);
    for (const [i, z] of ring.entries()) (k.disc('top', 329.9, z, i === 1 ? 13.6 : 11.4, -49, -47.4, m.rubber), k.ring('top', 329.9, z, i === 1 ? 15.5 : 14, 0.6, -49.4, m.inner));

    // Past the tray's raised part: the step down, and the steel the four small drive brackets are screwed to.
    k.skin([[TRAY, trayZ], [392.6, trayZ - STEP]].map(([x, z]) => [[x!, 433, z!], [x!, 50, z!]] as P3[]), m.inner);
    k.skin([[[25, 433, trayZ], [TRAY, 433, trayZ]], [[25, 443.3, trayZ - STEP], [392.6, 443.3, trayZ - STEP]]], m.inner);
    const six = (v: number): Hole => ({ pts: [[409.7, 119.3 + v], [423, 92.5 + v], [427, 90.4 + v], [455, 90.4 + v], [455, 147.8 + v], [427, 147.8 + v], [423, 146 + v]] });
    const wedge = (v: number): Hole => ({ pts: [[397.2, 126 + v], [399.6, 124.8 + v], [402.6, 126 + v], [412.3, 143 + v], [412.3, 190 + v], [402.6, 207.4 + v], [399.6, 208.6 + v], [397.2, 207.4 + v]] });
    k.plate('tray', [391.6, 50, 459, 476], -STEP - 1.4, -STEP, m.inner, [...[0, 95.2, 190.4, 285.5].map(six), ...[0, 95.2, 190].map(wedge)]);
    k.plate('tray', [25, 443.3, 391.6, 476], -STEP - 1.4, -STEP, m.inner);
    for (const [i, y] of [72.5, 167.5, 262.6, 357.7].entries()) {
      k.disc('tray', 439.2, y, 2.2, -STEP, -STEP + 0.6, m.dark);
      for (const x of [418.9, 455]) k.box('tray', [x - 4, 151.9 + 95.1 * i, x + 4, 155.9 + 95.1 * i], -STEP, -STEP + 0.12, m.dark);
      if (i < 3) for (const v of [159.4, 176.6]) k.box('tray', [387.5, v - 2.8 + 95.1 * i, 395.8, v + 2.8 + 95.1 * i], -STEP * 0.6, -STEP * 0.6 + 0.3, m.dark);
    }

    // The floor's strip at the tray's foot, with its three slots for cables.
    for (const [x0, x1] of [[35.3, 81.7], [136.4, 171.7], [226.6, 261.9]] as const) k.plate('tray', [x0, 445, x1, 451], -STEP, -STEP + 0.12, m.dark, [], 2);

    // Behind the tray: two drive cages, the four small brackets, the fan hub, and the straps the cables run under.
    const far = (x: number) => D - x;
    const back = trayZ - 2;
    for (const [x0, x1] of [[43.4, 147.4], [176.6, 279]] as const) {
      k.plate('far', [far(x1), 280, far(x0), 416], -9, -7.8, m.inner, [298, 394].flatMap((y) => [0.18, 0.82].map((t): Hole => ({ r: [far(x0 + (x1 - x0) * t) - 7, y - 2.4, far(x0 + (x1 - x0) * t) + 7, y + 2.4], rad: 2 }))), 3);
      for (const x of [x0, x1 - 1.4]) k.box('far', [far(x + 1.4), 280, far(x), 416], -back + 0.5, -9, m.inner);
    }
    for (const y of [65, 159.5, 253, 347]) {
      k.plate('far', [far(480), y + 10, far(394), y + 78], -back + STEP + 6, -back + STEP + 7.4, m.inner, [], 4);
      k.plate('far', [far(446), y - 7, far(432), y + 12], -back + STEP + 6, -back + STEP + 7.4, m.inner, [], 5);
      k.disc('far', far(439.2), y, 5, -back + STEP + 7.4, -back + STEP + 11, m.dark);
    }
    k.box('far', [far(461), 446, far(326), 457], -back + STEP + 2, -back + STEP + 12, m.dark);
    for (const x of Array.from({ length: 11 }, (_, i) => 332 + i * 11.6)) k.box('far', [far(x + 8), 447.5, far(x), 455.5], -back + STEP + 12, -back + STEP + 15, m.rubber);
    for (const y of [158.5, 253.5, 347]) {
      k.plate('far', [far(389), y - 7, far(352), y + 7], -back + 13, -back + 14.6, o.white ? m.shell : m.rubber, [], 1);
      k.text('far', 'Fractal', far(370.5), y, 4.6, -back + 14.7, { color: o.white ? '#17181b' : '#c9ccd2', weight: 600 });
    }

    // On the back: the raised frames round the openings, the rivets, and the strip that four cable straps slide on.
    const press = k.paint(k.shade(-0.25));
    const line = (pts: Pt[], n = 0.9) => {
      for (let i = 0; i < pts.length; i++) bar(k, 'back', pts[i]!, pts[(i + 1) % pts.length]!, n, 0, 0.25, press);
    };
    line([b(330, 122), b(1110, 122), b(1143, 155), b(1143, 590), b(1128, 605), b(312, 605), b(298, 590), b(298, 155)]);
    line([b(165, 368), b(212, 368), b(226, 384), b(226, 2650), b(172, 2702), b(152, 2690), b(152, 384)]);
    for (const p of [b(142, 334), b(1297, 334), b(1263, 497), b(254, 609), b(1168, 617), b(394, 752), b(189, 857), b(189, 1370), b(560, 1636), b(722, 1679), b(932, 1860), b(189, 1883), b(932, 2416), b(189, 2397), b(574, 2561), b(149, 2776), b(720, 2776), b(1290, 2776)]) (k.disc('back', p[0], p[1], 2.6, 0, 0.9, m.dark), k.disc('back', p[0], p[1], 0.9, 0.9, 1, m.metal));
    for (const p of [b(694, 858), b(1294, 858), b(694, 1456), b(1294, 1456)]) (k.disc('back', p[0], p[1], 4.4, -0.2, 0.4, m.shell), k.ring('back', p[0], p[1], 3, 0.5, 0.4, m.rubber));
    for (const p of [b(158, 217), b(1280, 217)]) thumb(k, 'back', p[0], p[1], 7);
    for (const y of [740, 1290, 1950, 2610]) {
      const [u, v] = b(190, y);
      const r: Rect = [u - 7.4, v - 5, u + 7.4, v + 5];
      k.box('back', r, 12.6, 14, m.rubber);
      for (const x of [r[0], r[2] - 1.4]) k.box('back', [x, r[1], x + 1.4, r[3]], 0, 13, m.rubber);
      k.text('back', 'Fractal', u, v, 2.8, 14.1, { color: '#d5d8dd', weight: 600 });
    }
  },
});
export const TORRENT_1 = style(false);
export const TORRENT_1_RGB = style(true);
