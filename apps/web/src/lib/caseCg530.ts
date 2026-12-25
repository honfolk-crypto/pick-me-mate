/**
 * DeepCool's CG530 4F: a dual-chamber case with glass on the front and side, its power supply on its side behind the
 * board, and three fans standing in a deep recess beside it. Read off the line drawings in DeepCool's manual (their
 * motherboard holes are at the standard spacing) and its straight-on pictures; sources and guesses in docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import { sign } from './caseCh160';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** Where the back plate stands: the slot screws' cover, the grip and the thumbscrews stick out behind it. */
const BACK = 15.3;
/** Where the steel ends behind the front glass, and the lower edge of the body, over the feet. */
const FRONT = 435.4;
const BASE = 380;
/** Where the tray ends and the fans' recess starts, and how deep it is. */
const STEP = 263.5;
const DEEP = 56;
/** The drive plate behind the tray, facing the far panel. */
const DRIVES = 88;

const HEX: Pattern = { k: 'hex', p: 7.1, open: 0.68 };
const TEAL = '#17b8b4';

export const CG530_TRAY: TrayDetails = {
  open: [
    { r: [55.7, 29.5, 110.8, 47.5], rad: 4 },
    { r: [188.1, 29.5, 240.1, 47.5], rad: 4 },
    { r: [55.4, 56.8, 113, 78.5], rad: 3.3 },
    { r: [121.8, 56.8, 179.5, 78.5], rad: 3.3 },
    { r: [187.8, 56.8, 237.4, 78.5], rad: 3.3 },
    // Behind the processor.
    { pts: [[42, 88], [45, 84.7], [209.7, 84.7], [212.7, 88], [212.7, 217], [209.7, 220.3], [172.6, 220.3], [162.5, 230.3], [69.9, 230.3], [59.8, 220.3], [45, 220.3], [42, 217]] },
    { r: [34.5, 258.5, 54.5, 273.5], rad: 2 },
    { r: [33.5, 287.2, 179.1, 309.9], rad: 3.8 },
    { r: [33.5, 346.7, 179.3, 372], rad: 3.8 },
    { pts: [[191.5, 346.7], [246.2, 346.7], [250.1, 350.5], [250.1, 353.5], [252, 355.4], [259, 355.4], [261, 357.5], [261, 372], [187.9, 372], [187.9, 350.5]] },
  ],
  tiesU: [[142.7, 34.9, 16], [73, 275.9, 16], [143, 275.9, 16], [68, 335.3, 16], [142.9, 335.3, 16], [217.9, 335.3, 16]],
  tiesV: [[36.9, 43.9, 16], [252.3, 43.9, 16], [228.3, 107.9, 16], [228.3, 187.8, 16], [228.3, 267.8, 16]],
  holes: [[37, 25, 3.6], [252, 25, 3.6]],
  taps: [[183.4, 272], [183.4, 292.4]],
};
/** The tray's edge, cut away beside the board for cables: the steel beside the fans stands behind it. */
const TRAY: Pt[] = [
  [17, 7], [STEP, 7], [STEP, 75], [246, 75], [243.6, 77.5], [243.6, 213], [246, 215.6], [STEP, 215.6], [STEP, 233.1], [246, 233.1], [243.6, 235.6],
  [243.6, 287.2], [191.5, 287.2], [187.9, 291], [187.9, 306], [191.5, 309.9], [244.3, 309.9], [244.3, 325], [247, 327.8], [STEP, 327.8], [STEP, 374], [17, 374],
];

/** A flat round-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, r = 2.8, m = k.m.dark) => {
  k.disc(f, u, v, r, d, d + 0.7, m, r - 0.5);
  for (const [a, b] of [[r * 0.55, 0.35], [0.35, r * 0.55]] as Pt[]) k.box(f, [u - a, v - b, u + a, v + b], d + 0.7, d + 0.75, m === k.m.dark ? k.m.metal : k.m.dark);
};
/** A slot pressed up at its edge: the plate it is in needs the hole too. */
const lip = (k: CaseKit, f: FaceId, [a, b, c, e]: Rect, d: number, w = 1.6) => k.plate(f, [a - w, b - w, c + w, e + w], d, d + 0.7, k.m.inner, [{ r: [a, b, c, e], rad: Math.min(c - a, e - b) / 2 }], Math.min(c - a, e - b) / 2 + w);

