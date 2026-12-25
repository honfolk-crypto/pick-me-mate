/**
 * Thermaltake's TR100, a Mini-ITX case with steel panels of long round-ended holes. The motherboard hangs upside down on
 * a wall down the middle and faces the right side panel; the graphics card stands on the other side of the wall. Read off
 * the scaled drawings in the manual and straight-on photos; sources and guesses in docs/CASE_LOOKS.md. Sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { sandwichRiser } from './caseTerra';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 380;
const W = 179;
/** With its feet, and without. */
const H = 294;
const BODY = 270;
/** Where the side panels end and the front starts. */
const FRONT = 369.7;
/** The motherboard's half is worked out turned over: a place on the wall, and on the back [from the far side, down]. */
const wall = ([a, b, c, d]: Rect): Rect => [a, H - d, c, H - b];
const over = ([a, b, c, d]: Rect): Rect => [W - c, H - d, W - a, H - b];

/** A hole with round ends, lying or standing, in few enough corners for the hundreds of them. */
export const pill = ([a, b, c, d]: Rect): Hole => {
  const flat = c - a >= d - b;
  const r = Math.min(c - a, d - b) / 2;
  const cap = (x: number, y: number, t0: number): Pt[] => [0, 45, 90, 135, 180].map((t) => {
    const s = ((t + t0) * Math.PI) / 180;
    return [x + r * Math.sin(s), y - r * Math.cos(s)];
  });
  return { pts: flat ? [...cap(c - r, (b + d) / 2, 0), ...cap(a + r, (b + d) / 2, 180)] : [...cap((a + c) / 2, d - r, 90), ...cap((a + c) / 2, b + r, 270)] };
};
const PITCH = 23.1;
/** Rows of them, 8.55 mm apart: the even ones half a step over, with a short hole at each end. `x0` is the field's edge, `v` the first row's middle. */
export const field = (x0: number, v: number, from: number, to: number, x1: number, row = 8.55): Hole[] =>
  Array.from({ length: to - from + 1 }, (_, i) => i + from).flatMap((i): Hole[] => {
    const y = v + i * row;
    const out: Hole[] = [];
    for (let a = i % 2 ? x0 : x0 - PITCH / 2; a < x1 - 4; a += PITCH) {
      const r: Rect = [Math.max(a, x0), y - 3.35, Math.min(a + PITCH - 1.9, x1), y + 3.35];
      if (r[2] - r[0] > 7) out.push(pill(r));
    }
    return out;
  });

/** The standing holes of the back: two kinds of column by turns, `rows` half steps long. */
const column = (u: number, v: number, odd: boolean, rows: number): Hole[] => {
  const cells: Pt[] = [];
  for (let r = 0, first = odd; r < rows; first = false) {
    const n = Math.min(first ? 1 : 2, rows - r);
    cells.push([r, n]);
    r += n;
  }
  return cells.map(([r, n]) => pill([u - 3.05, v + r * 11.9, u + 3.05, v + (r + n) * 11.9 - 2]));
};
const VENTS: Hole[] = Array.from({ length: 18 }, (_, i) => column(20.2 + i * 8.45, 19.2, i % 2 === 1, i < 3 ? 3 : i < 8 ? 6 : 4)).flat();
const CARD_VENTS: Hole[] = Array.from({ length: 8 }, (_, i): Hole[] => {
  const u = 103.5 + i * 8.35;
  return (i % 2 ? [[91, 100.5], [102.5, 112]] : [[91, 112]]).map(([a, b]) => pill([u - 3.05, a!, u + 3.05, b!]));
}).flat();
const COVERS = [110.7, 131, 151.3];

