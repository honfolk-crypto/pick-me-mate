/**
 * DeepCool's CH360 Digital: the CC360's body behind a front of its own, a flat perforated sheet standing 30 mm ahead of
 * the steel with perforated recesses down both sides, a glass panel whose foot is a perforated sheet, and a screen for
 * temperatures set in that foot. Read off the line drawings in DeepCool's manual (their motherboard holes are at the
 * standard spacing) and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import { BACK, BASE, FRONT, MATX_BACK, MATX_FEET, MATX_SHROUD, MATX_SHROUD_TO, TEAL, fanPlate, insides, screw, sideFrame, topSteel, underside } from './caseCc360';
import { sign } from './caseCh160';
import type { CaseKit, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { tempScreen } from './caseScreens';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the front sheet's box starts. */
const SHEET = 423.7;
/** The three recesses down each side of the front, between its cross pieces. */
const BAYS: Pt[] = [[5.3, 134.3], [139.3, 269.3], [274.3, 403.3]];

export const CH360_TRAY: TrayDetails = {
  open: [
    { r: [47.6, 34, 87.6, 55.9], rad: 6.5 },
    { r: [187.7, 34, 227.8, 55.9], rad: 6.5 },
    // Behind the processor.
    { r: [47, 73.4, 228.5, 217.7], rad: 6.6 },
    { r: [260.7, 73.4, 287, 164.6], rad: 6.6 },
    { r: [260.7, 209.8, 287, 301], rad: 6.6 },
  ],
  tiesU: [[269.7, 47, 15]],
  // The rubber rings drives are hung in: one place at the front, one under the board.
  screws: [[308.2, 85.1], [370, 85.1], [308.2, 161.8], [370, 161.8], [60.4, 238.1], [137.2, 238.1], [60.4, 299.9], [137.2, 299.9]],
  holes: [[32.8, 45, 2.5], [32.8, 299.9, 2.5], [370, 60, 2.5], [138.8, 45, 1.9], [163.9, 45, 1.9]],
  taps: [44.5, 154.7, 254, 364.4].map((x): Pt => [x, 306.1]),
  // The graphics card's prop slides up and down a slot, in a field pressed round it.
  cuts: [{ r: [327.6, 239, 331.7, 301.5], rad: 2 }],
  press: [[[307.2, 301.5], [307.2, 209.8], [352, 209.8], [352, 301.5], [339.8, 301.5], [339.8, 233.4], [318.4, 233.4], [318.4, 301.5]]],
  etch: [['ITX', 82, 253.3, 5.2], ['I', 118.8, 253.3, 5.2], ['MICROATX', 97.4, 268.4, 5.2], ['M', 123.7, 268.4, 5.2], ['VGA BRACKET', 330, 223.5, 3.7]],
};

