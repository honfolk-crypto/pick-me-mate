/**
 * Thermaltake's The Tower cases: an upright eight-sided glass cabinet with the motherboard standing on its end, facing the
 * front, its ports up under the roof. The graphics card hangs down beside it, the power supply lies on the floor under a
 * cover, and a radiator stands on the right. Read from the scale drawings in the maker's manuals and from photos of the
 * bare steel; see docs/CASE_LOOKS.md. All sizes in mm, seen from the front: across from the left, down from the top.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle, Draw } from './caseStyle';
import { doubleT } from './caseView380';

export type Pt = [number, number];
/** One size of The Tower. */
interface Tower {
  W: number;
  D: number;
  /** The body's lower edge, and the desk. */
  body: number;
  desk: number;
  /** How far the front corners are cut off [across, back], and the rear ones. */
  cut: Pt;
  cutR: Pt;
  /** Where the glass ends and the lower front begins. */
  sill: number;
  /** Slots of the side panels: the first column (from the back), how many whole ones a row, the first row's middle, and how many rows. */
  slots: { x: number; n: number; y: number; rows: number } & Slot;
  /** The same for the lower front and its slanted ends: how many whole slots, the first row's middle, and how many rows. */
  low: { n: number; y: number; rows: number; end?: Slot } & Slot;
  /** The buttons and sockets on the roof's front slope: across, and down from the top. */
  io: { lamps: [number, number, number]; power: [number, number]; reset: Pt; jacks: Pt[]; usb: number[]; c: number };
  /** The rear window with its dust filter, and the one round the power supply, across from the left as seen from behind. */
  window: Rect;
  psu: Rect;
  /** 1 where the window has cut corners and a grip, and no filter over it (Tower 600). */
  grip?: 1;
  /** The pressed panels of the slanted rear corners: top and bottom. */
  pressed?: Pt;
  /** Fans under the roof: across, how far from the back. */
  roof: { at: number[]; z: number; size: number };
  /** The motherboard tray's face, from the front. */
  tray: number;
  /** The bracket of the card's slots: its left and right edge, its height, and how far from the front it starts; and how much further down its plate goes. */
  bracket: { x: Pt; y: number; from: number; first?: number; hood?: number; end?: number };
  /** The cover over the power supply: its height, the ridge's ends, the grille's edges, and the longest card it leaves room for. */
  cover: { y: number; ridge: Pt; grille: Pt; card: number; left?: Pt };
  /** The plate for drives behind the motherboard. */
  drives?: Rect;
  /** The steel frame's side uprights, from the front. */
  posts: [Pt, Pt];
  /** The bracket for fans or a radiator on the right: from the front and down. */
  side: Rect;
  /** A bracket for fans on the left too (Tower 600). */
  left?: 1;
  /** Outlines pressed into the tray. */
  marks?: Rect[];
}

/** A slot's length and how far apart they stand, where not the usual ones, and 1 where the first row has no halves. */
export interface Slot {
  len?: number;
  pitch?: number;
  whole?: 1;
  /** How far apart the rows are. */
  row?: number;
  /** Half a slot's height. */
  h?: number;
}

/** What goes with the colour of the outside. */
export interface TowerSkin {
  inner: string;
  /** The filters, the slot covers and the power supply's frame; black where left out. */
  trim?: string;
  /** 1 where the frame is painted like the outside, not like the tray. */
  frame?: 1;
  /** 1 where the hood over the card's slots is painted like the outside too. */
  hood?: 1;
  /** The print along the glass's upper and lower edge, or 'shell' where the glass is clear there and the painted steel shows. */
  band?: string;
  /** The maker's name on the cover. */
  logo?: string;
  /** The power and reset buttons, where they are neither painted like the outside nor like the filters. */
  button?: string;
  /** White rubber round the cable hole. */
  rubber?: 'white' | 'black';
}
const BLACK: TowerSkin = { inner: '#1a1b1e' };
export const PRINT = '#0b0c0e';
export const mats = (k: CaseKit, c: TowerSkin) => ({
  trim: c.trim ? k.paint(c.trim, { roughness: 0.75 }) : k.m.dark,
  frame: c.frame ? k.m.shell : k.m.inner,
  lip: c.band === 'shell' ? k.m.shell : k.m.inner,
});

const CAP = 44;
const ROW = 8.48;
const TOP = 47;

/** One row of round-ended slots: whole ones, or whole ones with a half at each end, by turns. */
function slotRow(x: number, v: number, n: number, halves: boolean, { len = 21, pitch: PITCH = 22.95, h = 3.25 }: Slot = {}): Hole[] {
  const out: Hole[] = [];
  const put = (a: number, b: number) => out.push({ r: [a, v - h, b, v + h], rad: h });
  if (halves) put(x, x + len - PITCH / 2);
  for (let i = 0; i < n - (halves ? 1 : 0); i++) {
    const a = x + (halves ? PITCH / 2 : 0) + i * PITCH;
    put(a, a + len);
  }
  if (halves) put(x + (n - 0.5) * PITCH, x + (n - 1) * PITCH + len);
  return out;
}
export const slotField = (x: number, y: number, n: number, rows: number, s: Slot = {}) => Array.from({ length: rows }, (_, i) => slotRow(x, y + i * (s.row ?? ROW), n, (i % 2 === 0) !== !!s.whole, s)).flat();
/** How wide a row is. */
export const rowWidth = (n: number, s: Slot = {}) => (n - 1) * (s.pitch ?? 22.95) + (s.len ?? 21);

/** The eight-sided plan [from the back, from the far side], n mm in from the panels, clockwise from the rear far corner. */
function plan(t: Tower, n: number): Pt[] {
  const g = n * 0.414;
  const { W, D, cut, cutR } = t;
  return [[cutR[1] + g, n], [D - cut[1] - g, n], [D - n, cut[0] + g], [D - n, W - cut[0] - g], [D - cut[1] - g, W - n], [cutR[1] + g, W - n], [n, W - cutR[0] - g], [n, cutR[0] + g]];
}

