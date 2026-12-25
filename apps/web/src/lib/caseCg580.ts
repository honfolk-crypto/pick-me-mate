/**
 * DeepCool's CG580, CG580 4F and 4F V2 (glass front) and CG580 MESH 2F: one frame with two fronts. Read off the drawings in DeepCool's
 * manuals (their motherboard holes are at the standard spacing) and its straight-on pictures; sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm. Lengths here are from the frame's back edge, which stands `x0` in from the
 * outermost point of the back.
 */
import type { TrayDetails } from './caseDetails';
import { sign } from './caseCh160';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { ON_TRAY_DEEP } from './caseRails';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
/** The frame's back edge from the outermost point (the side panel's grip, or its thumbscrews on the MESH), and its front edge. */
const X0 = { glass: 7, mesh: 11.7 };
const FRONT = 431;
/** The lower edge of the body, over the feet. */
const BASE = 478;
/** Where the fans' recess starts beside the board. */
const STEP = 287.5;
const DOTS: Pattern = { k: 'round', p: 5, open: 0.43 };
const FINE: Pattern = { k: 'round', p: 2.6, open: 0.4 };
const TEAL = '#17b8b4';

const by = (x0: number) => (p: Pt): Pt => [p[0] + x0, p[1]];
const byR = (x0: number) => ([a, b, c, d]: Rect): Rect => [a + x0, b, c + x0, d];

function trayOf(x0: number, window: [number, number]): TrayDetails {
  const r = byR(x0);
  const p = by(x0);
  return {
    open: [
      ...([[21.5, 67.2], [116, 161.6], [210.6, 256.3]] as Pt[]).map(([a, b]) => ({ r: r([a, 13.4, b, 34]), rad: 4 })),
      { r: r([54.8, 57.7, 178, 79.5]), rad: 4 },
      { r: r([186.8, 57.7, 238, 79.5]), rad: 3 },
      { r: r([window[0], 83.7, window[1], 221]), rad: 4 },
      { r: r([241, 86.8, 279.3, 218.5]), rad: 3 },
      { pts: ([[241, 233.6], [279.3, 233.6], [279.3, 339.4], [241, 339.4], [241, 311.6], [186.8, 311.6], [186.8, 291.7], [241, 291.7]] as Pt[]).map(p) },
      { r: r([30.7, 291.7, 178, 311.6]), rad: 3 },
      { r: r([30.7, 349.7, 177.6, 371.2]), rad: 3 },
      { pts: ([[186.8, 349.7], [248.6, 349.7], [250.4, 356.6], [261.6, 356.6], [261.6, 371.2], [186.8, 371.2]] as Pt[]).map(p) },
      { r: r([32.5, 262.7, 52.8, 278]), rad: 2.5 },
    ],
    // The steel stops at the fans' recess, and under the board the power supply is open from behind.
    tiesU: [46, 250.7, 330.7].flatMap((y) => [55, 134.7, 214.5].map((x): [number, number, number] => [x + x0, y, 16])),
    tiesV: [[271.5 + x0, 73, 16], [271.5 + x0, 226, 12], [271.5 + x0, 350.6, 16], [217 + x0, 94, 16], [217 + x0, 207.7, 16]],
    holes: [[113.8 + x0, 229.7, 5.4]],
    taps: [[27.7 + x0, 275], [181.8 + x0, 275], [181.8 + x0, 295]],
    screws: [[22.7 + x0, 375], [134.2 + x0, 375], [246 + x0, 375]],
  };
}
export const CG580_TRAY = trayOf(X0.glass, [21.5, 205.6]);
export const CG580_MESH_TRAY = trayOf(X0.mesh, [21.5, 193.8]);

/** A flat round-headed screw. */
const screw = (k: CaseKit, f: FaceId, u: number, v: number, d: number, m = k.m.dark, r = 2.8) => {
  k.disc(f, u, v, r, d, d + 0.7, m, r - 0.5);
  for (const [a, b] of [[r * 0.55, 0.35], [0.35, r * 0.55]] as Pt[]) k.box(f, [u - a, v - b, u + a, v + b], d + 0.7, d + 0.75, m === k.m.dark ? k.m.metal : k.m.dark);
};
/** One of the three openings behind the side fans: a tall one with an arm to each side, the outer two reaching past their fan. */
const window3 = (x0: number, [a, b]: Pt, [c, d]: Pt): Pt[] =>
  ([[307.5, a], [393, a], [393, c], [407.5, c], [407.5, d], [393, d], [393, b], [307.5, b], [307.5, d], [293, d], [293, c], [307.5, c]] as Pt[]).map(by(x0));

