/**
 * Phanteks' NV9 MkII: the big one of the NV family. Glass on the left and front down to a base whose front and back edges
 * climb towards the far side, a sheet metal cover over the power supply above the board, and a door over the whole back.
 * Both sides, the front and the tray are read off Phanteks' straight-on pictures, the back, the roof and the deck off its
 * slanted ones made straight by their corners; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { frame, glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];
const [D, W, H, FLOOR] = [575, 280, 615, 598];
/** How far the floor climbs towards the far side, and how far down the shell comes there. */
const TILT = 48;
const LOW = FLOOR - TILT;
/** Where the sides end and the front glass starts. */
const FRONT = 570.6;
const DECK = 557;
/** The bricks of the back, the slot covers and the deck, and the round holes of the outer panels. */
const BRICK: Pattern = { k: 'brick', p: 13.1, q: 12.3, open: 0.55 };
const ROUND: Pattern = { k: 'round', p: 3.6, open: 0.46 };

export const NV9_TRAY: TrayDetails = {
  open: [
    { r: [124.0, 217.8, 272.2, 343.0], rad: 6 },
    { r: [301.6, 208.7, 324.7, 343.7], rad: 5 },
    { r: [301.6, 363.9, 324.7, 467.4], rad: 5 },
    { r: [119.8, 193.3, 172.2, 208.7], rad: 5 },
    { r: [186.9, 193.3, 239.3, 208.7], rad: 5 },
    { r: [248.4, 193.3, 300.2, 208.7], rad: 5 },
    { pts: [[94.6, 477.9], [100.2, 474.4], [233.8, 474.4], [233.8, 482.8], [240.0, 489.8], [240.0, 495.4], [235.9, 496.8], [103.0, 496.8], [94.6, 491.2]] },
    { pts: [[253.3, 474.4], [311.4, 474.4], [311.4, 481.4], [324.0, 485.6], [324.0, 492.6], [318.4, 496.8], [247.0, 496.8], [247.0, 489.8], [253.3, 482.8]] },
  ],
  cuts: [{ r: [98.8, 364.6, 121.9, 389.1], rad: 1.5 }, { r: [98.1, 429.0, 100.5, 439.5], rad: 0.8 }, { r: [47.7, 80.0, 58.2, 96.8], rad: 0.8 }, { r: [47.7, 219.2, 58.2, 236.0], rad: 0.8 }],
  tiesU: [[160.3, 466.0, 18], [242.8, 466.0, 18]],
  taps: [[243.5, 398.9], [265.9, 398.9], [243.5, 419.2], [285.5, 353.5], [337.9, 259.0], [337.9, 312.2], [337.9, 322.0], [337.9, 353.5], [337.9, 360.4], [337.9, 380.7], [337.9, 434.6], [337.9, 477.2], [337.9, 486.3], [337.9, 496.8]],
  screws: [],
};

/** The rear fans' opening, and the slots their screws go in beside it. */
const REAR: Rect = [116.8, 28, 248.5, 317];
const REAR_SLOTS = [119.7, 129, 231, 241.5].flatMap((z) => [0, 1, 2, 3].map((i) => pill([z - 2.4, 36 + i * 68, z + 2.4, 92 + i * 68])));
/** The perforated part beside the card slots, with the round hole for a cable or a tube. */
const LOWER: Rect = [183.5, 335, 256.5, 545];

const both = (k: CaseKit, pts: P3[], m: Parameters<CaseKit['quad']>[1]) => (k.quad(pts, m), k.quad(pts, m, true));

