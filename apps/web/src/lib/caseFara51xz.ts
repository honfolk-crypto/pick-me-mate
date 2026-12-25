/**
 * SilverStone's FARA 511Z and FARA 512Z: one steel tower under two plastic fronts, a mesh between two lit strips and a
 * mesh under a lit bar. Read off SilverStone's own straight-on pictures of the front, roof, floor and open main and far
 * sides (the motherboard's screws set the scale inside), and a photo of the back squared up by its corners; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import { snowflake } from './caseFara514x';
import type { CaseOptions, CaseStyle } from './caseStyle';

type Pt = [number, number];
const FLOOR = 470;
/** The steel ends here, and the plastic front starts. */
const STEEL = 387;

export const FARA_51XZ_TRAY: TrayDetails = {
  cuts: [
    { r: [178.9, 37.5, 222.3, 54.6], rad: 4 },
    { r: [49.8, 37.5, 93.1, 54.6], rad: 4 },
    { r: [23.9, 32.1, 33.4, 55.1], rad: 1 },
    // Behind the processor, and the corner cut off for the cables from the ports.
    { r: [39.8, 78.8, 220.9, 219.7], rad: 5 },
    { pts: [[297.7, 14], [366, 14], [366, 46], [314.3, 46], [303, 38], [299, 28]] },
    // Under the cable cover.
    { r: [300.8, 90.6, 352.7, 204.2], rad: 3 },
    { r: [300.8, 231.5, 352.7, 336], rad: 3 },
  ],
  tiesU: ([[270.7, 44.2], [134.1, 44.2], [173, 359.4], [67.8, 359.4]] as Pt[]).map(([x, y]) => [x, y, 15]),
  tiesV: [...[107.3, 176.9, 246.8, 316.4].map((y): [number, number, number] => [273.3, y, 15]), [23.9, 148.9, 15], ...[107.3, 176.9, 246.8, 316.4].map((y): [number, number, number] => [362.5, y, 15])],
  screws: [[333.9, 364], [193.4, 364], [53.3, 364]],
  wells: [[114.5, 226.5]],
  taps: [[30.1, 274], [185.3, 274], [185.3, 292], [349.8, 217.6], [304.1, 217.6], [345.1, 84.1], [326.1, 84.1], [308.8, 84.1], [309, 341.3], [342.7, 357.7], [219, 262], [219, 288], [219, 303]],
  press: [[296.5, 76.9, 356.4, 350], [213.5, 282, 224.5, 309], [103.3, 337.7, 135.8, 346.1]],
  etch: [['ATX', 133, 271, 4], ['MICRO ATX', 125, 278, 4], ['ITX', 133, 285, 4], ['E-ATX', 131, 292, 4]],
};

const HEX: Pattern = { k: 'hex', p: 7.2, open: 0.68 };
const MESH: Pattern = { k: 'round', p: 3.6, open: 0.5 };

/** What the two fronts are drawn with: the case, its depth, and w mm across from the glass side. */
type Front = (k: CaseKit, o: CaseOptions) => void;

