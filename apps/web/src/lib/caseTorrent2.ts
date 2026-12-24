/**
 * Fractal Design's Torrent 2: bent fins in front of two 200 mm fans, a chamber that widens towards them, and the power
 * supply at the top. Read from the straight-on drawings in Fractal's manual and its product photos; sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
type Pt3 = [number, number, number];

const W = 246;
/** The tall round-ended slots of the back. */
const PILL: Pattern = { k: 'pill', p: 13.1, q: 15.4, open: 0.69 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** Points along a smooth line through the given ones. */
const smooth = (p: Pt[], n: number): Pt[] => new THREE.CatmullRomCurve3(p.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'centripetal').getPoints(n).map((v): Pt => [v.x, v.y]);

/** The line the chamber's ceiling and floor follow from the board to the fans [from the back, down]. */
const CEILING = smooth([[18, 101.5], [130, 101.5], [250, 101.5], [287.3, 93], [314, 80.5], [352, 65.5], [389.6, 57], [426, 54.5]], 48);
const FLOOR = smooth([[18, 438], [130, 438], [250, 438], [287, 446], [320, 459], [352, 469.5], [386, 474], [426, 476]], 48);

/** The section of the top cover, from the far side over to the glass: straight sides, round shoulders, a low crown. */
function cover(low: number, at = 0): Pt[] {
  const half: Pt[] = [[at, low]];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    half.push([32 - (32 - at) * Math.cos(a), 34 - (30 - at) * Math.sin(a)]);
  }
  half.push([75, 1.4 + at], [W / 2, at]);
  return [...half, ...half.slice(0, -1).map(([z, y]): Pt => [W - z, y]).reverse()];
}
/** A sheet with the same section all along the case, from x0 to x1; `up` when its outside faces up. */
function along(k: CaseKit, line: Pt[], x0: number, x1: number, m: THREE.Material) {
  k.skin(line.map(([z, y]): Pt3[] => [[x0, y, z], [x1, y, z]]), m);
}
/** The body seen from the front: round shoulders, cut lower corners, and the notch under its middle. */
function bodyFront(inset: number): Pt[] {
  const top = cover(200, inset).filter(([, y]) => y < 100).map(([z, y]): Pt => [W - z, y]).reverse();
  const i = inset;
  return [...top, [W - i, 482 - i * 0.4], [W - 34, 514.5 - i], [178, 514.5 - i], [171, 503 - i], [78, 503 - i], [71, 514.5 - i], [34, 514.5 - i], [i, 482 - i * 0.4]];
}

/** The fins, from their upper left ends to the foot of the front [from the glass side, down]. */
const FINS: Pt[][] = (() => {
  const u = (d: number) => 0.3291 * d - 401.1;
  const v = (d: number) => 0.3291 * d - 18.1;
  const bent: [number, number, number, number, number, number][] = [
    [1290, 575, 1338, 632, 1355, 710],
    [1285, 482, 1398, 612, 1420, 700],
    [1285, 390, 1462, 590, 1487, 680],
    [1285, 298, 1528, 570, 1555, 660],
    [1292, 208, 1594, 550, 1624, 645],
    [1325, 140, 1673, 535, 1703, 632],
    [1405, 130, 1740, 508, 1770, 605],
    [1490, 130, 1810, 480, 1838, 575],
    [1570, 128, 1870, 450, 1897, 540],
  ];
  const out = bent.map(([a, b, c, d, e, f]): Pt[] => [[u(a), v(b)], ...smooth([[u((a + c * 2) / 3), v((b + d * 2) / 3)], [u(c), v(d)], [u(e - 4), v((d + f) / 2)], [u(e), v(f)]], 8), [u(e), v(1553)]]);
  for (const [a, b, c, d] of [[1660, 128, 1897, 395], [1745, 130, 1897, 300], [1835, 138, 1897, 206], [1278, 650, 1278, 1500]] as const) out.push([[u(a), v(b)], [u(c), v(d)]]);
  return out;
})();
/** An upright blade `w` mm thick standing on a line. */
function blade(line: Pt[], w: number): Pt[] {
  const side = (s: number): Pt[] =>
    line.map(([x, y], i) => {
      const [a, b] = [line[Math.max(0, i - 1)]!, line[Math.min(line.length - 1, i + 1)]!];
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [x + (s * w * (a[1] - b[1])) / n / 2, y + (s * w * (b[0] - a[0])) / n / 2];
    });
  return [...side(1), ...side(-1).reverse()];
}

