/**
 * ASUS's ROG Strix Helios II (GX601S): a steel body between two aluminium wings that fold in to the front, two tall rails along
 * the roof with woven straps crossed between them, and a milled grille with one lit slash. Read off ASUS's straight-on pictures
 * of the front, the glass side, both open sides and the covered back of the tray (their motherboard holes set the scale of the
 * tray), and its slanted ones of the roof and the back; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { line, screw } from './casePa602';
import { bar, type CaseStyle } from './caseStyle';
import { rogEye } from './rogEye';

type Pt = [number, number];
type P3 = [number, number, number];

/** The roof between the rails, the floor, and where the front's wings start. */
const DECK = 50;
const FLOOR = 556;
const WING = 522;
/** The wall the front fans hang on, and the front face of the grille. */
const WALL = 512;
const GRILLE = 556;
/** The power supply cover's top, its side towards the glass, and its front end. */
const LID = 444;
const COVER = -9;

export const HELIOS_2_TRAY: TrayDetails = {
  open: [{ r: [334, 124, 372, 264], rad: 4 }, { r: [366, 288, 378, 404], rad: 3 }, { r: [440, 112, 466, 122], rad: 1 }],
  cuts: [
    { pts: [[74, 140.1], [195.6, 140.1], [219.8, 163.7], [219.8, 259.9], [208.3, 270.9], [85, 270.9], [62.5, 248.4], [62.5, 151]] },
    { pts: [[64.3, 92.3], [107.5, 92.3], [122.5, 108.4], [120.7, 113], [78, 113], [63, 98.6]] },
    { pts: [[171.4, 92.3], [231.9, 92.3], [246.3, 108.4], [243.4, 113], [184.6, 113], [169.7, 98.6]] },
    { pts: [[59.6, 416], [109.8, 416], [119, 426.4], [119, 430.4], [69.4, 430.4], [59.6, 421.2]] },
    { pts: [[184, 416], [234.2, 416], [243.4, 426.4], [243.4, 430.4], [193.3, 430.4], [184, 421.2]] },
  ],
  tiesU: [[147, 120, 28], [456, 134, 28]],
  tiesV: [[226, 176, 24], [226, 281, 24], [218.6, 385.5, 24]],
  wells: [[271.5, 104.4]],
  press: [
    [[62.5, 117], [268.8, 117], [281.4, 130], [281.4, 415.5], [261.8, 437.3], [40, 437.3], [34.3, 431], [34.3, 142]],
    [[387, 140.7], [474, 140.7], [474, 425.8], [380, 425.8], [380, 147.6]],
    [[98, 329], [145, 329], [149.5, 333.5], [149.5, 357.5], [145, 362], [98, 362], [93.6, 357.5], [93.6, 333.5]],
  ],
  etch: [['ATX              A', 121, 336, 4], ['Micro ATX   M', 121, 345.5, 4], ['Mini ITX       I', 121, 355, 4]],
};

/** The grille's slots, leaning at 45 degrees, their ends cut upright: [across from, down, across to]. */
const SLOTS: P3[] = [
  [51.7, 78.9, 95.2], [69.9, 76.3, 133.2], [87.1, 73.7, 123.1], [118.9, 85.4, 181.8], [149.4, 95.7, 197.4], [51.7, 98.7, 84.8], [51.7, 118.8, 71.5], [51.7, 138.9, 90.7],
  [51.7, 159, 91], [78, 145.4, 106.6], [92.3, 138.9, 122.1], [99.7, 126.6, 135.1], [131.5, 117.8, 190], [141.3, 147.7, 198.1], [158.1, 185, 185.4], [151.7, 198.9, 197.1],
  [94.9, 202.2, 161.7], [121.2, 208.3, 175.3], [142.6, 209.6, 192.5], [56.9, 244.4, 124.1], [75.7, 243.7, 115.6], [75.7, 283.9, 148.7], [121.8, 289.5, 162.7], [51.7, 299.8, 98.4],
  [75.7, 304.1, 133.5], [128, 315.7, 197.1], [168.5, 336.5, 197.1], [71.5, 340.1, 142.6], [102, 349.8, 154.3], [137.7, 365.7, 197.1], [152.6, 360.5, 197.1], [82.2, 370.9, 106.2],
  [59.8, 368.6, 144.5], [51.7, 380.6, 127.3], [51.7, 401.1, 112.7], [110.8, 399.5, 162], [147.4, 416.3, 167.9], [168.2, 417, 197.1], [59.8, 429.3, 97.5], [51.7, 441.3, 123.4],
  [51.7, 461.1, 83.5], [101.4, 470.9, 164.6], [116.3, 465.7, 184.8], [131.5, 460.5, 178.9], [148.4, 457.2, 197.7], [127.3, 516.9, 144.5],
];
const slot = ([a, y, b]: P3, h = 7.2, foot = 534): Pt[] => {
  const e = y + b - a;
  if (e + h <= foot) return [[a, y], [b, e], [b, e + h], [a, y + h]];
  // The lowest are cut off level.
  return [[a, y], [a + foot - y, foot], [a + foot - y - h, foot], [a, y + h]];
};

