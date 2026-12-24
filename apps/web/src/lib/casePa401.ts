/**
 * ASUS's ProArt PA401 Wood Edition: fins of ash down the front, turned to follow its rounded corners, under a mesh lid with
 * the ports in a sunk panel. Read off ASUS's straight-on pictures of every side, with the panels on and off; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { arc, box, line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The steel's back: ASUS's cable clips stick out behind it. */
const BACK = 9;
/** Where the side panels end, and the front's plastic column behind the fins. */
const FRONT = 372;
const COLUMN = 380.5;
/** The underside of the lid, and the steel's floor. */
const LID = 16.5;
const FLOOR = 485;
/** The power supply cover's top, and how far it runs beside the tray and along the glass before it is cut away under the fans. */
const COVER = 384;
const SHORT = 289;
const LONG = 318;

/** Round holes in staggered columns. */
const HOLES = (at: Pt): Pattern => ({ k: 'round', p: 14.45, q: 8.35, open: 0.57, at });

export const PA401_TRAY: TrayDetails = {
  open: [
    { r: [29, 55, 41.5, 74.5], rad: 2 },
    { r: [75, 55, 110, 74.5], rad: 3 },
    { r: [182.5, 55, 217.5, 74.5], rad: 3 },
    { r: [313, 34.5, 350, 70], rad: 2 },
    // Behind the processor.
    { r: [61.5, 100, 216, 224], rad: 10 },
    { r: [312.5, 85.5, 350.5, 230.5], rad: 3 },
    { r: [312.5, 249, 350.5, 358.5], rad: 3 },
    { r: [181, 312, 192.5, 345], rad: 4 },
  ],
  tiesU: [[60.5, 36.5, 20], [145, 36.5, 20], [145, 59.5, 20], [76, 371.4, 20], [148, 371.4, 20]],
  tiesV: [[222.8, 139, 27], [222.8, 239.4, 27], [222.8, 337.3, 27], [298.7, 139, 27], [298.7, 239.4, 27], [298.7, 337.3, 27]],
};

/** The fins in plan [mm from the glass side, mm from the back, turn from straight ahead (degrees), width], down to the middle; the rest mirror them. */
const FINS: [number, number, number, number][] = [
  [10.6, 390.2, 47, 6.4],
  [26, 400, 21, 6.2],
  [39.8, 402.6, 8, 5.6],
  [58.4, 403, 0, 5],
  [76.6, 403, 0, 5],
  [94.8, 403, 0, 5],
  [113, 403, 0, 5],
];

