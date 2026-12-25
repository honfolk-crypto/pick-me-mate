/**
 * Antec's C7 ARGB: glass on the front and side with no post between, over a skirt of split square holes that wraps round
 * the corner under a grey strip with the ports. Three fans stand upright beside the board, and two doors cover the space
 * behind the tray. Read off the scale drawings in Antec's manual (their motherboard holes are at the standard spacing)
 * and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the steel back stands: the thumbscrews and the lid's grip stick out behind it. */
const BACK = 12;
/** Where the steel ends and the glass corner and the plastic column at the far side start. */
const FRONT = 452;
/** The lower edge of the glass, of the skirt under it, and of the body. */
const GLASS = 404.5;
const SKIRT = 464.5;
const BASE = 480;
/** The top of the power supply cover, and how its edges at the glass slope down. */
const COVER = 378.5;
const BEVEL: Pt = [16, 14];
/** Where the glass front ends at the far side's column. */
const COLUMN = 226.5;
/** Where the steel the side fans are screwed to stands, off the far side, and where the tray does. */
const WALL = 13.4;
const TRAY = 38;

/** Squares split by a bar, 10.4 mm apart on the back and 8 mm apart on the skirt. */
const BIG: Pattern = { k: 'half', p: 10.4, open: 0.67 };
const SMALL: Pattern = { k: 'half', p: 8.05, q: 8, open: 0.66 };
const FINE: Pattern = { k: 'square', p: 2.1, open: 0.42 };
const DOTS: Pattern = { k: 'dots', p: 5.57, open: 0.5 };

/** The two rubber grommets beside the board. */
const GROMMETS: Rect[] = [[286.5, 120, 301.5, 182], [286, 239, 301.5, 341]];
/** The loose plate in the power supply cover [from the back, from the far side]. */
const LID: Rect = [306, 45, 440, 79.5];
/** The rows of screw slots beside the side fans. */
const LONG: Pt[] = [[24, 117], [126.5, 208], [217, 298], [307, 387], [397.5, 457]];

export const C7_TRAY: TrayDetails = {
  open: [
    { r: [66, 49, 120, 83], rad: 3 },
    { r: [143.5, 49, 188, 83], rad: 3 },
    { r: [199.5, 49, 250, 83], rad: 3 },
    // Behind the processor.
    { r: [51, 89, 220, 226], rad: 8 },
    { r: [254, 85, 275.5, 223.5], rad: 3 },
    { pts: [[256, 239], [273.5, 239], [275.5, 241], [275.5, 333.5], [273, 336], [256.5, 336], [254, 333.5], [254, 322], [252, 317], [247, 315], [203, 315], [201, 313], [201, 299], [203, 297], [247, 297], [252, 295], [254, 290], [254, 241]] },
    { r: [41, 297.5, 190, 315], rad: 3 },
    { pts: [[46, 355.5], [76, 355.5], [78, 357], [188, 357], [191, 360], [191, 374], [188, 377], [46.5, 377], [43.5, 374], [43.5, 358]] },
    { pts: [[202, 353.5], [258, 353.5], [260, 355.5], [260, 360], [262, 362], [270, 362], [273, 365], [273, 374], [270, 377], [200, 377], [197, 374], [197, 366], [200, 362], [200, 355.5]] },
    { r: [46, 269, 62.5, 282], rad: 2.5 },
    ...GROMMETS.map((r) => ({ r, rim: 6.8, slit: 'zigzag' as const })),
  ],
  tiesU: [[43.5, 35.5, 21], [153.5, 35.5, 21], [268.5, 35.5, 21], [101.5, 335.5, 23], [162, 335.5, 23]],
  tiesV: [[38.5, 257, 21], [38.5, 335, 21], [235.5, 99, 22], [235.5, 212, 21], [235.5, 334.5, 21], [287.5, 98, 22], [287.5, 212.5, 22], [287.5, 362, 22]],
  screws: [[114.7, 268.5], [132, 268.5], [162, 268.5]],
  taps: [[53, 335], [282, 21]],
};

