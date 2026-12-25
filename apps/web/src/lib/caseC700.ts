/**
 * Thermaltake's CTE C700 Air and C700 TG ARGB: the CTE C750's shell on a shorter case, with two cages for drives behind
 * the motherboard. Read off the scaled drawings in the manual, and the back and the glass version's front off
 * Thermaltake's pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the
 * back, down from the top].
 */
import { bracket, shell, type Shell } from './caseC750';
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const C700: Shell = {
  D: 505.5,
  W: 327.6,
  LID: 35.2,
  FLOOR: 530,
  DESK: 566.5,
  BACK: 5.7,
  FRONT: 470.3,
  rear: [15, 14.8],
  nose: [5, 7.4],
  groove: [88.6, 422.8, 18.6, 17],
  grip: [488.5, 83, 482, 18],
  mesh: { p: [3.5, 8.7, 273, 555], cut: [53, 515], r: [26, 45.5, 250, 523], gap: [90, 192, 500], notch: [70, 251, 559.6] },
  glass: { a: [3, 9, 273, 558], b: [22.6, 36, 253, 530], r: [27, 50, 249, 516], g: [49, 16, 228, 546] },
  roof: { x: 38, z: 60, n: 17, rows: 27 },
  ports: { z: 26, reset: 312, at: [['jack', 325], ['jack', 338], ['c', 353], ['usb3', 371], ['usb3', 388]], led: 401, power: [[409, 20], [414, 14], [436, 14], [444, 30], [441, 38], [414, 38], [409, 32]] },
  filter: [56, 120, 420, 320],
  handle: [214, 263],
  skirt: 31.4,
  feet: [{ a: [6.3, 70.7], b: [6.6, 34], c: [7, 27.5], z: 70 }, { a: [405, 503.4], b: [441, 503.4], c: [449.6, 503.4], z: 70 }],
  panel: [17.5, 460],
  vents: [[115.5, 143.5, 284.5, 287], [296.9, 364, 467.1, 506]],
};
const { D, W, LID, FLOOR, BACK } = C700;
/** The motherboard tray, from the far side; and the middle of the fans at the front and at the back. */
const TRAY = 107;
const [FAN_F, FAN_B] = [190, 215];

