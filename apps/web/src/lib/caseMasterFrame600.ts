/**
 * Cooler Master's MasterFrame 600 and 600 Mesh: a frame of bevelled aluminium bars with a panel sunk in each side and holes
 * every 10 mm along its inner rails. Read off the scaled drawings in Cooler Master's manual, with the inside from its
 * straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];

/** The frame's lower side; it stands on feet. The bevel between two sides, the flat rim, and where the panels start. */
const BASE = 530;
const BEVEL = 10;
const RIM = 13;
const PANEL = 24;
/** How deep the panels lie, and the rails behind them. */
const SUNK = 8;
const RAIL = 13;
/** The power supply cover: its top and its front end. */
const COVER = 403;
const COVER_END = 274;
/** Where the tray ends, and the wall for drives or side fans beyond it. */
const TRAY_END = 331;
const WALL: Rect = [337, 54, 488, 372];

/** Honeycomb of upright blocks, as on the fan's place at the back. */
const CUBES: Pattern = { k: 'hex', p: 10.4, open: 0.62 };
const FINE: Pattern = { k: 'round', p: 2.2, open: 0.42 };

export const MASTERFRAME_600_TRAY: TrayDetails = {
  open: [
    { r: [73, 67.4, 193.9, 89.3], rad: 2 },
    { r: [205, 67.4, 253, 89.3], rad: 2 },
    { r: [287.5, 116.5, 325, 221], rad: 9, rim: 7, slit: 'chevron' },
    { r: [287.5, 241, 325, 344.5], rad: 9, rim: 7, slit: 'chevron' },
  ],
  cuts: [
    { pts: [[72, 98.1], [220, 98.1], [223.5, 101.5], [223.5, 111.6], [233.1, 123.5], [233.1, 204.9], [223.5, 217.1], [223.5, 227], [220, 230.6], [72, 230.6], [68.8, 227], [68.8, 217.1], [59.2, 204.9], [59.2, 123.5], [68.8, 111.6], [68.8, 101.5]] },
    { r: [51.9, 245.2, 195.4, 341.9], rad: 2 },
    { r: [259.2, 86.6, 281, 230.6], rad: 1 },
    { pts: [[227.3, 242.9], [281, 242.9], [281, 341.9], [205.4, 341.9], [205.4, 287.4], [227.3, 287.4]] },
  ],
  taps: [[45.3, 281.3], [45.3, 325.8], [199.7, 281.3], [199.7, 302], [199.7, 325.8], [222.7, 281.6]],
  screws: [[306, 106.6], [306, 230.6]],
};

/** The corners of a rounded rectangle, clockwise from the top left. */
function rounded([a, b, c, d]: Rect, r: number): Pt[] {
  const out: Pt[] = [];
  for (const [x, y, from] of [[a + r, b + r, 180], [c - r, b + r, 270], [c - r, d - r, 0], [a + r, d - r, 90]] as const)
    for (let i = 0; i <= 5; i++) {
      const t = ((from + i * 18) * Math.PI) / 180;
      out.push([x + Math.cos(t) * r, y + Math.sin(t) * r]);
    }
  return out;
}

type Outer = Exclude<FaceId, 'tray'>;
/** A point on one of the frame's six sides (d outwards) as [from the back, down, from the far side]. */
function spot(k: CaseKit, f: Outer, u: number, v: number, d: number): P3 {
  const { D, W } = k;
  if (f === 'front') return [D + d, v, W - u];
  if (f === 'back') return [-d, v, u];
  if (f === 'side') return [u, v, W + d];
  if (f === 'far') return [D - u, v, -d];
  return f === 'top' ? [u, -d, v] : [u, BASE + d, v];
}
/** A side's size: the frame's own, without the feet. */
const size = (k: CaseKit, f: Outer): Pt => (f === 'front' || f === 'back' ? [k.W, BASE] : f === 'side' || f === 'far' ? [k.D, BASE] : [k.D, k.W]);
/** The plane of a side: the kit's own back and floor lie further in. */
const plane = (k: CaseKit, f: Outer): Face => (f === 'back' ? k.corner([0, k.W], [0, 0]) : f);
const down = (k: CaseKit, f: Outer) => (f === 'bottom' ? BASE - k.floor : 0);
const within = ([w, h]: Pt, n: number): Rect => [n, n, w - n, h - n];

