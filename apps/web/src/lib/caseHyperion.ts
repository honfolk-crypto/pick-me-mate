/**
 * ASUS's ROG Hyperion GR701: a steel case slung in a tube frame that runs along the top and the bottom and crosses in an X
 * at the front, with a lit triangle above and below the crossing and glass doors ending in folded aluminium. Read off ASUS's
 * straight-on pictures of the front, the back, the closed doors and both open sides (their motherboard holes set the scale
 * of the tray); sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 *
 * Three versions share it: the GR701, the BTF Edition (openings in the tray behind the board for plugs on its back) and the
 * red EVA-02 Edition (black body in a red frame).
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import { bar, sideFans, type CaseStyle } from './caseStyle';
import { rogEye } from './rogEye';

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

/** The BTF Edition's tray: openings where a board with its plugs on the back has them. */
export const HYPERION_BTF_TRAY: TrayDetails = {
  open: [{ r: [349, 150, 461, 518], rad: 4 }, { r: [495, 153, 505, 176], rad: 3 }],
  cuts: [
    // The top row, over the board, and three more openings along the board's top edge.
    { pts: [[33, 101], [97.5, 101], [113.5, 119], [113.5, 127], [33, 127]] },
    { pts: [[145.5, 101], [242.6, 101], [261.7, 121], [256, 127], [168, 127], [145.5, 106.5]] },
    { pts: [[59.8, 145.8], [108.5, 145.8], [108.5, 167.3], [59.8, 167.3]] },
    { pts: [[133.8, 145.8], [181.7, 145.8], [181.7, 167.3], [133.8, 167.3]] },
    { pts: [[191.6, 145.8], [239.5, 145.8], [239.5, 167.3], [191.6, 167.3]] },
    // Behind the processor.
    { pts: [[57, 173], [214, 173], [218.8, 178], [218.8, 300], [213, 305.6], [54, 305.6], [48.3, 300], [48.3, 182]] },
    // Down the board's front edge, and along its foot in two rows.
    { pts: [[246.4, 165], [271.7, 165], [271.7, 304.5], [246.4, 304.5]] },
    { pts: [[246.4, 323.3], [271.7, 323.3], [271.7, 432], [246.4, 432], [246.4, 399.1], [191.2, 399.1], [191.2, 378.8], [246.4, 378.8]] },
    { pts: [[38, 380.3], [182.8, 380.3], [182.8, 398.7], [38, 398.7]] },
    { pts: [[38, 436.7], [182.8, 436.7], [182.8, 460], [38, 460]] },
    { pts: [[191.2, 436.7], [256.4, 436.7], [256.4, 445.8], [267, 445.8], [267, 460], [191.2, 460]] },
    { pts: [[38.8, 347.8], [57.9, 347.8], [57.9, 362.7], [38.8, 362.7]] },
    // Beside and under the board, each with a printed rubber flap.
    { pts: [[293.5, 177.3], [329.6, 214], [329.6, 267.7], [293.5, 306], [282.4, 293.8], [282.4, 184.6]] },
    { pts: [[41.8, 473], [132.6, 473], [142, 487.3], [127, 500.7], [41.8, 500.7], [30.7, 484]] },
    { pts: [[161.4, 473], [251.4, 473], [261, 487.3], [247.6, 500.7], [161.4, 500.7], [150.3, 484]] },
  ],
  tiesU: [[52, 468.1, 22], [141, 468.1, 22], [262, 468.1, 22], [124.2, 417.1, 22], [215, 417.1, 22]],
  tiesV: [[215, 342.8, 22], [329.2, 196, 20], [329.2, 279.6, 20], [495, 200, 20], [495, 362, 20]],
  taps: [[74, 326], [149, 326], [328.6, 164], [479, 164]],
  wells: [[312.6, 142], [317, 500]],
  press: [
    [[36, 139.7], [264.8, 139.7], [277, 152], [277, 449], [264.8, 463.5], [36, 463.5], [25.3, 451], [25.3, 150]],
    [[67, 311], [159, 311], [162.6, 317], [162.6, 329.8], [184, 334], [184, 357], [162.6, 357], [162.6, 369], [159, 373], [67, 373], [62.5, 369], [62.5, 315]],
    [[59, 401.8], [240, 401.8], [244.9, 406], [244.9, 427], [240, 432], [59, 432], [54.8, 427], [54.8, 406]],
  ],
};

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

type Version = 'gr701' | 'btf' | 'eva';
/** The body's paint: the EVA-02's is black, only its frame, doors and roof grille are red. */
const bodyOf = (k: CaseKit, v: Version) => (v === 'eva' ? k.m.trim : k.m.shell);
const ORANGE = '#e8912a';