/** A flat round-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 2.6) => {
  k.disc(f, u, v, r + 0.9, d, d + 0.15, k.paint(k.shade(-0.25)));
  k.disc(f, u, v, r, d + 0.15, d + 0.8, k.m.metal, r - 0.5);
  k.disc(f, u, v, 0.9, d + 0.8, d + 0.85, k.m.dark);
};
/** The bent catch a panel snaps on to: a dark opening with a bar across. */
const snap = (k: CaseKit, f: FaceId, u: number, v: number, d: number, upright = false) => {
  const q = (a: number, b: number): Rect => (upright ? [u - b, v - a, u + b, v + a] : [u - a, v - b, u + a, v + b]);
  k.plate(f, q(12.7, 4.4), d, d + 0.15, k.m.dark, [], 0.6);
  k.plate(f, q(7.5, 2.8), d + 0.15, d + 1, k.m.inner, [], 0.6);
  for (const s of [-9.6, 9.6]) k.box(f, upright ? [u - 3.4, v + s - 1, u + 3.4, v + s + 1] : [u + s - 1, v - 3.4, u + s + 1, v + 3.4], d + 0.15, d + 1, k.m.inner);
};
/** A line pressed into a plate, along the edge of a rectangle. */
const line = (k: CaseKit, f: FaceId, q: Rect, rad: number, d: number, w = 1) =>
  k.plate(f, q, d, d + 0.12, k.paint(k.shade(-0.28)), [{ r: [q[0] + w, q[1] + w, q[2] - w, q[3] - w], rad: rad - w }], rad);

