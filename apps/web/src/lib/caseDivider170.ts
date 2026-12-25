/**
 * Thermaltake's Divider 170 TG ARGB: a small tower cut across by a slanted line, glass above it and slotted steel below on
 * the side, mesh above and plain steel below on the front. The outline, both slants, the side's slots and the tray from both
 * sides are read off the scaled drawings in the manual, the back, the mesh and the colours off Thermaltake's pictures;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, FLOOR] = [396, 210, 405];
/** Where the steel body ends and the front panel starts, and the front post's inside edge. */
const SEAM = 360.6;
const POST = 346.6;
/** The power supply's cover, and the middle of the front's fans. */
const COVER = 306;
const MID = 103;
const FOOT = 398.6;

const HEX: Pattern = { k: 'hex', p: 7.6, open: 0.7 };
export const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** Upright slots in columns half a slot apart. */
const SLOTS: Pattern = { k: 'pill', p: 7, q: 8, open: 0.4 };

export const DIVIDER_170_TRAY: TrayDetails = {
  open: [{ r: [24.3, 71.5, 200.9, 218.6], rad: 13 }],
  cuts: [
    { r: [150.3, 21.2, 210.5, 43.7], rad: 4 },
    { r: [29.4, 21.2, 90.0, 43.7], rad: 4 },
    { r: [248.8, 131.3, 271.6, 192.4], rad: 4 },
    { r: [285.5, 131.3, 340.3, 192.4], rad: 4 },
    { r: [248.8, 222.5, 271.6, 282.8], rad: 4 },
    { r: [283.5, 18.5, 339.9, 33.2], rad: 4 },
  ],
  tiesU: [[221.3, 52.5, 18], [121.3, 52.5, 18], [184.3, 293.2, 18]],
  tiesV: [[17.8, 51.4, 18], [17.8, 193.1, 18], [17.8, 269.3, 18], [276.2, 107.4, 18], [225.6, 107.4, 18], [276.2, 208.2, 18], [225.6, 208.2, 18], [276.2, 288.6, 18], [225.6, 288.6, 18]],
  taps: [[343.8, 45.6], [282.0, 45.6], [343.8, 122.8], [282.0, 122.8], [343.8, 202.0], [282.0, 202.0], [343.8, 279.3], [282.0, 279.3], [198.6, 239.9], [198.6, 269.6], [168.0, 269.6]],
  screws: [[295.5, 107.8], [295.5, 208.2], [295.5, 288.6]],
  press: [[144.6, 238.7, 149.6, 276.5]],
};

/** Sizes the two Dividers share the drawing of: the body, the seam to the front panel, and where the slants start and end. */
export interface SlantSize {
  D: number; W: number; FLOOR: number; SEAM: number;
  /** The side's slant: how far down it starts at the back, and where it meets the foot. */
  side: [number, number];
  /** The front's slant: how far down it reaches on the far side, and its lower end on the glass side. */
  front: [number, number];
}
const SIZE: SlantSize = { D, W, FLOOR, SEAM, side: [119.4, 398.6], front: [119.4, 397.6] };

/** The front panel: mesh above the slant, one plain sheet below it, the maker's name in its corner. */
export function slantFront(k: CaseKit, { D, W, FLOOR, SEAM, front: [HIGH, LOW] }: SlantSize, white: boolean) {
  const { m } = k;
  const y = (u: number) => LOW - ((LOW - HIGH) * u) / W;
  const up: Pt[] = [[1.4, 6], [W - 1.4, 6], [W - 1.4, y(W - 1.4)], [1.4, y(1.4)]];
  k.plate('front', [[0.6, 5], [W - 0.6, 5], [W - 0.6, y(W)], [0.6, y(0)]], -3, -1, m.dark, [{ pts: [[4, 8], [W - 4, 8], [W - 4, y(W - 4) - 3], [4, y(4) - 5]] }]);
  k.mesh('front', up, -0.9, SLOTS, [], 0, m.dark);
  k.mesh('front', [8, 12, W - 8, FLOOR - 15], -7, FINE, [], 0, m.dark);
  k.plate('front', [[0.6, y(0)], [W - 0.6, y(W)], [W - 0.6, FLOOR - 5], [0.6, FLOOR - 5]], -1.8, 0, m.shell, [], 0);
  const n = FLOOR - 34;
  const ink = white ? '#1b1c1f' : '#e6e7ea';
  const name = k.paint(ink, { roughness: 0.4 });
  for (const u of [W - 40, W - 27.8]) (k.box('front', [u, n, u + 10.4, n + 3.2], 0.05, 0.3, name), k.box('front', [u + 3.6, n + 3.2, u + 7, n + 11], 0.05, 0.3, name));
  k.text('front', 'thermaltake', W - 28.6, n + 17.4, 4.2, 0.05, { weight: 500, spacing: 0, color: ink });
  // Its two sides and its foot.
  for (const f of ['side', 'far'] as const) {
    const x = (v: number) => (f === 'side' ? v : D - v);
    k.plate(f, [Math.min(x(SEAM + 0.4), x(D - 1)), 5, Math.max(x(SEAM + 0.4), x(D - 1)), FLOOR - 5], -6.4, -5, m.shell);
  }
  k.box('far', [1.2, 5, D - SEAM - 0.4, FLOOR - 5], -5, 0, m.shell);
  k.box('far', [0, 5, 3.2, HIGH], -4, 0.1, m.dark);
}

