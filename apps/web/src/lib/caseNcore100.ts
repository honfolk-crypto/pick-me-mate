/**
 * Cooler Master's NCORE 100: a narrow Mini-ITX tower in two bent sheets of slotted aluminium. The motherboard stands under
 * the power supply behind one, and the graphics card hangs on its end, ports down, behind the other. From the scale
 * drawings in the maker's build guide (every slot of the panels is read from it), its product pictures and KitGuru's photos
 * of the case open; see docs/CASE_LOOKS.md. Sizes in mm for the AIR; the MAX is taller by the radiator in its roof.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle, Draw } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
const [D, W, H] = [212, 155, 449];
/** The panels' lower edge, the floor under the frame, and where the wide face of a panel ends at its cut corners. */
const [HEM, FLOOR, EDGE] = [422.5, 412, 198];
/** The motherboard tray from the far side, in the highest of its four places. */
const TRAY = 85.5;
/** The bend of a panel. */
const R = 7;
/** How far the steel back stands in from the panel over it. */
const IN = 4;

/**
 * One repeat of the slots, 20 rows of 2.8 mm: row, hole ('o' round, or a slot leaning like the stroke), and the first
 * place and the step across, in 3.3 mm.
 */
const REPEAT: [number, 'o' | '/' | '\\', number, number][] = [
  [0, 'o', 0, 8], [1, '\\', 5, 8], [3, '/', 1, 8], [4, 'o', 4, 8], [7, '/', 1, 4], [10, 'o', 2, 8], [11, '/', 5, 8], [13, '\\', 1, 8], [14, 'o', 6, 8], [17, '\\', 1, 4],
];
const [PU, PV] = [3.315, 2.804];

/** The slots of a field: `at` puts a place across on the panel, `keep` picks the ones that are there. */
function slots(width: number, top: number, at: (j: number) => number, keep: (j: number, r: number) => boolean, flip = false): Hole[] {
  const out: Hole[] = [];
  for (let n = 0; n < 6; n++)
    for (const [row, kind, j0, step] of REPEAT)
      for (let j = j0; j < width; j += step) {
        const r = n * 20 + row;
        if (r > 117 || !keep(j, r)) continue;
        const [u, v] = [at(j), top + r * PV];
        const q = 2.75;
        if (kind === 'o') {
          out.push({ c: [u, v], rad: q });
          continue;
        }
        // A slot between two round ends, leaning.
        const s = (kind === '\\') === !flip ? 1 : -1;
        const a = Math.atan2(PV, s * PU);
        const [cx, cy] = [Math.cos(a) * 4.25, Math.sin(a) * 4.25];
        out.push({
          pts: Array.from({ length: 10 }, (_, i): Pt => {
            const t = a - Math.PI / 2 + ((i % 5) * Math.PI) / 4 + (i < 5 ? 0 : Math.PI);
            const e = i < 5 ? 1 : -1;
            return [u + e * cx + q * Math.cos(t), v + e * cy + q * Math.sin(t)];
          }),
        });
      }
  return out;
}

