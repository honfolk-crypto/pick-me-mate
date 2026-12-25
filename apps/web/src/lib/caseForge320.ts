/**
 * MSI's MAG FORGE 320R AIRFLOW: a mesh front cut off by a slanting foot with a groove through it, slots down one edge, and
 * wedge feet. Read off MSI's straight-on pictures of the front, the back and the glass side (black and white), whose fans,
 * card slots and motherboard holes set their scale; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { shield } from './casePano';
import { glassPanel, ports, thumb } from './caseParts';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The back panel, where the panels end and the front piece starts, the mesh sheet's face, and the body's underside. */
const BACK = 10.5;
const FRONT = 423;
const FACE = 457;
const FLOOR = 457;
/** The roof's thickness. */
const LID = 7;
/** The power supply cover: its top, and where it stops for the front fans. */
const COVER = 356;
const COVER_END = 392;
/** The holes for the side fans in the tray. */
const VENT: Rect = [302, 82, 406.5, 333];

const HEX: Pattern = { k: 'hex', p: 6.4, open: 0.62 };
/** A rectangle given from the back, on the far side's own axis. */
const far = (k: CaseKit, [a, b, c, d]: Rect): Rect => [k.D - c, b, k.D - a, d];

export const FORGE_320_TRAY: TrayDetails = {
  open: [
    { r: [57, 10.5, 115, 31.5], rad: 4 },
    { r: [182.5, 10.5, 241, 31.5], rad: 4 },
    { r: [262, 95.7, 283.5, 172.8], rad: 3 },
    { r: [262, 219.6, 283.5, 297.3], rad: 3 },
    { r: [157.5, 261.4, 163, 287.5], rad: 0.5 },
  ],
  cuts: [{ pts: [[65, 75], [220, 75], [220, 189], [211, 200], [48, 200], [48, 91]] }],
  tiesV: [[37, 73.4, 17], [37, 220.6, 17], [37, 331, 17], [242.3, 72.3, 17], [242.3, 197.3, 17], [242.3, 322.8, 17], [272.3, 72.3, 17], [272.3, 197.3, 17], [272.3, 322.8, 17]],
  tiesU: [[148.8, 24, 17], [263.5, 24, 17]],
  taps: [[179.8, 262], [179.8, 282], [26, 262]],
  screws: [[102, 227], [56.5, 274.5], [191, 257.6], [191.5, 287], [301, 14]],
  holes: [[242.3, 90, 1.6], [242.3, 303, 2], [24.5, 324.5, 1.6]],
};

