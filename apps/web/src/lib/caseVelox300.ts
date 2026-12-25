/**
 * MSI's MPG VELOX 300R AIRFLOW PZ: a steel tower whose front sheet stands off a chamfered frame, with a slanting field of
 * square holes in it and a dragon in one corner. Read off square-on photos of every side, open and closed (Tech4Gamers), set
 * to scale by MSI's outside sizes and the motherboard's screw holes; sources and guesses in docs/CASE_LOOKS.md. All in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the panels end and the front piece starts, where its chamfer starts and ends, and the body's underside. */
const FRONT = 443;
const CHAMFER = 462;
const FACE = 476;
const FLOOR = 492;
/** The power supply cover's top and its front end. */
const LID = 374;
const LID_END = 285;
/** The wall the side fans hang on, set back from the tray: where it starts, and its opening. */
const WALL: Rect = [267, 10, 436, 488];
const GAP: Rect = [310, 34, 402, 429];
/** The middle of the side fans, from the back. */
const FAN = 357;

const SQ = (r: Rect, p = 8): Pattern => ({ k: 'square', p, open: 0.55, at: [r[0] + p / 2, r[1] + p / 2] });
/** A rectangle given from the back, on the far side's own axis. */
const far = (k: CaseKit, [a, b, c, d]: Rect): Rect => [k.D - c, b, k.D - a, d];

/** MSI's dragon, about `h` mm tall: the head over a body curled into an open ring with spikes along its back. */
export function dragon(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material) {
  const s = h / 50;
  const at = ([a, b]: Pt): Pt => [u + a * s, v + b * s];
  const fill = (p: Pt[]) => k.plate(f, p.map(at), d, d + 0.15, m);
  // The head, its crest swept back to the left, and the jaw.
  fill([[-22, -14], [-12, -20], [-1, -23], [-3, -19], [8, -20], [17, -17], [15, -13], [5, -13], [-4, -10], [-11, -4], [-16, 2], [-17, -6]]);
  fill([[4, -11], [15, -11], [13, -8], [5, -8]]);
  // The wing between head and body.
  fill([[-14, 3], [-6, -7], [2, -6], [-4, -1], [-10, 7]]);
  fill([[-7, 6], [-2, 0], [4, -4], [2, 2], [-3, 9]]);
  // The body: a ring that thins towards the tail.
  const ring = (r0: number, r1: number, a0: number, a1: number, n: number) => {
    const p = (r: number, t: number): Pt => [1 + r * Math.cos(t), 8 + r * Math.sin(t)];
    for (let i = 0; i < n; i++) {
      const [t0, t1] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n];
      const w = (t: number) => r1 - (r1 - r0) * (0.35 + 0.65 * Math.sin((Math.PI * (t - a0)) / (a1 - a0)));
      fill([p(r1, t0), p(r1, t1), p(w(t1), t1), p(w(t0), t0)]);
      if (i % 2) fill([p(r1 - 0.3, t0), p(r1 + 2.6, (t0 + t1) / 2 + 0.08), p(r1 - 0.3, t1)]);
    }
  };
  ring(11.5, 17.5, -0.75, 2.75, 14);
}

export const VELOX_300_TRAY: TrayDetails = {
  open: [
    { r: [36, 10, 78, 34], rad: 3 },
    { r: [203, 10, 247, 34], rad: 3 },
  ],
  cuts: [
    { r: [54, 62, 106, 84], rad: 3 },
    { r: [128, 63, 179, 85], rad: 3 },
    { r: [186, 63, 247, 85], rad: 3 },
    { pts: [[38, 91], [212, 91], [212, 193], [189, 217], [47, 217], [38, 209]] },
    { pts: [[241, 97], [248, 88], [264, 88], [264, 220], [241, 220]] },
    { r: [241, 236, 263, 341], rad: 4 },
    { r: [37, 347, 180, 370], rad: 3 },
    { r: [186, 347, 263, 370], rad: 3 },
  ],
  tiesV: [[235, 107, 21], [235, 181, 21], [235, 260, 21], [235, 332, 21], [254.5, 44, 21]],
  taps: [[182, 273], [182, 295], [29, 276]],
  screws: [[84, 27], [177, 28], [112, 41], [157, 48], [133, 228]],
};

