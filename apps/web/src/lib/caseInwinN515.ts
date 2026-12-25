/**
 * InWin's N515: a mid tower in two storeys, the power supply on its side and a row of three fans in the upper one, with a
 * pane of stars at the top of the front. Read off InWin's straight-on pictures of the front and the open main side, and its
 * photos of the back, the far side and the roof laid flat. The motherboard's screws set the scale inside. Sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';
import type * as THREE from 'three';

type Pt = [number, number];
const [D, W, H] = [515, 225, 502];
/** Where the steel body ends, the wall the front fans are on, the shelf between the storeys, and the floor inside. */
const [SEAM, WALL, SHELF, FLOOR] = [491, 475, 164.5, 471];
/** The main side's panels: the mesh above, the glass below. */
const [UPPER, LOWER]: [Rect, Rect] = [[10.6, 10.4, 479.6, 150.6], [10.6, 151, 479.6, 471.6]];
const FINE: Pattern = { k: 'round', p: 3.2, open: 0.44 };
const HEX: Pattern = { k: 'hex', p: 13.5, open: 0.72 };
const COMB: Pattern = { k: 'hex', p: 25, open: 0.8 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const N515_TRAY: TrayDetails = {
  open: [
    { r: [79.5, 346.1, 158, 375.4], rad: 4 },
    { r: [79.5, 411.6, 158, 440.1], rad: 4 },
    { r: [287.5, 300.3, 342.8, 329.5], rad: 3 },
    { r: [381.6, 301.3, 415, 329.5], rad: 3 },
  ],
  cuts: [
    { pts: [[64.7, 173], [177.3, 173], [200.9, 196.6], [200.9, 307.9], [178.4, 330.5], [55.2, 330.5], [55.2, 181.7]] },
    { r: [16.4, 169.4, 27, 322.9], rad: 1 },
    { r: [288.3, 444.1, 378, 464.1], rad: 1 },
    ...([[224.2, 219.9, 229.8, 276.3], [224.9, 362.7, 230.5, 419.2], [348.1, 307.9, 352.3, 321.2], [365.4, 305.6, 368.9, 337.8], [435.8, 305.6, 439.3, 337.8], [452, 307.9, 455.9, 321.2], [348.1, 412.6, 352.3, 425.2], [452, 412.6, 455.9, 425.8]] as Rect[]).map((r): Hole => ({ r, rad: 1.4 })),
  ],
  taps: [[200.9, 185], [230.9, 185], [214.7, 297.3], [215, 327.5], [203, 439.1], [203, 464.1], [55.2, 425.5], [386.8, 464.7], [187.2, 376.7], [210.1, 376.7], [187.2, 397.3], [341.1, 366], [31.9, 376]],
};

/** A row of round lobes with waists between them, `r` across the lobes, as InWin cuts its fan windows: down the page, or along it. */
const lobes = (mids: number[], c: number, r: number, dip: number, along = false): Pt[] => {
  const half: Pt[] = [];
  mids.forEach((m, i) => {
    // Each lobe is a square with well-rounded corners; between two of them it narrows.
    if (!i) half.push([m - r, 0], [m - r, r * 0.3], [m - r * 0.92, r * 0.64], [m - r * 0.64, r * 0.92]);
    else half.push([m - r * 0.84, r * 0.78], [m - r * 0.66, r * 0.93]);
    half.push([m - r * 0.3, r], [m + r * 0.3, r]);
    if (i < mids.length - 1) half.push([m + r * 0.66, r * 0.93], [m + r * 0.84, r * 0.78], [(m + mids[i + 1]!) / 2 - 3, r - dip], [(m + mids[i + 1]!) / 2 + 3, r - dip]);
    else half.push([m + r * 0.64, r * 0.92], [m + r * 0.92, r * 0.64], [m + r, r * 0.3], [m + r, 0]);
  });
  const all = [...half.map(([p, q]): Pt => [p, c + q]), ...half.slice(1, -1).reverse().map(([p, q]): Pt => [p, c - q])];
  return along ? all : all.map(([p, q]): Pt => [q, p]);
};
/** InWin's mark, `w` wide, its upper left corner at u, v. */
export function mark(k: CaseKit, f: Face, u: number, v: number, w: number, d: number, m: THREE.Material) {
  const s = w / 46;
  k.disc(f, u + 9.5 * s, v + 4 * s, 3.7 * s, d, d + 0.2, m);
  k.disc(f, u + 4 * s, v + 14 * s, 3.9 * s, d, d + 0.2, m);
  k.plate(f, ([[4, 10.4], [10, 14.4], [17, 9], [23, 12.4], [30, 4], [36, 0.4], [40, 0.8], [45.4, 5.4], [45.4, 10.6], [38.4, 21.4], [33, 22.2], [26, 18.5], [18, 15.8], [12, 20], [4, 17.6]] as Pt[]).map(([a, b]): Pt => [u + a * s, v + b * s]), d, d + 0.2, m);
}
/** The far panel's vent: only the sides of a field of six-sided cells are cut, each a slot. */
const cells = (): Hole[] => {
  const [p, h] = [37.4, 32.4];
  const side = p / Math.sqrt(3);
  const out = new Map<string, Hole>();
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < (j % 2 ? 11 : 12); i++) {
      const [x, y] = [64 + (i + (j % 2) / 2) * p, 67.3 + j * h];
      for (let q = 0; q < 6; q++) {
        const t = (q * Math.PI) / 3;
        const [n, s] = [Math.cos(t), Math.sin(t)];
        const [cx, cy] = [x + (n * p) / 2, y + (s * p) / 2];
        const [l, w] = [side / 2 - 3.4, 1.3];
        out.set(`${Math.round(cx)},${Math.round(cy)}`, { pts: ([[-l, -w], [l, -w], [l, w], [-l, w]] as Pt[]).map(([a, b]): Pt => [cx - s * a + n * b, cy + n * a + s * b]) });
      }
    }
  return [...out.values()];
};

