/**
 * SilverStone's SETA A1: a mid tower with a plain sheet of brushed aluminium bent round both front corners, standing ahead of a
 * white or black plastic nose so air gets in above and below it. Two 200 mm fans sit behind. Read off photos of every side laid
 * flat: the motherboard's standoffs set the scale inside, the card slots' pitch at the back. Sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { across, nose, wrap, type Edge } from './caseSetaA2';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [432, 225, 470];
/** Where the steel ends and the nose starts, the shroud's top and the end of its full width, and the floor. */
const [SEAM, SHROUD, END, FLOOR] = [382, 344, 325, 456];
const HEX: Pattern = { k: 'hex', p: 8.1, open: 0.6 };
const FINE: Pattern = { k: 'round', p: 2.6, open: 0.4 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

/** Raised bosses round a tapped hole. */
const BOSSES: Pt[] = [[317.3, 59.7], [318.3, 149], [318.7, 244], [318.7, 339.3], [223.7, 260.7], [223.7, 290.7]];

export const SETA_A1_TRAY: TrayDetails = {
  open: [
    { r: [42.3, 46.7, 225, 190], rad: 9 },
    ...([[277.3, 70, 299.3, 133.3], [277.3, 164.7, 299.3, 228.7], [277.3, 259.7, 299.3, 324]] as Rect[]).map((r) => ({ r, rad: 5 })),
    { r: [200, 16.7, 239.3, 35.7], rad: 5 },
    { r: [352.3, 190.7, 371.3, 229.7], rad: 5 },
  ],
  cuts: [{ r: [265, 11.3, 375.7, 45.3], rad: 4 }],
  tiesV: [[34.3, 59, 13], [34.3, 169.3, 13], [257, 59.7, 14], [257, 149, 14], [257, 243.3, 14]],
  tiesU: [[93, 34.3, 14], [178.7, 34.3, 14], [360.7, 247.3, 14], [360.7, 338.3, 14], [35.7, 335.7, 12], [125.7, 335.7, 12], [235.7, 336.7, 12]],
  taps: [...BOSSES, [73.7, 204.3], [155, 204.7], [31.3, 241], [185.3, 242.7], [185.3, 263], [344.7, 198], [344.7, 328.3]],
};

/** The aluminium's upper and lower edges: both fall towards the far side. */
const TOP = across([[0, 2], [6, 6], [40, 21], [112, 45], [185, 66], [W, 70]]);
const FOOT = across([[0, 404], [30, 411], [112, 437], [185, 454], [W, 455]]);
const plan = (deep: number) => nose(SEAM, W, 44, deep);
/** The two eight-sided windows the front fans breathe through, one outline as the maker cut it. */
const waist = (g: number, side: number): Pt[] => {
  const half: Pt[] = [[30, 66 + g], [64 - g, 98 + g], [64 - g, 156 - g], [48 - g, 173 - g], [48 - g, 202 + g], [63 - g, 217 + g], [63 - g, 280 - g], [48 - g, 296 - g], [48 - g, 327 + g], [63 - g, 343 + g], [63 - g, 402 - g], [30, 431 - g]];
  return half.map(([u, v]): Pt => [W / 2 + side * u, v]);
};
const window = (g = 0): Pt[] => [...waist(g, 1), ...waist(g, -1).reverse()];

export const SETA_A1: CaseStyle = {
  front1: SEAM - 1,
  trayEnd: SEAM - 2,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 104,
    covers: { k: 'hex', p: 6.2, open: 0.5 },
    vertical: 2,
    vertAt: [163.1, 214.4, 201.4, 334.4],
    vent: HEX,
    ventPts: [[103.9, 28.9], [194.4, 28.9], [194.4, 75.6], [208.9, 75.6], [208.9, 133.3], [194.4, 133.3], [194.4, 179.4], [103.9, 179.4], [103.9, 133.3], [90.6, 133.3], [90.6, 75.6], [103.9, 75.6]],
    ventScrews: at([95.7, 200.7], [57, 170]),
    cuts: [...at([95.7, 200.7], [30, 140.5]).map(([u, y]): Hole => pill([u - 2.6, y, u + 2.6, y + 37])), ...at([82.5, 214.4], [38, 169]).map((c): Hole => ({ c, rad: 2.6 })), { r: [156.1, 198.3, 204.7, 212.8], rad: 1 }],
    sunk: { d: 14, pts: [[22.5, 26], [78, 26], [78, 190], [143, 190], [143, 342.2], [27, 342.2], [27, 195.6], [22.5, 195.6]] },
    outline: [[0.6, 6], [W - 0.6, 6], [W - 0.6, FLOOR - 1], [0.6, FLOOR - 1]],
  },
  tray: {},
  shroud: {
    top: [
      { r: [55, 89, 287, 176], p: HEX },
      { r: [55, 194, 287, 205], p: HEX },
      { r: [190, 178, 232, 192], rad: 2 },
      ...([[29, 72], [126, 168], [223, 265]] as Pt[]).map(([a, b]) => ({ r: [a, 33, b, 43] as Rect, rad: 2 })),
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    const tone = o.white ? '#cb9d80' : o.colour === 'Titanium' ? '#6d6a69' : '#b7b9bd';
    const alu = k.paint(tone, { metalness: 0.5, roughness: 0.4 });
    // The aluminium, cut off at a slant above and below, open at both ends.
    wrap(k, plan(D - SEAM - 0.4), TOP, FOOT, (f, pts) => k.plate(f, pts, -1.6, 0, alu));
    // The plastic nose shows above its high corner and below its low one, with a line of light behind both edges.
    const deep = 43;
    const shell = (f: THREE.Matrix4, pts: Pt[]) => k.plate(f, pts, -1.6, 0, m.shell);
    const roof: Edge = () => 12;
    wrap(k, plan(deep), roof, (u) => Math.max(13, TOP(u) + 16), shell);
    wrap(k, plan(deep), (u) => FOOT(u) - 16, () => FLOOR - 14, shell);
    const lit = o.light();
    wrap(k, plan(deep + 1.4), (u) => Math.max(13, TOP(u) + 3), (u) => Math.max(15, TOP(u) + 6), (f, pts) => k.plate(f, pts, -0.8, 0, lit));
    wrap(k, plan(deep + 1.4), (u) => Math.min(FLOOR - 18, FOOT(u) - 6), (u) => Math.min(FLOOR - 15, FOOT(u) - 3), (f, pts) => k.plate(f, pts, -0.8, 0, lit));
    k.plate('top', plan(26), -1.6, 0, m.shell);
    for (const [a, b, y0, y1] of [[26, 35, 0, 3], [35, 40.5, 3, 7], [40.5, deep, 7, 12]] as const) k.loft('bottom', plan(b), plan(a), -(FLOOR - y1), -(FLOOR - y0), m.shell);
    for (const [a, b, y0, y1] of [[deep, 40, 14, 7], [40, 30, 7, 0]] as const) k.loft('bottom', plan(a), plan(b), -y0, -y1, m.shell);
    // The back of the nose: a plate with one waisted opening, a black rim and fine mesh in it.
    const p = SEAM + 32 - D;
    k.plate('front', [15.5, 12, W - 15.5, FLOOR - 14], p - 1.6, p, m.shell, [{ pts: window(6) }]);
    k.plate('front', window(6), p, p + 2.4, m.dark, [{ pts: window(14) }]);
    k.mesh('front', window(14), p + 1, FINE, [], 0, m.dark);
    snowflake(k, k.corner([D - 0.6, 0], [D - 0.6, W]), 62, 377, 11, 0.8, o.white ? '#85634d' : '#4a4c50');
    k.text('front', 'SILVERSTONE', 100, 385, 5.2, 0.3, { color: o.white ? '#85634d' : '#4a4c50' });
    // The steel the fans are screwed to: the maker's slots, windows and the holes the nose clips into.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const mid = W / 2;
    const e = SEAM - D;
    const both = (list: (s: number) => Hole[]) => [-1, 1].flatMap(list);
    const holes: Hole[] = [
      { pts: window() },
      ...both((s) => [
        ...[[60, 90], [167, 212], [288, 333], [410, 439]].map(([a, b]) => pill([mid + s * 66.7 - 2.4, a!, mid + s * 66.7 + 2.4, b!])),
        ...[[59.5, 82], [174, 203], [296, 325.5], [417, 438.6]].map(([a, b]) => pill([mid + s * 56 - 2.4, a!, mid + s * 56 + 2.4, b!])),
        ...[[84.4, 182.5], [288, 384.5]].map(([a, b]): Hole => ({ pts: [[74.5, a!], [81.5, a!], [88.4, a! + 9], [88.4, b! - 9], [81.5, b!], [74.5, b!]].map(([u, v]): Pt => [mid + s * u!, v!]) })),
        ...[[27.5, 2.7], [42.5, 4.8], [57.5, 2.7], [98, 1.5], [121.4, 5], [214.4, 2.7], [230, 4.8], [245, 2.7], [338.6, 5], [362, 1.7], [402, 2.7], [417, 4.8], [432, 2.7]].map(([v, rad]): Hole => ({ c: [mid + s * 101.5, v!], rad: rad! })),
        ...[78, 188.6, 381.6].map((v): Hole => ({ r: [mid + s * 101.5 - 2.6, v - 7, mid + s * 101.5 + 2.6, v + 7], rad: 0.6 })),
        ...[55, 211.7, 258, 414].map((v): Hole => ({ c: [mid + s * 80, v], rad: 1.4 })),
        { r: [mid + s * 39.5 - 6.5, 434, mid + s * 39.5 + 6.5, 442], rad: 2 },
      ]),
      { r: [189, 213, 202.5, 250.5], rad: 2 },
      { r: [206.5, 130, 219.4, 164.4], rad: 2 },
      { r: [207.5, 254, 220.5, 286], rad: 2 },
    ];
    k.plate('front', [1.2, 7, W - 1.2, FLOOR - 1], e - 1.4, e, m.shell, holes);
    for (const s of [-1, 1]) for (const v of [78, 188.6, 381.6]) line(k, 'front', box([mid + s * 101.5 - 4.6, v - 12, mid + s * 101.5 + 4.6, v + 12]), e, 1);
    for (const u of [68, 152]) screw(k, 'front', u, 9.4, e, 2.2);
    for (const [u, v] of [[204, 20], [207, 205], [208.5, 346.5], [115, 449]] as Pt[]) screw(k, 'front', u, v, e, 2.2);
  },
  top(k) {
    const { m } = k;
    // The lid: a pressed bed with a magnetic filter of fine holes, and a row of ports ahead of it.
    const bed: Rect = [32, 19, 297, 206];
    k.plate('top', [1, 0.3, SEAM, W - 0.3], -1.4, 0, m.shell, [{ r: bed, rad: 8 }]);
    line(k, 'top', box([30, 17, 299, 208]), 0, 1);
    k.plate('top', bed, -1.2, 0.5, m.shell, [{ r: [36, 23, 293, 202], rad: 5 }], 7);
    k.mesh('top', [36, 23, 293, 202], -0.3, FINE, [], 5, m.shell);
    // Under the filter the steel: six-sided holes, and slots for 120 and 140 mm fans.
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    const cz = 130;
    const slots = [-62.25, -52.5, 52.5, 62.25].flatMap((s, i) => [[40, 82], [104, 146], [172, 214], [238, 280]].map(([a, b]) => pill([a! + (i % 3 ? 8 : 0), cz + s - 2.3, b! + (i % 3 ? 8 : 0), cz + s + 2.3])));
    k.plate('top', bed, -5.4, -4.2, m.shell, [{ r: [38, cz - 46, 291, cz + 46], rad: 2 }, ...slots], 7);
    k.mesh('top', [38, cz - 46, 291, cz + 46], -4.8, HEX, [], 0, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [1, 1, SEAM, 6] : [D - SEAM, 1, D - 1, 6], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, 6], -1, 0, m.shell);
    const x = 339;
    ports(k, 'top', 'v', x, [['jack', 132.7], ['usb', 110.3], ['usb', 84.6], ['c', 58.4]], 0);
    k.disc('top', x, 188, 8.2, 0, 0.3, k.paint(k.shade(-0.3)));
    k.disc('top', x, 188, 7.4, 0.3, 1, m.shell, 7);
    k.ring('top', x, 188, 3.6, 0.5, 1.05, k.paint('#8d949c'));
    k.ring('top', x, 158, 3.4, 0.4, 0, k.paint(k.shade(-0.3)));
    k.disc('top', x, 34.6, 1.1, 0, 0.1, m.dark);
  },
  bottom(k) {
    const { m } = k;
    // The floor: six-sided holes under the power supply and on under the drives, keyholes for the drive cage in two places.
    const net: Rect = [30, 46, 250, 178];
    k.plate('bottom', [0, 1.6, SEAM, W - 1.6], -1.6, 0, m.shell, [
      { r: net, rad: 3 },
      ...at([268, 330], [62, 150]).map(([x, z]): Hole => ({ r: [x, z, x + 14, z + 9], rad: 2 })),
      ...at([262, 298, 352], [60, 168]).map((c): Hole => ({ c, rad: 1.8 })),
    ]);
    k.mesh('bottom', net, -0.8, HEX, [], 3, m.shell);
    // The filter slides out at the back.
    k.plate('bottom', [6, 40, 262, 184], 0.4, 3, m.dark, [{ r: [14, 47, 130, 177], rad: 2 }, { r: [136, 47, 254, 177], rad: 2 }], 3);
    k.mesh('bottom', [14, 47, 254, 177], 1.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [[8, 46], [1, 50], [1, 174], [8, 178]], 0.4, 10, m.dark);
    for (const z of [37, 185]) k.box('bottom', [8, z, 264, z + 2], 0, 4, m.shell);
    const low = H - k.floor;
    for (const [x, z] of at([32, 348], [30, W - 30])) {
      k.disc('bottom', x, z, 15, 0, low - 2, m.dark, 14);
      k.disc('bottom', x, z, 13.4, low - 2, low, m.rubber, 12.6);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      const d = -5;
      k.plate(f, r(0.6, 6, SEAM, FLOOR - 0.6), d - 1.4, d, m.shell, [{ r: r(17, 22, 366, 438), rad: 2 }, { c: [x(345), 14], rad: 3.4 }]);
      for (const [a, b] of at([9, 374], [14, 447])) screw(k, f, x(a), b, d, 2.6);
      for (const [a, b] of [[20, 14], [362, 16.5], [21, 447], [361, 447]] as Pt[]) k.disc(f, x(a), b, 1.8, d, d + 0.3, m.dark);
      if (!far && o.open) continue;
      if (!far) glassPanel(k, 'side', [1, 6, SEAM, FLOOR - 0.4], -4, 0, [15, 14, 14, 14], 1, m.dark);
      else k.plate('far', r(1, 6, SEAM, FLOOR - 0.4), -1.2, 0, m.shell);
    }
  },
  inside(k) {
    const { m } = k;
    // The shroud goes on to the front on the glass side only, so a radiator can stand down beside it.
    k.plate('top', [END, W - 22, SEAM - 2, W - 6.6], -SHROUD - 1.2, -SHROUD, m.shell);
    k.box('side', [END, SHROUD, SEAM - 2, FLOOR - 2], -8, -6.6, m.shell);
    k.box('front', [6.6, SHROUD, 22, SHROUD + 1.2], END - D, SEAM - 2 - D, m.shell);
    // The drive cage under it: two sleds, one above the other.
    const [a, b, z0, z1] = [252, 366, 58, 164];
    for (const v of [SHROUD + 34, FLOOR - 5]) k.plate('top', [a, z0, b, z1], -v - 1.2, -v, m.shell, [{ r: [a + 14, z0 + 16, b - 14, z1 - 16], rad: 3 }]);
    for (const z of [z0, z1 - 1.2]) k.plate('side', [a, SHROUD + 34, b, FLOOR - 4], z - W, z + 1.2 - W, m.shell, [SHROUD + 52, SHROUD + 88].map((v) => pill([a + 16, v - 4, b - 16, v + 4])));
    for (const v of [SHROUD + 40, SHROUD + 74]) {
      k.plate('top', [a + 2, z0 + 3, b - 2, z1 - 3], -v - 26, -v - 24.6, m.dark, [{ r: [a + 22, z0 + 20, b - 22, z1 - 20], rad: 3 }]);
      k.box('back', [z0 + 4, v, z1 - 4, v + 26], -a - 1.4, -a, m.dark);
    }
    for (const [u, v] of BOSSES) k.ring('tray', u, v, 5.6, 0.6, 0, m.shell);
    // Two plates behind the tray for small drives.
    for (const x of [52, 152]) k.plate('tray', [x, 226, x + 76, 330], -8, -6.8, m.shell, at([x + 7, x + 69], [240, 316]).map((c): Hole => ({ c, rad: 1.8 })), 2);
    // On the back: rims round the fan and its slots, the ports and the slot block, and the bracket the upright covers are screwed to.
    line(k, 'back', [[101.1, 26.4], [197.8, 26.4], [197.8, 72.8], [211.7, 72.8], [211.7, 136.7], [197.8, 136.7], [197.8, 182.2], [101.1, 182.2], [101.1, 136.7], [87.8, 136.7], [87.8, 72.8], [101.1, 72.8]], 0, 1.4);
    for (const [u, y] of at([95.7, 200.7], [30, 140.5])) line(k, 'back', box([u - 5, y - 3, u + 5, y + 40]), 0, 1);
    line(k, 'back', box([23.9, 26.1, 75, 191.1]), 0, 1.2);
    line(k, 'back', box([26.1, 194.7, 142.5, 343.3]), 0, 1.2);
    for (const u of [161.7, 182.8]) (k.plate('back', [u - 6, 209, u + 17, 214.6], 0, 4.4, m.shell, [], 1), thumb(k, 'back', u, 211.4, 7));
    for (const u of [165, 185.8]) k.plate('back', [u, 330, u + 13.6, 334], 0, 1, m.shell);
    line(k, 'back', box([37.2, 370, 190.3, 446.7]), 0, 1);
    for (const [u, v] of [[15.8, 16.1], [76.4, 16.7], [16.9, 81.7], [113.3, 186.7], [147.5, 195.3], [20.8, 276.7], [148.6, 339.4], [32.8, 355], [192.2, 356.4], [207.5, 441.7]] as Pt[]) screw(k, 'back', u, v, 0, 2.2);
    for (const [u, v] of at([2.8, 220.6], [22, 432])) k.disc('back', u, v, 1.6, 0, 0.2, m.dark);
  },
};
