/**
 * SilverStone's SETA H2: a plain black steel full tower for workstations, its front corners cut off, fine holes over the
 * front, the roof and the front of both side panels, and seven drive trays beside the board. Read off SilverStone's own line
 * drawings in the manual: both open sides to scale, the back and the front laid flat; the rest off a reviewer's photos.
 * Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { frame, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W] = [543.2, 244.9];
/** The steel's back, its front, where the frame's front posts start, the lid's lower edge, the shroud's top and the floor. */
const [REAR, SEAM, POST, LID, SHROUD, FLOOR] = [10.6, 509.6, 484, 9.7, 387.6, 508.4];
/** Where the shroud's lid stops for a front radiator. */
const OPEN = 452;
/** How far the front's corners are cut off: along the depth and across. */
const CUT: Pt = [34.5, 35];
/** The fine holes on the front and the panels: from the top, and to where. */
const NET: Pt = [37, 472];
const FINE: Pattern = { k: 'hex', p: 3, open: 0.5 };
const GRID: Pattern = { k: 'square', p: 8.4, open: 0.66 };
/** The seven drive trays' heights: where each one's hooks hang. */
const TRAYS = [75.7, 120.7, 160.6, 204, 242.7, 282.6, 324.5];

const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const SETA_H2_TRAY: TrayDetails = {
  open: [
    { r: [40.5, 81.7, 225.8, 228.6], pts: [[40.5, 92], [43.4, 84.8], [50.4, 81.7], [200, 81.7], [206.6, 84.4], [222.8, 101], [225.8, 108.6], [225.8, 218.4], [222.8, 225.6], [215.6, 228.6], [50.4, 228.6], [43.4, 225.6], [40.5, 218.4]] },
    ...[57.3, 183.9, 310.6].map((x) => ({ r: [x, 30.4, x + 51, 58.5] as Rect, rad: 1.4, rim: 3.6, slit: 'grid' as const })),
    ...[92.2, 233.8].map((y) => ({ r: [304.4, y, 324.6, y + 122.6] as Rect, rad: 1.4, rim: 6, slit: 'grid' as const })),
  ],
  cuts: [
    { r: [372.2, 87, 463.6, 369], rad: 2.4 },
    { r: [40.5, 286.8, 52.6, 348], rad: 2 },
    pill([338, 251, 342, 355]),
    ...at([357.7, 474], TRAYS).map(([x, y]): Hole => ({ pts: ([[-1.6, 0], [1.6, 0], [1.6, 8.6], [0.7, 10.6], [0.7, 13], [-0.7, 13], [-0.7, 10.6], [-1.6, 8.6]] as Pt[]).map(([a, b]): Pt => [x + a, y + b]) })),
  ],
  tiesU: [[132.5, 42.6, 20], [265, 42.6, 20], [397.7, 38, 20], [397.7, 71.6, 20], [396, 378, 20]],
  tiesV: [[348.6, 135, 20], [348.6, 201, 20], [114, 375.4, 18], [206.6, 375.4, 18]],
  holes: [
    ...at([358.6, 473.4], [100.3, 145.2, 185, 228.6, 267, 307, 347.2, 354.2]).map(([x, y]): [number, number, number] => [x, y, 1.9]),
    ...at([365.6, 470.2], [115.6, 220.4, 235.6, 340.5]).map(([x, y]): [number, number, number] => [x, y, 1.8]),
    [326.6, 76.8, 2.6], [234.8, 175.8, 2.6],
  ],
  taps: [[219.2, 76.7], ...at([287.6, 349.6], [76.7, 234]), [215.4, 279.6], [192.6, 299.8], [287.6, 358], [349.6, 363]],
  screws: [...at([264.6], [101.6, 143.6, 202.2, 249, 307.6, 350]), [49.8, 253.4], [105.4, 241.6], [154.8, 250.2], [198.4, 241.6], [229.6, 253.4], [49.8, 358.2], [90.4, 351.6], [120.4, 351.6], [183.4, 351.6], [213.2, 351.6], [229.6, 358.2]],
};