/** The front: a ring round the body's steel, narrowing forwards, with three perforated recesses in each side, and the sheet. */
function front(k: CaseKit, white: boolean) {
  const { W, D, m } = k;
  const mt = m.trim;
  /** How far the front has narrowed at x. */
  const at = (x: number) => (1.6 * (x - FRONT)) / (SHEET - FRONT);
  const both = (pts: [number, number, number][]) => (k.quad(pts, mt), k.quad(pts, mt, true));
  // Its top and bottom.
  for (const [a, b] of [[0.1, 0.7], [BASE + 0.4, BASE - 1.2]] as Pt[]) k.quad([[FRONT, a, W], [FRONT, a, 0], [SHEET, b, 1.6], [SHEET, b, W - 1.6]], mt);
  k.box('top', [FRONT, 2, SHEET, W - 2], -2.2, -1.2, mt);
  k.box('bottom', [FRONT, 2, SHEET, W - 2], -3.4, -2.4, mt);
  for (const glass of [true, false]) {
    const z = (inset: number) => (glass ? W - inset : inset);
    const [edge, back, deep] = [398.7, 410.2, 8];
    both([[FRONT, 0.1, z(0)], [edge, 0.2, z(at(edge))], [edge, BASE + 0.1, z(at(edge))], [FRONT, BASE + 0.4, z(0)]]);
    // The cross pieces, level with the outside, and the strip over the top and the bottom bay.
    for (const [a, b] of [[0.6, BAYS[0]![0]], [BAYS[0]![1], BAYS[1]![0]], [BAYS[1]![1], BAYS[2]![0]], [BAYS[2]![1], BASE - 1]] as Pt[]) {
      both([[edge, a, z(at(edge))], [SHEET, a, z(1.6)], [SHEET, b, z(1.6)], [edge, b, z(at(edge))]]);
      for (const v of [a, b]) both([[edge, v, z(at(edge))], [SHEET, v, z(1.6)], [SHEET, v, z(12)], [edge, v, z(12)]]);
    }
    for (const [a, b] of BAYS) {
      // Each bay's walls slant in to a strip of holes along the sheet.
      const [c, e] = [a + 9.4, b - 1.9];
      both([[edge, a, z(at(edge))], [back, c, z(deep)], [back, e, z(deep)], [edge, b, z(at(edge))]]);
      both([[edge, a, z(at(edge))], [SHEET, a, z(1.6)], [SHEET, c, z(deep)], [back, c, z(deep)]]);
      both([[edge, b, z(at(edge))], [SHEET, b, z(1.6)], [SHEET, e, z(deep)], [back, e, z(deep)]]);
      const r: Rect = glass ? [back, c, SHEET, e] : [D - SHEET, c, D - back, e];
      k.mesh(glass ? 'side' : 'far', r, -deep, { k: 'square', p: 4, open: 0.46 }, [], 0, mt);
    }
  }
  // The sheet: 34 columns and 70 rows of square holes, over fine mesh.
  const f: Rect = [14, 11.85, 201.2, 396.95];
  const s = SHEET - D;
  const [u0, u1, v0, v1] = [1.3, W - 1.3, 0.3, BASE - 0.7];
  k.plate('front', [u0, v0, u1, v1], -1.2, 0, m.shell, [{ r: f }], 0.8);
  k.mesh('front', f, -0.6, { k: 'square', p: 5.503, open: 0.56 });
  k.plate('front', [u0, v0, u1, v1], s, -1.2, m.shell, [{ r: [u0 + 1.2, v0 + 1.2, u1 - 1.2, v1 - 1.2] }], 0.8);
  k.mesh('front', [u0 + 2, v0 + 2, u1 - 2, v1 - 2], s + 0.4, { k: 'square', p: 1.7, open: 0.42 }, [], 0, white ? m.shell : m.dark);
}

