/**
 * ASUS's TUF Gaming GT302 ARGB: a coarse square grille between two plain pillars, four 140 mm fans, and glass or mesh on the
 * main side. Read off ASUS's straight-on pictures of the front (with and without its grille), the back, both open sides and
 * the roof's fan bracket (their motherboard holes set the scale of the tray); sources and guesses in docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the side panels end and the front piece starts. */
const FRONT = 462;
/** The underside of the body, and the top of the power supply cover with where it stops for a front radiator. */
const FLOOR = 498;
const LID = 391;
const LID_END = 384;
/** The pillars' inner edges, from the glass side. */
const PILLARS: Pt = [27.5, 206.5];
/** The front grille: 17 by 43 square holes. */
const GRILLE: Rect = [32, 53.5, 202, 483.5];

const COARSE = (at: Pt): Pattern => ({ k: 'square', p: 10, open: 0.62, at });
const BACK: Pattern = { k: 'square', p: 6.85, open: 0.5, at: [31, 27] };
const FINE: Pattern = { k: 'square', p: 2.65, open: 0.36 };

export const GT302_TRAY: TrayDetails = {
  open: [
    { r: [38.7, 85.5, 207.7, 223.3], rad: 8 },
    { r: [57.2, 23.7, 104.1, 44], rad: 4 },
    { r: [189.1, 23.7, 236.5, 44], rad: 4 },
    // For the plugs of boards that have them on the back.
    { r: [54.6, 59.2, 105.6, 82.5], rad: 4 },
    { r: [129.3, 59.2, 179.8, 82.5], rad: 4 },
    { r: [187, 59.2, 237.5, 82.5], rad: 4 },
    { r: [242.7, 78.4, 269, 219.2], rad: 4 },
    { r: [33.5, 294.2, 180.9, 311.4], rad: 4 },
    { r: [33.5, 349.9, 180.9, 372.2], rad: 4 },
    // Up by the ports, and along the front edge.
    { r: [398, 35, 437, 55.5], rad: 3 },
    { r: [433.5, 125, 446, 163.5], rad: 3 },
    { r: [433.5, 271, 446, 308.4], rad: 3 },
  ],
  cuts: [
    { pts: [[242.7, 236.4], [269, 236.4], [269, 329.6], [242.7, 329.6], [242.7, 311.4], [187, 311.4], [187, 292.2], [242.7, 292.2]] },
    { pts: [[187, 349.9], [249.9, 349.9], [249.9, 359], [263.8, 359], [263.8, 372.2], [187, 372.2]] },
  ],
  tiesU: [[117.2, 54, 18], [183, 54, 18], [117.2, 331.6, 18], [183, 331.6, 18]],
  taps: [[45.3, 272.9], [183, 272.9], [270, 70], [402, 79], [402, 90]],
  holes: [[33.5, 32.5, 1.6]],
  screws: [[60, 385], [173, 385], [287, 385], [400, 385]],
  wells: [[287, 89.5], [287, 228], [287, 359.5]],
};

/** A rectangle given from the back, on either side panel. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

/** The TUF mark: two wings and a point between them, `h` mm tall, each part by its corners; `turn` lays it on its side. */
function mark(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material, turn = false) {
  const parts: Pt[][] = [
    [[-62, -40], [-26, -22], [-26, 36], [-62, 10]],
    [[-20, -14], [-2, -4], [-2, 50], [-20, 38]],
    [[2, -4], [20, -14], [20, 38], [2, 50]],
    [[26, -22], [62, -40], [62, -16], [26, 0]],
    [[26, 6], [62, -10], [62, 10], [26, 28]],
  ];
  for (const p of parts) k.plate(f, p.map(([a, b]): Pt => (turn ? [u + (b * h) / 90, v - (a * h) / 90] : [u + (a * h) / 90, v + (b * h) / 90])), d, d + 0.15, m);
}

