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

type Pt = [number, number];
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
  slots: { x: number; n: number; y: number; rows: number };
  /** The same for the lower front and its slanted ends: how many whole slots, the first row's middle, and how many rows. */
  low: { n: number; y: number; rows: number };
  /** The rear window with its dust filter, and the one round the power supply, across from the left as seen from behind. */
  window: Rect;
  psu: Rect;
  /** Fans under the roof: across, how far from the back. */
  roof: { at: number[]; z: number; size: number };
  /** The motherboard tray's face, from the front. */
  tray: number;
  /** The bracket of the card's slots: its left and right edge, its height, and how far from the front it starts. */
  bracket: { x: Pt; y: number; from: number };
  /** The cover over the power supply: its height, the ridge's ends, the grille's edges, and the longest card it leaves room for. */
  cover: { y: number; ridge: Pt; grille: Pt; card: number };
  /** The plate for drives behind the motherboard. */
  drives?: Rect;
  /** The steel frame's side uprights, from the front. */
  posts: [Pt, Pt];
  /** The bracket for fans or a radiator on the right: from the front and down. */
  side: Rect;
  /** A bracket for fans on the left too (Tower 600). */
  left?: 1;
}

const CAP = 44;
const PITCH = 22.95;
const ROW = 8.48;
const TOP = 47;

/** One row of round-ended slots: whole ones, or whole ones with a half at each end, by turns. */
function slotRow(x: number, v: number, n: number, halves: boolean): Hole[] {
  const out: Hole[] = [];
  const [len, h] = [21, 3.25];
  const put = (a: number, b: number) => out.push({ r: [a, v - h, b, v + h], rad: h });
  if (halves) put(x, x + len - PITCH / 2);
  for (let i = 0; i < n - (halves ? 1 : 0); i++) {
    const a = x + (halves ? PITCH / 2 : 0) + i * PITCH;
    put(a, a + len);
  }
  if (halves) put(x + (n - 0.5) * PITCH, x + (n - 1) * PITCH + len);
  return out;
}
const slotField = (x: number, y: number, n: number, rows: number) => Array.from({ length: rows }, (_, i) => slotRow(x, y + i * ROW, n, i % 2 === 0)).flat();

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

function badge(k: CaseKit, f: Face, u: number, v: number, d: number) {
  const m = k.paint('#d9dbde', { roughness: 0.4 });
  doubleT(k, f, u, v, 12, d, m);
  k.text(f, 'thermaltake', u, v + 12, 4, d + 0.1, { weight: 500, spacing: 0, color: '#d9dbde' });
}

function screw(k: CaseKit, f: Face, u: number, v: number, d: number, r = 3.2) {
  k.disc(f, u, v, r, d, d + 1.3, k.m.dark, r * 0.85);
  k.disc(f, u, v, r * 0.4, d + 1.3, d + 1.4, k.m.metal);
}

