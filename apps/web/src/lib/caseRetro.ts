/**
 * Thermaltake's Retro 360 TG and Retro 260 TG: a beige front with a drive and a floppy moulded in it, over louvres. Read
 * from the straight-on and slanted drawings in both manuals and KitGuru's photos of the 360; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { floorFilter } from './caseMakers';
import { glassPanel, ports, thumb, type BackSpec } from './caseParts';
import { sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];
const ROUND: Pattern = { k: 'round', p: 7.4, open: 0.55 };
const DOTS: Pattern = { k: 'round', p: 3.1, open: 0.45 };
const FINE: Pattern = { k: 'square', p: 2.2, open: 0.45 };

interface Retro {
  W: number;
  D: number;
  /** Where the back plate stands, and the bottom of the body. */
  rx: number;
  body: number;
  /** The front's steel frame, and where the side panels end and the front starts to taper. */
  steel: number;
  lip: number;
  /** The front's flat face inside its bevel, and its two sunken panels, from the glass side. */
  face: Rect;
  upper: Rect;
  lower: Rect;
  /** The disc drive: its body, tray, button and vent. */
  odd: Rect;
  tray: Rect;
  key: Rect;
  dots: Rect;
  /** The floppy drive's panel, body, slot, disc lip, light and button. */
  fdd: Rect;
  body35: Rect;
  slit: Rect;
  lipR: Rect;
  led: Rect;
  eject: Rect;
  /** The strip with the buttons and ports, and the middle of each: power, reset, sound, USB-C, USB-A. */
  io: Rect;
  ports: [number, number, number, number, number];
  back: BackSpec;
  /** Slots beside the rear fan, each [z0, y0, z1, y1]. */
  rearSlots: Rect[];
  /** The glass's lower edge, the window in the steel behind it and the vent in the panel under it. */
  glass: number;
  window: Rect;
  low?: Rect;
  /** The roof's dust filter. */
  roof: Rect;
  shroud: { r: Rect; p?: Pattern; rad?: number }[];
  /** Clear space between the shroud and the tray. */
  gap?: number;
  /** Feet [from, to] of both pairs, their width, how far in they stand and how much they narrow. */
  feet: [Pt, Pt, number, number, number];
  /** Opening in the front's steel frame, from the glass side. */
  mouth: Rect;
  /** The fans' slots beside it, two columns a side: middles of the columns, top of the first slot, spacing, length, number and end of the last. */
  fanSlots: { u: [number, number, number, number]; v: number; pitch: number; len: number; n: number; end: number };
  /** The frame's other holes: the window for the front's plug, and the round ones its clips go in. */
  frameHoles: Hole[];
}

/** Louvres 7 mm apart over an opening, standing on thin upright ribs. */
function louvres(k: CaseKit, [a, b, c, d]: Rect, skip: Rect[]) {
  const { m } = k;
  for (let v = b + 1; v + 4 < d; v += 7) {
    // A row stops where the floppy or the ports stand in it.
    const cut = skip.filter((q) => v + 4 > q[1] && v < q[3]);
    const x0 = Math.max(a, ...cut.filter((q) => q[0] <= a + 1).map((q) => q[2]));
    const x1 = Math.min(c, ...cut.filter((q) => q[0] > a + 1).map((q) => q[0]));
    k.box('front', [x0, v, x1, v + 3.6], -6.5, -1.6, m.shell);
  }
  for (let u = a + 19; u < c - 4; u += 19.2) {
    const s = skip.filter((q) => u > q[0] - 2 && u < q[2] + 2);
    const v0 = Math.max(b, ...s.filter((q) => q[1] <= b + 4).map((q) => q[3]));
    const v1 = Math.min(d, ...s.filter((q) => q[1] > b + 4).map((q) => q[1]));
    k.box('front', [u, v0, u + 1.8, v1], -7, -4.4, m.shell);
  }
}

