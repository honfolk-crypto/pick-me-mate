/**
 * Gigabyte's C301 GLASS and its V2: a mid tower whose front is folded from slanted panels round an uneven mesh window, its
 * fans ahead of the steel. Read off Gigabyte's straight-on pictures of all six sides but the floor; the tray and the wall
 * behind the front fans off review photos laid flat. The motherboard's screws and port opening set the scale. Sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [458, 220, 486];
/** Where the steel body ends, its lower edge, the floor inside, and the shroud's top. */
const [SEAM, LOW, FLOOR, SHROUD] = [409.6, 465, 462, 364];
const HEX: Pattern = { k: 'hex', p: 7.5, open: 0.72 };
const FINE: Pattern = { k: 'round', p: 2.4, open: 0.45 };
const HOLES: Pattern = { k: 'round', p: 3.6, open: 0.42 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const C301_TRAY: TrayDetails = {
  open: [
    { r: [270.8, 93, 299.9, 162.4], rad: 3 },
    { r: [331.1, 93, 360.2, 162.4], rad: 3 },
    { r: [270.8, 255.3, 299.9, 325], rad: 3 },
    { r: [331.1, 255.3, 360.2, 325], rad: 3 },
    { pts: [[34.6, 25.6], [102.2, 25.6], [102.2, 43], [94, 51.5], [34.6, 51.5]] },
    { pts: [[177.2, 25.6], [244.3, 25.6], [244.3, 43], [236.1, 51.5], [177.2, 51.5]] },
  ],
  cuts: [
    { pts: [[44.3, 70.6], [239.6, 70.6], [239.6, 184.7], [214, 208.9], [44.3, 208.9]] },
    ...([[313.4, 95.9, 317.5, 161.2], [313.4, 173.9, 317.5, 240.6], [313.4, 257.4, 317.5, 325.3]] as Rect[]).map((r): Hole => ({ r, rad: 2 })),
  ],
  taps: [[285.8, 63.3], [331.1, 63.3], [315.5, 91.5], [315.5, 167.7], [315.5, 247.1], [331.1, 220], [315.5, 331.8], [285.8, 348.6], [331.1, 344.4], [211.1, 255.6], [225.8, 251.2], [236.9, 291.2], [219.3, 294.7], [22.8, 264.7], [176.1, 265.3], [176.1, 285.6]],
};

/** The front's folds, corner by corner: [mm from the glass side, mm down, mm behind the front's furthest point]. */
const P: Record<string, [number, number, number]> = {
  a: [0, 2, -23], a2: [0, 441, -7], a3: [0, LOW - 1, -9.4],
  b: [42.6, 0.6, -9], c: [196.4, 0.6, -12], e: [220, 2.4, -14], e2: [217, 20, -6], e3: [220, 23, -6.6],
  s: [160.6, 37.4, -4.6], q: [35, 170.9, -4.5], r: [9.2, 441.7, -5.4], r2: [42.3, 421.9, -4.2],
  m1: [17.9, 11.4, -9], m2: [175.8, 43.4, -4], m3: [161.7, 57.5, -0.2], m4: [171.5, 226, -2.5], m5: [194.2, 236.3, -4.8], m6: [200.8, 425.4, -8], m7: [159, 443.6, -6],
  m8: [57, 403.1, -3], m9: [80.6, 366.3, -1.5], m10: [54.3, 211.1, -0.6], m11: [42.3, 205.6, -2], m12: [28.2, 97.7, -3.6], m13: [30.9, 89, -4],
  h: [82.5, 415.1, -4.2], t1: [18.7, 461.7, -9], t0: [25.5, 467.4, -9.4], t2: [205.9, 462.8, -14.6], n: [204.6, 452.5, -13.6], i: [220, 453, -23.4], i2: [220, LOW - 1, -23.6], t3: [204.6, 467.4, -15],
};
/** Its flat pieces: the plain ones, and the ones with a brushed grain, which are a touch lighter. */
const PLAIN = ['a m1 b', 'b m1 m2 s', 's m2 e2 c', 'c e2 e', 'e e2 e3', 'm2 m3 e2', 'm8 h t1 r', 'm8 r r2', 'r t1 a3 a2', 't1 t0 a3', 'm7 m6 n t2', 'n i t2', 'i i2 t2', 'i2 t3 t2', 'h m7 t2'];
const GRAIN = ['a q m11 m12', 'a m12 m13 m1', 'a a2 r q', 'q m10 m11', 'q r2 m9 m10', 'q r r2', 'r2 m8 m9', 'b s c', 'm3 m4 m5 e2', 'e2 m5 m6 n', 'e2 n i e3', 'h t2 t3 t1', 't1 t3 t0'];
const RIM = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13'];
/** How far back the mesh lies. */
const NET = -10;

/** Strokes of the letters, [along, up] in a square of one. */
const LETTERS: Record<string, Pt[][]> = {
  G: [[[1, 0.8], [0.8, 1], [0.2, 1], [0, 0.8], [0, 0.2], [0.2, 0], [1, 0], [1, 0.5], [0.55, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.32], [0.8, 0.32]]],
  B: [[[0, 0], [0, 1], [0.8, 1], [0.92, 0.77], [0.8, 0.54], [0, 0.54]], [[0.8, 0.54], [1, 0.28], [0.85, 0], [0, 0]]],
  Y: [[[0, 1], [0.5, 0.48], [1, 1]], [[0.5, 0.48], [0.5, 0]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.9, 0.5]]],
};

