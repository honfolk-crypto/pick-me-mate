/**
 * Corsair's FRAME 4000D and the FRAME 4000D WOOD RS: one steel body, with a front panel of large three-armed holes or of
 * eleven wooden slats, and the LCD RS ARGB with a 14.5 inch screen in the glass side's foot. The Wood's side glass runs down to the foot, over a power supply cover of its own. Sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports } from './caseParts';
import { edgeScreen } from './caseScreens';
import { type CaseStyle, sideFrame } from './caseStyle';

function edge(k: CaseKit) {
  const { W, D, H, m } = k;
  // The frame: four square edges, sloping in to a panel set back 14 mm.
  for (const g of [0, 1]) {
    const z = (w: number) => (g ? w : W - w);
    k.plate('top', [[448, z(0)], [D, z(0)], [D, z(9)], [D - 14, z(27)], [448, z(27)]], -H + 4, 0, m.shell);
    k.box('front', g ? [W - 26, H - 4, W - 1, H] : [1, H - 4, 26, H], -36, -1, m.rubber);
  }
  k.plate('side', [[448, 0], [D, 0], [D, 7], [D - 14, 25], [448, 25]], 27 - W, -27, m.shell);
  k.box('top', [448, 0, D, W], -4, 0, m.shell);
}

function strip(k: CaseKit) {
  const { m } = k;
  // The ports strip along the bottom.
  k.box('front', [27, 447, 212, 467], -34, -12, m.trim);
  k.disc('front', 76, 457, 8.6, -12, -11.4, m.dark);
  k.disc('front', 76, 457, 7.8, -11.4, -10.6, m.trim);
  k.ring('front', 76, 457, 6, 0.6, -10.6, m.logo);
  for (const a of [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]) k.disc('front', 76 + Math.cos(a) * 4, 457 - Math.sin(a) * 4, 1, -10.6, -10.3, m.logo);
  ports(k, 'front', 'u', 457, [['jack', 100], ['usb', 121], ['usb', 146], ['c', 167]], -12);
}

export const FRAME_4000D: CaseStyle = {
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
  tray: {},
  shroud: { open: 1, top: [{ r: [36, 78, 256, 205], p: { k: 'y', p: 11, open: 0.3 } }, { r: [30, 42, 119, 68] }, { r: [141, 42, 239, 68] }], side: [], mat: 'inner' },
  front(k) {
    const { W, D, m } = k;
    edge(k);
    // Large three-armed holes pressed in and out: a second layer behind gives them their depth.
    const r: Rect = [44, 42, 197, 432];
    const big = { k: 'y', p: 15.3, open: 0.31, at: [44, 42] } as Pattern;
    k.plate('front', [27, 25, 212, 446], -16, -14, m.shell, [{ r, rad: 2 }]);
    k.mesh('front', r, -14.2, big, [], 2);
    k.mesh('front', r, -18, big, [], 2, m.trim);
    k.mesh('front', [36, 34, 204, 440], -26, { k: 'square', p: 1.5, open: 0.55 }, [], 0, m.dark);
    k.text('front', 'CORSAIR', 120, 439, 4.2, -13.8, { spacing: 0.22, weight: 600 });
    strip(k);
    k.plate('front', [6, 6, W - 6, 456], 446.5 - D, 448 - D, m.inner, [{ r: [40, 30, W - 40, 440], rad: 6 }]);
  },
  top(k) {
    const { W, m } = k;
    const r: Rect = [14, 14, 436, W - 14];
    k.plate('top', [0, 0, 448, W], -2, 0, m.shell, [{ r, rad: 4 }], 2);
    k.mesh('top', r, -0.8, { k: 'hex', p: 2.8, open: 0.5 }, [], 4);
    k.plate('top', [4, 6, 446, W - 6], -5, -3.8, m.inner, [{ r: [30, 90, 420, 204], rad: 6 }]);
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
};

/** The Wood's front: eleven slats over a plate that steps back between its two ends and is open between the slats. */
function woodPanel(k: CaseKit) {
  const { W, D, m } = k;
  const at = (i: number) => 29 + i * 17.08;
  for (let i = 0; i < 11; i++) k.plate('front', [at(i), 26, at(i) + 10, 444.6], -26, -8, m.wood, [], 1);
  for (const [a, b, c] of [[25.4, 45, 53], [446, 426, 418]] as const) k.plate('side', [[D - 14, a], [D - 14, b], [D - 26, c], [D - 27.5, c], [D - 27.5, a]], 27.4 - W, -27.4, m.shell);
  k.plate('front', [27, 25, 212, 446], -27.5, -26, m.shell, Array.from({ length: 10 }, (_, i): Hole => ({ r: [at(i) + 10.4, 57, at(i + 1) - 0.4, 415], rad: 3 })));
  k.mesh('front', [36, 50, 204, 430], -29, { k: 'square', p: 1.5, open: 0.55 }, [], 0, m.dark);
}

