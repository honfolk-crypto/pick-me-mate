/**
 * Thermaltake's The Tower 100: the smallest Tower. Glass in front and on the front half of both sides, slotted steel behind it,
 * the Mini-ITX board on its end facing the front with its ports up, and the power supply on the floor. The maker's manual
 * is no longer online, so this is measured from straight-on pictures of the front, side and back, scaled by the case's known
 * size and by the board's screw points; see docs/CASE_LOOKS.md. Sizes in mm as in caseTower200.ts, whose cap it shares:
 * across from the left, down from the top, and f back from the front.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import type { CaseStyle, Draw } from './caseStyle';
import { badge, dark, drivePlate, mats, PRINT, psuFrame, pt, rearFilter, rowWidth, screw, slotField, snow, turn, type Pt, type TowerSkin } from './caseTower';
import { CAP, cap, face } from './caseTower200';

const [W, D] = [266, 266];
/** The glass's lower edge, the body's lower edge and the desk. */
const [SILL, BODY, DESK] = [365, 436.5, 463];
/** The motherboard tray's face, the bracket of the card's slots, and the box over the board's ports, from the front. */
const [TRAY, SLOTS, HOOD] = [218, 103, 168];
/** The cover over the power supply: its top, and where its slope starts and ends [from the front, down]. */
const [LID, SLOPE] = [319, [[42, 319], [24, 354]] as [Pt, Pt]];
const PSU: Rect = [42, 345, 184, 420];
/** The longest card that leaves the cover whole. */
const CARD = 215;
/** Slots: 12.4 mm long every 15, or a little longer in the tall fields. */
const SMALL = { len: 12.4, pitch: 15, row: 5.5, h: 1.6 };
const TALL = { len: 13, pitch: 16, row: 5.46, h: 1.6 };
/** Where the fan under the roof sits: its middle, across and from the front. */
const FAN: Pt = [172, 95];

const under = (sk: TowerSkin, feet: 'shell' | 'dark'): Draw => (k) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  // A slotted floor, and a filter that slides out to the back.
  const o: Rect = [16, 34, D - 28, W - 34];
  k.plate('bottom', [1, 1, D - 1, W - 1], -2, 0, m.inner, [{ r: o, rad: 4 }]);
  k.mesh('bottom', o, -1, { k: 'brick', p: 15, q: 11, open: 0.5 }, [], 4, m.inner);
  const [a, b, c, d]: Rect = [6, 42, D - 40, W - 42];
  const rib = 3;
  const cells: Hole[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const [w, h] = [(c - a - rib) / 4, (d - b - rib) / 3];
    cells.push({ r: [a + rib + i * w, b + rib + j * h, a + (i + 1) * w, b + (j + 1) * h], rad: 1.5 });
  }
  k.plate('bottom', [a, b, c, d], 0, 3.5, trim, cells, 3);
  k.mesh('bottom', [a + 2, b + 2, c - 2, d - 2], 1.5, { k: 'square', p: 1.5, open: 0.5 }, [], 0, trim);
  // Its grip hangs out at the back.
  const grip: Pt[] = [[90, 0], [142, 0], [142, 3], [136, 5], [130, 13], [102, 13], [96, 5], [90, 3]];
  k.plate('back', grip.map(([u, v]): Pt => [u, BODY + v]), -5, 1, trim, [{ pts: [[101, BODY + 3], [131, BODY + 3], [127, BODY + 10], [105, BODY + 10]] }]);
  // A thumbscrew holds each of the three slotted panels from below.
  for (const [x, z] of [[D - 17, W / 2], [D - 133, 17], [D - 133, W - 17]] as Pt[]) k.disc('bottom', x, z, 3.6, 0, 7, m.dark, 3.4);
  const h = DESK - BODY;
  for (const x of [8, D - 42]) for (const z of [8.5, W - 32.5]) {
    const out = (n: number): Pt[] => [[x + n, z + n * 0.8], [x + 34 - n, z + n * 0.8], [x + 34 - n, z + 24 - n * 0.8], [x + n, z + 24 - n * 0.8]];
    k.loft('bottom', out(0), out(3), 0, h - 1.5, m[feet]);
    k.plate('bottom', out(4), h - 1.5, h, m.rubber);
  }
};

