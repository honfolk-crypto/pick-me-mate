/**
 * be quiet!'s Shadow Base 800, 800 DX and 800 FX: a wide tower whose front bows out between two slanted, vented sides,
 * lit along their edges on the DX and FX. Read off be quiet!'s own straight-on pictures of the front, back, roof and
 * open main side (the motherboard's screws set the scale inside); sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The motherboard's corner: the tray was read from there. */
const [BX, BY] = [17.6, 68.5];
const r = (a: number, b: number, c: number, e: number, rad = 1): Hole => ({ r: [a + BX, b + BY, c + BX, e + BY], rad });
const at = (list: Pt[]): Pt[] => list.map(([x, y]) => [x + BX, y + BY]);
/** Two flat slots with a bridge between them for a cable tie: lying, by the first one's corner, and standing. */
const lying = (x: number, y: number, len = 27, gap = 7.7): Hole[] => [r(x, y, x + len, y + 3.3, 1.6), r(x, y + gap, x + len, y + gap + 3.3, 1.6)];
const standing = (x: number, y: number, len = 26): Hole[] => [r(x, y, x + 3.3, y + len, 1.6), r(x + 7, y, x + 10.3, y + len, 1.6)];

export const SHADOW_800_TRAY: TrayDetails = {
  cuts: [
    // Behind the processor, and for the processor's cables above the board.
    r(38, 16, 200, 154, 3),
    r(56, -37, 81, -4, 3),
    // Along the top, where the tray is bent over.
    r(99, -36.5, 283, -33, 1),
    r(328, -37, 402, -33, 1),
    // For the cables beside the board: a narrow one, and a long one with the drive plate behind it.
    r(286, 54, 303, 214, 3),
    { pts: at([[319, 33], [420, 33], [432, 45], [432, 288], [326, 288], [319, 281]]) },
    // Behind the front fans.
    r(450, -20.5, 469, 38, 4),
    r(450, 84.5, 469, 182.5, 4),
    r(450, 228, 469, 316, 4),
    ...lying(102.5, -24),
    ...lying(275, -23),
    ...lying(379, -23),
    ...lying(71, 311.5),
    ...lying(261, 314),
    ...lying(414, 314),
    ...standing(4.2, -6),
    ...standing(4.2, 127),
    ...standing(4.2, 252),
    ...[193, 44].flatMap((x) => [169.5, 184].map((y) => r(x, y, x + 16.5, y + 4.3, 0.5))),
    ...[266, 280.5].flatMap((x) => [61, 228].map((y) => r(x, y, x + 5, y + 17, 0.5))),
    ...[42, 241, 298].map((y) => r(252, y, 253, y + 8, 0.4)),
    r(359.5, -12, 370, -7, 0.5),
    r(345, -10, 356.5, -7, 0.5),
    r(376.5, 302, 387.5, 313, 1),
    ...[330, 346].map((x) => r(x, 303, x + 10, 316, 1)),
    r(19, 234, 23, 244, 0.5),
    r(19, 304, 23, 314, 0.5),
  ],
  screws: at([[149, 326], [23, 326]]),
  taps: at([[165, 209], [165, 229.5], [11, 209], [253.3, 273.5], [342, 2], [322, 6.5], [310, 292.5], [24.5, 264.5], [236, 326]]),
  press: ([[37, 208, 114, 277], [15, 171.5, 266, 186], [247, 30, 257, 118], [247, 227.5, 257, 319]] as Rect[]).map(([a, b, c, e]): Rect => [a + BX, b + BY, c + BX, e + BY]),
};