/** The foot of the back plate: cut corners and an arch in the middle. */
const BACK_FOOT: Pt[] = [[0, 481], [34, 513.5], [68, 513.5], [76, 493.5], [170, 493.5], [178, 513.5], [W - 34, 513.5], [W, 481]];

function torrent(lit: boolean): CaseStyle {
  return {
    front1: 428,
    trayEnd: 386,
    back: {
      slots: 7,
      slotW: 100,
      vent: PILL,
      ventPts: [[93, 118], [231, 118], [231, 270], [193, 283], [93, 283]],
      covers: { k: 'bars', p: 6.5, open: 0.68 },
      coverMat: 'inner',
      areas: [{ r: [193, 290, 231, 422], p: PILL }, { r: [17, 122, 30, 422], p: PILL }],
      rad: 26,
      screws: [],
    },
    tray: {},
    top(k) {
      const { m } = k;
      along(k, cover(38.7), 0, 478, m.shell);
      // Its inside, seen where it reaches past the back.
      along(k, cover(38.7, 1.6).reverse(), 0, 478, m.inner);
      // The pull at the rear end of the cover.
      k.plate('top', [0, 101, 11, 145], -1.6, 0.4, m.trim, [], 4);
      ports(k, 'top', 'v', 415, [['jack', 178], ['usb', 156], ['usb', 90], ['c', 67]], 0.1);
      k.disc('top', 415, 123, 7.6, 0, 1, m.shell);
      k.ring('top', 415, 123, 8, 0.6, 0.5, lit ? m.lamp : m.dark);
    },
    front(k, _L, o) {
      const { m } = k;
      const light = lit ? o.light() : m.dark;
      const ring: Rect = [13, 13.2, 232.6, 501];
      const inner: Rect = [18, 18.2, 227.6, 496];
      // The flared rim, and the strip of light just inside it.
      k.plate('front', bodyFront(0), -16, -4.4, m.shell, [{ r: ring, rad: 21 }]);
      k.plate('front', ring, -8, -5.6, light, [{ r: inner, rad: 17 }], 21);
      k.plate('front', bodyFront(3), -62, -16, m.shell, [{ r: inner, rad: 17 }]);
      // The wall the fans stand behind, and the filter over them.
      const fans: Hole[] = [163, 367.5].map((v) => ({ c: [W - 123, v] as Pt, rad: 97 }));
      k.plate('front', [14, 14, W - 14, 500], -66, -62, o.white ? m.shell : m.inner, fans, 16);
      k.mesh('front', [22, 60, W - 22, 472], -61, DUST, [], 6, o.white ? m.inner : m.dark);
      for (const f of FINS) k.plate('front', blade(f, 4), -34, -5, o.white ? m.shell : m.trim);
      k.plate('front', [[118, 473], [124, 469.5], [128, 471], [128, 476], [122, 472.5], [118, 475.5]], -6, -5.2, m.logo);
      k.plate('front', [[118, 481], [124, 477.5], [128, 479], [128, 484], [122, 480.5], [118, 483.5]], -6, -5.2, m.logo);
    },
    sides(k) {
      const { m } = k;
      // The front pillars, and the base all round.
      for (const f of ['side', 'far'] as const) {
        const u = (x: number) => (f === 'side' ? x : k.D - x);
        const flip = (p: Pt[]): Pt[] => p.map(([x, y]) => [u(x), y]);
        k.plate(f, flip([[431, 38.7], [478, 38.7], [478, 482], [431, 482]]), -3, 0, m.shell);
        k.plate(f, flip([[0, 480], [478, 480], [478, 486], [0, 486]]), -3, 0, m.shell);
        for (const y of [38.7, 480]) k.plate(f, flip([[1, y - 0.4], [478, y - 0.4], [478, y + 0.4], [1, y + 0.4]]), -0.1, 0.12, m.dark);
        k.plate(f, flip([[430.4, 39], [431.2, 39], [431.2, 480], [430.4, 480]]), -0.1, 0.12, m.dark);
        const mark = (y: number): Pt[] => [[451, y + 4], [457, y], [461, y + 1.6], [461, y + 5.6], [456, y + 3.4], [451, y + 7]];
        for (const y of [429, 438]) k.plate(f, flip(mark(y)), 0, 0.12, k.paint(k.shade(-0.25)));
      }
      k.plate('side', [10.5, 39.4, 430, 479.6], -4, 0, m.glass, [], 1);
      k.plate('far', [k.D - 430, 39.4, k.D - 10.5, 479.6], -1.6, 0, m.shell, [], 1);
    },
    bottom(k) {
      const { m } = k;
      const low = (y: number): Pt[] => {
        const p = (t: number): Pt => [34 * t, 482 + 32.5 * t];
        const t = Math.min(1, (y - 482) / 32.5);
        return [[W / 2, y], [W - p(t)[0], y], [W, 482], [W, 480]];
      };
      const whole = (y: number): Pt[] => [...low(y).reverse(), ...low(y).slice(1).map(([z, v]): Pt => [W - z, v])];
      // The base hangs lower at both ends, with an arch between.
      for (const [x0, x1, y] of [[0, 58, 513.5], [58, 68, 503], [68, 80, 498], [80, 377, 496], [377, 393, 498], [393, 406, 504], [406, 478, 513.5]] as const) along(k, whole(y), x0, x1, m.shell);
      for (const [x, y] of [[0.4, 513], [57.6, 513], [406.4, 513], [477, 513]] as const) k.plate('back', x === 0.4 ? BACK_FOOT : [[1, 480], [W - 1, 480], [W - 1, 482], [W - 34, y], [34, y], [1, 482]], k.rx - x - 0.4, k.rx - x + 0.4, m.shell);
      k.plate('bottom', [10, 6, 430, W - 6], -3, -1, m.inner);
      for (const x of [8, 409]) for (const z of [36, W - 64]) (k.plate('bottom', [x, z, x + 46, z + 28], 17, 20, m.shell, [], 4), k.plate('bottom', [x + 2, z + 2, x + 44, z + 26], 20, 25, m.rubber, [], 4));
    },
    inside(k, _L, o) {
      const { m, trayZ } = k;
      const light = lit ? o.light() : m.trim;
      const z1 = W - 14;
      // The ceiling and floor of the chamber, sweeping apart towards the fans, and the panels that close them off.
      k.skin([z1, trayZ].map((z) => CEILING.map(([x, y]): Pt3 => [x, y, z])), m.inner);
      k.skin([trayZ, z1].map((z) => FLOOR.map(([x, y]): Pt3 => [x, y, z])), m.inner);
      k.plate('side', [[18, 53], [426, 53], ...[...CEILING].reverse()], -15, -13, m.inner);
      k.plate('side', [...FLOOR, [426, 478], [18, 478]], -15, -13, m.inner);
      for (const line of [CEILING, FLOOR]) {
        const s = line === CEILING ? -1 : 1;
        k.plate('side', [...line, ...[...line].reverse().map(([x, y]): Pt => [x, y + 3 * s])], -13, -11.6, light);
      }
      k.box('side', [18, 40, 430, 53], -9, -7, m.inner);
      for (const x of [110, 389]) k.plate('side', [x - 16, 42, x + 16, 51], -7, -5, m.dark, [], 1.5);
      // The frame round the back, and the fans' bracket at the end of the tray.
      k.plate('side', [10, 40, 20, 478], -14, -5, m.inner);
      k.plate('front', [6, 42, W - 6, 478], 427 - k.D, 428.5 - k.D, m.inner, [163, 367.5].map((v) => ({ c: [W - 123, v] as Pt, rad: 98 })), 6);
      // On the back: the raised field round the openings, Fractal's name, and the screws.
      k.plate('back', [10, 108, 236, 438], 0, 0.5, m.shell, [{ r: [13, 111, 233, 435], rad: 12 }], 14);
      k.text('back', 'Fractal', 129, 463, 10, 0.2, { weight: 700, spacing: 0.02, color: k.shade(-0.25) });
      for (const [z, y] of [[24, 45], [213, 45], [213, 75], [50.5, 106.5], [122.5, 106.5], [194.5, 106.5], [50, 444], [194, 444], [19, 486], [124, 486], [215, 486]] as Pt[]) (k.disc('back', z, y, 3, 0, 0.7, m.dark), k.disc('back', z, y, 1.3, 0.7, 0.8, m.metal));
    },
  };
}

export const TORRENT: Record<Extract<CaseLookId, 'torrent-2' | 'torrent-2-ambience'>, CaseStyle> = {
  'torrent-2': torrent(false),
  'torrent-2-ambience': torrent(true),
};
