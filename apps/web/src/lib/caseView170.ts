/**
 * Thermaltake's View 170 TG ARGB: a small mATX tower with glass on the front and side meeting at a bare corner, over a base
 * of fine square-set holes. Read off Thermaltake's straight-on 1024-pixel pictures of all four upright faces, the
 * motherboard's screws setting the scale, and its manual. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The body: its back, its underside, and where the glass stops and the base of small holes begins. */
const BACK = 14.2;
const FLOOR = 420.6;
const BASE = 327.6;
const HEX: Pattern = { k: 'hex', p: 7.6, open: 0.6 };
const FINE: Pattern = { k: 'dots', p: 2.85, open: 0.24 };

export const VIEW_170_TRAY: TrayDetails = {
  cuts: [
    { r: [78.4, 15.6, 139.0, 41.1], rad: 5 },
    { r: [215.3, 15.6, 275.9, 41.1], rad: 5 },
    { r: [43.3, 94.2, 208.6, 222.1], rad: 5 },
    { r: [219.0, 111.0, 237.7, 175.7], rad: 7 },
    { r: [219.0, 221.3, 237.7, 284.9], rad: 7 },
    // The two side fans blow through this one.
    { pts: [[262.0, 68.0], [365.5, 68.0], [365.5, 306.6], [262.0, 306.6], [262.0, 293.9], [253.8, 287.5], [253.8, 253.9], [262.0, 245.3], [262.0, 227.7], [253.8, 218.4], [253.8, 99.4], [262.0, 93.1]] },
  ],
  tiesU: [[52.6, 35.1, 13], [164.4, 35.1, 13], [320.4, 34.3, 13], [51.9, 66.9, 13], [196.6, 66.9, 13], [59.3, 226.6, 13], [151.3, 226.6, 13]],
  tiesV: [[214.2, 93.4, 14], [242.6, 93.4, 14], [214.2, 198.2, 14], [242.6, 198.2, 14], [214.2, 302.9, 14], [242.6, 302.9, 14], [29.4, 302.9, 14]],
  press: [[35.8, 242.3, 215.3, 310.0], [30.2, 43.3, 361.2, 53.8]],
  taps: [[199.6, 27.6], [291.2, 27.6], [307.7, 61.3], [75.0, 316.3], [208.2, 316.3], [228.4, 93.4], [228.4, 302.9], [105.3, 301.4]],
};

/** The WS's four wooden bars round the base, standing out 4.5 mm. */
const bars = (k: CaseKit, f: 'front' | 'side', a: number, b: number) => {
  for (let i = 0; i < 4; i++) k.box(f, [a, 337.3 + i * 22.2, b, 347 + i * 22.2], -0.4, 4.4, k.m.wood);
};