/** One drive tray, hung on the wall between the front posts and the cable holes: a drilled sheet folded down at both ends. */
function driveTray(k: CaseKit, y: number) {
  const { m } = k;
  const [x0, x1, z0, z1] = [359.6, 472.4, k.trayZ + 1, 166];
  const v = y + 5;
  k.plate('top', [x0, z0, x1, z1], -v - 1.2, -v, m.inner, [{ r: [x0 + 26, z0 + 24, x1 - 26, z1 - 22] }]);
  k.mesh('top', [x0 + 25, z0 + 23, x1 - 25, z1 - 21], -v - 0.6, { k: 'square', p: 5.6, open: 0.6 }, [], 0, m.inner);
  for (const [x, t] of [[x0, 1], [x1, -1]] as Pt[]) k.plate('back', [z0, v, z1, v + 13], -x - 0.6, -x + 0.6, m.inner, [...Array.from({ length: 6 }, (_, i): Hole => ({ r: [z0 + 34 + i * 8, v + 4, z0 + 40 + i * 8, v + 9] })), { c: [t > 0 ? z0 + 16 : z0 + 100, v + 6.4], rad: 2.6 }]);
  // Rubber rings for a drive's screws.
  for (const [x, z] of at([x0 + 14, x1 - 14], [z0 + 20, z0 + 96])) (k.disc('top', x, z, 5.6, -v, -v + 1.8, m.rubber, 4.8), k.disc('top', x, z, 2, -v + 1.8, -v + 1.9, m.dark));
}

