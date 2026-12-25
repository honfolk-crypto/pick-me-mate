/**
 * Phanteks' XT View and XT View Matrix: one chassis with glass on two sides, over a mesh base or a cloth one with a
 * screen of 600 lights behind it. Read from Phanteks' photos; see docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

const BRICK: Pattern = { k: 'brick', p: 12, q: 12.8 };
const FINE: Pattern = { k: 'round', p: 2.6, open: 0.42 };
/** Where the glass ends and the base starts. */
const BASE = 396.5;

/** The Matrix screen's own size: 60 by 10 lights, 5.8 mm apart. */
const PITCH = 5.8;
/** Letters for the screen, seven lights tall, a row of bits each. */
const LETTERS: Record<string, number[]> = {
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  T: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  R: [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  I: [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};
function screen(k: CaseKit, words: string) {
  const lit = k.paint('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.2 });
  const u0 = (k.D - 60 * PITCH) / 2;
  [...words].forEach((c, i) =>
    LETTERS[c]!.forEach((bits, row) => {
      for (let b = 0; b < 5; b++) {
        if (!(bits & (16 >> b))) continue;
        const [u, v] = [u0 + (i * 6 + b + 2) * PITCH, 413 + row * PITCH];
        k.box('side', [u - 1.5, v - 1.5, u + 1.5, v + 1.5], 0.1, 0.2, lit);
      }
    }),
  );
}

function xtView(matrix: boolean): CaseStyle {
  return {
    front1: 436,
    trayEnd: 433,
    trayPast: 1,
    back: {
      slots: 7,
      slotW: 104,
      vent: BRICK,
      ventPts: [[109, 45], [198, 45], [198, 91], [217, 91], [217, 144], [198, 144], [198, 190], [109, 190], [109, 144], [90, 144], [90, 91], [109, 91]],
      covers: BRICK,
      areas: [{ r: [162, 205, 211, 357], p: BRICK, rad: 2 }],
      screws: [28, 387],
      screwLen: 10,
    },
    feet: { len: 60, wid: 34, h: 26, front: 2, rear: 2, side: 1, slope: [3, 10], cap: 'shell' },
    tray: {},
    shroud: {
      top: [
        { r: [30, 60, 178, 186], p: BRICK },
        { r: [232, 60, 396, 186], p: BRICK },
        { r: [181, 60, 229, 102], p: BRICK },
        { r: [181, 144, 229, 186], p: BRICK },
        { r: [186, 109, 224, 137] },
        { r: [44, 34, 112, 50] },
      ],
      side: [],
    },
    front(k) {
      const { W, D, m } = k;
      glassPanel(k, 'front', [0, 2, W, BASE], -4, 0, [2.5, 28, 30, 26]);
      // The base wraps round from under the glass.
      k.plate('front', [0, BASE + 0.6, W, k.floor], -3, 0, m.shell, [], 1.5);
      k.box('front', [0, BASE, W, BASE + 0.6], -3, -0.6, m.dark);
      // The steel seen through the edge of the glass, and the plate behind the base.
      k.box('front', [W - 26, 4, W - 2, BASE], -10, -5, m.inner);
      k.box('front', [4, 4, W - 26, 16], -10, -5, m.inner);
      k.plate('front', [4, 374, W - 4, BASE], 428 - D, 430 - D, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [24, 30, 404, 200];
      k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r, rad: 4 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 4);
      const at = 17.6;
      k.disc('top', 401, at, 8, 0, 0.3, m.dark);
      k.disc('top', 401, at, 7.2, 0.3, 1.2, m.metal);
      ports(k, 'top', 'u', at, [['reset', 383, 4.5], ['jack', 369.5], ['c', 352], ['usb', 327], ...(matrix ? ([['usb', 308]] as [['usb', number]]) : [])]);
      for (const x of matrix ? [290, 276] : [305, 289]) {
        k.disc('top', x, at, 5, 0, 0.3, m.dark);
        k.disc('top', x, at, 4.4, 0.3, 1, m.metal);
      }
    },
    bottom(k) {
      const { W, m } = k;
      const r: Rect = [24, 50, 196, W - 34];
      k.plate('bottom', [0, 0, 436, W], -2, 0, m.shell, [{ r, rad: 3 }]);
      k.mesh('bottom', r, -1, BRICK);
      // The dust filter and its wire pull at the back.
      k.plate('bottom', [2, 46, 202, W - 30], 0, 2.6, m.dark, [{ r: [18, 54, 194, W - 38], rad: 2 }], 2);
      k.mesh('bottom', [18, 54, 194, W - 38], 1.3, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      for (const z of [95, 139]) k.box('bottom', [-5, z, 4, z + 2.4], 1, 3.4, m.metal);
      k.box('bottom', [-7, 95, -4.6, 141.4], 1, 3.4, m.metal);
    },
    sides(k, _L, o) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 2, D - 0.5, BASE], -4, 0, [28.6, 27.7, 2.5, 27]);
      // The base: mesh from end to end, or cloth in front of the screen.
      const base: Rect = [0, BASE + 0.6, D - 3.2, k.floor];
      if (matrix) {
        k.plate('side', base, -2.5, -0.6, m.inner);
        k.plate('side', [base[0] + 0.5, base[1] + 0.5, base[2], base[3] - 1], -0.6, 0, k.paint(k.shade(-0.1), { roughness: 1 }));
        k.mesh('side', [base[0] + 0.5, base[1] + 0.5, base[2], base[3] - 1], 0.05, { k: 'square', p: 2.2, open: 0.5 }, [], 0, k.paint(k.shade(o.white ? -0.22 : 0.45), { roughness: 1 }));
        screen(k, 'MATRIX');
      } else {
        const r: Rect = [1, 408, D - 6, 457.5];
        k.plate('side', base, -2, 0, m.shell, [{ r }], 0.5);
        k.mesh('side', r, -0.8, FINE);
      }
      // The far side: a fine mesh where the side fans breathe in.
      const v: Rect = [32, 66.7, 152, 329];
      k.plate('far', [4, 2, D, k.floor], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -0.9, FINE);
      k.box('back', [2, 192, 9, 264], 0, 6, m.dark);
      for (const y of [28, 387]) thumb(k, 'back', 8, y, 10);
    },
    inside(k, _L, o) {
      const { W, m } = k;
      // The strip of light along the edge of the plate over the power supply.
      k.box('top', [22, W - 18, 424, W - 9], -374, -371, m.shell);
      k.box('top', [22, W - 17.5, 424, W - 9.5], -371, -370.6, o.light());
      // The slots a 140 mm fan or a radiator slides in, beside the vent.
      for (const z of [101, 206]) for (const y of [54, 179]) k.box('back', [z - 1.8, y - 10.5, z + 1.8, y + 10.5], 0, 0.15, m.dark);
      for (const [z, y] of [[40, 9], [115, 9], [190, 9], [18, 34], [18, 150], [18, 262], [30, 366], [48, 374], [120, 380], [200, 374]] as const) k.disc('back', z, y, 2.8, 0, 1, m.metal);
    },
  };
}

export const XT_VIEW: Record<Extract<CaseLookId, 'xt-view' | 'xt-view-matrix'>, CaseStyle> = {
  'xt-view': xtView(false),
  'xt-view-matrix': xtView(true),
};