function retro(s: Retro): CaseStyle {
  const { W, D } = s;
  return {
    front1: s.steel,
    inner: '#d9d2c6',
    back: s.back,
    tray: {},
    shroud: { open: 1, bevel: [18, 18], gap: s.gap, top: s.shroud, side: [] },
    front(k) {
      const { m } = k;
      const ink = k.shade(-0.28);
      // The bevel all round, from the side panels to the flat face.
      const [a, b, c, d] = s.face;
      const outer: Pt[] = [[0, 0], [W, 0], [W, s.body], [0, s.body], [0, 0]];
      const inner: Pt[] = [[a, b], [c, b], [c, d], [a, d], [a, b]];
      for (let i = 0; i < 4; i++) {
        const [p, q, r, t] = [outer[i]!, outer[i + 1]!, inner[i]!, inner[i + 1]!];
        k.skin([[[s.lip, q[1], W - q[0]], [D, t[1], W - t[0]]], [[s.lip, p[1], W - p[0]], [D, r[1], W - r[0]]]], m.shell);
      }
      k.plate('front', s.face, -2, 0, m.shell, [{ r: s.upper, rad: 5 }, { r: s.lower, rad: 5 }], 5);
      for (const q of [s.upper, s.lower]) {
        // The sunken panels' sloping edges.
        const out: Pt[] = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]], [q[0], q[1]]];
        const into: Pt[] = [[q[0] + 2.6, q[1] + 2.6], [q[2] - 2.6, q[1] + 2.6], [q[2] - 2.6, q[3] - 2.6], [q[0] + 2.6, q[3] - 2.6], [q[0] + 2.6, q[1] + 2.6]];
        for (let i = 0; i < 4; i++) k.skin([[[D - 1, out[i + 1]![1], W - out[i + 1]![0]], [D - 5, into[i + 1]![1], W - into[i + 1]![0]]], [[D - 1, out[i]![1], W - out[i]![0]], [D - 5, into[i]![1], W - into[i]![0]]]], m.shell);
      }
      const line = k.paint(k.shade(-0.3), { roughness: 0.8 });
      // The disc drive: a face with its tray scored in it, a button and rows of small holes.
      const [u0, v0, u1, v1] = s.upper;
      k.plate('front', [u0, v0, u1, v1], -6, -4.6, m.shell, [{ r: s.odd, rad: 6 }], 4);
      k.box('front', [u0 + 2.6, v0 + 9, u1 - 2.6, v0 + 9.6], -4.6, -4.5, line);
      k.box('front', [u0 + 2.6, v1 - 10, u1 - 2.6, v1 - 9.4], -4.6, -4.5, line);
      k.plate('front', s.odd, -6, -4.9, line, [], 6);
      const f: Rect = [s.odd[0] + 0.7, s.odd[1] + 0.7, s.odd[2] - 0.7, s.odd[3] - 0.7];
      k.plate('front', [f[0], f[1], f[2], s.dots[1] - 1.6], -4.9, -3.2, m.shell, [{ r: [s.key[0] - 0.6, s.key[1] - 0.6, s.key[2] + 0.6, s.key[3] + 0.6], rad: 2 }], 5);
      k.plate('front', [f[0], s.dots[1] - 1, f[2], f[3]], -4.9, -3.2, m.shell, [{ r: s.dots, rad: 5 }], 5);
      k.mesh('front', s.dots, -3.4, DOTS);
      k.plate('front', s.tray, -3.2, -3.1, line, [{ r: [s.tray[0] + 0.6, s.tray[1] + 0.6, s.tray[2] - 0.6, s.tray[3] - 0.6] }]);
      k.plate('front', s.key, -4.9, -2.2, m.shell, [], 2);
      // The louvres, and the floppy drive in their corner.
      const [p0, q0, p1, q1] = s.lower;
      const field: Rect = [p0 + 2.6, q0 + 2.6, p1 - 2.6, q1 - 2.6];
      louvres(k, field, [s.fdd, s.io]);
      k.plate('front', s.fdd, -9, -2.4, m.shell, [], 2);
      const [g0, h0, g1, h1] = s.body35;
      k.plate('front', s.body35, -2.4, -2, line, [{ r: [g0 + 1, h0 + 1, g1 - 1, h1 - 1] }]);
      k.plate('front', [g0 + 1, h0 + 1, g1 - 1, h1 - 1], -2.4, -1.6, m.shell, [{ r: s.slit }]);
      k.box('front', s.slit, -2.4, -2.2, m.dark);
      k.plate('front', s.lipR, -2.2, -1.1, m.shell, [], 0.6);
      k.box('front', [s.lipR[0], s.slit[3], s.lipR[2], s.slit[3] + 0.5], -1.1, -1, line);
      k.box('front', s.led, -1.6, -1.3, line);
      k.plate('front', [s.eject[0] - 1.4, s.eject[1] - 1.4, s.eject[2] + 1.4, s.eject[3] + 1.4], -1.6, -1.4, line);
      k.plate('front', s.eject, -1.6, 0.2, m.shell, [], 1.6);
      // The strip with the buttons and ports, in the case's colour.
      k.plate('front', s.io, -9, -2.4, m.shell, [], 3);
      const at = (s.io[0] + s.io[2]) / 2;
      for (const [i, r] of [[0, 7], [1, 3.6]] as const) {
        k.disc('front', at, s.ports[i]!, r, -2.4, -2.1, line);
        k.disc('front', at, s.ports[i]!, r - 0.7, -2.1, -1.4, m.shell);
      }
      k.disc('front', at, s.ports[0], 0.7, -1.4, -1.3, m.logo);
      ports(k, 'front', 'v', at, [['jack', s.ports[2]], ['c', s.ports[3]], ['usb3', s.ports[4]]], -2.4);
      k.text('front', 'R', at, s.ports[1] + 7.6, 3, -2.3, { weight: 600, color: ink });
      // The name, with its double T.
      const y = (s.lower[3] + d) / 2;
      const T = (u: number, w: number) => (k.box('front', [u, y - 2.6, u + w, y - 1.4], 0, 0.2, line), k.box('front', [u + w / 2 - 0.7, y - 1.4, u + w / 2 + 0.7, y + 2.6], 0, 0.2, line));
      (T(W / 2 - 20, 5), T(W / 2 - 14.4, 5));
      k.text('front', 'thermaltake', W / 2 + 9, y, 4.6, 0.2, { weight: 500, spacing: 0, color: ink });
      // The steel frame the front clips to; the fans are screwed to its face.
      const { u: cols, v: top, pitch, len, n, end } = s.fanSlots;
      const slots = cols.flatMap((u) => Array.from({ length: n }, (_, i): Hole => ({ r: [u - 2.4, top + i * pitch, u + 2.4, i === n - 1 ? end : top + i * pitch + len], rad: 2.4 })));
      k.plate('front', [3, 4, W - 3, s.body - 4], s.steel - D, s.steel + 1.5 - D, m.inner, [{ r: s.mouth, rad: 5 }, ...slots, ...cols.map((u): Hole => ({ c: [u, end + 5.5], rad: 1.6 })), ...s.frameHoles]);
      for (const e of [[2, 3, 4, s.body - 3], [W - 4, 3, W - 2, s.body - 3], [4, 3, W - 4, 5], [4, s.body - 5, W - 4, s.body - 3]] as Rect[]) k.box('front', e, s.steel + 1.5 - D, s.lip + 2 - D, m.inner);
    },
    top(k) {
      const { m } = k;
      k.plate('top', [k.rx, 0, s.lip, W], -2, 0, m.shell, [{ r: s.roof, rad: 3 }], 1);
      k.mesh('top', s.roof, -0.9, { k: 'round', p: 2, open: 0.42 }, [], 3);
      // The steel roof under the filter, full of holes, that the fans are screwed to.
      const [a, b, c, d] = s.roof;
      const r: Rect = [a + 6, b + 6, c - 8, d - 6];
      k.plate('top', [k.rx + 2, 4, s.steel - 2, W - 4], -4.5, -3.3, m.inner, [{ r, rad: 3 }]);
      k.mesh('top', r, -4, { k: 'round', p: 6, open: 0.5 }, [], 3, m.inner);
    },
    bottom(k) {
      const { H, m } = k;
      floorFilter(k, [k.rx, s.lip], [30, W / 2 - 72, 300, W / 2 + 72], [3, 2], { k: 'round', p: 7, open: 0.55 });
      const [rear, front, wide, inset, slope] = s.feet;
      const h = H - s.body;
      for (const [x0, x1] of [rear, front])
        for (const z of [inset, W - inset - wide]) {
          const low: Rect = [x0 + slope, z + slope * 0.25, x1 - slope, z + wide - slope * 0.25];
          k.taper('bottom', [x0, z, x1, z + wide], low, 0, h - 1.5, m.shell);
          k.box('bottom', [low[0] + 4, low[1] + 4, low[2] - 4, low[3] - 4], h - 1.5, h, m.rubber);
        }
    },
    sides(k) {
      const { m } = k;
      sideFrame(k, s.steel, s.window);
      // Clear glass right to its edges, clipped to the steel.
      glassPanel(k, 'side', [k.rx, 0.5, s.lip, s.glass], -4, 0, null);
      k.plate('side', [k.rx, s.glass + 0.5, s.lip, s.body], -2, 0, m.shell, s.low ? [{ r: s.low }] : []);
    },
    inside(k) {
      const { m } = k;
      for (const [a, b, c, d] of s.rearSlots) {
        k.plate('back', [a - 0.9, b - 0.9, c + 0.9, d + 0.9], 0, 0.5, m.shell, [{ r: [a, b, c, d], rad: (c - a) / 2 }], (c - a) / 2 + 0.9);
        k.plate('back', [a, b, c, d], 0, 0.1, m.dark, [], (c - a) / 2);
      }
    },
  };
}

