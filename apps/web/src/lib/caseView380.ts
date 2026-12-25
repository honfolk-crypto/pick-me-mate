/**
 * Thermaltake's View 380 TG: a dual-chamber case with glass on the side and front, a strip of mesh beside the front glass,
 * and three fans standing beside the board. Read from the scale drawings in Thermaltake's manual and a review's photos;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb } from './caseParts';
import { sideFrame, type CaseStyle } from './caseStyle';

const D = 447;
const W = 285;
/** Where the back plate stands: the slot screws' cover sticks out behind it. */
const BACK = 16;
/** The bottom of the body; the feet are below it. */
const FLOOR = 395;
/** Where the front glass ends and the mesh strip starts, from the glass side. */
const STRIP = 225;

/** The outer panels' fine holes, and the frame's bigger ones. */
const FINE: Pattern = { k: 'dots', p: 4.4, open: 0.34 };
const BIG: Pattern = { k: 'dots', p: 7, open: 0.44 };

export const VIEW_380_TRAY: TrayDetails = {
  open: [
    // Rubber cable flaps up by the roof.
    { r: [32.5, 15, 134.4, 45], rad: 3, rim: 6, slit: 'grid' },
    { r: [146.7, 15, 249.8, 45], rad: 3, rim: 6, slit: 'grid' },
    // Cable holes above the board, and beside it.
    { r: [59.7, 65.2, 106.8, 84], rad: 4 },
    { r: [130.9, 65.2, 178, 84], rad: 4 },
    { r: [192.1, 65.2, 239.3, 84], rad: 4 },
    { r: [241.8, 88, 268.4, 227.8], rad: 4 },
    { r: [241.8, 242, 268.4, 344], rad: 4 },
    // Behind the processor.
    { pts: [[51, 95], [54, 92], [204, 92], [207, 95], [207, 219], [183, 239], [54, 239], [51, 236]] },
    // Below the board's middle, where the drive cage shows.
    { r: [42, 295.6, 185, 321], rad: 3 },
    { r: [194, 295.6, 237, 321], rad: 3 },
    { r: [42, 352, 185, 373], rad: 3 },
    { r: [194, 352, 262, 373], rad: 3 },
    { r: [46, 268, 60, 282], rad: 2 },
    { r: [46, 326, 60, 340], rad: 2 },
  ],
  tiesU: [[84, 51.3, 16], [186, 51.3, 16], [77, 288, 17], [171, 288, 17], [77, 337, 17], [171, 337, 17]],
  tiesV: [[258, 48.5, 17], [227.8, 109, 18], [227.8, 195, 18]],
};

/** Thermaltake's double T, `h` tall and 1.87 times as wide, round (u, v). */
export function doubleT(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m = k.m.logo) {
  const s = h / 12;
  for (const x of [u - 11.2 * s, u + 0.8 * s]) {
    k.box(f, [x, v - 6 * s, x + 10.4 * s, v - 2.2 * s], d, d + 0.4, m);
    k.box(f, [x + 3.2 * s, v - 2.2 * s, x + 7.2 * s, v + 6 * s], d, d + 0.4, m);
  }
}

/** The maker's sign: its double T over the name. */
function badge(k: CaseKit, f: Face, u: number, v: number, d: number) {
  doubleT(k, f, u, v, 12, d);
  k.text(f, 'thermaltake', u, v + 11.5, 3.6, d + 0.1, { weight: 600, spacing: 0 });
}