const RED = '#a52a2e';
const SILVER = '#c3c6c9';

/** The bracket's middle, stepped in between the screws, and the screws' slots each side [tray axes]. */
const SIDE_BRACKET: Hole[] = [
  { pts: [[360, 150], [452, 150], [452, 179], [462, 189], [462, 241], [452, 251], [452, 299], [462, 309], [462, 360], [452, 370], [452, 420], [462, 430], [462, 482], [452, 492], [452, 521], [360, 521], [360, 492], [350, 482], [350, 430], [360, 420], [360, 370], [350, 360], [350, 309], [360, 299], [360, 251], [350, 241], [350, 189], [360, 179]] },
  ...[353.5, 458.5].flatMap((x) => [[151, 173], [257, 293], [377, 413], [497, 519]].map(([a, b]): Hole => ({ r: [x - 2.2, a!, x + 2.2, b!], rad: 2.2 }))),
];

/** One side of the frame, `z` turning a distance from its own side into the case's. The EVA-02's crossing is silver, its slopes have green strips. */
function frameTube(k: CaseKit, v: Version, z: (w: number) => number) {
  const rings = FRAME.map((r) => r.map(([x, y, w]): P3 => [x, y, z(w)]));
  if (v !== 'eva') return tube(k, rings, k.m.shell);
  tube(k, rings.slice(0, 7), k.m.shell);
  tube(k, rings.slice(6, 8), k.paint(SILVER, { metalness: 0.4, roughness: 0.4 }));
  tube(k, rings.slice(7), k.m.shell);
  const green = k.paint('#2fc31f', { roughness: 0.45, emissive: '#0d5a06' });
  /** A point on the frame's front face between two rings, `q` mm from its outer edge, a hair off it. */
  const on = (i: number, t: number, q: number): P3 => {
    const [a, b] = [FRAME[i]![2]!, FRAME[i + 1]![2]!];
    const at = (n: 0 | 1 | 2) => a[n] + (b[n] - a[n]) * t;
    return [at(0) + 0.7, at(1), z(at(2) + q)];
  };
  // From just over the bend down to the crossing, and the same upside down.
  k.quad([on(3, 0.8, 1), on(3, 0.86, 6), on(3, 1, 6), on(3, 1, 1)], green);
  k.quad([on(4, 0, 1), on(4, 0, 6), on(4, 0.88, 6), on(4, 0.99, 1)], green);
  k.quad([on(9, 0.01, 1), on(9, 0.12, 6), on(9, 0, 6), on(9, 0, 1)].map((p, i) => (i < 2 ? on(8, i ? 0.12 : 0.01, i ? 6 : 1) : i === 2 ? on(8, 1, 6) : on(8, 1, 1))), green);
  k.quad([on(9, 0, 1), on(9, 0, 6), on(9, 0.14, 6), on(9, 0.2, 1)], green);
}

/** The EVA-02's printing on a door's folded edge (n mm from the glass, y mm down). */
function evaDoor(k: CaseKit, f: THREE.Matrix4, near: boolean, long: number) {
  const black = k.paint('#141416');
  const u = (n: number) => (near ? n : long - n);
  const trace = (pts: Pt[], w: number) => pts.slice(1).forEach((p, i) => bar(k, f, [u(pts[i]![0]), pts[i]![1]], [u(p[0]), p[1]], w, 0, 0.12, black));
  if (near) {
    for (let i = 0; i < 4; i++) k.plate(f, ([[20, 390], [28.5, 372], [28.5, 379], [20, 397]] as Pt[]).map(([n, y]): Pt => [n, y + i * 12.5]), 0, 0.12, k.paint(ORANGE));
    trace([[29.5, 122], [29.5, 200]], 0.8);
    trace([[14, 385], [14, 425], [30, 450], [30, 476], [18, 476], [18, 518]], 0.8);
    trace([[55, 208], [47, 234], [47, 250]], 1.8);
    trace([[47, 252], [47, 452]], 0.7);
    // Lines and lettering along the frame's two rails, and down the hinge cover.
    const [top, foot] = [k.lean(9, 1, 36, 5), k.lean(603, 5, 630, 1)];
    const run = (m: THREE.Matrix4, pts: Pt[]) => pts.slice(1).forEach((p, i) => bar(k, m, pts[i]!, p, 1.1, 0.1, 0.4, black));
    run(top, [[55, 24], [72, 6], [285, 6], [292, 13], [500, 13], [500, 18], [210, 18], [203, 25]]);
    k.box(top, [74, 11, 110, 15], 0.1, 0.4, black);
    run(foot, [[150, 3], [168, 22], [524, 22], [524, 3]]);
    run(foot, [[322, 1], [322, 22]]);
    k.text(foot, 'REPUBLIC OF GAMERS', 80, 11, 5.4, 0.5, { weight: 800, spacing: 0.02, color: '#141416' });
    k.text('side', 'ROG X EVANGELION PROJECT', 26, 320, 6.5, -1.7, { weight: 600, spacing: 0.06, color: '#7d7470', turn: -Math.PI / 2 });
    return;
  }
  k.text(f, 'EVA-02', u(58), 323, 7.5, 0.12, { weight: 700, spacing: 0.12, color: '#141416', turn: -Math.PI / 2 });
  k.text(f, 'UP', u(17), 158, 6.5, 0.12, { weight: 800, color: '#141416', turn: -Math.PI / 2 });
  for (const y of [129, 139]) k.plate(f, [[u(13), y + 7], [u(21), y + 7], [u(17), y]], 0, 0.12, black);
  trace([[7, 122], [7, 178], [13, 196], [13, 208]], 1.4);
  trace([[13, 212], [13, 376], [7, 398], [22, 460], [12, 510]], 0.7);
  trace([[50, 222], [66, 264], [66, 284]], 1.6);
  trace([[66, 288], [66, 356], [50, 414]], 0.7);
}