const plus = (a: number, b: number, c: number, d: number, n: number, y0: number, y1: number): Pt[] => [[a + n, b], [c - n, b], [c - n, y0], [c, y0], [c, y1], [c - n, y1], [c - n, d], [a + n, d], [a + n, y1], [a, y1], [a, y0], [a + n, y0]];

/** Clip holes down one side of the front's frame. */
const round = (u: number, vs: number[]): Hole[] => vs.map((v) => ({ c: [u, v], rad: 4 }));

const big = retro({
  W: 235, D: 467, rx: 8, body: 479, steel: 427, lip: 448,
  face: [5.9, 5.4, 229.1, 473.1], upper: [19.3, 19.1, 215.4, 153], lower: [19.3, 164.4, 215.4, 459.4],
  odd: [34.5, 48.3, 200.5, 124.1], tray: [41.2, 54.7, 193.8, 79.2], key: [172.9, 82.1, 189.9, 87.5], dots: [36.6, 91.9, 198.9, 122],
  fdd: [21.9, 167, 145.3, 214.5], body35: [29.6, 176.8, 135.8, 206.7], slit: [36.3, 185, 128.8, 191.2], lipR: [63.1, 181.4, 100, 201.3], led: [50.8, 197.4, 56.4, 200], eject: [105.9, 194.6, 129.6, 204.4],
  io: [193.3, 330.6, 212.8, 456.5], ports: [352, 365.7, 390.5, 414.5, 440.3],
  back: {
    slots: 7, slotW: 88, vent: ROUND, ventPts: plus(102, 66, 223, 218, 16, 113, 173), covers: { k: 'round', p: 5, open: 0.5 }, rotates: 1,
    areas: [{ r: [47, 25, 219.4, 55], p: ROUND, rad: 1 }, { r: [179.2, 229, 223.1, 365], p: ROUND, rad: 1 }],
  },
  rearSlots: [[105, 71, 111.6, 111], [105, 175, 111.6, 214.6], [211.5, 71, 218, 111], [211.5, 175, 218, 214.6]],
  glass: 409.6, window: [25.5, 21.3, 415.3, 408], low: [11.1, 412.3, 249.7, 474], roof: [31.6, 41, 416, 218],
  shroud: [{ r: [28, 64, 418, 206], p: ROUND }, { r: [38, 44, 100, 60] }, { r: [165, 44, 231, 60] }],
  gap: 1.5,
  feet: [[8, 96], [360, 448], 30, 1, 8.5], mouth: [74.6, 16.5, 163.4, 441],
  fanSlots: { u: [56.7, 66.5, 171.4, 181.2], v: 21, pitch: 60.6, len: 54, n: 7, end: 432 },
  frameHoles: [{ r: [195.2, 16, 208.5, 50], rad: 2 }, ...round(15.8, [30, 103, 122.5, 272, 419]), ...round(218.3, [37.5, 78, 102, 122, 223.5, 271, 402])],
});