/** The aluminium frame: a flat rim round every side, bevels between them, and a lip that slopes in to the panel. */
function frame(k: CaseKit) {
  const { D, W, m } = k;
  const L: P3 = [D, BASE, W];
  for (const [f, deep] of [['front', SUNK + 3], ['back', k.rx], ['side', RAIL], ['far', RAIL], ['top', SUNK + 3], ['bottom', SUNK]] as [Outer, number][]) {
    const s = size(k, f);
    const o = down(k, f);
    k.plate(plane(k, f), within(s, BEVEL), o - 1.6, o, m.shell, [{ r: within(s, RIM), rad: 17 }]);
    const rows = ([[RIM, 17, 0], [RIM + 1.6, 16, -1.4], [PANEL, 7, -SUNK], [PANEL, 7, -deep - 0.1]] as P3[]).map(([n, r, d]) => {
      const p = rounded(within(s, n), r).map(([u, v]) => spot(k, f, u, v, d));
      const ring = [...p, p[0]!];
      return f === 'bottom' ? ring.reverse() : ring;
    });
    k.skin(rows, m.shell);
  }
  // The bevels, ending in a point where three of them meet, with the seams of the corner pieces across them.
  for (const [a, i, j] of [[0, 1, 2], [1, 0, 2], [2, 0, 1]] as const)
    for (const si of [0, 1])
      for (const sj of [0, 1]) {
        const at = (along: number, p: number, q: number): P3 => {
          const out: P3 = [0, 0, 0];
          out[a] = along;
          out[i] = si ? L[i] - p : p;
          out[j] = sj ? L[j] - q : q;
          return out;
        };
        const strip = (x0: number, x1: number, off: number, mat: THREE.Material) => k.quad([at(x0, -off, BEVEL - off), at(x0, BEVEL - off, -off), at(x1, BEVEL - off, -off), at(x1, -off, BEVEL - off)], mat);
        strip(BEVEL, L[a] - BEVEL, 0, m.shell);
        for (const x of [BEVEL, L[a] - BEVEL]) k.quad([at(x, 0, BEVEL), at(x, BEVEL, 0), at(x === BEVEL ? BEVEL / 2 : L[a] - BEVEL / 2, BEVEL / 2, BEVEL / 2), at(x, 0, BEVEL)], m.shell);
        for (const x of [35, L[a] - 35.6]) strip(x, x + 0.6, 0.08, m.dark);
      }
}

/** The honeycomb of the panels: rows of flat hexagons, every other one wider by one, `at` its left end and top. */
function comb(k: CaseKit, [a, b]: Pt, rows: number, n: number, skip?: (u: number, v: number) => boolean): Hole[] {
  const out: Hole[] = [];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < n - (i % 2 ? 0 : 1); j++) {
      const [u, v] = [a + 7.8 + j * 17.5 + (i % 2 ? 0 : 8.75), b + 6 + i * 11.78];
      if (!skip?.(u, v)) out.push({ pts: [[u, v - 6], [u + 7.8, v - 3.4], [u + 7.8, v + 3.4], [u, v + 6], [u - 7.8, v + 3.4], [u - 7.8, v - 3.4]] });
    }
  return out;
}
/** The same turned a quarter, for the roof. */
const turned = (hs: Hole[]): Hole[] => hs.map((h) => ('pts' in h ? { pts: h.pts.map(([u, v]): Pt => [v, u]) } : h));