const roof = (t: Tower): Draw => (k, _L, { open }) => {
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
      // The front slope: two lamps, the power and reset buttons, two sockets one over the other, two USB and a USB-C.
      const s = (y: number) => (y / CAP) * down;
      const c = mid - t.W / 2;
      for (const y of [18, 27]) k.disc(f, c + t.W / 2 - 28.7, s(y), 1.1, 0, 0.3, m.logo);
      const [pw, y] = [c + t.W / 2 - 15, s(22.6)];
      k.disc(f, pw, y, 7.8, 0, 0.15, m.dark);
      k.disc(f, pw, y, 7.2, 0.15, 0.9, m.shell);
      k.plate(f, [c + t.W / 2 - 3.6, s(18.7), c + t.W / 2 + 1.4, s(26.7)], 0, 0.15, m.dark, [], 2.4);
      k.plate(f, [c + t.W / 2 - 3.1, s(18.7) + 0.5, c + t.W / 2 + 0.9, s(26.7) - 0.5], 0.15, 0.8, m.shell, [], 2);
      for (const v of [17, 28]) ports(k, f, 'u', s(v), [['jack', c + t.W / 2 + 10]], 0);
      for (const du of [22, 34]) ports(k, f, 'v', c + t.W / 2 + du, [['usb3', y]], 0);
      ports(k, f, 'v', c + t.W / 2 + 45, [['c', y]], 0);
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

const under = (t: Tower): Draw => (k) => {
  const { m } = k;
  const { W, D } = t;
  const h = t.desk - t.body;
  k.plate('bottom', plan(t, 0.5), -2, 0, m.inner, [{ r: [40, 62, D - 34, W - 62], rad: 6 }]);
  // The dust filter slides out to the front by its tab.
  k.plate('bottom', [34, 57, D - 22, W - 57], 0, 7, m.dark, [{ r: [42, 65, D - 42, W / 2 - 3], rad: 3 }, { r: [42, W / 2 + 3, D - 42, W - 65], rad: 3 }], 3);
  k.mesh('bottom', [40, 62, D - 40, W - 62], 3, { k: 'square', p: 1.5, open: 0.5 }, [], 0, m.dark);
  k.plate('bottom', [[D - 24, W / 2 - 17], [D - 8, W / 2 - 14], [D - 8, W / 2 + 14], [D - 24, W / 2 + 17]], 5, 9, m.dark);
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

const lowFront = (t: Tower): Draw => (k, _L, { open }) => {
  const { m } = k;
  const { W, D, cut, sill, body, low } = t;
  // The lower front lifts off, with fine steel mesh behind its slots.
  const [a, b] = [cut[0] + 2, W - cut[0] - 2];
  const x0 = W / 2 - ((low.n - 1) * PITCH + 21) / 2;
  const row = (x: number, n: number) => slotField(x, low.y, n, low.rows);
  const [v0, v1] = [low.y - 6, low.y + (low.rows - 1) * ROW + 6];
  k.plate('front', [a, sill + 2, b, v0], -1.5, 0, m.shell);
  k.plate('front', [a, v1, b, body - 1], -1.5, 0, m.shell);
  k.slotted('front', [a, v0, b, v1], 0, m.shell, row(x0, low.n));
  k.mesh('front', [a + 3, v0, b - 3, v1], -3, { k: 'round', p: 3.6, open: 0.4 }, [], 0, m.dark);
  const len = Math.hypot(cut[0], cut[1]);
  const n = 3;
  const u0 = len / 2 - ((n - 1) * PITCH + 21) / 2 + 0.6;
  for (const f of corners(k, t)) {
    k.plate(f, [0, sill + 2, len, v0], -1.5, 0, m.shell);
    k.plate(f, [0, v1, len, body], -1.5, 0, m.shell);
    k.slotted(f, [0, v0, len, v1], 0, m.shell, row(u0, n));
    k.mesh(f, [3, v0, len - 3, v1], -3, { k: 'round', p: 3.6, open: 0.4 }, [], 0, m.dark);
    // The painted strip the glass clips to, behind its lower edge, and the black one at the top.
    k.plate(f, [6, sill - 16, len - 6, sill], -8, -6.6, m.shell, [18, 27].map((u): Hole => ({ c: [u, sill - 8], rad: 2 })));
    k.plate(f, [len / 2 - 9, sill - 10.5, len / 2 + 9, sill - 5.5], -6.6, -4.6, m.dark, [], 2);
    k.plate(f, [6, TOP + 1, len - 6, TOP + 17], -8, -6.6, m.inner);
    k.plate(f, [len / 2 - 9, TOP + 6.5, len / 2 + 9, TOP + 11.5], -6.6, -4.6, m.dark, [], 2);
    if (!open) k.plate(f, [0.8, TOP + 0.6, len - 0.8, sill - 0.6], -4, 0, m.glass);
  }
  if (!open) k.plate('front', [cut[0] + 0.8, TOP + 0.6, W - cut[0] - 0.8, sill - 0.6], -4, 0, m.glass);
  void D;
};

/** The planes of the two slanted front corners. */
const corners = (k: CaseKit, t: Tower) => [k.corner([t.D - t.cut[1], 0], [t.D, t.cut[0]]), k.corner([t.D, t.W - t.cut[0]], [t.D - t.cut[1], t.W])];

const walls = (t: Tower): Draw => (k) => {
  const { m } = k;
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
    const x0 = f === 'side' ? s.x : u(s.x + (s.n - 1) * PITCH + 21);
    k.slotted(f, [l, v0, r, v1], 0, m.shell, slotField(x0, s.y, s.n, s.rows));
    k.mesh(f, [l + 4, v0 - 6, r - 4, v1 + 6], -4, { k: 'square', p: 1.5, open: 0.42 }, [], 0, m.dark);
  }
  // The slanted rear corners.
  for (const [f, len] of [[k.corner([0, cutR[0]], [cutR[1], 0]), Math.hypot(...cutR)], [k.corner([cutR[1], W], [0, W - cutR[0]]), Math.hypot(...cutR)]] as const) {
    k.plate(f, [0, TOP, len, body], -1.5, 0, m.shell);
    k.plate(f, [len - 0.5, TOP, len, body], 0, 0.05, k.paint(k.shade(-0.4)));
  }
  // The rear panel: honeycomb in a pressed window under a magnetic filter, and a window round the power supply.
  const w = t.window;
  const [l, r] = [cutR[0] + 0.8, W - cutR[0] - 0.8];
  k.plate('back', [[l, TOP], [W / 2 - 11, TOP], [W / 2 - 11, TOP - 2], [W / 2 + 11, TOP - 2], [W / 2 + 11, TOP], [r, TOP], [r, body], [l, body]], -1.5, 0, m.shell, [{ r: w, rad: 5 }, { r: t.psu, rad: 4 }]);
  k.plate('back', w, -2.6, -1.5, m.shell, [{ r: [w[0] + 7, w[1] + 7, w[2] - 7, w[3] - 7], rad: 26 }], 5);
  k.mesh('back', [w[0] + 7, w[1] + 7, w[2] - 7, w[3] - 7], -2, { k: 'hex', p: 11.7, open: 0.76 }, [], 26);
  k.mesh('back', w, -0.6, { k: 'round', p: 2.9, open: 0.42 }, [], 5, m.dark);
  const edge = 4;
  k.plate('back', w, -0.7, -0.1, m.dark, [{ r: [w[0] + edge, w[1] + edge, w[2] - edge, w[3] - edge], rad: 3 }], 5);
};

const insides = (t: Tower): Draw => (k, _L, o) => {
  const { m } = k;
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
  k.plate('top', plan(t, 3), -TOP - 2.5, -TOP - 1, m.inner, holes);
  for (const f of ['side', 'far'] as const) {
    k.plate(f, [f === 'side' ? t.cutR[1] : cut[1], TOP + 1, f === 'side' ? D - cut[1] : D - t.cutR[1], TOP + 17], -4.4, -3, m.inner);
    const at = (x: number) => (f === 'side' ? D - x : x);
    for (const x of [t.posts[0][0] + 5, t.posts[0][1] + 10, t.posts[1][0] + 5]) screw(k, f, at(x), TOP + 9, -3);
    // The two uprights each side, and the painted ones the panels clip to.
    for (const [a, b] of t.posts) {
      const u: Pt = f === 'side' ? [D - b, D - a] : [a, b];
      k.box(f, [u[0], TOP + 17, u[1], body - 2], -17, -15.6, m.inner);
      k.box(f, a < 100 ? (f === 'side' ? [u[1] - 1.4, TOP + 17, u[1], body - 2] : [u[0], TOP + 17, u[0] + 1.4, body - 2]) : f === 'side' ? [u[0], TOP + 17, u[0] + 1.4, body - 2] : [u[1] - 1.4, TOP + 17, u[1], body - 2], -17, -4, m.inner);
    }
    const e = D - cut[1];
    k.box(f, f === 'side' ? [e - 5, TOP + 17, e - 3.6, t.sill - 16] : [cut[1] + 3.6, TOP + 17, cut[1] + 5, t.sill - 16], -14, -1.6, m.shell);
  }
  // The front lip under the roof, with a screw each end.
  k.plate('front', [cut[0] + 16, TOP + 1, W - cut[0] - 16, TOP + 19], -6.4, -5, m.inner);
  for (const [a, b] of [[cut[0] + 1, cut[0] + 16], [W - cut[0] - 16, W - cut[0] - 1]] as Pt[]) (k.box('front', [a, TOP + 1, b, TOP + 17], -7, -5.6, m.inner), screw(k, 'front', (a + b) / 2, TOP + 9, -5.6));

  // The bracket for fans or a radiator on the right, and on the left where there is one.
  for (const f of t.left ? (['far', 'side'] as const) : (['far'] as const)) {
    const s: Rect = f === 'far' ? t.side : [D - t.side[2], t.side[1], D - t.side[0], t.side[3]];
    k.plate(f, s, -8.4, -7, m.inner, [{ r: [s[0] + 32, s[1] + 14, s[2] - 32, s[3] - 14], rad: 6 }], 4);
  }

  // The hood over the card's slots, sloping up to the roof.
  const b = t.bracket;
  k.quad([[D - b.from, b.y - 17, W - b.x[0]], [D - b.from, b.y - 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[0]]], m.inner);
  k.quad([[D - b.from, b.y - 17, W - b.x[0]], [D - b.from, b.y - 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[1]], [D - b.from + 25, TOP + 17, W - b.x[0]]], m.inner, true);
  k.box('front', [b.x[0], b.y - 19, b.x[1], b.y - 17.6], -b.from - 14, -b.from, m.inner);
  for (let x = b.x[0] + 19; x < b.x[1]; x += 20.32) {
    k.disc('front', x, b.y - 5, 4.4, -b.from + 1, -b.from + 13, m.dark, 4.2);
    k.box('front', [x - 3, b.y - 5.4, x + 3, b.y - 4.6], -b.from + 13, -b.from + 13.2, m.metal);
    k.box('front', [x - 16, b.y - 11, x + 2, b.y], -b.from, -b.from + 1.2, m.inner);
  }

  // The cover over the power supply: a slope at the front with its ends cut to the case's shape, a band under it.
  const X = (x: number, fr: number, v: number): [number, number, number] => [D - fr, v, W - x];
  const [ya, yb, ys] = [c.y, t.sill - 18, t.sill - 2];
  const [ra, rb] = c.ridge;
  const slope = slab(k, [D - 42.5, W - ra], [D - 42.5, W - rb], ya, [D - 17, W - ra - 6], [D - 17, W - rb + 6], yb);
  k.plate(slope.f, slope.pts, -1.4, 0, m.inner);
  badge(k, slope.f, (rb - ra) / 2, slope.pts[2]![1] * 0.36, 0.1);
  for (const into of [false, true]) {
    k.quad([X(ra, 42.5, ya), X(ra + 6, 17, yb), X(cut[0] - 7, 17, yb), X(18, cut[1] - 8, yb)], m.inner, into);
    k.quad([X(rb, 42.5, ya), X(rb - 6, 17, yb), X(W - cut[0] + 7, 17, yb), X(W - 18, cut[1] - 8, yb)], m.inner, into);
    k.quad([X(ra, 42.5, ya), X(rb, 42.5, ya), X(rb, t.posts[0][0], ya), X(ra, t.posts[0][0], ya)], m.inner, into);
    k.quad([X(cut[0] - 7, 17, yb), X(W - cut[0] + 7, 17, yb), X(W - cut[0] - 4, 6, yb), X(cut[0] + 4, 6, yb)], m.inner, into);
  }
  k.box('front', [cut[0] + 3, yb, W - cut[0] - 3, ys + 1], -6, -4.6, m.inner);
  for (const x of [W / 2 - 74, W / 2, W / 2 + 74]) screw(k, 'front', x, (yb + ys) / 2 + 1, -4.6, 2);
  // The grille behind it, that takes a fan, with two cable slots by the tray.
  const [ga, gb] = c.grille;
  const lid = (x: number, fr: number): Pt => [D - fr, W - x];
  const box = (x0: number, x1: number, f2: number, f3: number): Rect => [lid(x1, f3)[0], lid(x1, f3)[1], lid(x0, f2)[0], lid(x0, f2)[1]];
  const open = box(ga + 12, gb - 12, t.posts[0][0] + 14, t.tray - 26);
  const mid = (ga + gb) / 2;
  k.plate('top', box(ga, gb, t.posts[0][0], t.tray - 1), -c.y - 1.4, -c.y, m.inner, [{ r: open, rad: 4 }, { r: box(ga + 14, mid - 6, t.tray - 20, t.tray - 9), rad: 3 }, { r: box(mid + 6, gb - 14, t.tray - 20, t.tray - 9), rad: 3 }]);
  k.mesh('top', open, -c.y - 0.7, { k: 'hex', p: 11.7, open: 0.74 }, [], 4, m.inner);
  for (const x of [ga, gb - 1.4]) k.quad([X(x, t.posts[0][0], c.y), X(x, t.tray - 1, c.y), X(x, t.tray - 1, c.y + 10), X(x, t.posts[0][0], c.y + 10)], m.inner);
  // Beside it, a flat piece that lifts out for a card longer than the space above it.
  if (!o.card || o.card <= c.card) {
    k.plate('top', box(ra, ga - 1, t.posts[0][0], t.tray - 1), -c.y - 1.4, -c.y, m.inner, [{ r: box(ra + 24, ra + 32, t.posts[0][0] - 1, t.posts[0][0] + 8), rad: 1 }], 2);
    k.box('front', [ra + 24, c.y - 5, ra + 32, c.y], -t.posts[0][0] - 1.2, -t.posts[0][0], m.inner);
  }
  // The tray's flange over the grille.
  k.box('front', [ga, c.y - 11, gb + 16, c.y], -t.tray + 0.1, -t.tray + 1.4, m.inner);
  for (const x of [mid - 50, mid - 25, mid + 25, mid + 50]) screw(k, 'front', x, c.y - 6, -t.tray + 1.4, 2.2);

  // The honeycomb plate for drives behind the motherboard, out when fans are at the back.
  if (t.drives && !o.fans('back')) {
    const r0 = t.drives;
    const q0: Rect = [W - r0[2], r0[1], W - r0[0], r0[3]];
    const in0: Rect = [q0[0] + 6, q0[1] + 9, q0[2] - 6, q0[3] - 9];
    const z = -(D - t.tray) + 8;
    k.plate('back', q0, z, z + 1.4, m.inner, [{ r: in0, rad: 3 }], 4);
    k.mesh('back', in0, z + 0.7, { k: 'hex', p: 11.7, open: 0.74 }, [], 3, m.inner);
    for (const u of [q0[0] + 14, q0[2] - 14]) for (const v of [q0[1] + 14, q0[3] - 14]) k.disc('back', u, v, 5, z - 0.4, z + 1.8, m.inner);
  }

  // The frame the power supply is screwed to, set in from the back.
  const s = t.psu;
  k.plate('back', [s[0] - 6, s[1] - 8, s[2] + 6, s[3] + 10], -9, -7.6, m.inner, [{ r: [s[0] + 9, s[1] + 6, s[2] - 5, s[3] - 2], rad: 3 }], 8);
  for (const [u, v] of [[s[0] - 1, s[1] - 2], [s[2] + 1, s[1] - 2], [s[0] - 1, s[3] + 4], [s[2] + 1, s[3] + 4]] as Pt[]) screw(k, 'back', u, v, -7.6);
};

/** A place on the tray seen from the front, as the motherboard reads: [down, from the right]. */
const turn = (W: number, [a, b, c, d]: Rect): Rect => [b, W - c, d, W - a];
const pt = (W: number, [x, y]: Pt): Pt => [y, W - x];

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

/** The parts of the style that only depend on the size. */
const tower = (t: Tower, slots: number): Omit<CaseStyle, 'tray'> => ({
  front1: t.body - 2,
  inner: '#1a1b1e',
  back: {
    bare: 1,
    slots,
    slotW: 102,
    vent: { k: 'hex', p: 11.7 },
    covers: { k: 'slot', p: 9, q: 22, open: 0.4 },
    coverMat: 'inner',
    mat: 'inner',
    outline: [[t.D - t.tray, t.W - t.bracket.x[1]], [t.D - t.bracket.from, t.W - t.bracket.x[1]], [t.D - t.bracket.from, t.W - t.bracket.x[0]], [t.D - t.tray, t.W - t.bracket.x[0]]],
  },
  front: lowFront(t),
  top: roof(t),
  bottom: under(t),
  sides: walls(t),
  inside: insides(t),
});

export const TOWER_300: CaseStyle = {
  ...tower(T300, 4),
  tray: {
    outline: ([[18, 50], [326, 50], [326, 397], [18, 397]] as Pt[]).map((p) => pt(342, p)),
    areas: [],
  },
};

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