/** A slanted flat face of the roof between two edges, each [from the back, from the far side], left to right from outside. */
function slab(k: CaseKit, a: Pt, b: Pt, va: number, c: Pt, d: Pt, vc: number): { f: THREE.Matrix4; pts: Pt[] } {
  const P = ([x, z]: Pt, v: number) => new THREE.Vector3(x - k.D / 2, k.H / 2 - v, z - k.W / 2);
  const [o, r, dl, dr] = [P(a, va), P(b, va), P(c, vc), P(d, vc)];
  const u = r.clone().sub(o).normalize();
  const w = dl.clone().sub(o);
  const up = w.clone().addScaledVector(u, -w.dot(u)).normalize().negate();
  const f = new THREE.Matrix4().makeBasis(u, up, new THREE.Vector3().crossVectors(u, up)).setPosition(o);
  const at = (p: THREE.Vector3): Pt => [p.clone().sub(o).dot(u), -p.clone().sub(o).dot(up)];
  return { f, pts: [at(o), at(r), at(dr), at(dl)] };
}

export function badge(k: CaseKit, f: Face, u: number, v: number, d: number, color: string) {
  const m = k.paint(color, { roughness: 0.4 });
  doubleT(k, f, u, v, 12, d, m);
  k.text(f, 'thermaltake', u, v + 12, 4, d + 0.1, { weight: 500, spacing: 0, color });
}

export function screw(k: CaseKit, f: Face, u: number, v: number, d: number, r = 3.2) {
  k.disc(f, u, v, r, d, d + 1.3, k.m.dark, r * 0.85);
  k.disc(f, u, v, r * 0.4, d + 1.3, d + 1.4, k.m.metal);
}

const roof = (t: Tower, sk: TowerSkin): Draw => (k, _L, { open }) => {
  const { m } = k;
  if (open) return;
  const [low, high] = [plan(t, 0), plan(t, 26)];
  // The rear slope has a way out for the cables, with mesh behind it.
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    // Seen from outside, the outline runs from right to left.
    const [a, b] = [j, i];
    const { f, pts } = slab(k, high[a]!, high[b]!, 0, low[a]!, low[b]!, CAP);
    const mid = (pts[0]![0] + pts[1]![0]) / 2;
    const down = pts[2]![1];
    if (i === 6) {
      const door: Pt[] = [[mid - 47, down], [mid - 47, down - 14], [mid - 38, down - 22], [mid + 38, down - 22], [mid + 47, down - 14], [mid + 47, down]];
      k.plate(f, [pts[0]!, pts[1]!, pts[2]!, door[5]!, door[4]!, door[3]!, door[2]!, door[1]!, door[0]!, pts[3]!], -2, 0, m.shell);
      k.mesh(f, [mid - 47, down - 22, mid + 47, down], -9, { k: 'round', p: 5, open: 0.5 }, [], 0, m.dark);
    } else k.plate(f, pts, -2, 0, m.shell);
    if (i === 2) {
      // The front slope: lamps, the power and reset buttons, headphone and microphone sockets, USB and a USB-C.
      const sv = (y: number) => (y / CAP) * down;
      const c = mid - t.W / 2;
      const { lamps, power, reset, jacks, usb } = t.io;
      const y = sv(power[1]);
      for (const l of lamps.slice(1)) k.disc(f, c + lamps[0], sv(l), 1.1, 0, 0.3, m.logo);
      const button = sk.button || sk.trim ? k.paint(sk.button ?? sk.trim!) : m.shell;
      k.disc(f, c + power[0], y, 7.8, 0, 0.15, m.dark);
      k.disc(f, c + power[0], y, 7.2, 0.15, 0.9, button);
      const [ra, rb] = [c + reset[0], sv(reset[1])];
      k.plate(f, [ra - 2.5, rb - 4.2, ra + 2.5, rb + 4.2], 0, 0.15, m.dark, [], 2.4);
      k.plate(f, [ra - 2, rb - 3.7, ra + 2, rb + 3.7], 0.15, 0.8, button, [], 2);
      for (const [u, v] of jacks) ports(k, f, 'u', sv(v), [['jack', c + u]], 0);
      for (const u of usb) ports(k, f, 'v', c + u, [['usb3', y]], 0);
      ports(k, f, 'v', c + t.io.c, [['c', y]], 0);
    }
  }
  // A rim, a groove inside it, and the perforated plate over the fans.
  const ring = plan(t, 26);
  k.plate('top', ring, -1.6, 0, m.shell, [{ pts: plan(t, 34) }]);
  k.plate('top', plan(t, 33.5), -6.5, -5, m.shell, [{ pts: plan(t, 41) }]);
  for (const [n, d0, d1] of [[34, -6, -0.2], [39.5, -5, -1.2]] as const) {
    const p = plan(t, n);
    p.forEach((a, i) => {
      const b = p[(i + 1) % 8]!;
      const { f, pts } = slab(k, b, a, -d1, b, a, -d0);
      k.plate(f, pts, n < 36 ? 0 : -0.4, n < 36 ? 0.4 : 0, m.shell);
    });
  }
  k.plate('top', plan(t, 39.5), -2.4, -1.2, m.shell, [{ pts: plan(t, 46) }]);
  k.mesh('top', plan(t, 45.5), -1.8, { k: 'round', p: 7.6, open: 0.56 });
};

