/**
 * ASUS's Prime AP202 ARGB: one sheet of glass bent round the front corner, over a base with a light band let into it and an air
 * slot at the back of the band. Read off ASUS's straight-on pictures of the front, the back and both open sides (their
 * motherboard holes set the scale of the tray); sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { arc, line, screw } from './casePa602';
import { ports, thumb } from './caseParts';
import { sideFans, type CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];

/** How tightly the glass and the base turn the front corner on the glass side. */
const BEND = 22;
/** The underside of the lid, the glass's lower edge, the light band's edges and the base's underside. */
const LID = 10;
const SILL = 323;
const BAND: Pt = [345, 370];
const FLOOR = 440;
/** Where the band ends: from the back on the glass side, and across the front. */
const BAND_ENDS: Pt = [28, 193];
/** The see-through part of the glass: from the back, from the top, across the front, and down to. */
const CLEAR: Rect = [27, 36, 194, 296];
/** The middles of the fans beside the board. */
const FANS: [number, number, number] = [359, 129.5, 252.5];

const FINE: Pattern = { k: 'round', p: 3, open: 0.4 };
const HOLES = (at: Pt, open = 0.36): Pattern => ({ k: 'round', p: 10.4, q: 12.2, open, at });

export const AP202_TRAY: TrayDetails = {
  open: [
    { r: [49, 83.5, 206, 213.5], rad: 6 },
    { r: [50, 34, 137.5, 57], rad: 6 },
    { r: [155, 31.5, 243.5, 57], rad: 6 },
    { r: [264, 82, 290.5, 215], rad: 5 },
    { r: [264, 231, 290.5, 319], rad: 5 },
    { r: [48, 297, 138.5, 320], rad: 6 },
    { r: [155, 297, 243.5, 320], rad: 6 },
    // The fans' frame stands behind this one.
    { r: [297.5, 61, 419, 319], rad: 2 },
  ],
  tiesU: [[93, 66, 20], [198, 66, 20], [274, 66, 14], [93, 275, 20], [198, 275, 20], [93, 332, 20], [198, 332, 20]],
  tiesV: [[28.5, 107, 19], [28.5, 194, 19], [28.5, 310, 19]],
  taps: [[216.5, 125.5], [249, 125.5], [216.5, 240], [249, 240], [184.5, 267]],
  holes: [[232.5, 125.5, 2.6], [232.5, 240, 2.6]],
  screws: [[24, 332], [54, 336], [156, 332], [171, 336]],
  press: [
    [[18, 78], [42, 78], [42, 214], [18, 214]],
    [[36, 227], [36, 289], [79, 289], [79, 270], [109, 270], [109, 289], [179, 289], [179, 262], [212, 262], [212, 289], [259, 289], [259, 227]],
    [210, 78, 259, 215],
  ],
  etch: [['ITX', 70, 238, 5], ['M-ATX  M', 82, 247, 5]],
};

/** Round the bent corner, `g` mm in from the outside: from `x0` on the glass side to `u1` across the front [from the back, from the far side]. */
function path(k: CaseKit, g: number, x0: number, u1: number): Pt[] {
  const { D, W } = k;
  const r = Math.max(0.5, BEND - g);
  const n = 12;
  return [[x0, W - g], ...Array.from({ length: n + 1 }, (_, i): Pt => [D - g - r + r * Math.sin((i * Math.PI) / 2 / n), W - g - r + r * Math.cos((i * Math.PI) / 2 / n)]), [D - g, W - u1]];
}
/** An upright sheet following that line, `t` mm thick, from one height to another. */
const sheet = (k: CaseKit, g: number, t: number, [x0, u1]: Pt, [y0, y1]: Pt, m: THREE.Material) => k.plate('top', [...path(k, g, x0, u1), ...path(k, g + t, x0, u1).reverse()], -y1, -y0, m);
/** The lid and the floor from above: the bent corner, and a small radius on the far side. */
const outline = (k: CaseKit, r = 3): Pt[] => [[0, 0], ...arc(k.D - r, r, r, -90, 0), ...path(k, 0, 0, 100).slice(1, -1).reverse(), [0, k.W]];