export const NV9: CaseStyle = {
  front1: FRONT,
  trayEnd: 383,
  inner: 'shell',
  back: {
    slots: 8,
    slotW: 106,
    vent: BRICK,
    ventOpen: 1,
    covers: BRICK,
    tilt: TILT,
    cuts: [{ r: REAR, rad: 3 }, { r: LOWER, rad: 1 }, { r: [8, 172, 48, 522], rad: 3 }],
    sunk: { d: 55, pts: [[57, 187], [111.5, 187], [111.5, 347], [176, 347], [176, 526], [57, 526]] },
  },
  tray: { bottom: 523 },
  front(k) {
    const { m } = k;
    const glass: Pt[] = [[0.4, 0.8], [W, 0.8], [W, LOW], [0.4, FLOOR]];
    k.plate('front', glass, -4, 0, m.glass);
    k.plate('front', glass, -4.8, -4.1, m.frit, [{ pts: [[0.9, 34.5], [244, 34.5], [244, 515], [0.9, 554]] }]);
    // The steel post behind the printed edge, at the far side.
    k.box('front', [247, 20, W - 3, LOW - 6], -14, -6, m.inner);
    // The ports, on a plate that hangs under the front's climbing edge.
    const edge = (u: number) => FLOOR + 0.6 - (TILT * u) / W;
    const [a, b] = [187, 266];
    k.plate('front', [[a, edge(a)], [b, edge(b)], [b, edge(b) + 17], [a + 4, edge(a) + 17]], -34, -4, m.shell);
    for (const [p, u] of [['jack', 200], ['c', 215], ['usb3', 233.5], ['usb3', 254]] as const) ports(k, 'front', 'u', edge(u) + 8.6, [[p, u]], -4);
  },
  top(k, _L, o) {
    const { m } = k;
    const r: Rect = [65, 106, 528, 249.5];
    k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
    k.mesh('top', r, -0.8, ROUND, [], 1);
    // The steel under it, with rows of slots for the fans' screws.
    const c = 177.6;
    const rows = [-62.2, -52.5, 52.5, 62.2].flatMap((z) => [0, 1, 2, 3, 4, 5].map((i): Hole => pill([80 + i * 73, c + z - 2.3, 142 + i * 73, c + z + 2.3])));
    k.plate('top', [k.rx + 2, 60, FRONT - 8, W - 6], -7, -5.8, m.inner, [{ r: [78, c - 46, 516, c + 46], rad: 5 }, ...rows]);
    // One narrow strip of buttons: the light's colour, brightness and mode, then power and reset.
    const [z0, z1] = [29, 36.6];
    k.plate('top', [427.5, z0, 539.5, z1], 0, 0.15, m.dark, [], 0.8);
    const key = o.white ? k.paint(k.shade(-0.16), { roughness: 0.5 }) : k.paint(k.shade(0.12), { roughness: 0.5 });
    for (let i = 0; i < 4; i++) k.plate('top', [[429 + i * 16, z0 + 1], [443.4 + i * 16, z0 + 1], [441.4 + i * 16, z1 - 1], [429 + i * 16 - (i ? 2 : 0), z1 - 1]], 0.15, 0.7, key);
    k.plate('top', [494, z0 + 1, 526.6, z1 - 1], 0.15, 0.7, key, [], 0.6);
    k.plate('top', [528, z0 + 1, 538.4, z1 - 1], 0.15, 0.5, key, [], 0.6);
  },
  bottom(k) {
    const { m } = k;
    const h = H - FLOOR;
    const y = (z: number) => LOW + (TILT * z) / W;
    // The climbing underside, open in the middle, where the deck's filter lies.
    for (const [a, b, c, d] of [[0, 0, 74, W], [519, 0, D, W], [74, 0, 519, 84], [74, 254, 519, W]] as Rect[])
      both(k, [[a, y(b), b], [c, y(b), b], [c, y(d), d], [a, y(d), d]], m.shell);
    // The deck the bottom fans sit on: bricks between rows of screw slots.
    const c = 176;
    const f: Rect = [84, c - 46.6, 512, c + 46.6];
    const rows = [-62.2, -52.5, 52.5, 62.2].flatMap((z) => [0, 1, 2, 3, 4, 5].map((i): Hole => pill([84 + i * 72, c + z - 2.6, 150 + i * 72, c + z + 2.6])));
    k.plate('top', [k.rx + 3, 90, FRONT - 6, W - 7], -DECK - 1.4, -DECK, m.inner, [{ r: f, rad: 1 }, ...rows, ...[[62, 74], [519, 531], [533, 545]].map(([a, b]): Hole => pill([a!, c - 50, b!, c + 50]))]);
    k.mesh('top', f, -DECK - 0.7, { ...BRICK, at: [90, c - 43] }, [], 1, m.inner);
    // From the tray's foot a folded ledge comes down to it.
    both(k, [[74, 523, k.trayZ], [FRONT - 6, 523, k.trayZ], [FRONT - 6, DECK, 90], [74, DECK, 90]], m.inner);
    // The filter under the deck slides out to the far side by its lip.
    k.plate('top', [92, 6, 504, 262], -DECK - 9, -DECK - 7, m.inner, [{ r: [98, 84, 498, 256], rad: 3 }], 3);
    k.mesh('top', [98, 84, 498, 256], -DECK - 8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.inner);
    k.box('far', [270, LOW - 1.6, 306, LOW + 1.4], -3, 0.6, m.shell);
    // The base: a level bar across the front and the back, a short foot at each end of it, and a post up to the far side.
    for (const front of [false, true]) {
      const u = (n: number) => (front ? D - n : n);
      const seg = (a: number, b: number): Pt => [Math.min(u(a), u(b)), Math.max(u(a), u(b))];
      const [b0, b1] = seg(0.6, 15);
      k.box('bottom', [b0, 0, b1, W], 1.2, h - 2, m.shell);
      const [c0, c1] = seg(0.6, 52);
      k.loft('bottom', [[u(0.6), W - 46], [u(66), W - 46], [u(66), W - 0.6], [u(0.6), W - 0.6]], [[u(0.6), W - 46], [u(52), W - 46], [u(52), W - 0.6], [u(0.6), W - 0.6]], 0.6, h - 2, m.shell);
      k.loft('far', [[D - u(1.6), LOW + 1], [D - u(48), LOW + 1], [D - u(48), H - 2], [D - u(1.6), H - 2]], [[D - u(3), LOW + 2.4], [D - u(46.6), LOW + 2.4], [D - u(46.6), H - 3.4], [D - u(3), H - 3.4]], -11, 0, m.shell);
      // Its inner side runs back at a slant.
      both(k, [[u(48), LOW + 1, 0.4], [u(66), LOW + 11, 58], [u(66), H - 2, 58], [u(48), H - 2, 0.4]], m.shell);
      for (const v of [3, W - 25]) k.box('bottom', [c0 + 3, v, c1 - 3, v + 22], h - 2, h, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) glassPanel(k, 'side', [0.4, 0.8, FRONT, FLOOR], -4, 0, [37.5, 33.6, 0.4, 48]);
    // The frame behind the glass: hooks the panel hangs on, riveted corners, a screw at the front.
    const e = -5.4;
    k.plate('side', [k.rx, 1, FRONT - 1, FLOOR - 2], e - 1.2, e, m.inner, [{ r: [39, 34, 525.5, 552], rad: 3 }]);
    for (const [x, v] of [[70, 20], [497, 20], [70, 569.5], [281, 569.5], [494, 569.5]] as Pt[]) {
      k.plate('side', [[x - 9, v - 6], [x + 7, v - 6], [x + 10, v - 2], [x + 10, v + 2], [x + 7, v + 6], [x - 9, v + 6]], e, e + 0.3, m.dark);
      k.box('side', [x - 1, v - 2, x + 10, v + 2], e + 0.3, e + 2, m.inner);
    }
    for (const v of [31, 556]) {
      k.plate('side', [k.rx + 1, v - 18, k.rx + 14, v + 18], e, e + 0.7, m.inner, [], 6);
      for (const q of [-11, 0, 11]) k.disc('side', k.rx + 7.5, v + q, 2.4, e + 0.7, e + 1.6, m.metal, 1.4);
    }
    for (const v of [20, 575]) (k.ring('side', 559, v, 8.4, 0.9, e, m.inner), screw(k, 'side', 559, v, e));
    // The far side: one sheet with two perforated parts, and the hinge's strip at the back.
    const v: Rect = [44, 26, 177, 522];
    const p: Rect = [331.5, 26, 505, 168.6];
    const x = D - FRONT;
    k.plate('far', [x, 1, 543.6, LOW - 1], -2, 0, m.shell, [{ r: v, rad: 1 }, { r: p, rad: 1 }], 0.6);
    for (const r of [v, p]) k.mesh('far', r, -1, ROUND, [], 1);
    k.plate('far', [544.6, 1, D, LOW - 1], -2, 0, m.shell, [], 0.6);
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The cover over the power supply, above the board: its front corner is cut back at a slant and its foot folded in.
    const [x0, x1, x2] = [75, 344.3, 383];
    const [z0, z1] = [107, 72];
    const [y0, y1, y2] = [6, 170.5, 184];
    both(k, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], m.inner);
    both(k, [[x1, y0, z0], [x2, y0, z1], [x2, y1, z1], [x1, y1, z0]], m.inner);
    both(k, [[x0, y1, z0], [x1, y1, z0], [x1, y2, z1 + 4], [x0, y2, z1 + 4]], m.inner);
    both(k, [[x1, y1, z0], [x2, y1, z1], [x2, y2, z1 - 6], [x1, y2, z1 + 4]], m.inner);
    both(k, [[x0, y2, z1 + 4], [x2, y2, z1 - 6], [x2, y2 + 2.5, zt], [x0, y2 + 2.5, zt]], m.inner);
    k.plate('back', [[zt, y0], [z0, y0], [z0, y1], [z1 + 4, y2], [zt, y2 + 2]], k.rx - x0, k.rx - x0 + 1, m.inner);
    k.box('tray', [x2 - 1.2, y0, x2, 187], 0, z1 - zt, m.inner);
    // The slanted bar down the tray's front edge, open towards the board at the top for cables.
    const [c0, c1, c2, rise] = [345, 354, 383, 16];
    const z = (x: number) => zt + ((x - c0) / (c2 - c0)) * rise;
    for (const [a, b, c, d] of [[c0, 187, c1, 216], [c0, 338, c1, 523], [c1, 187, c2, 523]] as Rect[]) both(k, [[a, b, z(a)], [c, b, z(c)], [c, d, z(c)], [a, d, z(a)]], m.inner);
    k.box('tray', [c2 - 1.2, 187, c2, 523], -38, rise, m.inner);
    for (const [a, b] of [[408, 502]] as Pt[]) both(k, [[366, a, z(366) + 0.15], [367.6, a, z(367.6) + 0.15], [367.6, b, z(367.6) + 0.15], [366, b, z(366) + 0.15]], m.dark);
    // Behind the opening at the processor: the lid for the cables, with its drives' screw holes.
    const lid = -zt + 13;
    k.plate('tray', [60, 200, 298, 520], lid, lid + 1.2, k.paint(k.shade(-0.14), { roughness: 0.8 }), [[158.2, 278.6], [158.2, 292.6], [158.2, 305.9], [158.2, 312.9], [233.1, 278.6], [233.1, 292.6], [233.1, 305.9], [233.1, 312.9], [202.3, 305.9], [202.3, 312.9]].map((c): Hole => ({ c: c as Pt, rad: 1.8 })));
    // Beside the tray: the bracket for the side fans, with four rows of slots.
    const c = 463;
    const rows = [-63, -51.7, 50.3, 63].flatMap((q) => [0, 1, 2, 3, 4, 5, 6].map((i) => pill([c + q - 2.3, 34 + i * 70, c + q + 2.3, 94 + i * 70])));
    k.plate('tray', [384, 19, 546, 549], -40, -38.6, m.inner, [{ r: [418, 52.5, 509, 521], rad: 1 }, ...rows]);
    k.box('tray', [546, 19, 547.4, 549], -40, -30, m.inner);
    k.plate('tray', [452, 14, 474, 24], -38.6, -34, m.inner, [], 1.5);
    k.disc('tray', 463, 17, 4, -34, -30, m.metal, 3.6);
    // The bracket for the rear fans, screwed on inside the door, and the bricks under it with the round hole.
    k.mesh('back', REAR, -0.8, { ...BRICK, at: [135, 30] }, REAR_SLOTS, 3);
    k.mesh('back', LOWER, -0.8, BRICK, [{ c: [220, 494], rad: 11 }], 1);
    k.ring('back', 220, 494, 11, 1, 0, m.shell);
    k.plate('back', [197, 459, 244.6, 475], -3.4, -1.8, m.shell, [], 1);
    line(k, 'back', [[109, 15], [252, 15], [252, 324], [109, 324]], 0.2, 0.9);
    for (const u of [160, 205]) thumb(k, 'back', u, 9, 4);
    for (let i = 0; i < 8; i++) k.disc('back', 180, 362 + i * 20.32, 4.6, 0, 6, m.shell, 4.2);
    // The comb of cable guides beside the board, behind the door.
    k.box('back', [49, 190, 53, 420], -30, -2, m.dark);
    for (let i = 0; i < 12; i++) k.box('back', [40, 194 + i * 19.5, 58, 198 + i * 19.5], -14, -2, m.dark);
    // The cable strap under it.
    k.box('back', [30, 488, 58, 498], -8, -5, m.dark);
    k.text('back', 'PHANTEKS', 44, 493, 4.4, -4.8, { color: '#d8dade', weight: 800 });
    // The case's edge round the back, the door in it, and the cable teeth the door leaves free along the climbing floor.
    const out = k.rx - 0.6;
    const y = (u: number) => LOW + (TILT * u) / W;
    k.box('back', [0, 0, W, 2.4], 0, out, m.shell);
    k.box('back', [0, 0, 2, LOW - 1], 0, out, m.shell);
    k.box('back', [W - 6, 0, W - 4.2, FLOOR - 4], 0, out, m.shell);
    const mesh: Rect = [116, 26.5, 256, 500];
    k.plate('back', [[0.6, 2.8], [W - 4.6, 2.8], [W - 4.6, y(W) - 18], [0.6, y(0) - 18]], out - 1.6, out, m.shell, [{ r: mesh, rad: 1 }]);
    k.mesh('back', mesh, out - 0.8, ROUND, [], 1);
    for (let u = 18; u < 244; u += 13.1) k.loft('back', [[u, y(u) - 17.4], [u + 4, y(u + 4) - 17.4], [u + 4, y(u + 4) - 2], [u, y(u) - 2]], [[u, y(u) - 17.4], [u + 4, y(u + 4) - 17.4], [u + 4, y(u + 4) - 5], [u, y(u) - 5]], 2, out - 1, m.shell);
    k.plate('back', [[16, y(16) - 18], [246, y(246) - 18], [246, y(246) - 1], [16, y(16) - 1]], 1, 2, m.dark);
    frame(k, 'back', [8, 172, 48, 522], 1.4, 0, 1, m.shell);
  },
};
