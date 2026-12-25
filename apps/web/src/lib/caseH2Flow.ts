/**
 * NZXT's H2 Flow, a tall Mini-ITX case with the graphics card on its end behind the motherboard. From the true side and
 * front drawings in its manual, the drawing of its back (straightened) and NZXT's photos; see docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const FINE: Pattern = { k: 'round', p: 2.1, open: 0.42 };
const ROUND: Pattern = { k: 'round', p: 6.35, open: 0.54 };

const W = 181;
const D = 263;
/** Where the steel frame ends behind the front panel. */
const FRAME = 258;
/** The motherboard tray's face, and the shelf under the top fans. */
const TRAY = 82.7;
const SHELF = 38.5;
/** The bottom of the case, and where its legs end above their pads. */
const FLOOR = 416;
const LEG = 433;
/** The box that holds the graphics card's bracket: its front end, top, and glass-side wall (from the far side). */
const BOX = { x: 118, y: 371, z: 70 };
/** The middles of its three slots, from the far side: the first is nearest the tray. */
const SLOTS = [58, 37.7, 17.4];

const far = ([a, b, c, d]: Rect): Rect => [D - c, b, D - a, d];

export const H2_FLOW_TRAY: TrayDetails = {
  open: [
    { r: [30.8, 92.2, 144.7, 215.9], rad: 7 },
    { r: [10.4, 48.3, 102.3, 70.4], rad: 7 },
    { r: [24.3, 235.3, 152.3, 257.1], rad: 7 },
  ],
  // Beside the processor's opening: where the two cable straps loop through.
  cuts: [{ r: [148.4, 87.5, 159.5, 112.7], rad: 5 }, { r: [148.4, 195.5, 159.5, 220.7], rad: 5 }],
  holes: [[143.3, 289.3, 3]],
  press: [[22.7, 82.5, 164.3, 226], [8, 265, 128.5, 404]],
};

/** The spring clips the panels snap on to, on a post of the frame. */
function clip(k: CaseKit, f: 'side' | 'far', u: number, v: number) {
  const { m } = k;
  k.plate(f, [u - 4.6, v - 12.4, u + 4.6, v + 12.4], -5, -4.4, m.shell, [{ r: [u - 2.8, v - 9, u + 2.8, v + 9], rad: 1 }], 1);
  k.box(f, [u - 2.8, v - 9, u + 2.8, v + 9], -9, -8, m.dark);
  for (const y of [-5, 0, 5]) k.box(f, [u - 2.8, v + y - 1, u + 2.8, v + y + 1], -8, -5, m.shell);
}

/** The steel frame behind a side panel. */
function frame(k: CaseKit, f: 'side' | 'far') {
  const { m } = k;
  const u = (x: number) => (f === 'side' ? x : D - x);
  const r = (q: Rect): Rect => (f === 'side' ? q : far(q));
  k.plate(f, r([6, 3.4, FRAME, FLOOR]), -5, -3.6, m.inner, [{ r: r([20.5, 17.7, 243.5, 401.2]), rad: 2 }]);
  // The pressed bar along the top and bottom rails.
  k.plate(f, r([50.5, 6, 212, 14.4]), -3.6, -3.1, m.inner, [], 4);
  if (f === 'side') k.plate(f, r([29, 405, 235, 411]), -3.6, -3.1, m.inner, [], 3);
  // Down from the top rail to the shelf the fans stand on.
  k.box(f, r([8, 17.7, 250, SHELF]), -14, -12.8, m.inner);
  for (const x of [13.3, 250.3]) {
    for (const y of f === 'side' ? [278.5, 372] : [61.5, 352]) clip(k, f, u(x), y);
    for (const y of [10, 406.5]) (k.disc(f, u(x), y, 2.6, -3.6, -3, m.metal), k.disc(f, u(x), y, 1.1, -3, -2.9, m.dark));
    for (const y of f === 'side' ? [28, 260, 299, 342, 351.5] : [81.5, 332]) k.disc(f, u(x), y, 3, -3.6, -3.5, m.dark);
  }
}

