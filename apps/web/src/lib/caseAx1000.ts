/**
 * Thermaltake's AX1000 TG: a workstation case on casters for two whole computers, one each side of a wall down its middle,
 * with twelve 5.25 inch bays up the front and a rack of twelve drives on either side. Read off the scaled drawings in the
 * manual, the back and the inside off Thermaltake's pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { frame, glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const [D, W, FLOOR] = [670, 475, 612];
/** Where the side panels end and the front's box starts; how thick the lid is; how far in the slots are pressed. */
const [SEAM, LID, DEEP] = [655, 15, 14];
/** The wall between the two computers, and the plate the second one's board is on [from the far side]. */
const [WALL, SECOND] = [252, 226];
/** The first drive tray, how far apart they are, and the rack's two posts [from the back]. */
const [RACK, STEP] = [116, 39.7];
const POSTS: Pt[] = [[378, 395], [539.6, 557]];
const HEX: Pattern = { k: 'hex', p: 12.3, open: 0.74 };
const SMALL: Pattern = { k: 'hex', p: 8.4, open: 0.72 };
const FINE: Pattern = { k: 'square', p: 1.7, open: 0.5 };

const oval = (x: number, y: number, w: number, h: number): Rect => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
/** The rubber cable openings in the wall. */
const OVALS: Rect[] = [oval(312, 247, 31, 76), oval(312, 379, 31, 76), oval(380.6, 245.4, 31, 76), oval(380.6, 465.6, 31, 76), oval(620.8, 198.6, 31, 76), oval(620.8, 380.6, 31, 76), oval(230.4, 511.6, 31, 76), oval(231.2, 583.2, 76, 31)];

export const AX1000_TRAY: TrayDetails = {
  open: [
    { r: [64.7, 165.4, 266.3, 300.3], rad: 8 },
    ...OVALS.map((r) => ({ r, rad: 15.4, rim: 7.4, slit: 'cross' as const })),
  ],
  cuts: [
    ...[[32, 443], [136, 443], [184, 443], [288.4, 446], [588.6, 445], [588.6, 245]].map(([x, y]): Hole => ({ r: [x!, y!, x! + 14.4, y! + 35], rad: 1 })),
    ...[36.3, 143.3, 186.3, 293.3, 336.3, 593.7].map((x): Hole => ({ r: [x, 516, x + 10, 521] })),
    { r: [593.7, 296.7, 603.7, 301.7] },
    { r: [313, 509.4, 317, 526] },
    ...[159.4, 289.4, 419.4, 549.4].map((y): Hole => pill([586.7, y, 591, y + 20])),
  ],
  holes: [41, 148.2, 191.2, 298.4, 341.4, 448.6, 491.6, 598.6].map((x) => [x, 547.4, 1.8] as [number, number, number]).concat([[598.6, 327.4, 1.8]]),
  screws: [[57.4, 504], [172.6, 504], [262.6, 504]],
  taps: [[64, 392], [172, 392], [172, 455], [270, 540], [341, 474]],
};

/** A swivelling caster [middle of the wheel from the back, from the far side]: a plate, a fork, a wheel with a pale hub, and a brake. */
function caster(k: CaseKit, x: number, z: number) {
  const { m } = k;
  const d = FLOOR - k.floor;
  const s = x < D / 2 ? -1 : 1;
  const wheel = FLOOR + 48.4;
  const u = x + s * 14;
  k.box('bottom', [u - 27, z - 27, u + 27, z + 27], d, d + 5, m.metal);
  k.disc('bottom', u, z, 20, d + 5, d + 9, m.dark);
  for (const o of [-13.6, 11.2]) {
    k.plate('side', [[u - 18, FLOOR + 9], [u + 18, FLOOR + 9], [x + 10, wheel + 6], [x - 10, wheel + 6]], z + o - W, z + o + 2.4 - W, m.dark);
    k.disc('side', x, wheel, 4.4, z + o - 0.6 - W, z + o + 3 - W, m.metal);
  }
  k.box('bottom', [u - 18, z - 13.6, u + 18, z + 13.6], d + 8, d + 11, m.dark);
  k.disc('side', x, wheel, 24.4, z - 9 - W, z + 9 - W, m.rubber, 23.4);
  for (const f of [-9.6, 8.8]) k.disc('side', x, wheel, 16.6, z + f - W, z + f + 0.8 - W, k.paint('#d9dbde', { roughness: 0.5 }));
  // The brake's pedal over the wheel.
  k.plate('side', [[u - s * 20, FLOOR + 11], [u - s * 44, FLOOR + 9.6], [u - s * 44, FLOOR + 12.4], [u - s * 20, FLOOR + 20]], z - 9 - W, z + 9 - W, m.dark);
}