const BASE_380: CaseStyle = {
  front1: 442,
  trayEnd: 275,
  back: {
    mat: 'inner',
    coverMat: 'inner',
    slots: 7,
    slotW: 92,
    vent: BIG,
    ventPts: [[101, 26], [272, 26], [272, 368], [252, 368], [252, 213], [158, 213], [158, 58], [101, 58]],
    covers: BIG,
    screws: [],
    cuts: [],
  },
  feet: { len: 82, wid: 30, h: 16, front: 8, rear: BACK, side: 3, slope: [14, 17], cap: 'shell' },
  tray: {},
  front(k) {
    const { m } = k;
    glassPanel(k, 'front', [0, 0, STRIP - 0.6, FLOOR], -4, 0, [0.4, 26, 18, 26]);
    // The strip beside it: a folded steel cover, all small holes but for the badge.
    const v: Rect = [STRIP + 6, 7, W - 6, FLOOR - 7];
    const sign: Rect = [STRIP + 19, 353, STRIP + 45, 380];
    k.plate('front', [STRIP, 0, W, FLOOR], -1.5, 0, m.shell, [{ r: v, rad: 1 }]);
    k.mesh('front', v, -0.8, FINE, [{ r: sign }]);
    k.plate('front', sign, -0.9, 0, m.shell, [], 1);
    badge(k, 'front', STRIP + 32, 363, 0);
    k.box('front', [STRIP, 0, STRIP + 1.5, FLOOR], -26, -1.5, m.shell);
    k.box('front', [STRIP - 7, 18, STRIP, FLOOR - 18], -26, -24, m.inner);
  },
  top(k) {
    const { m } = k;
    const seam = W - STRIP;
    const v: Rect = [52, seam + 17, D - 32, W - 24];
    k.plate('top', [BACK, seam + 0.6, D - 5, W], -1.5, 0, m.shell, [{ r: v, rad: 2 }]);
    k.mesh('top', v, -0.8, FINE);
    k.box('top', [D - 5, seam + 0.6, D - 4, W], -20, 0, m.shell);
    // The strip with the ports, over the chamber behind the tray.
    k.plate('top', [BACK, 0, D, seam], -1.5, 0, m.shell);
    const z = seam / 2;
    k.plate('top', [D - 41, z - 13, D - 15, z + 13], 0, 0.5, m.dark, [], 5);
    k.plate('top', [D - 39, z - 11, D - 17, z + 11], 0.5, 1.6, m.trim, [], 4);
    k.plate('top', [D - 36.5, z - 8.5, D - 19.5, z + 8.5], 1.6, 1.8, m.metal, [], 2.5);
    ports(k, 'top', 'u', z, [['usb3', D - 55], ['usb3', D - 73], ['jack', D - 88], ['jack', D - 98], ['c', D - 124]], 0, true);
    k.disc('top', D - 111, z, 4.6, 0, 0.5, m.dark);
    k.disc('top', D - 111, z, 3.8, 0.5, 1, m.trim);
    k.text('top', 'R', D - 111, z - 10, 3.4, 0.1, { weight: 600, turn: Math.PI / 2 });
    // The steel under the mesh: an opening of holes over each fan.
    const holes: Hole[] = [0, 1, 2].map((i) => ({ r: [47 + i * 122, 137, 163 + i * 122, 263], rad: 5 }));
    k.plate('top', [BACK, seam + 2, D - 6, W - 5], -20, -18.5, m.inner, holes);
    for (const h of holes) k.mesh('top', (h as { r: Rect }).r, -19.2, BIG, [], 5, m.inner);
    for (const [y, z0] of [[-19, seam + 2], [-19, W - 6]] as const) k.box('top', [BACK, z0, D - 6, z0 + 1.2], y, -1.5, m.inner);
  },
  bottom(k) {
    const { m } = k;
    const v: Rect = [48, 128, 414, 262];
    k.plate('bottom', [BACK, 0, D, W], -2, 0, m.shell, [{ r: v, rad: 4 }]);
    k.mesh('bottom', v, -1, BIG, [], 4);
    // The filter under it slides out to the side.
    k.plate('bottom', [40, 120, 422, 270], 0, 2.5, m.trim, [{ r: [47, 127, 415, 263], rad: 3 }], 4);
    k.mesh('bottom', [47, 127, 415, 263], 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
    // The front edge and the rails the glass stands on.
    k.box('front', [0, FLOOR - 19, STRIP, FLOOR], -30, -6, m.inner);
  },
  sides(k) {
    const { m } = k;
    glassPanel(k, 'side', [BACK + 0.6, 0, D - 4.2, FLOOR], -4, 0, [19, 26, 0.2, 26]);
    sideFrame(k, 441, [BACK + 14, 23, 441, 376]);
    // Clips and screws along the frame's rails.
    for (const y of [15, 385]) {
      for (const x of [33, 421]) {
        k.plate('side', [x - 9, y - 4, x + 9, y + 4], -4.6, -4.4, m.dark, [], 4);
        for (const e of [-4.5, 4.5]) k.disc('side', x + e, y, 2.4, -4.4, -4.2, m.metal);
      }
      if (y < 20) for (const x of [77, 378]) k.box('side', [x - 12, y - 4, x + 12, y + 4], -4.6, -4.2, m.rubber);
    }
    // The far side: one steel panel, holes nearly to its edges.
    const v: Rect = [31, 28, D - BACK - 31, FLOOR - 28];
    k.plate('far', [0, 0, D - BACK, FLOOR], -1.5, 0, m.shell, [{ r: v, rad: 1 }]);
    k.mesh('far', v, -0.8, FINE);
  },
  inside(k) {
    const { m } = k;
    // The side fans' plate, set back so the fans stand level with the tray: three openings and slots for both sizes.
    const cx = 354.7;
    const slots: Hole[] = [];
    for (const u of [292, 302.3, 407.1, 417.4]) for (const [a, b] of [[26, 84.9], [95, 159], [169, 229.5], [243.6, 307.7], [318, 372]] as const) slots.push({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 });
    const wide = [[27, 137.4], [142.9, 259.5], [265, 372]].map(([a, b]): Hole => ({ r: [cx - 45.5, a!, cx + 45.5, b!], rad: 4 }));
    k.plate('tray', [275, 20, 438, FLOOR - 19], -28, -26.5, m.inner, [...wide, ...slots]);
    k.box('tray', [273.5, 20, 275, FLOOR - 19], -28, 0, m.inner);
    for (const y of [48, 148.5, 245]) k.box('tray', [280.4, y - 8, 284.6, y + 8], -26.5, -26.2, m.dark);
    // The drive cage behind the tray, its plate facing the far side.
    k.plate('tray', [34, 268, 275, 376], -84, -82.5, m.inner, [], 2);
    k.plate('tray', [58, 275.5, 244, 369], -86, -84, m.inner, [], 3);
    for (const x of [75, 137, 165, 227]) for (const y of [284, 360]) (k.disc('tray', x, y, 4, -87, -86, m.metal), k.disc('tray', x, y, 1.6, -87.2, -87, m.dark));
    for (const y of [268, 375]) k.box('tray', [34, y, 275, y + 1], -82.5, -2, m.inner);
    // On the back: the screws' cover, slots for the fan, the pressed plate under the power supply and the panel screws.
    const [a, b] = [213, 250];
    k.box('back', [a + 14, 220, b, 370], 14.5, BACK, m.shell);
    k.box('back', [b - 1.5, 220, b, 370], 0, 14.5, m.shell);
    k.box('back', [a + 14, 220, a + 15.5, 370], 0, 14.5, m.shell);
    for (const v of [220, 368.5]) k.box('back', [a + 14, v, b, v + 1.5], 0, 14.5, m.shell);
    k.disc('back', (a + b) / 2 + 9, 295, 4, BACK, BACK + 2, m.metal);
    for (const z of [160.6, 265.4]) for (const [p, q] of [[79, 111], [169, 201]] as const) frame(k, 'back', [z - 2.4, p, z + 2.4, q], 2.2, 0, 0.8, m.shell);
    k.plate('back', [25, 255, 84, 368], 0, 0.7, m.shell, [{ r: [26.2, 256.2, 82.8, 366.8], rad: 2 }], 3);
    for (const z of [79, 261]) thumb(k, 'back', z, 11, 11);
    for (const z of [32, 103, 176, 249]) k.disc('back', z, z === 32 ? 13 : 390, 2.6, 0, 1, m.metal);
    // The roof mesh's pull tab.
    k.box('back', [129, 9, 211, 18], 0, 9, m.trim);
  },
};

export const VIEW_380: CaseStyle = {
  ...BASE_380,
  versions: {
    'Bubble Pink': { ...BASE_380, inner: '#8fcad9' },
    'Matcha Green': { ...BASE_380, inner: '#2c2d31' },
    'Hydrangea Blue': { ...BASE_380, inner: '#e9eaed' },
  },
};

/** The wooden version: four walnut slats up the strip beside the glass, and the maker's name on the glass itself. */
export const VIEW_380_WS: CaseStyle = {
  ...BASE_380,
  front(k) {
    const { m } = k;
    glassPanel(k, 'front', [0, 0, STRIP - 0.6, FLOOR], -4, 0, [0.4, 26, 18, 26]);
    k.plate('front', [STRIP, 0, W, FLOOR], -3.5, -2, m.shell);
    k.box('front', [STRIP, 0, 233, FLOOR], -2, 0, m.shell);
    k.box('front', [278.4, 0, W, FLOOR], -2, 0, m.shell);
    // The gaps between the slats, set back a little between their ends.
    for (const u of [240.9, 253.3, 266]) for (const [a, b] of [[0, 121.5], [374, FLOOR]] as const) k.box('front', [u, a, u + 4.6, b], -2, -1.2, m.shell);
    for (const u of [233, 245.5, 258.2, 270.5]) k.plate('front', [u, 0.6, u + 7.9, FLOOR - 0.6], -2, 1.2, m.wood, [], 0.6);
    k.box('front', [STRIP, 0, STRIP + 1.5, FLOOR], -26, -3.5, m.shell);
    k.box('front', [STRIP - 7, 18, STRIP, FLOOR - 18], -26, -24, m.inner);
    const ink = k.paint('#d9dbde', { roughness: 0.4 });
    doubleT(k, 'front', 94.3, 355.5, 11.5, 0.05, ink);
    k.text('front', 'thermaltake', 132, 355.5, 7.2, 0.1, { weight: 500, spacing: 0, color: '#d9dbde' });
  },
};