const W0 = 247;
/** The roof ends here, and the plastic front starts. */
const ROOF = 508;
/** Where the slanted sides of the front start and end: mm from the back, and in from the case's side. */
const [SIDE_X, FACE_X, FACE_W] = [515, 541.5, 40];
const SLANT = Math.hypot(FACE_X - SIDE_X, FACE_W);
/** The bowed face, w mm in from the glass side: how far it stands from the back, and its upper and lower edges. */
const bow = (w: number) => (w - W0 / 2) / (W0 / 2 - FACE_W);
const faceX = (w: number) => 550 - 8.5 * Math.abs(bow(w)) ** 2.2;
const faceTop = (w: number) => 19 - 4.3 * bow(w) ** 2;
const faceBottom = (w: number) => 498.4 + 1.1 * bow(w) ** 2;
const FINE: Pattern = { k: 'round', p: 2, open: 0.42 };
const HEX: Pattern = { k: 'hex', p: 7.75, open: 0.76 };
const TRUSS: Pattern = { k: 'tri', p: 13, open: 0.52 };

/** The board side's picture of the roof gave its places with the thumbscrews in front: put them on the case. */
const roof = ([x, z]: Pt): Pt => [(x - 11.5) * 1.0212, z * 1.0212];

/** The frame each side panel hangs on: corner plates, and slots all round for the panel's hooks. */
function hung(k: CaseKit, f: 'side' | 'far') {
  const { D, m } = k;
  const u = (x: number) => (f === 'side' ? x : D - x);
  const q = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [u(c), b, u(a), e]);
  const d = -5;
  const slots: Hole[] = [];
  for (const v of [22, 495]) {
    for (let i = 0; i < 17; i++) if (i % 7 !== 0) slots.push({ r: q(55 + i * 25.5, v - 3.2, 70.5 + i * 25.5, v + 3.2), rad: 3.2 });
    for (const x of [48.5, 228.5, 408]) slots.push({ r: q(x, v - 1.6, x + 25, v + 1.6), rad: 1.5 });
  }
  for (let i = 0; i < 18; i++) slots.push({ r: q(490, 49 + i * 24.9, 496.5, 64 + i * 24.9), rad: 3.2 });
  for (const y of [48.5, 73.5, 98.5, 123, 148, 173, 198, 398, 423, 448]) slots.push({ r: q(5.5, y, 12, y + 15), rad: 3.2 });
  const open: Pt[] = [[38, 29], [466, 29], [485, 46], [485, 471], [466, 488], [38, 488], [18.6, 471], [18.6, 390], [10, 380], [10, 232], [18.6, 222], [18.6, 46]];
  k.plate(f, q(0, 11.5, 507, 502.5), d - 1.5, d, m.inner, [{ pts: open.map(([x, y]) => [u(x), y]) }, ...slots]);
  for (const x of [6, 28, 479, 500]) for (const y of [21, 34, 483, 496]) if ((x === 6 || x === 500) || y === 21 || y === 496) k.disc(f, u(x), y, 2.9, d, d + 1.1, m.dark, 2.2);
}

/** What sets the versions apart: `lit` strips on the front's edges; `oneColour`: the port strip and feet in the case's colour (FX). */
interface Version {
  lit?: 1;
  oneColour?: 1;
}

