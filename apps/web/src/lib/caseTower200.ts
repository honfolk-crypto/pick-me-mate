/**
 * Thermaltake's The Tower 200: the smaller, square sister of the Towers in caseTower.ts. The Mini-ITX board stands on its end
 * facing one sheet of front glass, ports up; both sides are slotted steel and the power supply lies on the floor. Read from
 * the scale drawings in the maker's manual and from pictures of it; see docs/CASE_LOOKS.md. Sizes in mm, seen from the
 * front: across from the left, down from the top, and f back from the front.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle, Draw } from './caseStyle';
import { badge, dark, drivePlate, mats, PRINT, psuFrame, pt, rearFilter, rowWidth, screw, slotField, snow, turn, type Pt, type TowerSkin } from './caseTower';

const [W, D] = [300, 280];
/** The cap's lower edge, then the glass's lower edge, the body's lower edge and the desk. */
export const CAP = 46;
const [SILL, BODY, DESK] = [440, 511.5, 537];
/** The motherboard tray's face, and the bracket of the card's slots, from the front. */
const [TRAY, SLOTS] = [230, 115];
/** The cover over the power supply: its top, and where its slope starts and ends [from the front, down]. */
const [LID, SLOPE] = [381, [[42, 381], [24, 413]] as [Pt, Pt]];
const PSU: Rect = [36, 414, 182.6, 497];
/** The longest card that leaves the cover whole. */
const CARD = 280;

/** A flat face through points [across, down, from the front], in the order left to right along its top as seen from outside. */
export function face(k: CaseKit, pts: [number, number, number][]): { f: THREE.Matrix4; pts: Pt[] } {
  const P = pts.map(([x, v, f]) => new THREE.Vector3(k.D / 2 - f, k.H / 2 - v, k.W / 2 - x));
  const u = P[1]!.clone().sub(P[0]!).normalize();
  const w = P[P.length - 1]!.clone().sub(P[0]!);
  const up = w.addScaledVector(u, -w.dot(u)).normalize().negate();
  const f = new THREE.Matrix4().makeBasis(u, up, new THREE.Vector3().crossVectors(u, up)).setPosition(P[0]!);
  return { f, pts: P.map((p) => { const q = p.clone().sub(P[0]!); return [q.dot(u), -q.dot(up)]; }) };
}

/** The cap both small Towers wear; `rear` gives the two ways out for cables as [from, to] and their top edge, `sheet` the roof's pattern. */
export const cap = (sk: TowerSkin, rear: { x: [Pt, Pt]; y: number }, sheet: Pattern): Draw => (k, _L, { open }) => {
  const { m, W, D } = k;
  if (open) return;
  const T = 2.5;
  // The cap leans in a little on every side, and slopes back at the front.
  const front = face(k, [[T, 0, 19.5], [W - T, 0, 19.5], [W - 0.7, 33.5, 0.8], [0.7, 33.5, 0.8]]);
  k.plate(front.f, front.pts, -1.6, 0, m.shell);
  const lip = face(k, [[0.7, 33.5, 0.8], [W - 0.7, 33.5, 0.8], [W, CAP, 0], [0, CAP, 0]]);
  k.plate(lip.f, lip.pts, -1.6, 0, m.shell);
  for (const far of [false, true]) {
    const at = (x: number) => (far ? W - x : x);
    const edge: [number, number, number][] = [[at(T), 0, D - T], [at(T), 0, 19.5], [at(0.7), 33.5, 0.8], [at(0), CAP, 0], [at(0), CAP, D]];
    const q = face(k, far ? [edge[1]!, edge[0]!, edge[4]!, edge[3]!, edge[2]!] : edge);
    k.plate(q.f, q.pts, -1.6, 0, m.shell);
  }
  // Two ways out for the cables at the back.
  const hole = ([a, b]: Pt): Pt[] => [[b, CAP], [b, rear.y + 3.4], [b - 4, rear.y], [a + 4, rear.y], [a, rear.y + 3.4], [a, CAP]];
  k.plate('back', [[T, 0], [W - T, 0], [W, CAP], ...hole(rear.x[1]), ...hole(rear.x[0]), [0, CAP]], -T - 0.5, -T + 1, m.shell);
  k.mesh('back', [rear.x[0][0] - 3, 20, rear.x[1][1] + 3, CAP], -14, { k: 'round', p: 5, open: 0.5 }, [], 0, m.dark);
  // A sunken sheet for a roof.
  const [a, b, c, d]: Rect = [T, T, D - 19.5, W - T];
  const n = 11;
  k.plate('top', [a, b, c, d], -1.6, 0, m.shell, [{ r: [a + n, b + n, c - n, d - n], rad: 2 }]);
  k.plate('top', [a + n - 1, b + n - 1, c - n + 1, d - n + 1], -2.4, -1.2, m.shell, [{ r: [a + n + 5, b + n + 5, c - n - 5, d - n - 5] }]);
  k.mesh('top', [a + n + 4, b + n + 4, c - n - 4, d - n - 4], -1.8, sheet);
  // Lamps, power, reset, the two sound sockets, two USB and a USB-C at the left end of the slope.
  const { f } = front;
  const s = (v: number) => (v / 33.5) * front.pts[2]![1];
  const u = (x: number) => x - T;
  const button = sk.trim || sk.button ? k.paint(sk.button ?? sk.trim!) : m.shell;
  for (const v of [13.5, 22]) k.disc(f, u(12.5), s(v), 1.1, 0, 0.3, m.logo);
  k.disc(f, u(26.5), s(18), 7.8, 0, 0.15, m.dark);
  k.disc(f, u(26.5), s(18), 7.2, 0.15, 0.9, button);
  k.plate(f, [u(37.8), s(18) - 4.2, u(42.8), s(18) + 4.2], 0, 0.15, m.dark, [], 2.4);
  k.plate(f, [u(38.3), s(18) - 3.7, u(42.3), s(18) + 3.7], 0.15, 0.8, button, [], 2);
  for (const v of [12.3, 23.6]) ports(k, f, 'u', s(v), [['jack', u(51.5)]], 0);
  for (const x of [64, 76]) ports(k, f, 'v', u(x), [['usb3', s(18)]], 0);
  ports(k, f, 'v', u(86.5), [['c', s(18)]], 0);
};