/** Cooler Master's hexagon, its name in two lines. */
export function badge(k: CaseKit, u: number, v: number, d: number, mat: THREE.Material, ink: string, size = 1) {
  const hex = (part: number): Pt[] => {
    const n = part * size;
    return [[u, v - 14 * n], [u + 17.5 * n, v - 8 * n], [u + 17.5 * n, v + 8 * n], [u, v + 14 * n], [u - 17.5 * n, v + 8 * n], [u - 17.5 * n, v - 8 * n]];
  };
  k.plate('front', hex(1), d, d + 1, mat);
  if (size === 1) line(k, 'front', hex(0.97), d + 1, 0.8);
  // The small one is an outline and letters in one light colour (NR200P V3).
  else k.plate('front', hex(1), d + 1, d + 1.15, k.paint(ink), [{ pts: hex(0.95) }]);
  k.text('front', 'COOLER', u, v - 3.8 * size, 5.3 * size, d + 1.1, { color: ink, weight: 800 });
  k.text('front', 'MASTER', u, v + 3.8 * size, 5.3 * size, d + 1.1, { color: ink, weight: 800 });
}

/** A rail's holes: one every 10 mm, from the first to the last. */
const every = (from: number, to: number, at: (n: number) => Pt): Hole[] => Array.from({ length: Math.round((to - from) / 10) + 1 }, (_, i): Hole => {
    const [u, v] = at(from + i * 10);
    // Eight-sided: there are hundreds of them.
    return { pts: Array.from({ length: 8 }, (_, j): Pt => [u + Math.cos(((j + 0.5) * Math.PI) / 4) * 2.2, v + Math.sin(((j + 0.5) * Math.PI) / 4) * 2.2]) };
  });

/** A long hole with pointed ends, [x0, y0, x1, y1]: there are over a hundred. */
const slit = ([a, b, c, d]: Rect): Hole => {
  const n = 1.4;
  return { pts: [[a + n, b], [c - n, b], [c, b + n], [c, d - n], [c - n, d], [a + n, d], [a, d - n], [a, b + n]] };
};