const chassis = (front: Front, typeC: boolean): CaseStyle => ({
  front1: 370,
  trayEnd: 368,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [[98, 66.5], [183, 66.5], [183, 104.5], [194, 104.5], [194, 167.5], [183, 167.5], [183, 205.5], [98, 205.5], [98, 167.5], [84.5, 167.5], [84.5, 104.5], [98, 104.5]],
    ventScrews: [[85.5, 95], [192, 95], [85.5, 200], [192, 200]],
    covers: { k: 'slot', p: 6, open: 0.4 },
    areas: [{ r: [31, 24.5, 186, 44], p: HEX, rad: 1 }, { r: [165, 227, 193, 364], p: { k: 'hex', p: 7.2, open: 0.55 }, rad: 1 }],
    cuts: ([[68, 89.5], [172, 194.5]] as Pt[]).flatMap(([a, b]) => [85.5, 192].map((u): Hole => ({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 }))),
  },
  tray: {},
  shroud: {
    top: [
      ...([[102, 151], [206, 255]] as Pt[]).map(([a, b]) => ({ r: [a, 30, b, 35] as Rect, rad: 2 })),
      { r: [212, 78, 252, 90], rad: 2 },
      { r: [304, 28, 330, 110], pts: [[304, 28], [330, 28], [330, 110], [322, 110]] },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel front: open in the middle, with slots for the fans' screws on both edges.
    const slots: Hole[] = [46, 57, W - 58, W - 47].flatMap((u) => Array.from({ length: 4 }, (_, i): Hole => ({ r: [u - 2.2, 54 + i * 90, u + 2.2, 128 + i * 90], rad: 2.2 })));
    k.plate('front', [3, 6, W - 3, FLOOR - 4], 368.6 - D, 370 - D, m.shell, [{ r: [63, 50, W - 64, 414], rad: 8 }, ...slots], 1);
    // The plastic tray the fans sit in, and the fine filter behind the mesh.
    k.plate('front', [0.4, 0.6, W - 0.4, FLOOR], STEEL + 0.6 - D, STEEL + 2 - D, m.dark, [{ r: [20, 34, W - 20, 442], rad: 4 }], 2);
    k.mesh('front', [20, 34, W - 20, 442], 399 - D, { k: 'square', p: 1.5, open: 0.62 }, [], 3, m.dark);
    for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [STEEL + 0.5, 0.4, 398, FLOOR + 2] : [D - 398, 0.4, D - STEEL - 0.5, FLOOR + 2], -1.5, 0, m.shell, [], 1);
    front(k, o);
    // From below, a grip to pull the front off by.
    k.plate('bottom', [[STEEL + 0.6, 0.5], [398, 0.5], [410, 14], [412, W / 2], [410, W - 14], [398, W - 0.5], [STEEL + 0.6, W - 0.5]], -0.5, 1.5, m.shell, [{ pts: [[STEEL + 1, 55], [406, 63], [406, 148], [STEEL + 1, 155]] }]);
  },
  top(k) {
    const { W, m } = k;
    // The roof's far side is the left of the picture from above.
    const cover: Rect = [21, 13, 331, 196.5];
    k.plate('top', [0, 0.4, STEEL, W - 0.4], -1.4, 0, m.shell, [{ r: cover, rad: 5 }], 1);
    k.box('back', [1, 0.8, W - 1, 17.5], -1.4, 0.2, m.shell);
    k.plate('top', cover, -1.8, -0.4, m.dark, [{ r: [cover[0] + 9, 24, cover[2] - 10, 185], rad: 3 }], 4);
    k.mesh('top', [cover[0] + 9, 24, cover[2] - 10, 185], -1, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    const slots: Hole[] = [[30, 100], [118, 190], [208, 300]].flatMap(([a, b]) => [64, 80, 188].map((z): Hole => ({ r: [a!, z - 4, b!, z + 4], rad: 4 })));
    const near: Rect = [34, 90, 318, 178];
    k.plate('top', [3, 4, 372, W - 4], -6.4, -5, m.shell, [...slots, { r: near }], 1);
    k.mesh('top', near, -5.6, { k: 'hex', p: 9, open: 0.6 }, [], 0, m.shell);
    const x = 365;
    ports(k, 'top', 'v', x, [['jack', 43], ['jack', 55.2], ['usb3', 69.7], ['usb3', 86.7], ...(typeC ? [['c', 31] as ['c', number]] : [])], 0, true);
    const line = k.paint(k.shade(-0.35));
    k.plate('top', [x - 6.7, 134.5, x + 6.7, 140.5], 0, 0.2, line, [{ r: [x - 6, 135.2, x + 6, 139.8], rad: 0.4 }], 0.8);
    k.ring('top', x, 152.3, 2.6, 0.5, 0.2, m.dark);
    k.disc('top', x, 152.3, 2.2, 0, 0.5, m.shell);
    for (const s of [-4, 4]) k.disc('top', x + s, 161, 0.9, 0, 0.2, m.dark);
    k.ring('top', x, 177, 9.8, 0.8, 0.3, m.dark);
    k.disc('top', x, 177, 9.2, 0, 0.8, m.metal);
  },
  bottom(k) {
    const { W, H, m } = k;
    // The picture from below was read from the front, and from the glass side.
    const at = (v: number) => 422.3 - v;
    const z = (u: number) => W - u;
    const f: Rect = [at(394), z(161), at(248), z(50)];
    const key = (v: number, u: number): Hole => ({ pts: ([[-7.5, -2.2], [-1.5, -2.2], [1, -4.2], [5, -4.4], [7.6, -2], [7.6, 2], [5, 4.4], [1, 4.2], [-1.5, 2.2], [-7.5, 2.2]] as Pt[]).map(([a, b]): Pt => [at(v + b), z(u + a)]) });
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [{ r: f, rad: 3 }, ...[79, 108.5, 176, 205.5].flatMap((v) => [52.5, 84, 128, 157.5].map((u) => key(v, u)))], 1);
    k.mesh('bottom', f, -1, { k: 'hex', p: 7.8, open: 0.5 }, [], 3, m.shell);
    const q: Rect = [at(404.5), z(170), at(237.5), z(41.5)];
    k.plate('bottom', q, 0, 1, m.dark, [{ r: [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], rad: 3 }], 4);
    k.mesh('bottom', [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], 0.6, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    for (const u of [67, 142.5]) for (const x of [q[0], q[2] - 2.6]) k.box('bottom', [x, z(u) - 7.5, x + 2.6, z(u) + 7.5], 0, 2, m.shell);
    for (const v of [277, 365]) for (const y of [q[1], q[3] - 2.6]) k.box('bottom', [at(v) - 7.5, y, at(v) + 7.5, y + 2.6], 0, 2, m.shell);
    const line = k.paint(k.shade(-0.3));
    const ring = ([a, b, c, e]: Rect, rad: number) => k.plate('bottom', [a, b, c, e], 0, 0.15, line, [{ r: [a + 0.8, b + 0.8, c - 0.8, e - 0.8], rad: rad - 0.8 }], rad);
    ring([at(407), z(178), at(48), z(33)], 3);
    ring([at(117), z(168), at(70), z(42)], 3.5);
    ring([at(214), z(168), at(167), z(42)], 3.5);
    for (const v of [79, 108.5, 176, 205.5]) for (const u of [68.5, 113, 143]) k.ring('bottom', at(v), z(u), 4.4, 0.8, 0.2, line);
    for (const [u, v] of [[48, 79], [152.5, 79], [48, 176], [152.5, 176], [112.5, 79], [112.5, 176], [20.3, 105], [20.3, 341], [61, 417], [149.5, 417]] as Pt[]) (k.disc('bottom', at(v), z(u), 2.8, 0, 0.8, m.dark), k.disc('bottom', at(v), z(u), 1.3, 0.8, 0.9, m.metal));
    const h = H - FLOOR;
    for (const v of [69, 388]) for (const u of [20, W - 20]) {
      k.disc('bottom', at(v), u, 18, 0, h - 4, m.dark, 18.5);
      k.ring('bottom', at(v), u, 11.6, 7, h - 0.01, m.rubber);
      k.disc('bottom', at(v), u, 3, h - 4, h - 3, m.metal);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR), -5.4, -4, m.shell, [{ r: u(18, 22, 368, 454), rad: 3 }], 1);
      for (const [a, b] of [[14, 15], [349, 15], [372, 15], [10.5, 457.5], [376, 461]] as Pt[]) (k.disc(f, x(a), b, 3.4, -4, -3, m.dark, 2.8), k.disc(f, x(a), b, 1.4, -3, -2.9, m.metal));
      for (const y of [52, 60, 70.5, 78, 395.5, 404, 414, 422]) k.disc(f, x(7.7), y, 1.8, -4, -3.8, m.rubber);
      for (const [a, b] of [[12, 42], [374, 42], [12, 433], [377, 433]] as Pt[]) k.disc(f, x(a), b, 1.5, -4, -3.8, m.rubber);
      for (const y of [78, 396]) k.disc(f, x(374), y, 3, -4, -0.6, m.dark, 2.4);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 1.6, STEEL - 0.3, FLOOR], -4, 0, [28, 29, 26, 27], 1);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside a front radiator, as a strip along the glass.
    k.plate('side', [331, 367.5, 367, FLOOR - 3], -6.5, -5, m.shell);
    k.plate('top', [331, 169, 367, W - 5], -369, -367.5, m.shell);
    // The cover over the cables beside the board: a bridge standing off the tray, sloping at both ends, with long slots and the card's holder.
    const [a, b, d] = [299, 354, 16];
    k.plate('tray', [a, 113.6, b, 315.4], d - 1.4, d, m.shell, [
      { r: [309.5, 126.9, 315, 204], rad: 2.7 },
      { r: [334.2, 126.9, 339.4, 204], rad: 2.6 },
      { r: [334.2, 231.5, 339.4, 302], rad: 2.6 },
      ...[255.5, 265.4, 275.3, 285.2, 294.9, 304.8, 312.8].map((y): Hole => ({ c: [312.1, y], rad: 2 })),
    ]);
    const at = (x: number, y: number, e: number): [number, number, number] => [x, y, k.trayZ + e];
    k.skin([[at(a, 97.9, 0.4), at(b, 97.9, 0.4)], [at(a, 113.6, d), at(b, 113.6, d)]], m.shell);
    k.skin([[at(a, 315.4, d), at(b, 315.4, d)], [at(a, 327.5, 0.4), at(b, 327.5, 0.4)]], m.shell);
    for (const x of [a, b - 1.4]) k.plate('tray', [x, 113.6, x + 1.4, 315.4], 0, d, m.shell);
    k.plate('tray', [300.5, 246, 325, 282], d, d + 1.4, m.shell, [{ r: [310.6, 249, 313.6, 273], rad: 1.4 }], 3);
    k.box('tray', [300.5, 276, 325, 281], d + 1.4, d + 22, m.dark);
    k.disc('tray', 312.1, 254, 4.2, d + 1.4, d + 5, m.dark, 3.8);
    // The lip round the corner where the ports' cables come through.
    k.plate('tray', [[292, 14], [297, 14], [299, 30], [306, 43], [317, 48], [366, 48], [366, 53], [315, 53], [302, 46], [294, 32]], 0, 3, m.shell);
    // Behind the tray: the plate for two small drives or one large, and the fans' hub.
    const wins: Rect[] = [[129.9, 245.3, 174, 322.7], [54.7, 245.3, 99.1, 322.7]];
    k.plate('tray', [38.2, 231.5, 191, 337.7], -8, -6.6, m.shell, [...wins.map((q): Hole => ({ r: q, rad: 3 })), ...[245, 321.5].flatMap((y) => [46, 108.5, 121, 184].map((x): Hole => ({ c: [x, y], rad: 1.6 })))], 4);
    for (const q of wins) k.plate('tray', q, -9.5, -8, m.shell, [], 3);
    k.box('tray', [210, 238, 240.8, 315], -7, -5.4, k.paint('#17201b'));
    for (const y of [244, 257, 274, 288]) k.box('tray', [231, y, 239, y + 9], -13, -7, m.dark);
    // The drive cage in front of the power supply.
    const cage: Rect = [240, 423, 349, 462];
    for (const x of [cage[0], cage[2] - 1.4]) k.plate('back', [6, cage[1], 154, cage[3]], -x - 1.4, -x, m.shell, [{ r: [24, cage[1] + 10, 136, cage[3] - 10], rad: 3 }], 2);
    k.plate('top', [cage[0], 6, cage[2], 154], -cage[1] - 1.4, -cage[1], m.shell, [{ r: [cage[0] + 14, 24, cage[2] - 14, 136], rad: 3 }], 2);
    k.box('top', [cage[0] + 3, 8, cage[2] - 3, 150], -cage[3] + 4, -cage[3] + 8, m.dark);
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // On the back: pressed outlines, screws, and the grips of the side panels.
    const line = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.8, q + 0.8, s - 0.8, t - 0.8], rad: Math.max(0.4, rad - 0.8) }], rad);
    for (const u of [85.5, 192]) for (const [p, q] of [[65.5, 100.5], [170, 204.5]] as Pt[]) frame([u - 4.8, p, u + 4.8, q], 4.6);
    frame([161.5, 224.5, 196, 367.5], 3);
    frame([32, 379, 186, 466], 3);
    for (const [u, y] of [[21, 10], [104, 10], [188, 10], [19, 70], [80, 56], [19, 202], [77, 211], [26, 231], [153, 231], [26, 356.5], [152.5, 357.5], [177, 397.5], [57, 463], [146, 465]] as Pt[]) (k.disc('back', u, y, 2.7, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const u of [11, W - 7]) for (const y of [42, 438]) thumb(k, 'back', u, y, 6);
    for (const u of [8, W - 8]) (k.plate('back', [u - 3.4, 206, u + 3.4, 264], 0, 0.2, m.dark, [], 1), k.box('back', [u - 2.6, 209, u + 3, 261], 0.2, 1.6, m.shell));
  },
});

