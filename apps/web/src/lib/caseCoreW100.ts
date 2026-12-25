/**
 * Thermaltake's Core W100: a super tower on casters that comes as a flat pack, with ten 5.25 inch bays up the front, doors
 * on both sides and a deep space behind the wall for radiators. Read off the line drawings in the manual, whose angles were
 * solved from the board's screw points, and off Thermaltake's straight-on pictures of all six sides; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { frame, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const [D, W, FLOOR] = [678, 310, 617];
/** Where the doors end and the front's box starts; how thick the lid is; how thick a door is. */
const [SEAM, LID, DOOR] = [663, 14, 7];
/** The motherboard wall [from the far side], its upper edge and its front edge. */
const [WALL, RIM, END] = [85, 150, 640];
/** The drive rack's two posts [from the back], and the frames screwed to them: top, bottom, how many trays. */
const POSTS: Pt[] = [[307, 323], [469, 485]];
const CAGES: [number, number][] = [[194, 270], [352, 429], [508, 585]];
const DEEP = 152;
const HEX: Pattern = { k: 'hex', p: 8.8, open: 0.74 };
const NET: Pattern = { k: 'square', p: 7, open: 0.52 };
const FINE: Pattern = { k: 'square', p: 1.7, open: 0.5 };

const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
const oval = (x: number, y: number, w: number, h: number): Rect => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
/** The rubber cable openings in the wall. */
const OVALS: Rect[] = [
  ...([[290.8, 254.8], [365.5, 254.8], [290.8, 387.2], [454.7, 389.4], [365.5, 474.5], [215.8, 519.9]] as Pt[]).map(([x, y]) => oval(x, y, 32, 77)),
  ...([[215, 592.5], [472.9, 592.5]] as Pt[]).map(([x, y]) => oval(x, y, 77, 30)),
];
/** Tabs cut out of the wall that carry the drive cages on its other side: left edge, top, bottom. */
const TABS: [number, number, number][] = [
  [322.3, 252.5, 287.3], [424.8, 252.5, 287.3], [472.9, 252.5, 287.3], [22.7, 452.2, 487], [124.5, 452.2, 487], [172.6, 452.2, 475.3],
  [275, 452.2, 487], [322.3, 452.2, 475.3], [424.8, 452.2, 487], [472.9, 452.2, 487],
];

export const CORE_W100_TRAY: TrayDetails = {
  open: [{ r: [49.4, 172.7, 249.8, 307], rad: 11 }, ...OVALS.map((r) => ({ r, rad: 14.9, rim: 7.6, slit: 'cross' as const }))],
  cuts: [
    ...TABS.map(([x, a, b]): Hole => ({ r: [x, a, x + 13.9, b], rad: 1 })),
    ...([[379.6, 194.3], [529.4, 194.3], [326, 306.2], [433.2, 306.2], [476.5, 306.2], [79.3, 414], [229.5, 414], [379.6, 414], [529.4, 414], [26.1, 526], [132.9, 526], [176.2, 526], [283.1, 526], [326, 526], [433.2, 526], [476.5, 526]] as Pt[]).map(([x, y]): Hole => ({ r: [x - 5.6, y - 2.6, x + 5.6, y + 2.6], rad: 0.6 })),
  ],
  holes: ([[326, 335], [433.2, 335], [476.5, 335], [79.3, 379.2], [229.5, 379.2], [379.6, 379.2], [529.4, 379.2], [42.4, 511.2], [157.4, 511.2], [247.6, 511.2], [26.1, 554.7], [132.9, 554.7], [176.2, 554.7], [283.1, 554.7], [326, 554.7], [433.2, 554.7], [476.5, 554.7]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 1.9]),
  taps: at([167.6, 239.8, 324.9], [441.6, 482.1]),
  tiesU: [[110.8, 600.9, 18], [310.8, 600.9, 18]],
};