export const ANTEC_C7: CaseStyle = {
  front1: FRONT,
  trayEnd: 308.5,
  back: {
    slots: 7,
    slotW: 105,
    vent: { ...BIG, at: [120.6, 63] },
    ventPts: [[120.6, 63], [203.8, 63], [203.8, 115], [224.6, 115], [224.6, 156.6], [203.8, 156.6], [203.8, 208.6], [120.6, 208.6], [120.6, 156.6], [99.8, 156.6], [99.8, 115], [120.6, 115]],
    ventScrews: [],
    covers: { ...BIG, q: 10.16, at: [61, 232.5] },
    coverMat: 'shell',
    areas: [
      { r: [39.3, 19.7, 226.5, 50.9], p: { ...BIG, at: [39.3, 19.7] } },
      { r: [178.5, 228, 220.1, 363.2], p: { ...BIG, at: [178.5, 228] } },
    ],
    cuts: [99.5, 109.5, 214.5, 224.5].flatMap((u) => ([[62, 101.5], [169, 208.5]] as Pt[]).map(([a, b]): Hole => ({ r: [u - 2.5, a, u + 2.5, b], rad: 2.5 }))),
    sunk: { d: 13.5, pts: [[42, 62.5], [90, 62.5], [90, 226], [154.5, 226], [154.5, 371.5], [46, 371.5], [46, 226], [42, 226]] },
  },
  tray: { outline: [[14, 18.5], [304.5, 18.5], [304.5, COVER], [14, COVER]] },
  shroud: {
    open: 1,
    bevel: BEVEL,
    gap: 5.5,
    top: [
      { r: [30, 72.4, 435.6, 208], pts: [[30, 72.4], [300.4, 72.4], [300.4, 93.2], [435.6, 93.2], [435.6, 208], [30, 208]], p: { ...BIG, at: [30, 72.4] } },
      // Under the side fans: out for the end of a long radiator.
      { r: LID, rad: 2 },
      { r: [118, 45, 168, 60], rad: 7 },
      { r: [226, 45, 276, 60], rad: 7 },
    ],
    side: [],
    mat: 'inner',
  },
  shroudTo: [FRONT, FRONT],
  front(k, _L, o) {
    const { W, D, m } = k;
    // The glass, printed black (white) along the top and bottom and at the column.
    const top = 0.8;
    k.plate('front', [0, top, COLUMN, GLASS], -4, 0, m.glass);
    k.plate('front', [0.4, top, COLUMN, GLASS], -4.7, -4.1, m.frit, [{ r: [0.8, 26, 218.5, 379], rad: 1 }]);
    // The column at the far side, cut off at its foot, and the wall behind it that slopes in to the fans.
    k.plate('front', [[COLUMN + 0.4, 0], [W, 0], [W, 461], [W - 11, BASE], [COLUMN + 0.4, BASE]], FRONT - D, 0, m.shell);
    k.plate(k.corner([D - 6, W - 212], [FRONT, W - 200]), [0, 26, Math.hypot(D - 6 - FRONT, 12), 391], -1.4, 0, m.inner);
    k.box('front', [6, 2, W - 5, 26], FRONT - D, FRONT + 1.4 - D, m.inner);
    k.plate('front', [6, 2, COLUMN, 24.5], -9, -7.6, m.inner);
    // The cover of the power supply slopes down to the glass here too.
    k.quad([[FRONT, COVER, W - 5 - BEVEL[0]], [FRONT, COVER, 38], [478, COVER + BEVEL[1], 24], [478, COVER + BEVEL[1], W - 5]], m.inner);
    k.quad([[FRONT, COVER, W - 5 - BEVEL[0]], [478, COVER + BEVEL[1], W - 5], [FRONT, COVER + BEVEL[1], W - 5], [FRONT, COVER + BEVEL[1], W - 5]], m.inner);
    k.box('front', [5, COVER + BEVEL[1], COLUMN, GLASS], -7.4, -6, m.inner);
    // The strip with the buttons and ports, and the thin edge that runs on from it.
    const grey = k.paint(o.white ? '#a9abaf' : '#6d6a70', { metalness: 0.55, roughness: 0.42 });
    k.plate('front', [[0, GLASS + 0.4], [153, GLASS + 0.4], [137.5, 424.5], [0, 424.5]], -1.6, 0, grey);
    k.box('front', [153, GLASS + 0.4, COLUMN, GLASS + 1.8], -1.6, 0, grey);
    const y = 414.8;
    const steel = k.paint(o.white ? '#dfe0e2' : '#26262a', { metalness: 0.3, roughness: 0.5 });
    for (const [u, s] of [[19.6, 6.4], [42.4, 4]] as Pt[]) {
      k.plate('front', [u - s, y - s, u + s, y + s], 0, 0.1, m.dark, [], 1);
      k.plate('front', [u - s + 0.6, y - s + 0.6, u + s - 0.6, y + s - 0.6], 0.1, 0.8, steel, [], 0.7);
    }
    k.ring('front', 19.6, y, 1.8, 0.35, 0.85, k.paint('#9a9da2'));
    ports(k, 'front', 'u', y, [['c', 62.5], ['jack', 79], ['usb', 97], ['usb', 121]], 0);
    // The skirt: split holes that rise beside the strip, and the slanted grip at its far end.
    const net: Pt[] = [[10, 428.9], [146.8, 428.9], [152.8, 420.9], [217.5, 420.9], [217.5, 434], [195, 460.9], [10, 460.9]];
    k.plate('front', [[0, 425.2], [139, 425.2], [154.5, 407], [COLUMN, 407], [COLUMN, 432], [195.5, SKIRT], [0, SKIRT]], -1.8, 0, m.shell, [{ pts: net }]);
    k.mesh('front', net, -0.9, { ...SMALL, at: [10, 428.9] });
    k.plate('front', [[COLUMN, 432], [COLUMN, SKIRT], [195.5, SKIRT]], -9, -8, m.dark);
    for (const [a, b, w] of [[201.5, 438, 2.6], [212, 447.5, 6]] as [number, number, number][]) bar(k, 'front', [a, SKIRT - 0.6], [COLUMN - 1, b], w, -8, -1, m.shell);
    k.plate('front', [[0, SKIRT + 0.4], [COLUMN, SKIRT + 0.4], [COLUMN, BASE], [0, BASE]], 473 - D, -0.6, m.shell);
  },
  top(k) {
    const { W, D, m } = k;
    const f: Rect = [19.5, 42.5, 477, 198.5];
    k.plate('top', [BACK, 0, D, W], -1.6, 0, m.shell, [{ r: f }], 0.8);
    k.mesh('top', f, -0.8, FINE);
    for (const q of [[0, 1.4], [W - 1.4, W]] as Pt[]) k.box('top', [BACK, q[0], FRONT, q[1]], -5, -1.6, m.shell);
    // The steel roof: a wide opening with two bars across it, screw slots along both sides, and small holes at the far one.
    const slots = [82, 102, 207].flatMap((z) => ([[44, 129], [141, 230], [238, 324], [335, 419]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.4, b, z + 2.4], rad: 2.4 })));
    const small: Rect = [44, 58, 421, 70.6];
    k.plate('top', [BACK + 2, 5, FRONT, W - 5], -8, -6.6, m.inner, [{ r: [44, 113, 421, 196], rad: 3 }, { r: small }, ...slots]);
    k.mesh('top', small, -7.2, { k: 'half', p: 6.3, open: 0.6 }, [], 0, m.inner);
    for (const x of [167.5, 289.5]) k.box('top', [x, 113, x + 4, 196], -8, -6.6, m.inner);
  },
  bottom(k, _L, o) {
    const { W, D, m } = k;
    // Five rows of thirteen square holes, each split by a bar, with a fine filter behind.
    const [x0, z0, p, s] = [40.2, 44.6, 31.1, 27.8];
    const cells = Array.from({ length: 65 }, (_, i): Rect => {
      const [x, z] = [x0 + (i % 13) * p, z0 + Math.floor(i / 13) * p];
      return [x, z, x + s, z + s];
    });
    k.plate('bottom', [BACK, 0, 473, W], -1.6, 0, m.shell, [{ r: [36, 41, 446, 200] }], 1);
    k.plate('bottom', [28, 31, 467, 209.5], 0, 1.8, m.shell, [...cells.map((r): Hole => ({ r, rad: 2 })), { r: [455.5, 36, 464, 204], rad: 1.5 }], 2);
    k.box('bottom', [455, 35, 464.5, 205], -1.4, -0.2, m.dark);
    for (const [a, b, c, e] of cells) bar(k, 'bottom', [a, e], [c, b], 3, 0, 1.8, m.shell);
    k.mesh('bottom', [36, 41, 446, 200], -0.9, { k: 'square', p: 1.8, open: 0.4 }, [], 0, o.white ? k.paint('#c9cbce') : m.dark);
    // The rails between the feet, a screw in each, and the feet, their ends sloping.
    for (const far of [true, false]) {
      const z = (a: number, b: number): Pt => (far ? [a, b] : [W - b, W - a]);
      const [a, b] = z(1, 30);
      k.box('bottom', [100, a, 384, b], 0, 3.4, m.shell);
      const [a1, b1] = z(4, 28);
      k.box('bottom', [106, a1, 378, b1], 3.4, 10, m.shell);
      screw(k, 'bottom', 243, far ? 18 : W - 18, 10, 3.2);
      for (const [x, x1, y, y1] of [[BACK, 116, 30, 97], [368, 473, 387, 454]] as [number, number, number, number][]) {
        const [c, e] = z(1.5, 29);
        k.taper('bottom', [x, a, x1, b], [y, c, y1, e], 3, 21.8, m.shell);
        k.box('bottom', [x, a, x1, b], 0, 3, m.shell);
        const [g, h] = z(4, 27.5);
        k.plate('bottom', [y + 3.5, g, y1 - 2.5, h], 21.8, 24, m.rubber, [], 1.5);
        // The panel sunk in its outer side.
        const f: FaceId = far ? 'far' : 'side';
        const u = (v: number) => (far ? D - v : v);
        const edge: Pt[] = [[x + 5, 483.8], [x1 - 6, 483.8], [y1 - 1, 498.5], [y + 2, 498.5]];
        edge.forEach((q, i) => {
          const n = edge[(i + 1) % 4]!;
          bar(k, f, [u(q[0]), q[1]], [u(n[0]), n[1]], 0.9, -1, -0.7, k.paint(k.shade(-0.35)));
        });
      }
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The frame behind the glass: a rail along the top and the bottom and a post at the back, cut back beside the slots.
    const d = -5.4;
    const top: Hole[] = [{ c: [240, 9.5], rad: 4 }, { c: [351, 9.5], rad: 4 }];
    k.plate('side', [[BACK, 1.8], [FRONT, 1.8], [FRONT, 25], [441, 25], [427, 17.8], [31, 17.8], [31, 205], [19, 224], [19, 355], [31, 371], [31, 391.5], [FRONT, 391.5], [FRONT, GLASS], [BACK, GLASS]], d - 1.4, d, m.inner, top);
    screw(k, 'side', 24, 11, d);
    k.plate('side', [429, 6, 448, 16], d, d + 0.5, m.inner, [], 5);
    for (const x of [434, 443]) k.disc('side', x, 11, 1.9, d + 0.5, d + 0.7, m.dark);
    for (const x of [76.7, 402.5]) snap(k, 'side', x, 9.5, d);
    for (const x of [45.5, 175.5, 306, 436]) screw(k, 'side', x, 399, d, 3.6);
    for (const x of [55, 399]) k.box('side', [x, 394.5, x + 15.4, 403.5], d, d + 1, m.inner);
    if (!o.open) glassPanel(k, 'side', [BACK + 0.4, 2, D - 0.2, GLASS], -4, 0, [28, 24, 0.5, 27], 0.8);
    // The skirt under it: the strip from the front with the maker's name, the holes, and the pressed corner at the back.
    const grey = k.paint(o.white ? '#a9abaf' : '#6d6a70', { metalness: 0.55, roughness: 0.42 });
    k.plate('side', [[BACK, GLASS + 0.4], [394, GLASS + 0.4], [410.5, 425], [D - 1.6, 425], [D - 1.6, SKIRT], [473, SKIRT], [473, BASE], [BACK, BASE]], -1.6, -0.4, m.shell, [{ pts: [[51.4, 421], [394, 421], [407, 427], [471.4, 427], [471.4, 460.6], [51.4, 460.6]] }]);
    const net: Pt[] = [[51.4, 421], [397, 421], [404, 429], [476, 429], [476, 461], [58, 461], [51.4, 453]];
    k.plate('side', [[33, 407], [392.5, 407], [410, 425.4], [D, 425.4], [D, SKIRT], [44, SKIRT], [35, 456.5], [35, 428.5], [33, 424]], -0.4, 0, m.shell, [{ pts: net }]);
    k.mesh('side', net, -0.7, { ...SMALL, lean: 1, at: [51.4, 421] });
    k.plate('side', [[393.5, GLASS + 0.4], [D, GLASS + 0.4], [D, 425], [410.4, 425]], -1.6, 0, grey);
    k.box('side', [BACK, GLASS + 0.3, 393.5, GLASS + 1.6], -1.6, 0, grey);
    k.text('side', 'Antec', 443.6, 414.8, 8.2, 0.1, { weight: 500, spacing: 0.05, color: o.white ? '#f4f4f5' : '#d3d3d6' });
    const cut = k.paint(k.shade(-0.4));
    for (const [a, b] of [[[20.6, 407], [20.6, 422]], [[20.6, 422], [35, 436.5]], [[35, 436.5], [35, 456.5]], [[35, 456.5], [44, 464.8]], [[44, 464.8], [D, 464.8]]] as [Pt, Pt][]) bar(k, 'side', a, b, 0.7, -0.4, 0.05, cut);
    // The far panel, fine mesh in front of the fans and the drive plate.
    const nets: Rect[] = [[D - 444.5, 31.5, D - 312.5, 455], [D - 172, 31.5, D - 39.5, 455]];
    k.plate('far', [D - FRONT + 0.6, 2, D - BACK, BASE], -1.4, 0, m.shell, nets.map((r) => ({ r })), 0.6);
    for (const r of nets) k.mesh('far', r, -0.7, FINE);
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    const inner = m.inner;
    // Everything behind the tray and the fans stands in one plane, seen from the glass side and through the far panel.
    const d = WALL - TRAY;
    const dots = (q: Rect) => k.mesh('tray', q, d - 0.7, { ...DOTS, at: [q[0], q[1]] }, [], 0, inner);
    // The steel the side fans are screwed to.
    const low: Rect = [330.5, 386.5, 419.6, 458.9];
    const slots = [321.5, 426.5].flatMap((x) => LONG.map(([a, b]): Hole => ({ r: [x - 2.6, a, x + 2.6, b], rad: 2.6 })));
    k.plate('tray', [306, 18, FRONT, 478], d - 1.4, d, inner, [{ r: [331, 24.5, 417, 380], rad: 7 }, { r: low }, ...slots]);
    dots(low);
    for (const [x, y] of [[440, 16], [443.5, 32], [444.5, 68], [444.5, 198], [444.5, 328.5], [444.5, 438.5], [441, 470]] as Pt[]) k.disc('tray', x, y, 3.2, d, d + 0.6, m.metal);
    // The door with the drive plates on it, and the plain one with a grip beside it.
    const fields: Rect[] = [[79.8, 44, 163.4, 116.4], [79.8, 133.5, 163.4, 211.5], [79.8, 230.5, 163.4, 330.8], [79.8, 347, 163.4, 430.5]];
    const at: Pt[] = [[100, 46.5], [176.5, 46.5], [100, 108.5], [176.5, 108.5], [100, 124.5], [144.5, 124.5], [176.5, 124.5], [100, 186.5], [176.5, 186.5], [100, 220.5], [144.5, 220.5], [100, 252.5], [176.5, 252.5], [100, 314.5], [176.5, 314.5], [100, 338.5], [144.5, 338.5], [176.5, 338.5], [100, 400.5], [176.5, 400.5], [100, 434], [144.5, 434]];
    k.plate('tray', [40, 25.5, 193, 463], d - 1.4, d, inner, fields.map((r) => ({ r })), 1);
    for (const q of fields) dots(q);
    for (const [x, y] of at) {
      k.disc('tray', x, y, 5.8, d - 1.6, d + 1.4, inner, 4.6);
      k.disc('tray', x, y, 2.4, d + 1.4, d + 1.5, m.dark);
      k.disc('far', D - x, y, 5.6, -WALL + 1.5, -WALL + 1.7, inner);
      k.disc('far', D - x, y, 2.4, -WALL + 1.7, -WALL + 1.8, m.dark);
    }
    k.plate('tray', [195, 25.5, 303, 469], d - 1.4, d, inner, [], 1);
    k.box('tray', [189, 28, 192.6, 462], d, d + 5, inner);
    k.plate('tray', [198, 215, 210.5, 279], d - 3, d + 0.6, k.paint(k.shade(-0.2, inner)), [], 2);
    // The hub for fans and lights on the back of the tray.
    const hub = k.paint('#15171a', { roughness: 0.6 });
    k.box('tray', [98, 238, 190, 262], -8, -6.4, hub);
    for (const y of [243, 257]) for (let x = 103; x < 182; x += 13) k.box('tray', [x, y - 3, x + 9, y + 3], -13, -8, m.dark);
    // On the cover: the loose plate under the side fans, and rims round the cable openings.
    if (L.shroud) {
      k.box('top', [18, TRAY, 306, 43.5], -COVER - 1.5, -COVER, inner);
      if (o.rad !== 'side') {
        k.plate('top', LID, -COVER - 1.5, -COVER - 0.2, inner, [], 2);
        k.box('top', [306, TRAY, FRONT, 43.5], -COVER - 1.5, -COVER, inner);
        line(k, 'top', [LID[0] + 6, LID[1] + 5, LID[2] - 6, LID[3] - 5], 10, -COVER - 0.2);
      }
      for (const x of [116, 224]) k.plate('top', [x, 43, x + 54, 62], -COVER, -COVER + 0.8, inner, [{ r: [x + 2, 45, x + 52, 60], rad: 7 }], 9);
    }
    // On the back: the strip between the ports' opening and the slots', pads round the vents, and the power supply's plate.
    k.box('back', [42, 225.2, 90, 229.3], -1.5, 0, m.shell);
    k.box('back', [90, 226, 154.5, 229.3], -1.5, 0, m.shell);
    for (const u of [93.8, 209]) for (const v of [58.5, 165.5]) line(k, 'back', [u, v, u + 21.6, v + 46.5], 4, 0, 1.2);
    const mark = k.paint(k.shade(-0.28));
    const cross: Pt[] = [[118, 57.5], [206.5, 57.5], [206.5, 107.5], [228.5, 107.5], [228.5, 163], [206.5, 163], [206.5, 212.5], [118, 212.5], [118, 163], [95.5, 163], [95.5, 107.5], [118, 107.5]];
    cross.forEach((p, i) => bar(k, 'back', p, cross[(i + 1) % cross.length]!, 1, 0, 0.12, mark));
    line(k, 'back', [175, 224.5, 224, 366.5], 6, 0, 1.4);
    line(k, 'back', [34, 377, 219.5, 479.5], 3, 0, 1.4);
    for (const [u, v0, v1] of [[45.5, 384, 419], [209, 384, 419], [45.5, 445, 477], [209, 445, 477]] as [number, number, number][]) line(k, 'back', [u - 4.5, v0, u + 4.5, v1], 4, 0, 1);
    for (const u of [43.5, 209]) (k.disc('back', u, 432, 2.8, 0, 4, m.metal), k.disc('back', u, 432, 6, 4, 11.8, m.dark, 5.6));
    for (const [u, v] of [[34.6, 66], [34.6, 218], [94.8, 222.3], [95.6, 53.8], [41.5, 235], [41.5, 362.3], [169, 235], [169, 362.3], [225.5, 402], [225.5, 471]] as Pt[]) screw(k, 'back', u, v, 0, 1.7);
    for (const v of [213.5, 358.5]) {
      k.plate('back', [18, v - 10, 28, v + 10], 0, 0.15, m.dark, [], 1);
      for (const u of [18, 25.5]) k.plate('back', [u, v - 10, u + 2.6, v + 10], 0.15, 1.4, m.shell, [], 1.2);
    }
    // The lid's grip, and the clips at both edges that hold the panels.
    k.box('back', [54, 6, 185, 9.6], 0, 5.6, m.shell);
    k.plate('back', [54, 6, 185, 18.6], 4.4, 5.6, m.shell, [], 2);
    for (const u of [5.6, W - 10.6]) k.plate('back', [u, 32, u + 5, 57], 0, 0.8, m.dark, [], 1.5);
    // Each card slot's screw, on the bracket that faces the glass side.
    for (let i = 0; i < 7; i++) screw(k, 'side', 21, 229 + i * 20.32, 153 - W, 2.6);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
  },
};