/** A bulging mesh between two lit strips, which run out into the four corners: w in from the side, x from the back. */
export function litFront(
  k: CaseKit,
  o: CaseOptions,
  q: { /** Depth at the sides, and beside the strips. */ side: number; ends: number; /** Where the strip runs, and how wide it is. */ w: number; lit: number; /** Heights the strips turn at, and the bottom. */ y: [number, number, number]; /** How far the top and bottom edges lean back, over how tall a band. */ lean: [Pt, Pt]; steel: number; /** The bands lean in a straight line. */ flat?: 1; /** How far the outer edges lean back at the ends, over how tall a band. */ wing?: Pt; /** Painted strips in place of the lit ones. */ plain?: 1 },
) {
  const { W, D, m } = k;
  const mid = W / 2;
  const [y1, y2, y3] = q.y;
  // How far the front stands from the back: across from the glass side, and what it loses towards the top and bottom.
  const plan = (w: number) => {
    const s = Math.min(w, W - w);
    return s < q.w ? q.side + ((q.ends - q.side) * s) / q.w : D - (D - q.ends) * Math.abs((mid - s) / (mid - q.w)) ** 2;
  };
  const [[t, th], [b, bh]] = q.lean;
  const bend = q.flat ? 1 : 1.5;
  const drop = (y: number) => (y < th ? t * ((th - y) / (th - 2)) ** bend : y > y3 - bh ? b * ((y - y3 + bh) / bh) ** bend : 0);
  const fall = (w: number, y: number) => {
    const s = Math.min(w, W - w);
    if (!q.wing || s >= q.w) return drop(y);
    const wing = q.wing[0] * Math.max(0, 1 - Math.min(y, y3 - y) / q.wing[1]);
    return wing + ((drop(y) - wing) * s) / q.w;
  };
  const flare = (y: number) => Math.max(0, Math.min(1, y < y1 ? (y1 - y) / (y1 - 3) : (y - y2) / (y3 - 4.5 - y2)));
  // The strip's outer edge, its inner edge, and where the mesh starts.
  const edges = (y: number): [number, number, number] => [q.w - (q.w - 4) * flare(y), q.w + q.lit - (q.w - 4 + q.lit - 1.5) * flare(y), q.w + q.lit + 5 - (q.w + q.lit - 1.5) * flare(y)];
  const n = (y: number, z: number, c: number) => Array.from({ length: c + 1 }, (_, i) => y + ((z - y) * i) / c);
  const ys = [0.8, ...n(3, y1, 6), ...n(y1, y2, 5).slice(1), ...n(y2, y3 - 4.5, 4).slice(1), y3];
  const at = (w: number, y: number): [number, number, number] => [plan(w) - fall(w, y), y, W - w];
  const strip = (from: (y: number) => number, to: (y: number) => number, c: number, list: number[]) => list.map((y) => Array.from({ length: c + 1 }, (_, i): Pt => [from(y) + ((to(y) - from(y)) * i) / c, y]));
  const draw = (g: Pt[][], mt: Parameters<CaseKit['skin']>[1], pat?: Pattern, out = 0) => k.skin(g.map((row) => row.map(([w, y]) => { const [x, v, z] = at(w, y); return [x + out, v, z] as [number, number, number]; })), mt, pat && { pat, at: g });
  const far = (f: (y: number) => number) => (y: number) => W - f(y);
  const [e0, e1, e2] = [0, 1, 2].map((i) => (y: number) => edges(y)[i]!) as [(y: number) => number, (y: number) => number, (y: number) => number];
  const zero = () => 0;
  draw(strip(e2, far(e2), 14, ys), m.dark, MESH);
  draw(strip(zero, e0, 3, ys), m.shell);
  draw(strip(far(e0), far(zero), 3, ys), m.shell);
  // The lit strips stand a little proud, in a dark lip.
  const lit = ys.filter((y) => y >= 12 && y <= y3 - 9);
  draw(strip(e0, e2, 2, ys), m.shell);
  draw(strip(far(e2), far(e0), 2, ys), m.shell);
  const [i0, i1] = [(y: number) => e0(y) + 0.4, (y: number) => e1(y) - 0.4 * (1 - flare(y))];
  const glow = q.plain ? m.shell : o.light();
  draw(strip(i0, i1, 1, lit), glow, undefined, 0.6);
  draw(strip(far(i1), far(i0), 1, lit), glow, undefined, 0.6);
  // On the painted ones, the grooves on both sides of them.
  if (q.plain) for (const e of [i0, i1]) for (const f of [e, far(e)]) draw(strip((y) => f(y) - 0.5, (y) => f(y) + 0.5, 1, lit), k.paint(o.white ? '#9a9a9a' : '#08080a'), undefined, 0.7);
  // The roof runs out over it.
  const curve: Pt[] = n(0, W, 20).map((w): Pt => [Math.max(q.steel + 8, plan(w) - fall(w, 0.8)), w]);
  k.plate('top', [[q.steel + 0.6, 0.4], ...curve.map(([x, w]): Pt => [x, Math.max(0.4, Math.min(W - 0.4, w))]), [q.steel + 0.6, W - 0.4]], -1.4, -0.2, m.shell);
}