/** The glass side: one sheet of glass above the slant with its edge printed black, steel below it with a field of slots. */
export function slantSide(k: CaseKit, { D, SEAM, side: [HIGH, FOOT] }: SlantSize, field: Pt[]) {
  const { m } = k;
  const [end, right] = [D - 6, SEAM + 1.4];
  const lean = Math.cos(Math.atan((FOOT - HIGH) / SEAM));
  /** The slant, and a line `n` mm above it. */
  const y = (x: number, n = 0) => HIGH + ((FOOT - HIGH) * x) / SEAM - n / lean;
  const g: Pt[] = [[0.4, 6], [end, 6], [end, FOOT], [SEAM + 1, FOOT], [0.4, HIGH]];
  k.plate('side', g, -4, 0, m.glass);
  k.plate('side', g, -4.5, -4.1, m.frit, [{ pts: [[12, 22], [right, 22], [right, y(right, 26)], [12, y(12, 26)]] }]);
  k.plate('side', [[0.4, HIGH + 0.8], [SEAM - 0.6, FOOT], [0.4, FOOT]], -1.6, 0, m.shell, [{ pts: field }]);
  k.mesh('side', field, -3, FINE, [], 0, m.dark);
}

/** Four feet, wider at the top, with a rubber pad under each. */
export function slantFeet(k: CaseKit, { W, SEAM }: SlantSize, d: number) {
  const { m } = k;
  for (const far of [true, false]) for (const [a, b, c, e] of [[0.8, 80.2, 5.4, 67.4], [SEAM - 79.2, SEAM, SEAM - 64.6, SEAM - 14.6]] as const) {
    const z = (n: number) => (far ? n : W - n);
    k.loft('bottom', [[a, z(0.8)], [b, z(0.8)], [b, z(41)], [a, z(41)]], [[c, z(2)], [e, z(2)], [e, z(37.4)], [c, z(37.4)]], d, d + 18, m.shell);
    k.box('bottom', [c + 8, Math.min(z(7), z(28)), e - 8, Math.max(z(7), z(28))], d + 18, d + 21, m.rubber);
  }
}