export const TR100_TRAY: TrayDetails = {
  open: [{ r: wall([29.4, 92, 168.4, 228]), rad: 5.8 }],
  cuts: [
    { r: wall([205.6, 108, 326.5, 180]), rad: 8 },
    { r: wall([227, 217, 304.6, 222.2]), rad: 1 },
    { pts: ([[228.5, 254], [232, 243.5], [300, 243.5], [304.6, 254]] as Pt[]).map(([x, y]): Pt => [x, H - y]).reverse() },
    ...([[187.2, 134.2], [351, 134.2], [187.2, 234.3]] as Pt[]).map(([x, y]): Hole => ({ r: wall([x - 1.2, y - 10, x + 1.2, y + 10]), rad: 1 })),
  ],
  screws: [[195.4, H - 192.7], [336, H - 192.7]],
};

interface Skin {
  /** The long edges of the frame, the wall and the fan bracket, the frame's posts, and the slot covers, where they aren't the case's colour. */
  rail?: string;
  wall?: string;
  post?: string;
  covers?: string;
  /** The back: like the inside or the outside. */
  back: 'inner' | 'shell';
  logo: string;
  /** The lead inside and the power socket. */
  lead?: string;
}

const tr100 = (s: Skin): CaseStyle => {
  const tone = (k: CaseKit, c: string | undefined) => (c ? k.paint(c, { roughness: 0.6, metalness: 0.15 }) : k.m.shell);
  return {
    front1: FRONT,
    inner: s.wall ?? 'shell',
    accent: '#2f78c8',
    back: {
      slots: 0,
      vent: { k: 'round', p: 6 },
      covers: null,
      mat: s.back,
      outline: ([[8, 269], [1, 262], [1, 8], [8, 1], [171, 1], [178, 8], [178, 262], [171, 269]] as Pt[]).map(([u, v]): Pt => [W - u, H - v]),
      cuts: [
        ...VENTS.map((h): Hole => ('pts' in h ? { pts: h.pts.map(([u, v]): Pt => [W - u, H - v]) } : h)),
        { r: over([96, 88, 168, 252]), rad: 1 },
        { r: over([14.6, 63.7, 35.3, 93.8]), rad: 2 },
        { r: over([17.8, 108.6, 21.4, 127.6]), rad: 0.5 },
        { r: over([17.8, 178.6, 21.4, 197]), rad: 0.5 },
      ],
    },
    tray: {
      outline: ([[5, 79], [40, 79], [180, 79], [184, 78], [199, 92.7], [321, 92.7], [335, 80], [341, 78.3], [366, 78.3], [366, 258], [5, 258]] as Pt[]).map(([x, y]): Pt => [x, H - y]).reverse(),
    },
    front(k) {
      const { m } = k;
      const c = 7.7;
      const b = 3;
      // Two blocks with cut corners, their front edges bevelled.
      const upper: Pt[] = [[0, 68], [0, c], [c, 0], [W - c, 0], [W, c], [W, 68]];
      const low: Pt[] = [[0, 69], [W, 69], [W, BODY - c], [W - c, BODY], [c, BODY], [0, BODY - c]];
      k.plate('front', upper, FRONT + 0.4 - D, -b, m.shell);
      k.loft('front', upper, [[b, 68], [b, c + 1.2], [c + 1.2, b], [W - c - 1.2, b], [W - b, c + 1.2], [W - b, 68]], -b, 0, m.shell);
      const door: Rect = [7, 86.5, W - 7, 256];
      const corner = ([x0, y0, x1, y1]: Rect, q: number): Pt[] => [[x0 + q, y0], [x1 - q, y0], [x1, y0 + q], [x1, y1 - q], [x1 - q, y1], [x0 + q, y1], [x0, y1 - q], [x0, y0 + q]];
      k.plate('front', low, FRONT + 0.4 - D, -b, m.shell, [{ pts: corner(door, 4) }]);
      const rim: Pt[] = [[b, 69], [W - b, 69], [W - b, BODY - c - 1.2], [W - c - 1.2, BODY - b], [c + 1.2, BODY - b], [b, BODY - c - 1.2]];
      k.plate('front', rim, -b, 0, m.shell, [{ pts: corner(door, 4) }]);
      for (const [p, q, r, t] of [[low[1]!, low[2]!, rim[1]!, rim[2]!], [low[2]!, low[3]!, rim[2]!, rim[3]!], [low[3]!, low[4]!, rim[3]!, rim[4]!], [low[4]!, low[5]!, rim[4]!, rim[5]!], [low[5]!, low[0]!, rim[5]!, rim[0]!]] as [Pt, Pt, Pt, Pt][]) {
        const at = ([u, v]: Pt, d: number): [number, number, number] => [D + d, v, W - u];
        k.quad([at(p, -b), at(q, -b), at(t, 0), at(r, 0)], m.shell);
      }
      // The mesh door, and the frame's own front behind it with its window.
      const [x0, y0, x1, y1] = [door[0] + 1.6, door[1] + 1.6, door[2] - 1.6, door[3] - 1.6];
      k.plate('front', corner([x0, y0, x1, y1], 3), -4, -0.9, m.shell, [{ r: [x0 + 2.4, y0 + 2.4, x1 - 2.4, y1 - 2.4], rad: 2 }]);
      const pod: Rect = [134.2, 165, 157.2, 244.7];
      k.mesh('front', [x0 + 2.4, y0 + 2.4, x1 - 2.4, y1 - 2.4], -1.2, { k: 'round', p: 4.15, q: 7.2, open: 0.5 }, [{ r: pod, rad: 3 }], 2);
      k.plate('front', [2, 70, W - 2, BODY - 3], -11.5, -10.4, m.inner, [{ r: [12, 92, 124, 250], rad: 2 }]);
      // The ports, on a plate of their own.
      k.plate('front', pod, -2.4, -0.4, m.shell, [], 3);
      const u = 145.7;
      for (const x of [140, 151.4]) k.disc('front', x, 168.6, 0.9, -0.4, 0, m.dark);
      k.disc('front', u, 180.3, 8.2, -0.4, -0.3, m.dark);
      k.disc('front', u, 180.3, 7.6, -0.3, 0.8, m.shell, 7.3);
      k.plate('front', [u - 4, 193.7, u + 4, 197.7], -0.4, 0.5, m.shell, [], 1);
      k.text('front', 'R', u, 201, 2.4, -0.3, { color: s.logo });
      ports(k, 'front', 'v', u, [], -0.4);
      ports(k, 'front', 'u', 206.3, [['jack', u]], -0.4);
      ports(k, 'front', 'u', 219, [['usbY', u]], -0.4);
      ports(k, 'front', 'u', 230.7, [['usbY', u]], -0.4);
      ports(k, 'front', 'u', 241.3, [['c', u]], -0.4);
      for (const [t, v] of [['USB3.0', 213.3], ['USB3.0', 225.1], ['TYPE-C', 236.6]] as [string, number][]) k.text('front', t, u, v, 1.7, -0.3, { color: s.logo });
      const ink = k.paint(s.logo, { roughness: 0.4 });
      doubleT(k, 'front', 73.6, 262.3, 6.3, 0.05, ink);
      k.text('front', 'thermaltake', 95.2, 262.6, 4, 0.2, { weight: 500, spacing: 0, color: s.logo });
    },
    top(k) {
      const { m } = k;
      k.plate('top', [0.4, 8, FRONT - 0.2, W - 8], -1.4, 0, m.shell, field(24.4, 26, 0, 14, 345.4, 9.07));
      k.mesh('top', [20, 20, 350, W - 20], -2.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      // Under the lid: the bracket a fan or a radiator is screwed to, through slots in two rows on each side.
      const slots = [27.25, 37, 142, 151.75].flatMap((v) => [[48, 92], [162, 207], [278, 322]].map(([a, b]): Hole => ({ r: [a!, v - 2.3, b!, v + 2.3], rad: 2.2 })));
      k.plate('top', [[20, 13], [360, 13], [366, 19], [366, 160], [360, 166], [20, 166], [14, 160], [14, 19]], -12.6, -11.4, m.inner, [{ r: [46, 45, 324, 134], rad: 14 }, ...slots]);
      for (const v of [13, 164.8]) k.box('top', [20, v, 360, v + 1.2], -20, -12.6, m.inner);
    },
    bottom(k) {
      const { m } = k;
      // A lift-off floor: holes under the graphics card and under the board, open under the power supply.
      const near = field(25, 29.5, 0, 6, 196.4, 8.65);
      const card = field(25, 29.5, 9, 14, 345.4, 8.65);
      k.plate('bottom', [0.4, 8, FRONT - 0.2, W - 8], -1.4, 0, m.shell, [...near, ...card, { r: [206, 20, 330, 76], rad: 2 }, { r: [183, 87, 203, 93], rad: 3 }]);
      k.mesh('bottom', [20, 18, 350, W - 18], -2.4, { k: 'square', p: 1.6, open: 0.5 }, [{ r: [206, 20, 330, 76] }], 0, m.dark);
      k.disc('bottom', 4.5, 88, 4.6, 0, 7, m.dark, 4.2);
      for (const [a, b, c, d] of [[1, 54.5, 2.5, 34], [315.5, 368.8, 336, 367.3]] as Rect[]) for (const v of [11, W - 33]) {
        k.taper('bottom', [a, v, b, v + 22], [c, v + 2.4, d, v + 19.6], 0, 22.8, m.shell);
        k.box('bottom', [c + 1, v + 3.4, d - 1, v + 18.6], 22.8, 24, m.rubber);
      }
    },
    sides(k, L, { open }) {
      const { m } = k;
      const rail = tone(k, s.rail);
      const post = tone(k, s.post);
      const cover = tone(k, s.covers);
      const own = s.back === 'shell' ? m.shell : m.inner;
      // The frame's four long edges, folded: a level shelf, a short face and a slant between them.
      const edge: Pt[] = [[0, 11.4], [0, 7.7], [7.7, 0], [11.2, 0], [11.2, 1.4], [8.3, 1.4], [1.4, 8.3], [1.4, 10.2], [11.2, 10.2], [11.2, 11.4]];
      for (const q of [0, 1]) for (const r of [0, 1]) {
        const p = edge.map(([u, v]): Pt => [q ? W - u : u, r ? BODY - v : v]);
        k.plate('front', q === r ? p : [...p].reverse(), 0.4 - D, FRONT - 0.2 - D, rail);
      }
      for (const f of ['side', 'far'] as const) {
        const r = ([a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
        const pt = ([x, y]: Pt): Pt => [f === 'side' ? x : D - x, y];
        const e = -10;
        k.box(f, r([15, 11.4, 351, 23.7]), e - 1.2, e, rail);
        k.box(f, r([15, 246.6, 351, 258.6]), e - 1.2, e, rail);
        k.plate(f, r([1.6, 11.4, 15, 258.6]), e - 1.2, e, post);
        k.plate(f, r([351, 11.4, FRONT - 0.3, 258.6]), e - 1.2, e, post);
        for (const p of [[14.4, 17], [7, 25], [355, 17], [362.6, 25], [14.4, 253.3], [7, 245.4], [355, 253.3], [362.6, 245.4]] as Pt[]) screw(k, f, ...pt(p), e);
        // Where a 2.5 inch drive is screwed on, behind the front.
        const [a, b, h0, h1] = f === 'side' ? [122, 219, 132, 208.5] : [72, 169.5, 82.5, 159.2];
        k.plate(f, r([343.5, a!, 364.5, b!]), e, e + 1, post, [h0!, h1!].map((v): Hole => ({ c: pt([354.5, v]), rad: 2 })), 3);
        if (open) continue;
        // The panel, with a finger notch at the top and the bottom.
        const out: Pt[] = [[0.4, 11.8], [56.5, 11.8], [64.5, 22.5], [306.5, 22.5], [314.5, 11.8], [FRONT - 0.3, 11.8], [FRONT - 0.3, 258.3], [314.5, 258.3], [306.5, 248], [64.5, 248], [56.5, 258.3], [0.4, 258.3]];
        const o = out.map(pt);
        const holes = field(24.4, 104.2, 0, 14, 345.4, 8.5).map((q): Hole => ('pts' in q ? { pts: q.pts.map(pt) } : q));
        k.plate(f, f === 'side' ? o : o.reverse(), -1.4, 0, m.shell, holes);
        k.mesh(f, r([20, 96, 350, 232]), -2.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
        for (const x of [0.4, FRONT - 1.7]) k.box(f, r([x, 11.8, x + 1.4, 258.3]), -8.6, -1.4, m.shell);
      }
      // The card's own bracket: its vents, the opening over the slots with a shelf for their screws, and three covers.
      const plate: Pt[] = [[87.8, 73.5], [172.8, 73.5], [172.8, 252], [167.5, 260.6], [88.6, 260.6], [88.6, 101], [87.8, 99]];
      k.plate('back', plate, 0, 1.2, own, [
        ...CARD_VENTS, { r: [98.5, 118.5, 163.2, 142.5], rad: 3 },
        ...COVERS.map((c): Hole => ({ r: [c - 6.4, 145.6, c + 6.4, 250], rad: 1 })),
      ]);
      k.box('back', [97.5, 142.5, 164, 143.9], -4, 9, own);
      COVERS.forEach((c, i) => {
        k.disc('top', -5.4, c - 8.4, 3.5, -142.5, -135, m.dark, 3.2);
        for (const x of [-10.1, 10.1]) if (i === 0 || x > 0) k.plate('back', [c + x - 1.7, 150, c + x + 1.7, 247], 1.2, 1.7, own, [], 1.7);
        k.box('back', [c - 5, 253.4, c + 5, 257.6], 1.2, 1.8, m.dark);
        if (L.taken && i >= L.taken[0] && i <= L.taken[1]) return;
        k.plate('back', [c - 9.2, 144.6, c + 9.2, 251], -1.2, -0.1, cover, Array.from({ length: 9 }, (_, j): Hole => ({ r: [c - 3.2, 153.4 + j * 9.35, c + 3.2, 159.5 + j * 9.35], rad: 0.5 })));
        k.plate('back', [c - 5.3, 149, c + 5.3, 240.5], -0.1, 0.5, cover, [{ r: [c - 4.3, 150, c + 4.3, 239.5], rad: 4.2 }], 5.2);
      });
      for (const [u, v] of [[92.7, 77.7], [93.4, 256], [163.4, 251.5]] as Pt[]) screw(k, 'back', u, v, 1.2);
      // The lid's tab and its thumbscrew.
      k.plate('back', [[71.5, 0.6], [107.3, 0.6], [107.3, 13.5], [106, 14.8], [72.8, 14.8], [71.5, 13.5]], 0, 1.4, m.shell);
      k.disc('back', 89.6, 8.4, 5.4, 1.4, 8.6, m.dark, 5);
      // The power socket, standing, screwed on above and below.
      const socket = s.lead ? k.paint(s.lead, { roughness: 0.6 }) : m.rubber;
      k.plate('back', [[21, 57.6], [28.8, 57.6], [36.3, 64.5], [36.3, 93], [28.8, 100], [21, 100], [13.6, 93], [13.6, 64.5]], 0, 1.6, socket, [{ r: [15.4, 66.2, 34.4, 91.4], rad: 1 }]);
      k.plate('back', [15.4, 66.2, 34.4, 91.4], -1, 3.4, socket, [{ pts: [[17.4, 71.5], [20.6, 68.4], [32.6, 68.4], [32.6, 89.2], [20.6, 89.2], [17.4, 86.1]] }], 1);
      k.box('back', [17.4, 68.4, 32.6, 89.2], -15, -13, m.dark);
      for (const [a, b] of [[27.6, 71.8], [22.6, 78.8], [27.6, 85.8]] as Pt[]) k.box('back', [a - 2, b - 0.7, a + 2, b + 0.7], -13, 0, m.metal);
      for (const v of [60.6, 97]) screw(k, 'back', 24.9, v, 1.6);
    },
    inside(k) {
      const { m } = k;
      const lead = s.lead ? k.paint(s.lead, { roughness: 0.6 }) : m.rubber;
      sandwichRiser(k, -6.9, 11.2, -12);
      // The flap over the riser's bend.
      k.plate('top', [5, 84, 169, 112], -71, -69.8, m.inner, [], 3);
      // The power supply's bracket: a plate at its sockets, two walls, and the ears that screw on the wall behind it.
      const z = 13;
      k.plate('tray', [189.5, H - 238, 201, H - 167], z - 11.8, z - 10.6, m.inner, [], 3);
      k.plate('tray', [330.6, H - 238, 342, H - 167], z - 11.8, z - 10.6, m.inner, [], 3);
      for (const x of [201, 329.8]) k.box('tray', [x - 0.6, H - 238, x + 0.6, H - 142], z - 11.8, W - 16 - k.trayZ, m.inner);
      k.plate('bottom', [201, 16, 331, 78], -(BODY - 237.6), -(BODY - 238.8), m.inner, [{ r: [212, 21, 321, 70], rad: 2 }]);
      for (const x of [195.4, 336]) screw(k, 'tray', x, H - 192.7, z - 10.6);
      // The lead from the socket down to the power supply.
      const path: [number, number, number][] = [[33, 77, 25], [60, 76, 22], [110, 78, 26], [160, 86, 48], [184, 112, 66], [181, 170, 70], [188, 222, 68], [215, 246, 56], [262, 249, 44], [296, 248, 42]];
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(([x, y, w]) => new THREE.Vector3(x, -y, w - W)), false, 'centripetal'), 70, 3.4, 10);
      k.put('side', g, lead);
      k.box('back', [17.5, 65, 33, 88], -34, -15, lead);
      k.box('bottom', [297, 29, 316, 54], -(BODY - 238.8), -(BODY - 256), lead);
    },
  };
};

const DARK = '#2c2d31';
const LIGHT = '#e9eaed';
const black: Skin = { back: 'inner', logo: '#e6e7ea' };
/** The coloured cases that are black inside. */
const night: Skin = { rail: DARK, wall: DARK, post: DARK, covers: DARK, back: 'inner', logo: '#17181b' };
/** And those that are white inside. */
const day: Skin = { rail: LIGHT, wall: LIGHT, post: LIGHT, covers: LIGHT, back: 'inner', logo: '#17181b', lead: '#e4e6e9' };

export const TR100: CaseStyle = {
  ...tr100(black),
  versions: {
    Snow: tr100({ back: 'inner', logo: '#17181b', lead: '#e4e6e9' }),
    'Matcha Green': tr100(night),
    'Future Dusk': tr100({ ...night, logo: '#e6e7ea' }),
    'Hydrangea Blue': tr100(day),
    'Mint Strawberry': tr100({ rail: LIGHT, wall: '#e0515f', back: 'shell', logo: '#17181b', lead: '#e4e6e9' }),
    'Gravel Sand': tr100({ rail: '#b8542f', wall: '#b04a28', covers: '#1d1e21', back: 'shell', logo: '#17181b' }),
    'Bubble Pink': tr100({ ...day, rail: '#9cc4ea', wall: '#9cc4ea', post: undefined, covers: undefined, back: 'shell' }),
  },
};

export function screw(k: CaseKit, f: 'back' | 'side' | 'far' | 'tray', u: number, v: number, d: number) {
  k.disc(f, u, v, 2.6, d, d + 0.8, k.m.dark, 2.3);
  k.disc(f, u, v, 1, d + 0.8, d + 0.9, k.m.metal);
}
