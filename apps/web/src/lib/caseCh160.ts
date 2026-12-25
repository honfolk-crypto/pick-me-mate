/**
 * DeepCool's CH160 (Mini-ITX, glass or mesh side) and CH160 PLUS (mATX): small mesh cases with a carrying handle, the
 * power supply hanging by its socket end behind the front. The CH160 is read off the scale drawings in DeepCool's manual,
 * the PLUS off its manual and straight-on pictures; sources and guesses in docs/CASE_LOOKS.md.
 * All sizes in mm: [from the back, down from the top of the handle], and widths from the far side (on the back) or the glass.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { type CaseStyle, bar } from './caseStyle';

type Pt = [number, number];
interface Size {
  D: number;
  W: number;
  /** The body's lower edge, and where the ports' strip under the glass starts. */
  base: number;
  strip: number;
  slots: 3 | 4;
  slotW: number;
  /** The back's windows round the board's ports and the slots. */
  io: Rect;
  pci: Rect;
  /** The holes over the fan: the main field and the one beside the card, and the fan's upright slots. */
  field: Rect;
  low: Rect;
  fan: { u: [number, number]; v: [Pt, Pt] };
  loops: Rect[];
  rivets: Pt[];
  screws: Pt[];
  /** The dent the side panel is pulled by. */
  pull: Rect;
  front: Rect;
  /** Feet: their ends from the back, and their sides from the glass side. */
  feet: { x: Pt[]; z: Pt[] };
  handle: number;
  ports: { v: number; logo: number; jack: number; c: number; usb: Pt; power: number };
}

/** The top of the body, under the handle. */
const TOP = 17;
/** The outer back, and the plane the board's ports and the slots are in. */
const BACK = 5.75;
export const CH160_RX = 19;
const OUT = CH160_RX - BACK;
/** DeepCool's square holes at 5.5 mm, and the fine ones of the side panels and dust filters. */
const SQ: Pattern = { k: 'square', p: 5.5, open: 0.56 };
const FINE: Pattern = { k: 'square', p: 2.2, open: 0.5 };
const TEAL = '#17b8b4';

const CH160: Size = {
  D: 336, W: 200, base: 266.8, strip: 225.6, slots: 3, slotW: 101.5,
  io: [13.2, 34.6, 58.4, 194.6], pci: [14.1, 197.5, 122, 258.6],
  field: [72.8, 35.5, 181.7, 182.7], low: [138.7, 182.7, 181.7, 248.6],
  fan: { u: [74.5, 179.8], v: [[47.5, 65.5], [152.8, 170.9]] },
  loops: [[62.1, 65.5, 68.3, 80.5], [62.1, 137.7, 68.3, 152.8]],
  rivets: [[64.6, 38.6], [64.6, 184], [89.1, 191], [130.1, 203.2], [130.1, 248.9], [20.2, 262.6], [100.1, 262.6], [180.1, 262.6]],
  screws: [[9.8, 37.1], [9.8, 247], [190.5, 37.1], [190.5, 212.1], [190.5, 232], [190.5, 247]],
  pull: [187.6, 64, 193.6, 109], front: [15.7, 34, 184.3, 252.6],
  feet: { x: [[20, 48], [294.4, 322.6]], z: [[15.5, 41.9], [158.1, 184.5]] }, handle: 171.2,
  ports: { v: 244.9, logo: 29.9, jack: 244, c: 258, usb: [272, 286], power: 302 },
};
const PLUS: Size = {
  D: 375, W: 195, base: 307, strip: 265.4, slots: 4, slotW: 99.5,
  io: [11.7, 53, 57, 211], pci: [13.4, 213.4, 118.8, 295.5],
  field: [70, 33, 178.9, 207.7], low: [136, 207.7, 178.9, 290.6],
  fan: { u: [71.4, 177.2], v: [[82.8, 103], [187.5, 207.6]] },
  loops: [[59.8, 77.4, 65.9, 96.2], [59.8, 152.3, 65.9, 171]],
  rivets: [[61.1, 30.4], [61.1, 199], [126.9, 219.8], [126.9, 274.6], [22.6, 302.6], [97.9, 302.6], [178.4, 302.6]],
  screws: [[9, 30.4], [9, 293.5], [186.7, 30.4], [186.7, 253.2], [186.7, 273.3], [186.7, 293.5]],
  pull: [182.6, 51.7, 189, 82.8], front: [18.2, 36, 176.4, 288],
  feet: { x: [[18.5, 46], [331, 358]], z: [[17.5, 45], [150, 177.5]] }, handle: 185.7,
  ports: { v: 284, logo: 25.6, jack: 267.6, c: 281.3, usb: [295.4, 309.1], power: 325 },
};

