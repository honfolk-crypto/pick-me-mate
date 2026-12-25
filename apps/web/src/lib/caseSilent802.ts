/**
 * be quiet!'s Silent Base 802, with a window or a solid side: a tower with its long edges cut off, meshed strips either
 * side of the front, a back set deep into the frame, and a loop to stand on along each side. Read off be quiet!'s own
 * straight-on pictures of the front, back, roof and main side (the motherboard's screws set the scale inside) and its
 * exploded views; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The motherboard's corner: the tray was read from there. */
const [BX, BY] = [37, 88.5];
const r = (a: number, b: number, c: number, e: number, rad = 1): Hole => ({ r: [a + BX, b + BY, c + BX, e + BY], rad });
const box = (a: number, b: number, c: number, e: number): Rect => [a + BX, b + BY, c + BX, e + BY];
const at = (list: Pt[]): Pt[] => list.map(([x, y]) => [x + BX, y + BY]);
/** Two flat slots with a bridge between them for a cable tie: lying, by the first one's corner, and standing. */
const lying = (x: number, y: number): Hole[] => [r(x, y, x + 17, y + 1.8, 0.8), r(x, y + 5, x + 17, y + 6.8, 0.8)];
const standing = (x: number, y: number): Hole[] => [r(x, y, x + 1.8, y + 17, 0.8), r(x + 5, y, x + 6.8, y + 17, 0.8)];

export const SILENT_802_TRAY: TrayDetails = {
  open: ([[5, 86.5], [109, 189], [211, 290]] as Pt[]).map(([y0, y1]) => ({ r: box(249, y0, 277, y1), rad: 14, grommet: 1 as const })),
  cuts: [
    // Behind the processor, with a corner left for the board's screw.
    { pts: at([[24.5, 18], [190.5, 18], [190.5, 149], [141, 149], [141, 169], [24.5, 169]]) },
    // The drive cage goes through the lower one.
    r(296, 258, 396, 289, 1),
    r(321, 250.5, 376, 253.5, 1),
    ...lying(5, 3.2),
    ...lying(110.5, 3.2),
    ...lying(200.5, 3.2),
    ...lying(32.5, 284.2),
    ...lying(110.5, 284.2),
    ...lying(200.5, 284.2),
    ...standing(233, 16),
    ...standing(233, 86.5),
    ...standing(233, 192.5),
    ...standing(233, 264.5),
    ...standing(416, 192.5),
    r(123.5, 179, 128.5, 187, 0.5),
    r(123.5, 261, 128.5, 269, 0.5),
    r(18, 178, 22.5, 187, 0.5),
    r(18, 261, 22.5, 270, 0.5),
    // Between the tray's lower edge and the power supply's cover.
    r(62, 304.5, 428, 309, 1),
  ],
  wells: at([[207, 89], [200.5, 224]]),
  screws: at([[96, 224]]),
  taps: at([[165, 210], [165, 230], [11, 210], [303, 64], [382, 64], [303, 120], [382, 120], [303, 175.5], [382, 175.5], [303, 231], [382, 231]]),
  holes: at([[148, 199], [148, 224.5]]).map(([x, y]) => [x, y, 4] as [number, number, number]).concat(at([[414.5, 3], [414.5, 34], [414.5, 46], [427, 3], [427, 28.5], [427, 46], [414.5, 251], [427, 251], [427, 268], [414.5, 294], [427, 294]]).map(([x, y]) => [x, y, 2.2])),
  press: [box(15, 175, 209, 273), box(160, 194, 170, 244), box(280, 3, 407, 293), ...[5, 65.5, 121, 177].map((y, i) => box(284, y, 401, y + (i === 0 ? 54 : 49)))],
};

const W0 = 245;
/** The cut-off edges: how far they reach in from the side, and where they end above and below. */
const EDGE = 33;
const [TOP_IN, TOP_OUT, LOW_OUT, LOW_IN] = [5, 28, 506, 530];
/** The meshed strips slant back from the front, from here to here (mm from the back). */
const [WING_X, FACE_X] = [519, 537];
const SLANT = Math.hypot(FACE_X - WING_X, EDGE);
/** The side panel ends here, and the plastic front starts. */
const PANEL = 503;
const MESH: Pattern = { k: 'round', p: 3, open: 0.46 };
const HEX: Pattern = { k: 'hex', p: 7.6, open: 0.7 };
/** The wide ribs behind the front mesh and in the floor's filter. */
const RIBS: Pattern = { k: 'hex', p: 66, open: 0.87 };
/** The slots and ports lie at the bottom of this well in the back. */
const WELL: Rect = [33, 79, 218, 398];
const BAND: Pt[] = [[83, 17], [167, 17], [231, 55], [231, 74.5], [14, 74.5], [14, 55]];
const VENT: Pt[] = [[119, 101], [213, 101], [213, 113], [216, 113], [216, 214], [213, 214], [213, 228], [119, 228], [119, 214], [103, 214], [103, 113], [119, 113]];

