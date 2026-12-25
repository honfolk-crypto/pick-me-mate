/**
 * Corsair's FRAME 4500X: one sheet of glass bent round the side and the front, and a roof of ribs that run over the edge
 * and down in front of the side fans. Read from the true side drawings in Corsair's build guide and its photos; sources
 * and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, ports } from './caseParts';
import { sails, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

const Y_BIG: Pattern = { k: 'y', p: 13, open: 0.32 };
const Y_SMALL: Pattern = { k: 'y', p: 8, open: 0.32 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };

const W = 246;
const D = 478;
/** Where the back plate stands, and where the glass ends and the base starts. */
const BACK = 10;
const BASE = 470;
/** The glass's bend between the side and the front, and the rolled far edge of the roof. */
const BEND = 18;
const ROLL = 22;

/** The ribs: 9.65 mm apart, 8 mm tall, in arms that meet at two points of the roof. */
const PITCH = 9.65;
const TALL = 8;
const THICK = 1.8;
const RIBS = 21;
const HUB: Pt = [142, 119];
/** Which way the two rear arms run: 128 degrees round from the front one. */
const ARM = (128 * Math.PI) / 180;
/** Where the ribs end on the glass side, on the far side and at the back. */
const EDGE = { near: 236, far: 9, back: 14 };

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 8): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / n), cy + r * Math.sin(a0 + ((a1 - a0) * i) / n)]);

/** A line through points with its corners rounded, as a strip `w` wide. */
function strip(path: Pt[], w: number, round: number): Pt[] {
  const mid: Pt[] = [path[0]!];
  for (let i = 1; i + 1 < path.length; i++) {
    const [a, b, c] = [path[i - 1]!, path[i]!, path[i + 1]!];
    const [l1, l2] = [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1])];
    const cut = Math.min(round, l1 * 0.45, l2 * 0.45);
    const p: Pt = [b[0] + ((a[0] - b[0]) * cut) / l1, b[1] + ((a[1] - b[1]) * cut) / l1];
    const q: Pt = [b[0] + ((c[0] - b[0]) * cut) / l2, b[1] + ((c[1] - b[1]) * cut) / l2];
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      const at = (k: 0 | 1) => (1 - t) ** 2 * p[k] + 2 * t * (1 - t) * b[k] + t * t * q[k];
      mid.push([at(0), at(1)]);
    }
  }
  mid.push(path[path.length - 1]!);
  const side = (s: number) =>
    mid.map((p, i): Pt => {
      const [a, b] = [mid[Math.max(0, i - 1)]!, mid[Math.min(mid.length - 1, i + 1)]!];
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - ((b[1] - a[1]) / n) * s, p[1] + ((b[0] - a[0]) / n) * s];
    });
  return [...side(w / 2), ...side(-w / 2).reverse()];
}
/** From a point along a direction to where the ribs end. */
function run([x, z]: Pt, a: number): Pt {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const t = Math.min((EDGE.back - x) / c, ((s > 0 ? EDGE.near : EDGE.far) - z) / s);
  return [x + c * t, z + s * t];
}

/** The roof's ribs, seen from above [mm from the back, mm from the far side]. */
function roofRibs(): Pt[][] {
  const out: Pt[][] = [];
  for (let i = 0; i < RIBS; i++) {
    const z = 220 - i * PITCH;
    const turn = z + 251;
    const near = z > HUB[1];
    const bend: Pt = [HUB[0] + Math.abs(z - HUB[1]) / Math.tan(ARM / 2), z];
    out.push([[turn, ROLL], [turn, z], bend, run(bend, near ? ARM : -ARM)]);
  }
  // Behind the hub each rib is a V that opens to the back.
  for (let x = HUB[0] - 6.5; x > EDGE.back + 4; x -= PITCH / Math.sin(ARM)) out.push([run([x, HUB[1]], ARM), [x, HUB[1]], run([x, HUB[1]], -ARM)]);
  return out;
}

/** The glass: the side, the bend and the front in one, at `inset` from the outside, between two heights. */
function bent(k: CaseKit, y0: number, y1: number, inset: number, m = k.m.glass) {
  const at = arc(D - BEND, W - BEND, BEND - inset, Math.PI / 2, 0, 8);
  k.skin([y0, y1].map((y) => at.map(([x, z]): [number, number, number] => [x, y, z])), m);
}