/** `plain`: the CG580 sold without fans, which has no USB-C port, and a reset button in the light button's place. */
function cg580(kind: 'glass' | 'mesh', plain = false): CaseStyle {
  const x0 = X0[kind];
  const mesh = kind === 'mesh';
  const r = byR(x0);
  const p = by(x0);
  const pads: Rect[] = [[91.5, 70.5, 110.5, 99.5], [205.7, 70.5, 225, 99.5], [91.5, 174.3, 110.5, 203.5], [205.7, 174.3, 225, 203.5]];
  /** The upright slots in each pad: the outer one for a 140 mm fan, the inner one for a 120 mm one. */
  const slots = pads.flatMap((q, i): Rect[] => (i % 2 ? [208, 217.6] : [94, 103]).map((u) => [u, q[1] + 2.4, u + 4.8, q[3] - 2.4]));
  const vent: Pt[] = [[117.5, 65], [198.5, 65], [198.5, 107], [218, 107], [218, 167], [198.5, 167], [198.5, 209], [117.5, 209], [117.5, 167], [98, 167], [98, 107], [117.5, 107]];
  return {
    front1: FRONT + x0 - 3,
    accent: TEAL,
    back: {
      slots: 7,
      slotW: 103,
      vent: { ...DOTS, at: [117.5, 65] },
      ventPts: vent,
      ventScrews: [],
      covers: DOTS,
      to: 230,
      areas: [{ r: [163, 222, 218, 375], p: DOTS, rad: 3 }],
      cuts: [
        ...slots.map((q): Hole => ({ r: q, rad: 2.4 })),
        ...([[26.7, 246.5], [158, 246.5], [28, 376], [158, 376]] as Pt[]).map((c): Hole => ({ c, rad: 1.9 })),
        { r: [223.6, 27, 228.6, 45] },
      ],
      sunk: { d: 10.9, pts: [[34, 58], [90, 58], [90, 219], [152.5, 219], [152.5, 370.6], [34, 370.6]] },
    },
    feet: { len: 80, wid: 26, h: 23, front: mesh ? 467 - FRONT - x0 : 0.5, rear: x0 + 0.5, side: 0.5, slope: [6, 5], cap: 'shell' },
    tray: { outline: ([[17, 7], [STEP, 7], [STEP, 474], [279, 474], [279, 381], [17, 381]] as Pt[]).map(p) },
    shroud: {
      top: [
        { r: r([22, 88, 255, 211]), p: DOTS },
        { r: r([261.5, 149, 278, 207]), rad: 3 },
        { r: r([205, 62, 250, 83]), rad: 3 },
      ],
      side: [],
      end: 1,
    },
    front(k, _L, o) {
      const { W, D, m } = k;
      if (!mesh) {
        k.plate('front', [0, 1, W, BASE - 0.6], -4, 0, m.glass);
        k.plate('front', [0.3, 1.3, W, BASE - 0.9], -4.6, -4.1, m.frit, [{ r: [0.6, 26.5, W - 37.7, 451.5], rad: 1 }]);
        k.text('front', 'DEEPCOOL', 113, 464.2, 4.2, 0.05, { weight: 500, spacing: 0.04, ...(o.white ? { color: '#8b8e93' } : {}) });
        sign(k, 'front', 135.5, 464, o.white ? k.paint('#8b8e93') : m.logo, 7, 0.02);
        // The post at the far side behind the printed border, and the brackets the glass snaps on to.
        k.box('front', [W - 26, 7, W - 6, BASE - 3], -11, -9.6, m.inner);
        for (const v of [4, 462]) k.plate('front', [6, v, W - 6, v + 15], -11, -9.6, m.inner);
        for (const v of [8, 464]) for (const u of [9, W - 18]) k.box('front', [u, v, u + 9, v + 8], -9.6, -4.6, m.rubber);
        return;
      }
      // A deep frame whose top and bottom lean in a little, a groove inside it, and the mesh standing in the groove.
      const back = FRONT + x0 - D;
      const ring = (u: number, v0: number, v1: number): Rect => [u, v0, W - u, v1];
      const inner = ring(4, 6, 472);
      k.plate('front', ring(0, 2.6, BASE - 1.6), -10, 0, m.shell, [{ r: inner, rad: 2 }], 2);
      k.plate('front', ring(0, 1.2, BASE - 0.6), back, -10, m.shell, [{ r: inner, rad: 2 }], 1);
      k.plate('front', inner, -9, -7.8, m.trim, [{ r: ring(14, 14, 449), rad: 2 }]);
      const net = ring(11.3, 10, 453.4);
      k.plate('front', net, -7.8, -2.4, m.shell, [{ r: ring(12.8, 11.5, 451.9), rad: 1 }], 1.5);
      k.mesh('front', ring(12.8, 11.5, 451.9), -3, { k: 'hex', p: 2.9, open: 0.5 }, [], 1);
      // The filter behind it, in its own thin frame.
      k.plate('front', ring(29.5, 24, 443), -13, -11.8, m.dark, [{ r: ring(31, 25.5, 441.5) }]);
      k.plate('front', [93, 407.8, 142, 420.8], -2.9, -1.8, k.paint('#aeb2b7', { metalness: 0.7, roughness: 0.35 }), [], 1);
      k.text('front', 'DEEPCOOL', 113.5, 414.4, 3.4, -1.75, { weight: 500, spacing: 0.04, color: '#3a3d42' });
      sign(k, 'front', 131.5, 414.3, k.paint('#3a3d42'), 6, -1.78);
      // The steel behind: an opening the fans stand in, screwed to a rail each side whose edge is cut round their blades.
      const plate = back - 2;
      const open: Rect = [34.5, 46, 200.7, 370];
      const pins = [22, W - 22];
      k.plate('front', [5, 5, W - 5, BASE - 2], plate - 1.4, plate, m.inner, [{ r: open, rad: 2 }, ...pins.flatMap((u) => [42, 238.4, 434].map((v): Hole => ({ c: [u, v], rad: 5 })))]);
      const [c, rad] = [117.6, 76.5];
      for (const g of [-1, 1]) {
        const arc = (v: number): Pt[] => Array.from({ length: 13 }, (_, i): Pt => [c + g * rad * Math.cos(((i - 6) / 6) * 0.68), v + rad * Math.sin(((i - 6) / 6) * 0.68)]);
        const e = c + g * 59.4;
        const f = c + g * 83;
        k.plate('front', [[f, 50], [e, 50], ...arc(130.6), ...arc(290.6), [e, 372], [f, 372]], plate - 19.4, plate - 18, m.inner);
        k.box('front', [Math.min(f, f + g * 1.4), 50, Math.max(f, f + g * 1.4), 372], plate - 19.4, plate, m.inner);
        for (const v of [60, 201, 220, 361]) screw(k, 'front', c + g * 69, v, plate - 20.2, m.metal, 2.6);
      }
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const f: Rect = r([15.7, 37.5, 415, 220]);
      const end = mesh ? FRONT + x0 : D;
      k.plate('top', [x0 - 0.8, 0, end, W], -1.6, 0, m.shell, [{ r: f, rad: 4 }], 1);
      k.mesh('top', f, -1, { k: 'round', p: 3, open: 0.42 }, [], 4);
      k.mesh('top', f, -2.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      // The steel under it: rounds holes all over, slots 105 mm apart for 120 mm fans and 125 mm apart for 140 mm ones.
      const holes = [199.4, 95, 75].flatMap((z) => ([[21.4, 65.7], [133, 177.6], [252.9, 297.6], [364.8, 409.5]] as Pt[]).map(([a, b]): Hole => ({ r: r([a, z - 2.5, b, z + 2.5]), rad: 2.5 })));
      const field = r([18, 41, 412, 217]);
      k.plate('top', [x0 + 2, 5, FRONT + x0 - 6, W - 6], -7.4, -6, m.inner, [{ r: field }]);
      k.mesh('top', field, -6.7, DOTS, holes, 0, m.inner);
      for (const h of holes) if ('r' in h) k.plate('top', [h.r[0] - 2.4, h.r[1] - 2.4, h.r[2] + 2.4, h.r[3] + 2.4], -7.5, -5.9, m.inner, [h], 4.8);
      // The ports, along the far side.
      const at = 18.5;
      ports(k, 'top', 'u', at, [...(plain ? [] : [['c', 295.7 + x0] as ['c', number]]), ['usbY', 315.7 + x0], ['usbY', 336 + x0], ['jack', 356.2 + x0], ['led', 371 + x0]], 0);
      const steel = k.paint(k.shade(-0.1, m.trim), { metalness: 0.6, roughness: 0.4 });
      k.disc('top', 383.8 + x0, at, 6, 0, 0.2, m.dark);
      k.disc('top', 383.8 + x0, at, 5, 0.2, 1, steel);
      k.plate('top', r([395.7, at - 7.6, 415.7, at + 7.6]), 0, 0.2, m.dark, [], 7.5);
      k.plate('top', r([396.7, at - 6.6, 414.7, at + 6.6]), 0.2, 1.2, steel, [], 6.5);
      for (const [x, t] of [[287.6, plain ? '' : 'TYPE-C'], [305.7, 'USB'], [326, 'USB'], [348, 'MIC/AUDIO'], [375.6, plain ? 'RESET' : 'LED'], [391.9, 'POWER']] as const) if (t) k.text('top', t, x + x0, at, 2, 0.1, { turn: -Math.PI / 2, weight: 500, ...(o.white ? { color: '#6d7075' } : {}) });
      if (mesh) {
        // The front panel's top leans down towards its edge.
        k.plate('top', [end + 0.4, 0, D - 10, W], -1.6, -1.2, m.shell);
      }
    },
    bottom(k) {
      const { W, m } = k;
      const holes = [r([22, 28, 272, 205]), r([296, 28, 414, 205])];
      k.plate('bottom', [x0, 0, FRONT + x0 - 2, W], -1.6, 0, m.shell, holes.map((q) => ({ r: q })), 1);
      for (const q of holes) k.mesh('bottom', q, -0.8, DOTS);
      // The filter that slides out, in a frame with two bars.
      const f = r([84, 24, 344, 209]);
      const g: Rect = [f[0] + 6, f[1] + 6, f[2] - 6, f[3] - 6];
      k.plate('bottom', f, 0, 2.4, m.dark, [{ r: g, rad: 2 }], 4);
      k.mesh('bottom', g, 1.4, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      for (const x of [170, 257]) k.box('bottom', r([x - 2, 30, x + 2, 203]), 1.4, 2.4, m.dark);
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const end = mesh ? FRONT + x0 : D - 4.4;
      if (!o.open) glassPanel(k, 'side', [x0, 1, end, BASE - 0.6], -4, 0, mesh ? [20, 26, 22, 26] : [23, 26, 0.4, 26]);
      // The frame behind the glass: a rail along the top and the bottom and a post at the back; the MESH has one in front too.
      const d = -6.4;
      if (mesh) k.plate('side', r([0, 1, FRONT - 1, BASE]), d - 1.4, d, m.inner, [{ r: r([16.5, 20.4, 408, 463.4]) }]);
      else k.plate('side', ([[0, 1], [420, 1], [420, 20.4], [16.5, 20.4], [16.5, 463.4], [420, 463.4], [420, BASE], [0, BASE]] as Pt[]).map(p), d - 1.4, d, m.inner);
      // Snap-in sockets for the glass, and the screws at the rails' ends.
      for (const x of [81, 346.4]) {
        k.plate('side', r([x - 11.5, 4, x + 11.5, 18.6]), d, d + 0.3, m.dark, [], 1);
        for (const s of [-8.4, 0, 8.4]) k.box('side', r([x + s - 2, 5.6, x + s + 2, 17]), d + 0.3, d + 1.6, m.rubber);
      }
      for (const x of [130.5, 296.6]) k.disc('side', x + x0, 11, 3.2, d, d + 0.1, m.dark);
      for (const [a, b] of [[[10.5, 15], [17, 7.5]], [[10.5, 469], [18, 471.5]]] as Pt[][]) for (const [x, y] of [a!, b!]) screw(k, 'side', x + x0, y, d, m.dark, 3);
      for (const x of mesh ? [411, 421] : [404, 414]) for (const y of [11, 470.5]) screw(k, 'side', x + x0, y, d, m.dark, 3);
      // The far panel, with holes over the fans.
      const e = mesh ? D - FRONT - x0 : 4.4;
      const v: Rect = [e + 18, 22.4, e + 126.5, 456];
      k.plate('far', [e, 1, D - x0, BASE - 0.6], -1.6, 0, m.shell, [{ r: v }], 1);
      k.mesh('far', v, -0.8, { k: 'round', p: 5.9, open: 0.4 });
      k.mesh('far', [v[0] - 4, v[1] - 4, v[2] + 4, v[3] + 4], -3.4, FINE, [], 0, m.dark);
    },
    inside(k, L, o) {
      const { W, D, m } = k;
      // What stands out of the back: the far panel's grip, its thumbscrews, screws, and the pressed fields.
      const grip: Pt[] = [[166, 0], [172, 7], [309, 7], [315, 0]];
      k.plate('far', grip.map(([y, d]): Pt => [D - x0 + d, y]), -15, -5, m.shell);
      for (const v of [65.5, 413.5]) {
        k.disc('back', 10, v, 5, 1.4, 7, m.dark, 4.6);
        k.disc('back', 10, v, 2.8, 0, 1.4, m.metal);
      }
      k.plate('back', [17, 18.5, 219, 52.5], 0, 0.7, m.shell, [], 4);
      const edge = k.paint(k.shade(-0.3));
      const line = (q: Rect, rad = 4) => k.plate('back', q, 0, 0.12, edge, [{ r: [q[0] + 0.6, q[1] + 0.6, q[2] - 0.6, q[3] - 0.6], rad: rad - 0.4 }], rad);
      for (const q of pads) line(q);
      line([161.3, 220, 219.6, 377], 5);
      k.box('back', [15.6, 1, 16, BASE - 1], 0, 0.1, edge);
      k.box('back', [16, 11.6, 224, 12], 0, 0.1, edge);
      const plug = mesh ? m.metal : m.dark;
      for (const [u, v] of [[53, 7], [182, 7], [28.5, 64.3], [94.5, 64.3], [28.5, 214], [94.5, 214], [44.5, 383], [192.6, 383], [226, 414], [203, 463]] as Pt[]) screw(k, 'back', u, v, 0);
      for (const u of [28.5, 158]) for (const v of [232.2, 362.5]) screw(k, 'back', u, v, 0, plug, 3);
      if (o.fans('rear')) for (const u of [105.4, 210.4]) for (const v of [75.2, 180.2]) screw(k, 'back', u, v, 0, m.dark, 3.6);
      // Each card slot's screw, on the bracket that faces the glass side.
      for (let i = 0; i < 7; i++) screw(k, 'side', 10 + x0, 226.5 + i * 20.32, 150 - W, m.dark, 3.2);
      // The recess the side fans are screwed into.
      const d = -ON_TRAY_DEEP;
      const wins = [window3(x0, [67, 195.6], [111.3, 168]), window3(x0, [203.8, 314.6], [231.3, 287.6]), window3(x0, [322.8, 452], [351, 406.6])];
      const long: Hole[] = [297.7, 402.7].flatMap((x) => ([[68, 107], [172.5, 227], [291.5, 346.5], [411, 449.6]] as Pt[]).map(([a, b]): Hole => ({ r: r([x - 2.6, a + 1.5, x + 2.6, b - 1.5]), rad: 2.6 })));
      k.plate('tray', r([STEP, 7, 424, 474]), d - 1.4, d, m.inner, [...wins.map((pts) => ({ pts })), ...long, { r: r([317, 456.2, 383, 472]), rad: 3 }, { c: [346.5 + x0, 27.5], rad: 1.8 }]);
      k.box('tray', r([STEP - 1.4, 7, STEP, 474]), d - 1.4, 0, m.inner);
      for (const h of long) if ('r' in h) k.plate('tray', [h.r[0] - 2.6, h.r[1] - 2.6, h.r[2] + 2.6, h.r[3] + 2.6], d, d + 0.7, m.inner, [h], 5.2);
      // The drive plate on its thumbscrew, behind the opening at the processor.
      const x = mesh ? [32.3, 93.9, 122.4, 183.7] : [38.2, 99.8, 128, 189.4];
      const [a, b] = mesh ? [98.3, 142.7] : [101.2, 145.6];
      const drill: Hole[] = [...x.flatMap((u): Hole[] => [112, 188.4].map((v) => ({ c: [u + x0, v], rad: 1.8 }))), ...[a, b].flatMap((u): Hole[] => [121.2, 216].map((v) => ({ c: [u + x0, v], rad: 1.8 })))];
      k.plate('tray', r([18, 98, mesh ? 197 : 209, 224]), -9.4, -8, m.inner, drill, 3);
      k.box('tray', r([18, 97, mesh ? 197 : 209, 98.4]), -14, -8, m.inner);
      // The floor in front of the power supply's cover.
      if (L.shroud && mesh) for (const [z, y] of [[112, 395], [174, 395], [112, 470], [174, 470]] as Pt[]) {
        const f = L.shroud.x1 - D;
        k.disc('front', W - z, y, 5.4, f, f + 0.7, m.inner);
        k.disc('front', W - z, y, 2.6, f + 0.7, f + 1.8, m.dark);
        if (z === 174) k.text('front', 'SSD', W - z, y + (y < 420 ? 9 : -9), 2.6, f + 0.1);
      }
      for (const q of k.rails) if (q.zone === 'side' || q.zone === 'top' || q.zone === 'front') q.cut = 1;
    },
  };
}
export const DEEPCOOL_CG580 = cg580('glass');
export const DEEPCOOL_CG580_PLAIN = cg580('glass', true);
export const DEEPCOOL_CG580_MESH = cg580('mesh');
