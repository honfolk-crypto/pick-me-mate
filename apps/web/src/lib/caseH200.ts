/**
 * Thermaltake's H200 TG RGB: a mid tower with a plain front that steps in down the glass side, where a strip of light runs
 * round a row of fins, a glass door on two hinges, and a filter over the roof's honeycomb. Read off the line drawings in
 * the manual, laid flat from two angles, with the front frame, the back and the drive cage off basic-tutorials' photos;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { frame, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];
const [D, W, H] = [416, 210, 454];
/** The back panel, the front of the frame, where the glass and the front step in, and the frame's lower edge. */
const [REAR, STEEL, STEP, FLOOR] = [9, 383, 398, H - 17];
/** The power supply's cover: its top, where it opens for a radiator, and its front end. */
const [COVER, OPEN, END] = [334.6, 309, 367];
/** The raised strip beside the board, for a pump or a reservoir: how far it stands from the far side. */
const STRIP = 34.6;
/** Where the front's edge turns in and out again, going down. */
const [IN0, IN1, OUT0, OUT1] = [50.5, 62, 382, 395];

const FINE: Pattern = { k: 'square', p: 1.7, open: 0.5 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const H200_TRAY: TrayDetails = {
  open: [{ r: [57, 41, 247, 185], pts: [[73, 41], [243, 41], [247, 45], [247, 157], [220, 185], [61, 185], [57, 181], [57, 58]] }],
  cuts: [
    { pts: [[35, 17.6], [75, 17.6], [75, 24], [70, 29], [35, 29]] },
    ...[[70, 135], [160, 225], [250, 314]].map(([a, b]): Hole => ({ r: [300.6, a!, 303.4, b!], rad: 1 })),
  ],
  tiesU: [[100, 29, 20], [280, 29, 20], [41, 326, 16], [160, 326, 20], [280, 326, 20]],
  tiesV: [[42, 53, 20], [42, 163, 20], [287, 147, 20], [287, 237, 20]],
  taps: [[39, 290.6], [273, 290.6]],
};

/** The back's honeycomb, row by row: how many cells in each. */
const COMB: Hole[] = [7, 8, 7, 10, 9, 10, 9, 10, 9, 10, 7, 8, 7].flatMap((n, j) => Array.from({ length: n }, (_, i): Hole => {
  const [z, y] = [135.5 + (i - (n - 1) / 2) * 12, 103 + (j - 6) * 10.4];
  return { pts: Array.from({ length: 6 }, (_, q): Pt => [z + 6.1 * Math.sin((q * Math.PI) / 3), y + 6.1 * Math.cos((q * Math.PI) / 3)]) };
}));

/** The edge of the front on the glass side, `a` mm further out: down the front [from the glass side, down]. */
const edge = (a: number): Pt[] => [[14 - a, 1], [14 - a, IN0 + a * 0.4], [28 - a, IN1 + a * 0.4], [28 - a, OUT0 - a * 0.4], [14 - a, OUT1 - a * 0.4], [14 - a, FLOOR - 0.6]];
/** The strip's colours down the front, as in Thermaltake's pictures. */
const GLOW: [number, string][] = [[0, '#ff5a86'], [50, '#ff5a52'], [80, '#ffa53d'], [120, '#ffe14a'], [160, '#b9f04c'], [205, '#4ee07c'], [250, '#48e6dc'], [300, '#5cc0ff'], [350, '#7f8dff'], [395, '#c06cff'], [FLOOR, '#ff62d6']];
const glow = (y: number): string => {
  const i = Math.max(1, GLOW.findIndex(([v]) => v >= y));
  const [[a, p], [b, q]] = [GLOW[i - 1]!, GLOW[i]!];
  const t = Math.min(1, Math.max(0, (y - a) / (b - a)));
  const part = (s: string, n: number) => parseInt(s.slice(n, n + 2), 16);
  return `#${[1, 3, 5].map((n) => Math.round(part(p, n) * (1 - t) + part(q, n) * t).toString(16).padStart(2, '0')).join('')}`;
};
const lit = (k: CaseKit, y: number) => k.paint(glow(y), { emissive: glow(y), emissiveIntensity: 0.75, roughness: 0.5 });

export const H200: CaseStyle = {
  front1: STEEL,
  trayEnd: 304,
  back: {
    slots: 7,
    slotW: 106,
    covers: { k: 'round', p: 4.4, open: 0.6 },
    vent: { k: 'hex', p: 12, open: 0.78, at: [135.5, 103] },
    ventOpen: 1,
    ventScrews: at([83.3, 188.7], [57.5, 162.5]),
    cuts: [...COMB, ...[83.3, 188.7].flatMap((z) => [[40, 57], [150, 167.4]].map(([a, b]): Hole => pill([z - 2, a!, z + 2, b!])))],
    outline: [[4.5, 1], [205.5, 1], [205.5, FLOOR - 1], [4.5, FLOOR - 1]],
    sunk: { d: 15, pts: [[15.6, 21], [64.4, 21], [64.4, 181], [129.6, 181], [129.6, 333.6], [15.6, 333.6]] },
    screws: [],
  },
  tray: { outline: [[32, 17.4], [304, 17.4], [304, 336], [32, 336]] },
  shroud: { edge: 7.4, side: [{ r: [33, 350, 195, 416], rad: 3 }], top: [{ r: [86, 28.6, 147, 54.6], rad: 4 }, { r: [238, 28.6, 299, 54.6], rad: 4 }] },
  front(k) {
    const { m } = k;
    // The front: one plain panel, its edge on the glass side stepped in.
    k.plate('front', [...edge(0), [W - 1.4, FLOOR - 0.6], [W - 1.4, 1]], -3, -0.4, m.shell);
    const wide = (x0: number, x1: number): Pt[] => [[x0, 1], [x1, 1], [x1, W - 14], [408, W - 11], [408, W - 4.6], [x0, W - 4.6]];
    k.plate('top', wide(STEEL + 0.5, 413), -1.6, 0, m.shell);
    k.plate('bottom', wide(STEEL + 0.5, 413), -1.8, -0.4, m.shell);
    k.plate('far', [3, 0.6, D - STEEL - 0.5, FLOOR - 0.6], -1.6, 0, m.shell, [], 0.8);
    k.box('back', [2, 2, W - 5, FLOOR - 2], REAR - STEEL - 2.6, REAR - STEEL - 1, m.dark);
    // The light round it, then the grooved plastic beside the glass above and below the fins.
    for (const [a, b, n] of [[1, IN0, 3], [IN0, IN1, 1], [IN1, OUT0, 16], [OUT0, OUT1, 1], [OUT1, FLOOR - 0.6, 3]] as const) {
      const u = (y: number, d: number) => (y <= IN0 || y >= OUT1 ? 14 : y >= IN1 && y <= OUT0 ? 28 : 21) - d;
      for (let i = 0; i < n; i++) {
        const [p, q] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
        const [s, t] = n === 1 ? [a === IN0 ? 14 : 28, a === IN0 ? 28 : 14] : [u((p + q) / 2, 0), u((p + q) / 2, 0)];
        k.plate('front', [[s - 3, p], [s, p], [t, q], [t - 3, q]], -9, -1.2, lit(k, (p + q) / 2));
      }
    }
    for (const [a, b] of [[1, IN0 + 1], [OUT1 - 1, FLOOR - 0.6]] as Pt[]) {
      k.plate('front', [4.4, a, 11, b], STEP - D, -6, m.trim);
      k.box('front', [6.9, a, 7.7, b], -6, -5.9, k.paint(k.shade(-0.5)));
    }
    // The recess: a floor with armour lines, two slanted ends, and the wall of fins looking to the glass.
    const deep = STEP - D;
    k.plate('front', [[4.4, IN0], [11, IN0], [27, IN1], [27, OUT0], [11, OUT1], [4.4, OUT1]], deep - 1.4, deep, m.trim);
    const cut = k.paint(k.shade(-0.55));
    for (let i = 0; i < 6; i++) {
      const y = IN1 + 14 + i * 51;
      line(k, 'front', [[5, y - 8], [12, y + 2], [12, y + 30], [22, y + 44], [22, y + 52]], deep, 0.5, false);
      k.plate('front', [[15, y + 2], [16, y + 2], [16, y + 25], [23, y + 35], [23, y + 36.4], [15, y + 25.4]], deep, deep + 0.1, cut);
    }
    const z = (u: number) => W - u;
    k.quad([[STEP, IN0, z(4.4)], [STEP, IN0, z(11)], [408, IN0, z(11)], [408, IN0, z(4.4)]], m.trim);
    k.quad([[STEP, IN0, z(11)], [STEP, IN1, z(27)], [412, IN1, z(27)], [412, IN0, z(11)]], m.trim);
    k.quad([[STEP, OUT1, z(11)], [STEP, OUT0, z(27)], [412, OUT0, z(27)], [412, OUT1, z(11)]], m.trim, true);
    k.quad([[STEP, OUT1, z(4.4)], [STEP, OUT1, z(11)], [408, OUT1, z(11)], [408, OUT1, z(4.4)]], m.trim, true);
    k.slotted('side', [STEP, IN1, 412, OUT0], -27, m.trim, Array.from({ length: 58 }, (_, i): Hole => ({ r: [STEP + 0.7, 68 + i * 5.3, STEP + 7.6, 70.9 + i * 5.3], rad: 1 })));
    k.mesh('side', [STEP, IN1 + 2, 408, OUT0 - 2], -29.4, FINE, [], 0, m.dark);
    // The old Tt, slanted, lit from behind.
    const ink = lit(k, 412);
    const slant = (pts: Pt[]): Pt[] => pts.map(([u, y]) => [u + (420 - y) * 0.24, y]);
    k.plate('front', slant([[28, 407], [37, 407], [37, 409.6], [34, 409.6], [34, 420], [31, 420], [31, 409.6], [28, 409.6]]), -0.4, 0, ink);
    k.plate('front', slant([[38.4, 407.6], [41, 407.6], [41, 410.6], [43.6, 410.6], [43.6, 412.8], [41, 412.8], [41, 417.6], [43.4, 417.6], [43.4, 420], [39.4, 420], [38.4, 418.8]]), -0.4, 0, ink);
    // The steel behind it: slots for three 120 mm or two 140 mm fans round one tall opening, and the front's catches.
    const mid = 105.2;
    const half: Pt[] = [[43.6, 51], [43.6, 68.8], [59.8, 80.5], [59.8, 142.6], [43.6, 155.4], [43.6, 198.7], [59.8, 211.4], [59.8, 272.5], [43.6, 285], [43.6, 328.6], [57.6, 338.8], [57.6, 389.7], [43.6, 402.4], [43.6, 419]];
    const slots: [number, number, number][] = [[62.3, 55, 70], [52.3, 55, 70], [62.3, 147, 166.6], [52.3, 156, 192], [62.3, 181, 201], [62.3, 272.5, 292], [52.3, 288, 316], [62.3, 307, 326], [62.3, 400, 414], [52.3, 400, 414]];
    const e = STEEL - D;
    k.plate('front', [4.5, 17.4, W - 4.5, FLOOR - 1], e - 1.2, e, m.inner, [
      { r: [34, 22, 146, 38], rad: 1 },
      { pts: [...half.map(([u, y]): Pt => [mid + u, y]), ...[...half].reverse().map(([u, y]): Pt => [mid - u, y])] },
      ...[-1, 1].flatMap((s) => slots.map(([u, a, b]): Hole => pill([mid + s * u - 2.4, a, mid + s * u + 2.4, b]))),
      ...[13.4, 196.6].flatMap((u): Hole[] => [...[45, 212, 375].map((y): Hole => ({ r: [u - 4.6, y, u + 4.6, y + 21], rad: 0.6 })), ...[34, 111, 159, 194, 285, 331, 407, 421].map((y): Hole => ({ c: [u, y], rad: 3.4 }))]),
    ]);
    k.plate('front', [4.5, 1, W - 4.5, 17], e - 1.2, e, m.inner);
    line(k, 'front', [[26, 46], [180, 46], [184, 50], [184, 420], [180, 424], [26, 424], [22, 420], [22, 50]], e, 0.8);
    for (const [u, y] of [[26, 12.6], [84, 13.6], [130, 13], [171.6, 13], [29, 197], [183.6, 180], [29, 247], [184, 247], [33, 343], [180, 335], [28.6, 400], [184, 400]] as Pt[]) k.disc('front', u, y, 1.9, e, e + 0.5, m.dark);
  },
  top(k, _L, o) {
    const { m } = k;
    const r: Rect = [36, 20.4, 326, 190.6];
    // The lid: a well pressed in it, honeycomb with the fans' slots cut through, and a filter held by magnets.
    k.plate('top', [REAR, 0.6, STEEL, W - 4.6], -1.4, 0, m.shell, [{ r, rad: 8 }], 0.6);
    const long: Hole[] = [[42, 78], [158, 204], [282, 318]].flatMap(([a, b]) => [181.3, 76.3, 54].map((z): Hole => pill([a!, z - 2.4, b!, z + 2.4])));
    k.mesh('top', r, -2.4, { k: 'hex', p: 11, open: 0.78 }, long, 8);
    frame(k, 'top', [r[0] + 5, r[1] + 5, r[2] - 5, r[3] - 5], 5, -2.6, -2.2, m.shell);
    const net = o.white ? k.paint('#3a3c41', { roughness: 0.8 }) : m.dark;
    k.mesh('top', [r[0] + 0.8, r[1] + 0.8, r[2] - 0.8, r[3] - 0.8], -0.5, FINE, [], 7, net);
    // Headphones, microphone, two USB 3, the light's button, reset, drive lamp, power.
    const x = 363;
    ports(k, 'top', 'v', x, [['jack', 30.5], ['jack', 42.5], ['usb3', 55.6], ['usb3', 69.6]], 0.05, true);
    const ring = k.paint(o.white ? '#a9abaf' : '#8e9196', { metalness: 0.6, roughness: 0.35 });
    k.disc('top', x, 180.4, 11.6, 0, 0.3, m.dark);
    k.disc('top', x, 180.4, 11, 0.3, 1.1, ring, 10.6);
    k.disc('top', x, 180.4, 9.2, 1.1, 1.6, m.trim, 8.8);
    for (const [z, q] of [[140.6, 4.6], [152.4, 2.9]] as Pt[]) (k.disc('top', x, z, q, 0, 0.3, m.dark), k.disc('top', x, z, q - 0.6, 0.3, 1.1, m.trim));
    k.disc('top', x, 162.6, 1.4, 0, 0.2, k.paint('#3e4b63', { roughness: 0.4 }));
    const ink = { weight: 600, spacing: 0, color: o.white ? '#6f7278' : '#c9cbd0', turn: Math.PI / 2 };
    for (const [s, z] of [['USB3.0', 55.6], ['USB3.0', 69.6], ['RGB', 140.6]] as [string, number][]) k.text('top', s, x + 11.6, z, 2, 0.1, ink);
    for (const z of [30.5, 42.5, 152.4, 162.6]) k.ring('top', x + 11.6, z, 1.5, 0.25, 0.1, k.paint(ink.color));
  },
  bottom(k, _L, o) {
    const { m } = k;
    const comb: Rect = [28.6, 57, 349.4, 140];
    k.plate('bottom', [REAR, 1, STEEL, W - 5], -1.8, -0.4, m.shell, [
      { r: comb, rad: 1 },
      ...[[52, 82], [156, 192], [264, 300]].flatMap(([a, b]) => [42, 151].map((z): Hole => pill([a!, z - 3, b!, z + 3]))),
      ...[128, 232, 336].flatMap((a) => [33, 149].map((p): Hole => ({ r: [a, p, a + 20, p + 12], rad: 0.8 }))),
      ...[[46, 66], [186, 206], [326, 346]].map(([a, b]): Hole => ({ r: [a!, W - 11, b!, W - 7], rad: 0.8 })),
    ]);
    k.mesh('bottom', comb, -1.2, { k: 'hex', p: 19, open: 0.8 });
    // The filter that slides out at the back, in its own frame.
    frame(k, 'bottom', comb, 5, -0.4, 2, m.dark);
    k.mesh('bottom', comb, 0.4, FINE, [], 0, m.dark);
    k.plate('bottom', [REAR + 1, 62, 24, 136], -0.4, 2.4, m.dark, [{ r: [13, 80, 20, 118], rad: 1 }], 1);
    for (const [x, z] of at([84, 310], [184])) k.disc('bottom', x, z, 3, -0.4, -0.3, m.dark);
    const foot = o.white ? m.shell : k.paint('#3a3c40', { metalness: 0.7, roughness: 0.35 });
    for (const [x, z] of at([51, 346], [27, W - 27])) {
      k.disc('bottom', x, z, 18.6, -0.4, 14, foot, 18.2);
      k.disc('bottom', x, z, 17, 14, 17, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    // The door: glass with a black border, cut back beside the fins, on two hinges.
    const black = k.paint('#0d0e10', { roughness: 0.3 });
    const door: Pt[] = [[REAR, 0.6], [411.6, 0.6], [411.6, IN0 - 1], [STEP, IN1 + 2.4], [STEP, OUT0 - 6], [411.6, OUT1 - 5], [411.6, FLOOR - 0.6], [REAR, FLOOR - 0.6]];
    if (!o.open) {
      k.plate('side', door, -4, 0, m.glass);
      k.plate('side', door, -4.5, -4.1, black, [{ r: [27, 18, 364, 419], rad: 0.8 }]);
      for (const y of [70, 239, 392]) k.disc('side', 375.4, y, 3, -4.6, -4.05, k.paint('#b9bcc0', { roughness: 0.5 }));
    }
    for (const [a, b] of [[4.6, 33], [404, 433]] as Pt[]) {
      k.box('side', [2.4, a, REAR, a + 13.6], -5.6, 0, m.dark);
      k.box('side', [2.4, a + 14.4, REAR, b], -5.6, 0, m.dark);
      k.plate('back', [W - 13.4, a, W - 4, b], 0, 1.4, m.dark, [], 1);
      for (const y of [a + 5.4, b - 5.4]) screw(k, 'back', W - 9.6, y, 1.4);
    }
    // The far panel: plain steel, folded round the back, with a grip and two thumbscrews.
    k.plate('far', [D - STEEL, 0.6, D - REAR, FLOOR - 0.6], -1.4, 0, m.shell, [], 0.6);
    k.plate('back', [0.6, 1, 12, FLOOR - 1], 0, 1.2, m.shell);
    k.plate('back', [[1, 172], [3, 170], [6, 170], [9.4, 178], [9.4, 262], [6, 270], [3, 270], [1, 268]], 1.2, 5.4, m.trim);
    for (const y of [26.6, 414]) thumb(k, 'back', 4.6, y, 7);
    // The steel round both openings: hinge and panel screws, slots for the panels' hooks.
    for (const f of ['side', 'far'] as const) {
      const x = (q: number) => (f === 'side' ? q : D - q);
      const d = f === 'side' ? -5.2 : -3;
      const span = (a: number, b: number, c: number, e: number): Hole => ({ r: [Math.min(x(a), x(c)), b, Math.max(x(a), x(c)), e], rad: 0.8 });
      k.plate(f, ([[REAR + 1, 1], [STEEL - 1, 1], [STEEL - 1, FLOOR - 1], [REAR + 1, FLOOR - 1]] as Pt[]).map(([p, q]): Pt => [x(p), q]), d - 1.2, d, m.inner, [
        { pts: ([[27, 20], [30, 17], [364, 17], [367, 20], [367, 417], [364, 420], [30, 420], [27, 417]] as Pt[]).map(([p, q]): Pt => [x(p), q]) },
        ...[46, 186, 326].flatMap((a) => [span(a, 6, a + 20, 10), span(a, 427, a + 20, 431)]),
        ...[84, 310].map((a): Hole => ({ c: [x(a), 429], rad: 3 })),
        ...[350, 362, 380].flatMap((y) => [span(13, y, 19, y + 6)]),
      ]);
      line(k, f, ([[REAR + 1, 16.4], [STEEL - 1, 16.4]] as Pt[]).map(([p, q]): Pt => [x(p), q]), d, 0.3, false);
      for (const [p, q] of [...at([19, 373], [28, 328, 408]), ...at([19, 91, 301, 373], [12])]) screw(k, f, x(p), q, d);
    }
  },
  inside(k) {
    const { m } = k;
    // The raised strip beside the board: screws in rubber rings for drives, long slots for a pump, windows down its fold.
    const f = STRIP - W;
    k.plate('side', [[304, 53], [372, 53], [380, 61], [380, 335], [304, 335]], f - 1.2, f, m.inner, [
      ...[[140, 161], [169.6, 299.6], [306.6, 329.6]].map(([a, b]): Hole => pill([313, a!, 318, b!])),
      pill([342, 169.6, 347, 299.6]),
    ]);
    k.plate('front', [W - STRIP, 53, W - k.trayZ, 335], 304 - D, 305.2 - D, m.inner, [[70, 135], [160, 225], [250, 314]].map(([a, b]): Hole => ({ r: [W - STRIP + 4, a!, W - k.trayZ - 4, b!], rad: 2 })));
    for (const [x, y] of [[342, 75], [330, 91], [342, 109], [342, 122], [362, 149], [362, 218], [362, 258], [362, 319]] as Pt[]) (k.disc('side', x, y, 5.4, f, f + 2.4, m.rubber, 4.8), k.disc('side', x, y, 2.6, f + 2.4, f + 3.4, m.metal, 2.2));
    for (const y of [59, 179, 323]) k.disc('side', 373, y, 1.8, f, f + 0.1, m.dark);
    // The cover goes on past the opening a front radiator stands in.
    const s = W - 7.4;
    k.plate('side', [OPEN, COVER, END, FLOOR - 3], s - 1.4 - W, s - W, m.shell);
    k.box('top', [OPEN, 180, END, s], -COVER - 1.4, -COVER, m.shell);
    k.box('top', [OPEN, 12, END, 33], -COVER - 1.4, -COVER, m.shell);
    // Two trays for 2.5 inch drives on the cover, each on a thumbscrew.
    for (const x of [51, 203]) {
      k.plate('top', [x, 64, x + 72, 164], -COVER + 3, -COVER + 4.2, m.shell, [{ r: [x + 16, 78, x + 56, 86], rad: 1 }, { r: [x + 16, 142, x + 56, 150], rad: 1 }]);
      for (const u of [x, x + 70.8]) k.plate('front', [[W - 164, COVER - 13], [W - 72, COVER - 13], [W - 64, COVER - 6], [W - 64, COVER], [W - 164, COVER]], u - D, u + 1.2 - D, m.shell);
      line(k, 'top', [[x + 10, 72], [x + 62, 72], [x + 62, 156], [x + 10, 156]], -COVER + 4.2, 0.4);
      k.plate('top', [x + 72, 146, x + 84, 162], -COVER, -COVER + 1.4, m.shell, [], 3);
      k.disc('top', x + 78, 154, 4.4, -COVER + 3.4, -COVER + 8.4, m.dark, 4.1);
      k.disc('top', x + 78, 154, 2.6, -COVER + 1.4, -COVER + 3.4, m.metal);
    }
    // The 3.5 inch drive cage on the floor: a bent plate, open to both sides, square holes in it.
    const [x0, x1, y0] = [209, 313, 387];
    k.plate('top', [x0, 32, x1, 178], -y0 - 1.2, -y0, m.inner, at([222, 300], [56, 96, 136]).map(([x, z]): Hole => ({ r: [x - 2.6, z - 2.6, x + 2.6, z + 2.6], rad: 0.4 })));
    for (const x of [x0, x1 - 1.2]) k.plate('front', [W - 178, y0, W - 32, FLOOR - 5], x - D, x + 1.2 - D, m.inner, at([W - 142, W - 105, W - 60], [401, 412]).map(([u, y]): Hole => ({ r: [u - 2.6, y - 2.6, u + 2.6, y + 2.6], rad: 0.4 })));
    for (const x of [x0 - 11, x1]) for (const z of [36, 158]) (k.box('top', [x, z, x + 11, z + 17], -FLOOR + 4, -FLOOR + 5.4, m.inner), k.disc('top', x + 5.5, z + 8.5, 3, -FLOOR + 5.4, -FLOOR + 7, m.dark));
    // The back: the lid's lower edge, the ringed holes for a 140 mm fan, screws, marks pressed in.
    k.box('back', [12, 16.4, W - 5, 17.4], 0, 0.1, k.paint(k.shade(-0.5)));
    for (const [z, y] of at([72.5, 198], [41, 166])) (k.ring('back', z, y, 3.6, 0.9, 0.2, m.shell), k.disc('back', z, y, 2.6, 0, 0.1, m.dark));
    for (const [z, y] of [[22, 9.6], [186, 9.6], [185.6, 340], [195.6, 424]] as Pt[]) screw(k, 'back', z, y, 0);
    line(k, 'back', [[13.4, 337.6], [131.6, 337.6], [131.6, 184], [130, 179], [68, 179]], 0, 0.8, false);
    k.text('back', 'CE', 152, 201, 9, 0.1, { weight: 400, spacing: 0, color: k.shade(-0.2) });
  },
};