const under = (t: Tower, sk: TowerSkin): Draw => (k) => {
  const { m } = k;
  const { trim, frame } = mats(k, sk);
  const { W, D } = t;
  const h = t.desk - t.body;
  k.plate('bottom', plan(t, 0.5), -2, 0, frame, [{ r: [40, 62, D - 34, W - 62], rad: 6 }]);
  // The dust filter slides out to the front by its tab.
  k.plate('bottom', [34, 57, D - 22, W - 57], 0, 7, trim, [{ r: [42, 65, D - 42, W / 2 - 3], rad: 3 }, { r: [42, W / 2 + 3, D - 42, W - 65], rad: 3 }], 3);
  k.mesh('bottom', [40, 62, D - 40, W - 62], 3, { k: 'square', p: 1.5, open: 0.5 }, [], 0, trim);
  k.plate('bottom', [[D - 24, W / 2 - 17], [D - 8, W / 2 - 14], [D - 8, W / 2 + 14], [D - 24, W / 2 + 17]], 5, 9, trim);
  // A foot under each corner, following the cut, with a skirt along the sides. Its outline at the case, and at the desk.
  const foot = (o: Pt[], s: Pt[]) => {
    for (const far of [false, true]) {
      const z = (p: Pt[]): Pt[] => p.map(([x, w]) => [x, far ? w : W - w]);
      k.loft('bottom', z(o), z(s), 0, h - 1.5, m.shell);
      const [cx, cz] = [s.reduce((n, p) => n + p[0], 0) / s.length, s.reduce((n, p) => n + p[1], 0) / s.length];
      k.plate('bottom', z(s.map(([x, w]): Pt => [cx + (x - cx) * 0.8, cz + (w - cz) * 0.8])), h - 1.5, h, m.rubber);
    }
  };
  const [cx, cz] = t.cut;
  foot([[D - 109, 5], [D - cz + 2, 5], [D - 19, cx - 11], [D - 19, cx + 2], [D - 40, cx + 2], [D - 60, 30], [D - 109, 30]], [[D - 107, 18], [D - cz - 1, 18], [D - 24, cx - 18], [D - 24, cx - 13], [D - 42, cx - 13], [D - 60, 32], [D - 107, 32]]);
  const [rx, rz] = t.cutR;
  foot([[95, 5], [rz + 3, 5], [7, rx], [7, rx + 14], [28, rx + 14], [48, 30], [95, 30]], [[93, 18], [rz - 2, 18], [12, rx - 3], [12, rx + 3], [30, rx + 3], [48, 32], [93, 32]]);
};

const lowFront = (t: Tower, sk: TowerSkin): Draw => (k, _L, { open }) => {
  const { m } = k;
  const { trim, lip } = mats(k, sk);
  const { W, cut, sill, body, low } = t;
  // The lower front lifts off, with fine steel mesh behind its slots.
  const [a, b] = [cut[0] + 0.6, W - cut[0] - 0.6];
  const x0 = W / 2 - rowWidth(low.n, low) / 2;
  const [v0, v1] = [low.y - 6, low.y + (low.rows - 1) * ROW + 6];
  k.plate('front', [a, sill + 2, b, v0], -1.5, 0, m.shell);
  k.plate('front', [a, v1, b, body - 1], -1.5, 0, m.shell);
  k.slotted('front', [a, v0, b, v1], 0, m.shell, slotField(x0, low.y, low.n, low.rows, low));
  k.mesh('front', [a + 3, v0, b - 3, v1], -3, { k: 'round', p: 3.6, open: 0.4 }, [], 0, trim);
  const len = Math.hypot(cut[0], cut[1]);
  const n = 3;
  const u0 = len / 2 - rowWidth(n, low.end) / 2 + 0.6;
  // The black print along the glass's edges.
  const print = sk.band && sk.band !== 'shell' ? k.paint(sk.band, { roughness: 0.25 }) : null;
  for (const f of corners(k, t)) {
    k.plate(f, [0, sill + 2, len, v0], -1.5, 0, m.shell);
    k.plate(f, [0, v1, len, body], -1.5, 0, m.shell);
    k.slotted(f, [0, v0, len, v1], 0, m.shell, slotField(u0, low.y, n, low.rows, low.end));
    k.mesh(f, [3, v0, len - 3, v1], -3, { k: 'round', p: 3.6, open: 0.4 }, [], 0, trim);
    // The painted strip the glass clips to, behind its lower edge, and the black one at the top.
    k.plate(f, [6, sill - 16, len - 6, sill], -8, -6.6, m.shell, [18, 27].map((u): Hole => ({ c: [u, sill - 8], rad: 2 })));
    k.plate(f, [len / 2 - 9, sill - 10.5, len / 2 + 9, sill - 5.5], -6.6, -4.6, m.dark, [], 2);
    k.plate(f, [6, TOP + 1, len - 6, TOP + 17], -8, -6.6, lip);
    k.plate(f, [len / 2 - 9, TOP + 6.5, len / 2 + 9, TOP + 11.5], -6.6, -4.6, m.dark, [], 2);
    if (!open) k.plate(f, [0.8, TOP + 0.6, len - 0.8, sill - 0.6], -4, 0, m.glass);
    if (!open && print) for (const [v, w] of [[TOP + 0.8, TOP + 17], [sill - 16.5, sill - 0.8]] as const) k.plate(f, [1, v, len - 1, w], -4.6, -4.2, print);
  }
  if (!open) k.plate('front', [cut[0] + 0.8, TOP + 0.6, W - cut[0] - 0.8, sill - 0.6], -4, 0, m.glass);
  if (!open && print) for (const [v, w] of [[TOP + 0.8, TOP + 17], [sill - 16.5, sill - 0.8]] as const) k.plate('front', [cut[0] + 1, v, W - cut[0] - 1, w], -4.6, -4.2, print);
};

/** The planes of the two slanted front corners. */
const corners = (k: CaseKit, t: Tower) => [k.corner([t.D - t.cut[1], 0], [t.D, t.cut[0]]), k.corner([t.D, t.W - t.cut[0]], [t.D - t.cut[1], t.W])];