/** The EVA-02's cover beside the board: a glossy panel with the edition's name (ASUS's drawing of the robot is left out). */
function evaCover(k: CaseKit) {
  k.plate('tray', [[357, 175], [468, 175], [468, 412], [454, 428], [346, 428], [346, 187]], 2, 3, k.paint('#0b0b0e', { roughness: 0.12, metalness: 0.3 }), [], 0);
  k.text('tray', 'EVA-02', 408, 204, 20, 3.2, { weight: 800, spacing: 0, color: ORANGE });
  k.text('tray', 'ROG  ×  EVANGELION', 407, 448, 7, 2.2, { weight: 600, spacing: 0.02, color: '#8b8e94' });
}
/** The orange plate on its power supply cover. */
function evaPlate(k: CaseKit, d: number) {
  const ink = k.paint('#1b1408');
  k.plate('side', [[268, 540], [486, 540], [486, 581], [241, 581]], d, d + 0.8, k.paint(ORANGE));
  const trace = (pts: Pt[], w: number) => pts.slice(1).forEach((p, i) => bar(k, 'side', pts[i]!, p, w, d + 0.8, d + 0.9, ink));
  trace([[290, 543], [271, 543], [255, 567]], 0.7);
  trace([[250, 577.5], [320, 577.5]], 0.7);
  trace([[386, 577.5], [482, 577.5], [482, 562]], 0.7);
  trace([[482, 556], [482, 543], [474, 543]], 0.7);
  // A trace over its scale, and slashes at the top corner.
  trace(Array.from({ length: 41 }, (_, i): Pt => [336 + i * 1.1, 556 - 6.5 * Math.sin((i / 40) ** 1.7 * Math.PI * 6)]), 0.6);
  trace([[332, 571], [381, 571]], 0.4);
  for (let i = 0; i <= 24; i++) k.box('side', [332 + i * 2.04 - 0.15, i % 4 ? 569.6 : 568, 332 + i * 2.04 + 0.15, 571], d + 0.8, d + 0.9, ink);
  for (let i = 0; i < 16; i++) bar(k, 'side', [412 + i * 3.6, 546.5], [414.4 + i * 3.6, 542], 1.2, d + 0.8, d + 0.9, ink);
  k.text('side', '02', 304, 560, 19, d + 1, { weight: 800, spacing: 0, color: '#6d7076' });
  k.text('side', 'ROG', 440, 561, 9, d + 1, { weight: 800, spacing: 0.02, color: '#1b1408' });
}

