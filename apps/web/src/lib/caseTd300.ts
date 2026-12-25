/**
 * Cooler Master's MasterBox TD300 Mesh: a front of flat facets round a mesh pressed into diamonds. Read off the scaled
 * drawings in Cooler Master's manual; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { badge } from './caseMasterFrame600';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** [from the back, down, from the glass side] */
type P3 = [number, number, number];

/** Where the steel body ends, where the front piece starts, and its face. */
const BODY = 365;
const FRONT = 371;
const FACE = 417;
/** The body's underside, and the edge between the glass and the painted panel under it. */
const FLOOR = 410;
const COVER = 313;

const HEX: Pattern = { k: 'hex', p: 8, open: 0.66 };

export const TD300_TRAY: TrayDetails = {
  open: [
    { r: [267.5, 108, 307.5, 215], rad: 10, rim: 8, slit: 'chevron' },
    { r: [267.5, 229, 307.5, 306], rad: 10, rim: 8, slit: 'chevron' },
  ],
  cuts: [
    { r: [41, 83.5, 220.5, 211.5], rad: 7 },
    { r: [108, 254, 153.5, 276], rad: 4 },
    { r: [26, 38.5, 68, 58.5], rad: 3 },
    { r: [132, 38.5, 174, 58.5], rad: 3 },
    { r: [328, 149, 344, 184], rad: 2 },
    { r: [271, 69, 284, 79], rad: 0.5 },
    { r: [297, 73, 303, 79], rad: 0.5 },
  ],
  tiesV: [[21.5, 96, 21], [21.5, 201, 21], [244, 96, 21], [244, 217.5, 21], [330.5, 96, 21], [330.5, 266, 21]],
  tiesU: [[100, 56, 21], [312.5, 56, 21]],
  taps: [[49, 228], [111, 228], [149, 228], [211, 228], [49, 304], [111, 304], [149, 304], [211, 304]],
  screws: [[244, 143], [244, 172.5]],
  press: [[42, 219, 120, 236], [141, 219, 220, 236], [42, 295.5, 120, 313], [141, 295.5, 220, 313]],
};

/** The front piece's flat facets, the half on the glass side: its base at the body, and the rim round the mesh. */
function facets(k: CaseKit) {
  const { W, m } = k;
  const T: P3 = [FRONT, 0, 0];
  const P: P3 = [FRONT, 107.5, 0];
  const Q: P3 = [FRONT, 310.5, 0];
  const R: P3 = [FRONT, FLOOR, 0];
  const S: P3 = [FRONT, 418.5, 7];
  const A: P3 = [FACE, 26, 50];
  const B: P3 = [FACE, 54, 30];
  const C: P3 = [FACE, 126, 30];
  const D: P3 = [409, 153.5, 35];
  const E: P3 = [409, 253, 35];
  const F: P3 = [FACE, 281.5, 30];
  const G: P3 = [FACE, 370, 30];
  const H: P3 = [FACE, 386, 46.5];
  const I: P3 = [FACE, 390, 105];
  const M: P3 = [392.8, 405, 105];
  const L: P3 = [392.8, 405, 62];
  const K: P3 = [FRONT, 418.5, 47.5];
  const shapes: P3[][] = [[T, A, B], [T, B, C, P], [P, C, D], [P, D, E, Q], [Q, E, F], [Q, F, G, R], [R, G, H, S], [H, I, M, L], [H, L, K, S]];
  // The rim's inner wall, down to the mesh.
  const rim = [A, B, C, D, E, F, G, H, I];
  rim.slice(1).forEach((q, i) => {
    const p = rim[i]!;
    const into = ([x, y, w]: P3): P3 => [Math.min(x, 409) - 1, y + (y < 200 ? 1 : -1), w + (w < 104 ? 2 : 0)];
    shapes.push([p, q, into(q), into(p)]);
  });
  for (const mirror of [false, true])
    for (const s of shapes) {
      const pts = s.map(([x, y, w]): P3 => [x, y, mirror ? w : W - w]);
      k.quad(pts.length === 3 ? [...pts, pts[0]!] : pts, m.shell);
    }
  k.quad([[FRONT, 0, 0], [FRONT, 0, W], [FACE, 26, W - 50], [FACE, 26, 50]], m.shell);
  k.quad([[FACE, 26, 50], [FACE, 26, W - 50], [408, 27, W - 52], [408, 27, 52]], m.shell);
}

