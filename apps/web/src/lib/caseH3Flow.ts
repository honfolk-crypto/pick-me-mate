/** NZXT's H3 Flow, from the straight-on drawings in its manual and NZXT's photos; see docs/CASE_LOOKS.md. All sizes in mm. */
import type { Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import { sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];
const FINE: Pattern = { k: 'round', p: 2, open: 0.42 };
const ROUND: Pattern = { k: 'round', p: 7.4, open: 0.62 };

export const H3_FLOW: CaseStyle = {
  front1: 382,
  accent: '#4a3f9c',
  back: {
    slots: 4,
    slotW: 98,
    vent: ROUND,
    ventPts: [[107, 33], [190, 33], [190, 72], [202, 80], [202, 148], [190, 156], [190, 175], [107, 175], [107, 156], [95, 148], [95, 80], [107, 72]],
    covers: { k: 'round', p: 7.4, open: 0.6 },
    areas: [{ r: [187, 180, 209, 274], p: ROUND }],
  },
  tray: {},
  shroud: {
    open: 1,
    top: [
      { r: [44, 88, 274, 195], p: ROUND },
      { r: [46, 51, 125, 72] },
      { r: [153, 51, 232, 72] },
      // Left open for a radiator at the front.
      { r: [310, 50, 372, 200] },
    ],
    side: [],
  },
  front(k) {
    const { W, H, D, m } = k;
    const r: Rect = [18.5, 20.5, W - 18.5, 367];
    k.plate('front', [0, 0, W, H - 3], -2, 0, m.shell, [{ r }], 1);
    k.mesh('front', r, -0.8, FINE);
    for (const e of [[0, 0, 2, H - 3], [W - 2, 0, W, H - 3], [2, 0, W - 2, 2], [2, H - 5, W - 2, H - 3]] as Rect[]) k.box('front', e, -6.4, -2, m.shell);
    k.text('front', 'NZXT', W / 2, 381.5, 12, 0.15, { weight: 900, spacing: 0.04, color: k.shade(-0.2) });
    // The frame the fans screw to: one opening, narrower where the pairs of slots for 120 and 140 mm fans are.
    const slots = [80, 198, 319].flatMap((v) => [50, 60, 160, 170].map((u) => ({ r: [u, v - 15, u + 5, v + 15] as Rect, rad: 2.4 })));
    const half: Pt[] = [[68, 58], [68, 99], [43, 103], [43, 176], [68, 180], [68, 216], [43, 220], [43, 296], [68, 300], [68, 337]];
    k.plate('front', [2, 2, W - 2, H - 4], 370 - D, 371.5 - D, m.inner, [{ pts: [...half, ...half.map(([u, v]): Pt => [W - u, v]).reverse()] }, ...slots], 2);
    for (const g of [2, W - 3.5]) k.box('front', [g, 2, g + 1.5, H - 4], 371.5 - D, -6.4, m.inner);
  },
  top(k) {
    const { W, m } = k;
    const field: Rect = [14, 58, 373, W - 6];
    const r: Rect = [28, 69, 360, W - 15];
    k.plate('top', [k.rx, 0, 382, W], -2, 0, m.shell, [{ r: field, rad: 5 }], 1);
    // The lift-out panel lies a little lower.
    k.plate('top', field, -2.4, -0.6, m.shell, [{ r, rad: 1 }], 5);
    k.mesh('top', r, -1.4, FINE);
    // The steel roof under it: six windows by two, and rows of slots for the fans down both sides.
    const roof: Hole[] = Array.from({ length: 6 }, (_, i) => 24 + i * 57.5).flatMap((x): Hole[] => [
      ...[99, 149].map((z) => ({ r: [x, z, x + 52.5, z + 45] as Rect, rad: 4 })),
      ...[77, 83.5, 90, 199, 205.5, 212].map((z) => ({ r: [x + 5, z, x + 47.5, z + 3.2] as Rect, rad: 1.6 })),
    ]);
    k.plate('top', [k.rx + 2, 60, 378, W - 4], -9, -7.5, m.inner, roof, 3);
    ports(k, 'top', 'u', 21, [['power', 370, 12], ['usb', 344], ['c', 321.6]], 0.15);
  },
  bottom(k) {
    const { W, H, m } = k;
    k.plate('bottom', [k.rx, 0, 382, W], -2, 0, m.shell);
    for (const x of [10, 361]) for (const z of [12, W - 26]) k.plate('bottom', [x, z, x + 18.5, z + 14], 0, H - k.floor, m.rubber, [], 2);
  },
  sides(k) {
    const { W, D, H, m } = k;
    sideFrame(k, 382, [20.3, 16, 369.6, 288]);
    glassPanel(k, 'side', [k.rx, 1, 382, 290.5], -4, 0, [19.5, 16, 12.5, 3], 1, m.shell);
    // Legs either side of the strip under the glass.
    k.box('side', [k.rx, 291.2, 21.7, H - 3], -4, 0, m.shell);
    k.box('side', [367.5, 291.2, 382, H - 3], -4, 0, m.shell);
    k.plate('side', [[21.7, 371.8], [32.3, 371.8], [32.3, H - 3], [21.7, H - 3]], -24, -1, m.shell);
    k.plate('side', [[357, 371.8], [367.5, 371.8], [367.5, H - 3], [357, H - 3]], -24, -1, m.shell);
    // The mesh strip, rolled in along its lower edge.
    const s: Rect = [23.2, 292.5, 366, 357];
    k.plate('side', [21.7, 291.2, 367.5, 357.2], -1.5, 0, m.shell, [{ r: s, rad: 0.5 }]);
    k.mesh('side', s, -0.7, FINE);
    const roll = k.lean(357, 0, 372, 9);
    k.plate(roll, [21.7, 0, 367.5, 17.4], -1.5, 0, m.shell, [{ r: [23.2, 0.6, 366, 15.8], rad: 0.5 }]);
    k.mesh(roll, [23.2, 0.6, 366, 15.8], -0.7, FINE);
    k.box('side', [32.3, 371, 357, H - 3], -24, -22, m.shell);
    k.box('side', [21.7, 370.6, 367.5, 372], -22, -9.5, m.shell);
    // The tab the glass is pulled open by.
    k.plate('side', [k.rx - 8, 17, k.rx + 3, 53], -4, 0.4, m.shell, [], 2);
    const v: Rect = [28, 286, 364, 372];
    k.plate('far', [D - 382, 0, D - k.rx, H - 3], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
    k.mesh('far', v, -1, FINE);
    for (const y of [39, 357]) thumb(k, 'back', 8, y, 11);
  },
  inside(k) {
    const { m } = k;
    // The steel folded back under the processor's opening, and the name down the front of the tray.
    k.plate('tray', [[53.2, 188.3], [53.2, 186], [61, 177.6], [173.5, 177.6], [181.7, 186], [181.7, 188.3]], -8, -7, m.inner);
    k.text('tray', 'NZXT', 297.5, 139, 22, 0.1, { weight: 800, turn: Math.PI / 2, color: k.shade(-0.12) });
    // The cover beside the slots, its flange, and the screws on the back.
    k.plate('back', [151, 181, 184, 281], 0.6, 1.8, m.shell, [{ r: [162, 184, 176, 187], rad: 1.4 }, { r: [161, 275, 175, 278], rad: 1.4 }], 1);
    k.box('back', [147, 190, 151, 273], 0, 10, m.shell);
    for (const [z, y] of [[178, 185.5], [177.5, 276.5]] as const) thumb(k, 'back', z, y, 3);
    for (const [z, y] of [[32, 9], [115, 9], [198, 9], [29, 39], [28, 158], [28, 278], [48, 296], [121, 296], [193, 296], [210, 296], [191, 367], [182, 385], [206, 385], [15, 389]] as const) k.disc('back', z, y, 2.9, 0, 0.9, m.dark);
  },
};
