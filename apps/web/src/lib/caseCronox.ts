/**
 * ASUS's ROG Cronox (GR801) and Cronox ARGB: glass bent round the front corner, a pillar set off to the far side of the front
 * that carries on as a rail along the roof, a lit gutter beside it, and a wide screen on the power supply's cover. The ARGB
 * version comes with fans and a lit plate over the three at the side. Read off ASUS's straight-on pictures of both sides, open
 * and closed, and the front (their motherboard holes set the scale of the tray), and slanted ones of the roof, floor and back;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { line, screw } from './casePa602';
import { bar, type CaseStyle } from './caseStyle';
import { rogEye } from './rogEye';

type Pt = [number, number];
type P3 = [number, number, number];

/** Across, from the far side: the pillar and rail's inner side, and where the roof stops sloping. */
const RAIL = 53;
/** Down: the rail's underside, the roof, its underside, and the floor the feet stand under. */
const ROOF = 18;
const LIP = 28;
const FLOOR = 587;
/** From the back: the glass's front, and the ends of the roof and the tray. */
const GLASS = 545;
const NOSE = 553;
const TRAY = 380;
/** The power supply's cover: its top, how far it stands off the tray, and where its front corner is cut off. */
const COVER = 420;
const OUT = 63;
const CUT = 337;
/** Middles of the openings beside the board. */
const BLOW = [138, 258, 378, 498];

export const CRONOX_TRAY: TrayDetails = {
  open: [{ r: [61.7, 83.8, 110.7, 105.9], rad: 3 }, { r: [136, 83.8, 184.4, 105.9], rad: 3 }, { r: [193.6, 83.8, 241.4, 105.9], rad: 3 }],
  cuts: [
    { pts: [[56.5, 115.7], [75, 111.1], [191.3, 111.1], [217.2, 137.8], [217.2, 240.4], [75, 240.4], [55.4, 220.7], [55.4, 132]] },
    { pts: [[43.3, 57.1], [105.5, 57.1], [120.5, 72.2], [120.5, 76.9], [58.8, 76.9], [43.3, 62.4]] },
    { pts: [[162.5, 57.1], [224.7, 57.1], [239.7, 72.2], [239.7, 76.9], [178.1, 76.9], [162.5, 62.4]] },
    { pts: [[39.8, 373.9], [183.8, 373.9], [183.8, 396.5], [122.2, 396.5], [122.2, 405.2], [68, 405.2], [58.8, 395.9], [39.8, 395.9]] },
    { pts: [[192.5, 373.9], [241.4, 373.9], [251.2, 384.9], [251.2, 395.9], [237.4, 395.9], [237.4, 405.2], [200, 405.2], [192.5, 398.8]] },
    // The slot the graphics card's holder slides in.
    { r: [340.8, 330, 344.8, 401.7], rad: 1.8 },
  ],
  tiesU: [[140.6, 72.8, 22]],
  tiesV: [[216.1, 296.1, 28], [360.1, 218.4, 20], [352.6, 190.6, 32], [360.1, 308.9, 18], [352.6, 295.5, 30], [360.1, 367, 18]],
  press: [
    [[31.2, 80.9], [270.8, 80.9], [277.7, 88.5], [277.7, 393.6], [269.1, 402.9], [31.2, 402.9]],
    [[208.6, 112.3], [223, 112.3], [238.5, 127.9], [238.5, 143.6], [232.8, 143.6], [232.8, 132], [220.1, 117.5], [208.6, 117.5]],
    [[232.8, 217.8], [239.7, 217.8], [239.7, 349.5], [223, 369.2], [35.8, 369.2], [35.8, 363.4], [219, 363.4], [232.8, 348.3]],
    [247.2, 107.6, 271.4, 241],
    [247.2, 261.3, 271.4, 368.6],
    [[91, 295.5], [139, 295.5], [143.5, 300], [143.5, 325.3], [139, 329.8], [91, 329.8], [86.5, 325.3], [86.5, 300]],
  ],
  wells: [[232, 209]],
  etch: [['ATX              A', 115, 304, 4], ['Micro ATX   M', 115, 313, 4], ['Mini ITX       I', 115, 322, 4]],
};

/** Slanting slots in rows, broken like bricks, over a field of the back given from the glass side; each falls towards the glass. */
function slats([a, b, c, d]: Rect, skip: (w: number, y: number) => boolean = () => false): Hole[] {
  const out: Hole[] = [];
  const [run, gap, h] = [20, 5, 8.6];
  for (let n = 0, y0 = b - (c - a); y0 < d; y0 += 13.4, n++)
    for (let w = a - (n % 2) * 12.5; w < c; w += run + gap) {
      // From the glass side the slot rises as it goes in; cut it to the field.
      const [p, q] = [Math.max(w, a), Math.min(w + run, c)];
      const at = (x: number) => y0 + (c - x);
      const lo = Math.max(p, c - (d - h - y0));
      const hi = Math.min(q, c - (b - y0));
      if (hi - lo < 5 || skip((lo + hi) / 2, at((lo + hi) / 2))) continue;
      out.push({ pts: [[lo, at(lo)], [hi, at(hi)], [hi, at(hi) + h], [lo, at(lo) + h]] });
    }
  return out;
}

