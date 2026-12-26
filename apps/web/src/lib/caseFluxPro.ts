/**
 * Antec's Flux Pro in its three builds: the plain one with a small temperature display, the Digital with a 6.28-inch
 * screen in its skirt, and the Noctua Edition with a brown roof, skirt and power supply cover. Read off Antec's manual
 * and straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import { foldedMesh, type Fold } from './caseFlux';
import type { Hole, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { statsScreen } from './caseScreens';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The folds in the front mesh, top to bottom, read off the straight-on picture. */
const FOLDS: Fold[] = [
  { at: [108, -40], deep: 0.02, gone: 0.17 },
  { at: [202, 33], deep: 0.1, gone: 1.3 },
  { at: [364, 127], deep: 0.05, gone: 1.3 },
  { at: [448, 284], deep: 0.05, gone: 1.2 },
  { at: [626, 380], deep: 0.98, gone: 0.6 },
];

const corners = ([a, b, c, e]: Rect): Pt[] => [[a, b], [c, b], [c, e], [a, e]];

interface Skin {
  /** The Noctua Edition: the colour of its roof, skirt, power supply cover and grommets. */
  brown?: string;
  /** The Digital: a large screen in place of the temperature display. */
  screen?: 1;
}

const fluxPro = (skin: Skin = {}): CaseStyle => ({
  front1: 500,
    back: {
      slots: 8,
      slotW: 102,
      vent: { k: 'half', p: 8.5, open: 0.55 },
      ventPts: [[94, 34], [232, 34], [232, 405], [158, 405], [158, 239], [94, 239]],
      covers: { k: 'half', p: 8, open: 0.5 },
      screws: [16, 480],
      screwLen: 9,
    },
    feet: { len: 62, wid: 30, h: 22, rear: 6, front: 28, side: 4, slope: [6, 14], cap: 'shell' },
    tray: skin.brown ? { rubber: skin.brown } : {},
    shroud: { open: 1, top: [{ r: [30, 60, 145, 215], p: { k: 'square', p: 8.5, open: 0.45 } }, { r: [153, 72, 272, 205], rad: 14 }, { r: [276, 72, 393, 205], rad: 14 }], side: [], mat: 'inner', paint: skin.brown },
    front(k) {
      const { W, D, m } = k;
      const [h0, h1] = [2, 523];
      // A thin dark edge, then the wooden frame, its pieces mitred and sloping in to the mesh.
      k.plate('front', [0, h0, W, h1], 500 - D, -5, m.shell, [{ r: [7, h0 + 7, W - 7, h1 - 7], rad: 3 }], 4);
      const [o, i]: [Rect, Rect] = [[6, 8, W - 6, 517], [24, 27, W - 24, 499]];
      const [p, q] = [corners(o), corners(i)];
      for (let n = 0; n < 4; n++) {
        const t = (n + 1) % 4;
        const [du, dv] = [[0.5, 0], [0, 0.5], [-0.5, 0], [0, -0.5]][n] as Pt;
        const piece = [[p[n]!, 1], [p[t]!, -1], [q[t]!, -1], [q[n]!, 1]].map(([c, w]) => [(c as Pt)[0] + du * (w as number), (c as Pt)[1] + dv * (w as number)] as Pt);
        k.loft('front', piece, piece, -17, -0.5, m.wood);
      }
      k.plate('front', [6, 8, W - 6, 517], -20, -17, m.dark, [{ r: i }]);
      foldedMesh(k, [i[0] - 0.4, i[1] - 0.4, i[2] + 0.4, i[3] + 0.4], FOLDS);
      k.text('front', skin.brown ? 'Antec x noctua' : 'Antec', W - 14, skin.brown ? 445 : 470, 8, -0.3, { turn: Math.PI / 2, weight: 500, spacing: 0.06, color: '#2a1c14' });
  // The bracket the front fans are screwed to: open all the way, with a rail down each side.
    k.plate('front', [5, 5, W - 5, 519], 498.5 - D, 500 - D, m.inner, [{ r: [52, 88, 192, 516], rad: 3 }]);
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [10, W - 165, 494, W - 22];
      const roof = skin.brown ? k.paint(skin.brown) : m.shell;
      k.plate('top', [0, 0, 502, W], -2, 0, roof, [{ r, rad: 2 }], 2);
      k.mesh('top', r, -0.8, { k: 'hex', p: 5.6, open: 0.45 }, [], 2, roof);
      k.plate('top', [4, 6, 498, W - 6], -5, -3.8, m.inner, [{ r: [30, W - 152, 480, W - 40], rad: 5 }]);
      const at = 30;
      k.plate('top', [477, at - 7, 492, at + 7], 0, 0.9, m.trim, [], 2);
      k.ring('top', 484.5, at, 3.2, 0.35, 0.9, m.logo);
      for (const d of [464, 379]) k.plate('top', [d - 3.5, at - 3.5, d + 3.5, at + 3.5], 0, 0.8, m.trim, [], 1);
      ports(k, 'top', 'u', at, [['jack', 450], ['usb', 433], ['usb', 414], ['c', 394]], 0);
      if (skin.brown) k.text('top', 'noctua', 338, at, 9, 0.1, { weight: 400, spacing: 0.04, color: '#241a13', turn: Math.PI });
      else k.text('top', 'FLUX PRO', 484, W - 11, 4, 0.1, { weight: 600, spacing: 0.15, turn: Math.PI });
    },
    bottom(k) {
      const { W, D, m } = k;
      // The steel floor, and over it the pull-out filter: fine mesh behind slanting bars, with short ribs across at the thirds.
      const r: Rect = [22, 56, 469, 188];
      k.plate('bottom', [0, 0, D - 4, W], -2, 0, m.shell, [{ r, rad: 4 }], 2);
      k.mesh('bottom', r, -1, { k: 'half', p: 8.5, open: 0.55 }, [], 4);
      k.plate('bottom', [6, 41, 497, 202], 0, 3, m.shell, [{ r, rad: 3 }, { r: [483, 58, 496, 186], rad: 2 }], 5);
      k.mesh('bottom', r, 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      const cross = (x0: number) => {
        // From the glass side to the far side, cut off where it meets the frame.
        const at = (x: number): Pt => [x, r[3] - ((x - x0) * (r[3] - r[1])) / 124];
        const [a, b] = [Math.max(r[0], x0), Math.min(r[2], x0 + 124)];
        if (b - a > 6) bar(k, 'bottom', at(a), at(b), 4.6, 1, 3, m.shell);
      };
      for (let n = -2; n < 10; n++) {
        const x = 28 + n * 46;
        cross(x);
        for (const [t, on] of [[1 / 3, n % 2 === 0], [2 / 3, n % 2 !== 0]] as [number, boolean][]) {
          const [a, b] = [x + 124 * t, x + 46 + 124 * t];
          if (on && a > r[0] && b < r[2]) bar(k, 'bottom', [a, r[3] - (r[3] - r[1]) * t], [b, r[3] - (r[3] - r[1]) * t], 3.4, 1, 3, m.shell);
        }
      }
      k.box('bottom', [486, 62, 493, 182], 0.4, 2.4, m.shell);
      // The clips along the filter, the floor's screws and the tab at the back.
      for (const [a, b] of [[78, 134], [241, 306], [412, 466]] as Pt[]) for (const z of [36, 203]) k.plate('bottom', [a, z, b, z + 5], 0, 2, m.shell, [], 1.5);
      for (const x of [134, 264, 384]) (k.disc('bottom', x, 223, 3.4, 0, 0.5, m.metal), k.disc('bottom', x, 223, 1.6, 0.5, 0.6, m.dark));
      k.box('bottom', [2, 102, 8, 143], 0, 2, m.shell);
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 500, [18, 24, 486, 400]);
      if (!o.open) glassPanel(k, 'side', [0, 1, 499, 404], -4, 0, [10, 24, 6, 5]);
      if (skin.brown && !o.open) k.text('side', 'noctua', 27, 393, 7, 0.1, { weight: 400, spacing: 0.04, color: '#d9dbde' });
      const skirt = { k: 'hex', p: 4.6, open: 0.42 } as const;
      for (const f of ['side', 'far'] as const) {
        const u = (d: number) => (f === 'side' ? d : D - d);
        const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [u(c), b, u(a), e]);
        // The Noctua Edition's skirt is brown on the glass side only.
        const plate = f === 'side' && skin.brown ? k.paint(skin.brown) : m.shell;
        const cut: Hole[] = [{ r: r(14, 416, 488, 512), rad: 2 }];
        k.plate(f, r(0, 406, 499, 523), -2, 0, plate, cut, 1);
        k.mesh(f, r(14, 416, 488, 512), -1, skirt, [], 2, plate);
      }
      k.plate('far', [D - 499, 1, D, 404], -2, 0, m.shell, [], 1);
      if (skin.screen) {
        // The 6.28-inch screen, with our own example readings: Antec's pictures show it switched off.
        const q: Rect = [272, 431, 457, 495];
        k.plate('side', q, -2, 1.6, m.dark, [{ r: [q[0] + 4.5, q[1] + 4.5, q[2] - 4.5, q[3] - 4.5], rad: 1.5 }], 2.5);
        k.plate('side', [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], -2, 0.4, k.paint('#050608', { roughness: 0.12 }));
        statsScreen(k, 'side', [q[0] + 6.5, q[1] + 6.5, q[2] - 6.5, q[3] - 6.5], 0.5);
        return;
      }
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
      k.box('tray', [337, 4, 339, 400], 0, 4, m.inner);
    // The front bracket drawn above takes the place of a general fan rail.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    },
  });

export const FLUX_PRO = fluxPro();
export const FLUX_PRO_DIGITAL = fluxPro({ screen: 1 });
export const FLUX_PRO_NOCTUA = fluxPro({ brown: '#4c382b' });