/** The tab at the foot of a side, that its dust filter or grille is pulled by. */
const tab = (k: CaseKit, f: 'front' | 'side' | 'far' | 'back', u: number, m: THREE.Material) => {
  k.plate(f, [u - 13.5, BODY - 7.5, u + 13.5, BODY + 6], -0.4, 1.6, m, [], 4.5);
  k.plate(f, [u - 10.5, BODY - 5.5, u + 10.5, BODY + 3.5], 1.6, 1.7, k.paint(k.shade(-0.12)), [], 3.4);
};

const under = (sk: TowerSkin): Draw => (k) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  k.plate('bottom', [1, 1, D - 1, W - 1], -2, 0, m.inner, [{ r: [42, 44, D - 40, W - 44], rad: 5 }]);
  // The dust filter slides out to the front by its tab.
  k.plate('bottom', [34, 36, D - 32, W - 36], 0, 4.5, trim, [{ r: [42, 44, D - 40, W / 2 - 3], rad: 3 }, { r: [42, W / 2 + 3, D - 40, W - 44], rad: 3 }], 3);
  k.mesh('bottom', [40, 42, D - 38, W - 42], 2, { k: 'square', p: 1.5, open: 0.5 }, [], 0, trim);
  k.plate('bottom', [[D - 33, W / 2 - 44], [D - 9, W / 2 - 36], [D - 9, W / 2 + 36], [D - 33, W / 2 + 44]], 4, 10, trim, [{ r: [D - 27, W / 2 - 30, D - 15, W / 2 + 30], rad: 3 }]);
  // Four square feet, narrower at the desk.
  const h = DESK - BODY;
  const mat = sk.trim ? m.shell : m.dark;
  for (const x of [7.5, D - 41]) for (const z of [8, W - 32]) {
    const o = (n: number): Pt[] => [[x + n, z + n * 0.6], [x + 33 - n, z + n * 0.6], [x + 33 - n, z + 24 - n * 0.6], [x + n, z + 24 - n * 0.6]];
    k.loft('bottom', o(0), o(2.5), 0, h - 1.5, mat);
    k.plate('bottom', o(3.5), h - 1.5, h, m.rubber);
  }
};