/** The 511Z's front, with SilverStone's badge low on the mesh. */
const front511: Front = (k, o) => {
  litFront(k, o, { side: 401, ends: 418.5, w: 22.5, lit: 5.5, y: [35, 442, 471.5], lean: [[5, 35], [8, 30]], steel: STEEL });
  snowflake(k, 'front', k.W / 2 - 0.5, 427, 25, -0.4, k.shade(o.white ? -0.3 : 0.55));
};

/** The 512Z: mesh from side to side, bent at both ends, under a roof whose front edge holds a lit bar. */
const front512: Front = (k, o) => {
  const { W, D, m } = k;
  const mid = W / 2;
  const plan = (w: number) => {
    const s = Math.min(w, W - w);
    return s < 37 ? 402 + (19 * s) / 37 : D - 5.8 * Math.abs((mid - s) / (mid - 37)) ** 2;
  };
  const lean = (y: number) => 3.6 * Math.max(0, (y - 130) / 330) ** 1.4;
  const ws = [0.4, 12, 24, 37, 48, 60, 72, 84, 96, mid, 114, 126, 138, 150, 162, 173, 186, 198, W - 0.4];
  // Where the bar's upper and lower edges and the mesh's ends lie, w mm across.
  const s = (w: number) => Math.min(1, Math.min(w, W - w) / 37);
  const arc = (w: number) => 1 - ((w - mid) / mid) ** 2;
  const barTop = (w: number) => 4.6 + 2.2 * s(w);
  const barEnd = (w: number) => 6.4 + 6.8 * s(w);
  const foot = (w: number) => 455 + 10 * arc(w);
  const row = (y: (w: number) => number, back = 0): [number, number, number][] => ws.map((w) => [plan(w) - lean(y(w)) - back, y(w), W - w]);
  const n = 8;
  const sheet = Array.from({ length: n + 1 }, (_, i) => (w: number) => barEnd(w) + 2.4 + ((foot(w) - barEnd(w) - 2.4) * i) / n);
  k.skin(sheet.map((y) => row(y)), m.dark, { pat: MESH, at: sheet.map((y) => ws.map((w): Pt => [w, y(w)])) });
  k.skin([row(barEnd, 0.4), row((w) => barEnd(w) + 2.4)], m.shell);
  k.skin([row(barTop, 1.4), row(barEnd, 1.4)], o.light());
  // The roof's front edge slopes down to the bar; below the mesh a plain foot.
  k.skin([ws.map((w): [number, number, number] => [STEEL + 0.6, 0.4, W - w]), ws.map((w): [number, number, number] => [Math.min(400, plan(w)), 0.4, W - w]), row(barTop, 0.2), row(barTop, 1.6)], m.shell);
  k.skin([row(foot), ws.map((w): [number, number, number] => [plan(w) - 5 - 4 * arc(w), 471.6, W - w])], m.shell);
  snowflake(k, 'front', mid - 0.8, 432.5, 19, -5, k.shade(o.white ? -0.3 : 0.75));
};

export const FARA_511Z = chassis(front511, false);
export const FARA_512Z = chassis(front512, true);