/** A panel: one wide face and one narrow, bent from a single sheet. The two are the same, turned half round. */
function panel(k: CaseKit, wide: 'side' | 'far', T: number, filter: THREE.Material) {
  const { m } = k;
  const narrow = wide === 'side' ? 'back' : 'front';
  const top = 53.4 + (T ? 19 : 0);
  const hem = HEM + T;
  // The wide face reads from the bend to the cut corner.
  k.slotted(wide, [[R, 1.4], [177, 1.4], [EDGE, 38], [EDGE, hem - 35.5], [177, hem], [R, hem]], 0, m.shell, slots(43, top, (j) => 23.4 + j * PU, (j, r) => (r !== 60 || j > 0) && (r !== 0 || j > 0)));
  k.mesh(wide, [15, top - 6, 172, top + 336], -4, { k: 'hex', p: 2.1, open: 0.55 }, [], 0, filter);
  // The narrow one, w mm from the bend.
  const at = (w: number) => W - w;
  const io: Rect = [76, 203 + T, 141, 364 + T];
  const rear = narrow === 'back';
  const u = (j: number) => (rear ? 37 : 104) + (j - 1) * PU;
  const keep = (j: number, r: number): boolean => {
    const [x, y] = [u(j), top + r * PV];
    if (x > at(R + 8)) return false;
    // The first column starts later and ends sooner.
    if (j < 4 && (r < 3 || r > 108)) return false;
    if (!rear) return true;
    if (!T && x < 45 && ((y > 166 && y < 205) || (y > 311 && y < 355))) return false;
    return y < io[1] - 7 || x < io[0] - 7;
  };
  k.slotted(narrow, [[at(R), 1.4], [at(118), 1.4], [at(139), 38], [at(139), hem - 35.5], [at(118), hem], [at(R), hem]], rear ? IN : 0, m.shell, [...slots(rear ? 31 : 14, top, u, keep), ...(rear ? [{ r: io, rad: 1 }] : [])]);
  if (!rear) k.mesh('front', [98, top - 6, 149, top + 336], -4, { k: 'hex', p: 2.1, open: 0.55 }, [], 0, filter);
  // The bend.
  const row = (v: number): P3[] => Array.from({ length: 7 }, (_, i): P3 => {
    const t = (i * Math.PI) / 12;
    const [a, b] = [R - R * Math.sin(t), R - R * Math.cos(t)];
    // From the narrow face round to the wide one, seen from outside.
    return wide === 'side' ? [b, v, W - a] : [D - b, v, a];
  });
  k.skin([row(1.4), row(hem)], m.shell);
}

/** The corner post between the two panels, seen by one of them: the mesh of the roof runs down to it. */
function post(k: CaseKit, wide: 'side' | 'far', T: number, trim: THREE.Material) {
  const narrow = wide === 'side' ? 'front' : 'back';
  // As the front reads at its left end, for both corners.
  const spot = (x: number, v: number, z: number): P3 => (wide === 'side' ? [x, v, W - z] : [D - x, v, z]);
  const [r, e] = [11, 1.5];
  const row = (v: number): P3[] => Array.from({ length: 9 }, (_, i): P3 => {
    const t = (i * Math.PI) / 16;
    return spot(D - e - r + r * Math.sin(t), v, e + r - r * Math.cos(t));
  });
  k.skin([row(38), row(HEM + T - 15)], trim);
  for (const f of [wide, narrow] as const) {
    const a = (u: number) => (f === wide ? u : W - (D - u));
    const o = f === 'back' ? IN : 0;
    const p = (q: Pt[]) => (f === wide ? q : q.map(([u, v]): Pt => [W - a(u), v]));
    k.plate(f, p([[186, 34], [EDGE + 2, 34], [EDGE + 2, HEM + T - 15], [186, HEM + T - 15]]), o - 3, o - 1.6, trim);
    k.plate(f, p([[168, 4], [180, 4], [EDGE + 1, 37], [EDGE + 1, 42], [188, 42]]), o - 3, o - 1.8, trim);
  }
}

