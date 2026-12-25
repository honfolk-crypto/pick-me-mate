/**
 * Corsair's 2000D RGB Airflow, a mesh tower for Mini-ITX: the motherboard stands on its end behind the front fans, ports
 * down and facing the right side, the graphics card beside it at the back, and an SFX power supply in a cage above it.
 * Read from Corsair's straight-on pictures of all four sides with and without the panels (scaled by the published size and
 * the board's screw places), and Tom's Hardware's and overclocking.com's photos of the roof and underside; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm: [from the back, down from the top], and widths from the left side.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import { type CaseStyle, sails } from './caseStyle';

type Pt = [number, number];
const [D, W, H] = [271, 200, 458];
/** The steel back, the lower edge of the body, and where the lid ends. */
const BACK = 10;
const BASE = 442;
const LID = 10.4;
/** The motherboard tray's face from the left side, and how far the steel body stands in from each side. */
const TRAY = 23;
const IN = 10;
/** The floor the board's ports go through, from the desk. */
const PORTS = 69.5;
const TRI: Pattern = { k: 'tri', p: 19.6, bar: 1.9 };
const FINE: Pattern = { k: 'round', p: 3.1, open: 0.42 };

/** A rectangle on the real case [from the back, down, ..] as the motherboard reads it. */
const turned = ([a, b, c, d]: Rect): Rect => [H - d, D - c, H - b, D - a];
const at = (x: number, y: number): Pt => [H - y, D - x];
const upright = (x: number, v0: number, v1: number, w = 5.4): Hole => ({ r: [x - w / 2, v0, x + w / 2, v1], rad: w / 2 });

export const CORSAIR_2000D_TRAY: TrayDetails = {
  open: [{ r: turned([83.6, 238, 215, 368.6]), rad: 5 }, { r: turned([41.6, 238.4, 68.5, 368]), rad: 5 }],
  cuts: [[39, 386, 50.6, 388.4], [59, 386, 71.4, 388.4], [38.5, 402, 51.5, 404.4]].map((r) => ({ r: turned(r as Rect), rad: 0.5 })),
  press: [turned([77.5, 230.7, 222.5, 374.7]), turned([38.6, 235.4, 71.5, 371])],
  tiesV: [[96, 212], [114, 212], [188, 212], [206, 212], [96, 389], [114, 389], [188, 389], [206, 389]].map(([x, y]) => [...at(x!, y!), 14]),
  tiesU: [[56, 221.7], [228.6, 238.4], [75.8, 405.8], [223.7, 405.8]].map(([x, y]) => [...at(x!, y!), 14]),
  taps: [at(86, 206.8), at(228, 206.8), at(39.9, 394.6), at(69.7, 394.6)],
};

/** The big opening of the bracket on the right side, for three fans: its rear half, then the front one [from its middle, down]. */
const fanOpening = (mid: number): Pt[] => {
  const half: Pt[] = [[44.5, 51.6], [44.5, 68]];
  for (const v of [114, 232, 350]) {
    for (let i = -5; i <= 5; i++) {
      const q = (i / 5) * 0.68;
      half.push([59.5 * Math.cos(q), v + 59.5 * Math.sin(q)]);
    }
    if (v < 300) half.push([45.5, v + 49], [45.5, v + 73]);
  }
  half.push([44.5, 397], [44.5, 418]);
  return [...half.map(([u, v]): Pt => [mid + u, v]), ...half.reverse().map(([u, v]): Pt => [mid - u, v])];
};

/** A hexagon-headed screw in its dimple. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 4) => {
  k.disc(f, u, v, r, d, d + 1.4, k.m.inner, r - 0.8);
  k.disc(f, u, v, r * 0.4, d + 1.4, d + 1.5, k.m.dark);
};

/** A panel of fine mesh set 2.5 mm down into a frame, on a side. */
const meshPanel = (k: CaseKit, f: FaceId, r: Rect, hole: Rect, thick: number) => {
  const { m } = k;
  k.plate(f, r, -thick, 0, m.shell, [{ r: hole, rad: 3 }], 2);
  const [a, b, c, d] = hole;
  const o: Rect = [a + 3.4, b + 3.4, c - 3.4, d - 3.4];
  k.plate(f, o, -3.6, -2.2, m.shell, [{ r: [o[0] + 2.4, o[1] + 2.4, o[2] - 2.4, o[3] - 2.4], rad: 2 }], 3);
  k.mesh(f, [o[0] + 2, o[1] + 2, o[2] - 2, o[3] - 2], -2.6, FINE, [], 2);
};