const frontPanel = (sk: TowerSkin): Draw => (k, _L, { open }) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  for (const [a, b] of [[0, 11.4], [W - 11.4, W]]) k.plate('front', [a!, CAP, b!, BODY], -1.5, 0, m.shell);
  // The slotted panel at the foot, fine steel mesh behind it.
  const g: Rect = [36.5, 446.5, 264, 503.7];
  k.plate('front', [12, SILL + 0.4, W - 12, g[1]], -1.5, 0, m.shell);
  k.plate('front', [12, g[3], W - 12, BODY], -1.5, 0, m.shell);
  k.slotted('front', [12, g[1], W - 12, g[3]], 0, m.shell, slotField(g[0], 452.7, 10, 6, { row: 9 }));
  k.mesh('front', [15, g[1], W - 15, g[3]], -3, { k: 'round', p: 3.6, open: 0.4 }, [], 0, trim);
  tab(k, 'front', W / 2, m.shell);
  if (open) return;
  // One sheet of glass with a printed border, its inner corners cut off.
  const r: Rect = [12, CAP + 0.6, W - 12, SILL - 0.6];
  k.plate('front', r, -4, 0, m.glass);
  const [a, b, c, d] = [26.6, 60, 272.5, 423];
  const n = 9;
  k.plate('front', r, -4.6, -4.2, k.paint(sk.band ?? PRINT, { roughness: 0.25 }), [{ pts: [[a + n, b], [c - n, b], [c, b + n], [c, d - n], [c - n, d], [a + n, d], [a, d - n], [a, b + n]] }]);
};

const walls = (sk: TowerSkin): Draw => (k) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  for (const f of ['side', 'far'] as const) {
    for (const [a, b] of [[0, 10.4], [D - 10.4, D]]) k.plate(f, [a!, CAP, b!, BODY], -1.5, 0, m.shell);
    // Two slotted panels one over the other, each with a filter behind it.
    for (const [v0, v1, y, rows] of [[CAP + 0.5, SILL - 0.4, 61.8, 41], [SILL + 0.4, BODY, 456, 5]] as const) {
      const [s0, s1] = [y - 6, y + (rows - 1) * 9.03 + 6];
      const [a, b] = [11, D - 11];
      k.plate(f, [a, v0, b, s0], -1.5, 0, m.shell);
      k.plate(f, [a, s1, b, v1], -1.5, 0, m.shell);
      k.slotted(f, [a, s0, b, s1], 0, m.shell, slotField(D / 2 - rowWidth(9, { pitch: 23.1 }) / 2, y, 9, rows, { pitch: 23.1, whole: 1, row: 9.03 }));
      k.mesh(f, [a + 4, s0, b - 4, s1], -4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, trim);
    }
    tab(k, f, D / 2, m.shell);
  }
  // The rear panel between the two rear posts.
  for (const [a, b] of [[0, 9], [W - 9, W]]) k.plate('back', [a!, CAP, b!, BODY], -1.5, 0, m.shell);
  const w: Rect = [68, 58, 230, 363];
  k.plate('back', [9.6, CAP, W - 9.6, BODY], -1.5, 0, m.shell, [{ r: w, rad: 5 }, { r: PSU, rad: 1.5 }]);
  rearFilter(k, w, trim);
  tab(k, 'back', W / 2 - 1.5, m.shell);
};