const flip = (k: CaseKit, f: FaceId, pts: Pt[]): Pt[] => (f === 'far' ? pts.map(([x, y]) => [k.D - x, y]) : pts);
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'far' ? [k.D - c, b, k.D - a, d] : [a, b, c, d]);

/** The five leaning windows of the roof and the floor, from x0 on: `z0` to `z1` across, given from the far side. */
function windows(x0: number, x1: number, z0: number, z1: number): Pt[][] {
  const lean = z1 - z0;
  const step = (x1 - x0 + lean) / 5;
  return [0, 1, 2, 3, 4].map((i) => {
    const [a, b] = [x0 - lean + i * step + 15, x0 - lean + (i + 1) * step];
    // Each leans forward towards the glass; the first and last are cut off square.
    if (i === 0) return [[x0, z1 - (b + lean - x0)], [b + lean, z1], [x0, z1]];
    if (i === 4) return [[a, z0], [x1 - 34, z0], [x1, z0 + 34], [x1, z1], [a + lean, z1]];
    return [[a, z0], [b, z0], [b + lean, z1], [a + lean, z1]].map(([x, z]): Pt => [Math.max(x!, x0), x! < x0 ? z! + (x0 - x!) : z!]);
  });
}

function cronox(argb: boolean): CaseStyle {
  return {
    front1: 540,
    trayEnd: TRAY,
    paleFilter: 1,
    back: {
      slots: 8,
      from: LIP,
      vent: { k: 'round', p: 9, open: 0.01 },
      ventOpen: 1,
      ventPts: [[127, 70], [204.7, 70], [204.7, 224], [127, 224]],
      covers: { k: 'diag', p: 21, q: 10, open: 0.6, lean: -1 },
      cuts: [
        ...slats([43.6, 70, 121.3, 224]),
        ...slats([25, 344, 83, 419]),
        ...slats([25, 419, 131, 542], (w, y) => w > 118 && y < 430),
        ...([[30, 76, 101], [131, 76, 101], [30, 206, 231], [131, 206, 231], [27, 428, 446], [27, 526, 544]] as P3[]).map(([w, a, b]): Hole => ({ r: [w - 3, a, w + 3, b], rad: 3 })),
      ].map((h): Hole => ('pts' in h ? { pts: h.pts.map(([w, y]): Pt => [248.3 - w, y]) } : 'r' in h ? { ...h, r: [248.3 - h.r[2], h.r[1], 248.3 - h.r[0], h.r[3]] } : h)),
    },
    tray: { bottom: COVER - 8 },
    front(k, _L, o) {
      const { W, D, m } = k;
      const g = GLASS - D;
      const u = W - RAIL;
      // The pillar: brushed, with the lit eye and line and the long pressed name down it.
      const brushed = k.paint(o.white ? '#e4e6e8' : '#2a2b2e', { metalness: 0.5, roughness: 0.38 });
      k.box('front', [u, 0.4, W, k.H - 1], g - 6, -0.6, brushed);
      rogEye(k, 'front', [u + 5.5, 25, u + 48.5, 48], -0.6, 0, o.light());
      k.box('front', [u, 67, W, 69.4], -0.6, -0.2, o.light());
      const name = k.shade(o.white ? -0.09 : 0.2, brushed);
      // Narrow capitals running down it.
      const down = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -0.74, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0)).setPosition(D / 2 - 0.45, k.H / 2 - 335, W / 2 - 221.8);
      k.text(down, 'ROG·REPUBLIC OF GAMERS', 0, 0, 31, 0, { weight: 700, spacing: 0.015, color: name });
      for (const f of [u + 0.1, W - 0.7]) k.box('front', [f, 70, f + 0.6, k.H - 4], -0.6, -0.4, m.trim);
      // Glass across the rest of the front, bent round the corner to the side.
      const border = o.white ? m.shell : m.frit;
      const R = 14;
      glassPanel(k, 'front', [R, LIP, u - 1, FLOOR], g - 4, g, [0, 30, 6, 30], 0.5, border);
      const bend: P3[][] = [LIP, FLOOR].map((y) => [0, 1, 2, 3, 4, 5, 6].map((i): P3 => {
        const a = (i / 6) * (Math.PI / 2);
        return [GLASS - R + R * Math.sin(a), y, W - R + R * Math.cos(a)];
      }));
      k.skin(bend, m.glass);
      for (const [a, b] of [[LIP, LIP + 30], [FLOOR - 30, FLOOR]] as const) k.skin([a, b].map((y, r) => bend[r]!.map(([x, , z]): P3 => [x - 0.6, y, z - 0.6])), border);
      // The steel header and sill the glass clips to, and the wall where it meets the pillar.
      for (const [a, b] of [[LIP, LIP + 29], [FLOOR - 29, FLOOR]] as const) k.box('front', [8, a, u, b], g - 12, g - 5, m.shell);
      k.box('front', [u - 3, LIP, u, FLOOR], g - 34, g - 5, m.shell);
      // What is printed on the glass.
      const [ink, red] = o.white ? ['#8d9197', '#8d9197'] : ['#b9bbbe', '#c8242e'];
      const d = g + 0.05;
      k.plate('front', [[22, 69], [48.5, 69], [47, 77.5], [22, 77.5]], d, d + 0.1, k.paint(ink));
      k.plate('front', [49.5, 69, 85, 77.5], d, d + 0.1, k.paint(red));
      rogEye(k, 'front', [25.5, 70.8, 36.5, 76], d + 0.1, d + 0.2, m.dark);
      k.text('front', 'GR801', 67, 73.4, 5, d + 0.2, { weight: 800, color: '#17181a' });
      for (const [s, a, y] of [['"ROG"', 26.8, 83], ['REPUBLIC OF GAMERS', 43, 88.4], ['EST. 2006', 30.5, 93.8]] as const) k.text('front', s, a, y, 2.7, d, { weight: 600, spacing: 0.02, color: ink });
      k.text('front', 'ROG', 94, 134, 24, d, { weight: 300, spacing: 0.1, color: o.white ? '#a9adb2' : '#77797d' });
      k.text('front', 'ROG', 56, 508, 11, d, { weight: 800, spacing: 0.1, color: ink });
      k.text('front', 'ROG-REPUBLIC OF GAMERS', 52, 520, 2.7, d, { weight: 600, spacing: 0.02, color: ink });
      for (let i = 0; i < 30; i++) bar(k, 'front', [22 + i * 3.6, 530 + (i % 2) * 1.8], [25.6 + i * 3.6, 530 + ((i + 1) % 2) * 1.8], 0.4, d, d + 0.05, k.paint(ink));
      for (const [i, s] of ['INGREDIENTS:', 'GAME CONTROLLER    COOL DRINKS', 'GAME MOUSE    STRATEGY', 'LIGHTING EFFECTS    TEAMWORK', 'SSD SNACKS    1% LUCK'].entries()) k.text('front', s, 47, 538 + i * 3.7, 2, d, { weight: 600, spacing: 0.02, color: ink });
    },
    top(k, _L, o) {
      const { W, D, m } = k;
      const r = -ROOF;
      const brushed = k.paint(o.white ? '#e4e6e8' : '#2a2b2e', { metalness: 0.5, roughness: 0.38 });
      // The rail over the far side, one with the pillar.
      k.box('top', [0.4, 0.4, GLASS - 6, RAIL], -31.5, 0, brushed);
      // The lit gutter along its foot.
      k.quad([[2, 13, RAIL + 0.3], [527, 13, RAIL + 0.3], [527, 21, 63], [2, 21, 63]], o.light());
      // The roof: flat over the glass side, sloping down to the gutter, its front corner rounded, with five leaning mesh windows.
      const flat = 100;
      const holes = windows(40, 502, 110, 214);
      const arc = [0, 1, 2, 3, 4].map((i): Pt => [NOSE - 18 + 18 * Math.cos((i / 4) * (Math.PI / 2)), W - 18.4 + 18 * Math.sin((i / 4) * (Math.PI / 2))]);
      const slab: Pt[] = [[0.4, flat], [NOSE, flat], ...arc, [0.4, W - 0.4]];
      k.plate('top', slab, r - 9.6, r, m.shell, holes.map((pts): Hole => ({ pts })));
      for (const w of holes) k.mesh('top', w, r - 1.6, { k: 'hex', p: 4.6, q: 7.97, open: 0.66 });
      k.quad([[0.4, ROOF, flat], [NOSE, ROOF, flat], [532, 24, 63], [0.4, 24, 63]], m.shell);
      k.box('top', [0.4, RAIL, 532, flat], r - 9.6, r - 6.2, m.shell);
      k.quad([[NOSE, ROOF, flat], [NOSE, LIP, flat], [532, LIP, 63], [532, 24, 63]], m.shell);
      // What is printed at its front.
      const ink = k.shade(o.white ? -0.35 : 0.75);
      const up = { turn: -Math.PI / 2, weight: 600, spacing: 0.04, color: ink };
      k.plate('top', [508, 196, 516, 226], r, r + 0.05, k.paint(ink));
      rogEye(k, k.slope([516, k.H - ROOF - 0.1], [508, k.H - ROOF - 0.1]), [24, 1.5, 36, 6.5], 0, 0.05, m.shell);
      k.text('top', 'GR801', 513, 184, 4.4, r + 0.1, up);
      for (const [i, s] of ['ROG-branded products always promise you absolute leading', 'performance for those keen on winning power. Innovative', 'user controls deliver true game-ruling innovation.'].entries()) k.text('top', s, 522 + i * 5, 181 + i * 2, 2.6, r + 0.1, up);
      // The ports and buttons along the rail, front to back.
      const z = 27;
      for (const x of [290, 307, 324, 341]) {
        ports(k, 'top', 'v', x, [['usb', z]], 0);
        k.text('top', 'USB 3.0', x + 6, z, 1.9, 0.1, up);
      }
      for (const x of [358, 375]) {
        ports(k, 'top', 'v', x, [['c', z]], 0);
        k.text('top', 'TYPE C', x + 5, z, 1.9, 0.1, up);
      }
      for (const [x, y] of [[393, 38], [394, 28], [395, 18]] as Pt[]) k.disc('top', x, y, 1.1, 0, 0.1, y === 38 ? m.logo : m.dark);
      k.text('top', 'MODE   COLOR   MB', 397.6, 28, 1.7, 0.1, up);
      ports(k, 'top', 'v', 408, [['jack', 18]], 0);
      for (const [x, y, s] of [[408, 38, 'LED'], [420, 27, 'RESET']] as const) {
        k.disc('top', x, y, 4.4, 0, 0.8, m.trim);
        k.ring('top', x, y, 4.7, 0.25, 0.1, m.dark);
        k.text('top', s, x + 7.4, y, 1.9, 0.1, up);
      }
      const hex: Pt[] = [[444, 21], [444, 33], [448, 37.5], [460, 33.5], [463, 29], [463, 25], [460, 20.5], [448, 16.5]];
      k.plate('top', hex, 0, 0.9, m.trim);
      k.plate('top', hex.map(([x, y]): Pt => [453.5 + (x - 453.5) * 1.06, 27 + (y - 27) * 1.06]), 0, 0.1, m.dark);
      k.ring('top', 453.5, 27, 1.7, 0.3, 1, m.logo);
      k.box('top', [488, 14, 488.5, 40], 0, 0.1, k.paint(ink));
      k.text('top', 'R . O . G', 494, 27, 3.4, 0.1, up);
      k.text('top', 'For Those Who Dare', 520, 20, 2.1, 0.1, { ...up, turn: 0 });
      k.text('top', 'Achieve Your True Potential in Play', 527, 24, 2.1, 0.1, { ...up, turn: 0 });
      rogEye(k, 'top', [508, 34, 522, 41], 0, 0.05, k.paint(ink));
      void D;
    },
    bottom(k) {
      const { W, D, m } = k;
      const d = FLOOR - k.floor;
      const holes = windows(24, 505, 118, 232);
      k.plate('bottom', [0.6, 0.6, GLASS - 2, W - 2], d - 1.6, d, m.shell, holes.map((pts): Hole => ({ pts })));
      for (const w of holes) k.mesh('bottom', w, d - 0.8, { k: 'round', p: 2, open: 0.42 }, [], 0, m.shell);
      // Under the far side it stands on a long sill, with a channel let into its outside.
      const z = k.H - k.floor;
      k.box('bottom', [2, 7, D - 4, RAIL], 0, z - 1.4, m.shell);
      k.box('bottom', [2, 0.4, GLASS, 7], 0, 5.4, m.shell);
      k.box('bottom', [2, 0.4, GLASS, 7], z - 9, z - 1.4, m.shell);
      k.box('bottom', [GLASS, 0.4, D - 4, 7], 0, z - 1.4, m.shell);
      // Under the glass side a leg at each end, thinning towards the middle both ways, with a lit slit down it.
      for (const f of [0, 1]) {
        const x = (v: number) => (f ? 537 - v : v);
        const pts: Pt[] = [[x(0.6), FLOOR], [x(154), FLOOR], [x(30), k.H - 1.4], [x(0.6), k.H - 1.4]];
        k.plate('side', f ? [...pts].reverse() : pts, -26, -0.6, m.shell);
        const back: P3[] = [[x(0.6), FLOOR, W - 26], [x(0.6), k.H - 1.4, W - 26], [x(0.6), FLOOR + 3, RAIL], [x(0.6), FLOOR, RAIL]];
        k.quad(back, m.shell);
        k.quad(back.map(([, y, w]): P3 => [x(40), y, w]), m.shell, true);
        k.quad([[x(0.6), k.H - 1.4, W - 26], [x(40), k.H - 1.4, W - 26], [x(40), FLOOR + 3, RAIL], [x(0.6), FLOOR + 3, RAIL]], m.shell);
      }
      for (const [a, b] of [[2, 28], [510, 535]] as const) k.box('bottom', [a, W - 24, b, W - 3], z - 1.4, z, m.rubber);
      for (const [a, b] of [[4, 60], [480, 560]] as const) k.box('bottom', [a, 12, b, 46], z - 1.4, z, m.rubber);
    },
    sides(k, _L, o) {
      const { W, D, m } = k;
      for (const x of [10, 524]) k.box('side', [x, FLOOR, x + 3, k.H - 1.4], -0.6, -0.3, o.light());
      // Rails over and under the glass side's opening, with the clips the door catches in, and a post at the back.
      for (const [a, b, y] of [[LIP, 58, 44], [557, FLOOR, 572]] as const) {
        k.box('side', [1, a, 532, b], -26, -5, m.shell);
        for (const x of [24, 247, 470]) k.plate('side', [[x, y - 2.6], [x + 28, y - 2.6], [x + 34, y - 7], [x + 58, y - 7], [x + 69, y], [x + 58, y + 7], [x + 34, y + 7], [x + 28, y + 2.6], [x, y + 2.6]], -5, -4.8, m.dark);
        for (const x of [9, 527]) for (const e of [-9, 0, 9]) screw(k, 'side', x + (e ? 4 : -2), y + e, -5, 1.8);
      }
      for (const x of [40, 236, 336]) k.box('side', [x, 34.5, x + 18, 40.5], -5, -4.8, m.dark);
      k.box('side', [1, 58, 21, 557], -8, -5, m.shell);
      // The glass, on to where it bends round the corner.
      if (!o.open) {
        glassPanel(k, 'side', [0.6, LIP, GLASS - 14, FLOOR], -4, 0, [21, 30, 0, 30], 0.5, o.white ? m.shell : m.frit);
        const [ink, red] = o.white ? ['#a4a8ad', '#a4a8ad'] : ['#c8242e', '#c8242e'];
        const paint = k.paint(ink);
        const d = 0.05;
        k.plate('side', [31, 500, 123, 548], d, d + 0.05, paint, [{ pts: [[32, 501], [122, 501], [122, 543], [118, 547], [32, 547]] }]);
        rogEye(k, 'side', [92, 504, 117, 518], d, d + 0.05, paint);
        k.text('side', 'ROG', 57, 507.5, 7, d, { weight: 800, spacing: 0.3, color: ink });
        k.text('side', 'ROG-REPUBLIC OF GAMERS', 57, 516, 2.6, d, { weight: 600, spacing: 0.02, color: ink });
        for (const [i, s] of ['INGREDIENTS:', 'GAME CONTROLLER    COOL DRINKS', 'GAME MOUSE    STRATEGY', 'LIGHTING EFFECTS    TEAMWORK', 'SSD SNACKS    1% LUCK'].entries()) k.text('side', s, 58, 525.5 + i * 4, 2.1, d, { weight: 600, spacing: 0.02, color: ink });
        k.text('side', 'ROG CASE', 160, 543, 8.6, d, { weight: 800, spacing: 0.02, color: ink });
        k.plate('side', [[198, 538], [248, 538], [248, 548], [194, 548], [194, 542]], d, d + 0.05, k.paint(red));
        k.text('side', argb ? 'ROG CRONOX ARGB' : 'ROG CRONOX', 221, 543, argb ? 3.4 : 5.4, d + 0.1, { weight: 800, spacing: 0.02, color: o.white ? '#f4f5f6' : '#17181a' });
      }
      // The far side: a steel door, mesh below a line falling across it, with the eye pressed in above.
      const far = (pts: Pt[]) => flip(k, 'far', pts);
      const field = far([[513, 62], [513, 559], [29, 559], [29, 432], [401, 62]]);
      k.plate('far', on(k, 'far', [0.6, 32.5, 543, 588]), -1.6, 0, m.shell, [{ pts: field }]);
      k.mesh('far', field, -0.8, { k: 'square', p: 4.2, open: 0.42 });
      const [a, b, c, e] = [D - 295, 65, D - 15, 208] as Rect;
      const pressed = k.paint(k.shade(o.white ? -0.07 : 0.14));
      rogEye(k, 'far', [a, b, c, e], 0, 0.12, pressed);
      rogEye(k, 'far', [a + 1.4, b + 1.2, c - 1, e - 1], 0.12, 0.2, m.shell);
      // Lines pressed along the rail and the pillar, and the corner piece between them.
      for (const y of [12.5, 25]) k.box('far', on(k, 'far', [0.6, y, 522 - y, y + 0.7]), -0.3, 0.05, m.trim);
      for (const x of [548, 560.5]) k.box('far', on(k, 'far', [x, 60, x + 0.7, 617]), -0.3, 0.05, m.trim);
      for (const [p, q] of [[[499, 1], [572, 74]], [[522, 14], [560, 52]], [[522, 14], [560, 14]], [[560, 14], [560, 52]]] as [Pt, Pt][]) line(k, 'far', far([p, q]), 0, 0.8);
      void W;
    },
    inside(k, L, o) {
      const { W, D, H, m } = k;
      const tz = k.trayZ;
      const grey = k.paint(o.white ? '#a6a9ae' : '#1b1c1e', { roughness: 0.6 });
      // The plate over the opening behind the processor, let in behind the tray, with the name cut through it back to front.
      const back = -11;
      const plate: Pt[] = [[54, 116], [75, 109], [192, 109], [219, 137], [219, 242], [74, 242], [53, 221], [53, 131]];
      k.plate('tray', plate, back - 1.4, back, m.shell, [{ pts: [[74.4, 185.3], [138.9, 185.3], [116.4, 208], [74.4, 208]] }, { pts: [[159.6, 185.3], [197.1, 185.3], [197.1, 208], [136.6, 208]] }]);
      for (const [x, y] of [[73, 134.5], [127, 134.5], [135, 134.5], [206, 134.5], [73, 217], [127, 217], [135, 217], [206, 217]] as Pt[]) k.disc('tray', x, y, 1.6, back, back + 0.2, m.dark);
      const words: [string, number][] = [['ROG', 151], ['GR801', 170]];
      const mirror = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)).setPosition(133 - D / 2, H / 2, tz + back + 0.1 - W / 2);
      for (const [s, y] of words) {
        k.text(mirror, s, 0, y, 15, 0, { weight: 800, spacing: 0.12, color: '#0c0d0f' });
        k.text('far', s, D - 133, y, 15, 1.5 - tz - back, { weight: 800, spacing: 0.12, color: '#0c0d0f' });
      }
      // Behind the lower half, a plate for two drives with the eye pressed in it, and the board for fans and lights.
      k.plate('far', [[D - 197, 254], [D - 40, 254], [D - 34, 260], [D - 34, 400], [D - 44, 410], [D - 190, 410], [D - 203, 397], [D - 203, 262]].map(([x, y]): Pt => [x!, y! - 4]), -20, -18.6, m.shell);
      rogEye(k, 'far', [D - 165, 296, D - 82, 340], -18.6, -18.4, k.paint(k.shade(-0.1)));
      k.box('far', [D - 367, 62, D - 303, 142], -30, -18, m.shell);
      k.text('far', 'ROG', D - 330, 102, 20, -17.9, { weight: 800, spacing: 0.1, color: k.shade(-0.14), turn: -Math.PI / 2 });
      // Two covers over the cable openings, dark, their folds slit for the light to come through.
      for (const [pts, slits] of [
        [[[284.6, 104.7], [296.1, 91.4], [330.1, 124.4], [330.1, 210.3], [296.1, 249.1], [284.6, 235.2]], [[[295, 107], [295, 134.9]], [[295, 134.9], [319.2, 155.8]], [[319.2, 187.1], [295, 208]], [[295, 208], [295, 235.2]], [[319.2, 129.1], [319.2, 213.2]]]],
        [[[284.6, 265.4], [296.1, 251.5], [330.1, 285.7], [330.1, 365.2], [296.1, 401.1], [284.6, 387.2]], [[[295, 279.9], [319.2, 304.2]], [[319.2, 337.9], [295, 362.3]], [[295, 362.3], [295, 385]], [[319.2, 262], [319.2, 385.5]]]],
      ] as [Pt[], [Pt, Pt][]][]) {
        k.plate('tray', pts, 0, 2.4, grey);
        const mid: Pt = [307, (pts[1]![1] + pts[4]![1]) / 2];
        k.plate('tray', pts.map(([x, y]): Pt => [mid[0] + (x - mid[0]) * 0.74, mid[1] + (y - mid[1]) * 0.9]), 2.4, 2.9, k.paint(k.shade(0.12, grey)));
        for (const [p, q] of slits) bar(k, 'tray', p, q, 1.4, 2.9, 3.1, m.dark);
        k.text('tray', 'REPUBLIC OF GAMERS', 303, mid[1], 3.2, 3.1, { weight: 700, color: k.shade(-0.3, grey), turn: -Math.PI / 2 });
      }
      // The holder for a heavy card: a pad on an arm that slides up and down its slot.
      if (!L.taken) {
        k.box('tray', [334, 316, 352, 334], 0, 5, m.shell);
        k.plate('tray', [[322, 309], [360, 309], [364, 312], [360, 315], [322, 315], [318, 312]], 5, 34, grey);
        k.disc('tray', 343, 328, 4.4, 5, 9, m.metal);
      }
      // The openings beside the board: a frame set back from the tray, each with its corners cut.
      const deep = -29;
      const cuts: Hole[] = BLOW.map((y, i): Hole => {
        const [t, b] = [i ? y - 56 : y - 48, i === 3 ? y + 46 : y + 52];
        return { pts: [[411, t], [i ? 470 : 474, t], [i ? 492 : 492, t + 22], [492, b], [434, b], [411, b - 24]] };
      });
      for (const x of [399.5, 504.5]) for (const y of BLOW) for (const [a, b] of [[-44, -20], [-12, 12], [20, 44]] as const) cuts.push({ r: [x - 2.6, y + a, x + 2.6, y + b], rad: 2.6 });
      k.plate('tray', [384, 58, 518, 570], deep - 1.4, deep, m.shell, cuts, 2);
      k.box('tray', [TRAY, 58, TRAY + 1.4, 570], deep, 0, m.shell);
      k.box('tray', [518, LIP, 520, FLOOR], deep - 1.4, -4, m.shell);
      for (const [a, b] of [[30, 58], [570, 586]] as const) k.box('tray', [TRAY, a, 540, b], deep - 1.4, -6, m.shell);
      for (let y = 96; y < 400; y += 4) k.box('tray', [TRAY - 4, y, TRAY - 2.4, y + 2], 0, 0.1, m.dark);
      // The ARGB version's lit plate in the place of the top fan; it comes off for a fourth.
      if (argb && o.rad !== 'side' && o.fansOn('side') < 4) {
        const r: Rect = [392, 78.6, 512, 197.6];
        k.box('tray', r, -26, -3, m.shell);
        k.plate('tray', [398, 85, 506, 192], -3, -1, k.paint('#0b0c0e', { roughness: 0.15 }));
        const [glow, dim] = [o.light(), k.paint(o.white ? '#3d62c4' : '#8b2027')];
        rogEye(k, 'tray', [407, 91, 501, 131], -1, -0.8, glow);
        rogEye(k, 'tray', [409.5, 92.4, 499.5, 129.6], -0.8, -0.7, k.paint('#0b0c0e', { roughness: 0.15 }));
        const lean = new THREE.Matrix4().makeRotationZ(-Math.PI / 4).setPosition(431 - D / 2, H / 2 - 156, tz - 0.8 - W / 2);
        k.text(lean, 'ROG', 0, 0, 16, 0, { weight: 800, spacing: 0.04, color: o.white ? '#59b7f2' : '#e9e6e4' });
        k.text(lean, 'ROG-REPUBLIC OF GAMERS', 0, 12, 3, 0, { weight: 700, spacing: 0.02, color: o.white ? '#59b7f2' : '#e9e6e4' });
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
          const c = 163 + s * (16 + i * 3.4);
          const [p, q] = s < 0 ? [[402, c - 22 + 4 * i], [424 + i * 5, c + 4 * i + i * 5]] : [[402, c - 22], [402 + 190 - c + 22, 190]];
          if (q![1]! > 191 || p![1]! < 120) continue;
          bar(k, 'tray', p as Pt, q as Pt, 0.8, -1, -0.9, dim);
        }
        k.text('tray', 'Republic of', 480, 139, 5, -0.8, { weight: 500, spacing: 0, color: o.white ? '#5a7be8' : '#e23a45' });
        k.text('tray', 'Gamers', 478, 146, 6, -0.8, { weight: 500, spacing: 0, color: o.white ? '#5a7be8' : '#e23a45' });
      }
      cover(k, o.white, m.shell);
      // The back: a clamp over the card's screws, the brackets' frames, rubber-lipped clips for cables, and the power supply's frame.
      const z = (w: number) => W - w;
      k.plate('back', [z(66), 246, z(94), 344], 0, 1, m.shell, [], 4);
      k.box('back', [z(92), 249, z(72), 341], 1, 9, m.shell);
      k.box('back', [z(84), 251, z(76), 272], 9, 10, m.shell);
      k.text('back', '▵ OPEN', z(80), 261, 3.6, 10.1, { weight: 600, color: k.shade(-0.3), turn: -Math.PI / 2 });
      k.disc('back', z(80), 318, 5, 9, 11, m.metal);
      line(k, 'back', [[z(141), 64], [z(20), 64], [z(20), 238], [z(98), 238]], 0, 1, false);
      for (const y of [106, 227, 348, 468]) {
        k.box('back', [6, y - 8, 9, y + 8], 0, 11, m.shell);
        k.box('back', [6, y - 8, 30, y + 8], 9, 11, m.shell);
        k.box('back', [27.6, y - 8, 30, y + 8], 4, 9, m.shell);
        k.text('back', 'ROG', 18, y, 5, 11.1, { weight: 800, spacing: 0.1, color: k.shade(-0.14) });
      }
      k.plate('back', [[74, 30], [196, 30], [184, 47], [170, 52], [100, 52], [86, 47]], 0, 0.4, k.paint(k.shade(-0.08)));
      k.box('back', [92, 31, 178, 37], 0.4, 3, m.shell);
      for (const u of [8, W - 14]) k.box('back', [u, 44, u + 6, 56], 0, 7, m.shell);
      const psu = L.psu;
      if (psu) {
        const [a, b, c, d] = psu;
        k.plate('back', [Math.max(2, a - 6), b - 8, c + 7, Math.min(FLOOR - 1, d + 6)], 0, 1.8, m.shell, [{ r: [a - 0.6, b - 0.6, c + 0.6, d + 0.6], rad: 2 }], 5);
        for (const y of [b - 4, d + 3]) screw(k, 'back', (a + c) / 2, y, 1.8, 2.4);
      }
      for (const [u, y] of [[38, 60], [38, 150], [38, 236], [38, 420], [100, 420], [112, 420], [140, 236], [W - 16, 250], [W - 16, 400], [108, 560], [W - 40, 566], [70, 568]] as Pt[]) screw(k, 'back', u, y, 0, 2);
    },
  };
}