export const TUF_GT302: CaseStyle = {
  front1: FRONT,
  paleFilter: 1,
  trayEnd: 452,
  back: {
    slots: 8,
    vent: BACK,
    // Square holes from the roof down past the fan and on beside the slots, stepping round the fan's four screw pockets.
    ventPts: [
      [31, 27], [214.5, 27], [214.5, 60], [201, 60], [201, 112], [221, 112], [221, 164], [201, 164], [201, 217], [221, 217], [221, 385], [161, 385], [161, 217],
      [112, 217], [112, 164], [92, 164], [92, 112], [112, 112], [112, 60], [92, 60], [92, 52], [31, 52],
    ],
    covers: { k: 'square', p: 4.9, open: 0.5 },
    slotW: 104,
    areas: [{ r: [11, 27, 31.5, 385], p: { ...BACK, at: [11, 27] } }],
    cuts: [94.3, 104.2, 209.5, 219.4].flatMap((z) => [64.5, 169.5].map((y): Hole => ({ r: [z - 2.7, y, z + 2.7, y + 42], rad: 1 }))),
    screws: [],
  },
  tray: { bottom: 390 },
  shroud: {
    top: [
      { r: [28, 44, 372, 186], p: { k: 'square', p: 6, open: 0.5 }, rad: 3 },
      { r: [174, 201, 280, 210], rad: 4.5 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const deep = FRONT - D;
    // Two pillars, and the panel between them set back a little.
    for (const [a, b] of [[0, PILLARS[0]], [PILLARS[1], W]] as const) {
      k.plate('front', [a, 0, b, FLOOR], -3, 0, m.shell, [], 0.8);
    }
    k.box('side', [FRONT + 0.7, 0, D - 1, FLOOR], -3, 0, m.shell);
    k.box('far', [1, 0, D - FRONT - 0.7, FLOOR], -3, 0, m.shell);
    k.plate('front', [PILLARS[0] + 0.7, 2, PILLARS[1] - 0.7, FLOOR - 0.5], -4, -2, m.shell, [{ r: GRILLE }], 0.5);
    k.mesh('front', GRILLE, -2.6, COARSE([GRILLE[0], GRILLE[1]]));
    k.mesh('front', GRILLE, -3.6, COARSE([GRILLE[0], GRILLE[1]]));
    // The filter behind the holes.
    k.mesh('front', GRILLE, -6, { k: 'square', p: 1.6, open: 0.55 }, [], 0, o.white ? m.inner : m.dark);
    // The ports in a row above it.
    const y = 33.5;
    ports(k, 'front', 'u', y, [['usb', 65.5], ['usb', 92], ['jack', 154.5], ['c', 171]], -2);
    for (const [u, s] of [[117.5, 12.6], [139.5, 7.2]] as const) {
      k.plate('front', [u - s / 2, y - s / 2, u + s / 2, y + s / 2], -2, -1.7, k.paint(k.shade(-0.4)), [], 0.6);
      k.plate('front', [u - s / 2 + 0.6, y - s / 2 + 0.6, u + s / 2 - 0.6, y + s / 2 - 0.6], -1.7, -1.1, m.shell, [], 0.4);
    }
    k.ring('front', 117.5, y + 0.2, 2.3, 0.35, -1.05, m.logo);
    k.box('front', [117.2, y - 3.2, 117.8, y - 0.4], -1.1, -0.8, m.logo);
    for (const [s, u] of [['3.0', 65.5], ['3.0', 92], ['TYPE C', 170.5]] as const) k.text('front', s, u, 42, 2.4, -1.9, { weight: 700, color: k.shade(1.1) });
    // The name up the far pillar, with the mark under it.
    k.text('front', 'TUF GAMING', 220.5, 398, 10.5, 0.1, { weight: 800, spacing: 0, turn: Math.PI / 2, color: k.shade(-0.3) });
    mark(k, 'front', 220.5, 460.5, 13.5, 0, k.paint(k.shade(-0.3)), true);
    // The steel front the fans hang behind.
    const at: Pt[] = [];
    for (const c of [124.5, 264.5, 404.5]) at.push([117.5, c]);
    k.plate('front', [2, 3, W - 2, FLOOR - 3], deep - 9, deep - 7.8, m.inner, at.map(([c, v]): Hole => ({ c: [c, v], rad: 66.5 })));
    for (const [c, v] of at) for (const s of [-62.25, 62.25]) for (const t of [-62.25, 62.25]) k.disc('front', c + s, v + t, 3, deep - 7.8, deep - 6.4, m.dark, 2.4);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    for (const [u, v] of [[206, 33], [206, 204], [206, 367], [197, 393], [31, 413], [31, 477]] as Pt[]) screw(k, 'front', u, v, deep - 7.8);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    // One lid from the back to the front, with the same coarse holes over a fine filter.
    const r: Rect = [18, 22.5, 458, 212.5];
    k.plate('top', [0, 0, FRONT, W], -2, 0, m.shell, [{ r }], 1);
    k.mesh('top', r, -0.4, COARSE([r[0], r[1]]));
    k.mesh('top', r, -1.4, COARSE([r[0], r[1]]));
    k.mesh('top', r, -3, { k: 'square', p: 1.6, open: 0.55 }, [], 0, o.white ? m.inner : m.dark);
    k.plate('top', [FRONT + 0.7, 0, D - 0.5, W], -2, 0, m.shell, [], 0.6);
  },
  bottom(k) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    const f: Rect = [34, 44, 186, 192];
    k.plate('bottom', [0, 0, FRONT, W], d - 1.5, d, m.shell, [{ r: f, rad: 2 }], 1);
    k.box('bottom', [FRONT + 0.7, PILLARS[0], k.D - 4, PILLARS[1]], d - 2, d - 0.5, m.shell);
    k.mesh('bottom', f, d - 0.7, { k: 'square', p: 6, open: 0.5 }, [], 2);
    // The filter slides out at the back by its tab.
    k.plate('bottom', [8, 38, 196, 198], d, d + 2.4, m.dark, [{ r: f, rad: 3 }], 3);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    k.taper('bottom', [0, 88, 9, 147], [0, 96, 9, 139], d, d + 6, m.dark);
    // Long feet along both sides, running up to the front's and the back's edges.
    const tall = k.H - FLOOR;
    for (const [x0, x1, a, b] of [[0.5, 102, 1.5, 84], [382.5, 484.5, 403, 483.5]] as const) for (const [z0, z1, s, t] of [[1, 33, 2, 27], [W - 33, W - 1, W - 27, W - 2]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [a, s, b, t], d, d + tall - 1.5, m.shell);
      k.box('bottom', [a + 3, s + 3, b - 3, t - 3], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      if (f === 'side' && o.side === 'glass') {
        glassPanel(k, f, [0, 1.5, FRONT, FLOOR], -4, 0, [19.7, 23.5, 19.2, 24], 1, k.paint(o.white ? '#dfe5e6' : '#08090b', { roughness: 0.3 }));
        // A small label printed inside the glass's front lower corner.
        const ink = k.paint(o.white ? '#8b8f94' : '#c9ccd1');
        k.text('side', 'TUF GAMING CASE', 415, 465.5, 2.7, 0.1, { weight: 800, color: o.white ? '#8b8f94' : '#c9ccd1' });
        for (const [y0, y1] of [[460, 462], [469, 471]] as const) for (let i = 0; i < 9; i++) bar(k, 'side', [413 + i * 2.8, y1], [415 + i * 2.8, y0], 1.1, 0, 0.1, ink);
        continue;
      }
      const r: Rect = [19, 21, 442, 477];
      k.plate(f, on(k, f, [0, 1.5, FRONT, FLOOR]), -1.6, 0, m.shell, [{ r: on(k, f, r) }], 1);
      k.mesh(f, on(k, f, r), -0.8, FINE);
    }
    // The panels' finger grips at the top of the back.
    for (const s of [1, -1]) {
      const u = (z: number) => (s > 0 ? z : k.W - z);
      k.plate('back', ([[0.5, 29], [4, 29], [12, 37], [12, 57], [4, 65], [0.5, 65]] as Pt[]).map(([a, b]): Pt => [u(a), b]), 0, 1.4, m.shell);
      k.plate('back', ([[2, 34], [4, 34], [9.5, 39], [9.5, 55], [4, 60], [2, 60]] as Pt[]).map(([a, b]): Pt => [u(a), b]), 1.4, 1.5, k.paint(k.shade(-0.35)));
    }
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The frame behind each side panel: brackets in its corners, clips and sockets along the top rail.
    const hole: Rect = [17, 23, 444.5, 485];
    sideFrame(k, FRONT - 1, hole, 2, 3);
    k.plate('far', on(k, 'far', [3, 3, FRONT - 1, FLOOR - 1]), -6, -4.6, m.inner, [{ r: on(k, 'far', hole), rad: 2 }]);
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x : D - x);
      for (const [x, y] of [[10, 18], [452.5, 18], [10, 487.5], [452.5, 487.5]] as Pt[]) {
        k.plate(f, [u(x) - 4, y - 8, u(x) + 4, y + 8], -4.55, -4.5, k.paint(k.shade(-0.3, m.inner)), [], 4);
        for (const s of [-4, 4]) k.disc(f, u(x), y + s, 2.2, -4.5, -4.42, m.metal);
      }
      for (const x of [69, 390]) {
        k.plate(f, [u(x) - 12, 10.5, u(x) + 12, 18], -4.55, -4.5, m.dark, [], 1);
        for (const s of [-9.5, 0, 9.5]) k.box(f, [u(x) + s - 2.6, 10.5, u(x) + s + 2.6, 18], -4.5, -4.42, m.inner);
      }
      for (const x of [89.5, 371]) k.disc(f, u(x), 14.2, 3.2, -4.55, -4.45, m.dark);
    }
    // Three screws on the far side's rear post, each with a clamp for what stands behind the tray.
    for (const y of [117.5, 238.5, 359.5]) {
      screw(k, 'far', D - 7.5, y, -4.6, 3.2);
      k.box('tray', [18, y - 9, 43, y + 5], -14, -12.6, m.inner);
    }
    // The roof's fan bracket lifts out in one piece: open but for tabs with a slot for 140 mm and one for 120 mm fans.
    const [x0, z0] = [15, 53];
    const [w, h] = [430, 183];
    const tab = (v: (n: number) => number): Pt[] => [[9, v(46)], [46, v(46)], [66, v(24)], [120, v(24)], [140, v(43)], [165, v(43)], [185, v(24)], [240, v(24)], [260, v(43)], [286, v(43)], [306, v(24)], [364, v(24)], [384, v(46)], [421, v(46)]];
    const hoop = [...tab((n) => n), ...tab((n) => h - n + 4).reverse()].map(([a, b]): Pt => [x0 + a, z0 + b]);
    const slots: Hole[] = [];
    for (const [v, list] of [[31, [[11, 54], [133, 173], [255, 295], [376, 419]]], [41, [[38, 48], [141, 164], [262, 285], [382, 392]]]] as [number, Pt[]][]) {
      for (const [a, b] of list) for (const q of [v, h - v + 4]) if (v === 31 || a > 60 && a < 300) slots.push({ r: [x0 + a, z0 + q - 2, x0 + b, z0 + q + 2], rad: 2 });
    }
    k.plate('top', [x0, z0, x0 + w, Math.min(z0 + h, W - 6)], -24.6, -23.4, m.inner, [{ pts: hoop }, ...slots], 3);
    k.plate('top', [3, 4, FRONT - 3, z0 - 0.5], -23.2, -22, m.inner);
    for (const a of [x0 + 30, x0 + 205, x0 + 380]) k.box('top', [a, z0 - 4, a + 22, z0 + 4], -22, -21.2, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // The power supply cover's side runs on to the front, past the gap a radiator goes down in; its panel is pressed with the mark.
    k.box('side', [LID_END - 1, LID, 450, FLOOR - 2], -6.2, -5, m.shell);
    // A rimmed slot in its top for the card's cables.
    k.plate('top', [171, 198, 283, 213], -LID, 2.2 - LID, o.white ? m.shell : m.rubber, [{ r: [174, 201, 280, 210], rad: 4.5 }], 7);
    const ink = k.paint(k.shade(-0.3, m.inner));
    line(k, 'side', [[47, 407], [111, 407], [115, 412], [170, 412], [175, 407], [232, 407], [254, 429], [254, 475], [65, 475], [47, 457]], -4.9, 1);
    line(k, 'side', [[78, 429], [67, 440], [78, 451]], -4.9, 1.6, false);
    line(k, 'side', [[84, 437], [88, 440], [84, 443]], -4.9, 0.8);
    mark(k, 'side', 144.5, 433.5, 16, -4.9, ink);
    k.text('side', 'TUF GAMING', 144.5, 453.5, 6.2, -4.8, { weight: 800, spacing: 0.05, color: k.shade(-0.3, m.inner) });
    // Beside the board: a deep cover over the cables, a shallower one under it, and a plate with slanted stripes.
    k.box('tray', [306, 69.5, 342, 218], 0, 26, m.inner);
    k.box('tray', [306, 218, 339, 389], 0, 14, m.inner);
    k.box('tray', [342, 63, 395, 389], 0, 5, m.inner);
    const stripe = k.paint(o.white ? k.shade(-0.2, m.inner) : '#101113');
    for (let y = 100; y < 400; y += 27) {
      const cut = (v: number) => Math.min(387, Math.max(66, v));
      k.plate('tray', [[347, cut(y)], [392, cut(y - 45)], [392, cut(y - 33)], [347, cut(y + 12)]], 5, 5.15, stripe);
    }
    // Behind the tray: the plate for two drives and its thumbscrew, the wells of the covers, and the straps with their guides.
    k.plate('tray', [360, 254.5, 431, 371], -8, -6.8, m.inner, [[365, 268], [425.6, 268], [365, 345], [425.6, 345]].map(([a, b]): Hole => ({ c: [a!, b!], rad: 1.8 })), 1);
    k.disc('tray', 395.5, 367, 4.5, -12, -8, m.metal);
    for (const r of [[303, 103, 351, 212], [307, 247, 351, 343]] as Rect[]) {
      k.plate('tray', r, -1.9, -1.7, k.paint(k.shade(-0.4, m.inner)), [], 4);
      line(k, 'tray', box(r), -2.1, 1.2);
    }
    const strap = o.white ? k.paint('#d4d5d4', { roughness: 0.9 }) : m.rubber;
    for (const y of [86, 230, 361]) {
      k.box('tray', [325, y - 16, 351, y + 17], -20, -2.2, m.inner);
      k.plate('tray', [270, y - 6.5, 334, y + 6.5], -22, -20.4, strap, [], 1.5);
    }
    k.box('tray', [16, 388.8, 452, 390], -20, 0, m.inner);
    // The drive cage: two walls and three shelves in the cover's front.
    for (const x of [272, 387]) k.plate('far', on(k, 'far', [x, 401, x + 1.2, 489]), -140, -26, m.inner, [{ r: on(k, 'far', [x, 401, x + 1.2, 489]).map((v, i) => v + [0.5, 30, -0.5, -30][i]!) as Rect }]);
    for (const y of [402, 427, 465, 487]) k.plate('top', [273, 28, 387, 138], -y - 1.2, -y, m.inner, [{ r: [292, 50, 325, 116], rad: 2 }, { r: [336, 50, 369, 116], rad: 2 }]);
    // The back: a pocket round each pair of the fan's slots, the folds and the screws.
    for (const z of [88, 203]) for (const y of [61.5, 166.5]) line(k, 'back', box([z, y, z + 22, y + 48]), 0, 0.9);
    line(k, 'back', box([35, 405, 203, 494]), 0, 1.2);
    line(k, 'back', [[6, 18], [W - 6, 18]], 0, 0.9, false);
    for (const [z, y] of [[21, 84], [21, 233], [21, 382.5], [86.5, 59.5], [86.5, 216], [151.5, 220.5], [151.5, 303], [151.5, 384.5], [62, 394], [172, 394], [208, 404.5], [208, 484]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
    for (const z of [36.5, 197]) thumb(k, 'back', z, 10.5, 7.5);
  },
};