const style: CaseStyle = {
  front1: SEAM,
  trayEnd: 349,
  back: {
    slots: 4,
    slotW: 92,
    mat: 'inner',
    coverMat: 'inner',
    covers: { k: 'round', p: 4.4, open: 0.5 },
    vent: HEX,
    ventPts: [[96, 53], [180, 53], [183, 56], [183, 188.6], [180, 191.6], [96, 191.6], [93, 188.6], [93, 56]],
    screws: [],
    cuts: [pill([83.4, 54, 89.4, 191]), pill([188, 54, 193.8, 191]), pill([172.6, 253, 189.4, 257]), ...([[60.4, 316.6, 64.4, 322], [172.6, 326.4, 176.6, 332], [34, 390.6, 38, 396], [172.6, 390.6, 176.6, 396]] as Rect[]).map(pill)],
    outline: [[12.6, 8], [W - 12.6, 8], [W - 12.6, FLOOR - 4], [12.6, FLOOR - 4]],
  },
  tray: { bottom: COVER },
  shroud: { edge: 4, top: [{ r: [20, 42, 290, W - 20], rad: 3 }, { r: [306, 44, 340, W - 16], rad: 3 }], side: [{ r: [19.4, 324.4, 140.6, 388], rad: 6 }] },
  front(k, _L, o) {
    const { m } = k;
    slantFront(k, SIZE, !!o.white);
    // The steel the fans are screwed to from inside the panel.
    const c = W - MID;
    k.plate('front', [2, 8, W - 2, FLOOR - 8], 379.2 - D, 380.4 - D, m.inner, [
      { r: [c - 46, 24, c + 46, 390], rad: 4 },
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 6 }, (_, i) => pill([c + a - 2.2, 26 + i * 61, c + a + 2.2, 78 + i * 61]))),
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid with a filter of fine mesh let into it, and the front panel's own top.
    const r: Rect = [20, 32, 304, 178];
    k.plate('top', [0.4, 0.4, SEAM - 0.2, W - 0.4], -1.6, 0, m.shell, [{ r, rad: 6 }], 0.6);
    k.mesh('top', r, -0.8, { ...FINE, open: 0.42 }, [], 6, o.white ? m.shell : m.dark);
    k.box('top', [SEAM + 0.3, 0.4, D - 0.2, W - 0.4], -5, 0, m.shell);
    // Across its front edge: three USB sockets, sound, two lights, and the round buttons for the lights and for power.
    const x = 335;
    ports(k, 'top', 'v', x, [['usb3', 18], ['usb3', 34], ['usb', 50], ['jack', 65.6], ['jack', 77]], 0.05, true);
    for (const z of [112, 118]) k.disc('top', x, z, 0.8, 0, 0.1, m.logo);
    k.disc('top', x, 147.4, 3.4, 0, 0.8, m.trim);
    k.ring('top', x, 147.4, 3, 0.3, 0.8, m.dark);
    k.disc('top', x, 172.4, 8.4, 0, 0.2, m.dark);
    k.disc('top', x, 172.4, 7.8, 0.2, 1, m.trim);
    // The steel roof under it: hex holes between rails for two fans.
    const c = 105;
    const win = [0, 1].map((i): Rect => [30 + i * 142, c - 42, 166 + i * 142, c + 42]);
    k.plate('top', [2, 3, SEAM - 2, W - 3], -9.6, -8.4, m.inner, [
      ...win.map((q): Hole => ({ r: q, rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 4 }, (_, i) => pill([32 + i * 70, c + a - 2.2, 92 + i * 70, c + a + 2.2]))),
    ]);
    for (const q of win) k.mesh('top', q, -9, HEX, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // The floor: a wide opening under the power supply behind a filter, and slots for the drive cage's screws.
    const v: Rect = [44, 44, 172, 166];
    k.plate('bottom', [0.8, 0.8, D - 0.6, W - 0.8], d - 1.6, d, m.shell, [
      { r: v, rad: 3 },
      ...[218, 324].flatMap((x) => [40, 86].map((z): Hole => ({ c: [x, z], rad: 1.8 }))),
      pill([236, 60, 240, 84]), pill([300, 60, 304, 84]),
    ]);
    k.mesh('bottom', v, d - 0.8, { k: 'pill', p: 9, q: 14, open: 0.4 }, [], 3, m.shell);
    k.plate('bottom', [40, 40, 176, 170], d + 0.3, d + 2.2, m.dark, [{ r: [45, 45, 171, 165], rad: 2 }], 3);
    k.mesh('bottom', [44, 44, 172, 166], d + 1.2, FINE, [], 0, m.dark);
    slantFeet(k, SIZE, d);
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      // Level slots between the slant and another line under it.
      const field: Pt[] = [[18.2, 146.4], [27.6, 146.4], [322, 377.6], [185, 377.6], [18.2, 247.4]];
      slantSide(k, SIZE, field);
      k.mesh('side', field, -0.8, { k: 'brick', p: 11.6, q: 8.9, open: 0.5 }, [], 0, m.shell);
    }
    // The far side is one plain sheet.
    k.box('far', [D - SEAM + 0.4, 6, D - 0.6, FOOT], -1.6, 0, m.shell);
    // The steel round the glass side's opening: an upper and a lower rail in the case's colour, posts painted like the inside, and screws.
    const e = -5.2;
    k.plate('side', [2, 6, SEAM - 1, FLOOR - 6], e - 1.2, e, m.inner, [{ r: [14.4, 17.4, POST, 388] }, ...[42.4, 62.4, 255, 275, 343.4, 363.2].map((v): Hole => ({ c: [7.7, v], rad: 1.8 }))]);
    for (const [a, b] of [[6, 17.4], [388, 399.6]] as Pt[]) k.box('side', [4.4, a, 357, b], e, e + 0.9, m.shell);
    for (const x of [9.4, 351]) for (const v of [11.8, 394]) screw(k, 'side', x, v, e + 0.9);
    screw(k, 'side', 333.2, 10.8, e + 0.9);
    for (const x of [10.6, 349.4]) for (const v of [25.4, 292.2, 380.2]) (k.disc('side', x, v, 3.6, e, e + 0.8, m.inner), screw(k, 'side', x, v, e + 0.8));
    for (const x of [2, POST]) k.box('far', [D - x - 12, 8, D - x, FLOOR - 8], -3.4, -2.4, m.inner);
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The top of the power supply's cover: small holes for two fans.
    k.mesh('top', [20, 42, 290, W - 20], -COVER - 0.6, { k: 'round', p: 6, open: 0.5 }, [], 3, m.inner);
    // Behind the tray: a plate for a 2.5 inch drive, on one thumbscrew.
    k.plate('tray', [[33, 228], [47, 222.4], [144, 222.4], [144, 294], [47, 294], [33, 278]], -7, -5.8, m.inner, [[56, 227], [133.4, 227], [56, 289.4], [133.4, 289.4]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.8 })));
    k.disc('tray', 38.6, 258.4, 3.4, -10, -7, m.dark);
    // The drive cage on the floor.
    for (const x of [209, 332]) k.plate('tray', [x, 361, x + 1.2, FLOOR - 4], 6 - zt, 108 - zt, m.inner);
    k.plate('top', [209, 6, 333, 108], -361.4, -360.2, m.inner, [0, 1, 2].map((i): Hole => pill([220, 22 + i * 28, 322, 30 + i * 28])));
    // The back: the side panels' folded edges with their grips and thumbscrews, the pressed lines, and the bar that holds the cards.
    for (const z of [0.6, W - 13]) k.box('back', [z, 5, z + 12.4, FLOOR - 7], 0, 0.9, m.shell);
    k.box('back', [0.6, 0.4, W - 0.6, 9.6], 0, 0.9, m.shell);
    k.box('back', [0.6, FLOOR - 7, W - 0.6, FLOOR], 0, 0.9, m.shell);
    for (const [a, b] of [[4.6, 13], [W - 13, W - 4.6]] as Pt[]) k.plate('back', [a, 152, b, 252.6], 0.9, 6.4, m.shell, [], 2);
    for (const z of [8.2, W - 8.2]) for (const y of [24.8, 378.6]) thumb(k, 'back', z, y, 9);
    line(k, 'back', [[29, 219], [29, 52], [79.6, 52], [79.6, 219]], 0, 1, false);
    line(k, 'back', box([91, 51, 185.6, 194.6]), 0, 1);
    line(k, 'back', [[82, 192], [82, 199], [190, 199], [193, 202], [190, 206.4], [133.4, 206.4], [132, 219], [29, 219]], 0, 1, false);
    line(k, 'back', [[158, 211.6], [192, 211.6], [192, 300], [158, 300]], 0, 1, false);
    line(k, 'back', [[29, 219], [29, 303.6], [190, 303.6]], 0, 1, false);
    for (const y of [239.4, 259.8, 280]) k.plate('back', [30, y - 1, 132.6, y + 1], 0, 0.8, m.inner, [], 1);
    k.plate('back', [144, 210.4, 164.6, 299.6], 0, 10, m.inner, [], 1.4);
    line(k, 'back', box([152.4, 217, 162.6, 292]), 10, 1);
    thumb(k, 'back', 169.8, 255, 6);
    for (const [z, y] of [[105, 6], [21.8, 21.6], [21.8, 197], [21.8, 301], [106, 309], [187, 354.6], [20.8, 398], [191.4, 398]] as Pt[]) screw(k, 'back', z, y, y > 390 || y < 9 ? 0.9 : 0);
  },
};
/** The white one is black inside and in the middle of its back. */
export const DIVIDER_170: CaseStyle = { ...style, versions: { Snow: { ...style, inner: '#2c2d31' } } };
