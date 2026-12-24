/**
 * Antec's C3 ARGB: a slim tower with glass on the front and side, the front leaning out to the far corner, three fans
 * in a recess beside the board and a power supply cover with a slanted end and a lit edge. Read off the line drawings in
 * Antec's manual (their motherboard holes are at the standard spacing) and its straight-on pictures; sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { bar, type CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the steel back stands: the slot screws' cover and the thumbscrews stick out behind it. */
const BACK = 16.5;
/** Where the side glass ends and the front panel leans out from, to its corner `NOSE` mm from the far side. */
const FRONT = 450;
const NOSE = 23;
/** The top and bottom of the front panel at that corner, where they slope in to it. */
const CORNER: Pt = [13.5, 451];
/** The lower edge of the body, over the feet. */
const BASE = 464;
/** The power supply cover: its top, where its end starts to slope down, and where that ends. */
const COVER = 364;
const SLOPE: [Pt, Pt] = [[232, COVER], [280, 412]];
/** The recess the side fans stand in, and how deep it is. */
const RECESS: Rect = [294, 57.5, 422, 424.5];
const DEEP = 9;

const HEX: Pattern = { k: 'hex', p: 7.5, open: 0.68 };

export const C3_TRAY: TrayDetails = {
  open: [
    { r: [61, 21, 120, 37.5], rad: 4 },
    { r: [185.5, 21, 245, 37.5], rad: 4 },
    // Behind the processor.
    { pts: [[68.5, 80], [220.5, 80], [223.5, 83], [223.5, 197], [216.5, 204], [57, 204], [53.5, 200.5], [53.5, 95]] },
    { r: [264.5, 100.5, 287, 180], rad: 3 },
    { r: [264.5, 225, 287, 304.5], rad: 3 },
  ],
  cuts: [{ r: RECESS, rad: 7 }, { r: [69, 332, 96, 340], rad: 1 }, { r: [140, 332, 167, 340], rad: 1 }],
  tiesU: [[153, 29, 19], [267, 29, 19], [79, 350, 19], [204, 350, 19]],
  tiesV: [[37.6, 77, 19], [38.5, 206.5, 19], [38.5, 328, 19], [241, 78, 19], [281, 78, 19], [241, 203.5, 19], [280.5, 203.5, 19], [241, 329, 19], [280.5, 329, 19]],
  screws: [[82.5, 228.5], [153.5, 228.5], [56.5, 356.5], [156, 356.5], [270.8, 356.5]],
  taps: [[238.5, 250], [238.5, 280], [184, 268], [184, 288]],
  press: [
    [[66, 71.5], [227, 71.5], [232, 77], [232, 200], [220, 212], [51, 212], [45.5, 206], [45.5, 91]],
    [[51, 221], [166, 221], [176, 230.5], [226, 230.5], [231, 235], [231, 337], [226, 342], [51, 342], [46, 337], [46, 226]],
  ],
};

/** A flat round-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 2.6) => {
  k.disc(f, u, v, r, d, d + 0.8, k.m.metal, r - 0.5);
  k.disc(f, u, v, 0.9, d + 0.8, d + 0.85, k.m.dark);
};
/** A line pressed into a plate, along the edge of a rectangle. */
const line = (k: CaseKit, f: FaceId, q: Rect, rad: number, d: number, m = k.paint(k.shade(-0.28)), w = 0.8) =>
  k.plate(f, q, d, d + 0.12, m, [{ r: [q[0] + w, q[1] + w, q[2] - w, q[3] - w], rad: Math.max(0.2, rad - w) }], rad);