const walls = (t: Tower, sk: TowerSkin): Draw => (k) => {
  const { m } = k;
  const { trim } = mats(k, sk);
  const { W, D, cut, cutR, body, slots: s } = t;
  const [a, b] = [cutR[1] + 0.6, D - cut[1] - 0.6];
  // The left and right panels: hundreds of slots with a dust filter behind them.
  const [v0, v1] = [s.y - 6, s.y + (s.rows - 1) * ROW + 6];
  for (const f of ['side', 'far'] as const) {
    const u = (x: number) => (f === 'side' ? x : D - x);
    const [l, r] = f === 'side' ? [a, b] : [u(b), u(a)];
    const mid = (l + r) / 2;
    k.plate(f, [[l, TOP], [mid - 11, TOP], [mid - 11, TOP - 2], [mid + 11, TOP - 2], [mid + 11, TOP], [r, TOP], [r, v0], [l, v0]], -1.5, 0, m.shell);
    k.plate(f, [l, v1, r, body - 0.6], -1.5, 0, m.shell);
    const x0 = f === 'side' ? s.x : u(s.x + rowWidth(s.n, s));
    k.slotted(f, [l, v0, r, v1], 0, m.shell, slotField(x0, s.y, s.n, s.rows, s));
    k.mesh(f, [l + 4, v0 - 6, r - 4, v1 + 6], -4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, trim);
  }
  // The slanted rear corners.
  for (const [f, len] of [[k.corner([0, cutR[0]], [cutR[1], 0]), Math.hypot(...cutR)], [k.corner([cutR[1], W], [0, W - cutR[0]]), Math.hypot(...cutR)]] as const) {
    const q: Rect | null = t.pressed ? [9, t.pressed[0], len - 9, t.pressed[1]] : null;
    k.plate(f, [0, TOP, len, body], -1.5, 0, m.shell, q ? [{ r: q, rad: 3 }] : []);
    if (q) k.plate(f, [q[0] + 0.7, q[1] + 0.7, q[2] - 0.7, q[3] - 0.7], -1.6, -0.5, m.shell, [], 3);
    k.plate(f, [len - 0.5, TOP, len, body], 0, 0.05, k.paint(k.shade(-0.4)));
  }
  // The rear panel: honeycomb in a pressed window under a magnetic filter, and a window round the power supply.
  const w = t.window;
  const [l, r] = [cutR[0] + 0.8, W - cutR[0] - 0.8];
  // The opening round the power supply runs out at the lower edge where it reaches it.
  const p = t.psu;
  const foot: Pt[] = p[3] >= body ? [[p[2], body], [p[2], p[1]], [p[0], p[1]], [p[0], body]] : [];
  const cutCorners = (r: Rect, n: number): Hole => ({ pts: [[r[0] + n, r[1]], [r[2] - n, r[1]], [r[2], r[1] + n], [r[2], r[3] - n], [r[2] - n, r[3]], [r[0] + n, r[3]], [r[0], r[3] - n], [r[0], r[1] + n]] });
  k.plate('back', [[l, TOP], [W / 2 - 11, TOP], [W / 2 - 11, TOP - 2], [W / 2 + 11, TOP - 2], [W / 2 + 11, TOP], [r, TOP], [r, body], ...foot, [l, body]], -1.5, 0, m.shell, [{ r: w, rad: 5 }, ...(foot.length ? [] : [{ r: p, rad: 4 }])]);
  if (t.grip) {
    // Honeycomb in a sunken window, with a round grip over it to lift the panel off by.
    const h: Rect = [w[0] + 11, w[1] + 11, w[2] - 11, w[3] - 11];
    k.plate('back', w, -2.6, -1.2, m.shell, [cutCorners(h, 17)], 5);
    k.mesh('back', (cutCorners(h, 17) as { pts: Pt[] }).pts, -2, { k: 'hex', p: 11.7, open: 0.76 });
    k.ring('back', W / 2, w[1] + 4, 16, 0.9, -0.2, m.shell);
    return;
  }
  rearFilter(k, w, trim);
};

/** The rear window: honeycomb pressed in, under a magnetic dust filter. */
export function rearFilter(k: CaseKit, w: Rect, trim: THREE.Material) {
  k.plate('back', w, -2.6, -1.5, k.m.shell, [{ r: [w[0] + 7, w[1] + 7, w[2] - 7, w[3] - 7], rad: 26 }], 5);
  k.mesh('back', [w[0] + 7, w[1] + 7, w[2] - 7, w[3] - 7], -2, { k: 'hex', p: 11.7, open: 0.76 }, [], 26);
  k.mesh('back', w, -0.6, { k: 'round', p: 2.9, open: 0.42 }, [], 5, trim);
  const edge = 4;
  k.plate('back', w, -0.7, -0.1, trim, [{ r: [w[0] + edge, w[1] + edge, w[2] - edge, w[3] - edge], rad: 3 }], 5);
}

/** The honeycomb plate for drives behind the motherboard [across from the left, down, …], `z` in from the back. */
export function drivePlate(k: CaseKit, r0: Rect, z: number) {
  const { m, W } = k;
  const q0: Rect = [W - r0[2], r0[1], W - r0[0], r0[3]];
  const in0: Rect = [q0[0] + 6, q0[1] + 9, q0[2] - 6, q0[3] - 9];
  k.plate('back', q0, -z, 1.4 - z, m.inner, [{ r: in0, rad: 3 }], 4);
  k.mesh('back', in0, 0.7 - z, { k: 'hex', p: 11.7, open: 0.74 }, [], 3, m.inner);
  for (const u of [q0[0] + 14, q0[2] - 14]) for (const v of [q0[1] + 14, q0[3] - 14]) k.disc('back', u, v, 5, -0.4 - z, 1.8 - z, m.inner);
}

/** The frame the power supply is screwed to, set in from the back behind its opening `s`. */
export function psuFrame(k: CaseKit, s: Rect, body: number, trim: THREE.Material) {
  k.plate('back', [s[0] - 6, s[1] - 8, s[2] + 6, Math.min(s[3] + 10, body - 4)], -9, -7.6, trim, [{ r: [s[0] + 9, s[1] + 6, s[2] - 5, Math.min(s[3] - 2, body - 16)], rad: 3 }], 8);
  for (const [u, v] of [[s[0] - 1, s[1] - 2], [s[2] + 1, s[1] - 2], [s[0] - 1, Math.min(s[3], body - 14) + 4], [s[2] + 1, Math.min(s[3], body - 14) + 4]] as Pt[]) screw(k, 'back', u, v, -7.6);
}