/** A rectangle given from the back, on either side's own axis. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'far' ? [k.D - c, b, k.D - a, d] : [a, b, c, d]);
const flip = (k: CaseKit, f: FaceId, pts: Pt[]): Pt[] => (f === 'far' ? pts.map(([x, y]) => [k.D - x, y]) : pts);

/** Where the straps hold on to the rails, from the back: two crosses between three places. */
const HOLD = [68, 252, 456];

export const ROG_HELIOS_2: CaseStyle = {
  front1: WALL - 4,
  trayEnd: 480,
  shroudTo: [474, 474],
  paleFilter: 1,
  back: {
    slots: 8,
    from: DECK,
    vent: { k: 'round', p: 15, q: 8.7, open: 0.6 },
    ventPts: [[120, 86], [212, 86], [212, 121], [238, 121], [238, 206], [212, 206], [212, 241], [120, 241], [120, 206], [94, 206], [94, 121], [120, 121]],
    covers: { k: 'diag', p: 21, q: 10, open: 0.6, lean: -1 },
    areas: [
      { r: [219, 284, 241, 392], p: { k: 'round', p: 15, q: 8.7, open: 0.6 } },
      { r: [163, 396, 241, 438], p: { k: 'round', p: 15, q: 8.7, open: 0.6 } },
    ],
  },
  tray: {},
  shroud: {
    top: [{ r: [24, 60, 238, 214], p: { k: 'square', p: 6.4, open: 0.4 }, rad: 3 }],
    side: [{ r: [30, 473, 208, 539], rad: 0.5 }],
    edge: -COVER,
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const alu = k.paint(o.white ? '#e6e7e9' : '#2b2c2f', { metalness: 0.55, roughness: 0.42 });
    const wall = WALL - D;
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The wall the fans hang on, with slots either side for their screws, and the filter before it.
    k.plate('front', [6, DECK + 6, W - 6, FLOOR], wall - 1.5, wall, m.inner, [182, 322, 462].map((v): Hole => ({ c: [W / 2 - 3, v], rad: 67 })));
    k.mesh('front', [44, 62, W - 44, 550], wall + 12, { k: 'square', p: 1.8, open: 0.5 }, [], 0, o.white ? k.paint('#c9ccd0') : m.dark);
    // The milled grille, its foot, and the lit slash across it.
    const g = GRILLE - D;
    k.plate('front', [39, 48, W - 39, 558], g - 4, g, alu, SLOTS.map((s): Hole => ({ pts: slot(s) })).concat([{ pts: [[51.7, 185], [200, 333.3], [200, 347.6], [51.7, 199.3]] }]), 0);
    for (const u of [39, W - 41.4]) k.box('front', [u, 48, u + 2.4, 558], wall, g - 4, m.shell);
    k.box('front', [39, 556, W - 39, 558], wall, g - 4, m.shell);
    k.box('front', [42, 558, W - 42, 565], wall, g - 6, m.dark);
    k.plate('front', [[51.7, 185], [200, 333.3], [200, 347.6], [51.7, 199.3]], g - 2.5, g - 0.6, o.light());
    const u45 = (u: number, v: number) => new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, -1).normalize(), new THREE.Vector3(0, 1, -1).normalize(), new THREE.Vector3(1, 0, 0)).setPosition(g + D / 2, k.H / 2 - v, W / 2 - u);
    k.text(u45(125.8, 266.3), 'REPUBLIC OF GAMERS  -  EST. 2006  -  REPUBLIC OF GAMERS', 0, 0, 4.2, -0.4, { weight: 700, spacing: 0.04, color: o.white ? '#77465d' : '#3c3d42' });
    const print = o.white ? '#4b4d52' : '#8d9096';
    const eye = k.paint(o.white ? '#c9ccd1' : '#8f9298', { metalness: 0.95, roughness: 0.18 });
    rogEye(k, 'front', [95.5, 173, 154.6, 203.8], g, g + 1.8, eye);
    k.text('front', 'ROG STRIX', 181, 76.6, 4.4, g + 0.1, { weight: 800, spacing: 0.06, color: print });
    k.text('front', 'HELIOS', 187, 83.4, 4.4, g + 0.1, { weight: 800, spacing: 0.06, color: print });
    k.plate('front', [[188, 90.9], [200, 90.9], [200, 102.3]], g, g + 0.1, k.paint(print));
    for (const [s, u, v] of [['"ROG"', 58.3, 521.3], ['REPUBLIC OF GAMERS', 78.7, 526.7], ['EST. 2006', 65.6, 532.2]] as const) k.text('front', s, u, v, 3.4, g + 0.1, { weight: 700, spacing: 0, color: print });
    // The wings: aluminium folded from each side in to the front, their top and bottom cut to a slope.
    for (const s of [0, 1]) {
      const z = (w: number) => (s ? w : W - w);
      const ring = (x: number, w: number, y0: number, y1: number): P3[] => [[x, y0, z(w)], [x, y1, z(w)]];
      const faces: P3[][] = [ring(WING, 0.5, 2, 590), ring(537, 6, 2, 589.5), ring(545, 14, 10, 586), ring(565, 37, 48, 556)];
      faces.slice(1).forEach((r, i) => k.quad([faces[i]![0]!, r[0]!, r[1]!, faces[i]![1]!], alu));
      // Its inner side, back to the wall, and the slopes closing it above and below.
      k.quad([[565, 48, z(37)], [WALL, 48, z(37)], [WALL, 556, z(37)], [565, 556, z(37)]], m.shell, true);
      for (const i of [0, 1] as const) {
        const e = faces.map((r) => r[i]!);
        const back: P3[] = [[WALL, i ? 590 : 2, z(0.5)], [WALL, i ? 590 : 2, z(27)]];
        k.quad([back[0]!, e[0]!, e[1]!, back[1]!], alu);
        k.quad([back[1]!, e[1]!, e[2]!, [WALL, i ? 580 : 12, z(37)]], alu);
        k.quad([[WALL, i ? 580 : 12, z(37)], e[2]!, e[3]!, [540, i ? 556 : 48, z(37)]], alu);
      }
    }
    // The hollow with the grille's grip, sloping back up to the ports.
    const slope = k.slope([530, DECK + 1], [552, DECK + 12]);
    k.plate(slope, [40, 0, W - 40, 24.6], -1.4, 0, m.shell);
    k.plate(slope, [[88, 1], [162, 1], [146, 13], [146, 24], [104, 24], [104, 13]], 0, 0.3, k.paint(k.shade(-0.1)));
    k.text(slope, 'ROG GX601S', 125, 18, 3.6, 0.4, { weight: 700, spacing: 0.08, color: k.shade(-0.28) });
    // The fabric tag on the far side of the front.
    k.box('far', [32, 416, 36, 454], 0, 5, k.paint('#3a3b3f', { roughness: 0.95 }));
  },
  top(k, _L, o) {
    const { W, m } = k;
    const alu = k.paint(o.white ? '#eceded' : '#2b2c2f', { metalness: 0.5, roughness: 0.42 });
    const d = -DECK;
    // The roof: a pressed steel frame with a mesh let into it, lower at both sides.
    const mesh: Rect = [36, 49.5, 476, W - 49.5];
    k.plate('top', [3, 45.5, 531, W - 45.5], d - 1.5, d, m.shell, [{ r: mesh, rad: 4 }]);
    k.mesh('top', mesh, d - 1, { k: 'hex', p: 4.6, q: 7.97, open: 0.6 }, [], 4);
    for (const s of [0, 1]) {
      const v = (w: number) => (s ? W - w : w);
      const r = (x0: number, w0: number, x1: number, w1: number): Rect => [x0, Math.min(v(w0), v(w1)), x1, Math.max(v(w0), v(w1))];
      k.box('top', r(3, 22, 531, 45.5), d - 5.5, d - 4, m.shell);
      k.box('top', r(3, 44.5, 531, 45.5), d - 5.5, d, m.shell);
      for (const x of [58, 180, 338, 497]) (k.disc('top', x, v(33), 4.6, d - 4, d - 2.4, m.dark), k.disc('top', x, v(33), 2, d - 2.4, d - 2.2, m.metal));
      // A rail: aluminium, hollow, chamfered inside, with three slots through its outer wall for the straps.
      const f = s ? 'side' : 'far';
      const slots = [[22, 84], [230.5, 292], [438.5, 500]].map(([a, b]): Hole => ({ r: on(k, f, [a!, 23, b!, 31]), rad: 1.8 }));
      k.plate(f, on(k, f, [0.6, 2, WING - 0.4, 52]), -3, -1, alu, slots, 1.5);
      k.box('top', r(0.6, 1, WING - 0.4, 14), -3.6, -2, alu);
      const zz = (w: number) => (s ? W - w : w);
      k.quad([[0.6, 2, zz(14)], [WING, 2, zz(14)], [WING, 11, zz(23)], [0.6, 11, zz(23)]], alu);
      k.box('top', r(0.6, 21.5, WING, 23), d - 5, -11, alu);
      k.quad([[0.6, 2, zz(1)], [0.6, 2, zz(14)], [0.6, 11, zz(23)], [0.6, 52, zz(23)]], alu);
      k.quad([[0.6, 2, zz(1)], [0.6, 52, zz(23)], [0.6, 52, zz(1)], [0.6, 30, zz(1)]], alu);
    }
    // The ports, lying in the roof's front.
    const p = 'top';
    k.box(p, [482, 46, 483, W - 46], d, d + 0.1, m.dark);
    ports(k, p, 'v', 514, [['usb', 76], ['usb', 100.5], ['jack', 125], ['usb', 149.5], ['usb', 174]], d);
    ports(k, p, 'v', 501.5, [['c', 88.5], ['c', 161.5]], d);
    k.plate(p, [[483, 111], [483, 139], [488.6, 134.5], [492, 131], [492, 119], [488.6, 115.5]], d, d + 0.4, m.trim);
    k.ring(p, 487, 125, 1.4, 0.25, d + 0.5, m.logo);
    k.plate(p, [[499, 118.5], [499, 131.5], [501, 131.5], [503.5, 129], [503.5, 121], [501, 118.5]], d, d + 0.6, m.trim);
    for (const s of [-1, 1]) {
      // The two lit lines slanting out to the corners.
      const a: Pt = [483, 125 + s * 41];
      const b: Pt = [524, 125 + s * 78];
      bar(k, p, a, b, 1.8, d, d + 0.5, o.light());
      bar(k, p, [486.5, 125 + s * 16.5], [489, 125 + s * 14], 0.8, d, d + 0.2, m.logo);
    }
    const ink = { weight: 600, color: k.shade(o.white ? -0.45 : 1), turn: -Math.PI / 2 };
    for (const [s, x, z] of [['LED', 492, 60], ['COLOR', 507, 66], ['MB', 517, 53], ['MODE', 492.5, 79], ['TYPE C', 507, 88.5], ['TYPE C', 507, 161.5], ['RESET', 507, 125], ['MAX', 492.5, 170], ['FAN', 492, 190], ['AUTO', 517, 195], ['USB 3.0', 520.5, 76], ['USB 3.0', 520.5, 100.5], ['USB 3.0', 520.5, 149.5], ['USB 3.0', 520.5, 174]] as const) k.text(p, s, x, W - z, 1.7, d + 0.15, ink);
    straps(k, o.white);
  },
  bottom(k, _L, o) {
    const { W, m } = k;
    // The floor: a long filter under slanting slots, between the skirts the case stands on.
    const d = FLOOR - k.floor;
    const f: Rect = [40, 60, 470, 205];
    k.plate('bottom', [4, 6, 540, W - 6], d - 1.5, d, m.shell, [{ r: f, rad: 3 }]);
    k.mesh('bottom', f, d - 0.7, { k: 'round', p: 12, q: 12, open: 0.5 }, [], 3);
    const slats: Hole[] = [];
    for (let r = 0; r < 3; r++) for (let x = f[0] + 8; x < f[2] - 40; x += 17) slats.push({ pts: [[x, f[1] + 8 + r * 45], [x + 9, f[1] + 8 + r * 45], [x + 31, f[1] + 46 + r * 45], [x + 22, f[1] + 46 + r * 45]] });
    k.plate('bottom', [f[0] - 6, f[1] - 4, f[2] + 6, f[3] + 4], d, d + 2.6, o.white ? m.shell : m.dark, slats, 3);
    k.mesh('bottom', f, d + 0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    for (const w of [2, W - 22]) for (const x of [26, 470]) k.box('bottom', [x, w, x + 44, w + 20], k.H - k.floor - 2.2, k.H - k.floor, m.rubber);
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      // Steel round the opening: a rail above and below, posts at both ends.
      k.plate(f, on(k, f, [3, 52, WING, 558]), -7.5, -6, m.shell, [{ r: on(k, f, [18, 67, 507, 535]), rad: 3 }]);
      for (const [x, y] of [[13.5, 61], [6.5, 67.5], [511, 61], [518, 67.5], [6.5, 541.5], [13.5, 548], [518, 541.5], [511, 548]] as Pt[]) screw(k, f, on(k, f, [x, 0, x, 0])[0], y, -6, 1.8);
      for (const x of [58, 95, 122, 260, 296, 412, 440]) k.box(f, on(k, f, [x, 57.5, x + 18, 62.5]), -6, -5.8, m.dark);
      // The door: glass, painted along its edges.
      glassPanel(k, f, on(k, f, [3, 53, WING - 1, 557]), -5, -1, [13, 11, 13, 14], 1.5);
      // The skirt: a grille of slanting slots let into its middle, its back corner cut off.
      const skirt: Pt[] = [[0.5, 558], [WING, 558], [WING, 590.5], [22, 590.5], [0.5, 570]];
      const win: Pt[] = [[139, 558.6], [391, 558.6], [369, 579], [155, 579]];
      k.plate(f, flip(k, f, [skirt[0]!, win[0]!, win[3]!, win[2]!, win[1]!, ...skirt.slice(1)]), -4, -0.6, m.shell);
      const cuts: Hole[] = [];
      for (let i = 0; i < 21; i++) cuts.push({ pts: flip(k, f, [[151 + i * 10.7, 560.5], [155.5 + i * 10.7, 560.5], [165.5 + i * 10.7, 571], [161 + i * 10.7, 571]]) });
      k.plate(f, flip(k, f, [[141, 558.6], [390, 558.6], [369, 576], [157, 576]]), -5, -3.4, m.shell, cuts);
      k.box(f, on(k, f, [3, 556, WING, 558]), -26, -0.6, m.shell);
      k.box(f, on(k, f, [22, 588, WING, 590.5]), -22, -0.6, m.shell);
    }
    // The cable cover over the back of the tray, with the case's name pressed into it.
    const at = (pts: Pt[]) => flip(k, 'far', pts);
    const [d0, d1] = [-14, -12.6];
    const back = k.paint(o.white ? '#dfe1e3' : '#1d1e21', { metalness: 0.25, roughness: 0.6 });
    k.plate('far', at([[504, 68], [227, 68], [197.6, 92], [197.6, 137], [213, 153], [213, 317.4], [197.6, 333.5], [197.6, 481], [210, 493.5], [210, 534], [504, 534]]), d0, d1, back);
    const mark = { weight: 800, spacing: 0.08, color: k.shade(-0.14), turn: -Math.PI / 2 };
    k.text('far', 'STRIX', k.D - 456, 185, 34, d1 + 0.1, mark);
    k.text('far', 'GX601S', k.D - 446, 341, 20, d1 + 0.1, mark);
    const pressed = k.paint(k.shade(-0.1));
    for (const [x, y, n] of [[340, 130, 80], [322, 128, 95], [330, 190, 105], [305, 120, 92], [296, 200, 82], [330, 236, 110], [300, 330, 85], [290, 365, 78], [318, 372, 60], [280, 400, 70]] as P3[]) for (const s of [0, 7]) bar(k, 'far', at([[x + s, y]])[0]!, at([[x + s - n, y + n]])[0]!, 0.7, d1, d1 + 0.1, pressed);
    for (const [x, y] of [[272, 95], [287, 462]] as Pt[]) (k.disc('far', k.D - x, y, 8, d1, d1 + 1, m.dark), k.disc('far', k.D - x, y, 3.4, d1 + 1, d1 + 1.8, m.metal));
    k.box('side', [3, 535, WING, 556], -30, -7.5, m.shell);
  },
  inside(k, L, o) {
    const { W, m } = k;
    // The card's holder: a cover standing out from the tray over two polished rods with an arm on each, and their foot.
    const steel = k.paint(o.white ? '#dfe1e3' : '#1f2023', { metalness: 0.3, roughness: 0.55 });
    k.box('tray', [288, 113, 379, 262], 0, 34, steel);
    k.taper('tray', [288, 262, 379, 274], [288, 262, 379, 263], 0, 34, steel);
    k.plate('tray', [289, 114, 378, 121], 34, 34.4, m.dark, [], 1);
    for (const [x, y] of [[301, 160], [365, 160], [301, 240], [365, 240]] as Pt[]) k.disc('tray', x, y, 1.9, 34, 34.2, m.dark);
    rogEye(k, 'tray', [313, 193, 354, 214], 34, 34.15, k.paint(k.shade(-0.18)));
    k.box('tray', [288, 414, 379, 432], 0, 34, steel);
    k.plate('tray', [288, 432, 379, 438], 0, 26, steel);
    const rod = k.paint('#d4d6da', { metalness: 0.95, roughness: 0.15 });
    for (const x of [306.8, 356.3]) k.box('tray', [x - 2.2, 272, x + 2.2, 415], 12, 16.4, rod);
    if (!L.taken) for (const [x, y, to] of [[356.3, 368, 318], [306.8, 407, 268]] as P3[]) {
      k.box('tray', [x - 5, y - 8, x + 5, y + 3], 8, 21, m.dark);
      k.plate('tray', [[x + 4, y - 3], [to + 8, y], [to, y + 3], [to + 8, y + 5], [x + 4, y + 3]], 14, 40, m.dark);
    }
    // The power supply cover's side: its window's cut corners, the joint between its two pieces, and the printing.
    const face = COVER;
    for (const p of [[[208, 482], [208, 539], [150, 539]], [[30, 473], [43, 473], [30, 484]], [[30, 525], [45, 539], [30, 539]]] as Pt[][]) k.plate('side', p, face - 1.5, face, m.shell);
    if (o.rad !== 'front') {
      line(k, 'side', [[292, LID + 2], [186, 549]], face, 1);
      const pale = k.paint(k.shade(o.white ? -0.13 : 0.32));
      rogEye(k, 'side', [262, 464, 452, 516], face, face + 0.2, pale);
      for (let i = 0; i < 44; i++) {
        const x = 236 + i * 5.6;
        const h = Math.min(62, 22 + i * 3, 22 + (43 - i) * 4);
        bar(k, 'side', [x, 517], [x - h * 0.8 + 38, 517 - h], 0.7, face, face + 0.12, pale);
      }
      const ink = { weight: 800, spacing: 0.04, color: k.shade(o.white ? -0.3 : 0.7) };
      k.text('side', '/ROG TYPE', 250, 529.5, 9, face + 0.3, ink);
      k.text('side', 'BODY', 310, 527, 3.6, face + 0.3, ink);
      k.plate('side', [[325, 523.5], [364, 523.5], [364, 532], [359, 536], [325, 536]], face, face + 0.25, pale);
      k.text('side', '/206', 344, 529.8, 7, face + 0.4, { ...ink, color: k.shade(-0.1) });
      k.text('side', 'R  O  G', 420, 529.7, 5, face + 0.3, ink);
    }
    // The back: a clamp over the card's screws, the fan's own slots, clips for cables and the power supply's frame.
    k.plate('back', [163, 282, 214, 390], 0, 1.4, m.dark, [], 3);
    k.box('back', [164.4, 284, 211, 388], 1.4, 9, m.shell);
    k.box('back', [200, 287, 211, 308], 9, 10, m.shell);
    k.text('back', '▵ OPEN', 205.5, 297.5, 4, 10.1, { weight: 600, color: k.shade(-0.3), turn: -Math.PI / 2 });
    k.disc('back', 201, 343, 5.6, 9, 11, m.metal);
    k.disc('back', 201, 343, 2.2, 11, 11.1, m.dark);
    for (const [z, y] of [[101, 86], [107, 222], [224, 90], [230, 224]] as Pt[]) {
      k.plate('back', [z - 2, y - 16, z + 2, y + 16], 0, 0.15, m.dark, [], 2);
      screw(k, 'back', z, y, 0.1, 3);
    }
    line(k, 'back', [[114, 82], [218, 82], [218, 117], [243, 117], [243, 210], [218, 210], [218, 245], [114, 245], [114, 210], [91, 210]], 0, 1);
    const psu = L.psu;
    if (psu) {
      const [a, b, c, d] = psu;
      k.plate('back', [a - 12, b - 4, c + 12, Math.min(d + 5, k.floor - 1)], 0, 1.6, m.shell, [{ r: [a - 1, b - 1, c + 1, d + 1], rad: 2 }], 3);
      for (const z of [a - 7, c + 7]) (k.disc('back', z, (b + d) / 2, 4, 1.6, 7, m.dark, 3.6), k.disc('back', z, (b + d) / 2, 1.4, 7, 7.1, m.metal));
    }
    for (const y of [162, 268, 373, 479]) {
      k.box('back', [9, y - 6, 12, y + 6], 0, 9, m.shell);
      k.box('back', [9, y - 6, 27, y + 6], 9, 11, m.shell);
      k.box('back', [24.5, y - 6, 27, y + 6], 5, 9, m.shell);
    }
    for (const [z, y] of [[18, 72], [18, 128], [18, 220], [18, 322], [18, 428], [18, 530], [70, 445], [125, 445], [158, 445], [158, 392], [34, 445], [W - 12, 72], [W - 12, 262], [W - 12, 452]] as Pt[]) screw(k, 'back', z, y, 0, 2);
    k.plate('back', [70, DECK + 3, W - 70, DECK + 11], 0, 1.2, m.shell, [], 3);
  },
};

