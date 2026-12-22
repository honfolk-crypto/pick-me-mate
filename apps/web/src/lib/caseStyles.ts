/**
 * Popular cases drawn as the real thing, one entry per case in STYLES. All sizes in mm, in each side's own frame (see
 * caseKit.ts). Measurements and sources in docs/CASE_LOOKS.md.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import { CaseKit, type CaseMats, type CaseRegistry, type Face, type Rect } from './caseKit';
import { back, feet, frame, glassPanel, ports, shroud, thumb, tray, type BackSpec, type CaseLayout, type FootSpec, type ShroudSpec, type TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
  /** Which side panel is on the glass side. */
  side: 'glass' | 'mesh' | 'solid';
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
        { r: [337, 45, 418, 215] },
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
        { r: [330, 50, 418, 210] },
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
    shroud: { mat: 'inner', top: [{ r: [30, 70, 190, 190], p: { k: 'slot', p: 14, q: 44, open: 0.45 } }, { r: [356, 40, 390, 200] }], side: [] },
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