export const SETA_H2: CaseStyle = {
  front1: SEAM,
  trayEnd: 481,
  rubber: 'black',
  back: {
    slots: 8,
    slotW: 104,
    covers: { k: 'bars', p: 4.2, open: 0.5 },
    vent: GRID,
    ventPts: [[108.4, 57], [212.6, 57], [212.6, 94], [230, 94], [230, 177.4], [212.6, 177.4], [212.6, 214.6], [108.4, 214.6], [108.4, 177.4], [91, 177.4], [91, 94], [108.4, 94]],
    ventScrews: at([108.2, 213.2], [83.4, 188.4]),
    cuts: at([98.4, 223], [64, 183.4]).map(([z, y]): Hole => pill([z - 2.4, y, z + 2.4, y + 21])),
    areas: [{ r: [158, 242, 192, 372], p: GRID }],
    sunk: { d: 14, pts: [[42, 62.6], [87, 62.6], [87, 223.4], [153, 223.4], [153, 389.4], [45.6, 389.4], [45.6, 223.4], [42, 223.4]] },
    outline: [[1.4, LID], [W - 1.4, LID], [W - 1.4, FLOOR - 1], [1.4, FLOOR - 1]],
    screws: [],
  },
  tray: { outline: [[31, 13], [481, 13], [481, SHROUD], [31, SHROUD]] },
  shroud: { edge: 6, side: [], mat: 'inner', top: [[60, 86], [190, 216], [334, 360]].map(([a, b]) => ({ r: [a!, 42, b!, 54] as Rect, rad: 1.4 })) },
  front(k) {
    const { m } = k;
    const [cx, cz] = CUT;
    const x0 = D - cx;
    // The cover: a flat middle and two corners cut off, fine holes over all three between a plain top and foot.
    const faces: [Parameters<CaseKit['plate']>[0], number][] = [['front', 0], [k.corner([D, W - cz], [x0, W]), Math.hypot(cx, cz)], [k.corner([x0, 0], [D, cz]), Math.hypot(cx, cz)]];
    for (const [f, w] of faces) {
      const [a, b] = w ? [0, w] : [cz, W - cz];
      k.plate(f, [a, 2.4, b, FLOOR], -1.2, 0, m.shell, [{ r: [a + 0.2, NET[0], b - 0.2, NET[1]] }]);
      k.mesh(f, [a, NET[0], b, NET[1]], -0.6, FINE, [], 0, m.shell);
    }
    const lid: Pt[] = [[SEAM + 0.4, 0], [x0 + 0.4, 0], [D, cz], [D, W - cz], [x0 + 0.4, W], [SEAM + 0.4, W]];
    k.plate('top', lid, -3, 0, m.shell);
    k.plate('top', lid, -NET[0], -NET[0] + 1.2, m.dark, [{ r: [SEAM + 4, 30, D - 8, W - 30] }]);
    k.plate('top', lid, -FLOOR, -FLOOR + 1.6, m.dark, [{ r: [SEAM + 6, 74, D - 8, W - 74], rad: 5 }]);
    // The maker's name, low on the front.
    k.text('front', 'SilverStone', 184, 490, 8, 0.05, { weight: 600, spacing: 0, color: '#c4c8ce' });
    const ink = k.paint('#c4c8ce', { roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const [c, s] = [Math.cos((i * Math.PI) / 3 + 0.52), Math.sin((i * Math.PI) / 3 + 0.52)];
      k.plate('front', [[146.4 + c * 1.6 - s * 0.5, 490 + s * 1.6 + c * 0.5], [146.4 + c * 5.4 - s * 1.4, 490 + s * 5.4 + c * 1.4], [146.4 + c * 5.4 + s * 1.4, 490 + s * 5.4 - c * 1.4], [146.4 + c * 1.6 + s * 0.5, 490 + s * 1.6 - c * 0.5]], 0, 0.1, ink);
    }
    // The steel's front: a frame with holes and slots down both sides, and the bracket that comes out to the front.
    const e = SEAM - 0.6 - D;
    const mid = W / 2;
    const edge = [8.4, W - 8.4];
    k.plate('front', [1.4, LID, W - 1.4, FLOOR - 0.6], e - 1.4, e, m.inner, [
      { r: [mid - 78, 27, mid + 78, 482], rad: 5 },
      ...at(edge, [98.6, 271.6]).map(([u, v]): Hole => pill([u - 4, v, u + 4, v + 18])),
      ...at(edge, [160.4, 324]).map((c): Hole => ({ c, rad: 5.8 })),
      ...at(edge, [180.6, 304, 460]).map((c): Hole => ({ c, rad: 4.2 })),
      ...at(edge, [388]).map(([u, v]): Hole => ({ r: [u - 6.4, v - 11, u + 6.4, v + 11] })),
      ...at([29, W - 29], [152, 312, 470]).map(([u, v]): Hole => ({ r: [u - 2.4, v, u + 2.4, v + 21] })),
      ...[[80, 104], [146, 170]].map(([a, b]): Hole => ({ r: [a!, 490, b!, 500], rad: 1 })),
    ]);
    for (const [u, v] of at(edge, [48.6, 240.6, 440.4])) (k.box('front', [u - 4.4, v - 12, u + 4.4, v + 12], e, e + 0.3, m.dark), k.disc('front', u, v, 4, e + 0.3, e + 2, m.metal, 3.4));
    for (const [u, v] of at([29, W - 29], [50, 121, 240, 350, 382, 450])) screw(k, 'front', u, v, e, 2.4);
    const g = POST - D;
    const slot = (u: number, spans: Pt[]): Hole[] => spans.map(([a, b]) => pill([u - 2.5, a, u + 2.5, b]));
    const long: Pt[] = [[32, 68], [74, 111], [117, 194], [200, 244], [249, 293], [299, 376], [382, 419], [425, 465]];
    const short: Pt[] = [[32, 111], [117, 162], [169, 244], [249, 324], [330, 376], [382, 464]];
    k.plate('front', [mid - 77, 28, mid + 77, 481], g - 1.2, g, m.inner, [
      { r: [mid - 44, 32, mid + 44, 463], rad: 3 },
      ...[-1, 1].flatMap((s) => [...slot(mid + s * 62.25, long), ...slot(mid + s * 52.5, short)]),
    ], 4);
    for (const u of [mid - 78, mid + 77]) k.box('front', [u, 28, u + 1, 481], g, e, m.inner);
    for (const v of [27, 481]) k.box('front', [mid - 77, v, mid + 77, v + 1], g, e, m.inner);
    for (const u of [mid - 88, mid + 88]) k.plate('front', [u - 6, 84, u + 6, 110], e, e + 6, m.trim, [], 5);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // The lid, with its field of fine holes and a grip at the back; no filter under it.
    const net: Rect = [31.8, 46.4, 482.3, 198.6];
    k.plate('top', [REAR, 0, SEAM, W], -1.4, 0, m.shell, [{ r: net }]);
    k.mesh('top', net, -0.7, FINE, [], 0, m.shell);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [REAR, 1, SEAM, LID - 0.7] : [D - SEAM, 1, D - REAR, LID - 0.7], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, LID - 0.7], -1, 0, m.shell);
    k.taper('back', [71, 1, 170, 10], [74, 3, 167, 9], 0, 6.4, m.shell);
    // The strip of buttons and ports ahead of it: power, reset, two lamps, two USB, USB-C and a headset jack.
    const v = (u: number) => W - u;
    k.plate('top', [511, v(200), 527.4, v(44.6)], 0, 0.7, m.dark, [], 4);
    k.plate('top', [512, v(199), 526.4, v(45.6)], 0.7, 0.9, m.trim, [], 3.4);
    for (const [a, b, h] of [[51.4, 69.5, 5.4], [78.8, 91.2, 3.8]] as [number, number, number][]) {
      k.plate('top', [519.4 - h, v(b), 519.4 + h, v(a)], 0.9, 1, m.dark, [], 1);
      k.plate('top', [520 - h, v(b - 0.6), 518.8 + h, v(a + 0.6)], 1, 1.8, m.trim, [], 0.8);
    }
    for (const u of [102.7, 113.8]) k.box('top', [518.4, v(u) - 1.8, 520.2, v(u) + 1.8], 0.9, 1.1, k.paint('#dfe6ee', { roughness: 0.4 }));
    ports(k, 'top', 'v', 519.4, [['usb', v(130)], ['usb', v(152.7)], ['c', v(174.9)], ['jack', v(190.4)]], 0.9);
    // The steel roof: a long pressed opening with two rows of slots down each side.
    const mid = W / 2;
    const d = -LID;
    const rows = (z: number, n: number, a: number, b: number): Hole[] => Array.from({ length: n }, (_, i) => pill([a + ((b - a) / n) * i + 2.4, z - 2.4, a + ((b - a) / n) * (i + 1) - 2.4, z + 2.4]));
    k.plate('top', [REAR + 1, 1.4, SEAM - 1, W - 1.4], d - 1.2, d, m.inner, [
      { r: [48, mid - 47, 484, mid + 47], rad: 4 },
      ...[-1, 1].flatMap((s) => [...rows(mid + s * 52.5, 8, 48, 484), ...rows(mid + s * 62.25, 8, 48, 484)]),
      ...at([110, 262, 330], [22, W - 22]).map((c): Hole => ({ c, rad: 2.8 })),
    ]);
    line(k, 'top', box([40, mid - 71, 492, mid + 71]), d, 1.4);
    for (const [x, z] of at([76, 262, 445], [12, W - 12])) (k.box('top', [x - 11, z - 4, x + 11, z + 4], d, d + 0.3, m.dark), k.disc('top', x, z, 4, d + 0.3, d + 2, m.metal, 3.4));
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const net: Rect = [30, 50, 304, 188];
    k.plate('bottom', [REAR, 1.4, SEAM, W - 1.4], d - 1.6, d, m.inner, [{ r: net }, ...at([129, 291], [18, W - 18]).map((c): Hole => ({ c, rad: 4 }))]);
    k.mesh('bottom', net, d - 0.8, GRID, [], 0, m.inner);
    // The filter: a plastic frame of seven by three, pulled out at the back by its grip.
    k.plate('bottom', [20, 43, 311, 195], d + 0.4, d + 4, m.trim, Array.from({ length: 21 }, (_, i): Hole => {
      const [a, b] = [28 + (i % 7) * 39.6, 51 + Math.floor(i / 7) * 46.4];
      return { r: [a, b, a + 36, b + 43], rad: 1 };
    }), 3);
    k.mesh('bottom', [24, 47, 307, 191], d + 2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [[20, 104], [9, 107], [6, 110], [6, 128], [9, 131], [20, 134]], d + 3, d + 7.4, m.trim);
    for (const [a, z] of [[60, 40], [138, 40], [60, 195], [138, 195]] as Pt[]) k.box('bottom', [a, z, a + 66, z + 3], d, d + 3.4, m.trim);
    // The plate the drive cage is screwed to: a pressed edge, two channels, four thumbscrews.
    line(k, 'bottom', box([326, 42, 470, 198]), d, 1.6);
    for (const z of [79, 167]) line(k, 'bottom', box([334, z - 1.4, 440, z + 1.4]), d, 0.8);
    for (const [x, z] of at([355.6, 412.4], [79, 167])) k.disc('bottom', x, z, 5, d, d + 5, m.dark, 4.6);
    for (const [x, z] of [...at([340, 448], [66, 92, 154, 180]), ...at([116, 126, 142, 278, 288, 304], [27, W - 27]), ...at([164, 210, 254, 318], [18, W - 18])] as Pt[]) k.disc('bottom', x, z, 1.8, d, d + 0.1, m.dark);
    // The feet: wedges with a rubber pad each; the front pair runs on under the cover.
    for (const [z0, z1] of [[3, 38], [W - 38, W - 3]] as Pt[]) {
      k.taper('bottom', [19, z0, 80, z1], [21, z0 + 2, 65.6, z1 - 2], d, 526.6 - k.floor, m.trim);
      k.taper('bottom', [436, z0, SEAM, z1], [449.6, z0 + 2, SEAM, z1 - 2], d, 526.6 - k.floor, m.trim);
      k.box('bottom', [22, z0 + 4, 64, z1 - 4], 526.6 - k.floor, 528.3 - k.floor, m.rubber);
      k.box('bottom', [451, z0 + 4, SEAM - 2, z1 - 4], 526.6 - k.floor, 528.3 - k.floor, m.rubber);
    }
    const nose = (g: number, h: number): Pt[] => [[SEAM + 0.4, g], [SEAM + 1.4, g], [D - h, CUT[1]], [D - h, W - CUT[1]], [SEAM + 1.4, W - g], [SEAM + 0.4, W - g]];
    k.loft('bottom', nose(2, 1), nose(4, 12), d, 525 - k.floor, m.shell);
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      // The frame round the opening: rails and posts with their screws, and the clips the panel snaps to.
      const e = -3.4;
      k.plate(f, r(REAR + 1, LID + 0.4, SEAM - 1, FLOOR - 0.6), e - 1.2, e, m.inner, [
        { r: r(31.4, 34.4, 481, 488) },
        ...[93.5, 427.5].map((v): Hole => ({ c: [x(v), 19.4], rad: 2.6 })),
      ]);
      if (f === 'side' || !o.open) {
        for (const v of [75.6, 260.6, 445.4]) {
          k.box(f, r(v - 12, 14.8, v + 12, 24), e, e + 0.3, m.dark);
          for (const s of [-8.6, 8.6]) k.box(f, r(v + s - 2.6, 14.8, v + s + 2.6, 24), e + 0.3, e + 1.6, m.metal);
          k.disc(f, x(v), 19.4, 4, e + 0.3, e + 2.4, m.metal, 3.4);
        }
      }
      if (f === 'side') {
        for (const [a, b] of [[22, 23], [488.8, 18], [502, 28.6], [19.6, 494.6], [28, 501.5], [489, 501.5], [499.3, 493.5]] as Pt[]) screw(k, f, a, b, e, 3);
        for (const [a, b] of [[26, 40.7], [22, 46], [26, 142], [22, 151], [22, 260.6], [495, 55.7], [494.7, 432], [26, 463], [22, 466], [21.6, 482.5]] as Pt[]) screw(k, f, a, b, e, 2.2);
        k.disc(f, 495, 159, 5, e, e + 2.4, m.dark, 4.6);
        // Under the shroud's folded edge: two plain covers, one over the power supply and one over the drive cage.
        k.box(f, [31.4, SHROUD, 481, 399], e - 3, e - 1.8, m.inner);
        for (const v of [45, 198, 329.5, 474]) screw(k, f, v, 395, e - 1.8, 2.6);
        for (const [a, b] of [[31.4, 316.8], [317.6, 481]] as Pt[]) k.box(f, [a, 399.6, b, 488], e - 3.6, e - 2.4, m.inner);
        if (o.open) continue;
      }
      // The panel: plain steel, with fine holes over its front third.
      const net = r(340, NET[0], 505, NET[1]);
      k.plate(f, r(REAR, LID, SEAM, FLOOR - 0.4), -1.2, 0, m.shell, [{ r: net }]);
      k.mesh(f, net, -0.6, FINE, [], 0, m.shell);
      // Its catch at the back: a plastic block with a thumbscrew.
      const s = f === 'side';
      const z = (a: number, b: number): Pt => (s ? [W - b, W - a] : [a, b]);
      const [a, b] = z(0.6, 11);
      for (const [y0, y1] of [[27, 38], [58, 72]] as Pt[]) k.box('back', [a, y0, b, y1], 0, 5, m.trim);
      k.box('back', [a, 38, b, 58], 0, 2, m.trim);
      thumb(k, 'back', (a + b) / 2, 48, 8);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The drive trays. A long card needs the ones it reaches out; fans or a radiator behind the front need them all out.
    if (o.rad !== 'front') TRAYS.forEach((y, i) => ((o.card ?? 0) > 328 && i > 2 && i < 6) || driveTray(k, y));
    // The shroud's lid runs on to the front bracket; a radiator there needs its last part out.
    if (o.rad !== 'front') k.box('top', [OPEN, k.trayZ, 481, W - 6], -SHROUD - 1.5, -SHROUD, m.inner);
    // Behind the opening for the cooler's bracket: the plate for two 2.5" drives.
    k.plate('tray', [68, 71.2, 188, 232], -14, -12.8, m.inner, [...at([98.4, 174.8], [88.4, 150, 160, 221.6]).map((c): Hole => ({ c, rad: 2 })), { c: [125, 133], rad: 2.7 }, { c: [132, 176.6], rad: 2.7 }]);
    for (const [x, y] of at([98.4, 174.8], [88.4, 150, 160, 221.6])) k.ring('tray', x, y, 3.6, 1.2, -12.7, m.dark);
    // The bar that props a long card, screwed in the slot beside the cable holes.
    k.plate('tray', [334, 356, 346, 366], 0, 1.4, m.dark, [], 2);
    screw(k, 'tray', 340, 361, 1.4, 2.8);
    for (const [t, x, y] of [['A', 61, 70.6], ['A', 192.6, 70.6], ['E', 287.6, 70.6], ['EEB', 349.6, 70.6], ['M', 215.4, 273.6], ['M', 192.6, 293.8]] as [string, number, number][]) k.text('tray', t, x, y, 2.6, 0.05, { weight: 500, color: k.shade(-0.3) });
    // The back: a rim round the fan's holes and the card slots, a row of vent holes beside them, and screws.
    line(k, 'back', [[105, 53.4], [217, 53.4], [217, 90], [233.4, 90], [233.4, 181], [217, 181], [217, 218.4], [105, 218.4], [105, 181], [87.4, 181], [87.4, 90], [105, 90]], 0, 1.4);
    line(k, 'back', box([45.4, 226.8, 202.6, 389.8]), 0, 1.4);
    k.box('back', [153, 227.4, 154, 389.2], 0, 0.6, m.inner);
    for (const [z, y] of [[32, 41], [32, 201], [32, 361], [54, 399.6], [103, 400], [151.6, 400.4], [212, 412], [212, 483], [21.6, 497.4], [121, 501], [220.4, 499.4], [49, 58.4], [79, 58.4]] as Pt[]) screw(k, 'back', z, y, 0, 2.8);
    for (const [z, y] of [[14.6, 49], [227.4, 51], [42, 245], [37, 262.4], [167, 220.6], [208.6, 264], [210, 307], [42, 365], [64, 388.6], [135.4, 400], [167, 392], [183.4, 390], [200.6, 424.4], [200.6, 486.4], [14.6, 453], [227.6, 455.4], [41, 422.4], [41, 484.4]] as Pt[]) k.disc('back', z, y, 1.9, 0, 0.1, m.dark);
    frame(k, 'back', [47.6, 412.4, 193.4, 498.4], 1.2, 0, 0.5, m.inner);
  },
};