export const CH160_TRAY: TrayDetails = {
  open: [{ r: [58.3, 52.9, 182.9, 196], rad: 5 }, { r: [211, 47.2, 311, 206.9], rad: 7 }],
  press: [[26.4, 39, 196.9, 208.9], [56.8, 51.4, 184.4, 197.5]],
};
export const CH160_PLUS_TRAY: TrayDetails = {
  open: [{ r: [55.6, 64.2, 234.9, 206.9], rad: 5 }, { r: [270.4, 44.4, 356.4, 201.4], rad: 6 }],
  cuts: [283, 344].flatMap((x): Hole[] => [[217.4, 240.9], [253.9, 277.4]].map(([a, b]) => ({ r: [x - 1.8, a!, x + 1.8, b!], rad: 1.8 }))),
  screws: [[283, 209.3], [344, 209.3], [283, 285], [344, 285]],
  etch: [['SSD', 313.5, 209.3, 3.2], ['SSD', 313.5, 285, 3.2], ['ITX', 84, 244.5, 3], ['I', 119, 244.5, 3], ['MICRO-ATX', 93, 252.5, 3], ['I+M', 123, 252.5, 3]],
};

/** A flat cross-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 2.6) => {
  k.disc(f, u, v, r, d, d + 0.6, k.m.dark, r - 0.4);
  k.box(f, [u - r * 0.5, v - 0.35, u + r * 0.5, v + 0.35], d + 0.6, d + 0.65, k.m.metal);
  k.box(f, [u - 0.35, v - r * 0.5, u + 0.35, v + r * 0.5], d + 0.6, d + 0.65, k.m.metal);
};
/** The outline of the holes over the fan: short of the fan's slots at both sides. */
const ventOutline = (s: Size): Pt[] => {
  const [a, b, c, d] = s.field;
  const n = 5.5;
  const cut = s.fan.v.map(([p, q]): Pt => [p - 1.2, q + 1.2]);
  const down: Pt[] = [[a, b], ...cut.flatMap(([p, q]): Pt[] => [[a, p], [a + n, p], [a + n, q], [a, q]]), [a, d]];
  // On the glass side the field runs on down beside the card.
  const up: Pt[] = [[s.low[0], d], [s.low[0], s.low[3]], [c, s.low[3]], ...[...cut].reverse().flatMap(([p, q]): Pt[] => [[c, q], [c - n, q], [c - n, p], [c, p]]), [c, b]];
  return [...down, ...up];
};

