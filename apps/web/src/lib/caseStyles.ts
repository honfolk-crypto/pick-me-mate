/**
 * Popular cases drawn as the real thing, one entry per case in STYLES. All sizes in mm, in each side's own frame (see
 * caseKit.ts). Measurements and sources in docs/CASE_LOOKS.md.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import { CaseKit, type CaseMats, type CaseRegistry, type Face, type Hole, type Rect } from './caseKit';
import { back, feet, frame, glassPanel, ports, shroud, thumb, tray, type BackSpec, type CaseLayout, type FootSpec, type ShroudSpec, type TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
  /** Which side panel is on the glass side. */
  side: 'glass' | 'mesh' | 'solid';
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

/** The long rounded edges of the North's roof (`low` 0) or base rail (`low` 1), 10 mm in radius, on both sides. */
function roundEdges(k: CaseKit, d0: number, d1: number, low: 0 | 1) {
  const arc = (r: number): [number, number][] => Array.from({ length: 7 }, (_, i) => [10 - r * Math.cos((i * Math.PI) / 12), 10 - r * Math.sin((i * Math.PI) / 12)]);
  const edge: [number, number][] = [[0, low ? 14 : 12], ...arc(10), ...arc(8).reverse(), [2, low ? 14 : 12]];
  for (const g of [0, 1]) k.plate('front', edge.map(([w, h]) => [g ? k.W - w : w, low ? k.floor - h : h]), d0 - k.D, d1 - k.D, k.m.shell);
}

/**
 * The Y70's slots: 5 mm wide, 10.7 mm apart, running forward from the back, bending 45 degrees round the cut corner
 * and across to the far side, nested like contour lines. `back` and `far` are where they start and end.
 */
function bentSlots(D: number, W: number, back: number, far: number): [number, number][][] {
  const cut = 83;
  /** The path a distance o in from the glass side and front edges. */
  const path = (o: number): [number, number][] => {
    const e = cut + o * (Math.SQRT2 - 1);
    return e > o ? [[D - e, W - o], [D - o, W - e]] : [[D - o, W - o], [D - o, W - o]];
  };
  return Array.from({ length: 27 }, (_, i) => {
    const o = 16 + i * 10.7;
    const [a, b] = [path(o), path(o + 5)];
    return [[back, W - o], ...a, [D - o, far], [D - o - 5, far], ...b.reverse(), [back, W - o - 5]] as [number, number][];
  }).map((p) => p.filter((q, i) => !i || q[0] !== p[i - 1]![0] || q[1] !== p[i - 1]![1]));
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
      void D;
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
      void W;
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
      void W;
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
      void D;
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
      void W;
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
      void D;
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
