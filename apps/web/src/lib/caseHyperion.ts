/**
 * ASUS's ROG Hyperion GR701: a steel case slung in a tube frame that runs along the top and the bottom and crosses in an X
 * at the front, with a lit triangle above and below the crossing and glass doors ending in folded aluminium. Read off ASUS's
 * straight-on pictures of the front, the back, the closed doors and both open sides (their motherboard holes set the scale
 * of the tray); sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import { bar, sideFans, type CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];

/** The steel body: from the far side to the glass side, its floor, and the front wall the fans hang on. */
const BODY: Pt = [34, 234];
const FLOOR = 606;
const WALL = 524;
/** The power supply cover's top, and where it ends for a front radiator. */
const LID = 505;
/** Where the doors' glass ends and their folded aluminium starts, how far out, and the fold's inner edge. */
const FOLD: [Pt, Pt] = [[545, 3], [598, 71]];
/** The fans that can go beside the board, behind the lettered cover. */
const SIDE: [number, number, number, number] = [405, 214, 334, 454];
const COVER: Rect = [337, 129, 471, 532];

export const HYPERION_TRAY: TrayDetails = {
  open: [{ r: [349, 150, 461, 518], rad: 4 }, { r: [495, 153, 505, 176], rad: 3 }],
  cuts: [
    { pts: [[42.6, 193.6], [70, 164.7], [211, 164.7], [220.2, 174], [220.2, 279.5], [192.5, 308], [56, 308], [42.6, 293]] },
    // Two rows of leaning slots over the board.
    { pts: [[33, 100], [95, 100], [114, 120.5], [33, 120.5]] },
    { pts: [[146, 100], [242, 100], [263, 120.5], [167, 120.5]] },
    { pts: [[34, 131], [129.6, 131], [123, 141], [42, 141]] },
    { pts: [[170, 131], [269, 131], [262, 141], [179, 141]] },
    // Beside and under the board, each with a printed rubber flap.
    { pts: [[293.8, 149.2], [334, 186], [334, 289], [293.8, 327], [280.6, 312.6], [280.6, 157]] },
    { pts: [[52, 460.6], [151.7, 460.6], [158.8, 466], [132, 496.7], [31, 496.7], [25.6, 491]] },
    { pts: [[187, 460.6], [285, 460.6], [290, 466], [262, 496.7], [162, 496.7], [157.7, 491]] },
  ],
  tiesV: [[265.3, 196, 22], [265.3, 258.5, 22], [216.3, 340.4, 22], [265.3, 340.4, 22], [216.3, 420, 22], [265.3, 420, 22], [495, 200, 20], [495, 362, 20]],
  taps: [[74, 326], [149, 326], [249, 349], [229, 378.7], [249, 408], [328.6, 164], [479, 164]],
  wells: [[312.6, 142], [317, 500]],
  press: [
    [[36, 147.5], [267, 147.5], [276, 157], [276, 442], [265, 454], [36, 454], [28, 446], [28, 156]],
    [[66, 319], [166, 319], [172, 325], [172, 424.5], [157, 442.5], [55, 442.5], [48.7, 436], [48.7, 334]],
    [[72, 368], [77, 363], [137, 363], [142, 368], [142, 405], [137, 410], [77, 410], [72, 405]],
  ],
  etch: [['ATX', 88, 375, 4], ['Micro ATX  M', 105, 387, 4], ['Mini ITX', 97, 399, 4]],
};

/** A rectangle given from the back, on either side's own axis. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

/** A solid through a row of rings of corners [from the back, down, from the far side], flat sides and both ends closed. */
function tube(k: CaseKit, rings: P3[][], m: THREE.Material) {
  const v = rings.map((r) => r.map(([x, y, z]) => new THREE.Vector3(x - k.D / 2, k.H / 2 - y, z - k.W / 2)));
  const out: THREE.Vector3[] = [];
  const mid = (list: THREE.Vector3[]) => list.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(list.length);
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, from: THREE.Vector3) => {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.dot(a.clone().sub(from)) >= 0) out.push(a, b, c);
    else out.push(a, c, b);
  };
  for (let i = 1; i < v.length; i++) {
    const [p, q] = [v[i - 1]!, v[i]!];
    const c = mid([...p, ...q]);
    p.forEach((a, j) => {
      const n = (j + 1) % p.length;
      tri(a, p[n]!, q[n]!, c);
      tri(a, q[n]!, q[j]!, c);
    });
  }
  const c = mid(v.flat());
  for (const r of [v[0]!, v[v.length - 1]!]) for (let j = 2; j < r.length; j++) tri(r[0]!, r[j - 1]!, r[j]!, c);
  const g = new THREE.BufferGeometry().setFromPoints(out);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(out.length * 2).fill(0), 2));
  g.computeVertexNormals();
  k.put(new THREE.Matrix4(), g, m);
}