/** The vent behind the rear fan: a tall field and a wide one, crossed. */
const VENT: Pt[] = [[171.9, 61.1], [258.7, 61.1], [258.7, 82.3], [269.7, 82.3], [269.7, 161.5], [258.7, 161.5], [258.7, 182.5], [171.9, 182.5], [171.9, 161.5], [160.9, 161.5], [160.9, 82.3], [171.9, 82.3]];

export const DEEPCOOL_CG530: CaseStyle = {
  front1: 432,
  accent: TEAL,
  back: {
    slots: 7,
    slotW: 102,
    vent: HEX,
    ventPts: VENT,
    ventScrews: [],
    covers: { k: 'hex', p: 6.1, open: 0.66 },
    to: 279,
    areas: [
      { r: [25, 22.5, 81, 44.8], p: HEX, rad: 2 },
      { r: [107, 22.5, 262, 44.8], p: HEX, rad: 2 },
      { r: [25, 246.8, 81, 351.7], p: HEX, rad: 2 },
    ],
    cuts: [162.8, 267.8].flatMap((u) => ([[62.6, 77.2], [167.6, 182.2]] as Pt[]).map(([a, b]): Hole => ({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 }))),
  },
  feet: { len: 61.4, wid: 34, h: 19, front: 4.7, rear: BACK, side: 0, slope: [8.4, 8.4], cap: 'shell' },
  tray: { outline: TRAY },
  front(k, _L, o) {
    const { W, m } = k;
    k.plate('front', [0, 0.4, W, BASE - 0.6], -4, 0, m.glass, [], 1.5);
    k.plate('front', [0.3, 0.7, W - 0.3, BASE - 0.9], -4.6, -4.1, m.frit, [{ r: [0.6, 29.7, 233.2, 356.5], rad: 1 }], 1.2);
    const grey = o.white ? '#8b8e93' : undefined;
    k.text('front', 'DEEPCOOL', 139.8, 366.6, 4.2, 0.05, { weight: 500, spacing: 0.04, ...(grey ? { color: grey } : {}) });
    sign(k, 'front', 161.2, 366.4, grey ? k.paint(grey) : m.logo, 7.6, 0.02);
    // The steel behind the printed border: a rail along the top and bottom, and the far corner's post.
    for (const v of [4, 361]) k.plate('front', [6, v, W - 5, v + 15], -11, -9.6, m.inner);
    k.box('front', [W - 44, 7, W - 6, BASE - 3], -11, -9.6, m.inner);
    for (const v of [7, 365]) for (const u of [9, W - 18]) k.box('front', [u, v, u + 9, v + 8], -9.6, -4.6, m.rubber);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const f: Rect = [33, 65.5, 418.8, 273];
    k.plate('top', [BACK - 0.7, 0, D - 4.4, W], -1.6, 0, m.shell, [{ r: f, rad: 6 }], 1);
    k.mesh('top', f, -0.9, { k: 'square', p: 1.9, open: 0.46 }, [], 6);
    k.plate('top', [f[0] - 0.5, f[1] - 0.5, f[2] + 0.5, f[3] + 0.5], -0.2, 0.05, m.trim, [{ r: [f[0] + 0.6, f[1] + 0.6, f[2] - 0.6, f[3] - 0.6], rad: 5.4 }], 6.5);
    // The steel under it: small round-ended slots 105 mm apart for 120 mm fans, 125 mm apart for 140 mm ones.
    const slots: Hole[] = [261.4, 156.4, 136.3].flatMap((z) => ([[40.6, 75.6], [140.8, 191], [261.4, 315], [376.4, 411.6]] as Pt[]).map(([a, b]): Hole => ({ r: [a, z - 2.5, b, z + 2.5], rad: 2.5 })));
    const field: Rect = [38, 122.5, 414, 268];
    k.plate('top', [BACK + 2, 5, FRONT - 2, W - 6], -7.4, -6, m.inner, [{ r: field }, ...[56.3, 235].map((x): Hole => ({ c: [x, 96], rad: 1.8 }))]);
    k.mesh('top', field, -6.7, { k: 'hex', p: 7.6, open: 0.7 }, slots, 0, m.inner);
    for (const h of slots) if ('r' in h) lip(k, 'top', h.r, -6.2, 2.4);
    // The ports, along the far side.
    const at = 27.8;
    ports(k, 'top', 'u', at, [['c', 323.2], ['usbY', 338.2], ['usbY', 353.3], ['jack', 368]], 0, true);
    const steel = k.paint(k.shade(-0.1, m.trim), { metalness: 0.5, roughness: 0.45 });
    for (const [x, s] of [[385.9, 4.2], [405.9, 6]] as Pt[]) {
      k.plate('top', [x - s, at - s, x + s, at + s], 0, 0.2, m.dark, [], 0.8);
      k.plate('top', [x - s + 0.7, at - s + 0.7, x + s - 0.7, at + s - 0.7], 0.2, 1.1, steel, [], 0.6);
    }
    k.disc('top', 405.9, at, 0.8, 1.1, 1.2, m.logo);
    const ink = o.white ? { color: '#6d7075' } : {};
    for (const [x, t] of [[317.6, 'TYPE-C'], [331.6, 'USB'], [346.6, 'USB'], [361.8, 'MIC/AUDIO'], [378.4, 'LED'], [396.4, 'POWER']] as const) k.text('top', t, x, at, 2, 0.1, { turn: -Math.PI / 2, weight: 500, ...ink });
    // The tab the dust mesh is pulled off by.
    k.box('top', [17, 231.6, 33, 249.6], 0, 0.8, m.accent);
    k.box('top', [28, 231.6, 33, 249.6], 0.8, 2.5, m.accent);
  },
  bottom(k) {
    const { W, m } = k;
    const f: Rect = [42, 155.5, 409, 245];
    const spans: Pt[] = [[50.2, 100.4], [110.3, 160.5], [170.6, 220.5], [230.7, 280.6], [290.8, 341], [350.8, 401]];
    const slots = [252.8, 147.5].flatMap((z) => spans.map(([a, b]): Hole => ({ r: [a, z - 2.4, b, z + 2.4], rad: 2.4 })));
    const drives = [401, 304.9].flatMap((x) => [235.8, 204, 159.4].map((z): Pt => [x, z]));
    k.plate('bottom', [BACK, 0, FRONT, W], -1.6, 0, m.shell, [{ r: f }, ...slots, ...([[399.7, 124], [399.7, 61.8], [323.2, 124], [323.2, 61.8]] as Pt[]).map((c): Hole => ({ c, rad: 1.7 }))], 1);
    k.mesh('bottom', f, -0.8, HEX, drives.map((c): Hole => ({ c, rad: 5 })));
    // The pressed line round the field, and a plain ring round each hard drive screw's hole.
    k.plate('bottom', [40.6, 139.2, 410, 261.2], 0, 0.35, m.shell, [{ r: [42, 140.6, 408.6, 259.8], rad: 4 }], 5);
    for (const [x, z] of drives) k.plate('bottom', [x - 5.4, z - 5.4, x + 5.4, z + 5.4], -1.6, 0, m.shell, [{ c: [x, z], rad: 2 }], 5.4);
    for (const [x, z] of [[395, 41.8], [284.7, 41.8], [258.7, 86.9], [153.5, 97.1], [32.6, 97.1]] as Pt[]) screw(k, 'bottom', x, z, 0, 3);
    for (const x of [199.9, 169.7, 133.5]) screw(k, 'bottom', x, 54.5, 0, 4);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) glassPanel(k, 'side', [BACK + 0.4, 0.6, D - 4.4, BASE - 0.6], -4, 0, [25, 29.7, 0.4, 23.5]);
    // The frame behind the glass: a rail along the top and the bottom and a post at the back.
    const d = -6.4;
    k.plate('side', [[BACK, 0.5], [427, 0.5], [427, 17.2], [36.9, 17.2], [31.6, 22.5], [31.6, 356.5], [37, 362.6], [427, 362.6], [427, BASE], [BACK, BASE]], d - 1.4, d, m.inner, [[41, 12.7], [409.5, 12.7], [41.5, 368.6], [409.3, 368.6]].map((c): Hole => ({ c: c as Pt, rad: 1.8 })));
    // Screws in the corners, on their slanted pads, and the sockets the glass snaps into.
    for (const pair of [[[33.5, 8.7], [27, 16.5]], [[417.5, 8.2], [424, 16.4]], [[27.8, 362.3], [33.9, 370.4]], [[423, 362.2], [416.8, 370.4]]] as Pt[][]) for (const [x, y] of pair) screw(k, 'side', x, y, d, 3.1);
    for (const y of [21.8, 356.7]) k.disc('side', 21.4, y, 3.7, d, d + 0.6, m.metal, 3);
    for (const y of [10.8, 370.6]) {
      k.plate('side', [371.9, y - 4, 391.6, y + 4], d, d + 0.2, m.dark, [], 1.5);
      k.disc('side', 387.3, y, 4, d + 0.2, d + 1.6, m.rubber);
    }
    // The far panel, square holes in two tall fields.
    const fields: Rect[] = [[37.5, 35.9, 162.6, 345.5], [264.8, 35.9, 389.9, 345.5]];
    k.plate('far', [4.4, 0.4, D - BACK, BASE - 0.4], -1.4, 0, m.shell, fields.map((r) => ({ r })), 1);
    for (const r of fields) {
      k.mesh('far', r, -0.7, { k: 'square', p: 2.89, open: 0.44 });
    }
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // Behind the back plate: the far panel's grip, thumbscrews, the cover over the slots' screws and the ports' rolled edge.
    k.plate('far', [[D - BACK, 132.8], [D - 9, 138.5], [D - 9, 243.5], [D - BACK, 249.2]], -12, -6, m.shell);
    for (const u of [11.7, 273.7]) for (const v of [21.1, 361.4]) {
      k.disc('back', u, v, 4.4, 2.6, 8.1, m.dark, 4.1);
      k.disc('back', u, v, 2.6, 0, 2.6, m.metal);
    }
    k.plate('back', [223, 212.3, 250.9, 365.5], 13.9, BACK, m.shell, [], 2);
    k.box('back', [249.5, 213, 250.9, 365], 0, 13.9, m.shell);
    k.box('back', [223, 213, 224.4, 365], 5, 13.9, m.shell);
    for (const v of [212.3, 364.1]) k.box('back', [216, v, 250.9, v + 1.4], 0, 13.9, m.shell);
    k.box('back', [215.1, 215.2, 223, 362.8], 5, 6.4, m.shell);
    screw(k, 'back', 246.8, 290, BACK, 3.6);
    k.box('back', [151.6, 62.9, 156.2, 216], 0, 6.5, m.shell);
    // Lines pressed into the plate: round each field and slot, the fan's holes and the upright one beside the ports.
    const edge = k.paint(k.shade(-0.3));
    const line = (q: Rect, rad = 3) => k.plate('back', q, 0, 0.12, edge, [{ r: [q[0] + 0.7, q[1] + 0.7, q[2] - 0.7, q[3] - 0.7], rad: rad - 0.4 }], rad);
    for (const q of [[22.3, 20, 83.5, 47.3], [104.4, 20, 264.7, 47.3], [22.3, 244.1, 83.5, 354.4], [98.2, 60, 102.9, 360.4]] as Rect[]) line(q, q[2] - q[0] < 5 ? 2.3 : 3);
    for (const u of [162.8, 267.8]) for (const v of [69.9, 174.9]) line([u - 4.9, v - 9.6, u + 4.9, v + 9.6], 4.8);
    for (const q of [[157.4, 191.9, 267.4, 192.5], [266.8, 192.5, 267.4, 362], [255.6, 204.5, 256.2, 362], [255.6, 361.4, 267.4, 362], [212, 204, 256, 204.6], [211.4, 204.6, 212, 214.6], [157.4, 214.2, 211.4, 214.8], [157.4, 192.5, 158, 214.2], [16.5, 10.2, 269, 10.8], [16.5, 368.9, 269, 369.5]] as Rect[]) k.box('back', q, 0, 0.12, edge);
    for (const [u, v] of [[33, 6.4], [143, 6.4], [253.3, 6.4], [33, 374.6], [143, 374.6], [253.3, 374.6], [94.6, 65.3], [94.6, 243], [94.6, 325]] as Pt[]) screw(k, 'back', u, v, 0);
    if (o.fans('rear')) for (const u of [162.8, 267.8]) for (const v of [70, 175]) screw(k, 'back', u, v, 0, 3.6);
    // Each card slot's screw, under the cover.
    for (let i = 0; i < 7; i++) screw(k, 'side', 10.5, 226.2 + i * 20.32, 215 - W, 3.2);
    // The recess the side fans stand in: its wall, and the plate they are screwed to.
    const wins: Hole[] = ([[28.4, 135.7], [142.4, 255.7], [262.4, 371]] as Pt[]).map(([a, b]) => ({ r: [317.8, a, 407.8, b], rad: 10.6 }));
    const long: Pt[] = [[22.6, 70.3], [75.3, 120.8], [125.8, 171.3], [176.3, 221.8], [226.8, 272.3], [277.3, 322.8], [327.8, 371]];
    const slots: Hole[] = [290.4, 310.3, 415.3].flatMap((x) => long.map(([a, b]): Hole => ({ r: [x - 2.5, a, x + 2.5, b], rad: 2.5 })));
    for (let i = 0; i < 13; i++) slots.push({ r: [297.8, i ? 26.1 + i * 26.97 : 22.6, 302.8, 48.1 + i * 26.97], rad: 2.5 });
    const ties = [49.7, 125.9, 202.4, 356].map((y): Hole => ({ r: [270.8, y - 8, 276, y + 8], rad: 1.5 }));
    k.plate('tray', [STEP, 6.5, 430, 374], -DEEP - 1.4, -DEEP, m.inner, [...wins, ...slots, ...ties, ...[246.8, 326.8].map((y): Hole => ({ c: [269.7, y], rad: 1.7 }))]);
    for (const h of ties) if ('r' in h) k.box('tray', [h.r[0] + 1.4, h.r[1], h.r[2] - 1.4, h.r[3]], -DEEP - 1.4, -DEEP + 1.2, m.inner);
    k.box('tray', [STEP - 1.4, 7, STEP, 374], -DEEP - 1.4, 0, m.inner);
    k.box('tray', [424.6, 6.5, 430, 374], -DEEP, -DEEP + 1.4, m.inner);
    // The drive plate behind the tray, open where the cables come through.
    const drill = [64, 125.7, 154, 215.6].flatMap((x) => [248.9, 325.3].map((y): Pt => [x, y]));
    k.plate('tray', [[30, 235], [STEP - 0.5, 235], [STEP - 0.5, 277], [243, 277], [243, 328], [STEP - 0.5, 328], [STEP - 0.5, 340], [30, 340]], -DRIVES, -DRIVES + 1.4, m.inner, drill.map((c): Hole => ({ c, rad: 1.8 })));
    k.plate('tray', [44, 242.6, 234, 332.4], -DRIVES - 1.2, -DRIVES, m.inner, drill.map((c): Hole => ({ c, rad: 4.4 })), 4);
    for (const [x, y] of drill) k.disc('tray', x, y, 4.2, -DRIVES - 0.4, -DRIVES, m.metal, 4);
    for (const y of [235, 338.6]) k.box('tray', [30, y, STEP - 0.5, y + 1.4], -DRIVES + 1.4, -DRIVES + 12, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'top' || q.zone === 'bottom') q.cut = 1;
  },
};