export const ANTEC_C3: CaseStyle = {
  front1: 433,
  back: {
    slots: 7,
    slotW: 106,
    vent: HEX,
    ventPts: [[94.5, 55], [182.5, 55], [182.5, 191.8], [94.5, 191.8]],
    ventScrews: [],
    covers: { k: 'hex', p: 3.5, open: 0.6 },
    coverMat: 'shell',
    cuts: [86.1, 191.1].flatMap((u) => ([[55.2, 86], [161, 192]] as Pt[]).map(([a, b]): Hole => ({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 }))),
  },
  tray: { outline: [[17, 18.5], [433, 18.5], [433, 446], [284, 446], [284, COVER], [17, COVER]] },
  shroud: {
    edge: 16,
    top: [
      { r: [82, 36, 118, 49], pts: [[82, 36], [118, 36], [109, 49], [91, 49]] },
      { r: [182, 40, 218, 53], pts: [[182, 40], [218, 40], [209, 53], [191, 53]] },
      { r: [186, 172, 222, 185], pts: [[195, 172], [213, 172], [222, 185], [186, 185]] },
    ],
    side: [],
    mat: 'shell',
  },
  shroudTo: [SLOPE[0][0], SLOPE[0][0]],
  front(k) {
    const { W, D, m } = k;
    const face = k.corner([FRONT, 0], [D, W - NOSE]);
    const L = Math.hypot(W - NOSE, D - FRONT);
    // The panel's edge, narrowing to the far corner, and the glass inside it.
    const edge = (n: number, u0: number, u1: number): Pt[] => [[u0, 1 + n], [u1, CORNER[0] + n], [u1, CORNER[1] - n], [u0, 463 - n]];
    const strip = (a: Pt, b: Pt, w: number) => bar(k, face, a, b, w, -4, 0, m.shell);
    strip([0, 3.4], [L, CORNER[0] + 2.4], 4.8);
    strip([0, 460.6], [L, CORNER[1] - 2.4], 4.8);
    k.plate(face, edge(5, 0.4, L - 1.5), -4.2, -0.2, m.glass);
    k.plate(face, edge(5, 0.4, L - 1.5), -4.8, -4.3, m.frit, [{ pts: [[0.8, 20], [151, 30.6], [165.8, 46], [165.8, 419], [151, 433], [0.8, 443.6]] }]);
    k.plate(face, [[L - 1.5, CORNER[0]], [L, CORNER[0]], [L, CORNER[1]], [L - 1.5, CORNER[1]]], -4, 0, m.shell);
    // The far corner, cut off, and the slivers above and below that slope to it.
    k.quad([[D, CORNER[0], NOSE], [FRONT, 0, 0], [FRONT, BASE, 0], [D, CORNER[1], NOSE]], m.shell);
    k.quad([[FRONT, 0.4, W], [FRONT, 0, 0], [D, CORNER[0], NOSE], [D, CORNER[0], NOSE]], m.shell);
    k.quad([[FRONT, BASE - 0.4, W], [FRONT, BASE, 0], [D, CORNER[1], NOSE], [D, CORNER[1], NOSE]], m.shell);
    // The post behind the far corner that the panel hangs on.
    k.plate('front', [W - 40, 7, W - 5, 458], 433 - D, 434.4 - D, m.inner);
    k.box('front', [W - 40, 7, W - 38.6, 458], 434.4 - D, 447 - D, m.inner);
    for (const v of [6.4, 448]) k.box('front', [5, v, W - 5, v + 9], 432 - D, 434 - D, m.inner);
  },
  top(k, _L, o) {
    const { W, m } = k;
    const f: Rect = [34, 40.5, 420, 191.5];
    k.plate('top', [BACK, 0, FRONT, W], -1.8, 0, m.shell, [{ r: f, rad: 5 }]);
    for (const [u0, u1] of [[0, 1.8], [W - 1.8, W]] as Pt[]) k.box('back', [u0, 0, u1, 6], BACK - FRONT, 0, m.shell);
    k.mesh('top', f, -0.9, { k: 'round', p: 3.2, open: 0.42 }, [], 5);
    line(k, 'top', [f[0] - 1, f[1] - 1, f[2] + 1, f[3] + 1], 6, 0, k.paint(k.shade(-0.15)), 1);
    // The steel roof under it, its six-sided holes between the rows of screw slots.
    const spans: Pt[] = [[52, 88], [98, 134], [172, 208], [218, 254], [292, 328], [338, 374]];
    const slots = [71.5, 176.5].flatMap((z) => spans.map(([a, b]): Hole => ({ r: [a, z - 2.4, b, z + 2.4], rad: 2.4 })));
    const hex: Rect = [44, 78, 412, 170];
    k.plate('top', [BACK + 1.5, 5, 433, W - 5], -7.8, -6.4, m.inner, [{ r: hex }, ...slots]);
    k.mesh('top', hex, -7, { k: 'hex', p: 9, open: 0.72 }, [], 0, m.inner);
    // Power and lighting buttons in one long frame, four small lights, and the ports.
    const at = 22;
    k.plate('top', [384, at - 5.8, 420, at + 5.8], 0, 0.6, m.trim, [{ r: [385, at - 4.8, 419, at + 4.8], rad: 4.8 }], 5.8);
    k.plate('top', [385.4, at - 4.4, 418.6, at + 4.4], 0, 0.3, m.dark, [], 4.4);
    k.plate('top', [400.8, at - 4, 418.2, at + 4], 0.3, 1.2, m.shell, [], 4);
    k.plate('top', [385.8, at - 4, 396.4, at + 4], 0.3, 1.2, m.shell, [], 4);
    for (const z of [12.4, 18.8, 25.2, 31.6]) k.disc('top', 374, z, 0.8, 0, 0.15, m.dark);
    ports(k, 'top', 'u', at, [['c', 306], ['usb', 330], ['jack', 355]], 0);
    const ink = { turn: Math.PI, weight: 500, color: o.white ? '#74777c' : '#b4b7bd' };
    for (const [t, u] of [['Type-C', 306], ['USB', 330], ['MIC/HP', 355], ['LED', 391]] as [string, number][]) k.text('top', t, u, 32.6, 1.9, 0.1, ink);
    k.ring('top', 410, 32.8, 1.3, 0.2, 0.1, k.paint(ink.color));
  },
  bottom(k, _L, o) {
    const { W, D, m } = k;
    const [front, rear]: Rect[] = [[282, 32, 419.5, 179], [31, 32, 181.5, 179]] as [Rect, Rect];
    const holes = ([[275.7, 44], [275.7, 169.5], [338.6, 22], [336, 187.5], [271, 187.5], [116, 187.5]] as Pt[]).map((c): Hole => ({ c, rad: 1.6 }));
    k.plate('bottom', [[BACK, 0], [FRONT, 0], [464, 16], [FRONT, W], [BACK, W]], -1.6, 0, m.shell, [{ r: front! }, { r: rear!, rad: 2 }, ...holes]);
    // Under the power supply: six-sided holes behind a flat filter held by clips.
    k.mesh('bottom', rear!, -1.2, { k: 'hex', p: 9, open: 0.7 });
    k.mesh('bottom', [rear![0] + 2, rear![1] + 2, rear![2] - 2, rear![3] - 2], 0.4, { k: 'round', p: 2, open: 0.42 }, [], 2, o.white ? k.paint('#cfd1d4') : m.dark);
    for (const [x, z] of [[134, 30], [134, 181], [184, 62], [184, 149], [29, 62], [29, 149]] as Pt[]) k.box('bottom', x === 134 ? [x - 5, z - 3, x + 5, z + 3] : [x - 3, z - 5, x + 3, z + 5], 0, 1.6, m.shell);
    // The pressed plate in the middle, and small holes under the drive cage.
    k.plate('bottom', [181.6, 42.4, 251, 167], 0, 0.9, m.shell, [], 4);
    k.mesh('bottom', front!, -1, { k: 'round', p: 3.6, open: 0.4 }, [], 2);
    k.plate('bottom', [320, 42, 362, 169], -1.4, -0.4, m.shell, [{ r: [324, 46, 358, 165], rad: 3 }], 4);
    k.mesh('bottom', [324, 46, 358, 165], -0.6, HEX, [], 3);
    // The tab the front panel is pulled off by.
    k.plate('front', [[W - 152, BASE], [W - 58, BASE], [W - 62, BASE + 5], [W - 148, BASE + 5]], 436 - D, 438 - D, m.shell);
    // Feet: sloping at both ends, a pad under each.
    for (const [a, b, c, d] of [[BACK, 93, 32, 78], [358, 435, 374, 420]] as [number, number, number, number][]) for (const far of [true, false]) {
      const z: Rect = far ? [0, 34, 0, 33.4] : [W - 34, W, W - 33.4, W];
      k.taper('bottom', [a, z[0], b, z[1]], [c, z[2], d, z[3]], 0, 18, m.shell);
      k.box('bottom', [c + 4.3, far ? 4.5 : W - 27.2, c + 41.3, far ? 27.2 : W - 4.5], 18, 20.5, o.white ? k.paint('#d9dadd', { roughness: 0.9 }) : m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The frame behind the glass: rails along the top and bottom, a post at the back, and none at the front.
    const d = -5;
    const pills = ([[41, 69], [201, 229], [360.5, 388.5]] as Pt[]).map(([a, b]): Hole => ({ r: [a, 8, b, 11.4], rad: 1.7 }));
    const post = [42.8, 62.8, 314.3, 334.3, 402, 422].map((y): Hole => ({ c: [24.2, y], rad: 1.7 }));
    k.plate('side', [[BACK, 6], [433, 6], [433, 18.5], [30.5, 18.5], [30.5, 446], [433, 446], [433, 458], [BACK, 458]], d - 1.4, d, m.inner, [...pills, ...post]);
    for (const x of [25.7, 426]) for (const y of [12.3, 452.3]) (k.disc('side', x, y, 4, d, d + 0.5, m.inner), k.disc('side', x, y, 1.9, d + 0.5, d + 0.9, m.metal));
    if (!o.open) glassPanel(k, 'side', [BACK + 0.4, 6.4, FRONT, 457.8], -4, 0, [26, 20.6, 0.5, 21.8]);
    if (!o.open) k.text('side', 'Antec', 64, 449.5, 7.4, 0.1, { weight: 500, spacing: 0.06, color: o.white ? '#b7b9bd' : '#d5d8dd' });
    // The body's lower edge under the panels.
    k.box('side', [BACK, 458.4, FRONT, BASE], -1.6, 0, m.shell);
    k.box('far', [D - FRONT, 458.4, D - BACK, BASE], -1.6, 0, m.shell);
    const f: Rect = [D - 401.5, 62.4, D - 308.3, 417];
    k.plate('far', [D - 433, 6.4, D - BACK, 458], -1.4, 0, m.shell, [{ r: f }]);
    k.mesh('far', f, -0.7, { k: 'hex', p: 6.7, open: 0.68 });
    k.plate('far', [D - FRONT, 0, D - 433.6, BASE], -2, 0, m.shell);
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    const inner = m.inner;
    // The recess for the side fans: its walls, and the plate with a window and rows of slots behind each fan.
    const [a, b, c, e] = RECESS;
    const wins = ([[65.8, 174.9], [186.6, 296], [307.5, 416.6]] as Pt[]).map(([y0, y1]): Hole => ({ r: [313, y0, 401.7, y1], rad: 5 }));
    const rows: Pt[] = [[66.3, 105.6], [110.1, 149.9], [155, 194.3], [199.4, 238.7], [243.8, 283], [288.6, 327.4], [333, 372.3], [377.4, 416.1]];
    const slots = [304.8, 409.8].flatMap((x) => rows.map(([y0, y1]): Hole => ({ r: [x - 2.5, y0, x + 2.5, y1], rad: 2.5 })));
    k.plate('tray', RECESS, -DEEP - 1.4, -DEEP, inner, [...wins, ...slots], 5);
    for (const q of [[a - 1.4, b, a, e], [c, b, c + 1.4, e], [a, b - 1.4, c, b], [a, e, c, e + 1.4]] as Rect[]) k.box('tray', q, -DEEP - 1.4, 0, inner);
    k.plate('tray', [a - 3.5, b - 3.5, c + 3.5, e + 3.5], 0, 0.5, inner, [{ r: RECESS, rad: 7 }], 9);
    // The step along the top of the tray.
    k.box('tray', [30.5, 43.8, 426, 44.6], 0, 0.5, k.paint(k.shade(-0.25, inner)));
    // Behind the tray: two drive plates and the fan and lighting hub.
    for (const x of [49.6, 121]) {
      k.plate('tray', [[x + 4, 236], [x + 14, 236], [x + 24, 225], [x + 50, 225], [x + 60, 236], [x + 69, 236], [x + 69, 335], [x, 335], [x, 303], [x + 7, 300], [x + 7, 268], [x, 265], [x, 240]], -9, -7.6, inner, ([[x + 5, 245], [x + 64, 245], [x + 5, 321], [x + 64, 321]] as Pt[]).map((q): Hole => ({ c: q, rad: 1.8 })));
      k.disc('tray', x + 37, 229, 3.6, -12, -9, m.metal);
    }
    const hub = k.paint('#15171a', { roughness: 0.6 });
    k.box('tray', [222, 221, 260, 311], -9, -7.4, hub);
    for (let y = 224; y < 296; y += 13.2) (k.box('tray', [250, y, 262, y + 9], -14, -9, m.dark), k.box('tray', [220, y + 1, 226, y + 8], -13, -9, m.dark));
    // The end of the power supply cover: down a slope with a lit edge, then upright, with a wedge against the tray.
    const [[x0, y0], [x1, y1]] = SLOPE;
    const zs = W - 16;
    const side: Pt[] = [[x0, y0], [x1, y1], [x1, BASE - 3], [x0, BASE - 3]];
    k.plate('side', side, -17.4, -16, m.shell);
    k.quad([[x0, y0, zs], [x0, y0, 26], [x1, y1, 26], [x1, y1, zs]], m.shell);
    k.quad([[x0, y0 + 1, zs], [x0, y0 + 1, 26], [x1 - 1, y1, 26], [x1 - 1, y1, zs]], inner, true);
    k.plate('front', [16, y1, W - 26, BASE - 3], x1 - D - 1.4, x1 - D, m.shell);
    const wedge: Pt[] = [[x0, y0], [258, y0], [x1, 388], [x1, y1]];
    k.plate('side', wedge, 26 - W, 61 - W, m.shell);
    const inset: Pt[] = [[247, 368], [256.5, 368], [276, 389.5], [276, 404]];
    k.plate('side', inset, 61 - W, 61.4 - W, k.paint(k.shade(-0.12)), [{ pts: [[250.5, 369.4], [256, 369.4], [274.8, 390], [274.8, 400.6]] }]);
    // The lit strip along the slope's edge, in a groove.
    const lit: Pt[] = [[x0 + 1, y0 + 6], [x0 + 1, y0 + 1], [x1 - 1, y1 - 1], [x1 - 4.5, y1 + 1]];
    k.plate('side', lit, -16, -15.2, o.light());
    // The outline pressed into the cover's side.
    const mark = k.paint(k.shade(-0.3));
    const trap: Pt[] = [[31.5, 378.5], [77, 378.5], [135, 437.5], [132, 441.5], [31.5, 441.5]];
    trap.forEach((p, i) => bar(k, 'side', p, trap[(i + 1) % trap.length]!, 0.8, -16, -15.85, mark));
    // The drive cage in front of it, out when a fan stands there.
    if (!o.fans('bottom')) {
      const [z0, z1] = [45, 188];
      k.plate('side', [[291, 424], [396.5, 424], [411, 437.5], [411, BASE - 2], [291, BASE - 2]], z1 - W - 1.4, z1 - W, m.shell, [{ pts: [[383, 430], [392, 430], [404.5, 442], [404.5, 455], [401, 455], [383, 436]] }]);
      k.plate('side', [[291, 424], [396.5, 424], [411, 437.5], [411, BASE - 2], [291, BASE - 2]], z0 - W, z0 - W + 1.4, m.shell);
      const ribs = [312, 366].map((x): Rect => [x - 4, z0 + 20, x + 4, z1 - 20]);
      k.plate('top', [291, z0, 396.5, z1], -425.4, -424, m.shell);
      for (const q of ribs) {
        line(k, 'top', q, 4, -424);
        for (const z of [q[1] + 9, q[3] - 9]) k.disc('top', (q[0] + q[2]) / 2, z, 1.6, -424, -423.6, m.metal);
      }
      k.quad([[396.5, 424, z1], [396.5, 424, z0], [411, 437.5, z0], [411, 437.5, z1]], m.shell);
      k.plate('front', [W - z1, 437.5, W - z0, BASE - 2], 411 - D - 1.4, 411 - D, m.shell);
    }
    // On the back: the cover over the slots' screws, held by a thumbscrew in a slot.
    const deep = 14.4;
    k.plate('back', [142.5, 211.5, 192, 358], deep - 1.4, deep, m.shell, [{ r: [173, 282.4, 190, 286.6], rad: 2 }], 2.5);
    k.box('back', [190.6, 213, 192, 356.5], 0, deep - 1.4, m.shell);
    k.box('back', [142.5, 212, 143.9, 357.5], 6, deep - 1.4, m.shell);
    for (const v of [211.5, 356.6]) k.box('back', [146, v, 190.6, v + 1.4], 0, deep - 1.4, m.shell);
    line(k, 'back', [151.5, 218, 162.3, 352.5], 2, deep);
    k.disc('back', 168.8, 284.5, 2, deep, deep + 1, m.metal);
    k.disc('back', 168.8, 284.5, 4.7, deep - 6, deep + 1.9, m.dark, 4.4);
    for (let i = 0; i < 7; i++) screw(k, 'side', 11.5, 218.7 + i * 20.32, 137.5 - W, 2.4);
    // Pads and lines pressed into the back, its screws, and what holds the panels.
    line(k, 'back', [91.8, 52, 185.4, 194.6], 5, 0);
    for (const u of [86.1, 191.1]) line(k, 'back', [u - 4.4, 54, u + 4.4, 193], 4.4, 0);
    line(k, 'back', [26.3, 51.8, 80, 217.4], 4, 0);
    const mark2 = k.paint(k.shade(-0.28));
    for (const q of [[80, 200.6, 190, 201.4], [134, 206, 190, 206.8], [134, 206, 134.8, 219], [26.3, 219.6, 27.1, 365], [27, 364.4, 190, 365.2], [27, 360.6, 142, 361.4]] as Rect[]) k.box('back', q, 0, 0.12, mark2);
    for (const [u, v] of [[105, 7], [21.7, 22.6], [21.7, 197.5], [21.7, 360.5], [105.8, 369], [201, 349], [201, 387], [187, 414.6], [20, 457.6], [190, 457.6]] as Pt[]) screw(k, 'back', u, v, 0, 2);
    for (const u of [9, 201]) {
      if (u < 100) k.box('back', [0.5, 6.5, 15, 457], 0, 1.2, m.shell);
      else for (const [v0, v1] of [[6.5, 39.5], [425, 457.5]] as Pt[]) k.plate('back', [195, v0, 205, v1], 0, 1.2, m.shell, [], 1.5);
      for (const v of [28, 436.7]) (k.disc('back', u, v, 2.4, 1.2, 3.5, m.metal), k.disc('back', u, v, 4.8, 3.5, 9.6, m.dark, 4.5));
    }
    // The far panel's grip.
    k.box('back', [5, 191.5, 15, 272.5], 1.2, 5.4, m.shell);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    void L;
  },
};