/** The mesh: big diamonds standing out of it in two lights, with the ridges between them. */
function diamonds(k: CaseKit, white: boolean) {
  const d = 411 - k.D;
  const sheet: Pt[] = [[52, 28], [k.W - 52, 28], [k.W - 32, 55], [k.W - 32, 126], [k.W - 37, 153], [k.W - 37, 253], [k.W - 32, 281], [k.W - 32, 369], [k.W - 48, 384], [k.W / 2, 388], [48, 384], [32, 369], [32, 281], [37, 253], [37, 153], [32, 126], [32, 55]];
  const fine: Pattern = { k: 'round', p: 2.6, open: 0.32 };
  const grey = white ? ['#8d9092', '#a2a5a7', '#7b7e80'] : ['#1b1c1f', '#3d4046', '#101113'];
  const mats = grey.map((c) => k.paint(c, { metalness: 0.45, roughness: 0.42 }));
  k.mesh('front', sheet, d, fine, [], 0, mats[0]!);
  // Diamonds in columns 38.2 mm apart, 109.2 mm down a column; a pair of ridges runs along every slant.
  for (const [col, y0] of [[67.2, 105], [143.5, 105], [105.4, 50.5], [105.4, 159.6]] as const)
    for (let y = y0 === 159.6 ? 159.6 : y0; y < 380; y += 109.2) {
      const h = Math.min(37.5, y - 30, 383 - y);
      const w = 26;
      const cut = (1 - h / 37.5) * w;
      const top = h < 37.5 && y < 100;
      const low = h < 37.5 && !top;
      const pts: Pt[] = [...(top ? [[col - cut, y - h], [col + cut, y - h]] as Pt[] : [[col, y - 37.5]] as Pt[]), [col + w, y], ...(low ? [[col + cut, y + h], [col - cut, y + h]] as Pt[] : [[col, y + 37.5]] as Pt[]), [col - w, y]];
      if (y0 !== 159.6 || y < 160) k.mesh('front', pts, d + 0.8, fine, [], 0, mats[y0 === 105 ? 1 : 2]!);
      line(k, 'front', pts, d + 1, 0.7);
    }
}