const insides = (t: Tower, sk: TowerSkin): Draw => (k, _L, o) => {
  const { m } = k;
  const { trim, frame, lip } = mats(k, sk);
  const { W, D, body, cut, cover: c } = t;
  // The steel top plate the fans stand on, its edges folded down.
  const r = t.roof;
  const p = 124.5 / 2;
  const q = 105 / 2;
  const [f0, f1] = [r.at[0]! - r.size / 2, r.at[r.at.length - 1]! + r.size / 2];
  const holes: Hole[] = [{ r: [r.z - 48, f0 + 6, r.z + 48, f1 - 6], rad: 30 }];
  for (const x of [f0, f1]) for (const e of [-1, 1]) {
    // Slots that take fans of both sizes.
    const s = x === f0 ? 1 : -1;
    const z = [x + s * (r.size / 2 - (r.size === 140 ? p : q)), x + s * (r.size === 140 ? 19 : 12)];
    holes.push({ r: [r.z + e * (r.size === 140 ? 57.4 : 55) - 6, Math.min(...z) - 2.4, r.z + e * (r.size === 140 ? 57.4 : 55) + 6, Math.max(...z) + 2.4], rad: 2.4 });
  }
  k.plate('top', plan(t, 3), -TOP - 2.5, -TOP - 1, frame, holes);
  for (const f of ['side', 'far'] as const) {
    k.plate(f, [f === 'side' ? t.cutR[1] : cut[1], TOP + 1, f === 'side' ? D - cut[1] : D - t.cutR[1], TOP + 17], -4.4, -3, frame);
    const at = (x: number) => (f === 'side' ? D - x : x);
    for (const x of [t.posts[0][0] + 5, t.posts[0][1] + 10, t.posts[1][0] + 5]) screw(k, f, at(x), TOP + 9, -3);
    // The two uprights each side, and the painted ones the panels clip to.
    for (const [a, b] of t.posts) {
      const u: Pt = f === 'side' ? [D - b, D - a] : [a, b];
      k.box(f, [u[0], TOP + 17, u[1], body - 2], -17, -15.6, frame);
      k.box(f, a < 100 ? (f === 'side' ? [u[1] - 1.4, TOP + 17, u[1], body - 2] : [u[0], TOP + 17, u[0] + 1.4, body - 2]) : f === 'side' ? [u[0], TOP + 17, u[0] + 1.4, body - 2] : [u[1] - 1.4, TOP + 17, u[1], body - 2], -17, -4, frame);
    }
    const e = D - cut[1];
    k.box(f, f === 'side' ? [e - 5, TOP + 17, e - 3.6, t.sill - 16] : [cut[1] + 3.6, TOP + 17, cut[1] + 5, t.sill - 16], -14, -1.6, m.shell);
  }
  // The front lip under the roof, with a screw each end.
  k.plate('front', [cut[0] + 16, TOP + 1, W - cut[0] - 16, TOP + 19], -6.4, -5, lip);
  for (const [a, b] of [[cut[0] + 1, cut[0] + 16], [W - cut[0] - 16, W - cut[0] - 1]] as Pt[]) (k.box('front', [a, TOP + 1, b, TOP + 17], -7, -5.6, lip), screw(k, 'front', (a + b) / 2, TOP + 9, -5.6));

  // The bracket for fans or a radiator on the right, and on the left where there is one.
  for (const f of t.left ? (['far', 'side'] as const) : (['far'] as const)) {
    const s: Rect = f === 'far' ? t.side : [D - t.side[2], t.side[1], D - t.side[0], t.side[3]];
    k.plate(f, s, -8.4, -7, m.inner, [{ r: [s[0] + 32, s[1] + 14, s[2] - 32, s[3] - 14], rad: 6 }], 4);
  }

  // The hood over the card's slots, sloping up to the roof.
  const b = t.bracket;
  const hood = sk.hood ? m.shell : m.inner;
  k.quad([[D - b.from, b.y - 17, W - b.x[0]], [D - b.from, b.y - 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[0]]], hood);
  k.quad([[D - b.from, b.y - 17, W - b.x[0]], [D - b.from, b.y - 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[0]]], hood, true);
  k.box('front', [b.x[0], b.y - 19, b.x[1], b.y - 17.6], -b.from - 14, -b.from, hood);
  // Beside it, a second one over the ports (Tower 600).
  if (b.hood) {
    const [e, v] = [D - b.from + 67, b.y - 5];
    k.box('front', [b.x[1] + 2, TOP + 3, b.hood, v], e - D - 1.4, e - D, m.inner);
    k.quad([[e, v, W - b.x[1] - 2], [e, v, W - b.hood], [D - t.tray, v, W - b.hood], [D - t.tray, v, W - b.x[1] - 2]], m.inner);
    k.quad([[e, v, W - b.x[1] - 2], [e, v, W - b.hood], [D - t.tray, v, W - b.hood], [D - t.tray, v, W - b.x[1] - 2]], m.inner, true);
  }
  for (let x = b.x[0] + (b.first ?? 19); x < b.x[1]; x += 20.32) {
    k.disc('front', x, b.y - 5, 4.4, -b.from + 1, -b.from + 13, m.dark, 4.2);
    k.box('front', [x - 3, b.y - 5.4, x + 3, b.y - 4.6], -b.from + 13, -b.from + 13.2, m.metal);
    k.box('front', [x - 16, b.y - 11, x + 2, b.y], -b.from, -b.from + 1.2, trim);
  }

  // The cover over the power supply: a slope at the front with its ends cut to the case's shape, a band under it.
  const X = (x: number, fr: number, v: number): [number, number, number] => [D - fr, v, W - x];
  const [ya, yb, ys] = [c.y, t.sill - 18, t.sill - 2];
  const [ra, rb] = c.ridge;
  const slope = slab(k, [D - 42.5, W - ra], [D - 42.5, W - rb], ya, [D - 17, W - ra - 6], [D - 17, W - rb + 6], yb);
  k.plate(slope.f, slope.pts, -1.4, 0, m.inner);
  badge(k, slope.f, (rb - ra) / 2, slope.pts[2]![1] * 0.36, 0.1, sk.logo ?? '#d9dbde');
  for (const into of [false, true]) {
    k.quad([X(ra, 42.5, ya), X(ra + 6, 17, yb), X(cut[0] - 7, 17, yb), X(18, cut[1] - 8, yb)], m.inner, into);
    k.quad([X(rb, 42.5, ya), X(rb - 6, 17, yb), X(W - cut[0] + 7, 17, yb), X(W - 18, cut[1] - 8, yb)], m.inner, into);
    k.quad([X(ra, 42.5, ya), X(rb, 42.5, ya), X(rb, t.posts[0][0], ya), X(ra, t.posts[0][0], ya)], m.inner, into);
    k.quad([X(cut[0] - 7, 17, yb), X(W - cut[0] + 7, 17, yb), X(W - cut[0] - 4, 6, yb), X(cut[0] + 4, 6, yb)], m.inner, into);
  }
  k.box('front', [cut[0] + 3, yb, W - cut[0] - 3, ys + 8], -6.4, -5, lip);
  for (const x of [W / 2 - 74, W / 2, W / 2 + 74]) screw(k, 'front', x, (yb + ys) / 2 + 1, -5, 1.6);
  // The grille behind it, that takes a fan, with two cable slots by the tray.
  const lid = (x: number, fr: number): Pt => [D - fr, W - x];
  const box = (x0: number, x1: number, f2: number, f3: number): Rect => [lid(x1, f3)[0], lid(x1, f3)[1], lid(x0, f2)[0], lid(x0, f2)[1]];
  for (const [ga, gb] of c.left ? [c.left, c.grille] : [c.grille]) {
    const open = box(ga + 12, gb - 12, t.posts[0][0] + 14, t.tray - 26);
    const mid = (ga + gb) / 2;
    k.plate('top', box(ga, gb, t.posts[0][0], t.tray - 1), -c.y - 1.4, -c.y, m.inner, [{ r: open, rad: 4 }, { r: box(ga + 14, mid - 6, t.tray - 20, t.tray - 9), rad: 3 }, { r: box(mid + 6, gb - 14, t.tray - 20, t.tray - 9), rad: 3 }]);
    k.mesh('top', open, -c.y - 0.7, { k: 'hex', p: 11.7, open: 0.74 }, [], 4, m.inner);
    for (const x of [ga, gb - 1.4]) k.quad([X(x, t.posts[0][0], c.y), X(x, t.tray - 1, c.y), X(x, t.tray - 1, c.y + 10), X(x, t.posts[0][0], c.y + 10)], m.inner);
  }
  const [ga, gb] = c.grille;
  const mid = (ga + gb) / 2;
  // Beside it, a flat piece that lifts out for a card longer than the space above it.
  if (c.left) k.plate('top', box(ra, c.left[0] - 1, t.posts[0][0], t.tray - 1), -c.y - 1.4, -c.y, m.inner);
  else if (!o.card || o.card <= c.card) {
    k.plate('top', box(ra, ga - 1, t.posts[0][0], t.tray - 1), -c.y - 1.4, -c.y, m.inner, [{ r: box(ra + 24, ra + 32, t.posts[0][0] + 0.8, t.posts[0][0] + 8), rad: 1 }], 2);
    k.box('front', [ra + 24, c.y - 5, ra + 32, c.y], -t.posts[0][0] - 1.2, -t.posts[0][0], m.inner);
  }
  // The tray's flange over the grille.
  k.box('front', [ga, c.y - 11, gb + 16, c.y], -t.tray + 0.1, -t.tray + 1.4, m.inner);
  for (const x of [mid - 50, mid - 25, mid + 25, mid + 50]) screw(k, 'front', x, c.y - 6, -t.tray + 1.4, 2.2);

  // The honeycomb plate for drives behind the motherboard, out when fans are at the back.
  if (t.drives && !o.fans('back')) drivePlate(k, t.drives, D - t.tray - 8);
  psuFrame(k, t.psu, body, trim);
};

