/**
 * InWin's CM721: a small tower for Micro-ATX boards, its front a closed door that takes air in down both edges, with a slim
 * disc drive's flap above it. Read off InWin's straight-on pictures of the front, the back and both open sides, and its photo
 * of the roof laid flat. The motherboard's screws set the scale inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes
 * in mm.
 */
import type { TrayDetails } from './caseDetails';
import { mark } from './caseInwinN515';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [435, 205, 411];
/** Where the steel body ends, the wall the front fans are on, the shroud's top and front end, the floor inside and the body's lower edge. */
const [SEAM, WALL, SHROUD, END, FLOOR, LOW] = [402, 398, 287.6, 331, 387, 390];
/** The side panels' outline. */
const PANEL: Rect = [11.6, 10.2, 391.8, 388.4];
const FINE: Pattern = { k: 'round', p: 2.2, open: 0.45 };
const HEX: Pattern = { k: 'hex', p: 11, open: 0.74 };
const COMB: Pattern = { k: 'hex', p: 19, open: 0.72 };
const NET: Pattern = { k: 'gem', p: 11, q: 8.4, open: 0.66 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
const mirror = (pts: Pt[], w: number): Pt[] => pts.map(([a, b]): Pt => [w - a, b]).reverse();

/** The cooler's opening behind the board, a folded rim round it. */
const CPU: Pt[] = [[54.5, 49.3], [154.8, 49.3], [175.7, 62.7], [192.2, 62.7], [201.2, 71.8], [201.2, 178.5], [193.7, 186.7], [171.3, 186.7], [148.8, 204.3], [57.5, 204.3], [43.4, 189.1], [43.4, 60.9]];
/** The hook-shaped slot beside each small drive's plate: open to the right, or turned round. */
const hook = (u: number, v: number, flip: boolean): Pt[] => {
  const g = (a: number) => (flip ? u + 11 - a : u + a);
  const pts: Pt[] = [[0, 0], [9, 0], [11, 2], [11, 38], [9, 40], [0, 40], [0, 36.6], [7.6, 36.6], [7.6, 22], [2, 21], [2, 19], [7.6, 18], [7.6, 3.4], [0, 3.4]];
  const out = pts.map(([a, b]): Pt => [g(a), v + b]);
  return flip ? out.reverse() : out;
};

export const CM721_TRAY: TrayDetails = {
  open: [
    { r: [255.9, 75.8, 279.2, 153.6], rad: 5 },
    { r: [364.1, 101.6, 386.2, 149.6], rad: 5 },
    { r: [276.5, 161.8, 330.5, 272.7], rad: 2 },
  ],
  cuts: [
    { pts: CPU },
    { r: [37.4, 12.8, 97, 30.5], rad: 5 },
    ...([[24.5, 75.1, 28.7, 87.9], [24.5, 163.9, 28.7, 177.3], [226.9, 75.1, 231.1, 87.9], [226.9, 158.1, 231.1, 171.5], [292.7, 96.4, 296.9, 109.2], [327.2, 96.4, 331.4, 109.2], [363.8, 158.1, 367.9, 171.5], [260, 168.5, 264.1, 181.8], [220.7, 257.8, 234.1, 262.1], [168.3, 26.5, 182, 30.8]] as Rect[]).map((r): Hole => ({ r, rad: 1.6 })),
    { pts: hook(145.8, 227.1, false) },
    { pts: hook(258.5, 198.2, true) },
  ],
  taps: [[174.8, 248.1], [197.6, 248.1], [36.5, 281.8], [187.1, 283.7], [286.8, 281.8], [328.4, 282.1], [311, 40.2], [336.1, 37.2]],
};

/** The shroud's side: one large slanted window and six small slanted ones. */
const cuts: Pt[][] = [
  [[38.8, 303.3], [169.2, 303.3], [170.5, 305.3], [114.5, 363.1], [112, 363.9], [25.3, 363.9], [21.3, 359.6], [21.3, 320.6]],
  [[178.1, 303.8], [207.7, 303.8], [199.8, 313.1], [188, 313.1]],
  [[208.9, 320.1], [237.8, 320.1], [228.6, 329.4], [220, 329.4]],
  [[249.6, 320.1], [261.4, 320.1], [269.8, 329.4], [240.5, 329.4]],
  [[185, 336.9], [214.1, 336.9], [205.2, 346.1], [195.4, 346.1]],
  [[132.5, 353.9], [143.6, 353.9], [152.7, 363.4], [123.4, 363.4]],
  [[155.4, 354.1], [184.5, 354.1], [176.4, 363.4], [164.5, 363.4]],
];
/** The front wall's one opening for both fans: its corners cut, drawn in a little between the two. */
const WINDOW: Pt[] = [[65, 74], [139, 74], [161, 97], [161, 188], [155, 194], [155, 223], [161, 229], [161, 320], [139, 343], [65, 343], [43, 320], [43, 229], [49, 223], [49, 194], [43, 188], [43, 97]];
/** One foot bar seen from the back: a foot at each end, slanting up to the body between them. */
const FEET: Pt[] = [[0.6, LOW], [W - 0.6, LOW], [W - 4, H - 2], [163, H - 2], [135, 394.4], [70, 394.4], [42, H - 2], [4, H - 2]];

export const CM721: CaseStyle = {
  front1: WALL - 2,
  trayEnd: WALL - 1,
  back: {
    slots: 4,
    slotW: 106,
    covers: { k: 'round', p: 5.4, open: 0.4 },
    vent: HEX,
    ventPts: [[105.9, 57.6], [171.3, 57.6], [191.3, 76.8], [191.3, 159.1], [172, 176.8], [105.9, 176.8], [86.8, 159.1], [86.8, 76.8]],
    outline: [[0.6, 9.8], [W - 0.6, 9.8], [W - 0.6, LOW], [0.6, LOW]],
  },
  tray: { bottom: SHROUD + 1 },
  shroud: { top: [], side: [], open: 1, edge: 12 },
  front(k) {
    const { m } = k;
    // The front: a deep frame, its cheeks drawn in towards the face, the drive's flap in its upper part.
    const [w0, w1] = [4, W - 4];
    const open: Rect = [10.7, 39, 194.3, 380];
    k.plate('front', [w0, 1, w1, LOW], -1.6, 0, m.shell, [{ r: open, rad: 7 }, { r: [38.4, 18.6, 166.6, 33.2] }]);
    k.plate('front', [39, 19.1, 166, 32.7], -1.4, -0.1, m.shell);
    k.box('front', [38, 18, 167, 33.6], -3, -2, m.dark);
    // Its cheeks, roof and floor, back to the body.
    const e = SEAM - D;
    const wall = (a: Pt, b: Pt, c: Pt, d: Pt, v: [number, number]) => {
      // Corner by corner: [mm from the glass side, depth], the same all the way down.
      const p = ([q, z]: Pt, y: number): [number, number, number] => [D + z, y, W - q];
      k.quad([p(a, v[0]), p(b, v[0]), p(b, v[1]), p(a, v[1])], m.shell);
      k.quad([p(d, v[0]), p(c, v[0]), p(c, v[1]), p(d, v[1])], m.shell);
    };
    wall([0.4, e + 0.4], [w0, -0.8], [w0 + 2, -0.8], [2.4, e + 0.4], [1, LOW]);
    wall([w1, -0.8], [W - 0.4, e + 0.4], [W - 2.4, e + 0.4], [w1 - 2, -0.8], [1, LOW]);
    const plan: Pt[] = [[SEAM + 0.4, 0.4], [D - 0.8, w0], [D - 0.8, w1], [SEAM + 0.4, W - 0.4]];
    k.plate('top', plan, -2, -1, m.shell);
    k.plate('bottom', plan, -1.4, 0, m.shell);
    // The recess the door stands in: its walls, its floor open along both sides over the filter.
    for (const u of [open[0], open[2] - 1.4]) k.box('front', [u, open[1], u + 1.4, open[3]], e + 5, -1.4, m.shell);
    for (const v of [open[1], open[3] - 1.4]) k.box('front', [open[0], v, open[2], v + 1.4], e + 5, -1.4, m.shell);
    const vent: Pt[] = [[52, 60], [152, 60], [166, 74], [166, 343], [152, 357], [52, 357], [38, 343], [38, 74]];
    k.plate('front', [open[0], open[1], open[2], open[3]], e + 4, e + 5.4, m.dark, [{ pts: vent }]);
    // The filter: a fine net in a frame, a bar across its middle and slanting ribs over each half.
    k.mesh('front', vent, e + 3, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.box('front', [38, 206.6, 166, 210.6], e + 3.2, e + 5.2, m.dark);
    for (const [a, b] of [[63, 205], [212, 354]] as Pt[])
      for (const q of [0, 1]) {
        const g = (u: number) => (q ? 204 - u : u);
        const rib: Pt[] = [[g(48), a], [g(54), a], [g(156), b], [g(150), b]];
        k.plate('front', q ? rib.reverse() : rib, e + 3.2, e + 4.8, m.dark);
      }
    // The door: a closed panel on four catches, a slanting finger grip along its upper edge.
    const [a, b, c, d] = [27.9, 40.2, 179.4, 379];
    k.plate('front', [a, b, c, d], -14, 0.4, m.shell, [{ pts: [[53.4, b], [157.8, b], [154.6, b + 6.6], [56.6, b + 6.6]] }], 0.6);
    k.loft('front', [[54, b + 0.4], [157, b + 0.4], [154.4, b + 6.4], [56.8, b + 6.4]], [[56.4, b + 6], [154.6, b + 6], [154.4, b + 6.5], [56.8, b + 6.5]], -8, 0.2, m.shell);
    for (const [u, v] of at([64, 134], [44, 368])) k.box('front', [u, v, u + 8, v + 7], e + 5, -14, m.dark);
    // The steel wall behind, one opening for both fans, and their screw slots.
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    const s = WALL - D;
    const slots = at([102 - 52.5, 102 + 52.5], [148.6 - 52.5, 148.6 + 52.5, 268.6 - 52.5, 268.6 + 52.5]);
    const inWin = (u: number, v: number) => (v < 97 || v > 320 ? Math.min(v - 74, 343 - v) + Math.min(u - 43, 161 - u) > 23 : u > 49 && u < 155);
    k.plate('front', [2, 11, W - 2, FLOOR], s - 1.4, s, m.shell, [{ pts: WINDOW }, ...slots.filter(([u, v]) => !inWin(u, v)).map((c1): Hole => ({ c: c1, rad: 2.3 }))]);
    // Tabs that carry the fans' screws where the opening runs past them.
    for (const [u, v] of slots) if (inWin(u, v)) (k.plate('front', [u < 102 ? 42 : u - 5, v - 6, u < 102 ? u + 5 : 162, v + 6], s - 1.4, s, m.shell, [{ c: [u, v], rad: 2.3 }], 2));
  },
  top(k) {
    const { m } = k;
    // The lid, folded down all round, a filter lying in its rear part over a net of diamonds.
    const net: Rect = [16, 29.6, 324, 180];
    k.plate('top', [0, 0.3, SEAM, W - 0.3], -1.4, 0, m.shell, [{ r: net, rad: 7 }]);
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 1, SEAM, 9.6] : [D - SEAM, 1, D, 9.6], -1.6, -0.2, m.shell);
    k.box('back', [0.6, 1, W - 0.6, 9.6], -1, 0.4, m.shell);
    k.mesh('top', net, -0.7, { k: 'square', p: 1.7, open: 0.5 }, [], 7, m.dark);
    k.plate('top', net, -1.6, -0.3, m.dark, [{ r: [net[0] + 2, net[1] + 2, net[2] - 2, net[3] - 2], rad: 5.4 }], 7);
    for (const u of [41, 164]) screw(k, 'back', u, 4.8, 0.4, 2);
    // Along the far edge: USB-C, sound, two USB ports, and a long six-sided button with its light in front.
    const z = 16;
    ports(k, 'top', 'u', z, [['c', 276], ['jack', 299], ['usb', 321], ['usb', 343.5]], 0);
    const six = (r: number): Pt[] => ([[-1, -0.42], [0, -0.92], [1, -0.42], [1, 0.42], [0, 0.92], [-1, 0.42]] as Pt[]).map(([p, q]): Pt => {
      const t = 0.5;
      return [374 + r * 1.15 * (p * Math.cos(t) - q * Math.sin(t) * 0.7), z + 1 + r * 0.82 * (p * Math.sin(t) * 0.7 + q * Math.cos(t))];
    });
    k.plate('top', six(9.4), 0, 0.15, m.dark);
    k.plate('top', six(8.6), 0, 1.3, m.shell, [], 0.5);
    k.disc('top', 388, z, 0.9, 0, 0.12, m.dark);
  },
  bottom(k) {
    const { m } = k;
    // The floor: six-sided holes under the power supply and the drives, a filter under them that slides out on the main side.
    const net: Rect = [40, 38, 325, 172];
    const up = FLOOR - k.floor;
    k.plate('bottom', [1, 2, WALL, W - 2], up - 1.2, up, m.shell, [{ r: net, rad: 3 }]);
    k.mesh('bottom', net, up - 0.6, COMB, [], 3, m.shell);
    k.plate('bottom', [0.6, 0.6, SEAM, W - 0.6], up, 0, m.shell, [{ r: [10, 10, 392, W - 10], rad: 2 }]);
    const [x0, x1, z0, z1] = [64, 339, 28, W - 1.6];
    k.plate('bottom', [x0, z0, x1, z1], 0.4, 3.6, m.dark, [{ r: [x0 + 5, z0 + 5, x1 - 5, z1 - 9], rad: 3 }], 2);
    k.mesh('bottom', [x0 + 4, z0 + 4, x1 - 4, z1 - 8], 1.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.box('bottom', [177, z1 - 2, 228, W + 0.6], 0.6, 3.6, m.dark);
    // Crossed ribs over both halves, a bar between them.
    const mid = (x0 + x1) / 2;
    k.box('bottom', [mid - 2, z0 + 4, mid + 2, z1 - 8], 1, 3, m.dark);
    for (const [a, b] of [[x0 + 5, mid - 2], [mid + 2, x1 - 5]] as Pt[])
      for (const q of [0, 1]) {
        const g = (x: number) => (q ? a + b - x : x);
        const rib: Pt[] = [[g(a + 6), z0 + 5], [g(a + 14), z0 + 5], [g(b - 6), z1 - 9], [g(b - 14), z1 - 9]];
        k.plate('bottom', q ? rib.reverse() : rib, 1, 2.8, m.dark);
      }
    // Two bars across it, each a pair of feet joined under the body.
    for (const [a, b] of [[8, 62], [345, 396]] as Pt[]) {
      k.plate('back', FEET, -b, -a, m.shell);
      for (const u of [8, 168]) k.box('back', [u, H - 2, u + 29, H], -b + 5, -a - 5, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The body's outer frame.
      k.plate(f, r(0, 9.9, SEAM, LOW), -1.4, 0, m.shell, [{ r: r(11, 10, 392.4, 388.8) }]);
      // Behind it the frame the panels lie on: a rail along the top, another along the bottom, a corner cut at the lower front.
      const d = -5;
      const rail: Rect = r(11, 10, 392.4, 31);
      const eyes = [125, 231.3, 357.5];
      const gaps = [[77.7, 15.5, 94.2, 26.6], [171.6, 15.5, 181.5, 25.4], [308.2, 14.8, 324, 30.8]];
      k.plate(f, rail, d - 1.2, d, m.shell, [...gaps.map(([a, b, c, e]): Hole => ({ r: r(a, b, c, Math.min(e, 28)) })), ...eyes.map((a) => pill(r(a - 5.8, 18.2, a + 5.8, 23.4)))]);
      for (const a of eyes) {
        k.plate(f, r(a - 9.6, 15.2, a + 9.6, 26.4), d, d + 0.8, m.shell, [{ r: r(a - 6.6, 17.2, a + 6.6, 24.4), rad: 3.4 }], 5.4);
        k.box(f, r(a - 9, 11, a + 9, 12.2), d, d + 1.8, m.dark);
      }
      for (const [a, b] of [[19.7, 20.4], [290, 24], [383.4, 19]] as Pt[]) screw(k, f, x(a), b, d, 1.9);
      const low: Pt[] = far ? [[11, 373.6], [58, 373.6], [68, 383], [305, 383], [315, 373.6], [392.4, 373.6], [392.4, 388.6], [11, 388.6]] : [[11, 373.6], [377, 373.6], [386, 364], [392.4, 364], [392.4, 388.6], [11, 388.6]];
      k.plate(f, low.map(([a, b]): Pt => [x(a), b]), d - 1.2, d, m.shell);
      for (const a of far ? [20, 382] : [19, 101, 305, 384]) screw(k, f, x(a), 380.4, d, 1.9);
      for (const [a, b] of [[11, 14], [386, 392.4]] as Pt[]) k.plate(f, r(a, 31, b, 374), d - 1.2, d, m.shell);
      // The panel, held by two knurled screws near its upper corners.
      const glass = !far && o.side === 'glass';
      if (!far && o.open) continue;
      const p = r(...PANEL);
      if (glass) {
        glassPanel(k, 'side', p, -4, 0, [2, 2, 2, 2], 1);
        for (const [a, b] of at([PANEL[0], PANEL[2] - 13], [PANEL[1], PANEL[3] - 13])) k.plate('side', [a, b, a + 13, b + 13], 0, 0.7, m.dark, [], 1);
      } else k.plate(f, p, -1.6, 0, m.shell, [], 0.8);
      for (const a of [65, 338.6]) thumb(k, f, x(a), 26, 4.6);
    }
  },
  inside(k) {
    const { m } = k;
    const z = k.trayZ;
    // The shroud's side towards the main panel, with its slanted windows.
    const d = -12;
    k.plate('side', [6, SHROUD, END, FLOOR], d - 1.2, d, m.shell, cuts.map((pts) => ({ pts })));
    // The folded rim round the cooler's opening.
    const [cx, cy] = [(CPU[0]![0] + CPU[5]![0]) / 2, (CPU[0]![1] + CPU[9]![1]) / 2];
    for (const [s, h] of [[1.022, 0.9], [1.046, 1.1]] as Pt[]) line(k, 'tray', CPU.map(([a, b]): Pt => [cx + (a - cx) * s, cy + (b - cy) * s]), h, 1);
    k.text('tray', 'CM', 84.4, 266.9, 8.6, 0.05, { color: k.shade(0.05) });
    // Its two mats: a rubber-ringed screw through the tray holds each small drive's plate behind it.
    for (const [u, v] of [[36.8, 247.2], [378.2, 217.1]] as Pt[]) {
      k.disc('tray', u, v, 6.6, 0, 1.2, m.dark);
      k.disc('tray', u, v, 3.8, 1.2, 2.6, m.shell);
      k.disc('tray', u, v, 1.6, 2.6, 2.7, m.dark);
    }
    const pressed = k.paint(k.shade(0.06));
    for (const [r, knob] of [[[268.6, 182.5, 369.9, 251.9], [381.8, 217.7]], [[45.2, 213.2, 146, 283.8], [32.8, 249.4]]] as [Rect, Pt][]) {
      const [a, b, c, e] = r;
      const mid = (b + e) / 2;
      const right = knob[0] > c;
      k.plate('tray', r, -7, -5.8, m.shell, [], 2.4);
      line(k, 'tray', box([a + 24, b + 15, c - 17, e - 15]), -7.5, 0.7);
      mark(k, 'tray', a + 34, mid - 9, 34, -7.4, pressed);
      for (const [u, v] of at([a + 11, c - 11], [b + 4.6, e - 4.6])) (k.disc('tray', u, v, 5, -7.8, -7, m.shell, 5), k.disc('tray', u, v, 1.7, -8.1, -7.8, m.dark));
      // The end that takes the thumbscrew, narrowed towards it.
      const [s, t] = right ? [c, knob[0] + 6] : [knob[0] - 6, a];
      k.plate('tray', [s, mid - 13, t, mid + 13], -7, -5.8, m.dark);
      k.disc('tray', knob[0], knob[1], 5, -13, -7, m.dark, 5);
    }
    // The slim disc drive's box in the upper front corner, slots in its floor.
    const bay: Rect = [298, z + 1, WALL - 3, W - 12];
    k.plate('top', bay, -34.4, -33.2, m.shell, [
      { r: [324, W - 46, 366, W - 39] }, { r: [309, W - 72, 318, W - 65] }, { r: [312, W - 100, 333, W - 97.6] }, { r: [350, W - 104, 372, W - 97] },
    ]);
    k.box('top', [bay[0], bay[1], bay[0] + 1.2, bay[3]], -33.2, -12, m.shell);
    k.box('top', [bay[0], bay[3] - 1.2, bay[2], bay[3]], -33.2, -12, m.shell);
    k.plate('tray', [297, 34.6, 388, 48], 0.2, 1.2, m.shell);
    k.box('tray', [256, 13, 298, 33], 0, 12, m.shell);
    // The steel net under the filter in the roof.
    k.plate('top', [2, 4, bay[0] - 1, W - 4], -10.4, -9.4, m.shell, [{ r: [44, 22, 290, W - 22], rad: 2 }]);
    k.mesh('top', [44, 22, 290, W - 22], -9.8, NET, [], 2, m.shell);
    // Under the shroud in front of the power supply: a cage of two plates with a tray for a 3.5-inch drive on each of two shelves.
    for (const x of [212.6, 327.2]) k.plate('back', [z - 18, 290, 172, 379], -x - 1.2, -x, m.shell, [pill([60, 312, 120, 320]), pill([60, 346, 120, 354])]);
    for (const v of [306, 340]) {
      k.box('top', [215, z - 16, 326, z - 13], -v - 14, -v, m.dark);
      for (const x of [215, 322]) k.box('top', [x, z - 13, x + 4, z + 126], -v - 12, -v - 1, m.dark);
      for (const x of [215, 308]) k.box('top', [x, z - 19, x + 18, z - 16], -v - 12.4, -v - 2, m.shell);
      k.box('top', [214, z - 13, 327, z + 126], -v - 16, -v - 15, m.shell);
    }
    // On the back: the strip over the card slots' screws with its lever, and the body's rivets.
    k.box('back', [142.8, 188.9, 153.3, 280.9], 0, 6, m.shell);
    k.plate('back', [[153.3, 190.6], [172.4, 190.6], [172.4, 225.2], [182.5, 234.9], [182.5, 243.3], [172.4, 243.3], [172.4, 278.5], [153.3, 278.5]] as Pt[], 0, 1.2, m.shell, [pill([154.9, 194.4, 163.3, 275.3]), pill([178.7, 237.3, 181.5, 242.4])]);
    for (const v of [195.4, 211.9, 248.2, 263.2]) line(k, 'back', box([166.6, v, 170.3, v + 10.6]), 1.2, 0.7);
    screw(k, 'back', 173.1, 234.4, 1.2, 3.6);
    for (const v of [217, 237.3, 257.6]) k.box('back', [45, v - 1, 135, v + 1], 0, 0.9, m.shell);
    for (const [u, v] of [[17.5, 43.1], [17.7, 161], [18.2, 280.9], [52.3, 285.7], [172.4, 285.7]] as Pt[]) screw(k, 'back', u, v, 0, 2.2);
  },
};
