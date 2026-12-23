/**
 * Popular cases drawn as the real thing, one entry per case in STYLES. All sizes in mm, in each side's own frame (see
 * caseKit.ts). Measurements and sources in docs/CASE_LOOKS.md.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import { CaseKit, type CaseMats, type CaseRegistry, type Face, type Hole, type Pattern, type Rect } from './caseKit';
import { back, feet, frame, glassPanel, ports, shroud, thumb, tray, type BackSpec, type CaseLayout, type FootSpec, type Port, type ShroudSpec, type TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
  /** Which side panel is on the glass side. */
  side: 'glass' | 'mesh' | 'solid';
  /** Whether a fan position (its id) has any fans switched on, for panels that change with it. */
  fans: (zone: string) => boolean;
  /** Built-in lighting, made only where the case has it. */
  light: () => THREE.Material;
}
type Draw = (k: CaseKit, L: CaseLayout, o: CaseOptions) => void;
interface CaseStyle {
  back: BackSpec;
  /** Left out where the feet are drawn with the bottom. */
  feet?: FootSpec;
  /** The maker's accent colour (USB tongues, tabs). */
  accent?: string;
  /** Colour of the inside, where every version has the same one. */
  inner?: string;
  /** 1 where coloured versions keep a black frame, back and inside (Y60). */
  twoTone?: 1;
  /** Where the tray ends, when it stops short of the front. */
  trayEnd?: number;
  tray: TraySpec;
  shroud?: ShroudSpec;
  /** Where the front panel starts (mm from the back): the tray and shroud end there. */
  front1: number;
  front: Draw;
  /** Extra details inside. */
  inside?: Draw;
  /** Hidden when looking straight down, so the parts show. */
  top: Draw;
  bottom: Draw;
  /** Both side panels. */
  sides: Draw;
}

/** Points given from the glass side, as case-frame depth (from the far side panel). */
const across = (k: CaseKit, w: number) => k.W - w;
/** The steel frame seen behind a side panel: its opening [from the back, from the top, ..]. */
const sideFrame = (k: CaseKit, x1: number, open: Rect, rad = 3) => k.plate('side', [k.rx, 0, x1, k.floor], -6, -4.6, k.m.inner, [{ r: open, rad }]);

/** Corsair's sails, h mm tall, centred on (u, v). */
function sails(k: CaseKit, f: Face, u: number, v: number, h: number, d: number) {
  const s = h / 12;
  for (const [x, top, w] of [[-5.6, 1.5, 3.4], [-2.2, -2, 3.8], [1.8, -5.6, 4.4]] as const) {
    k.plate(f, ([[x, 5.4], [x + 0.3, top + 3], [x + w * 0.75, top], [x + w * 0.6, top + 4], [x + w * 0.95, 5.4]] as [number, number][]).map(([a, b]) => [u + a * s, v + b * s]), d, d + 0.3, k.m.logo);
  }
}

/** The long rounded edges of a roof (`low` 0) or base rail (`low` 1), R mm in radius (the North: 10), on both sides, `on` mm further than the curve. */
function roundEdges(k: CaseKit, d0: number, d1: number, low: 0 | 1, R = 10, on = low ? 4 : 2) {
  const arc = (r: number): [number, number][] => Array.from({ length: 7 }, (_, i) => [R - r * Math.cos((i * Math.PI) / 12), R - r * Math.sin((i * Math.PI) / 12)]);
  const edge: [number, number][] = [[0, R + on], ...arc(R), ...arc(R - 2).reverse(), [2, R + on]];
  for (const g of [0, 1]) k.plate('front', edge.map(([w, h]) => [g ? k.W - w : w, low ? k.floor - h : h]), d0 - k.D, d1 - k.D, k.m.shell);
}

/**
 * HYTE's slots (Y70, Y60): 5 mm wide, 10.7 mm apart, running forward from the back, bending 45 degrees round the cut corner
 * and across to the far side, nested like contour lines. `back` and `far` are where they start and end.
 */
function bentSlots(D: number, W: number, back: number, far: number, cut = 83, n = 27): [number, number][][] {
  /** The path a distance o in from the glass side and front edges. */
  const path = (o: number): [number, number][] => {
    const e = cut + o * (Math.SQRT2 - 1);
    return e > o ? [[D - e, W - o], [D - o, W - e]] : [[D - o, W - o], [D - o, W - o]];
  };
  return Array.from({ length: n }, (_, i) => {
    const o = 16 + i * 10.7;
    const [a, b] = [path(o), path(o + 5)];
    return [[back, W - o], ...a, [D - o, far], [D - o - 5, far], ...b.reverse(), [back, W - o - 5]] as [number, number][];
  }).map((p) => p.filter((q, i) => !i || q[0] !== p[i - 1]![0] || q[1] !== p[i - 1]![1]));
}

/**
 * A sheet folded into ridges: flat-topped folds `p` mm apart and `deep` mm deep, running along v ('v') or u ('u').
 * The holes really let the inside show, as on a flat mesh.
 */
function ridged(k: CaseKit, f: Face, [a, b, c, d]: Rect, run: 'u' | 'v', p: number, deep: number, d0: number, pat: Pattern) {
  const [lo, hi] = run === 'v' ? [a, c] : [b, d];
  const n = Math.round((hi - lo) / p);
  const w = (hi - lo) / n;
  const strip = (s: number, e: number): Rect => (run === 'v' ? [s, b, e, d] : [a, s, c, e]);
  for (let i = 0; i < n; i++) {
    const s = lo + i * w;
    k.mesh(f, strip(s, s + w * 0.5), d0, pat);
    k.mesh(f, strip(s + w * 0.5, s + w), d0 - deep, pat);
    for (const e of [s, s + w * 0.5]) k.box(f, strip(e - 0.4, e + 0.4), d0 - deep, d0, k.m.shell);
  }
}

/**
 * Corsair's triangle vents: a field `n` repeats of `p` mm wide from (u0, v0) down to about v1, its top and bottom edges
 * ending in half hexagons. Gives the outline to cut out of the panel and draws the triangles in it.
 */
function triField(k: CaseKit, f: Face, [u0, v0, u1, v1]: Rect, n: number, bar: number, d: number): Hole {
  const p = (u1 - u0) / n;
  const q = p / Math.sqrt(3);
  // Whole rows only, so the bottom edge ends like the top.
  const end = v0 + Math.round((v1 - v0) / q) * q;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) pts.push([u0 + i * p, v0 + q / 2], [u0 + (i + 0.5) * p, v0]);
  pts.push([u1, v0 + q / 2]);
  for (let i = n - 1; i >= 0; i--) pts.push([u0 + (i + 1) * p, end - q / 2], [u0 + (i + 0.5) * p, end]);
  pts.push([u0, end - q / 2]);
  k.mesh(f, pts, d, { k: 'tri', p, bar, at: [u0, v0 + q / 2] });
  return { pts };
}
/** Corsair's strip of ports across the top at `at` mm from the back: a square power button, [port, mm from the glass side], a square reset button. */
function corsairPorts(k: CaseKit, at: number, power: number, list: [Port, number][], reset: number) {
  const { m } = k;
  k.plate('top', [at - 6, across(k, power + 7), at + 6, across(k, power - 7)], 0, 0.9, m.trim, [], 2);
  k.ring('top', at, across(k, power), 3, 0.35, 0.9, m.logo);
  ports(k, 'top', 'v', at, list.map(([t, w]) => [t, across(k, w)]), 0, true);
  k.plate('top', [at - 3.5, across(k, reset + 3.5), at + 3.5, across(k, reset - 3.5)], 0, 0.8, m.trim, [], 1);
  for (const [, w] of list) k.box('top', [at + 11, across(k, w + 1.6), at + 11.8, across(k, w - 1.6)], 0, 0.15, m.logo);
}

/**
 * The frame of side fans beside the board, `deep` mm behind the tray's face: a panel [x0, y0, x1, y1] with a round opening
 * for each fan (heights of their centres, all `x` mm from the back) and screw slots down both sides.
 */
function sideFans(k: CaseKit, [x0, y0, x1, y1]: Rect, x: number, at: number[], deep = 28) {
  const holes: Hole[] = at.map((v) => ({ c: [x, v], rad: 57 }));
  for (const v of at) for (const u of [x - 66, x + 63]) if (u > x0 + 1 && u + 4 < x1) holes.push({ r: [u, v - 42, u + 3.5, v + 42], rad: 1.7 });
  k.plate('tray', [x0, y0, x1, y1], -deep, 1.5 - deep, k.m.inner, holes);
  k.box('tray', [x0 - 1.5, y0, x0, y1], -deep, 0, k.m.inner);
}
/** Lian Li's rubber cable flap: a sheet over an opening, slit across every 24 mm. */
function flap(k: CaseKit, r: Rect, d = 0) {
  k.plate('tray', r, d, d + 1.4, k.m.rubber, [], 5);
  for (let v = r[1] + 16; v < r[3] - 6; v += 24) k.box('tray', [r[0] + 3, v - 0.5, r[2] - 3, v + 0.5], d + 1.4, d + 1.7, k.m.dark);
}
/** Lian Li's open fan bracket beside the board, set back behind the tray: its outline, its opening, and upright slots either side. */
function openBracket(k: CaseKit, r: Rect, open: Rect, deep = 31) {
  const s: Hole[] = [];
  const n = Math.floor((r[3] - r[1] - 30) / 76);
  for (let i = 0; i < n; i++) for (const u of [open[0] - 14, open[2] + 8]) s.push({ r: [u, r[1] + 24 + i * 76, u + 6, r[1] + 86 + i * 76], rad: 3 });
  k.plate('tray', r, -deep, 1.5 - deep, k.m.inner, [{ r: open, rad: 8 }, ...s]);
  k.box('tray', [r[0] - 1.5, r[1], r[0], r[3]], -deep, 0, k.m.inner);
}
/** The fan plate under a mesh roof: one long opening, [w0, w1] from the glass side, slots along both sides. */
function roofPlate(k: CaseKit, [a, b, c, d]: Rect, [w0, w1]: [number, number]) {
  const s: Hole[] = [];
  for (let x = a + 40; x < c - 60; x += 62) for (const w of [w0 - 13, w1 + 7]) s.push({ r: [x, k.W - w - 6, x + 48, k.W - w], rad: 3 });
  k.plate('top', [a, b, c, d], -6, -5, k.m.inner, [{ r: [a + 32, k.W - w1, c - 26, k.W - w0], rad: 6 }, ...s]);
}
/** An open metal loop seen from the side (Corsair's 2500 feet): u0 to u1 at the floor, narrower at the desk, set `w` from the glass side. */
function loopFoot(k: CaseKit, u0: number, u1: number, h: number, w: number, wide: number) {
  const y = k.floor;
  const [a, b] = [u0 + h * 0.6, u1 - h * 0.6];
  k.plate('side', [[u0, y], [u1, y], [b, y + h], [a, y + h]], -w - wide, -w, k.m.shell, [{ pts: [[u0 + 7, y + 3], [u1 - 7, y + 3], [b - 3, y + h - 4], [a + 3, y + h - 4]] }]);
}

/** NZXT's first H9 (2023): the Flow and the Elite are one body with different roofs. */
function firstH9(roof: Draw): CaseStyle {
  const sq = { k: 'square', p: 8, open: 0.42 } as const;
  return {
    front1: 460,
    trayEnd: 328,
    accent: '#7a4be0',
    back: {
      slots: 7,
      vent: sq,
      ventPts: [[165, 98], [282, 98], [282, 220], [165, 220]],
      covers: { k: 'square', p: 7, open: 0.4 },
      screws: [48, 440],
      screwLen: 8,
    },
    tray: {
      holes: [
        { r: [56, 118, 222, 249], rad: 8 },
        { r: [50, 72, 116, 88], rad: 2 }, { r: [124, 72, 196, 88], rad: 2 }, { r: [204, 72, 260, 88], rad: 2 },
        { r: [58, 382, 150, 389], rad: 2 }, { r: [160, 382, 250, 389], rad: 2 },
        { r: [70, 428, 130, 438], rad: 2 }, { r: [150, 428, 210, 438], rad: 2 }, { r: [230, 428, 290, 438], rad: 2 },
      ],
      marks: [[112, 268, 206, 352]],
    },
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 2, 214, 460], -4, 0, m.glass);
      k.plate('front', [0.5, 2, 214, 460], -4.6, -4.1, m.frit, [{ r: [0.7, 28, 196, 440], rad: 1 }]);
      k.text('front', 'NZXT', 98, 402, 13, 0.1, { weight: 900, spacing: 0.04, color: k.shade(-0.3) });
      k.box('front', [215, 2, W, 460], -4, 0, m.shell);
      k.box('front', [0, 460.5, W, 464], -10, -1, m.shell);
      k.box('far', [0, 2, D - 460, 462], -2, 0, m.shell);
    },
    top: roof,
    bottom(k) {
      const { W, D, m } = k;
      const well: Rect = [34, W - 184, 432, W - 40];
      const s: Hole[] = [];
      for (let d = 40; d < 400; d += 62) for (const w of [24, 192]) s.push({ r: [d, W - w - 4, d + 54, W - w], rad: 2 });
      // The deck, its opening sunk to the vented floor.
      k.plate('bottom', [2, k.trayZ, D - 6, W - 5], -25, -23.5, m.inner, [{ r: well, rad: 4 }, ...s]);
      k.plate('bottom', [0, 0, D, W], -2, 0, m.shell, [{ r: well, rad: 4 }], 1);
      for (const r of [[well[0], well[1] - 2, well[2], well[1]], [well[0], well[3], well[2], well[3] + 2]] as Rect[]) k.box('bottom', r, -23.5, -2, m.inner);
      const win = [0, 1, 2].map((i) => [well[0] + 4 + i * 132, well[1] + 4, well[0] + 128 + i * 132, well[3] - 4] as Rect);
      k.plate('bottom', [well[0] - 6, well[1] - 6, well[2] + 6, well[3] + 6], 0, 2.4, m.dark, win.map((r) => ({ r, rad: 2 })), 3);
      for (const r of win) k.mesh('bottom', r, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Tall blocks with rounded corners at the four ends.
      for (const u of [12, 394]) for (const v of [8, W - 52]) {
        k.plate('bottom', [u, v, u + 60, v + 44], 0, 28, m.shell, [], 7);
        k.plate('bottom', [u + 4, v + 4, u + 56, v + 40], 28, 31, m.rubber, [], 6);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 2, D - 0.5, 460], -4, 0, [26, 26, 0.2, 20]);
      sideFrame(k, 459, [20, 26, 458, 442]);
      // Round holes over the whole far panel, split by two ribs and a middle rail.
      const areas = [[16, 145], [150, 300], [306, 446]].flatMap(([a, b]) => [[a!, 24, b!, 222], [a!, 228, b!, 444]] as Rect[]);
      k.plate('far', [D - 460, 2, D, 462], -2, 0, m.shell, areas.map((r) => ({ r, rad: 1 })), 1);
      for (const r of areas) k.mesh('far', r, -1, { k: 'round', p: 7, q: 7, open: 0.42 }, [], 1);
    },
    inside(k) {
      const { m } = k;
      // The long cover over the cables, vents down its middle.
      k.plate('tray', [288, 98, 327, 415], 0, 16, m.inner, [], 3);
      k.text('tray', 'NZXT', 100, 330, 9, 0.2, { weight: 900, spacing: 0.04, color: k.shade(-0.2) });
      for (let v = 124; v < 220; v += 8) k.box('tray', [305, v, 310, v + 5], 16, 16.3, m.dark);
      sideFans(k, [330, 30, 458, 456], 391, [142, 262, 382]);
      // The power supply's bracket and the drive cage plate on the back.
      frame(k, 'back', [12, 122, 92, 262], 3, 0, 1, m.shell);
      k.plate('back', [14, 284, 90, 410], 0, 1.4, m.shell, [], 4);
      for (const [u, v] of [[24, 300], [78, 300], [24, 394], [78, 394]] as const) k.disc('back', u, v, 2.4, 1.4, 2.4, m.metal);
    },
  };
}
/** Its ports, on the solid strip of the roof. */
function firstH9Ports(k: CaseKit) {
  const at = k.W - 252;
  ports(k, 'top', 'u', at, [['jack', 340], ['c', 356], ['usbY', 374], ['usbY', 393], ['power', 418, 17]], 0, true);
}

/** be quiet!'s Pure Base 501: one body, the Airflow's front all mesh, the DX's split by two lit strips. */
function pureBase501(dx: boolean): CaseStyle {
  const hex = { k: 'hex', p: 8.4, open: 0.72 } as const;
  return {
    front1: 428,
    accent: '#d9dce1',
    back: {
      slots: 7,
      slotW: 98,
      vent: hex,
      ventPts: [[97, 38], [214, 38], [214, 58], [226, 62], [226, 144], [214, 148], [214, 168], [97, 168], [97, 148], [84, 144], [84, 62], [97, 58]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      screws: [28, 432],
      screwLen: 9,
    },
    tray: {
      holes: [
        { r: [45, 40, 225, 165], rad: 8 }, { r: [272, 43, 312, 290], rad: 3 },
        { r: [252, 58, 260, 84], rad: 2 }, { r: [252, 130, 260, 156], rad: 2 }, { r: [252, 202, 260, 228], rad: 2 },
        { r: [40, 12, 80, 20], rad: 2 }, { r: [116, 12, 182, 20], rad: 2 }, { r: [204, 12, 262, 20], rad: 2 },
        { r: [160, 283, 200, 290], rad: 1 }, { r: [212, 283, 246, 290], rad: 1 },
      ],
      marks: [[40, 188, 228, 276]],
    },
    shroud: { top: [], side: [], mat: 'inner' },
    front(k, _L, o) {
      const { W, D, m } = k;
      const R = 14;
      const fine = { k: 'hex', p: 2.6, open: 0.42 } as const;
      // Seen from above: upright edges rounded, a notch in the middle for the slanted strip of ports.
      const arc = (z: number, g: 1 | -1): [number, number][] => Array.from({ length: 9 }, (_, i) => [D - R + R * Math.sin((i * Math.PI) / 16), z - g * R * Math.cos((i * Math.PI) / 16)]);
      const [far, near] = [W - 194, W - 38];
      const rim: [number, number][] = [[428, 0], ...arc(R, 1), [D, far], [424, far], [424, near], [D, near], ...arc(W - R, -1).reverse(), [428, W]];
      k.plate('top', rim, -10, 0, m.trim);
      k.plate('top', [[428, 0], ...arc(R, 1), ...arc(W - R, -1).reverse(), [428, W]], -449, -441, m.trim);
      const strip = k.slope([424, 0], [D, 18]);
      k.box(strip, [38, 0, 194, Math.hypot(D - 424, 18)], -2, 0, m.trim);
      // Trapezoids of ribbed trim above and below the mesh, the name on the lower one.
      k.plate('front', [[14, 10], [38, 10], [38, 18], [193, 18], [193, 10], [W - 14, 10], [201, 32], [30, 32]], -3, 0, m.trim);
      k.plate('front', [[30, 419], [201, 419], [W - 14, 441], [14, 441]], -3, 0, m.trim);
      for (let u = 34; u < 198; u += 4) {
        k.box('front', [u, 24, u + 1.2, 31], 0, 0.3, m.trim);
        if (u < 90 || u > 138) k.box('front', [u, 424, u + 1.2, 436], 0, 0.3, m.trim);
      }
      k.text('front', 'be quiet!', W / 2, 432, 7, 0.4, { weight: 800, spacing: -0.02 });
      if (dx) {
        const half = (g: (u: number) => number) => {
          k.mesh('front', ([[14, 12], [32, 35], [102, 40], [102, 410], [32, 416], [14, 439]] as const).map(([u, v]) => [g(u), v]), -0.6, fine);
          // The strip: up the middle, then out along the trim to the corners.
          const line: [number, number][] = [[12, 9], [30, 32], [102, 36.5], [106.5, 41], [106.5, 408], [102, 412.5], [30, 418], [12, 441], [15, 441], [32, 421.5], [104, 416.5], [110.5, 410], [110.5, 39], [104, 32.5], [32, 28.5], [15, 9]];
          k.plate('front', line.map(([u, v]) => [g(u), v]), 0.1, 0.9, o.light());
        };
        half((u) => u);
        half((u) => W - u);
        k.box('front', [101, 32, W - 101, 419], -3, 0, m.trim);
      } else k.mesh('front', [[14, 10], [30, 32], [201, 32], [W - 14, 10], [W - 14, 441], [201, 419], [30, 419], [14, 441]], -0.6, fine);
      // The mesh follows the rounded edges.
      const n = 4;
      for (let i = 0; i < n; i++) {
        const at = (j: number, right: boolean): [number, number] => {
          const a = (j * Math.PI) / 2 / n;
          return right ? [D - R + R * Math.cos(a), W - R + R * Math.sin(a)] : [D - R + R * Math.sin(a), R - R * Math.cos(a)];
        };
        const len = 2 * R * Math.sin(Math.PI / 4 / n);
        for (const right of [false, true]) k.mesh(k.corner(at(i, right), at(i + 1, right)), [0, 10, len + 0.05, 441], -0.3, fine);
      }
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [428, 10, D - R, 441] : [R, 10, D - 428, 441], -2, 0, m.shell);
      // Ports on the strip.
      ports(k, strip, 'u', 15, [['c', 61], ['jack', 139]], 0);
      for (const w of [74, 90]) ports(k, strip, 'v', w, [['usb', 15]], 0);
      k.plate(strip, [104, 9, 126, 21], 0, 0.8, m.trim, [], 2);
      k.box(strip, [109, 14.4, 121, 15.6], 0.8, 1, m.dark);
      k.disc(strip, 153, 15, 3.4, 0, 0.8, m.trim);
      k.disc(strip, 167, 15, dx ? 3.4 : 1.2, 0, 0.8, dx ? m.trim : m.logo);
      // The steel front behind, open for the fans.
      k.plate('front', [4, 4, W - 4, 445], 426 - D, 427 - D, m.inner, [{ r: [42, 26, 190, 396], rad: 6 }]);
      if (dx) k.box('side', [414, 22, 420, 322], -22, -19, o.light());
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [32, W - 202, 330, W - 30];
      k.plate('top', [0, 0, 428, W], -2, 0, m.shell, [{ r: [20, W - 215, 370, W - 16], rad: 10 }], 2);
      // The magnetic cover, its mesh a step lower.
      k.plate('top', [21, W - 214, 369, W - 17], -0.8, 0.6, m.trim, [{ r, rad: 8 }], 10);
      k.mesh('top', r, -0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 8, m.dark);
      k.text('top', 'be quiet!', 351, W / 2, 9, 0.7, { weight: 800, spacing: -0.02, turn: -Math.PI / 2, color: k.shade(-0.25) });
      const s: Hole[] = [];
      for (let d = 40; d < 320; d += 72) for (const w of [38, 184]) s.push({ r: [d, W - w - 6, d + 60, W - w], rad: 3 });
      k.plate('top', [4, 6, 426, W - 6], -5, -3.8, m.inner, [{ r: [36, W - 176, 326, W - 50], rad: 5 }, ...s]);
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [26, 42, 200, W - 46];
      k.plate('bottom', [0, 0, 428, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'slot', p: 9, q: 40, open: 0.5 });
      k.plate('bottom', [16, 36, 210, W - 40], 0, 2.4, m.dark, [{ r, rad: 2 }], 2);
      k.mesh('bottom', r, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      for (const w of [3, W - 37]) {
        loopFoot(k, 24, 78, 14, w, 34);
        loopFoot(k, 352, 406, 14, w, 34);
      }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 427, [18, 20, 408, 428], 12);
      // Steel, or glass on the version sold as Airflow Window.
      if (o.side === 'solid') k.plate('side', [1, 1, 427, 447], -2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [1, 1, 427, 447], -4, 0, [16, 18, 18, 18]);
      k.plate('far', [D - 427, 1, D - 1, 447], -2, 0, m.shell, [], 1);
      // The panels' finger pulls at the back.
      for (const u of [1.5, k.W - 5.5]) k.box('back', [u, 172, u + 4, 290], 0, 0.5, m.rubber);
    },
    inside(k) {
      const { m } = k;
      // Plates for drives in front of the cable opening, and the cover holding the name.
      k.plate('tray', [316, 44, 392, 284], 0, 2, m.inner, [], 3);
      for (const u of [326, 384]) for (const v of [54, 126, 202, 274]) k.disc('tray', u, v, 3.4, 2, 3.4, m.dark);
      k.plate('tray', [282, 143, 392, 191], 2, 12, m.inner, [], 3);
      k.text('tray', 'be quiet!', 354, 166, 9, 12.1, { weight: 800, spacing: -0.02, color: k.shade(-0.2) });
      // The shroud's side runs on past its top, which stops where a long radiator hangs.
      const end = k.floor - 3;
      k.box('side', [354, 325, 424, end], -6.5, -5, m.inner);
    },
  };
}