export const TD300: CaseStyle = {
  front1: BODY,
  trayEnd: 348,
  inner: 'shell',
  back: {
    slots: 4,
    vent: HEX,
    ventPts: [[95, 66], [172, 66], [172, 109], [186, 122], [186, 152], [172, 164], [172, 209], [95, 209], [95, 164], [81, 152], [81, 122], [95, 109]],
    ventScrews: [],
    cuts: [81.8, 186.2].flatMap((z) => [[64, 106], [169, 211]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.3 }))),
    areas: [{ r: [38, 23, 169, 49], p: HEX }, { r: [151, 235, 185, 297], p: HEX }],
    covers: { k: 'bars', p: 7, open: 0.6 },
    coverMat: 'dark',
    slotW: 102,
    screws: [],
    sunk: { d: 11.5, pts: [[24, 58], [192, 58], [192, 218], [138, 218], [138, 310.6], [24, 310.6]] },
  },
  tray: { bottom: COVER - 1 },
  shroud: {
    top: [
      { r: [42, 24, 120, 38], rad: 3 },
      { r: [141, 24, 220, 38], rad: 3 },
      { r: [60, 60, 200, 170], p: { k: 'round', p: 6, open: 0.4 }, rad: 3 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    facets(k);
    diamonds(k, o.white);
    badge(k, W / 2, 269, 411 - D + 1.2, k.paint('#0d0e10', { roughness: 0.4 }), '#f1f2f4');
    // The seam against the body, and the sides back to it.
    for (const s of ['side', 'far'] as const) k.box(s, s === 'side' ? [BODY + 0.8, 0.3, FRONT, FLOOR] : [D - FRONT, 0.3, D - BODY - 0.8, FLOOR], -3, 0, m.shell);
    k.box('top', [BODY + 0.8, 0.3, FRONT, W - 0.3], -3, 0, m.shell);
    // The ports on the sloping top: reset, two sockets for sound, the hexagon that is the power button, two USB and a light.
    const f = k.slope([FRONT, 0], [FACE, 26]);
    const v = 20.5;
    k.plate(f, [47.5, v - 3, 54.5, v + 3], 0, 0.8, m.shell, [], 1);
    const key = (n: number): Pt[] => [[106 - 11 * n, v - 5 * n], [106, v - 8 * n], [106 + 11 * n, v - 5 * n], [106 + 11 * n, v + 5 * n], [106, v + 8 * n], [106 - 11 * n, v + 5 * n]];
    k.plate(f, key(1), 0, 0.5, m.trim);
    k.plate(f, key(0.86), 0.5, 1.2, m.shell);
    ports(k, f, 'u', v, [['jack', 65.5], ['jack', 82], ['usb', 131], ['usb', 154], ['led', 169]], 0.1);
    // The steel behind it: two openings and columns of slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const u of [42.7, 52.5]) for (const c of [u, W - u]) for (let y = 34; y < 380; y += 60) slots.push({ r: [c - 2.2, y, c + 2.2, y + 50], rad: 2.1 });
    k.plate('front', [2, 2, W - 2, FLOOR - 2], BODY - D - 1.4, BODY - D, m.inner, [{ r: [60, 24, W - 60, 207], rad: 4 }, { r: [60, 215, W - 60, 394], rad: 4 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // Its two feet, seen from the side.
    for (const s of ['side', 'far'] as const) {
      const foot: Pt[] = [[317, FLOOR], [FRONT, FLOOR], [FRONT, 418.5], [325, 418.5]];
      k.plate(s, s === 'side' ? foot : foot.map(([x, y]): Pt => [D - x, y]), -47.5, -7, m.shell);
      k.box('bottom', s === 'side' ? [331, W - 28, 349, W - 9] : [331, 9, 349, 28], 418.5 - k.floor, k.H - k.floor, m.rubber);
    }
  },
  top(k, _L, o) {
    const { W, m } = k;
    // The lid: a steel frame round one sheet of mesh, with the rails for the fans under it.
    const r: Rect = [13, 21, 351, W - 21];
    k.plate('top', [0.4, 0.4, BODY, W - 0.4], -1.4, 0, m.shell, [{ r, rad: 2 }], 0.6);
    k.mesh('top', r, -1, { k: 'round', p: 2.6, open: 0.4 }, [], 2, o.white ? k.paint('#8d9092', { metalness: 0.3, roughness: 0.5 }) : m.dark);
    const slots: Hole[] = [];
    for (const z of [48.5, 58, 162, 171.7]) for (let x = 34; x < 320; x += 62) slots.push({ r: [x, z + 14 - 2.2, x + 50, z + 14 + 2.2], rad: 2.1 });
    k.plate('top', [4, 30, 346, W - 4], -11.6, -10.4, m.inner, [{ r: [26, 82, 324, 170], rad: 3 }, ...slots.filter((h) => 'r' in h && h.r[3] < W - 8)]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, H, m } = k;
    const d = FLOOR - k.floor;
    const vent: Rect = [26, 48, 170, 178];
    const cage: Hole[] = [215, 268, 321].flatMap((x) => [58, 152].map((z): Hole => ({ r: [x - 12, z - 2.2, x + 12, z + 2.2], rad: 2.1 })));
    k.plate('bottom', [0.5, 0.8, BODY, W - 0.8], d - 1.4, d, m.shell, [{ r: vent, rad: 2 }, ...cage], 0.6);
    k.mesh('bottom', vent, d - 0.7, HEX, [], 2);
    k.plate('bottom', [18, 40, 178, 186], d, d + 2, m.dark, [{ r: vent, rad: 3 }], 3);
    k.mesh('bottom', vent, d + 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    for (const z of [19, W - 19]) k.taper('bottom', [14, z - 11.5, 37.5, z + 11.5], [16, z - 9.5, 35.5, z + 9.5], d, H - k.floor, m.rubber);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [0.5, 1, BODY, COVER - 0.4], -4, 0, [21, 31, 20, 28], 1, k.paint('#08090b', { roughness: 0.3 }));
    k.plate('side', [0.5, COVER + 0.3, BODY, FLOOR], -1.4, 0, m.shell);
    k.plate('far', [D - BODY, 1, D - 0.5, FLOOR], -1.4, 0, m.shell);
    // Its grip, a fold that stands out at the back.
    k.plate('back', [3.5, 157, 13.5, 267], 0, 4.6, m.shell, [], 5);
    for (const y of [41.5, 380]) thumb(k, 'back', 9, y, 12);
    for (const y of [33, 285]) thumb(k, 'back', 197, y, 5);
  },
  inside(k, L, o) {
    const { D, m } = k;
    sideFrame(k, BODY - 1, [17, 22, 348, COVER], 2, 2);
    for (const x of [28, 148, 268]) k.box('side', [x, 12, x + 30, 16], -4.6, -4.5, m.dark);
    for (const [x, y] of [[11, 21], [354, 21], [14, 10], [333, 10], [13, 40.5], [352, 40.5], [13, 298.5], [352, 298.5]] as Pt[]) screw(k, 'side', x, y, -4.6, 1.8);
    k.plate('far', [D - BODY, 2, D - 2, FLOOR - 2], -4, -2.8, m.inner, [{ r: [D - 348, 22, D - 17, 396], rad: 2 }]);
    // The bracket at the top of the tray for the lighting hub.
    k.plate('tray', [242, 46, 348, 62], 0, 1.4, m.inner, ([[257, 46, 266, 46], [336, 46, 345, 46], [249, 58, 266, 58], [327, 58, 345, 58]] as Rect[]).map((r): Hole => ({ r, rad: 1.9 })), 2);
    // The drive cage under the cover, with two trays.
    for (const z of [44, 152]) k.plate('far', [D - 318, 332, D - 212, FLOOR - 2], -z - 1.2, -z, m.inner, [{ r: [D - 306, 344, D - 224, 398], rad: 3 }]);
    for (const y of [346, 378]) k.box('top', [214, 46, 316, 151], -y - 24, -y, k.paint(o.white ? '#c9ccd0' : '#141517', { roughness: 0.8 }));
    // The back: the frame round the fan's place, the plate beside the cards, the seams and the screws.
    const deep = k.corner([k.rx + 11.5, k.W], [k.rx + 11.5, 0]);
    line(k, deep, [[89, 64], [178, 64], [178, 105], [188.5, 115], [188.5, 158], [178, 168], [178, 210], [89, 210], [89, 168], [78, 158], [78, 115], [89, 105]], 0, 1);
    line(k, 'back', box([145, 228, 191, 303]), 0, 1);
    line(k, 'back', box([37.5, 320, 190, 405.5]), 0, 1.2);
    line(k, 'back', [[24, 306], [137, 306], [137, 313.5], [192, 313.5], [192, 405]], 0, 0.8, false);
    line(k, 'back', [[14, 12], [14, 408]], 0, 0.7, false);
    line(k, 'back', [[14, 21], [192, 21]], 0, 0.8, false);
    // The two lower slot covers are solid, to be broken out.
    for (const i of [2, 3]) {
      if (L.taken && i >= L.taken[0] && i <= L.taken[1]) continue;
      const y = L.bd.y + 168.5 + i * 20.32;
      k.box(deep, [L.boardZ + 4, y - 8.9, L.boardZ + 102, y + 8.9], -0.1, 0.4, m.shell);
      for (const u of [50, 113]) (k.box(deep, [u - 3.5, y - 0.8, u + 3.5, y + 0.8], 0.4, 0.5, m.dark), k.box(deep, [u - 0.8, y - 3.5, u + 0.8, y + 3.5], 0.4, 0.5, m.dark));
    }
    for (const [z, y] of [[18, 16.5], [104, 16.5], [186, 16.5], [18, 45], [34.5, 45], [18, 76], [18, 193], [18, 292], [149, 223], [185, 223], [149, 309], [185, 309], [68.5, 310.5], [19, 330], [19, 402], [198, 330], [198, 402]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};