/** `wood`: the WS, with bars of wood round its base and no name plate. */
const view170 = (wood = false): CaseStyle => ({
  front1: 373,
  trayEnd: 370,
  trayPast: 1,
  back: {
    slots: 4,
    slotW: 106,
    vent: HEX,
    ventPts: [[99, 73], [179, 73], [179, 97], [194, 99], [194, 167], [179, 170], [179, 206], [99, 206], [99, 170], [84, 167], [84, 99], [99, 97]],
    covers: { k: 'square', p: 7.05, q: 20.4, open: 0.24 },
    areas: [{ r: [31.8, 32.8, 180.5, 51], p: HEX }],
    cuts: [86.4, 191.3].flatMap((z) => [[73.4, 98.5], [178.8, 204.5]].map(([a, b]): Hole => ({ r: [z - 2.5, a!, z + 2.5, b!], rad: 2.5 }))),
  },
  tray: {},
  shroud: {
    top: [
      { r: [30, 60, 240, 178], p: { k: 'brick', p: 9, q: 11, open: 0.5 }, rad: 2 },
      ...[[62.0, 136.0], [187.2, 261.3]].map(([a, b]) => ({ r: [a!, 29, b!, 40] as Rect, rad: 2 })),
      { r: [296, 166, 340, 190], rad: 3 },
      { r: [296, 32, 330, 48], rad: 3 },
    ],
    side: [{ r: [22, 324, 200, 412], rad: 8 }, { r: [214, 324, 356, 412], rad: 8 }],
  },
  front(k) {
    const { W, D, m } = k;
    glassPanel(k, 'front', [0.6, 1.6, W - 0.6, BASE - 1], -4, -0.4, [0.6, 26, 32, 27], 1, m.shell);
    // The steel that holds it: a post beside the tray and a sill along the base.
    k.plate('front', [W - 31, 10, W - 3, FLOOR - 1], 371.5 - D, 373 - D, m.shell, [], 1);
    k.plate('front', [3, BASE - 14, W - 3, BASE + 3], 371.5 - D, 373 - D, m.shell);
    // The base: small holes in straight rows, and a plain strip on the far side.
    const field: Rect = wood ? [30, 341, 181, 410] : [3.7, 331, 180, 417.5];
    k.plate('front', [0.4, BASE, W - 0.4, FLOOR], -2, -0.4, m.shell, [{ r: field }], 1);
    k.mesh('front', field, -1.2, FINE, [], 0, m.shell);
    if (wood) bars(k, 'front', 0.4, W - 0.4);
  },
  top(k) {
    const { W, D, m } = k;
    const f: Rect = [34, 40, 346.6, 193.4];
    k.plate('top', [BACK, 0.4, D - 0.4, W - 0.4], -1.8, 0, m.shell, [{ r: f, rad: 5 }], 1);
    k.mesh('top', f, -0.8, { k: 'round', p: 2, open: 0.42 }, [], 5);
    // Its rim turns down at the back, with a grip at both ends.
    k.box('back', [0.6, 0.4, W - 0.6, 3], 0, 1.4, m.shell);
    for (const z of [2.6, W - 2.6]) k.plate('back', [z - 2.2, 3, z + 2.2, 24], 0, 5.6, m.shell, [], 1);
    // The steel under it: a wide opening with slots for the fans' screws on both sides.
    const open: Rect = [44, 64, 316, 162];
    k.plate('top', [BACK + 3, 5, 372, W - 4], -6.6, -5.2, m.shell, [{ r: open, rad: 3 }, ...[52, 174].flatMap((z) => [40, 180].map((x): Hole => ({ r: [x, z - 2.2, x + 122, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('top', open, -5.9, { k: 'hex', p: 7.6, open: 0.62 }, [], 3);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // Along the far side: USB, two sockets for sound, USB, reset and power.
    const v = 15;
    ports(k, 'top', 'u', v, [['usb3', 253], ['jack', 270], ['jack', 284], ['usb3', 300.2]], 0);
    for (const [x, r] of [[322.7, 4.2], [348.5, 7.4]] as Pt[]) (k.ring('top', x, v, r, 0.3, 0.05, m.trim), k.disc('top', x, v, r - 0.3, 0, 0.5, m.shell));
  },
  bottom(k) {
    const { W, D, H, m } = k;
    const vent: Rect = [34, 52, 176, 170];
    k.plate('bottom', [BACK, 0.4, D - 0.6, W - 0.4], -1.8, 0, m.shell, [{ r: vent, rad: 3 }], 1);
    k.mesh('bottom', vent, -0.9, { k: 'brick', p: 9, q: 11, open: 0.5 }, [], 3);
    k.plate('bottom', [26, 44, 184, 178], 0, 1.6, m.dark, [{ r: vent, rad: 3 }], 4);
    k.mesh('bottom', vent, 0.9, { k: 'square', p: 1.7, open: 0.48 }, [], 3, m.dark);
    // Four round feet.
    const h = H - k.floor;
    for (const x of [50.7, 337]) for (const z of [22.5, W - 22.5]) {
      k.disc('bottom', x, z, 17.6, 0, h - 1.4, m.shell, 16.8);
      k.disc('bottom', x, z, 14.5, h - 1.4, h, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    const field: Rect = wood ? [39.5, 341, 334.7, 410] : [16.4, 330.6, 371.6, 417];
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The steel frame, with square holes for the panel's clips.
      const foot = far ? FLOOR - 1 : BASE + 3;
      k.plate(f, u(BACK + 1, 3, far ? 372 : 368, foot), -5, -3.8, m.shell, [{ r: u(29, 24, far ? 366 : 364, foot - 16), rad: 2 }, ...[24, 190, 340].flatMap((a) => [11, foot - 8].map((y): Hole => ({ r: [x(a) - 5, y - 3, x(a) + 5, y + 3], rad: 0.8 })))], 1);
      if (far) {
        const vent = u(259.9, 59.5, 366.6, 314.5);
        k.plate(f, u(BACK, 1.6, D - 0.8, FLOOR), -1.4, 0, m.shell, [{ r: vent }], 1);
        k.mesh(f, vent, -0.7, { k: 'hex', p: 5.95, open: 0.62 }, []);
        continue;
      }
      if (!o.open) glassPanel(k, 'side', [BACK, 1.6, D - 0.6, BASE - 1], -4, 0, [26.6, 25, 0.6, 26], 1, m.shell);
      k.plate(f, [BACK, BASE, D - 0.6, FLOOR], -2, 0, m.shell, [{ r: field }], 1);
      k.mesh(f, field, -0.9, FINE, [], 0, m.shell);
      if (wood) {
        bars(k, 'side', BACK, D + 4);
        continue;
      }
      // The name plate on the holes: black in every colour but white, as the picture shows.
      const plate: Rect = [290, 388.6, 351.8, 403.4];
      k.plate(f, plate, 0, 0.8, o.white ? m.shell : m.dark, [], 0.6);
      const ink = o.white ? '#17181a' : '#e8eaec';
      const paint = k.paint(ink, { metalness: 0.1, roughness: 0.6 });
      const [a, b] = [297, 392];
      for (const r of [[a, b, a + 7.4, b + 1.9], [a + 4, b, a + 5.9, b + 8], [a + 7.4, b, a + 14.4, b + 1.9], [a + 8.6, b, a + 10.5, b + 8]] as Rect[]) k.box(f, r, 0.8, 0.95, paint);
      k.text(f, 'thermaltake', 331.6, 396.4, 5.4, 0.9, { color: ink, weight: 300, spacing: -0.04 });
    }
  },
  inside(k) {
    const { W, m } = k;
    k.box('tray', [17, 21.4, 368, 22.6], 0, 2, m.shell);
    k.box('tray', [17, 49.4, 368, 50.4], 0, 2, m.shell);
    // On the back: the pressed frame round the vent, the ridge over the slots' screws, the power supply's plate and rivets.
    k.plate('back', [20.5, 22, 191.5, 62.5], 0, 0.8, m.shell, [{ r: [22, 23.5, 190, 61], rad: 3 }], 4);
    k.plate('back', [143.6, 226, 148.8, 313], 0, 14, m.shell, [], 1);
    k.plate('back', [148.8, 226, 166, 315], 0, 1.6, m.shell, [], 1);
    k.plate('back', [179.5, 268, 191, 271.6], 0, 0.1, m.dark, [], 1.6);
    thumb(k, 'back', 175.4, 269.8, 5);
    k.plate('back', [30, 331, 181, 417], 0, 1.3, m.shell, [{ pts: [[35.4, 343.4], [77, 343.4], [83, 337.4], [163, 337.4], [168, 349.8], [175.7, 359], [175.7, 400.4], [158.9, 413.4], [52.5, 413.4], [35.4, 402]] }], 3);
    for (const [u, y] of [[21, 5], [106, 5], [190.7, 5], [22, 77], [22, 197.8], [22, 318.4], [48.3, 328], [164, 328], [195, 327.6], [23.5, 418], [188.5, 418]] as Pt[]) (k.disc('back', u, y, 2.4, 0, 1, m.metal), k.disc('back', u, y, 1, 1, 1.1, m.dark));
    for (const [u, y] of [[61, 338], [175, 347.5], [37, 412.6], [175, 412]] as Pt[]) k.disc('back', u, y, 1.9, 1.3, 1.4, m.dark);
    for (const [u, y] of [[9, 47], [201, 13.6], [202, 47], [9, 376.6], [202, 376]] as Pt[]) k.disc('back', u, y, 1.2, 0, 0.1, m.dark);
    // The cage for the drives, in front of the power supply.
    const [a, b, c, d] = [236, 350, 340, 414];
    for (const z of [40, 144]) k.plate('side', [a, b, c, d], z - W - 1, z - W, m.shell, [360, 388].flatMap((y) => [a + 8, a + 56].map((p): Hole => ({ r: [p, y, p + 34, y + 14], rad: 2 }))), 2);
    for (const y of [b, 382]) k.plate('top', [a, 40, c, 144], -y - 1, -y, m.shell, [{ r: [a + 14, 58, c - 14, 126], rad: 5 }], 2);
  },
});

export const VIEW_170 = view170();
export const VIEW_170_WS = view170(true);