export const PRIME_AP202: CaseStyle = {
  paleFilter: 1,
  front1: 432,
  trayEnd: 428,
  trayPast: 1,
  back: {
    slots: 4,
    vent: HOLES([121, 72.5]),
    // The fan's screws slide in slots beside the narrower ends.
    ventPts: [[118, 70], [200, 70], [200, 102], [214.5, 110], [214.5, 166], [200, 175], [200, 206], [118, 206], [118, 175], [103.5, 166], [103.5, 110], [118, 102]],
    covers: { k: 'round', p: 5.3, q: 9.2, open: 0.5 },
    areas: [{ r: [166, 221, 204, 299], p: HOLES([169, 226], 0.5), rad: 3 }],
    slotW: 105,
    cuts: ([[106.5, 85], [211.5, 85], [106.5, 190.5], [211.5, 190.5]] as Pt[]).map(([z, y]): Hole => ({ r: [z - 2.2, y - 0.5, z + 2.2, y + 11.5], rad: 2.2 })),
    sunk: { d: 10, pts: [[38, 54.5], [86.5, 54.5], [86.5, 215.6], [151, 215.6], [151, 301], [38, 301]] },
    screws: [],
  },
  tray: { bottom: 341 },
  shroud: { top: [0, 1, 2].map((i) => ({ r: [36 + i * 123, 70, 150 + i * 123, 190] as Rect, p: { k: 'round', p: 6, open: 0.5 } as Pattern, rad: 4 })), side: [], open: 1 },
  front(k, _L, o) {
    const { W, m } = k;
    // The base: a bent sheet over the band and one under it, closed at both ends of the band.
    const all: Pt = [0, W - 2.5];
    sheet(k, 0, 2, all, [SILL + 1, BAND[0]], m.shell);
    sheet(k, 0, 2, all, [BAND[1], FLOOR], m.shell);
    const [mid, r] = [(BAND[0] + BAND[1]) / 2, (BAND[1] - BAND[0]) / 2];
    const [a, b] = BAND_ENDS;
    k.plate('side', [[0, BAND[0]], ...arc(a + r, mid, r, 270, 90, 10), [0, BAND[1]]], -2, 0, m.shell);
    k.plate('front', [[W - 2.5, BAND[0]], ...arc(b - r, mid, r, -90, 90, 10), [W - 2.5, BAND[1]]], -2, 0, m.shell);
    // The band slopes up and in to the air slot, lit from the slot's edge.
    const ends: Pt = [a - 1, b + 1];
    const deep = 20;
    const at = (g: number, y: number) => path(k, g, ...ends).map(([x, z]): P3 => [x, y, z]);
    k.skin([at(deep, BAND[0] + 8), at(1.5, BAND[1])], o.light());
    sheet(k, deep + 1, 1, ends, [BAND[0], BAND[0] + 8.5], m.rubber);
    k.plate('top', [...path(k, 1.8, ...ends), ...path(k, deep + 2, ...ends).reverse()], -BAND[0] - 1, -BAND[0], m.inner);
    for (const x of [268.5, 394]) k.box('side', [x - 1.2, BAND[0], x + 1.2, BAND[0] + 9.5], -15, -13, m.metal);
    for (const u of [40, 97]) k.box('front', [u - 1.2, BAND[0], u + 1.2, BAND[0] + 9.5], -15, -13, m.metal);
    // The steel frame behind the glass: rails over and under it that follow the bend, and a wall behind its dark edge.
    sheet(k, 6, 1.2, [18, W - 6], [LID + 1, 31], m.inner);
    sheet(k, 6, 1.2, [18, W - 6], [304, SILL], m.inner);
    k.plate('front', [197, 31, W - 3, 304], -9, -7.8, m.inner);
  },
  top(k) {
    const { W, m } = k;
    // A lid with a mesh let into it, and the ports along the strip beside it.
    const r: Rect = [16, 45, 426, W - 14];
    k.plate('top', outline(k), -LID, 0, m.shell, [{ r, rad: 14 }]);
    k.mesh('top', [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1], -1.4, FINE, [], 14);
    k.plate('top', r, -0.9, -0.2, m.shell, [{ r: [r[0] + 1.6, r[1] + 1.6, r[2] - 1.6, r[3] - 1.6], rad: 12.6 }], 14);
    const z = 21;
    k.plate('top', [398.5, z - 7.5, 413.5, z + 7.5], 0, 0.15, m.dark, [], 3.6);
    k.plate('top', [399, z - 7, 413, z + 7], 0.15, 0.7, m.shell, [], 3.4);
    k.ring('top', 406, z, 1.8, 0.3, 0.7, m.logo);
    ports(k, 'top', 'u', z, [['usb', 388], ['usb', 373], ['c', 358.5], ['jack', 344]], 0, true);
    k.plate('top', [325, z - 4.8, 329.4, z + 4.8], 0, 0.5, m.trim, [], 2.2);
  },
  bottom(k, _L, _o) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    const f: Rect = [22, 40, 162, 172];
    k.plate('bottom', outline(k), d - 1.5, d, m.shell, [{ r: f, rad: 3 }]);
    k.mesh('bottom', f, d - 0.7, { k: 'square', p: 5, open: 0.5 }, [], 3);
    // The power supply's own filter.
    k.plate('bottom', [f[0] - 6, f[1] - 6, f[2] + 6, f[3] + 6], d, d + 2.2, m.dark, [{ r: f, rad: 3 }], 4);
    k.mesh('bottom', f, d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // Feet that slope in on every side.
    const tall = k.H - FLOOR;
    for (const [x0, x1, a, b] of [[2, 74, 13, 62], [369, 438, 381, 427]] as const) for (const far of [true, false]) {
      const [z0, z1, c, e] = far ? [2, 30, 5, 19] : [W - 30, W - 2, W - 19, W - 5];
      k.taper('bottom', [x0, z0, x1, z1], [a, c, b, e], d, d + tall - 1.5, m.shell);
      k.box('bottom', [a + 2, c + 1.5, b - 2, e - 1.5], d + tall - 1.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    // The bent glass with its printed edge: bands along the top and bottom, a strip at the back and one down the front's far side.
    const all: Pt = [0.5, W - 2.5];
    sheet(k, 0, 4, all, [LID + 0.6, SILL], m.glass);
    const frit = k.paint(o.white ? '#dde6e6' : '#08090b', { roughness: 0.3 });
    const [x0, y0, u1, y1] = CLEAR;
    sheet(k, 4.1, 0.6, all, [LID + 0.6, y0], frit);
    sheet(k, 4.1, 0.6, all, [y1, SILL], frit);
    const r = 9;
    k.plate('side', [[0.5, y0], [x0 + r, y0], ...arc(x0 + r, y0 + r, r, 270, 180), ...arc(x0 + r, y1 - r, r, 180, 90), [x0 + r, y1], [0.5, y1]], -4.7, -4.1, frit);
    k.plate('front', [[W - 2.5, y0], [u1 - r, y0], ...arc(u1 - r, y0 + r, r, -90, 0), ...arc(u1 - r, y1 - r, r, 0, 90), [u1 - r, y1], [W - 2.5, y1]], -4.7, -4.1, frit);
    k.text('front', 'ASUS PRIME CASE', 215, 164, 7, 0.1, { weight: 500, spacing: 0.72, turn: Math.PI / 2, color: o.white ? '#8b979a' : '#8e9196' });
    // The far panel, perforated in front of the fans inside a fine line that runs on to the back.
    const mesh: Pt[] = [[14, 33], [113, 33], ...arc(71, 276, 42, 0, 90, 8), [14, 318]];
    k.plate('far', [2, LID + 0.6, D, FLOOR], -2, 0, m.shell, [{ pts: mesh }], 1);
    k.mesh('far', mesh, -1, { k: 'round', p: 4.4, open: 0.4 });
    const ink = k.paint(k.shade(o.white ? -0.35 : 1.4));
    const thin = (pts: Pt[], w = 0.7) => pts.slice(1).forEach(([x, y], i) => {
      const [p, q] = pts[i]!;
      const n = Math.hypot(x - p, y - q);
      const [s, t] = [((q - y) / n) * (w / 2), ((x - p) / n) * (w / 2)];
      k.plate('far', [[p + s, q + t], [x + s, y + t], [x - s, y - t], [p - s, q - t]], 0, 0.08, ink);
    });
    thin([[117, 30], ...arc(72, 284, 45, 0, 90, 10)]);
    thin([[14, 329], [405, 329]]);
    k.text('far', 'ASUS PRIME', 359, 322.5, 4.8, 0.08, { weight: 500, spacing: 1.05, color: k.shade(o.white ? -0.35 : 1.4) });
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The post at the back of the glass side, with its corner plates.
    k.plate('side', [k.rx, LID + 1, 19.5, SILL], -7.2, -6, m.inner);
    for (const [x, y] of [[14, 25.5], [21, 18.5], [12, 309], [12, 319], [74.5, 318], [224, 318], [307, 318]] as Pt[]) screw(k, 'side', x, y, -6);
    // Along both rails: the glass's catches, the holes for its pins and the filter's tabs.
    const clip = ([a, b, c, d]: Rect) => {
      k.plate('side', [a, b, c, d], -6, -5.2, m.inner, [], 1.5);
      for (const u of [0.32, 0.5, 0.68]) k.box('side', [a + (c - a) * u - 0.8, b + 1.6, a + (c - a) * u + 0.8, d - 1.6], -5.2, -5, m.dark);
    };
    for (const q of [[205, 15.5, 228, 24.5], [343, 15.5, 366, 24.5], [185, 311.5, 207, 320.5], [350, 311.5, 372, 320.5]] as Rect[]) clip(q);
    for (const y of [20.3, 316]) k.disc('side', 379.5, y, 2.5, -6, -5.8, m.dark);
    for (const y of [20.5, 312]) k.plate('side', [386, y - 4.5, 402, y + 4.5], -6, -5.3, m.inner, [{ c: [391, y], rad: 1.4 }, { c: [397, y], rad: 1.4 }], 4.4);
    for (const x of [37.5, 152.5, 262.5, 334]) (k.plate('side', [x - 8.5, 314.5, x + 8.5, SILL], -6, -5.3, m.inner, [], 1), k.disc('side', x, 319, 1.2, -5.3, -5.2, m.dark));
    // The far side's frame.
    const g = (q: Rect): Rect => [D - q[2], q[1], D - q[0], q[3]];
    k.plate('far', [6, LID + 2, D - 3, FLOOR - 2], -5, -3.8, m.inner, [{ r: g([18.5, 28, 422, 432]), rad: 3 }], 2);
    for (const [x, y] of [[13, 27], [20, 19.5], [37, 19.5], [117, 19.5], [202, 19.5], [306.5, 19.5], [392, 19], [13.5, 421.5], [20, 428.5], [427, 427], [427, 433], [426, 33.5]] as Pt[]) screw(k, 'far', D - x, y, -3.8);
    for (const x of [68, 267, 415]) k.plate('far', g([x - 9, 15, x + 9, 23.5]), -3.8, -3.2, m.inner, [{ r: g([x - 3.5, 16.5, x + 3.5, 22]), rad: 0.8 }], 1.5);
    // The roof: open under the mesh, with rows of slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const v of [79.8, 97.5, 203.4]) for (let i = 0; i < 6; i++) slots.push({ r: [24 + i * 64, v - 2.4, 78 + i * 64, v + 2.4], rad: 2.4 });
    k.plate('top', [3, 6, 412, W - 8], -31.2, -30, m.inner, [{ r: [24, 105, 398, 196], rad: 4 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // The frame the two fans beside the board stand in, and the cover over their wiring.
    sideFans(k, [298, 60, 418.5, 320], FANS[0], [FANS[1], FANS[2]], 28);
    k.box('tray', [293, 19, 408, 47], 0, 13, m.inner);
    k.plate('tray', [293, 47, 405, 58], 0, 1.4, m.inner, [], 1.5);
    for (const x of [303, 392.5]) screw(k, 'tray', x, 54, 1.4);
    // Straps over the cables behind the tray.
    const strap = o.white ? k.paint('#d4d5d4', { roughness: 0.9 }) : m.rubber;
    for (const y of [126, 243]) k.plate('tray', [204, y - 8, 266, y + 8], -13, -11.5, strap, [], 1.5);
    // Two drive trays in the front of the base, on their rails.
    for (const y of [384, 411]) {
      k.plate('top', [283, 40, 386, 142], -y - 1.4, -y, m.inner, [{ r: [296, 60, 328, 122], rad: 2 }, { r: [340, 60, 372, 122], rad: 2 }]);
      for (const x of [277, 387]) k.box('far', g([x, y - 13, x + 7, y + 9]), -144, -38, m.inner);
    }
    // The filter lying on the power supply cover, with its six clips.
    const lie = k.H - 460 + 316;
    k.plate('top', [30, 62, 402, 198], -lie + 0.1, -lie + 1.6, m.inner, [{ r: [36, 68, 396, 192], rad: 6 }], 8);
    k.mesh('top', [36, 68, 396, 192], -lie + 1, { k: 'square', p: 1.6, open: 0.55 }, [], 6, m.inner);
    // The back: screws, the pressed lines, the panels' thumbscrews.
    for (const [z, y] of [[17, 15], [118, 15], [218, 15], [29, 33], [42, 48], [81, 48], [29, 81], [29, 179], [29, 281], [116.5, 212], [156, 240], [156, 281], [29, 332], [67, 333], [136, 333], [217, 333], [66, 341], [136, 341], [199, 352], [43, 437], [193, 437]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const y of [56, 288]) thumb(k, 'back', W - 12.5, y, 9);
    line(k, 'back', [[23, 348], [172, 348], [180, 356], [180, 430]], 0, 1.2, false);
    line(k, 'back', [[218, 20], [218, 322]], 0, 0.8, false);
    for (const z of [106.5, 211.5]) for (const y of [73, 178.5]) line(k, 'back', [[z - 5, y + 4], [z - 1, y], [z + 1, y], [z + 5, y + 4], [z + 5, y + 21], [z + 1, y + 25], [z - 1, y + 25], [z - 5, y + 21]], 0, 0.7);
  },
};