const STYLES: Record<CaseLookId, CaseStyle> = {
  'lancool-216': {
    front1: 438,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 7.5, open: 0.72 },
      ventShape: 'square',
      covers: { k: 'slot', p: 5, q: 28, open: 0.6 },
      rotates: 1,
      areas: [{ r: [179, 214, 210, 348], p: { k: 'hex', p: 7.5, open: 0.72 }, rad: 3 }],
      screws: [15],
      screwLen: 13,
    },
    feet: { len: 119, wid: 28, h: 12, rear: 13, front: 41, side: 1, slope: [3, 14], cap: 'shell' },
    tray: {
      holes: [
        { r: [98, 97, 231, 199], rad: 6 },
        { r: [75, 40, 122, 58] },
        { r: [203, 40, 251, 58] },
        { r: [372, 218, 388, 246], rad: 2 },
      ],
      plate: { r: [267, 48, 355, 345], d: 3, holes: [[276, 84, 313, 205], [276, 231, 313, 310]] },
    },
    shroud: {
      open: 1,
      top: [
        { r: [48, 62, 178, 200], p: { k: 'slot', p: 9, q: 26, open: 0.42 } },
        { r: [190, 62, 322, 200], p: { k: 'slot', p: 9, q: 26, open: 0.42 } },
      ],
      side: [],
    },
    front(k) {
      const { W, D, m } = k;
      const fine = { k: 'hex', p: 3, open: 0.5 } as const;
      // The bezel's outline from the side: 43 mm deep, its top and bottom corners cut.
      const cheek: [number, number][] = [[438, 0], [450, 0], [D, 20], [D, 452], [452, 480], [438, 480]];
      const low = cheek.map(([x, y]) => [x > 460 ? x - 4 : x, y] as [number, number]);
      for (const g of [1, -1]) {
        const at = (w0: number, w1: number): [number, number] => (g > 0 ? [-w1, -w0] : [w0 - W, w1 - W]);
        k.plate('side', cheek, ...at(0, 4), m.shell);
        k.plate('side', low, ...at(4, 13), m.frit);
        k.plate('side', cheek, ...at(13, 33), m.shell);
      }
      k.mesh('front', [33, 20, W - 33, 452], -3, fine);
      const up = k.slope([450, 0], [D, 20]);
      k.mesh(up, [33, 0, W - 33, 37], -2, fine);
      k.plate(k.slope([D, 452], [452, 480]), [33, 0, W - 33, 40], -4, -2, m.shell);
      k.box('top', [438, 33, 450, W - 33], -2, 0, m.shell);
      // The frame the fans screw to, 43 mm behind the face.
      k.plate('front', [4, 6, W - 4, 474], 436.5 - D, 438 - D, m.inner, [{ r: [38, 40, W - 38, 440], rad: 6 }]);
      // Ports on the sloped corner, in a raised plate.
      k.plate(up, [[50, 30], [57, 6], [179, 6], [186, 30]], -2, 1, m.trim);
      ports(k, up, 'u', 18, [['c', 77], ['usb3', 98], ['usb3', 117], ['jack', 133], ['reset', 148, 8]], 1);
      k.plate(up, [160, 10, 176, 26], 1, 2.2, m.shell, [], 1.5);
      // The blank cover on the lower glass-side edge, where the ports can be moved.
      k.plate('side', [[440, 303], [452, 303], [468, 318], [468, 422], [452, 437], [440, 437]], 0, 0.7, m.shell);
      // Logo plate.
      k.plate('front', [[78, 461], [84, 449], [154, 449], [160, 461]], -3, 0, m.trim);
      k.text('front', 'LIAN LI', 119, 455, 5.6, 0.25, { color: '#f2f3f5', weight: 800, spacing: 0.12 });
    },
    top(k) {
      const { W, m } = k;
      k.plate('top', [k.rx, 0, 438, W], -2, 0, m.shell, [{ r: [24, 14, 432, W - 14], rad: 3 }], 2);
      k.mesh('top', [24, 14, 432, W - 14], -1, { k: 'hex', p: 3, open: 0.5 });
    },
    bottom(k) {
      const { W, m } = k;
      k.plate('bottom', [k.rx, 0, 452, W], -2, 0, m.shell, [{ r: [30, 48, 190, W - 40], rad: 3 }]);
      k.mesh('bottom', [30, 48, 190, W - 40], -1, { k: 'hex', p: 7.5, open: 0.7 });
      // The pull-out filter: a fine mesh in a thin frame, its handle at the back.
      k.plate('bottom', [k.rx, 44, 196, W - 36], 0, 2, m.dark, [{ r: [24, 50, 190, W - 42], rad: 2 }], 2);
      k.mesh('bottom', [24, 50, 190, W - 42], 1, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    },
    sides(k) {
      const { m } = k;
      const strip = { k: 'hex', p: 3.2, open: 0.45 } as const;
      sideFrame(k, 438, [30, 28, 420, 362]);
      k.plate('side', [k.rx, 362, 438, k.floor], -5, -4.7, m.inner, [{ r: [30, 374, 425, 468], rad: 3 }]);
      glassPanel(k, 'side', [k.rx - 2, 1, 437, 366], -4, 0, [9, 9, 9, 7]);
      for (const f of ['side', 'far'] as const) {
        const u = (d: number) => (f === 'side' ? d : k.D - d);
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [u(c), b, u(a), e]);
        k.plate(f, r(k.rx - 2, 368, 437, 474), -2, 0, m.shell, [{ r: r(18, 374, 431, 468), rad: 2 }], 1);
        k.mesh(f, r(18, 374, 431, 468), -1, strip, [], 2);
        k.box(f, r(k.rx, 474, 438, k.floor), -3, -1, m.shell);
        if (f === 'far') k.plate(f, r(k.rx - 2, 1, 437, 366), -2, 0, m.shell, [], 1);
      }
    },
  },

  '4000d-airflow': {
    front1: 427,
    back: {
      slots: 7,
      vent: { k: 'tri', p: 12, bar: 1.4 },
      ventShape: 'square',
      covers: { k: 'tri', p: 9, bar: 1.2 },
      vertical: 2,
      screws: [39, 414],
      screwLen: 9,
    },
    feet: { len: 36, wid: 34, h: 25, rear: 0, front: 0, side: 6, slope: [4, 9], frontPair: null, cap: 'shell' },
    tray: {
      holes: [{ r: [67, 86, 231, 191], rad: 8 }, { r: [113, 51, 146, 64] }, { r: [201, 51, 234, 64] }, { r: [318, 57, 338, 331], rad: 2 }, { r: [350, 135, 368, 162], rad: 2 }, { r: [350, 240, 368, 266], rad: 2 }],
      bar: { x: [290, 318], y: [44, 342], d: 22, m: 'inner' },
      marks: [[67, 203, 208, 307]],
    },
    shroud: { top: [{ r: [30, 60, 250, 200], p: { k: 'tri', p: 20.9, bar: 2.2 } }], side: [] },
    front(k, L) {
      const { W, D, m } = k;
      // The bezel: a frame round the plate, its inner sides slanting back into a dark channel.
      for (const g of [0, 1]) {
        const z = (w: number) => (g ? w : W - w);
        k.plate('top', [[427, z(0)], [D, z(0)], [D, z(5)], [D - 14, z(20)], [427, z(20)]], -440, -5, m.trim);
        k.box('front', g ? [W - 27, 5, W - 20, 440] : [20, 5, 27, 440], -20, -16, m.dark);
      }
      k.box('top', [427, 0, D, W], -5, 0, m.trim);
      // The bottom bar, arched between the two front legs.
      k.plate('front', [[0, 440], [W, 440], [W, 466], [W - 22, 466], [183, 450], [47, 450], [22, 466], [0, 466]], -26, 0, m.trim);
      // The steel plate: triangles cut in it, the field's top and bottom edges in half hexagons.
      const [u0, u1, v0, v1, p] = [43.4, 189.7, 26, 418, 20.9] as const;
      const q = p / Math.sqrt(3);
      const edge: [number, number][] = [];
      for (let i = 0; i < 7; i++) edge.push([u0 + i * p, v0 + q / 2], [u0 + (i + 0.5) * p, v0]);
      edge.push([u1, v0 + q / 2]);
      for (let i = 6; i >= 0; i--) edge.push([u0 + (i + 1) * p, v1 - q / 2], [u0 + (i + 0.5) * p, v1]);
      edge.push([u0, v1 - q / 2]);
      const tri = { k: 'tri', p, bar: 1.9, at: [u0, v0 + q / 2] } as { k: 'tri'; p: number; bar: number; at: [number, number] };
      const hex: [number, number][] = [0, 1, 2, 3, 4, 5].map((i) => [114.5 + Math.sin((i * Math.PI) / 3) * q, 407 - Math.cos((i * Math.PI) / 3) * q]);
      k.plate('front', [26, 5, W - 26, 440], -2, 0, m.shell, [{ pts: edge }]);
      k.mesh('front', edge, -0.5, tri, [{ pts: hex }]);
      k.plate('front', hex, -1, -0.4, m.shell);
      sails(k, 'front', 114.5, 407, 12, -0.4);
      // The fine dust filter behind it.
      k.mesh('front', [30, 10, W - 30, 436], -10, { k: 'square', p: 1.5, open: 0.4 }, [], 0, m.dark);
      k.plate('front', [4, 4, W - 4, 440], 426 - D, 427 - D, m.inner, [{ r: [48, 34, W - 48, 426], rad: 6 }]);
      void L;
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const r: Rect = [15, 15, 417, W - 16];
      k.plate('top', [0, 0, 427, W], -2, 0, m.shell, [{ r, rad: 12 }], 2);
      k.plate('top', r, -1, 0.4, m.trim, [{ r: [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], rad: 9 }], 12);
      k.mesh('top', [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], 0, { k: 'square', p: 1.7, open: 0.45 }, [], 9, m.trim);
      k.plate('top', [6, W / 2 - 14, 17, W / 2 + 14], 0, 0.6, m.accent, [], 2);
      const at = 434;
      k.plate('top', [at - 6, across(k, 92), at + 6, across(k, 78)], 0, 0.9, m.shell, [], 2);
      k.ring('top', at, across(k, 85), 3, 0.35, 0.9, m.logo);
      ports(k, 'top', 'v', at, [['usbY', across(k, 104)], ['c', across(k, 119)], ['jack', across(k, 133)]], 0, true);
      k.plate('top', [at - 3, across(k, 151), at + 3, across(k, 145)], 0, 0.8, m.shell, [], 1);
      // White marks in front of each port.
      for (const w of [104, 119, 133, 148]) k.box('top', [at + 11, across(k, w + 1.6), at + 11.8, across(k, w - 1.6)], 0, 0.15, m.logo);
      void o;
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, 50, 200, W - 42];
      k.plate('bottom', [0, 0, 427, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'tri', p: 20.9, bar: 2.2 });
      k.plate('bottom', [0, 46, 206, W - 38], 0, 3, m.dark, [{ r: [18, 52, 200, W - 44], rad: 2 }], 2);
      k.mesh('bottom', [18, 52, 200, W - 44], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      k.box('back', [100, k.floor, 140, k.floor + 4], 0, 5, m.dark);
      // Sloped braces behind the front legs.
      for (const w of [2, W - 24]) k.plate('side', [[405, k.floor], [428, k.floor], [428, 464]], -w - 22, -w, m.trim);
    },
    sides(k) {
      const { m } = k;
      sideFrame(k, 427, [20, 25, 407, 420]);
      glassPanel(k, 'side', [0, 1, 426, 440], -4, 0, [20, 20, 20, 20]);
      k.plate('far', [k.D - 426, 1, k.D, 440], -2, 0, m.shell, [], 1);
      // Upright "//4000D" at the shroud's front end.
      k.text('side', '//4000D', 402, 387, 4, -4.9, { turn: -Math.PI / 2, color: '#6a6e76' });
    },
    inside(k) {
      // The shroud's side carries on to the front, past the radiator gap in its top.
      k.box('side', [325, 343, 407, k.floor - 3], -6.5, -5, k.m.shell);
      k.text('tray', 'CORSAIR', 304, 306, 5, 22.3, { turn: Math.PI / 2, spacing: 0.35, color: '#8d929b' });
      k.box('tray', [302, 333, 306, 337], 22, 22.4, k.m.accent);
    },
  },

  'h5-flow': {
    front1: 427,
    accent: '#7a4be0',
    back: {
      slots: 7,
      vent: { k: 'round', p: 7.6, open: 0.62 },
      ventPts: [[92, 30], [207, 30], [207, 340], [183, 340], [183, 182], [92, 182]],
      covers: { k: 'round', p: 7.6, open: 0.6 },
      coverMat: 'inner',
    },
    tray: {
      holes: [{ r: [79, 83, 200, 188], rad: 8 }, { r: [232, 60, 252, 90], rad: 3 }, { r: [345, 60, 356, 78], rad: 2 }, { r: [345, 290, 356, 308], rad: 2 }],
      bar: { x: [255, 304], y: [55, 346], d: 14, m: 'inner' },
    },
    shroud: {
      open: 1,
      top: [
        { r: [40, 70, 285, 205], p: { k: 'round', p: 7.6, open: 0.5 } },
        { r: [70, 40, 130, 56] },
        { r: [190, 40, 250, 56] },
      ],
      side: [],
    },
    front(k) {
      const { W, H, D, m } = k;
      const r: Rect = [9, 11, W - 9, 413];
      k.plate('front', [0, 0, W, H], -2, 0, m.shell, [{ r }], 1);
      k.mesh('front', r, -0.8, { k: 'round', p: 2, open: 0.42 });
      k.text('front', 'NZXT', W / 2, 436.5, 12, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.24) });
      // The frame the fans screw to: one tall opening with slots beside it.
      k.plate('front', [2, 2, W - 2, 440], 426 - D, 427.5 - D, m.inner, [{ r: [44, 34, 182, 412], rad: 50 }, ...[52, 380].flatMap((v) => [22, 197].map((u) => ({ r: [u, v, u + 6, v + 36] as Rect, rad: 3 })))]);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, 73, 410, W - 7];
      k.plate('top', [k.rx, 0, 428, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'round', p: 2, open: 0.42 });
      // The seam between the mesh and the solid strip on the tray side.
      k.box('top', [k.rx, 69.5, 428, 70.3], 0, 0.1, m.dark);
      k.plate('top', [326, 13, 410, 27], 0, 0.15, m.trim, [], 7);
      ports(k, 'top', 'u', 20, [['power', 399, 13], ['usbY', 375], ['c', 354], ['jack', 336]], 0.15);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [30, 32, 200, W - 45];
      k.plate('bottom', [k.rx, 0, 428, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'round', p: 7.6, open: 0.55 });
      // Legs across the full width, their inner faces sloping in under the case.
      k.plate('side', [[k.rx, 443], [50, 443], [25, k.H - 2], [k.rx, k.H - 2]], -W, 0, m.shell);
      k.plate('side', [[385, 443], [D - 2, 443], [D - 2, k.H - 2], [412, k.H - 2]], -W, 0, m.shell);
      for (const [a, b] of [[k.rx + 1, 24], [413, D - 3]] as const) k.box('side', [a, k.H - 2, b, k.H], 2 - W, -2, m.rubber);
    },
    sides(k) {
      const { W, D, H, m } = k;
      const fine = { k: 'round', p: 2, open: 0.42 } as const;
      sideFrame(k, 427, [k.rx + 14, 24, 412, 348]);
      glassPanel(k, 'side', [k.rx, 1, 424, 350], -4, 0, [18, 26, 24, 6]);
      k.box('side', [424, 0, D - 2, 443], -4, 0, m.shell);
      k.box('side', [k.rx, 350, 25, 443], -4, 0, m.shell);
      // The strip below the glass leans in towards the bottom, with a deeper recess under it.
      const lean = k.lean(350, 0, 415, 8);
      k.plate(lean, [25, 0, 424, 65.5], -1.5, 0, m.shell, [{ r: [30, 4, 412, 62], rad: 1 }]);
      k.mesh(lean, [30, 4, 412, 62], -0.7, fine);
      k.box('side', [25, 415, 424, 443], -22, -20, m.shell);
      k.box('side', [25, 414, 424, 416], -20, -7, m.shell);
      // The latch at the glass's rear top corner.
      k.plate('side', [k.rx - 6, 16, k.rx + 3, 50], -12, 0.6, m.shell, [], 2);
      const v: Rect = [D - 416, 350, D - 22, 440];
      k.plate('far', [0, 0, D - k.rx, H - 2], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, fine);
      for (const h of [55, 412]) thumb(k, 'back', 8, h, 12);
      thumb(k, 'back', W - 78, 10, 8);
    },
    inside(k) {
      const { m } = k;
      // The cable bar's step and its nameplate.
      k.box('tray', [255, 175, 304, 185], 14, 20, m.inner);
      k.box('tray', [255, 55, 304, 175], 14, 20, m.inner);
      k.box('tray', [255, 322, 304, 346], 14, 18, m.inner);
      k.text('tray', 'NZXT', 279.5, 334, 9, 18.3, { weight: 900, spacing: 0.04, color: '#7d828b' });
    },
  },

  'h6-flow': {
    front1: 411,
    trayEnd: 250,
    accent: '#7a4be0',
    back: {
      slots: 7,
      vent: { k: 'round', p: 6.4, open: 0.62 },
      ventPts: [[103, 22], [272, 22], [272, 376], [226, 376], [226, 228], [156, 228], [156, 66], [103, 66]],
      covers: { k: 'round', p: 6.4, open: 0.6 },
      screws: [50],
      screwLen: 7,
    },
    tray: {
      holes: [{ r: [80, 122, 212, 223], rad: 5 }, { r: [70, 88, 235, 102], rad: 2 }, { r: [222, 140, 230, 156], rad: 1 }, { r: [222, 232, 230, 248], rad: 1 }, { r: [222, 320, 230, 336], rad: 1 }],
      marks: [[64, 108, 246, 372]],
    },
    front(k) {
      const { W, D, m } = k;
      const [a, b]: [number, number][] = [[411, 194], [317, W]];
      // Front glass, meeting the side glass with no pillar; a wide black band beside the angled panel.
      glassPanel(k, 'front', [0, 3, 194, 380], 407 - D, 411 - D, [1.5, 17, 21, 3]);
      k.box('front', [186, 3, 196, 380], 395 - D, 407 - D, m.shell);
      // The panel cut across the corner, with three fans behind it.
      const f = k.corner(a, b);
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      k.plate(f, [0, 3, len, 380], -2, 0, m.shell, [{ r: [6, 8, len - 6, 376] }], 1);
      k.mesh(f, [6, 8, len - 6, 376], -0.8, { k: 'round', p: 2, open: 0.42 });
      const mid = len / 2;
      k.plate(f, [2, 5, len - 2, 380], -4, -3, m.inner, [0, 1, 2].map((i) => ({ c: [mid, 73 + i * 120], rad: 57 })));
      // The wall from the tray to the fans, closing off the rear chamber.
      k.plate(k.corner([299, W - 26], [250, W - k.trayZ]), [0, 3, Math.hypot(49, k.trayZ - 26), 382], -1.5, 0, m.inner);
      // The base: a band all the way round, ports on the front.
      const [c, d]: [number, number][] = [[D, 196], [319, W]];
      const g = k.corner(c, d);
      const gl = Math.hypot(c[0] - d[0], c[1] - d[1]);
      k.box('front', [0, 380, 197, k.floor], -3, 0, m.shell);
      k.plate(g, [0, 380, gl, k.floor], -3, 0, m.shell);
      k.text(g, 'NZXT', gl / 2, 396, 11, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.24) });
      ports(k, 'front', 'u', 396, [['jack', 55], ['c', 72], ['usbY', 92], ['usbY', 114], ['power', 137, 12]]);
      k.ring('front', 137, 396, 6.8, 0.4, 0.6, m.logo);
    },
    top(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 0], [318, 0], [D - 3, W - 195], [D - 3, W], [0, W]];
      const r: Rect = [6, W - 190, 405, W - 6];
      k.plate('top', out, -3, 0, m.shell, [{ r }]);
      k.mesh('top', r, -1, { k: 'round', p: 2, open: 0.42 });
      k.box('top', [0, W - 193.4, D - 4, W - 192.8], 0, 0.1, m.dark);
    },
    bottom(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 0], [319, 0], [D, W - 196], [D, W], [0, W]];
      const well: Rect = [62, 116, 352, 270];
      // The deck the parts stand over, with the fans' opening sunk into it, and the vented floor below.
      k.plate('bottom', out, -31, -29, m.inner, [{ r: well, rad: 4 }]);
      for (const q of [[well[0] - 2, well[1] - 2, well[2] + 2, well[1]], [well[0] - 2, well[3], well[2] + 2, well[3] + 2], [well[0] - 2, well[1], well[0], well[3]], [well[2], well[1], well[2] + 2, well[3]]] as Rect[]) k.box('bottom', q, -29, -2, m.inner);
      k.plate('bottom', out, -2, 0, m.shell, [{ r: well, rad: 4 }]);
      k.mesh('bottom', well, -1, { k: 'round', p: 6.4, open: 0.6 });
      for (const r of [[18, W - 57, 42, W - 12], [18, 12, 42, 57], [377, W - 57, 401, W - 12]] as Rect[]) (k.plate('bottom', r, 0, 21, m.dark, [], 8), k.plate('bottom', [r[0] + 2, r[1] + 2, r[2] - 2, r[3] - 2], 21, 24, m.rubber, [], 7));
      // One foot stands along the angled corner.
      const f = k.corner([392, 200], [340, 252]);
      k.box(f, [0, k.floor, 73, k.floor + 21], -26, -2, m.dark);
      k.box(f, [2, k.floor + 21, 71, k.floor + 24], -24, -4, m.rubber);
    },
    sides(k) {
      const { W, D, m } = k;
      glassPanel(k, 'side', [3, 3, 411, 380], -4, 0, [17, 17, 1.5, 3]);
      k.plate('side', [0, 0, 30, 380], -7, -5, m.inner);
      k.box('side', [0, 380, D, k.floor], -3, 0, m.shell);
      frame(k, 'side', [327, 384, 383, 404], 0.8, 0, 0.3, m.shell);
      k.text('side', 'NZXT', 355, 394, 11, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.24) });
      const v: Rect = [D - 183, 8, D - 7, 376];
      k.plate('far', [D - 317, 3, D, 380], -2, 0, m.shell, [{ r: v, rad: 1 }]);
      k.mesh('far', v, -1, { k: 'round', p: 2, open: 0.42 });
      k.box('far', [D - 319, 380, D, k.floor], -3, 0, m.shell);
    },
  },

  north: {
    front1: 394,
    inner: '#444543',
    back: {
      slots: 7,
      mat: 'inner',
      coverMat: 'inner',
      rad: 8,
      vent: { k: 'slot', p: 14, q: 52, open: 0.52 },
      ventPts: [[82, 40], [192, 40], [192, 340], [145, 340], [145, 187], [82, 187]],
      covers: { k: 'slot', p: 14, q: 52, open: 0.5 },
      screws: [25, 423],
      screwLen: 8,
    },
    tray: {
      holes: [{ r: [75, 52, 222, 190], rad: 8 }, { r: [100, 30, 125, 40], rad: 2 }, { r: [205, 30, 230, 40], rad: 2 }],
      plate: { r: [292, 40, 342, 318], d: 0.8, holes: [[300, 60, 333, 173], [300, 185, 333, 298]] },
    },
    shroud: { mat: 'inner', top: [{ r: [30, 70, 190, 190], p: { k: 'slot', p: 14, q: 44, open: 0.45 } }], side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      const deep = k.paint('#25262a', { roughness: 0.7 });
      // One painted hood, 87 mm deep, with a thin lip and rounded corners.
      k.plate('front', [0, 0, W, 450], -87, 0, m.shell, [{ r: [4.5, 4.5, W - 4.5, 445.5], rad: 7 }], 10);
      // Its dark inside, sloping in to the slats.
      k.plate('front', [4.5, 4.5, W - 4.5, 445.5], -20, -3, deep, [{ r: [11, 11, W - 11, 436], rad: 4 }], 7);
      for (const v of [54, 122, 192, 260, 328, 397]) k.box('front', [11, v - 2, W - 11, v + 2], -19, -15, deep);
      k.mesh('front', [11, 11, W - 11, 436], -21, { k: 'square', p: 1.6, open: 0.45 }, [], 0, deep);
      // Ten walnut or oak slats, 9 mm wide and 18.7 mm apart.
      for (let i = 0; i < 10; i++) {
        const u = 24.5 + i * 18.7;
        k.box('front', [u - 4.5, 17, u + 4.5, 430], -15, -3, m.wood);
      }
      k.plate('front', [5, 5, W - 5, 445], 422 - D, 424 - D, m.inner, [{ r: [34, 24, W - 34, 420], rad: 12 }]);
      void o;
    },
    top(k) {
      const { W, D, m } = k;
      k.mesh('top', [12, 10, 360, W - 10], -0.6, { k: 'hex', p: 3, open: 0.5 });
      roundEdges(k, 10, 360, 0);
      k.box('top', [10, 10, 13, W - 10], -2, 0, m.shell);
      k.box('top', [357, 10, 360.5, W - 10], -2, -0.2, m.shell);
      // Ports in one line across the hood, joined by a thin dark line that fades out.
      const at = D - 33;
      const z = (w: number) => W - w;
      k.box('top', [at - 0.5, z(165), at + 0.5, z(40)], 0, 0.1, m.dark);
      k.box('top', [at - 0.3, z(183), at + 0.3, z(165)], 0, 0.1, m.trim);
      k.disc('top', at, z(40), 9.6, 0, 0.3, m.dark);
      k.disc('top', at, z(40), 8.5, 0.3, 1.6, m.metal);
      ports(k, 'top', 'v', at, [['jack', z(62)], ['jack', z(77)], ['usb', z(96)], ['usb', z(118)], ['c', z(138)]], 0.1);
      // The leather tab that lifts the lid.
      const tan = k.paint('#b5854d', { roughness: 0.8 });
      k.box('top', [4, z(123), 24, z(98)], 0, 1.4, tan);
      k.box('back', [z(123), 0, z(98), 12], 3, 4.4, tan);
      k.box('top', [4, z(123), 6, z(98)], -8, 1.4, tan);
    },
    bottom(k, _L, o) {
      const { W, D, m } = k;
      const r: Rect = [28, 40, 200, W - 45];
      k.plate('bottom', [k.rx, 10, 360, W - 10], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'slot', p: 14, q: 44, open: 0.5 }, [], 3, m.inner);
      k.plate('bottom', [k.rx, 36, 206, W - 41], 0, 2.5, m.dark, [{ r: [24, 42, 200, W - 47], rad: 2 }], 2);
      k.mesh('bottom', [24, 42, 200, W - 47], 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Round posts with a brass ring (steel on the white case).
      const band = k.paint(o.white ? '#b4b7bc' : '#b08a4f', { metalness: 0.85, roughness: 0.3 });
      for (const d of [46, D - 18]) for (const w of [26, W - 26]) (k.disc('bottom', d, w, 14, 0, 11, m.dark), k.disc('bottom', d, w, 14.4, 11, 16.5, band), k.disc('bottom', d, w, 13, 16.5, 19, m.rubber));
    },
    sides(k, _L, o) {
      const { D, W, m } = k;
      roundEdges(k, 10, 360, 1);
      sideFrame(k, 360, [k.rx + 14, 26, 350, 428]);
      if (o.side === 'mesh') {
        k.plate('side', [10, 12.5, 359, 436], -2, 0, m.shell, [{ r: [13, 15.5, 356, 433] }]);
        k.mesh('side', [13, 15.5, 356, 433], -1, { k: 'hex', p: 3, open: 0.5 });
      } else glassPanel(k, 'side', [10, 12.5, 359, 435.5], -3, 0, [14, 12, 8, 8]);
      k.plate('far', [D - 359, 12.5, D - 10, 435.5], -2, 0, m.shell);
    },
  },

  'o11-evo': {
    front1: 460,
    trayEnd: 279,
    back: {
      slots: 8,
      vent: { k: 'hex', p: 7.5, open: 0.68 },
      ventPts: [[172, 55], [258, 55], [258, 112], [270, 112], [270, 152], [258, 152], [258, 215], [172, 215], [172, 152], [159, 152], [159, 112], [172, 112]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [227, 253, 265, 407], p: { k: 'hex', p: 7.5, open: 0.68 }, rad: 2 }],
      screws: [12, 427],
      screwLen: 6,
    },
    feet: { len: 55, wid: 65, h: 18, front: 0, rear: 0, side: 0, slope: [2, 12], cap: 'shell' },
    tray: {
      holes: [{ r: [39, 110, 189, 240], rad: 8 }, { r: [24, 37, 97, 78], rad: 8, grommet: 1 }, { r: [115, 37, 189, 78], rad: 8, grommet: 1 }, ...[165, 265, 360].flatMap((v) => [209, 243].map((u) => ({ r: [u, v, u + 10, v + 20] as Rect, rad: 1 })))],
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      glassPanel(k, 'front', [0, 2, 216, 437], -5, -1, [1.5, 34, 34, 30]);
      // Brushed aluminium beside the glass, wrapping 22 mm round onto the far side, and the lit strip between them.
      k.plate('front', [219, 2, W, 437], -4, 0, m.trim, [], 2);
      k.box('front', [216.4, 2, 218.4, 437], -3, -0.4, o.light());
      k.box('far', [0, 2, 22, 437], -3, 0, m.trim);
      // Buttons round the corner.
      k.box('front', [261, 72, W, 82], 0, 0.8, m.metal);
      k.box('far', [0, 72, 14, 82], 0, 0.8, m.metal);
      k.plate('far', [8, 91, 15, 98], 0, 0.8, m.dark, [], 1.5);
      k.plate('far', [8, 106, 15, 132], 0, 0.8, m.dark, [], 1.5);
      // The port block under the front.
      k.plate('front', [[111, 441], [225, 441], [219, 458], [118, 458]], -59, -1, m.dark);
      ports(k, 'front', 'u', 449.5, [['c', 139], ['usb3', 157], ['usb3', 177], ['jack', 195]], -1);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [5, W - 213, D - 5, W - 5];
      k.plate('top', [0, W - 218, D, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'hex', p: 2.6, open: 0.45 });
      k.plate('top', [0, 0, D, W - 219], -5, 0, m.trim, [], 1);
      // The steel roof under the mesh: one long opening with fan slots along both sides.
      const slots: { r: Rect; rad: number }[] = [];
      for (let d = 45; d < 420; d += 62) for (const w of [22, 166]) slots.push({ r: [d, W - w - 6, d + 48, W - w], rad: 3 });
      k.plate('top', [4, W - 214, D - 6, W - 4], -6, -5, m.inner, [{ r: [36, W - 160, 440, W - 35], rad: 6 }, ...slots]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[27, W - 197], [401, W - 197], [401, W - 60], [283, W - 60], [283, W - 28], [62, W - 28], [62, W - 62], [27, W - 62]];
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ pts: out }], 1);
      k.mesh('bottom', out, -1.5, { k: 'hex', p: 7.5, open: 0.68 });
      k.mesh('bottom', [180, W - 256, 401, W - 199], 0.2, { k: 'hex', p: 7.5, open: 0.4 }, [], 0, m.dark);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 460, [18, 21, 444, 418], 4);
      glassPanel(k, 'side', [0, 2, 460, 437], -4, 0, [16, 19, 1.5, 19]);
      const fine = { k: 'hex', p: 3, open: 0.45 } as const;
      const [a, b]: [Rect, Rect] = [[D - 416, 14, D - 270, 425], [D - 162, 14, D - 8, 425]];
      k.plate('far', [22.5, 2, D, 441], -2, 0, m.shell, [{ r: a, rad: 2 }, { r: b, rad: 2 }]);
      for (const r of [a, b]) k.mesh('far', r, -1, fine, [], 2);
    },
    inside(k) {
      const { m } = k;
      // Rubber flaps on the step from the tray to the fan bracket.
      for (const [a, b] of [[101, 252], [255, 406]] as const) {
        k.plate('tray', [259, a, 277, b], 0, 1.4, m.rubber, [], 5);
        for (let v = a + 16; v < b - 6; v += 24) k.box('tray', [262, v - 0.5, 274, v + 0.5], 1.4, 1.7, m.dark);
      }
      // The side bracket: an open frame with long upright fan slots.
      const s: { r: Rect; rad: number }[] = [];
      for (const v of [36, 112, 188, 264, 340]) for (const u of [283, 419]) s.push({ r: [u, v, u + 6, v + 62], rad: 3 });
      k.plate('tray', [279, 6, 431, 433], -31, -29.5, m.inner, [{ r: [297, 30, 413, 410], rad: 8 }, ...s]);
      k.box('tray', [277.5, 6, 279, 433], -31, 0, m.inner);
      // The drive cage's cover and the cable grommet on the back, above the power supply.
      k.plate('back', [11, 63, 96, 222], 0, 1.2, m.shell, [{ r: [26, 96, 82, 202], rad: 2 }], 3);
      k.plate('back', [26, 96, 82, 202], 0, 0.1, m.dark);
      k.mesh('back', [26, 96, 82, 202], 0.6, { k: 'hex', p: 7.5, open: 0.6 });
      k.plate('back', [17, 25, 88, 57], 0, 1.4, m.rubber, [], 6);
      k.box('back', [24, 40.6, 81, 41.4], 1.4, 1.6, m.dark);
    },
  },

  y70: {
    front1: 470,
    trayEnd: 300,
    back: {
      slots: 7,
      slotW: 82,
      vent: { k: 'bars', p: 10.6, open: 0.6 },
      ventPts: [[166, 55], [312, 55], [312, 245], [166, 245]],
      covers: { k: 'diag', p: 7, open: 0.55 },
      vertical: 4,
      vertAt: [208, 304, 295, 412],
      screws: [18],
      screwLen: 3,
    },
    tray: {
      holes: [
        { r: [76, 140, 220, 245], rad: 26 },
        { r: [236, 70, 250, 100], rad: 3 },
        { r: [236, 160, 250, 200], rad: 3 },
        { r: [236, 300, 250, 340], rad: 3 },
      ],
      marks: [[48, 85, 146, 117], [154, 85, 252, 117]],
    },
    front(k) {
      const { W, D, m } = k;
      const a: [number, number] = [387, 0];
      const b: [number, number] = [D, 83];
      const f = k.corner(a, b);
      const len = Math.hypot(83, 83);
      // Glass on the front and across the cut corner, with only a thin seam between the panes.
      k.plate('front', [83.5, 35, 303, 422], -5, -1, m.glass);
      k.plate(f, [0.8, 35, len - 0.8, 422], -5, -1, m.glass);
      k.box('front', [303, 35, W, 422], -6, 0, m.shell);
      // Lid and base bands run right round, their outer edges sloping in.
      for (const [y0, y1, e] of [[8, 35, 0], [422, 442, 450]] as const) {
        k.box('side', [0, y0, 387, y1], -4, 0, m.shell);
        k.box(f, [0, y0, len, y1], -4, 0, m.shell);
        k.box('front', [83, y0, W, y1], -4, 0, m.shell);
        k.box('far', [0, y0, D, y1], -4, 0, m.shell);
        const s = e ? 442 : 8;
        const [c, i] = [387 - 3.3, W - 83 - 3.3 + 0]; // where the inset edge turns the corner
        k.quad([[0, s, W], [387, s, W], [c, e, W - 8], [0, e, W - 8]], m.shell);
        k.quad([[387, s, W], [D, s, W - 83], [D - 8, e, i], [c, e, W - 8]], m.shell);
        k.quad([[D, s, W - 83], [D, s, 0], [D - 8, e, 8], [D - 8, e, i]], m.shell);
        k.quad([[0, s, 0], [D, s, 0], [D - 8, e, 8], [0, e, 8]], m.shell);
      }
      // Ports on the corner's base band.
      ports(k, f, 'u', 432, [['jack', len * 0.2], ['usb3', len * 0.33], ['usb3', len * 0.68], ['c', len * 0.82]], 0, true);
      k.plate(f, [len * 0.51 - 6.5, 425.5, len * 0.51 + 6.5, 438.5], 0, 1, m.trim, [], 2);
      k.ring(f, len * 0.51, 432, 2.6, 0.35, 1.1, m.logo);
    },
    top(k) {
      const { W, D, m } = k;
      const c = 83 - 8 * 0.6;
      const out: [number, number][] = [[0, 8], [D - 8, 8], [D - 8, W - 8 - c], [D - 8 - c, W - 8], [0, W - 8]];
      k.plate('top', out, -2.5, 0, m.shell, bentSlots(D, W, 14, 14).map((pts) => ({ pts })));
    },
    bottom(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 8], [D - 8, 8], [D - 8, W - 88], [D - 86, W - 8], [0, W - 8]];
      k.plate('bottom', out, -2, 0, m.shell);
      // The deck inside, with the roof's bent slots again in front of the board.
      const deck: [number, number][] = [[4, 4], [D - 4, 4], [D - 4, W - 85], [385, W - 4], [4, W - 4]];
      k.plate('bottom', deck, -4, -2.5, m.inner);
      // A raised plinth with corner feet (its vents aren't confirmed).
      k.plate('bottom', [[40, 35], [430, 35], [430, W - 100], [370, W - 32], [40, W - 32]], 0, 12, m.trim);
      for (const r of [[24, W - 62, 60, W - 26], [24, 26, 60, 62], [408, 26, 444, 62]] as Rect[]) k.plate('bottom', r, 0, 20, m.rubber, [], 8);
      k.box(k.corner([382, 32], [442, 92]), [18, 450, 68, 470], -22, 0, m.rubber);
    },
    sides(k) {
      const { D, H, m } = k;
      k.box('side', [0, 35, 18, 422], -6, 0, m.shell);
      k.plate('side', [18, 35, 386.2, 422], -5, -1, m.glass);
      // The far side: 27 slots running down the front part, then back along the bottom.
      const ls: Hole[] = [];
      for (let i = 0; i < 27; i++) {
        const u = 17 + i * 10.4;
        const v = 420 - i * 10.4;
        ls.push({ pts: [[u, 37], [u + 5, 37], [u + 5, v - 5], [D - 20, v - 5], [D - 20, v], [u, v]] });
      }
      k.plate('far', [0, 35, D, 422], -2.5, 0, m.shell, ls);
      void H;
    },
    inside(k) {
      const { D, W, m } = k;
      // Bars that fan out across the rear vent and the side fan wall.
      for (const [f, a, b, y0, y1, d] of [['back', 166, 312, 60, 245, -1.4], ['tray', 313, 425, 64, 366, -8]] as const) {
        for (let i = 0; i < 9; i++) {
          const v = y0 + ((y1 - y0) * i) / 9;
          const drop = i * i * 0.9;
          if (v + drop + 4 < y1) k.plate(f, [[a, v], [b, v + drop], [b, v + drop + 4], [a, v + 4]], d, d + 1.2, m[f === 'back' ? 'shell' : 'inner']);
        }
      }
      k.plate('tray', [300, 37, D - 6, 420], -11, -9, m.inner, [{ r: [313, 60, 425, 368], rad: 3 }]);
      k.mesh('tray', [313, 60, 425, 368], -10, { k: 'bars', p: 10.6, open: 0.6 }, [], 3, m.inner);
      k.box('tray', [298.5, 37, 300, 420], -11, 0, m.inner);
      // The round cooler plate with its H-shaped slot, in the slanted opening.
      k.plate('tray', [[96, 146], [150, 146], [166, 175], [160, 215], [128, 226], [92, 215], [84, 180]], -3, -1, m.inner, [{ r: [98, 160, 107, 205], rad: 4 }, { r: [147, 160, 156, 205], rad: 4 }, { r: [114, 178, 140, 187], rad: 4 }]);
      // The deck's slots, drawn dark on its face.
      for (const pts of bentSlots(D, W, 60, 118).slice(0, 14)) k.plate('bottom', pts.map(([u, v]) => [Math.max(200, u), v]), -4.4, -4, m.dark);
      // Storage covers and nameplate on the back.
      for (const z of [28, 62]) {
        k.plate('back', [z, 106, z + 31, 240], 0, 1.5, m.shell, [], 8);
        for (const v of [117, 229]) (k.disc('back', z + 15.5, v, 8, 1.5, 6, m.metal), k.disc('back', z + 15.5, v, 3, 6, 6.2, m.dark));
      }
      k.plate('back', [205, 250, 310, 288], 0, 1.2, m.shell, [], 4);
      k.text('back', 'HYTE', 257, 269, 6, 1.4, { weight: 800, spacing: 0.2, color: k.shade(-0.3) });
    },
  },

  nr200p: {
    front1: 357,
    accent: '#7a4be0',
    back: {
      slots: 3,
      slotW: 100,
      vent: { k: 'round', p: 8, open: 0.55 },
      ventPts: [[88, 26], [155, 26], [155, 62], [104, 62], [104, 175], [88, 175]],
      covers: { k: 'square', p: 8, open: 0.5 },
      coverMat: 'dark',
      vertical: 2,
      vertAt: [108, 66, 152, 180],
    },
    feet: { len: 42, wid: 38, h: 18, front: 22, rear: 12, side: 4, slope: [3, 24], cap: 'trim' },
    tray: { holes: [{ r: [45, 58, 173, 181], rad: 6 }, { r: [205, 180, 310, 230], rad: 3 }] },
    front(k) {
      const { W, D, m } = k;
      // One closed panel wrapping round both side edges.
      const arc = (z: number, g: 1 | -1): [number, number][] => Array.from({ length: 9 }, (_, i) => [D - 18 + 18 * Math.sin((i * Math.PI) / 16), z - g * 18 * Math.cos((i * Math.PI) / 16)]);
      const rim: [number, number][] = [[357, 0], ...arc(18, 1), ...arc(W - 18, -1).reverse(), [357, W]];
      k.plate('top', rim, -274, -14, m.shell);
      const slot: [number, number][] = [[357, 0], ...arc(18, 1), [D, W - 147], [357, W - 147]];
      k.plate('top', slot, -14, 0, m.shell);
      k.plate('top', [[357, W - 50], [D, W - 50], ...arc(W - 18, -1).reverse(), [357, W]], -14, 0, m.shell);
      // The outlined hexagon badge.
      const hex = (s: number): [number, number][] => [[-14, 0], [-8, -11.5], [8, -11.5], [14, 0], [8, 11.5], [-8, 11.5]].map(([a, b]) => [W / 2 + a! * s, 190 + b! * s]);
      k.plate('front', hex(1), 0, 0.25, k.paint(k.shade(-0.3)), [{ pts: hex(0.93) }]);
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const grey = o.white ? k.paint('#6d6f70', { roughness: 0.7 }) : m.trim;
      // One fine mesh lid with a smooth stripe along it and a recess for the ports at the front.
      const out: [number, number][] = [[5, 3], [366, 3], [372, 12], [372, W - 147], [354, W - 147], [354, W - 50], [372, W - 50], [372, W - 12], [366, W - 3], [5, W - 3]];
      const stripe: Rect = [5.5, W - 168, 371.5, W - 149];
      k.mesh('top', out, 0.4, { k: 'round', p: 2.6, open: 0.3 }, [], 0, grey);
      k.box('top', stripe, 0.5, 0.7, grey);
      k.box('top', [5, 0, 357, 3], -2, 0, m.shell);
      k.box('top', [5, W - 3, 357, W], -2, 0, m.shell);
      k.box('top', [354, W - 147, D - 2, W - 50], -14, -5, m.dark);
      const at = 365;
      ports(k, 'top', 'v', at, [['reset', W - 57, 6], ['usb3', W - 71], ['usb3', W - 115], ['jack', W - 131]], -5);
      const hex: [number, number][] = [[-5, -10], [5, -10], [8, 0], [5, 10], [-5, 10], [-8, 0]].map(([a, b]) => [at + a!, W - 95 + b!]);
      k.plate('top', hex, -5, -3.4, m.trim);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [D - 341, 31, D - 47, 154];
      k.plate('bottom', [k.rx, 2, 357, W - 2], -2, 0, m.shell, [{ r, rad: 8 }]);
      k.mesh('bottom', r, 0.2, { k: 'hex', p: 3, open: 0.5 }, [], 8, m.dark);
      // Long rounded slots in the floor above the filter.
      const s: Hole[] = [];
      for (let d = 60; d < 300; d += 62) for (let z = 40; z < 145; z += 12) s.push({ r: [d, z, d + 50, z + 6], rad: 3 });
      k.plate('bottom', [k.rx, 4, 355, W - 4], -9, -8, m.inner, s);
    },
    sides(k, _L, o) {
      const { W, D, m } = k;
      const vent = { k: 'round', p: 9.4, q: 15.6, open: 0.45 } as const;
      sideFrame(k, 357, [k.rx + 14, 32, 343, 253], 4);
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
        k.box(f, r(k.rx, 0, 357, 8.5), -3, 0, m.shell);
        if (f === 'side' && o.side === 'glass') glassPanel(k, 'side', [10, 9, 356.5, 273], -4, 0, [18, 27, 20, 27], 1, m.dark); // black border on the white case too
        else {
          k.plate(f, r(k.rx, 9, 356.5, 274), -2, 0, m.shell, [{ r: r(28, 53, 330, 231), rad: 1 }], 1);
          k.mesh(f, r(28, 53, 330, 231), -0.7, vent);
          k.mesh(f, r(28, 53, 330, 231), -3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
        }
      }
    },
    inside(k) {
      const { m } = k;
      // The power supply's plate of round holes beside the board.
      k.plate('tray', [198, 58, 330, 172], 0, 1.4, m.inner, [{ r: [206, 66, 322, 164], rad: 3 }], 3);
      k.mesh('tray', [206, 66, 322, 164], 0.7, { k: 'round', p: 9.4, open: 0.5 }, [], 3, m.inner);
      // The wall socket on the back.
      k.plate('back', [12, 18, 56, 41], 0, 1.6, m.shell, [], 3);
      k.plate('back', [20, 20, 48, 39.5], 1.6, 2.4, m.dark, [], 4);
      for (const u of [27, 34, 41]) k.box('back', [u - 0.9, 26, u + 0.9, 33], 2.4, 2.6, m.metal);
      // The bracket over the horizontal slots' screws, which sticks out at the back.
      k.box('back', [122, 196, 136, 258], 0, 6.5, m.dark);
    },
  },

  'lancool-207': {
    front1: 420,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 7.5, open: 0.7 },
      ventPts: [[19, 22], [199, 22], [199, 355], [142, 355], [142, 212], [75, 212], [75, 46], [19, 46]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [19, 366, 172, 435], p: { k: 'hex', p: 7.5, open: 0.7 }, rad: 2 }],
      screws: [12],
      screwLen: 3,
    },
    feet: { len: 121, wid: 25, h: 12, front: 28, rear: 0, side: 1, slope: [2, 8], cap: 'shell' },
    tray: {
      holes: [{ r: [43, 72, 228, 213], rad: 8 }, { r: [257, 68, 285, 213], rad: 3 }, { r: [257, 227, 285, 332], rad: 3 }, { r: [32, 31, 86, 50], rad: 2 }, { r: [151, 31, 206, 50], rad: 2 }, { r: [317, 31, 372, 50], rad: 2 }, ...[330, 360, 390].map((u) => ({ r: [u - 1.5, 236, u + 1.5, 296] as Rect, rad: 1 }))],
      plate: { r: [308, 94, 352, 209], d: 0.6, holes: [[313, 99, 347, 204]] },
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      // The shell's outline from above: its front corners cut back.
      const plan: [number, number][] = [[420, 0], [441, 0], [D, 20], [D, W - 20], [441, W], [420, W]];
      const fine = { k: 'hex', p: 3, open: 0.5 } as const;
      k.plate('top', plan, -444, -353, m.shell);
      k.plate('top', plan, -5, 0, m.shell);
      const cs = [k.corner([441, 0], [D, 20]), k.corner([D, W - 20], [441, W])];
      const cl = Math.hypot(15, 20);
      for (const [i, f] of cs.entries()) {
        const r: Rect = i ? [0, 5, cl - 5, 353] : [5, 5, cl, 353];
        k.plate(f, [0, 5, cl, 353], -2, -0.4, m.shell, [{ r }]);
        k.mesh(f, r, -1, fine);
      }
      k.mesh('front', [20, 5, W - 20, 353], -1, fine);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [420, 5, 441, 353] : [15, 5, 36, 353], -2, 0, m.shell);
      // The frame behind the mesh, with one tall opening for the fans.
      k.plate('front', [3, 6, W - 3, 352], 420 - D, 422 - D, m.inner, [{ r: [38, 44, 180, 334], rad: 40 }]);
      k.text('front', 'LIAN LI', W / 2, 426, 9, 0.2, { color: o.white ? '#3a3d42' : '#d9dce1', weight: 800, spacing: 0.12 });
      // Ports on the strip along the top.
      const at = D - 16;
      const z = (w: number) => W - w;
      ports(k, 'top', 'v', at, [['c', z(46)], ['jack', z(74)], ['usb3', z(146)], ['usb3', z(176)]]);
      k.plate('top', [[at - 4, z(116)], [at - 4, z(102)], [at + 4, z(98)], [at + 4, z(120)]], 0, 0.8, m.trim);
      k.ring('top', at, z(109), 2.2, 0.3, 0.8, m.logo);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [14, 9, 408, W - 9];
      k.plate('top', [0, 0, 419.4, W], -2, 0, m.shell, [{ r, rad: 2 }, { r: [413, W - 147, 420, W - 73], rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'hex', p: 3, open: 0.5 });
      k.box('back', [70, 0, 150, 10], 0, 8, m.shell);
    },
    bottom(k) {
      const { W, m } = k;
      k.plate('bottom', [0, 0, 440, W], -2, 0, m.shell, [{ r: [262, W - 194, 432, W - 25], rad: 2 }]);
      // The slide-out filter: 3 by 8 windows of fine mesh.
      const w: Hole[] = [];
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) w.push({ r: [256 + i * 23, W - 193 + j * 57, 275 + i * 23, W - 141 + j * 57], rad: 1 });
      k.plate('bottom', [252, W - 198, 444, W - 21], 0, 2.4, m.dark, w, 2);
      k.mesh('bottom', [254, W - 196, 442, W - 23], 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      k.box('bottom', [436, W - 130, 452, W - 90], 0, 4, m.dark);
    },
    sides(k) {
      const { D, m } = k;
      const fine = { k: 'hex', p: 3.2, open: 0.48 } as const;
      sideFrame(k, 420, [14, 24, 414, 350]);
      glassPanel(k, 'side', [0, 2, 419.4, 353.5], -4, 0, [14, 22, 10, 6]);
      k.plate('side', [0, 354.5, 419.4, 450], -2, 0, m.shell, [{ r: [6, 360, 414, 440], rad: 2 }], 1);
      k.mesh('side', [6, 360, 414, 440], -1, fine, [], 2);
      const v: Rect = [D - 260, 366, D - 20, 425];
      k.plate('far', [36.6, 2, D, 450], -2, 0, m.shell, [{ r: v, rad: 2 }], 1);
      k.mesh('far', v, -1, fine, [], 2);
      for (const h of [363, 432]) thumb(k, 'back', k.W - 8, h, 9);
    },
    inside(k) {
      const { W, D, m } = k;
      // The stepped cover over the power supply, vented on top.
      const r: Rect = [272, 40, 408, W - 25];
      k.plate('top', [265, k.trayZ, 416, W - 6], -333.5, -332, m.inner, [{ r, rad: 3 }]);
      k.mesh('top', r, -332.7, { k: 'hex', p: 7.5, open: 0.6 }, [], 3, m.inner);
      k.box('side', [265, 332, 416, 354], -7.5, -6, m.inner);
      k.box('back', [k.trayZ, 332, W - 6, 440], -266.5, -265, m.inner);
      // The midplate round the two fans that blow up at the card.
      const z = W - 102;
      k.plate('top', [2, k.trayZ, 265, W - 6], -361.5, -360, m.inner, [75, 195].map((d) => ({ c: [d, z] as [number, number], rad: 57 })));
      // The wall socket on the back.
      k.plate('back', [180, 372, 211, 396], 0, 1.4, m.dark, [], 3);
      for (const u of [188.5, 195.5, 202.5]) k.box('back', [u - 0.9, 381, u + 0.9, 388], 1.4, 1.6, m.metal);
    },
  },

  'xt-pro-ultra': {
    front1: 436,
    back: {
      slots: 7,
      vent: { k: 'brick', p: 12, q: 12.8 },
      ventPts: [[107, 42], [200, 42], [200, 86], [220, 86], [220, 147], [200, 147], [200, 190], [107, 190], [107, 147], [87, 147], [87, 86], [107, 86]],
      covers: { k: 'brick', p: 12, q: 12.8 },
      areas: [{ r: [161, 206, 212, 360], p: { k: 'brick', p: 12, q: 12.8 }, rad: 2 }],
      screws: [30, 435],
      screwLen: 10,
    },
    feet: { len: 54, wid: 36, h: 25, front: 14, rear: 1, side: 2, slope: [3, 9], cap: 'shell' },
    tray: {
      holes: [
        { r: [42, 92, 217, 219], rad: 6 },
        { r: [240, 83, 277, 219], rad: 6 },
        { r: [240, 237, 277, 341], rad: 6 },
        { r: [127, 66, 178, 84], rad: 5 },
        { r: [187, 66, 238, 84], rad: 5 },
        { r: [60, 44, 112, 82], rad: 3 },
        { r: [35, 347, 260, 364], rad: 2 },
      ],
      plate: { r: [282, 44, 408, 352], d: 8, holes: [] },
    },
    shroud: { top: [{ r: [24, 60, 376, 190], p: { k: 'brick', p: 12, q: 12.8 } }], side: [] },
    front(k) {
      const { W, D, m } = k;
      const r: Rect = [32, 2, W - 33, 472];
      k.plate('front', [0, 0, W, 474], -2.5, 0, m.shell, [{ r }], 1.5);
      k.mesh('front', r, -0.8, { k: 'round', p: 2.4, open: 0.45 });
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [436.6, 0, D, 474] : [0, 0, 13.4, 474], -3, 0, m.shell);
      k.box('top', [436.6, 0, D, W], -3, 0, m.shell);
      k.plate('front', [3, 4, W - 3, 472], 434.5 - D, 436 - D, m.inner, [{ r: [46, 28, W - 46, 446], rad: 60 }]);
      // The pull tab under the front, with the name in low relief.
      k.plate('front', [[73, 474], [157, 474], [150, 483], [80, 483]], -12, 0, m.shell);
      k.text('front', 'PHANTEKS', W / 2, 478.5, 3.4, 0.15, { color: k.shade(-0.35), spacing: 0.2 });
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [D - 418, W - 198, D - 41, W - 30];
      k.plate('top', [0, 0, 436, W], -2, 0, m.shell, [{ r, rad: 4 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 2, open: 0.42 }, [], 4);
      const at = W - 212;
      k.disc('top', D - 48, at, 7.8, 0, 0.2, m.dark);
      k.disc('top', D - 48, at, 7, 0.2, 1.3, m.metal);
      ports(k, 'top', 'u', at, [['reset', D - 66, 6], ['jack', D - 79], ['c', D - 95], ['usb', D - 119]]);
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, W - 176, 196, W - 34];
      k.plate('bottom', [0, 0, 448, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'brick', p: 12, q: 12.8 });
      k.plate('bottom', [0, W - 180, 202, W - 30], 0, 2.6, m.dark, [{ r: [18, W - 174, 196, W - 36], rad: 2 }], 2);
      k.mesh('bottom', [18, W - 174, 196, W - 36], 1.3, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      k.box('back', [95, k.floor, 145, k.floor + 4], 0, 6, m.dark);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 436, [16, 22, 424, 455]);
      glassPanel(k, 'side', [0, 2, 436, 474], -4, 0, [26, 25, 27, 102]);
      k.plate('far', [D - 436, 2, D, 474], -2, 0, m.shell);
      // Pull tabs on both panels' back edges.
      for (const u of [1.5, k.W - 5.5]) k.plate('back', [u, 203, u + 4, 280], 0, 5, m.dark, [], 1.5);
    },
    inside(k) {
      k.plate('tray', [294, 104, 316, 168], 8, 8.4, k.m.dark, [], 4);
      k.plate('tray', [294, 226, 316, 290], 8, 8.4, k.m.dark, [], 4);
    },
  },

  'lancool-iii': {
    front1: 484,
    back: {
      slots: 8,
      vent: { k: 'hex', p: 9, open: 0.7 },
      ventPts: [[100, 65], [215, 65], [215, 188], [205, 194], [150, 194], [146, 186], [100, 186]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [
        { r: [100, 21, 200, 52], p: { k: 'hex', p: 9, open: 0.7 }, rad: 2 },
        { r: [158, 200, 212, 375], p: { k: 'hex', p: 9, open: 0.7 }, rad: 2 },
      ],
      screws: [],
    },
    tray: {
      holes: [{ r: [64, 66, 229, 206], rad: 6 }, { r: [20, 24, 92, 42], rad: 3 }, { r: [168, 24, 242, 42], rad: 3 }, { r: [430, 48, 436, 360], rad: 3 }],
      plate: { r: [262, 48, 319, 372], d: 2, holes: [] },
      bar: { x: [320, 385], y: [27, 372], d: 12, m: 'inner' },
    },
    shroud: { open: 1, top: [21, 144, 267].map((d) => ({ r: [d, 98, d + 116, 208] as Rect, p: { k: 'slot', p: 12, q: 40, open: 0.5 } as const })), side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      const fine = { k: 'hex', p: 3, open: 0.5 } as const;
      // The face is flat only in the middle; smooth brushed strips slant back to the sides, and so do its top and bottom.
      const [a, b, d0] = [36, W - 36, 500];
      const len = Math.hypot(D - d0, a);
      const strips = [
        [k.corner([d0, 0], [D, a]), [[0, 0], [len, 20], [len, 470], [0, 490]]],
        [k.corner([D, b], [d0, W]), [[0, 20], [len, 0], [len, 490], [0, 470]]],
      ] as [THREE.Matrix4, [number, number][]][];
      for (const [f, pts] of strips) k.plate(f, pts, -2, 0, m.trim);
      k.mesh('front', [a, 20, b, 470], -1.5, fine);
      for (const w of [a, b - 1.5]) k.box('front', [w, 20, w + 1.5, 470], -3, -0.2, m.frit);
      const up = k.slope([d0, 0], [D, 20]);
      const sl = Math.hypot(D - d0, 20);
      k.plate(up, [[0, 0], [W, 0], [b, sl], [a, sl]], -2, 0, m.shell);
      k.plate(k.slope([D, 470], [d0, 490]), [[a, 0], [b, 0], [W, sl], [0, sl]], -2, 0, m.trim);
      // The part behind the slants, level with the side doors.
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [485, 0, d0, 490] : [D - d0, 0, D - 485, 490], -2, 0, m.trim);
      k.box('top', [485, 0, d0, W], -2, 0, m.shell);
      k.box('bottom', [485, 0, d0, W], -2, 0, m.trim);
      // Trapezoids at the top and bottom of the mesh; the lower one holds the name.
      k.plate('front', [[80, 20], [157, 20], [147, 34], [90, 34]], -1.5, 0, m.trim);
      k.plate('front', [[90, 456], [147, 456], [157, 470], [80, 470]], -1.5, 0, m.trim);
      k.text('front', 'LIAN LI', W / 2, 463.5, 7, 0.3, { color: o.white ? '#4a4d53' : '#d9dce1', weight: 800, spacing: 0.12 });
      // Ports in one line on the slope in front of the roof mesh.
      ports(k, up, 'u', 15, [['jack', 86], ['reset', 98, 7]]);
      ports(k, up, 'u', 15, [['c', 75], ['usb3', 146], ['usb3', 162]], 0, true);
      k.plate(up, [[105, 9], [133, 9], [127, 21], [111, 21]], 0, 0.5, m.metal);
      k.plate(up, [[106.6, 10], [131.4, 10], [126.3, 20], [111.7, 20]], 0.5, 1, m.trim);
      // The frame the fans screw to.
      k.plate('front', [4, 6, W - 4, 486], 484 - D, 485.5 - D, m.inner, [{ r: [48, 44, W - 48, 466], rad: 8 }]);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [4, 5, 480, W - 5];
      k.plate('top', [0, 0, 484.4, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'hex', p: 3, open: 0.5 });
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, W - 178, 214, W - 62];
      k.plate('bottom', [0, 0, 485, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.plate('bottom', [0, W - 183, 228, W - 56], 0, 3, m.dark, [{ r: [20, W - 178, 220, W - 61], rad: 2 }], 2);
      k.mesh('bottom', [20, W - 178, 220, W - 61], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Four long feet, their ends and sides sloping in.
      for (const d of [0, 363]) for (const z of [W - 51, W - 227]) {
        const [s, e] = d ? [30, 14] : [14, 30];
        k.taper('bottom', [d, z, d + 121, z + 40], [d + s, z + 6, d + 121 - e, z + 34], 0, 29, m.trim);
        k.box('bottom', [d + s + 3, z + 9, d + 118 - e, z + 31], 29, 32, m.rubber);
      }
    },
    sides(k) {
      const { D, W, m } = k;
      // Glass doors on both sides, with a perforated steel flap under each.
      sideFrame(k, 484, [20, 24, 462, 370]);
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
        glassPanel(k, f, r(0, 2, 484, 372), -4, 0, [24, 24, 24, 24]);
        k.plate(f, r(0, 374, 484, 489.5), -2, 0, m.shell, [{ r: r(6, 380, 478, 483), rad: 2 }], 1);
        k.mesh(f, r(6, 380, 478, 483), -1, { k: 'hex', p: 3.2, open: 0.45 }, [], 2);
        for (const h of [28, 344]) k.box('back', f === 'side' ? [W - 13, h, W - 1, h + 31] : [1, h, 13, h + 31], 0, 8, m.shell);
      }
    },
    inside(k) {
      const { m } = k;
      // The two grommets with slanted ends, slit across.
      for (const [a, b, c, e] of [[56, 68, 200, 212], [366, 354, 223, 211]] as const) {
        const u0 = 276;
        const u1 = 317;
        k.plate('tray', [[u0, a], [u1, b], [u1, c], [u0, e]], 2, 4, m.rubber, [], 0);
        const [lo, hi] = [Math.min(a, c) + 16, Math.max(a, c) - 12];
        k.box('tray', [296, lo, 297.2, hi], 4, 4.3, m.dark);
        for (let v = lo + 6; v < hi; v += 18) k.box('tray', [284, v, 309, v + 1], 4, 4.3, m.dark);
      }
      for (const h of [103, 292]) k.box('tray', [340, h, 362, h + 20], 12, 12.6, m.dark);
      // The two thumbscrews on the power supply bracket.
      for (const w of [30, 206]) thumb(k, 'back', k.W - w, 431, 7);
    },
  },

  'lancool-217': {
    front1: 452,
    trayEnd: 424,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 9, open: 0.7 },
      ventPts: [[106, 63], [206, 63], [206, 104], [224, 104], [224, 176], [204, 176], [204, 206], [106, 206], [106, 170], [95, 170], [95, 106], [106, 106]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [165, 218, 226, 367], p: { k: 'hex', p: 9, open: 0.7 }, rad: 2 }],
      screws: [30],
      screwLen: 5,
    },
    tray: {
      holes: [
        { r: [40, 90, 216, 217], rad: 8 },
        { r: [52, 64, 104, 84], rad: 3 },
        { r: [128, 64, 176, 84], rad: 3 },
        { r: [190, 64, 226, 84], rad: 3 },
        { r: [242, 81, 265, 221], rad: 4 },
        { r: [242, 240, 265, 334], rad: 4 },
      ],
      plate: { r: [272, 60, 366, 352], d: 1.5, holes: [[285, 71, 328, 212]] },
    },
    shroud: { open: 1, top: [{ r: [20, 80, 132, 200], p: { k: 'slot', p: 12, q: 40, open: 0.45 } }, ...[199, 319].map((d) => ({ r: [d - 56, 86, d + 56, 198] as Rect, rad: 55 }))], side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      const fine = { k: 'hex', p: 2.6, open: 0.5 } as const;
      // The wooden frame: a band round the front edge, its corners cut, stepped up over the notch at the foot.
      const outer: [number, number][] = [[14, 0], [W - 14, 0], [W, 16], [W, 490], [W - 11, 501], [158, 501], [146, 489], [92, 489], [80, 501], [11, 501], [0, 490], [0, 16]];
      const inner: [number, number][] = [[17, 6], [W - 17, 6], [W - 6, 19], [W - 6, 486], [W - 13, 494], [161, 494], [149, 482], [89, 482], [77, 494], [13, 494], [6, 486], [6, 19]];
      k.plate('front', outer, 452 - D, 0, m.wood, [{ pts: inner }]);
      // Smooth dark bands beside the ridged mesh.
      k.plate('front', inner, -8, -4, m.trim, [{ r: [22, 10, W - 22, 480], rad: 2 }]);
      const r: Rect = [33, 26, 206, 466];
      k.plate('front', [20, 9, W - 20, 481], -5, -3.5, m.shell, [{ r }]);
      k.mesh('front', [20, 9, 33, 481], -3.2, fine);
      ridged(k, 'front', r, 'v', 17.3, 3, -1.5, fine);
      k.plate('front', [[80, 8], [160, 8], [148, 33], [92, 33]], -4, -0.8, m.trim);
      k.plate('front', [[83, 482], [92, 467], [147, 467], [156, 482]], -4, -0.8, m.trim);
      k.text('front', 'LIAN LI', W / 2, 474.5, 8, -0.5, { color: o.white ? '#5b5e64' : '#dfe2e6', weight: 800, spacing: 0.12 });
      k.plate('front', [6, 14, W - 6, 488], 450 - D, 452 - D, m.inner, [{ r: [40, 56, W - 40, 470], rad: 60 }]);
    },
    top(k) {
      const { W, m } = k;
      const fine = { k: 'hex', p: 2.6, open: 0.5 } as const;
      // Wooden strips down both long edges, bevelled, with the ridged mesh between them.
      for (const g of [0, 1]) k.plate('front', ([[0, 16], [14, 0], [17, 0], [17, 5], [4, 19], [0, 19]] as [number, number][]).map(([w, h]) => [g ? W - w : w, h]), -k.D, 452 - k.D, m.wood);
      const r: Rect = [14, 33, 436, 206];
      k.plate('top', [2, 17, 451, W - 17], -5, -3.5, m.shell, [{ r }]);
      ridged(k, 'top', r, 'u', 17.3, 3, -1, fine);
      const z = (w: number) => W - w;
      k.plate('top', [[437, z(93)], [450, z(85)], [450, z(154)], [437, z(146)]], -3.4, -0.6, m.trim);
      k.plate('top', [[439, z(101)], [449, z(97)], [449, z(142)], [439, z(138)]], -0.6, 0, m.shell);
      k.ring('top', 444, z(119.5), 2.6, 0.35, 0.1, m.logo);
      k.box('top', [-11, z(167), 2, z(72)], -8, -3, m.shell);
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [22, W - 178, 154, W - 42];
      k.plate('bottom', [0, 0, 452, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.plate('bottom', [0, W - 181, 160, W - 38], 0, 2.6, m.dark, [{ r: [18, W - 176, 154, W - 43], rad: 2 }], 2);
      k.mesh('bottom', [18, W - 176, 154, W - 43], 1.3, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      k.plate('bottom', [[0, 0], [68, 0], [68, 47], [31, 47], [31, W], [0, W]], 0, 11, m.shell);
      k.box('bottom', [2, 8, 28, 50], 11, 14, m.rubber);
      k.box('bottom', [2, W - 50, 28, W - 8], 11, 14, m.rubber);
      k.plate('bottom', [432, 12, 452, W - 12], 0, 11, m.trim);
      for (const z of [14, W - 50]) k.box('bottom', [434, z, 450, z + 36], 11, 14, m.rubber);
    },
    sides(k) {
      const { D, m } = k;
      const fine = { k: 'hex', p: 3, open: 0.45 } as const;
      sideFrame(k, 452, [18, 30, 432, 376]);
      glassPanel(k, 'side', [0, 19, 451.6, 380], -4, 0, [18, 16, 22, 8]);
      k.plate('side', [0, 381, 432, 488.5], -2, 0, m.shell, [{ r: [5, 386, 427, 484], rad: 2 }], 1);
      k.mesh('side', [5, 386, 427, 484], -1, fine, [], 2);
      // Ports stacked on the strip in front of it.
      k.plate('side', [432.5, 381, 451.6, 488.5], -2, 0, m.trim, [], 1);
      k.plate('side', [434.5, 392, 447.5, 405], 0, 1, m.trim, [], 1.5);
      k.ring('side', 441, 398.5, 2.8, 0.35, 1.1, m.logo);
      ports(k, 'side', 'v', 441, [['jack', 421], ['usb3', 439.5], ['usb3', 459.5], ['c', 480]]);
      k.plate('far', [D - 451.6, 19, D, 488.5], -2, 0, m.shell, [], 1);
    },
    inside(k) {
      const { m } = k;
      // The narrow grommets at the front edge of the tray, and the post that holds up a heavy card.
      for (const [a, b] of [[68, 215], [242, 337]] as const) {
        k.plate('tray', [375, a, 418, b], 0, 1.6, m.rubber, [], 8);
        k.box('tray', [396, a + 10, 397, b - 10], 1.6, 1.9, m.dark);
        for (let v = a + 16; v < b - 8; v += 19) k.box('tray', [384, v, 409, v + 1], 1.6, 1.9, m.dark);
      }
      k.plate('tray', [285, 230, 328, 350], 1.5, 5, m.trim, [{ r: [293, 240, 299, 340], rad: 3 }, { r: [314, 240, 320, 340], rad: 3 }], 3);
    },
  },

  'o11-vision-compact': {
    front1: 444,
    trayEnd: 294,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 9, open: 0.7 },
      ventPts: [[181, 24], [272, 24], [272, 405], [235, 405], [235, 256], [181, 256]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [15, 299, 100, 410], p: { k: 'hex', p: 9, open: 0.55 }, rad: 2 }, { r: [136, 22, 157, 95], p: { k: 'hex', p: 9, open: 0.6 }, rad: 2 }],
      screws: [],
    },
    tray: {
      holes: [
        { r: [52, 143, 208, 260], rad: 5 },
        { r: [57, 101, 105, 121], rad: 3 },
        { r: [131, 101, 180, 121], rad: 3 },
        { r: [190, 101, 238, 121], rad: 3 },
        { r: [35, 393, 176, 407], rad: 2 },
        { r: [190, 393, 266, 407], rad: 2 },
        { r: [244, 118, 268, 260], rad: 3 },
        { r: [244, 277, 268, 387], rad: 3 },
      ],
    },
    front(k) {
      const { W, D, m } = k;
      // Glass meets the side and the roof edge to edge; brushed aluminium runs down the far side of it.
      k.plate('front', [0.5, 4, 226, 422], -4, 0, m.glass);
      k.box('front', [221, 4, 226, 422], -5, -4.1, m.frit);
      k.box('front', [0, 416, 226, 422], -8, -4.1, m.frit);
      k.box('front', [227, 0, W, 422], -4, 0, m.trim);
      // Small metal corner blocks hold the panes together.
      k.taper('front', [1, 4, 17, 20], [1, 4, 15, 18], -12, -4.2, m.metal);
      k.plate('front', [[262, 62], [272, 62], [272, 80], [262, 75]], 0, 0.9, m.metal);
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const z = W - 226;
      k.box('top', [0, 0, D, z - 1], -4, 0, m.trim);
      // A glass roof, or the mesh one that comes with it when fans are fitted there.
      if (o.fans('top')) {
        k.plate('top', [0, z, D, W], -3, 0, m.shell, [{ r: [4, z + 4, D - 4, W - 4], rad: 1 }], 1);
        k.mesh('top', [4, z + 4, D - 4, W - 4], -1, { k: 'hex', p: 2.6, open: 0.5 });
        const s: Hole[] = [];
        for (let d = 24; d < 400; d += 70) for (const w of [22, 30, 130, 138, 196]) s.push({ r: [d, W - w - 5, d + 60, W - w], rad: 2.5 });
        k.plate('top', [3, z + 2, D - 6, W - 6], -5.5, -4, m.inner, [{ r: [30, W - 122, 420, W - 40], rad: 6 }, ...s]);
      } else {
        k.plate('top', [0, z, D, W - 0.5], -3.5, 0, m.glass);
        k.box('top', [0, z, D, z + 6], -4.4, -3.6, m.frit);
        k.box('top', [0, z, 8, W], -4.4, -3.6, m.frit);
      }
    },
    bottom(k) {
      const { W, D, m } = k;
      const z = (w: number) => W - w;
      const win: Rect[] = [30, 127, 224, 321].map((d) => [d + 5, z(146), d + 91, z(20)] as Rect);
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ r: [30, z(146), 412, z(20)], rad: 4 }], 1);
      // The fan plate in the floor, then the long filter with four windows under it.
      const s: Hole[] = [];
      for (let d = 36; d < 400; d += 62) for (const w of [28, 38, 125, 135]) s.push({ r: [d, z(w + 5), d + 54, z(w)], rad: 2.5 });
      k.plate('bottom', [26, z(150), 416, z(16)], -4.5, -3.2, m.inner, [{ r: [40, z(116), 404, z(48)], rad: 5 }, ...s]);
      k.plate('bottom', [26, z(153), 420, z(5)], 0, 4, m.dark, win.map((r) => ({ r, rad: 3 })), 3);
      for (const r of win) k.mesh('bottom', r, 2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      // Feet: wide sloping blocks, the front one on the tray side longer, with the ports in its face.
      const foot = (a: Rect, b: Rect) => {
        k.taper('bottom', a, b, 0, 21, m.trim);
        k.box('bottom', [b[0] + 4, b[1] + 4, b[2] - 4, b[3] - 4], 21, 24, m.rubber);
      };
      foot([0, z(76), 66, W], [0, z(56), 50, W]);
      foot([0, 0, 66, 76], [0, 0, 50, 56]);
      foot([380, z(76), D, W], [398, z(56), D, W]);
      foot([380, 0, D, z(177)], [398, 0, D, z(196)]);
      ports(k, 'front', 'u', 431.5, [['jack', 201], ['c', 217], ['usb3', 237], ['usb3', 259]], 0);
    },
    sides(k) {
      const { D, m } = k;
      const fine = { k: 'hex', p: 2.8, open: 0.48 } as const;
      k.plate('side', [0, 4, D - 0.5, 422], -4, 0, m.glass);
      k.box('side', [0, 4, 14, 422], -5, -4.1, m.frit);
      k.box('side', [0, 414, D - 4, 422], -5, -4.1, m.frit);
      const [a, b]: [Rect, Rect] = [[5, 9, D - 276, 417], [D - 159, 9, D - 5, 417]];
      k.plate('far', [0, 4, D, 422], -2, 0, m.shell, [{ r: a, rad: 1 }, { r: b, rad: 1 }], 1);
      for (const r of [a, b]) k.mesh('far', r, -1, fine, [], 1);
    },
    inside(k) {
      const { W, D, m } = k;
      // Stepped flaps over the cable openings, and the big rubber sheet with a cross slit above them.
      for (const [a, b] of [[114, 264], [274, 418]] as const) {
        k.plate('tray', [271, a, 293, b], 0, 6, m.trim, [], 2);
        for (let v = a + 24; v < b - 10; v += 24) k.box('tray', [272, v - 0.6, 292, v + 0.6], 6, 6.3, m.dark);
      }
      k.plate('tray', [194, 17, 293, 96], 0, 1.6, m.rubber, [], 2);
      k.box('tray', [222, 56, 266, 57], 1.6, 1.9, m.dark);
      k.box('tray', [243.5, 30, 244.5, 84], 1.6, 1.9, m.dark);
      // The side fan frame: three openings between long upright slots.
      const s: { r: Rect; rad: number }[] = [];
      for (const v of [44, 118, 192, 266, 340]) for (const u of [303, 410]) s.push({ r: [u, v, u + 5, v + 60], rad: 2.5 });
      k.plate('tray', [294, 20, 426, 420], -31, -29.5, m.inner, [{ r: [315, 42, 404, 164], rad: 6 }, { r: [315, 172, 404, 285], rad: 6 }, { r: [315, 291, 404, 408], rad: 6 }, ...s]);
      k.box('tray', [292.5, 6, 294, 420], -31, 0, m.inner);
      k.box('tray', [426, 6, D - 5, 420], -31, -29.5, m.inner);
      // The step from the fan frame forward to the front's aluminium strip.
      k.box('tray', [426, 6, 427.5, 420], W - 227 - k.trayZ, -31, m.inner);
      // Back: the tube hole, upright fan slots and the power supply's bracket.
      k.plate('back', [104, 18, 136, 77], 0, 1.4, m.rubber, [], 5);
      k.box('back', [119.5, 26, 120.3, 69], 1.4, 1.6, m.dark);
      for (const z of [162, 270]) for (const v of [22, 104, 186]) k.plate('back', [z, v, z + 7, v + 74], 0, 0.15, m.dark, [], 3.5);
      frame(k, 'back', [10, 116, 98, 284], 5, 0, 1.4, m.shell);
      for (const z of [28, 88, 232, 268]) thumb(k, 'back', z, 9, 7);
    },
  },

  'a3-matx': {
    front1: 432,
    trayEnd: 261,
    back: {
      slots: 4,
      vent: { k: 'square', p: 25, q: 7.4, open: 0.62 },
      ventPts: [[62, 40], [180, 40], [180, 82], [162, 82], [162, 88], [180, 88], [180, 150], [162, 150], [162, 190], [87, 190], [87, 150], [62, 150]],
      covers: { k: 'diag', p: 9, open: 0.5 },
      slotW: 104,
      areas: [{ r: [168, 196, 181, 294], p: { k: 'square', p: 13, q: 7.4, open: 0.62 }, rad: 0 }],
      rad: 12,
      screws: [],
    },
    feet: { len: 20, wid: 20, h: 16, front: 19, rear: 5, side: 12, rail: 1, slope: [2, 2], cap: 'trim' },
    tray: { holes: [{ r: [38, 78, 220, 193], rad: 6 }, { r: [38, 200, 158, 253], rad: 5 }] },
    front(k, _L, o) {
      const { W, D, m } = k;
      // Upright ribs 11 mm apart with narrow grooves, over the full face.
      k.plate('front', [[2, 12], [12, 2], [W - 12, 2], [W - 2, 12], [W - 2, 281], [2, 281]], -11, -5, o.white ? k.paint(k.shade(-0.35)) : m.dark);
      const n = 17;
      const p = (W - 4) / n;
      for (let i = 0; i < n; i++) {
        const u = 2 + i * p;
        // The outer ribs start lower, following the rounded corners.
        const c = Math.min(u + p / 2 - 2, W - 2 - u - p / 2);
        const v = 2 + (c < 12 ? 12 - Math.sqrt(144 - (12 - c) ** 2) : 0);
        k.plate('front', [u + 1.1, v, u + p - 1.1, 281], -5, 0, m.shell, [], 0.8);
      }
      // The smooth strip under them, all the controls in one line.
      k.plate('front', [[0, 283], [W, 283], [W, 296], [W - 3, 303], [W - 10, 306], [10, 306], [3, 303], [0, 296]], -11, 0, m.shell);
      ports(k, 'front', 'u', 290, [['usb3', 44], ['usb3', 72], ['jack', 117], ['jack', 132], ['c', 151]]);
      k.plate('front', [89.5, 285.5, 102.5, 294.5], 0, 0.8, m.trim, [], 1);
      k.plate('front', [4, 4, W - 4, 300], 430 - D, 432 - D, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const R = 14;
      k.mesh('top', [6, R, D - 6, W - R], -0.6, { k: 'round', p: 3, open: 0.45 });
      for (const r of [[0, R, 6, W - R], [D - 12, R, D - 0.5, W - R]] as Rect[]) k.box('top', r, -2, 0, m.shell);
      roundEdges(k, 0, D - 11, 0, R, 1);
      // The steel under it: one big opening with fan slots along both sides.
      const s: Hole[] = [];
      for (let d = 20; d < 380; d += 68) for (const w of [26, 34, 140, 148, 162]) s.push({ r: [d, W - w - 5, d + 60, W - w], rad: 2.5 });
      k.plate('top', [4, 8, 430, W - 8], -17, -15.5, m.inner, [{ r: [13, W - 130, 405, W - 43], rad: 5 }, ...s]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [32, W - 156, 398, W - 23];
      roundEdges(k, 0, D - 11, 1, 10, 13);
      k.plate('bottom', [0, 10, D - 11, W - 10], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -4, { k: 'square', p: 25, q: 7.4, open: 0.6 }, [], 0, m.inner);
      k.plate('bottom', [27, W - 161, 402, W - 18], 0, 2, m.dark, [{ r: [32, W - 156, 397, W - 23], rad: 2 }], 3);
      k.mesh('bottom', [32, W - 156, 397, W - 23], 1, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const fine = { k: 'round', p: 3, open: 0.42 } as const;
      // The steel frame along the top and bottom of the openings.
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
        k.box(f, r(0, 17, 432, 30), -7, -5.5, m.inner);
        k.box(f, r(0, 274, 432, 296), -7, -5.5, m.inner);
        k.box(f, r(410, 17, 432, 296), -7, -5.5, m.inner);
        if (f === 'side' && o.side === 'glass') glassPanel(k, 'side', [0, 15.5, 432, 282.5], -4, 0, [14, 12, 14, 10]);
        else {
          k.plate(f, r(0, 15.5, 432, 282.5), -2, 0, m.shell, [{ r: r(9, 23, 423, 275), rad: 2 }], 1);
          k.mesh(f, r(9, 23, 423, 275), -1, fine, [], 2);
        }
      }
      // The bracket that holds side fans hangs just inside the open side; Lian Li's photos leave it out without them.
      if (o.fans('side')) {
        const s: Hole[] = [];
        for (let d = 24; d < 400; d += 54) for (const v of [66, 76, 181, 190]) s.push({ r: [d, v, d + 46, v + 4], rad: 2 });
        k.plate('side', [7, 41, 429, 211], -5.4, -4.4, m.inner, [{ r: [38, 87, 400, 177], rad: 3 }, ...s]);
      }
    },
    inside(k) {
      const { W, m } = k;
      // The drive plate beside the board, with its keyhole slots.
      const keys: Hole[] = [266, 328, 346].flatMap((u) => [{ c: [u, 140] as [number, number], rad: 5 }, { r: [u - 2.5, 143, u + 2.5, 153] as Rect, rad: 2 }]);
      k.plate('tray', [263, 56, 426, 193], -4, -2.6, m.inner, [{ r: [274, 84, 338, 126], rad: 3 }, ...keys]);
      // The wall socket, the badge, upright fan slots and the cover beside the card slots, all on the back.
      k.plate('back', [11, 15, 42, 40], 0, 1.6, m.dark, [], 3);
      for (const u of [19.5, 26.5, 33.5]) k.box('back', [u - 0.9, 24, u + 0.9, 31], 1.6, 1.8, m.metal);
      k.plate('back', [76, 15, 167, 33], 0, 1.4, m.shell, [], 4);
      k.text('back', 'LIAN LI | DAN', 121.5, 24, 7, 1.6, { weight: 800, spacing: 0.08, color: k.shade(-0.5) });
      for (const u of [66, 170]) for (const v of [55, 160]) (k.plate('back', [u, v, u + 9, v + 27], 0, 0.8, m.shell, [], 4.5), k.plate('back', [u + 2.5, v + 3, u + 6.5, v + 24], 0.8, 0.9, m.dark, [], 2));
      k.plate('back', [121, 201, 162, 296], 0, 3, m.shell, [], 2);
      thumb(k, 'back', 153, 248, 8);
      for (const u of [53, 139]) thumb(k, 'back', u, 8, 8);
    },
  },

  'h9-flow': {
    front1: 475,
    trayEnd: 270,
    accent: '#7a4be0',
    back: {
      slots: 7,
      vent: { k: 'round', p: 9, open: 0.62 },
      ventPts: [[186, 17], [300, 17], [300, 402], [250, 402], [250, 248], [186, 248]],
      covers: { k: 'round', p: 7.6, open: 0.6 },
      screws: [48],
      screwLen: 8,
    },
    tray: {
      holes: [
        { r: [48, 118, 225, 246], rad: 5 },
        { r: [70, 92, 116, 106], rad: 2 },
        { r: [126, 92, 196, 106], rad: 2 },
        { r: [206, 92, 246, 108], rad: 2 },
        { r: [70, 379, 196, 399], rad: 2 },
        { r: [206, 379, 262, 399], rad: 2 },
        { r: [250, 118, 266, 246], rad: 2 },
        { r: [250, 262, 266, 342], rad: 2 },
      ],
      marks: [[154, 278, 232, 338]],
    },
    front(k) {
      const { W, D, m } = k;
      const [a, b]: [number, number][] = [[D, 213], [380, W]];
      // Glass on the flat front, meeting the side glass with no pillar, and a smooth post beside it.
      k.plate('front', [0.5, 3, 201, 445], -4, 0, m.glass);
      k.box('front', [0, 3, 201, 23], -4.8, -4.1, m.frit);
      k.box('front', [181, 23, 201, 445], -4.8, -4.1, m.frit);
      k.box('front', [201.5, 3, 213, 506], -5, 0, m.shell);
      // The panel below it runs right down to the desk, with the ports in one line.
      k.box('front', [0, 446, 201, 506], -3, 0, m.shell);
      ports(k, 'front', 'u', 475, [['jack', 54], ['c', 72], ['usbY', 94], ['usbY', 118], ['power', 143, 14]]);
      // The panel cut across the corner, with three 140 mm fans behind it.
      const f = k.corner(a, b);
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      k.plate(f, [0, 3, len, 506], -2, 0, m.shell, [{ r: [5, 22, len - 5, 445], rad: 1 }]);
      k.mesh(f, [5, 22, len - 5, 445], -0.8, { k: 'round', p: 2.2, open: 0.42 });
      k.text(f, 'NZXT', len / 2, 465, 13, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.24) });
      k.plate(f, [2, 8, len - 2, 446], -4, -3, m.inner, [{ r: [10, 14, len - 10, 438], rad: 30 }]);
      // The smooth wall from the tray to the fans closes off the rear chamber; its grey strip carries the name.
      const wall = k.corner([362, W - 14], [270, W - k.trayZ]);
      const wl = Math.hypot(92, k.trayZ - 14);
      k.plate(wall, [0, 3, wl, 445], -1.5, 0, m.inner);
      k.plate(wall, [wl - 44, 72, wl - 22, 420], 0, 1.2, m.trim, [], 1);
      k.text(wall, 'NZXT', wl - 33, 345, 9, 1.4, { weight: 900, spacing: 0.04, turn: Math.PI / 2, color: '#7d828b' });
    },
    top(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 0], [379, 0], [D, W - 213], [D, W], [0, W]];
      const r: Rect = [10, W - 201, 470, W - 10];
      k.plate('top', out, -3, 0, m.shell, [{ r, rad: 1 }]);
      k.mesh('top', r, -1, { k: 'round', p: 2.2, open: 0.42 });
      k.box('top', [0, W - 205.4, D - 4, W - 204.8], 0, 0.1, m.dark);
    },
    bottom(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 0], [379, 0], [D - 3, W - 213], [D - 3, W], [0, W]];
      const well: Rect = [52, W - 172, 432, W - 36];
      // The deck, its long opening sunk to the vented floor, with rows of fan slots beside it.
      const s: Hole[] = [];
      for (let d = 58; d < 400; d += 62) for (const w of [22, 184]) s.push({ r: [d, W - w - 4, d + 54, W - w], rad: 2 });
      k.plate('bottom', out, -34, -32.5, m.inner, [{ r: well, rad: 4 }, ...s]);
      for (const q of [[well[0] - 2, well[1] - 2, well[2] + 2, well[1]], [well[0] - 2, well[3], well[2] + 2, well[3] + 2], [well[0] - 2, well[1], well[0], well[3]], [well[2], well[1], well[2] + 2, well[3]]] as Rect[]) k.box('bottom', q, -32, -2, m.inner);
      k.plate('bottom', out, -2, 0, m.shell, [{ r: well, rad: 4 }]);
      // The filter: three windows of fine mesh.
      const win = [0, 1, 2].map((i) => [well[0] + 4 + i * 126, well[1] + 4, well[0] + 122 + i * 126, well[3] - 4] as Rect);
      k.plate('bottom', [well[0] - 6, well[1] - 6, well[2] + 6, well[3] + 6], 0, 2.4, m.dark, win.map((r) => ({ r, rad: 2 })), 3);
      for (const r of win) k.mesh('bottom', r, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Feet across the width, their inner ends sloping.
      k.taper('bottom', [5, 4, 58, W - 1], [5, 4, 40, W - 1], 0, 24, m.shell);
      k.box('bottom', [8, 10, 37, W - 8], 24, 26, m.rubber);
      k.taper('bottom', [424, W - 200, 477, W - 1], [440, W - 200, 477, W - 1], 0, 24, m.shell);
      k.box('bottom', [443, W - 196, 474, W - 8], 24, 26, m.rubber);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 3, D - 0.5, 445.5], -4, 0, [25, 20, 0.2, 2]);
      k.plate('side', [0, 3, 22, 446], -8, -6, m.inner);
      k.box('side', [0, 446, D, k.floor], -3, 0, m.shell);
      const v: Rect = [D - 188, 23, D - 10, 449];
      k.plate('far', [D - 380, 3, D, k.floor], -2, 0, m.shell, [{ r: v, rad: 1 }]);
      k.mesh('far', v, -1, { k: 'round', p: 2.2, open: 0.42 });
      k.box('side', [-3, 40, 6, 56], -3, 0.5, m.dark);
    },
    inside(k) {
      const { W, m } = k;
      // The cover that hides the cables above the board, and the drive cage's plate and roof screws on the back.
      k.plate('tray', [14, 30, 268, 74], 0, 22, m.inner, [], 4);
      k.plate('back', [22, 293, 93, 382], 0, 1, m.shell, [], 5);
      for (const u of [30, 82]) for (const v of [305, 358]) k.box('back', [u, v, u + 4, v + 14], 1, 2, m.dark);
      for (const w of [67, 249]) thumb(k, 'back', W - w, 8, 10);
      for (const u of [190, 288]) for (const v of [86, 200]) k.plate('back', [u, v, u + 7, v + 44], 0, 0.15, m.dark, [], 3.5);
      frame(k, 'back', [18, 122, 108, 274], 3, 0, 1, m.shell);
    },
  },

  'h7-flow': {
    front1: 440,
    accent: '#7a4be0',
    back: {
      slots: 7,
      vent: { k: 'round', p: 9, open: 0.62 },
      ventPts: [[92, 30], [232, 30], [232, 370], [168, 370], [168, 217], [92, 217]],
      covers: { k: 'round', p: 7.6, open: 0.6 },
      screws: [],
    },
    tray: {
      holes: [
        { r: [57, 92, 215, 217], rad: 5 },
        { r: [66, 40, 128, 57], rad: 2 },
        { r: [150, 40, 232, 57], rad: 2 },
        { r: [70, 366, 138, 378], rad: 2 },
        { r: [186, 366, 248, 378], rad: 2 },
      ],
      bar: { x: [278, 320], y: [48, 378], d: 18, m: 'inner' },
      bottom: 380,
      marks: [[60, 100, 170, 210]],
    },
    front(k) {
      const { W, H, D, m } = k;
      const r: Rect = [8, 12, W - 8, 470];
      k.plate('front', [0, 0, W, H], -2, 0, m.shell, [{ r }], 1);
      k.mesh('front', r, -0.8, { k: 'round', p: 2.2, open: 0.42 });
      k.text('front', 'NZXT', W / 2, 500, 14, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.24) });
      for (const g of [0, 1]) k.box('front', g ? [W - 3, 0, W, H] : [0, 0, 3, H], 440 - D, -2, m.shell);
      k.plate('front', [2, 2, W - 2, 470], 438.5 - D, 440 - D, m.inner, [{ r: [52, 34, 192, 466], rad: 20 }, ...[60, 380].flatMap((v) => [30, 206].map((u) => ({ r: [u, v, u + 7, v + 50] as Rect, rad: 3 })))]);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [8, W - 154, 437, W - 19];
      k.plate('top', [k.rx - 4, 0, D - 2, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'round', p: 2.2, open: 0.42 });
      k.box('top', [k.rx - 4, W - 158, D - 2, W - 157.4], 0, 0.1, m.dark);
      ports(k, 'top', 'u', W - 220, [['power', 439, 15], ['usbY', 414], ['usbY', 391], ['c', 369], ['jack', 351]]);
      // The steel under the mesh, with long fan slots.
      const s: Hole[] = [];
      for (let d = 30; d < 400; d += 62) for (const w of [28, 136]) s.push({ r: [d, W - w - 5, d + 54, W - w], rad: 2.5 });
      k.plate('top', [k.rx, 4, 438, W - 4], -6, -5, m.inner, [{ r: [30, W - 128, 420, W - 42], rad: 3 }, ...s]);
    },
    bottom(k) {
      const { W, D, H, m } = k;
      const z1 = W - 145;
      // The power supply's chamber reaches down to the desk on the far side; the main chamber's floor is higher.
      k.plate('bottom', [k.rx, 0, D - 2, z1], -2, 0, m.shell);
      const well: Rect = [40, z1 + 16, 412, W - 26];
      const up = 472 - k.floor;
      k.plate('bottom', [k.rx, z1, D - 2, W], up - 2, up, m.inner, [{ r: well, rad: 4 }]);
      k.plate('bottom', [k.rx, z1, D - 2, W], 500 - k.floor, 502 - k.floor, m.shell, [{ r: well, rad: 4 }]);
      for (const q of [[well[0] - 2, well[1] - 2, well[2] + 2, well[1]], [well[0] - 2, well[3], well[2] + 2, well[3] + 2], [well[0] - 2, well[1], well[0], well[3]], [well[2], well[1], well[2] + 2, well[3]]] as Rect[]) k.box('bottom', q, up, 502 - k.floor, m.inner);
      k.box('side', [k.rx, 500, D - 2, k.floor], -146.5, -145, m.shell);
      // Feet on the glass side, either end of an open arch.
      for (const [r0, r1] of [[[k.rx, z1, 62, W], [k.rx, z1, 34, W]], [[406, z1, D - 2, W], [436, z1, D - 2, W]]] as [Rect, Rect][]) k.taper('bottom', r0, r1, 502 - k.floor, H - 2 - k.floor, m.shell);
      for (const [a, b] of [[k.rx + 3, 31], [439, D - 6]] as const) k.box('bottom', [a, 6, b, W - 6], H - 2 - k.floor, H - k.floor, m.rubber);
    },
    sides(k) {
      const { D, H, m } = k;
      const fine = { k: 'round', p: 2.2, open: 0.42 } as const;
      sideFrame(k, 440, [k.rx + 12, 30, 428, 470]);
      glassPanel(k, 'side', [2, 2, 460, 471.5], -4, 0, [14, 28, 26, 6]);
      k.box('side', [2, 472, D - 2, 502], -4, 0, m.shell);
      k.box('side', [460, 2, D - 2, 472], -4, 0, m.shell);
      const v: Rect = [D - 165, 10, D - 5, 527];
      k.plate('far', [0, 0, D - 2, H - 3], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, fine);
    },
    inside(k) {
      const { W, m } = k;
      const at = W - 145 - k.trayZ;
      // The upright wall in front of the power supply, its front end angled back to the tray.
      k.box('tray', [k.rx + 2, 375, 300, 471], at - 1.5, at, m.inner);
      k.plate('top', [[k.rx + 2, k.trayZ], [345, k.trayZ], [300, W - 145], [k.rx + 2, W - 145]], -376.5, -375, m.inner);
      k.box(k.corner([345, W - k.trayZ], [300, 145]), [0, 375, Math.hypot(45, at), 471], -1.5, 0, m.inner);
      k.box('tray', [345, 375, 436, 471], 0, 1.5, m.inner);
      // The cable cover: wider and deeper at the top, its lower front edge grey with the name.
      k.box('tray', [276, 48, 345, 196], 0, 32, m.inner);
      k.box('tray', [320, 196, 334, 378], 0, 18, m.trim);
      k.text('tray', 'NZXT', 327, 330, 9, 18.3, { weight: 900, spacing: 0.04, turn: Math.PI / 2, color: '#7d828b' });
      k.box('tray', [14, 22, 436, 36], 0, 26, m.inner);
      // Long fan slots beside the rear vent, in pairs.
      for (const u of [97, 219]) for (const v of [52, 128]) k.plate('back', [u, v, u + 7, v + 48], 0, 0.15, m.dark, [], 3.5);
    },
  },

  y60: {
    front1: 456,
    trayEnd: 290,
    twoTone: 1,
    back: {
      slots: 7,
      slotW: 66,
      mat: 'inner',
      coverMat: 'inner',
      vent: { k: 'bars', p: 10.6, open: 0.6 },
      ventPts: [[155, 72], [272, 72], [272, 207], [155, 207]],
      covers: { k: 'square', p: 9, q: 12, open: 0.5 },
      vertical: 3,
      vertAt: [197, 275, 272, 380],
      screws: [],
    },
    tray: {
      holes: [
        { r: [75, 104, 215, 205], rad: 6 },
        { r: [110, 74, 190, 88], rad: 3 },
        { r: [236, 74, 250, 130], rad: 3 },
        { r: [236, 150, 250, 220], rad: 3 },
      ],
      marks: [[60, 232, 226, 362]],
    },
    front(k) {
      const { W, D, m } = k;
      const a: [number, number] = [393, 0];
      const b: [number, number] = [D, 75];
      const f = k.corner(a, b);
      const len = Math.hypot(D - 393, 75);
      // Three panes meeting without pillars, black at their top edge.
      k.plate('front', [75.5, 48, W, 388], -5, -1, m.glass);
      k.plate(f, [0.8, 48, len - 0.8, 388], -5, -1, m.glass);
      const black = k.paint('#0b0c0e', { roughness: 0.4 });
      k.box('front', [75.5, 48, W, 60], -5.8, -5.1, black);
      k.box(f, [0.8, 48, len - 0.8, 60], -5.8, -5.1, black);
      k.box('front', [W - 9, 48, W, 388], -5.8, -5.1, black);
      // The lid and base bands run right round; the lid's top edge slopes in.
      const i = 9; // how far the lid's edge comes in, and the corner's inset point
      const [c, e] = [393 - 4, W - 75 - 5];
      for (const [y0, y1] of [[9, 48], [388, 433]] as const) {
        k.box('side', [0, y0, 393, y1], -4, 0, m.shell);
        k.box(f, [0, y0, len, y1], -4, 0, m.shell);
        k.box('front', [75, y0, W, y1], -4, 0, m.shell);
        k.box('far', [0, y0, D, y1], -4, 0, m.shell);
      }
      k.quad([[0, 9, W], [393, 9, W], [c, 0, W - i], [0, 0, W - i]], m.shell);
      k.quad([[393, 9, W], [D, 9, W - 75], [D - i, 0, e], [c, 0, W - i]], m.shell);
      k.quad([[D, 9, W - 75], [D, 9, 0], [D - i, 0, i], [D - i, 0, e]], m.shell);
      k.quad([[0, 9, 0], [D, 9, 0], [D - i, 0, i], [0, 0, i]], m.shell);
      // Ports on the angled part of the base.
      ports(k, f, 'u', 407, [['jack', len * 0.15], ['usb3', len * 0.33], ['usb3', len * 0.72], ['c', len * 0.86]], 0, true);
      k.plate(f, [len * 0.52 - 6.5, 400.5, len * 0.52 + 6.5, 413.5], 0, 0.6, m.logo, [], 1.5);
      k.plate(f, [len * 0.52 - 4.6, 402.4, len * 0.52 + 4.6, 411.6], 0.6, 1.2, m.trim, [], 1);
    },
    top(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 9], [D - 9, 9], [D - 9, W - 80], [389, W - 9], [0, W - 9]];
      k.plate('top', out, -2.5, 0, m.shell, bentSlots(D, W, 14, 14, 69, 23).map((pts) => ({ pts })));
    },
    bottom(k) {
      const { W, D, m } = k;
      const out: [number, number][] = [[0, 2], [D - 4, 2], [D - 4, W - 77], [391, W - 2], [0, W - 2]];
      const black = k.paint('#101114', { roughness: 0.8 });
      const r: Rect = [40, W - 174, 388, W - 36];
      k.plate('bottom', out, -7, 0, black, [{ r, rad: 6 }]);
      k.mesh('bottom', r, -1, { k: 'diag', p: 15, open: 0.55 }, [], 6, black);
      // The raised floor the parts stand over: bent slots again, with room under it for two fans.
      const deck: [number, number][] = [[4, 4], [D - 4, 4], [D - 4, W - 79], [391, W - 4], [4, W - 4]];
      k.plate('bottom', deck, 380 - k.floor, 381.6 - k.floor, m.inner, bentSlots(D, W, 26, k.trayZ + 6, 69, 15).map((pts) => ({ pts })));
      // Two black feet, bent at their ends.
      const foot = (pts: [number, number][]) => (k.plate('bottom', pts, 0, 19, black), k.plate('bottom', pts, 19, 22, m.rubber));
      foot([[21, W - 258], [40, W - 258], [40, W - 46], [63, W - 29], [44, W - 29], [21, W - 46]]);
      foot([[421, W - 260], [402, W - 260], [402, W - 66], [370, W - 33], [390, W - 33], [421, W - 62]]);
    },
    sides(k) {
      const { D, m } = k;
      const black = k.paint('#0b0c0e', { roughness: 0.4 });
      k.plate('side', [4, 48, 392.2, 388], -5, -1, m.glass);
      k.box('side', [4, 48, 392, 60], -5.8, -5.1, black);
      k.box('side', [0, 48, 9, 388], -7, -1, m.inner);
      k.plate('side', [-4, 50, 10, 95], -8, 1.5, black, [], 2);
      // The far panel: slots down its front part that turn and run back along the bottom.
      const ls: Hole[] = [];
      for (let i = 0; i < 24; i++) {
        const u = 20 + i * 10.6;
        const v = 383 - i * 10.6;
        if (v < 178) ls.push({ pts: [[u, 55], [u + 5, 55], [u + 5, 172], [u, 172]] });
        else ls.push({ pts: [[u, 55], [u + 5, 55], [u + 5, v - 5], [D - 28, v - 5], [D - 28, v], [u, v]] });
      }
      k.plate('far', [0, 48, D, 388], -2.5, 0, m.shell, ls);
    },
    inside(k) {
      const { W, m } = k;
      const frameMat = m.inner;
      // Bars that fan out across the rear vent and the side fan wall.
      for (const [f, a, b, y0, y1, d] of [['back', 155, 272, 80, 205, -1.4], ['tray', 296, 416, 64, 356, -8]] as const) {
        for (let i = 0; i < 9; i++) {
          const v = y0 + ((y1 - y0) * i) / 9;
          const drop = i * i * 0.8;
          if (v + drop + 4 < y1) k.plate(f, [[a, v], [b, v + drop], [b, v + drop + 4], [a, v + 4]], d, d + 1.2, frameMat);
        }
      }
      k.plate('tray', [290, 50, 450, 380], -11, -9, frameMat, [{ r: [296, 58, 416, 360], rad: 3 }]);
      k.mesh('tray', [296, 58, 416, 360], -10, { k: 'bars', p: 10.6, open: 0.6 }, [], 3, frameMat);
      k.box('tray', [288.5, 50, 290, 380], -11, 0, frameMat);
      // Faceted cable covers in front of the board, and the name along the cut-out.
      k.plate('tray', [[258, 60], [288, 60], [288, 214], [270, 214], [258, 196]], 0, 14, m.dark);
      k.plate('tray', [[258, 232], [270, 222], [288, 222], [288, 372], [258, 372]], 0, 14, m.dark);
      k.text('tray', 'HYTE', 78, 96, 7, 0.4, { weight: 800, spacing: 0.15, color: '#7d828b' });
      // The riser's cover over the first slot, in the case's colour, and its three ribbons down to the floor.
      k.plate('tray', [40, 229, 185, 243], 62, 96, m.shell, [], 3);
      k.text('tray', 'HYTE', 168, 236, 5.5, 96.3, { weight: 800, spacing: 0.15, color: k.shade(-0.5) });
      for (const u of [70, 102, 134]) {
        k.plate('tray', [[u, 243], [u + 22, 243], [u + 30, 300], [u + 26, 372], [u + 4, 372], [u + 8, 300]], 74, 75.6, k.paint('#17181b', { roughness: 0.8 }));
      }
      // On the back: the slanted field round the board, the name plate, storage doors.
      k.plate('back', [197, 210, 272, 257], 0, 1.2, frameMat, [], 4);
      k.text('back', 'HYTE', 234, 230, 9, 1.4, { weight: 800, spacing: 0.15, color: '#d9dce1' });
      k.text('back', 'graphics', 234, 246, 4.5, 1.4, { weight: 600, color: '#d9dce1' });
      for (const z of [13, 46]) {
        k.plate('back', [z, 91, z + 31, 224], 0, 1.5, frameMat, [], 6);
        k.text('back', 'storage', z + 15.5, 157, 6, 1.7, { weight: 600, turn: -Math.PI / 2, color: '#d9dce1' });
        for (const v of [101, 214]) k.disc('back', z + 15.5, v, 6, 1.5, 6, m.dark);
      }
      k.text('back', 'power', 44, 388, 5, 0.2, { weight: 600, color: '#d9dce1' });
      frame(k, 'back', [96, 62, 277, 386], 4, 0, 2.5, frameMat);
    },
  },

  'north-xl': {
    front1: 436,
    inner: '#444543',
    back: {
      slots: 7,
      mat: 'inner',
      coverMat: 'inner',
      rad: 8,
      vent: { k: 'slot', p: 14, q: 44, open: 0.52 },
      ventPts: [[91, 65], [160, 65], [160, 62], [222, 62], [222, 382], [160, 382], [160, 222], [91, 222]],
      covers: { k: 'slot', p: 9, q: 26, open: 0.5 },
      areas: [{ r: [44, 25, 222, 56], p: { k: 'slot', p: 14, q: 44, open: 0.5 }, rad: 2 }],
      screws: [26, 462],
      screwLen: 7,
    },
    tray: { holes: [{ r: [58, 102, 255, 241], rad: 8 }] },
    shroud: { mat: 'inner', top: [{ r: [42, 60, 340, 215], p: { k: 'slot', p: 14, q: 44, open: 0.45 } }], side: [] },
    front(k) {
      const { W, D, m } = k;
      const deep = k.paint('#25262a', { roughness: 0.7 });
      // One painted hood, 103 mm deep, with a thin dark lip and rounded corners.
      k.plate('front', [0, 0, W, k.floor], -103, 0, m.shell, [{ r: [3, 3, W - 3, k.floor - 3], rad: 8 }], 11);
      k.plate('front', [3, 3, W - 3, k.floor - 3], -20, -0.6, deep, [{ r: [9, 9, W - 9, k.floor - 11], rad: 5 }], 8);
      for (const v of [54, 132, 207, 283, 357, 436]) k.box('front', [9, v - 2, W - 9, v + 2], -19, -15, deep);
      k.mesh('front', [9, 9, W - 9, k.floor - 11], -21, { k: 'square', p: 1.6, open: 0.45 }, [], 0, deep);
      // Eleven walnut or oak slats, 9 mm wide and 19.3 mm apart.
      for (let i = 0; i < 11; i++) {
        const u = W / 2 + (i - 5) * 19.3;
        k.box('front', [u - 4.5, 17, u + 4.5, 470], -15, -3, m.wood);
      }
      k.plate('front', [5, 5, W - 5, 486], 465 - D, 467 - D, m.inner, [{ r: [42, 36, W - 42, 474], rad: 12 }]);
    },
    top(k) {
      const { W, D, m } = k;
      const z = (w: number) => W - w;
      k.mesh('top', [12, 11, 400, W - 11], -0.6, { k: 'hex', p: 3, open: 0.5 });
      roundEdges(k, 10, 400, 0, 11, 0);
      k.box('top', [10, 11, 13, W - 11], -2, 0, m.shell);
      k.box('top', [397, 11, 400.5, W - 11], -2, -0.2, m.shell);
      // Ports in one line across the hood, joined by a thin dark line that fades out.
      const at = 464;
      k.box('top', [at - 0.5, z(182), at + 0.5, z(51)], 0, 0.1, m.dark);
      k.box('top', [at - 0.3, z(200), at + 0.3, z(182)], 0, 0.1, m.trim);
      k.disc('top', at, z(51), 10.8, 0, 0.3, m.dark);
      k.disc('top', at, z(51), 9.6, 0.3, 1.6, m.metal);
      ports(k, 'top', 'v', at, [['jack', z(74)], ['jack', z(89)], ['usb', z(108)], ['usb', z(131)], ['c', z(152)]], 0.1);
      // The wooden tab that lifts the lid.
      k.plate('top', [-2, z(132), 16, z(107)], -5, 1.2, m.wood, [], 2);
    },
    bottom(k, _L, o) {
      const { W, D, m } = k;
      const r: Rect = [32, 46, 232, W - 40];
      k.plate('bottom', [10, 10, 400, W - 10], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'slot', p: 14, q: 44, open: 0.5 }, [], 3, m.inner);
      k.plate('bottom', [12, 42, 238, W - 36], 0, 2.5, m.dark, [{ r: [28, 48, 232, W - 42], rad: 2 }], 2);
      k.mesh('bottom', [28, 48, 232, W - 42], 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Round posts with a brass ring (steel on the white case).
      const band = k.paint(o.white ? '#b4b7bc' : '#b08a4f', { metalness: 0.85, roughness: 0.3 });
      for (const d of [45, 466]) for (const w of [32.5, W - 32.5]) (k.disc('bottom', d, w, 15.5, 0, 11, m.dark), k.disc('bottom', d, w, 15.9, 11, 17, band), k.disc('bottom', d, w, 14.4, 17, 20, m.rubber));
    },
    sides(k, _L, o) {
      const { D, m } = k;
      roundEdges(k, 10, 400, 1, 10, 11);
      sideFrame(k, 400, [k.rx + 14, 26, 392, 464]);
      if (o.side === 'mesh') {
        k.plate('side', [10, 11.5, 399.4, 467.5], -2, 0, m.shell, [{ r: [13, 14.5, 396, 464.5] }]);
        k.mesh('side', [13, 14.5, 396, 464.5], -1, { k: 'hex', p: 3, open: 0.5 });
      } else glassPanel(k, 'side', [10, 11.5, 399.4, 467.5], -3, 0, [14, 12, 8, 8]);
      k.plate('far', [D - 399.4, 11.5, D - 10, 467.5], -2, 0, m.shell);
    },
    inside(k, L) {
      const { W, m } = k;
      // Black rubber grommets: two lying above the board, four standing in front of it.
      for (const r of [[73, 71, 183, 103], [197, 71, 306, 103], [270, 118, 305, 228], [345, 118, 380, 228], [270, 242, 305, 352], [345, 242, 380, 352]] as Rect[]) {
        k.plate('tray', r, 0, 1.6, m.rubber, [], 9);
        const flat = r[2] - r[0] > r[3] - r[1];
        k.box('tray', flat ? [r[0] + 10, (r[1] + r[3]) / 2 - 0.5, r[2] - 10, (r[1] + r[3]) / 2 + 0.5] : [(r[0] + r[2]) / 2 - 0.5, r[1] + 10, (r[0] + r[2]) / 2 + 0.5, r[3] - 10], 1.6, 1.9, m.dark);
      }
      // The shroud's lower step towards the front, leaving room for a radiator.
      if (L.shroud) k.plate('top', [L.shroud.x1, k.trayZ, 434, W - 5], -423.5, -422, m.inner);
      k.box('side', [404, 422, 434, k.floor - 3], -6.5, -5, m.inner);
      k.plate('back', [26, 432, 40, 444], 0, 1, m.dark, [], 3);
    },
  },

  'nv5-mkii': {
    front1: 472,
    trayEnd: 322,
    back: {
      slots: 7,
      vent: { k: 'brick', p: 12, q: 12.8 },
      ventPts: [[112, 54], [212, 54], [212, 363], [168, 363], [168, 212], [112, 212]],
      covers: { k: 'brick', p: 12, q: 12.8 },
      screws: [30, 435],
      screwLen: 8,
    },
    tray: {
      holes: [
        { r: [80, 106, 214, 230], rad: 6 },
        { r: [84, 48, 126, 70], rad: 3 },
        { r: [134, 72, 190, 86], rad: 3 },
        { r: [196, 48, 238, 70], rad: 3 },
        { r: [251, 96, 274, 222], rad: 8 },
        { r: [251, 238, 274, 346], rad: 8 },
        { r: [58, 356, 190, 372], rad: 3 },
      ],
      marks: [[86, 246, 246, 350]],
    },
    shroud: { top: [{ r: [24, 70, 200, 200], p: { k: 'brick', p: 12, q: 12.8 } }], side: [], mat: 'inner' },
    front(k) {
      const { W, H, D, m } = k;
      // Full glass meeting the side glass with no pillar, black at the top and down the far edge.
      k.plate('front', [[0.5, 1], [W, 1], [W, 440], [0.5, 472]], -4, 0, m.glass);
      k.box('front', [0, 1, W, 37], -5, -4.1, m.frit);
      k.box('front', [200, 37, W, 443], -5, -4.1, m.frit);
      // The band under it climbs towards the far side; a thin gap opens between it and the bar the case stands on.
      k.plate('front', [[0, 470], [W, 437.7], [W, H - 2], [215, H - 2], [215, 488], [0, 517.5]], -5, 0.2, m.shell);
      k.box('front', [0, 514, W, H - 2], -56, 0, m.shell);
      k.box('front', [2, H - 2, W - 2, H], -54, -2, m.rubber);
      k.box('far', [0, 0, D - 472, 500], -2, 0, m.shell);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [25, W - 146, 450, W - 25];
      k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 2.6, open: 0.42 }, [], 2);
      // Everything on one plate along the tray side.
      const at = W - 196;
      k.plate('top', [322, W - 209, 436, W - 184], 0, 0.8, m.trim, [], 1.5);
      ports(k, 'top', 'u', at, [['reset', 427, 6], ['power', 410, 14], ['reset', 391, 7], ['reset', 379, 7]], 0.8);
      ports(k, 'top', 'u', at, [['c', 368], ['usb3', 356], ['usb3', 343], ['jack', 332]], 0.8, true);
      const s: Hole[] = [];
      for (let d = 34; d < 430; d += 62) for (const w of [30, 137]) s.push({ r: [d, W - w - 5, d + 54, W - w], rad: 2.5 });
      k.plate('top', [k.rx, 6, 470, W - 6], -5, -4, m.inner, [{ r: [36, W - 130, 440, W - 42], rad: 4 }, ...s]);
    },
    bottom(k) {
      const { W, D, H, m } = k;
      const r: Rect = [30, W - 180, 220, W - 36];
      k.plate('bottom', [k.rx, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.plate('bottom', [k.rx, W - 184, 226, W - 32], 0, 2.6, m.dark, [{ r: [28, W - 178, 220, W - 38], rad: 2 }], 2);
      k.mesh('bottom', [28, W - 178, 220, W - 38], 1.3, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // The rear foot across the width; the front bar is drawn with the front, its inner face sloping up to the floor.
      k.taper('bottom', [0, 0, 55, W], [0, 0, 46, W], 0, H - 2 - k.floor, m.shell);
      k.box('bottom', [2, 2, 44, W - 2], H - 2 - k.floor, H - k.floor, m.rubber);
      for (const [a, b] of [[0, 24], [W - 5, W]] as const) k.box('bottom', [418, a, D - 4, b], 0, H - 2 - k.floor, m.shell);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [k.rx - 12, 1, D - 0.5, 467], -4, 0, [18, 36, 0.2, 2]);
      k.plate('side', [k.rx - 12, 0, k.rx + 14, 468], -8, -5, m.inner);
      k.box('side', [0, 467.5, D - 4, k.floor], -4, 0, m.shell);
      const v: Rect = [D - 452, 40, D - 322, 450];
      k.plate('far', [D - 472, 0, D - 2, 488], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, { k: 'round', p: 3, open: 0.45 });
      k.box('far', [4, 488, D - 2, k.floor], -4, -2, m.shell);
    },
    inside(k, _L, o) {
      const { W, D, m } = k;
      const z1 = W - 5;
      const lit = o.light();
      // The shroud slopes down at its front end, a line of light running along its edge and down the slope.
      k.plate('side', [[260, 387], [315, 443], [315, 498], [260, 498]], z1 - W - 1.5, z1 - W, m.inner);
      k.plate(k.slope([260, 387], [315, 443]), [W - z1, 0, W - k.trayZ, 78.5], -1.5, 0, m.inner);
      k.box('front', [W - z1, 443, W - k.trayZ, 498], 313.5 - D, 315 - D, m.inner);
      k.plate('side', [[18, 387], [260, 387], [315, 443], [315, 466], [312, 466], [312, 444.4], [258.8, 390], [18, 390]], -5, -4.4, lit);
      // The floor in front of it, vented for one fan.
      k.plate('top', [315, 4, D - 6, W - 5], -466.5, -465, m.inner, [{ r: [326, W - 172, 446, W - 52], rad: 4 }]);
      k.mesh('top', [326, W - 172, 446, W - 52], -465.6, { k: 'brick', p: 12, q: 12.8 }, [], 4, m.inner);
      // Faceted covers beside the board, and the side fan frame, whose mesh shows light through from the far panel.
      for (const [a, b] of [[42, 140], [143, 238], [241, 335]] as const) {
        k.plate('tray', [[285, a], [313, a], [313, b], [285, b]], 0, 9, m.trim, [], 0);
        k.box('tray', [290, a + 12, 308, b - 12], 9, 10.5, m.trim);
      }
      const s: { r: Rect; rad: number }[] = [];
      for (const v of [58, 132, 206, 280, 354]) for (const u of [330, 438]) s.push({ r: [u, v, u + 5, v + 62], rad: 2.5 });
      k.plate('tray', [322, 40, 468, 464], -28, -26.5, m.inner, [{ r: [340, 56, 432, 436], rad: 4 }, ...s]);
      k.box('tray', [320.5, 40, 322, 464], -28, 0, m.inner);
      k.plate('back', [170, 330, 218, 348], 0, 1.2, m.shell, [], 2);
      k.text('back', 'PHANTEKS', 194, 339, 4.6, 1.4, { weight: 700, spacing: 0.12, color: '#b9bdc4' });
    },
  },

  ap201: {
    front1: 444,
    trayEnd: 268,
    back: {
      slots: 4,
      vent: { k: 'square', p: 6.4, open: 0.46 },
      ventPts: [[79, 21], [182, 21], [182, 302], [147, 302], [147, 212], [79, 212]],
      covers: { k: 'square', p: 6.4, open: 0.42 },
      areas: [{ r: [47, 21, 75, 48], p: { k: 'square', p: 6.4, open: 0.46 }, rad: 0 }, { r: [24, 304, 184, 314], p: { k: 'square', p: 6.4, open: 0.46 }, rad: 0 }],
      slotW: 106,
      screws: [],
    },
    tray: {
      holes: [{ r: [42, 84, 230, 226], rad: 12 }, { r: [52, 44, 106, 60], rad: 2 }, { r: [150, 44, 204, 60], rad: 2 }],
    },
    front(k) {
      const { W, D, m } = k;
      const R = 12;
      const fine = { k: 'square', p: 2.9, open: 0.3 } as const;
      // The front piece: rounded upright edges, a smooth band at the top and a strip at the bottom.
      const arc = (z: number, g: 1 | -1): [number, number][] => Array.from({ length: 9 }, (_, i) => [D - R + R * Math.sin((i * Math.PI) / 16), z - g * R * Math.cos((i * Math.PI) / 16)]);
      const rim: [number, number][] = [[446.6, 0], ...arc(R, 1), ...arc(W - R, -1).reverse(), [446.6, W]];
      k.plate('top', rim, -52, 0, m.shell);
      k.plate('top', rim, -326, -310, m.shell);
      k.mesh('front', [R, 52, W - R, 310], 0, fine);
      // The mesh follows the rounded edges.
      const n = 4;
      for (let i = 0; i < n; i++) {
        const at = (j: number, far: boolean): [number, number] => {
          const a = (j * Math.PI) / 2 / n;
          return far ? [D - R + R * Math.cos(a), W - R + R * Math.sin(a)] : [D - R + R * Math.sin(a), R - R * Math.cos(a)];
        };
        const len = 2 * R * Math.sin(Math.PI / 4 / n);
        for (const far of [false, true]) k.mesh(k.corner(at(i, far), at(i + 1, far)), [0, 52, len + 0.05, 310], 0, fine);
      }
      // Ports in the band, the square power button in the middle.
      ports(k, 'front', 'u', 28, [['c', 54], ['jack', 68], ['jack', 84], ['usb', 127], ['usb3', 151]]);
      k.plate('front', [96.5, 21.5, 109.5, 34.5], 0, 0.3, m.logo, [], 1.5);
      k.plate('front', [97.3, 22.3, 108.7, 33.7], 0.3, 0.4, m.shell, [], 1);
      // The steel front behind it, punched all over in square holes.
      k.plate('front', [3, 3, W - 3, 324], 443 - D, 444 - D, m.shell, [{ r: [38, 54, 166, 304], rad: 1 }]);
      k.mesh('front', [38, 54, 166, 304], 443.5 - D, { k: 'square', p: 6.4, open: 0.46 });
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [20, 18, D - 22, W - 18];
      k.plate('top', [0, 0, 446, W], -1.6, 0.4, m.shell, [{ r: [r[0], r[1], 445.4, r[3]] }], 1);
      k.box('top', [r[2], r[1], 446, r[3]], -1.6, 0.4, m.shell);
      k.mesh('top', r, 0, { k: 'square', p: 2.9, open: 0.34 });
      // Three open fan bays on the glass side, a strip of square holes beside them.
      const bays: Hole[] = [0, 1, 2].map((i) => ({ r: [32 + i * 134, W - 142, 158 + i * 134, W - 20] as Rect, rad: 3 }));
      const strip: Rect = [30, 22, 420, 52];
      k.plate('top', [3, 4, 440, W - 4], -5, -4, m.inner, [...bays, { r: strip }]);
      k.mesh('top', strip, -4.5, { k: 'square', p: 6.4, open: 0.46 }, [], 0, m.inner);
    },
    bottom(k, _L, o) {
      const { W, m } = k;
      const r: Rect = [18, 14, 418, W - 14];
      const up = 311 - k.floor;
      k.plate('bottom', [2, 4, 440, W - 4], up, up + 1.4, m.inner, [{ r }]);
      k.mesh('bottom', r, up + 0.7, { k: 'square', p: 6.4, open: 0.46 }, [], 0, m.inner);
      k.plate('bottom', [0, 0, 446, W], -1.5, 0, m.shell, [{ r: [14, 12, 422, W - 12], rad: 2 }]);
      // The slide-out filter: two by four windows.
      const win: Rect[] = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) win.push([20 + i * 100, 18 + j * 87, 114 + i * 100, 100 + j * 87]);
      k.plate('bottom', [12, 10, 424, W - 10], 0, 2.4, m.dark, win.map((q) => ({ r: q, rad: 2 })), 2);
      for (const q of win) k.mesh('bottom', q, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      const leg = o.white ? k.paint('#cfcac0', { roughness: 0.7 }) : m.dark;
      for (const d of [5, 416]) for (const z of [4, W - 28]) {
        k.taper('bottom', [d, z, d + 26, z + 24], [d + 4, z + 4, d + 22, z + 20], 0, 22, leg);
        k.box('bottom', [d + 5, z + 5, d + 21, z + 19], 22, 24, m.rubber);
      }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const fine = { k: 'square', p: 2.9, open: 0.3 } as const;
      sideFrame(k, 444, [14, 24, 432, 308]);
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
        if (f === 'side' && o.side === 'glass') {
          glassPanel(k, 'side', [0, 1, 445.6, 325], -4, 0, [16, 22, 18, 14]);
          k.text('side', 'PRIME', 404, 200, 26, 0.1, { weight: 800, spacing: 0.1, turn: Math.PI / 2, color: '#565a62' });
          continue;
        }
        k.box(f, r(0, 0, 445.6, 52), -2, 0, m.shell);
        k.box(f, r(0, 310, 445.6, 326), -2, 0, m.shell);
        k.box(f, r(0, 52, 3, 310), -2, 0, m.shell);
        k.mesh(f, r(3, 52, 445.6, 310), -0.6, fine);
        if (f === 'far') k.text('far', 'ASUS PRIME CASE', D - 400, 44, 3.4, 0.1, { weight: 600, spacing: 0.08, color: '#8b9098' });
      }
    },
    inside(k) {
      const { W, m } = k;
      // The upright cable channel in front of the board, with two openings in it.
      k.plate('tray', [270, 6, 331, 308], 0, 12, m.inner, [{ r: [287, 45, 313, 115], rad: 4 }, { r: [287, 133, 313, 202], rad: 4 }]);
      k.plate('tray', [331, 6, 440, 308], -1.5, 0, m.inner, [{ r: [350, 120, 424, 240], rad: 6 }]);
      // The cover plate beside the glass that hides the power supply.
      k.box('side', [349, 14, 430, 311], -9, -7.6, m.inner);
      k.text('side', 'ASUS PRIME CASE', 416, 246, 5, -7.5, { weight: 600, spacing: 0.08, turn: Math.PI / 2, color: '#8b9098' });
      // The upright wall socket on the back, and the raised frame round it.
      k.plate('back', [18, 13, 42, 61], 0, 2, m.dark, [], 5);
      for (const v of [30, 37, 44]) k.box('back', [27, v - 0.9, 33, v + 0.9], 2, 2.2, m.metal);
      frame(k, 'back', [10, 8, W - 10, 318], 3, 0, 1.6, m.shell);
      k.text('back', 'ASUS CASE', 112, 208, 5, 0.1, { weight: 700, spacing: 0.08, color: k.shade(-0.2) });
    },
  },
  '3000d-airflow': {
    front1: 425,
    accent: '#ece81a',
    back: { slots: 7, vent: { k: 'tri', p: 12, bar: 1.4 }, ventShape: 'square', covers: { k: 'tri', p: 9, bar: 1.2 }, screws: [31, 402], screwLen: 10 },
    feet: { len: 38, wid: 41, h: 23, rear: 0, front: 0, side: 5, slope: [3, 8], cap: 'shell' },
    tray: {
      holes: [{ r: [43, 62, 233, 185], rad: 8 }, { r: [295, 75, 330, 330], rad: 3 }, { r: [70, 32, 100, 42] }, { r: [150, 32, 180, 42] }, { r: [240, 32, 270, 42] }, { r: [365, 135, 384, 160], rad: 2 }, { r: [365, 232, 384, 257], rad: 2 }],
      marks: [[43, 194, 208, 312]],
    },
    shroud: { top: [{ r: [30, 50, 320, 205], p: { k: 'tri', p: 15, bar: 1.8 } }], side: [] },
    front(k) {
      const { W, D, m } = k;
      // A deep steel panel, its sheet folded back all round.
      for (const u of [0, W - 2]) k.box('front', [u, 0, u + 2, 443], 425 - D, 0, m.shell);
      for (const v of [0, 441]) k.box('front', [0, v, W, v + 2], 425 - D, 0, m.shell);
      const field = triField(k, 'front', [10, 8, 220, 435], 14, 1.9, -0.6);
      k.plate('front', [1, 1, W - 1, 442], -1.6, 0, m.shell, [field]);
      k.plate('front', [[105, 436], [105, 429], [110, 423], [120, 423], [125, 429], [125, 436]], -0.6, -0.2, m.shell);
      sails(k, 'front', 115, 429, 10, -0.2);
      k.mesh('front', [6, 6, W - 6, 437], -9, { k: 'square', p: 1.5, open: 0.5 }, [], 0, m.dark);
      // The steel frame behind it, with three round fan openings and slots down both sides.
      const holes: Hole[] = [117, 236, 355].map((v) => ({ c: [115, v], rad: 57 }));
      for (const v of [64, 170, 289, 408]) for (const u of [52, 178]) holes.push({ r: [u - 2, v - 14, u + 2, v + 14], rad: 2 });
      k.plate('front', [3, 3, W - 3, 440], 423.5 - D, 425 - D, m.inner, holes);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [16, 20, 405, W - 20];
      k.plate('top', [0, 0, 425, W], -2, 0, m.shell, [{ r, rad: 10 }], 2);
      k.plate('top', r, -1, 0.4, m.trim, [{ r: [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], rad: 7 }], 10);
      k.mesh('top', [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], 0, { k: 'square', p: 1.7, open: 0.45 }, [], 7, m.trim);
      frame(k, 'top', [431, across(k, 175), 451, across(k, 57)], 0.5, -0.1, 0.1, m.dark);
      corsairPorts(k, 440, 81, [['usbY', 103], ['usbY', 118], ['jack', 134]], 150);
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, 48, 190, W - 42];
      k.plate('bottom', [0, 0, 425, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'tri', p: 15, bar: 2 });
      k.plate('bottom', [0, 44, 196, W - 38], 0, 3, m.dark, [{ r: [18, 50, 190, W - 44], rad: 2 }], 2);
      k.mesh('bottom', [18, 50, 190, W - 44], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      k.box('back', [102, k.floor, 130, k.floor + 4], 0, 4, m.dark);
    },
    sides(k) {
      sideFrame(k, 425, [22, 22, 403, 424]);
      glassPanel(k, 'side', [0, 1, 424, 439], -4, 0, [25, 20, 25, 20]);
      k.plate('far', [k.D - 424, 1, k.D, 441], -2, 0, k.m.shell, [], 1);
    },
    inside(k) {
      const { m } = k;
      // The shroud's side carries on to the front, past the radiator gap in its top.
      k.box('side', [335, 342, 403, k.floor - 3], -6.5, -5, m.shell);
      // Drive cage under the shroud: two black trays.
      for (const v of [360, 393]) {
        k.box('tray', [232, v, 340, v + 26], -14, 88, m.dark);
        k.box('tray', [240, v + 10, 332, v + 14], 88, 89, m.trim);
      }
    },
  },

  '5000d-core': {
    front1: 490,
    accent: '#ece81a',
    back: { slots: 7, vent: { k: 'tri', p: 12, bar: 1.4 }, ventShape: 'square', covers: { k: 'tri', p: 9, bar: 1.2 }, vertical: 2, screws: [30, 470], screwLen: 8 },
    feet: { len: 42, wid: 40, h: 21, rear: 0, front: 0, side: 2, slope: [3, 9], cap: 'shell' },
    tray: {
      holes: [
        { r: [40, 127, 240, 243], rad: 8 },
        { r: [60, 72, 95, 84] }, { r: [150, 72, 185, 84] }, { r: [240, 72, 275, 84] },
        // Three round fan openings to the side panel's mesh.
        { r: [335, 94, 449, 208], rad: 57 }, { r: [335, 213, 449, 327], rad: 57 }, { r: [335, 328, 449, 442], rad: 57 },
      ],
      plate: { r: [294, 98, 328, 356], d: 1, holes: [[300, 107, 322, 208], [300, 247, 322, 348]] },
      marks: [[70, 262, 230, 372]],
    },
    shroud: { top: [{ r: [30, 70, 285, 215], p: { k: 'tri', p: 15, bar: 1.8 } }], side: [], end: 1 },
    front(k) {
      const { W, D, m } = k;
      // The raised centre panel between two deep upright channels, in a frame the full size.
      for (const g of [0, 1]) {
        const z = (w: number) => (g ? w : W - w);
        k.plate('top', [[490, z(0)], [D, z(0)], [D, z(6)], [500, z(20)], [490, z(20)]], -498, -8, m.trim);
        k.box('front', g ? [W - 33, 8, W - 20, 495] : [20, 8, 33, 495], -26, -22, m.trim);
        k.box('front', g ? [W - 34, 8, W - 32.5, 495] : [32.5, 8, 34, 495], -24, -1, m.shell);
      }
      k.box('front', [0, 0, W, 8], -30, 0, m.trim);
      k.plate('front', [[0, 495], [W, 495], [W, 521], [W - 26, 521], [W - 48, 503], [48, 503], [26, 521], [0, 521]], -26, 0, m.trim);
      const field = triField(k, 'front', [51, 32, 196, 470], 8, 2, -0.6);
      k.plate('front', [33, 8, W - 33, 495], -2, 0, m.shell, [field]);
      k.plate('front', [[113, 471], [113, 459], [118, 454], [129, 454], [134, 459], [134, 471]], -0.6, -0.2, m.shell);
      sails(k, 'front', 123.5, 462, 11, -0.2);
      k.mesh('front', [36, 12, W - 36, 492], -10, { k: 'square', p: 1.5, open: 0.5 }, [], 0, m.dark);
      k.plate('front', [4, 4, W - 4, 497], 489 - D, 490 - D, m.inner, [{ r: [50, 60, W - 50, 470], rad: 8 }]);
    },
    top(k) {
      const { W, D, m } = k;
      const [a, b] = [33, W - 33];
      for (const v of [[0, 6], [W - 6, W]] as const) k.box('top', [0, v[0], 490, v[1]], -8, 0, m.shell);
      for (const v of [[6, a], [b, W - 6]] as const) k.box('top', [0, v[0], 490, v[1]], -10, -7, m.trim);
      const field = triField(k, 'top', [20, 52, 435, W - 52], 23, 2, -0.6);
      k.plate('top', [0, a, 490, b], -7, 0, m.shell, [field]);
      k.mesh('top', [14, a + 6, 442, b - 6], -7.5, { k: 'square', p: 1.5, open: 0.5 }, [], 0, m.dark);
      corsairPorts(k, 465, 84, [['usbY', 104], ['usbY', 119], ['c', 134], ['jack', 148]], 163);
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, 50, 230, W - 45];
      k.plate('bottom', [0, 0, 490, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'tri', p: 15, bar: 2 });
      k.plate('bottom', [0, 46, 236, W - 41], 0, 3, m.dark, [{ r: [18, 52, 230, W - 47], rad: 2 }], 2);
      k.mesh('bottom', [18, 52, 230, W - 47], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 490, [22, 26, 468, 478]);
      glassPanel(k, 'side', [0, 1, 489, 499], -4, 0, [20, 22, 20, 22]);
      const field = triField(k, 'far', [D - 456, 70, D - 336, 470], 7, 2, -0.6);
      k.plate('far', [D - 489, 1, D, 499], -2, 0, m.shell, [field], 1);
    },
    inside(k) {
      const { m, trayZ } = k;
      // In front of the tall shroud the floor cover steps down.
      k.box('top', [327, trayZ, 486, k.W - 7], -472, -470, m.shell);
      k.box('side', [327, 470, 486, k.floor - 3], -7, -5.5, m.shell);
      void trayZ;
    },
  },
  'frame-4000d': {
    front1: 448,
    back: {
      slots: 7,
      vent: { k: 'y', p: 13, open: 0.3 },
      ventPts: [[96, 40], [229, 40], [229, 190], [96, 190]],
      covers: { k: 'y', p: 8, open: 0.3 },
      screws: [12, 372],
      screwLen: 9,
    },
    feet: { len: 28, wid: 28, h: 26, rear: 0, front: 0, side: 0, frontPair: null, cap: 'shell', rad: 2 },
    tray: {
      holes: [{ r: [45, 85, 205, 200], rad: 6 }, { r: [228, 72, 250, 205], rad: 3 }, { r: [228, 225, 250, 340], rad: 3 }, { r: [60, 60, 100, 72] }, { r: [150, 60, 190, 72] }, { r: [60, 325, 190, 342] }],
      marks: [[60, 215, 210, 312]],
    },
    shroud: { open: 1, top: [{ r: [36, 60, 256, 200], p: { k: 'y', p: 11, open: 0.3 } }], side: [], mat: 'inner' },
    front(k) {
      const { W, D, H, m } = k;
      // The frame: four square edges, sloping in to a panel set back 14 mm.
      for (const g of [0, 1]) {
        const z = (w: number) => (g ? w : W - w);
        k.plate('top', [[448, z(0)], [D, z(0)], [D, z(9)], [D - 14, z(27)], [448, z(27)]], -H + 4, 0, m.shell);
        k.box('front', g ? [W - 26, H - 4, W - 1, H] : [1, H - 4, 26, H], -36, -1, m.rubber);
      }
      k.plate('side', [[448, 0], [D, 0], [D, 7], [D - 14, 25], [448, 25]], 27 - W, -27, m.shell);
      k.box('top', [448, 0, D, W], -4, 0, m.shell);
      // Large three-armed holes pressed in and out: a second layer behind gives them their depth.
      const r: Rect = [44, 42, 197, 432];
      const big = { k: 'y', p: 15.3, open: 0.31, at: [44, 42] } as Pattern;
      k.plate('front', [27, 25, 212, 446], -16, -14, m.shell, [{ r, rad: 2 }]);
      k.mesh('front', r, -14.2, big, [], 2);
      k.mesh('front', r, -18, big, [], 2, m.trim);
      k.mesh('front', [36, 34, 204, 440], -26, { k: 'square', p: 1.5, open: 0.55 }, [], 0, m.dark);
      k.text('front', 'CORSAIR', 120, 439, 4.2, -13.8, { spacing: 0.22, weight: 600 });
      // The ports strip along the bottom.
      k.box('front', [27, 447, 212, 467], -34, -12, m.trim);
      k.disc('front', 76, 457, 8.6, -12, -11.4, m.dark);
      k.disc('front', 76, 457, 7.8, -11.4, -10.6, m.trim);
      k.ring('front', 76, 457, 6, 0.6, -10.6, m.logo);
      for (const a of [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]) k.disc('front', 76 + Math.cos(a) * 4, 457 - Math.sin(a) * 4, 1, -10.6, -10.3, m.logo);
      ports(k, 'front', 'u', 457, [['jack', 100], ['usb', 121], ['usb', 146], ['c', 167]], -12);
      k.plate('front', [6, 6, W - 6, 456], 446.5 - D, 448 - D, m.inner, [{ r: [40, 30, W - 40, 440], rad: 6 }]);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [14, 14, 436, W - 14];
      k.plate('top', [0, 0, 448, W], -2, 0, m.shell, [{ r, rad: 4 }], 2);
      k.mesh('top', r, -0.8, { k: 'hex', p: 2.8, open: 0.5 }, [], 4);
      const s: Hole[] = [];
      for (let d = 30; d < 400; d += 66) for (const v of [48, 184]) s.push({ r: [d, v, d + 56, v + 5], rad: 2.5 });
      k.plate('top', [4, 6, 446, W - 6], -5, -3.8, m.inner, [{ r: [30, 62, 420, 176], rad: 6 }, ...s]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [24, 48, 190, W - 42];
      k.plate('bottom', [0, 0, D - 36, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'y', p: 11, open: 0.3 });
      k.plate('bottom', [0, 44, 196, W - 38], 0, 3, m.dark, [{ r: [16, 50, 100, 116], rad: 2 }, { r: [106, 50, 190, 116], rad: 2 }, { r: [16, 122, 100, W - 44], rad: 2 }, { r: [106, 122, 190, W - 44], rad: 2 }], 2);
      k.mesh('bottom', [16, 50, 190, W - 44], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      frame(k, 'bottom', [220, 50, 300, W - 40], 1.5, 0, 1, m.shell);
      k.box('back', [96, k.floor, 126, k.floor + 4], 0, 6, m.dark);
    },
    sides(k) {
      const { W, D, m } = k;
      sideFrame(k, 448, [16, 22, 440, 352]);
      glassPanel(k, 'side', [0, 1, 447, 359], -4, 0, [12, 24, 6, 6]);
      k.text('side', 'CORSAIR', 228, 13, 4.2, -0.05, { spacing: 0.22, weight: 600 });
      // The perforated skirt over the power supply.
      const v: Rect = [20, 366, 435, 452];
      k.plate('side', [0, 361, 447, 459], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('side', v, -1, { k: 'y', p: 7, open: 0.3 }, [], 1);
      const f: Rect = [D - 432, 44, D - 290, 430];
      k.plate('far', [D - 447, 1, D, 459], -2, 0, m.shell, [{ r: f, rad: 1 }], 1);
      k.mesh('far', f, -1, { k: 'y', p: 7, open: 0.3 }, [], 1);
    },
    inside(k, _L, o) {
      const { m } = k;
      // A plain plate beside the board; fans can take its place.
      if (o.fans('sidepanel')) return;
      k.plate('tray', [277, 55, 392, 352], 0, 1.6, m.shell, [{ r: [308, 228, 314, 312], rad: 3 }], 2);
      // The graphics card's support arm in its slot.
      k.disc('tray', 311, 300, 5, 1.6, 9, m.dark);
      k.disc('tray', 311, 300, 3, 9, 11, m.metal);
    },
  },

  '3500x': {
    front1: 452,
    trayEnd: 304,
    accent: '#ece81a',
    back: {
      slots: 7,
      vent: { k: 'y', p: 11, open: 0.3 },
      ventPts: [[110, 65], [225, 65], [225, 200], [110, 200]],
      covers: { k: 'y', p: 8, open: 0.3 },
      areas: [{ r: [183, 218, 228, 365], p: { k: 'y', p: 11, open: 0.3 }, rad: 2 }],
      screws: [15, 458],
      screwLen: 7,
      rotates: 1,
    },
    tray: {
      holes: [
        { r: [38, 97, 208, 220], rad: 7 },
        { r: [52, 44, 100, 58] }, { r: [122, 44, 170, 58] }, { r: [52, 68, 100, 82] }, { r: [122, 68, 170, 82] },
        { r: [222, 90, 240, 205], rad: 3 }, { r: [222, 225, 240, 290], rad: 3 }, { r: [48, 262, 64, 276], rad: 2 },
        { r: [52, 304, 160, 322], rad: 3 }, { r: [172, 304, 236, 322], rad: 3 }, { r: [30, 348, 236, 364], rad: 3 },
      ],
    },
    shroud: { top: [{ r: [28, 60, 264, 195], p: { k: 'y', p: 11, open: 0.3 } }], side: [], end: 1 },
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 1, W, 480], -4, 0, m.glass);
      // Painted border: none at the glass corner.
      k.plate('front', [0.5, 1, W, 480], -4.6, -4.1, m.frit, [{ r: [0.6, 28, 212, 453], rad: 1 }]);
      sails(k, 'front', 120.5, 471, 15, 0.05);
      k.plate('front', [4, 4, W - 2, 478], 450.5 - D, 452 - D, m.inner, [{ r: [8, 30, 208, 451], rad: 2 }]);
      k.box('far', [0, 0, D - 452, 480], -4, 0, m.shell);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [28, W - 190, 428, W - 35];
      k.plate('top', [0, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.8, { k: 'y', p: 11, open: 0.31 }, [], 3);
      k.mesh('top', r, -3, { k: 'square', p: 1.5, open: 0.55 }, [], 0, m.dark);
      const at = W - 205;
      k.plate('top', [360.5, at - 3.5, 367.5, at + 3.5], 0, 0.8, m.trim, [], 1);
      ports(k, 'top', 'u', at, [['jack', 378], ['c', 389], ['usbY', 402], ['usbY', 416]], 0, true);
      k.plate('top', [426, at - 7, 440, at + 7], 0, 0.9, m.trim, [], 2);
      k.ring('top', 433, at, 3, 0.35, 0.9, m.logo);
    },
    bottom(k) {
      const { W, D, m } = k;
      const rows: Rect[] = [];
      for (let i = 0; i < 4; i++) for (const w of [22, 116]) rows.push([30 + i * 102, W - w - 84, 124 + i * 102, W - w]);
      k.plate('bottom', [0, 0, D, W], -2, 0, m.shell, rows.map((r) => ({ r, rad: 2 })), 1);
      for (const r of rows) k.mesh('bottom', r, -1, { k: 'y', p: 11, open: 0.31 });
      k.plate('bottom', [22, W - 208, 440, W - 14], 0, 3, m.trim, rows.map((r) => ({ r, rad: 2 })), 2);
      for (const r of rows) k.mesh('bottom', r, 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      // Feet: long sloping blocks at the corners.
      for (const v of [2, W - 38]) for (const [a, b, c, e] of [[0, 80, 0, 58], [370, D, 392, D]] as const) {
        k.taper('bottom', [a, v, b, v + 36], [c, v, e, v + 36], 0, 23, m.shell);
        k.box('bottom', [c + 5, v + 5, e - 5, v + 31], 23, 26, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 1, D - 0.5, 479], -4, 0, [22, 28, 0.2, 24]);
      sideFrame(k, D - 6, [20, 30, D - 8, 452]);
      const v: Rect = [D - 440, 60, D - 312, 440];
      k.plate('far', [D - 452, 1, D, 480], -2, 0, m.shell, [{ r: v, rad: 2 }], 1);
      k.mesh('far', v, -1, { k: 'y', p: 11, open: 0.31 }, [], 2);
    },
    inside(k) {
      const { W, m } = k;
      sideFans(k, [306, 40, 450, 470], 377, [128, 248, 368]);
      k.plate('tray', [70, 88, 165, 292], -14, -12, m.inner, [{ r: [78, 236, 157, 282], rad: 6 }], 5);
      k.text('tray', 'CORSAIR', 118, 238, 8, 0.2, { spacing: 0.3, color: k.shade(-0.18) });
      // The low floor ahead of the shroud.
      k.plate('top', [280, k.trayZ, 450, W - 6], -470, -468.5, m.inner, [{ r: [300, W - 175, 430, W - 45], rad: 3 }]);
      k.mesh('top', [300, W - 175, 430, W - 45], -469, { k: 'y', p: 11, open: 0.31 }, [], 3, m.inner);
    },
  },

  '2500x': {
    front1: 472,
    trayEnd: 300,
    accent: '#ece81a',
    back: {
      slots: 4,
      vent: { k: 'tri', p: 13, bar: 2 },
      ventPts: [[176, 25], [279, 25], [279, 178], [176, 178]],
      covers: { k: 'tri', p: 9, bar: 1.4 },
      areas: [
        { r: [228, 190, 264, 332], p: { k: 'tri', p: 13, bar: 2 }, rad: 2 },
        { r: [118, 5, 156, 45], p: { k: 'tri', p: 13, bar: 2 }, rad: 2 },
        { r: [118, 318, 222, 334], p: { k: 'tri', p: 13, bar: 2 }, rad: 1 },
        { r: [26, 35, 96, 143], p: { k: 'tri', p: 13, bar: 2 }, rad: 4 },
      ],
      screws: [15, 330],
      screwLen: 7,
    },
    tray: {
      holes: [{ r: [40, 98, 205, 220], rad: 6 }, { r: [66, 38, 130, 56] }, { r: [150, 38, 214, 56] }, { r: [237, 95, 258, 220], rad: 3 }, { r: [237, 238, 258, 308], rad: 3 }, { r: [40, 296, 140, 308] }, { r: [150, 296, 226, 308] }],
      plate: { r: [40, 70, 180, 142], d: 2, holes: [] },
      marks: [[60, 236, 210, 288]],
    },
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 5, 193, 350], -4, 0, m.glass);
      for (const v of [[0, 9], [343, 352]] as const) k.box('front', [0, v[0], 193, v[1]], -8, v[0] ? 0 : -4.2, m.trim);
      // The other chamber is a box of its own, a joint between the two.
      k.box('front', [194.5, 0, W, 352], -8, 0, m.shell);
      k.box('front', [193, 2, 194.5, 350], -8, -3, m.dark);
      sails(k, 'front', 242.5, 316, 15, 0.05);
      k.box('tray', [D - 8, 4, D - 5, 350], -2, 3, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [12, W - 188, 462, W - 8];
      k.plate('top', [0, W - 193, D - 4, W], -2, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 2.6, open: 0.45 }, [], 2);
      k.box('top', [0, W - 194.5, D - 4, W - 193], -8, -3, m.dark);
      k.box('top', [0, 0, D - 8, W - 194.5], -2, 0, m.shell);
      k.text('top', '// 2500', 6, W - 98, 3.4, 0.1, { turn: Math.PI / 2, weight: 600, color: k.shade(-0.4) });
      const at = W - 262;
      k.plate('top', [366.5, at - 3.5, 373.5, at + 3.5], 0, 0.8, m.trim, [], 1);
      ports(k, 'top', 'u', at, [['usbY', 386], ['usbY', 400], ['c', 413], ['jack', 424]], 0, true);
      k.plate('top', [433, at - 7, 447, at + 7], 0, 0.9, m.trim, [], 2);
      k.ring('top', 440, at, 3, 0.35, 0.9, m.logo);
      const s: Hole[] = [];
      for (let d = 34; d < 420; d += 66) for (const w of [28, 160]) s.push({ r: [d, W - w - 5, d + 56, W - w], rad: 2.5 });
      k.plate('top', [4, W - 190, D - 10, W - 5], -5, -3.8, m.inner, [{ r: [30, W - 152, 440, W - 42], rad: 5 }, ...s]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const rows = [0, 1, 2, 3].map((i) => [36 + i * 102, W - 170, 132 + i * 102, W - 26] as Rect);
      k.plate('bottom', [0, 0, D - 4, W], -2, 0, m.shell, rows.map((r) => ({ r, rad: 3 })), 1);
      for (const r of rows) k.mesh('bottom', r, -1, { k: 'tri', p: 13, bar: 2 });
      for (const [a, b] of [[5, 70], [410, 477]] as const) {
        loopFoot(k, a, b, 24, 3, 26);
        k.taper('bottom', [a, 2, b, W - 196], [a + 12, 2, b - 12, W - 196], 0, 21, m.shell);
        k.box('bottom', [a + 16, 6, b - 16, W - 200], 21, 24, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 5, D - 0.5, 350], -4, 0, [12, 10, 0.2, 10]);
      sideFrame(k, D - 8, [16, 22, D - 9, 334]);
      const v: Rect = [14, 12, D - 10, 340];
      k.plate('far', [8, 1, D, 351], -2, 0, m.shell, [{ r: v, rad: 2 }], 1);
      k.mesh('far', v, -1, { k: 'round', p: 3, open: 0.42 }, [], 2);
    },
    inside(k) {
      const { D, m } = k;
      sideFans(k, [304, 34, D - 10, 330], 384, [120, 240]);
      // The rounded cable cover beside the fans.
      for (let i = 0; i < 5; i++) k.plate('tray', [276, 40 + i * 56, 300, 92 + i * 56], 0, 5, m.trim, [], 7);
    },
  },
  'o11-evo-xl': {
    front1: 500,
    trayEnd: 300,
    back: {
      slots: 8,
      vent: { k: 'hex', p: 7.5, open: 0.68 },
      ventPts: [[183, 97], [273, 97], [273, 130], [284, 130], [284, 212], [273, 212], [273, 245], [183, 245], [183, 212], [171, 212], [171, 130], [183, 130]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [102, 57, 293, 84], p: { k: 'hex', p: 9.5, open: 0.6 }, rad: 3 }, { r: [102, 441, 293, 468], p: { k: 'hex', p: 9.5, open: 0.6 }, rad: 3 }],
      screws: [10, 485],
      screwLen: 6,
    },
    tray: {
      holes: [
        { r: [48, 112, 218, 252], rad: 6 },
        { r: [48, 28, 112, 74], rad: 8, grommet: 1 }, { r: [168, 28, 232, 74], rad: 8, grommet: 1 },
        { r: [40, 446, 180, 470], rad: 6, grommet: 1 }, { r: [212, 420, 246, 470], rad: 6, grommet: 1 },
        ...[160, 262, 384].map((v) => ({ r: [262, v, 272, v + 20] as Rect, rad: 1 })),
      ],
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      glassPanel(k, 'front', [0.5, 2, 234, 496], -5, -1, [1, 26, 30, 22]);
      k.box('front', [235, 2, 243, 496], -3, -0.4, o.light());
      k.plate('front', [244, 2, W, 496], -4, 0, m.trim, [], 2);
      k.box('far', [0, 2, 22, 496], -3, 0, m.trim);
      // The power button wraps the corner, the small ones sit on the far side.
      k.box('front', [280, 88, W, 99], 0, 0.8, m.metal);
      k.box('far', [0, 88, 14, 99], 0, 0.8, m.metal);
      for (const v of [108, 122, 136]) k.plate('far', [8, v, 15, v + 10], 0, 0.8, m.dark, [], 1.5);
      // The port block under the front.
      k.plate('front', [[80, 499], [249, 499], [241, 529], [88, 529]], -74, -1, m.shell);
      ports(k, 'front', 'u', 517, [['c', 116], ['usb3', 133], ['usb3', 153], ['usb3', 173], ['usb3', 193], ['jack', 212]], -1);
      // The steel post behind the glass corner.
      k.box('side', [501, 4, 516, 492], -21, -6, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [5, W - 231, D - 5, W - 5];
      k.plate('top', [0, W - 236, D, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'hex', p: 2.6, open: 0.45 });
      k.plate('top', [0, 0, D, W - 237], -5, 0, m.trim, [], 1);
      roofPlate(k, [4, W - 232, D - 6, W - 4], [38, 166]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const wins = [0, 1, 2].map((i) => [28 + i * 153, W - 180, 172 + i * 153, W - 26] as Rect);
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, wins.map((r) => ({ r, rad: 4 })), 1);
      for (const r of wins) k.mesh('bottom', r, -1.5, { k: 'hex', p: 7.5, open: 0.68 });
      k.plate('bottom', [20, W - 190, 486, W - 16], 0, 4, m.dark, wins.map((r) => ({ r, rad: 4 })), 3);
      for (const r of wins) k.mesh('bottom', r, 2, { k: 'square', p: 1.6, open: 0.5 }, [], 4, m.dark);
      // Feet: tall blocks sloping in towards the middle, joined by a low rail.
      for (const v of [1, W - 60]) for (const [a, b, c, e] of [[1, 59, 1, 48], [463, D - 1, 474, D - 1]] as const) {
        k.taper('bottom', [a, v, b, v + 59], [c, v, e, v + 59], 0, 30, m.shell);
        k.box('bottom', [c + 6, v + 6, e - 6, v + 53], 30, 33, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 500, [18, 22, 499, 478], 4);
      glassPanel(k, 'side', [0, 2, D - 0.5, 496], -4, 0, [16, 20, 1, 18]);
      const fine = { k: 'hex', p: 3, open: 0.45 } as const;
      const [a, b]: [Rect, Rect] = [[D - 483, 19, D - 303, 479], [D - 195, 19, D - 15, 479]];
      k.plate('far', [22.5, 2, D, 496], -2, 0, m.shell, [{ r: a, rad: 2 }, { r: b, rad: 2 }]);
      for (const r of [a, b]) k.mesh('far', r, -1, fine, [], 2);
    },
    inside(k) {
      const { m } = k;
      flap(k, [276, 128, 296, 258]);
      flap(k, [276, 276, 296, 420]);
      openBracket(k, [302, 22, 487, 478], [334, 48, 462, 462]);
      // The vented plate seen through the cut-out behind the CPU.
      k.plate('tray', [56, 116, 210, 248], -14, -12.5, m.inner, [{ r: [68, 172, 172, 240], rad: 2 }], 3);
      k.mesh('tray', [68, 172, 172, 240], -13, { k: 'hex', p: 7.5, open: 0.65 }, [], 2, m.inner);
      // Behind the tray: a drive cage plate above and below the power supply, and the cable grommet on the back.
      for (const v of [36, 345]) {
        k.plate('back', [14, v, 86, v + 120], 0, 1.2, m.shell, [{ r: [20, v + 8, 80, v + 112], rad: 2 }], 3);
        k.plate('back', [20, v + 8, 80, v + 112], 0, 0.1, m.dark);
        k.mesh('back', [20, v + 8, 80, v + 112], 0.6, { k: 'hex', p: 7.5, open: 0.6 });
      }
      k.plate('back', [110, 22, 164, 50], 0, 1.4, m.rubber, [], 6);
      k.box('back', [116, 35.6, 158, 36.4], 1.4, 1.6, m.dark);
    },
  },

  'o11-evo-rgb': {
    front1: 457,
    trayEnd: 262,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 8.2, open: 0.7 },
      ventPts: [[168, 65], [255, 65], [255, 108], [263, 108], [263, 180], [255, 180], [255, 227], [168, 227], [168, 180], [157, 180], [157, 108], [168, 108]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [225, 265, 264, 415], p: { k: 'hex', p: 8.2, open: 0.7 }, rad: 3 }],
      screws: [12, 436],
      screwLen: 6,
    },
    tray: {
      holes: [
        { r: [40, 110, 206, 240], rad: 8 },
        { r: [35, 28, 108, 88], rad: 8, grommet: 1 }, { r: [168, 28, 240, 88], rad: 8, grommet: 1 },
        { r: [215, 122, 230, 160], rad: 7 }, { r: [215, 212, 230, 250], rad: 7 },
        { r: [50, 416, 172, 434], rad: 5, grommet: 1 }, { r: [184, 416, 258, 434], rad: 5, grommet: 1 },
      ],
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      const lit = o.light();
      glassPanel(k, 'front', [0.5, 4, 224, 447], -5, -1, [1, 22, 24, 22]);
      // Lit edges over and under the glass, running round onto the side.
      for (const [a, b] of [[0.8, 3.8], [447.2, 450.2]] as const) {
        k.box('front', [0, a, W, b], -3, -0.2, lit);
        k.box('side', [3, a, D - 0.5, b], -3, -0.2, lit);
      }
      k.plate('front', [225, 4, W, 447], -4, 0, m.trim, [], 2);
      k.box('far', [0, 4, 21, 447], -3, 0, m.trim);
      k.box('front', [266, 84, W, 94], 0, 0.8, m.metal);
      k.box('far', [0, 84, 14, 94], 0, 0.8, m.metal);
      for (const [a, b] of [[104, 140], [153, 175]] as const) k.plate('far', [8, a, 14, b], 0, 0.8, m.dark, [], 2);
      k.plate('front', [[110, 450], [236, 450], [229, 469], [117, 469]], -60, -1, m.shell);
      ports(k, 'front', 'u', 460, [['c', 145], ['usb3', 163], ['usb3', 183], ['jack', 201]], -1);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [6, W - 218, D - 8, W - 6];
      k.plate('top', [0, W - 224, D - 3, W - 3], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -1, { k: 'hex', p: 2.6, open: 0.45 });
      k.plate('top', [0, 0, D - 3, W - 225], -5, 0, m.trim, [], 1);
      roofPlate(k, [6, W - 220, D - 12, W - 6], [42, 170]);
    },
    bottom(k) {
      const { W, D, m } = k;
      // The hex floor and the stepped filter with four windows under it.
      const z = (w: number) => W - w;
      const out: [number, number][] = [[28, z(212)], [420, z(212)], [420, z(76)], [410, z(76)], [410, z(42)], [70, z(42)], [70, z(76)], [28, z(76)]];
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ pts: out }], 1);
      k.mesh('bottom', out, -1.5, { k: 'hex', p: 9.5, open: 0.72 });
      const wins = [0, 1, 2, 3].map((i) => [44 + i * 94, z(178), 130 + i * 94, z(54)] as Rect);
      k.plate('bottom', [36, z(186), 420, z(46)], 0, 3, m.dark, wins.map((r) => ({ r, rad: 3 })), 4);
      for (const r of wins) k.mesh('bottom', r, 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      for (const v of [1, W - 66]) for (const [a, b, c, e] of [[0, 56, 0, 46], [422, D, 432, D]] as const) {
        k.taper('bottom', [a, v, b, v + 65], [c, v, e, v + 65], 0, 20, m.shell);
        k.box('bottom', [c + 6, v + 6, e - 6, v + 59], 20, 23, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 457, [16, 24, 456, 430], 4);
      glassPanel(k, 'side', [3, 4, D - 0.5, 447], -4, 0, [14, 20, 1, 18]);
      const v: Rect = [D - 450, 30, D - 291, 430];
      k.plate('far', [21.5, 2, D - 1, 448], -2, 0, m.shell, [{ r: v, rad: 2 }]);
      k.mesh('far', v, -1, { k: 'hex', p: 3, open: 0.45 }, [], 2);
    },
    inside(k) {
      const { m } = k;
      flap(k, [240, 93, 260, 266]);
      flap(k, [240, 271, 260, 380]);
      openBracket(k, [264, 30, 459, 434], [308, 56, 432, 418]);
      k.plate('tray', [48, 114, 130, 200], -14, -12.5, m.inner, [{ r: [54, 120, 118, 176], rad: 2 }], 3);
      k.mesh('tray', [54, 120, 118, 176], -13, { k: 'hex', p: 7.5, open: 0.65 }, [], 2, m.inner);
      k.box('back', [103, 83, 147, 97], 0, 0.8, m.shell);
      // Behind the tray: the drive cage's vented end, and the bracket the power supply screws to.
      k.plate('back', [6, 49, 98, 224], 0, 8, m.shell, [{ r: [16, 62, 88, 210], rad: 2 }], 2);
      k.plate('back', [16, 62, 88, 210], 0, 0.1, m.dark);
      k.mesh('back', [16, 62, 88, 210], 7, { k: 'hex', p: 8.2, open: 0.65 });
      frame(k, 'back', [12, 250, 95, 412], 5, 0, 8, m.shell);
      k.plate('back', [30, 22, 74, 44], 0, 1.4, m.rubber, [], 5);
    },
  },

  'o11-air-mini': {
    front1: 380,
    trayEnd: 236,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 8, open: 0.68 },
      ventPts: [[152, 14], [278, 14], [278, 160], [152, 160]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [{ r: [238, 188, 268, 262], p: { k: 'hex', p: 8, open: 0.68 }, rad: 3 }, { r: [238, 270, 268, 296], p: { k: 'hex', p: 8, open: 0.68 }, rad: 3 }, { r: [238, 304, 268, 330], p: { k: 'hex', p: 8, open: 0.68 }, rad: 3 }, { r: [14, 26, 82, 180], p: { k: 'hex', p: 8, open: 0.6 }, rad: 3 }],
      screws: [12, 46, 330],
      screwLen: 9,
    },
    tray: {
      holes: [
        { r: [55, 70, 153, 212], rad: 5 },
        { r: [57, 29, 104, 46], rad: 3 }, { r: [122, 29, 153, 46], rad: 3 },
        { r: [55, 324, 136, 336], rad: 2 }, { r: [150, 324, 226, 336], rad: 2 },
        { r: [208, 100, 226, 184], rad: 5, grommet: 1 }, { r: [208, 242, 226, 302], rad: 5, grommet: 1 },
      ],
    },
    front(k) {
      const { W, D, m } = k;
      // No glass here: fine mesh, then a smooth brushed strip past the seam.
      const r: Rect = [13, 7, 212, 358];
      k.plate('front', [0, 0, 224.5, 363], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('front', r, -0.8, { k: 'round', p: 3.6, open: 0.45 });
      k.box('front', [0, 0, 2, 363], 380 - D, -2, m.shell);
      k.box('front', [225.5, 0, W, 363], 380 - D, 0, m.trim);
      k.plate('front', [4, 4, 224, 359], 378.5 - D, 380 - D, m.inner, [{ c: [112, 113], rad: 67 }, { c: [112, 253], rad: 67 }]);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [10, W - 212, D - 10, W - 13];
      k.plate('top', [0, W - 224.5, D, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 3.6, open: 0.45 });
      k.box('top', [0, 0, D, W - 225.5], -5, 0, m.trim);
      const at = W - 254;
      ports(k, 'top', 'u', at, [['usb', 304], ['usb', 318], ['c', 331], ['jack', 342]], 0, true);
      k.plate('top', [352, at - 7, 372, at + 7], 0, 0.9, m.shell, [], 7);
      k.ring('top', 362, at, 3, 0.35, 0.9, m.logo);
      // The roof frame under the mesh, two bars across it.
      k.plate('top', [4, W - 220, 378, W - 6], -6, -4.5, m.inner, [[20, 130], [138, 248], [256, 366]].map(([a, b]) => ({ r: [a!, W - 190, b!, W - 34] as Rect, rad: 3 })));
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [24, W - 184, 356, W - 30];
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ r, rad: 4 }], 1);
      k.mesh('bottom', r, -1.5, { k: 'slot', p: 9, q: 30, open: 0.45 });
      k.plate('bottom', [18, W - 190, 362, W], 0, 3, m.dark, [{ r: [26, W - 182, 186, W - 32], rad: 3 }, { r: [194, W - 182, 354, W - 32], rad: 3 }], 3);
      k.mesh('bottom', [26, W - 182, 354, W - 32], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      k.box('side', [158, k.floor, 238, k.floor + 7], -10, 0, m.shell);
      // Feet cut back towards the middle, both ways.
      for (const [v, e] of [[2, 0], [W - 62, 1]] as const) for (const [a, b, c, f] of [[8, 60, 8, 46], [340, D - 8, 354, D - 8]] as const) {
        k.taper('bottom', [a, v, b, v + 60], [c, e ? v + 22 : v, f, e ? v + 60 : v + 38], 0, 18, m.shell);
        k.box('bottom', [c + 3, (e ? v + 22 : v) + 3, f - 3, (e ? v + 60 : v + 38) - 3], 18, 21, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 380, [22, 27, 376, 337], 3);
      glassPanel(k, 'side', [0, 1, D - 1, 362], -4, 0, [25, 28, 24, 27]);
      const [a, b]: [Rect, Rect] = [[D - 368, 7, D - 243, 358], [D - 160, 7, D - 38, 358]];
      k.plate('far', [1, 1, D, 362], -2, 0, m.shell, [{ r: a, rad: 1 }, { r: b, rad: 1 }], 1);
      for (const r of [a, b]) k.mesh('far', r, -1, { k: 'round', p: 3.6, open: 0.45 }, [], 1);
    },
    inside(k) {
      const { m } = k;
      // The side bracket, its two blank drive plates in place.
      k.plate('tray', [236, 8, 378, 354], -28, -26.5, m.inner, [], 2);
      k.box('tray', [234.5, 8, 236, 354], -28, 0, m.inner);
      for (const v of [58, 194]) {
        frame(k, 'tray', [268, v, 336, v + 126], 1.2, -26.5, -25.7, m.inner);
        for (const u of [274, 330]) for (const q of [28, 96]) k.disc('tray', u, v + q, 3, -26.5, -25.6, m.dark);
      }
      for (const v of [20, 100, 180, 260]) k.plate('tray', [250, v, 254, v + 66], -26.5, -26.3, m.dark, [], 2);
    },
  },
  c5: {
    front1: 444,
    trayEnd: 298,
    back: {
      slots: 7,
      vent: { k: 'hex', p: 9, open: 0.72 },
      ventPts: [[162, 72], [174, 62], [262, 62], [272, 72], [272, 176], [262, 186], [174, 186], [162, 176]],
      covers: { k: 'hex', p: 7, open: 0.7 },
      areas: [{ r: [107, 20, 263, 46], p: { k: 'hex', p: 9, open: 0.65 }, rad: 3 }, { r: [25, 20, 83, 46], p: { k: 'hex', p: 9, open: 0.65 }, rad: 3 }, { r: [23, 246, 83, 358], p: { k: 'hex', p: 9, open: 0.65 }, rad: 3 }],
      screws: [12, 372],
      screwLen: 5,
    },
    tray: {
      holes: [
        { r: [74, 78, 205, 212], rad: 5 },
        { r: [66, 40, 118, 54], rad: 2 }, { r: [134, 40, 186, 54], rad: 2 },
        { r: [100, 222, 170, 236], rad: 2 }, { r: [60, 258, 126, 274], rad: 2 }, { r: [140, 258, 206, 274], rad: 2 },
        { r: [222, 82, 240, 150], rad: 3 }, { r: [222, 166, 240, 230], rad: 3 },
        { r: [66, 312, 82, 320], rad: 1 }, { r: [122, 312, 138, 320], rad: 1 }, { r: [176, 312, 192, 320], rad: 1 },
      ],
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      // The glass leans back towards the open corner; the far edge is bevelled.
      const face = k.corner([450, 0], [D, 262]);
      const L0 = Math.hypot(262, D - 450);
      k.plate(face, [0.5, 1, L0, 383], -4, 0, m.glass);
      k.plate(face, [0.5, 1, L0, 383], -4.6, -4.1, m.frit, [{ r: [0.8, 33, 257, 355], rad: 1 }]);
      const bevel = k.corner([D, 262], [452, W]);
      k.box(bevel, [0, 0, Math.hypot(W - 262, D - 452), 383], -3, 0, m.shell);
      k.box('far', [D - 452, 0, D - 444, 383], -3, 0, m.shell);
      // The lit strip on a slanted trim behind the glass.
      const trim = k.corner([440, 212], [464, 248]);
      const L1 = Math.hypot(36, 24);
      k.box(trim, [0, 6, L1, 378], -1.5, 0, m.trim);
      k.plate(trim, [[18, 46], [26, 34], [30, 34], [22, 47], [22, 340], [30, 353], [26, 353], [18, 341]], 0, 1, o.light());
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [20, W - 219, 420, W - 14];
      const roof: [number, number][] = [[0, 0], [452, 0], [D, W - 262], [450, W], [0, W]];
      k.plate('top', roof, -2, 0, m.shell, [{ r, rad: 4 }]);
      k.mesh('top', r, -0.8, { k: 'round', p: 2.8, open: 0.45 }, [], 4);
      // The steel roof below: hex holes between fan slots.
      k.mesh('top', [40, W - 170, 410, W - 40], -5, { k: 'hex', p: 9, open: 0.72 }, [], 0, m.inner);
      const at = W - 257;
      ports(k, 'top', 'u', at, [['c', 275], ['usb', 308], ['jack', 326], ['jack', 344], ['usb', 362]], 0);
      k.plate('top', [382, at - 5, 392, at + 5], 0, 0.8, m.trim, [], 1.5);
      k.plate('top', [401, at - 9, 419, at + 9], 0, 1, m.trim, [], 2);
      k.ring('top', 410, at, 3.4, 0.35, 1, m.logo);
      k.box('top', [409.6, at - 4.4, 410.4, at - 1], 1, 1.4, m.logo);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [28, W - 146, 410, W - 26];
      k.plate('bottom', [[0, 0], [452, 0], [D, W - 262], [450, W], [0, W]], -2, 0, m.shell, [{ r, rad: 4 }]);
      k.mesh('bottom', r, -1, { k: 'hex', p: 9, open: 0.72 }, [], 4);
      k.plate('bottom', [22, W - 152, 416, W - 20], 0, 2.4, m.dark, [{ r, rad: 4 }], 4);
      k.mesh('bottom', r, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 4, m.dark);
      for (const v of [2, W - 37]) for (const [a, b, c, e] of [[10, 66, 18, 54], [378, 436, 392, 428]] as const) {
        k.taper('bottom', [a, v, b, v + 35], [c, v + 2, e, v + 33], 0, 14, m.shell);
        k.box('bottom', [c + 2, v + 4, e - 2, v + 31], 14, 17, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 444, [18, 26, 443, 356]);
      glassPanel(k, 'side', [0, 1, 449.5, 382], -4, 0, [32, 26, 0.3, 27]);
      k.text('side', 'Antec', 45, 369, 9, 0.1, { weight: 500, spacing: 0.06, color: '#d5d8dd' });
      const [a, b]: [Rect, Rect] = [[D - 408, 35, D - 277, 347], [D - 170, 35, D - 40, 347]];
      k.plate('far', [D - 444, 1, D, 382], -2, 0, m.shell, [{ r: a, rad: 1 }, { r: b, rad: 1 }], 1);
      for (const r of [a, b]) k.mesh('far', r, -1, { k: 'round', p: 2.8, open: 0.45 }, [], 1);
    },
    inside(k) {
      sideFans(k, [300, 6, 440, 380], 366, [76, 196, 316]);
      const { m } = k;
      // A blank plate covers the drives below the cut-out; the power supply's frame is on the back, high up.
      frame(k, 'tray', [66, 246, 214, 336], 1.2, 0, 0.9, m.inner);
      frame(k, 'back', [15, 82, 95, 233], 4, 0, 1.4, m.shell);
    },
  },

  'flux-pro': {
    front1: 500,
    back: {
      slots: 8,
      slotW: 102,
      vent: { k: 'square', p: 8.5, open: 0.4 },
      ventPts: [[94, 34], [232, 34], [232, 405], [158, 405], [158, 246], [94, 246]],
      covers: { k: 'square', p: 7, open: 0.4 },
      screws: [16, 480],
      screwLen: 9,
    },
    feet: { len: 62, wid: 30, h: 22, rear: 6, front: 28, side: 4, slope: [6, 14], cap: 'shell' },
    tray: {
      holes: [{ r: [65, 115, 208, 233], rad: 9 }, { r: [80, 70, 130, 80], rad: 2 }, { r: [190, 70, 240, 80], rad: 2 }, { r: [70, 330, 90, 340], rad: 2 }, { r: [120, 330, 140, 340], rad: 2 }, { r: [170, 330, 190, 340], rad: 2 }, { r: [85, 382, 150, 398], rad: 4, grommet: 1 }, { r: [165, 382, 230, 398], rad: 4, grommet: 1 }],
    },
    shroud: { open: 1, top: [{ r: [30, 60, 145, 215], p: { k: 'square', p: 8.5, open: 0.45 } }, { r: [153, 72, 272, 205], rad: 14 }, { r: [276, 72, 393, 205], rad: 14 }], side: [], mat: 'inner' },
    front(k) {
      const { W, D, m } = k;
      const [h0, h1] = [2, 523];
      // A thin dark edge, then the wooden frame, its pieces mitred and sloping in to the mesh.
      k.plate('front', [0, h0, W, h1], 500 - D, -5, m.shell, [{ r: [7, h0 + 7, W - 7, h1 - 7], rad: 3 }], 4);
      const [o, i]: [Rect, Rect] = [[6, 8, W - 6, 517], [24, 27, W - 24, 499]];
      const ring = (a: Rect, b: Rect, d0: number, d1: number) => {
        const [p, q] = [[[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]], [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]] as [number, number][][];
        for (let n = 0; n < 4; n++) k.plate('front', [p![n]!, p![(n + 1) % 4]!, q![(n + 1) % 4]!, q![n]!], d0, d1, m.wood);
      };
      ring(o, [18, 20, W - 18, 505], -16, 0);
      ring([18, 20, W - 18, 505], i, -18, -4);
      k.mesh('front', i, -14, { k: 'round', p: 3.4, open: 0.45 });
      // Folds run up across the mesh from lower left to upper right.
      for (const c of [166, 272, 378, 484, 590]) {
        const at = (u: number) => c - 0.72 * (u - i[0]);
        const lo = Math.max(i[0], i[0] + (c + 5 - i[3]) / 0.72);
        const hi = Math.min(i[2], i[0] + (c - 5 - i[1]) / 0.72);
        if (hi - lo > 12) k.plate('front', [[lo, at(lo) - 5], [hi, at(hi) - 5], [hi, at(hi) + 5], [lo, at(lo) + 5]], -14, -10, m.shell);
      }
      k.text('front', 'Antec', W - 12, 470, 8, 0.1, { turn: Math.PI / 2, weight: 500, spacing: 0.06, color: '#2a1c14' });
      k.plate('front', [5, 5, W - 5, 519], 498.5 - D, 500 - D, m.inner, [162, 303, 445].map((v) => ({ c: [122, v] as [number, number], rad: 67 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [10, W - 165, 494, W - 22];
      k.plate('top', [0, 0, 502, W], -2, 0, m.shell, [{ r, rad: 2 }], 2);
      k.mesh('top', r, -0.8, { k: 'hex', p: 5.6, open: 0.45 }, [], 2);
      const s: Hole[] = [];
      for (let d = 34; d < 440; d += 70) for (const w of [30, 158]) s.push({ r: [d, W - w - 5, d + 60, W - w], rad: 2.5 });
      k.plate('top', [4, 6, 498, W - 6], -5, -3.8, m.inner, [{ r: [30, W - 152, 480, W - 40], rad: 5 }, ...s]);
      const at = W - 213;
      k.plate('top', [472, at - 7, 488, at + 7], 0, 0.9, m.trim, [], 2);
      k.ring('top', 480, at, 3.2, 0.35, 0.9, m.logo);
      for (const d of [458, 444]) k.plate('top', [d - 3.5, at - 3.5, d + 3.5, at + 3.5], 0, 0.8, m.trim, [], 1);
      ports(k, 'top', 'u', at, [['usb', 424], ['usb', 404], ['c', 386], ['jack', 370]], 0);
      k.text('top', 'FLUX PRO', 484, W - 11, 4, 0.1, { weight: 600, spacing: 0.15, turn: Math.PI });
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [24, 48, 470, W - 48];
      k.plate('bottom', [0, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 6 }], 2);
      k.mesh('bottom', r, -1, { k: 'slot', p: 9, q: 30, open: 0.45 }, [], 6);
      k.plate('bottom', [18, 42, 480, W - 42], 0, 3, m.dark, [{ r, rad: 6 }], 6);
      k.mesh('bottom', r, 1, { k: 'square', p: 1.6, open: 0.5 }, [], 6, m.dark);
      for (let u = 40; u < 400; u += 46) k.plate('bottom', [[u, r[3]], [u + 6, r[3]], [u + 72, r[1]], [u + 66, r[1]]], 1, 3, m.dark);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 500, [18, 24, 486, 400]);
      glassPanel(k, 'side', [0, 1, 499, 404], -4, 0, [10, 24, 6, 5]);
      const skirt = { k: 'hex', p: 4.6, open: 0.42 } as const;
      for (const f of ['side', 'far'] as const) {
        const u = (d: number) => (f === 'side' ? d : D - d);
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [u(c), b, u(a), e]);
        const cut: Hole[] = [{ r: r(14, 416, 488, 512), rad: 2 }];
        k.plate(f, r(0, 406, 499, 523), -2, 0, m.shell, cut, 1);
        k.mesh(f, r(14, 416, 488, 512), -1, skirt, [], 2);
      }
      k.plate('far', [D - 499, 1, D, 404], -2, 0, m.shell, [], 1);
      // The temperature display: CPU and graphics card, with example readings as in Antec's pictures.
      k.plate('side', [412, 415, 486, 441], -2, 0.5, m.dark, [], 2);
      k.plate('side', [414, 417, 484, 439], 0.5, 0.8, k.paint('#050608', { roughness: 0.15 }), [], 1.5);
      const lcd = '#e8f2ff';
      k.text('side', '42.8', 434, 430, 9, 1, { color: lcd, spacing: 0.02 });
      k.text('side', '45.2', 466, 430, 9, 1, { color: lcd, spacing: 0.02 });
      k.text('side', 'CPU', 426, 421, 2.6, 1, { color: lcd });
      k.text('side', 'GPU', 458, 421, 2.6, 1, { color: lcd });
    },
    inside(k) {
      const { m } = k;
      // Two rubber cable covers with slanted ends and ribs.
      for (const [a, b] of [[117, 223], [237, 348]] as const) {
        k.plate('tray', [[277, a + 12], [292, a], [318, a], [318, b - 12], [303, b], [277, b]], 0, 2, m.trim);
        for (let v = a + 22; v < b - 26; v += 22) k.plate('tray', [[282, v + 12], [313, v - 4], [313, v - 1], [282, v + 15]], 2, 3, m.dark);
      }
      frame(k, 'tray', [60, 246, 262, 356], 1.2, 0, 0.9, m.inner);
      k.box('tray', [330, 4, 332, 400], 0, 4, m.inner);
      k.box('tray', [388, 262, 438, 264], 0, 0.6, m.logo);
    },
  },
  'h9-2023': firstH9((k) => {
    const { W, D, m } = k;
    const r: Rect = [12, W - 214, D - 12, W - 12];
    k.plate('top', [0, 0, D, W], -3, 0, m.shell, [{ r, rad: 1 }], 1);
    k.mesh('top', r, -1, { k: 'round', p: 7, q: 7, open: 0.42 });
    firstH9Ports(k);
  }),
  'h9-elite': firstH9((k) => {
    const { W, D, m } = k;
    // Glass over the board, meeting the side glass, and a strip of holes beside it.
    const r: Rect = [12, W - 214, D - 12, W - 176];
    k.plate('top', [0, W - 170, D, W - 0.5], -4, 0, m.glass);
    k.plate('top', [0, W - 170, D, W - 0.5], -4.6, -4.1, m.frit, [{ r: [22, W - 160, D - 20, W - 18], rad: 1 }]);
    k.plate('top', [0, 0, D, W - 171], -3, 0, m.shell, [{ r, rad: 1 }], 1);
    k.mesh('top', r, -1, { k: 'round', p: 7, q: 7, open: 0.42 });
    firstH9Ports(k);
  }),

  'focus-2': {
    front1: 437,
    back: {
      slots: 7,
      slotW: 96,
      vent: { k: 'tri', p: 12, bar: 1.8 },
      ventShape: 'square',
      covers: { k: 'hex', p: 8, open: 0.62 },
      areas: [{ r: [150, 206, 190, 330], p: { k: 'tri', p: 12, bar: 1.8 }, rad: 4 }],
      screws: [26, 385],
      screwLen: 9,
    },
    tray: {
      holes: [
        { r: [67, 72, 217, 194], rad: 14 }, { r: [267, 73, 285, 318], rad: 4 },
        { r: [70, 335, 126, 352], rad: 5 }, { r: [100, 40, 130, 50] }, { r: [200, 40, 230, 50] },
        { r: [300, 92, 338, 116], rad: 4 }, { r: [300, 250, 338, 276], rad: 4 },
      ],
      marks: [[66, 206, 250, 300]],
    },
    front(k) {
      const { W, D, m } = k;
      const oct = (n: number): [number, number][] => [[20, n], [W - 20, n], [W - n, 22], [W - n, 402], [W - 24, 437 - n], [24, 437 - n], [n, 402], [n, 22]];
      // An eight-sided frame, bevelled in to a mesh with round corners.
      const r: Rect = [18, 17, W - 18, 410];
      k.plate('front', [0, 0, W, 437], 437 - D, -24, m.shell, [{ r: [10, 10, W - 10, 425], rad: 14 }], 1);
      k.plate('front', oct(0), -24, -7, m.shell, [{ r: [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5], rad: 18 }]);
      k.plate('front', oct(6), -7, 0, m.trim, [{ r, rad: 15 }]);
      k.mesh('front', [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5], -9, { k: 'hex', p: 2.4, open: 0.45 }, [], 18, m.shell);
      k.plate('front', [4, 4, W - 4, 433], 435.5 - D, 437 - D, m.inner, [{ r: [38, 40, W - 38, 408], rad: 8 }]);
      k.plate('far', [[0.5, 24], [35, 0], [36, 0], [36, 437], [30, 437], [0.5, 402]], -1.5, -0.2, m.shell);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [10, 16, 272, W - 16];
      k.plate('top', [0, 0, 437, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
      k.plate('top', r, -0.6, 0.6, m.dark, [{ r: [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], rad: 2 }], 3);
      k.mesh('top', [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], 0.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      const s: Hole[] = [];
      for (let d = 24; d < 250; d += 62) for (const v of [38, W - 44]) s.push({ r: [d, v, d + 52, v + 5], rad: 2.5 });
      k.plate('top', [4, 6, 434, W - 6], -5, -3.8, m.inner, [{ r: [24, 52, 262, W - 52], rad: 5 }, ...s]);
      const at = 26;
      k.plate('top', [298, at - 2.4, 308, at + 2.4], 0, 0.3, m.trim, [], 2.4);
      ports(k, 'top', 'u', at, [['usb', 324], ['usb', 344], ['jack', 362], ['jack', 374], ['reset', 388, 6]], 0);
      k.plate('top', [398, at - 4, 416, at + 4], 0, 1, m.trim, [], 3);
      k.text('top', 'Fractal  |  Focus 2', 310, at + 12, 3.2, 0.1, { weight: 600, spacing: 0.02, turn: Math.PI });
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [22, 44, 190, W - 34];
      k.plate('bottom', [0, 0, 437, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'slot', p: 12, q: 40, open: 0.5 });
      k.plate('bottom', [2, 40, 196, W - 30], 0, 2.4, m.dark, [{ r: [16, 46, 190, W - 36], rad: 2 }], 2);
      k.mesh('bottom', [16, 46, 190, W - 36], 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      for (const d of [36, 392]) for (const v of [26, W - 26]) (k.disc('bottom', d, v, 13, 0, 11, m.dark), k.disc('bottom', d, v, 12, 11, 14, m.rubber));
    },
    sides(k) {
      const { D, m } = k;
      // The lower rim stands in front of the power supply's foot; the glass ends on it.
      sideFrame(k, 437, [16, 16, 416, 396], 10);
      glassPanel(k, 'side', [0, 1, 436, 402], -4, 0, [18, 18, 18, 10]);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 403, 437, 437] : [D - 437, 403, D, 437], -2, 0, m.shell);
      k.plate('far', [D - 436, 1, D, 402], -2, 0, m.shell, [], 1);
    },
    inside(k) {
      const { m } = k;
      k.box('tray', [262, 60, 264, 326], 0, 5, m.inner);
      frame(k, 'tray', [160, 330, 260, 384], 1.4, 0, 1, m.inner);
      for (const v of [86, 130, 160, 206, 262, 300]) k.disc('tray', 402, v, 3.4, 0, 0.3, m.dark);
    },
  },

  'view-270': {
    front1: 448,
    trayEnd: 280,
    back: {
      slots: 7,
      slotW: 98,
      vent: { k: 'square', p: 6.6, open: 0.5 },
      ventPts: [[82, 38], [220, 38], [220, 178], [82, 178]],
      covers: { k: 'square', p: 6, open: 0.45 },
      areas: [{ r: [182, 190, 212, 322], p: { k: 'square', p: 6.6, open: 0.5 }, rad: 2 }],
      screws: [15, 420],
      screwLen: 9,
    },
    tray: {
      holes: [{ r: [58, 60, 214, 180], rad: 8 }, { r: [257, 86, 278, 176], rad: 6 }, { r: [257, 192, 278, 282], rad: 6 }, { r: [100, 36, 130, 48] }, { r: [196, 36, 226, 48] }, { r: [84, 302, 104, 309], rad: 1 }, { r: [150, 302, 170, 309], rad: 1 }],
      marks: [[58, 218, 168, 278]],
    },
    shroud: { open: 1, top: [{ r: [28, 44, 380, 214], p: { k: 'slot', p: 7, q: 24, open: 0.45 } }], side: [], mat: 'inner' },
    front(k) {
      const { W, D, m } = k;
      const band = { k: 'square', p: 3.6, open: 0.4 } as const;
      k.plate('front', [0.5, 1, W, 350], -4, 0, m.glass);
      k.plate('front', [0.5, 1, W, 350], -4.6, -4.1, m.frit, [{ r: [0.7, 22, 190, 334], rad: 1 }]);
      // Under the glass a band of mesh, plain at its far end.
      k.plate('front', [0, 351, W, 431], -3, 0, m.shell, [{ r: [6, 357, 188, 420], rad: 1 }]);
      k.mesh('front', [6, 357, 188, 420], -1, band);
      k.box('far', [0, 0, D - 448, 431], -4, 0, m.shell);
      k.box('front', [4, 332, W - k.trayZ, 334], 440 - D, -5, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [14, W - 178, 432, W - 22];
      k.plate('top', [0, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.6, { k: 'square', p: 2.4, open: 0.48 }, [], 3);
      const s: Hole[] = [];
      for (let d = 26; d < 390; d += 66) for (const w of [32, 158]) s.push({ r: [d, W - w - 5, d + 56, W - w], rad: 2.5 });
      k.plate('top', [4, 6, 444, W - 6], -5, -3.8, m.inner, [{ r: [24, W - 150, 424, W - 46], rad: 5 }, ...s]);
      ports(k, 'top', 'u', W - 204, [['power', 420, 14], ['reset', 402, 7], ['usb3', 384], ['usb3', 366], ['c', 350], ['jack', 338]], 0);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [24, 48, 190, W - 44];
      k.plate('bottom', [0, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, { k: 'square', p: 6.6, open: 0.5 });
      k.plate('bottom', [4, 44, 196, W - 40], 0, 2.4, m.dark, [{ r, rad: 2 }], 2);
      k.mesh('bottom', r, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      for (const d of [46, D - 46]) for (const v of [32, W - 32]) (k.disc('bottom', d, v, 13, 0, 21, m.trim), k.disc('bottom', d, v, 12, 21, 25, m.rubber));
    },
    sides(k) {
      const { D, m } = k;
      const v: Rect = [6, 357, D - 8, 420];
      glassPanel(k, 'side', [0, 1, D - 0.5, 350], -4, 0, [14, 20, 0.2, 16]);
      sideFrame(k, 447, [16, 22, 446, 330]);
      k.plate('side', [0, 351, D - 0.5, 431], -2.5, 0, m.shell, [{ r: v, rad: 1 }]);
      k.mesh('side', v, -1, { k: 'square', p: 3.6, open: 0.4 });
      // The maker's badge on the band.
      k.plate('side', [350, 391, 428, 409], -0.5, 0.6, m.dark, [], 1.5);
      k.text('side', 'thermaltake', 396, 401, 5.4, 0.8, { weight: 500, spacing: 0, color: '#e9ebee' });
      k.box('side', [357, 396, 364, 397.4], 0.6, 0.9, m.logo);
      for (const u of [358.6, 361.4]) k.box('side', [u, 397.4, u + 1.3, 404], 0.6, 0.9, m.logo);
      const f: Rect = [D - 413, 28, D - 306, 397];
      k.plate('far', [D - 448, 1, D, 431], -2, 0, m.shell, [{ r: f, rad: 1 }], 1);
      k.mesh('far', f, -1, { k: 'square', p: 6, open: 0.42 }, [], 1);
    },
    inside(k) {
      sideFans(k, [282, 20, 444, 326], 345, [112, 232]);
    },
  },
  pb501: pureBase501(false),
  'pb501-dx': pureBase501(true),

  gt502: {
    front1: 444,
    trayEnd: 278,
    back: {
      slots: 8,
      vent: { k: 'hex', p: 8.6, open: 0.7 },
      ventPts: [[162, 70], [272, 70], [272, 212], [162, 212]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      areas: [
        { r: [115, 28, 265, 57], p: { k: 'hex', p: 8.6, open: 0.7 }, rad: 3 },
        { r: [19, 24, 94, 218], p: { k: 'hex', p: 8.6, open: 0.7 }, rad: 3 },
      ],
      cut: 14,
    },
    tray: {
      holes: [
        { r: [62, 96, 210, 252], rad: 8 },
        { r: [58, 44, 128, 72], rad: 3, grommet: 1 }, { r: [142, 44, 214, 72], rad: 3, grommet: 1 },
        { r: [254, 78, 272, 204], rad: 3, grommet: 1 }, { r: [254, 224, 272, 340], rad: 3, grommet: 1 },
        { r: [80, 386, 140, 398], rad: 2 }, { r: [170, 386, 230, 398], rad: 2 },
      ],
      cut: 14,
      marks: [[112, 272, 168, 352]],
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      const [g0, g1, y0, y1] = [205, 217, 20, 396];
      // Flat between edges sloping at 45 degrees: glass, a groove for the ports, a plain column.
      k.plate('front', [0.5, y0, g0, y1], -4, 0, m.glass);
      k.plate('front', [0.5, y0, g0, y1], -4.6, -4.1, m.frit, [{ r: [16, y0 + 14, g0 - 16, y1 - 12], rad: 2 }]);
      const sl = Math.hypot(20, 20);
      for (const f of [k.slope([D - 20, 0], [D, 20]), k.slope([D, 396], [D - 20, 416])]) {
        k.box(f, [0, 0, g0, sl], -3, 0, m.shell);
        k.box(f, [g0, 0, g1, sl], -8, -5, m.trim);
        k.box(f, [g1, 0, W, sl], -3, 0, m.shell);
      }
      k.box('front', [g0, y0, g1, y1], -8, -5, m.trim);
      for (const u of [g0 - 1.5, g1]) k.box('front', [u, y0, u + 1.5, y1], -8, 0, m.shell);
      k.box('front', [g1, y0, W, y1], -4, 0, m.shell);
      const at = (g0 + g1) / 2;
      ports(k, 'front', 'v', at, [['usb3', 96], ['usb3', 118], ['c', 154], ['jack', 168]], -5);
      for (const [v, h] of [[50, 6], [70, 4.5], [138, 4]] as const) k.plate('front', [at - 4, v - h, at + 4, v + h], -5, -3.6, m.shell, [], 1.5);
      k.text('front', 'TUF GAMING', 246, 112, 19, 0.15, { weight: 900, spacing: 0.02, turn: Math.PI / 2, color: k.shade(-0.18) });
      // The TUF mark, cut out near the bottom.
      const mark: [number, number][][] = [
        [[-13, -10], [-6, -6], [-6, 2], [-1.5, 5.5], [-1.5, 12], [-13, 3]],
        [[-4, -7], [4, -7], [4, -1], [1.5, 1], [-1.5, 1], [-4, -1]],
        [[1.5, 5.5], [6, 2], [6, -1], [13, -5], [13, 3], [1.5, 12]],
        [[6, -6], [13, -10], [13, -7.5], [6, -3.5]],
      ];
      for (const p of mark) k.plate('front', p.map(([u, v]) => [252 + u, 356 + v]), 0, 0.3, o.white ? m.dark : m.metal);
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const r: Rect = [24, W - 172, D - 34, W - 22];
      k.plate('top', [14, 0, D - 20, W], -2, 0, m.shell, [{ r, rad: 2 }], 0);
      k.mesh('top', r, -0.8, { k: 'round', p: 7, q: 7, open: 0.42 }, [], 2);
      k.box('top', [14, W - 211, D - 20, W - 209.6], 0, 0.15, m.dark);
      const s: Hole[] = [];
      for (let d = 46; d < 380; d += 62) for (const w of [24, 164]) s.push({ r: [d, W - w - 6, d + 50, W - w], rad: 3 });
      k.plate('top', [16, 6, D - 24, W - 6], -5, -3.8, m.inner, [{ r: [40, W - 156, 412, W - 38], rad: 5 }, ...s]);
      k.box(k.slope([0, 14], [14, 0]), [0, 0, W, Math.hypot(14, 14)], -2, 0, m.shell);
      // Two cloth straps across the case between steel loops, drawn lying nearly flat: ASUS's height doesn't count them.
      const cloth = k.paint(o.white ? '#b3aeaa' : '#17181b', { roughness: 0.95, metalness: 0 });
      const arch: [number, number][] = Array.from({ length: 13 }, (_, i) => [24 + (i * (W - 48)) / 12, -3 - 1.8 * Math.sin((i * Math.PI) / 12)]);
      const strap = [...arch, ...arch.map(([u, v]) => [u, v + 2.4] as [number, number]).reverse()];
      for (const d of [22, D - 64]) {
        k.plate('front', strap, d - D, d + 36 - D, cloth);
        for (const w of [18, W - 21]) {
          for (const u of [d - 2, d + 35]) k.box('top', [u, W - w - 3, u + 3, W - w], 0, 4.8, m.metal);
          k.box('top', [d - 2, W - w - 3, d + 38, W - w], 2.4, 4.8, m.metal);
        }
        for (const [a, b] of [[17, 40], [W - 40, W - 17]] as const) k.box('front', [a, -4.4, b, -1], d - D, d + 36 - D, cloth);
      }
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [34, W - 168, D - 50, W - 30];
      const psu: Rect = [30, 12, 200, 92];
      k.plate('bottom', [14, 0, D - 20, W], -2, 0, m.shell, [{ r, rad: 3 }, { r: psu, rad: 3 }]);
      for (const q of [r, psu]) {
        k.mesh('bottom', q, -1, { k: 'round', p: 7, q: 7, open: 0.42 });
        k.plate('bottom', [q[0] - 4, q[1] - 4, q[2] + 4, q[3] + 4], 0, 2.2, m.dark, [{ r: q, rad: 2 }], 2);
        k.mesh('bottom', q, 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      }
      k.box(k.slope([14, k.floor], [0, k.floor - 14]), [0, 0, W, Math.hypot(14, 14)], -2, 0, m.shell);
      for (const w of [8, W - 54]) {
        loopFoot(k, 20, 88, 30, w, 46);
        loopFoot(k, D - 92, D - 24, 30, w, 46);
      }
    },
    sides(k) {
      const { D, m } = k;
      const strips = (f: 'side' | 'far') => {
        const at = (u: number) => (f === 'side' ? u : D - u);
        k.plate(f, ([[14, 0], [D - 20, 0], [D, 20], [0, 20], [0, 14]] as const).map(([u, v]) => [at(u), v]), -3, 0, m.shell);
        k.plate(f, ([[0, 396], [D, 396], [D - 20, 416], [14, 416], [0, 402]] as const).map(([u, v]) => [at(u), v]), -3, 0, m.shell);
      };
      strips('side');
      strips('far');
      glassPanel(k, 'side', [1, 20.5, D - 0.5, 395.5], -4, 0, [16, 13, 16, 12]);
      k.plate('side', [2, 14, 443, 402], -6, -4.8, m.inner, [{ r: [16, 32, 432, 384], rad: 2 }]);
      // Three raised fields of holes, their corners cut, with names pressed in between.
      const dots = { k: 'square', p: 7, open: 0.4 } as const;
      const field = (o0: [number, number][], hole: [number, number][]) => {
        k.plate('far', o0, 0, 2.5, m.shell, [{ pts: hole }]);
        k.mesh('far', hole, 1.6, dots);
        return { pts: hole };
      };
      const holes: Hole[] = [
        field([[79, 37], [412, 37], [412, 176], [55, 176], [55, 61]], [[86, 48], [402, 48], [402, 166], [66, 166], [66, 68]]),
        field([[36, 203], [160, 203], [160, 346], [136, 370], [36, 370]], [[46, 213], [150, 213], [150, 330], [46, 330]]),
        field([[216, 243], [406, 243], [406, 376], [192, 376], [192, 267]], [[222, 253], [396, 253], [396, 366], [266, 366], [266, 332], [203, 332], [203, 272]]),
      ];
      k.plate('far', [1, 20.5, D - 1, 395.5], -2, 0, m.shell, holes);
      const ink = { weight: 900, spacing: 0.02, color: k.shade(-0.18) };
      k.text('far', '502', 238, 212, 20, 0.15, ink);
      k.text('far', 'TUF', 338, 210, 36, 0.15, ink);
      k.text('far', 'HDD', 74, 350, 17, 2.65, ink);
      k.text('far', 'PSU', 230, 352, 17, 2.65, ink);
    },
    inside(k) {
      const { W, m } = k;
      sideFans(k, [280, 20, 440, 396], 352, [88, 208, 328]);
      // The upright bracket for a turned card, and the plate under the power supply.
      k.plate('back', [W - 62, 240, W - 14, 398], 0, 2, m.shell, [], 2);
      for (const v of [258, 372]) k.disc('back', W - 28, v, 4, 2, 6, m.metal);
      k.text('back', 'ASUS CASE', 49, 394, 7, 0.15, { weight: 800, color: k.shade(-0.3) });
    },
  },
};

export interface StyledCase {
  /** Everything but the shroud and the lid. */
  body: THREE.Group;
  shroud: THREE.Group | null;
  lid: THREE.Group;
}

export function styledCase(look: CaseLookId, size: ConstructorParameters<typeof CaseKit>[0], at: CaseLayout, o: CaseOptions, mats: CaseMats, reg: CaseRegistry): StyledCase {
  const s = STYLES[look];
  const k = new CaseKit(size, mats, reg);
  const L: CaseLayout = { ...at, trayEnd: Math.min(at.trayEnd, s.trayEnd ?? s.front1 - 2), shroud: at.shroud && { ...at.shroud, x1: Math.min(at.shroud.x1, s.front1 - 2) } };
  if (s.accent) (mats.accent as THREE.MeshStandardMaterial).color.set(s.accent);
  const shellHsl = (mats.shell as THREE.MeshStandardMaterial).color.getHSL({ h: 0, s: 0, l: 0 });
  if (s.twoTone && shellHsl.s > 0.4) (mats.trim as THREE.MeshStandardMaterial).color.set('#1a1b1f');
  if (s.inner) (mats.inner as THREE.MeshStandardMaterial).color.set(s.inner);
  const lid = new THREE.Group();
  s.top(k, L, o);
  k.flush(lid);
  let cover: THREE.Group | null = null;
  if (L.shroud && s.shroud) {
    cover = new THREE.Group();
    shroud(k, L, s.shroud, cover);
  }
  s.front(k, L, o);
  s.sides(k, L, o);
  s.bottom(k, L, o);
  back(k, L, s.back);
  tray(k, L, s.tray);
  if (s.feet) feet(k, s.feet);
  s.inside?.(k, L, o);
  k.flush();
  return { body: k.group, shroud: cover, lid };
}
