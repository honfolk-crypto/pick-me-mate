/**
 * Antec's Flux: a mid tower with a wooden frame round a folded mesh front, and a fan on its power supply cover blowing
 * up at the graphics card. Read off the scale drawings in Antec's manual (their motherboard holes are at the standard
 * spacing) and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the steel back stands, behind the thumbscrews and the hooks of the side panels, and where the front panel starts. */
const BACK = 12;
const FRONT = 462;
/** The lower edge of the body, over the feet, and the top of the skirt under the glass. */
const BASE = 480.5;
const SKIRT = 382;
/** Where the tray ends, at the front fans. */
const TRAY_END = 437;

const HOLES: Pattern = { k: 'dots', p: 6.52, open: 0.5 };
const FINE: Pattern = { k: 'round', p: 4.5, q: 4.6, open: 0.36 };
/** The two rubber grommets beside the board. */
const GROMMETS: { r: Rect; bars: number[] }[] = [
  { r: [301.5, 86.5, 349, 225], bars: [124.5, 145.5, 166.5, 187.5] },
  { r: [301.5, 257.5, 349, 337.5], bars: [289, 305.5] },
];

export const FLUX_TRAY: TrayDetails = {
  open: [
    { r: [66, 62, 118, 86], rad: 4 },
    { r: [144, 62, 189, 86], rad: 4 },
    { r: [200, 62, 250, 86], rad: 4 },
    // Behind the processor.
    { r: [54.5, 91, 232.5, 223], rad: 8 },
    { r: [255, 85, 282, 225.5], rad: 3 },
    { pts: [[258, 239], [279, 239], [282, 242], [282, 344], [279, 347], [258, 347], [255, 344], [255, 323], [252, 320], [205.5, 320], [202.5, 317], [202.5, 299], [205.5, 296], [252, 296], [255, 293], [255, 242]] },
    { r: [45.7, 296, 188.3, 320], rad: 3 },
    { r: [46.5, 358, 190, 377], rad: 3 },
    { pts: [[202, 356], [259, 356], [262, 359], [262, 362], [265, 365], [279, 365], [282, 368], [282, 377], [199, 377], [199, 359]] },
    { r: [46, 270.5, 64, 280], rad: 1 },
    ...GROMMETS.map(({ r }) => ({ r, rim: 6.5, slit: 'line' as const })),
  ],
  cuts: [{ r: [235, 117.5, 240, 128.5] }, { r: [235, 185.5, 240, 196.5] }, { r: [168, 232, 170, 241] }, { r: [168, 278, 170, 287] }],
  tiesV: [[38, 43, 20], [38, 205, 20], [38, 337, 20], [74, 337, 20], [210.5, 257, 20], [210.5, 337, 20], [246.5, 157, 20], [246.5, 257, 20], [246.5, 337, 20], [263.5, 51.5, 20]],
  screws: [[358, 103], [418, 103], [358, 215.5], [418, 215.5], [358, 327.5], [418, 327.5]],
  wells: [[61, 233]],
  taps: [[123, 32], [213, 32], [353, 75.8], [353, 234], [353, 364], [368, 103], [408.5, 103], [368, 215.5], [408.5, 215.5], [368, 327.5], [408.5, 327.5], [44, 157]],
  press: [[77.5, 228.5, 89, 291.5], [165.5, 228.5, 177, 291.5], [56, 225.5, 71, 244.5]],
};

/** A flat round-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 2.6) => {
  k.disc(f, u, v, r + 0.9, d, d + 0.15, k.paint(k.shade(-0.25)));
  k.disc(f, u, v, r, d + 0.15, d + 0.8, k.m.metal, r - 0.5);
  k.disc(f, u, v, 0.9, d + 0.8, d + 0.85, k.m.dark);
};

/**
 * A fold pressed into the front mesh: its heights at the mesh's edge on the glass side and on the far side, and where
 * along it it is deepest and where it has run out (0 = glass side, 1 = far side).
 */
