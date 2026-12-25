/**
 * Thermaltake's CTE E600 MX, E660 MX and E550 TG: one shell with the motherboard turned a quarter, its ports up under the
 * roof and its top edge at the front, glass round the front corner, and a sunken wall for fans beside the motherboard.
 * The E600 is drawn with its mesh front and the E660 with its glass one (both come with either); the E550 has glass at the
 * back too. Read off the scaled drawings in their manuals, and the backs, bands and roof off Thermaltake's pictures;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the back, down from the top].
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import { anniversary } from './caseCeres';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { slotField } from './caseTower';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
type Model = 'E600' | 'E660' | 'E550';
const [D, W] = [513, 270];
/** The body's lower edge, and the desk; the back's plane, and where the front panel starts. */
const FLOOR = 522;
const DESK = 558.5;
const BACK = 3;
const FRONT = 508;
/** How wide the front panel is, from the glass side; the bands along the glass, at the top and at the foot. */
const PANEL = 219.4;
const BANDS: Pt = [46.5, 477.6];
/** From the far side: the motherboard tray, the box under it, and the sunken wall; and where that starts from the back. */
const TRAY = 90;
const BOX = 104;
const SUNK = 57;
const STEP = 345.6;
/** The middle of the fans at the front, the back and the top. */
const [FAN_F, FAN_B, FAN_T] = [161, 191, 182];