/** One drive tray in the rack, its front `d` mm behind the outside of a side [from the back, its middle down]: a grip with a latch between two wings (left plain on the far side, where the panel hides it). */
function driveTray(k: CaseKit, f: 'side' | 'far', y: number, d: number) {
  const { m } = k;
  const x = (v: number) => (f === 'side' ? v : D - v);
  const flip = (p: Pt[]): Pt[] => p.map(([a, b]) => [x(a), b]);
  const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
  // Black in both colours.
  const tone = k.paint('#303135', { roughness: 0.75 });
  for (const s of [-1, 1]) {
    const wing: Pt[] = [[408, 8.6], [408, 12], [411, 15], [421, 15], [436, 12.2], [496, 12.2], [508, 15], [520, 15], [525.6, 11], [525.6, 8.6]];
    if (f === 'side') k.plate(f, flip(wing.map(([a, b]) => [a, y + s * b] as Pt)), -d - 6, -d - 1, m.dark);
  }
  k.box(f, r(409, y - 8.6, 529, y + 8.6), -d - 5, -d, tone);
  k.box(f, r(410.4, y - 6.6, 419.6, y + 6.6), -d, -d + 0.5, m.dark);
  k.box(f, r(413, y - 4.6, 419, y + 4.6), -d + 0.5, -d + 1.2, tone);
  if (f === 'side') doubleT(k, f, 467.6, y, 5, -d + 0.05, k.paint('#18191b'));
}

/** The rack on one side: two posts from floor to roof, six frames screwed to them, and twelve drive trays. */
function rack(k: CaseKit, f: 'side' | 'far', d: number) {
  const { m } = k;
  const x = (v: number) => (f === 'side' ? v : D - v);
  const r = (a: number, b: number, c: number, e: number): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
  for (const [a, b] of POSTS) {
    k.plate(f, r(a, 35, b, 592), -d - 7, -d - 5.8, m.inner, [36.6, 43.6, 98.4, 105.4].map((y): Hole => ({ c: [x((a + b) / 2), y + 4], rad: 2.4 })));
    k.box(f, r(a, 35, a + 1.2, 592), -d - 20, -d - 7, m.inner);
  }
  const deep = 158;
  for (let i = 0; i < 6; i++) {
    const y = RACK + i * 2 * STEP;
    // The frame: an ear each side of the opening, two walls behind it and a shelf.
    for (const [a, b] of [[383, 396.4], [538, 551.6]] as Pt[]) {
      k.plate(f, r(a, y, b, y + 77), -d - 5.6, -d - 4.4, m.shell, [], 2);
      for (const v of [11, 66]) f === 'side' ? screw(k, f, x((a + b) / 2), y + v, -d - 4.4) : k.disc(f, x((a + b) / 2), y + v, 2.6, -d - 4.4, -d - 3.6, m.dark, 2.3);
      if (f === 'side') for (const v of [4, 73]) k.disc(f, x((a + b) / 2), y + v, 1.8, -d - 4.4, -d - 4.3, m.dark);
    }
    for (const a of [406, 530.6]) k.box(f, r(a, y, a + 1, y + 77), -d - deep, -d - 4.4, m.inner);
    k.box(f, r(396.4, y, 406, y + 77), -d - 5.6, -d - 4.4, m.inner);
    k.box(f, r(531.6, y, 538, y + 77), -d - 5.6, -d - 4.4, m.inner);
    for (const v of [16, 59]) driveTray(k, f, y + v, d);
  }
  k.plate('top', f === 'side' ? [406, W - d - deep, 531.6, W - d - 5] : [406, d + 5, 531.6, d + deep], -RACK - 0.8, -RACK, m.inner, [{ r: f === 'side' ? [440, W - d - 110, 498, W - d - 60] : [440, d + 60, 498, d + 110], rad: 4 }]);
}