/** A place on the tray seen from the front, as the motherboard reads: [down, from the right]. */
export const turn = (W: number, [a, b, c, d]: Rect): Rect => [b, W - c, d, W - a];
export const pt = (W: number, [x, y]: Pt): Pt => [y, W - x];

const T300: Tower = {
  W: 342,
  D: 281,
  body: 523,
  desk: 551,
  cut: [65, 67],
  cutR: [48, 49],
  sill: 449,
  slots: { x: 63.6, n: 6, y: 86, rows: 49 },
  low: { n: 8, y: 459, rows: 5 },
  io: { lamps: [142.3, 18, 27], power: [156, 22.6], reset: [169.9, 22.7], jacks: [[181, 17], [181, 28]], usb: [193, 205], c: 216 },
  window: [87, 113, 256, 411],
  psu: [75, 421, 235, 501],
  roof: { at: [101, 241], z: 140, size: 140 },
  tray: 228,
  bracket: { x: [21, 106], y: 116, from: 114 },
  cover: { y: 396.5, ridge: [52, 291], grille: [108, 266], card: 280 },
  drives: [98, 130, 270, 278],
  posts: [[67, 79], [222, 230]],
  side: [67, 62, 232, 517],
};

/** The whole case in one colour of its inside. */
const tower = (t: Tower, slots: number, outline: Pt[], sk: TowerSkin): CaseStyle => ({
  front1: t.body - 2,
  inner: sk.inner,
  rubber: sk.rubber,
  back: {
    bare: 1,
    slots,
    slotW: 102,
    vent: { k: 'hex', p: 11.7 },
    covers: { k: 'slot', p: 9, q: 22, open: 0.4 },
    coverMat: 'inner',
    mat: 'inner',
    outline: [[t.D - t.tray, t.W - t.bracket.x[1]], [t.D - t.bracket.from + 3, t.W - t.bracket.x[1]], [t.D - t.bracket.from + 3, t.W - t.bracket.x[0] + (t.bracket.end ?? 0)], [t.D - t.tray, t.W - t.bracket.x[0] + (t.bracket.end ?? 0)]],
  },
  front: lowFront(t, sk),
  top: roof(t, sk),
  bottom: under(t, sk),
  sides: walls(t, sk),
  inside: insides(t, sk),
  tray: { outline: outline.map((p) => pt(t.W, p)), areas: [], marks: t.marks?.map((q) => turn(t.W, q)) },
});