/** A twin-wheel caster [middle from the back, from the far side], its brake `s` towards the front (1) or the back (-1). */
function caster(k: CaseKit, x: number, z: number, s: number) {
  const { m } = k;
  const d = FLOOR - k.floor;
  const y = k.H - 27;
  k.disc('bottom', x + s * 17, z, 13, d, d + 5, m.dark);
  k.disc('bottom', x + s * 17, z, 6, d + 5, d + 14, m.metal);
  k.box('side', s > 0 ? [x - 6, y - 24, x + 30, y - 12] : [x - 30, y - 24, x + 6, y - 12], z - 6 - W, z + 6 - W, m.dark);
  for (const q of [-1, 1]) {
    k.disc('side', x, y, 27, z + q * 14 - 7 - W, z + q * 14 + 7 - W, m.rubber, 25.6);
    const cap = q > 0 ? [z + 21 - W, z + 21.8 - W] as const : [z - 21.8 - W, z - 21 - W] as const;
    k.disc('side', x, y, 23.6, cap[0], cap[1], m.dark);
  }
  // The hood over the wheels, and the brake's pedal.
  k.plate('side', [[x - 24, y - 15], [x - 13, y - 26], [x + 13, y - 26], [x + 24, y - 15], [x + 21, y - 13], [x + 12, y - 23], [x - 12, y - 23], [x - 21, y - 13]].map(([a, b]) => [a!, b! - 3]), z - 21 - W, z + 21 - W, m.trim);
  k.box('side', s > 0 ? [x + 22, y - 9, x + 38, y - 4] : [x - 38, y - 9, x - 22, y - 4], z - 9 - W, z + 9 - W, m.trim);
}

/** One tray's front in the rack [its middle down], `d` below the glass side: a grip with a latch, between two ribs. */
function driveTray(k: CaseKit, y: number, d: number) {
  const { m } = k;
  const tone = k.paint('#303135', { roughness: 0.75 });
  k.box('side', [336, y - 9.4, 458, y + 9.4], d - 6, d, tone);
  for (const s of [-1, 1]) {
    const rib: Pt[] = [[336, 9.4], [336, 14], [341, 16.4], [351, 16.4], [364, 13.4], [430, 13.4], [443, 16.4], [453, 16.4], [458, 14], [458, 9.4]];
    k.plate('side', rib.map(([a, b]) => [a, y + s * b] as Pt), d - 7, d - 1, m.dark);
  }
  for (const [a, b] of [[337.6, 356], [358.4, 363]] as Pt[]) k.plate('side', [[a, y - 7], [b, y - 7], [b + 6.4, y], [b, y + 7], [a, y + 7], [a + (a > 350 ? 6.4 : 0), y]], d, d + 0.5, m.dark);
  const ink = k.paint('#18191b');
  doubleT(k, 'side', 382, y, 7, d + 0.05, ink);
  k.text('side', 'Thermaltake', 408, y, 6, d + 0.05, { weight: 600, spacing: 0, color: '#18191b' });
}

/** A run of square holes 5 mm wide, 7 mm apart; `skip` leaves some out by column and row. */
const squares = (r: Rect, skip: (i: number, j: number, rows: number) => boolean): Hole[] => {
  const [n, rows] = [Math.floor((r[2] - r[0] + 2) / 7), Math.floor((r[3] - r[1] + 2) / 7)];
  return Array.from({ length: n * rows }, (_, q) => [q % n, Math.floor(q / n)] as Pt)
    .filter(([i, j]) => !skip(i, j, rows))
    .map(([i, j]) => ({ r: [r[0] + i * 7, r[1] + j * 7, r[0] + i * 7 + 4.8, r[1] + j * 7 + 4.8] }));
};
/** How many holes are left out at the start of each row, for the ragged edge of the bays' covers. */
const RAGGED = [0, 3, 2, 3, 1, 3, 0, 2, 3, 2, 1, 3];