/** The outer back: a flat sheet with mitred flanges round it, 13 mm outside the plane of the slots. */
function outerBack(k: CaseKit, s: Size, fans: boolean) {
  const { m } = k;
  const { W } = s;
  const plus = s === PLUS;
  const vent = ventOutline(s);
  const holes: Hole[] = [
    { r: s.io, rad: 4 }, { r: s.pci, rad: 4 }, { pts: vent },
    ...s.fan.u.flatMap((u): Hole[] => s.fan.v.map(([a, b]) => ({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 }))),
    ...s.loops.map((r): Hole => ({ r: [r[0], r[1] + 1.5, r[2], r[3] - 1.5], rad: 0.6 })),
  ];
  // The CH160's power lead comes out by a round hole; the PLUS has a socket.
  if (!plus) holes.push({ c: [23.3, 26.6], rad: 4.9 });
  else holes.push({ r: [11.7, 28.5, 54.6, 52], rad: 3 });
  k.plate('back', [0.8, TOP + 0.4, W - 0.8, s.base - 0.4], OUT - 1.4, OUT, m.shell, holes, 1);
  k.mesh('back', vent, OUT - 0.7, { ...SQ, at: [s.field[0] - 0.7, s.field[1] - 0.7] });
  const seam = k.paint(k.shade(-0.45));
  const [a, b, c, d] = [13.8, 29.1, W - 13.4, s.base - 9.8];
  k.box('back', [a + 12, b - 0.2, c - 1, b + 0.2], OUT, OUT + 0.06, seam);
  k.box('back', [a, d - 0.2, c, d + 0.2], OUT, OUT + 0.06, seam);
  for (const [p, q] of [[[1, TOP + 1], [a, b]], [[W - 1, TOP + 1], [c, b]], [[1, s.base - 1], [a, d]], [[W - 1, s.base - 1], [c, d]]] as [Pt, Pt][]) bar(k, 'back', p, q, 0.4, OUT, OUT + 0.06, seam);
  k.box('back', [c - 0.2, b, c + 0.2, s.pull[1] - 9], OUT, OUT + 0.06, seam);
  k.box('back', [c - 0.2, s.pull[3] + 9, c + 0.2, d], OUT, OUT + 0.06, seam);
  k.box('back', [c, s.strip - 0.2, W - 1, s.strip + 0.2], OUT, OUT + 0.06, seam);
  // The dent to pull the side panel by.
  k.plate('back', [[c, s.pull[1] - 9], [s.pull[2] - 0.4, s.pull[1] - 1], [s.pull[2] - 0.4, s.pull[3] + 1], [c, s.pull[3] + 9]], OUT, OUT + 0.5, m.shell);
  k.plate('back', [s.pull[0] + 1.6, s.pull[1], W - 1.4, s.pull[3]], OUT, OUT + 0.06, m.dark, [], 2);
  // The roof's lower lip.
  k.box('back', [40.2, b, 160 * (W / 200), b + 1], OUT, OUT + 1.6, m.shell);
  for (const r of s.loops) {
    k.plate('back', r, OUT + 1.6, OUT + 2.8, m.shell, [], 1);
    for (const v of [r[1], r[3] - 1.6]) k.box('back', [r[0], v, r[2], v + 1.6], OUT - 0.6, OUT + 2, m.shell);
  }
  for (const [u, v] of s.rivets) (k.disc('back', u, v, 2.6, OUT, OUT + 0.2, k.paint(k.shade(-0.12))), k.disc('back', u, v, 0.8, OUT + 0.2, OUT + 0.25, seam));
  for (const [u, v] of s.screws) screw(k, 'back', u, v, OUT);
  if (fans) for (const u of s.fan.u) for (const v of [s.fan.v[0][0] + s.fan.v[0][1], s.fan.v[1][0] + s.fan.v[1][1]]) screw(k, 'back', u, v / 2, OUT, 3.4);
  // Inside the windows, the sheet turns in towards the slots.
  for (const [p, q, r, t] of [s.io, s.pci]) {
    k.box('back', [p - 0.9, q, p, t], -0.5, OUT - 1, m.shell);
    k.box('back', [r, q, r + 0.9, t], -0.5, OUT - 1, m.shell);
    k.box('back', [p, q - 0.9, r, q], -0.5, OUT - 1, m.shell);
    k.box('back', [p, t, r, t + 0.9], -0.5, OUT - 1, m.shell);
  }
  // Each slot's screw stands on a shelf inside, reached from the glass side.
  for (let i = 0; i < s.slots; i++) k.disc('side', 15.6, s.pci[1] + 9 + i * 20.32, 4, s.pci[2] + 1 - W, s.pci[2] + 7 - W, m.dark, 3.7);
  if (plus) {
    k.plate('back', [11.7, 28.5, 54.6, 52], OUT - 5.4, OUT - 4, m.shell);
    const iec: Pt[] = [[21, 28.9], [44.6, 28.9], [47.2, 33.4], [47.2, 47], [45.6, 48.8], [20, 48.8], [18.4, 47], [18.4, 33.4]];
    k.plate('back', iec, OUT - 4, OUT - 1.2, m.trim, [{ pts: iec.map(([x, y]): Pt => [32.8 + (x - 32.8) * 0.87, 38.9 + (y - 38.9) * 0.84]) }]);
    k.plate('back', iec, OUT - 4, OUT - 3.6, m.dark);
    for (const [u, v] of [[32.8, 34.4], [26.2, 38.8], [39.4, 38.8]] as Pt[]) k.box('back', [u - 0.7, v - 1.6, u + 0.7, v + 1.6], OUT - 3.6, OUT - 1.6, m.metal);
    k.disc('back', 51, 38.2, 3, OUT - 4, OUT - 3, m.dark);
    k.disc('back', 14.4, 38.2, 2.4, OUT - 4, OUT - 3, m.dark);
  }
}