export const FORGE_320: CaseStyle = {
  front1: FRONT,
  trayEnd: 420,
  paleFilter: 1,
  back: {
    slots: 7,
    vent: HEX,
    ventPts: [[93, 55], [183, 55], [186, 58], [186, 187], [183, 190], [93, 190], [90, 187], [90, 58]],
    covers: { k: 'round', p: 3.4, open: 0.5 },
    slotW: 106,
    cuts: [85.5, 189.5].flatMap((z) => [[53, 73], [167, 187.5]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.3 }))),
    screws: [],
    from: LID,
  },
  tray: { bottom: COVER - 1 },
  shroud: {
    top: [
      { r: [28, 42, 298, 172], p: { k: 'round', p: 5.6, open: 0.46 }, rad: 2 },
      { r: [312, 40, 384, 176], rad: 3 },
      { r: [57, 24, 115, 35], rad: 3 },
      { r: [153, 24, 211, 35], rad: 3 },
      { r: [250, 24, 305, 35], rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, H, m } = k;
    const deep = FACE - D;
    // Walls back to the panels: plain on the far side; on the glass side a sunk strip with a ladder of slots in it.
    k.box('far', [D - FACE, 0.2, D - FRONT - 0.6, 440], -2.2, 0, m.shell);
    k.plate('side', [[FRONT + 0.6, 0.2], [FACE, 0.2], [FACE, 452], [FRONT + 0.6, 452]], -2.2, 0, m.shell, [{ pts: [[441, 32], [FACE - 2, 24], [FACE - 2, 444], [441, 420]] }]);
    k.plate('side', [441, 24, FACE - 2, 444], -5, -4, m.shell, Array.from({ length: 64 }, (_, i): Hole => ({ r: [444.5, 57 + i * 5.86, 452.5, 60 + i * 5.86] })));
    k.box('top', [FRONT + 0.6, 0.6, FACE, W - 0.6], -2.4, 0, m.shell);
    // The sheet of mesh, its lower edge falling away from the far side.
    const mesh: Pt[] = [[3, 4], [187, 4], [187, 268], [184, 274], [5, 447], [3, 447]];
    k.plate('front', [[0.4, 0.4], [189, 0.4], [189, 270], [186, 276], [4, 452], [0.4, 452]], deep - 2, deep, m.shell, [{ pts: mesh }]);
    k.mesh('front', mesh, deep - 1, { k: 'square', p: 2.25, open: 0.5 });
    // The dark channel down beside it, and the rim beyond.
    k.box('front', [189, 0.4, 204, 336], deep - 12, deep - 10, m.dark);
    k.box('front', [203, 0.4, W - 0.2, 345], deep - 12, deep + 3, m.shell);
    k.box('front', [189, 0.4, 204, 5], deep - 12, deep, m.shell);
    // The foot in two pieces, with a groove between them that runs up into the channel.
    const slab: Pt[] = [[4.5, 454], [189, 275], [189, 341], [185, 346], [78, 452], [38, 485], [6, 485]];
    k.plate('front', slab, deep - 8, deep + 2.5, m.shell);
    const block: Pt[] = [[97, 455], [200, 356], [204, 346], [W - 0.3, 346], [W - 0.3, 485], [180, 485], [150, 455]];
    k.plate('front', block, deep - 8, 0, m.shell);
    k.plate('front', [[78, 452], [185, 346], [189, 341], [189, 330], [204, 330], [204, 346], [200, 356], [97, 455], [79, 455]], deep - 8, deep - 5, k.paint(o.white ? '#d2d5d8' : '#5f6165', { metalness: 0.4, roughness: 0.4 }));
    shield(k, 'front', 175, 426.5, 36, 0.05, k.paint(o.white ? '#1b1c1f' : '#0c0d0f'));
    // The feet at the front run back along both sides, with a strip of rubber under each.
    for (const s of ['side', 'far'] as const) {
      const foot: Pt[] = [[FRONT + 0.6, 452], [FACE + 3, 452], [FACE + 3, H - 1], [367, H - 1], [343, FLOOR + 1], [FRONT + 0.6, FLOOR + 1]];
      k.plate(s, s === 'side' ? foot : foot.map(([x, y]): Pt => [D - x, y]), -30, -0.4, m.shell);
      k.box(s, s === 'side' ? [372, H - 1, FACE - 2, H] : [D - FACE + 2, H - 1, D - 372, H], -26, -4, m.rubber);
    }
    // The plastic frame behind the mesh, and the steel the fans are screwed to.
    k.plate('front', [2.4, 4, 188, 450], deep - 4, deep - 2.6, o.white ? m.inner : m.dark, [{ r: [24, 34, 184, 432], rad: 6 }]);
    k.plate('front', [2, LID + 1, W - 2, FLOOR - 2], FRONT - D - 1.2, FRONT - D, m.inner, [{ r: [50.5, 30, 158.5, 418], rad: 6 }, ...[36, 46.5].flatMap((u) => [u, 209 - u].flatMap((c) => [[34, 72], [142, 192], [262, 312], [384, 424]].map(([a, b]): Hole => ({ r: [c - 2.2, a!, c + 2.2, b!], rad: 2.1 }))))]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { W, m } = k;
    // The roof: nearly all of it one magnetic filter, with the ports along the strip beside it on the far side.
    const f: Rect = [22, 31, 410, W - 8];
    k.plate('top', [6, 0.3, FRONT, W - 0.3], -1.8, 0, m.shell, [{ r: f, rad: 2 }], 0.6);
    k.plate('top', [f[0] + 0.6, f[1] + 0.6, f[2] - 0.6, f[3] - 0.6], -1.8, -0.2, m.shell, [{ r: [f[0] + 4, f[1] + 4, f[2] - 4, f[3] - 4], rad: 2 }], 2);
    k.mesh('top', [f[0] + 4, f[1] + 4, f[2] - 4, f[3] - 4], -0.8, { k: 'square', p: 1.6, open: 0.32 }, [], 2, o.white ? m.shell : m.dark);
    k.plate('back', [0.3, 1.8, W - 0.3, LID], -1.6, -0.2, m.shell);
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [6, 1.8, FRONT, LID - 0.4] : [k.D - FRONT, 1.8, k.D - 6, LID - 0.4], -1.8, -0.2, m.shell);
    const v = 16;
    const power: Pt[] = [[368, v - 4], [392, v - 4], [392, v + 4], [364, v + 4]];
    const led: Pt[] = [[349, v - 4], [358, v - 4], [355, v + 4], [346, v + 4]];
    for (const p of [power, led]) (k.plate('top', p, 0, 0.5, m.shell), line(k, 'top', p, 0, 0.8));
    k.disc('top', 380, v, 0.8, 0.5, 0.6, m.logo);
    ports(k, 'top', 'u', v, [['jack', 337], ['jack', 325], ['usb', 305], ['usb', 280]]);
    // The steel under the filter, in hexagons with rows of slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const g of [62, 73.5, 178.5, 188]) for (let x = 28; x < 400; x += 62) slots.push({ r: [x, g - 2.2, x + 50, g + 2.2], rad: 2.1 });
    k.plate('top', [BACK + 1, 3, FRONT - 2, W - 3], -7.5, -6.3, m.inner, [{ r: [26, 80, 404, 172], rad: 3 }, ...slots]);
    k.mesh('top', [26, 80, 404, 172], -6.9, HEX, [], 3, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, H, m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [30, 40, 190, 172];
    const cage: Hole[] = [250, 330].flatMap((x) => [52, 158].map((z): Hole => ({ r: [x - 8, z - 2, x + 8, z + 2], rad: 1.9 })));
    k.plate('bottom', [BACK, 1, FRONT, W - 1], d - 1.5, d, m.shell, [{ r: vent, rad: 2 }, ...cage], 0.6);
    k.mesh('bottom', vent, d - 0.7, HEX, [], 2);
    k.plate('bottom', [BACK + 1, 32, 200, 180], d, d + 2.4, m.dark, [{ r: vent, rad: 3 }], 3);
    k.mesh('bottom', vent, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    k.box('bottom', [109, 40, 111, 172], d + 1.2, d + 2.4, m.dark);
    // The feet at the back.
    for (const s of ['side', 'far'] as const) {
      const foot: Pt[] = [[BACK + 0.6, FLOOR + 1], [90, FLOOR + 1], [70, H - 1], [14, H - 1]];
      k.plate(s, s === 'side' ? foot : foot.map(([x, y]): Pt => [k.D - x, y]), -34, -0.6, m.shell);
      k.box(s, s === 'side' ? [18, H - 1, 66, H] : [k.D - 66, H - 1, k.D - 18, H], -30, -5, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    if (!o.open) glassPanel(k, 'side', [BACK, LID + 0.4, FRONT, FLOOR], -4, 0, [21, 23, 22, 32], 1, k.paint(o.white ? '#e4e6e8' : '#08090b', { roughness: 0.3 }));
    // The far panel: holes over the side fans' place, and a grip folded round the back.
    const r: Rect = [300, 80, 412, 338];
    k.plate('far', far(k, [BACK, LID + 0.4, FRONT, FLOOR]), -1.6, 0, m.shell, [{ r: far(k, r) }], 1);
    k.mesh('far', far(k, r), -0.8, HEX);
    k.plate('back', [5, 188, 13, 265], 0, 3.4, m.shell, [], 1);
    for (const y of [27, 429]) for (const z of [8.5, W - 8.5]) thumb(k, 'back', z, y, BACK - 1);
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    const hole: Rect = [29, 28, 404, 436];
    sideFrame(k, FRONT - 1, hole, 4, 2);
    k.plate('far', far(k, [BACK + 1, LID + 2, FRONT - 1, FLOOR - 2]), -4, -2.8, m.inner, [{ r: far(k, hole), rad: 4 }]);
    for (const [x, y] of [[19, 14], [416, 14], [19, 450], [416, 450]] as Pt[]) (screw(k, 'side', x, y, -4.7, 2), screw(k, 'far', D - x, y, -2.8, 2));
    for (const y of [220, 236, 252]) for (const x of [16, 414]) k.disc('side', x, y, 2.6, -4.65, -4.5, m.dark);
    for (const x of [40, 176, 310]) k.box('side', [x - 12, 13, x + 12, 16], -4.65, -4.5, m.dark);
    // The place for two fans beside the board: hexagons over the whole of it, with slots at its corners and middles.
    const slots: Hole[] = [];
    for (const x of [VENT[0], VENT[2] - 2]) for (const [a, b] of [[84, 106.5], [183.7, 227.2], [306.5, 330.4]] as const) slots.push({ r: [x - 2.2, a, x + 2.2, b], rad: 2.1 });
    k.plate('tray', [290, 68, 415, 348], -10.1, -8.9, m.inner, [{ r: [307, 80, 399, 336] }, ...slots], 2);
    k.mesh('tray', [307, 80, 399, 336], -9.5, HEX, [], 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'cover') q.cut = 1;
    // Folds pressed into the tray: round the processor opening, and a raised panel low down.
    line(k, 'tray', [[62, 66], [227, 66], [227, 192], [214, 207], [40, 207], [40, 88]], 0, 1);
    line(k, 'tray', [[44, 230], [80, 230], [80, 220], [115, 220], [121, 230], [225, 230], [225, 320], [122, 320], [118, 336], [84, 336], [78, 320], [44, 320]], 0, 1);
    // The far end of the cover, let down for a radiator, and MSI's name on its side.
    k.box('side', [COVER_END, COVER, 420, FLOOR - 2], -6.2, -5, m.shell);
    // The drive cage under the cover: an open box with two trays in it.
    for (const z of [40, 158]) k.plate('far', far(k, [240, 372, 342, FLOOR - 2]), -z - 1.2, -z, m.inner, [{ r: far(k, [252, 384, 330, 440]), rad: 3 }]);
    for (const y of [398, 428]) k.box('top', [240, 42, 344, 157], -y - 12, -y, k.paint(o.white ? '#c9ccd0' : '#141517', { roughness: 0.8 }));
    // The back: folds round the openings, the sliding plate that locks the cards, a tie bar and screws.
    line(k, 'back', box([24.5, 50, 77, 214]), 0, 0.9);
    line(k, 'back', box([90, 51, 194, 193]), 0, 0.9);
    line(k, 'back', [[24.5, 218], [24.5, 356], [189, 356]], 0, 0.9, false);
    line(k, 'back', [[80, 196], [189, 196], [189, 199], [135, 199], [135, 214]], 0, 0.9, false);
    k.plate('back', [144, 208, 192, 350], 0, 1.2, m.shell, [], 3);
    k.box('back', [145, 214, 146.4, 344], 1.2, 8, m.shell);
    k.plate('back', [165, 276.4, 187, 278.8], 1.2, 1.4, m.dark, [], 1.1);
    thumb(k, 'back', 167.5, 278, 7);
    for (const [z, y] of [[104, 4.6], [20, 22], [20, 51], [20, 192], [20, 352], [105, 360.5], [199.5, 342], [199.5, 379], [186, 406], [20, 449], [189, 449]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
    bar(k, 'back', [15, 12], [W - 15, 12], 0.7, 0, 0.3, m.inner);
  },
};