// What the shops' and the maker's pictures show inside each colour. Matcha Green, Turquoise, Bumblebee, Racing Green and
// Future Dusk are black inside, like the black case.
export const dark: TowerSkin = { ...BLACK, band: PRINT };
const LIGHT = '#e9eaed';
export const snow: TowerSkin = { inner: LIGHT, trim: LIGHT, frame: 1, band: 'shell', logo: '#17181b', rubber: 'white' };
const mint: TowerSkin = { inner: '#c23440', trim: LIGHT, frame: 1, band: 'shell', logo: '#e6e7ea', rubber: 'white' };
const caramel: TowerSkin = { inner: '#a2553c', frame: 1, band: 'shell', logo: '#17181b' };
const sand: TowerSkin = { inner: '#b5553d', frame: 1, band: PRINT, logo: '#17181b' };
/** The black case, with the colours that differ inside as its versions. */
const family = (t: Tower, slots: number, outline: Pt[], versions: Record<string, TowerSkin>): CaseStyle => ({
  ...tower(t, slots, outline, dark),
  versions: Object.fromEntries(Object.entries(versions).map(([name, sk]) => [name, tower(t, slots, outline, sk)])),
});

export const TOWER_300 = family(T300, 4, [[18, 50], [326, 50], [326, 397], [18, 397]], {
  Snow: { ...snow, rubber: 'black' },
  'Hydrangea Blue': { ...snow, rubber: 'black' },
  'Bubble Pink': { inner: '#9cc4ea', frame: 1, hood: 1, band: PRINT, logo: '#e6e7ea', button: '#17181b' },
  'Matcha Plum': { inner: '#e77fb1', frame: 1, band: 'shell', logo: '#17181b' },
  'Gravel Sand': sand,
  Limestone: { inner: LIGHT, frame: 1, band: LIGHT, logo: '#17181b' },
  'Peach Fuzz': { inner: '#9fb8ee', trim: '#d6d3d2', frame: 1, band: LIGHT, logo: '#e6e7ea' },
});

export const TOWER_300_TRAY: TrayDetails = {
  open: [
    { r: turn(342, [104, 137.5, 242, 307]), rad: 8 },
    { r: turn(342, [246, 155, 268, 206]), rad: 4 },
    { r: turn(342, [246, 230, 268, 279.5]), rad: 4 },
    { r: turn(342, [246, 287.5, 268, 337.5]), rad: 4 },
    { r: turn(342, [104, 345, 250.5, 386]), rad: 8, rim: 5, slit: 'grid' },
    { pts: ([[20, 288], [32, 288], [35, 291], [35, 343.5], [88, 343.5], [91, 347], [91, 366], [88, 369], [20, 369]] as Pt[]).map((p) => pt(342, p)) },
    { r: turn(342, [20, 133, 30, 279.5]), rad: 3 },
  ],
  cuts: [
    { r: turn(342, [281, 155, 301, 203]), rad: 3 },
    { r: turn(342, [281, 287, 301, 333]), rad: 3 },
    { r: turn(342, [50, 134.5, 65, 154.5]), rad: 3 },
    { r: turn(342, [108, 68, 141, 88]), rad: 4 },
  ],
  tiesU: ([[62, 219], [62, 270], [276, 219], [276, 270]] as Pt[]).map((p) => [...pt(342, p), 17] as [number, number, number]),
  tiesV: ([[78.5, 283.5], [72, 315], [152, 315], [74.5, 391.5], [248, 92.5]] as Pt[]).map((p) => [...pt(342, p), 14] as [number, number, number]),
  taps: ([[71, 124.5], [267.5, 124.5], [51.5, 167.5], [51.5, 328], [292, 117], [292, 246.5], [292, 376]] as Pt[]).map((p) => pt(342, p)),
  holes: ([[45.5, 167.5], [45.5, 328], [298, 117], [298, 246.5], [298, 376], [30, 388], [62, 388], [99, 388], [99, 366]] as Pt[]).map((p) => [...pt(342, p), 1.6] as [number, number, number]),
  wells: ([[179, 82], [219, 82]] as Pt[]).map((p) => pt(342, p)),
};

const T600: Tower = {
  W: 420,
  D: 286,
  body: 525.5,
  desk: 550,
  cut: [64, 64],
  cutR: [48, 52],
  sill: 450,
  slots: { x: 69.5, n: 6, y: 86.5, rows: 49 },
  low: { n: 11, y: 469, rows: 5, whole: 1, end: { whole: 1 } },
  io: { lamps: [197, 16, 26], power: [210, 21], reset: [188.5, 21], jacks: [[157.5, 21], [173.5, 21]], usb: [230, 245.5, 261, 276.5], c: 142.5 },
  window: [101, 84, 319, 401],
  psu: [75, 439, 218, 525.5],
  grip: 1,
  pressed: [110, 457],
  roof: { at: [140, 280], z: 143, size: 140 },
  tray: 229,
  bracket: { x: [31, 183], y: 116, from: 118, first: 22, hood: 335 },
  cover: { y: 399.5, ridge: [57, 363], left: [80, 187], grille: [194, 345], card: 280 },
  drives: [179, 142, 298, 322],
  posts: [[67, 78], [222, 233]],
  side: [67, 62, 233, 519],
  left: 1,
  marks: [[73, 142, 166, 334], [86, 154.5, 152, 321]],
};