/** The cover over the power supply: it stands off the tray, its front corner is cut off, and a wide screen hangs on its side. */
function cover(k: CaseKit, white: boolean, shell: THREE.Material) {
  const { W, m } = k;
  const tz = k.trayZ;
  const foot = FLOOR - 2;
  const far = 36;
  const top: Pt[] = [[2, tz - far], [CUT, tz - far], [TRAY - 2, tz - far], [TRAY - 2, tz + 20], [CUT, tz + OUT], [2, tz + OUT]];
  k.plate('top', top, -COVER - 1.6, -COVER, shell, [{ pts: [[210, tz + 14], [240, tz + 14], [252, tz + 26], [246, tz + 31], [214, tz + 31], [204, tz + 21]] }]);
  k.plate('tray', [2, COVER, CUT, foot], OUT - 1.4, OUT, shell, [{ pts: [[285, 565], [310, 565], [317, 573], [317, 575], [293, 575], [285, 567]] }]);
  k.box('tray', [2, COVER - 9, TRAY - 2, COVER], -2, 0.8, shell);
  const cut: Face = k.corner([CUT, W - tz - OUT], [TRAY - 2, W - tz - 20]);
  const len = Math.hypot(TRAY - 2 - CUT, OUT - 20);
  k.plate(cut, [0, COVER, len, foot], -1.4, 0, shell);
  k.box('tray', [TRAY - 3.4, COVER, TRAY - 2, foot], -far, 20, shell);
  // Three pairs of leaning bars pressed into the cut corner.
  const pressed = k.paint(k.shade(white ? -0.12 : 0.1));
  for (let i = 0; i < 4; i++) k.plate(cut, [[12, 436 + i * 32], [len - 12, 455 + i * 32], [len - 12, 469 + i * 32], [12, 450 + i * 32]], 0, 0.15, pressed);
  // The hatched eye along its side, printed darker.
  const hatch = k.paint(k.shade(white ? -0.62 : 0.24));
  const field = (x: number): Pt | null => {
    const t = x < 60 ? 455 : x > 285 ? 482 + (x - 285) : 482;
    const b = x < 105 ? 482 + (x - 30) * 0.95 : 566;
    return b - t > 4 ? [t, Math.min(b, x > 285 ? 566 - (x - 285) * 1.2 : 566)] : null;
  };
  for (let c = 20; c < 420; c += 5) {
    // Each line rises to the right at 45 degrees; keep the part inside the field.
    let from: Pt | null = null;
    let last: Pt | null = null;
    for (let x = 32; x <= 326; x += 3) {
      const y = 566 - (x - c + 40);
      const f = field(x);
      const inside = f && y >= f[0] && y <= f[1];
      if (inside) (from ??= [x, y], (last = [x, y]));
    }
    if (from && last && last[0] - from[0] > 4) bar(k, 'tray', from, last, 0.9, OUT, OUT + 0.1, hatch);
  }
  rogEye(k, 'tray', [92, 462, 282, 566], OUT + 0.1, OUT + 0.2, k.paint(k.shade(white ? -0.3 : 0.14)));
  // The screen, in a frame that swings out.
  const [d0, d1] = [OUT, OUT + 14];
  k.box('tray', [54, 422.6, 313, 493], d0, d1, shell);
  for (let x = 60; x < 306; x += 6) k.box('top', [x, tz + d0 + 2, x + 3, tz + d1 - 3], -422.6, -422.5, m.dark);
  const glass = d1 + 0.05;
  k.plate('tray', [65, 429.8, 300, 486.6], d1, glass, k.paint('#050608', { roughness: 0.12 }), [], 1);
  for (const [i, s] of ['R', 'O', 'G'].entries()) k.text('tray', s, 59.5, 433 + i * 17, 4.4, d1 + 0.05, { weight: 800, color: k.shade(white ? -0.18 : 0.3) });
  const lit = white ? '#38e0ea' : '#f4f4f6';
  const label = white ? '#eef2f5' : '#e2303c';
  rogEye(k, 'tray', [150, 438, 216, 474], glass, glass + 0.02, k.paint(white ? '#2b3036' : '#3a1013'));
  for (const [s, v, x, y] of [
    ['CPU Temp', '33.0°C', 98, 440], ['GPU Temp', '37.5°C', 170, 440], ['CPU Fan Speed', '800RPM', 246, 440],
    ['Network Download', '0.00MBPS', 98, 467], ['Memory Usage', '20.0%', 170, 467], ['Time', '07:00', 246, 467],
  ] as const) {
    k.text('tray', s, x, y, 4.2, glass + 0.05, { weight: 700, spacing: 0.02, color: label });
    k.text('tray', v, x, y + 9.5, 7, glass + 0.05, { weight: 800, spacing: 0.04, color: lit });
  }
}

export const ROG_CRONOX = cronox(false);
export const ROG_CRONOX_ARGB = cronox(true);