function look(mesh: boolean): CaseStyle {
  return {
    front1: 505,
    trayEnd: TRAY_END,
    inner: 'shell',
    back: {
      slots: 8,
      vent: CUBES,
      ventPts: [[105, 70], [220, 70], [220, 85], [204, 85], [204, 112], [220, 112], [220, 182], [204, 182], [204, 209], [220, 209], [220, 224], [105, 224], [105, 209], [120, 209], [120, 182], [105, 182], [105, 112], [120, 112], [120, 85], [105, 85]],
      cuts: [109.8, 214.2].flatMap((z) => [[88, 102], [192, 206]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.3 }))),
      areas: Array.from({ length: 8 }, (_, i) => ({ r: [175, 235 + i * 20.32, 220, 248 + i * 20.32] as Rect, p: CUBES })),
      covers: { k: 'diag', p: 11, open: 0.5 },
      slotW: 105,
      screws: [],
      outline: [[34, 24], [226, 24], [226, 506], [34, 506]],
    },
    tray: { outline: [[31.5, 52.8], [TRAY_END, 52.8], [TRAY_END, 372], [283, 372], [283, 365.7], [265.7, 365.7], [265.7, 356.5], [205.4, 356.5], [205.4, 365.7], [195.4, 365.7], [195.4, 356.5], [51.9, 356.5], [51.9, 365.7], [31.5, 365.7]] },
    shroud: { top: [], side: [], edge: 16, end: 1 },
    front(k, _L, o) {
      const { m } = k;
      const r: Rect = [PANEL + 0.7, PANEL + 0.7, k.W - PANEL - 0.7, BASE - PANEL - 0.7];
      const ink = o.white ? '#33353a' : '#0b0c0e';
      if (mesh) {
        const open: Rect = [43, 37, 218, 419];
        k.plate('front', [r[0], r[1], r[2], 437], -SUNK - 1.4, -SUNK, m.shell, [{ r: open, rad: 1 }], 6);
        k.mesh('front', open, -SUNK - 0.6, { k: 'round', p: 3.6, open: 0.5 });
        k.plate('front', [r[0], 437.6, r[2], r[3]], -SUNK - 1.4, -SUNK, m.shell, [], 6);
        badge(k, k.W / 2, 464, -SUNK, m.trim, '#8d9096');
      } else {
        const at = k.W / 2;
        const logo = (u: number, v: number) => Math.abs(u - at) < 18 && Math.abs(v - 406.5) < 14;
        k.plate('front', r, -SUNK - 1.4, -SUNK, m.shell, comb(k, [at - 86.6, 48], 37, 10, logo), 6);
        k.mesh('front', [40, 44, k.W - 40, 487], -SUNK - 2, FINE, [], 3, m.dark);
        badge(k, at, 406.5, -SUNK - 1.4, m.shell, ink);
      }
      // The bracket the fans are screwed to, open round each of them.
      k.plate('front', [36, 37, k.W - 36, 494], -41, -39.8, m.inner, mesh ? [165, 365].map((v): Hole => ({ c: [k.W / 2, v], rad: 90 })) : [126, 266, 406].map((v): Hole => ({ c: [k.W / 2, v], rad: 64 })), 3);
      for (const [u, v] of [[42, 60], [42, 265], [42, 470], [k.W - 42, 60], [k.W - 42, 265], [k.W - 42, 470]] as Pt[]) screw(k, 'front', u, v, -39.8, 2.2);
    },
    top(k) {
      const { W, D, m } = k;
      frame(k);
      const r: Rect = [PANEL + 0.7, PANEL + 0.7, 455.4, W - PANEL - 0.7];
      if (mesh) {
        const open: Rect = [44, 43, 438, W - 43];
        k.plate('top', r, -SUNK - 1.4, -SUNK, m.shell, [{ r: open, rad: 1 }], 4);
        k.mesh('top', open, -SUNK - 0.6, { k: 'round', p: 3.6, open: 0.5 });
      } else {
        k.plate('top', r, -SUNK - 1.4, -SUNK, m.shell, turned(comb(k, [W / 2 - 86.6, 46.4], 33, 10)), 4);
        k.mesh('top', [40, 38, 442, W - 38], -SUNK - 2, FINE, [], 3, m.dark);
      }
      // The strip with the ports: the power button is a hexagon beside the name.
      k.plate('top', [456, r[1], D - PANEL - 0.7, r[3]], -SUNK - 1.4, -SUNK, m.shell, [], 4);
      const x = 480;
      const key = (n: number): Pt[] => [[x - 7 * n, 175], [x, 175 - 5 * n], [x + 7 * n, 175], [x + 7 * n, 185], [x, 185 + 5 * n], [x - 7 * n, 185]];
      k.plate('top', key(1), -SUNK, -SUNK + 0.8, m.shell);
      line(k, 'top', key(1.06), -SUNK, 0.8);
      ports(k, 'top', 'v', x, [['led', 163], ['usb', 150], ['usb', 131], ['c', 111], ['jack', 92.5]], -SUNK, true);
      k.ring('top', x, 75, 2.6, 0.3, -SUNK, m.trim);
      k.text('top', 'MASTERFRAME', x + 4, 211, 4.4, -SUNK + 0.05, { color: k.shade(-0.35), weight: 700, spacing: 0.15, turn: Math.PI / 2 });
      line(k, 'top', [[x, 192], [x, 232]], -SUNK, 0.5, false);
      line(k, 'top', [[x, 30], [x, 70]], -SUNK, 0.5, false);
      // The rails under the roof and the arms that hold the fans.
      for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
      for (const s of [0, 1]) {
        const z = (n: number) => (s ? W - n : n);
        const flat = ([a, b, c, d]: Rect): Rect => (s ? [a, W - d, c, W - b] : [a, b, c, d]);
        k.plate('top', flat([36, 24, 494, 38]), -36.8, -35.6, m.inner, every(50, 480, (n) => [n, z(31)]));
        for (const c of [92, 198, 318, 424]) k.plate('top', flat([c - 17, 38, c + 17, 90]), -36.8, -35.6, m.inner, [-9, 9].flatMap((e) => [[46, 62], [67, 85]].map(([a, b]): Hole => slit(flat([c + e - 2.2, a!, c + e + 2.2, b!])))), 3);
      }
    },
    bottom(k) {
      const { W, D, m } = k;
      const d = BASE - k.floor;
      // The dust filter, in a frame between two strips with the rails' holes.
      const f: Rect = [38, 37, D - 38, W - 37];
      k.plate('bottom', [PANEL, PANEL, D - PANEL, W - PANEL], d - SUNK - 1.4, d - SUNK, m.shell, [{ r: f, rad: 2 }, ...[30.5, W - 30.5].flatMap((z) => every(130, 400, (n) => [n, z]))], 6);
      k.plate('bottom', f, d - SUNK - 1, d - SUNK + 1, m.dark, [{ r: [52, 44, D - 52, W - 44], rad: 3 }], 3);
      k.mesh('bottom', [52, 44, D - 52, W - 44], d - SUNK, { k: 'round', p: 3, open: 0.5 }, [], 3, m.dark);
      for (const x of [D / 2]) for (const z of [30, W - 30]) k.box('bottom', [x - 9, z - 5, x + 9, z + 5], d - SUNK, d - SUNK + 1.2, m.dark);
      // The floor above it: holes under the power supply's fan, and slots for the drive cage.
      const vent: Rect = [48, 62, 190, 196];
      k.plate('bottom', [k.rx, 36, 494, W - 36], -5, -3.8, m.inner, [{ r: vent, rad: 3 }, ...[300, 372].flatMap((x) => [80, 180].map((z): Hole => ({ r: [x - 9, z - 2.2, x + 9, z + 2.2], rad: 2.1 })))]);
      k.mesh('bottom', vent, -4.4, { k: 'hex', p: 7, open: 0.62 }, [], 3, m.inner);
      // Four blocks of rubber for feet, narrower where they meet the frame.
      for (const [a, b] of [[45, 125], [D - 126, D - 46]] as Pt[])
        for (const s of [0, 1]) {
          const z = ([p, q]: Pt): Pt => (s ? [W - q, W - p] : [p, q]);
          const [z0, z1] = z([1.5, 26]);
          const [y0, y1] = z([10.4, 29]);
          k.taper('bottom', [a + 1, y0, b - 1, y1], [a + 1, z0, b - 1, z1], d - 1, d + 3.5, m.rubber);
          k.plate('bottom', [a, z0, b, z1], d + 3.5, k.H - k.floor, m.rubber, [], 4);
        }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const r: Rect = [PANEL + 0.7, PANEL + 0.7, D - PANEL - 0.7, BASE - PANEL - 0.7];
      if (!o.open) glassPanel(k, 'side', r, -SUNK - 4, -SUNK, [23, 24, 22, 26], 6, k.paint(o.white ? '#8a8d92' : '#08090b', { roughness: 0.3 }));
      k.plate('far', r, -SUNK - 1.4, -SUNK, m.shell, comb(k, [57, 48], 37, 10), 6);
      k.mesh('far', [52, 44, 236, 487], -SUNK - 2, FINE, [], 3, m.dark);
    },
    inside(k, _L, o) {
      const { W, D, m } = k;
      const hole: Rect = [36, 36, D - 37, 495];
      const holes: Hole[] = [...[30.5, 500].flatMap((v) => every(40, 490, (n) => [n, v])), ...[30, D - 32].flatMap((u) => every(41, 491, (n) => [u, n]))];
      for (const f of ['side', 'far'] as const) k.slotted(f, [PANEL, PANEL, D - PANEL, BASE - PANEL], -RAIL, m.inner, [{ r: hole, rad: 2 }, ...holes], 6);
      // The posts beside the back panel, and the lines between its four plates.
      for (const u of [29, W - 29]) k.plate('back', [u - 5, PANEL, u + 5, BASE - PANEL], -1.4, 0, m.shell, every(41, 491, (n) => [u, n]));
      for (const v of [36, 231, 394.5, 494.5]) line(k, 'back', [[34.4, v], [W - 34.4, v]], 0, 0.8, false);
      line(k, 'back', [[39, 232], [39, 394]], 0, 0.7, false);
      line(k, 'back', [[162.5, 232], [162.5, 394]], 0, 0.9, false);
      for (const v of [36, 231, 394.5, 494.5]) for (const u of [29, W - 29]) screw(k, 'back', u, v - 5, 0, 3);
      // Rails across the far side: slots along each, where the tray, fans and drives are screwed on.
      const slots = (from: number, to: number, at: number, up: boolean): Hole[] => Array.from({ length: Math.floor((to - from) / 20) }, (_, i): Hole => slit(up ? [at - 2.4, from + i * 20 + 2, at + 2.4, from + i * 20 + 17] : [from + i * 20 + 2, at - 2.4, from + i * 20 + 17, at + 2.4]));
      const far = (h: Hole): Hole => ('pts' in h ? { pts: h.pts.map(([u, v]): Pt => [D - u, v]) } : h);
      for (const v of [60, 231, 350, 400]) k.plate('far', [37, v - 7, D - 36, v + 7], -RAIL - 3, -RAIL - 1.8, m.inner, slots(44, 484, v, false).map(far));
      for (const x of [349.5, 454.5]) k.plate('far', [D - x - 7, 37, D - x + 7, 494], -RAIL - 4.8, -RAIL - 3.6, m.inner, slots(74, 474, x, true).map(far));
      // The wall beside the tray for drives, off when fans or a radiator take its place.
      const wall = !o.fans('side') && o.rad !== 'side';
      if (wall) {
        const drives = [356, 433].flatMap((u) => [106, 168, 191, 253, 277, 338].map((v): Pt => [u, v]));
        k.plate('tray', WALL, -4.2, -3, m.inner, [{ r: [347, 58, 379, 77], rad: 2 }, { r: [449, 58, 481, 77], rad: 2 }], 2);
        line(k, 'tray', [[WALL[0], 89], [WALL[2], 89]], -3, 0.6, false);
        line(k, 'tray', [[WALL[0], 356], [WALL[2], 356]], -3, 0.6, false);
        for (const [u, v] of drives) (k.disc('tray', u, v, 6.3, -3, -0.8, o.white ? m.inner : m.rubber), k.disc('tray', u, v, 1.7, -0.8, -0.7, m.dark));
      }
      // Below it a plate for a big drive (not on the silver one), and the cage on the floor.
      if (!o.white && wall) {
        k.plate('tray', [288, 375, 490, 494], -4.2, -3, m.inner, ([[293, 390], [293, 460], [293, 480], [327, 380], [347, 380], [452, 380], [379, 387.5], [424, 387.5], [379, 482.5], [424, 482.5], [327, 490], [347, 490], [452, 490]] as Pt[]).map((c): Hole => ({ c, rad: 1.8 })), 2);
        for (const u of [361, 437]) for (const v of [404, 466]) (k.disc('tray', u, v, 6.3, -3, -0.8, m.rubber), k.disc('tray', u, v, 1.7, -0.8, -0.7, m.dark));
      }
      if (mesh) k.plate('side', [277, 380, 304, 494], -18, -16.8, m.inner, [], 1);
      else {
        for (const [a, b] of [[288, 289.2], [394, 395.2]] as Pt[]) k.box('side', [a, 439, b, 496], -W + 70, -66, m.inner);
        k.box('side', [288, 439, 395.2, 440.2], -W + 70, -66, m.inner);
        for (const v of [444, 471]) k.box('side', [290, v, 393, v + 22], -W + 72, -68, k.paint(o.white ? '#c5c7ca' : '#141517', { roughness: 0.8 }));
      }
    },
  };
}
export const MASTERFRAME_600 = look(false);
export const MASTERFRAME_600_MESH = look(true);