export const TOWER_600 = family(T600, 7, [[18, 50], [402, 50], [402, 400], [18, 400]], {
  Snow: snow,
  'Hydrangea Blue': snow,
  'Mint Strawberry': mint,
  'Butter Caramel': caramel,
  'Light-Year Green': { ...snow, band: '#e9eaed' },
  'Transformative Teal': { inner: '#b5e6df', frame: 1, band: 'shell', logo: '#17181b' },
  'Mocha Mousse': { ...snow, band: LIGHT },
  'Bubble Pink': { inner: '#84c0d8', frame: 1, band: PRINT, logo: '#e6e7ea' },
  'Gravel Sand': sand,
  Bumblebee: { ...dark, frame: 1 },
});

export const TOWER_600_TRAY: TrayDetails = {
  open: [
    { pts: ([[179, 149], [322, 149], [322, 157], [342, 157], [342, 278], [322, 278], [322, 310], [179, 310]] as Pt[]).map((p) => pt(420, p)) },
    { r: turn(420, [325.5, 288, 342, 339]), rad: 4 },
    { r: turn(420, [62, 343, 175, 369]), rad: 4 },
    { r: turn(420, [180, 343, 323, 369]), rad: 4 },
    { r: turn(420, [356, 157, 383, 218]), rad: 5 },
    { r: turn(420, [356, 277, 383, 338]), rad: 5 },
    { r: turn(420, [20, 140, 51, 279]), rad: 3 },
    { r: turn(420, [20, 288, 51, 351]), rad: 3 },
  ],
  cuts: [{ r: turn(420, [40, 392, 45, 395.4]), rad: 1.7 }, { r: turn(420, [60.5, 392, 65.5, 395.4]), rad: 1.7 }],
  tiesU: ([[63.5, 186], [63.5, 321], [356.5, 230], [356.5, 355]] as Pt[]).map((p) => [...pt(420, p), 17] as [number, number, number]),
  tiesV: ([[209.5, 125], [309, 125], [205, 325]] as Pt[]).map((p) => [...pt(420, p), 17] as [number, number, number]),
  taps: ([[55, 150], [55, 272], [365, 118], [365, 250], [365, 380]] as Pt[]).map((p) => pt(420, p)),
  holes: ([[61, 150], [61, 272], [359, 118], [359, 250], [359, 380], [105, 283.5], [125.5, 283.5]] as Pt[]).map((p) => [...pt(420, p), 1.6] as [number, number, number]),
  wells: [pt(420, [240, 136.5])],
};

const T250: Tower = {
  W: 300,
  D: 281,
  body: 480,
  desk: 506,
  cut: [54, 55],
  cutR: [40, 43],
  sill: 412,
  slots: { x: 59.5, n: 6, y: 92.5, rows: 43, len: 22.5, pitch: 25.3 },
  low: { n: 7, y: 422.5, rows: 5, pitch: 23.4, end: { len: 19.2, pitch: 21.3 } },
  io: { lamps: [121, 19, 28], power: [135, 23], reset: [149, 23], jacks: [[160, 17.5], [160, 29]], usb: [172, 184], c: 195 },
  window: [68, 71, 232, 375],
  psu: [67, 384, 216, 470],
  roof: { at: [90, 210], z: 140.5, size: 120 },
  tray: 235,
  bracket: { x: [25, 80], y: 111, from: 118, first: 8, end: 11 },
  cover: { y: 359.5, ridge: [55, 246], grille: [85, 234], card: 245 },
  drives: [73, 122, 218, 268],
  posts: [[57, 68], [228, 236]],
  side: [66, 62, 228, 464],
};

export const TOWER_250 = family(T250, 3, [[17, 50], [283, 50], [283, 360], [17, 360]], {
  Snow: snow,
  'Hydrangea Blue': snow,
  'Mint Strawberry': mint,
  'Butter Caramel': caramel,
});

export const TOWER_250_TRAY: TrayDetails = {
  open: [
    { r: turn(300, [76, 133, 215, 289]), rad: 8 },
    { r: turn(300, [42.5, 143.5, 63, 189.5]), rad: 3 },
    { r: turn(300, [42.5, 219, 63, 265]), rad: 3 },
    { r: turn(300, [243, 151, 263.5, 199.5]), rad: 3 },
    { r: turn(300, [243, 239, 263.5, 284.5]), rad: 3 },
    { r: turn(300, [73, 298.5, 225, 344]), rad: 10, rim: 7, slit: 'grid', white: 1 },
    { r: turn(300, [19, 124, 33, 358.5]), rad: 2 },
  ],
  cuts: [{ r: turn(300, [79, 72, 113, 88]), rad: 4 }],
  tiesU: ([[72, 209], [72, 260], [229, 209], [229, 260]] as Pt[]).map((p) => [...pt(300, p), 16] as [number, number, number]),
  tiesV: ([[221, 93], [51, 279], [47, 352]] as Pt[]).map((p) => [...pt(300, p), 14] as [number, number, number]),
  taps: ([[40, 204.5], [40, 335], [260.5, 112.5], [260.5, 223], [260.5, 339]] as Pt[]).map((p) => pt(300, p)),
  holes: ([[46, 204.5], [46, 335], [254.5, 112.5], [254.5, 223], [254.5, 339], [240, 120], [71, 349]] as Pt[]).map((p) => [...pt(300, p), 1.6] as [number, number, number]),
  wells: [pt(300, [145.5, 115])],
};
