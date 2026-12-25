/**
 * Thermaltake's CTE T500 Air and T500 TG ARGB: a tall case with the motherboard turned a quarter, its ports up under the
 * roof and its top edge at the front, so that the card hangs between fans at the front and at the back. Read off the
 * scaled drawings in the manual, and the back, the roof and the glass version's front off Thermaltake's pictures; sources
 * and guesses in docs/CASE_LOOKS.md. All sizes in mm on the case as it stands: [from the back, down from the top].
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { slotField } from './caseTower';
import { pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const [D, W] = [503, 275];
/** The lid's lower edge, the glass's on the Air, the body's, and the desk. */
const LID = 33.6;
const SILL = 473.4;
const FLOOR = 583;
const DESK = 615;
/** Where the front piece starts, and where the glass ends. */
const FRONT = 460;
const GLASS = 496.4;
/** The deck over the power supply, and where its two halves meet. */
const DECK = 473;
const PART = 257;
/** The motherboard tray, from the far side; the steel box on the glass side. */
const TRAY = 56;
const STEEL = 11;

const SLOTS: Pattern = { k: 'pill', p: 17.95, q: 23.1, open: 0.68 };
const HEX: Pattern = { k: 'hex', p: 6.2, open: 0.6 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

export const T500_TRAY: TrayDetails = {
  open: [
    { r: [360.0, 155.9, 389.6, 253.5], rad: 10, rim: 5.6, slit: 'chevron' },
    { r: [360.0, 290.9, 389.6, 388.5], rad: 10, rim: 5.6, slit: 'chevron' },
    { r: [133.5, 85.1, 244.2, 106.2], rad: 5 },
    { r: [203.5, 60.5, 274.6, 75.1], rad: 3 },
    { r: [343.1, 60.5, 414.2, 75.1], rad: 3 },
    { r: [123.1, 433.2, 174.2, 455.8], rad: 3 },
    { r: [228.5, 433.2, 279.2, 455.8], rad: 3 },
    { r: [333.8, 433.2, 384.2, 455.8], rad: 3 },
    { pts: [[121.6, 122.4], [124.6, 119.4], [124.6, 115.4], [127.6, 112.4], [242.4, 112.4], [245.4, 115.4], [245.4, 119.4], [248.4, 122.4], [269.3, 122.4], [272.3, 125.4], [272.3, 264.8], [269.3, 267.8], [120.7, 267.8], [117.7, 264.8], [117.7, 125.4], [120.7, 122.4]] },
    { pts: [[268.9, 283.2], [271.9, 286.2], [271.9, 400.9], [268.9, 403.9], [266.8, 403.9], [263.8, 400.9], [263.8, 395.0], [260.8, 392.0], [243.8, 392.0], [240.8, 395.0], [240.8, 400.9], [237.8, 403.9], [107.6, 403.9], [104.6, 400.9], [104.6, 286.2], [107.6, 283.2]] },
  ],
  tiesU: [[103.5, 66.8, 20], [299.1, 66.8, 20], [439.4, 412.9, 20], [439.4, 333.1, 20], [439.4, 287.3, 20], [439.4, 222.9, 20], [439.4, 177.0, 20], [439.4, 112.6, 20], [439.4, 66.8, 20]],
  holes: [[103.5, 447.3, 1.4], [299.1, 447.3, 1.4], [439.4, 447.3, 1.4], [103.5, 435.2, 1.4], [299.1, 435.2, 1.4], [439.4, 435.2, 1.4], [103.5, 423.2, 1.4], [299.1, 423.2, 1.4], [439.4, 423.2, 1.4], [103.5, 101.6, 1.4], [299.1, 101.6, 1.4], [439.4, 101.6, 1.4], [103.5, 89.5, 1.4], [299.1, 89.5, 1.4], [439.4, 89.5, 1.4], [103.5, 77.5, 1.4], [299.1, 77.5, 1.4], [439.4, 77.5, 1.4], [439.4, 322.0, 1.4], [439.4, 310.0, 1.4], [439.4, 297.9, 1.4], [439.4, 212.2, 1.4], [439.4, 200.2, 1.4], [439.4, 188.1, 1.4]],
  taps: [[328.4, 214.3], [328.4, 254.3]],
};

/** The plate the fans or a radiator hang on, `v0` down: three columns of slots on each side of a tall opening. */
function bracket(k: CaseKit, f: 'front' | 'back', d: number, v0: number) {
  const { m } = k;
  const [a, b] = [136 - 76.6, 136 + 76.6];
  const slots: Hole[] = [58, 48, 38].flatMap((u) => [-u, u]).flatMap((u) => Array.from({ length: 10 }, (_, i) => pill([136 + u - 2.4, v0 + 8 + i * 37.4, 136 + u + 2.4, v0 + 41.6 + i * 37.4])));
  const win = Array.from({ length: 3 }, (_, i): Hole => ({ r: [136 - 32, v0 + 6 + i * 128, 136 + 32, v0 + 124 + i * 128], rad: 4 }));
  const own = (h: Hole): Hole => ('r' in h ? { ...h, r: [W - h.r[2], h.r[1], W - h.r[0], h.r[3]] } : 'pts' in h ? { pts: h.pts.map(([u, v]): Pt => [W - u, v]).reverse() } : h);
  const all = [...slots, ...win];
  k.plate(f, f === 'front' ? [a, v0, b, v0 + 390] : [W - b, v0, W - a, v0 + 390], d - 1.4, d, m.inner, f === 'front' ? all : all.map(own));
}

const t500 = (tg: boolean): CaseStyle => ({
  front1: DESK,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    covers: { k: 'hex', p: 5.6, open: 0.55 },
    ventOpen: 1,
    mat: 'inner',
    coverMat: 'inner',
    // The shelf the ports and the slots are in, as the motherboard reads [from the far side, from the front].
    outline: [[TRAY, 104], [109, 104], [109, 269], [204, 269], [204, 416], [TRAY, 416]],
  },
  tray: { outline: [[87.4, D - 443], [DECK, D - 443], [DECK, D - 46.8], [87.4, D - 46.8]] },
  front(k, _L, o) {
    const { m } = k;
    // The frame: a narrow rim, four faces falling back to an opening, and a notch at its foot.
    const [e, i, deep] = [5.7, 37.6, 20];
    const [t0, t1, b1, b0] = [6.6, 38.2, 569, 602.4];
    const rim: Pt[] = [[0, 0.4], [W, 0.4], [W, 610], [199, 610], [193, 605.5], [82, 605.5], [76, 610], [0, 610]];
    k.plate('front', rim, -2, 0, m.shell, [{ r: [e, t0, W - e, b0] }]);
    for (const [u, w] of [[0, 2], [W - 2, W]] as Pt[]) k.box('front', [u, 0.4, w, DESK - 2], FRONT - D, -2, m.shell);
    const w = Math.hypot(deep, i - e);
    k.plate(k.corner([D, e], [D - deep, i]), [[0, t0], [w, t1], [w, b1], [0, b0]], -1.4, 0, m.shell);
    k.plate(k.corner([D - deep, W - i], [D, W - e]), [[0, t1], [w, t0], [w, b0], [0, b1]], -1.4, 0, m.shell);
    const up = Math.hypot(deep, t1 - t0);
    k.plate(k.slope([D - deep, t1], [D, t0]), [[i, 0], [W - i, 0], [W - e, up], [e, up]], -1.4, 0, m.shell);
    const down = Math.hypot(deep, b0 - b1);
    k.plate(k.slope([D, b0], [D - deep, b1]), [[e, 0], [W - e, 0], [W - i, down], [i, down]], -1.4, 0, m.shell);
    // The steel behind it, open round the fans, and the filter.
    k.plate('front', [i, t1, W - i, b1], -deep - 9, -deep - 7.6, m.shell, [{ r: [54.8, 62, 220.4, 549], rad: 4 }]);
    k.mesh('front', [i + 8, t1 + 10, W - i - 8, b1 - 8], -deep - 6.4, FINE, [], 0, m.dark);
    const ink = o.white ? '#26282c' : '#e4e6ea';
    if (!tg) {
      // The mesh panel stands clear of the frame.
      const p: Rect = [27.7, 28.6, 247.3, 579.6];
      const r: Rect = [51.6, 62.6, 223.4, 545];
      k.plate('front', p, -5, -3, m.shell, [{ r }], 1);
      for (const u of [p[0], p[2] - 1.6]) k.box('front', [u, p[1] + 1, u + 1.6, p[3] - 1], -13, -5, m.shell);
      for (const v of [p[1], p[3] - 1.6]) k.box('front', [p[0], v, p[2], v + 1.6], -13, -5, m.shell);
      k.mesh('front', r, -4, { ...SLOTS, at: [r[0] + 0.6, r[1]] }, [], 0);
      doubleT(k, 'front', 122, 562, 9, -2.9, k.paint(ink, { roughness: 0.4 }));
      k.text('front', 'thermaltake', 152, 562.6, 5.2, -2.9, { weight: 500, spacing: 0, color: ink });
      return;
    }
    // The TG: long slots on a panel set back, and a sheet of glass standing in front of it.
    const p: Rect = [42, 41.5, 233.6, 564];
    const r: Rect = [47.6, 62, 228, 552];
    k.plate('front', p, -15, -13.4, m.shell, [{ r }], 2);
    k.mesh('front', r, -14.2, { k: 'pill', p: 40, q: 49, open: 0.78, at: [r[0], r[1]] }, [], 0);
    const g: Rect = [57.6, 31.4, 218.8, 581];
    glassPanel(k, 'front', g, -4, 0, [1.4, 20, 1.4, 25], 1, o.white ? m.shell : m.frit);
    for (const v of [44, 566]) for (const u of [74, 202]) k.disc('front', u, v, 5, -13.4, -4.6, m.shell);
    doubleT(k, 'front', 116, 569, 9, 0.05, k.paint(ink, { roughness: 0.4 }));
    k.text('front', 'thermaltake', 146, 569.6, 5.2, 0.05, { weight: 500, spacing: 0, color: ink });
  },
  top(k, _L, o) {
    const { m } = k;
    // The lid: rows of slots along it, and the ports across its front.
    const n = 17;
    const x0 = 20;
    const r: Rect = [x0 - 4, 28, x0 + n * 22.95 + 2, W - 28];
    k.plate('top', [0.4, 0.4, D - 0.4, W - 0.4], -1.8, 0, m.shell, [{ r }], 1);
    k.slotted('top', r, 0, m.shell, slotField(x0, 36.6, n, 24, { row: 8.78, h: 2.9, len: 20.4 }));
    k.mesh('top', [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1], -3.6, FINE, [], 0, m.dark);
    const x = 465;
    const z = (u: number) => W - u;
    for (const [u, s] of [[74, 2.8]] as Pt[]) (k.disc('top', x, z(u), s + 0.5, 0, 0.1, m.dark), k.disc('top', x, z(u), s, 0.1, 0.8, m.shell));
    ports(k, 'top', 'v', x, [['jack', z(94)], ['jack', z(114)], ['usb3', z(164)], ['usb3', z(185)], ['c', z(205)]], 0.05, true);
    k.disc('top', x, z(123.4), 0.9, 0, 0.3, m.logo);
    k.plate('top', [x - 12, z(153), x + 12, z(127)], 0, 0.14, m.dark, [], 2.4);
    k.plate('top', [x - 11.3, z(152.3), x + 11.3, z(127.7)], 0.14, 1, m.shell, [], 2);
    k.plate('top', [x - 8.6, z(149.6), x + 8.6, z(130.4)], 1, 1.1, m.dark, [{ r: [x - 7.8, z(148.8), x + 7.8, z(131.2)], rad: 1.4 }], 2);
    for (const [t, u] of [['R', 74], ['USB3.0', 164], ['USB3.0', 185], ['TYPE-C', 205]] as [string, number][]) k.text('top', t, x - 12.6, z(u), t === 'R' ? 3 : 2, 0.05, { turn: Math.PI / 2, color: o.white ? '#2a2c30' : '#d9dbde' });
    // Its walls: the far side and the back, which is notched out over the cables.
    k.box('far', [D - FRONT, 1, D - 0.6, LID - 0.4], -1.6, 0, m.shell);
    k.plate('back', [[0.6, 1], [W - 0.6, 1], [W - 0.6, LID - 1], [W - 24, LID - 1], [W - 24, 47], [W - 65, 47], [W - 70, 42], [W - 70, LID - 1], [70, LID - 1], [70, 42], [65, 47], [24, 47], [24, LID - 1], [0.6, LID - 1]], -1.6, 0, m.shell, [{ pts: [[72, 11], [203, 11], [206, 14], [206, 27], [202, 31.4], [73, 31.4], [69, 27], [69, 14]] }]);
    k.mesh('back', [68, 10, 207, 32], -9, HEX, [], 0, m.dark);
    for (const u of [47, W - 47]) thumb(k, 'back', u, 38.6, 5);
    for (const u of [14.6, W - 14.6]) k.disc('back', u, 14, 1.8, 0, 0.1, m.dark);
    for (const [a, b] of [[49, 65], [W - 65, W - 49]] as Pt[]) k.box('back', [a, 3, b, 5], 0, 0.1, m.dark);
  },
  bottom(k) {
    const { m } = k;
    const vents: Rect[] = [[34, 46, 240, 226], [254, 46, 448, 226]];
    k.plate('bottom', [0.6, 0.6, FRONT, W - 0.6], -1.6, 0, m.shell, vents.map((r): Hole => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, -0.8, HEX, [], 3, m.shell);
    // One long filter, pulled out on the glass side by its tab.
    const f: Rect = [52, 34, 442, W - 10];
    const w = 390 / 6;
    k.plate('bottom', f, 0, 4, m.dark, Array.from({ length: 12 }, (_, i): Hole => ({ r: [f[0] + 3 + (i % 6) * w, i < 6 ? f[1] + 3 : 152, f[0] - 3 + ((i % 6) + 1) * w, i < 6 ? 148 : f[3] - 3], rad: 1.5 })), 3);
    k.mesh('bottom', [f[0] + 2, f[1] + 2, f[2] - 2, f[3] - 2], 2, FINE, [], 0, m.dark);
    k.taper('bottom', [230, W - 10, 266, W - 1], [236, W - 9, 260, W - 1.6], 0, 11, m.dark);
    // Feet cut off slantwise, the front ones part of the front piece.
    const h = DESK - FLOOR;
    for (const [z0, z1] of [[0.6, 67], [W - 67, W - 0.6]] as Pt[]) {
      k.loft('bottom', [[0.6, z0], [66, z0], [66, z1], [0.6, z1]], [[3, z0], [40, z0], [40, z1], [3, z1]], 0, h - 2, m.shell);
      k.plate('bottom', [10, z0 + 8, 34, z1 - 8], h - 2, h, m.rubber, [], 4);
      k.loft('bottom', [[399, z0], [D - 2, z0], [D - 2, z1], [399, z1]], [[427, z0], [D - 2, z0], [D - 2, z1], [427, z1]], 0, h - 2, m.shell);
      k.plate('bottom', [436, z0 + 8, 486, z1 - 8], h - 2, h, m.rubber, [], 4);
    }
    k.box('bottom', [FRONT, 67, D - 3, W - 67], 18, 20, m.shell);
  },
  sides(k, _L, o) {
    const { m } = k;
    const edge = o.white ? m.shell : m.frit;
    if (!o.open) glassPanel(k, 'side', [0.6, 0.6, GLASS, (tg ? FLOOR : SILL) - 0.6], -4, 0, tg ? [45.6, 44, 54, 30] : [46, 45, 56, 28], 0.6, edge);
    k.box('side', [GLASS + 0.6, 0.6, D - 2, DESK - 3], -1.6, 0, m.shell);
    if (!tg) k.box('side', [0.6, SILL, GLASS, FLOOR - 0.6], -1.6, 0, m.shell);
    // The far panel, with its field of slots behind the processor.
    const v: Rect = [D - 374.6, 128.6, D - 239.6, 267];
    k.plate('far', [D - FRONT + 0.4, LID + 0.4, D - 0.6, FLOOR - 0.6], -1.6, 0, m.shell, [{ r: v }]);
    k.mesh('far', v, -0.8, { ...SLOTS, at: [v[0], v[1]] });
    k.box('far', [2, 1, D - FRONT, FLOOR], -1.6, 0, m.shell);
    // The steel box behind the glass: a rail along the top and the foot, corner plates, and a post at each end.
    const [a, b] = [36, 456];
    const d = -STEEL;
    k.plate('side', [a, LID, b, 47.4], d - 1.4, d, m.inner, [{ c: [52, 38.6], rad: 1.8 }, { c: [440, 38.6], rad: 1.8 }]);
    k.plate('side', [a, 568, b, FLOOR - 1.6], d - 1.4, d, m.inner);
    k.box('side', [a, 47.4, 46, 568], d - 1.4, d, m.inner);
    k.box('side', [443, 47.4, b, 568], d - 1.4, d, m.inner);
    for (const [x, y] of [[40.6, 48.6], [451.6, 48.6], [40.6, 574], [451.6, 574]] as Pt[]) screw(k, 'side', x, y, d);
    k.plate('far', [D - b, LID + 1, D - a, FLOOR - 2], -4.4, -3, m.inner, [{ r: [D - 443, 47.4, D - 46, 568], rad: 2 }]);
    // Hooks for the glass down the rear edge.
    for (const y of [84.6, 252.6, 425.8]) k.plate('back', [W - 3.4, y, W - 0.4, y + 19], 0, 4, m.dark, [], 0.8);
  },
  inside(k) {
    const { m } = k;
    // The steel back: a field of slots down its middle, the power supply's frame below it.
    const f: Rect = [52.4, 52, 224, 470.6];
    const psu: Rect = [58, 475, 219, 575];
    k.plate('back', [0.6, LID, W - 0.6, FLOOR - 0.4], -1.8, -0.2, m.shell, [{ r: f }, { r: psu, rad: 2 }]);
    k.mesh('back', f, -1, { ...SLOTS, at: [f[0], f[1]] });
    k.plate('back', [psu[0] + 1, psu[1] + 1, psu[2] - 1, psu[3] - 1], -4.6, -3, m.shell, [{ pts: [[66, 481], [211, 481], [211, 560], [198, 560], [198, 569], [156, 569], [156, 562], [82, 562], [82, 569], [66, 569]] }], 2);
    for (const [z, y] of [[66, 480], [66, 570], [211.6, 480], [211.6, 570]] as Pt[]) screw(k, 'back', z, y, -3);
    for (const [z0, z1] of [[7.4, 21.4], [W - 21.4, W - 7.4]] as Pt[]) {
      // The side panels' grips, and their thumbscrews.
      k.plate('back', [z0, 261, z1, 361], -0.2, 5, m.shell, [], 3);
      line(k, 'back', box([z0 + 3, 265, z1 - 3, 357]), 5, 0.8);
      for (const y of [120.6, 497]) thumb(k, 'back', (z0 + z1) / 2, y, 6);
    }
    for (const [z0, z1] of [[36, 46], [W - 46, W - 36]] as Pt[]) for (const y of [132, 313.6]) k.box('back', [z0, y, z1, y + 12], -0.2, -0.1, m.dark);
    for (const z of [40, W - 40]) for (const y of [83, 254, 426]) k.plate('back', [z - 1.2, y, z + 1.2, y + 20], -0.2, 1.6, m.shell, [], 0.8);
    for (const z of [45, W - 45]) screw(k, 'back', z, 67, -0.2);
    line(k, 'back', [[24, 48], [24, FLOOR - 4]], -0.2, 0.7, false);
    line(k, 'back', [[W - 24, 48], [W - 24, FLOOR - 4]], -0.2, 0.7, false);
    // What the fans hang on at both ends.
    bracket(k, 'front', 446 - D, 114);
    bracket(k, 'back', -45, 58);
    for (const q of k.rails) if (q.zone === 'front' || q.zone === 'rear') q.cut = 1;
    // The steel roof under the lid with the fans' opening, and the hood over the card's slots.
    k.plate('top', [36, 4, 456, W - 4], -LID - 1.6, -LID, m.inner, [{ r: [270, 72, 396, 202], rad: 28 }, { r: [130, 72, 256, 202], rad: 28 }]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    k.plate('side', [87.6, 48.4, 238.6, 84], 204 - W, 205.4 - W, m.inner);
    k.box('back', [TRAY, 48.4, 204, 84], -88.6, -87.4, m.inner);
    for (let i = 0; i < 7; i++) k.disc('side', 110 + i * 20.32, 78.8, 4, 205.4 - W, 211 - W, m.dark, 3.8);
    // The deck over the power supply, in two halves, with their sides towards the glass.
    const z1 = W - STEEL - 3;
    const [ra, rb]: [Rect, Rect] = [[60, 74, 244, z1 - 14], [270, 100, 430, z1 - 14]];
    k.plate('top', [46, TRAY, PART - 0.4, z1], -DECK - 1.4, -DECK, m.inner, [{ r: ra, rad: 3 }]);
    k.plate('top', [PART + 0.4, TRAY, 443, z1], -DECK - 1.4, -DECK, m.inner, [{ r: rb, rad: 3 }, { r: [300, 64, 372, 90], rad: 3 }]);
    for (const r of [ra, rb]) k.mesh('top', r, -DECK - 0.7, HEX, [], 3, m.inner);
    k.box('side', [46, DECK, PART - 0.4, 568], z1 - W - 1.4, z1 - W, m.inner);
    k.box('side', [PART + 0.4, DECK, 443, 568], z1 - W - 1.4, z1 - W, m.inner);
    k.plate('front', [W - z1, DECK, W - TRAY, 568], PART - D, PART + 1.2 - D, m.inner, [{ r: [70, 490, 190, 555], rad: 6 }]);
    // The cage for two drives behind the front half.
    for (const y of [493, 527.6, 562.6]) k.plate('top', [280, 74, 398, 214], -y - 1.2, -y, m.inner, y > 560 ? [] : [{ r: [296, 90, 382, 198], rad: 3 }]);
    k.plate('front', [W - 214, 493, W - 74, 564], 398 - D, 399.4 - D, m.inner, [500, 534].flatMap((v) => [pill([79, v, 133, v + 16]), pill([142, v, 196, v + 16])]));
    k.box('tray', [493, D - 398, 494.2, D - 280], 74 - TRAY, 214 - TRAY, m.inner);
    // Behind the tray: the plate for a fan behind the processor and the one for drives, as they lie on it.
    const t = (x0: number, y0: number, x1: number, y1: number): Rect => [y0, D - x1, y1, D - x0];
    k.plate('tray', t(236.6, 119.6, 378, 279.4), -5, -3.8, m.inner, [{ r: t(247, 132, 368, 267), rad: 2 }], 6);
    k.mesh('tray', t(247, 132, 368, 267), -4.4, { k: 'hex', p: 6.9, open: 0.66 }, [], 2, m.inner);
    k.plate('tray', t(111.6, 117, 219, 268), -5, -3.8, m.inner, [[196, 125], [118, 125], [213.6, 155], [118, 155], [213.6, 187], [213.6, 231], [118, 231], [196, 260.4], [118, 260.4]].map(([x, y]): Hole => ({ c: [y!, D - x!], rad: 1.9 })), 4);
    // Straps for the cables behind it, with the maker's name.
    const strap = k.paint('#17181a', { roughness: 0.9 });
    for (const [x, y] of [[425, 103.6], [425, 298.6], [425, 439], [314.6, 439], [204, 439], [81, 103.6], [81, 298.6], [81, 439]] as Pt[]) k.plate('tray', t(x - 26, y - 10, x + 26, y + 10), -7.4, -5.6, strap, [], 5);
  },
});

export const T500_AIR: CaseStyle = t500(false);
export const T500_TG: CaseStyle = t500(true);
