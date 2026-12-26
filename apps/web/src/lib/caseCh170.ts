/**
 * DeepCool's CH170 Digital: a small Mini-ITX tower of perforated sheets, whose motherboard stands on its end, ports down,
 * with the graphics card upright beside it and the power supply hanging at the back of the top. Inside it is a CH160 stood
 * on its end. Read off the line drawings in DeepCool's manual (their motherboard holes are at the standard spacing) and its
 * straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the
 * back, down from the top], widths from the right side. `turned` and `at` give them as the motherboard reads them.
 */
import { TEAL, screw } from './caseCc360';
import { sign } from './caseCh160';
import { pyramid } from './caseCh690';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import { loadScreen } from './caseScreens';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const [D, W, H] = [250, 200, 380];
/** Where the base starts, the floor, and the raised part of it that the board's ports and the cards' slots are in. */
const BASE = 333.5;
const FLOOR = 330;
const PORTS = 318.7;
/** The face of the plate the power supply is screwed to, from the back. */
const HANG = 21.1;

const SQUARE: Pattern = { k: 'square', p: 5.5, open: 0.56 };
const FINE: Pattern = { k: 'square', p: 3.2, open: 0.46 };
const FILTER: Pattern = { k: 'square', p: 1.7, open: 0.5 };

const turned = ([a, b, c, d]: Rect): Rect => [H - d, a, H - b, c];

export const CH170_TRAY: TrayDetails = {
  // Behind the processor.
  open: [{ r: turned([34.1, 153.9, 178.7, 279.8]), rad: 6 }],
  press: [turned([20.6, 140.3, 192.5, 311.5])],
};

/** The front's and the back's sheet: 31 columns and 55 rows of square holes, over a filter. */
function sheet(k: CaseKit, f: 'front' | 'back', white: boolean) {
  const field: Rect = [14, 15, 185, 318];
  k.plate(f, [0.5, 2.4, W - 0.5, BASE - 0.5], -1.2, 0, k.m.shell, [{ r: field }], 1);
  k.mesh(f, field, -0.6, SQUARE);
  k.plate(f, [1.7, 3, W - 1.7, BASE - 1], -6, -1.2, k.m.shell, [{ r: [3.4, 5, W - 3.4, BASE - 3] }], 1);
  k.mesh(f, [3.4, 5, W - 3.4, BASE - 3], -4, FILTER, [], 0, white ? k.m.shell : k.m.dark);
}

