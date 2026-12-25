/**
 * SilverStone's SETA A2: a large ATX tower whose front is a slanted sheet of perforated aluminium wrapped round both corners of
 * a plastic nose, with lights behind its edge. Read off SilverStone's straight-on pictures of the front, back and open main
 * side in both colours; the motherboard's standoffs set the scale inside. The roof, the far side and the open far side come
 * from KitGuru's and APH Networks' photos. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [538.5, 244.7, 521.4];
/** The steel's back, where the nose starts, the front fans' bracket, the shroud's top and end, and the floor. */
const [REAR, SEAM, POST, SHROUD, END, FLOOR] = [10, 492.4, 473, 398, 298, 500.8];
/** The frame's opening on both sides. */
const OPEN: Rect = [27.6, 25, 473.4, 485];
const HEX: Pattern = { k: 'hex', p: 7.2, open: 0.62 };
const FINE: Pattern = { k: 'round', p: 3.5, open: 0.42 };
const ROOF: Pattern = { k: 'round', p: 3.4, open: 0.4 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

/** The side fans' slots, beside the four openings of the bracket ahead of the board. */
const SIDE: Hole[] = [323.2, 427.9, 447.8].flatMap((x) =>
  ([[36.6, 109.1], [114, 178.6], [184.1, 248.4], [253.6, 318.2], [323.4, 392.9], [408.3, 442.2], [452.6, 486.9]] as Pt[]).map(([a, b]) => pill([x - 2.3, a, x + 2.3, b])),
);
const WINDOWS: Rect[] = [[335.9, 36.3, 415.8, 144], [335.9, 153.8, 415.8, 263.4], [335.9, 273.2, 415.8, 379.9], [332.6, 408.6, 417.8, 483.3]];

export const SETA_A2_TRAY: TrayDetails = {
  open: [
    { r: [58.7, 94.2, 231.4, 223.8], rad: 7 },
    ...([[71.6, 57.2, 186, 83.3], [203.4, 57.2, 258.1, 83.3]] as Rect[]).map((r) => ({ r, rad: 4, rim: 6, slit: 'cross' as const })),
    ...([[259.4, 96.8, 294.1, 226], [259.4, 244.7, 294.1, 345]] as Rect[]).map((r) => ({ r, rad: 4, rim: 6, slit: 'line' as const })),
  ],
  cuts: [
    { r: [56.1, 13.8, 95.7, 30.9], rad: 2 },
    { r: [234.6, 13.8, 273.8, 30.9], rad: 2 },
    { r: [43.3, 298.4, 191.8, 322.2], rad: 5 },
    { r: [203.7, 298.4, 250.7, 322.8], rad: 5 },
    { r: [44.9, 359.2, 190.5, 378.1], rad: 5 },
    { r: [199.5, 359.2, 280.6, 378.1], rad: 5 },
    { r: [47.1, 272, 63.5, 280.7], rad: 1 },
    ...WINDOWS.map((r): Hole => ({ r, rad: 4 })),
    ...SIDE,
    ...([[459.6, 110, 469, 155], [459.6, 230, 469, 274.5], [459.6, 407.6, 469, 451.6]] as Rect[]).map((r): Hole => ({ r, rad: 2 })),
  ],
  tiesV: [[242, 101.9, 17], [207.9, 241.5, 17], [242, 241.5, 17], [207.9, 341.2, 17]],
  tiesU: [[55.5, 351.1, 18], [178, 351.1, 18]],
  hooks: [[47.1, 124.8], [47.1, 192.9], [72.5, 343.7], [160, 343.7]],
  wells: [[241.3, 158.8], [116.3, 231.8]],
  screws: [[41, 392.9], [155.8, 393.2], [275.8, 393.2]],
  taps: [[114.3, 30.2], [204.7, 30.2], [281.5, 18.3], [39.7, 78.1], [39.4, 280.7], [194.1, 280.7], [216.9, 280.7], [48.4, 288.4], [122.1, 288.4], [194.1, 296.5], [49.1, 332.5], [122.1, 332.5], [122.1, 350.2], [122.4, 388.1], [289.9, 393.2]],
};

/** A nose's outline seen from above, from the glass side round to the far side: `deep` mm ahead of the seam, its corners `bend` mm wide. */
export const nose = (seam: number, wide: number, bend: number, deep: number, side = 0.4): Pt[] => {
  const n = 6;
  const near = Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = (i * Math.PI) / 2 / n;
    return [seam + 0.4 + deep * Math.sin(t), wide - side - bend * (1 - Math.cos(t))];
  });
  return [...near, ...near.map(([x, z]): Pt => [x, wide - z]).reverse()];
};
const plan = (deep: number) => nose(SEAM, W, 37, deep);
/** A line across the front, by where it is at a few distances from the glass side. */
export const across = (pts: Pt[]) => (u: number) => {
  const i = Math.max(1, pts.findIndex(([a]) => a >= u) === -1 ? pts.length - 1 : pts.findIndex(([a]) => a >= u));
  const [[a, b], [c, d]] = [pts[i - 1]!, pts[i]!];
  return b + ((u - a) / (c - a)) * (d - b);
};
/** The aluminium's upper and lower edges, and those of its holes. */
const TOP = across([[0, 0.8], [30, 0.3], [44, 3], [212, 52], [W, 58.7]]);
const FOOT = across([[0, 441], [25, 445], [212, 494], [W, 499]]);
const HOLES = across([[0, 40], [37, 41.5], [212, 90], [W, 100]]);
const REST = across([[0, 405], [37, 416], [212, 458], [W, 466]]);
export type Edge = (u: number) => number;
/** A band round the nose between two such lines. */
export function wrap(k: CaseKit, pts: Pt[], a: Edge, b: Edge, draw: (f: THREE.Matrix4, pts: Pt[]) => void) {
  pts.slice(1).forEach((q, i) => {
    const p = pts[i]!;
    const [u0, u1] = [k.W - p[1], k.W - q[1]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    draw(k.corner([p[0], u0], [q[0], u1]), [[0, a(u0)], [len, a(u1)], [len, b(u1)], [0, b(u0)]]);
  });
}
/** One cage with two sleds for drives, open to the glass: its top, and how high it is. */
function cage(k: CaseKit, y: number) {
  const { m } = k;
  const [a, b, z0, z1] = [362, 468, k.trayZ + 6, 196];
  const e = y + 79;
  for (const v of [y, e - 1.2]) k.plate('top', [a, z0, b, z1 - 12], -v - 1.2, -v, m.shell, [{ r: [a + 16, z0 + 18, b - 16, z1 - 34], rad: 3 }]);
  for (const x of [a, b - 1.2]) k.plate('back', [z0, y, z1 - 12, e], -x - 1.2, -x, m.shell, [20, 58].flatMap((v): Hole[] => [pill([z0 + 24, y + v - 4, z0 + 52, y + v + 4]), pill([z0 + 88, y + v - 4, z0 + 116, y + v + 4])]));
  for (const v of [y + 5, y + 42]) {
    // The sled: a tray with a cut-away front, and a latch at each end.
    k.plate('top', [a + 3, z0 + 4, b - 3, z1 - 4], -v - 30, -v - 28.6, m.shell, [{ r: [a + 22, z0 + 26, b - 22, z1 - 40], rad: 3 }]);
    const f = z1 - 4 - W;
    k.plate('side', [[a + 3, v + 8], [a + 20, v + 8], [a + 28, v + 18], [b - 28, v + 18], [b - 20, v + 8], [b - 3, v + 8], [b - 3, v + 30], [a + 3, v + 30]], f - 1.4, f, m.shell);
    for (const x of [a + 3, b - 13]) (k.box('side', [x, v + 2, x + 10, v + 15], f - 8, f + 3, m.shell), k.box('side', [x + 2, v + 12, x + 8, v + 13.4], f + 3, f + 3.2, m.dark));
  }
}

export const SETA_A2: CaseStyle = {
  front1: 491,
  trayEnd: 472,
  trayPast: 1,
  inner: 'shell',
  back: {
    slots: 8,
    slotW: 102,
    covers: { k: 'hex', p: 5.6, open: 0.5 },
    vent: HEX,
    ventPts: [[126.6, 69.5], [200.5, 69.5], [200.5, 98.4], [223.3, 98.4], [223.3, 175.3], [200.5, 175.3], [200.5, 205.5], [126.6, 205.5], [126.6, 175.3], [103.8, 175.3], [103.8, 98.4], [126.6, 98.4]],
    ventScrews: at([101.6, 226.2], [87.6, 212.2]),
    cuts: at([101.6, 111.4, 216.4, 226.2], [73, 186.6]).map(([u, y], i): Hole => pill([u - 2, y, u + 2, y + (i % 2 ? 27 : 17)])),
    areas: [{ r: [157.4, 233, 198, 388.7], p: HEX }],
    sunk: { d: 14, pts: [[42, 67], [88.7, 67], [88.7, 228.6], [198.8, 228.6], [198.8, 392], [46, 392], [46, 228.6], [42, 228.6]] },
    outline: [[0.6, 7], [W - 0.6, 7], [W - 0.6, FLOOR - 1], [0.6, FLOOR - 1]],
  },
  tray: {},
  shroud: {
    top: [
      { r: [52, 60, 140, 200], p: HEX },
      { r: [168, 60, 272, 200], p: HEX },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    const alu = o.white ? k.paint('#cb9d80', { metalness: 0.45, roughness: 0.42 }) : k.paint('#2e2f32', { metalness: 0.5, roughness: 0.42 });
    // The aluminium: plain above and below, small holes between, cut off at a slant.
    const skin = plan(D - SEAM - 0.4);
    const sheet = (f: THREE.Matrix4, pts: Pt[]) => k.plate(f, pts, -1.4, 0, alu);
    wrap(k, skin, TOP, HOLES, sheet);
    wrap(k, skin, REST, FOOT, sheet);
    wrap(k, skin, HOLES, REST, (f, pts) => k.mesh(f, pts, -0.7, FINE, [], 0, alu));
    // The plastic nose behind it shows above its high corner and below its low one; the lights run along both edges.
    const inner = plan(37);
    const shell = (f: THREE.Matrix4, pts: Pt[]) => k.plate(f, pts, -1.6, 0, m.shell);
    wrap(k, inner, () => 1, (u) => TOP(u) + 10, shell);
    wrap(k, inner, (u) => FOOT(u) - 10, () => 473, shell);
    const lit = o.light();
    wrap(k, plan(39), (u) => TOP(u) + 1.4, (u) => TOP(u) + 4.4, (f, pts) => k.plate(f, pts, -0.8, 0, lit));
    wrap(k, plan(39), (u) => FOOT(u) - 4.4, (u) => FOOT(u) - 1.4, (f, pts) => k.plate(f, pts, -0.8, 0, lit));
    k.plate('top', inner, -2.4, -1, m.shell);
    k.loft('bottom', plan(37), plan(33), 473 - FLOOR, 486 - FLOOR, m.shell);
    k.loft('bottom', plan(33), plan(20), 486 - FLOOR, 495 - FLOOR, m.shell);
    k.loft('bottom', plan(20), plan(6), 495 - FLOOR, 500 - FLOOR, m.shell);
    k.plate('bottom', [[SEAM + 2, 84], [SEAM + 14, 90], [SEAM + 14, 154], [SEAM + 2, 160]], -3, 3, m.shell);
    snowflake(k, k.corner([SEAM + 37.4, 0], [SEAM + 37.4, W]), 24.6, 467, 22, 0.3, o.white ? '#4a4d52' : '#8d9298');
    // The steel behind: the frame's edge, and set back in it the bracket the fans stand ahead of.
    const mid = W / 2;
    const e = 490 - D;
    k.plate('front', [1.6, 8, W - 1.6, FLOOR - 2], e - 1.4, e, m.shell, [{ r: [mid - 92, 26, mid + 92, 486], rad: 4 }, ...at([12, W - 12], [60, 180, 300, 420]).map((c): Hole => ({ c, rad: 4 }))]);
    for (const [u, v] of at([22, W - 22], [38, 250, 474])) screw(k, 'front', u, v, e, 2.6);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const g = POST + 1.2 - D;
    k.plate('front', [mid - 92, 26, mid + 92, 486], g - 1.2, g, m.shell, [
      ...[[50, 180], [192, 322], [334, 464]].map(([a, b]): Hole => ({ pts: [[mid - 30, a!], [mid + 30, a!], [mid + 48, a! + 18], [mid + 48, b! - 18], [mid + 30, b!], [mid - 30, b!], [mid - 48, b! - 18], [mid - 48, a! + 18]] })),
      ...[-1, 1].flatMap((s) => [
        ...[[46, 66], [170, 206], [310, 346], [450, 466]].map(([a, b]) => pill([mid + s * 62.25 - 2.3, a!, mid + s * 62.25 + 2.3, b!])),
        ...[[76, 98], [180, 218], [300, 338], [420, 440]].map(([a, b]) => pill([mid + s * 52.5 - 2.3, a!, mid + s * 52.5 + 2.3, b!])),
      ]),
    ], 3);
    for (const u of [mid - 92, mid + 91]) k.box('front', [u, 26, u + 1, 486], g, e, m.shell);
    for (const v of [26, 485]) k.box('front', [mid - 92, v, mid + 92, v + 1], g, e, m.shell);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid: fine holes over most of it, and a strip of buttons and ports down the far side.
    const net: Rect = [34, 62, 457, 224];
    k.plate('top', [REAR, 0.3, SEAM, W - 0.3], -1.4, 0, m.shell, [{ r: net }]);
    k.mesh('top', net, -0.7, ROOF, [], 0, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [REAR, 1, SEAM, 6.6] : [D - SEAM, 1, D - REAR, 6.6], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, 6.6], -1, 0, m.shell);
    const z = 46;
    line(k, 'top', [[455, z - 5.4], [310, z - 5.4], [307, z], [310, z + 5.4], [455, z + 5.4]], 0, 0.3, false);
    const bar = k.paint(o.white ? '#c9d2dc' : '#8d949c', { roughness: 0.4 });
    for (const [x, a] of [[448, 9], [426, 7]] as Pt[]) {
      k.plate('top', [x - a, z - 5, x + a, z + 5], 0, 0.1, m.dark, [], 4.9);
      k.plate('top', [x - a + 0.4, z - 4.6, x + a - 0.4, z + 4.6], 0.1, 0.7, m.shell, [], 4.5);
      k.plate('top', [x - a + 3, z - 1.2, x + a - 3, z + 1.2], 0.7, 0.8, bar, [], 1.1);
    }
    ports(k, 'top', 'u', z, [['usb', 403], ['usb', 380.5], ['jack', 360.5], ['jack', 346], ['c', 330]], 0);
    k.ring('top', 315, z, 4.2, 0.3, 0, k.paint(k.shade(-0.3)));
    // The steel roof under it: two rows of slots each side of a long opening.
    const cz = 143;
    const d = -13;
    const rows = (y: number): Hole[] => [[50, 118], [126, 180], [188, 246], [254, 318], [326, 384], [392, 462]].map(([a, b]) => pill([a!, y - 2.3, b!, y + 2.3]));
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    k.plate('top', [REAR + 1, 1.6, SEAM - 2, W - 1.6], d - 1.2, d, m.shell, [{ r: [48, cz - 46, 462, cz + 46], rad: 4 }, ...[-62.25, -52.5, 52.5, 62.25].flatMap((s) => rows(cz + s))]);
    line(k, 'top', box([42, cz - 70, 468, cz + 70]), d, 1.2);
  },
  bottom(k) {
    const { m } = k;
    // The floor's holes under the power supply and the front bay, and the long filter that slides out at the back.
    const nets: Rect[] = [[38, 50, 262, 196], [304, 50, 462, 196]];
    k.plate('bottom', [REAR, 1.6, SEAM, W - 1.6], -1.6, 0, m.shell, nets.map((r) => ({ r })));
    for (const r of nets) k.mesh('bottom', r, -0.8, HEX, [], 0, m.shell);
    k.plate('bottom', [18, 43, 474, 203], 0.4, 3.6, m.trim, Array.from({ length: 18 }, (_, i): Hole => {
      const [a, b] = [26 + (i % 6) * 73.6, 50 + Math.floor(i / 6) * 50];
      return { r: [a, b, a + 69, b + 46], rad: 2 };
    }), 3);
    k.mesh('bottom', [22, 47, 470, 199], 2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [[18, 78], [4, 86], [1, 90], [1, 156], [4, 160], [18, 168]], 1.4, 7, m.trim);
    for (const z of [38, 205]) k.box('bottom', [20, z, 470, z + 2.4], 0, 4.4, m.shell);
    for (const [x, z] of at([60, 250, 440], [18, W - 18])) screw(k, 'bottom', x, z, 0, 2.4);
    // Feet of folded steel with rubber under them.
    const low = H - k.floor;
    for (const [z0, z1] of [[1.6, 30], [W - 30, W - 1.6]] as Pt[]) {
      k.taper('bottom', [11, z0, 68.6, z1], [11, z0 + 0.6, 50, z1 - 1], 0, low - 2, m.shell);
      k.taper('bottom', [434, z0, SEAM, z1], [453, z0 + 0.6, SEAM, z1 - 1], 0, low - 2, m.shell);
      for (const [a, b] of [[14, 47], [456, 489]] as Pt[]) k.box('bottom', [a, z0 + 4, b, z1 - 4], low - 2, low, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const d = -5;
      // The frame: catches for the panel along its top rail, a screwed plate in each corner.
      k.plate(f, r(REAR + 0.6, 6.8, SEAM, FLOOR - 0.6), d - 1.4, d, m.shell, [{ r: r(...OPEN), rad: 3 }, ...[132.4, 369.7].map((a): Hole => ({ c: [x(a), 14.6], rad: 2.7 }))]);
      for (const a of [80.3, 251.4, 422.4]) {
        k.box(f, r(a - 11.4, 11.4, a + 11.4, 17.8), d, d + 0.1, m.dark);
        for (const s of [-8, 0, 8]) k.box(f, r(a + s - 2.4, 11.4, a + s + 2.4, 17.8), d + 0.1, d + 1, s ? m.shell : m.metal);
      }
      for (const [a, b] of [...at([21.4, 481], [16, 25]), ...at([21.4, 480], [482.8, 491.6])]) screw(k, f, x(a), b, d, 2.8);
      for (const c of [[15.9, 9.6, 27, 30], [474, 9.6, 487.6, 30], [15.9, 475.4, 27, 497.4], [474, 475.4, 487.6, 497.4]] as Rect[]) line(k, f, box(r(...c)), d, 0.8);
      for (const b of [33, 475.4]) k.disc(f, x(472), b, 1.9, d, d + 0.6, m.dark);
      if (!far && o.open) continue;
      if (!far) {
        glassPanel(k, 'side', [REAR, 7, SEAM, FLOOR - 0.4], -4, 0, [15, 18, 10, 14], 1, m.shell);
        continue;
      }
      // The far panel: plain steel, with a tall field of fine holes beside the front.
      const net = r(305, 41, 449, 460);
      k.plate('far', r(REAR, 7, SEAM, FLOOR - 0.4), -1.2, 0, m.shell, [{ r: net }]);
      k.mesh('far', net, -0.6, ROOF, [], 0, m.shell);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const shut = o.fans('side') || o.rad === 'side' || o.rad === 'front';
    // Four cages of two drives beside the front fans; fans on the bracket behind them need them out, and so does a long card.
    if (!shut) for (let i = 0; i < 4; i++) if (!(i === 1 && (o.card ?? 0) > 330) && !(i === 3 && o.fans('bottom'))) cage(k, 150 + i * 84);
    // The rail over the side bracket, and the clips that hold the bracket to the tray.
    if (!shut || o.rad === null) k.box('side', [302, 15, 471, 31], k.trayZ - W, k.trayZ + 9 - W, m.shell);
    for (const y of [66.2, 233.4, 357]) (k.plate('tray', [301, y - 8.4, 309, y + 8.4], 0, 1.4, m.shell, [], 2), screw(k, 'tray', 305, y, 1.4, 2));
    // The shroud ends in a wall ahead of the power supply, with a strip of holes and two screws.
    k.plate('front', [6, SHROUD, W - k.trayZ, FLOOR - 4], END - D - 1.2, END - D, m.shell, [{ r: [30, SHROUD + 16, W - k.trayZ - 26, FLOOR - 18], rad: 3 }]);
    k.mesh('front', [30, SHROUD + 16, W - k.trayZ - 26, FLOOR - 18], END - D - 0.6, HEX, [], 3, m.shell);
    for (const y of [SHROUD + 14, FLOOR - 20]) screw(k, 'front', 14, y, END - D, 2.6);
    // Behind the tray: two plates for small drives on a thumbscrew each.
    const holes = (y: number): Hole[] => ([[371, 493], [469, 493], [607, 493], [480, 531], [572, 531], [764, 531], [480, 768], [572, 768], [764, 768], [371, 787], [469, 787], [607, 787]] as Pt[]).map(([u, v]): Hole => ({ c: [269 + (u - 952) / 3.02, y + (v - 475) / 3.02], rad: 2 }));
    k.plate('tray', [54, 106.6, 234, 214], -9, -7.6, m.shell, holes(106.6), 1);
    k.plate('tray', [41, 254, 196, 360], -9, -7.6, m.shell, holes(254).map((h) => ('c' in h ? { ...h, c: [h.c[0] - 21, h.c[1]] as Pt } : h)).filter((h) => 'c' in h && h.c[0] < 190), 1);
    // The bracket that props a long card stands on the shroud until one is fitted: a slotted post and its foot.
    if (!o.card) {
      const p = -128;
      k.plate('side', [[230, 257], [251.4, 257], [251.4, SHROUD - 34], [284, SHROUD - 4], [284, SHROUD], [184, SHROUD], [184, SHROUD - 4], [230, SHROUD - 4]], p - 1.4, p, m.shell, [pill([238.6, 264, 242.8, 388])]);
      k.plate('top', [184, W + p - 1.4, 284, W + p + 18], -SHROUD, -SHROUD + 1.4, m.shell, [], 2);
      for (const x of [206, 272]) screw(k, 'top', x, W + p + 10, -SHROUD + 1.4, 2.6);
      k.disc('side', 240.7, 340, 4.6, p, p + 9, m.shell, 4.2);
    }
    // On the back: the pressed ribs, the rims round the fan and its slots, the bracket the card slots turn with, and the lid's grip.
    for (const run of [[[18.7, 28.3], [75, 28.3], [89.3, 42.9]], [[88.7, 28.3], [102.4, 42.9], [142.3, 42.9], [156.6, 28.3]], [[156.6, 42.9], [169.7, 28.3], [226, 28.3]]] as Pt[][]) line(k, 'back', run, 0, 2.6, false);
    line(k, 'back', [[122, 65], [205, 65], [205, 93.8], [228, 93.8], [228, 180], [205, 180], [205, 210], [122, 210], [122, 180], [99, 180], [99, 93.8], [122, 93.8]], 0, 1.4);
    for (const c of [[96.4, 70.9, 116.7, 94.2], [212.3, 70.9, 232.1, 91.8], [96.4, 183.5, 116.7, 217], [212.3, 183.5, 232.1, 217]] as Rect[]) line(k, 'back', box(c), 0, 1.2);
    line(k, 'back', box([40.4, 65.6, 90.4, 226.4]), 0, 1.2);
    line(k, 'back', box([44.4, 227.4, 200.6, 393.4]), 0, 1.2);
    const f = k.corner([REAR + 14, W], [REAR + 14, 0]);
    k.box(f, [154.6, 230, 155.8, 390], 0, 1.4, m.shell);
    // Beside them a pressed field of six-sided dents.
    const [a, b, c, e] = [207.4, 235.2, 228.8, 386.3];
    line(k, 'back', box([a, b, c, e]), 0, 1.4);
    k.mesh('back', [a + 2.4, b + 3, c - 2.4, e - 3], 0.06, HEX, [], 0, k.paint(k.shade(-0.12)));
    // The plate the power supply is screwed to, held by two thumbscrews.
    line(k, 'back', box([31.6, 405.2, 220, 498.1]), 0, 1.4);
    line(k, 'back', box([50.8, 409.3, 200.8, 494.5]), 0, 1.2);
    for (const u of [40.6, 210.9]) thumb(k, 'back', u, 452.4, 5);
    k.plate('back', [79, 11, 165.6, 19.2], 0, 5, m.shell, [], 2);
    line(k, 'back', [[1, 20], [W - 1, 20]], 0, 0.8, false);
    for (const [u, v] of [[31.9, 37.1], [34.3, 90.7], [34.3, 210.7], [94.5, 67.6], [94.5, 221.2], [40.1, 231.9], [201.3, 231], [40.6, 392], [201.3, 391.5], [53, 401.9], [208.2, 400.5]] as Pt[]) screw(k, 'back', u, v, 0, 2.2);
    for (const u of [11.3, 233]) (k.plate('back', [u - 6, 37, u + 6, 60], 0, 1.4, m.shell, [], 1), thumb(k, 'back', u, 46, 7));
  },
};
