/**
 * DeepCool's CH690 Digital and CH690 LCD: glass at the side and front over a solid base, fans beside the board, and a
 * readout or a 7 inch screen in the base. Read off the line drawings in DeepCool's manual (their motherboard holes are at
 * the standard spacing) and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import { TEAL, screw } from './caseCc360';
import { sign } from './caseCh160';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { cityScreen, loadScreen } from './caseScreens';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the glass ends and the base starts, and the floor. */
const GLASS = 378;
const FLOOR = 494;
/** The cover over the power supply, and where the part behind the side fans starts. */
const COVER = 372;
const COVER_TO = 297;
/** How far the front glass stands in from the base. */
const FRONT_IN = 6;

const SQUARE: Pattern = { k: 'square', p: 5.5, open: 0.56 };
const FINE: Pattern = { k: 'square', p: 2.4, open: 0.4 };

export const CH690_TRAY: TrayDetails = {
  open: [
    { r: [56.2, 47, 105.6, 80.4], rad: 6 },
    { r: [189.3, 47, 241.4, 80.4], rad: 6 },
    { r: [129.2, 62, 178.7, 80.4], rad: 5 },
    { r: [244, 81, 276.4, 225.2], rad: 6 },
    // Behind the processor.
    { r: [49.2, 85.6, 230.6, 224.9], rad: 6.7 },
    { r: [33.9, 264.7, 55.9, 279.7], rad: 4 },
    { r: [33.2, 292.8, 180.7, 314.2], rad: 6 },
    { r: [33.2, 353.7, 180.7, 369.1], rad: 6 },
    { r: [187.3, 353.7, 265.4, 369.1], rad: 6 },
  ],
  tiesU: [[139.7, 52, 13], [263.8, 52, 13], [139.7, 344, 13], [263.8, 344, 13]],
  tiesV: [[33.9, 67, 13], [287.8, 186.9, 13], [33.9, 246.9, 13], [233.9, 246.9, 13], [33.9, 336.9, 13]],
  wells: [253.3, 329.9].flatMap((y) => [63, 124.7, 154.8, 216.4].map((x): Pt => [x, y])),
  cuts: [
    { pts: [[244, 237.8], [276.4, 237.8], [276.4, 334.2], [244, 334.2], [244, 314.2], [187.3, 314.2], [187.3, 292.8], [244, 292.8]] },
    // The slot the graphics card's prop slides in.
    { r: [284.8, 263.6, 288.8, 302.9], rad: 2 },
    { r: [284.8, 338.6, 288.8, 369], rad: 2 },
  ],
  etch: [['ITX', 73, 262, 4], ['I', 108, 262, 4], ['MICRO-ATX', 84, 270, 4], ['I+M', 113, 270, 4], ['ATX', 73.5, 278, 4], ['I+M+A', 115.5, 278, 4]],
};

/** DeepCool's square power button, whose face is a flat pyramid: each of its four sides catches the light on its own. */
export function pyramid(k: CaseKit, f: Face, u: number, v: number, r: number, d: number, white: boolean, rim?: THREE.Material) {
  if (rim) k.plate(f, [u - r - 1.1, v - r - 1.1, u + r + 1.1, v + r + 1.1], d, d + 0.3, rim, [{ r: [u - r - 0.1, v - r - 0.1, u + r + 0.1, v + r + 0.1], rad: 0.8 }], 1.6);
  const shades = white ? ['#c9cbce', '#a9abaf', '#b9bbbf', '#d8dadc'] : ['#1b1c1f', '#56585c', '#131416', '#6b6d72'];
  const q: Pt[] = [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]];
  q.forEach((a, i) => k.plate(f, [a, q[(i + 1) % 4]!, [u, v]], d, d + 0.4, k.paint(shades[i]!, { roughness: 0.35, metalness: 0.6 })));
}