/** DeepCool's sign, two bent strokes, `h` mm tall. */
export function sign(k: CaseKit, f: Face, u: number, v: number, m: ReturnType<CaseKit['paint']>, h = 12.3, d = 0.2) {
  const s = h / 73;
  const p = (pts: Pt[]) => k.plate(f, pts.map(([a, b]): Pt => [u + (a - 182.5) * s, v + (b - 1455.5) * s]), d, d + 0.2, m);
  p([[172, 1419], [183, 1419], [183, 1445], [165, 1445], [165, 1455], [183, 1455], [183, 1464], [155, 1464], [155, 1437], [172, 1437]]);
  p([[183, 1464], [210, 1464], [210, 1474], [192, 1474], [192, 1492], [183, 1492]]);
}

function ch160(s: Size, side: 'glass' | 'mesh'): CaseStyle {
  const { D, W, base } = s;
  const plus = s === PLUS;
  const io: Pt[] = [[s.io[0] - 0.5, s.io[1] - 4], [s.io[2] + 0.5, s.io[1] - 4], [s.io[2] + 0.5, s.pci[1] - 2], [s.pci[2] + 0.5, s.pci[1] - 2], [s.pci[2] + 0.5, base - 1], [s.io[0] - 0.5, base - 1]];
  /** Lengths along the case as the far side reads them. */
  const far = ([a, b, c, d]: Rect): Rect => [D - c, b, D - a, d];
  const at = (f: FaceId, r: Rect) => (f === 'far' ? far(r) : r);
  return {
    front1: D - 6,
    accent: TEAL,
    back: { slots: s.slots, slotW: s.slotW, vent: SQ, ventOpen: 1, covers: SQ, outline: io },
    tray: { outline: plus ? [[22, 30], [360, 30], [360, 303], [22, 303]] : [[23, 37], [322, 37], [322, 219], [23, 219]] },
    front(k) {
      const { m } = k;
      const f = s.front;
      k.plate('front', [0, TOP + 0.3, W, base], -1.4, 0, m.shell, [{ r: f, rad: 1 }], 1.4);
      k.mesh('front', f, -0.7, { ...SQ, at: [f[0] - 0.7, f[1] - 0.7] });
      // The filter in its frame, held by magnets inside.
      k.plate('front', [8, 24, W - 8, base - 8], -5, -3.2, m.dark, [{ r: [14, 30, W - 14, base - 14], rad: 2 }], 2);
      k.mesh('front', [14, 30, W - 14, base - 14], -4, { ...FINE, p: 1.6 }, [], 0, m.dark);
    },
    top(k) {
      const { m } = k;
      const r: Rect = [18, 12, D - 14, W - 12];
      k.plate('top', [BACK, 0, D - 1.2, W], -TOP - 1.4, -TOP, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -TOP - 0.7, { ...SQ, p: 4.4 });
      k.mesh('top', r, -TOP - 3.4, { ...FINE, p: 1.6 }, [], 0, m.dark);
      // The handle: two posts and the bar over them, on a strip across the holes.
      const [h, z] = [s.handle, -W / 2];
      k.plate('top', [h - 103, W / 2 - 14.6, h + 103, W / 2 + 14.6], -TOP - 0.2, -TOP + 0.4, m.shell, [], 2);
      for (const g of [-1, 1]) {
        const post: Pt[] = [[-101.6, TOP], [-100.8, 6.6], [-87, 4.8], [-87, 3], [-57, 3], [-56.8, TOP]];
        k.plate('side', post.map(([x, y]): Pt => [h + g * x, y]), z - 13.2, z + 13.2, m.shell);
      }
      const grip: Pt[] = [[-99.6, 0], [99.6, 0], [101.6, 1.6], [99.6, 3.9], [57, 3.9], [43, 8.2], [-42, 8.2], [-57, 3.9], [-99.6, 3.9], [-101.6, 1.6]];
      k.plate('side', grip.map(([x, y]): Pt => [h + x, y]), z - 13.7, z + 13.7, m.trim);
      k.plate('top', [h - 98, W / 2 - 11.4, h + 98, W / 2 + 11.4], 0, 0.3, m.trim, [], 2);
    },
    bottom(k) {
      const { m } = k;
      const r: Rect = [24, 16, D - 14, W - 16];
      k.plate('bottom', [BACK, 0, D - 1.2, W], -1.4, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('bottom', r, -0.7, SQ);
      // The filter slides in under the floor's holes.
      k.plate('bottom', [18, 10, D - 8, W - 10], 0, 1.2, m.dark, [{ r: [23, 15, D - 13, W - 15], rad: 1 }], 2);
      k.mesh('bottom', [23, 15, D - 13, W - 15], 0.6, { ...FINE, p: 1.6 }, [], 0, m.dark);
      for (const [x0, x1] of s.feet.x) for (const [z0, z1] of s.feet.z) {
        const o: Rect = [x0, W - z1, x1, W - z0];
        k.taper('bottom', o, [o[0] + 1.6, o[1] + 1.4, o[2] - 1.6, o[3] - 1.4], 0, 14.9, m.trim);
        k.plate('bottom', [o[0] + 2.8, o[1] + 2.6, o[2] - 2.8, o[3] - 2.6], 14.9, 16.7, m.rubber, [], 1);
      }
    },
    sides(k, _L, o) {
      const { m } = k;
      const edge = D - 1.4;
      if (o.open) {
        // The body's steel under the panels: the roof's edge with its screws, and the posts at both ends.
        for (const f of ['side', 'far'] as const) {
          k.plate(f, at(f, [BACK, TOP + 0.4, edge, 32.4]), -4, -2.6, m.shell, plus || f === 'far' ? [] : [{ r: at(f, [57, 22.8, 85.3, 29.6]), rad: 3.4 }, { r: at(f, [257, 22.8, 285.3, 29.6]), rad: 3.4 }]);
          for (const x of [BACK + 10, D - 10]) screw(k, f, f === 'far' ? D - x : x, 26.8, -2.6);
          k.plate(f, at(f, [BACK, 32.4, 22, f === 'side' ? s.strip - 63 : base - 1]), -4, -2.6, m.shell);
          k.plate(f, at(f, [D - 16, 32.4, edge, base - 1]), -4, -2.6, m.shell, [{ r: at(f, [D - 12.4, 67, D - 7.6, 87]), rad: 1 }]);
          for (const v of [43, 50, base * 0.55, base * 0.58]) k.disc(f, f === 'far' ? 11 : D - 11, v, 2, -2.6, -2.4, m.dark);
        }
      } else {
        const r: Rect = [BACK, TOP + 0.4, edge, s.strip - 0.4];
        if (side === 'glass') glassPanel(k, 'side', r, -3, 0, [14, 11, 14, 14], 1);
        else {
          const f: Rect = [r[0] + 12, r[1] + 10, r[2] - 12, r[3] - 10];
          k.plate('side', r, -2.6, 0, m.shell, [{ r: f, rad: 1 }], 1);
          k.mesh('side', f, -0.8, FINE);
        }
        const v: Rect = far([213.6, 30, 316.7, 254]);
        k.plate('far', far([BACK, TOP + 0.4, edge, base - 0.6]), -1.6, 0, m.shell, plus ? [] : [{ r: v }], 1);
        if (!plus) k.mesh('far', v, -0.8, FINE);
      }
      // The strip under the glass, with the ports.
      const p = s.ports;
      k.plate('side', [BACK, s.strip, edge, base - 0.4], -1.8, 0.2, m.shell, [], 0.6);
      const teal = k.paint(TEAL, { roughness: 0.4 });
      sign(k, 'side', p.logo, p.v, teal);
      ports(k, 'side', 'u', p.v, [['jack', p.jack], ['c', p.c], ['usbY', p.usb[0]], ['usbY', p.usb[1]]], 0.2, true);
      k.plate('side', [p.power - 7.1, p.v - 7.1, p.power + 7.1, p.v + 7.1], 0.2, 0.7, teal, [], 1.6);
      k.plate('side', [p.power - 6.4, p.v - 6.4, p.power + 6.4, p.v + 6.4], 0.7, 1.2, m.trim, [], 1.2);
      // Its face is pressed into four triangles.
      for (const g of [-1, 1]) k.plate('side', [[p.power - 5.8, p.v + g * 5.8], [p.power, p.v], [p.power + 5.8, p.v + g * 5.8]], 1.2, 1.5, k.paint(k.shade(-0.12, m.trim)));
    },
    inside(k, _L, o) {
      const { m } = k;
      outerBack(k, s, o.fans('rear'));
      const slot = (a: number, z: number, b: number): Hole => ({ r: [a, z - 2.4, b, z + 2.4], rad: 2.4 });
      const steel = (f: FaceId, r: Rect, d0: number, d1: number, holes: Hole[] = [], rad = 0) => k.plate(f, r, d0, d1, m.inner, holes, rad);
      if (plus) {
        // The plate for fans or a radiator under the roof, and the cover for cables that hangs from its edge.
        const across = [70.8, 175.8];
        steel('top', [14, 6, 282, W - 5], -30.7, -29.3, [{ r: [23, 78, 267, 168.6], rad: 4 }, ...across.flatMap((z) => [slot(19.7, z, 101), slot(103, z, 184), slot(190.5, z, 271.7)])], 2);
        steel('side', [23, 32, 262, 49], 38 - W, 39.4 - W);
        k.box('bottom', [23, 9, 262, 39.4], 47.6 - base, 49 - base, m.inner);
        // The bracket the power supply hangs in: a frame over its socket end and one against its rear face.
        steel('top', [281, 25, 370, W - 18], -41.4, -40, [{ r: [293, 37, 358, W - 30], rad: 3 }], 2);
        steel('front', [18, 41, W - 25, 146], 280 - D, 281.4 - D, [{ r: [30, 54, W - 38, 134], rad: 3 }], 2);
        for (const u of [21, W - 28]) for (const v of [70, 116]) screw(k, 'side', 276, v, -u, 2.6);
        // Two stands across the front for a fan or a drive.
        for (const v of [190.5, 295.5]) {
          const holes = [31, 45, 60, 78, 117, 135, 150, 164].map((u): Hole => ({ c: [u, v], rad: 2 }));
          steel('front', [9, v - 7, W - 9, v + 7], 342 - D, 343.4 - D, holes, 1.5);
          for (const u of [9, W - 24]) steel('front', [u, v - 13, u + 15, v + 9], 342 - D, 343.4 - D, [], 2);
        }
      } else {
        // Two rails under the roof with slots for fans (the MESH has them on the glass side instead).
        if (side === 'glass') for (const z of [78.5, 183.5]) steel('top', [13.9, z - 6.7, 331, z + 6.7], -33, -31.6, [[30.4, 97.8], [103, 170], [175, 242.7], [247.5, 315]].map(([a, b]) => slot(a!, z, b!)), 2);
        else for (const v of [43.5, 148.5]) steel('side', [8, v - 6.7, D - 4, v + 6.7], -4.6, -3.2, [[25, 110], [118, 203], [211, 296]].map(([a, b]) => slot(a!, v, b!)), 2);
        // The plate the power supply is screwed to, along the front and the far side, with its letters.
        const y = 39;
        k.plate('top', [[206, 7], [331, 7], [331, W - 10], [318, W - 10], [318, 24], [310, 20], [206, 20]], -y, 1.4 - y, m.inner);
        for (const [x, z] of [[195.8, 13.6], [245, 13.6], [257, 13.6], [309, 13.6], [316, 151.2], [316, 124]] as Pt[]) if (x > 206) k.disc('top', x, z, 2, 1.4 - y, 1.5 - y, m.dark);
        // The bracket for a fan or a drive, at the glass end of the front.
        steel('front', [6, 36, 31, 158], -8, -6.6, [[43, 58], [138, 153]].flatMap(([a, b]): Hole[] => [16.5, 24].map((u) => ({ r: [u - 1.8, a!, u + 1.8, b!], rad: 1.8 }))), 2);
        for (const v of [66, 128]) k.box('front', [6, v, 7.4, v + 10], -18, -8, m.inner);
        // Behind the ports' strip, three clips that hold cables.
        for (const x of [70, 82, 94]) k.box('side', [x - 3.6, 233, x + 3.6, 250], -7, -3, k.paint('#8f9399'));
      }
      for (const q of k.rails) q.cut = 1;
    },
  };
}
export const DEEPCOOL_CH160 = ch160(CH160, 'glass');
export const DEEPCOOL_CH160_MESH = ch160(CH160, 'mesh');
export const DEEPCOOL_CH160_PLUS = ch160(PLUS, 'glass');