export const FRAME_4500X: Record<Extract<CaseLookId, 'frame-4500x'>, CaseStyle> = {
  'frame-4500x': {
    front1: 436,
    back: {
      slots: 7,
      slotW: 106,
      vent: Y_BIG,
      ventPts: [[125, 61.5], [210.6, 61.5], [210.6, 95], [230.7, 108], [230.7, 164], [210.6, 174.5], [210.6, 198.8], [125, 198.8], [125, 174.5], [105, 164], [105, 108], [125, 95]],
      covers: Y_SMALL,
      screws: [29, 461],
      screwLen: BACK,
      rotates: 1,
    },
    tray: {},
    shroud: {
      top: [{ r: [24, 95, 258, 232], p: Y_SMALL, rad: 1 }, { r: [110, 56, 165, 84] }, { r: [185, 56, 245, 84] }],
      side: [],
      nose: { rad: 25, p: Y_SMALL, over: [95, 232], front: [55, 397.6, 232, 437] },
    },
    front(k) {
      const { m } = k;
      const sheet = (g: number): Pt[] => [[BEND, 0], ...arc(W - ROLL, ROLL, ROLL - g, -Math.PI / 2, 0, 8), [W - g, BASE], [BEND, BASE]];
      k.plate('front', sheet(0), -4, 0, m.glass);
      // The printed border: a deep band along the top, a thin one at the far edge, and clear glass at the bend.
      k.plate('front', sheet(0.5), -4.6, -4.1, m.frit, [{ r: [BEND + 0.2, 47, W - 12, 442], rad: 1 }]);
      bent(k, 0, BASE, 0);
      for (const [a, b] of [[0, 47], [442, BASE]] as const) bent(k, a, b, 4.2, m.frit);
      // The steel upright inside the bend's far end, and the brackets that hold the roof and the base.
      k.box('front', [W - 26, 18, W - 9, BASE], -40, -34, m.inner);
      for (const u of [BEND + 6, W - 34]) {
        k.plate('side', [[D - 44, 18], [D - 12, 18], [D - 12, 26], [D - 44, 58]], -u - 3, -u, m.inner);
        k.plate('side', [[D - 44, BASE], [D - 6, BASE], [D - 44, 434]], -u - 3, -u, m.inner);
      }
      // The base the glass stands on, which is also the front foot, with the ports.
      const plan = (g: number): Pt[] => [[438 + g, 5 + g], [D - 6 - g, 5 + g], [D - g, 11 + g], [D - g, W - BEND], ...arc(D - BEND, W - BEND, BEND - g, 0, Math.PI / 2, 6), [438 + g, W - g]];
      k.plate('bottom', plan(0.4), 0.8, 25.6, m.shell);
      k.plate('bottom', plan(2), 0, 0.8, m.dark);
      for (const z of [12, W - 54]) k.box('bottom', [444, z, D - 6, z + 42], 25.6, 28.5, m.rubber);
      const v = 484;
      k.disc('front', 75, v, 8, 0, 0.6, k.paint('#e9ebee'));
      k.disc('front', 75, v, 6.6, 0.6, 1, m.trim);
      for (const a of [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6]) k.disc('front', 75 + Math.cos(a) * 4.6, v + Math.sin(a) * 4.6, 1.3, 1, 1.2, m.logo);
      ports(k, 'front', 'u', v, [['jack', 98.5], ['usb', 119], ['usb', 144.7], ['c', 165.9]], 0);
    },
    top(k) {
      const { m } = k;
      // The steel under the ribs, with the fans' openings, and the ribs' own floor with dust mesh over them.
      const r: Rect = [34, 96, 430, 236];
      k.plate('top', [BACK, 9, D - 5, W - 5], -TALL - 2, -TALL, m.inner, [{ r, rad: 4 }], 3);
      k.mesh('top', r, -TALL - 0.5, DUST, [], 4, m.inner);
      k.plate('top', [BACK + 2, 6, 440, W - 6], -20, -18, m.inner, [{ r: [30, 90, 434, 238], rad: 4 }]);
      for (const p of roofRibs()) k.plate('top', strip(p, THICK, 13), -TALL, -0.4, m.shell);
      // The rim behind the ribs and beside the glass.
      k.box('top', [BACK, 2, BACK + 2, W - 5], -18, 0, m.shell);
      k.box('top', [BACK, W - 5.4, D - BEND, W - 4.4], -18, -0.5, m.shell);
    },
    bottom(k) {
      const { m } = k;
      const psu: Rect = [30, 62, 205, 214];
      const fan: Rect = [312, 62, 430, 200];
      k.plate('bottom', [BACK, 8, 440, W - 4], -2, 0, m.shell, [psu, fan].map((r) => ({ r, rad: 3 })), 2);
      for (const r of [psu, fan]) k.mesh('bottom', r, -1, Y_BIG, [], 3);
      // The filter that slides out on the glass side: an open frame with fine mesh, stiffened by slanting bars.
      const o: Rect = [63, 48, 396, W - 10];
      const inner: Rect = [o[0] + 9, o[1] + 9, o[2] - 9, o[3] - 9];
      k.plate('bottom', o, 0, 4, m.trim, [{ r: inner, rad: 4 }], 4);
      k.mesh('bottom', inner, 2, DUST, [], 4, m.dark);
      const [a, b, c, d] = inner;
      const z = (b + d) / 2;
      for (const x of [a + (c - a) / 3, a + (2 * (c - a)) / 3]) k.box('bottom', [x - 2, b, x + 2, d], 2, 4, m.trim);
      for (const p of [[[a, b], [a + 52, z], [a, d]], [[c, b], [c - 52, z], [c, d]]] as Pt[][]) k.plate('bottom', strip(p, 4, 6), 2, 4, m.trim);
      // Rear feet, their inner ends sloping in.
      for (const v of [4, W - 46]) {
        k.taper('bottom', [BACK, v, 44, v + 42], [BACK + 2, v + 2, 37, v + 40], 0, 25.6, m.shell);
        k.box('bottom', [BACK + 4, v + 5, 35, v + 37], 25.6, 28.5, m.rubber);
      }
    },
    sides(k) {
      const { m } = k;
      const flat: Rect = [BACK, 0, D - BEND, BASE];
      k.plate('side', flat, -4, 0, m.glass);
      k.plate('side', flat, -4.6, -4.1, m.frit, [{ r: [30, 47, D - BEND - 0.2, 442], rad: 1 }]);
      sideFrame(k, 438, [30, 41, 432, 454], 3, 18);
      // The far side: a plain panel behind, and in front of it the ribs coming down over the fans.
      k.plate('far', [[D - 269, ROLL + 4], ...arc(D - 243, 26, 26, Math.PI, 1.5 * Math.PI, 8), [D - BACK, 0], [D - BACK, BASE], [D - 269, BASE]], -2, 0, m.shell);
      const v: Rect = [14, 58, 192, 444];
      k.plate('far', [4, ROLL, D - 255, BASE], -TALL - 2, -TALL, m.inner, [{ r: v, rad: 3 }]);
      k.mesh('far', v, -TALL - 0.5, DUST, [], 3, m.inner);
      for (let i = 0; i < RIBS; i++) {
        const x = 471 - i * PITCH;
        k.box('far', [D - x - THICK / 2, ROLL, D - x + THICK / 2, BASE - 1], -TALL, 0, m.shell);
        // Round the roof's far edge.
        const over = [...arc(ROLL, ROLL, ROLL, Math.PI, 1.5 * Math.PI, 6), ...arc(ROLL, ROLL, ROLL - TALL, 1.5 * Math.PI, Math.PI, 6)];
        k.plate('back', over, BACK - x - THICK / 2, BACK - x + THICK / 2, m.shell);
      }
      // The dust mesh's bent sheet behind them.
      const curve = arc(ROLL, ROLL, ROLL - TALL, Math.PI, 1.5 * Math.PI, 6);
      k.skin([...curve].reverse().map(([z, y]) => [[474, y, z], [255, y, z]] as [number, number, number][]), m.inner);
      // The link sockets' cover and the open strip beside the slot covers.
      k.box('back', [163.5, 216, 181, 362], 0, 0.15, m.dark);
      frame(k, 'back', [163.5, 216, 181, 362], 1.2, 0, 0.8, m.shell);
      k.plate('back', [8, 382, 24, 436], 0, 0.8, m.shell, [], 2);
      // Slots for a 140 mm fan or a radiator either side of the vent.
      for (const z of [105.6, 115.6, 220.7, 230.7]) for (const [a, b] of [[60, z < 110 || z > 225 ? 98 : 92], [z < 110 || z > 225 ? 169 : 175, 200]] as const) k.box('back', [z - 2.2, a, z + 2.2, b], 0, 0.15, m.dark);
    },
    inside(k) {
      const { m } = k;
      // The side fans' plate, set back so the fans stand level with the tray.
      const x = 372;
      const holes: Hole[] = [133.3, 253.5, 373].map((v) => ({ c: [x, v], rad: 57 }));
      for (const u of [312, 425]) for (const [a, b] of [[68, 94], [174, 213], [294, 333], [415, 441]] as const) holes.push({ r: [u, a, u + 5, b], rad: 2.4 });
      for (const v of [66, 432.5]) for (let i = 0; i < 7; i++) holes.push({ r: [326 + i * 13.4, v, 335.6 + i * 13.4, v + 5.5] });
      k.plate('tray', [306, 28, 437, 465], -28, -26.5, m.inner, holes);
      k.box('tray', [304.5, 28, 306, 465], -28, 0, m.inner);
      sails(k, 'tray', 356, 48, 16, -26.4);
      // The drive plate hanging behind the processor cut-out, with its pocket for a lighting hub.
      k.plate('tray', [36, 95, 189, 223], -14, -12.6, m.inner, [], 6);
      frame(k, 'tray', [120, 140, 176, 195], 0.8, -12.6, -12, m.inner);
      for (const [u, v] of [[45, 129], [134, 129], [150, 129], [184, 129], [150, 105], [45, 206.5], [134, 206.5], [150, 206.5], [184, 206.5]] as const) k.disc('tray', u, v, 2.1, -12.6, -12.4, m.dark);
      // The floor's fan opening, in front of the shroud.
      k.plate('top', [288, k.trayZ, 436, W - 8], -469, -467.5, m.inner, [{ r: [312, 62, 430, 200], rad: 3 }]);
    },
  },
};