/** The included riser: the holder under the motherboard's slot, three ribbons through the tray, and the slot for the card. */
function riser(k: CaseKit) {
  const { m } = k;
  const ribbon = k.paint('#1b1c20', { roughness: 0.75 });
  // On the motherboard's slot.
  k.plate('tray', [40, 230, 137, 233.4], 9, 22, m.dark);
  k.plate('tray', [43.7, 229, 133.5, 246], 22, 34, m.rubber, [], 3);
  for (const x of [43.7, 63.6, 91.4, 124.5]) k.plate('tray', [x, 228.4, x + 6, 246.6], 21.4, 35, m.dark, [], 3);
  // [from the back, wide, down to where it folds towards the back]
  for (const [x, w, y] of [[104, 18, 257], [73, 18, 288.5], [51, 12, 313]] as const) {
    k.box('tray', [x, 229.4, x + w, 245.6], 34, 34.6, ribbon);
    k.box('tray', [x, 246, x + w, 247], -4.6, 32, ribbon);
    k.box('tray', [x, 246, x + w, y - w / 2], -4.6, -3.8, ribbon);
    // Folded over at 45 degrees.
    k.plate('tray', [[13, y - w / 2], [x + w, y - w / 2], [x, y + w / 2], [13, y + w / 2]], -5.6, -4.7, ribbon);
    k.box('tray', [8.6, y - w / 2, 13, y + w / 2], -22, -4.7, ribbon);
  }
  // The slot the card pushes into, facing the front, on its board against the back.
  k.plate('tray', [6.4, 221.6, 8.6, 332], -26, -12, m.dark);
  k.plate('tray', [8.6, 236.5, 16.2, 326], -22.8, -15, m.rubber);
  k.box('tray', [16.2, 239, 16.3, 324], -19.4, -18.4, m.dark);
  k.plate('tray', [8.6, 228, 19, 236], -21.6, -16.2, m.dark, [], 2);
}

/** The two trays for 2.5" drives in the box under the power supply. */
function driveCage(k: CaseKit) {
  const { m } = k;
  const [x0, x1, y0, y1, d] = [7, 107.8, 380.4, 414, 88];
  k.plate('tray', [x0, y0, x1, y0 + 1.2], 1, d, m.shell);
  k.plate('tray', [x0, y0, x1, y1], d - 1.2, d, m.shell);
  for (const x of [23, 92]) (k.plate('tray', [x - 3, y0 - 0.4, x + 3, y0 + 2.4], d, d + 0.4, m.shell), k.disc('tray', x, 403, 1.7, d, d + 0.6, m.dark));
  k.plate('tray', [x0, y0, x1, y1], 1, 2, m.shell);
  // The plastic rails a drive slides in on, sticking out a little at the front.
  for (const y of [393, 409]) {
    for (const [a, b] of [[4, 12], [d - 12, d - 4]] as const) (k.box('tray', [x0, y - 1, x1 + 6, y + 1], a, b, m.trim), k.box('tray', [x1 + 1, y - 4, x1 + 6, y + 1], a, a + 3, m.trim));
    k.box('tray', [x0, y - 1, x0 + 2, y], 12, d - 12, m.trim);
  }
}

