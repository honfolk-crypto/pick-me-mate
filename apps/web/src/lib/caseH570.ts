/**
 * Thermaltake's H570 TG ARGB: a mid tower with a deep front panel, its mesh sunk in a frame between two upright bars, and a
 * glass door hung on two pin hinges at the back. The outline, the frame, the tray from both sides and the power supply's
 * window are read off the scaled drawings in the manual, the back and the colours off Thermaltake's pictures; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, FLOOR] = [455, 216, 470];
/** Where the glass and the steel end and the front panel starts, and the inside edge of the steel's front post. */
const SEAM = 410;
const POST = 392.5;
/** The power supply's cover, and the middle of the back's fan and of the front ones. */
const COVER = 374;
const [REAR, MID] = [146, 108];

const HEX: Pattern = { k: 'hex', p: 5.35, open: 0.66 };
const MESH: Pattern = { k: 'round', p: 2.9, open: 0.42 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

export const H570_TRAY: TrayDetails = {
  open: [{ r: [24.4, 78.2, 200.6, 225.3], rad: 8 }],
  cuts: [
    { r: [311.1, 121.9, 341.0, 205.8], rad: 6 },
    { r: [311.1, 251.7, 341.0, 335.8], rad: 6 },
    { r: [158.3, 26.1, 201.5, 51.3], rad: 4 },
    { r: [33.4, 26.1, 76.6, 51.3], rad: 4 },
    { r: [285.9, 28.8, 324.2, 48.9], rad: 2.6 },
    { r: [373.0, 149.9, 391.6, 187.9], rad: 1.6 },
    { r: [373.0, 269.9, 391.6, 307.9], rad: 1.6 },
  ],
  tiesU: [[246.0, 52.4, 13], [117.0, 52.4, 13], [200.1, 361.6, 13], [110.0, 361.6, 13], [42.9, 361.6, 13]],
  tiesV: [[384.2, 96.7, 18], [384.2, 226.7, 18], [384.2, 346.7, 18], [28.0, 246.8, 13]],
  taps: [[371.1, 72.8], [326.1, 72.8], [340.2, 72.8], [209.3, 72.8], [353.8, 214.8], [343.2, 214.8], [216.1, 193.3], [371.1, 356.8], [326.1, 356.8], [340.2, 359.7], [255.2, 266.3], [255.2, 313.3], [205.3, 275.8]],
};

/** An oblong with its middle part wider: the raised edge round the back's fan holes, `g` mm out from the holes. */
const vent = (g: number): Pt[] => [
  [99 - g, 65 - g], [193 + g, 65 - g], [193 + g, 102 - g], [203 + g, 108 - g], [203 + g, 160 + g], [193 + g, 166 + g],
  [193 + g, 205 + g], [99 - g, 205 + g], [99 - g, 166 + g], [89 - g, 160 + g], [89 - g, 108 - g], [99 - g, 102 - g],
];

const round = (x: number, z: number, r: number): Pt[] => Array.from({ length: 28 }, (_, i): Pt => [x + r * Math.cos((i / 14) * Math.PI), z + r * Math.sin((i / 14) * Math.PI)]);

const style: CaseStyle = {
  front1: SEAM,
  trayEnd: POST,
  back: {
    slots: 7,
    slotW: 106,
    covers: { k: 'hex', p: 3.9, open: 0.6 },
    vent: HEX,
    ventPts: vent(0),
    areas: [{ r: [159.6, 228, 197.6, 362.6], p: HEX }],
    screws: [],
    cuts: [[90.6, 67, 95.6, 98], [195.6, 67, 200.6, 98], [90.6, 170, 95.6, 202], [195.6, 170, 200.6, 202]].map((r): Hole => pill(r as Rect)),
    outline: [[1, 1.4], [W - 1, 1.4], [W - 1, FLOOR - 1.4], [1, FLOOR - 1.4]],
  },
  tray: { bottom: COVER },
  shroud: { edge: 4, top: [{ r: [36, 49, 336, W - 20], rad: 3 }], side: [{ r: [19.8, 386.4, 160.4, 448.8], rad: 5 }] },
  front(k) {
    const { m } = k;
    // The front panel: a frame 45 mm deep, its foot rising a little to the front.
    k.plate('front', [0, 0, W, FLOOR - 1.6], -3, 0, m.shell, [{ r: [4.4, 4, W - 4.4, 463], rad: 0.5 }], 0.6);
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      k.plate(f, [[x(SEAM + 0.5), 0], [x(D - 0.4), 0], [x(D - 0.4), FLOOR - 1.6], [x(SEAM + 0.5), FLOOR]], -2, 0, m.shell);
    }
    for (const v of [2.6, 463]) k.box('front', [4.4, v, W - 4.4, v + 1.4], -40, -3, m.shell);
    for (const u of [3, W - 4.4]) k.box('front', [u, 4, u + 1.4, 463], -40, -3, m.shell);
    // Sunk in it, a wide field of mesh between two bars, and a narrow one at each side.
    const fields: Rect[] = [[7.4, 7, 29, 460], [36.4, 7, W - 36.4, 460], [W - 29, 7, W - 7.4, 460]];
    k.plate('front', [4.4, 4, W - 4.4, 463], -6.6, -5.4, m.shell, fields.map((r) => ({ r })));
    fields.forEach((r) => k.mesh('front', r, -6, MESH));
    k.mesh('front', [6, 6, W - 6, 461], -9, FINE, [], 0, m.dark);
    for (const u of [31.2, W - 31.2]) k.loft('front', box([u - 1.8, 4, u + 1.8, 463]), box([u - 0.8, 4, u + 0.8, 463]), -5.4, -2.6, m.shell);
    // The steel behind it, which the fans are screwed to from outside, with holes for the panel's clips.
    const c = W - MID;
    k.plate('front', [2, 2, W - 2, FLOOR - 2], SEAM - 0.4 - D, SEAM + 0.8 - D, m.inner, [
      { r: [c - 46, 18, c + 46, 452], rad: 4 },
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 7 }, (_, i) => pill([c + a - 2.4, 20 + i * 62, c + a + 2.4, 76 + i * 62]))),
      ...[11, W - 11].flatMap((u): Hole[] => [28, 45, 235, 425, 442].map((v): Hole => ({ c: [u, v], rad: 5.4 }))),
      ...[11, W - 11].flatMap((u): Hole[] => [[56, 80], [130, 172], [298, 340], [390, 414]].map(([a, b]): Hole => ({ r: [u - 4, a!, u + 4, b!], rad: 1 }))),
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid, with a long filter of fine mesh let into it, and the front panel's own top with the name on it.
    const r: Rect = [20, 43.4, 391, 195];
    k.plate('top', [0.4, 0.4, SEAM - 0.2, W - 0.4], -1.6, 0, m.shell, [{ r, rad: 7 }], 0.6);
    k.plate('top', [r[0] + 0.5, r[1] + 0.5, r[2] - 0.5, r[3] - 0.5], -2.2, -0.9, m.shell, [{ r: [r[0] + 5, r[1] + 5, r[2] - 5, r[3] - 5], rad: 4 }], 6.6);
    k.mesh('top', [r[0] + 5, r[1] + 5, r[2] - 5, r[3] - 5], -1.6, { ...FINE, open: 0.42 }, [], 4, o.white ? m.shell : m.dark);
    k.box('top', [SEAM + 0.5, 0.4, D - 0.4, W - 0.4], -2, 0, m.shell);
    const ink = o.white ? '#2a2c30' : '#d9dbde';
    const name = k.paint(ink, { roughness: 0.4 });
    for (const z of [124.4, 130.4]) (k.box('top', [429, z, 430.9, z + 5.2], 0.05, 0.4, name), k.box('top', [430.9, z + 1.6, 435, z + 3.6], 0.05, 0.4, name));
    k.text('top', 'thermaltake', 432, 104, 4.6, 0.05, { weight: 500, spacing: 0, color: ink, turn: Math.PI / 2 });
    // Along the far side: USB, sound, USB, and two square buttons, for the lights and for power.
    const z = 20.4;
    ports(k, 'top', 'u', z, [['usb3', 265], ['jack', 281.6], ['jack', 295.6], ['usb3', 311]], 0.05, true);
    for (const [x, s] of [[363, 5], [384, 6]] as Pt[]) (k.plate('top', [x - s, z - s, x + s, z + s], 0, 0.12, m.dark, [], 1), k.plate('top', [x - s + 0.6, z - s + 0.6, x + s - 0.6, z + s - 0.6], 0.12, 0.7, m.shell, [], 1));
    k.disc('top', 384, z, 1, 0.7, 0.8, m.logo);
    // The steel roof under it: three wide fields of holes between two pairs of slotted rails for the fans.
    const c = 119;
    const win = [0, 1, 2].map((i): Rect => [29 + i * 120, c - 45, 141 + i * 120, c + 45]);
    k.plate('top', [2, 3, SEAM - 2, W - 3], -9.6, -8.4, m.inner, [
      ...win.map((q): Hole => ({ r: q, rad: 3 })),
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => Array.from({ length: 5 }, (_, i) => pill([28 + i * 72, c + a - 2.2, 92 + i * 72, c + a + 2.2]))),
    ]);
    for (const q of win) k.mesh('top', q, -9, HEX, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // The floor: a field of holes under the power supply and one under the drive cage, over a filter that slides out.
    const vents: Rect[] = [[62, 36, 196, 180], [214, 36, 348, 180]];
    k.plate('bottom', [0.8, 0.8, SEAM, W - 0.8], d - 1.6, d, m.shell, vents.map((r): Hole => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, HEX, [], 3, m.shell);
    const f: Rect = [59, 32, 351, 184];
    k.plate('bottom', f, d + 0.3, d + 2.6, m.dark, [0, 1, 2, 3].map((i): Hole => ({ r: [f[0] + 4 + i * 71.4, f[1] + 4, f[0] + 72 + i * 71.4, f[3] - 4], rad: 2 })), 3);
    k.mesh('bottom', [f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3], d + 1.4, FINE, [], 0, m.dark);
    k.box('bottom', [SEAM + 0.5, 0.6, D - 1, W - 0.6], d - 1.6, d + 0.4, m.shell);
    for (const z of [21.6, W - 21.6]) for (const x of [37.4, 372.6]) {
      k.loft('bottom', round(x, z, 20), round(x, z, 18.8), d, d + 15.6, m.shell);
      k.disc('bottom', x, z, 16.4, d + 15.6, d + 17, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      glassPanel(k, 'side', [0.4, 1.4, SEAM - 0.4, FLOOR - 1.6], -4, 0, [29.6, 18.6, 20, 18.6], 0.8, m.frit);
      // A small tab at the front edge to pull the door by.
      k.plate('side', [SEAM - 9, 225, SEAM - 0.6, 238.4], 0, 4.6, m.rubber, [], 1);
    }
    k.box('far', [D - SEAM + 0.5, 1.4, D - 0.6, FLOOR - 1.6], -1.6, 0, m.shell);
    // The steel round the opening: the posts cut back beside the card's slots, with screws in the corners.
    const e = -5;
    k.plate('side', [2, 2, SEAM - 1, FLOOR - 2], e - 1.2, e, m.shell, [
      { pts: [[17.8, 20], [POST, 20], [POST, 450], [17.8, 450], [17.8, 370], [7.6, 362], [7.6, 219], [17.8, 210]] },
      ...[34.8, 435].map((y): Hole => ({ c: [401, y], rad: 6 })),
    ]);
    for (const x of [11, 399.6]) for (const y of [12.6, 457.4]) screw(k, 'side', x, y, e);
    // The hinges: a plate on the post, and the pin the door drops onto behind the back.
    for (const y of [44, 405.4]) {
      k.box('side', [1.6, y, 17.4, y + 42], e, e + 0.9, m.shell);
      for (const v of [6, 21, 36]) screw(k, 'side', 9.4, y + v, e + 0.9);
      k.box('back', [W - 10, y + 21, W - 3.6, y + 42], 0, 8.4, m.shell);
      k.box('back', [W - 9.2, y, W - 4.4, y + 21], 1.6, 6.4, m.rubber);
    }
    for (const x of [2, POST]) k.box('far', [D - x - 16, 3, D - x, FLOOR - 3], -3.4, -2.2, m.inner);
    k.box('far', [D - POST, 3, D - 18, 20], -3.4, -2.2, m.inner);
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The top of the power supply's cover: small holes nearly all over, and a plate at the front that lifts out.
    k.mesh('top', [36, 49, 336, W - 20], -COVER - 0.6, { k: 'round', p: 6.4, open: 0.56 }, [], 3, m.inner);
    k.plate('top', [343, zt + 14, POST - 2, W - 12], -COVER, -COVER + 1, m.inner, [], 1);
    // Rolled edges round the openings behind the motherboard's front edge.
    for (const y of [122, 251.8]) line(k, 'tray', box([311, y, 341, y + 84]), 0, 1.6);
    // Behind the tray: two plates for 2.5 inch drives, hung under the processor's opening on a thumbscrew each.
    for (const x of [33, 107]) {
      const p: Pt[] = [[x, 251], [x + 10, 251], [x + 18, 240], [x + 52, 240], [x + 60, 251], [x + 70, 251], [x + 70, 351], [x, 351]];
      k.plate('tray', p, -7, -5.8, m.inner, [4, 66].flatMap((a) => [260.4, 337].map((y): Hole => ({ c: [x + a, y], rad: 2 }))));
      k.disc('tray', x + 35, 244.6, 4.2, -11, -7, m.dark);
    }
    // Three hook-and-loop straps for the cables.
    for (const y of [96.6, 226.6, 346.6]) (k.box('tray', [264, y - 5, 331, y + 5], -3.4, -1.8, m.rubber), screw(k, 'tray', 326, y, 0));
    // The drive cage on the floor.
    k.plate('top', [258, 6, 372, 112], -425.4, -424.2, m.inner, [[280, 26], [280, 84], [336, 26], [336, 84]].map(([x, z]): Hole => pill([x!, z!, x! + 14, z! + 4])));
    for (const x of [258, 370.8]) k.plate('tray', [x, 424.2, x + 1.2, FLOOR - 2], 6 - zt, 112 - zt, m.inner);
    // The back: the pressed edges round its openings, the far panel's lip with its grip and thumbscrews, and screws.
    line(k, 'back', vent(3), 0, 1.2);
    line(k, 'back', box([33, 60.6, 81, 220.6]), 0, 1);
    line(k, 'back', box([33, 224.6, 144.6, 366]), 0, 1);
    line(k, 'back', box([156.6, 224.6, 200.6, 366]), 0, 1);
    line(k, 'back', [[15.4, 2], [15.4, 49], [12, 53], [12, 413], [15.4, 419], [15.4, FLOOR - 2]], 0, 0.8, false);
    k.plate('back', [7.4, 178, 11.4, 296], 0, 6.4, m.shell, [], 1.8);
    for (const y of [28.4, 443]) thumb(k, 'back', 10, y, 7);
    for (const [z, y] of [[107.6, 9.4], [23.6, 24.4], [23.6, 207.6], [23.6, 376.6], [107.6, 376.6], [196.8, 376.6], [197, 459]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[85, 62.4], [85, 207.6], [115, 214], [150.6, 214], [150.6, 365], [204.6, 29], [205, 440]] as Pt[]) k.disc('back', z, y, 1.7, 0, 0.1, m.dark);
    for (const [z, y] of [[38, 384.6], [177.6, 384.6], [38, 459.6], [177.6, 459.6]] as Pt[]) screw(k, 'back', z, y, 0);
  },
};
/** The white one's slot covers are black. */
export const H570: CaseStyle = { ...style, versions: { Snow: { ...style, back: { ...style.back, coverMat: 'dark' } } } };
