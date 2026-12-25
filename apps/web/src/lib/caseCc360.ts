/**
 * DeepCool's CC360 ARGB: a small Micro-ATX tower whose steel front, solid in the middle and perforated at both sides,
 * stands in a deep plastic frame that dips in the middle. Read off the drawings in DeepCool's manual (their motherboard
 * holes are at the standard spacing) and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes
 * in mm. The body behind the front is the CH360's too (caseCh360.ts), and is read off that manual, which is drawn in lines.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import { sign } from './caseCh160';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseOptions, CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the back plate stands: the card slots' cover sticks out behind it. */
export const BACK = 13;
/** Where the steel ends and the plastic front starts, and the lower edge of the body, over the feet. */
export const FRONT = 394;
export const BASE = 409.5;

const SQUARE: Pattern = { k: 'square', p: 5.55, open: 0.6 };
export const TEAL = '#35d0c5';

export const CC360_TRAY: TrayDetails = {
  open: [
    { r: [48.8, 33.4, 87.1, 55.3], rad: 5.5 },
    { r: [188, 33.4, 227.4, 55.3], rad: 5.5 },
    // Behind the processor.
    { r: [47.7, 72.9, 227.4, 216.4], rad: 6 },
    { r: [260.8, 72.9, 286.6, 163.8], rad: 6 },
    { r: [260.8, 209.3, 286.6, 299.7], rad: 6 },
  ],
  tiesU: [[272.3, 47, 15]],
  // The rubber rings drives are hung in: two places at the front, one under the board.
  screws: [308, 369.3].flatMap((x) => [84.9, 161.1, 212.6, 289.3].map((y): Pt => [x, y])).concat([60.8, 137.2].flatMap((x) => [237.3, 299.2].map((y): Pt => [x, y]))),
  holes: [[32.9, 44.4, 2.4], [32.9, 298.6, 2.4], [369.3, 59.7, 2.4], [138.6, 44.4, 1.9], [163.8, 44.4, 1.9]],
  taps: [44.9, 154.5, 253.7, 363.8].map((x): Pt => [x, 305.2]),
  etch: [['ITX', 80, 248, 5.2], ['I', 117.5, 248, 5.2], ['MICROATX', 96.5, 263, 5.2], ['M', 123, 263, 5.2]],
};

/** A flat round-headed screw. */
export const screw = (k: CaseKit, f: Face, u: number, v: number, d: number, r = 2.8, m = k.m.dark) => {
  k.disc(f, u, v, r, d, d + 0.7, m, r - 0.5);
  for (const [a, b] of [[r * 0.55, 0.35], [0.35, r * 0.55]] as Pt[]) k.box(f, [u - a, v - b, u + a, v + b], d + 0.7, d + 0.75, m === k.m.dark ? k.m.metal : k.m.dark);
};
/** A rivet in the case's own colour. */
const rivet = (k: CaseKit, f: Face, u: number, v: number, d = 0, r = 3) => k.disc(f, u, v, r, d, d + 0.6, k.m.shell, r - 0.8);