export const N515: CaseStyle = {
  front1: SEAM - 2,
  trayEnd: 467,
  back: {
    slots: 7,
    slotW: 104,
    covers: { k: 'round', p: 5, open: 0.4 },
    vent: HEX,
    ventPts: [[103.3, 189.4], [196.4, 189.4], [196.4, 196.1], [208.3, 208.9], [208.3, 295], [196.4, 303.9], [196.4, 313.9], [103.3, 313.9], [103.3, 303.9], [88.1, 295], [88.1, 208.9], [103.3, 200.6]],
    ventScrews: at([95.5, 200.5], [198.8, 303.8]),
    sunk: { d: 12, pts: [[31, 163], [88, 163], [88, 324], [155, 324], [155, 473], [31, 473]] },
    outline: [[0.6, 9], [W - 0.6, 9], [W - 0.6, 479], [0.6, 479]],
  },
  tray: {},
  shroud: { top: [], side: [] },
  front(k, _L, o) {
    const { m } = k;
    const win = lobes([260.5, 383.8], 112.5, 69, 24);
    // The frame round the whole front, 24 mm deep, and the bar between the pane and the mesh.
    k.plate('front', [0.4, 0, W - 0.4, 486], -24, -1, m.shell, [{ r: [3, 3, W - 3, 167], rad: 1 }, { r: [3, 171, W - 3, 483], rad: 1 }], 1);
    // The pane: black glass in a black border, and behind it rows of lit dots drawn out from the middle by its mirrors.
    k.plate('front', [3, 3, W - 3, 167], -6, 0, k.paint('#050608', { roughness: 0.12 }), [], 1);
    const lit = o.light();
    const mid: Pt = [112.5, 84];
    for (let i = 0; i < 30; i++)
      for (let j = 0; j < 21; j++) {
        // A shaken grid: the same every time it is drawn.
        const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
        const a = n - Math.floor(n);
        const b = (a * 97) % 1;
        const [u, v] = [12.4 + (i + a * 0.9) * 6.7, 12.6 + (j + b * 0.9) * 6.85];
        if (u < 62 && v < 52) continue;
        const [du, dv] = [u - mid[0], v - mid[1]];
        const far = Math.hypot(du, dv) || 1;
        const [x, y] = [du / far, dv / far];
        const l = 0.8 + far * 0.026;
        const at3 = (p: number, q: number): [number, number, number] => [D + 0.12, v + y * p + x * q, W - (u + x * p - y * q)];
        k.quad([at3(-l, -0.42), at3(l, -0.6), at3(l, 0.6), at3(-l, 0.42)], lit);
      }
    mark(k, 'front', 13, 26.5, 46, 0.1, lit);
    line(k, 'front', box([9, 9.3, W - 9, 158.7]), 0, 0.5);
    // The mesh door under it, in front of a black sheet with the fans' waisted window.
    k.mesh('front', [3, 171, W - 3, 483], -1.4, FINE, [], 0, m.shell);
    k.plate('front', [3, 171, W - 3, 483], -5, -3.6, m.dark, [{ pts: win }]);
    // The steel wall behind, and the collar round its window.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const e = WALL - D;
    const inner = lobes([260.5, 383.8], 112.5, 62, 22);
    const slots = at([112.5 - 52.5, 112.5 + 52.5], [208, 313, 331.3, 436.3]).map((c): Hole => ({ c, rad: 2.4 }));
    k.plate('front', [6, 8, W - 6, FLOOR], e - 1.4, e, m.shell, [{ pts: inner }, ...slots]);
    k.plate('front', lobes([260.5, 383.8], 112.5, 64.4, 22), e, SEAM - 8 - D, m.dark, [{ pts: lobes([260.5, 383.8], 112.5, 62.6, 22) }]);
  },
  top(k) {
    const { m } = k;
    // A plain lid, folded down all round, with the buttons and ports in a row at the front.
    k.plate('top', [0, 0.3, SEAM, W - 0.3], -1.4, 0, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 1, SEAM, 9.2] : [D - SEAM, 1, D, 9.2], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, 9.2], -1, 0.4, m.shell);
    const x = 478;
    ports(k, 'top', 'v', x, [['usb', W - 89], ['usb', W - 112.5], ['jack', W - 131], ['jack', W - 147.5], ['c', W - 170]], 0);
    k.ring('top', x, W - 40, 7.8, 0.4, 0, m.dark);
    k.disc('top', x, W - 40, 7.2, 0, 0.8, m.shell, 6.8);
    for (const z of [61, 66]) k.disc('top', x, W - z, 0.9, 0, 0.1, m.dark);
  },
  bottom(k) {
    const { m } = k;
    // The floor: large six-sided holes from the back to the front fans, and a filter under them that slides out.
    const net: Rect = [54, 54, 434, 210];
    const up = FLOOR - k.floor;
    k.plate('bottom', [1, 2, WALL, W - 2], -up * -1 - 1.4, up, m.shell, [{ r: net, rad: 3 }]);
    k.mesh('bottom', net, up - 0.7, COMB, [], 3, m.shell);
    k.plate('bottom', [0.6, 0.6, SEAM, W - 0.6], -8.6, 0, m.shell, [{ r: [14, 12, 478, W - 12], rad: 2 }]);
    k.plate('bottom', [48, 46, 440, 216], -8, -5.4, m.dark, [{ r: [54, 52, 242, 210], rad: 2 }, { r: [248, 52, 434, 210], rad: 2 }], 2);
    k.mesh('bottom', [52, 50, 436, 212], -6.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // Two bars across it for feet, slanted on their inner edge.
    const low = H - k.floor;
    for (const [a, b, c] of [[-5, 74, 60], [495, 415, 429]] as const) {
      const [x0, x1] = [Math.min(a, b), Math.max(a, b)];
      k.taper('bottom', a < b ? [x0 + 8, 6, x1 - 2, W - 6] : [x0 + 2, 6, x1 - 8, W - 6], a < b ? [x0 + 8, 6, c, W - 6] : [c, 6, x1 - 8, W - 6], 0, low - 9.6, m.dark);
      k.plate('bottom', [x0, 0.4, x1, W - 0.4], low - 9.6, low - 1.6, m.shell, [], 1);
      k.box('bottom', [x0 + 6, 5, x1 - 6, W - 5], low - 1.6, low, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The body's outer frame, and the front's cheek ahead of it.
      k.plate(f, r(0, 9.4, SEAM - 1, 481), -1.4, 0, m.shell, [{ r: r(10, 10, 480.2, 472.4) }]);
      k.plate(f, r(SEAM, 0.4, D - 1, 485.6), -1.4, -0.2, m.shell);
      if (far) {
        // The far panel: plain steel, its vent the outlines of a field of six-sided cells, held by a screw at each upper corner.
        k.plate('far', r(10.6, 10.6, 479.6, 471.8), -2, -0.8, m.shell, cells());
        for (const a of [21, 462]) screw(k, 'far', x(a), 27, -0.8, 4.6);
        continue;
      }
      // The storey above: a sheet of fine mesh in front of the three fans' bracket.
      if (!o.open) {
        k.plate('side', UPPER, -2, -0.8, m.shell, [{ r: [14, 14, 476, 147], rad: 1 }]);
        k.mesh('side', [14, 14, 476, 147], -1.4, FINE, [], 0, m.shell);
        glassPanel(k, 'side', LOWER, -4, 0, [3, 3, 3, 3], 1);
        // InWin's pale metal tag at the glass's upper edge: the finger grip.
        const gold = k.paint('#c8b28e', { metalness: 0.5, roughness: 0.4 });
        k.plate('side', [[290, 150.4], [423, 150.4], [419, 161.6], [294, 161.6]], 0.1, 2, gold);
        k.text('side', 'INWIN', 330, 156.1, 5, 2.05, { color: '#8d7a5c' });
      }
      const d = -9;
      for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
      k.plate('side', [11, 10, SEAM - 2, 150], d - 1.2, d, m.shell, [
        { pts: lobes([125, 245, 365], 81.2, 62, 22, true) },
        ...[125, 245, 365].flatMap((c) => at([c - 52.5, c + 52.5], [28.7, 133.7])).map((c): Hole => ({ c, rad: 2.3 })),
      ]);
      // The beam under it, with the two clips that let the mesh go.
      k.box('side', [18, 151, 474, 163.5], d - 10, d - 8.8, m.shell);
      k.box('side', [18, 151, 474, 152.2], d - 10, d, m.shell);
      for (const a of [141, 341]) (k.box('side', [a - 11, 151.6, a + 11, 163], d - 8.8, d - 8.4, m.dark), k.box('side', [a + 2, 152, a + 8, 162], d - 8.4, d - 5, m.shell));
      // A stiffening plate in each lower corner.
      for (const q of [0, 1]) {
        const g = (a: number) => (q ? 490.2 - a : a);
        k.plate('side', ([[10.6, 443], [55, 443], [77, 471], [10.6, 471]] as Pt[]).map(([a, b]): Pt => [g(a), b]), -9, -7.8, m.shell, [pill(q ? [g(35.6), 455, g(29.6), 469] : [29.6, 455, 35.6, 469])]);
        for (const [a, b] of [[24.4, 452.5], [16.6, 460.8]] as Pt[]) screw(k, 'side', g(a), b, -7.8, 2.4);
      }
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const z = k.trayZ;
    // The shelf between the storeys, cut away over the front half for the cooler's tubes and the cables.
    k.plate('top', [2, z, WALL - 2, W - 20], -SHELF, -SHELF + 1.2, m.shell, [
      { r: [298, z + 14, 444, W - 40], rad: 5 },
      { r: [60, z + 10, 250, z + 34], rad: 3 },
      { r: [196, W - 52, 222, W - 34], rad: 2 },
    ]);
    // Two plates for small drives on the tray, InWin's mark pressed in each, held by a thumbscrew.
    for (const [r, s] of [[[365.7, 188.3, 435.1, 286.3], [399.9, 176.7]], [[366.4, 345.5, 436.1, 443.1], [403.7, 454.1]]] as [Rect, Pt][]) {
      k.plate('tray', r, 3.4, 4.6, m.shell, [], 1.6);
      const [a, b, c, e] = r;
      line(k, 'tray', box([a + 17, b + 15, c - 15, e - 24]), 4.6, 0.7);
      mark(k, 'tray', a + 22, (b + e) / 2 - 8, 26, 4.6, k.paint(k.shade(0.06)));
      for (const [u, v] of at([a + 5.5, c - 5.5], [b + 6, e - 9])) (k.disc('tray', u, v, 5.4, 4.6, 5.6, m.shell, 5), k.disc('tray', u, v, 2, 5.6, 6, m.dark));
      k.box('tray', [s[0] - 11, s[1] - 7, s[0] + 11, s[1] + 7], 0, 5, m.shell);
      k.disc('tray', s[0], s[1], 5.4, 5, 10, m.dark, 5);
    }
    // The holder for a long card stands on the floor until one is fitted.
    if (!o.card) {
      const [a, b, y0] = [288, 330, 330];
      const slot = (u: number, v0: number, v1: number) => pill([u - 1.8, v0, u + 1.8, v1]);
      k.plate('tray', [a, y0, b, FLOOR - 1], 40, 41.4, m.shell, [slot(a + 13, 350, 408), slot(a + 31, 338, 395), slot(a + 13, 420, 468), slot(a + 31, 408, 454)], 1);
      for (const u of [a, b - 1.2]) k.box('tray', [u, y0, u + 1.2, FLOOR - 1], 28, 40, m.shell);
      k.box('top', [a, z + 28, b, z + 90], -FLOOR + 0.2, -FLOOR + 1.6, m.shell);
    }
    // On the back: the button that lets the glass go, the turned-in edge over the slots, and the panel's rivets.
    k.box('back', [189, 149, 209, 163], 0, 4.4, m.shell);
    k.disc('back', 204, 156, 3.4, 4.4, 5, m.dark);
    line(k, 'back', [[31, 332], [126, 332], [126, 328], [155, 328]], 0, 0.8, false);
    for (const [u, v] of [[206.7, 20], [18.6, 193.9], [18.6, 326.1], [18.6, 458.9], [115, 158.3]] as Pt[]) screw(k, 'back', u, v, 0, 2.2);
    for (const u of [24.2, 108.9, 193.6]) k.disc('back', u, 5, 1.6, 0.4, 1, m.dark);
  },
};