/** A slotted panel at the foot of the front or a side, nine rows of short slots, with a fine filter behind them. */
const foot = (k: CaseKit, f: 'front' | 'side' | 'far', a: number, b: number, mid: number, trim: THREE.Material) => {
  const { m } = k;
  const y = 379;
  const [s0, s1] = [y - 4, y + 8 * SMALL.row + 4];
  k.plate(f, [a, SILL + 0.4, b, s0], -1.5, 0, m.shell);
  k.plate(f, [a, s1, b, BODY], -1.5, 0, m.shell);
  k.slotted(f, [a, s0, b, s1], 0, m.shell, slotField(mid - rowWidth(15, SMALL) / 2, y, 15, 9, SMALL));
  k.mesh(f, [a + 6, s0, b - 6, s1], -4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, trim);
};

const pane = (k: CaseKit, f: 'front' | 'side' | 'far', r: Rect, view: Rect, band: string | undefined) => {
  k.plate(f, r, -4, 0, k.m.glass);
  k.plate(f, r, -4.6, -4.2, k.paint(band ?? PRINT, { roughness: 0.25 }), [{ r: view }]);
};

const frontPanel = (sk: TowerSkin): Draw => (k, _L, { open }) => {
  for (const [a, b] of [[0, 10.4], [W - 10.4, W]] as Pt[]) k.plate('front', [a, CAP, b, BODY], -1.5, 0, k.m.shell);
  foot(k, 'front', 11, W - 11, W / 2, mats(k, sk).trim);
  if (!open) pane(k, 'front', [11, CAP + 0.6, W - 11, SILL - 0.6], [22, 58, W - 22, 351], sk.band);
};

const walls = (sk: TowerSkin): Draw => (k, _L, { open }) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  for (const f of ['side', 'far'] as const) {
    // Distances from the front as places on this side.
    const at = (a: number) => (f === 'side' ? D - a : a);
    const r = (a: number, b: number, v0: number, v1: number): Rect => [Math.min(at(a), at(b)), v0, Math.max(at(a), at(b)), v1];
    for (const [a, b] of [[0, 10.3], [D - 9.8, D]] as Pt[]) k.plate(f, r(a, b, CAP, BODY), -1.5, 0, m.shell);
    foot(k, f, 10.8, D - 10.8, at(133.6), trim);
    if (open && f === 'side') continue;
    // One panel: glass in its front half, a field of slots behind.
    const [y, rows] = [58.4, 55];
    const [s0, s1] = [y - 4, y + (rows - 1) * TALL.row + 4];
    k.plate(f, r(141.6, 255.6, CAP + 0.5, s0), -1.5, 0, m.shell);
    k.plate(f, r(141.6, 255.6, s1, SILL - 0.4), -1.5, 0, m.shell);
    k.slotted(f, r(141.6, 255.6, s0, s1), 0, m.shell, slotField(at(198.4) - rowWidth(6, TALL) / 2, y, 6, rows, TALL));
    k.mesh(f, r(148, 249, s0, s1), -4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, trim);
    pane(k, f, r(10.8, 141.2, CAP + 0.6, SILL - 0.6), r(22, 130.8, 62, 353.5), sk.band);
  }
  for (const [a, b] of [[0, 9.2], [W - 9.2, W]] as Pt[]) k.plate('back', [a, CAP, b, BODY], -1.5, 0, m.shell);
  // The rear panel lifts off over the power supply, so it is open down to its lower edge there.
  const w: Rect = [52.7, 107, 213.3, 268];
  k.plate('back', [[9.8, CAP], [W - 9.8, CAP], [W - 9.8, BODY], [189, BODY], [189, 339], [37, 339], [37, BODY], [9.8, BODY]], -1.5, 0, m.shell, [{ r: w, rad: 3 }]);
  rearFilter(k, w, trim);
  for (const u of [14.5, W - 14.5]) for (const v of [107, 379]) {
    k.disc('back', u, v, 4.3, 0, 6, m.dark, 4.1);
    k.box('back', [u - 2.4, v - 0.4, u + 2.4, v + 0.4], 6, 6.1, m.metal);
  }
};