/** The BTF Edition's rubber flaps, each with its printed line. */
function btfFlaps(k: CaseKit, white: boolean) {
  const rubber = k.paint(white ? '#c9cccf' : '#1a1b1d', { roughness: 0.9 });
  const pale = k.paint(white ? '#8f9398' : '#a9acb2');
  const flap = (pts: Pt[], ...lines: Pt[][]) => {
    k.plate('tray', pts, -1.4, -0.4, rubber);
    for (const l of lines) l.slice(1).forEach((p, i) => bar(k, 'tray', l[i]!, p, 1, -0.4, -0.3, pale));
  };
  flap([[293.5, 178.5], [328.8, 214.5], [328.8, 267.3], [293.5, 304.8], [283.2, 293.4], [283.2, 185]], [[290, 194], [290, 188], [294, 187], [322, 215], [292, 233], [292, 248], [322, 267], [294, 295], [290, 293], [290, 287]]);
  for (const x of [0, 119.3]) flap(([[42.2, 473.8], [132.2, 473.8], [141, 487.2], [126.8, 499.9], [42.2, 499.9], [31.6, 484]] as Pt[]).map(([a, b]): Pt => [a + x, b]), ([[46, 491], [41, 481], [70, 481], [81, 492], [102, 492], [97, 481], [121, 481], [130, 492]] as Pt[]).map(([a, b]): Pt => [a + x, b]));
}
/** The BTF Edition's drive plate behind the tray, lying across under the processor's opening. */
function btfDrive(k: CaseKit) {
  const { m } = k;
  k.plate('tray', [[66, 309], [169, 309], [174, 314], [174, 330], [183, 330], [186, 334], [186, 354], [183, 357], [174, 357], [174, 376], [170, 380], [66, 380], [61, 376], [61, 313]], -8, -6.8, m.inner, [], 0);
  for (const pts of [[[84, 311], [103, 333], [154, 333], [172, 316]], [[84, 378], [103, 355], [154, 355], [172, 373]], [[100, 315], [152, 315]], [[100, 374], [152, 374]]] as Pt[][]) pts.slice(1).forEach((p, i) => bar(k, 'tray', pts[i]!, p, 1.6, -8.6, -8, m.inner));
  for (const [x, y] of [[87, 314], [164, 314], [87, 375], [164, 375]] as const) k.disc('tray', x, y, 2.6, -8.2, -8, m.dark);
  k.disc('tray', 68, 344.5, 4.2, -11, -8, m.metal);
}

/**
 * The cover behind the tray, over the side fans' bracket and the cables: steel with the maker's name cut in it on the BTF
 * Edition, tinted plastic with a slanted grille on the others, red on the EVA-02. It comes off for fans beside the board.
 */
function backCover(k: CaseKit, v: Version, white: boolean) {
  const { D, m } = k;
  const at = (pts: Pt[]) => pts.map(([x, y]): Pt => [D - x, y]);
  const [d0, d1] = [-32.4, -31];
  const btf = v === 'btf';
  const steel = btf
    ? k.paint(white ? '#d9dbdd' : '#2a2c31', { metalness: 0.35, roughness: 0.55 })
    : k.paint(v === 'eva' ? '#b3203a' : white ? '#e4e6e9' : '#15161a', { transparent: true, opacity: v === 'eva' ? 0.62 : white ? 0.72 : 0.6, roughness: 0.18, depthWrite: false });
  const window: Pt[] = btf
    ? [[449.6, 148.5], [360.6, 148.5], [352.3, 159.5], [352.3, 483.7], [371, 515.5], [460.7, 515.5], [460.7, 159.5]]
    : [[464.9, 150], [346.7, 150], [346.7, 404], [328, 428], [328, 494], [353.6, 532], [437, 532], [464.9, 504]];
  const edge: Pt[] = btf
    ? [[516.3, 105.5], [270.3, 105.5], [213.3, 161], [213.3, 309], [191.7, 332.7], [191.7, 590], [199.4, 599], [516.3, 599]]
    : [[524, 108], [267, 108], [214.6, 163.7], [214.6, 303.6], [192.4, 329.2], [192.4, 587.5], [202.1, 598.6], [524, 598.6], [533, 580], [533, 127]];
  const slashes: Hole[] = [];
  if (btf) {
    for (let y = 266; y < 484; y += 7.6) slashes.push({ pts: at([[345.5, y + 5.5], [345.5, y + 1.5], [336, y - 3], [336, y + 1]]) });
    for (let x = 456; x > 378; x -= 6.4) slashes.push({ pts: at([[x, 529.5], [x - 4, 522.5], [x - 7, 522.5], [x - 3, 529.5]]) });
  }
  k.plate('far', at(edge), d0, d1, steel, [{ pts: at(window) }, ...slashes]);
  // Slanting bars across the window, from the front down towards the back.
  const [a, b] = btf ? [460.7, 352.3] : [464.9, 346.7];
  for (const y of btf ? [164, 292, 413] : [156, 277, 398]) {
    const w = btf ? 17 : 6;
    k.plate('far', at([[a, y - w / 2], [b, y + (a - b) - w / 2], [b, Math.min(y + (a - b) + w, btf ? 483 : 500)], [a, y + w]]), d0, d1 + 0.4, steel);
  }
  const grey = k.paint(btf ? (white ? '#8d9196' : '#08090a') : '#a2a5aa', { metalness: 0.3 });
  // The eye, its tail to the front.
  rogEye(k, 'far', [D - 319, 318, D - 193.5, 390], d1, d1 + 0.3, grey);
  k.plate('far', at(btf ? [[451, 548], [440, 538], [392, 538], [403, 548]] : [[437, 550], [426, 539], [378, 539], [389, 550]]), d1, d1 + 1.2, btf ? m.dark : k.paint('#9a9da2', { metalness: 0.6 }), [], 0);
  for (const y of [142, 504.4]) (k.disc('far', D - 315.4, y, 8.6, d1, d1 + 1, m.dark), k.disc('far', D - 315.4, y, 4.6, d1 + 1, d1 + 2, m.metal), k.disc('far', D - 315.4, y, 1.6, d1 + 2, d1 + 2.1, m.dark));
  if (btf) [...'REPUBLIC'].forEach((c, i) => k.text('far', c, D - 256.4, 217 + i * 14, 8, d1 + 0.2, { weight: 700, color: white ? '#8d9196' : '#060708' }));
  if (btf) [...'OF GAMERS'].forEach((c, i) => c !== ' ' && k.text('far', c, D - 256.4, 400 + i * 13.2, 8, d1 + 0.2, { weight: 700, color: white ? '#8d9196' : '#060708' }));
}

