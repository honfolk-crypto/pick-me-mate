/**
 * InWin's W50: a black steel tower inside leaning panes of glass. Both sides are folded twice, along lines that lean
 * towards each other, so the case is widest at the foot of its middle. The roof stands out over the front and the back,
 * with louvres along both. Read off InWin's own 1500-pixel pictures of the back, the glass side and both open sides, the
 * motherboard's screws setting the scale. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
const FLOOR = 480;
const MID = 139;
/** The steel: from the back to the front, and its two sides. */
const STEEL: Rect = [42, 27.8, 480, 249.5];

export const W50_TRAY: TrayDetails = {
  cuts: [
    { r: [101.0, 49.7, 151.4, 73.8], rad: 3 },
    { r: [171.7, 49.7, 222.5, 71.7], rad: 3 },
    { r: [232.7, 49.7, 283.5, 71.7], rad: 3 },
    { r: [87.9, 83.2, 245.4, 220.8], rad: 5 },
    { r: [285.6, 71.3, 310.6, 219.1], rad: 4 },
    { r: [78.1, 256.0, 101.4, 274.6], rad: 3 },
    { r: [77.3, 292.4, 223.8, 308.0], rad: 4 },
    { r: [80.7, 344.5, 222.5, 367.8], rad: 4 },
    { r: [99.3, 14.6, 162.8, 41.7], rad: 3 },
    { r: [325.0, 102.2, 343.2, 190.3], rad: 4 },
    { r: [325.0, 249.6, 343.2, 339.4], rad: 4 },
    { pts: [[232.3, 287.7], [284.8, 287.7], [284.8, 230.5], [309.8, 230.5], [309.8, 327.9], [284.8, 327.9], [284.8, 308.0], [232.3, 308.0]] },
    { pts: [[232.3, 344.5], [293.7, 344.5], [293.7, 355.5], [306.4, 355.5], [306.4, 367.8], [232.3, 367.8]] },
  ],
  tiesU: [[81.1, 60.3, 17], [297.9, 59.5, 17]],
  tiesV: [[73.5, 104.3, 17], [73.5, 199.2, 17], [242.0, 259.3, 17], [73.9, 325.8, 17]],
  wells: [[156.9, 254.7], [187.0, 254.7], [176.4, 26.8], [276.3, 26.8], [161.1, 70.9]],
  screws: [[76.0, 377.5], [227.2, 377.5], [316.6, 377.5]],
  holes: [[322.5, 66.7, 1.4], [322.5, 224.6, 1.4], [322.5, 349.1, 1.4], [227.2, 270.8, 1.4], [227.2, 291.1, 1.4], [72.6, 270.8, 1.4]],
  press: [[145.0, 280.9, 179.3, 288.1]],
  etch: [['A', 307.2, 66.7, 4.5], ['E', 322.5, 74.3, 4.5], ['A', 308.1, 224.6, 4.5], ['E', 322.5, 232.2, 4.5], ['A', 299.6, 342.3, 4.5], ['E', 322.5, 356.7, 4.5], ['IMA', 227.6, 76.0, 4.5], ['IMA', 227.6, 231.8, 4.5], ['M', 227.2, 263.2, 4.5], ['M', 227.2, 283.9, 4.5], ['A', 227.2, 342.3, 4.5]],
};

/** The folds and edges of the sides, top and foot: [mm from the back, mm down, mm out from the middle]. */
const EDGES: [P3, P3][] = [
  [[16.4, 2.4, 120.3], [35, 479.6, 130]],
  [[217, 1.4, 129.3], [132, 479.6, 138.8]],
  [[312.5, 1.4, 129.3], [386, 479.6, 138.8]],
  [[511, 2.4, 120.3], [482, 476, 130]],
];