const insides = (sk: TowerSkin): Draw => (k, _L, o) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  const both = (p: [number, number, number][], mt: THREE.Material) => {
    const q = p.map(([x, v, f]) => [D - f, v, W - x] as [number, number, number]);
    k.quad([q[0]!, q[1]!, q[2]!, q[3]!], mt);
    k.quad([q[0]!, q[1]!, q[2]!, q[3]!], mt, true);
  };
  // The plate under the cap: the fan stands on it, over a round opening with slots for the screws of both sizes.
  const [cx, cz] = [D - FAN[1], W - FAN[0]];
  const slits = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]): Hole => {
    const [p, q, t] = [51.5, 63.3, 1.6];
    return { pts: [[cx + a! * p - t * a!, cz + b! * p + t * b!], [cx + a! * q - t * a!, cz + b! * q + t * b!], [cx + a! * q + t * a!, cz + b! * q - t * b!], [cx + a! * p + t * a!, cz + b! * p - t * b!]] };
  });
  k.plate('top', [9, 9, D - 9, W - 9], -CAP - 1.4, -CAP - 0.4, m.inner, [
    { c: [cx, cz], rad: 58 }, ...slits,
    { r: [52, 30, 100, W - 92], rad: 5 }, { r: [52, W - 88, 160, W - 24], rad: 5 },
    { r: [14, 60, 32, 108], rad: 3 }, { r: [14, 150, 32, 200], rad: 3 },
  ]);
  for (const f of ['front', 'side', 'far', 'back'] as const) {
    k.box(f, [9, CAP + 1, 257, 60], -7, -5.6, m.inner);
    for (const u of [17, 26, 240, 249]) screw(k, f, u, 53.5, -5.6, 2.4);
    // The floor's rim, with the same pairs of screws, and the four posts between them.
    k.box(f, [9, BODY - 14, 257, BODY - 1], -7, -5.6, m.inner);
    if (f === 'back') continue;
    for (const [a, b] of [[9.5, 22], [244, 256.5]] as Pt[]) {
      k.box(f, [a, 60, b, BODY - 14], -8.4, -7, m.inner);
      for (const v of [88, 176, 262, 350]) k.disc(f, (a + b) / 2, v, 1.7, -7, -6.9, m.dark);
      for (const v of [130, 322]) k.box(f, [(a + b) / 2 - 3, v, (a + b) / 2 + 3, v + 20], -7, -6.9, m.dark);
    }
  }

  // The box over the card's slots, and beside it the one over the board's ports, open for their cables.
  both([[20, 50, SLOTS], [85, 50, SLOTS], [85, 86, SLOTS], [20, 86, SLOTS]], m.inner);
  both([[85, 50, SLOTS], [85, 50, TRAY], [85, 101, TRAY], [85, 101, SLOTS]], m.inner);
  k.plate('front', [85, 50, 242, 101], -HOOD - 1.2, -HOOD, m.inner, [{ pts: [[86, 61], [142, 61], [142, 86], [138, 93], [131, 97], [86, 97]] }]);
  both([[242, 50, HOOD], [242, 50, TRAY], [242, 101, TRAY], [242, 101, HOOD]], m.inner);
  for (const x of [53.3, 73.6]) {
    k.disc('front', x, 91.5, 4.4, -SLOTS + 1, -SLOTS + 13, m.dark, 4.2);
    k.box('front', [x - 3, 91.1, x + 3, 91.9], -SLOTS + 13, -SLOTS + 13.2, m.metal);
    k.box('front', [x - 14, 86, x + 2, 98], -SLOTS, -SLOTS + 1.2, trim);
  }

  // Two plates for drives stand on the right, each with a pointed opening to hang it by.
  for (const a of [33, 108]) {
    const b = a + 73.5;
    const key: Hole = { pts: [[a + 20, 314.5], [a + 53.5, 314.5], [a + 53.5, 334], [a + 43, 349], [a + 36.7, 352], [a + 30.5, 349], [a + 20, 334]] };
    k.plate('far', [a, 297, b, 432], -18, -16.6, m.inner, [key, { r: [a + 24, 396, b - 20, 424], rad: 1 }], 2);
    k.box('far', [a + 34, 314, a + 39.5, 316.5], -16.6, -16.2, m.dark);
    for (const u of [a + 5, b - 5]) for (const v of [308, 387]) screw(k, 'far', u, v, -16.6, 2.8);
    k.disc('far', b - 7, 424, 1.8, -16.6, -16.5, m.dark);
  }

  // The cover over the power supply: a slope with the name, a folded lip under it, and a slotted top.
  const [[f0, v0], [f1, v1]] = SLOPE;
  const slope = face(k, [[26.5, v0, f0], [240, v0, f0], [243, v1, f1], [23.5, v1, f1]]);
  k.plate(slope.f, slope.pts, -1.4, 0, m.inner);
  badge(k, slope.f, 106.5, slope.pts[2]![1] * 0.42, 0.1, sk.logo ?? '#d9dbde');
  k.box('front', [23.5, v1, 243, v1 + 9], -f1 - 1.4, -f1, m.inner);
  for (const x of [15.7, W - 15.7]) screw(k, 'front', x, 362, -7, 2.8);
  const box = (x0: number, x1: number, a: number, b: number): Rect => [D - b, W - x1, D - a, W - x0];
  const grille = box(90, 226, f0 + 14, TRAY - 26);
  k.plate('top', box(79, 240, f0, TRAY - 1), -LID - 1.4, -LID, m.inner, [{ r: grille, rad: 4 }]);
  k.mesh('top', grille, -LID - 0.7, { k: 'brick', p: 13, q: 11, open: 0.55 }, [], 4, m.inner);
  // Its left part comes out for a card longer than the space above it.
  if (!o.card || o.card <= CARD) {
    const lid = box(26.5, 78, f0, TRAY - 1);
    k.plate('top', lid, -LID + 0.2, -LID + 1.6, m.inner, [{ r: [lid[2] - 5, lid[1] + 18, lid[2] - 1, lid[3] - 20], rad: 1 }], 2);
  }

  // The honeycomb plate behind the board, with two solid patches for screws.
  const z = D - TRAY - 8;
  drivePlate(k, [25, 122, 225, 260], z);
  const patch = (pts: Pt[]) => k.plate('back', pts.map(([x, v]): Pt => [W - x + 4, v]), -z, 1.6 - z, m.inner);
  patch([[148.5, 177], [148.5, 184], [130, 200], [111.5, 184], [111.5, 177], [122, 177], [130, 183], [138, 177]]);
  patch([[139, 227], [148.5, 253], [111.5, 253], [121, 227]]);
  for (const x of [125.5, 134.5]) for (const v of [188.5, 232.5]) k.disc('back', W - x + 4, v, 1.8, 1.6 - z, 1.7 - z, m.dark);
  psuFrame(k, PSU, BODY, m.inner);
};