/** Printed squares along an upright edge of glass, thinning out from `u` towards `u + 7 * step`. */
function dots(k: CaseKit, f: Face, u: number, step: number, [v0, v1]: Pt, d: number) {
  for (let i = 0; i < 7; i++) {
    const r = 1.9 - i * 0.24;
    for (let v = v0 + (i % 2 ? 6 : 3); v < v1; v += 6) k.box(f, [u + i * step - r, v - r, u + i * step + r, v + r], d, d + 0.1, k.m.frit);
  }
}

function look(lcd: boolean): CaseStyle {
  return {
    front1: 470,
    accent: TEAL,
    trayEnd: COVER_TO,
    back: {
      slots: 8,
      slotW: 102,
      vent: SQUARE,
      covers: SQUARE,
      ventPts: lcd ? [[92, 36], [221, 36], [221, 376], [166, 376], [166, 213], [92, 213]] : [[92, 35.5], [163, 35.5], [163, 213], [92, 213]],
      // The board's ports and the slots lie deeper than the rest.
      sunk: { d: 15.3, pts: [[39, 62], [89, 62], [89, 222], [151, 222], [151, 390], [39, 390]] },
      ...(lcd ? {} : { cuts: [{ r: [169, 16, 233, 377], rad: 1 }] }),
    },
    feet: { len: 78, wid: 25, h: 21, front: 28.6, rear: 23.5, side: 11.4, cap: 'shell', slope: [4, 4] },
    tray: { outline: [[17.8, 28], [COVER_TO, 28], [COVER_TO, COVER], [17.8, COVER]] },
    shroud: { open: 1, top: [{ r: [30, 88, 290, 208], p: SQUARE }], side: [] },
    front(k, _L, o) {
      const { W, m } = k;
      const g: Rect = [0.5, 3, W - 2, GLASS];
      glassPanel(k, 'front', g, -FRONT_IN - 4, -FRONT_IN, [0.5, 33, 42, lcd ? 8 : 18]);
      dots(k, 'front', W - 45, -3.2, [38, GLASS - 20], -FRONT_IN - 4.7);
      k.plate('front', [0, GLASS + 0.8, W, FLOOR], -2, 0, m.shell, [], 1);
      // The base's upper edge, level with the glass's lower one.
      k.box('top', [k.D - 14, 0.5, k.D - 1, W - 0.5], -GLASS - 1.8, -GLASS - 0.8, m.shell);
      if (lcd) {
        // A light runs round the foot of both panes.
        k.box('front', [4, 365, W - 42, 369], -11.6, -10.8, o.light());
        k.box('side', [15, 365, k.D - 10.5, 369], -5.4, -4.6, o.light());
      } else sign(k, 'front', 119.6, 441, k.paint(TEAL), 20, 0.05);
    },
    top(k, _L, o) {
      const { D, W, m } = k;
      // A thin lid of fine mesh over the steel roof.
      const f: Rect = [34, 32, 447, 208];
      k.plate('top', [0, 0, D - 1, W], -3, 0, m.shell, [{ r: f, rad: 2 }], 1.2);
      k.mesh('top', f, -0.6, FINE, [], 2);
      k.mesh('top', [f[0] - 4, f[1] - 4, f[2] + 4, f[3] + 4], -3.6, { k: 'square', p: 1.7, open: 0.5 }, [], 0, o.white ? m.shell : m.dark);
      const runs: Pt[] = [[30, 45], [160, 189.5], [289.5, 319], [434, 449]];
      const holes: Hole[] = [83.1, 208.2].flatMap((z) => runs.map(([a, b]): Hole => ({ r: [a, z - 2.5, b, z + 2.5], rad: 2.5 })));
      for (const [a, b] of [[72, 156], [194, 284], [324, 406]] as Pt[]) holes.push({ r: [a, 78, b, 104], rad: 6 });
      for (const x of [67.2, 172.3, 187, 292, 306.6, 411.7]) if (![[72, 156], [194, 284], [324, 406]].some(([a, b]) => x > a! - 4 && x < b! + 4)) holes.push({ c: [x, 103.1], rad: 2.2 });
      k.plate('top', [4, 4, D - 12, W - 4], -14, -12.6, m.inner, [{ r: [26, 109, 456, 202], rad: 6 }, ...holes]);
      k.box('top', [2, 2, D - 12, 4], -14, -3, m.inner);
      for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    },
    bottom(k) {
      const { D, W, m } = k;
      // The floor: square holes along its whole length, with a filter that slides out at the front.
      const f: Rect = [58, 45, D - 60, W - 45];
      k.plate('bottom', [2, 2, D - 2, W - 2], -1.4, 0, m.shell, [{ r: f, rad: 3 }]);
      k.mesh('bottom', f, -0.7, SQUARE);
      k.plate('bottom', [f[0] - 7, f[1] - 7, f[2] + 7, f[3] + 7], 0, 2.4, m.dark, [{ r: [f[0], f[1], f[2], f[3]], rad: 2 }], 4);
      k.mesh('bottom', f, 1.2, { k: 'square', p: 1.7, open: 0.5 }, [], 0, m.dark);
      const w = (f[2] - f[0]) / 4;
      for (const x of [1, 2, 3]) k.box('bottom', [f[0] + x * w - 2, f[1], f[0] + x * w + 2, f[3]], 0.4, 2.4, m.dark);
      k.box('bottom', [f[0], W / 2 - 2, f[2], W / 2 + 2], 0.4, 2.4, m.dark);
    },
    sides(k, _L, o) {
      const { D, W, m } = k;
      if (!o.open) glassPanel(k, 'side', [0, 3, 474.8, GLASS], -4, 0, [15, 33, 0.5, lcd ? 8 : 18]);
      // The steel round the open side: a rail along the top with catches for the glass, a post at the back, a low sill.
      const rail = (r: Rect) => k.plate('side', r, -7, -5.6, m.inner, [], 1);
      rail([0.5, 5, D - 14, 28]);
      rail([0.5, 28, 17, 369]);
      rail([0.5, 369, D - 14, GLASS]);
      for (const x of [15.9, 459.8]) screw(k, 'side', x, 18.5, -5.6, 4, m.metal);
      for (const x of [113.5, 240, 364.5]) {
        k.plate('side', [x - 12, 14, x + 12, 23], -5.6, -5, m.dark, [], 1.5);
        k.plate('side', [x - 5, 15, x + 5, 22], -5, -4.4, m.metal, [], 3);
      }
      // The far panel, with a strip of square holes beside the fans.
      const v: Rect = [30, 25, 178, 470];
      k.plate('far', [0.5, 14, D, FLOOR], -1.4, 0, m.shell, [{ r: v, rad: 2 }], 1);
      k.mesh('far', v, -0.7, { k: 'square', p: 4.4, open: 0.46 }, [], 2);
      k.plate('far', [0.5, 0.5, D, 13.4], -3, -0.6, m.shell);

      k.plate('side', [0, GLASS + 0.8, D, FLOOR], -2, 0, m.shell, [], 1);
      const gloss = k.paint(o.white ? '#dfe1e4' : '#0b0c0e', { roughness: 0.18 });
      if (!lcd) {
        // The readout's strip, with the ports at its front end.
        k.plate('side', [50.2, 418.3, 430.8, 454], 0, 0.25, gloss, [], 6);
        loadScreen(k, 'side', [68, 424.4, 238, 448], 0.35, o.white);
        const at = 436.2;
        k.plate('side', [335.8 - 2.2, at - 4.6, 335.8 + 2.2, at + 4.6], 0.25, 0.7, m.trim, [], 1.2);
        ports(k, 'side', 'u', at, [['jack', 349.8], ['c', 363.8], ['usbY', 377.8], ['usbY', 391.8]], 0.25, true);
        pyramid(k, 'side', 410.3, at, 5.7, 0.25, o.white, k.paint(TEAL));
      } else {
        // The screen, deep in a sloping frame, and the ports in a column beside it.
        k.plate('side', [254, 385.2, 464.5, 488], 0, 0.5, m.trim, [{ r: [259.4, 388.9, 430.2, 484.3], rad: 2 }, { r: [433.5, 388.9, 459.2, 484], rad: 2 }], 4);
        k.plate('side', [259.4, 388.9, 430.2, 484.3], 0, 0.2, m.dark, [{ r: [266, 392.4, 423, 481.8], rad: 1 }]);
        k.plate('side', [264.8, 391.4, 424.2, 482.8], 0, 0.25, k.paint('#050608', { roughness: 0.12 }));
        cityScreen(k, 'side', [266.9, 393.2, 422.2, 481], 0.35);
        const at = 446.3;
        k.plate('side', [433.5, 388.9, 459.2, 484], 0, 0.2, m.trim);
        pyramid(k, 'side', at, 401.2, 5.7, 0.2, false);
        ports(k, 'side', 'v', at, [['usbY', 420], ['usbY', 433.9], ['c', 448.4], ['jack', 462.3]], 0.2, true);
        k.plate('side', [at - 4.6, 474, at + 4.6, 478.4], 0.2, 0.7, m.dark, [], 1.2);
      }
      // The glass strip down the back, which carries on the side's.
      if (!lcd) {
        k.plate('back', [167.4, 14, 235, 379], -3, -0.2, m.glass);
        dots(k, 'back', 172, 3.4, [18, 376], -0.1);
      }
      k.box('back', [W - 4, 14, W - 0.5, GLASS], -8, -1, m.shell);
    },
    inside(k, _L, o) {
      const { W, trayZ, m } = k;
      const wall = 62;
      // The cover runs on under the glass, past the fans beside the board, which reach down behind it.
      const f: Rect = [304, 88, 446, 208];
      k.plate('top', [COVER_TO, wall, 462, W - 5], -COVER - 1.4, -COVER, m.inner, [{ r: f, rad: 3 }]);
      k.mesh('top', f, -COVER - 0.7, SQUARE, [], 0, m.inner);
      k.plate('side', [COVER_TO, COVER, 462, FLOOR - 2], wall - W, wall - W + 1.4, m.inner);
      // The plate the fans beside the board are screwed to: an opening between two pairs of rows of slots.
      const rows: Pt[] = [[56, 134.6], [139.6, 218.1], [223.1, 301.7], [306.7, 385.2], [390.2, 468.8]];
      const holes = [313.6, 323.6, 429, 439].flatMap((x) => rows.map(([a, b]): Hole => ({ r: [x - 2.5, a, x + 2.5, b], rad: 2.5 })));
      k.plate('tray', [COVER_TO, 39.2, 452, 482], -9.9, -8.5, m.inner, [{ r: [331.3, 55.5, 421.3, 469], rad: 4 }, ...holes], 2);
      k.box('tray', [COVER_TO - 1.4, 39.2, COVER_TO, COVER], -9.9, 0, m.inner);
      for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
      // A post at the front, by the far panel.
      k.box('tray', [452, 28, 470, FLOOR - 2], -trayZ + 3, 6, m.inner);
      // The drive plate behind the processor's opening.
      const back = -4;
      k.plate('tray', [46, 82, 234, 229], back - 1.4, back, m.inner, [...[75, 216].flatMap((x) => [101, 210].map((y): Hole => ({ c: [x, y], rad: 1.8 })))], 3);
      k.plate('tray', [63.4, 94.6, 227.3, 216], back, back + 1.6, m.inner, [{ r: [65.4, 96.6, 225.3, 214], rad: 5 }], 6);
      for (const [x, y] of [[96, 127], [96, 190], [126, 108], [126, 204], [172, 108], [172, 204], [177, 127], [177, 190]] as Pt[]) k.disc('tray', x, y, 2, back, back + 0.2, m.dark);
      // The graphics card's prop: a block on its slot and an arm, left out where a longer card is in its place.
      k.plate('tray', [270.9, 307.5, 295.3, 333.1], 0, 14, m.inner, [], 2);
      k.disc('tray', 286.8, 320, 4, 14, 15.4, m.metal);
      if (!o.card || o.card < 215) k.box('tray', [233, 303.5, 272.5, 308.5], 6, 18, m.inner);
    },
  };
}
export const DEEPCOOL_CH690_DIGITAL = look(false);
export const DEEPCOOL_CH690_LCD = look(true);
