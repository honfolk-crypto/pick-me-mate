/**
 * Thermaltake's View 390 Air and View 390 TG: one sheet of glass bent from the side over the roof, on a dual-chamber frame.
 * The Air has a mesh front, the TG a glass one. Read from the scale drawings in Thermaltake's manuals and photos of the
 * bare frame; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { doubleT } from './caseView380';

type Pt = [number, number];

const D = 485;
const W = 287;
/** Where the back plate stands: the slot screws' cover sticks out behind it. */
const BACK = 16;
/** The bottom of the glass; the feet are below it, `FOOT` tall. */
const FLOOR = 465;
const FOOT = 38;
/** The glass's bend between the side and the roof, and the front panel's round the far corner. */
const BEND = 26;
const TURN = 30;
/** How wide the steel strip on the roof is, from the far side. */
const STRIP = 95;
/** Where the front panel starts beside the glass's edge, and under the roof's. */
const EDGE = 8;

/** Long upright holes in staggered columns. */
const PILL: Pattern = { k: 'pill', p: 10.2, q: 12, open: 0.76 };
const SMALL: Pattern = { k: 'pill', p: 8, q: 6.6, open: 0.72 };

export const VIEW_390_TRAY: TrayDetails = {
  open: [
    // Rubber cable flaps: one behind the rear fan, three along the front edge.
    { r: [31, 26, 56.3, 98], rad: 5, rim: 5, slit: 'chevron' },
    ...([[28, 137], [178, 287.5], [329, 438]] as const).map(([a, b]) => ({ r: [288.5, a, 306, b] as Rect, rad: 4, rim: 3.5, slit: 'chevron' as const })),
    // Above the board.
    { r: [56, 113, 181, 135], rad: 3 },
    { pts: [[191, 113], [250, 113], [250, 127], [240, 135], [191, 135]] },
    // Behind the processor, and below it.
    { pts: [[39, 144], [205, 144], [212, 151], [212, 273], [208, 277], [39, 277]] },
    { r: [39, 292, 181, 338], rad: 3 },
    { r: [39, 343, 181, 373], rad: 3 },
    { r: [39, 404, 181, 427], rad: 3 },
    // Beside the board: a tall one, one that turns in under the board's edge, and one at the bottom.
    { pts: [[250, 132], [272, 132], [272, 277], [243, 277], [243, 139]] },
    { pts: [[243, 290], [272, 290], [272, 396], [243, 396], [243, 373], [190, 373], [190, 343], [243, 343]] },
    { pts: [[191, 404], [250, 404], [262, 411], [262, 427], [191, 427]] },
  ],
  cuts: [[219, 155], [234, 155], [219, 282], [234, 282], [219, 384], [234, 384]].map(([x, y]): Hole => ({ r: [x! - 2.5, y! - 7, x! + 2.5, y! + 7], rad: 1 })),
  // The cover over the place for a screen, sold apart.
  press: [[82.5, 23, 252, 101.6], [105, 38, 229, 86]],
  etch: [['ATX', 215, 310, 5], ['Micro-ATX', 215, 319, 5], ['ITX', 215, 328, 5]],
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 10): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / n), cy + r * Math.sin(a0 + ((a1 - a0) * i) / n)]);

/** The glass's bend from the roof (first) to the side, `inset` in from its outside: [mm from the far side, mm down]. */
const bend = (inset: number): Pt[] => arc(W - BEND, BEND, BEND - inset, -Math.PI / 2, 0);

/** The bent sheet between two depths of the case, `inset` in from the outside. */
function wrap(k: CaseKit, x0: number, x1: number, inset: number, m: THREE.Material) {
  k.skin(bend(inset).map(([z, y]) => [[x0, y, z], [x1, y, z]] as [number, number, number][]), m);
}

/** The front panel's flat part, rounded where the glass bends over it: [mm from the glass side, mm down]. */
function face(g: number): Pt[] {
  const r = BEND - EDGE;
  return [[EDGE + g, FLOOR - 0.6], ...arc(EDGE + r, EDGE + r - 1, r - g, Math.PI, 1.5 * Math.PI, 8), [W - TURN, EDGE - 1 + g], [W - TURN, FLOOR - 0.6]];
}