/** The body's front steel: an opening for the fans, two rows of slots at each side of it, and cable holes. */
export function fanPlate(k: CaseKit) {
  const { W, D, m } = k;
  const plate = FRONT - D;
  const rows: Pt[] = [[25, 64.5], [69.5, 108.9], [116.9, 158.4], [161.4, 200.9], [208.9, 248.4], [253.4, 292.8], [300.8, 340.3], [345.3, 398.8]];
  const slots = [44.9, 54.9, 159.9, 169.9].flatMap((u) => rows.map(([p, q]): Hole => ({ r: [u - 2.5, p, u + 2.5, q], rad: 2.5 })));
  const side = [17.4, 197.3].flatMap((u) => ([[25, 5], [50, 3.8], [204.9, 5], [229.9, 3.8], [359.8, 3.8], [384.8, 5]] as Pt[]).map(([v, r]): Hole => ({ c: [u, v], rad: r })));
  k.plate('front', [4, 1, W - 4, BASE - 1], plate - 1.4, plate, m.inner, [
    { r: [62.4, 25, 152.4, 394.8], rad: 4 }, ...slots, ...side,
    { r: [192.1, 109.9, 205, 139.9], rad: 4 }, { r: [192.1, 254.9, 205, 284.9], rad: 4 },
    ...[57.4, 157.4].map((u): Hole => ({ r: [u - 5, 13.5, u + 5, 16.5], rad: 1.5 })), ...[37.5, 177.3].map((u): Hole => ({ c: [u, 15], rad: 1.7 })),
  ]);
  for (const [u, v] of [[32.4, 6], [107.4, 6], [182.4, 6], [23.9, 334.3]] as Pt[]) rivet(k, 'front', u, v, plate);
  for (const v of [72.3, 172.3, 297.2]) rivet(k, 'front', 193.9, v, plate);
}

/** The steel under the top's mesh: square holes, and slots 105 mm apart for 120 mm fans and 125 mm apart for 140 mm ones. */
export function topSteel(k: CaseKit) {
  const { W, m } = k;
  const slots: Hole[] = [177.5, 72.6, 52.6].flatMap((z) => ([[61, 105.6], [180.6, 225.4], [301.2, 345.6]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.8, b, z + 2.8], rad: 2.8 })));
  const field: Rect = [31, 35.6, 375, 195.6];
  k.plate('top', [BACK + 2, 4, FRONT - 2, W - 8], -7.4, -6, m.inner, [{ r: field, rad: 4 }]);
  k.mesh('top', field, -6.7, { k: 'square', p: 8.03, open: 0.62 }, slots, 4, m.inner);
  for (const h of slots) if ('r' in h) k.plate('top', [h.r[0] - 2.8, h.r[1] - 2.8, h.r[2] + 2.8, h.r[3] + 2.8], -7.5, -5.9, m.inner, [h], 5.6);
}

/** The steel round the body's open side, behind the side panel. */
export function sideFrame(k: CaseKit) {
  const { m } = k;
  const d = -5.2;
  const pill = (x0: number, x1: number): Hole => ({ r: [x0, 5, x1, 13.7], rad: 4.3 });
  k.plate('side', [BACK, 0.6, FRONT, BASE - 0.6], d - 1.4, d, m.inner, [{ r: [30.2, 19.7, 377.6, 388.5] }, pill(100.3, 128.8), pill(280, 308.5), ...[34.5, 374.2].flatMap((x) => [13.7, 395].map((y): Hole => ({ c: [x, y], rad: 2 })))]);
  for (const x of [25.2, 383]) for (const y of [11.5, 396.7]) (k.disc('side', x, y, 4.8, d, d + 0.6, m.inner), k.disc('side', x, y, 2.2, d + 0.6, d + 0.7, m.dark));
}