const Y_FINE: Pattern = { k: 'y', p: 7, open: 0.3 };
export const FRAME_4000D_WOOD: CaseStyle = {
  ...FRAME_4000D,
  shroud: {
    ...FRAME_4000D.shroud!,
    open: undefined,
    top: [{ r: [36, 78, 256, 218], p: Y_FINE }, { r: [30, 42, 119, 68], rim: 6, white: 1 }, { r: [141, 42, 239, 68], rim: 6, white: 1 }],
    nose: { rad: 10, p: Y_FINE, over: [62, 222], front: [62, 372, 222, 424] },
  },
  front(k) {
    const { W, D, m } = k;
    edge(k);
    woodPanel(k);
    strip(k);
    k.plate('front', [6, 6, W - 6, 456], 446.5 - D, 448 - D, m.inner, [{ r: [40, 30, W - 40, 440], rad: 6 }]);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    sideFrame(k, 448, [16, 22, 440, 436]);
    if (!o.open) glassPanel(k, 'side', [0, 1, 447, 458.5], -4, 0, [12, 20, 7, 14]);
    k.text('side', 'CORSAIR', 228, 13, 4.2, -0.05, { spacing: 0.22, weight: 600 });
    const f: Rect = [D - 432, 44, D - 290, 430];
    k.plate('far', [D - 447, 1, D, 459], -2, 0, m.shell, [{ r: f, rad: 1 }], 1);
    k.mesh('far', f, -1, Y_FINE, [], 1);
  },
};

/** The LCD RS ARGB: shorter glass over a solid foot, with Corsair's XENEON EDGE (354.5 x 99.7 mm lit) set in it. */
export const FRAME_4000D_LCD: CaseStyle = {
  ...FRAME_4000D,
  sides(k, _L, o) {
    const { D, m } = k;
    sideFrame(k, 448, [16, 22, 440, 284]);
    if (!o.open) glassPanel(k, 'side', [0, 1, 447, 288.6], -4, 0, [21, 13, 20, 1.5]);
    k.text('side', 'CORSAIR', 224, 15, 4.2, -0.05, { spacing: 0.22, weight: 600 });
    // The foot, its opening edged by a fine step, and the screen behind one sheet of glass.
    const q: Rect = [44, 312, 418, 432];
    k.plate('side', [0, 289.4, 447, 459], -2, 0, m.shell, [{ r: q, rad: 7 }], 1);
    k.plate('side', q, -2.6, -0.5, m.trim, [{ r: [q[0] + 2, q[1] + 2, q[2] - 2, q[3] - 2], rad: 5.5 }], 7);
    k.plate('side', [q[0] + 1.5, q[1] + 1.5, q[2] - 1.5, q[3] - 1.5], -8, -1.2, k.paint('#050608', { roughness: 0.1 }), [], 5.5);
    edgeScreen(k, 'side', [53.7, 319, 408.2, 418.7], -1.1);
    // The far panel is the FRAME 4000D's.
    const f: Rect = [D - 432, 44, D - 290, 430];
    k.plate('far', [D - 447, 1, D, 459], -2, 0, m.shell, [{ r: f, rad: 1 }], 1);
    k.mesh('far', f, -1, Y_FINE, [], 1);
  },
};