const cap = (T: number, trimOf: (k: CaseKit) => THREE.Material): Draw => (k, _L, { open }) => {
  const { m } = k;
  const trim = trimOf(k);
  if (!open) {
    // A shallow pressed mesh lid: flat in the middle, falling to the panels, and running down over the two cut corners.
    const [i, c, e] = [20, 13, 4];
    const flat: P3[] = [[i + c, i, 0], [D - i, i, 0], [D - i, W - i - c, 0], [D - i - c, W - i, 0], [i, W - i, 0], [i, i + c, 0]];
    const rim: P3[] = [[33, e, -5], [D - e, e, -5], [D - e, W - 33, -5], [D - 33, W - e, -5], [e, W - e, -5], [e, 33, -5]];
    const quad = (a: number, b: number): P3[] => [flat[a]!, flat[b]!, rim[b]!, rim[a]!];
    k.facets('top', [flat, quad(0, 1), quad(1, 2), quad(3, 4), quad(4, 5)], { k: 'hex', p: 2.5, open: 0.5 }, [[0, 0], [D, 0], [D, W], [0, W]], trim);
    for (const s of [0, 1]) {
      const p = ([x, z, v]: P3): P3 => (s ? [D - x, v, W - z] : [x, v, z]);
      const [a, b] = [[D - i - c, W - i, 0], [D - i, W - i - c, 0]] as [P3, P3];
      const [g, h] = [[D - 13, W - 3.5, 36], [D - 3.5, W - 13, 36]] as [P3, P3];
      const [ea, eb] = [[D - 33, W - e, 5], [D - e, W - 33, 5]] as [P3, P3];
      k.skin([[p(a), p(b)], [p(g), p(h)]], trim, { pat: { k: 'hex', p: 2.5, open: 0.5 }, at: [[[0, 0], [18.4, 0]], [[2.5, 40], [16, 40]]] });
      k.skin([[p(ea), p(a)], [p(ea), p(g)]], trim, { pat: { k: 'hex', p: 2.5, open: 0.5 }, at: [[[-14, 17], [0, 0]], [[-14, 17], [2.5, 40]]] });
      k.skin([[p(b), p(eb)], [p(h), p(eb)]], trim, { pat: { k: 'hex', p: 2.5, open: 0.5 }, at: [[[18.4, 0], [32, 17]], [[16, 40], [32, 17]]] });
    }
  }
  // The box under it that holds the fan, and in the MAX the radiator over that: open above, with tabs the lid clips to.
  const sill = 37 + T;
  const [x0, x1, z0, z1] = [27, 173, 11, 145];
  const o: Rect = [x0 + 18, z0 + 8, x1 - 18, z1 - 8];
  k.plate('top', [x0, z0, x1, z1], -9, -7.8, m.inner, [{ r: o, rad: 4 }]);
  for (const f of ['side', 'far'] as const) {
    const [a, b] = f === 'side' ? [x0, x1] : [D - x1, D - x0];
    const d = f === 'side' ? z1 - W : -z0;
    k.plate(f, [a, 7.8, b, sill], d - 1.2, d, m.inner, [a + 16, b - 42].map((u): Hole => ({ r: [u, 9.5, u + 26, 20], rad: 1 })));
    for (const u of [a + 16, b - 42]) {
      k.box(f, [u, 12.6, u + 26, 13.8], d - 1, d + 7, m.inner);
      k.ring(f === 'side' ? 'top' : 'top', f === 'side' ? u + 13 : D - u - 13, f === 'side' ? W + d + 3.5 : -d - 3.5, 3.4, 0.8, -12.4, m.dark);
    }
  }
  for (const x of [x0 + 24, x1 - 24]) for (const z of [z0 + 5, z1 - 5]) {
    k.disc('top', x, z, 3, -7.8, -6.8, m.dark, 2.6);
  }
  // The shelf it stands on, with an edge folded down over the power supply.
  k.plate('top', [6, 5, 206, W - 5], -sill - 1.2, -sill, m.inner, [{ c: [100, 78], rad: 57 }], 4);
  k.box('side', [6, sill, 180, sill + 9], -6.4, -5, m.inner);
  k.box('far', [32, sill, 206, sill + 9], -6.4, -5, m.inner);
};

