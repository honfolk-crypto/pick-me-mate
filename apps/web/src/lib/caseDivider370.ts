/**
 * Thermaltake's Divider 370 TG ARGB: the mid tower of the Divider line. A slanted line cuts its front and its glass side, mesh
 * and glass above it, plain and slotted steel below. The outline, the slants, the side's slanted slots, the far side's vent and
 * the tray from both sides are read off the scaled drawings in the manual, the back, the mesh and the colours off
 * Thermaltake's pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { FINE, slantFeet, slantFront, slantSide, type SlantSize } from './caseDivider170';
import { box, line } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, FLOOR] = [455, 220.3, 470];
/** Where the steel body ends and the front panel starts, and the front post's inside edge. */
const SEAM = 420.4;
const POST = 404.6;
/** The power supply's cover, and the middle of the front's fans. */
const COVER = 369;
const MID = 109;
const SIZE: SlantSize = { D, W, FLOOR, SEAM, side: [337.4, 464], front: [174.4, 463] };
const HEX: Pattern = { k: 'hex', p: 6.6, open: 0.68 };

export const DIVIDER_370_TRAY: TrayDetails = {
  open: [{ r: [45.1, 72.1, 240.0, 212.9], rad: 8 }],
  cuts: [
    { r: [36.5, 29.3, 86.9, 51.4], rad: 4 },
    { r: [186.7, 29.3, 236.6, 51.4], rad: 4 },
    { r: [337.0, 29.3, 386.9, 51.4], rad: 4 },
    { r: [255.8, 112.0, 287.0, 187.4], rad: 6 },
    { r: [255.8, 242.2, 287.0, 317.7], rad: 6 },
    { r: [347.5, 201.9, 379.7, 218.2], rad: 4 },
    { r: [347.5, 338.8, 379.7, 355.2], rad: 4 },
  ],
  tiesU: [[225.7, 62.6, 18], [114.9, 62.6, 18], [200.8, 349.6, 18], [123.4, 349.6, 18], [46.1, 349.6, 18]],
  tiesV: [[391.4, 70.0, 18], [331.6, 70.0, 18], [271.2, 70.0, 18], [31.8, 70.0, 18], [331.6, 208.5, 18], [271.2, 208.5, 18], [391.4, 208.5, 18], [31.8, 200.5, 18], [391.4, 346.9, 18], [331.6, 346.9, 18], [271.2, 346.9, 18]],
  taps: [[340.6, 63.7], [255.3, 63.7], [255.3, 221.2], [255.3, 346.4], [340.6, 221.2], [340.6, 351.2], [222.5, 237.7], [222.5, 254.6], [222.5, 284.9], [215.6, 298.7]],
  screws: [[298.8, 96.6], [298.8, 322.5]],
  press: [[[25.4, 228.8], [111.8, 228.8], [116.6, 219.2], [241.4, 219.2], [244.3, 222.0], [244.3, 334.5], [241.4, 337.4], [25.4, 337.4], [23.0, 334.5], [23.0, 274.4], [34.1, 272.0], [34.1, 262.4], [23.0, 260.0], [23.0, 231.6]], [177.1, 257.6, 188.6, 297.0]],
};