export interface Fold {
  at: Pt;
  deep: number;
  gone: number;
}
/** The Flux's folds, top to bottom. */
const FOLDS: Fold[] = [
  { at: [115, 34], deep: 0.02, gone: 0.36 },
  { at: [197, 41], deep: 0.02, gone: 1.05 },
  { at: [344, 122], deep: 0.02, gone: 1.2 },
  { at: [424, 264], deep: 0.02, gone: 1.05 },
  { at: [455, 337], deep: 0.98, gone: 0.68 },
];

/** The mesh in the wooden frame: one sheet, its edges rolled back and the folds standing out of it. */
export function foldedMesh(k: CaseKit, [a, b, c, e]: Rect, folds: Fold[] = FOLDS) {
  const { W, D, m } = k;
  const cols = 26;
  const rows: { p: [number, number, number][]; at: Pt[] }[] = [];
  // Down each column: a few steps to each fold, then close ones over its steep side and out along its easy one.
  const STEEP = 5;
  const EASY = 34;
  const heights = (t: number): number[] => {
    const out = [b, b + 2.5, b + 7];
    let from = b + 7;
    const line = (f: Fold) => f.at[0] + (f.at[1] - f.at[0]) * t;
    folds.forEach((f, n) => {
      const v = Math.max(from + 0.6, line(f));
      const room = Math.max(1, (folds[n + 1] ? line(folds[n + 1]!) : e - 8) - v);
      const steep = Math.min(STEEP, room * 0.3);
      const easy = Math.min(EASY, (room - steep) * 0.9);
      out.push((from + v) / 2, v, v + steep, v + steep + easy * 0.35, v + steep + easy);
      from = v + steep + easy;
    });
    out.push(Math.max(from + 0.5, e - 7), Math.max(from + 1, e - 2.5), e);
    // The lowest fold runs out near the corner: no row may pass the edge.
    for (let i = out.length - 2, max = e; i >= 0; i--) {
      max -= 0.4;
      if (out[i]! > max) out[i] = max;
      else break;
    }
    return out;
  };
  for (let i = 0; i <= cols; i++) {
    // Close together at both ends, where the sheet rolls back.
    const s = i / cols;
    const t = s < 0.08 ? s * 0.55 : s > 0.92 ? 1 - (1 - s) * 0.55 : 0.044 + ((s - 0.08) / 0.84) * 0.912;
    const u = a + (c - a) * t;
    heights(t).forEach((v, j) => {
      const edge = Math.min(u - a, c - u, v - b, e - v);
      let h = -13 - 7 * Math.exp(-edge / 4);
      folds.forEach((f, n) => {
        const base = 3 + n * 5;
        const left = Math.min(1, Math.max(0, (f.gone - t) / (f.gone - f.deep)));
        const up = j === base + 2 ? 1 : j === base + 3 ? 0.55 : 0;
        h += 7.5 * up * Math.sqrt(left) * (1 - Math.exp(-edge / 6));
      });
      (rows[j] ??= { p: [], at: [] }).p.push([D + h, v, W - u]);
      rows[j]!.at.push([u, v]);
    });
  }
  k.skin(rows.map((r) => r.p), m.shell, { pat: { k: 'round', p: 3.5, q: 4, open: 0.4 }, at: rows.map((r) => r.at) });
}