export const CORE_W100: CaseStyle = {
  front1: SEAM,
  trayEnd: END,
  rubber: 'black',
  back: {
    slots: 10,
    slotW: 104,
    covers: { k: 'square', p: 8.6, open: 0.5 },
    vent: HEX,
    ventPts: [[176, 154], [268, 154], [268, 166], [284, 180], [284, 258], [276, 274], [264, 287], [180, 287], [180, 274], [160, 262], [160, 180], [176, 166]],
    ventScrews: [...at([169.3, 274.3], [168.2, 273.2]), ...at([159.4, 284.2], [158.4, 283])],
    outline: [[DOOR, LID], [W - DOOR, LID], [W - DOOR, FLOOR - 1], [DOOR, FLOOR - 1]],
    cuts: [{ r: oval(220.5, 85.5, 75, 30), rad: 14.9 }],
    screws: [],
  },
  tray: { outline: [[14, RIM], [END, RIM], [END, FLOOR - 3], [14, FLOOR - 3]] },
  front(k, _L, o) {
    const { m } = k;
    const bays: Rect = [51.6, 56.6, 202.6, 577.4];
    const strip = (a: number, b: number) => squares([244, a, 270, b], (i, j, rows) => (i === 1 || i === 2) && (j === 0 || j === rows - 1) || (i === 2 && j === 1));
    k.plate('front', [0, LID, W, FLOOR], -2, 0, m.shell, [{ r: bays }, ...strip(57, 282), ...strip(352.6, 576)], 0.6);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [SEAM + 0.4, LID, D - 2, FLOOR] : [2, LID, D - SEAM - 0.4, FLOOR], -2, 0, m.shell);
    k.box('front', [0, FLOOR - 1.4, W, FLOOR], SEAM - D, -2, m.shell);
    // The lit strip behind the narrow column: bright in the middle, dark at its ends.
    k.box('front', [240, 52, 274, 582], -8, -7, m.dark);
    k.box('front', [250, 150, 264, 480], -7, -5.6, o.light());
    // The ports' panel, then covers for one, two, two, three and three bays.
    const d = 0.45;
    k.plate('front', [bays[0] + 0.6, bays[1] + 0.6, bays[2] - 0.6, 99], -2, 0.4, m.shell, [], 0.6);
    ports(k, 'front', 'u', 78.6, [['led', 78], ['jack', 90.8], ['jack', 105], ['usb3', 119.4], ['usb3', 133.6], ['usb3', 147.4], ['usb3', 161.4]], d, true);
    k.disc('front', 63.8, 78.6, 3.8, 0.4, 0.7, m.dark);
    k.disc('front', 63.8, 78.6, 3.1, 0.7, 1.2, m.trim);
    k.disc('front', 183.7, 78.6, 10.8, 0.4, 0.8, m.dark);
    k.disc('front', 183.7, 78.6, 9.8, 0.8, 1.8, m.trim, 9.2);
    k.ring('front', 183.7, 78.6, 7, 0.4, 1.85, m.metal);
    for (const [a, b, first] of [[100.4, 143, 0], [144.2, 230, 1], [231.2, 316.6, 0], [317.8, 446.6, 1], [447.8, 576.8, 0]] as [number, number, number][]) {
      k.plate('front', [bays[0] + 0.6, a, bays[2] - 0.6, b], -2, 0.4, m.shell, squares([57, a + 4.6, 199.6, b - 3], (i, j, rows) => i < (j === 0 || j === rows - 1 ? 0 : RAGGED[(j + first) % 12]!)), 0.6);
      k.mesh('front', [bays[0] + 2, a + 2, bays[2] - 2, b - 2], -4, FINE, [], 0, m.dark);
    }
    // The maker's badge.
    k.plate('front', [228, 288, 284.6, 345], 0, 1.6, m.dark, [], 4);
    frame(k, 'front', [230, 290, 282.6, 343], 1, 1.6, 2, m.trim);
    const ink = k.paint('#c9ccd1', { roughness: 0.35 });
    doubleT(k, 'front', 256.3, 311, 26, 1.65, ink);
    k.text('front', 'thermaltake', 256.3, 334, 6.6, 1.65, { weight: 600, spacing: 0, color: '#c9ccd1' });
    // The steel wall behind it: one opening for every bay, tapped down both sides, and the slots round it.
    const e = SEAM - D;
    const wall: Rect = [47, 41, 217, 588];
    k.plate('front', [DOOR, LID + 1, W - DOOR, FLOOR - 1], e - 1.6, e - 0.4, m.inner, [
      { r: wall, rad: 7 }, { r: [231, 560, 246, 590], rad: 6 }, ...[164, 440].map((v): Hole => ({ r: [250, v, 270, v + 13] })),
    ]);
    for (const u of [51, 205]) k.plate('front', [u - 0.6, 50, u + 0.6, 578], e - 36, e - 1.6, m.inner);
    for (const [u, w] of [[51, 47], [205, 217]] as Pt[]) {
      k.plate('front', [Math.min(u, w), 48, Math.max(u, w), 580], e - 4, e - 2.8, m.inner, Array.from({ length: 24 }, (_, i): Hole => ({ c: [(u + w) / 2, 60 + Math.floor(i / 2) * 43 + (i % 2) * 26], rad: 1.5 })));
    }
    for (const q of k.rails) if (q.zone.startsWith('front')) q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // The lid: a flat cover with one long drilled field.
    const r: Rect = [57, 78, 621, 216];
    k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r }], 0.6);
    k.mesh('top', r, -1, NET);
    k.mesh('top', r, -4, FINE, [], 0, m.dark);
    for (const [f, L] of [['side', D], ['far', D], ['front', W], ['back', W]] as const) k.box(f, [0, 1, L, LID - 0.6], -2, 0, m.shell);
    // The steel roof under it: a wide opening, and the bracket that lifts out with slots for 120, 140 and 200 mm fans.
    k.plate('top', [2, DOOR, SEAM - 2, W - DOOR], -LID - 1.2, -LID, m.inner, [{ r: [20, 57, 640, 237], rad: 8 }]);
    k.plate('top', [18, 55, 642, 239], -LID - 2.6, -LID - 1.4, m.inner, [
      ...[0, 1, 2, 3].map((i): Hole => ({ pts: [[62, -38], [76, -56], [174, -56], [188, -38], [188, 38], [174, 56], [76, 56], [62, 38]].map(([x, v]) => [x! - 10.6 + i * 139.6, 147 + v!]) })),
      ...[-75, -62.4, 62.4, 75].flatMap((v) => Array.from({ length: 9 }, (_, i): Hole => ({ r: [44 + i * 64, 147 + v - 2.4, 98 + i * 64, 147 + v + 2.4] }))),
      ...[25, 616].map((x): Hole => ({ r: [x, 112, x + 17, 182], rad: 5 })),
    ], 3);
    for (const q of k.rails) if (q.zone.startsWith('top')) q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const xs = [116.4, 259, 402, 546];
    k.plate('bottom', [1, DOOR, SEAM - 1, W - DOOR], d - 1.6, d, m.shell, xs.map((x) => ({ c: [x, 174] as Pt, rad: 65.6 })));
    for (const x of xs) {
      const c = Array.from({ length: 28 }, (_, i): Pt => [x + 65.6 * Math.cos((i * Math.PI) / 14), 174 + 65.6 * Math.sin((i * Math.PI) / 14)]);
      k.mesh('bottom', c, d - 0.8, { k: 'hex', p: 9.4, open: 0.74 });
      for (const [a, b] of at([-53, 53], [-53, 53])) k.disc('bottom', x + a, 174 + b, 2.6, d, d + 0.1, m.dark);
      for (const [a, b] of at([-63.4, 63.4], [-63.4, 63.4])) k.disc('bottom', x + a, 174 + b, 3.4, d, d + 1, m.metal, 2.8);
    }
    for (const [x, z] of [...at([151, 240, 330, 419, 508.4], [40, 272.6]), [330, 20.4], [330, 292], [30.4, 81], [230, 81], [430, 81], [630, 81], [5, 156], [655, 156], [6, 285], [6, 27], [653, 285], [653, 27]] as Pt[]) k.disc('bottom', x, z, 3, d, d + 1, m.metal, 2.5);
    k.text('bottom', 'MADE IN CHINA', 320, 81, 7, d + 0.05, { weight: 500, color: k.shade(-0.3), turn: Math.PI });
    for (const z of [46, 264]) (caster(k, 48, z, -1), caster(k, 614, z, 1));
  },
  sides(k, _L, o) {
    const { m } = k;
    const top = LID + 1;
    // The door on the glass side: steel round a clear window held by screws, with a sprung handle.
    if (!o.open) {
      const w: Rect = [54.4, 86.6, 588.4, 546];
      k.plate('side', [1, top, SEAM - 0.4, FLOOR - 1], -1.6, 0, m.shell, [{ r: w, rad: 5 }], 1);
      k.plate('side', [w[0] - 26, w[1] - 20, w[2] + 20, w[3] + 20], -4.8, -1.8, m.glass, [], 4);
      for (const x of [74, 199, 322, 446]) for (const y of [77.4, 557.4]) k.disc('side', x, y, 3, 0, 0.5, m.shell, 2.4);
      for (const x of [44.4, 598]) for (const y of [131, 255, 377, 503]) k.disc('side', x, y, 3, 0, 0.5, m.shell, 2.4);
    }
    // The door on the far side: steel, with two drilled fields over the side fans.
    const r: Rect[] = [[74, 113, 638, 249], [74, 385, 638, 520]];
    k.plate('far', [D - SEAM + 0.4, top, D - 1, FLOOR - 1], -1.6, 0, m.shell, r.map((q) => ({ r: q })), 1);
    for (const q of r) (k.mesh('far', q, -0.8, NET), k.mesh('far', q, -3, FINE, [], 0, m.dark));
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      if (f === 'far' || !o.open) {
        k.plate(f, g([610, 268, 652, 362]), 0, 2.6, m.dark, [], 4);
        k.plate(f, g([612, 270, 648, 360]), 2.6, 4.8, m.trim, [], 3);
      }
      // The frame behind a door: one opening nearly to the roof and the floor, its corners cut off round.
      const e = -DOOR;
      const [a, b, c, h, q] = [15, 32, 643, 569, 32];
      const arc: Pt[] = [[q, 0], [q * 0.5, q * 0.13], [q * 0.13, q * 0.5], [0, q]];
      const hole: Pt[] = [...arc.map(([p, v]): Pt => [a + p, b + v]).reverse(), ...arc.map(([p, v]): Pt => [c - p, b + v]), ...arc.map(([p, v]): Pt => [c - p, h - v]).reverse(), ...arc.map(([p, v]): Pt => [a + p, h - v])];
      k.plate(f, g([1, top, SEAM - 1, FLOOR - 1]), e - 1.2, e, m.inner, [{ pts: hole.map(([p, v]): Pt => [x(p), v]) }]);
      // The far door never comes off here, so its side is left without screws.
      if (f === 'far') continue;
      for (const p of [7, 653]) for (const v of [27.6, 54.6, 571, 598]) screw(k, f, x(p), v, e);
      for (const [p, v] of [...at([284, 366], [25, 604]), ...at([7, 637], [36, 592]), [326, 20.8], [326, 608]] as Pt[]) k.disc(f, x(p), v, 1.9, e, e + 0.1, m.dark);
      for (const v of [109, 382]) k.disc(f, x(654), v, 3.4, e, e + 3, m.metal, 2.8);
      for (const v of [134, 224, 407, 495]) k.box(f, g([654.6, v - 4, 657, v + 4]), e, e + 0.1, m.dark);
    }
    // The hinges: a pin through two knuckles at each corner of the back.
    for (const s of [0, 1]) for (const [y, t] of [[16, 1], [571, -1]] as Pt[]) {
      if (s && o.open) continue;
      const z = (a: number, b: number): Pt => (s ? [W - b, W - a] : [a, b]);
      const [a, b] = z(1, 11);
      const [c, e] = z(11, 23);
      k.box('back', [a, y, b, y + 38], 0, 1.8, m.trim);
      k.box('back', [c, y + (t > 0 ? 0 : 8), e, y + (t > 0 ? 30 : 38)], 0, 1.8, m.trim);
      const [p, q] = z(9.4, 13.4);
      k.box('back', [p, y, q, y + 38], 1.8, 6.4, m.trim);
      k.disc('back', (p + q) / 2, t > 0 ? y + 43 : y - 5, 3, 1.8, 7, m.metal);
      screw(k, 'back', s ? W - 5 : 5, y + 19, 1.8);
      screw(k, 'back', s ? W - 18.4 : 18.4, y + (t > 0 ? 12 : 27), 1.8);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The drive rack near the glass: two posts from floor to roof, and three frames of two trays.
    const d = -13;
    for (const [a, b] of POSTS) {
      k.plate('side', [a, 33, b, FLOOR - 4], d - 7, d - 5.8, m.inner, at([(a + b) / 2], [110, 121, 278, 290, 341, 440, 452, 498]).map((c): Hole => ({ c, rad: 2.2 })));
      k.box('side', [a, 33, a + 1.2, FLOOR - 4], d - 20, d - 7, m.inner);
      for (const y of [40, 604]) screw(k, 'side', (a + b) / 2, y, d - 5.8);
    }
    CAGES.forEach(([y0, y1], i) => {
      // A long card reaches through where the middle frame is, and a radiator on the floor takes the lowest one's place.
      if ((i === 1 && (o.card ?? 0) > 295) || (i === 2 && (o.rad === 'bottom' || o.fans('bottom')))) return;
      for (const [a, b] of [[309, 334], [460, 483]] as Pt[]) k.plate('side', [a, y0, b, y1], d - 5.8, d - 4.6, m.inner, [], 1);
      for (const x of [315, 477]) for (const y of [y0 + 5, y1 - 5]) screw(k, 'side', x, y, d - 4.6);
      for (const x of [332.6, 460]) k.box('side', [x, y0, x + 1.2, y1], d - DEEP, d - 5.8, m.inner);
      k.plate('top', [333, W + d - DEEP, 461, W + d - 6], -y0 - 1.2, -y0, m.inner, [{ r: [360, 180, 434, 262], rad: 6 }]);
      for (const y of [y0 + 17, y1 - 17]) {
        driveTray(k, y, d);
        for (const x of [336, 455]) k.box('side', [x, y + 4, x + 3, y + 14], d - DEEP + 6, d - 7, m.dark);
        k.plate('top', [339, W + d - DEEP + 6, 455, W + d - 7], -y - 14, -y - 11, m.dark, [0, 1, 2].map((n): Hole => ({ r: [347 + n * 36, 160, 375 + n * 36, 276], rad: 3 })));
      }
    });
    // The wall: its folded upper edge, a channel pressed in it, the bent tabs, and lettering for the boards' holes.
    k.box('tray', [14, RIM - 0.6, END, RIM + 0.6], -9, 0, m.inner);
    line(k, 'tray', [[END - 70, 219], [410, 219], [402, 222], [399.4, 230], [399.4, 535], [260.4, 535], [256.4, 541], [260.4, 547.6], [570, 547.6], [577, 541], [577, 226]], 0, 1);
    line(k, 'tray', box([411, 229, 566, 535]), 0, 1);
    for (const [x, a, b] of TABS) (k.box('tray', [x + 0.4, a + 1, x + 1.6, b - 1], -13, 0, m.inner), k.box('tray', [x + 1.6, a + 1, x + 8, b - 1], -13, -11.8, m.inner));
    for (const [t, x, y] of [['A/E/M', 178, 157.6], ['A/E', 250, 157.6], ['I/A/E/M', 26, 325], ['A/M', 178, 371], ['A', 178, 450], ['XL', 178, 491]] as [string, number, number][]) k.text('tray', t, x, y, 2.6, 0.05, { weight: 500, color: k.shade(-0.3) });
    for (const [i, t] of ['Standoffs', 'A: ATX', 'E: E-ATX', 'M: micro-ATX', 'I: Mini-ITX', 'XL: XL-ATX'].entries()) k.text('tray', t, 104, 336 + i * 5, 2.8, 0.05, { weight: 500, color: k.shade(-0.3) });
    // Behind the wall: a bracket for each row of side fans, with slots for 120, 140 and 200 mm ones.
    for (const y of [181, 452]) {
      const far = (v: number) => D - v;
      k.plate('far', [far(630), y - 90, far(26), y + 90], -DOOR - 3.6, -DOOR - 2.4, m.inner, [
        ...[0, 1, 2, 3].map((i): Hole => ({ pts: [[62, -38], [76, -56], [174, -56], [188, -38], [188, 38], [174, 56], [76, 56], [62, 38]].map(([x, v]) => [far(x! - 13.6 + i * 139.6), y + v!]) })),
        ...[-75, -62.4, 62.4, 75].flatMap((v) => Array.from({ length: 9 }, (_, i): Hole => ({ r: [far(98 + i * 60), y + v - 2.4, far(48 + i * 60), y + v + 2.4] }))),
      ], 3);
    }
    // The back: the rubber cable opening, the power supply's bracket, and rivets.
    const p = oval(220.5, 85.5, 75, 30);
    k.plate('back', [p[0] - 8, p[1] - 8, p[2] + 8, p[3] + 8], 0, 1.8, m.rubber, [{ r: p, rad: 14.9 }], 22.4);
    k.plate('back', p, -1, -0.4, m.rubber, [], 14.9);
    const ink = k.paint('#4a4d53', { roughness: 0.9 });
    k.box('back', [p[0] + 5, 85, p[2] - 5, 86], -0.4, -0.3, ink);
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.plate('back', [[220.5 + s * 22 - 0.5, 85.5], [220.5 + s * 22 + 0.5, 85.5], [220.5 + s * 11 + 0.5, 85.5 + t * 13], [220.5 + s * 11 - 0.5, 85.5 + t * 13]], -0.4, -0.3, ink);
    for (const [z, y] of [...at([22.4, 278], [84, 549.6]), [278, 69.6], ...at([98, 239], [527, 602])]) k.disc('back', z, y, 2.4, 0, 0.1, m.dark);
    line(k, 'back', box([90.4, 309, 203, 512]), 0, 1.4);
    for (const [z, y] of [[80.8, 94], [81, 149.4], [146.6, 147.4], [81, 246], [81, 264.4], [167.6, 296.4], [207.6, 311], [81, 380], [81, 408], [208, 401], [81, 496], [208, 493], [81, 571]] as Pt[]) screw(k, 'back', z, y, 0);
  },
};