export const CORSAIR_2000D: CaseStyle = {
  front1: H,
  back: {
    slots: 3,
    slotW: 116,
    vent: { k: 'round', p: 6 },
    covers: { k: 'tri', p: 14, bar: 1.7 },
    mat: 'inner',
    coverMat: 'inner',
    // The part of the floor round the board's ports and the slots, as the motherboard reads [from the left side, from the front].
    outline: [[TRAY, 24], [80, 24], [80, 190.4], [154, 190.4], [154, 260.6], [TRAY, 260.6]],
  },
  tray: {
    // From the plate over the slots up to the cage, notched over the ports' space for cables.
    outline: [[33, 30.8], [H - 202.4, 30.8], [H - 202.4, 241], [33, 241], [33, 188], [62.6, 188], [62.6, 54.6], [33, 54.6]],
  },
  front(k, _L, o) {
    const { m } = k;
    const r: Rect = [11.8, 20.3, 188.2, 413];
    k.plate('front', [0, LID + 0.3, W, BASE], -9, 0, m.shell, [{ r, rad: 2 }], 4);
    // The mesh stands in a deep, dark recess.
    k.plate('front', [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1], -8.6, -7.6, m.dark, [{ r: [17, 25.6, 183, 407.4], rad: 3 }]);
    k.plate('front', [15.4, 24, 184.6, 409], -7.6, -1, m.shell, [{ r: [18, 26.6, 182, 406.4], rad: 2.4 }], 3.6);
    k.mesh('front', [17.4, 26, 182.6, 407], -1.8, FINE, [], 2.4);
    // The steel the fans are screwed to, behind them.
    k.plate('front', [IN + 2, 18, W - IN - 2, 425], -35, -33.6, m.inner, [96, 216, 336].map((v): Hole => ({ c: [99.5, v], rad: 57.5 })));
    const ink = o.white ? '#9a9da2' : '#d5d8dc';
    k.text('front', '//2000D', 22, 14.4, 2.6, 0.1, { weight: 600, spacing: 0.86, color: ink });
    const v = 429.3;
    k.plate('front', [54.2, v - 8, 70.2, v + 8], 0, 0.5, m.trim, [], 1.4);
    k.ring('front', 62.2, v + 0.4, 3.8, 1, 0.6, k.paint(ink));
    k.box('front', [61.6, v - 5.2, 62.8, v - 0.4], 0.5, 0.7, k.paint(ink));
    ports(k, 'front', 'u', v, [['usbY', 81.6], ['usbY', 98], ['cY', 112.5], ['jack', 126.6]], 0, true);
    k.plate('front', [137.6, v - 4.5, 146.6, v + 4.5], 0, 0.5, m.trim, [], 1);
    // USB signs, the headset's and the reset arrow, as short strokes at this size.
    const p = k.paint(ink);
    for (const u of [81.6, 98, 112.5]) {
      k.box('front', [u - 3.6, 440, u + 3.6, 440.4], 0, 0.1, p);
      k.disc('front', u - 3.6, 440.2, 0.8, 0, 0.1, p);
      k.box('front', [u - 0.6, 438.9, u + 1.6, 439.2], 0, 0.1, p);
    }
    k.text('front', '//Ω', 126.6, 440.2, 2.8, 0.1, { weight: 600, spacing: 0, color: ink });
    k.ring('front', 142.1, 440, 1.3, 0.4, 0.1, p);
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid: a frame with fine mesh in it, on four pegs over the roof.
    meshPanel(k, 'top', [8, 0, D, W], [18, 10, D - 10, W - 10], LID);
    // Its sails read from the front.
    const s = 1.5;
    for (const [x, t, w] of [[-5.6, 1.5, 3.4], [-2.2, -2, 3.8], [1.8, -5.6, 4.4]] as const) {
      k.plate('top', ([[x, 5.4], [x + 0.3, t + 3], [x + w * 0.75, t], [x + w * 0.6, t + 4], [x + w * 0.95, 5.4]] as Pt[]).map(([a, b]) => [D / 2 + 4 + b * s, W / 2 - a * s]), -2.3, -1.9, o.white ? m.dark : m.logo);
    }
    for (const x of [24, 248]) for (const z of [24, W - 24]) k.disc('top', x, z, 4, -17.6, -LID, m.dark);
    // The steel roof under it, open over the power supply's socket.
    const psu: Rect = [89, 25.6, 214.5, 88.4];
    k.plate('top', [BACK, IN, 260, W - IN], -19, -17.6, m.inner, [{ r: psu, rad: 1 }, { r: [180, 104, 184, 116], rad: 1 }]);
    k.plate('top', [116, 110, 168, 170], -17.6, -17, m.inner, [{ r: [118.5, 112.5, 165.5, 167.5], rad: 5 }], 7);
    for (const x of [173, 251]) for (const z of [112, 175]) screw(k, 'top', x, z, -17.6, 3.6);
    for (const [x, z] of [[21, 26], [252, 26], [15.6, 183], [252, 183]] as Pt[]) screw(k, 'top', x, z, -17.6, 3.6);
    for (const [x, z] of [[93, 122], [92, 158], [30, 122], [29, 158]] as Pt[]) k.disc('top', x, z, 1.6, -17.6, -17.5, m.dark);
  },
  bottom(k) {
    const { m } = k;
    // The steel floor, open in an L under the card and the ports, and the L-shaped cover that slides out to the back.
    const l: Pt[] = [[28, 138], [28, 26], [53, 13], [229, 13], [229, 74], [76, 74], [76, 138]];
    k.plate('bottom', [BACK, IN, 260, W - IN], -1.4, 0, m.shell, [{ pts: l }]);
    const [n0, n1] = [34, 246];
    const cover: Pt[] = [[24, 142], [24, 40], [36, 34], [36, 14], [226, 14], [226, 32], [n1, 34], [n1, 78], [82, 78], [79, 81], [79, 142]];
    const field: Pt[] = [[n0, 132], [n0, 41], [48, 25], [212, 25], [230, 41], [230, 64], [78, 64], [66, 71], [62, 80], [62, 132]];
    k.plate('bottom', cover, 0, 3, m.trim, [{ pts: field }]);
    k.mesh('bottom', field, 1.8, { k: 'tri', p: 16.6, bar: 2 }, [], 0, m.trim);
    k.plate('bottom', [11, 82, 24.5, 100], 0, 3, m.trim, [{ r: [16, 85, 23, 97], rad: 1 }], 1);
    for (const [x, z] of [[17, 48], [36, 150], [79, 150], [89, 98], [25, 164], [247, 170], [249, 38]] as Pt[]) screw(k, 'bottom', x, z, 0, 3.4);
    for (const x of [11, 228.4]) for (const z of [6, W - 34.5]) {
      k.taper('bottom', [x, z, x + 35.4, z + 28.5], [x + 1.6, z + 1.4, x + 33.8, z + 27.1], 0, 14, m.trim);
      k.plate('bottom', [x + 2.6, z + 2.4, x + 32.8, z + 26.1], 14, 16, m.rubber, [{ c: [x + 17.7, z + 14.2], rad: 5 }], 6);
      k.disc('bottom', x + 17.7, z + 14.2, 3, 14, 14.6, m.metal);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const x = (f: FaceId, u: number) => (f === 'side' ? u : D - u);
    const r = (f: FaceId, [a, b, c, d]: Rect): Rect => [Math.min(x(f, a), x(f, c)), b, Math.max(x(f, a), x(f, c)), d];
    for (const f of ['side', 'far'] as const) {
      if (!o.open) meshPanel(k, f, r(f, [8, LID + 0.3, 262, BASE]), r(f, [19, 21, 252, 412]), 7);
      const d = -IN;
      // The body's frame: posts with catches for the panels, a bar at the top and the bottom.
      const catches = [[55, 70], [165, 179], [274, 288], [384, 398]].map(([a, b]): Hole => ({ r: r(f, [246, a!, 258, b!]), rad: 0.6 }));
      const rear: Hole[] = [[91, 100], [353, 362]].map(([a, b]): Hole => ({ r: r(f, [15, a!, 24.4, b!]), rad: 0.6 }));
      k.plate(f, r(f, [BACK, 18, 30, BASE]), d - 1.4, d, m.inner, rear);
      k.plate(f, r(f, [240.5, 18, 260.4, BASE]), d - 1.4, d, m.inner, catches);
      for (const c of catches) if ('r' in c) k.box(f, [c.r[0] + 5, c.r[1] + 4, c.r[2] - 1, c.r[1] + 10], d - 3, d - 0.6, m.metal);
      for (const v of [82.7, 109.5, 343.6, 370.3]) screw(k, f, x(f, 19.6), v, d, 3);
      k.plate(f, r(f, [BACK + 1, 18, 258, 34]), d, d + 1.2, m.inner, [], 3);
      k.plate(f, r(f, [BACK + 1, 426, 258, BASE - 0.5]), d, d + 1.2, m.inner, [], 3);
      for (const v of [26.8, 433]) for (const u of [21.8, 247.4]) screw(k, f, x(f, u), v, d + 1.2, 5);
      for (const u of f === 'side' ? [71.9, 227.4] : [75]) screw(k, f, x(f, u), 433, d + 1.2, 4);
    }
    // The bracket for fans or a radiator on the right, hung on the top bar; it comes off for a tall air cooler.
    if ((o.cooler ?? 0) > 140 && !o.fans('side') && o.rad !== 'side') {
      for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
      return;
    }
    const mid = D - 160.2;
    const slots: Hole[] = [1, -1].flatMap((s) => [
      ...[62.5, 52.7].flatMap((u) => [upright(mid + s * u, 51.6, 72.5), upright(mid + s * u, 397, 418.5)]),
      upright(mid + s * 62.5, 135.8, 209.7), upright(mid + s * 62.5, 259.9, 334.5),
      upright(mid + s * 52.7, 158.6, 192.7), upright(mid + s * 52.7, 278, 311.4),
    ]);
    k.plate('far', [D - 235.5, 32.8, D - 85, 430.7], -13.4, -12, m.inner, [{ pts: fanOpening(mid) }, ...slots]);
    for (const u of [202.6, 117.8]) {
      k.plate('far', [D - u - 14.5, 18.6, D - u + 14.5, 34], -12, -7.2, m.inner, [], 1.5);
      screw(k, 'far', D - u, 26.8, -7.2, 4);
    }
  },
  inside(k) {
    const { m } = k;
    // The steel back in its triangles, under a cover of fine mesh that slides out, and the gap for cables below.
    const w: Rect = [99, 396, 174, 426];
    const f: Rect = [58, 52, 58 + 19.6 * 5, 380];
    k.plate('back', [IN + 2, 17, W - IN - 2, BASE], -1.5 - BACK, -BACK, m.shell, [{ r: f }, { r: w, rad: 3 }, { r: [45, 124, 51, 144], rad: 1 }, { r: [45, 237, 51, 257], rad: 1 }]);
    k.mesh('back', f, -BACK - 0.8, { ...TRI, at: [f[0], f[1]] });
    k.plate('back', [37, 42.6, 172.6, 389.6], -BACK, -BACK + 1.6, m.shell, [{ r: [39.7, 45, 170, 387], rad: 1 }], 1.5);
    k.mesh('back', [39.7, 45, 170, 387], -BACK + 0.8, FINE, [], 1);
    for (const u of [37, 169]) for (const v of [124, 237, 349]) k.box('back', [u - 1, v, u + 2, v + 20], -BACK, -BACK + 2.4, m.shell);
    k.box('back', [90, 385.6, 129, 389.6], -BACK, -BACK + 2.6, m.shell);
    for (const [u, v] of [[32.5, 22], [170.6, 22], [32.5, 435], [170.6, 435], [64.6, 395], [180.8, 376], [180.5, 231]] as Pt[]) screw(k, 'back', u, v, -BACK, 3.4);
    // The side panels' rear edges, each with two thumbscrews, and the lid's.
    for (const s of [0, 1]) {
      const u = (n: number) => (s ? W - n : n);
      const b = (a: number, v0: number, c: number, v1: number): Rect => [Math.min(u(a), u(c)), v0, Math.max(u(a), u(c)), v1];
      for (const [v0, v1] of [[17, 72], [374, BASE]] as Pt[]) k.box('back', b(0.5, v0, 20.5, v1), -BACK - 1, -BACK + 2, m.shell);
      k.box('back', b(0.5, 72, 11.6, 374), -BACK - 1, -BACK + 2, m.shell);
      for (const v of [34, 417]) (k.disc('back', u(15.5), v, 4.2, -BACK + 2, -BACK + 8, m.dark, 4), k.disc('back', u(15.5), v, 4.5, -BACK + 2, -BACK + 3.4, m.accent));
    }
    k.box('back', [21, LID, 178, 17], -BACK - 3, -BACK - 1.5, m.dark);
    k.disc('back', 146, 13, 4.6, -BACK - 1.5, -BACK + 5, m.dark, 4.4);
    // Three clips hold the power lead down the back.
    for (const v of [92, 212, 331]) {
      k.box('back', [172, v - 9, 184, v + 9], -BACK, -BACK + 1.2, m.dark);
      k.plate('back', [164, v - 4.5, 188, v + 4.5], -BACK + 5, -1, k.paint('#232428'), [], 2);
    }

    // The power supply's cage: two uprights by the left side, the plate on its other side, and what joins them.
    for (const [a, b, s] of [[80.7, 91.2, 86.2], [220, 234, 228.3]] as [number, number, number][]) {
      k.plate('side', [a, 34, b, 203], -TRAY, 1.4 - TRAY, m.inner, [55, 120, 184.6].map((v): Hole => ({ r: [s - 1.8, v, s + 1.8, v + 10], rad: 0.5 })));
      const u = a < 100 ? b - 1.4 : a;
      k.box('side', [u, 34, u + 1.4, 203], -91, -TRAY, m.inner);
    }
    const tri: Rect = [117.4, 45.5, 117.4 + 19.6 * 4, 45.5 + (19.6 / Math.sqrt(3)) * 8.5];
    const hex = [0, 1, 2, 3, 4, 5].map((i): Pt => [156.6 + Math.sin((i * Math.PI) / 3) * 22.6, 93 - Math.cos((i * Math.PI) / 3) * 22.6]);
    const plate: Hole[] = [
      { r: tri }, { r: [118, 154.5, 190.7, 174.5], rad: 4 },
      ...[52, 78, 119.7, 155].map((v): Hole => ({ r: [106.4, v, 112, v + 14], rad: 0.5 })),
      ...([[100.5, 67.6], [100.5, 168.6], [201.5, 67.6], [201.5, 168.6], [211, 144.8]] as Pt[]).map((c): Hole => ({ c, rad: 1.8 })),
    ];
    k.plate('side', [91.2, 34, 220, 183.7], -92.4, -91, m.inner, plate);
    k.mesh('side', tri, -91.6, { ...TRI, at: [tri[0], tri[1]] }, [{ pts: hex }], 0, m.inner);
    k.plate('side', hex, -92, -91.2, m.inner);
    sails(k, 'side', 156.6, 93, 14, -91.1, k.paint(k.shade(-0.3, m.inner)));
    for (const [x, v] of [[100.5, 85], [100.5, 126], [207, 85], [207, 126]] as Pt[]) k.box('side', [x - 2, v - 7, x + 2, v + 7], -91, -89, m.inner);
    // The two plastic holders for 2.5 inch drives on its other side.
    for (const v0 of [34.4, 109.6]) {
      const lo = v0 < 100;
      const win: Rect = lo ? [D - 185.8, 52, D - 126, 93] : [D - 185.8, 123, D - 126, 168.6];
      k.plate('far', [D - 206, v0, D - 109, v0 + 73.4], 94 - W - 1.6 + 4, 94 - W + 4, m.dark, [{ r: win, rad: 3 }], 6);
      for (const u of [192.8, 119.8]) for (const v of lo ? [41, 99.5] : [116.8, 175]) k.ring('far', D - u, v, 4.4, 1.2, 94 - W + 4.6, m.metal);
    }

    // The box round the card's slots, standing on the floor, with a thumbscrew for each.
    const top = H - PORTS;
    const side = 23;
    k.box('back', [W - 154, top, W - side, top + 1.4], -16, -14, m.inner);
    k.plate('far', [D - 79.5, top, D - 12, BASE], 153 - W, 154.4 - W, m.inner);
    for (const x of [76.4, 56.8, 37.2]) (k.disc('far', D - x + 1, top - 3, 4, 154.4 - W, 162 - W, m.dark, 3.8), k.disc('far', D - x + 1, top - 3, 1.6, 162 - W, 162.1 - W, m.metal));
    k.box('front', [80, top, 154, BASE], 79.5 - D, 80.9 - D, m.inner);
  },
};