function front(k: CaseKit, tan: boolean) {
  const { W, D, m } = k;
  const at = (x: number) => x - D;
  // The steel front with an opening for each fan, and the plastic column over it.
  k.plate('front', [5, 17, W - 5, FLOOR], at(FRONT) - 2, at(FRONT) - 0.6, m.inner, [174, 334].map((y): Hole => ({ c: [112.5, y], rad: 78 })));
  for (const y of [174, 334]) for (const u of [-1, 1]) for (const v of [-1, 1]) screw(k, 'front', 112.5 + u * 64, y + v * 64, at(FRONT) - 0.6, 2.8);
  k.plate('front', [2.4, 17, W - 2.4, 488], at(FRONT) + 0.6, at(COLUMN), m.shell, [{ r: [33, 24, 191.5, 470], rad: 2 }], 1.5);
  // The panel that holds the fins, its filter, and the bars and rings across it.
  k.plate('front', [31, 20, 193.5, 484], at(COLUMN), at(393), m.shell, [{ r: [34, 61, 190.5, 446] }]);
  k.mesh('front', [34, 61, 190.5, 446], at(388), { k: 'square', p: 1.9, open: 0.42 }, [], 0, tan ? m.shell : m.dark);
  const [d0, d1] = [at(393), at(395.4)];
  const rod = (pts: Pt[]) => {
    const q = pts.filter(([u, v]) => u >= 31 && u <= 193.5 && v > 22 && v < 452);
    q.slice(1).forEach((p, i) => bar(k, 'front', q[i]!, p, 2.2, d0, d1, m.shell));
  };
  for (const y of [22, 87.3, 318.7, 450.5]) k.box('front', [31, y - 1.2, 193.5, y + 1.2], d0, d1, m.shell);
  k.box('front', [106, 22, 108.2, 61], d0, d1, m.shell);
  rod([[31, 163], [107, 87.5]]);
  rod([[31, 176], [181, 290.5], [193, 299]]);
  rod([[31, 397], [107, 319]]);
  rod(arc(163, 90, 58, 180, 40, 10));
  rod(arc(161, 157, 58, 215, 30, 12));
  rod(arc(133, 234, 85, 0, 360, 30));
  rod(arc(165, 392, 60, 215, 50, 12));
  // The fins.
  for (const [u0, x0, turn, w] of FINS)
    for (const far of u0 > 112 ? [false] : [false, true]) {
      const t = (turn * Math.PI) / 180;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      // Along the fin (outwards) and across it, its outer edge a little rounded.
      const pts = ([[-9, -w / 2], [8, -w / 2], [9, -w / 2 + 1], [9, w / 2 - 1], [8, w / 2], [-9, w / 2]] as Pt[]).map(([a, b]): Pt => {
        const [x, u] = [x0 + a * c - b * s, u0 - a * s - b * c];
        return [x, far ? u : W - u];
      });
      k.plate('top', pts, -484, -19.5, m.wood);
      k.plate('top', pts.map(([x, z]): Pt => [x0 + (x - x0) * 0.9, z]), -485.4, -18, m.wood);
    }
  // The round badge.
  const gold = k.paint(tan ? '#7c6a50' : '#d8b36c', { metalness: 0.6, roughness: 0.35 });
  const d = 0.2;
  k.disc('front', 47.5, 465, 13, -1.4, d, tan ? m.wood : m.dark);
  k.ring('front', 47.5, 465, 12.8, 0.6, d, gold);
  const thin = (pts: Pt[]) => pts.slice(1).forEach((p, i) => bar(k, 'front', pts[i]!, p, 0.7, d, d + 0.35, gold));
  thin([[39.6, 455], [39.6, 475]]);
  thin([[35, 466.5], [60, 466.5]]);
  thin(arc(44, 460.5, 6, -90, 90, 7));
  thin(arc(52, 459, 8, -60, 80, 6));
  thin(arc(58, 477, 10.5, 182, 268, 6));
  thin([[40, 467], [48, 477]]);
}