const base = (T: number, trimOf: (k: CaseKit) => THREE.Material): Draw => (k) => {
  const { m } = k;
  const trim = trimOf(k);
  const d = (v: number) => v + T - k.floor;
  k.plate('bottom', [6, 5, D - 6, W - 5], d(FLOOR - 3), d(FLOOR), m.inner, [{ r: [21, 8, 172, 62], rad: 5 }, { r: [40, 100, 168, 126], rad: 3 }], 3);
  // A strip along each side with a leg at both ends, sloping in towards the open tunnel between them.
  for (const s of [0, 1]) {
    const p = (q: Pt[]): Pt[] => (s ? q.map(([x, w]): Pt => [D - x, w]) : q.map(([x, w]): Pt => [x, W - w]));
    k.plate('bottom', p([[14, 3.6], [EDGE - 6, 3.6], [EDGE - 6, 21.5], [14, 21.5]]), d(FLOOR), d(H - 2.2), trim);
    k.loft('bottom', p([[4, 3.6], [44, 3.6], [44, 20], [18, 50], [4, 50]]), p([[5.5, 4.4], [38, 4.4], [38, 22], [27, 33], [5.5, 33]]), d(FLOOR), d(H - 1), trim);
    k.loft('bottom', p([[164, 3.6], [199, 1.8], [210.2, 13], [208, 50], [194, 50], [164, 20]]), p([[170, 5], [192, 3], [209, 20], [207, 33], [185, 33], [170, 20]]), d(HEM - 14.2), d(H - 1), trim);
    k.plate('bottom', p([[7, 6], [36, 6], [36, 21], [26, 31], [7, 31]]), d(H - 1), d(H), m.rubber);
    k.plate('bottom', p([[173, 7], [191, 5], [206, 20], [205, 31], [187, 31], [173, 20]]), d(H - 1), d(H), m.rubber);
  }
};

const walls = (T: number, trimOf: (k: CaseKit) => THREE.Material, light: boolean): Draw => (k, _L, { open }) => {
  const { m } = k;
  const trim = trimOf(k);
  const filter = light ? k.paint('#d9dce0') : m.dark;
  if (!open) panel(k, 'side', T, filter);
  panel(k, 'far', T, filter);
  post(k, 'side', T, trim);
  post(k, 'far', T, trim);
  // The base's two outer faces between the legs, the sockets on the motherboard's side, and the hexagon that is the power button.
  const [y0, y1] = [FLOOR + T, H + T];
  k.plate('side', [4, y0, 187, y1 - 2.2], -4.6, -3.6, trim);
  k.plate('far', [4, y0, 187, y1 - 2.2], -4.6, -3.6, trim);
  ports(k, 'side', 'u', 429.4 + T, [['usb3', 70.5], ['usb3', 98], ['c', 123.2], ['jack', 145.3]], -3.6);
  // Its corner face leans in.
  const [cv, mid] = [430 + T, 9.9];
  const f = k.corner([195.2, 2.8], [209.2, 16.8]).multiply(new THREE.Matrix4().makeTranslation(0, -cv, 0)).multiply(new THREE.Matrix4().makeRotationX(0.155)).multiply(new THREE.Matrix4().makeTranslation(0, cv, 0));
  const hex = (r: number): Pt[] => [[-1, -0.35], [-0.72, -0.62], [0.72, -0.62], [1, -0.35], [1, 0.35], [0.72, 0.62], [-0.72, 0.62], [-1, 0.35]].map(([a, b]): Pt => [mid + a! * r, cv + b! * r]);
  k.plate(f, hex(8), -0.6, 0.4, m.dark, [{ pts: hex(7.2) }]);
  k.plate(f, hex(7.2), -0.6, 0.6, trim);
};

/** A clip strip for cable ties: two hooks one over the other. */
const clip = (k: CaseKit, f: FaceId, u: number, v: number, d: number) => {
  k.box(f, [u - 4.4, v - 10.5, u + 4.4, v + 10.5], d, d + 0.2, k.m.dark);
  for (const y of [-7.5, 0, 7.5]) k.box(f, [u - 3.6, v + y - 2.2, u + 3.6, v + y + 2.2], d, d + 2, k.m.inner);
};