export const DEEPCOOL_CH360_DIGITAL: CaseStyle = {
  front1: FRONT - 2,
  accent: TEAL,
  back: MATX_BACK,
  feet: MATX_FEET,
  tray: {},
  shroud: MATX_SHROUD,
  shroudTo: MATX_SHROUD_TO,
  front(k, _L, o) {
    front(k, o.white);
    fanPlate(k);
    // The name, on the front's top.
    const lid = k.slope([FRONT, 0.1], [SHEET, 0.7]);
    k.text(lid, 'DEEPCOOL', 100, 14.6, 2.8, 0.15, { weight: 600, spacing: 0.06, color: o.white ? '#3a3c40' : '#e4e6ea' });
    sign(k, lid, 121.8, 14.6, k.paint(TEAL), 5.6, 0.1);
  },
  top(k, _L, o) {
    const { W, m } = k;
    // Fine square mesh, in a field edged by a pressed line.
    const f: Rect = [42.2, 44.8, 365.4, 185.6];
    k.plate('top', [BACK - 0.8, 0, FRONT, W], -1.4, 0, m.shell, [{ r: f }]);
    k.mesh('top', f, -0.7, { k: 'square', p: 2.4, open: 0.4 });
    k.plate('top', [28.5, 31.3, 379.2, 198.7], 0, 0.12, k.paint(k.shade(-0.3)), [{ r: [29.3, 32.1, 378.4, 197.9], rad: 7.4 }], 8.2);
    topSteel(k);
    const at = 17.5;
    ports(k, 'top', 'u', at, [['usbY', 300.3], ['jack', 323.4], ['c', 346.4]], 0);
    k.plate('top', [251, at - 0.9, 255.8, at + 0.9], 0, 0.15, m.dark, [], 0.9);
    // The buttons are flat pyramids, whose four sides each catch the light on their own.
    const shades = ['#131416', '#56585c', '#1b1c1f', '#6b6d72'].map((c) => k.paint(c, { roughness: 0.35, metalness: 0.6 }));
    for (const x of [274.6, 372.4]) {
      k.plate('top', [x - 6.9, at - 6.9, x + 6.9, at + 6.9], 0, 0.25, m.dark, [], 1.4);
      const q: Pt[] = [[x - 6, at - 6], [x + 6, at - 6], [x + 6, at + 6], [x - 6, at + 6]];
      q.forEach((a, i) => k.plate('top', [a, q[(i + 1) % 4]!, [x, at]], 0.25, 0.6, shades[i]!));
    }
    const ink = o.white ? { color: '#6d7075' } : {};
    for (const [x, t] of [[263.6, 'LED'], [289.4, 'USB'], [314.9, 'MIC/AUDIO'], [337, 'TYPE-C'], [361.6, 'POWER']] as const) k.text('top', t, x, at, 2.2, 0.1, { turn: Math.PI / 2, weight: 500, ...ink });
  },
  bottom: underside,
  sides(k, _L, o) {
    const { D, m } = k;
    // The screen stands on the cover over the power supply, and shows through a window in the side panel's foot.
    const face = o.open ? -3.4 : -1.2;
    const q: Rect = [271.6, 324.6, 355.7, 356.6];
    k.plate('side', q, -9, -3.6, m.dark, [], 2);
    if (o.open) tempScreen(k, 'side', [279.8, 328.8, 348, 352.4], face);
    else {
      glassPanel(k, 'side', [BACK + 1, 1.2, FRONT - 0.5, 272.6], -4, 0, [23, 23.3, 23, 13.6], 2);
      const pane: Rect = [263.6, 320.6, 363.8, 361];
      const f: Rect = [17.4, 277.4, 390, 405.6];
      k.plate('side', [BACK + 0.7, 273.6, FRONT - 0.3, 409.3], -1.2, 0, m.shell, [{ r: f }], 1);
      k.mesh('side', f, -0.6, { k: 'square', p: 2.4, open: 0.34 }, [{ r: [260.4, 317.4, 367, 364.2], rad: 7 }]);
      k.plate('side', [260.4, 317.4, 367, 364.2], -1.2, 0, m.shell, [{ r: [262.9, 320, 364.5, 361.6], rad: 5.8 }], 7);
      k.plate('side', pane, -2.4, -1.3, m.dark, [], 5.2);
      tempScreen(k, 'side', [279.8, 328.8, 348, 352.4], face);
      // The catch at the panel's top rear corner.
      k.plate('back', [200.5, 3.5, 209.4, 37.4], 0, 7.3, m.shell, [], 1);
      k.plate('back', [202, 26, 208, 35.2], 7.3, 7.5, m.dark, [], 0.8);
      screw(k, 'back', 205, 30.6, 7.4, 3);
    }
    sideFrame(k);
    k.plate('far', [D - FRONT + 0.3, 0.6, D - BACK, BASE - 0.2], -1.4, 0, m.shell, [], 0.8);
  },
  inside(k, _L, o) {
    const { m } = k;
    insides(k, o, o.white ? m.shell : m.dark);
    // The graphics card's prop: a block on the slot and an arm, left out where a longer card is in its place.
    k.plate('tray', [320.7, 256.5, 338.3, 284.3], 0, 2, m.inner, [], 1);
    for (const v of [260.8, 276.9]) k.disc('tray', 329.5, v, 1.9, 2, 2.8, m.dark);
    if (!o.card || o.card < 235) {
      const z = k.trayZ;
      k.plate('top', [261.5, z + 2, 320, z + 16], -283.6, -281.4, m.inner, [], 1.5);
      k.plate('top', [316, z + 2, 338, z + 18], -283, -281.4, m.inner, [], 5);
      k.disc('top', 329.5, z + 10, 3, -281.4, -280.4, m.dark);
    }
  },
};