/** A leaning plane like the kit's own, on the far side: u runs from the front. */
const farLean = (k: CaseKit, h0: number, in0: number, h1: number, in1: number) => {
  const x = new THREE.Vector3(-1, 0, 0);
  const y = new THREE.Vector3(0, h1 - h0, in0 - in1).normalize();
  return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(k.D / 2, k.H / 2 - h0, in0 - k.W / 2);
};

export const SILENT_802: CaseStyle = {
  front1: 500,
  trayEnd: 469,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 90,
    vertical: 2,
    vertAt: [177.5, 275, 217, 368],
    vent: HEX,
    ventPts: VENT,
    ventScrews: [[104.5, 103], [112.5, 112], [104.5, 226], [112.5, 217]],
    covers: { k: 'hex', p: 3.5, open: 0.66 },
    sunk: { d: 31, pts: [[WELL[0], WELL[1]], [WELL[2], WELL[1]], [WELL[2], WELL[3]], [WELL[0], WELL[3]]] },
    outline: [[EDGE, 3], [W0 - EDGE, 3], [W0 - 4, 26], [W0 - 4, 507], [W0 - EDGE, 530], [EDGE, 530], [4, 507], [4, 26]],
    cuts: [{ pts: BAND }],
  },
  tray: {},
  shroud: {
    top: [],
    side: [],
    mat: 'inner',
    edge: 9,
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel front behind it all, with its long slots for the fans' screws and the opening down at the drive cage.
    const slots: Hole[] = [58, 67, W - 68, W - 59].flatMap((u) => Array.from({ length: 6 }, (_, i): Hole => ({ r: [u - 2, 48 + i * 71, u + 2, 106 + i * 71], rad: 2 })));
    const waist = (y0: number, y1: number): Pt[] => [[76, y0], [W - 76, y0], [W - 76, y0 + 18], [W - 82, y0 + 26], [W - 82, y1 - 26], [W - 76, y1 - 18], [W - 76, y1], [76, y1], [76, y1 - 18], [82, y1 - 26], [82, y0 + 26], [76, y0 + 18]];
    k.plate('front', [34, 26, W - 34, 526], 493.4 - D, 495 - D, m.inner, [...slots, ...([[42, 178], [184, 320], [326, 476]] as Pt[]).map(([a, b]): Hole => ({ pts: waist(a, b) })), { r: [70, 484, W - 70, 516], rad: 8 }], 2);
    // The plastic shaft from the steel to the front, and the frame at its mouth.
    for (const s of [0, 1]) k.box('front', s ? [W - 41, 13, W - 39, 502] : [39, 13, 41, 502], 495 - D, -4, m.shell);
    k.box('front', [39, 11, W - 39, 13], 495 - D, -4, m.shell);
    k.plate('front', [EDGE, 6, W - EDGE, LOW_IN], -4, -2, m.shell, [{ r: [43, 14, W - 43, 500] }]);
    // The mesh, with the wide ribs that carry its filter behind it.
    const sheet: Rect = [43.5, 15, W - 43.5, 499];
    k.plate('front', [41, 13, W - 41, 501], -1.6, 0, m.shell, [{ r: sheet }]);
    k.mesh('front', sheet, -0.4, MESH);
    k.mesh('front', sheet, -5, { k: 'square', p: 1.5, open: 0.62 }, [], 0, m.dark);
    k.mesh('front', sheet, -4, RIBS, [], 0, k.paint(k.shade(-0.12)));
    const badge: Rect = [101.5, 447, 143.5, 459.5];
    k.plate('front', badge, -0.4, 0.5, o.white ? m.shell : k.paint(k.shade(-0.06)), [], 1.5);
    k.text('front', 'be quiet!', W / 2, 453, 7, 0.6, { weight: 800, spacing: -0.02, color: o.white ? k.shade(-0.3) : '#f2f3f5' });
    // The roof rolls over into the front, and the filter's handle rolls under it.
    const across = (list: Pt[], a: number, b: number) => list.map(([x, y]) => [a, W / 2, b].map((w): [number, number, number] => [x, y, W - w]));
    k.skin(across(Array.from({ length: 9 }, (_, i): Pt => [527 + 12 * Math.sin((i * Math.PI) / 16), 13 - 12 * Math.cos((i * Math.PI) / 16)]), EDGE, W - EDGE), m.shell);
    k.skin(across([[538.6, 501.5], [533, 504], [530.5, 508.5], [531.5, 514], [536, 518.5], [538.8, 523], [538, 530], [533, 534]], 41, W - 41), m.shell);
    // The slanted strips either side: mesh in a frame, black on both colours.
    const s = SLANT / EDGE;
    const grille: Pt[] = [[7, 32], [27, 17.5], [27, 514], [7, 500]];
    for (const far of [0, 1]) {
      const f: Face = far ? k.corner([FACE_X, W - EDGE], [WING_X, W]) : k.corner([WING_X, 0], [FACE_X, EDGE]);
      const p = (l: Pt[]) => l.map(([w, y]): Pt => [far ? SLANT - w * s : w * s, y]);
      k.plate(f, p([[0, TOP_OUT], [EDGE, TOP_IN], [EDGE, LOW_IN], [0, LOW_OUT]]), -2, 0, m.shell, [{ pts: p(grille) }]);
      k.plate(f, p(grille), -8, -7, m.dark);
      k.mesh(f, p(grille), -0.8, { k: 'round', p: 3.6, open: 0.5 }, [], 0, m.dark);
      // The plastic round the corner, back to the side panel.
      k.box(far ? 'far' : 'side', far ? [D - WING_X, TOP_OUT, D - PANEL - 0.6, LOW_OUT] : [PANEL + 0.6, TOP_OUT, WING_X, LOW_OUT], -2, 0, m.shell);
    }
  },
  top(k) {
    const { W, m } = k;
    const cover: Rect = [35, 54.5, 457, 185.5];
    const vent: Pt[] = [[46, 67], [354, 67], [367, 80], [446, 80], [446, 172], [46, 172], [46, 141], [52, 135], [52, 104], [46, 98]];
    const y = -1;
    k.plate('top', [0, EDGE, 527, W - EDGE], y - 2, y, m.shell, [{ r: cover, rad: 4 }]);
    for (const z of [EDGE, W - EDGE]) k.box('top', [0, z - 0.8, 530, z + 0.8], -TOP_IN - 3, y, m.shell);
    k.box('back', [EDGE, 1.2, W - EDGE, 14], -1.5, 0.2, m.shell);
    for (const u of [92, 153]) k.disc('back', u, 8, 3, 0.2, 1.4, m.dark);
    // The lift-off cover in a dark joint, the name pressed in beside its mesh.
    k.plate('top', cover, y - 2.6, y - 1.6, m.dark, [{ pts: vent }], 4);
    k.plate('top', [cover[0] + 0.9, cover[1] + 0.9, cover[2] - 0.9, cover[3] - 0.9], y - 1.6, y, m.shell, [{ pts: vent }], 3.4);
    k.mesh('top', vent, y - 1, { k: 'round', p: 2.4, open: 0.45 });
    k.text('top', 'be quiet!', 404, 69.5, 12, y + 0.1, { weight: 800, spacing: -0.02, color: k.shade(-0.2) });
    // Under it the steel roof, all six-sided holes.
    k.plate('top', [4, 36, 492, W - 36], -9.5, -8, m.inner, [{ r: [38, 58, 456, 182], rad: 3 }], 1);
    k.mesh('top', [38, 58, 456, 182], -8.8, { k: 'hex', p: 11, open: 0.72 }, [], 3, m.inner);
    // The row of ports, from the fan slider on the glass side to the two USB sockets.
    const dark = k.paint('#1b1c1f', { roughness: 0.55 });
    const px = 494;
    ports(k, 'top', 'v', px, [['usb', 58], ['usb', 70], ['jack', 144], ['jack', 156], ['c', 170]], y, true);
    for (const z of [84, 96]) (k.ring('top', px, z, 3.6, 0.5, y + 0.3, dark), k.disc('top', px, z, 3.2, y, y + 0.7, dark));
    k.plate('top', [px - 14, 105.5, px + 14, 134.5], y, y + 0.4, k.paint(k.shade(-0.12)), [], 5);
    k.plate('top', [px - 9.5, 110, px + 9.5, 130], y + 0.4, y + 1.6, dark, [], 3);
    const ink = k.paint('#8d9198');
    k.ring('top', px, 120, 4.6, 0.8, y + 1.7, ink);
    k.box('top', [px - 5.6, 119.6, px, 120.4], y + 1.6, y + 1.8, ink);
    k.plate('top', [px - 6.5, 178.5, px + 6.5, 185.5], y, y + 0.3, dark, [], 1);
    k.box('top', [px - 5, 179.5, px + 1, 184.5], y + 0.3, y + 2, m.dark);
    for (let i = 0; i < 4; i++) k.disc('top', px - 5 + i * 3.4, 188.5, 0.5, y, y + 0.1, ink);
  },
  bottom(k) {
    const { W, H, m } = k;
    const f: Rect = [30, 46, 480, W - 46];
    k.plate('bottom', [2, EDGE, 530, W - EDGE], -1.6, 0, m.shell, [{ r: f, rad: 4 }]);
    k.mesh('bottom', f, -1, { k: 'hex', p: 6, open: 0.62 }, [], 4, m.inner);
    // The filter that slides out to the front: fine mesh on wide six-sided ribs.
    k.plate('bottom', [22, 40, 520, W - 40], 0, 2.4, m.dark, [{ r: [30, 48, 500, W - 48], rad: 2 }], 3);
    k.mesh('bottom', [30, 48, 500, W - 48], 1, { k: 'square', p: 1.5, open: 0.55 }, [], 2, m.dark);
    k.mesh('bottom', [30, 48, 500, W - 48], 2, { k: 'hex', p: 60, open: 0.86 }, [], 2, m.dark);
    // Its cut-off lower edges, and a loop to stand on along each: a flat bar that leans out past the case's side.
    const [y0, in0, y1, in1] = [518, 30, H - 1, -12];
    const len = Math.hypot(y1 - y0, in0 - in1);
    const outer: Pt[] = [[56, 0], [453, 0], [441, len * 0.55], [424, len], [85, len], [68, len * 0.55]];
    const inner: Pt[] = [[80, 8], [429, 8], [419, len * 0.48], [408, len * 0.62], [101, len * 0.62], [90, len * 0.48]];
    for (const far of [0, 1]) {
      const z = (w: number) => (far ? w : W - w);
      const row = (w: number, y: number): [number, number, number][] => (far ? [WING_X + (18 * w) / EDGE, 0] : [0, WING_X + (18 * w) / EDGE]).map((x) => [x, y, z(w)]);
      k.skin([row(0, LOW_OUT), row(EDGE, LOW_IN), row(EDGE + 6, LOW_IN + 2)], m.shell);
      const face: Face = far ? farLean(k, y0, in0, y1, in1) : k.lean(y0, in0, y1, in1);
      const p = (l: Pt[]) => (far ? l.map(([x, v]): Pt => [k.D - x, v]) : l);
      k.plate(face, p(outer), -3, 3, m.shell, [{ pts: p(inner) }]);
      // Its lower edge turns out and lies on the desk, on two rubber pads.
      k.taper('bottom', far ? [85, -18, 424, 2] : [85, W - 2, 424, W + 18], far ? [90, -18, 419, 4] : [90, W - 4, 419, W + 18], 13, 20, m.shell);
      for (const x of [94, 360]) k.box('bottom', far ? [x, -14, x + 55, 0] : [x, W, x + 55, W + 14], 20, 21, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      // The steel frame the panel hangs on, with a row of holes along its top.
      const holes: Hole[] = [{ r: u(24, 62, 470, 398), rad: 4 }, { r: u(24, 408, 470, 498), rad: 3 }, ...Array.from({ length: 34 }, (_, i): Hole => ({ r: u(34 + i * 12.6, 46, 42 + i * 12.6, 54), rad: 2 }))];
      k.plate(f, u(4, 34, 500, 506), -7, -5.6, m.inner, far ? [{ r: u(24, 62, 470, 498), rad: 4 }, ...holes.slice(2)] : holes, 2);
      if (!far && o.open) continue;
      // The panel: its cap runs over the case's cut-off edge.
      const z = (w: number) => (far ? w : W - w);
      const row = (x0: number, x1: number, y: number, w: number): [number, number, number][] => (far ? [x1, x0] : [x0, x1]).map((x) => [x, y, z(w)]);
      k.skin([row(3, FACE_X, TOP_IN, EDGE), row(0, WING_X, TOP_OUT, 0)], m.shell);
      k.box(f, u(0, TOP_OUT, PANEL, 45), -2.5, 0, m.shell);
      k.box(f, u(0, 491, PANEL, LOW_OUT), -2.5, 0, m.shell);
      if (!far && o.side !== 'solid') glassPanel(k, 'side', [0.8, 45.4, PANEL, 490.6], -4, 0, [21, 20, 20, 20], 1);
      else k.plate(f, u(0.8, 45.4, PANEL, 490.6), -1.4, 0, m.shell, [], 1);
    }
  },
  inside(k) {
    const { m } = k;
    // In the back: the vents over the well, what stands round the upright slots, and the screws of the bracket for the power supply.
    k.mesh('back', BAND, -0.8, HEX);
    const w = -31;
    k.box('back', [172, 268, 217.5, 270], w, w + 12, m.shell);
    for (const [u, y] of [[178, 262], [190, 262], [207, 262]] as Pt[]) (k.disc('back', u, y, 2.6, w, w + 4, m.metal), k.disc('back', u, y, 4.4, w + 4, w + 8, m.dark, 4.1));
    for (const [u, y] of [[170, 292], [170, 372], [168, 252], [124, 240]] as Pt[]) k.disc('back', u, y, 2.6, w, w + 1.2, m.metal);
    const plate: Pt[] = [[55, 429], [196, 429], [212, 443], [212, 524], [39, 524], [39, 443]];
    const smaller: Pt[] = [[55.5, 430], [195.5, 430], [211, 443.6], [211, 523], [40, 523], [40, 443.6]];
    k.plate('back', plate, 0, 0.25, k.paint(k.shade(-0.3)), [{ pts: smaller }]);
    for (const u of [46, 205]) for (const y of [445, 513]) thumb(k, 'back', u, y, 10.5);
    for (const [u, y] of [[17, 187], [17, 300], [228, 187], [228, 300], [17, 401], [228, 401]] as Pt[]) k.disc('back', u, y, 2.8, 0, 0.9, m.dark);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.plate('back', ([[92 + i * 5, 520], [94.5 + i * 5, 520], [94.5 + i * 5, 526 - i], [92 + i * 5, 527 - i]] as Pt[]).map(([u, y]): Pt => [W0 / 2 - s * u, y]), 0, 0.2, m.dark);
    // The plate behind the processor that holds two small drives, and the one below it.
    k.plate('tray', box(16, 42, 212, 135.5), -6, -4.6, m.inner, [r(34.5, 59.5, 84.5, 119, 3), r(125, 59.5, 174, 119, 3), ...[51, 127].flatMap((y) => at([[30, y], [92, y], [119, y], [181, y]]).map((c): Hole => ({ c, rad: 1.6 })))], 2);
    // Rims of the cable holes, standing off the tray, with the slits across the rubber.
    const rubber = m.rubber;
    for (const [y0, y1] of [[5, 86.5], [109, 189], [211, 290]] as Pt[]) {
      k.plate('tray', box(243.5, y0 - 5.5, 282, y1 + 5.5), 0, 1.4, m.inner, [r(249, y0, 277, y1, 14)], 19);
      for (const t of [0.32, 0.64]) k.box('tray', box(249.5, y0 + (y1 - y0) * t, 276.5, y0 + (y1 - y0) * t + 0.8), 1.2, 1.5, rubber);
    }
    // The drive cage in its opening: a steel frame with a tray's end in it.
    frame(k, 'tray', box(296, 258, 396, 289), 5, 0, 3, m.inner);
    k.box('tray', box(299, 262, 393, 287), -34, -28, m.dark);
    // In the power supply's cover: the joint round the lid that lifts out for a fan.
    const lid: Rect = [286, 58, 436, 204];
    k.plate('top', lid, -401, -400.7, k.paint(k.shade(-0.3)), [{ r: [lid[0] + 0.9, lid[1] + 0.9, lid[2] - 0.9, lid[3] - 0.9], rad: 3 }], 4);
    // The end pieces of the cover over the power supply, and the name pressed in its side.
    k.text('side', 'be quiet!', 258, 438, 20, -8.9, { weight: 700, spacing: -0.02, color: k.shade(-0.22) });
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // The bracket the top fans hang on: it slides out to the main side.
    k.plate('top', [28, 60, 470, 215], -15, -13.6, m.inner, [{ r: [36, 72, 462, 203], rad: 3 }], 2);
    for (const x of [166, 312]) k.plate('top', [x, 66, x + 10, 209], -15, -13.6, m.inner);
  },
};