const hyperion = (v: Version): CaseStyle => ({
  front1: 530,
  ...(v === 'eva' ? { twoTone: 1 as const } : {}),
  trayEnd: 522,
  paleFilter: 1,
  back: {
    slots: 9,
    ...(v === 'eva' ? { mat: 'inner' as const, coverMat: 'inner' as const } : {}),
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
    ...(v === 'eva' ? { paint: '#1d1e22' } : {}),
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const body = bodyOf(k, v);
    // The frame, one tube each side.
    for (const s of [0, 1]) frameTube(k, v, (w) => (s ? w : W - w));
    for (const s of [0, 1]) for (const y of [k.H - 1.2]) k.box('bottom', s ? [30, 9, 530, 34] : [30, W - 34, 530, W - 9], y - k.floor, y - k.floor + 1.2, m.rubber);
    // The wall the front fans hang on, a filter before it.
    const deep = WALL - D;
    k.plate('front', [W - BODY[1], 120, W - BODY[0], FLOOR], deep - 1.4, deep, m.inner, [227, 367, 507].map((v): Hole => ({ c: [W / 2, v], rad: 66.5 })));
    k.mesh('front', [W / 2 - 78, 150, W / 2 + 78, 584], deep + 6, { k: 'square', p: 1.8, open: 0.5 }, [], 0, m.dark);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // Louvres standing in the gaps either side of the crossing, behind the doors' folded edges.
    for (const f of ['side', 'far'] as const) {
      const p = (x: number) => (f === 'side' ? x : D - x);
      k.plate(f, ([[530, 123], [562, 123], [568, 215], [571, 282], [571, 356], [566, 424], [554, 439], [547, 498], [530, 514]] as Pt[]).map(([x, y]): Pt => [p(x), y]), -52, -40, m.inner);
      for (const y of [303, 334]) k.box(f, on(k, f, [558, y - 7, 569, y + 7]), -40, -39.6, m.dark);
      for (const [a, b] of [[[574, 205], [596, 300]], [[586, 232], [602, 310]], [[596, 332], [576, 440]], [[602, 330], [588, 405]]] as [Pt, Pt][]) bar(k, f, [p(a[0]), a[1]], [p(b[0]), b[1]], 6, -90, -75, body);
    }
    // The two triangles: a block with a brushed plate let into its face, slotted, with light along its edges.
    const brushed = k.paint(o.white ? '#e3e5e7' : '#5a5d63', { metalness: 0.65, roughness: 0.38 });
    for (const up of [true, false]) {
      const y = (v: number) => (up ? v : 636 - v);
      const base: P3[] = [[586, y(48), W - 58], [586, y(48), W - 210], [632, y(222), W - 134]];
      const face: P3[] = [[612, y(55), W - 68], [612, y(55), W - 200], [650, y(181), W - 134]];
      tube(k, [base.map(([, b, z]): P3 => [548, b, z]), base, face], body);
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
      if (up) rogEye(k, f, [105, 26, 167, 59.5], 1.8, 2.5, o.light());
      // The lights: across the block's wide end, and along the lower half of each edge.
      k.box(f, [84, v(1.8) - 1, 184, v(1.8) + 1], 0, 0.8, o.light());
      for (const s of [-1, 1]) bar(k, f, [134 + s * 43, v(41)], [134 + s * 9.5, v(110)], 2, 0, 0.8, o.light());
    }
    // The tail under the lower triangle.
    tube(k, [[[548, 584, W - 60], [548, 584, W - 208], [548, 605, W - 190], [548, 605, W - 78]], [[606, 584, W - 60], [606, 584, W - 208], [600, 605, W - 190], [600, 605, W - 78]]], body);
    // The slope with the ports, over the upper triangle.
    tube(k, [[[545, 39, W - 82], [545, 39, W - 186], [545, 66, W - 215], [545, 66, W - 53]], [[557, 39, W - 82], [557, 39, W - 186], [557, 66, W - 215], [557, 66, W - 53]], [[604, 52, W - 68], [604, 52, W - 200], [600, 60, W - 206], [600, 60, W - 62]]], body);
    const p = k.slope([557, 39], [604, 52]);
    k.plate(p, [[121, 3], [147, 3], [143, 8.5], [125, 8.5]], 0, 0.6, m.dark);
    k.plate(p, [[122.6, 3.6], [145.4, 3.6], [142.4, 7.9], [125.6, 7.9]], 0.6, 0.9, m.shell);
    k.ring(p, 134, 5.7, 1.2, 0.3, 0.9, m.logo);
    ports(k, p, 'u', 18, [['usb', 96], ['usb', 115.5], ['jack', 134], ['usb', 152.5], ['usb', 172]]);
    ports(k, p, 'u', 32, [['c', 115.5], ['c', 152.5]]);
    k.plate(p, [89.5, 29.5, 102.5, 35], 0, 0.7, m.dark, [], 0.6);
    k.plate(p, [90.2, 30.2, 101.8, 34.3], 0.7, 1, body, [], 0.4);
    k.plate(p, [167.5, 30.2, 176.5, 33.8], 0, 0.7, m.dark, [], 1.8);
    k.plate(p, [168.1, 30.8, 175.9, 33.2], 0.7, 1, body, [], 1.2);
    const ink = { weight: 600, color: k.shade(1, body) };
    for (const u of [96, 115.5, 152.5, 172]) k.text(p, 'USB3.0', u, 24, 1.8, 0.1, ink);
    for (const [s, u] of [['LED', 96], ['TYPE C', 115.5], ['TYPE C', 152.5], ['RESET', 172]] as const) k.text(p, s, u, 38, 1.8, 0.1, ink);
    for (const u of [89, 96, 103]) k.box(p, [u - 1.4, 41, u + 1.4, 42.4], 0, 0.3, m.dark);
  },
  top(k) {
    const { W, m } = k;
    const body = bodyOf(k, v);
    // A raised ridge over the body, slotted, its slopes louvred.
    const r: Rect = [66, 92, 542, 176];
    const q: Pattern = { k: 'brick', p: 21, q: 14, open: 0.5 };
    k.plate('top', [48, 84, 546, 184], -41, -39, body, [{ r, rad: 3 }]);
    k.mesh('top', r, -39.8, q, [], 3);
    // The EVA-02's red grille has a silver chevron across it.
    if (v === 'eva') k.mesh('top', [[262, 92], [330, 134], [262, 176], [298, 176], [366, 134], [298, 92]], -39.6, q, [], 0, k.paint(SILVER, { metalness: 0.4 }));
    for (const s of [0, 1]) {
      const z = (v: number) => (s ? W - v : v);
      k.quad([[48, 39, z(84)], [546, 39, z(84)], [546, 58, z(54)], [48, 58, z(54)]], body);
      k.quad([[48, 58, z(54)], [546, 58, z(54)], [546, 66, z(BODY[0])], [48, 66, z(BODY[0])]], body);
      const f = s ? 'side' : 'far';
      k.box(f, on(k, f, [48, 66, 546, 90]), -BODY[0] - 1.5, -BODY[0], body);
      k.box(f, on(k, f, [70, 92, 520, 104]), -BODY[0] - 4, -BODY[0] - 1, body);
      // Dark gaps with a blade in each.
      for (const [a, b, x0, x1] of [[0.12, 0.42, 112, 462], [0.55, 0.85, 98, 474]] as const) {
        const at = (t: number, g: number): Pt => [39 + 19 * t - g, z(84 - 30 * t)];
        const [[y0, z0], [y1, z1]] = [at(a, 0.4), at(b, 0.4)];
        k.quad([[x0, y0, z0], [x1, y0, z0], [x1 + 8, y1, z1], [x0 - 8, y1, z1]], m.dark);
        const [[y2, z2], [y3, z3]] = [at(a + 0.09, 1.2), at(b - 0.09, 1.2)];
        k.quad([[x0, y2, z2], [x1, y2, z2], [x1 + 4, y3, z3], [x0 - 4, y3, z3]], body);
      }
    }
  },
  bottom(k) {
    const { W, m } = k;
    const body = bodyOf(k, v);
    const d = FLOOR - k.floor;
    const f: Rect = [40, 52, 300, 212];
    k.plate('bottom', [8, BODY[0], 545, BODY[1]], d - 1.6, d, body, [{ r: f, rad: 3 }], 2);
    k.mesh('bottom', f, d - 0.8, { k: 'round', p: 9, open: 0.45 }, [], 3, body);
    k.plate('bottom', [f[0] - 8, f[1] - 6, f[2] + 8, f[3] + 6], d, d + 2.4, m.dark, [{ r: f, rad: 3 }], 4);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // Struts from the body to the frame's lower tubes.
    for (const x of [60, 480]) for (const z of [BODY[0] - 14, W - BODY[0] - 10]) k.box('bottom', [x, z, x + 34, z + 24], d - 2, d + 3, body);
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    const body = bodyOf(k, v);
    const brushed = k.paint(v === 'eva' ? RED : o.white ? '#dfe1e3' : '#44474c', { metalness: 0.6, roughness: 0.4 });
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
        // Printed higher on the EVA-02, with the marks under it.
        for (const p of letters) k.plate(plane, v === 'eva' ? p.map(([n, y]): Pt => [n, y - 32]) : p, 0, 0.12, k.paint(o.white ? '#9a9da1' : '#17181a'));
      }
      if (v === 'eva') evaDoor(k, plane, near, long);
      // The hinge cover down the back, cut with slanting fins at both ends, and the post behind it.
      k.plate(f, on(k, f, [9, 57, 42, 583]), -16, -2, body, [], 2);
      for (const [y0, n] of [[66, 16], [440, 16]] as const) for (let i = 0; i < n; i++) {
        const y = y0 + i * 8.4;
        bar(k, f, [near ? 12 : D - 12, y + 9], [near ? 40 : D - 40, y], 3, -2, -1.9, m.dark);
      }
      k.box(f, on(k, f, [20, 30, 46, 610]), -36, -22, body);
      // The body's edges: posts at the back and the front, and a rail along the foot.
      k.box(f, on(k, f, [8, 95.5, 24, FLOOR]), -BODY[0] - 1.6, -BODY[0], body);
      k.box(f, on(k, f, [494, 104, 524, FLOOR]), -BODY[0] - 1.6, -BODY[0], body);
      k.box(f, on(k, f, [24, 592, 494, FLOOR]), -BODY[0] - 1.6, -BODY[0], body);
    }
  },
  inside(k, _L, o) {
    const { W, m } = k;
    const body = bodyOf(k, v);
    const pale = k.paint(o.white ? '#8f9398' : '#c9ccd2');
    if (v !== 'btf') {
    // The rubber flaps beside and under the board, each with its printed zigzag.
    const flap = (pts: Pt[], zig: Pt[]) => {
      k.plate('tray', pts, -1.4, -0.4, k.paint(o.white ? '#c9cccf' : '#1a1b1d', { roughness: 0.9 }));
      zig.slice(1).forEach((p, i) => bar(k, 'tray', zig[i]!, p, 1.2, -0.4, -0.3, pale));
    };
    flap([[293.8, 150], [333.2, 186.4], [333.2, 288.7], [293.8, 326], [281.4, 312.2], [281.4, 157.3]], [[292, 168], [323, 199], [323, 208], [292, 238], [292, 243], [323, 273], [323, 281], [292, 312]]);
    flap([[52, 461.4], [151.4, 461.4], [157.8, 466.2], [131.6, 495.9], [31.4, 495.9], [26.6, 491]], [[80, 467], [105, 492], [115, 492], [141, 467]]);
    flap([[187, 461.4], [284.6, 461.4], [289, 466.2], [261.6, 495.9], [162.4, 495.9], [158.7, 491]], [[178, 492], [203, 467], [212, 467], [238, 492], [247, 492], [271, 467]]);
    } else btfFlaps(k, o.white);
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
      if (v === 'eva') evaCover(k);
      else {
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
    }
    // The power supply cover's side runs on to the front behind a sloping light band, lettered.
    const d = -BODY[0];
    k.box('side', [428, LID, 494, 592], d - 1.5, d, body);
    k.plate('side', [[214, 582], [262, 524], [272, 524], [228, 592], [206, 592]], d, d + 2, k.paint(k.shade(o.white ? -0.12 : 0.35, body)));
    k.plate('side', [[233, 592], [277, 524], [492, 524], [492, 592]], d, d + 3, body);
    k.plate('side', [[424, 535], [430, 528], [480, 528], [485, 531], [476, 541], [429, 541]], d + 3, d + 3.4, k.paint(k.shade(-0.2, body)));
    if (v === 'eva') evaPlate(k, d + 3);
    else k.text('side', 'REPUBLIC OF GAMERS', 384, 561, 9, d + 3.1, { weight: 600, spacing: 0.02, color: k.shade(o.white ? -0.35 : 0.9) });
    // Behind the tray: the fan hub, two drive plates, the cover's back frame, two more drives low down, and the straps.
    const board = k.paint('#101113', { roughness: 0.6 });
    k.box('tray', [66, 527, 167, 577], -9, -7.5, board);
    for (const y of [522, 575]) for (let i = 0; i < 6; i++) k.box('tray', [94 + i * 12, y, 102 + i * 12, y + 6], -15, -9, m.dark);
    k.plate('tray', [[92, 569], [98, 552], [128, 553], [136, 561], [126, 569], [116, 559], [112, 569]], -9.2, -9, k.paint('#b98a5a', { metalness: 0.6 }));
    if (v === 'btf') btfDrive(k);
    else for (const x of [45, 118]) {
      k.plate('tray', [[x, 338], [x + 10, 331], [x + 24, 331], [x + 24, 325], [x + 44, 325], [x + 44, 331], [x + 58, 331], [x + 68, 338], [x + 68, 434], [x, 434]], -8, -6.8, m.inner);
      k.disc('tray', x + 34, 329, 3.6, -11, -8, m.metal);
      for (const [a, b] of [[6, 344], [62, 344], [6, 424], [62, 424]] as const) k.disc('tray', x + a, b, 2.6, -8.2, -8, m.dark);
    }
    // The bracket the side fans go on, and the cover over it and the cables.
    if (!o.fans('side')) (k.plate('tray', [337, 125, 477, 541], -5, -3.6, m.inner, SIDE_BRACKET, 4), backCover(k, v, o.white));
    for (const y of [544, 570]) {
      k.box('tray', [313, y - 11, 430, y + 11], -14, -2.2, m.inner);
      k.box('tray', [313, y - 8, 430, y + 8], -15, -14, m.rubber);
      k.text('tray', 'REPUBLIC OF GAMERS', 374, y, 5, -15.1, { weight: 700, color: '#c9ccd2' });
    }
    const strap = o.white ? k.paint('#d4d5d4', { roughness: 0.9 }) : m.rubber;
    for (const y of [196, 258.5, 340.4, 420]) k.plate('tray', [214, y - 6.5, 268, y + 6.5], -16, -14.6, strap, [], 1.5);
    // The back: the cover over the body, its latch, the hinges and the screws.
    k.plate('back', [[BODY[0], 65], [54, 58], [84, 39], [184, 39], [214, 58], [BODY[1], 65], [BODY[1], 95], [BODY[0], 95]], -46, -40, body);
    k.plate('back', [101, 62, 165, 78], -40, -38, m.dark, [], 5);
    k.box('back', [104, 64, 162, 69], -38, -34, body);
    for (const s of [0, 1]) for (const [y0, y1] of [[126, 178], [483, 533]] as const) {
      const z = (v: number) => (s ? W - v : v);
      k.plate('back', ([[18, y0], [28, y0], [33, y0 + 5], [33, y1 - 5], [28, y1], [18, y1]] as Pt[]).map(([a, b]): Pt => [z(a), b]), -3, 0, body);
      for (const y of [y0 + 7, (y0 + y1) / 2, y1 - 7]) screw(k, 'back', z(26), y, 0, 1.8);
    }
    for (const [z, y] of [[44, 103], [219, 103], [42.5, 132.5], [77, 136.5], [221, 132.5], [103, 175], [42, 221], [103, 270], [145.5, 306], [42.5, 309], [174.5, 336], [174.5, 401], [42.5, 399], [174.5, 465], [42.5, 487], [77, 501], [142, 501], [42.5, 576]] as Pt[]) screw(k, 'back', z, y, 0, 2);
    line(k, 'back', [[53, 143.5], [100, 143.5], [100, 294], [114, 308.5], [153, 308.5], [169.5, 325], [169.5, 492.5], [53, 492.5]], 0, 0.9);
    line(k, 'back', [[199, 311.5], [227, 311.5], [227, 491], [182, 491], [182, 469], [191, 469], [207, 485], [220, 485], [220, 339]], 0, 0.8, false);
  },
});

export const ROG_HYPERION = hyperion('gr701');
export const ROG_HYPERION_BTF = hyperion('btf');
export const ROG_HYPERION_EVA = hyperion('eva');