export const DEEPCOOL_CH170_DIGITAL: CaseStyle = {
  front1: H,
  accent: TEAL,
  back: {
    slots: 3,
    slotW: 102.5,
    vent: SQUARE,
    ventOpen: 1,
    covers: SQUARE,
    mat: 'inner',
    coverMat: 'inner',
    // The raised part of the floor [from the right side, from the back].
    outline: [[11.5, 15], [60, 15], [60, 177.9], [123.5, 177.9], [123.5, 244.5], [11.5, 244.5]],
  },
  tray: {
    outline: [[H - 316, 14], [H - 16, 14], [H - 16, 208], [H - 316, 208]],
    areas: [{ r: turned([28.2, 25.1, 189.5, 125.8]), p: SQUARE }],
  },
  front(k, _L, o) {
    sheet(k, 'front', o.white);
  },
  top(k, _L, o) {
    const { m } = k;
    const field: Rect = [17, 15, 236, 185];
    k.plate('top', [0, 0, D, W], -1.8, 0, m.shell, [{ r: field }], 1);
    k.mesh('top', field, -0.9, SQUARE);
    k.mesh('top', [2, 2, D - 2, W - 2], -3.2, FILTER, [], 0, o.white ? m.shell : m.dark);
    // The steel roof under it.
    k.plate('top', [4, 4, D - 4, W - 4], -5.4, -4.2, m.inner, [{ r: [14, 14, D - 14, W - 14], rad: 4 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - H + 1;
    // The floor: open for the slots and the board's ports, square holes over the rest, and slots for one fan.
    const field: Pt[] = [[17, 70], [165, 70], [165, 138], [231, 138], [231, 184], [17, 184]];
    const slots: Hole[] = [74.4, 179.4].flatMap((z) => ([[29.9, 48], [135.6, 153.7]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.5, b, z + 2.5], rad: 2.5 })));
    k.plate('bottom', [4, 3, D - 4, W - 3], d - 1.4, d, m.inner, [{ pts: field }, { r: [16.5, 13, 176, 58.5] }, { r: [179.4, 13, 243, 122] }, { c: [10, 22], rad: 4.6 }]);
    k.mesh('bottom', field, d - 0.7, SQUARE, slots, 0, m.inner);
    for (const h of slots) if ('r' in h) k.plate('bottom', [h.r[0] - 1.6, h.r[1] - 1.6, h.r[2] + 1.6, h.r[3] + 1.6], d - 1.5, d + 0.1, m.inner, [h], 4);
    // The sides of the raised part.
    for (const r of [[15, 11.5, 244.5, 12.7], [15, 58.8, 177.9, 60], [177.9, 122.3, 244.5, 123.5], [15, 11.5, 16.2, 60], [177.9, 60, 179.1, 123.5], [243.3, 11.5, 244.5, 123.5]] as Rect[]) k.box('bottom', r, PORTS - H + 1, d - 1.4, m.inner);
    // The base: four walls, open at the back for the cables, turned in underneath, on four flat pads.
    k.plate('front', [0, BASE, W, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('side', [0, BASE, D, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('far', [0, BASE, D, H - 1], -2, 0, m.shell, [], 0.6);
    k.plate('back', [0, BASE, W, H - 1], -2, 0, m.shell, [{ r: [23.5, 339.4, 175.5, 373], rad: 5 }, { r: [10.3, 347.7, 14.3, 364.7], rad: 2 }], 0.6);
    for (const v of [343, 369.5]) (k.disc('back', 189, v, 2.9, 0, 0.3, m.shell), k.disc('back', 189, v, 1.7, 0.3, 0.4, m.dark));
    k.plate('bottom', [0, 0, D, W], -1.6, 0, m.shell, [{ r: [12, 12, D - 12, W - 12], rad: 3 }], 0.6);
    for (const x of [22, D - 42]) for (const z of [2.5, W - 11.5]) k.plate('bottom', [x, z, x + 20, z + 9], 0, 1, m.rubber, [], 1);
  },
  sides(k, _L, o) {
    const { m } = k;
    // The strip with the ports, beside the door.
    k.plate('side', [208.8, 2.4, 248.4, BASE - 0.5], -1.4, 0, m.shell, [], 0.8);
    const u = 227.8;
    pyramid(k, 'side', u, 34.1, 5.6, 0, o.white, k.paint(TEAL));
    ports(k, 'side', 'v', u, [['usbY', 50.3], ['usbY', 64.3], ['c', 78.5], ['jack', 92.6]], 0, true);
    // The readout behind the base's face, which shows only where it is lit.
    loadScreen(k, 'side', [22, 345.5, 192, 369.1], 0.1, o.white);
    sign(k, 'side', 205, 357.3, k.paint(TEAL), 12, 0.1);

    // The steel round the open side, and the door: a sheet of fine holes.
    k.plate('side', [3, 3, 208, BASE - 1], -6, -4.6, m.inner, [{ r: [13, 13, 198, 320], rad: 3 }]);
    k.box('side', [206.8, 3, 208, BASE - 1], -14, -1.4, m.inner);
    for (const [x, y] of [[8, 9], [8, 326], [203, 9], [203, 326]] as Pt[]) screw(k, 'side', x, y, -4.6, 2.8, m.metal);
    if (!o.open) {
      const f: Rect = [12, 15, 196, 322];
      k.plate('side', [1, 4, 208, 333], -1.4, 0, m.shell, [{ r: f }], 1);
      k.mesh('side', f, -0.7, FINE);
    }
    // The other side: a sheet with fine holes over the power supply.
    const f: Rect = [14, 15, 236, 150];
    k.plate('far', [1, 2.4, D - 1, BASE - 0.5], -1.2, 0, m.shell, [{ r: f }], 1);
    k.mesh('far', f, -0.6, FINE);
  },
  inside(k, _L, o) {
    const { m } = k;
    sheet(k, 'back', o.white);
    // The two rails fans are screwed to, inside the back.
    const runs: Pt[] = [[24.3, 92], [97, 164.7], [169.7, 237.4], [242.4, 310.1]];
    for (const z of [78.6, 184.3]) {
      k.plate('back', [z - 7, 7.8, z + 7, 326.6], -14, -12.6, m.inner, runs.map(([a, b]): Hole => ({ r: [z - 2.5, a, z + 2.5, b], rad: 2.5 })), 3);
      for (const v of [13.4, 321]) screw(k, 'back', z, v, -12.6, 2.8, m.metal);
    }
    for (const v of [4, 325]) k.box('back', [4, v, W - 4, v + 5], -14, -7, m.inner);
    for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
    // The plate the power supply's socket end is screwed to.
    k.plate('back', [[7, 6.7], [190, 6.7], [190, 19.7], [24, 19.7], [20, 27.7], [20, 131.7], [7, 131.7]], -HANG, 1.4 - HANG, m.inner);
    for (const [z, y] of [[13.6, 24], [13.6, 74], [13.6, 86], [13.6, 126]] as Pt[]) k.disc('back', z, y, 2, 1.4 - HANG, 1.5 - HANG, m.dark);
    // The power lead: a plug at the socket, down the back and out through the floor.
    k.plate('side', [9, 50, HANG - 1.4, 78], 16 - W, 38 - W, m.dark, [], 2.5);
    k.plate('side', [7, 76, 14, FLOOR + 6], 18.5 - W, 25.5 - W, m.dark, [], 2);
  },
};