const insides = (sk: TowerSkin): Draw => (k, _L, o) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  // [across, down, back from the front] as [from the back, down, from the right].
  const X = (x: number, v: number, f: number): [number, number, number] => [D - f, v, W - x];
  const both = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number], mt: THREE.Material) => {
    k.quad([X(...a), X(...b), X(...c), X(...d)], mt);
    k.quad([X(...a), X(...b), X(...c), X(...d)], mt, true);
  };
  // Under the cap: a steel plate the fan hangs from, and its lips on all sides with a pair of screws at each end.
  const [fx, ff] = [193.5, 95];
  k.plate('top', [9, 9, D - 9, W - 9], -CAP - 2.5, -CAP - 1, m.inner, [{ c: [D - ff, W - fx], rad: 66 }, { r: [30, 40, 90, W - 40], rad: 5 }]);
  k.box('front', [12, CAP + 1, W - 12, 61], -7, -5.6, m.inner);
  for (const x of [18, 28, W - 28, W - 18]) screw(k, 'front', x, 53.5, -5.6, 2.8);
  k.box('front', [W / 2 - 6, 50.5, W / 2 + 6, 57], -5.6, -2, m.dark);
  for (const x of [W / 2 - 11, W / 2 + 11]) screw(k, 'front', x, 53.5, -5.6, 2.2);
  for (const f of ['side', 'far'] as const) {
    k.box(f, [9, CAP + 1, D - 9, 61], -7, -5.6, m.inner);
    for (const u of [18, 28, D - 28, D - 18]) screw(k, f, u, 53.5, -5.6, 2.8);
    // The uprights behind the panels, painted like the outside, and the inner ones they stand on.
    for (const [a, b] of [[9.5, 23], [D - 23, D - 9.5]] as Pt[]) k.box(f, [a, 61, b, BODY - 2], -8.4, -7, m.shell);
  }
  for (const [a, b] of [[11, 24.8], [W - 24.8, W - 11]] as Pt[]) {
    k.box('front', [a, 61, b, BODY - 2], -8.4, -7, m.shell);
    for (const v of [90, 366, 440]) k.box('front', [(a + b) / 2 - 4.4, v, (a + b) / 2 + 4.4, v + 25], -7, -3.5, m.dark);
  }

  // The hood over the card's slots.
  both([25, 61, SLOTS], [104, 61, SLOTS], [104, 88, SLOTS], [25, 88, SLOTS], m.inner);
  both([104, 61, SLOTS], [104, 61, TRAY], [104, 98.5, TRAY], [104, 98.5, SLOTS], m.inner);
  for (const x of [57.5, 77.8, 98.1]) {
    k.disc('front', x, 93.5, 4.4, -SLOTS + 1, -SLOTS + 13, m.dark, 4.2);
    k.box('front', [x - 3, 93.1, x + 3, 93.9], -SLOTS + 13, -SLOTS + 13.2, m.metal);
    k.box('front', [x - 16, 87.5, x + 2, 98.5], -SLOTS, -SLOTS + 1.2, trim);
  }

  // The bracket for fans or a radiator on the right: a plate with two round openings run together.
  const [cu, r] = [99, 66];
  const arc = (cy: number, a: number, b: number): Pt[] => Array.from({ length: 13 }, (_, i) => a + ((b - a) * i) / 12).map((t) => [cu + r * Math.cos(t), cy + r * Math.sin(t)]);
  const q = 0.82;
  const eight: Pt[] = [...arc(149, -Math.PI / 2, q), ...arc(300, -q, Math.PI / 2), ...arc(300, Math.PI / 2, Math.PI + q), ...arc(149, Math.PI - q, (Math.PI * 3) / 2)];
  const slits = [40, 158].flatMap((u) => [[76, 104], [207, 242], [346, 372]].map(([a, b]): Hole => ({ r: [u - 2.4, a!, u + 2.4, b!], rad: 2.4 })));
  k.plate('far', [31, 64, 167, 379], -10.4, -9, m.inner, [{ pts: eight }, ...slits], 4);
  // Two plates for drives below it, each with a way through for the cables.
  for (const [a, b] of [[46, 119], [122.5, 194]] as Pt[]) {
    k.plate('far', [a, 382, b, 496], -16, -14.6, m.inner, [{ r: [a + 20, 385, b - 9, 404], rad: 1.5 }], 2);
    screw(k, 'far', a + 10, 393, -14.6, 3.4);
    for (const u of [a + 5, b - 5]) for (const v of [420, 487]) k.disc('far', u, v, 1.8, -14.6, -14.5, m.dark);
  }

  // The cover over the power supply, across the whole width: a slope with the name, and slots in its folded ends.
  const [[f0, v0], [f1, v1]] = SLOPE;
  const slope = face(k, [[26, v0, f0], [275, v0, f0], [275, v1, f1], [26, v1, f1]]);
  k.plate(slope.f, slope.pts, -1.4, 0, m.inner);
  badge(k, slope.f, 124.5, slope.pts[2]![1] * 0.42, 0.1, sk.logo ?? '#d9dbde');
  k.box('front', [26, v1, 275, 426], -f1 - 1.4, -f1, m.inner);
  k.box('front', [24.8, 425, 275.2, SILL + 3], -10, -8.6, m.inner);
  for (const f of ['side', 'far'] as const) {
    const at = (a: number) => (f === 'side' ? D - a : a);
    const win = (a: number, b: number): Hole => ({ r: [Math.min(at(a), at(b)), 387, Math.max(at(a), at(b)), 408], rad: 2 });
    k.plate(f, [[at(f0), v0], [at(TRAY - 1), v0], [at(TRAY - 1), 402], [at(TRAY - 11), 414], [at(f0 - 1), 414], [at(f1), v1]], -26.4, -25, m.inner, [win(65, 110), win(142, 187)]);
  }
  const box = (x0: number, x1: number, a: number, b: number): Rect => [D - b, W - x1, D - a, W - x0];
  const grille = box(112, 264, f0 + 16, TRAY - 28);
  k.plate('top', box(103, 275, f0, TRAY - 1), -LID - 1.4, -LID, m.inner, [{ r: grille, rad: 4 }]);
  k.mesh('top', grille, -LID - 0.7, { k: 'hex', p: 11.7, open: 0.74 }, [], 4, m.inner);
  // Its left part comes out for a card longer than the space above it, and the arm that holds the card with it.
  if (!o.card || o.card <= CARD) {
    k.plate('top', box(26, 102, f0, TRAY - 1), -LID + 0.2, -LID + 1.6, m.inner, [], 2);
    k.box('front', [25, 351, 90, 362], -TRAY, -TRAY + 9, trim);
    k.box('front', [90, 347, 100.5, 374], -TRAY, -TRAY + 31, trim);
    k.disc('front', 107, 361, 6, -TRAY, -TRAY + 14, m.dark);
  }

  if (!o.fans('back')) drivePlate(k, [58, 123, 243, 236], D - TRAY - 8);
  psuFrame(k, PSU, BODY, trim);
};