const insides = (T: number): Draw => (k, L) => {
  const { m } = k;
  const y = (v: number) => v + T;
  // The two folded brackets that stand at the cut corners, front and rear, with a long opening for cables.
  for (const f of ['front', 'back'] as const) {
    const o = f === 'back' ? 7 : 0;
    const fan: Hole = { pts: [[27, y(100)], [33, y(76)], [48, y(66)], [49, y(66)], [49, y(166)], [44, y(166)], [30, y(146)], [27, y(130)]] };
    k.plate(f, [3, 38, 57, y(FLOOR)], o - 7, o - 5.6, m.inner, [{ r: [27, y(209), 47.5, y(313)], rad: 6 }, ...(f === 'back' ? [fan] : [])], 2);
    k.plate(f, [24.5, y(206.5), 50, y(315.5)], o - 5.6, o - 5, m.inner, [{ r: [27, y(209), 47.5, y(313)], rad: 6 }], 8);
    k.box(f === 'front' ? 'side' : 'far', [186, 38, 205, y(FLOOR)], -7, -5.6, m.inner);
    for (const u of [30, 47]) for (const v of [56, 339]) clip(k, f, u, y(v), o - 5.6);
    for (const u of [30, 47]) for (const v of [195, 327]) k.disc(f, u, y(v), 2.6, o - 5.6, o - 5.5, m.dark);
    for (const [u, v] of [[38, 77], [31, 396], [40, 392]] as Pt[]) if (f === 'front' || v > 100) k.disc(f, u, y(v), 2, o - 5.6, o - 5.4, m.dark);
  }
  // The levers that lock the front one.
  const steel = k.paint('#c9ccd1', { roughness: 0.4, metalness: 0.5 });
  for (const v of [92, 383]) {
    k.plate('front', [44, y(v) - 5, 90, y(v) + 5], -4.4, -3.2, steel, [], 5);
    k.disc('front', 52, y(v), 10, -5.6, -3.6, steel);
    k.disc('front', 52, y(v), 4.6, -3.2, -2.4, m.inner);
    k.disc('front', 52, y(v), 1.8, -2.4, -2.3, m.dark);
  }
  // The strip beside the motherboard's ports: it moves with the tray.
  k.plate('back', [66, y(200), 88, y(368)], 0, 1.2, m.inner, [[212, 232], [250, 269], [293, 312], [330, 350]].map(([a, b]): Hole => ({ r: [74, y(a!), 80, y(b!)], rad: 3 })), 2);
  for (const v of [204, 364]) k.disc('back', 77, y(v), 2.4, 1.2, 2.2, m.dark);
  // The post at the motherboard's side in front.
  k.box('side', [D - 206, 38, D - 192, y(FLOOR)], -7, -5.6, m.inner);
  // The power supply's bracket hangs from the shelf by three screws.
  k.plate('side', [46, y(42), 171, y(58)], -5.4, -4.2, m.inner, [{ r: [58, y(53), 159, y(56.8)] }], 1);
  for (const x of [63, 108, 153]) (k.disc('side', x, y(47), 3, -4.2, -3, m.dark, 2.6), k.disc('side', x, y(47), 1.2, -3, -2.9, m.metal));
  // The power socket under the back, and its lead's plug.
  k.plate('back', [55, y(413), 114, y(433)], -5, 3, m.rubber, [{ r: [70, y(415), 99, y(431)], rad: 3 }], 8);
  k.box('back', [70, y(415), 99, y(431)], -12, -3, m.rubber);
  for (const [a, b] of [[84.5, 419], [77.5, 425], [91.5, 425]] as Pt[]) k.box('back', [a - 0.8, y(b) - 2.4, a + 0.8, y(b) + 2.4], -3, 2, m.metal);
  for (const u of [61, 108]) (k.disc('back', u, y(423), 2.8, 3, 4.2, m.metal), k.disc('back', u, y(423), 1.1, 4.2, 4.3, m.dark));

  // Under the graphics card: the shelf its bracket is screwed to, open for its ports, on two legs.
  const z = (a: number) => a - TRAY;
  const shelf: Rect = [22, 66 - 63, 166, 66 + 9];
  k.plate('top', shelf, -y(402.2), -y(401), m.inner, [{ r: [28, 6, 150, 50], rad: 2 }], 2);
  if (!L.taken) for (const c of [38, 17.5]) k.plate('top', [27, c - 9.3, 152, c + 9.3], -y(401), -y(400), m.inner, [36, 66, 96, 124].map((x): Hole => ({ r: [x, c - 5, x + 20, c + 5], rad: 3 })), 1);
  for (const x of [24, 160]) k.box('tray', [x, y(402), x + 4, y(FLOOR - 3)], z(60), z(64), m.inner);
  // The riser: its holder on the motherboard's slot, a ribbon folded under the board, and the slot at the back for the card.
  const by = 205 + T;
  const [sx, sy] = [8, by + 161];
  k.plate('tray', [sx + 38, sy - 4, sx + 134, sy], 9, 22, m.dark);
  k.plate('tray', [sx + 42, sy - 5, sx + 130, sy + 9], 22, 33, m.rubber, [], 2);
  const ribbon = k.paint('#1b1c20', { roughness: 0.75 });
  for (const [a, b] of [[52, 70], [78, 98], [106, 126]] as Pt[]) {
    k.box('tray', [sx + a, sy + 9, sx + b, sy + 9.8], -8, 31, ribbon);
    k.box('tray', [sx + a, y(330), sx + b, sy + 9.8], -8.6, -8, ribbon);
  }
  k.box('tray', [18, y(330), 136, y(331)], -9.4, -8.6, ribbon);
  k.box('tray', [17, y(236), 19.4, y(334)], -30, -8, m.dark);
  k.plate('tray', [19.4, y(240), 30, y(330)], z(66 - 5), z(66 + 4), m.rubber);
  k.box('tray', [30, y(243), 30.2, y(327)], z(66 - 1), z(66), m.dark);
  if (L.taken) return;
  // The lead for the card, hanging free until there is one.
  k.box('tray', [150, y(224), 166, y(244)], -24, -14, m.rubber);
};