const make = (tan: boolean): CaseStyle => ({
  ...(tan ? { inner: '#ad9b89' } : {}),
  front1: FRONT - 2,
  trayEnd: 368,
  back: {
    slots: 7,
    slotW: 101,
    vent: HOLES([120.5, 80]),
    ventPts: [[117, 76], [196.7, 76], [196.7, 113.5], [204.3, 113.5], [204.3, 163.5], [196.7, 163.5], [196.7, 201.5], [117, 201.5], [117, 163.5], [109.7, 163.5], [109.7, 113.5], [117, 113.5]],
    ventScrews: [],
    covers: { k: 'round', p: 9.35, q: 5.4, open: 0.47 },
    coverMat: 'shell',
    areas: [
      ...([[70.8, 106.6], [124.6, 206.8], [225.6, 307.4], [325.6, 407.6], [426.8, 463.2]] as Pt[]).map(([a, b]) => ({ r: [10.6, a, 25, b] as Rect, p: HOLES([14.3, 74.5]) })),
      ...([[70.8, 86.8], [95.6, 103.4], [128.8, 203.6], [229.6, 237.4], [246, 304], [329.6, 354], [363, 404.4], [430.6, 463.2]] as Pt[]).map(([a, b]) => ({ r: [25.6, a, 32, b] as Rect, p: HOLES([14.3, 74.5]) })),
      { r: [163.6, 216.8, 214, 382.6], p: HOLES([167, 220.5]) },
    ],
    // The slots for the fan's screws, long enough for it to slide down.
    cuts: ([[104.8, 83], [209.3, 83], [104.8, 187.5], [209.3, 187.5]] as Pt[]).map(([u, v]): Hole => ({ r: [u - 2.4, v, u + 2.4, v + 16.5], rad: 2.4 })),
    sunk: { d: 18, pts: [[40, 71], [90, 71], [90, 225.5], [153, 225.5], [153, 380], [40, 380]] },
    outline: [[6, 16.8], [219, 16.8], [219, FLOOR], [6, FLOOR]],
  },
  tray: { outline: [[13, 24], [367, 24], [367, 404], [SHORT + 10, 404], [SHORT + 10, 398], [13, 398]] },
  shroud: { open: 1, edge: 8, top: [{ r: [229, 130, 253, 146], rad: 1 }], side: [], mat: 'inner' },
  shroudTo: [SHORT, SHORT],
  front: (k) => front(k, tan),
  top(k) {
    const { W, D, m } = k;
    // The lid: mesh to its edges, and at the front a sunk panel with round ends.
    const z = (u: number) => W - u;
    const E = D - 4;
    const R = 38;
    const out: Pt[] = [[7.5, 0], [E - R, 0], ...arc(E - R, R, R, 270, 360, 8), ...arc(E - R, W - R, R, 0, 90, 8), [7.5, W]];
    const net: Pt[] = [[9, 2.6], [371, 2.6], [371, 8], [367, 13], [365, 20], [365, W - 20], [367, W - 13], [371, W - 8], [371, W - 2.6], [9, W - 2.6]];
    k.plate('top', out, -LID, -0.4, m.shell, [{ pts: net }]);
    k.mesh('top', net, -1, { k: 'round', p: 3.3, q: 5.7, open: 0.5 });
    const pill: Pt[] = [...arc(383, 28, 17, 180, 360, 10), ...arc(383, W - 28, 17, 0, 180, 10)];
    line(k, 'top', pill, -0.4, 0.8);
    const steel = k.paint(k.shade(0.08), { metalness: 0.35, roughness: 0.45 });
    const knob = (u: number, r: number) => {
      k.disc('top', 383, z(u), r + 0.5, -0.4, -0.3, m.dark);
      k.disc('top', 383, z(u), r, -0.3, 0.5, steel, r - 0.4);
    };
    knob(38.7, 8.7);
    knob(184, 10);
    knob(151, 4);
    k.ring('top', 383, z(184), 2.2, 0.35, 0.5, k.paint(k.shade(0.35)));
    ports(k, 'top', 'v', 383, [['usb', z(65)], ['usb', z(90)], ['jack', z(111.4)], ['c', z(131)]], -0.4);
    k.plate('top', [377, z(170) - 2, 389, z(170) + 2], -0.4, -0.25, m.dark, [], 2);
    k.disc('top', 386.6, z(170), 1.9, -0.25, 0.4, steel);
    const ink = { turn: Math.PI / 2, weight: 500, color: k.shade(0.45) };
    for (const [u, s] of [[65, '3.0'], [90, '3.0'], [131, 'TYPE C']] as const) k.text('top', s, 374, z(u), 1.9, -0.3, ink);
    k.text('top', 'MAX', 371.4, z(38.7), 1.7, -0.3, ink);
    k.text('top', 'AUTO', 395, z(38.7), 1.7, -0.3, ink);
    k.text('front', 'ProArt', W / 2, 8.6, 6.4, E - D + 0.05, { weight: 400, spacing: 0, color: k.shade(0.22) });
    k.text('side', 'Power Up Your Imagination', 340, 7.6, 3.4, 0.05, { weight: 500, spacing: 0.02, color: k.shade(0.6) });
    // The steel roof: open, with a rail of screw slots down each side.
    for (const [a, b] of [[54, 76], [182, 204]] as Pt[]) {
      const mid = (a + b) / 2;
      k.plate('top', [34, a, 352, b], -21, -19.6, m.inner, [[58, 110], [126, 178], [194, 246], [262, 314]].flatMap(([p, q]): Hole[] => [-5.5, 5.5].map((s): Hole => ({ r: [p!, mid + s - 2.2, q!, mid + s + 2.2], rad: 2.2 }))));
    }
    for (const [a, b] of [[12, 34], [352, 370]] as Pt[]) k.box('top', [a, 6, b, W - 6], -21, -19.6, m.inner);
    for (const [a, b] of [[6, 54], [204, W - 6]] as Pt[]) k.box('top', [34, a, 352, b], -21, -19.6, m.inner);
    k.box('back', [8, 1.2, W - 8, 6], 1.4, 1.5, k.paint(k.shade(-0.3)));
    line(k, 'back', [[89, 6], [89, LID], [136, LID], [136, 6]], 1.5, 0.7, false);
    k.plate('back', [92, 13, 133.5, 17.6], 0, 6, m.shell, [], 1.5);
  },
  bottom(k) {
    const { W, m } = k;
    k.plate('bottom', [BACK + 1, 6, FRONT, W - 6], -1.5, 0, m.shell, [{ r: [48, 50, 178, 178], rad: 3 }], 1);
    k.mesh('bottom', [48, 50, 178, 178], -0.8, { k: 'pill', p: 11, q: 6, open: 0.5 }, [], 3, m.shell);
    // The filter under the power supply slides out of the back.
    k.plate('bottom', [BACK + 3, 30, 232, 194], 0.4, 3.6, m.dark, [{ r: [44, 46, 184, 180] }], 2);
    k.mesh('bottom', [44, 46, 184, 180], 2, { k: 'square', p: 1.7, open: 0.42 }, [], 0, m.dark);
    for (const z of [90, 135]) k.box('bottom', [44, z - 1.2, 184, z + 1.2], 2, 4, m.dark);
    k.box('bottom', [90, 46, 92.4, 180], 2, 4, m.dark);
    k.box('bottom', [137, 46, 139.4, 180], 2, 4, m.dark);
    for (const x of [28, 355])
      for (const z of [23, W - 23]) {
        k.disc('bottom', x, z, 11.4, 0, 15.4, tan ? m.shell : m.inner, 10.8);
        k.disc('bottom', x, z, 9.6, 15.4, 18, m.rubber);
      }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The frame behind the panel: rails along the top and bottom, a post at each end, and the clips' openings.
    const d = -6.4;
    const clips: Hole[] = [[56, 74], [184, 203], [314, 332]].map(([a, b]): Hole => ({ r: [a!, 28.5, b!, 34.5], rad: 0.8 }));
    k.plate('side', [BACK + 0.6, 17, FRONT, FLOOR], d - 1.4, d, m.inner, [{ r: [26, 39, 357, 473], rad: 2 }, ...clips]);
    for (const x of [94, 225, 292]) (k.plate('side', [x - 11, 28, x + 11, 35.6], d, d + 0.1, m.dark, [], 1), k.plate('side', [x - 9, 30.4, x + 9, 33.6], d + 0.1, d + 1.8, m.inner, [], 1));
    for (const [x, y] of [[15.5, 33.5], [22, 27.5], [360, 27], [366, 33], [15, 470.5], [21, 476.5], [360, 476.5], [366, 470.5]] as Pt[]) screw(k, 'side', x, y, d, 1.8);
    if (!o.open) {
      glassPanel(k, 'side', [BACK, 17, FRONT + 0.4, 487], -5.4, -1.6, [24, 21, 24, 21], 0.8, tan ? m.shell : m.frit);
      // The name printed on the glass.
      const ink = { weight: 500, spacing: 0.06, color: tan ? '#efe6da' : '#c4c6ca' };
      ['ASUS', 'PROART', 'CASE'].forEach((s, i) => k.text('side', s, [85, 88.5, 85][i]!, 446.5 + i * 6.3, 3.4, -1.5, ink));
      const pen = k.paint(ink.color);
      const thin = (pts: Pt[]) => pts.slice(1).forEach((p, i) => bar(k, 'side', pts[i]!, p, 0.45, -1.6, -1.5, pen));
      thin([...box([34, 445, 74.6, 461]), [34, 445]]);
      thin([[34, 453], [74.6, 453]]);
      for (const x of [38.4, 46.5, 62.2, 66]) thin([[x, 445], [x, 461]]);
      thin(arc(54.4, 453, 8, 0, 360, 20));
      thin(arc(41, 449, 4, -90, 90, 6));
      thin(arc(69, 449, 4, -90, 90, 6));
      thin([[41, 453], [46.5, 461]]);
      thin([[69, 453], [74.6, 461]]);
      thin([[48.5, 458.5], [60, 447.5]]);
    }
    k.plate('far', [D - FRONT - 0.4, 17, D - BACK - 0.6, 487], -3, -1.6, m.shell, [], 0.6);
    // ASUS's clips for cables, standing out of the back at the far side.
    for (const y of [113.5, 214.8, 316, 417.5]) {
      k.box('back', [5, y - 5, 34, y + 5], 1.5, 8.4, tan ? m.inner : m.dark);
      k.box('back', [29, y - 7, 36, y + 8.5], 0, 4, tan ? m.inner : m.dark);
      k.plate('back', [4.5, y - 5.6, 33, y + 5.2], 7.4, 8.6, m.inner, [], 1);
      k.text('back', 'ProArt', 20, y, 3, 8.65, { weight: 400, spacing: 0, color: k.shade(0.3, m.inner) });
    }
  },
  inside(k, L) {
    const { W, D, m } = k;
    const inner = m.inner;
    // The fold along the tray, and the catch that the drive plate behind it hangs on.
    k.box('tray', [304.6, 26, 305.8, 398], 0, 0.7, inner);
    const tab = (f: FaceId, r: Rect) => k.box(f, r, 0, 3, inner);
    for (const x of [79, 166]) tab('tray', [x - 10, 346, x + 10, 348.6]);
    for (const x of [84, 160]) tab('tray', [x - 8, 242.4, x + 8, 245]);
    if (L.shroud) {
      // The cover's front end is cut away under the fans, further out beside the tray.
      const tz = k.trayZ;
      const zs = W - 8;
      k.quad([[SHORT, COVER, zs], [LONG + 10, COVER, zs], [SHORT, COVER, tz], [SHORT, COVER, tz]], inner, true);
      k.box('side', [LONG, COVER, FRONT - 3, COVER + 8], zs - W - 1.5, zs - W, inner);
      k.box('side', [BACK + 6, COVER, FRONT - 3, FLOOR - 1], zs - W - 1.5, zs - W, inner);
    }
    // On the back: the lines pressed round the fan's holes and the power supply's frame, the grip over the slots, and the rivets.
    line(k, 'back', [[111, 73], [201, 73], [201, 104], [211.5, 104], [211.5, 172.5], [201, 172.5], [201, 205], [111, 205], [111, 172.5], [101, 172.5], [101, 104], [111, 104]], 0, 1.3);
    for (const [u, v] of [[104.6, 78.4], [209.2, 78.4], [104.6, 183], [209.2, 183]] as Pt[]) screw(k, 'back', u, v, 0, 2.7);
    k.loft('back', [[97, 224.6], [109, 212], [132, 212], [145, 224.6]], [[100, 224.6], [111, 214.5], [130, 214.5], [142, 224.6]], 0, 4, m.shell);
    line(k, 'back', box([37.5, 387.5, 209, 480]), 0, 1);
    line(k, 'back', box([41, 391.5, 206, 476]), 0, 1.4);
    line(k, 'back', [[41, 422.5], [47, 424], [53, 432], [53, 435], [47, 443], [41, 444.5]], 0, 1.2, false);
    for (const y of [422.5, 444.5]) line(k, 'back', [[197, y], [206, y]], 0, 1.2, false);
    for (const u of [43, 204.3]) screw(k, 'back', u, 433.5, 0, 4.2);
    for (const [u, v] of [[42.8, 22.4], [182, 22.4], [33.2, 90.7], [93, 90.7], [93, 195], [151, 218.4], [33, 241.5], [159.5, 311], [33, 358.5], [159.5, 370], [56, 383], [137.6, 383], [22, 478.8]] as Pt[]) screw(k, 'back', u, v, 0, 1.8);
    for (const u of [17, 208]) k.plate('back', [u - 3.2, 28, u + 3.2, 42], 0, 3, m.shell, [], 1);
    // The latch that locks the glass.
    k.plate('back', [172, 33.6, 188, 38.4], 0, 0.15, m.dark, [], 2.4);
    k.disc('back', 174.4, 36, 2.3, 0.15, 1.6, m.shell);
    // Each card slot's screw, on the bracket that faces the glass side.
    for (let i = 0; i < 7; i++) screw(k, 'side', 22.5, 243 + i * 20.32, 149 - W, 2.6);
    k.box('front', [W - 152, 236, W - 149, 378], 18 - D, 28 - D, inner);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
  },
});

export const PROART_PA401: CaseStyle = { ...make(false), versions: { Beige: make(true) } };