const SLOTS: Pattern = { k: 'pill', p: 18.1, q: 22.9, open: 0.7 };
const HEX: Pattern = { k: 'hex', p: 9, open: 0.6 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

export const C700_TRAY: TrayDetails = {
  open: [
    { r: [450.7, 280.2, 484.0, 409.2], rad: 9, rim: 6, slit: 'chevron' },
    { r: [450.7, 132.1, 484.0, 261.4], rad: 9, rim: 6, slit: 'chevron' },
    { r: [120.5, 84.3, 249.6, 106.5], rad: 9, rim: 6, slit: 'chevron' },
    { r: [268.7, 84.3, 397.6, 106.5], rad: 9, rim: 6, slit: 'chevron' },
    { r: [378.6, 144.9, 412.7, 264.6], rad: 9, rim: 6, slit: 'chevron' },
    { r: [378.6, 284.5, 412.7, 403.9], rad: 9, rim: 6, slit: 'chevron' },
    { r: [54.7, 350.9, 76.9, 414.5], rad: 6 },
    { r: [54.7, 142.6, 76.9, 208.9], rad: 6 },
    { r: [143, 130.5, 292, 276.5], rad: 5 },
    { r: [477, 89.5, 511, 99.5], rad: 5 },
  ],
  cuts: [{ r: [364.8, 394.7, 369.1, 407.1], rad: 2 }, { r: [418.6, 394.7, 422.9, 407.1], rad: 2 }, { r: [364.8, 374.4, 369.1, 386.8], rad: 2 }, { r: [418.6, 374.4, 422.9, 386.8], rad: 2 }, { r: [364.8, 354.1, 369.1, 366.4], rad: 2 }, { r: [418.6, 354.1, 422.9, 366.4], rad: 2 }, { r: [364.8, 333.8, 369.1, 346.1], rad: 2 }, { r: [418.6, 333.8, 422.9, 346.1], rad: 2 }, { r: [364.8, 313.5, 369.1, 325.8], rad: 2 }, { r: [418.6, 313.5, 422.9, 325.8], rad: 2 }, { r: [364.8, 293.2, 369.1, 305.5], rad: 2 }, { r: [418.6, 293.2, 422.9, 305.5], rad: 2 }, { r: [364.8, 272.9, 369.1, 285.2], rad: 2 }, { r: [418.6, 272.9, 422.9, 285.2], rad: 2 }, { r: [500.0, 177.0, 512.3, 222.6], rad: 6 }],
  tiesV: [[419.8, 253.5, 20], [442.0, 253.5, 20], [419.8, 184.4, 20], [442.0, 184.4, 20], [121.6, 310.4, 20], [323.7, 296.3, 20]],
  tiesU: [[116.2, 124.3, 20], [164.2, 284.6, 20], [164.2, 312.5, 20], [292.8, 284.6, 20], [292.8, 312.5, 20]],
  taps: [[85.9, 440.4], [202.0, 440.4], [217.8, 440.4], [333.9, 440.4], [432.5, 413.8], [432.5, 284.2], [432.5, 126.8], [97.5, 122.1], [97.5, 276.9], [97.5, 292.6], [311.5, 287.1]],
};

const c700 = (tg: boolean): CaseStyle => ({
  front1: C700.DESK,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    ventOpen: 1,
    mat: 'inner',
    coverMat: 'inner',
    // The shelf the ports and the slots are in, as the motherboard reads [from the far side, from the front].
    outline: [[TRAY, 114], [160, 114], [160, 277.6], [255, 277.6], [255, 430], [TRAY, 430]],
  },
  tray: { outline: [[50.4, D - 443], [515, D - 443], [515, D - 28], [50.4, D - 28]] },
  ...shell(C700, tg),
  inside(k, _L, o) {
    const { m } = k;
    // The steel back: a panel that lifts out over the fans, a grommet for cables, and the power supply's opening.
    const [z0, z1] = [109, 318];
    const r: Rect = [132, 65.5, 301, 500];
    const gr: Rect = [36, 218, 76, 318];
    const psu: Pt[] = [[27, 357], [97, 357], [97, 371], [92, 374], [92, 380], [97, 384], [97, 493], [88, 497], [88, 506], [80, 506], [80, 500], [38, 500], [34, 506], [27, 498], [22, 490], [22, 366]];
    k.plate('back', [0.8, LID, z0 - 0.4, FLOOR], -BACK - 1.6, -BACK, m.shell, [{ r: gr, rad: 6 }, { pts: psu }]);
    k.box('back', [z1 + 0.4, LID, W - 0.8, FLOOR], -BACK - 1.6, -BACK, m.shell);
    k.plate('back', [z0, LID + 0.6, z1, FLOOR], -BACK - 1.6, -BACK + 0.2, m.shell, [{ r }]);
    k.mesh('back', r, -BACK - 0.6, { ...SLOTS, at: [r[0], r[1]] });
    k.mesh('back', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], -BACK - 6, FINE, [], 0, m.dark);
    k.box('back', [r[0] - 6, 278, r[2] + 6, 286], -BACK - 7, -BACK - 5, m.inner);
    k.plate('back', [gr[0] - 1.6, gr[1] - 1.6, gr[2] + 1.6, gr[3] + 1.6], -BACK, -BACK + 1.6, m.dark, [], 6);
    k.plate('back', [gr[0] + 5, gr[1] + 5, gr[2] - 5, gr[3] - 5], -BACK + 1.6, -BACK + 1.7, m.rubber, [], 3);
    // Its slit runs down the middle, with arms reaching out to the edges.
    const [mu, mv] = [(gr[0] + gr[2]) / 2, (gr[1] + gr[3]) / 2];
    line(k, 'back', [[mu, gr[1] + 14], [mu, gr[3] - 14]], -BACK + 1.7, 0.8, false);
    for (const v of [-36, -12, 12, 36]) line(k, 'back', [[mu - 14, mv + v - 8], [mu, mv + v], [mu + 14, mv + v - 8]], -BACK + 1.7, 0.8, false);
    for (const [z, y] of [[19, 358.6], [19, 497.8], [102.4, 43], [98, 337.6], [102.4, 520]] as Pt[]) k.disc('back', z, y, 2.2, -BACK, -BACK + 0.1, m.dark);
    const ink = o.white ? '#9da0a5' : '#c9ccd1';
    k.text('back', 'CTE Form Factor', 55.6, 71.4, 6.4, -BACK + 0.05, { weight: 500, spacing: 0, color: ink });
    k.text('back', 'Designed by Thermaltake', 55.6, 80, 3.4, -BACK + 0.05, { weight: 500, spacing: 0.06, color: ink });
    // What the fans hang on at both ends.
    bracket(k, 'front', 444 - D, FAN_F, W);
    bracket(k, 'back', -43, FAN_B, W);
    // The steel roof under the lid: an opening for each fan, a vent in front, behind and beside them, two openings for cables.
    k.plate('top', [18.5, 4, 459, W - 4], -LID - 1.6, -LID, m.inner, [{ r: [100, 118, 230, 248], rad: 24 }, { r: [260, 118, 390, 248], rad: 24 }, { r: [94, 30, 160, 78], rad: 8 }, { r: [290, 30, 360, 78], rad: 8 }, { r: [36, 120, 82, 300], rad: 3 }, { r: [410, 120, 446, 300], rad: 3 }, { r: [100, 264, 390, 302], rad: 3 }]);
    for (const v of [[36, 120, 82, 300], [410, 120, 446, 300], [100, 264, 390, 302]] as Rect[]) k.mesh('top', v, -LID - 0.8, HEX, [], 3, m.inner);
    // The lip the card's covers are screwed to.
    k.plate('side', [83, 93.6, 229, 108.6], 255 - W, 256.4 - W, m.inner);
    for (let i = 0; i < 7; i++) k.disc('side', 103 + i * 20.32, 102.5, 4, 256.4 - W, 262 - W, m.dark, 3.8);
    k.box('back', [TRAY, 50.4, TRAY + 24, 108.6], -391.4, -390, m.inner);
    k.box('side', [229, 93.6, 390, 108], TRAY + 22 - W, TRAY + 23.4 - W, m.inner);
    const t = (x0: number, y0: number, x1: number, y1: number): Rect => [y0, D - x1, y1, D - x0];
    // Behind the tray: a bracket for a fan at the far panel, its lower end screwed to the tray.
    const d = 38 - TRAY;
    const rows: Pt[] = [[130, 164], [167, 193], [197, 223], [227, 253], [257, 296]];
    k.plate('tray', t(222, 110, 372, 321), d, d + 1.4, m.inner, [{ r: t(255, 128, 338, 303), rad: 3 }, ...[234.4, 244.6, 349.6, 359.8].flatMap((x) => rows.map(([a, b]): Hole => pill(t(x - 2, a, x + 2, b))))]);
    k.box('tray', t(222, 319.6, 372, 321), d, -3, m.inner);
    k.box('tray', t(222, 110, 372, 111.4), d, -3, m.inner);
    k.plate('tray', t(222, 320, 372, 340), -4.4, -3, m.inner, [], 4);
    screw(k, 'tray', 329.6, D - 298, -4.4);
    // Two cages for drives, one over the other, each with a window.
    for (const y of [79, 211]) {
      const out = -31;
      k.plate('tray', t(65, y + 20, 169, y + 109), out, out + 1.4, m.inner, [{ r: t(77, y + 34, 153, y + 95), rad: 11 }], 2);
      for (const v of [y + 12, y + 116]) k.box('tray', t(53, v, 181, v + 1.4), out, -3, m.inner);
      for (const [a, b] of [[y, y + 12], [y + 117, y + 129]] as Pt[]) k.plate('tray', t(53, a, 181, b), -4.4, -3, m.inner, [], 3);
      for (const v of [y + 24, y + 105]) for (const x of [70.5, 116.5, 163]) k.disc('tray', v, D - x, 1.9, out - 0.1, out, m.dark);
    }
    // The metal lip the power supply rests on, and the sockets for the glass in the posts.
    k.box('tray', t(4, 505, 206, 506.6), 14 - TRAY, -3, m.inner);
    for (const x of [22.8, 454]) {
      k.plate('side', [x - 3.8, 77.5, x + 3.8, 102], -9.8, -8, m.dark, [], 2);
      k.box('side', [x - 2.4, 84, x + 2.4, 95.6], -8, -7.8, m.shell);
    }
  },
});

export const C700_AIR: CaseStyle = c700(false);
export const C700_TG: CaseStyle = c700(true);