/** The steel behind the fans: one opening, wide at each fan and narrow between them. */
const MIDS = [114, 234, 354];
const opening = (): Pt[] => {
  const half: Pt[] = [[25, 44]];
  for (const c of MIDS) half.push([c - 40, 44], [c - 27, 57], [c + 27, 57], [c + 40, 44]);
  half.push([439, 44]);
  return [...half.map(([v, r]): Pt => [110 + r, v]), ...half.reverse().map(([v, r]): Pt => [110 - r, v])];
};

export const C301: CaseStyle = {
  front1: SEAM - 3,
  trayEnd: SEAM - 4,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 104,
    covers: HEX,
    vent: HEX,
    ventPts: [[103.7, 53.4], [189.6, 53.4], [189.6, 94.6], [198.3, 94.6], [198.3, 149.2], [189.6, 149.2], [189.6, 190.8], [103.7, 190.8], [103.7, 149.2], [95.4, 149.2], [95.4, 94.6], [103.7, 94.6]],
    ventScrews: [],
    cuts: [...([[91.7, 52.1, 96.5, 87.2], [196.5, 52.1, 201.3, 87.2], [91.7, 156.6, 96.5, 191.7], [196.5, 156.6, 201.3, 191.7], [174.9, 212, 201.5, 215.2], [174.9, 352.5, 201.5, 355.6]] as Rect[]).map((r): Hole => ({ r, rad: 1.5 }))],
    outline: [[1, 1], [W - 1, 1], [W - 1, LOW], [1, LOW]],
    screws: [25.7, 440.3],
    screwLen: 11,
  },
  tray: { bottom: SHROUD + 2 },
  shroud: { top: [{ r: [173, 40, 236, 58], rad: 2 }], side: [], open: 1, edge: 21 },
  front(k, _L, o) {
    const { m } = k;
    const grain = k.paint(k.shade(o.white ? -0.03 : 0.05), { roughness: 0.62 });
    const p = (n: string): [number, number, number] => [D + P[n]![2], P[n]![1], W - P[n]![0]];
    for (const [list, mat] of [[PLAIN, m.shell], [GRAIN, grain]] as const)
      for (const f of list) {
        const c = f.split(' ');
        for (const into of [true, false]) k.quad([p(c[0]!), p(c[1]!), p(c[2]!), p(c[3] ?? c[2]!)], mat, into);
      }
    // The window's edge, folded back to the mesh, and the mesh.
    RIM.forEach((n, i) => {
      const [a, b] = [p(n), p(RIM[(i + 1) % RIM.length]!)];
      for (const into of [true, false]) k.quad([a, b, [D + NET - 1, b[1], b[2]], [D + NET - 1, a[1], a[2]]], m.shell, into);
    });
    const edge = RIM.map((n): Pt => [P[n]![0], P[n]![1]]);
    k.mesh('front', edge, NET, HOLES, [], 0, m.shell);
    // The cheeks, the roof and the floor of the front, back to the steel.
    k.plate('side', [[SEAM + 0.3, 0.4], [434.6, 2], [450.6, 441], [448.4, LOW - 1], [SEAM + 0.3, LOW]], -1.4, 0, m.shell);
    const x = (a: number) => D - a;
    k.plate('far', [[x(SEAM + 0.3), 0.4], [x(SEAM + 0.3), LOW], [x(434.4), LOW - 1], [x(434.6), 453], [x(451.2), 23], [x(444), 2.4]], -1.4, 0, m.shell);
    k.plate('top', [[SEAM + 0.3, 0.4], [444, 0.4], [446, 23.6], [449, 177.4], [435, W - 0.4], [SEAM + 0.3, W - 0.4]], -1.8, -0.6, m.shell);
    k.plate('bottom', [[SEAM + 0.3, 0.4], [434, 0.4], [443, 15], [448.6, 194], [448, W - 0.4], [SEAM + 0.3, W - 0.4]], -1.4, 0, m.shell);
    // GIGABYTE down the right-hand panel, lit.
    const lit = o.light();
    [...'GIGABYTE'].reduce((v, ch) => {
      const w = ch === 'I' ? 3 : 7.2;
      for (const s of LETTERS[ch]!)
        s.slice(1).forEach((b, i) => {
          const a = s[i]!;
          const g = ([q, r]: Pt): Pt => [180.4 + r * 8, v + (ch === 'I' ? 1.5 : q * w)];
          bar(k, 'front', g(a), g(b), 1.8, -2.4, -1.9, lit);
        });
      return v + w + 2.7;
    }, 61);
    // The steel wall behind the fans: rows of slots for both sizes of fan, holes for the front's clips, three for cables.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const d = SEAM - 0.4 - D;
    const slots: [number, number, number][] = [63, 52.5].flatMap((u) =>
      ((u > 60 ? [[22.5, 60], [149, 187], [279, 316], [402, 439]] : [[22.5, 50], [56, 72], [156, 192], [276, 312], [396, 439]]) as Pt[]).flatMap(([a, b]) => [[110 - u, a, b], [110 + u, a, b]] as [number, number, number][]),
    );
    const cables: Rect[] = [[197.2, 71.1, 209.4, 109.4], [195.6, 199.7, 207.5, 242.8], [187.8, 380, 207.8, 390]];
    const clips: Pt[] = [[11.7, 29.7], [11.7, 49.7], [12.8, 162.2], [12.8, 182.2], [13.6, 286.4], [13.6, 306.1], [13.3, 416.4], [13.3, 436.1], [204.7, 29.4], [204.4, 48.9], [203.3, 156.7], [203.3, 175.6], [202.5, 274.4], [202.8, 294.2], [202.8, 398.9], [202.8, 418.1]];
    k.plate('front', [1, 1, W - 1, LOW], d - 1.4, d, m.shell, [{ pts: opening() }, ...slots.map(([u, a, b]) => pill([u - 2.1, a, u + 2.1, b])), ...cables.map((r): Hole => ({ r, rad: 2 })), ...clips.map((c): Hole => ({ c, rad: 3.4 }))]);
    line(k, 'front', box([35, 16.4, 182.5, 449.6]), d, 0.9);
    for (const v of [6, 459]) line(k, 'front', box([5, v - 4, 213, v + 4]), d, 0.7);
    for (const [u, v] of [[29.7, 48.1], [30.3, 204.2], [30.6, 264.4], [26.1, 370], [30.3, 418.1], [16.4, 395], [188.9, 46.9], [196.1, 341.4], [110.3, 3.3], [110.3, 453.1]] as Pt[]) screw(k, 'front', u, v, d, 2.2);
  },
  top(k) {
    const { m } = k;
    // One steel sheet, a tray pressed in it for the filter that magnets hold, six-sided holes under that.
    const f: Rect = [14.6, 60, 394.1, 204.2];
    k.plate('top', [0, 0.4, SEAM, W - 0.4], -1.6, 0, m.shell, [{ r: f, rad: 3 }]);
    const net: Rect = [f[0] + 8, f[1] + 11, f[2] - 8, f[3] - 11];
    k.plate('top', [f[0] - 1, f[1] - 1, f[2] + 1, f[3] + 1], -3.4, -2.2, m.shell, [{ r: net, rad: 2 }], 3);
    k.mesh('top', net, -2.8, { k: 'hex', p: 8.6, open: 0.7 }, [], 2, m.shell);
    const r: Rect = [f[0] + 0.8, f[1] + 0.8, f[2] - 0.8, f[3] - 0.8];
    k.mesh('top', r, -0.7, FINE, [], 3, m.shell);
    k.plate('top', r, -1.6, -0.4, m.shell, [{ r: [r[0] + 6, r[1] + 6, r[2] - 6, r[3] - 6], rad: 2 }], 3);
    // The row along the far edge: two square buttons of turned metal, two lights, the ports.
    const z = 18;
    for (const [x, s] of [[356.4, 7], [336.2, 4.4]] as Pt[]) {
      k.box('top', [x - s - 0.6, z - s - 0.6, x + s + 0.6, z + s + 0.6], 0, 0.3, m.dark);
      // Four triangles, light and dark by turns, as light falls on its turned face.
      const c: Pt[] = [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]];
      const [hi, lo] = [k.paint(k.shade(0.24), { metalness: 0.6, roughness: 0.35 }), k.paint(k.shade(-0.1), { metalness: 0.6, roughness: 0.35 })];
      c.forEach((a, i) => k.plate('top', [a, c[(i + 1) % 4]!, [x, z]], 0.3, 1, i % 2 ? hi : lo));
    }
    for (const w of [13.6, 21.6]) k.disc('top', 320.9, w, 1, 0, 0.1, m.dark);
    ports(k, 'top', 'u', z, [['usb', 306.4], ['jack', 289.6], ['jack', 275], ['usb', 258.5], ['c', 228]], 0);
  },
  bottom(k) {
    const { m } = k;
    // The floor: six-sided holes under the power supply and a filter below them that slides out of the back.
    const net: Rect = [22, 40, 196, 180];
    const up = FLOOR - k.floor;
    k.plate('bottom', [1, 1, SEAM - 2, W - 1], up - 1.2, up, m.shell, [{ r: net, rad: 3 }, ...at([222, 250, 278, 306, 334], [70, 158]).map(([x, z]) => pill([x - 8, z - 2, x + 8, z + 2]))]);
    k.mesh('bottom', net, up - 0.6, { k: 'hex', p: 9, open: 0.7 }, [], 3, m.shell);
    k.plate('bottom', [0.4, 0.4, SEAM, W - 0.4], up, 0, m.shell, [{ r: [12, 10, 398, W - 10], rad: 2 }]);
    k.plate('bottom', [16, 34, 202, 186], up + 0.4, 1.6, m.dark, [{ r: [21, 39, 197, 181], rad: 2 }], 2);
    k.mesh('bottom', [20, 38, 198, 182], 0.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    for (const x of [79, 138]) k.box('bottom', [x - 1.5, 38, x + 1.5, 182], 0, 1.4, m.dark);
    for (const [a, b] of [[58, 75], [129, 145]] as Pt[]) k.box('bottom', [a, W - 26, b, W - 2], 0, 2.6, m.shell);
    // Four feet, slanted towards the middle.
    const low = H - k.floor;
    for (const [x0, x1, x2, x3] of [[0.6, 56, 0.6, 47], [354, SEAM - 0.4, 363, SEAM - 0.4]] as const)
      for (const far of [true, false]) {
        const r = (a: number, p: number, b: number, q: number): Rect => (far ? [a, p, b, q] : [a, W - q, b, W - p]);
        k.taper('bottom', r(x0, 0.6, x1, 35), r(x2, 2.4, x3, 24), 0, low - 1.6, m.shell);
        k.box('bottom', r(x2 + 5, 6, x3 - 5, 20), low - 1.6, low, m.rubber);
      }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The frame the panels lie on: a rail along the top and the bottom, a lapped joint at each corner.
      const d = -5;
      k.plate(f, r(1.6, 1.8, SEAM - 1, LOW - 1), d - 1.2, d, m.shell, [{ r: r(14, 17, 397, 451), rad: 1 }]);
      for (const [a, b] of at([1.6, SEAM - 17], [1.8, LOW - 17])) {
        k.plate(f, r(a, b, a + 16, b + 16), d, d + 1, m.shell, [], 2);
        for (const [p, q] of [[5, 5], [11, 11]] as Pt[]) screw(k, f, x(a + p), b + q, d + 1, 1.9);
      }
      for (const a of [62, 150, 268, 352]) screw(k, f, x(a), 9.4, d, 1.9);
      if (far) k.plate('far', r(0.6, 0.6, SEAM - 0.6, LOW - 0.6), -1.6, 0, m.shell, [], 0.6);
      else if (!o.open) glassPanel(k, 'side', [0.6, 0.6, SEAM - 0.6, LOW - 0.6], -4, 0, [22, 23, 23, 23], 0.6, o.white ? m.shell : m.frit);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const z = k.trayZ;
    // Ridges pressed in the tray: round the place for the drives, and a small one beside it.
    line(k, 'tray', [[41.9, 217.7], [136.1, 217.7], [141.9, 227.4], [241.4, 227.4], [241.4, 320], [41.9, 320]], 0, 0.8);
    line(k, 'tray', box([171.4, 261.2, 181.6, 290]), 0, 0.7);
    for (const u of [1086, 1140]) line(k, 'tray', [[u / 3.4 - 11, 60], [u / 3.4 - 11, 352]], 0, 0.6, false);
    // Two sleds for small drives on the back of the tray, each on four rubber-ringed screws that show in front.
    for (const [a, us] of [[28, [45.8, 85.5]], [104, [120.5, 160.4]]] as [number, number[]][]) {
      k.plate('tray', [a, 230, a + 74, 320], -6.4, -5, m.shell, [], 2);
      for (const e of [a, a + 72.8]) k.box('tray', [e, 230, e + 1.2, 320], -15, -6.4, m.shell);
      for (const [u, v] of at(us, [254.4, 295.6])) {
        k.disc('tray', u, v, 3, 0, 1.2, m.dark);
        k.plate('tray', [u - 5.4, v - 5, u + 5.4, v + 16], -7.2, -6.4, m.shell, [], 5);
        k.disc('tray', u, v, 4.4, -9.4, -7.2, m.dark);
      }
    }
    // The fan and lighting hub beside them: a bare board, its plugs above and below.
    k.box('tray', [188, 258, 244, 312], -7, -5.4, k.paint('#15171b'));
    for (const [u, v] of [[196, 249], [236, 249], [198, 312], [214, 312], [230, 312]] as Pt[]) k.box('tray', [u - 5, v, u + 5, v + 11], -11, -4, m.dark);
    k.box('tray', [204, 278, 218, 292], -8.4, -7, m.dark);
    // The shroud's upper edge is folded to a slope; its side, a window at the power supply, goes on past the cut-away top to the front.
    const [a, e] = [330, SEAM - 6];
    k.plate('side', [6, SHROUD + 14, e, FLOOR - 1], -6.5, -5, m.shell, [{ r: [14, 389, 150, 453], rad: 2 }]);
    for (const into of [true, false]) k.quad([[6, SHROUD, W - 21], [e, SHROUD, W - 21], [e, SHROUD + 14, W - 5], [6, SHROUD + 14, W - 5]], m.shell, into);
    if (o.rad !== 'front') k.plate('top', [[a, z], [350, z], [a + 6, W - 21], [a, W - 21]], -SHROUD - 1.4, -SHROUD, m.shell);
    // Under it a black cage for two 3.5-inch drives on trays, open to the far side.
    for (const v of [380, 459]) k.box('top', [216, z - 14, 344, z + 118], -v - 1.2, -v, m.dark);
    for (const x of [216, 342.8]) k.plate('back', [z - 14, 380, z + 118, 460], -x - 1.2, -x, m.dark, [pill([44, 398, 74, 404]), pill([90, 398, 120, 404]), pill([44, 430, 74, 436]), pill([90, 430, 120, 436])]);
    for (const v of [386, 422]) {
      k.box('top', [219, z - 12, 341, z + 114], -v - 31, -v - 29.6, m.dark);
      k.box('top', [219, z - 14, 341, z - 12], -v - 30, -v - 6, m.dark);
      for (const x of [219, 337]) k.box('top', [x, z - 12, x + 3.4, z + 114], -v - 29.6, -v - 14, m.dark);
    }
    for (const w of [52, 168]) k.box('top', [24, w - 3, 176, w + 3], -FLOOR, -FLOOR + 3, m.rubber);
    // The back's pressed frames, the plate beside the card slots, and the side panels' grips.
    line(k, 'back', box([18.7, 15.2, 201.3, 42.3]), 0, 0.9);
    line(k, 'back', [[103.7, 53.4], [189.6, 53.4], [189.6, 94.6], [198.3, 94.6], [198.3, 149.2], [189.6, 149.2], [189.6, 190.8], [103.7, 190.8], [103.7, 149.2], [95.4, 149.2], [95.4, 94.6], [103.7, 94.6]], 0, 0.9);
    for (const r of [[88.5, 49, 99.4, 89.5], [193.5, 49, 204.1, 89.5], [88.5, 154, 99.4, 194.5], [193.5, 154, 204.1, 194.5]] as Rect[]) k.plate('back', r, 0, 0.7, m.shell, [pill([r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3])], 5);
    line(k, 'back', [[80.6, 212], [80.6, 197.8], [202, 197.8], [202, 205.2], [139.7, 205.2], [139.7, 216.6], [34, 216.6], [34, 364], [144.4, 364]], 0, 0.9, false);
    k.plate('back', [144.9, 207.4, 172.1, 359.9], 0.1, 1.1, m.shell);
    k.box('back', [142, 208.3, 144.9, 360.8], 0, 5.4, m.shell);
    line(k, 'back', box([175.8, 218.3, 201.3, 349.2]), 0, 0.9);
    for (const v of [1300, 1560, 1820]) screw(k, 'back', 158.2, v / 5.41 - 6.1, 1.1, 2.6);
    line(k, 'back', [[202, 365.4], [18.3, 365.4], [18.3, 453], [202, 453]], 0, 0.8);
    for (const u of [10, 209.4]) k.plate('back', [u - 5, 183, u + 5, 283], 0, 4.6, m.shell, [], 3);
    for (const [u, v] of [[23.1, 50.3], [23.1, 205.2], [23.1, 360.6], [200.2, 381.5], [200.2, 441.2], [110.2, 5], [109.6, 460.8]] as Pt[]) screw(k, 'back', u, v, 0, 1.9);
  },
};