/** `tint`: the edge of the glass is printed in the case's colour, not black. */
function view390(air: boolean, tint = false): CaseStyle {
  return {
    front1: 470,
    trayEnd: 309,
    back: {
      slots: 7,
      slotW: 94,
      vent: PILL,
      ventPts: [[168, 13], [262, 13], [277, 30], [277, 256], [168, 256]],
      covers: SMALL,
      areas: [{ r: [18, 36, 82, 123], p: PILL, rad: 4 }, { r: [20, 318, 79, 425], p: PILL, rad: 4 }, { r: [258, 270, 273, 410], p: PILL, rad: 4 }],
      outline: [[1.5, 6], [W - BEND, 6], ...arc(W - BEND, BEND, BEND - 6, -Math.PI / 2, 0, 6), [W - 6, FLOOR], [1.5, FLOOR]],
      screws: [],
    },
    tray: {},
    front(k) {
      const { m } = k;
      const v: Rect = air ? [30, 35.6, 236, 437] : [21, 22, 238, 431];
      if (air) {
        k.plate('front', face(0), -1.6, 0, m.shell, [{ r: v, rad: 2 }]);
        k.mesh('front', v, -0.8, PILL, [], 2);
        // Fine dust mesh behind it.
        k.mesh('front', [26, 32, 240, 441], -5, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
      } else {
        k.plate('front', face(0), -4, 0, m.glass);
        k.plate('front', face(0.4), -4.6, -4.1, tint ? m.shell : m.frit, [{ r: v, rad: 2 }]);
      }
      const y = 450.5;
      doubleT(k, 'front', 122.5, y, 12, 0.05);
      k.text('front', 'thermaltake', 166.5, y + 0.6, 7.9, 0.2, { weight: 500, spacing: -0.02 });
      // Round the far corner and 35 mm along the far side.
      const turn = arc(D - TURN, TURN, TURN, 0, -Math.PI / 2);
      k.skin([EDGE - 1, FLOOR - 0.6].map((q) => turn.map(([x, z]): [number, number, number] => [x, q, z])), m.shell);
      k.box('far', [TURN, EDGE - 1, 35, FLOOR - 0.6], -1.6, 0, m.shell);
      // The steel frame behind the front, with an upright each side of its opening.
      const holes: Hole[] = [{ r: [50, 36, 222, 437], rad: 5 }];
      k.plate('front', [[14, 40], [40, 14], [W - 12, 14], [W - 12, 448], [14, 448]], -20, -18.5, m.inner, holes);
      if (air) for (const w of [73, 80.5, 185.5, 193]) for (const [a, b] of [[36, 164], [170, 304], [310, 437]] as const) k.plate('front', [w - 3.6, a, w + 3.6, b], -20, -18.5, m.inner, [{ r: [w - 2.2, a + 6, w + 2.2, b - 6], rad: 2.2 }]);
    },
    top(k) {
      const { m } = k;
      // Glass over the roof and round the bend, in one with the side; printed black at both ends.
      const [a, b] = [BACK + 33, D - 46];
      k.plate('top', [BACK, STRIP + 0.6, D, W - BEND], -4, 0, m.glass);
      k.plate('top', [BACK, STRIP + 0.6, D, W - BEND], -4.6, -4.1, tint ? m.shell : m.frit, [{ r: [a, STRIP + 9, b, W - BEND - 0.01] }]);
      wrap(k, BACK, D, 0, m.glass);
      for (const [p, q] of [[BACK, a], [b, D]] as const) wrap(k, p, q, 4.2, tint ? m.shell : m.frit);
      // The raised steel strip with the ports, its front corner round.
      const plan: Pt[] = [[BACK, 0], ...arc(D - TURN, TURN, TURN, -Math.PI / 2, 0, 8), [D, STRIP], [BACK, STRIP]];
      k.plate('top', plan, -6.4, 0, m.shell);
      const z = STRIP / 2;
      k.plate('top', [205.5, z - 11, 227.5, z + 11], 0, 0.5, m.dark, [], 4);
      k.plate('top', [207, z - 9.5, 226, z + 9.5], 0.5, 1.4, m.trim, [], 3);
      k.ring('top', 216.5, z, 4.2, 0.7, 1.4, m.logo);
      ports(k, 'top', 'u', z, [['usb3', 196], ['usb3', 178], ['jack', 162], ['jack', 147], ['c', 119]], 0, true);
      k.disc('top', 133, z, 4.4, 0, 0.5, m.dark);
      k.disc('top', 133, z, 3.6, 0.5, 1, m.trim);
      k.text('top', 'R', 133, z + 8, 3.2, 0.1, { weight: 600 });
    },
    bottom(k) {
      const { m } = k;
      const v: Rect = [62, 134, 424, 262];
      k.plate('bottom', [BACK, 4, D - 6, W - 6], -2, 0, m.inner, [{ r: v, rad: 5 }]);
      k.mesh('bottom', v, -1, PILL, [], 5, m.inner);
      // The raised rail along the glass, with the hooks' openings, and the filter that slides out under it.
      k.box('side', [BACK, 435, D - 16, FLOOR], -9, -7.6, m.inner);
      for (const x of [58, 222, 387]) k.plate('side', [x - 12, 443, x + 9, 453], -7.6, -7.4, m.dark, [], 3);
      k.plate('bottom', [40, 122, 460, W - 2], 0, 4.5, m.trim, [{ r: [48, 130, 452, W - 14], rad: 5 }], 2);
      k.mesh('bottom', [48, 130, 452, W - 14], 2, { k: 'square', p: 1.6, open: 0.5 }, [], 5, m.dark);
      for (const x of [149, 250, 351]) k.box('bottom', [x - 2, 130, x + 2, W - 14], 1, 4, m.trim);
      k.box('bottom', [192, W - 20, 310, W - 1], 4.5, 9, m.trim);
      // Feet right across the case, front and back, their inner sides and the glass end sloping in.
      const far = W - 10;
      for (const [flat, tip] of [[[BACK + 0.6, BACK + 36.6], BACK + 52], [[D - 36, D], D - 52]] as const) {
        const rear = tip > flat[0] && tip > flat[1];
        const plan: Pt[] = rear ? [[flat[0], 0], [flat[1], 0], [flat[1], far], [flat[0], far]] : [[flat[0], 0], ...arc(D - TURN, TURN, TURN, -Math.PI / 2, 0, 8), [D, far], [flat[0], far]];
        k.plate('bottom', plan, 0, FOOT, m.shell);
        const inner = rear ? flat[1] : flat[0];
        k.plate('side', [[inner, FLOOR], [tip, FLOOR], [inner, FLOOR + FOOT]], -W, -10, m.shell);
        k.plate('back', [[far, FLOOR], [W, FLOOR], [far, FLOOR + FOOT]], BACK - flat[1], BACK - flat[0], m.shell);
      }
    },
    sides(k) {
      const { m } = k;
      const v: Rect = [BACK + 33, BEND, D - 46, 422];
      k.plate('side', [BACK, BEND, D, FLOOR - 0.6], -4, 0, m.glass);
      k.plate('side', [BACK, BEND, D, FLOOR - 0.6], -4.6, -4.1, tint ? m.shell : m.frit, [{ r: [v[0], BEND + 0.01, v[2], v[3]] }]);
      // The far side: a steel panel with a field of holes over the fans and one at the back.
      const fields: Rect[] = [[50, 34, 181, 441], [323.4, 35.7, 452, 439]];
      k.plate('far', [35.6, EDGE - 1, D - BACK, FLOOR - 0.6], -1.6, 0, m.shell, fields.map((r) => ({ r, rad: 1 })));
      for (const r of fields) k.mesh('far', r, -0.8, PILL);
    },
    inside(k) {
      const { m } = k;
      // The side fans' plate, set back so the fans stand level with the tray.
      const slots: Hole[] = [320.8, 426].flatMap((u) => Array.from({ length: 9 }, (_, i): Hole => ({ r: [u - 2.8, 46 + i * 42.6, u + 2.8, 85 + i * 42.6], rad: 2.8 })));
      const wide = [[45.6, 172.5], [180, 309], [316.6, 428]].map(([a, b]): Hole => ({ r: [331, a!, 415.5, b!], rad: 3 }));
      k.plate('tray', [309, 8, 455, 440], -28, -26.5, m.inner, [...wide, ...slots]);
      k.box('tray', [307.5, 8, 309, 440], -28, 0, m.inner);
      k.box('tray', [365, 31, 381, 38], -26.5, -26.2, m.dark);
      // The drives' bracket over the floor's holes, at the back.
      k.plate('bottom', [70, 140, 200, 258], -17, -15.6, m.inner, [{ r: [92, 152, 136, 246], rad: 4 }, { r: [144, 152, 188, 246], rad: 4 }], 2);
      k.box('bottom', [70, 256.6, 200, 258], -15.6, -2, m.inner);
      for (const x of [84, 186]) k.disc('bottom', x, 266, 4, -10, -2, m.dark);
      // On the back: the fans' screws, the turning slot frame, the screws' cover, and the glass's handle and screws.
      for (const c of [75, 198]) for (const u of [169.5, 274.5]) for (const w of [c - 52.5, c + 52.5]) (k.disc('back', u, w, 5, 0, 0.5, m.rubber), k.disc('back', u, w, 2.6, 0.5, 1.5, m.metal));
      frame(k, 'back', [96, 276, 212, 432], 2, 0, 1, m.shell);
      for (const [u, w] of [[165, 272], [203, 428], [94, 422]] as const) k.disc('back', u, w, 4.6, 0, 2, m.metal);
      k.box('back', [214, 267, 215.6, 438], 0, BACK, m.shell);
      k.box('back', [215.6, 267, 222, 438], BACK - 1.5, BACK, m.shell);
      k.plate('back', [229, 272, 255, 436], 0, 1.2, m.shell, [{ r: [236, 344, 244, 352], rad: 1 }], 3);
      for (const w of [281, 428]) k.disc('back', 242, w, 4.4, 1.2, 3.4, m.metal);
      k.plate('back', [130.5, 32, 140, 58], 0, 0.15, m.dark, [], 2);
      k.box('back', [0, 0, STRIP, 24], 0, 1.5, m.shell);
      frame(k, 'back', [16, 11, 80, 18], 2.4, 1.5, 6, m.shell);
      thumb(k, 'back', 262, 16, 10);
      thumb(k, 'back', 262, 436, 10);
    },
  };
}

const TINTED = view390(true, true);
export const VIEW_390_AIR: CaseStyle = {
  ...view390(true),
  versions: { 'Transformative Teal': { ...TINTED, inner: '#b5e6df' }, 'Butter Caramel': { ...TINTED, inner: '#a8502f' } },
};
export const VIEW_390_TG = view390(false);