/** What is behind and inside the body: the far panel's folded edge, what is pressed into the back, the drive cage. */
export function insides(k: CaseKit, o: CaseOptions, cage: THREE.Material) {
  const { W, D, m } = k;
  // The far panel's folded edge, its grip and its two thumbscrews.
  k.plate('back', [0, 0.6, 13.8, BASE - 0.6], 0, 1.4, m.shell);
  k.plate('back', [[4.6, 165], [13.8, 171], [13.8, 240], [4.6, 245.7]], 1.4, 5.4, m.shell);
  for (const v of [45.1, 365.4]) screw(k, 'back', 11, v, 1.4, 4.6);
  // The cover over the slots' screws, and the plate that slides over behind it.
  k.box('back', [144, 213.5, 160.1, 304.6], 11.6, BACK, m.shell);
  k.box('back', [158.7, 213.5, 160.1, 304.6], 0, 11.6, m.shell);
  k.box('back', [139.6, 218, 144, 301], 5.4, 6.8, m.shell);
  k.box('back', [142.6, 213.5, 144, 304.6], 5.4, 11.6, m.shell);
  for (const v of [213.5, 303.2]) k.box('back', [144, v, 160.1, v + 1.4], 0, 11.6, m.shell);
  screw(k, 'back', 170, 250.8, 0.8, 4.4);
  // Lines pressed into the plate.
  const edge = k.paint(k.shade(-0.3));
  const line = (q: Rect, rad = 3) => k.plate('back', q, 0, 0.12, edge, [{ r: [q[0] + 0.7, q[1] + 0.7, q[2] - 0.7, q[3] - 0.7], rad: rad - 0.4 }], rad);
  line([165, 217.2, 191.3, 299.6]);
  line([28.8, 55.6, 78.9, 219.4], 2);
  for (let i = 0; i < 4; i++) line([28.8, 220.4 + i * 20.32, 139.2, 238.6 + i * 20.32], 2.4);
  const strokes: Rect[] = [[24.6, 21.2, 191.4, 21.9], [24.6, 21.2, 25.3, 311.8], [24.6, 311.2, 139.6, 311.8], [139, 293.4, 139.6, 311.8], [190.8, 21.2, 191.4, 56.6], [82.2, 55.9, 191.4, 56.6], [82.2, 56.6, 82.9, 202.8], [82.2, 202.2, 191.4, 202.8], [190.8, 202.8, 191.4, 209.2], [139, 208.6, 191.4, 209.2], [139, 209.2, 139.6, 218]];
  for (const q of strokes) k.box('back', q, 0, 0.12, edge);
  const vent: Pt[] = [[98.5, 60], [188.5, 60], [188.5, 96], [200.5, 96], [200.5, 162], [188.5, 162], [188.5, 198], [98.5, 198], [98.5, 162], [86.5, 162], [86.5, 96], [98.5, 96]];
  vent.forEach(([a, b], i) => {
    const [c, e] = vent[(i + 1) % vent.length]!;
    k.box('back', [Math.min(a, c) - 0.3, Math.min(b, e) - 0.3, Math.max(a, c) + 0.3, Math.max(b, e) + 0.3], 0, 0.12, edge);
  });
  for (const [u, v] of [[20.7, 29.5], [20.7, 167.5], [20.7, 305.6], [43.3, 315.7], [173.5, 315.7], [191.4, 390.7]] as Pt[]) rivet(k, 'back', u, v);
  if (o.fans('rear')) for (const u of [91, 196]) for (const v of [76.5, 181.5]) screw(k, 'back', u, v, 0, 3.8);
  for (let i = 0; i < 4; i++) screw(k, 'side', 8.5, 223 + i * 20.32, 146 - W, 3.2);
  // The cage for 3.5 inch drives, on the floor in front of the power supply.
  const [x0, x1, y0, z0, z1] = [212, 314, 352, 38, 186];
  k.plate('top', [x0, z0, x1, z1], -y0 - 1.2, -y0, cage, [{ r: [x0 + 27, z0 + 24, x1 - 27, z1 - 24], rad: 2 }, ...([[x0 + 8, 60], [x1 - 8, 60], [x0 + 8, 160], [x1 - 8, 160]] as Pt[]).map((c): Hole => ({ c, rad: 1.9 }))]);
  for (const x of [x0, x1 - 1.2]) k.box('side', [x, y0, x + 1.2, BASE - 3], z0 - W, z1 - W, cage);
  // The rest of the power supply's cover round the opening for a radiator: its slanted edge and side, and a lip at the front.
  const [y, end] = [308.5, 377];
  k.plate(k.lean(y, 13, y + 11, 8), [306, 0, end, 12.1], -1.5, 0, m.shell);
  k.box('side', [306, y + 11, end, BASE - 3], -9.5, -8, m.shell);
  k.box('top', [306, W - 19, end, W - 13], -y - 1.5, -y, m.shell);
  // The tray's folded lower edge, and what is screwed to its back.
  k.box('tray', [30, 306, 380, 307.4], -14, 0, m.inner);
  for (const v of [252, 268.6]) k.disc('tray', 330, v, 4, -9, -1.6, m.dark);
  for (const q of k.rails) if (q.zone === 'top' || q.zone === 'front') q.cut = 1;
}