export const H2_FLOW: CaseStyle = {
  front1: FRAME,
  accent: '#4a3f9c',
  back: {
    slots: 0,
    vent: ROUND,
    covers: null,
    outline: [[1.5, 4], [66, 4], [66, 11.5], [115, 11.5], [115, 4], [W - 1.5, 4], [W - 1.5, LEG], [78.5, LEG], [78.5, 419], [22.5, 419], [22.5, LEG], [1.5, LEG]],
    areas: [
      { r: [12.6, 36, 66.6, 356], p: ROUND, rad: 1 },
      { r: [69, 36, 132.4, 59], p: ROUND, rad: 1 },
      { r: [135, 36, 169, 248], p: ROUND, rad: 1 },
      { r: [83.5, 229, 133, 247], p: ROUND, rad: 1 },
      { r: [158.4, 250, 169, 390], p: ROUND, rad: 1 },
      { r: [82, 251, 87.6, 390], p: ROUND, rad: 1 },
      { r: [90, 384.4, 138.4, 390], p: ROUND, rad: 1 },
      { r: [150, 384.4, 156, 390], p: ROUND, rad: 1 },
    ],
    // Under the power supply: a slot, and the three the graphics card's slot covers hook into.
    cuts: [{ r: [140.8, 385, 147.6, 402], rad: 3.4 }, ...SLOTS.map((z): Hole => ({ r: [z - 7, 366, z + 7, 369.5], rad: 0.8 }))],
  },
  tray: {
    outline: [[4, SHELF], [114, SHELF], [114, 66], [117, 69], [184, 69], [187.2, 72], [187.2, 122], [184, 126.6], [177, 127], [173.3, 131], [173.3, 176], [177, 181], [184, 181.4], [187.2, 186], [187.2, 250], [157.8, 280.3], [157.8, FLOOR - 1], [4, FLOOR - 1]],
  },
  front(k) {
    const { m } = k;
    const r: Rect = [17.6, 18.2, 163, 389.8];
    k.plate('front', [0, 3.4, W, LEG], -1.6, 0, m.shell, [{ r, rad: 2 }], 1);
    k.mesh('front', r, -0.8, FINE, [], 2);
    for (const e of [[0, 3.4, 1.6, LEG], [W - 1.6, 3.4, W, LEG], [1.6, LEG - 1.6, W - 1.6, LEG]] as Rect[]) k.box('front', e, FRAME - D, -1.6, m.shell);
    ports(k, 'front', 'u', 411, [['jack', 49.6], ['c', 65.3], ['usbY', 84.5], ['usbY', 105.7]], 0.1);
    // The power button: a plain disc with a light ring round it.
    k.disc('front', 127.2, 411, 8.1, 0, 0.3, k.paint('#e8eaee', { roughness: 0.4 }));
    k.disc('front', 127.2, 411, 7.2, 0.3, 0.9, m.trim);
    // The frame behind it, open for the bracket.
    k.plate('front', [3, 5, W - 3, LEG - 1], -6.6, FRAME - D - 0.2, m.inner, [{ r: [12, 42, 169, 379], rad: 3 }]);
    // The lift-out bracket for fans and a radiator: the fans stand in it, the radiator hangs on its far side.
    const back = 223.5 - D;
    const slots = [73.5, 142, 210.5, 279].flatMap((v) => [29, 38.4, 143, 152].map((u): Hole => ({ r: [u - 2.3, v, u + 2.3, v + 65.5], rad: 2.3 })));
    k.plate('front', [12.5, 45.6, 168.5, 375.8], back, back + 1.4, m.shell, [{ r: [45, 76.4, 136, 344.7], rad: 5 }, ...slots], 3);
    for (const u of [12.5, 167.1]) k.box('front', [u, 62, u + 1.4, 360], back + 1.4, -6.6, m.shell);
    for (const v of [45.6, 374.4]) k.box('front', [30, v, 151, v + 1.4], back + 1.4, -6.6, m.shell);
  },
  top(k) {
    const { m } = k;
    // The lift-off cover, over everything.
    const r: Rect = [11.5, 15, 245.5, W - 15];
    k.plate('top', [0, 0, D, W], -1.6, 0, m.shell, [{ r, rad: 1 }], 1.5);
    k.mesh('top', r, -0.8, FINE);
    for (const e of [[0, 0, D, 1.4], [0, W - 1.4, D, W], [0, 1.4, 1.4, W - 1.4], [D - 1.4, 1.4, D, W - 1.4]] as Rect[]) k.box('top', e, -3.4, -1.6, m.shell);
    // The shelf the fans stand on.
    k.plate('top', [4, 14, 256, W - 14], -SHELF - 1.4, -SHELF, m.inner, [{ r: [34, 46, 228, W - 46], rad: 4 }]);
    k.mesh('top', [34, 46, 228, W - 46], -SHELF - 0.7, ROUND, [], 4, m.inner);
    k.box('top', [254.6, 14, 256, W - 14], -SHELF, -6, m.inner);
    k.box('top', [4, 14, 5.4, W - 14], -SHELF, -6, m.inner);
  },
  bottom(k) {
    const { m } = k;
    const under = FLOOR - k.floor;
    // Open under the slots, for the graphics card's cables; fine mesh towards the front.
    const mesh: Rect[] = [[125, TRAY + 6, 246, W - 14], [160, 12, 246, TRAY]];
    k.plate('bottom', [2, 5, 256, W - 5], under - 1.4, under, m.shell, [{ r: [12, 8, BOX.x - 5, BOX.z - 3], rad: 2 }, ...mesh.map((r) => ({ r, rad: 2 }))]);
    for (const r of mesh) k.mesh('bottom', r, under - 0.7, FINE, [], 2);
    // Legs at the corners, the pair on the glass side wider, with rubber pads.
    for (const [r, pad] of [
      [[2, 5, 24, 22.5], [6, 8, 20, 20]],
      [[2, 125, 24, W - 5], [6, 88, 20, W - 9]],
      [[239, 5, 256.5, 40], [242, 8, 254, 38]],
      [[239, 139, 256.5, W - 5], [242, 142, 254, W - 9]],
    ] as [Rect, Rect][]) {
      k.plate('bottom', r, under, LEG - k.floor, m.shell, [], 1);
      k.plate('bottom', pad, LEG - k.floor - 0.4, k.H - k.floor, m.rubber, [], 3);
    }
    k.box('bottom', [2, 78.5, 8, 125], under, LEG - k.floor, m.shell);
  },
  sides(k, _L, { white, open }) {
    const { m } = k;
    frame(k, 'side');
    frame(k, 'far');
    // Corner strips behind the panels: the back's and the front's edges show beside them.
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 3.4, 7.4, LEG] : far([0, 3.4, 7.4, LEG]), -3.4, 0, m.shell);
    if (!open) {
      glassPanel(k, 'side', [7.9, 3.8, 255.1, 248.6], -3.4, 0, [16.5, 16.4, 16.5, 0.4], 0.6, m.shell);
      // The tab it is pulled open by, over the rear corner.
      k.plate('side', [-6.2, 17.5, 9, 54], -3.4, 1, m.shell, [], 4);
      // The mesh panel under the glass, with a leg down each end, its lower edge turned in.
      for (const x of [7.9, 238.6]) k.box('side', [x, 249, x + 16.5, LEG], -3.4, 0, m.shell);
      const r: Rect = [25.2, 250.4, 237.8, 410.4];
      k.plate('side', [24.4, 249, 238.6, 411.4], -1.5, 0, m.shell, [{ r }]);
      k.mesh('side', r, -0.7, FINE);
      const roll = k.lean(411.4, 0, 415, 3.4);
      k.plate(roll, [24.4, 0, 238.6, 4.9], -1.2, 0, m.shell);
      k.plate('side', [215.9, 329.7, 238.6, 389.8], 0, 1.2, m.shell, [], 3);
      k.text('side', 'NZXT', 227.4, 359.7, 12.6, 1.35, { weight: 900, turn: Math.PI / 2, color: k.shade(white ? -0.3 : 0.28) });
    }
    // The far side: one sheet, perforated, the name pressed in beside the mesh.
    const p: Rect = [22.5, 20, 219, 392];
    k.plate('far', far([7.9, 3.8, 255.1, 414.7]), -1.6, 0, m.shell, [{ r: far(p), rad: 1 }], 0.6);
    k.mesh('far', far(p), -0.8, FINE);
    k.text('far', 'NZXT', D - 236, 351, 17, 0.1, { weight: 900, turn: Math.PI / 2, color: k.shade(white ? -0.08 : 0.07) });
  },
  inside(k, L, { white }) {
    const { m } = k;
    // Two ridges pressed in the tray behind the power supply.
    for (const y of [285.7, 359.6]) (k.plate('tray', [20.7, y - 10.2, 118.2, y + 10.2], 0, 2.6, m.inner, [], 10), k.plate('tray', [26.5, y - 4, 112.4, y + 4], 2.6, 4.6, m.inner, [], 4));
    riser(k);
    driveCage(k);
    // Cable straps: one down the tray under the board, two round its front edge from behind.
    const strap = k.paint(white ? '#e4e6ea' : '#202227', { roughness: 0.9 });
    const ink = white ? '#8b9098' : '#565b64';
    k.plate('tray', [137, 283, 149.6, 367.4], 1, 2.6, strap, [], 1);
    k.text('tray', 'NZXT', 143.3, 302, 6, 2.7, { weight: 900, turn: Math.PI / 2, color: ink });
    k.plate('tray', [133.2, 357.5, 153.7, 369.3], 2.6, 3.6, m.inner, [{ r: [137.4, 360, 149.2, 366.8] }], 1);
    for (const y of [100, 208.6]) {
      k.box('tray', [145, y - 6.3, 189, y + 6.3], -4, -2.4, strap);
      k.box('tray', [187.6, y - 6.3, 189, y + 6.3], -2.4, 1.6, strap);
      k.box('tray', [145, y - 6.3, 151, y + 6.3], 0.2, 1.4, strap);
    }
    // The box for the graphics card's bracket, its ports facing down through the floor.
    const z = (a: number, b: number) => [a - TRAY, b - TRAY] as const;
    k.box('tray', [5, BOX.y, BOX.x, FLOOR - 1], ...z(BOX.z - 1.4, BOX.z), m.shell);
    k.box('tray', [5, BOX.y, BOX.x, FLOOR - 1], ...z(6, 7.4), m.shell);
    k.box('tray', [BOX.x - 1.4, BOX.y, BOX.x, FLOOR - 1], ...z(7.4, BOX.z - 1.4), m.shell);
    SLOTS.forEach((c, i) => {
      if (L.taken && i <= L.taken[1]) return;
      // A vented cover, screwed down at the front end.
      const at = k.slope([6, BOX.y], [BOX.x, BOX.y]);
      const u = W - c;
      k.plate(at, [u - 9.4, 0, u + 9.4, BOX.x - 6], 0, 1, m.shell, [{ r: [u - 6.5, 8, u + 6.5, 92], rad: 2 }]);
      k.mesh(at, [u - 6.5, 8, u + 6.5, 92], 0.5, { k: 'round', p: 6.8, open: 0.5 }, [], 2);
      k.disc(at, u, 104, 3, 1, 2.8, m.dark);
    });
    // Loops for cable ties down the outside of the back.
    for (const y of [178.5, 250, 317.5, 387]) {
      for (const e of [-12, 9]) k.box('back', [71, y + e, 77.8, y + e + 3], 0, 3.4, m.shell);
      k.box('back', [71, y - 9, 77.8, y + 9], 2.4, 3.4, m.shell);
    }
    for (const [u, y] of [[11, 9], [170, 9], [26, 32.5], [90.8, 32], [155, 32], [74.5, 62], [74.5, 159], [74.5, 368], [15, 376], [58, 376], [85, 408], [95.6, 397], [160, 397], [166, 408], [15.4, 409], [15.4, 424], [95.6, 426], [160, 426]] as Pt[]) (k.disc('back', u, y, 2.7, 0, 0.8, m.metal), k.disc('back', u, y, 1.1, 0.8, 0.9, m.dark));
    k.plate('back', [90, 407, 156.5, 422], 0, 0.2, k.paint('#e9eaec', { roughness: 0.7 }));
  },
};