/** The four woven straps: over a rail, down its outside and in through its slot; two crosses along the roof. */
function straps(k: CaseKit, white: boolean) {
  const { W, D, H } = k;
  const cloth = k.paint(white ? '#8e9094' : '#17181a', { roughness: 0.95 });
  const half = 24;
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x - D / 2, H / 2 - y, z - W / 2);
  const run = (x0: number, x1: number, high: number, label?: string) => {
    // From the far rail to the glass one, sagging a little between them.
    const line: P3[] = [[x0, 25, 0.3], [x0, 3, 0.3], [x0, 0.6, 2.5], [x0 + (x1 - x0) * 0.06, 0.6, 14]];
    const to: P3[] = [[x1 - (x1 - x0) * 0.06, 0.6, W - 14], [x1, 0.6, W - 2.5], [x1, 3, W - 0.3], [x1, 25, W - 0.3]];
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      line.push([x0 + (x1 - x0) * (0.06 + 0.88 * t), 0.6 + high * Math.sin(Math.PI * t), 14 + (W - 28) * t]);
    }
    line.push(...to);
    line.slice(1).forEach((q, i) => {
      const p = line[i]!;
      const edge = (r: P3, s: number): P3 => [r[0] + s * half, r[1], r[2]];
      const quad: P3[] = [edge(p, -1), edge(p, 1), edge(q, 1), edge(q, -1)];
      k.quad(quad, cloth);
      k.quad(quad.map(([x, y, z]): P3 => [x, y + 1.6, z]), cloth, true);
    });
    if (!label) return;
    // The printed patch along its middle.
    const dir = at(x1, 0, W).sub(at(x0, 0, 0)).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const y = new THREE.Vector3().crossVectors(up, dir);
    const mx = new THREE.Matrix4().makeBasis(dir, y, up).setPosition(at((x0 + x1) / 2, 0.6 + high - 0.9, W / 2));
    const w = half * Math.abs(dir.z);
    k.plate(mx, [-46, -w * 0.8, 46, w * 0.8], 0, 0.3, k.paint(white ? '#c4c6c9' : '#1f2022', { roughness: 0.8 }));
    k.text(mx, label, -6, 0, 13, 0.5, { weight: 800, spacing: 0.06, color: white ? '#6d6f74' : '#3d3f44' });
    for (const s of [-1, 1]) for (let i = 0; i < 18; i++) k.box(mx, [-43 + i * 5, s * w * 0.66 - 1.1, -40.8 + i * 5, s * w * 0.66 + 1.1], 0.3, 0.45, k.paint(white ? '#77797d' : '#a3262b'));
  };
  const [a, b, c] = HOLD as [number, number, number];
  run(b - 14, a, 11);
  run(a, b - 14, 8.5, 'R  O  G');
  run(c, b + 10, 11);
  run(b + 10, c, 8.5, 'STRIX');
}