const SLOTS: Pattern = { k: 'pill', p: 18.05, q: 22.8, open: 0.7 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** The trays: the E660's, which the E550 has too, and the E600's. */
export const E660_TRAY: TrayDetails = {
  open: [
    { r: [95.7, 188.2, 277.1, 321.6], rad: 9 },
    { r: [296.3, 179.9, 321.3, 320.7], rad: 3 },
    { r: [86.7, 363.6, 108.3, 379.6], rad: 3 },
    { r: [86.1, 398.5, 233.3, 416.4], rad: 3 },
    { r: [86.1, 452.2, 233.3, 493.2], rad: 3 },
    { r: [336.4, 192.3, 357.1, 313.0], rad: 4 },
    { r: [336.4, 363.0, 357.1, 483.7], rad: 4 },
    { r: [108.0, 167.9, 158.6, 183.9], rad: 3 },
    { r: [183.3, 167.9, 232.7, 183.9], rad: 3 },
    { r: [241.0, 167.9, 292.2, 183.9], rad: 3 },
    { pts: [[293.3, 393.8], [296.3, 390.8], [296.3, 340.7], [299.3, 337.7], [318.3, 337.7], [321.3, 340.7], [321.3, 429.7], [318.3, 432.7], [299.3, 432.7], [296.3, 429.7], [296.3, 419.1], [293.3, 416.1], [243.7, 416.1], [240.7, 413.1], [240.7, 396.8], [243.7, 393.8]] },
    { pts: [[299.7, 445.4], [302.7, 448.4], [302.7, 458.4], [305.7, 461.4], [312.7, 461.4], [315.7, 464.4], [315.7, 490.2], [312.7, 493.2], [243.4, 493.2], [240.4, 490.2], [240.4, 448.4], [243.4, 445.4]] },
  ],
  cuts: [{ r: [67.0, 330.6, 70.7, 342.6], rad: 1 }, { r: [67.0, 350.9, 70.7, 362.9], rad: 1 }, { r: [67.0, 371.2, 70.7, 383.2], rad: 1 }, { r: [67.0, 391.5, 70.7, 403.5], rad: 1 }, { r: [67.0, 411.8, 70.7, 423.8], rad: 1 }, { r: [67.0, 432.1, 70.7, 444.2], rad: 1 }],
  tiesV: [[67.3, 196.9, 20], [67.3, 312.0, 20], [342.5, 338.0, 20]],
  tiesU: [[253.4, 376.6, 20], [253.4, 433.7, 20], [129.3, 434.3, 20]],
  taps: [[81.5, 376.6], [236.4, 376.6], [236.4, 396.9]],
};
export const E600_TRAY: TrayDetails = {
  open: [
    { r: [95.7, 188.2, 277.1, 321.6], rad: 9 },
    { r: [111.4, 471.9, 277.1, 493.2], rad: 4 },
    { r: [316.9, 192.3, 357.1, 313.0], rad: 4 },
    { r: [316.9, 363.0, 357.1, 483.7], rad: 4 },
  ],
  cuts: [{ r: [67.0, 330.6, 70.7, 342.6], rad: 1 }, { r: [67.0, 350.9, 70.7, 362.9], rad: 1 }, { r: [67.0, 371.2, 70.7, 383.2], rad: 1 }, { r: [67.0, 391.5, 70.7, 403.5], rad: 1 }, { r: [67.0, 411.8, 70.7, 423.8], rad: 1 }, { r: [67.0, 432.1, 70.7, 444.2], rad: 1 }],
  tiesV: [[67.3, 196.9, 20], [67.3, 312.0, 20], [297.5, 196.9, 20], [297.5, 312.0, 20], [297.5, 376.6, 20], [297.5, 483.1, 20]],
  tiesU: [[253.4, 376.6, 20], [253.4, 455.3, 20]],
  taps: [[81.5, 376.6], [236.4, 376.6], [236.4, 396.9]],
};

/** A sheet of glass with bands painted on its back along the edges: how wide at the [left, right], and where between [top, foot]. */
function pane(k: CaseKit, f: Face, r: Rect, sides: Pt, bands: Pt, paint: THREE.Material) {
  k.plate(f, r, -4, 0, k.m.glass, [], 0.8);
  const d: Pt = [-4.5, -4.1];
  k.box(f, [r[0], r[1], r[2], bands[0]], ...d, paint);
  k.box(f, [r[0], bands[1], r[2], r[3]], ...d, paint);
  if (sides[0]) k.box(f, [r[0], bands[0], r[0] + sides[0], bands[1]], ...d, paint);
  if (sides[1]) k.box(f, [r[2] - sides[1], bands[0], r[2], bands[1]], ...d, paint);
}

/** Two columns of slots, one half a step along from the other, for fans at [u] on each side of `mid`, from v0 down. */
const rails = (mid: number, v0: number, n: number, us: number[]): Hole[] =>
  us.flatMap((u, c) => [-u, u].flatMap((s) => Array.from({ length: n }, (_, i): Hole => pill([mid + s - 2.5, v0 + i * 40 - (c % 2 ? 5 : 0), mid + s + 2.5, v0 + 30 + i * 40 - (c % 2 ? 5 : 0)]))));

const cte = (model: Model): CaseStyle => ({
  front1: DESK,
  back: {
    slots: 7,
    slotW: 104,
    vent: SLOTS,
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    ventOpen: 1,
    mat: 'inner',
    coverMat: 'inner',
    // The shelf the ports and the slots are in, as the motherboard reads [from the far side, from the front].
    outline: [[TRAY, 160], [143, 160], [143, 324.2], [226, 324.2], [226, 471], [TRAY, 471]],
  },
  tray: { outline: [[40, D - STEP], [357, D - STEP], [357, D - 18], [40, D - 18]] },
  front(k, _L, o) {
    const { m } = k;
    const dark = o.white || o.colour === 'Matcha Green' || o.colour === 'Gravel Sand';
    const paint = o.colour ? m.shell : m.frit;
    const p: Rect = [0.6, 2.6, PANEL, 551];
    if (model === 'E600') {
      const r: Rect = [24.6, 47.8, 195.6, 503.4];
      k.plate('front', p, -1.6, 0, m.shell, [{ r }], 0.8);
      k.mesh('front', r, -0.8, { ...SLOTS, at: [r[0], r[1]] });
      k.mesh('front', [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5], -4, FINE, [], 0, m.dark);
      k.box('front', [p[0], p[1] + 1, p[0] + 1.4, p[3] - 1], FRONT - D, -1.6, m.shell);
    } else pane(k, 'front', p, [0, 0], BANDS, paint);
    if (o.colour === 'Hydrangea Blue') anniversary(k, 'front', 110, 516);
    else {
      const ink = dark ? '#26282c' : '#e4e6ea';
      doubleT(k, 'front', 90.6, 516, 8.4, 0.05, k.paint(ink, { roughness: 0.4 }));
      k.text('front', 'thermaltake', 121, 516.6, 5.1, 0.05, { weight: 500, spacing: 0, color: ink });
    }
    // The strip beside it belongs to the far side; the sill under both is notched out between the feet.
    k.box('front', [PANEL + 1, 2.6, W - 0.5, 557], FRONT - D, 0, m.shell);
    k.plate('front', [[0.6, 551.6], [PANEL, 551.6], [PANEL, DESK - 1.8], [182, DESK - 1.8], [177, 552.6], [45, 552.6], [40, DESK - 1.8], [0.6, DESK - 1.8]], -3, -0.6, m.shell);
    // The steel behind it: a rail along the top and the foot, and the wall it closes on the far side.
    k.box('front', [6, 3, W - 1, 39.4], FRONT - D - 1.6, FRONT - D, m.inner);
    k.box('front', [6, 505, W - 1, 551], FRONT - D - 1.6, FRONT - D, m.shell);
    k.box('front', [W - SUNK, 39.4, W - 1, 505], FRONT - D - 1.6, FRONT - D, m.inner);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid: rows of slots along it, and the ports across from them on the far side, the power button nearest the front.
    const [n, rows] = [19, 18];
    const r: Rect = [24, 74, 28 + n * 22.95 + 3, 80 + rows * 8.86 + 1.9];
    k.plate('top', [BACK, 0.4, D - 0.4, W - 0.4], -2.2, 0, m.shell, [{ r }], 0.6);
    k.slotted('top', r, 0, m.shell, slotField(28, 80, n, rows, { row: 8.86, h: 3.1, len: 20.4 }));
    k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -3.6, FINE, [], 0, m.dark);
    const z = 35;
    k.disc('top', 270, z, 3.4, 0, 0.1, m.dark);
    k.disc('top', 270, z, 2.8, 0.1, 0.8, m.shell);
    const at: ['jack' | 'c' | 'usb3', number][] = [['jack', 284], ['jack', 298], ['c', 315], ['usb3', 335], ['usb3', 354]];
    ports(k, 'top', 'u', z, at, 0.05, true);
    k.disc('top', 368, z, 0.9, 0, 0.3, m.logo);
    const power: Pt[] = [[382, z - 6], [388, z - 13], [414, z - 13], [426, z + 3], [422, z + 13], [388, z + 13], [382, z + 6]];
    k.plate('top', power, 0, 0.14, m.dark);
    k.plate('top', power.map(([x, y]): Pt => [402 + (x - 402) * 0.95, z + (y - z) * 0.95]), 0.14, 1, m.shell);
    const small = { turn: Math.PI, color: o.white || o.colour === 'Matcha Green' ? '#2a2c30' : '#d9dbde' };
    k.text('top', 'R', 270, z + 10.4, 3, 0.05, small);
    for (const [t, x] of at) if (t !== 'jack') k.text('top', t === 'c' ? 'TYPE-C' : 'USB3.0', x, z + 10.4, 2, 0.05, small);
  },
  bottom(k) {
    const { m } = k;
    // The floor: three windows of slots between rails for fans, under one long filter that pulls out on the glass side.
    const vents = [0, 1, 2].map((i): Rect => [58 + i * 134, 119, 184 + i * 134, 245]);
    k.plate('bottom', [BACK + 0.6, 0.6, FRONT, W - 0.6], -1.6, 0, m.inner, [...vents.map((r): Hole => ({ r, rad: 3 })), ...[110, 103, 254, 261].flatMap((v, c) => Array.from({ length: 10 }, (_, i): Hole => pill([58 + i * 40 + (c % 2 ? 6 : 0), v - 2.2, 90 + i * 40 + (c % 2 ? 6 : 0), v + 2.2])))]);
    for (const r of vents) k.mesh('bottom', r, -0.8, { ...SLOTS, at: [r[0], r[1]] }, [], 3, m.inner);
    const f: Rect = [42.6, 98, 468, W - 6];
    const w = (f[2] - f[0]) / 6;
    k.plate('bottom', f, 0, 5, m.dark, Array.from({ length: 12 }, (_, i): Hole => ({ r: [f[0] + 3 + (i % 6) * w, i < 6 ? f[1] + 3 : 184, f[0] - 3 + ((i % 6) + 1) * w, i < 6 ? 180 : f[3] - 4], rad: 1.5 })), 2);
    k.mesh('bottom', [f[0] + 2, f[1] + 2, f[2] - 2, f[3] - 2], 2, FINE, [], 0, m.dark);
    k.loft('bottom', [[231.5, W - 9], [279, W - 9], [279, W - 0.6], [231.5, W - 0.6]], [[233, W - 7], [277.5, W - 7], [277.5, W - 0.6], [233, W - 0.6]], 0, 11, m.shell);
    // A skirt across each end, slanting back underneath, with a foot at each corner.
    const h = DESK - FLOOR;
    for (const [a, b, c] of [[[BACK + 0.4, 65.7], [BACK + 0.4, 28.6], [BACK + 0.4, 24.4]], [[445.8, FRONT], [482.6, FRONT], [486.7, FRONT]]] as [Pt, Pt, Pt][]) {
      k.loft('bottom', [[a[0], 0.6], [a[1], 0.6], [a[1], W - 0.6], [a[0], W - 0.6]], [[b[0], 0.6], [b[1], 0.6], [b[1], W - 0.6], [b[0], W - 0.6]], 0, 31, m.shell);
      for (const [z0, z1] of [[0.6, 46], [W - 46, W - 0.6]] as Pt[]) {
        k.loft('bottom', [[b[0], z0], [b[1], z0], [b[1], z1], [b[0], z1]], [[c[0], z0], [c[1], z0], [c[1], z1 - 4], [c[0], z1 - 4]], 31, h - 1.8, m.shell);
        k.plate('bottom', [(c[0] + c[1]) / 2 - 7.5, z0 + 10, (c[0] + c[1]) / 2 + 7.5, z1 - 10], h - 1.8, h, m.rubber, [], 2);
      }
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    // Glass round the corner; at the back edge a band hides the steel post, but for the E550.
    if (!o.open) pane(k, 'side', [BACK, 2.6, FRONT - 0.6, FLOOR], [model === 'E550' ? 0 : 17, 0], BANDS, o.colour ? m.shell : m.frit);
    const vents: Rect[] = [[31.8, 48.4, 164, 481], [348, 48.4, 480.4, 481]];
    k.plate('far', [D - FRONT, 2.6, D - BACK, FLOOR], -1.6, 0, m.shell, vents.map((r) => ({ r })));
    for (const r of vents) {
      k.mesh('far', r, -0.8, { ...SLOTS, at: [r[0], r[1]] });
      k.plate('far', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], -6, -2, m.dark, [0, 1, 2].map((i): Hole => ({ r: [r[0], r[1] + i * 145.4, r[2], r[1] + 141 + i * 145.4], rad: 2 })), 2);
      k.mesh('far', r, -4, FINE, [], 0, m.dark);
    }
    // The steel behind the glass: a box round the roof, its catches, and a rail along the foot.
    const d = -7;
    k.plate('side', [18, 3, 490, 39.4], d - 1.4, d, m.inner, [{ r: [82.6, 26, 89, 34], rad: 3 }, { r: [422, 26, 428.6, 34], rad: 3 }]);
    k.plate('side', [18, 505, 490, FLOOR - 1], d - 1.4, d, m.inner);
    for (const x of [65.8, 255.4, 445.4]) {
      k.plate('side', [x - 11, 27, x + 11, 32.8], d, d + 1.6, m.dark, [], 1);
      k.plate('side', [x - 4, 26, x + 4, 33.8], d + 1.6, d + 2.4, m.shell, [], 1.6);
    }
    for (const [x0, x1] of [[4.6, 17.6], [490.4, 505]] as Pt[]) for (const [y0, y1] of [[3, 39.4], [484, FLOOR - 1]] as Pt[]) {
      k.box('side', [x0, y0, x1, y1], d - 1.4, d, m.inner);
      for (const y of [y0 + 8, y1 - 8]) screw(k, 'side', (x0 + x1) / 2, y, d);
    }
    if (model !== 'E550') {
      k.box('side', [BACK + 1, 39.4, 17.6, 484], d - 1.4, d, m.inner);
      k.box('back', [W - 34, 39.4, W - 5, 505], -BACK - 1.4, -BACK, m.shell);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The back: a vented panel (glass on the E550), the grip in the roof's edge, a grommet for cables, the power supply's opening.
    const seam = model === 'E550' ? 110 : 111;
    const grip: Rect = [20.6, 8, 79, 34];
    const psu: Pt[] = [[22, 378], [30, 374.6], [88, 374.6], [95, 378], [95, 392], [90, 395], [90, 401], [95, 405], [95, 505], [84, 505], [82, 512], [75, 512], [72, 507], [34, 507], [32, 512], [22, 512]];
    k.plate('back', [0.6, 2.6, seam - 0.4, FLOOR + 1.4], -BACK - 1.6, -BACK, m.shell, [{ r: grip, rad: 3 }, { pts: psu }, { r: [20.6, 302, 78, 336], rad: 4 }]);
    k.box('back', [grip[0] - 2, grip[1] - 2, grip[2] + 2, grip[3] + 2], -30, -28.6, m.dark);
    if (model === 'E550') {
      pane(k, 'back', [seam + 0.4, 2.6, W - 0.6, FLOOR + 1], [0, 0], [44, 481], o.colour ? m.shell : m.frit);
      k.box('back', [seam, 3, W - 6, 39.4], -9.4, -8, m.inner);
      k.box('back', [seam, 505, W - 6, FLOOR], -9.4, -8, m.inner);
    } else {
      const r: Rect = [130, 50, 252, 482];
      const p: Rect = [112, 24, 255.6, 503];
      k.plate('back', [seam + 0.4, 2.6, W - 0.6, FLOOR + 1.4], -BACK - 1.6, -BACK, m.shell, [{ r }]);
      k.mesh('back', r, -BACK - 0.8, { ...SLOTS, at: [r[0], r[1]] });
      k.mesh('back', [r[0] - 4, r[1] - 4, 255, r[3] + 4], -BACK - 5, FINE, [], 0, m.dark);
      line(k, 'back', box(p), -BACK, 1);
      k.box('back', [175, 25, 192, 30], -BACK, -BACK + 0.8, m.shell);
      for (const [z, y] of [[11, 18.6], [85.6, 87], [85.6, 216], [85.6, 345], [260, 18.6], [246, 514.4], [120, 514.4], [104, 380]] as Pt[]) screw(k, 'back', z, y, -BACK);
    }
    // A grommet with a slit from each corner, in the inside's colour, and slits in pairs for cable ties.
    const g: Rect = [17.6, 299, 81, 339];
    const rub = o.white || (o.colour === 'Hydrangea Blue') ? m.inner : m.rubber;
    k.plate('back', g, -BACK, -BACK + 1.8, rub, [{ r: [25.6, 306, 73, 332], rad: 3 }], 6);
    k.box('back', [24, 304, 75, 334], -BACK - 0.6, -BACK + 0.4, rub);
    for (const a of [-1, 1]) for (const b of [-1, 1]) line(k, 'back', [[49.3 + a * 21, 319 + b * 11], [49.3 + a * 13, 319]], -BACK + 0.4, 0.8, false);
    line(k, 'back', [[36.3, 319], [62.3, 319]], -BACK + 0.4, 0.8, false);
    for (const y of [55, 202, 349]) for (const z of [93, 98]) k.box('back', [z - 0.8, y - 10, z + 0.8, y + 10], -BACK, -BACK + 0.1, m.dark);
    for (const z of [1, W - 6.4]) if (z < 9 || model !== 'E550') k.box('back', [z, 44, z + 5.4, 109], -BACK, -BACK + 0.1, m.dark);
    const ink = o.white || o.colour === 'Matcha Green' ? '#9da0a5' : '#c9ccd1';
    k.text('back', 'CTE Form Factor', 50, 46.6, 6.2, -BACK + 0.05, { weight: 500, spacing: 0, color: ink });
    k.text('back', 'Designed by Thermaltake', 50, 54, 3.3, -BACK + 0.05, { weight: 500, spacing: 0.06, color: ink });
    // The steel roof: an opening for two fans, two for cables; and the hood over the card's slots.
    k.plate('top', [8, 4, 504, W - 8], -39.4 - 1.4, -39.4, m.inner, [{ r: [214, FAN_T - 60, 458, FAN_T + 60], rad: 6 }, { r: [30, 18, 100, 70], rad: 6 }, { r: [240, 14, 440, 60], rad: 6 }, { r: [40, 110, 190, 240], rad: 6 }]);
    k.plate('side', [42.6, 40.8, 187.8, 69.2], 226 - W, 227.4 - W, m.inner);
    k.box('back', [TRAY, 40.8, 226, 69.2], -44, -42.6, m.inner);
    k.box('front', [W - 226, 40.8, W - TRAY, 69.2], 187 - D, 188.4 - D, m.inner);
    for (const x of [49.4, 180.4]) screw(k, 'side', x, 47.4, 227.4 - W);
    for (let i = 0; i < 7; i++) k.disc('side', 63.6 + i * 20.32, 64, 4, 227.4 - W, 233 - W, m.dark, 3.8);
    const t = (x0: number, y0: number, x1: number, y1: number): Rect => [y0, D - x1, y1, D - x0];
    // The box over the power supply: a ledge along its top, and two rows of holes and hooks for drives in a pressed field.
    const f = BOX - TRAY;
    const hooks = [74.4, 114.4, 146, 244.3, 284.3, 316];
    k.plate('tray', t(18, 355, STEP, 505), f - 1.4, f, m.inner, [
      ...hooks.flatMap((x): Hole[] => [{ c: [387.8, D - x], rad: 1.7 }, { c: [448.8, D - x], rad: 1.7 }, { r: t(x - 4, 411, x + 4, 421), rad: 1.4 }]),
      { r: t(170, 493, 200, 504), rad: 2 },
      { r: t(293, 493, 323, 504), rad: 2 },
    ]);
    line(k, 'tray', box(t(36, 367, 324.6, 465.4)), f, 1.4);
    k.box('top', [18, TRAY, STEP, BOX], -356.4, -355, m.inner);
    // The step down to the sunken wall, with openings for cables in it.
    const gaps: Pt[] = model === 'E600' ? [[88, 124], [183, 209], [289, 315]] : [[109, 157.6], [184, 231], [242, 291]];
    const ties = (v: number, u: number, d: number, face: 'front' | 'tray') => {
      for (const s of [-3, 3]) k.box(face, face === 'front' ? [u + s - 0.9, v - 10, u + s + 0.9, v + 10] : [v + s - 0.9, u - 10, v + s + 0.9, u + 10], d, d + 0.1, m.dark);
    };
    k.plate('front', [W - TRAY, 40.8, W - SUNK, 355], STEP - 1.4 - D, STEP - D, m.inner, gaps.map(([a, b]) => ({ r: [W - 87, a, W - 61, b], rad: 3 })));
    k.plate('front', [W - BOX, 355, W - SUNK, 505], STEP - 1.4 - D, STEP - D, m.inner, [{ r: [W - 87, 462, W - 61, 480], rad: 2 }]);
    for (const v of [378, 445]) ties(v, W - 80, STEP - D, 'front');
    // That wall: three windows, their edge notched where a 140 mm fan's screws go, between columns of slots.
    const s = SUNK - TRAY;
    const X = (u: number) => (u - 137) * 0.3128;
    const Y = (v: number) => (v - 90) * 0.3127;
    const at = (pts: Pt[]): Hole => ({ pts: pts.map(([u, v]): Pt => [Y(v), D - X(u)]).reverse() });
    const long = Array.from({ length: 12 }, (_, i): Pt => [322 + i * 111.9, Math.min(418 + i * 111.9, 1648)]);
    const half: Pt[] = [[322, 402], ...Array.from({ length: 9 }, (_, i): Pt => [418 + i * 127.9, 530 + i * 127.9]), [1569, 1648]];
    const col = (u: number, rows: Pt[]) => rows.map(([a, b]) => pill(t(X(u) - 2.5, Y(a), X(u) + 2.5, Y(b))));
    k.plate('tray', t(STEP, 40.8, 506, 505), s - 1.4, s, m.inner, [
      ...col(1302, long),
      ...col(1334, half),
      ...col(1638, [[322, 376], [669, 755], [1052, 1138], [1439, 1474]]),
      ...col(1670, half),
      ...col(1702, long),
      at([[1359, 322], [1612, 322], [1612, 378], [1645, 412], [1645, 630], [1612, 664], [1612, 698], [1359, 698]]),
      at([[1359, 726], [1612, 726], [1612, 758], [1645, 792], [1645, 1018], [1612, 1050], [1612, 1082], [1359, 1082]]),
      at([[1359, 1109], [1612, 1109], [1612, 1140], [1645, 1174], [1645, 1400], [1612, 1434], [1612, 1480], [1645, 1514], [1645, 1651], [1359, 1651]]),
      { r: t(461, 48.8, 492, 63.4), rad: 3 },
    ]);
    for (const x of [369, 441]) for (const y of [56, 501]) ties(y, D - x, s, 'tray');
    if (model === 'E600') {
      // What the fans hang on behind the mesh front; with the glass one it is left off, as in the maker's pictures.
      k.plate('front', [W - FAN_F - 80, 46, W - FAN_F + 80, 485], 500 - D, 501.4 - D, m.inner, [...rails(W - FAN_F, 62, 10, [52.5, 62.2, 72]), ...[0, 1, 2].map((i): Hole => ({ r: [W - FAN_F - 45, 54 + i * 143, W - FAN_F + 45, 192 + i * 143], rad: 4 }))]);
      for (const u of [-80, 80]) k.box('front', [W - FAN_F + u - 0.7, 46, W - FAN_F + u + 0.7, 485], 472 - D, 501 - D, m.inner);
      for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    }
    for (const q of k.rails) if (q.zone !== 'front') q.cut = 1;
    // Behind the tray: the cage for a hard drive high up at the back, and the plate for two drives beside the processor.
    const out = 32 - TRAY;
    k.plate('tray', t(18, 41, 127, 187), out, out + 1.4, m.inner, [{ r: t(43.5, 64.6, 102.4, 162), rad: 4 }]);
    k.box('tray', t(125.6, 41, 127, 187), out, -2.2, m.inner);
    k.box('tray', t(18, 185.6, 127, 187), out, -2.2, m.inner);
    const plate: Rect = model === 'E600' ? t(152.8, 99, 324, 198) : t(189, 91, 284.4, 276.4);
    k.plate('tray', plate, -7, -5.6, m.inner, [], 1);
    const pegs: Pt[] = model === 'E600' ? [[314.9, 108.7], [181.2, 108.7], [314.9, 185.4], [181.2, 185.4], [253, 108.7], [243, 108.7], [253, 185.4], [243, 185.4]] : [[275, 100], [198.5, 100], [275, 162], [198.5, 162], [275, 172], [198.5, 172], [259, 172], [214.5, 172], [275, 205.4], [198.5, 205.4], [275, 267], [259, 267], [214.5, 267], [198.5, 267]];
    for (const [x, y] of pegs) for (const [d0, d1] of [[-7.8, -7], [-5.6, -5.4]] as Pt[]) k.disc('tray', y, D - x, 2.6, d0, d1, m.dark, 2.2);
  },
});

/** The coloured ones have an inside of another colour. */
const inks = (s: CaseStyle, colours: Record<string, string>): CaseStyle => ({ ...s, versions: Object.fromEntries(Object.entries(colours).map(([name, inner]) => [name, { ...s, inner }])) });
export const CTE_E600: CaseStyle = inks(cte('E600'), { 'Hydrangea Blue': '#e9eaed' });
export const CTE_E660: CaseStyle = inks(cte('E660'), { 'Hydrangea Blue': '#e9eaed' });
export const CTE_E550: CaseStyle = inks(cte('E550'), { 'Matcha Green': '#2c2d31', 'Gravel Sand': '#a8482e' });