export const AX1000: CaseStyle = {
  front1: SEAM,
  trayEnd: 639,
  inner: 'shell',
  rubber: 'black',
  back: {
    slots: 10,
    slotW: 108,
    covers: { k: 'square', p: 10.4, open: 0.62 },
    coverMat: '#2a2b2f',
    vent: SMALL,
    outline: [[1, LID], [W - 1, LID], [W - 1, FLOOR - 1], [1, FLOOR - 1]],
    cuts: [
      // The second computer's ports and its card slots, one block over the other the other way round.
      { r: [171, 343.4, 222, 503] },
      { r: [110, 140, 221, 338.4] },
      { r: [79, 517, 223, 601], rad: 2 },
      ...[90, 387].map((z): Hole => ({ r: oval(z, 84, 74, 30), rad: 14.9 })),
    ],
    areas: [{ r: [27, 365, 152, 490], p: SMALL, rad: 40 }],
    sunk: { d: DEEP, pts: [[254.4, 139], [308, 139], [308, 300], [371, 300], [371, 505.4], [254.4, 505.4]] },
    screws: [],
  },
  tray: { outline: [[18, 143], [620, 143], [634, 129], [639, 108], [639, 608], [18, 608]] },
  front(k, _L, o) {
    const { m } = k;
    const bays: Rect = [52.5, 55.3, 202.4, 572.4];
    const vent: Rect = [280, 38.4, 416, 588];
    k.plate('front', [0, LID, W, FLOOR], -2, 0, m.shell, [{ r: bays }, { r: vent }]);
    k.mesh('front', vent, -1, HEX);
    k.mesh('front', vent, -4, FINE, [], 0, m.dark);
    for (const v of [198.6, 318.5, 439.4]) k.box('front', [vent[0] - 3, v - 3, vent[2] + 3, v + 3], -3.8, -2, m.shell);
    for (const u of [vent[0] + 5, vent[2] - 5]) for (const v of [vent[1] + 5, vent[3] - 5]) k.disc('front', u, v, 4, 0, 1.6, m.rubber, 3);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [SEAM + 0.4, LID, D - 2, FLOOR] : [2, LID, D - SEAM - 0.4, FLOOR], -2, 0, m.shell);
    k.box('front', [0, FLOOR - 1.4, W, FLOOR], SEAM - D, -2, m.shell);
    // Twelve bays: two with the ports of one computer each, the rest with a cover drilled over a filter.
    for (let i = 0; i < 12; i++) {
      const y = bays[1] + i * 43.09;
      const r: Rect = [bays[0] + 0.7, y + 0.7, bays[2] - 0.7, y + 42.4];
      if (i > 1) {
        const g: Rect = [61, y + 5.6, 194, y + 37.4];
        k.plate('front', r, -2, 0.4, m.shell, [{ r: g }], 0.6);
        k.mesh('front', g, -0.8, SMALL);
        k.mesh('front', g, -3, FINE, [], 0, m.dark);
        continue;
      }
      const v = y + 21.5;
      k.plate('front', r, -2, 0.4, m.shell, [], 0.6);
      ports(k, 'front', 'u', v, [['c', 65.6], ['led', 77.8], ['jack', 90.9], ['jack', 104.9], ['usb3', 119], ['usb3', 133], ['usb3', 147], ['usb3', 161]], 0.45, true);
      k.disc('front', 182.7, v, 10.6, 0.4, 0.8, m.dark);
      k.disc('front', 182.7, v, 9.6, 0.8, 1.8, m.trim, 9);
      k.ring('front', 182.7, v, 10, 0.7, 1, o.light());
    }
    // The maker's badge.
    k.plate('front', [209, 284, 265, 342], 0, 1.4, m.dark, [], 4);
    frame(k, 'front', [212, 287, 262, 339], 1.2, 1.4, 1.8, m.trim);
    const ink = o.white ? '#e8e9ec' : '#c9ccd1';
    doubleT(k, 'front', 237, 306, 26, 1.45, k.paint(ink, { roughness: 0.35 }));
    k.text('front', 'thermaltake', 237, 331, 6, 1.45, { weight: 600, spacing: 0, color: ink });
    // The frame behind the front: a steel wall with four round openings, and the bays' uprights.
    const c = 348;
    k.plate('front', [1, LID + 1, W - 1, FLOOR - 1], SEAM - 1.6 - D, SEAM - 0.4 - D, m.inner, [
      { r: [47, 50, 208, 577] },
      ...[103, 243, 383, 523].map((v): Hole => ({ c: [c, v], rad: 66 })),
      ...[230, 254].flatMap((u) => [70, 210, 350, 490].map((v): Hole => ({ r: [u, v, u + 9, v + 7], rad: 1 }))),
    ]);
    for (const u of [46, 207.8]) k.plate('front', [u - 0.6, 48, u + 0.6, 580], SEAM - 34 - D, SEAM - 1.6 - D, m.inner);
    for (const q of k.rails) if (q.zone.startsWith('front')) q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // The lid, 15 mm deep, with two long vents parted by three bars.
    const vents: Rect[] = [[59, 82.4, 611, 219], [59, 256, 611, 392.4]];
    k.plate('top', [0, 0, D, W], -2, 0, m.shell, vents.map((r) => ({ r })), 0.6);
    for (const [f, L] of [['side', D], ['far', D], ['front', W], ['back', W]] as const) k.box(f, [0, 1, L, LID - 0.6], -2, 0, m.shell);
    for (const r of vents) {
      k.mesh('top', r, -1, HEX);
      k.mesh('top', r, -4, FINE, [], 0, m.dark);
      for (const x of [209, 328, 448]) k.box('top', [x - 3, r[1] - 3, x + 3, r[3] + 3], -3.8, -2, m.shell);
      for (const x of [64, 606]) for (const z of [r[1] + 5, r[3] - 5]) k.disc('top', x, z, 4, 0, 1.6, m.rubber, 3);
    }
    // The steel roof under it: two brackets that lift out, each a run of openings between slots.
    for (const z of [150.7, 324.2]) {
      k.plate('top', [26, z - 76, 644, z + 76], -LID - 2.4, -LID - 1.2, m.inner, [
        ...[0, 1, 2, 3].map((i): Hole => ({ pts: [[62, -40], [78, -50], [172, -50], [188, -40], [188, 40], [172, 50], [78, 50], [62, 40]].map(([x, v]) => [x! + i * 139, z + v!]) })),
        ...[-62.5, 62.5].flatMap((v) => Array.from({ length: 8 }, (_, i) => pill([44 + i * 74, z + v - 2.4, 106 + i * 74, z + v + 2.4]))),
      ], 3);
    }
    k.plate('top', [16, 16, SEAM - 2, W - 16], -LID - 1.2, -LID, m.inner, [{ r: [34, 80, 636, 221], rad: 6 }, { r: [34, 254, 636, 395], rad: 6 }]);
    for (const q of k.rails) if (q.zone.startsWith('top')) q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const vents: Rect[] = [66, 268].flatMap((z) => [28, 176, 324, 472].map((x): Rect => [x, z, x + 140, z + 140]));
    k.plate('bottom', [1, 1, D - 2, W - 1], d - 1.6, d, m.shell, vents.map((r) => ({ r, rad: 22 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, SMALL, [], 22);
    // Two filters on each side of the middle, pulled out to the sides.
    for (const z of [60, 262]) for (const x of [22, 318]) {
      const f: Rect = [x, z, x + 292, z + 152];
      k.plate('bottom', f, d + 0.3, d + 3, m.dark, [0, 1, 2, 3].map((i): Hole => ({ r: [x + 5 + i * 71.4, z + 5, x + 72 + i * 71.4, z + 147], rad: 2 })), 3);
      k.mesh('bottom', [x + 4, z + 4, x + 288, z + 148], d + 1.4, FINE, [], 0, m.dark);
    }
    for (const x of [74.4, 580]) for (const z of [44, W - 44]) caster(k, x, z);
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) {
      // A glass door on two hinges, with a lock.
      glassPanel(k, 'side', [1, LID + 1, SEAM - 0.4, FLOOR - 1], -4, 0, [30, 26, 34, 24], 0.8, o.white ? m.shell : m.frit);
      k.disc('side', 616, 311, 10.6, 0, 3.4, m.metal, 10);
      k.disc('side', 616, 311, 8.6, 3.4, 4.4, m.trim, 8);
      k.box('side', [614.8, 304, 617.2, 318], 4.4, 4.6, m.dark);
    }
    const black = k.paint('#2a2b2f', { roughness: 0.7 });
    for (const y of [77.4, 544]) {
      k.box('back', [W - 14, y, W - 1, y + 30], 0, 12.6, black);
      k.box('back', [W - 40, y, W - 14, y + 30], 0, 1.6, black);
      for (const v of [6, 24]) screw(k, 'back', W - 23, y + v, 1.6);
      screw(k, 'back', W - 35, y + 15, 1.6);
    }
    // The far panel: steel with two vents over the side fans, and a flush handle.
    const r: Rect[] = [[74, 110, 619, 246], [74, 377, 619, 514]];
    k.plate('far', [D - SEAM + 0.4, LID + 1, D - 1, FLOOR - 1], -1.6, 0, m.shell, r.map((q) => ({ r: q })), 1);
    for (const q of r) {
      k.mesh('far', q, -0.8, HEX);
      k.mesh('far', q, -3, FINE, [], 0, m.dark);
      for (const u of [221, 341, 461]) k.box('far', [u - 3, q[1] - 3, u + 3, q[3] + 3], -3, -1.6, m.shell);
    }
    k.plate('far', [24, 266, 63, 359], 0, 4.4, m.dark, [{ r: [30, 274, 57, 351], rad: 3 }], 4);
    k.box('far', [30, 274, 57, 351], 0, 0.6, m.rubber);
    // The frame on both sides: a rail along the roof and the floor, a post at each end, and a gusset in each corner.
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const g = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
      const e = f === 'side' ? -5.4 : -4.4;
      k.plate(f, g([1, LID + 1.4, SEAM - 1, 34.8]), e - 1.2, e, m.inner, [287.6, 367.6].map((u): Hole => ({ c: [x(u), 28.6], rad: 2.4 })));
      k.plate(f, g([1, 591.4, SEAM - 1, FLOOR - 1.4]), e - 1.2, e, m.inner, [287.6, 367.6].map((u): Hole => ({ c: [x(u), 598], rad: 2.4 })));
      k.box(f, g([1, 34.8, 16.4, 591.4]), e - 1.2, e, m.inner);
      k.box(f, g([638.6, 34.8, SEAM - 1, 591.4]), e - 1.2, e, m.inner);
      for (const [a, s] of [[16.4, 1], [638.6, -1]] as Pt[]) for (const [b, t] of [[34.8, 1], [591.4, -1]] as Pt[]) {
        const arc: Pt[] = [[0, 0], [34, 0], [20, 5.6], [9.6, 16], [2.4, 33.4], [0, 33.4]];
        k.plate(f, arc.map(([p, q]) => [x(a + s * p), b + t * q] as Pt), e - 1.2, e, m.inner);
      }
      for (const u of [8.6, 647]) for (const y of [32, 58.4, 568.4, 594.6]) screw(k, f, x(u), y, e);
      for (const u of [54, 590.4]) for (const y of [22.4, 598.8]) k.plate(f, g([u, y, u + 10, y + 5]), e, e + 0.1, m.dark);
      for (const y of [112, 379.4]) screw(k, f, x(7), y, e);
      for (const y of [246.6, 514.4]) screw(k, f, x(648), y, e);
    }
  },
  inside(k) {
    const { m } = k;
    rack(k, 'side', 14);
    rack(k, 'far', 46);
    // The bar the card leans on, screwed to the rails: two runs of slots for its arms.
    const [a, b] = [294.6, 323.4];
    k.plate('side', [a, LID + 6, b, FLOOR - 6], -8, -6.8, m.inner, [a + 9, b - 9].flatMap((x) => [pill([x - 1.5, 262, x + 1.5, 412]), ...[424, 438, 452, 466].map((y): Hole => ({ c: [x, y], rad: 2 }))]));
    for (const u of [a, b - 1.2]) k.box('side', [u, 40, u + 1.2, 586], -20, -8, m.inner);
    for (const y of [26, 600]) screw(k, 'side', (a + b) / 2, y, -6.8);
    // The wall's upper edge, folded; the channel pressed in it; and lettering for the boards' holes.
    k.box('tray', [18, 142.4, 620, 143.6], 0, 9, m.inner);
    line(k, 'tray', [[272, 528.6], [276, 528.6], [560, 528.6], [566, 522.6], [566, 218], [578, 218], [578, 534], [571.6, 540.4], [276, 540.4], [272, 536.4]], 0, 1);
    for (const [t, u, v] of [['A/E/M', 172, 158], ['A/E', 252, 158], ['I/A/E/M', 40, 158], ['A/M', 172, 313], ['A', 172, 457]] as [string, number, number][]) k.text('tray', t, u, v - 5, 2.4, 0.05, { weight: 500, color: k.shade(-0.3) });
    for (const x of [71.4, 251.6]) k.box('tray', [x, 138, x + 4, 143], -1, 0.6, m.inner);
    // The second computer's board plate, back to back with the wall, and its row of card slots, facing the far side.
    k.plate('far', [D - 278, 142, D - 19, 511], SECOND - 1.2 - W + (W - 2 * SECOND), SECOND - W + (W - 2 * SECOND), m.inner, [{ r: [D - 262, 352, D - 66, 486], rad: 8 }]);
    // The back: the second computer's slot covers, screws, rivets and cable openings.
    const cover = k.paint('#2a2b2f', { roughness: 0.7 });
    for (let i = 0; i < 10; i++) {
      const y = 148.4 + i * 20.32;
      k.plate('back', [110.6, y - 8, 220.4, y + 8.6], -DEEP, 1 - DEEP, cover, Array.from({ length: 8 }, (_, j): Hole => ({ r: [124 + j * 10.4, y - 2.6, 130.4 + j * 10.4, y + 3.4] })), 1);
      k.plate('back', [118, y - 6, 212, y + 6.8], 1 - DEEP, 1.6 - DEEP, cover, [{ r: [120, y - 4.4, 210, y + 5.2], rad: 4.6 }], 6);
    }
    for (const r of [[110, 140, 221, 338.4], [171, 343.4, 222, 503]] as Rect[]) {
      k.box('back', [r[0] - 1, r[1], r[0], r[3]], -DEEP, 0, m.shell);
      k.box('back', [r[2], r[1], r[2] + 1, r[3]], -DEEP, 0, m.shell);
      k.box('back', [r[0], r[1] - 1, r[2], r[1]], -DEEP, 0, m.shell);
      k.box('back', [r[0], r[3], r[2], r[3] + 1], -DEEP, 0, m.shell);
    }
    for (const z of [90, 387]) {
      const r = oval(z, 84, 74, 30);
      k.plate('back', [r[0] - 7.4, r[1] - 7.4, r[2] + 7.4, r[3] + 7.4], 0, 1.8, m.rubber, [{ r, rad: 14.9 }], 22);
      k.plate('back', r, -1, -0.4, m.rubber, [], 14.9);
      const ink = k.paint('#4a4d53', { roughness: 0.9 });
      k.box('back', [r[0] + 4, 83.6, r[2] - 4, 84.4], -0.4, -0.3, ink);
      for (const s of [-1, 1]) for (const t of [-1, 1]) k.plate('back', [[z + s * 10 - 0.5, 84], [z + s * 10 + 0.5, 84], [z + s * 22 + 0.5, 84 + t * 13], [z + s * 22 - 0.5, 84 + t * 13]], -0.4, -0.3, ink);
    }
    for (const [z, v] of [[247, 92], [247, 563]] as Pt[]) screw(k, 'back', z, v, 0);
    for (const [z, v] of [[103, 157], [103, 247], [103, 337.4], [230, 154], [230, 269], [230, 385], [230, 499], [248, 147.4], [248, 243], [248, 261.4], [248, 376], [248, 403.6], [248, 490], [315, 145.6], [334, 293], [375.4, 307.4], [375.4, 398], [375.4, 488], [144.6, 352], [164.6, 500]] as Pt[]) k.disc('back', z, v, 2.2, 0, 1, m.metal, 1.4);
    // The holes for the fans' screws, for 120 and 140 mm ones.
    for (const [z, v] of [[388.6, 217.6], [89.5, 427.5]] as Pt[]) for (const h of [52.5, 62.25]) for (const s of [-1, 1]) for (const t of [-1, 1]) k.disc('back', z + s * h, v + t * h, 2.3, 0, 0.1, m.dark);
    // Round the power supplies' openings: a raised edge.
    for (const z of [79, 262.4]) line(k, 'back', box([z - 3, 514, z + 147, 604]), 0, 1.2);
  },
};