const tower = (sk: TowerSkin): CaseStyle => ({
  front1: BODY - 2,
  inner: sk.inner,
  back: {
    bare: 1,
    slots: 3,
    slotW: 102,
    vent: { k: 'hex', p: 11.7 },
    covers: { k: 'slot', p: 9, q: 22, open: 0.4 },
    coverMat: 'inner',
    mat: 'inner',
    outline: [[D - TRAY, W - 104], [D - SLOTS, W - 104], [D - SLOTS, W - 25], [D - TRAY, W - 25]],
  },
  front: frontPanel(sk),
  top: cap(sk, { x: [[52.7, 139], [157, 245]], y: 22.6 }, { k: 'round', p: 7.6, open: 0.56 }),
  bottom: under(sk),
  sides: walls(sk),
  inside: insides(sk),
  tray: { outline: ([[25, 62], [275, 62], [275, 411], [25, 411]] as Pt[]).map((p) => pt(W, p)), areas: [] },
});

export const TOWER_200: CaseStyle = {
  ...tower(dark),
  versions: {
    Snow: tower({ ...snow, band: '#eceded', rubber: 'black' }),
    'Bubble Pink': tower({ inner: '#9cc4ea', band: PRINT, logo: '#e6e7ea', button: '#17181b' }),
  },
};

/** Single hexagons punched in the tray, 14 mm across. */
const hexes = (v: number, us: number[]): Hole[] => us.map((u) => ({ pts: Array.from({ length: 6 }, (_, i) => pt(W, [u + 6.6 * Math.sin((i * Math.PI) / 3), v + 6.6 * Math.cos((i * Math.PI) / 3)])) }));

export const TOWER_200_TRAY: TrayDetails = {
  open: [
    { r: turn(W, [53, 118, 250, 259.5]), rad: 5 },
    { r: turn(W, [27, 133, 38.5, 169.5]), rad: 2 },
    { r: turn(W, [261, 135, 273, 176.5]), rad: 2 },
    { r: turn(W, [106, 279, 257, 313]), rad: 10, rim: 7, slit: 'grid' },
    { r: turn(W, [111, 348, 252, 372]), rad: 4 },
  ],
  cuts: [
    ...hexes(275.5, [34, 49.5, 264.5]),
    ...hexes(289.5, [58, 74.5, 91]),
    ...hexes(304, [49.5, 66, 82.5, 264.5]),
    ...hexes(318, [41.5, 58, 74.5, 91]),
    ...hexes(332.5, [33.5, 49.5, 66, 82.5, 115.5, 132, 149, 165, 181.5, 198.5, 214.5, 231, 264.5]),
    ...hexes(346.5, [41.5, 58, 74.5]),
    ...hexes(361, [264.5]),
  ],
  tiesU: ([[48.5, 206], [48.5, 252], [263.5, 206], [263.5, 252]] as Pt[]).map((p) => [...pt(W, p), 16] as [number, number, number]),
  tiesV: [[...pt(W, [76, 266]), 14] as [number, number, number]],
  holes: ([[58, 107.5], [48.5, 111], [28.5, 266], [94.5, 338.5], [252, 338.5]] as Pt[]).map((p) => [...pt(W, p), 1.8] as [number, number, number]),
};