/** The frame's tube at one place: across from its outer to its inner edge, and its outer and inner faces [from the back, down]. */
const ringAt = (w0: number, w1: number, [xf, yf]: Pt, [xb, yb]: Pt): P3[] => {
  const [xm, ym] = [xf + (xb - xf) * 0.25, yf + (yb - yf) * 0.25];
  return [[xb, yb, w0 + 4], [xm, ym, w0], [xf, yf, w0 + 7], [xf, yf, w1 - 7], [xm, ym, w1], [xb, yb, w1 - 3]];
};
/** The same where the two tubes run into one: no gap or groove at the middle of the case. */
const JOIN = (w0: number, f: Pt, b: Pt): P3[] => {
  const v = ringAt(w0, 134, f, b);
  for (const i of [3, 4, 5]) v[i]![2] = 134;
  return v;
};
/** From the back along the top, down to the crossing, and out again to the back along the bottom; seen from either side. */
const FRAME: P3[][] = [
  ringAt(1, 42, [2, 0], [16, 36]), ringAt(1, 42, [536, 0], [540, 36]), ringAt(1, 41, [553, 5], [546, 39]), ringAt(8, 34, [564, 20], [554, 51]),
  ringAt(59, 89, [613, 150], [584, 160]), JOIN(103, [650, 240], [612, 250]), JOIN(114, [656, 259], [622, 272]),
  JOIN(114, [656, 380], [622, 367]), JOIN(100, [651, 400], [612, 390]), ringAt(61, 89, [610, 502], [582, 491]),
  ringAt(8, 34, [564, 619], [554, 588]), ringAt(1, 41, [553, 634], [546, 600]), ringAt(1, 42, [536, 639], [540, 603]), ringAt(1, 42, [2, 639], [16, 603]),
];

/** The ROG eye, in mm on the front's upper triangle. */
const EYE: Pt[][] = [
  [[105, 95], [119, 99.5], [126, 99], [139, 89.5], [152, 83.5], [164, 81], [152, 88.5], [141, 94], [128, 102], [118, 103.5]],
  [[131, 103], [143, 96], [155, 91.5], [167, 88.5], [163, 97], [156, 105], [149, 109.5], [137, 108.5], [122, 105]],
];