/** Under the body: no drawing or picture shows it, so its holes are a guess. */
export function underside(k: CaseKit) {
  const { W, m } = k;
  const f: Rect = [40, 45, 188, 170];
  k.plate('bottom', [BACK, 0, FRONT, W - 5], -1.4, 0, m.shell, [
    { r: f, rad: 3 },
    ...([[238, 62], [238, 156], [300, 62], [300, 156]] as Pt[]).map(([x, z]): Hole => ({ r: [x - 9, z - 2.2, x + 9, z + 2.2], rad: 2.2 })),
  ]);
  k.mesh('bottom', f, -0.7, { k: 'square', p: 5.6, open: 0.5 }, [], 3);
  // The filter under the power supply slides out to the back.
  k.plate('bottom', [30, 38, 196, 177], 0, 2.4, m.dark, [{ r: [36, 44, 190, 171], rad: 2 }], 3);
  k.mesh('bottom', [36, 44, 190, 171], 1.4, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
  k.box('bottom', [111.5, 44, 114.5, 171], 1.4, 2.4, m.dark);
}

export const MATX_BACK: CaseStyle['back'] = {
  slots: 4,
  slotW: 105,
  vent: SQUARE,
  ventPts: [[101.8, 65.6], [185.2, 65.6], [185.2, 98.8], [196.4, 98.8], [196.4, 159.9], [185.2, 159.9], [185.2, 193.1], [101.8, 193.1], [101.8, 159.9], [90.6, 159.9], [90.6, 98.8], [101.8, 98.8]],
  ventScrews: [],
  covers: SQUARE,
  to: 210.5,
  cuts: [
    ...[91, 196].flatMap((u) => ([[64, 91], [167, 194]] as Pt[]).map(([a, b]): Hole => ({ r: [u - 2.5, a, u + 2.5, b], rad: 2.5 }))),
    { r: [174.5, 248.8, 189.5, 253], rad: 2 },
    ...[45.1, 365.4].map((v): Hole => ({ c: [205.2, v], rad: 2 })),
  ],
};
export const MATX_FEET: CaseStyle['feet'] = { len: 80, wid: 26.5, h: 21.5, front: 36, rear: 25.8, side: 12.5, slope: [7, 6.5], cap: 'shell' };
/** Its top is open ahead of here, for a radiator at the front, and only its side goes on. */
export const MATX_SHROUD_TO: [number, number] = [306, 377];
export const MATX_SHROUD: CaseStyle['shroud'] = {
  top: [
    { r: [48.8, 36, 118.3, 60], rad: 4 },
    { r: [158.7, 36, 228.2, 60], rad: 4 },
    { r: [45.6, 71, 285, 200], p: { k: 'square', p: 8, open: 0.52 } },
  ],
  side: [],
  bevel: [5, 11],
  edge: 8,
};

/** The front frame's rim, left half from the top middle round to the bottom middle: its outer and its inner edge. */
const OUTER: Pt[] = [[107.5, 8.6], [86, 8.6], [76, 7.6], [62, 3.6], [47, 1.4], [8, 1.4], [3.2, 2.8], [0.9, 7.5]];
const INNER: Pt[] = [[107.5, 12.8], [85, 12.8], [74.5, 11.6], [60.5, 7.4], [46.5, 5.2], [9, 5.2], [6, 6.2], [4.7, 9.5]];
/** Where the same points lie on the body's edge, 24 mm back, and where the dip starts, between the two. */
const BODY: Pt[] = [[107.5, 0], [86, 0], [76, 0], [62, 0], [47, 0], [8, 0], [0, 0], [0, 7.5]];
const all = (half: Pt[]): Pt[] => {
  const left = [...half, ...[...half].reverse().map(([u, v]): Pt => [u, BASE - v])];
  return [...left, ...[...left].reverse().slice(1, -1).map(([u, v]): Pt => [215 - u, v])];
};

/** The far panel's strip of holes, a dot pattern thinning out upwards: five rows of 61. */
const DOTS = [
  '1010101101011101011010101101011101011101011010101101011101011',
  '1101011011101011101101011011101011101011101101011011101011101',
  '1110111110111110101110111110111111111110111110111110111110111',
  '1101011111111111101101011111111111111111111101011111111111111',
  '1'.repeat(61),
];

export const DEEPCOOL_CC360: CaseStyle = {
  front1: FRONT - 2,
  accent: TEAL,
  back: MATX_BACK,
  feet: MATX_FEET,
  tray: {},
  shroud: MATX_SHROUD,
  shroudTo: MATX_SHROUD_TO,
  front(k, _L, o) {
    const { W, D, m } = k;
    // The plastic frame: from the steel's edge forward to its rim, dipping in the middle at the top and the bottom.
    const [body, outer, inner] = [all(BODY), all(OUTER), all(INNER)];
    const at = ([u, v]: Pt, d: number): [number, number, number] => [D + d, v, W - u];
    const mid = body.map(([u, v], i): Pt => [u + (outer[i]![0] - u) * 0.35, v + Math.sign(BASE / 2 - v) * 0.9]);
    const well = inner.map(([u, v]): Pt => [Math.min(W - 9.5, Math.max(9.5, u)), Math.min(BASE - 12.2, Math.max(12.2, v))]);
    body.forEach((_, i) => {
      const j = (i + 1) % body.length;
      const flat = body[i]![0] === body[j]![0] && Math.abs(body[i]![1] - body[j]![1]) > 100;
      if (flat) k.quad([at(body[i]!, -24), at(body[j]!, -24), at(outer[j]!, 0), at(outer[i]!, 0)], m.trim);
      else {
        k.quad([at(body[i]!, -24), at(body[j]!, -24), at(mid[j]!, -15.6), at(mid[i]!, -15.6)], m.trim);
        k.quad([at(mid[i]!, -15.6), at(mid[j]!, -15.6), at(outer[j]!, 0), at(outer[i]!, 0)], m.trim);
      }
      k.quad([at(inner[i]!, 0), at(inner[j]!, 0), at(well[j]!, -14), at(well[i]!, -14)], m.trim, true);
    });
    k.plate('front', outer, -0.6, 0, m.trim, [{ pts: inner }]);
    // The sheet of steel in it: flat in the middle, both sides turned back a little and full of square holes.
    const [top, low] = [14.8, BASE - 13.8];
    const [a, b, c] = [12, 60.6, 154.4];
    const [near, deep] = [D - 1.6, D - 9];
    k.plate('front', [b, top, c, low], near - D - 1.4, near - D, m.shell);
    const wing = Math.hypot(b - a, near - deep);
    const holes: Rect = [3.9, 20.3, wing - 3.2, 389.5];
    for (const [f, r] of [[k.corner([deep, a], [near, b]), holes], [k.corner([near, c], [deep, W - a]), [wing - holes[2], holes[1], wing - holes[0], holes[3]] as Rect]] as const) {
      k.plate(f, [0, top, wing, low], -1.4, 0, m.shell, [{ r }]);
      k.mesh(f, r, -0.7, { k: 'square', p: 6.03, open: 0.51 });
    }
    for (const u of [a, W - a - 1.4]) k.box('front', [u, top, u + 1.4, low], deep - D - 9, deep - D, m.shell);
    k.mesh('front', [14, 17, W - 14, BASE - 16], -17, { k: 'hex', p: 2.6, open: 0.5 }, [], 0, m.dark);
    // The name on the slanted face over the dip.
    const face = k.slope([D - 15.6, 0.9], [D, 8.6]);
    k.text(face, 'DEEPCOOL', 103.5, 8.6, 4, 0.1, { weight: 500, spacing: 0.04, color: o.white ? '#5b5e63' : '#d5d8dc' });
    sign(k, face, 122.4, 8.6, k.paint(TEAL), 7.4, 0.1);
    fanPlate(k);
  },
  top(k, _L, o) {
    const { W, m } = k;
    const f: Rect = [28.6, 31.7, 378.3, 197.6];
    k.plate('top', [BACK - 0.8, 0, FRONT, W - 0.4], -1.4, 0, m.shell, [{ r: f, rad: 9 }]);
    k.mesh('top', f, -0.8, { k: 'round', p: 3.1, open: 0.45 }, [], 9);
    topSteel(k);
    // The ports, along the far side.
    const at = 17.8;
    ports(k, 'top', 'u', at, [['usb', 299.8], ['jack', 322.5], ['usbY', 345.7]], 0);
    k.plate('top', [249, at - 0.9, 254.2, at + 0.9], 0, 0.15, m.dark, [], 0.9);
    const key = k.paint('#2b2c2f', { roughness: 0.6 });
    for (const x of [273.9, 371.2]) {
      k.plate('top', [x - 7.2, at - 7.2, x + 7.2, at + 7.2], 0, 0.2, m.metal, [], 1.6);
      k.plate('top', [x - 6.6, at - 6.6, x + 6.6, at + 6.6], 0.2, 0.9, key, [], 1.2);
    }
    const ink = o.white ? { color: '#6d7075' } : {};
    for (const [x, t] of [[263.6, 'LED'], [289.6, 'USB'], [314.6, 'MIC/AUDIO'], [335.6, 'USB'], [361, 'POWER']] as const) k.text('top', t, x, at, 2.3, 0.1, { turn: Math.PI / 2, weight: 500, ...ink });
  },
  bottom: underside,
  sides(k, _L, o) {
    const { D, m } = k;
    // Clear glass to its edges, held by a thumbscrew through a rubber ring at each corner.
    if (!o.open) {
      const pins: Pt[] = [33.1, 373.8].flatMap((x) => [14.3, 397.6].map((y): Pt => [x, y]));
      k.plate('side', [BACK + 1, 0.6, FRONT - 0.6, BASE - 0.4], -4, 0, m.glass, pins.map((c): Hole => ({ c, rad: 4.4 })), 1);
      for (const [x, y] of pins) (k.disc('side', x, y, 7, -4.6, -4, m.rubber), k.disc('side', x, y, 7.2, 0, 0.8, m.rubber), k.disc('side', x, y, 6.6, 0.8, 4.9, m.dark, 6.2));
    }
    sideFrame(k);
    // The far panel, folded over the back, with a strip of holes that thins out upwards.
    const e = D - FRONT;
    const [u0, v0, p] = [e + 24.2, 367.4, 5.52];
    const holes = DOTS.flatMap((row, i) => [...row].flatMap((c, j): Hole[] => (c === '1' ? [{ r: [u0 + j * p - 2.1, v0 + i * p - 2.1, u0 + j * p + 2.1, v0 + i * p + 2.1] }] : [])));
    const strip: Rect = [e + 20, v0 - 5, u0 + 60 * p + 5, v0 + 4 * p + 5];
    k.plate('far', [e, 0.4, D - BACK, BASE - 0.4], -1.4, 0, m.shell, [{ r: strip }]);
    k.slotted('far', strip, -0.1, m.shell, holes);
  },
  inside: (k, _L, o) => insides(k, o, k.m.dark),
};