/** The slanted slots in the side's steel: rows along the slant, every other one shifted half a slot. */
const SLOTS: Hole[] = [];
{
  const [c, s] = [Math.cos(0.2917), Math.sin(0.2917)];
  for (let row = 0; row < 14; row++)
    for (let i = 0; i < 28; i++) {
      const at = 12.3 * (i + (row % 2 ? 0.5 : 0));
      const [x, y] = [27.4 + at * c, 361.4 + row * 6.85 + at * s];
      if (x > 338 || y > 456) continue;
      const cap = (n: number, from: number): Pt[] => [0, 60, 120, 180].map((a) => {
        const t = ((from + a) * Math.PI) / 180;
        return [x + n * c + 1.5 * Math.cos(t + 0.2917), y + n * s + 1.5 * Math.sin(t + 0.2917)];
      });
      SLOTS.push({ pts: [...cap(3.4, -90), ...cap(-3.4, 90)] });
    }
}
const style: CaseStyle = {
  front1: SEAM,
  trayEnd: POST,
  back: {
    slots: 7,
    slotW: 98,
    rotates: 1,
    mat: 'inner',
    coverMat: 'inner',
    covers: { k: 'hex', p: 5, open: 0.6 },
    vent: HEX,
    ventPts: [[103, 53.2], [190.4, 53.2], [190.4, 89.4], [207.8, 89.4], [207.8, 162], [190.4, 162], [190.4, 198.2], [103, 198.2], [103, 162], [86, 162], [86, 89.4], [103, 89.4]],
    areas: [{ r: [158.8, 212, 202.4, 359], p: HEX }],
    screws: [],
    sunk: { d: 14.6, pts: [[30.6, 52.4], [82, 52.4], [82, 209.6], [142.6, 209.6], [142.6, 362], [30.6, 362]] },
    cuts: ([[90.2, 56, 96.2, 80.4], [195.6, 56, 201.6, 80.4], [90.2, 167.4, 96.2, 196], [195.6, 167.4, 201.6, 196]] as Rect[]).map(pill),
    outline: [[12, 10], [W - 12, 10], [W - 12, FLOOR - 4], [12, FLOOR - 4]],
  },
  tray: { bottom: COVER, areas: [{ r: [295.8, 90.4, 401.6, 195.6], p: HEX }, { r: [295.8, 224.6, 401.6, 329.6], p: HEX }] },
  shroud: { edge: 4, top: [{ r: [30, 46, 340, W - 22], rad: 3 }, { r: [354, 46, 396, W - 18], rad: 3 }], side: [{ r: [18, 385.4, 138.4, 451], rad: 6 }] },
  front(k, _L, o) {
    const { m } = k;
    slantFront(k, SIZE, !!o.white);
    // The steel the fans are screwed to from inside the panel.
    const c = W - MID;
    k.plate('front', [2, 8, W - 2, FLOOR - 8], 443 - D, 444.2 - D, m.inner, [
      { r: [c - 46, 24, c + 46, 448], rad: 4 },
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 7 }, (_, i) => pill([c + a - 2.2, 24 + i * 61, c + a + 2.2, 76 + i * 61]))),
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid with a long filter of fine mesh let into it, and the front panel's own top.
    const r: Rect = [22, 57, 404, 204];
    k.plate('top', [0.4, 0.4, SEAM - 0.2, W - 0.4], -1.6, 0, m.shell, [{ r, rad: 6 }], 0.6);
    k.mesh('top', r, -0.8, { ...FINE, open: 0.42 }, [], 6, o.white ? m.shell : m.dark);
    k.box('top', [SEAM + 0.3, 0.4, D - 0.2, W - 0.4], -5, 0, m.shell);
    // Along the far side: a square button for the lights, two USB sockets, sound, two lights, reset and power.
    const z = 22;
    ports(k, 'top', 'u', z, [['usb3', 264], ['usb3', 288], ['jack', 307], ['jack', 321]], 0.05);
    for (const x of [338, 342.4]) k.disc('top', x, z, 0.8, 0, 0.1, m.logo);
    for (const [x, s] of [[209, 4], [357, 4.4], [376, 6]] as Pt[]) (k.plate('top', [x - s, z - s, x + s, z + s], 0, 0.12, m.dark, [], 1), k.plate('top', [x - s + 0.6, z - s + 0.6, x + s - 0.6, z + s - 0.6], 0.12, 0.8, m.trim, [], 1));
    // The steel roof under it: hex holes between rails for three fans.
    const c = 130;
    const win = [0, 1, 2].map((i): Rect => [26 + i * 126, c - 42, 144 + i * 126, c + 42]);
    k.plate('top', [2, 3, SEAM - 2, W - 3], -9.6, -8.4, m.inner, [
      ...win.map((q): Hole => ({ r: q, rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([28 + i * 74, c + a - 2.2, 92 + i * 74, c + a + 2.2]))),
    ]);
    for (const q of win) k.mesh('top', q, -9, HEX, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // The floor: hex holes under the power supply behind a filter that slides out, and holes for the drive cage's screws.
    const v: Rect = [40, 44, 188, 176];
    k.plate('bottom', [0.8, 0.8, D - 0.6, W - 0.8], d - 1.6, d, m.shell, [
      { r: v, rad: 3 },
      ...[266, 374].flatMap((x) => [40, 86].map((z): Hole => ({ c: [x, z], rad: 1.8 }))),
      pill([288, 60, 292, 84]), pill([350, 60, 354, 84]),
    ]);
    k.mesh('bottom', v, d - 0.8, HEX, [], 3, m.shell);
    k.plate('bottom', [36, 40, 192, 180], d + 0.3, d + 3.6, m.dark, [{ r: [41, 45, 187, 175], rad: 2 }], 3);
    k.mesh('bottom', [40, 44, 188, 176], d + 2, FINE, [], 0, m.dark);
    slantFeet(k, SIZE, d);
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      // The slots themselves are cut out of a sheet set in the field.
      const field: Pt[] = [[19, 352], [36, 352], [346, 445], [346, 460], [19, 460]];
      slantSide(k, SIZE, field);
      k.plate('side', field, -1.6, 0, m.shell, SLOTS);
    }
    // The far side: steel, with a tall field of holes beside the side fans.
    const v: Rect = [65.8, 96, 159.6, 373.6];
    k.plate('far', [D - SEAM + 0.4, 6, D - 0.6, 464], -1.6, 0, m.shell, [{ r: v, rad: 4 }]);
    k.mesh('far', v, -0.9, { k: 'hex', p: 11.6 / 2, open: 0.62 }, [], 4, m.shell);
    k.mesh('far', [v[0] + 4, v[1] + 4, v[2] - 4, v[3] - 4], -2.6, FINE, [], 0, m.dark);
    line(k, 'far', box([v[0] - 1.4, v[1] - 1.4, v[2] + 1.4, v[3] + 1.4]), 0, 0.8);
    // The steel round the glass side's opening: rails in the case's colour, posts painted like the inside, and rows of small holes.
    const e = -5.2;
    k.plate('side', [2, 6, SEAM - 1, FLOOR - 6], e - 1.2, e, m.inner, [
      { pts: [[16, 16.8], [POST, 16.8], [POST, 453], [16, 453], [16, 362], [10, 356], [10, 217], [16, 210]] },
      ...[50.4, 58.4, 65.6, 73, 80.6, 405.6, 413.4, 420.6, 428, 435.6].map((y): Hole => ({ c: [8.2, y], rad: 1.6 })),
    ]);
    for (const [a, b] of [[6, 16.8], [453, 464]] as Pt[]) k.box('side', [4, a, 416, b], e, e + 0.9, m.shell);
    for (const x of [11, 409.4]) for (const y of [11, 459.4]) (k.plate('side', [x - 6, y - 6, x + 6, y + 6], e, e + 1.2, m.shell, [], 2), screw(k, 'side', x, y, e + 1.2));
    for (const y of [70, 400.4]) k.disc('side', 410, y, 2.6, e, e + 3.4, m.dark);
    for (const x of [2, POST]) k.box('far', [D - x - 13, 8, D - x, FLOOR - 8], -3.4, -2.4, m.inner);
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The top of the power supply's cover: small holes nearly all over.
    k.mesh('top', [30, 46, 340, W - 22], -COVER - 0.6, { k: 'round', p: 6, open: 0.5 }, [], 3, m.inner);
    // The long bar under the board that carries the cards' bracket.
    k.plate('tray', [17, 349.4, 191, 361], 0, 3, m.inner, [], 1);
    for (const x of [22.6, 40.6]) screw(k, 'tray', x, 355.4, 3);
    // Behind the tray: two plates for 2.5 inch drives.
    for (const x of [29.8, 108]) {
      k.plate('tray', [x, 232.4, x + 72.4, 329.4], -7, -5.8, m.inner, [{ r: [x + 9, 240, x + 63.4, 322], rad: 4 }, ...[4.8, 67.6].flatMap((a) => [242.4, 319.4].map((y): Hole => ({ c: [x + a, y], rad: 1.6 })))]);
      k.plate('tray', [x + 9, 240, x + 63.4, 322], -4.8, -3.8, m.inner, [], 4);
      for (const a of [20, 52]) for (const y of [249, 301]) k.disc('tray', x + a, y, 4.4, -7, -4.8, m.dark);
    }
    // The drive cage on the floor.
    for (const x of [258, 380]) k.plate('tray', [x, 426, x + 1.2, FLOOR - 4], 6 - zt, 108 - zt, m.inner);
    k.plate('top', [258, 6, 381, 108], -426.6, -425.4, m.inner, [0, 1, 2].map((i): Hole => pill([269, 22 + i * 28, 370, 30 + i * 28])));
    // The back: the side panels' folded edges with their grips and thumbscrews, pressed lines, and screws.
    for (const z of [0.6, W - 12.4]) k.box('back', [z, 5, z + 11.8, FLOOR - 5], 0, 0.9, m.shell);
    k.box('back', [0.6, 0.4, W - 0.6, 10.4], 0, 0.9, m.shell);
    k.box('back', [0.6, FLOOR - 5, W - 0.6, FLOOR], 0, 0.9, m.shell);
    for (const [a, b] of [[4, 11.8], [W - 11.8, W - 4]] as Pt[]) k.plate('back', [a, 185.4, b, 281], 0.9, 6, m.shell, [], 2);
    for (const z of [8, W - 8]) for (const y of [48.8, 419.6]) (k.plate('back', [z - 4, y - 11, z + 4, y + 11], 0.9, 2, m.shell, [], 2), thumb(k, 'back', z, y, 10));
    line(k, 'back', box([156.4, 209, 204.6, 361.6]), 0, 1);
    line(k, 'back', box([33, 376, 189, 463]), 0, 1);
    for (const [z, y] of [[110, 5.6], [24, 56], [77, 46.6], [23.6, 203.8], [100, 204.6], [148.6, 212.4], [23.6, 351.6], [148.6, 359], [109.4, 369.8], [191, 370], [200.6, 380.4], [201, 451]] as Pt[]) screw(k, 'back', z, y, y < 9 ? 0.9 : 0);
    for (const [z, y] of [[41, 382], [180, 382], [41, 456.4], [180, 456.4]] as Pt[]) screw(k, 'back', z, y, 0);
  },
};
/** The white one is black inside and in the middle of its back. */
export const DIVIDER_370: CaseStyle = { ...style, versions: { Snow: { ...style, inner: '#2c2d31' } } };