export const ROG_HYPERION: CaseStyle = {
  front1: 530,
  trayEnd: 522,
  paleFilter: 1,
  back: {
    slots: 9,
    outline: [[BODY[0], 95.5], [BODY[1], 95.5], [BODY[1], FLOOR], [BODY[0], FLOOR]],
    vent: { k: 'diag', p: 11, q: 16, open: 0.55 },
    ventPts: [[108, 144], [190, 144], [223, 176], [223, 301], [142, 301], [108, 268]],
    covers: { k: 'square', p: 16, q: 11, open: 0.42 },
    slotW: 110,
    cuts: [
      ...[0, 1, 2, 3, 4].map((i): Hole => ({ pts: ([[182.5, 315.7], [193.7, 315.7], [218.7, 340], [218.7, 357], [208, 357], [182.5, 333]] as Pt[]).map(([z, y]): Pt => [z, y + i * 31.2]) })),
    ],
    screws: [],
  },
  tray: { outline: [[16, 97], [522, 97], [522, FLOOR - 2], [16, FLOOR - 2]] },
  shroud: {
    top: [{ r: [30, 58, 330, 214], p: { k: 'round', p: 9, open: 0.45 }, rad: 4 }],
    side: [{ r: [40, 529, 206, 569], rad: 5 }],
    edge: 34,
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The frame, one tube each side.
    for (const s of [0, 1]) tube(k, FRAME.map((r) => r.map(([x, y, w]): P3 => [x, y, s ? w : W - w])), m.shell);
    for (const s of [0, 1]) for (const y of [k.H - 1.2]) k.box('bottom', s ? [30, 9, 530, 34] : [30, W - 34, 530, W - 9], y - k.floor, y - k.floor + 1.2, m.rubber);
    // The wall the front fans hang on, a filter before it.
    const deep = WALL - D;
    k.plate('front', [W - BODY[1], 120, W - BODY[0], FLOOR], deep - 1.4, deep, m.inner, [227, 367, 507].map((v): Hole => ({ c: [W / 2, v], rad: 66.5 })));
    k.mesh('front', [W / 2 - 78, 150, W / 2 + 78, 584], deep + 6, { k: 'square', p: 1.8, open: 0.5 }, [], 0, m.dark);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // Louvres standing in the gaps either side of the crossing.
    for (const f of ['side', 'far'] as const) {
      const p = (x: number) => (f === 'side' ? x : D - x);
      k.plate(f, ([[530, 123], [562, 123], [569, 215], [584, 282], [584, 356], [566, 424], [554, 439], [547, 498], [530, 514]] as Pt[]).map(([x, y]): Pt => [p(x), y]), -52, -40, m.inner);
      for (const y of [303, 334]) k.box(f, on(k, f, [571, y - 7, 583, y + 7]), -40, -39.6, m.dark);
      for (const [a, b] of [[[574, 205], [596, 300]], [[586, 232], [602, 310]], [[596, 332], [576, 440]], [[602, 330], [588, 405]]] as [Pt, Pt][]) bar(k, f, [p(a[0]), a[1]], [p(b[0]), b[1]], 6, -78, -62, m.shell);
    }
    // The two triangles: a block with a brushed plate let into its face, slotted, with light along its edges.
    const brushed = k.paint(o.white ? '#e3e5e7' : '#5a5d63', { metalness: 0.65, roughness: 0.38 });
    for (const up of [true, false]) {
      const y = (v: number) => (up ? v : 636 - v);
      const base: P3[] = [[586, y(48), W - 58], [586, y(48), W - 210], [632, y(222), W - 134]];
      const face: P3[] = [[612, y(55), W - 68], [612, y(55), W - 200], [650, y(181), W - 134]];
      tube(k, [base.map(([, b, z]): P3 => [548, b, z]), base, face], m.shell);
      const f = up ? k.slope([612, 55], [650, 181]) : k.slope([650, y(181)], [612, y(55)]);
      const len = Math.hypot(38, 126);
      const v = (q: number) => (up ? q : len - q);
      const tri = (g: number): Pt[] => [[79 + g * 1.7, v(5 + g)], [189 - g * 1.7, v(5 + g)], [134, v(118 - g * 2)]];
      k.plate(f, tri(-1.2), 0, 0.3, m.dark);
      // Leaning slots in columns, every other one half a step on, cut short at the plate's edges and around the eye.
      const holes: Hole[] = [];
      for (let c = -11; c <= 11; c++) {
        const at = (cv: number) => 134 + c * 6.3 + (cv - 45) * 0.27;
        const free = (cv: number) => {
          const cu = at(cv);
          if (cv < 11 || Math.abs(cu - 134) > 55 * (1 - (cv - 5) / 113) - 6) return false;
          // The eye climbs from its tail on the left to its top on the right.
          const t = (cu - 101) / 70;
          return !up || t < 0 || t > 1 || cv < 43 - t * 20 || cv > 59 - t * 6;
        };
        let from = 0;
        for (let cv = 8; cv < 110; cv++) {
          const open = free(cv) && (((cv + (c % 2 ? 12 : 0)) % 24) + 24) % 24 > 5;
          if (open && !from) from = cv;
          if (open || !from) continue;
          const [a, b] = [from, cv - 1];
          from = 0;
          if (b - a < 6) continue;
          const slot: Pt[] = [[at(a) - 1.8, a + 1.4], [at(a) - 0.6, a], [at(a) + 1.8, a + 1.8], [at(b) + 1.8, b - 1.4], [at(b) + 0.6, b], [at(b) - 1.8, b - 1.8]];
          holes.push({ pts: slot.map(([x, w]): Pt => [x, v(w)]) });
        }
      }
      k.plate(f, tri(0), 0.3, 1.8, brushed, holes);
      if (up) for (const p of EYE) k.plate(f, p.map(([a, b]): Pt => [a, (b - 55) * 1.044]), 1.8, 2.5, o.light());
      // The lights: across the block's wide end, and along the lower half of each edge.
      k.box(f, [84, v(1.8) - 1, 184, v(1.8) + 1], 0, 0.8, o.light());
      for (const s of [-1, 1]) bar(k, f, [134 + s * 43, v(41)], [134 + s * 9.5, v(110)], 2, 0, 0.8, o.light());
    }
    // The tail under the lower triangle.
    tube(k, [[[548, 584, W - 60], [548, 584, W - 208], [548, 605, W - 190], [548, 605, W - 78]], [[606, 584, W - 60], [606, 584, W - 208], [600, 605, W - 190], [600, 605, W - 78]]], m.shell);
    // The slope with the ports, over the upper triangle.
    tube(k, [[[545, 39, W - 82], [545, 39, W - 186], [545, 66, W - 215], [545, 66, W - 53]], [[557, 39, W - 82], [557, 39, W - 186], [557, 66, W - 215], [557, 66, W - 53]], [[604, 52, W - 68], [604, 52, W - 200], [600, 60, W - 206], [600, 60, W - 62]]], m.shell);
    const p = k.slope([557, 39], [604, 52]);
    k.plate(p, [[121, 3], [147, 3], [143, 8.5], [125, 8.5]], 0, 0.6, m.dark);
    k.plate(p, [[122.6, 3.6], [145.4, 3.6], [142.4, 7.9], [125.6, 7.9]], 0.6, 0.9, m.shell);
    k.ring(p, 134, 5.7, 1.2, 0.3, 0.9, m.logo);
    ports(k, p, 'u', 18, [['usb', 96], ['usb', 115.5], ['jack', 134], ['usb', 152.5], ['usb', 172]]);
    ports(k, p, 'u', 32, [['c', 115.5], ['c', 152.5]]);
    k.plate(p, [89.5, 29.5, 102.5, 35], 0, 0.7, m.dark, [], 0.6);
    k.plate(p, [90.2, 30.2, 101.8, 34.3], 0.7, 1, m.shell, [], 0.4);
    k.plate(p, [167.5, 30.2, 176.5, 33.8], 0, 0.7, m.dark, [], 1.8);
    k.plate(p, [168.1, 30.8, 175.9, 33.2], 0.7, 1, m.shell, [], 1.2);
    const ink = { weight: 600, color: k.shade(1) };
    for (const u of [96, 115.5, 152.5, 172]) k.text(p, 'USB3.0', u, 24, 1.8, 0.1, ink);
    for (const [s, u] of [['LED', 96], ['TYPE C', 115.5], ['TYPE C', 152.5], ['RESET', 172]] as const) k.text(p, s, u, 38, 1.8, 0.1, ink);
    for (const u of [89, 96, 103]) k.box(p, [u - 1.4, 41, u + 1.4, 42.4], 0, 0.3, m.dark);
  },
  top(k) {
    const { W, m } = k;
    // A raised ridge over the body, slotted, its slopes louvred.
    const r: Rect = [66, 92, 542, 176];
    const q: Pattern = { k: 'brick', p: 21, q: 14, open: 0.5 };
    k.plate('top', [48, 84, 546, 184], -41, -39, m.shell, [{ r, rad: 3 }]);
    k.mesh('top', r, -39.8, q, [], 3);
    for (const s of [0, 1]) {
      const z = (v: number) => (s ? W - v : v);
      k.quad([[48, 39, z(84)], [546, 39, z(84)], [546, 58, z(54)], [48, 58, z(54)]], m.shell);
      k.quad([[48, 58, z(54)], [546, 58, z(54)], [546, 66, z(BODY[0])], [48, 66, z(BODY[0])]], m.shell);
      const f = s ? 'side' : 'far';
      k.box(f, on(k, f, [48, 66, 546, 90]), -BODY[0] - 1.5, -BODY[0], m.shell);
      k.box(f, on(k, f, [70, 92, 520, 104]), -BODY[0] - 4, -BODY[0] - 1, m.shell);
      // Dark gaps with a blade in each.
      for (const [a, b, x0, x1] of [[0.12, 0.42, 112, 462], [0.55, 0.85, 98, 474]] as const) {
        const at = (t: number, g: number): Pt => [39 + 19 * t - g, z(84 - 30 * t)];
        const [[y0, z0], [y1, z1]] = [at(a, 0.4), at(b, 0.4)];
        k.quad([[x0, y0, z0], [x1, y0, z0], [x1 + 8, y1, z1], [x0 - 8, y1, z1]], m.dark);
        const [[y2, z2], [y3, z3]] = [at(a + 0.09, 1.2), at(b - 0.09, 1.2)];
        k.quad([[x0, y2, z2], [x1, y2, z2], [x1 + 4, y3, z3], [x0 - 4, y3, z3]], m.shell);
      }
    }
  },
  bottom(k) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    const f: Rect = [40, 52, 300, 212];
    k.plate('bottom', [8, BODY[0], 545, BODY[1]], d - 1.6, d, m.shell, [{ r: f, rad: 3 }], 2);
    k.mesh('bottom', f, d - 0.8, { k: 'round', p: 9, open: 0.45 }, [], 3);
    k.plate('bottom', [f[0] - 8, f[1] - 6, f[2] + 8, f[3] + 6], d, d + 2.4, m.dark, [{ r: f, rad: 3 }], 4);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // Struts from the body to the frame's lower tubes.
    for (const x of [60, 480]) for (const z of [BODY[0] - 14, W - BODY[0] - 10]) k.box('bottom', [x, z, x + 34, z + 24], d - 2, d + 3, m.shell);
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    const brushed = k.paint(o.white ? '#dfe1e3' : '#44474c', { metalness: 0.6, roughness: 0.4 });
    const long = Math.hypot(FOLD[1][0] - FOLD[0][0], FOLD[1][1] - FOLD[0][1]);
    for (const f of ['side', 'far'] as const) {
      // A door: glass, and aluminium folding in towards the front.
      glassPanel(k, f, on(k, f, [43, 92, FOLD[0][0], 582]), -7, -3, null, 6);
      const near = f === 'side';
      const [a, b] = FOLD;
      const plane = near ? k.corner(a, b) : k.corner([b[0], W - b[1]], [a[0], W - a[1]]);
      const u = (n: number) => (near ? n : long - n);
      k.plate(plane, ([[0, 112], [18, 112], [long, 262], [long, 378], [18, 527], [0, 527]] as Pt[]).map(([n, y]): Pt => [u(n), y]), -2, 0, brushed);
      if (near) {
        // The maker's stretched ROG lettering, read upwards.
        const letters: Pt[][] = [
          [[10.6, 403.8], [10.1, 352.6], [29.7, 373.4], [29.7, 382.6], [13.3, 364.5], [13.5, 400.7]],
          [[10.2, 349.7], [10, 326.6], [20.3, 337.5], [20.5, 347.3], [29.1, 344.8], [29.1, 355.3], [21.5, 357.7], [17.5, 354.3], [17.5, 343.2], [12.8, 338.7], [12.8, 351.9]],
          [[10, 323], [9.8, 313.7], [24.4, 328.9], [26.3, 328.2], [26.2, 318.3], [28.8, 320.5], [28.8, 338.1], [25, 339.1]],
          [[9.8, 310.4], [9.5, 288.1], [28.5, 308.5], [28.5, 317.5], [12.3, 299.9], [12.4, 313.3]],
          [[9.5, 284.3], [9.4, 274.7], [26, 291.7], [26, 278.9], [28.5, 281.4], [28.5, 303.8]],
          [[9.4, 271.1], [9, 248.2], [11.7, 254], [11.9, 273.8]],
          [[18, 267.3], [18, 258.5], [25.6, 266.1], [25.4, 233.9], [27.9, 231.2], [28.4, 278.1]],
        ];
        for (const p of letters) k.plate(plane, p, 0, 0.12, k.paint(o.white ? '#9a9da1' : '#17181a'));
      }
      // The hinge cover down the back, cut with slanting fins at both ends, and the post behind it.
      k.plate(f, on(k, f, [9, 57, 42, 583]), -16, -2, m.shell, [], 2);
      for (const [y0, n] of [[66, 16], [440, 16]] as const) for (let i = 0; i < n; i++) {
        const y = y0 + i * 8.4;
        bar(k, f, [near ? 12 : D - 12, y + 9], [near ? 40 : D - 40, y], 3, -2, -1.9, m.dark);
      }
      k.box(f, on(k, f, [20, 30, 46, 610]), -36, -22, m.shell);
      // The body's edges: posts at the back and the front, and a rail along the foot.
      k.box(f, on(k, f, [8, 95.5, 24, FLOOR]), -BODY[0] - 1.6, -BODY[0], m.shell);
      k.box(f, on(k, f, [494, 104, 524, FLOOR]), -BODY[0] - 1.6, -BODY[0], m.shell);
      k.box(f, on(k, f, [24, 592, 494, FLOOR]), -BODY[0] - 1.6, -BODY[0], m.shell);
    }
  },
  inside(k, _L, o) {
    const { W, m } = k;
    const pale = k.paint(o.white ? '#8f9398' : '#c9ccd2');
    // The rubber flaps beside and under the board, each with its printed zigzag.
    const flap = (pts: Pt[], zig: Pt[]) => {
      k.plate('tray', pts, -1.4, -0.4, k.paint(o.white ? '#c9cccf' : '#1a1b1d', { roughness: 0.9 }));
      zig.slice(1).forEach((p, i) => bar(k, 'tray', zig[i]!, p, 1.2, -0.4, -0.3, pale));
    };
    flap([[293.8, 150], [333.2, 186.4], [333.2, 288.7], [293.8, 326], [281.4, 312.2], [281.4, 157.3]], [[292, 168], [323, 199], [323, 208], [292, 238], [292, 243], [323, 273], [323, 281], [292, 312]]);
    flap([[52, 461.4], [151.4, 461.4], [157.8, 466.2], [131.6, 495.9], [31.4, 495.9], [26.6, 491]], [[80, 467], [105, 492], [115, 492], [141, 467]]);
    flap([[187, 461.4], [284.6, 461.4], [289, 466.2], [261.6, 495.9], [162.4, 495.9], [158.7, 491]], [[178, 492], [203, 467], [212, 467], [238, 492], [247, 492], [271, 467]]);
    // The card's holder: a brushed rail with an arm and a clamp on it.
    k.plate('tray', [300, 330, 335, 504], 0, 4, k.paint(o.white ? '#dcdee0' : '#4a4c51', { metalness: 0.6, roughness: 0.4 }), [], 1);
    k.box('tray', [300, 386, 335, 415], 4, 10, m.inner);
    k.disc('tray', 320.5, 404, 5, 10, 13, m.metal);
    k.disc('tray', 320.5, 498, 5, 4, 7, m.metal);
    k.box('tray', [297, 385, 335, 388], 10, 40, m.inner);
    // Beside the board: the lettered cover, or the fans' frame where the cover has come off for them.
    if (o.fans('side')) sideFans(k, [345, 146, 465, 522], SIDE[0], SIDE.slice(1), 28);
    else {
      k.plate('tray', COVER, 0, 2, m.inner, [], 2);
      line(k, 'tray', [[COVER[0], 150], [COVER[2], 150]], 2, 0.8, false);
      const lit = o.light();
      const eye: Pt[][] = [
        [[367, 170], [377, 183], [397, 212], [397, 262], [372, 214]], [[343, 196], [352, 218], [397, 278], [397, 318], [352, 264], [343, 250]],
        [[415, 188], [440, 204], [463, 236], [464, 262], [448, 322], [440, 330], [415, 282], [446, 294], [450, 246], [415, 216]], [[415, 318], [432, 334], [466, 324], [432, 376], [415, 403]],
      ];
      for (const p of eye) {
        k.plate('tray', p, 2, 2.1, lit);
        k.mesh('tray', p, 2.3, { k: 'dots', p: 4.4, open: 0.36 }, [], 0, m.inner);
      }
      [...'REPUBLICOFGAMERS'].forEach((c, i) => k.text('tray', c, 406, 172 + i * 15, 9, 2.2, { weight: 600, color: '#aeeaf2' }));
      for (const [s, y] of [['START', 463], ['FOR THOSE WHO DARE', 472.5], ['GAME ON', 482]] as const) k.text('tray', s, 407, y, 3.6, 2.2, { weight: 700, spacing: 0.06, color: o.white ? '#8f9398' : '#c9ccd2' });
      for (const p of [[[393, 420], [421, 420], [416, 428], [398, 428]], [[400, 431], [414, 431], [407, 445]]] as Pt[][]) k.plate('tray', p, 2, 2.2, lit);
    }
    // The power supply cover's side runs on to the front behind a sloping light band, lettered.
    const d = -BODY[0];
    k.box('side', [428, LID, 494, 592], d - 1.5, d, m.shell);
    k.plate('side', [[214, 582], [262, 524], [272, 524], [228, 592], [206, 592]], d, d + 2, k.paint(k.shade(o.white ? -0.12 : 0.35)));
    k.plate('side', [[233, 592], [277, 524], [492, 524], [492, 592]], d, d + 3, m.shell);
    k.plate('side', [[424, 535], [430, 528], [480, 528], [485, 531], [476, 541], [429, 541]], d + 3, d + 3.4, k.paint(k.shade(-0.2)));
    k.text('side', 'REPUBLIC OF GAMERS', 384, 561, 9, d + 3.1, { weight: 600, spacing: 0.02, color: k.shade(o.white ? -0.35 : 0.9) });
    // Behind the tray: the fan hub, two drive plates, the cover's back frame, two more drives low down, and the straps.
    const board = k.paint('#101113', { roughness: 0.6 });
    k.box('tray', [66, 527, 167, 577], -9, -7.5, board);
    for (const y of [522, 575]) for (let i = 0; i < 6; i++) k.box('tray', [94 + i * 12, y, 102 + i * 12, y + 6], -15, -9, m.dark);
    k.plate('tray', [[92, 569], [98, 552], [128, 553], [136, 561], [126, 569], [116, 559], [112, 569]], -9.2, -9, k.paint('#b98a5a', { metalness: 0.6 }));
    for (const x of [45, 118]) {
      k.plate('tray', [[x, 338], [x + 10, 331], [x + 24, 331], [x + 24, 325], [x + 44, 325], [x + 44, 331], [x + 58, 331], [x + 68, 338], [x + 68, 434], [x, 434]], -8, -6.8, m.inner);
      k.disc('tray', x + 34, 329, 3.6, -11, -8, m.metal);
      for (const [a, b] of [[6, 344], [62, 344], [6, 424], [62, 424]] as const) k.disc('tray', x + a, b, 2.6, -8.2, -8, m.dark);
    }
    if (!o.fans('side')) k.plate('tray', [337, 125, 477, 541], -5, -3.6, m.inner, [{ r: [350, 148, 463, 522], rad: 5 }], 4);
    for (const y of [544, 570]) {
      k.box('tray', [313, y - 11, 430, y + 11], -14, -2.2, m.inner);
      k.box('tray', [313, y - 8, 430, y + 8], -15, -14, m.rubber);
      k.text('tray', 'REPUBLIC OF GAMERS', 374, y, 5, -15.1, { weight: 700, color: '#c9ccd2' });
    }
    const strap = o.white ? k.paint('#d4d5d4', { roughness: 0.9 }) : m.rubber;
    for (const y of [196, 258.5, 340.4, 420]) k.plate('tray', [214, y - 6.5, 268, y + 6.5], -16, -14.6, strap, [], 1.5);
    // The back: the cover over the body, its latch, the hinges and the screws.
    k.plate('back', [[BODY[0], 65], [54, 58], [84, 39], [184, 39], [214, 58], [BODY[1], 65], [BODY[1], 95], [BODY[0], 95]], -46, -40, m.shell);
    k.plate('back', [101, 62, 165, 78], -40, -38, m.dark, [], 5);
    k.box('back', [104, 64, 162, 69], -38, -34, m.shell);
    for (const s of [0, 1]) for (const [y0, y1] of [[126, 178], [483, 533]] as const) {
      const z = (v: number) => (s ? W - v : v);
      k.plate('back', ([[18, y0], [28, y0], [33, y0 + 5], [33, y1 - 5], [28, y1], [18, y1]] as Pt[]).map(([a, b]): Pt => [z(a), b]), -3, 0, m.shell);
      for (const y of [y0 + 7, (y0 + y1) / 2, y1 - 7]) screw(k, 'back', z(26), y, 0, 1.8);
    }
    for (const [z, y] of [[44, 103], [219, 103], [42.5, 132.5], [77, 136.5], [221, 132.5], [103, 175], [42, 221], [103, 270], [145.5, 306], [42.5, 309], [174.5, 336], [174.5, 401], [42.5, 399], [174.5, 465], [42.5, 487], [77, 501], [142, 501], [42.5, 576]] as Pt[]) screw(k, 'back', z, y, 0, 2);
    line(k, 'back', [[53, 143.5], [100, 143.5], [100, 294], [114, 308.5], [153, 308.5], [169.5, 325], [169.5, 492.5], [53, 492.5]], 0, 0.9);
    line(k, 'back', [[199, 311.5], [227, 311.5], [227, 491], [182, 491], [182, 469], [191, 469], [207, 485], [220, 485], [220, 339]], 0, 0.8, false);
  },
};