export const W50: CaseStyle = {
  front1: STEEL[2],
  trayEnd: 349,
  back: {
    outline: [[STEEL[1], 12], [STEEL[3], 12], [STEEL[3], FLOOR], [STEEL[1], FLOOR]],
    slots: 8,
    slotW: 104,
    sunk: { d: 7, pts: [[66, 55.5], [116.5, 55.5], [116.5, 212], [181.5, 212], [181.5, 382], [66, 382]] },
    vent: { k: 'half', p: 8, open: 0.62 },
    ventPts: [[121, 58.5], [237, 58.5], [237, 204.5], [121, 204.5]],
    ventScrews: [[126, 78], [231.3, 78], [126, 183], [231.3, 183]],
    covers: { k: 'half', p: 7, open: 0.4 },
    areas: [{ r: [190, 206, 237, 376], p: { k: 'half', p: 8, open: 0.62 }, rad: 0.5 }],
  },
  tray: {},
  shroud: {
    edge: 29,
    top: [{ r: [70, 82, 330, 226], p: { k: 'slot', p: 7, open: 0.5 }, rad: 2 }],
    side: [{ r: [63, 393, 184, 462], rad: 3 }],
  },
  front(k) {
    const { W, D, m } = k;
    // The steel's open front, and the black cheeks that carry the leaning glass.
    k.plate('front', [W - STEEL[3], 12, W - STEEL[1], FLOOR - 1], STEEL[2] - 1.5 - D, STEEL[2] - D, m.inner, [{ r: [W - STEEL[3] + 18, 40, W - STEEL[1] - 18, 452], rad: 6 }], 1);
    for (const z of [STEEL[1], STEEL[3] - 2]) k.plate('side', [[STEEL[2] - 1, 28], [511, 28], [482, 477], [STEEL[2] - 1, 477]], z - W, z + 2 - W, m.shell);
    k.box('front', [W - STEEL[3], 474, W - STEEL[1], 478], STEEL[2] - D, 484 - D, m.shell);
    // The glass leans in towards the foot and widens as it goes.
    const pane = ([x, y, h]: P3, out = 0): P3[] => [[x + out, y, MID + h], [x + out, y, MID - h]];
    const [a, b]: [P3, P3] = [[513.6, 30, 121], [485.6, 478, 130]];
    k.skin([pane(a), pane(b)], m.glass);
    k.skin([pane([a[0] - 3, a[1], a[2]]).reverse(), pane([b[0] - 3, b[1], b[2]]).reverse()], m.glass);
    // Black along its edges.
    for (const s of [1, -1]) {
      const strip = ([x, y, h]: P3): P3[] => { const e: P3[] = [[x + 0.15, y, MID + s * h], [x + 0.15, y, MID + s * (h - 3)]]; return s > 0 ? e : e.reverse(); };
      k.skin([strip(a), strip(b)], m.frit);
    }
  },
  top(k) {
    const { W, D, m } = k;
    // The middle of the roof, widest between its two folds.
    const half: Pt[] = [[28, 120.8], [217, 129.8], [312.5, 129.8], [482, 121.6]];
    const outline: Pt[] = [...half.map(([x, h]): Pt => [x, MID - h]), ...half.map(([x, h]): Pt => [x, MID + h]).reverse()];
    // Two thin wedges to grip it by on either side, where it folds.
    const grips = [1, -1].flatMap((s) => [[392, 318], [137, 211]].map(([a, b]): Hole => ({ pts: [[a!, MID + s * 118], [b!, MID + s * 124.5], [b!, MID + s * 109]] })));
    const cover: Rect = [50.6, 65.8, 466, 242.7];
    k.plate('top', outline, -4, -1, m.shell, [{ r: cover, rad: 8 }, ...grips]);
    for (const s of [1, -1] as const) for (const [[a, h], [b, g]] of [[half[0]!, half[1]!], [half[1]!, half[2]!], [half[2]!, half[3]!]] as [Pt, Pt][]) {
      const row = (y: number): P3[] => { const e: P3[] = [[a, y, MID + s * h], [b, y, MID + s * g]]; return s > 0 ? e : e.reverse(); };
      k.skin([row(1), row(4)], m.shell);
    }
    k.text('top', 'InWin', 264, MID + 117, 6, -0.8, { color: '#3a3c40', weight: 800, spacing: 0.1 });
    k.text('top', 'InWin', 264, MID - 117, 6, -0.8, { color: '#3a3c40', weight: 800, spacing: 0.1 });
    // The filter's frame lies a little lower, with fine mesh in it.
    const c: Rect = [51.6, 66.8, 465, 241.7];
    const f: Rect = [65, 79, 454, 230];
    k.plate('top', c, -3.4, -1.8, m.shell, [{ r: f, rad: 2 }], 7);
    k.mesh('top', f, -2.6, { k: 'round', p: 2, open: 0.4 }, [], 2, m.dark);
    const near: Rect = [70, 84, 450, 226];
    k.plate('top', [44, 30, 478, 247], -9.4, -8, m.inner, [{ r: near, rad: 2 }], 1);
    k.mesh('top', near, -8.7, { k: 'slot', p: 7, open: 0.56 }, [], 2, m.inner);
    // The ports, along the far side near the front.
    const u = 41;
    k.plate('top', [461, u - 9, 479, u + 9], -1, -0.7, m.dark, [], 2.4);
    k.plate('top', [462, u - 8, 478, u + 8], -0.7, -0.2, m.shell, [], 2);
    k.ring('top', 470, u, 3, 0.3, -0.1, m.metal);
    k.plate('top', [374, u - 5.5, 382, u + 5.5], -1, -0.4, m.dark, [], 1.6);
    ports(k, 'top', 'v', u, [], 0, true);
    for (const [t, x] of [['usb3', 445], ['usb3', 429], ['c', 413], ['jack', 396]] as const) {
      if (t === 'jack') (k.disc('top', x, u, 3.4, -1, -0.7, m.metal), k.disc('top', x, u, 1.8, -0.7, -0.6, m.dark));
      else k.plate('top', t === 'c' ? [x - 1.8, u - 4.6, x + 1.8, u + 4.6] : [x - 3.2, u - 7, x + 3.2, u + 7], -1, -0.7, m.dark, [], t === 'c' ? 1.7 : 0.6);
      if (t === 'usb3') k.box('top', [x - 1.8, u - 5.6, x, u + 5.6], -0.7, -0.6, k.paint('#2b62b8'));
    }
    for (const x of [470, 445, 429, 413, 396, 378]) k.box('top', [x - 1, 25, x + 1, 29.5], -1, -0.9, k.paint('#c9cbd0'));
    // The lips over the front and the back: a bar with slanting louvres behind it.
    const [d0, d1] = [MID - 120.3 - W, MID + 120.3 - W];
    k.plate('side', [[480, 5], [518, 5], [518, 0], [D - 0.4, 0], [D - 1.2, 14], [D - 7, 30], [480, 30]], d0, d1, m.shell);
    k.plate('side', [[0.3, 0], [3.6, 0], [3.6, 5], [42, 5], [42, 54], [15, 31], [3.4, 21.7]], d0, d1, m.shell);
    for (let i = 0; i <= 18; i++) for (const front of [true, false]) {
      const z = MID - 116 + i * 12.9;
      const [a, b] = front ? [482, 517.5] : [28, 4];
      k.plate('top', [[a, z], [b, z + 5], [b, z + 8.4], [a, z + 9]], -5, -2, m.shell);
    }
    k.text('back', 'InWin', MID, 9, 7.5, 40.8, { color: '#34363a', weight: 800, spacing: 0.12 });
    k.text('front', 'InWin', W - MID, 9, 7.5, 0, { color: '#34363a', weight: 800, spacing: 0.12 });
  },
  bottom(k) {
    const { W, m } = k;
    const f: Rect = [66, 62, 330, 214];
    k.plate('bottom', STEEL, -1.4, 0, m.inner, [{ r: f, rad: 2 }]);
    k.mesh('bottom', f, -1, { k: 'slot', p: 7, open: 0.5 }, [], 2, m.inner);
    // The foot of the sides and the front: a black rim out to the glass.
    const rim = EDGES.map(([, [x, , h]]): Pt => [x, h]);
    k.plate('bottom', [...rim.map(([x, h]): Pt => [x + (x < 40 ? 4 : 0), MID - h + 0.6]), ...rim.map(([x, h]): Pt => [x + (x < 40 ? 4 : 0), MID + h - 0.6]).reverse()], -2, -0.6, m.shell, [{ r: [STEEL[0] + 0.5, STEEL[1] + 1, STEEL[2] - 1, STEEL[3] - 1] }]);
    const q: Rect = [58, 54, 338, 222];
    k.plate('bottom', q, 0, 1.6, m.dark, [{ r: [q[0] + 5, q[1] + 5, q[2] - 5, q[3] - 5], rad: 2 }], 3);
    k.mesh('bottom', [q[0] + 5, q[1] + 5, q[2] - 5, q[3] - 5], 0.8, { k: 'round', p: 2, open: 0.42 }, [], 2, m.dark);
    k.box('bottom', [186, q[3], 212, q[3] + 7], 0, 1.6, m.dark);
    // Four wedge feet.
    for (const z of [22, W - 53]) {
      k.plate('side', [[41.6, FLOOR], [146.5, FLOOR], [126, 498], [92, 500.6], [41.6, 500.6]], z - W, z + 31 - W, m.shell);
      k.plate('side', [[373, FLOOR], [480, FLOOR], [480, 500.6], [402, 500.6]], z - W, z + 31 - W, m.shell);
      for (const [a, b] of [[48, 88], [408, 474]] as const) k.plate('bottom', [a, z + 5, b, z + 26], 20.6, 22, m.rubber, [], 2);
    }
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    for (const s of [1, -1] as const) {
      const f = s > 0 ? 'side' : 'far';
      const far = s < 0;
      const inset = far ? -STEEL[1] : STEEL[3] - W;
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The steel frame behind the glass, with its clips and screws.
      k.plate(f, u(STEEL[0], 6, STEEL[2], FLOOR - 1), inset - 1.4, inset, m.inner, [{ r: u(56, 21, 463, 464), rad: 4 }], 1);
      for (const a of [130.6, 442]) {
        k.plate(f, u(a - 12, 8.6, a + 12, 16.4), inset, inset + 1.2, m.dark, [], 1);
        k.plate(f, u(a - 4, 7.6, a + 4, 17.4), inset + 1.2, inset + 3, m.dark, [], 3);
      }
      const at: Pt[] = far ? [[53, 10], [146.6, 10], [270, 10], [321, 10], [361, 10], [467, 10], [55, 464], [467, 29], [467, 168], [467, 306], [467, 444], [467, 464]] : [[54, 10], [135.5, 10.6], [385, 10.6], [467, 10], [51, 464], [469.5, 464]];
      for (const [a, y] of at) (k.disc(f, x(a), y, 3.6, inset, inset + 0.8, m.dark, 3), k.disc(f, x(a), y, 1.3, inset + 0.8, inset + 0.9, m.metal));
      if (!far && o.open) continue;
      // Three flat panes a side. On the far side the front one is fine black mesh, for the fans.
      const on = ([a, y, h]: P3, d: number): P3 => [a, y, MID + s * (h + d)];
      const pane = (i: number, d: number): P3[][] => {
        const rows = [0, 1].map((e) => [EDGES[i]![e as 0]!, EDGES[i + 1]![e as 0]!].map((p) => on(p, d)));
        return (d < 0) === far ? rows : rows.map((r) => r.reverse());
      };
      for (const i of [0, 1, 2]) {
        if (far && i === 2) {
          const rows = pane(i, 0);
          k.skin(rows, m.dark, { pat: { k: 'round', p: 2.2, open: 0.42 }, at: rows.map((r) => r.map(([a, y]): Pt => [D - a, y])) });
          continue;
        }
        k.skin(pane(i, 0), m.glass);
        k.skin(pane(i, -3), m.glass);
      }
      // A dark line down each seam and edge.
      EDGES.forEach(([a, b], i) => {
        const w = i === 3 ? 3 : 1.4;
        const line = ([p, y, h]: P3): P3[] => { const e: P3[] = [on([p - (i ? w : 0), y, h], 0.25), on([p + (i === 3 ? 0 : w), y, h], 0.25)]; return far ? e.reverse() : e; };
        k.skin([line(a), line(b)], m.frit);
      });
    }
  },
  inside(k) {
    const { D, m } = k;
    // The plate in the window behind the processor takes a drive on each half.
    const pl: Rect = [116.7, 79.5, 209.8, 224.5];
    k.plate('tray', pl, -4, -2.6, m.inner, [[132, 155.6], [175.4, 199]].flatMap(([a, b]) => [175.9, 182.7].map((y): Hole => ({ r: [a!, y - 1.6, b!, y + 1.6], rad: 1.6 }))), 1);
    for (const [x, y] of [[126, 98], [201.4, 98], [126, 159], [201.4, 159], [126, 199.6], [201.4, 199.6]] as Pt[]) (k.disc('tray', x, y, 4.2, -2.6, -1.4, m.dark, 3.2), k.disc('tray', x, y, 1.5, -1.4, -1.2, m.metal));
    for (const r of [[137.4, 106.9, 190.8, 149.7], [137.4, 208.1, 190.8, 223.5]] as Rect[]) k.plate('tray', r, -2.6, -2, m.inner, [{ r: [r[0] + 1.4, r[1] + 1.4, r[2] - 1.4, r[3] - 1.4], rad: 2.5 }], 3.5);
    // Two black guides for the cables, standing out from the tray's edge.
    for (const [a, b] of [[96.7, 196.1], [244.5, 344.9]] as Pt[]) k.plate('tray', [318, a, 348.4, b], 0, 6, m.dark, [{ r: [326, a + 12, 341, b - 12], rad: 3 }], 4);
    // The side fans' frame, just inside the far panel.
    const open: Rect = [D - 450, 21, D - 356, 441];
    k.plate('far', [D - 463, 7, D - 340, 474], -31, -29.6, m.inner, [{ r: open, rad: 5 }, ...[D - 460, D - 350].flatMap((u) => [0, 1, 2].map((i): Hole => ({ r: [u, 48 + i * 121, u + 4.6, 160 + i * 121], rad: 2.3 })))], 1);
    k.box('tray', [348.6, 20, 350, 474], -34, 0, m.inner);
    // The power supply's plate, the grips and the rivets on the back.
    k.plate('back', [58.3, 388, 217, 476], 0, 1.4, m.inner, [{ pts: [[74, 392.5], [201, 392.5], [201, 399], [209.6, 407], [209.6, 456], [198, 471], [77, 471], [65.6, 458], [65.6, 406], [74, 399]] }], 3);
    for (const [u, y] of [[69, 394.6], [92.7, 394.6], [206, 394.6], [69, 468], [182, 468], [206, 468], [59, 73.5], [109, 52], [139.5, 211.5], [59, 224], [184.6, 229], [59, 368], [184.6, 368], [83.4, 385.5], [209, 385.5], [231.6, 407]] as Pt[]) (k.disc('back', u, y, 2.6, 0, 1.6, m.inner), k.disc('back', u, y, 1.2, 1.6, 1.7, m.dark));
    for (const y of [418, 469]) thumb(k, 'back', 244, y, 3);
  },
};