function ncore(T: number, white?: string): CaseStyle {
  const y = (v: number) => v + T;
  const trimOf = (k: CaseKit) => (white ? k.paint(white, { roughness: 0.6 }) : k.m.dark);
  return {
    front1: 205,
    inner: white ?? '#1c1d20',
    back: {
      slots: 0,
      vent: { k: 'round', p: 6 },
      ventOpen: 1,
      covers: null,
      cuts: [{ c: [79.5, y(115)], rad: 57 }],
      mat: 'inner',
      outline: [[6, 38], [W - 5, 38], [W - 5, y(FLOOR)], [6, y(FLOOR)]],
    },
    tray: { outline: ([[49, 45], [178, 45], [178, 205], [196, 221], [196, 404], [19, 404], [19, 186], [49, 186]] as Pt[]).map(([x, v]): Pt => [x, v === 45 ? 39 + T : y(v)]) },
    front() {
      // Nothing between the panels' edges: the front is the bend of one and the corner post.
    },
    top: cap(T, trimOf),
    bottom: base(T, trimOf),
    sides: walls(T, trimOf, !!white),
    inside: insides(T),
  };
}

export const NCORE_100_AIR: CaseStyle = { ...ncore(0), versions: { White: ncore(0, '#e6e8eb') } };
export const NCORE_100_MAX: CaseStyle = ncore(32);

/** Tie loops along the tray's front edge and under the power supply, and the slits beside the board. */
const tray = (T: number): TrayDetails => {
  const y = (v: number) => v + T;
  return {
    open: [{ r: [38, y(216), 167, y(333)], rad: 7 }],
    tiesU: ([[58, 197], [106, 197], [152, 197], [182, 372], [60, 372], [120, 372]] as Pt[]).map(([x, v]) => [x, y(v), 16] as [number, number, number]),
    tiesV: ([[172, 76], [172, 130], [172, 176], [189, 252], [189, 306], [189, 362]] as Pt[]).map(([x, v]) => [x, y(v), 14] as [number, number, number]),
    cuts: [250, 304, 360].flatMap((v) => [179, 183.6].map((x): Hole => ({ r: [x - 1, y(v) - 9, x + 1, y(v) + 9], rad: 1 }))),
    holes: ([[164, 60], [54, 60], [175, 212], [24, 205]] as Pt[]).map(([x, v]) => [x, y(v), 1.8] as [number, number, number]),
  };
};
export const NCORE_100_AIR_TRAY = tray(0);
export const NCORE_100_MAX_TRAY = tray(32);