export const ANTEC_FLUX: CaseStyle = {
  front1: FRONT,
  trayEnd: TRAY_END,
  back: {
    slots: 7,
    slotW: 104,
    vent: HOLES,
    ventPts: [[41.4, 23.8], [223, 23.8], [223, 57], [204.4, 57], [204.4, 96], [223, 96], [223, 180.4], [204.4, 180.4], [204.4, 220], [223, 220], [223, 369], [165.6, 369], [165.6, 220], [119.8, 220], [119.8, 180.4], [100.2, 180.4], [100.2, 96], [119.8, 96], [119.8, 56], [41.4, 56]],
    ventScrews: [],
    covers: { k: 'dots', p: 5, open: 0.5 },
    coverMat: 'shell',
    // The slots for 120 and 140 mm fans, on pads pressed into the plate.
    cuts: ([[96.8, 102.6], [107, 112.4], [212.2, 217.8], [222.6, 228]] as Pt[]).flatMap(([a, b]) => ([[73, 89.6], [186.4, 215.6]] as Pt[]).map(([c, d]): Hole => ({ r: [a, c, b, d], rad: 2.7 }))),
  },
  tray: {},
  shroud: {
    open: 1,
    top: [
      { r: [46, 60, 296, 222], pts: [[46, 60], [296, 60], [296, 222], [46, 222]], p: { k: 'dots', p: 6.5, open: 0.48 } },
      { r: [306, 60, 366, 222], p: { k: 'dots', p: 6.5, open: 0.48 }, rad: 2 },
      { r: [382, 60, 430, 222], p: { k: 'dots', p: 6.5, open: 0.48 }, rad: 2 },
    ],
    side: [],
    mat: 'inner',
  },
  // Its front end is a plate of its own, out for a radiator at the front.
  shroudTo: [TRAY_END, TRAY_END],
  front(k, _L, o) {
    const { W, D, m } = k;
    const at = (d: number) => d - D;
    // The plastic front: a thin edge round the wood, its sides drawn in a little towards the front.
    k.plate('front', [0, 0, W, BASE], at(FRONT + 0.4), at(464), m.shell, [{ r: [10, 10, W - 10, 470], rad: 2 }], 1.5);
    const rim: Pt[] = [[0, 0], [W, 0], [W, BASE], [0, BASE]];
    const n: Pt[] = [[2.6, 1.6], [W - 2.6, 1.6], [W - 2.6, BASE - 4], [2.6, BASE - 4]];
    const i: Pt[] = [[6, 6], [W - 6, 6], [W - 6, 474], [6, 474]];
    for (let j = 0; j < 4; j++) {
      const q = (j + 1) % 4;
      k.loft('front', [rim[j]!, rim[q]!, i[q]!, i[j]!], [n[j]!, n[q]!, i[q]!, i[j]!], at(464), 0, m.shell);
    }
    // The wood: four pieces, mitred, sloping in to the mesh, with a dark joint across each corner.
    const [w0, w1]: Pt[][] = [i, [[23, 23.5], [W - 23, 23.5], [W - 23, 459], [23, 459]]] as Pt[][];
    for (let j = 0; j < 4; j++) {
      const q = (j + 1) % 4;
      const gap = 0.5;
      const cut = (p: Pt, u: number, v: number): Pt => [p[0] + u * gap, p[1] + v * gap];
      const [du, dv] = [[1, 0], [0, 1], [-1, 0], [0, -1]][j] as Pt;
      k.loft('front', [cut(w0![j]!, du, dv), cut(w0![q]!, -du, -dv), cut(w1![q]!, -du, -dv), cut(w1![j]!, du, dv)], [cut(w0![j]!, du, dv), cut(w0![q]!, -du, -dv), cut(w1![q]!, -du, -dv), cut(w1![j]!, du, dv)], -14, -1, m.wood);
    }
    k.plate('front', [6, 6, W - 6, 474], -20, -14, m.dark, [{ r: [23, 23.5, W - 23, 459] }]);
    foldedMesh(k, [22.6, 23, W - 22.6, 459.5]);
    k.text('front', 'Antec', W - 13.4, 442, 7.4, -0.9, { turn: Math.PI / 2, weight: 500, spacing: 0.06, color: '#2a1c14' });
    // The steel the fans are screwed to, behind them, and the three windows in the wall beside them.
    const fans = [117, 243, 369];
    const slots = fans.flatMap((v) => [-52.5, 52.5].flatMap((u) => [-52, 52].map((y): Hole => ({ r: [124 + u - 2.4, v + y - 9, 124 + u + 2.4, v + y + 9], rad: 2.4 }))));
    k.plate('front', [5, 24, W - 5, 474], at(436.6), at(438), m.inner, o.rad === 'front' ? [{ r: [51, 28, 197, 470], rad: 4 }] : [...fans.map((v): Hole => ({ c: [124, v], rad: 58 })), ...slots]);
    const wall = k.corner([438, 36], [462, 36]);
    k.plate(wall, [0, 24, 24, 474], -1.4, 0, m.inner, ([[90, 161], [219, 289], [395, 450]] as Pt[]).map(([a, b]): Hole => ({ r: [2.5, a, 11, b], rad: 3 })));
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const f: Rect = [21, 62, 455.5, 229.5];
    k.plate('top', [BACK - 0.5, 0, FRONT, W], -1.6, 0, m.shell, [{ r: f }], 1);
    k.mesh('top', f, -0.8, FINE);
    // The steel roof under it, open where the fans go, with their screw slots.
    const slots: Hole[] = [95.5, 200.5].flatMap((z) => ([[52, 86], [100, 134], [172, 206], [220, 254], [292, 326], [340, 374]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.3, b, z + 2.3], rad: 2.3 })));
    k.plate('top', [BACK + 2, 5, FRONT - 2, W - 5], -8, -6.6, m.inner, [{ r: [40, 104, 408, 192], rad: 6 }, ...slots]);
    ports(k, 'top', 'u', 25.4, [['c', 327.8], ['usb', 349.4], ['usb', 369.6], ['jack', 389.4]], 0);
    for (const [x, s, r] of [[405, 4, 1.2], [423.4, 6.7, 1.8]] as [number, number, number][]) {
      k.plate('top', [x - s, 25.4 - s, x + s, 25.4 + s], 0, 0.15, m.dark, [], r);
      k.plate('top', [x - s + 0.5, 25.9 - s, x + s - 0.5, 24.9 + s], 0.15, 1.1, m.shell, [], r - 0.3);
    }
    const ink = k.paint(o.white ? '#84878c' : '#a5a8ad');
    for (const [x, r] of [[402, 1.3], [422, 1.5]] as Pt[]) k.ring('top', x, 13.8, r, 0.2, 0.1, ink);
    k.text(k.slope([464, 0], [D, 1.6]), 'FLUX', 23.5, 10.4, 6.6, 0.1, { weight: 500, spacing: 0.05, color: o.white ? '#7d8085' : '#9b9ea3' });
  },
  bottom(k) {
    const { W, m } = k;
    const f: Rect = [51.5, 37, 434, 204];
    // The floor: rows of long slots over the whole filter.
    k.plate('bottom', [BACK, 0, FRONT, W], -1.6, 0, m.shell, [{ r: f, rad: 6 }, { r: [446, 79, 459, 161], rad: 3 }], 1);
    k.mesh('bottom', f, -1.2, { k: 'slot', p: 9, q: 26, open: 0.5 }, [], 6, m.inner);
    // The filter, pulled out to the front: fine mesh in a frame of six-sided cells.
    k.plate('bottom', [41.6, 30, 444, 210], 0, 2.6, m.shell, [{ r: f, rad: 5 }], 3);
    k.mesh('bottom', f, 0.9, { k: 'round', p: 2.6, open: 0.42 }, [], 5);
    const [mid, up, end] = [120.5, 43, 41.5];
    const X: [number, number][] = [[113, 130.7], [206, 186], [264, 283], [360, 340], [417.5, 434]];
    for (const s of [-1, 1]) {
      const y = mid + s * up;
      const [e, c] = [mid + s * (up + end), mid];
      for (const [x, y2] of [[51.5, 113], [206, 264], [360, 417.5]] as Pt[]) bar(k, 'bottom', [x, y], [y2, y], 4.6, 0, 2.6, m.shell);
      for (const [x, x2] of X) for (const z of [e, c]) bar(k, 'bottom', [x, y], [x2, z], 4.6, 0, 2.6, m.shell);
    }
    for (const [a, b] of [[130.7, 186], [283, 340]] as Pt[]) bar(k, 'bottom', [a, mid], [b, mid], 4.6, 0, 2.6, m.shell);
    // The clips that hold it, along both sides.
    for (const [z0, z1] of [[211, 220], [21, 30]] as Pt[]) for (const [a, b] of [[130.6, 168], [317, 354]] as Pt[]) k.plate('bottom', [a, z0, b, z1], 0, 2, m.shell, [{ r: [a + 3, z0 + 2.6, b - 3, z1 - 2.6], rad: 1 }], 1.5);
    for (const [x, z] of [[17, 44], [17, 196], [240, 227]] as Pt[]) screw(k, 'bottom', x, z, 0, 2);
    // The grip under the front panel.
    k.box('bottom', [469, 70, 480, 170], 0, 1.2, m.dark);
    // Rounded feet, their inner ends sloping.
    const pill = (a: number, b: number, z0: number, z1: number): Pt[] => {
      const r = (z1 - z0) / 2;
      const arc = (x: number, from: number) => Array.from({ length: 9 }, (_, i): Pt => [x + r * Math.cos(from + (i * Math.PI) / 8), z0 + r + r * Math.sin(from + (i * Math.PI) / 8)]);
      return [...arc(b - r, -Math.PI / 2), ...arc(a + r, Math.PI / 2)];
    };
    for (const v of [1, W - 29.5]) {
      const [z0, z1] = [v, v + 28.5];
      const [s0, s1] = v < 100 ? [z0 + 0.6, z1 - 5.5] : [z0 + 5.5, z1 - 0.6];
      for (const [a, b, c, d] of [[13.5, 86, 15.5, 72], [392.5, 464.5, 406.5, 462.5]] as [number, number, number, number][]) {
        k.loft('bottom', pill(a, b, z0, z1), pill(c, d, s0, s1), 0, 18.5, m.shell);
        k.loft('bottom', pill(c + 1, d - 1, s0 + 1, s1 - 1), pill(c + 1, d - 1, s0 + 1, s1 - 1), 18.5, 20.5, m.rubber);
      }
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The frame behind the glass: a rail along the top with a screw at each end and the panels' clips.
    const d = -4.8;
    k.plate('side', [BACK, 7, FRONT, SKIRT], d - 1.4, d, m.inner, [{ r: [28, 25.5, 446, 379], rad: 1 }, ...[134.5, 342].map((x): Hole => ({ c: [x, 15], rad: 3.6 }))]);
    k.box('side', [BACK, 7, 455, 8.4], d, d + 2.4, m.inner);
    for (const x of [24, 452]) (k.disc('side', x, 15.5, 4.6, d, d + 0.6, m.inner), k.disc('side', x, 15.5, 2.3, d + 0.6, d + 1, m.metal));
    for (const x of [72, 383]) for (const [a, b] of [[0, 6.5], [8.5, 13.5], [15.5, 22]] as Pt[]) k.box('side', [x + a, 10.5, x + b, 19], d, d + 0.2, m.dark);
    // Glass on the Flux, steel on the Flux SE.
    const main: Rect = [BACK + 0.4, 0.6, FRONT - 0.3, SKIRT - 0.5];
    if (!o.open && o.side === 'solid') k.plate('side', main, -1.5, 0, m.shell, [], 1.5);
    else if (!o.open) glassPanel(k, 'side', main, -4, 0, [18, 25, 27, 25], 1.5);
    // Under the glass, and along the bottom of the far panel, a skirt of fine holes.
    const r = [17.5, 386, 458.5, 474] as Rect;
    k.plate('side', [BACK, SKIRT, FRONT, BASE], -1.5, 0, m.shell, [{ r }]);
    k.mesh('side', r, -0.8, FINE);
    const far: Rect = [D - r[2], r[1], D - r[0], r[3]];
    k.plate('far', [D - FRONT, 0.6, D - BACK, BASE], -1.5, 0, m.shell, [{ r: far }]);
    k.mesh('far', far, -0.8, FINE);
  },
  inside(k, _L, o) {
    const { m } = k;
    const inner = m.inner;
    // The grommets' rubber: a line down the middle that forks to the corners, and bars across.
    for (const { r: [a, b, c, e], bars } of GROMMETS) {
      const x = (a + c) / 2;
      for (const y of bars) k.box('tray', [a + 8, y - 0.6, c - 8, y + 0.6], 0.6, 0.8, m.dark);
      for (const [y, s] of [[b, 1], [e, -1]] as Pt[]) for (const t of [-1, 1]) bar(k, 'tray', [x, y + s * 22], [x + t * 15.5, y + s * 9], 1.3, 0.6, 0.8, m.dark);
    }
    // Behind the tray: the drive plate, a channel for cables with three straps, and the hub for fans and lights.
    k.plate('tray', [70, 224, 171, 295], -9, -7.6, inner, [{ r: [103, 232, 142, 288], rad: 3 }, ...[84, 161].flatMap((x) => [229, 290.5].map((y): Hole => ({ c: [x, y], rad: 1.8 })))]);
    for (const [a, b] of [[78, 98], [148, 168]] as Pt[]) k.plate('tray', [a, 234, b, 285], -10.4, -9, inner, [], 3);
    for (const x of [347, 422.5]) k.box('tray', [x, 68, x + 1.5, 333], -15, 0, inner);
    const strap = k.paint(o.white ? '#b9bbbe' : '#24262a', { roughness: 0.9 });
    for (const y of [77, 188.5, 303.5]) {
      k.plate('tray', [346, y, 426, y + 18], -17, -15.6, strap);
      k.box('tray', [371, y - 4, 388, y], -19, -15.6, m.rubber);
      k.box('tray', [371, y + 18, 388, y + 22], -19, -15.6, m.rubber);
      k.box('tray', [376, y, 383, y + 18], -18, -17, m.rubber);
    }
    k.box('tray', [121, 22, 213, 54], -8, -6.4, k.paint('#17191c', { roughness: 0.6 }));
    for (const y of [27, 48]) for (let x = 127; x < 206; x += 13) k.box('tray', [x, y - 3, x + 10, y + 3], -14, -8, k.paint('#0d0e10', { roughness: 0.8 }));
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    // On the back: pads round the fan's slots, the screws, and what holds the side panels.
    const pad = k.paint(k.shade(-0.28));
    for (const [a, c] of [[94, 115], [210, 231]] as Pt[]) for (const [b, e] of [[69.5, 92.6], [183, 218]] as Pt[]) k.plate('back', [a, b, c, e], 0, 0.15, pad, [{ r: [a + 1.2, b + 1.2, c - 1.2, e - 1.2], rad: 4 }], 5);
    for (const [u, v] of [[48.5, 12], [31.5, 37], [33.3, 91], [33.3, 211.5], [94, 67.5], [157, 242], [33.3, 337], [157, 353], [95.8, 376], [51.3, 385.8], [131.4, 385.8], [215.8, 385.8], [224.7, 401], [224.7, 459.8]] as Pt[]) screw(k, 'back', u, v, 0);
    for (const u of [14.5, 226.5]) {
      k.plate('back', u < 100 ? [7.5, 37, 19.5, 61] : [223, 37, 234, 61], 0, 1.6, m.shell, [], 2);
      k.disc('back', u, 48.7, 2.6, 1.6, 5, m.metal);
      k.disc('back', u, 48.7, 5, 5, 11.5, m.dark, 4.7);
    }
    for (const v of [[228.5, 248.6], [373, 393]] as Pt[]) for (const u of [11.8, 27.6]) k.box('back', [u, v[0], u + 7.6, v[1]], 0, 1.6, m.shell);
    k.text('back', 'MADE IN CHINA', 174, 381.6, 6, 0.1, { weight: 600, color: k.shade(-0.3) });
    // Each card slot's screw.
    for (let j = 0; j < 7; j++) screw(k, 'side', 21, 230 + j * 20.32, 156 - k.W, 2.6);
    // The drive cage on the floor: ribbed on top, open to the sides.
    const [x0, x1, y0, z0, z1] = [265, 371, 437, 52, 178];
    k.plate('top', [x0, z0, x1, z1], -y0 - 1.4, -y0, inner, [], 1);
    for (let x = x0 + 8; x < x1 - 4; x += 8) k.box('top', [x, z0 + 6, x + 3, z1 - 6], -y0, -y0 + 0.8, inner);
    const legs: Hole[] = [68, 170].map((u): Hole => ({ c: [u, 462.5], rad: 1.8 }));
    for (const x of [x0, x1 - 1.4]) k.plate('back', [z0, y0, z1, 473], BACK - x - 1.4, BACK - x, inner, [...legs, { r: [84, 463, 105, 470], rad: 1 }, { r: [130, 463, 154, 470], rad: 1 }], 2);
  },
};