const shadow800 = (v: Version): CaseStyle => ({
  front1: 507,
  trayEnd: 492,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [[125, 54], [206, 54], [206, 98], [229, 98], [229, 164], [206, 164], [206, 209], [125, 209], [125, 164], [102, 164], [102, 98], [125, 98]],
    ventScrews: [[103.4, 69], [228.4, 69], [103.4, 195], [228.4, 195]],
    covers: { k: 'hex', p: 3.5, open: 0.66 },
    cuts: ([[60, 89], [175.5, 204.5]] as Pt[]).flatMap(([a, b]) => ([[101, 106], [111, 116], [216, 221], [226, 230.5]] as Pt[]).map(([c, e]): Hole => ({ r: [c, a, e, b], rad: 2.4 }))),
  },
  tray: {},
  shroud: {
    top: [
      // Slanting air slots in front of the card, and where the cover stops before the front fans.
      ...Array.from({ length: 6 }, (_, i) => {
        const x = 314 + i * 18;
        return { r: [x, 118, x + 25, 186] as Rect, pts: [[x + 13, 118], [x + 25, 118], [x + 12, 152], [x + 25, 186], [x + 13, 186], [x, 152]] as Pt[] };
      }),
    ],
    side: [],
    mat: 'inner',
    bevel: [13, 18.6],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The plastic frame on the steel, and the wall round its edge.
    k.plate('front', [0, 0.5, W, 502.5], ROOF - D - 1, ROOF - D + 0.6, m.shell, [{ r: [46, 27, W - 46, 492], rad: 3 }], 1);
    k.box('side', [ROOF, 0.5, SIDE_X, 502.4], -2, 0, m.shell);
    k.box('far', [D - SIDE_X, 0.5, D - ROOF, 502.4], -2, 0, m.shell);
    // The steel front, open for the fans, with its row of round holes on both sides.
    const holes: Hole[] = [28, 65, 172, 188, 296, 318, 423, 465].flatMap((y, i) => [27, W - 27].map((u): Hole => ({ c: [u, y], rad: i % 2 ? 3.6 : 4.6 })));
    k.plate('front', [2, 12, W - 2, 502], 505 - D, 506.4 - D, m.inner, [{ r: [52, 34, W - 52, 490], rad: 3 }, ...holes]);
    // The dust filter in its frame, behind the mesh.
    k.plate('front', [44, 25, W - 44, 494], 511 - D, 519 - D, m.dark, [{ r: [50, 31, W - 50, 488], rad: 3 }], 5);
    k.mesh('front', [50, 31, W - 50, 488], 518 - D, { k: 'square', p: 1.5, open: 0.6 }, [], 3, m.dark);
    // The bowed face: a sheet of fine mesh in a plain frame.
    const [a, b, t, e] = [49.5, W - 49.5, 29, 491];
    const ws = [FACE_W, 44.5, a, ...Array.from({ length: 11 }, (_, i) => a + ((b - a) * (i + 1)) / 12), b, W - 44.5, W - FACE_W];
    const row = (list: number[], y: (w: number) => number, back = 0): [number, number, number][] => list.map((w) => [faceX(w) - back, y(w), W - w]);
    k.skin([row(ws, faceTop), row(ws, () => t)], m.shell);
    k.skin([row(ws, () => e), row(ws, faceBottom)], m.shell);
    k.skin([row(ws.slice(0, 3), () => t), row(ws.slice(0, 3), () => e)], m.shell);
    k.skin([row(ws.slice(-3), () => t), row(ws.slice(-3), () => e)], m.shell);
    const mid = ws.slice(2, -2);
    k.skin([row(mid, () => t, 0.5), row(mid, () => e, 0.5)], m.shell, { pat: { k: 'round', p: 1.9, open: 0.4 }, at: [t, e].map((y) => mid.map((w): Pt => [w, y])) });
    // Its lower edge runs back to the feet; its upper edge slopes back to the roof, with a strip for the ports.
    const wide = [0, 12, 24, ...ws, W - 24, W - 12, W];
    const edge = (w: number): [number, number, number] => {
      const s = Math.min(w, W - w);
      return s < FACE_W ? [SIDE_X + ((FACE_X - SIDE_X) * s) / FACE_W, 0.5 + (14.2 * s) / FACE_W, 502 - (2.5 * s) / FACE_W] : [faceX(w), faceTop(w), faceBottom(w)];
    };
    const upper = (list: number[], from: number, to: (w: number) => number, up: number) =>
      [from, null].map((x) =>
        list.map((w): [number, number, number] => {
          const [x1, y1] = edge(w);
          const u = x ?? to(w);
          return [u, Math.max(0, (y1 * (u - SIDE_X)) / Math.max(1, x1 - SIDE_X)) - up, W - w];
        }),
      );
    k.box('top', [ROOF, 0, SIDE_X, W], -2, 0, m.shell);
    k.skin(upper(wide, SIDE_X - 0.4, (w) => edge(w)[0], 0), m.shell);
    k.skin([wide.map((w): [number, number, number] => [edge(w)[0], edge(w)[2], W - w]), wide.map((w): [number, number, number] => [ROOF, 503, W - w])], m.shell);
    const plain = !!v.oneColour && o.white;
    const strip = plain ? m.shell : k.paint('#1b1c1f', { roughness: 0.55 });
    const inner = [20.5, 33, 46.5, 70, 97, W / 2, W - 97, W - 70, W - 46.5, W - 33, W - 20.5];
    k.skin(upper(inner, SIDE_X + 0.8, (w) => (w === 20.5 || w === W - 20.5 ? 516.5 : w === 33 || w === W - 33 ? 525 : 541 - 6.5 * Math.min(1, Math.abs(w - W / 2) / 77) ** 2), 0.4), strip);
    // The slanted sides: fine mesh to the lit edge, plain beyond it.
    const s = SLANT / FACE_W;
    const vent: Pt[] = [[0.8, 18], [3.5, 16], [18.5, 34], [20.5, 40], [20.5, 480], [18, 486], [3.5, 491.5], [0.8, 489]];
    const line: Pt[] = [[2, 8.5], [22, 32], [24.5, 39], [24.5, 476], [22.5, 483], [18, 487], [2, 497], [2, 493], [16, 485], [20.5, 481], [21.8, 476], [21.8, 39], [19.5, 34], [2, 12.5]];
    for (const far of [0, 1]) {
      const f = far ? k.corner([FACE_X, W - FACE_W], [SIDE_X, W]) : k.corner([SIDE_X, 0], [FACE_X, FACE_W]);
      const p = (l: Pt[]) => l.map(([w, y]): Pt => [far ? SLANT - w * s : w * s, y]);
      k.plate(f, p([[0, 0.5], [FACE_W, 14.7], [FACE_W, 499.5], [0, 502]]), -1.5, 0, m.shell, [{ pts: p(vent) }]);
      k.mesh(f, p(vent), -0.7, FINE);
      k.plate(f, p(line), 0, 0.7, v.lit ? o.light() : k.paint(k.shade(-0.3)));
    }
    // The name on its plate.
    k.plate('front', [100.5, 428.5, 146.5, 443], -2, 0.6, plain ? m.shell : k.paint(k.shade(o.white ? -0.03 : 0.12)), [], 2);
    k.text('front', 'be quiet!', W / 2, 436, 7.4, 0.8, { weight: 800, spacing: -0.02, color: o.white ? '#2a2c30' : '#f2f3f5' });
    // Buttons and sockets on the sloping strip.
    const slope = k.slope([SIDE_X, 0], [549.3, 18.5]);
    for (const [kind, w] of [['c', 64], ['usb', 80], ['usb', 95.5], ['jack', 147], ['jack', 161.5]] as const) ports(k, slope, 'v', w, [[kind, 12.5]], 0.6);
    const ink = k.paint(plain ? '#6b6e74' : '#e9ebee');
    const key: Pt[] = [[113.5, 5], [134, 5], [132, 21], [115.5, 21]];
    k.plate(slope, key, 0.4, 0.9, ink, [{ pts: [[114.6, 6], [132.9, 6], [131.1, 20], [116.4, 20]] }]);
    k.ring(slope, W / 2, 13, 5, 1, 0.9, ink);
    k.box(slope, [W / 2 - 0.6, 6.5, W / 2 + 0.6, 12.5], 0.4, 1, ink);
    if (v.lit) k.disc(slope, 177.5, 12.5, 3, 0.4, 1.1, strip);
  },
  top(k) {
    const { W, m } = k;
    const panel: Rect = [24, 18.9, 469.2, 229.8];
    const vent = ([[45.5, 28.5], [345, 28.5], [363, 49], [460.5, 49], [460.5, 214.5], [45.5, 214.5], [45.5, 157], [52.5, 150], [52.5, 92], [45.5, 85.5]] as Pt[]).map(roof);
    // The cap, folded down all round.
    k.plate('top', [0, 0, ROOF, W], -1.6, 0, m.shell, [{ r: panel, rad: 6 }], 1);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 1, ROOF, 11.3] : [k.D - ROOF, 1, k.D, 11.3], -1.5, 0, m.shell);
    k.box('back', [0, 1, W, 11.3], -1.5, 0, m.shell);
    // The lift-off cover: a dark joint round it, fine mesh, the finger grip at the back and the name pressed in.
    k.plate('top', panel, -2.6, -1.6, m.dark, [{ pts: vent }], 6);
    k.plate('top', [panel[0] + 1, panel[1] + 1, panel[2] - 1, panel[3] - 1], -1.6, -0.2, m.shell, [{ pts: vent }], 5);
    k.mesh('top', vent, -1.4, { k: 'round', p: 1.9, open: 0.42 });
    k.plate('top', ([[36.5, 92], [42, 97], [42, 147], [36.5, 151]] as Pt[]).map(roof), -0.2, 0, m.dark);
    k.text('top', 'be quiet!', roof([412, 0])[0], roof([0, 33.5])[1], 13, -0.1, { weight: 800, spacing: -0.02, color: k.shade(-0.18) });
    // The steel under it: rows of triangles, and lines of slots for 120 and 140 mm fans.
    const [near, wide]: Rect[] = [[34, 26, 466, 84], [34, 119, 466, 212]] as Rect[];
    const rails: Hole[] = [95.5, 112, 219.5].flatMap((z) => Array.from({ length: 7 }, (_, i): Hole => ({ r: [36 + i * 61.5, z - 2.2, 90 + i * 61.5, z + 2.2], rad: 2.2 })));
    k.plate('top', [3, 6, 504, W - 6], -10.5, -9, m.inner, [{ r: near! }, { r: wide! }, ...rails], 1);
    for (const q of [near!, wide!]) k.mesh('top', q, -9.7, TRUSS, [], 1, m.inner);
  },
  bottom(k, _L, o) {
    const { W, m } = k;
    const f: Rect = [30, 40, 470, W - 36];
    k.plate('bottom', [0, 0, ROOF, W], -1.6, 0, m.shell, [{ r: f, rad: 4 }], 1);
    k.mesh('bottom', f, -1, TRUSS, [], 4, m.inner);
    // The filter that slides out to the front.
    k.plate('bottom', [20, 32, 500, W - 28], 0, 3, m.dark, [{ r: [30, 42, 262, W - 38], rad: 3 }, { r: [270, 42, 488, W - 38], rad: 3 }], 4);
    for (const q of [[30, 42, 262, W - 38], [270, 42, 488, W - 38]] as Rect[]) k.mesh('bottom', q, 1, { k: 'square', p: 1.5, open: 0.55 }, [], 3, m.dark);
    k.plate('front', [30.5, 502.6, W - 30, 506], ROOF - k.D - 8, ROOF - k.D - 2, m.dark);
    // Feet, narrower at the floor.
    const foot = v.oneColour && o.white ? m.shell : m.dark;
    for (const [z, z1] of [[2.5, 37], [W - 37, W - 2.5]] as Pt[])
      for (const [a, b, c, e] of [[11, 60, 22.5, 48.5], [442, 493, 459, 480]] as [number, number, number, number][]) {
        k.loft('bottom', [[a, z], [b, z], [b, z1], [a, z1]], [[c, z + 1.5], [e, z + 1.5], [e, z1 - 1.5], [c, z1 - 1.5]], 0, 18, foot);
        k.box('bottom', [c + 1, z + 3, e - 1, z1 - 3], 18, 19, m.rubber);
      }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    hung(k, 'side');
    hung(k, 'far');
    if (!o.open) glassPanel(k, 'side', [0.8, 12, 506.5, 502.3], -4, 0, [19, 18, 22, 15], 1.5);
    k.plate('far', [D - 506.5, 12, D - 0.8, 502.3], -1.4, 0, m.shell, [], 1.5);
  },
  inside(k) {
    const { m } = k;
    const inner = m.inner;
    // Behind the tray: the plate behind the processor for two small drives, hung on keyholes, and the one behind the long opening.
    const key = (x: number, y: number): Hole => ({ pts: [[x - 4, y - 3], [x - 2, y - 6], [x + 2, y - 6], [x + 4, y - 3], [x + 4, y + 1], [x + 2.2, y + 3], [x + 2.2, y + 7], [x - 2.2, y + 7], [x - 2.2, y + 3], [x - 4, y + 1]] });
    const lay = (l: Pt[]): Hole => ({ pts: at(l) });
    k.plate('tray', [16 + BX, 27 + BY, 254 + BX, 122 + BY], -9, -7.6, inner, [
      ...[44, 89].flatMap((y) => at([[30, y], [125, y], [140, y], [236, y]]).map(([x, w]) => key(x, w))),
      ...[36, 113].flatMap((y) => at([[46.5, y], [108.5, y], [158, y], [220, y]]).map((c): Hole => ({ c, rad: 3.8 }))),
      ...[0, 112].flatMap((x) => [lay([[43 + x, 57.5], [52 + x, 47.5], [103 + x, 47.5], [111 + x, 57.5]]), lay([[52 + x, 101], [43 + x, 91], [111 + x, 91], [103 + x, 101]])]),
    ], 3);
    k.plate('tray', [355 + BX, 27 + BY, 435 + BX, 300 + BY], -9, -7.6, inner, [r(361, 137, 427.5, 184.5, 3), ...[44.5, 121, 200.5, 277.5].flatMap((y) => at([[360.5, y], [421.5, y]]).map((c): Hole => ({ c, rad: 1.9 })))], 4);
    k.plate('tray', [361 + BX, 137 + BY, 428 + BX, 185 + BY], -11, -9, inner, [], 3);
    for (const y of [44.5, 121, 200.5, 277.5]) for (const c of at([[421.5, y]])) k.ring('tray', ...c, 4.6, 0.8, -7.4, m.dark);
    // The cover over the cables beside the board: a flat lower half with the name, and an upper half standing out.
    const [a, b] = [295 + BX, 359 + BX];
    const step = (y0: number, d0: number, y1: number, d1: number) =>
      k.skin([[y0, d0], [y1, d1]].map(([y, d]) => [a, b].map((x): [number, number, number] => [x, (y as number) + BY, k.trayZ + (d as number)])), inner);
    k.box('tray', [a, 158 + BY, b, 312 + BY], 12.5, 14, inner);
    const bent = (s: 1 | -1, x: number): Hole => ({ pts: at([[x - 8 * s, 24], [x, 32], [x, 116], [x - 8 * s, 124], [x - 8 * s, 120.5], [x - 2.6 * s, 114.8], [x - 2.6 * s, 33.2], [x - 8 * s, 27.5]]) });
    k.plate('tray', [a, 10 + BY, b, 137 + BY], 33.5, 35, inner, [bent(1, 313), bent(-1, 344)]);
    step(-15, 1, 10, 35);
    step(137, 35, 158, 14);
    for (const x of [a, b - 1.4]) (k.box('tray', [x, 158 + BY, x + 1.4, 312 + BY], 0, 13, inner), k.box('tray', [x, 10 + BY, x + 1.4, 137 + BY], 8, 34, inner));
    k.text('tray', 'be quiet!', 326 + BX, 299 + BY, 7.8, 14.2, { weight: 800, spacing: -0.02, color: k.shade(-0.5) === k.shade(0) ? '#f2f3f5' : INK(k) });
    for (const q of k.rails) if (q.zone === 'top' || q.zone === 'rear') q.cut = 1;
    // Two rails for the front fans, each with two lines of slots.
    for (const u of [54, 171]) k.plate('front', [u, 36, u + 22, 488], 479 - k.D, 480.4 - k.D, inner, Array.from({ length: 4 }, (_, i) => [5.5, 13.5].map((g): Hole => ({ r: [u + g, 44 + i * 112, u + g + 4, 146 + i * 112], rad: 2 }))).flat(), 2);
    // The drive cage on the floor, in front of the power supply.
    const [x0, x1, y0, y1, z0, z1] = [345, 455, 440, 500, 24, 172];
    k.plate('top', [x0, z0, x1, z1], -y0 - 1.4, -y0, inner, [{ r: [x0 + 14, z0 + 16, x1 - 14, z1 - 16], rad: 3 }], 2);
    for (const x of [x0, x1 - 1.4]) k.plate('back', [z0, y0, z1, y1], -x - 1.4, -x, inner, [{ r: [z0 + 12, y0 + 9, z1 - 12, y1 - 12], rad: 3 }], 2);
    k.box('top', [x0 + 3, z0, x1 - 3, z1 - 4], -y0 - 32, -y0 - 6, m.dark);
    // On the back: what is pressed into the steel, the pads for the fan's screws, and the screws.
    const line = k.paint(k.shade(-0.3));
    const frame = (f: FaceId, [p, q, s, t]: Rect, rad = 2) => k.plate(f, [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.9, q + 0.9, s - 0.9, t - 0.9], rad: Math.max(0.5, rad - 0.9) }], rad);
    for (const q of [[20.5, 21.5, 225.5, 47.3], [159, 235, 184.5, 375], [204.5, 221, 228.5, 386.5], [66, 410, 216, 413.4], [66, 500.2, 216, 503], [57, 431.5, 64.5, 482], [217.5, 431.5, 225, 482]] as Rect[]) frame('back', q);
    for (const [p, s] of [[97, 120], [212, 230.5]] as Pt[]) for (const [q, t] of [[55.5, 93], [170.5, 209]] as Pt[]) frame('back', [p, q, s, t], 5);
    k.plate('back', [153.5, 219.5, 195, 388], 0, 0.9, m.shell, [{ r: [159, 235, 184.5, 375], rad: 2 }], 1);
    const dot = (u: number, y: number, rad = 3, d = 0) => (k.disc('back', u, y, rad, d, d + 0.9, m.dark), k.disc('back', u, y, rad * 0.45, d + 0.9, d + 1, m.metal));
    for (const [u, y] of [[84, 56.5], [33, 78], [33, 184], [96, 215], [33, 395.5], [54, 397], [137.5, 397], [202, 397], [194.7, 295], [195, 369]] as Pt[]) dot(u, y);
    for (const [u, y] of [[181, 223.5], [165.5, 257.5], [165.5, 350]] as Pt[]) dot(u, y, 3, 0.9);
    for (const u of [20.5, W0 / 2, W0 - 20.5]) dot(u, 6);
    for (const [u, y] of [[107, 223.5], [36, 237]] as Pt[]) k.disc('back', u, y, 2.1, 0, 0.2, m.dark);
    for (const u of [35, 197]) k.plate('back', [[u - 3.6, 257], [u + 3.6, 257], [u + 2.6, 265], [u - 2.6, 265]], 0, 0.2, m.dark);
    for (const [u, y] of [[58.5, 424.5], [223, 424.5], [58.5, 490], [223, 490], [9.5, 28.5], [237, 28.5], [9.5, 489], [237, 489]] as Pt[]) thumb(k, 'back', u, y, y < 30 || y === 489 ? 10.5 : 7);
    for (const [p, s] of [[4, 15], [230.5, 239.5]] as Pt[]) {
      k.plate('back', [p, 192, s, 329], 0, 0.3, m.dark, [], 4);
      k.box('back', [(p + s) / 2 - 1, 196, (p + s) / 2 + 1, 325], 0.3, 0.9, k.paint('#5d6066', { roughness: 0.4 }));
    }
    for (let i = 0; i < 6; i++) frame('back', [47.5, 246 + i * 20.32, 146, 249.5 + i * 20.32], 1.7);
  },
});

/** White on the black case, grey on the white one. */
const INK = (k: CaseKit) => ((k.m.inner as { color?: { getHSL(o: object): { l: number } } }).color!.getHSL({ h: 0, s: 0, l: 0 }).l > 0.4 ? '#4b4e54' : '#f2f3f5');

export const SHADOW_800 = shadow800({});
export const SHADOW_800_DX = shadow800({ lit: 1 });
export const SHADOW_800_FX = shadow800({ lit: 1, oneColour: 1 });
