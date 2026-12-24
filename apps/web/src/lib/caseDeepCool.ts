/** DeepCool's cases, drawn as the real thing. All sizes in mm, in each side's own frame (see caseKit.ts); sources and guesses in docs/CASE_LOOKS.md. */
import type * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, type Port } from './caseParts';
import { blocks, cells, floorFilter } from './caseMakers';
import { onBack, plus, sideFans, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

const TEAL = '#17c3b2';
/** DeepCool's small square holes. */
const SQUARES: Pattern = { k: 'square', p: 6.4, open: 0.45 };
const FINE: Pattern = { k: 'square', p: 3, open: 0.44 };

/** DeepCool's mark: two leaning strokes, `h` mm tall, centred on (u, v). */
function mark(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, turn = false, m: THREE.Material = k.paint(TEAL, { roughness: 0.4 })) {
  const s = h / 10;
  for (const pts of [
    [[-0.6, -5], [1.6, -5], [-0.6, -0.8], [1, -0.8], [-0.4, 1.4], [-3.2, 1.4]],
    [[0.4, -1.4], [3.2, -1.4], [0.6, 5], [-1.6, 5], [0.6, 0.8], [-1, 0.8]],
  ] as Pt[][]) k.plate(f, pts.map(([a, b]): Pt => (turn ? [u - b * s, v + a * s] : [u + a * s, v + b * s])), d, d + 0.25, m);
}

/** DeepCool's square buttons, pressed into four triangles, and the ports between them, along the tray side of the roof. */
function strip(k: CaseKit, at: number, buttons: [number, string][], list: [Port, number, string?][]) {
  const { m } = k;
  for (const [d, name] of buttons) {
    k.plate('top', [d - 6, at - 6, d + 6, at + 6], 0, 0.9, m.trim, [], 1);
    for (const g of [-1, 1]) k.plate('top', [[d - 5, at + g * 5], [d, at], [d + 5, at + g * 5]], 0.9, 1.4, m.trim);
    k.text('top', name, d, at - 9.5, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
  }
  ports(k, 'top', 'u', at, list.map(([t, d]) => [t, d]), 0, true);
  for (const [, d, name] of list) if (name) k.text('top', name, d, at - 9.5, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
}

/** What the CH510 and CH560 share: one frame, with other fronts and doors. `off` moves the grommets, `inner` is a black frame on every colour. */
function ch500(off: number, black: boolean): Pick<CaseStyle, 'back' | 'tray' | 'shroud' | 'bottom' | 'accent'> {
  const mat = black ? ('inner' as const) : ('shell' as const);
  return {
    accent: TEAL,
    back: {
      slots: 7,
      slotW: 104,
      vent: SQUARES,
      ventPts: plus(230, [15, 37, 146, 187], 18),
      covers: SQUARES,
      areas: [{ r: onBack(230, [14, 203, 70, 343]), p: SQUARES }],
      screws: [60, 425],
      mat,
      coverMat: mat,
    },
    tray: {
      holes: [{ r: [68, 72, 230, 200], rad: 5 }, { r: [286 + off, 88, 316 + off, 183], rad: 6, grommet: 1 }, { r: [286 + off, 208, 316 + off, 303], rad: 6, grommet: 1 }],
      marks: [[280 + off, 80, 322 + off, 191], [280 + off, 200, 322 + off, 311]],
    },
    shroud: { top: Array.from({ length: 10 }, (_, i) => ({ r: [36, 50 + i * 14, 325, 56 + i * 14] as Rect })), side: [], mat: 'inner' },
    bottom(k) {
      const { D, W, m } = k;
      const f: Rect = [30, W - 165, 173, W - 67];
      const steel = black ? m.inner : m.shell;
      k.plate('bottom', [0, 0, D - 20, W], -2, 0, steel, [{ r: f, rad: 3 }]);
      k.mesh('bottom', f, -1, SQUARES, [], 3, steel);
      cells(k, f, [1, 1]);
      k.plate('bottom', [212, W - 193, 377, W - 37], 0, 1.4, steel, [], 6);
      frame(k, 'bottom', [222, W - 183, 367, W - 47], 1.4, 1.4, 1.9, steel);
      blocks(k, [20, 98], [off ? 322 : 318, off ? 400 : 395], 25, 5, black ? m.inner : m.shell, 12);
    },
  };
}
/** The graphics card's support arm on its upright rail. */
function supportArm(k: CaseKit, d: number, h: number, rail: [number, number]) {
  const { m } = k;
  k.box('tray', [d + 66, rail[0], d + 69, rail[1]], 0, 0.4, m.dark);
  k.plate('tray', [d + 56, h - 9, d + 78, h + 13], 0, 9, m.dark, [], 2);
  k.plate('tray', [d, h, d + 62, h + 5], 1.5, 9, m.dark, [], 1.5);
}
/** The CH500 cases' roof: mesh in a recessed frame, the port strip beside it. */
function ch500Roof(k: CaseKit, D1: number) {
  const { W, m } = k;
  const r: Rect = [34, W - 181, D1 - 26, W - 31];
  k.plate('top', [0, 0, D1, W], -2.5, 0, m.shell, [{ r: [20, W - 193, D1 - 13, W - 20], rad: 3 }], 1);
  k.plate('top', [20, W - 193, D1 - 13, W - 20], -2, -1, m.shell, [{ r, rad: 2 }], 3);
  k.mesh('top', r, -1.4, FINE, [], 2);
}

export const DEEPCOOL: Record<Extract<CaseLookId, 'cc560-v2' | 'ch510' | 'ch560' | 'ch780'>, CaseStyle> = {
  'cc560-v2': {
    front1: 390,
    inner: '#17181b',
    accent: TEAL,
    back: {
      slots: 7,
      slotW: 104,
      vent: SQUARES,
      ventPts: plus(215, [18, 52, 135, 200], 16),
      covers: SQUARES,
      mat: 'inner',
      coverMat: 'inner',
      screws: [12, 450],
      screwLen: 9,
    },
    tray: {
      holes: [
        { r: [60, 87, 222, 215], rad: 5 },
        { r: [254, 87, 277, 167], rad: 8 }, { r: [254, 232, 277, 313], rad: 8 }, { r: [352, 140, 366, 193], rad: 4 }, { r: [352, 223, 366, 277], rad: 4 },
        { r: [69, 42, 104, 70], rad: 4 }, { r: [177, 42, 212, 70], rad: 4 },
      ],
      marks: [[164, 262, 198, 294]],
    },
    shroud: { top: Array.from({ length: 9 }, (_, i) => ({ r: [30, 44 + i * 15, 350, 50 + i * 15] as Rect })), side: [], mat: 'inner' },
    front(k) {
      const { D, W, m } = k;
      const far = W - 12;
      // Strips of square holes slope back from the raised middle to the frame round them.
      for (const [a, b, da, db] of [[24, 58, -15, -4], [162, 196, -4, -15]] as const) {
        k.facets('front', [[[a - 3, 14, da], [b + 3, 14, db], [b + 3, 453, db], [a - 3, 453, da]]], { k: 'square', p: 6.8, open: 0.42 }, [[a - 3, 14], [b + 3, 14], [b + 3, 453], [a - 3, 453]]);
      }
      k.plate('front', [60, 15, 160, 452], -7, -0.6, m.shell, [], 2);
      // The frame, its top and bottom dipping in the middle.
      const inner: Pt[] = [[21, 14], [56, 14], [62, 20], [158, 20], [164, 14], [199, 14], [199, 453], [164, 453], [158, 447], [62, 447], [56, 453], [21, 453]];
      k.plate('front', [[14, 2], [W - 14, 2], [far, 12], [far, 455], [W - 14, 464], [14, 464], [6, 455], [6, 12]], -26, -14, m.shell, [{ pts: inner }]);
      for (const [a, b] of [[6, 21], [199, far]] as const) k.box('front', [a, 14, b, 453], -20, -3, m.shell);
      k.box('front', [21, 452, 199, 463], -20, -2, m.shell);
      // The slanted lip above, with the name on it.
      const lip = k.slope([402, 0], [D - 5, 15]);
      k.plate(lip, [6, 0, far, Math.hypot(D - 407, 15)], -3, 0, m.shell, [], 1);
      k.text(lip, 'DEEPCOOL', 107, 13, 4.4, 0.15, { weight: 800, spacing: 0.02, color: k.shade(-0.75) });
      mark(k, lip, 131, 13, 6, 0.1);
      for (const f of ['side', 'far'] as const) k.plate(f, ([[390, 1], [404, 1], [426, 14], [429, 120], [429, 350], [426, 455], [420, 464], [390, 464]] as Pt[]).map(([d, h]) => [f === 'side' ? d : D - d, h]), -4 - (f === 'side' ? 2 : 0), f === 'side' ? -2 : 0, m.shell);
      k.plate('front', [6, 6, W - 6, 460], 390 - D, 391.5 - D, m.inner, [100, 224, 348].map((v) => ({ c: [100, v] as Pt, rad: 57 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, 46, 384, W - 18];
      k.plate('top', [0, 0, 404, W], -2.5, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.6, FINE, [], 3);
      strip(k, 20, [[302, 'RESET'], [386, 'POWER']], [['led', 288], ['usb', 322, 'USB2.0'], ['jack', 343, 'AUDIO'], ['usbY', 364, 'USB3.0']]);
    },
    bottom(k) {
      const { W, m } = k;
      k.plate('bottom', [0, 0, 412, W], -2, 0, m.inner, [{ r: [30, W - 165, 175, W - 60], rad: 3 }]);
      k.mesh('bottom', [30, W - 165, 175, W - 60], -1, SQUARES, [], 3, m.inner);
      cells(k, [30, W - 165, 175, W - 60], [1, 1]);
      blocks(k, [25, 100], [300, 375], 25, 5, m.inner, 14);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 389, [14, 18, 376, 445]);
      glassPanel(k, 'side', [1, 1, 390, 464], -4, -1, [14, 24, 14, 22], 1, m.dark);
      for (const u of [30, 372]) for (const v of [12, 450]) {
        k.disc('side', u, v, 7, -1, 0, m.rubber);
        k.disc('side', u, v, 5.4, 0, 3.6, m.dark, 4.6);
      }
      k.plate('far', [D - 390, 1, D, 465], -2.5, 0, m.shell, [], 1);
    },
    inside(k) {
      const { W, m } = k;
      // The plate over the slots' screws, held by two thumbscrews.
      k.plate('back', [W - 75, 212, W - 27, 364], 0, 1.6, m.inner, [], 2);
      for (const v of [226, 350]) k.disc('back', W - 50, v, 4.6, 1.6, 6, m.dark);
    },
  },

  ch510: {
    ...ch500(0, true),
    front1: 412,
    inner: '#17181b',
    front(k) {
      const { D, W, m } = k;
      // A plain solid panel; air comes in through a strip of small holes down both sides.
      k.plate('front', [0, 0, W, 450], -3, 0, m.shell, [], 1);
      mark(k, 'front', 172, 395, 17, 0.1);
      const dark = m.inner;
      for (const f of ['side', 'far'] as const) {
        const r = (a: number, b: number, c: number, d: number): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
        k.plate(f, r(412.5, 0, 432, 450), -3, -1, dark, [{ r: r(415, 22, 430, 444), rad: 1 }]);
        k.mesh(f, r(415, 22, 430, 444), -2, { k: 'square', p: 5, open: 0.45 }, [], 1, dark);
      }
      // The pull-out headset hook.
      k.box('side', [415, 6, 430, 19], -2, 0, m.trim);
      k.box('side', [415, 17.6, 430, 19], 0, 0.4, k.paint(TEAL));
      k.plate('front', [4, 4, W - 4, 446], 412 - D, 413.5 - D, dark, [105, 225, 345].map((v) => ({ c: [W - 140, v] as Pt, rad: 57 })));
    },
    top(k) {
      ch500Roof(k, 432);
      strip(k, k.W - 210, [[302, 'RESET'], [400, 'POWER']], [['led', 280], ['usbY', 326, 'USB'], ['jack', 351, 'MIC AUDIO'], ['usbY', 376, 'USB']]);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 411, [16, 20, 398, 430]);
      glassPanel(k, 'side', [0, 0, 412, 450], -4, 0, [20, 22, 17, 22]);
      // A low vent of square holes, its upper rows broken up like pixels.
      const holes: Hole[] = [];
      for (let r = 0; r < 5; r++) for (let i = 0; i < 52; i++) {
        if (r < 2 && (i * 7 + r * 5 + ((i * i) % 11)) % 5 < 2 + (1 - r)) continue;
        const [u, v] = [D - 392 + i * 7, 404 + r * 5.4];
        holes.push({ r: [u, v, u + 4.4, v + 4] });
      }
      k.plate('far', [D - 412, 0, D, 450], -2.5, 0, m.shell, holes, 1);
    },
    inside: (k) => supportArm(k, 207, 285, [215, 310]),
  },

  ch560: {
    ...ch500(8, false),
    front1: 420,
    front(k) {
      const { D, W, m } = k;
      const r: Rect = [16, 14, 214, 443];
      k.plate('front', [0, 10, W, 452], -5, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('front', r, -1, { k: 'square', p: 4.6, open: 0.42 }, [], 1);
      k.box('front', [0, 10, 3, 452], -11, -5, m.shell);
      k.box('front', [W - 3, 10, W, 452], -11, -5, m.shell);
      // The slanted strip above, with the name.
      const lip = k.slope([420, 0], [D, 10]);
      k.plate(lip, [0, 0, W, Math.hypot(D - 420, 10)], -3, 0, m.shell, [], 1);
      k.text(lip, 'DEEPCOOL', 110, 19, 5, 0.15, { weight: 800, spacing: 0.02, color: k.shade(-0.75) });
      mark(k, lip, 137, 19, 7, 0.1);
      // Two level bars cross the open channel behind the front.
      for (const f of ['side', 'far'] as const) for (const v of [149, 300]) k.box(f, f === 'side' ? [420, v - 1.5, 448, v + 1.5] : [D - 448, v - 1.5, D - 420, v + 1.5], -4, -1, m.trim);
      k.plate('front', [4, 6, W - 4, 448], 420 - D, 421.5 - D, m.inner, [87, 230, 372].map((v) => ({ c: [90, v] as Pt, rad: 68 })));
    },
    top(k) {
      ch500Roof(k, 420);
      strip(k, k.W - 210, [[302, 'LED'], [400, 'POWER']], [['led', 280], ['usbY', 328, 'USB'], ['jack', 352, 'MIC AUDIO'], ['c', 375, 'TYPE-C']]);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 419, [16, 20, 404, 430]);
      // One hinged door: glass over a band of mesh.
      glassPanel(k, 'side', [0, 0, 420, 338], -4, 0, [20, 22, 18, 8]);
      const r: Rect = [16, 348, 406, 440];
      k.plate('side', [0, 338.6, 420, 452], -3, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('side', r, -1, { k: 'square', p: 4, open: 0.42 }, [], 1);
      k.plate('far', [D - 420, 0, D, 452], -2.5, 0, m.shell, [], 1);
    },
    inside: (k) => supportArm(k, 212, 285, [215, 310]),
  },

  ch780: {
    front1: 526,
    trayEnd: 299,
    accent: TEAL,
    back: {
      slots: 9,
      slotW: 98,
      vent: SQUARES,
      covers: SQUARES,
      areas: [{ r: [160, 110, 220, 262], p: SQUARES }, { r: [38, 110, 91, 262], p: SQUARES }],
      screws: [80, 500],
    },
    tray: {
      holes: [
        { r: [96, 422, 146, 440], rad: 3 }, { r: [168, 422, 222, 440], rad: 3 },
        { r: [277, 307, 281, 440], rad: 1.5 },
      ],
      areas: [{ r: [46, 14, 292, 106], p: SQUARES }, { r: [46, 456, 292, 522], p: SQUARES }],
      marks: [[40, 116, 294, 448]],
    },
    front(k) {
      const { W, m } = k;
      k.plate('front', [0.5, 37, 214, 499], -4, 0, m.glass);
      k.box('front', [0, 0, W, 36.4], -3, 0, m.shell);
      k.box('front', [0, 499.6, W, 531], -3, 0, m.shell);
      k.box('front', [214.6, 36.4, W, 499.6], -8, 0, m.shell);
      k.box('far', [0, 0, 10, 531], -3, 0, m.shell);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [18, 56, 506, W - 14];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, SQUARES, [], 2);
      strip(k, 28, [[300, 'LED'], [446, 'POWER']], [['led', 282], ['usbY', 320, 'USB'], ['usbY', 340, 'USB'], ['jack', 360, 'AUDIO'], ['usbY', 380, 'USB'], ['usbY', 400, 'USB'], ['c', 422, 'TYPE-C']]);
      mark(k, 'top', 492, 28, 24, 0.1, true);
    },
    bottom(k) {
      const { W, D, m } = k;
      const f: Rect = [38, 100, 490, W - 14];
      floorFilter(k, [0, D], f, [3, 1], SQUARES);
      blocks(k, [27, 107], [420, 500], 24, 5, m.shell, 6);
    },
    sides(k) {
      const { D, m } = k;
      k.box('side', [0, 0, D - 3, 36.4], -3, 0, m.shell);
      k.box('side', [0, 499.6, D - 3, 531], -3, 0, m.shell);
      glassPanel(k, 'side', [0, 37, D - 0.5, 499], -4, 0, [16, 0.4, 0.2, 0.4]);
      k.box('side', [2, 37, 12, 499], -8, -5, m.inner);
      // Tall mesh over the side fans and over the power supply.
      const v: Rect[] = [[18, 48, 188, 484], [D - 210, 48, D - 22, 484]];
      k.plate('far', [10.5, 0, D, 531], -2.5, 0, m.shell, v.map((r) => ({ r, rad: 2 })), 1);
      for (const r of v) k.mesh('far', r, -1, { k: 'square', p: 4.6, open: 0.42 }, [], 2);
    },
    inside(k) {
      const { W, m } = k;
      sideFans(k, [302, 24, 500, 508], 395, [139, 279, 419], 28, 66);
      // The bare metal plate standing clear of the case's own wall, with the drive plate in the opening behind the CPU.
      k.plate('tray', [44, 120, 296, 446], 0, 2.4, m.inner, [{ r: [70, 138, 237, 268], rad: 6 }, { r: [94, 420, 148, 441], rad: 3 }, { r: [166, 420, 224, 441], rad: 3 }, { r: [276, 305, 282, 441], rad: 2 }], 3);
      k.plate('tray', [82, 148, 224, 258], 0.4, 2, m.trim, [], 5);
      for (const u of [100, 206]) for (const v of [164, 242]) k.disc('tray', u, v, 2.4, 2, 3, m.metal);
      supportArm(k, 213, 373, [307, 308]);
      // Bars like handles along the back's top and bottom edges.
      for (const v of [10, 518]) k.plate('back', [W - 172, v - 3, W - 80, v + 3], 0, 7, m.shell, [], 2);
    },
  },
};