/** The bracket beside the board, set back behind the tray, that takes three fans or a 360 mm radiator. */
const SIDE_SLOTS: Pt[] = [[17.6, 98.8], [102.3, 157], [160.1, 215.3], [218.8, 278.8], [281.9, 332.2], [335.2, 384.2], [387.7, 451.7]];

export const RETRO_360: CaseStyle = {
  ...big,
  trayEnd: 288.6,
  sides(k, L, o) {
    const { W, D, m } = k;
    big.sides(k, L, o);
    k.mesh('side', [11.1, 412.3, 249.7, 474], -1, FINE);
    const v: Rect = [D - 409, 20, D - 292, 449];
    k.plate('far', [D - 448, 0, D - k.rx, 479], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
    k.mesh('far', v, -1, FINE);
    // Each panel's pull tab, at the top of the back.
    for (const u of [0.5, W - 4]) k.box('back', [u, 2, u + 3.5, 28], 0, 8, m.shell);
  },
  inside(k, L, o) {
    const { m } = k;
    big.inside?.(k, L, o);
    const vent: Rect = [314.2, 391.3, 397.9, 452.1];
    const slots: Hole[] = [303.8, 408.7].flatMap((x) => SIDE_SLOTS.map(([a, b]) => ({ r: [x - 2.4, a, x + 2.4, b] as Rect, rad: 2.4 })));
    // It stands further back with a radiator on it, which goes between it and the fans.
    const d = o.rad === 'side' ? -37.6 : -28;
    k.plate('tray', [288.6, 8, 425, 470], d, d + 1.5, m.inner, [{ r: [313.7, 22.1, 398.7, 378.9], rad: 5 }, { r: vent }, ...slots]);
    k.mesh('tray', vent, d + 1, { k: 'round', p: 5.7, open: 0.5 }, [], 0, m.inner);
    k.box('tray', [287.1, 8, 288.6, 378], d, 0, m.inner);
  },
};

const small = retro({
  W: 216, D: 432, rx: 12, body: 408, steel: 391, lip: 412,
  face: [7.5, 7.7, 208.5, 400.5], upper: [19.9, 15.3, 195.9, 129.9], lower: [19.9, 140.7, 195.9, 387.2],
  odd: [24.5, 34.1, 191.2, 110.6], tray: [31.6, 41.2, 184.2, 65.5], key: [163.6, 68.8, 180.2, 73.7], dots: [26.5, 78.3, 189.2, 109],
  fdd: [22.6, 143.4, 144.8, 190.3], body35: [30.1, 153.1, 136.2, 183], slit: [36.9, 161.1, 129.3, 167.3], lipR: [63.7, 157.5, 100.4, 177.2], led: [51.5, 173.9, 56.8, 176.1], eject: [106.1, 170.6, 129.8, 180.8],
  io: [173.3, 258.4, 193.4, 384.8], ports: [280.1, 293.6, 318.4, 342.5, 368.2],
  back: {
    slots: 5, slotW: 90, vent: ROUND, ventPts: plus(82, 30, 192, 179.5, 11, 77, 132), covers: { k: 'round', p: 5, open: 0.5 }, screws: [19, 375], screwLen: 11,
    areas: [{ r: [143, 185.5, 194, 298], p: ROUND, rad: 2 }],
  },
  rearSlots: [[81.4, 33, 87.8, 71], [81.4, 138, 87.8, 176], [186.6, 33, 193, 71], [186.6, 138, 193, 176]],
  glass: 338.3, window: [28.8, 26, 381.2, 337], roof: [22, 41, 382, 206],
  shroud: [{ r: [20, 58, 300, 138], p: ROUND }, { r: [306, 32, 376, 167], p: ROUND }, { r: [20, 141, 190, 170], p: ROUND }, { r: [264, 28, 300, 55], p: ROUND }, { r: [170, 29, 257, 41] }, { r: [194, 143, 258, 168], rad: 4 }],
  feet: [[12.5, 92.4], [331.4, 411.3], 20, 8.4, 1.5], mouth: [66.2, 21, 145.3, 367],
  fanSlots: { u: [44.4, 54.6, 159, 169.2], v: 19, pitch: 60, len: 49.5, n: 6, end: 362 },
  frameHoles: [{ r: [190.5, 118, 201.5, 154], rad: 3 }, { r: [190.5, 246, 201.5, 282], rad: 3 }, ...round(15.6, [30, 50, 196, 216, 334]), ...round(200.5, [32, 52, 198, 218, 356])],
});

export const RETRO_260: CaseStyle = {
  ...small,
  sides(k, L, o) {
    const { D, m } = k;
    small.sides(k, L, o);
    // The rear part of the lower panel lies flush in it, a hairline round it.
    const line = k.paint(k.shade(-0.25), { roughness: 0.8 });
    k.box('side', [16.6, 343.2, 286.3, 343.7], 0, 0.1, line);
    k.box('side', [285.8, 343.2, 286.3, 407.5], 0, 0.1, line);
    k.plate('far', [D - 412, 0, D - k.rx, 408], -2, 0, m.shell, [], 1);
  },
  inside(k, L, o) {
    const { m } = k;
    small.inside?.(k, L, o);
    // The cover beside the slots, folded out over their screws, and its thumbscrew.
    k.box('back', [123, 185, 125, 301], 0, 12, m.shell);
    k.box('back', [125, 185, 142, 301], 10.5, 12, m.shell);
    thumb(k, 'back', 153, 240, 9);
    // The arm that holds up a graphics card, on its slider beside the board.
    k.plate('tray', [291.2, 217.4, 308.5, 290.9], 0, 1.6, m.inner, [{ r: [297.5, 221.4, 302, 287.2], rad: 2 }], 5);
    k.plate('tray', [292.5, 262, 307, 282], 1.6, 3.2, m.inner, [], 2);
    k.box('tray', [262, 260, 308, 262], 1.6, 24, m.inner);
    k.plate('tray', [262, 258, 300, 264], 24, 26, m.rubber, [], 3);
  },
};