const tower = (sk: TowerSkin, feet: 'shell' | 'dark'): CaseStyle => ({
  front1: BODY - 2,
  inner: sk.inner,
  back: {
    bare: 1,
    slots: 2,
    slotW: 102,
    vent: { k: 'hex', p: 11.7 },
    covers: { k: 'slot', p: 9, q: 22, open: 0.4 },
    coverMat: 'inner',
    mat: 'inner',
    outline: [[D - TRAY, W - 85], [D - SLOTS, W - 85], [D - SLOTS, W - 20], [D - TRAY, W - 20]],
  },
  front: frontPanel(sk),
  top: cap(sk, { x: [[54.3, 124.5], [140, 210.3]], y: 24.8 }, { k: 'brick', p: 11, q: 11, open: 0.5 }),
  bottom: under(sk, feet),
  sides: walls(sk),
  inside: insides(sk),
  tray: { outline: ([[8, 50], [257, 50], [257, 322], [8, 322]] as Pt[]).map((p) => pt(W, p)), areas: [] },
});

export const TOWER_100: CaseStyle = {
  ...tower(dark, 'dark'),
  versions: { Snow: tower({ ...snow, trim: undefined, button: '#eceded', band: '#eceded', rubber: 'black' }, 'shell') },
};

export const TOWER_100_TRAY: TrayDetails = {
  open: [
    { r: turn(W, [25, 122, 225, 260]), rad: 5 },
    { r: turn(W, [235, 138.5, 252, 178]), rad: 2 },
    { r: turn(W, [77, 57, 114, 81]), rad: 3 },
    { r: turn(W, [73, 271, 223, 304]), rad: 12, rim: 6, slit: 'grid' },
  ],
  tiesU: ([[13, 119], [13, 207.5], [13, 297.5], [246.5, 119], [246.5, 207.5], [246.5, 297.5]] as Pt[]).map((p) => [...pt(W, p), 13] as [number, number, number]),
  tiesV: ([[53, 267], [49.5, 309.5]] as Pt[]).map((p) => [...pt(W, p), 13] as [number, number, number]),
  holes: ([[28, 109], [224, 109], [88, 312], [228, 312]] as Pt[]).map((p) => [...pt(W, p), 1.8] as [number, number, number]),
};