export const VELOX_300: CaseStyle = {
  front1: FRONT,
  trayEnd: WALL[0],
  paleFilter: 1,
  back: {
    slots: 7,
    vent: SQ([110, 70, 218, 192]),
    ventPts: [[119, 69], [209, 69], [209, 90], [218, 90], [218, 169], [209, 169], [209, 191], [119, 191], [119, 169], [108, 169], [108, 90], [119, 90]],
    covers: { k: 'square', p: 3, open: 0.5 },
    slotW: 106,
    areas: [{ r: [97, 14, 217, 43], p: SQ([97, 14, 0, 0]) }, { r: [171, 213, 219, 379], p: SQ([171, 213, 0, 0]) }],
    cuts: [110.5, 215.5].flatMap((z) => [[61, 81], [172, 193]].map(([a, b]): Hole => ({ r: [z - 2.4, a!, z + 2.4, b!], rad: 2.3 }))),
    screws: [],
  },
  tray: { bottom: LID - 1 },
  shroud: { top: [{ r: [34, 46, 268, 206], p: { k: 'square', p: 8, open: 0.5 }, rad: 2 }], side: [] },
  front(k, _L, o) {
    const { W, D, m } = k;
    const low = 516;
    // The front piece: short walls, then chamfers in to the frame, deeper under a cap at the top.
    for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [FRONT + 0.6, 0.2, CHAMFER, low] : [D - CHAMFER, 0.2, D - FRONT - 0.6, low], -2.2, 0, m.shell);
    const n = Math.hypot(FACE - CHAMFER, 17);
    for (const s of [0, 1]) {
      const [a, b]: [Pt, Pt] = s ? [[FACE, W - 17], [CHAMFER, W]] : [[CHAMFER, 0], [FACE, 17]];
      const f = k.corner(a, b);
      const on = (p: Pt[]): Pt[] => (s ? p.map(([u, v]): Pt => [n - u, v]).reverse() : p);
      k.plate(f, on([[0, 0.4], [n, 0.4], [n, 29], [0, 21]]), -3, 0, m.shell);
      k.plate(f, on([[0, 20], [n, 20], [n, low], [0, low]]), -3.4, -2.2, m.shell);
      // Slanting louvres down the upper part.
      for (let i = 0; i < 12; i++) k.plate(f, on([[7, 36 + i * 10.6], [n - 1, 26 + i * 10.6], [n - 1, 28 + i * 10.6], [7, 38 + i * 10.6]]), -2.2, -1.7, m.dark);
    }
    k.box('top', [FRONT + 0.6, 0.6, CHAMFER, W - 0.6], -2.2, 0, m.shell);
    k.plate('top', [[CHAMFER - 0.1, 0.6], [FACE, 17], [FACE, W - 17], [CHAMFER - 0.1, W - 0.6]], -2.2, 0, m.shell);
    k.plate('bottom', [[FRONT + 0.6, 1], [CHAMFER, 1], [FACE - 2, 18], [FACE - 2, W - 18], [CHAMFER, W - 1], [FRONT + 0.6, W - 1]], low - k.floor - 2, low - k.floor, m.shell);
    // The frame behind the sheet, with the slots its pins push into.
    const pins: Hole[] = [[84, 7, 24], [118, 7, 24], [153, 7, 24], [45.5, 494, 512], [70, 494, 512], [165, 494, 512], [190, 494, 512]].map(([u, a, b]) => ({ r: [u! - 4, a!, u! + 4, b!], rad: 3.9 }));
    k.plate('front', [17, 0.4, W - 17, low], FACE - D - 2, FACE - D, m.shell, [{ r: [37, 28, 200, 489], rad: 2 }, ...pins]);
    k.mesh('front', [36, 27, 201, 490], FACE - D - 2.6, { k: 'round', p: 2.4, open: 0.42 }, [], 0, o.white ? m.inner : m.dark);
    // The sheet: a stepped field of square holes, edges folded back, wider wings at the foot with the series' name cut out.
    const p = 5.77;
    const [u0, v0] = [43, 28];
    const field: Pt[] = [];
    const [cols, rise] = [26, 70 / 26];
    for (let i = 0; i < cols; i++) {
      const y = v0 + Math.round((70 - i * rise) / p) * p;
      field.push([u0 + i * p, y], [u0 + (i + 1) * p, y]);
    }
    for (let i = cols; i-- > 0; ) {
      const y = v0 + Math.round((462 - i * rise) / p) * p;
      field.push([u0 + (i + 1) * p, y], [u0 + i * p, y]);
    }
    k.plate('front', [19, 1, W - 19, 512], -1.6, 0, m.shell, [{ pts: field }]);
    k.mesh('front', field, -0.8, { k: 'square', p, open: 0.6, at: [u0 + p / 2, v0 + p / 2] });
    for (const s of [0, 1]) {
      const a: Pt = [D, 19];
      const b: Pt = [D - 10, 9];
      const c: Pt = [D - 19, 0.4];
      const flip = ([x, w]: Pt): Pt => [x, W - w];
      const f1 = s ? k.corner(flip(a), flip(b)) : k.corner(b, a);
      const f2 = s ? k.corner(flip(b), flip(c)) : k.corner(c, b);
      const [n1, n2] = [Math.hypot(10, 10), Math.hypot(9, 8.6)];
      k.plate(f1, [0, 30, n1, 512], -1.6, 0, m.shell);
      k.plate(f2, s ? [[0, 401], [n2, 412], [n2, 512], [0, 512]] : [[0, 412], [n2, 401], [n2, 512], [0, 512]], -1.6, 0, m.shell);
      if (!s) k.text(f2, 'MPG', n2 / 2, 460, 9, 0.1, { weight: 900, turn: Math.PI / 2, color: '#0a0b0d' });
    }
    dragon(k, 'front', 60, 47, 50, 0, k.paint(o.white ? '#b9bdc2' : '#8f9398', { metalness: 0.5, roughness: 0.4 }));
    // The steel the fans' rails hang on, right behind the front piece.
    k.plate('front', [2, 3, W - 2, FLOOR - 2], FRONT - D - 1.4, FRONT - D, m.inner, [{ r: [30, 26, W - 30, 470], rad: 4 }]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { W, m } = k;
    // The lid, in square holes, plain along the far side where the ports are.
    const r: Rect = [13, 38, 412, 194];
    k.plate('top', [0, 0.3, FRONT, W - 0.3], -2, 0, m.shell, [{ r }], 0.6);
    k.mesh('top', r, -1, { k: 'square', p: 3.55, open: 0.42 });
    const v = 16;
    ports(k, 'top', 'u', v, [['jack', 315], ['usb', 295], ['usb', 268], ['c', 244]]);
    const power: Pt[] = [[347, v - 4.6], [370, v - 4.6], [376, v + 1], [376, v + 4.6], [352, v + 4.6], [347, v]];
    const led: Pt[] = [[326, v + 4.6], [334, v + 4.6], [342, v - 4.6], [334, v - 4.6]];
    for (const s of [power, led]) (k.plate('top', s, 0, 0.5, m.shell), line(k, 'top', s, 0, 0.8));
    k.disc('top', 361, v, 0.8, 0.5, 0.6, m.logo);
    const ink = { weight: 600, turn: Math.PI, color: k.shade(o.white ? -0.5 : 1.1) };
    k.text('top', 'POWER', 361, v - 8.5, 2.6, 0.1, ink);
    k.text('top', 'LED', 331, v - 8.5, 2.6, 0.1, ink);
    // The shelf under it: one long opening over the board with two ribs, and rows of slots for 120 and 140 mm fans.
    const holes: Hole[] = [];
    for (const g of [31, 136, 155.5]) for (const [a, b] of [[24, 48], [53, 104], [109, 185], [190, 240], [245, 330], [335, 380], [385, 418]] as const) holes.push({ r: [a, W - g - 2.3, b, W - g + 2.3], rad: 2.2 });
    for (const [a, b] of [[30, 144], [162, 280], [296, 416]] as const) holes.push({ r: [a, W - 126, b, W - 42], rad: 5 });
    holes.push({ r: [362, W - 192, 392, W - 178], rad: 3 });
    k.plate('top', [3, 5, FRONT - 3, W - 5], -14.6, -13.4, m.inner, holes, 1);
    for (const x of [153, 288]) k.plate('top', [x - 4, W - 122, x + 4, W - 46], -13.4, -11.6, m.inner, [], 3.8);
    k.plate('top', [28, W - 148, 416, W - 143], -13.4, -11.6, m.inner, [], 2.4);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, m } = k;
    const d = FLOOR - k.floor;
    // The floor in squares under the power supply and again in front of it, with plain bands and tool holes between.
    const a: Rect = [24, 57, 260, 183];
    const b: Rect = [308, 66, 368, 183];
    const slots: Hole[] = [[42, 116, 46], [42, 116, 194], [162, 236, 46], [162, 236, 194]].map(([x, y, z]) => ({ r: [x!, z! - 4, y!, z! + 4], rad: 2 }));
    const holes: Hole[] = [[270, 60], [290, 60], [290, 122], [288, 178], [384, 64], [384, 90], [386, 176]].map(([x, z]) => ({ c: [x!, z!], rad: 1.8 }));
    k.plate('bottom', [1, 1, FRONT, W - 1], d - 1.5, d, m.shell, [{ r: a }, { r: b }, { r: [372, 88, 386, 138], rad: 1 }, { r: [264, 148, 306, 152], rad: 2 }, ...slots, ...holes], 0.6);
    k.mesh('bottom', a, d - 0.7, SQ(a));
    k.mesh('bottom', b, d - 0.7, SQ(b));
    line(k, 'bottom', box([19, 50, 395, 190]), d, 1);
    // The long filter in its frame slides out at the back.
    k.plate('bottom', [6, 52, 393, 188], d + 0.6, d + 3, m.dark, [{ r: [14, 58, 387, 182] }], 2);
    for (let i = 1; i < 9; i++) k.box('bottom', [14 + i * 41.4 - 1, 58, 14 + i * 41.4 + 1, 182], d + 1.2, d + 3, m.dark);
    for (const z of [99, 141]) k.box('bottom', [14, z - 1, 387, z + 1], d + 1.2, d + 3, m.dark);
    k.mesh('bottom', [14, 58, 387, 182], d + 1.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [-3, 109, 7, 131], d + 0.6, d + 3, m.dark, [], 2);
    // Feet: hollow-sided wedges, cut at a slant towards the middle, with a pad under each.
    const tall = k.H - FLOOR;
    for (const [x0, x1, p, q] of [[1, 85, 1, 70], [352, FRONT, 368, FRONT]] as const) for (const [z0, z1] of [[1, 41], [W - 41, W - 1]] as const) {
      k.taper('bottom', [x0, z0, x1, z1], [p, z0, q, z1], d, d + tall - 1.4, m.shell);
      k.box('bottom', [p + 3, z0 + 3, q - 3, z1 - 3], d + tall - 1.4, d + tall, m.rubber);
      const w: Pt[] = p === 1 ? [[6, FLOOR + 5], [74, FLOOR + 5], [66, k.H - 5], [6, k.H - 5]] : [[364, FLOOR + 5], [438, FLOOR + 5], [438, k.H - 5], [374, k.H - 5]];
      if (z0 === 1) k.plate('far', w.map(([x, y]): Pt => [k.D - x, y]), -0.95, -0.7, m.dark);
      else k.plate('side', w, -0.95, -0.7, m.dark);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    if (!o.open) glassPanel(k, 'side', [0, 2.4, FRONT, FLOOR], -4, 0, [27, 26, 24, 22], 0.8, k.paint(o.white ? '#dfe3e5' : '#08090b', { roughness: 0.3 }));
    // The far panel: square holes beside the front fans and behind the board.
    const areas: Rect[] = [[29, 31, 141, 455], [305, 31, 417, 455]];
    k.plate('far', far(k, [0, 2.4, FRONT, FLOOR]), -1.6, 0, m.shell, areas.map((r): Hole => ({ r: far(k, r) })), 1);
    for (const r of areas) k.mesh('far', far(k, r), -0.8, SQ(far(k, r)));
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The frame behind each panel, riveted at its corners.
    const hole: Rect = [24, 22, 419, 472];
    sideFrame(k, FRONT - 1, hole, 5, 2);
    k.plate('far', far(k, [3, 3, FRONT - 1, FLOOR - 2]), -4, -2.8, m.inner, [{ r: far(k, hole), rad: 5 }]);
    for (const [x, y] of [[8, 14], [17, 8], [8, 478], [17, 485], [426, 14], [435, 8], [426, 478], [435, 485]] as Pt[]) (screw(k, 'side', x, y, -4.7, 2), screw(k, 'far', D - x, y, -2.8, 2));
    for (const x of [45, 55, 66, 373, 384, 395]) (k.disc('side', x, 11, x === 55 || x === 384 ? 3.6 : 1.8, -4.65, -4.5, m.dark), k.disc('far', D - x, 11, x === 55 || x === 384 ? 3.6 : 1.8, -2.8, -2.65, m.dark));
    for (const x of [12, 431]) (k.disc('side', x, 194, 3, -4.65, -4.5, m.dark), k.disc('far', D - x, 194, 3, -2.8, -2.65, m.dark));
    // Slots in the rear post beside the cards.
    for (let i = 0; i < 4; i++) k.plate('side', [8, 230 + i * 41, 16, 258 + i * 41], -4.65, -4.5, m.dark, [], 3.8);
    // The wall for the side fans, set back from the tray, with slots down both sides of its opening.
    const deep = -(k.trayZ - 7);
    const cx = FAN;
    const slots: Hole[] = [];
    for (const [a, b] of [[54, 125], [130, 215], [221, 266], [270, 353], [358, 420]] as const) for (const x of [cx - 52.5, cx + 52.5]) slots.push({ r: [x - 2.2, a, x + 2.2, b], rad: 2.1 });
    for (const y of [85, 232, 367]) slots.push({ r: [274, y - 3, 288, y + 3], rad: 1 });
    k.plate('tray', [WALL[0], WALL[1], WALL[2], WALL[3]], deep, deep + 1.2, m.inner, [{ r: GAP, rad: 3 }, ...slots], 1);
    k.box('tray', [WALL[0] - 1.2, WALL[1], WALL[0], WALL[3]], deep, 0, m.inner);
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    // The rubber flaps over the two holes at the top, slit into stars.
    const rubber = k.paint(o.white ? '#9a9ea3' : '#17181a', { roughness: 0.95 });
    for (const [a, b] of [[36, 78], [203, 247]] as const) {
      k.plate('tray', [a - 4, 6, b + 4, 38], 0, 1.4, rubber, [], 3);
      for (const c of [a + 11, b - 11]) for (let i = 0; i < 3; i++) {
        const t = (i * Math.PI) / 3;
        const [dx, dy] = [Math.cos(t) * 10, Math.sin(t) * 11];
        bar(k, 'tray', [c - dx, 22 - dy], [c + dx, 22 + dy], 0.8, 1.4, 1.5, m.dark);
      }
    }
    // Panels pressed into the tray.
    for (const r of [[34, 223, 227, 290], [39, 242, 176, 283], [34, 313, 227, 334]] as Rect[]) line(k, 'tray', box(r), 0, 1);
    line(k, 'tray', box([218, 91, 230, 182]), 0, 0.9);
    line(k, 'tray', box([21, 89, 35, 181]), 0, 0.9);
    // Drive plates behind the tray: one across the processor opening, one below it.
    const dimples: Hole[] = [55, 115, 134, 192].flatMap((x) => [99, 171].map((y): Hole => ({ c: [x, y], rad: 1.8 })));
    k.plate('tray', [34, 88, 213, 180], -8, -6.8, m.inner, dimples, 3);
    for (const h of dimples) if ('c' in h) k.ring('tray', h.c[0], h.c[1], 4, 0.7, -6.7, m.inner);
    k.plate('tray', [30, 232, 214, 330], -9, -7.8, m.inner, [], 3);
    // Straps behind the tray with the name on them.
    const strap = k.paint(o.white ? '#c9cbce' : '#33353a', { roughness: 0.9 });
    for (const y of [107, 259]) (k.plate('tray', [232, y - 6, 272, y + 6], -14, -12.6, strap, [], 1), k.text('tray', 'msi', 252, y, 5, -14.1, { weight: 800, color: o.white ? '#4a4d52' : '#c9ccd2' }));
    // The holder for a long card: an arm on a thumbscrew beside the fans.
    k.plate('tray', [283, 352, 300, 361], deep + 1.2, 16, m.dark, [], 1);
    k.disc('tray', 293, 353, 5.4, 16, 24, m.metal);
    k.plate('tray', [288, 356, 376, 362], 14, 26, m.dark, [], 2);
    // The cover's front end: a badge piece that slants back under the cables' gap, with its two grips.
    k.plate('side', [[LID_END - 28, LID + 1], [LID_END, LID + 1], [LID_END, 402], [LID_END - 14, 418], [LID_END - 14, 462], [LID_END - 28, 462]], -11, -9.4, m.shell);
    k.text('side', 'msi', LID_END - 6.5, 390, 8, -9.2, { weight: 800, turn: -Math.PI / 2, color: k.shade(o.white ? -0.3 : 0.9) });
    k.box('tray', [30, LID - 4, 264, LID], 0, 4, m.inner);
    // A plate for a fan or drives on the floor in front of the cover.
    const fd = FLOOR - k.floor - 1.5;
    const plate: Hole[] = [{ r: [322, 88, 342, 112], rad: 1 }, { r: [350, 88, 370, 112], rad: 1 }];
    for (const x of [309, 383]) for (const z of [62, 140]) plate.push({ r: [x - 2, z - 14, x + 2, z + 14], rad: 1.9 });
    for (const z of [58, 146]) for (const x of [330, 362]) plate.push({ r: [x - 11, z - 2, x + 11, z + 2], rad: 1.9 });
    k.plate('bottom', [300, 44, 392, 156], fd - 9, fd - 7.8, m.inner, plate, 3);
    for (const x of [300, 391]) k.box('bottom', [x, 60, x + 1, 140], fd - 8, fd, m.inner);
    // Rails the power supply slides on.
    for (const z of [58, 178]) k.box('bottom', [40, z - 6, 150, z + 6], fd - 3.2, fd, m.rubber);
    // The back: the lid's thumbscrews, folds round the openings, screws, and finger grips let into both panels' edges.
    for (const z of [17, W - 17]) thumb(k, 'back', z, 7, 12);
    line(k, 'back', box([44, 62, 93, 222]), 0, 0.9);
    line(k, 'back', box([44, 226, 155, 376]), 0, 0.9);
    line(k, 'back', [[116, 65], [212, 65], [212, 87], [221, 87], [221, 172], [212, 172], [212, 194], [116, 194], [116, 172], [105, 172], [105, 87], [116, 87]], 0, 0.9);
    for (const [z, y] of [[17, 40], [35, 60], [89, 60], [36, 155], [137, 219], [36, 261], [164, 261], [36, 369], [164, 368], [76, 382], [138, 389], [201, 389], [223, 401], [31, 492], [204, 492], [223, 482]] as Pt[]) if (y < 488) screw(k, 'back', z, y, 0, 2);
    for (const z of [7, W - 7]) k.plate('back', [z - 4, 28, z + 4, 62], 0, 1.6, m.dark, [], 3);
  },
};
