/**
 * Jonsbo's D31 and D41: one narrow steel case in two heights, each with a solid front, a mesh front or a screen over a mesh
 * front. Read off the scaled drawings in the two manuals and Jonsbo's straight-on pictures of the fronts; sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import { dialScreen } from './caseScreens';
import { type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the steel frame and the side panels end; the front panels stand ahead of it. */
const FRONT = 421;
/** The underside of the lid. */
const LID = 8;
/** The seam between the two front panels. */
const SEAM = 133.5;
/** The underside of the body: D31 and D41. */
const D31 = 347.5;
const D41 = 392;

const ROUND: Pattern = { k: 'round', p: 6.4, q: 6.4, open: 0.46 };
const FINE: Pattern = { k: 'square', p: 3.3, open: 0.3 };

export const jonsboTray = (floor: number): TrayDetails => {
  const tall = floor > D31;
  const low = floor - 26;
  return {
    open: [],
    cuts: [
      { pts: [[28, 100], [205, 100], [205, 112], [215, 120], [215, 226], [206, 234], [34, 234], [28, 228]] },
      ...(tall ? [[262, 136, 283, 227], [262, 254, 283, 356]] : [[262, 137, 283, 213], [262, 240, 283, 316]]).map((r): Hole => ({ r: r as Rect, rad: 4 })),
      { r: [41, 55, 106, 70], rad: 3 },
      { r: [175, 55, 234, 70], rad: 3 },
      { r: [37, low, 87, floor - 13], rad: 2 },
      { r: [119, low, 168, floor - 13], rad: 2 },
      { r: [200, low, 248, floor - 13], rad: 2 },
      { r: [174, 292, 178, 316], rad: 1.5 },
      { r: [193, 286, 201, 312], rad: 4 },
    ],
    press: [[28, 243, 216, low - 6], [224, 98, 254, low - 6]],
    wells: [[38, 272]],
    tiesU: [[74, 88, 14], [150, 88, 14], [103, low + 4, 14], [184, low + 4, 14]],
    tiesV: [[246, 176, 12], [288, 128, 12], [288, tall ? 240 : 226, 12], [288, low - 8, 12]],
    taps: [[21, 247], [239, 247]],
  };
};

type Kind = 'mesh' | 'solid' | 'screen';

const make = (floor: number, kind: Kind): CaseStyle => ({
  paleFilter: 1,
  front1: FRONT,
  trayEnd: 307,
  back: {
    slots: floor > D31 ? 7 : 4,
    slotW: 98,
    vent: ROUND,
    // The fan's field of holes, its corners cut off for the four slots its screws slide in.
    ventPts: [[94, 90], [176, 90], [176, 116], [186, 124], [186, 180], [176, 188], [176, 212], [94, 212], [94, 188], [83, 180], [83, 124], [94, 116]],
    ventScrews: [],
    areas: [{ r: [40, 31, 188, 62], p: ROUND, rad: 2 }, { r: [174, 226, 189, floor - 24], p: ROUND, rad: 2 }],
    covers: { k: 'round', p: 4.2, open: 0.5 },
    screws: [],
  },
  tray: { bottom: floor - 10 },
  front(k, _L, o) {
    const { W, D, m } = k;
    const [a, b] = [2, floor - 1];
    // Two panels one over the other, each a shallow tray clipped to the frame.
    const u = 176.3;
    const io: Rect = [167, 250, 185.6, 323.7];
    for (const [i, [y0, y1]] of ([[a, SEAM - 0.4], [SEAM + 0.4, b]] as Pt[]).entries()) {
      const glass = kind === 'screen' && i === 0;
      for (const [p, q] of [[0, 1.6], [W - 1.6, W]] as Pt[]) k.box('front', [p, y0, q, y1], FRONT - D + 0.4, glass ? -2.2 : -1.2, m.shell);
      for (const [p, q] of [[y0, y0 + 1.4], [y1 - 1.4, y1]] as Pt[]) k.box('front', [1.6, p, W - 1.6, q], FRONT - D + 0.4, glass ? -2.2 : -1.2, m.shell);
      if (glass) {
        // The 8 inch screen behind one sheet of black glass, with its three buttons on the far edge.
        k.plate('front', [0, y0, W, y1], -2.2, 0, k.paint('#0b0c0f', { roughness: 0.08 }), [], 1);
        k.plate('front', [15.4, 12.9, 189.4, 121.4], 0, 0.15, m.dark, [], 0.6);
        dialScreen(k, 'front', [15.8, 13.3, 189, 121], 0.2);
        for (const y of [38, 50, 62]) k.box('far', [6, y - 3, 8.4, y + 3], 0, 0.9, m.dark);
        continue;
      }
      const plug: Hole[] = i ? (kind === 'solid' ? [] : [{ r: io, rad: 2 }]) : [];
      if (kind === 'solid') {
        k.plate('front', [0, y0, W, y1], -1.2, 0, m.shell, [], 0.8);
        continue;
      }
      const r: Rect = [4.6, y0 + 4.6, W - 4.6, y1 - 4.6];
      k.plate('front', [0, y0, W, y1], -1.2, 0, m.shell, [{ r }], 0.8);
      k.mesh('front', r, -0.6, FINE, plug, 0, m.shell);
      k.mesh('front', [r[0], r[1], r[2], r[3]], -3, { k: 'round', p: 1.8, open: 0.4 }, plug, 0, m.dark);
    }
    if (kind !== 'solid') {
      // The ports sit in a sunk plate of their own.
      k.plate('front', [io[0] - 1.6, io[1] - 1.6, io[2] + 1.6, io[3] + 1.6], -3.4, 0.2, m.dark, [{ r: io, rad: 2 }], 3);
      k.plate('front', io, -3.4, -1.6, m.shell, [], 2);
    }
    const d = kind === 'solid' ? 0 : -1.6;
    k.disc('front', u, 261.7, 5.4, d, d + 0.5, m.shell);
    k.ring('front', u, 261.7, 5.5, 0.35, d + 0.3, m.dark);
    k.disc('front', u, 261.7, 0.7, d + 0.5, d + 0.6, o.white ? m.dark : m.logo);
    ports(k, 'front', 'v', u, [['usb', 283.3], ['jack', 299.7], ['c', 313.8]], d);
    // The steel front of the frame: holes all over, notches for the power supply's hanger up both sides.
    const steel = FRONT - D;
    const field: Rect = [24, 32, W - 34, floor - 22];
    const notch: Hole[] = [48, 62, 90, 104].flatMap((y) => [14, W - 17].map((x): Hole => ({ r: [x - 4, y - 3, x + 4, y + 3], rad: 0.6 })));
    const fan: Hole[] = [floor - 98, floor - 34].flatMap((y) => [14, W - 17].map((x): Hole => ({ r: [x - 2.2, y - 10, x + 2.2, y + 10], rad: 2 })));
    k.plate('front', [2, LID + 1, W - 2, floor], steel - 1.2, steel, m.inner, [{ r: field, rad: 3 }, ...notch, ...fan, { r: [W - 40, 15, W - 14, 28], rad: 2 }]);
    k.mesh('front', field, steel - 0.6, ROUND, [], 3, m.inner);
  },
  top(k) {
    const { W, D, m } = k;
    // The lid slides off to the back: a thin steel rim round one sheet of fine mesh.
    const r: Rect = [6, 6, D - 6, W - 6];
    k.plate('top', [0, 0, D, W], -1.2, 0, m.shell, [{ r }], 1);
    k.mesh('top', r, -0.7, { k: 'square', p: 3, open: 0.32 });
    k.mesh('top', r, -2.4, { k: 'round', p: 1.8, open: 0.4 }, [], 0, m.dark);
    for (const [p, q] of [[1, 3], [W - 3, W - 1]] as Pt[]) k.box('top', [2, p, D - 2, q], -LID, -1.2, m.shell);
    k.box('top', [D - 2.5, 3, D - 1, W - 3], -LID, -1.2, m.shell);
  },
  bottom(k, _L, o) {
    const { W, m } = k;
    const d = floor - k.floor;
    // The floor stands 12 mm up in the frame: holes all over, slots for the fans in two rows.
    const slots: Hole[] = [69.5, 174.5].flatMap((z) => [24, 154, 266, 384].map((x): Hole => ({ r: [x - 16, z - 2.4, x + 16, z + 2.4], rad: 2.3 })));
    const zones: Rect[] = [[14, 74, 404, 170]];
    const up = d - 13;
    k.plate('bottom', [2, 8, FRONT - 2, W - 8], up, up + 1.2, m.inner, [...slots, ...zones.map((r): Hole => ({ r, rad: 2 })), { r: [14, 34, 404, 60], rad: 2 }]);
    for (const r of [...zones, [14, 34, 404, 60] as Rect]) k.mesh('bottom', r, up + 0.6, ROUND, [], 2, m.inner);
    k.plate('bottom', [0, 0, FRONT, W], d - 1.4, d, m.inner, [{ r: [12, 26, 408, W - 26], rad: 2 }]);
    // The filter pulls out to the side: brick windows in three bays, and three square ones at each end.
    const win: Rect[] = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) {
      const [x, z] = [48 + i * 112, 36 + j * 19.4];
      if (j % 2) win.push([x, z, x + 34, z + 13], [x + 40, z, x + 104, z + 13]);
      else win.push([x, z, x + 64, z + 13], [x + 70, z, x + 104, z + 13]);
    }
    for (const x of [18, 386]) for (const z of [44, 86, 128]) win.push([x, z, x + 18, z + 32]);
    k.plate('bottom', [11, 27, 409, W - 27], d - 3, d, m.dark, win.map((r): Hole => ({ r, rad: 1.5 })), 2);
    for (const r of win) k.mesh('bottom', r, d - 1.4, { k: 'square', p: 1.7, open: 0.5 }, [], 1.5, m.dark);
    // Square feet that lean in towards the floor, on rubber.
    const foot = o.white ? m.shell : m.metal;
    const tall = k.H - floor;
    for (const x of [0.5, FRONT - 34.5]) for (const z of [0.5, W - 34.5]) {
      k.taper('bottom', [x + 2, z + 2, x + 32, z + 32], [x, z, x + 34, z + 34], d, d + 3.5, foot);
      k.taper('bottom', [x, z, x + 34, z + 34], [x + 1.6, z + 1.6, x + 32.4, z + 32.4], d + 3.5, d + tall - 2.5, foot);
      k.box('bottom', [x + 2.6, z + 2.6, x + 31.4, z + 31.4], d + tall - 2.5, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const r: Rect = [0, LID + 1, FRONT, floor - 1];
    if (!o.open) {
      // White glass has its border and its strip over the power supply's cover printed white.
      glassPanel(k, 'side', r, -4, 0, [18.2, 20.5, FRONT - 397, 24.5], 1, o.white ? m.shell : m.frit);
    }
    k.plate('far', [k.D - FRONT, r[1], k.D, r[3]], -1.2, 0, m.shell, [], 1);
    k.box('far', [k.D - FRONT, r[1], k.D - FRONT + 1.2, r[3]], -5, -1.2, m.shell);
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    const far = ([a, b, c, d]: Rect): Rect => [D - c, b, D - a, d];
    // The frame behind each side panel, clips and screws along its rails.
    for (const f of ['side', 'far'] as const) {
      const r = (q: Rect) => (f === 'side' ? q : far(q));
      const d = f === 'side' ? -5.6 : -5.2;
      k.plate(f, r([0.5, 9.5, FRONT - 0.5, floor]), d - 1.2, d, m.inner, [{ r: r([16, 26, FRONT - 16, floor - 15]), rad: 3 }]);
      for (const x of [60, 359]) for (const g of [-8, 0, 8]) k.box(f, r([x + g - 2.6, 13.5, x + g + 2.6, 20.5]), d, d + 0.15, m.dark);
      for (const x of [108, 312]) k.disc(f, r([x, 0, x, 0])[0], 17, 3, d, d + 0.15, m.dark);
      for (const [x, y] of [[13, 18], [FRONT - 13, 18], [13, floor - 8.5], [FRONT - 13, floor - 8.5]] as Pt[]) screw(k, f, r([x, 0, x, 0])[0], y, d, 2.6);
      for (const x of [334, 385]) k.plate(f, r([x - 8, floor - 16, x + 8, floor - 5]), d, d + 0.4, m.inner, [{ c: [r([x, 0, x, 0])[0], floor - 10], rad: 1.8 }], 2);
    }
    // The roof: a window over each fan, slots for 120 and 140 mm fans' screws, holes along the far side.
    const wins: Hole[] = [[34, 144], [152, 264], [272, 384]].map(([a, b]) => ({ r: [a!, 82, b!, 172], rad: 3 }));
    const slots: Hole[] = [64.7, 74.5, 179.5, 189.3].flatMap((z) => Array.from({ length: 9 }, (_, i): Hole => ({ r: [22 + i * 42, z - 2, 57 + i * 42, z + 2], rad: 2 })));
    k.plate('top', [2, 3, FRONT - 1, W - 3], -11, -9.8, m.inner, [...wins, ...slots, { r: [14, 20, 398, 54], rad: 2 }]);
    k.mesh('top', [14, 20, 398, 54], -10.4, ROUND, [], 2, m.inner);
    // The fans hang from a second plate that slides in from the side.
    k.plate('top', [18, 58, 400, 196], -14.2, -13, m.inner, [...wins, ...slots]);
    // The cover plate beside the glass that hides the power supply, screwed to the frame.
    const cover: Rect = [313, 14, 409, floor - 12];
    k.plate('side', cover, -9, -7.8, m.shell, [], 1);
    k.box('side', [cover[0], cover[1], cover[0] + 1.2, cover[3]], -20, -9, m.shell);
    k.text('side', 'IONSPLUS STUDIO', 391.5, 281, 5.4, -7.7, { weight: 500, spacing: 0.1, turn: Math.PI / 2, color: k.shade(o.white ? -0.18 : 0.5) });
    // The hanger: the plate the power supply is screwed to, open for its socket.
    if (L.psu) k.plate('front', [22, 40, W - 22, 54], FRONT - D - 4, FRONT - D - 2.6, m.inner, [], 1);
    // A drive plate on the far side in front of the board, and one behind the tray.
    k.plate('far', far([333, 118, 409, 218]), -8.4, -7.2, m.inner, [{ r: far([346, 140, 396, 196]), rad: 3 }], 2);
    k.disc('far', D - 371, 124, 4.6, -7.2, -5.8, m.metal);
    k.plate('tray', [51, 262, 153, floor > D31 ? 330 : 318], -9, -7.8, m.inner, [{ r: [66, 274, 138, 300], rad: 3 }], 2);
    // The channel for the cables, edged with raised strips.
    for (const x of [257.6, 287]) k.box('tray', [x - 0.6, 90, x + 0.6, floor - 34], 0, 3.2, m.inner);
    k.box('tray', [16, 47, 306, 48.2], 0, 16, m.inner);
    if (floor > D31) {
      // The cage for two hard disks at the front of the floor.
      k.box('bottom', [304, 30, 305.2, 178], floor - k.floor - 72, floor - k.floor - 14, m.inner);
      k.plate('bottom', [304, 30, 404, 178], floor - k.floor - 73.2, floor - k.floor - 72, m.inner, [{ r: [318, 48, 390, 160], rad: 4 }], 2);
      k.box('bottom', [403, 30, 404.2, 178], floor - k.floor - 72, floor - k.floor - 14, m.inner);
    }
    // The back: a pressed edge round the fan's field, a slot for each of its screws.
    for (const z of [82, 187]) for (const y of [97.5, 202.5]) {
      k.plate('back', [z - 3.4, y - 13, z + 3.4, y + 13], 0, 0.5, m.shell, [], 3.4);
      k.plate('back', [z - 2, y - 11, z + 2, y + 11], 0.5, 0.6, m.dark, [], 2);
    }
    // The cover over the slots' screws: an angled plate that slides off, held by one thumbscrew.
    const [y0, y1] = [230, floor > D31 ? 375 : 321];
    k.box('back', [125, y0, 126.2, y1], 0, 12.6, m.shell);
    k.box('back', [125, y0, 166, y1], 11.4, 12.6, m.shell);
    k.box('back', [164.8, y0, 166, y1], 0, 12.6, m.shell);
    k.text('back', 'JONSBO', 150, (y0 + y1) / 2 + 16, 9, 12.65, { weight: 800, spacing: 0.04, turn: -Math.PI / 2, color: k.shade(-0.12) });
    k.disc('back', 170, (y0 + y1) / 2, 4.6, 0, 5, m.metal);
    // The socket for the wall lead at the top corner, and the lead from it along the roof to the power supply.
    k.plate('back', [8, 14, 33, 58], 0, 3, m.dark, [], 9);
    k.plate('back', [12, 25, 29, 47], 3, 6, m.dark, [{ r: [13.6, 26.6, 27.4, 45.4], rad: 2 }], 3);
    for (const [z, y] of [[20.5, 31], [17.3, 38], [23.7, 38]] as Pt[]) k.box('back', [z - 0.8, y - 2.4, z + 0.8, y + 2.4], 0, 5, m.metal);
    for (const y of [18, 54]) k.disc('back', 20.5, y, 2.3, 3, 3.6, m.metal);
    const lead = o.white ? k.paint('#dcdde0', { roughness: 0.6 }) : m.rubber;
    k.box('back', [11, 25, 30, 47], -32, -1.6, lead);
    k.box('tray', [32, 30, 318, 37], -8, -1.4, lead);
    // The lid's two thumbscrews with its handle between them.
    for (const z of [20, 165]) k.disc('back', z, 13, 4.2, 0, 4.5, m.metal);
    k.plate('back', [44, 11, 148, 22], 0, 2, m.shell, [], 3);
    for (const [z, y] of [[52, floor - 7], [150, floor - 7], [100, floor - 7]] as Pt[]) screw(k, 'back', z, y, 0, 2);
  },
});

export const D31_MESH = make(D31, 'mesh');
export const D31_SOLID = make(D31, 'solid');
export const D31_SCREEN = make(D31, 'screen');
export const D41_MESH = make(D41, 'mesh');
export const D41_SOLID = make(D41, 'solid');
export const D41_SCREEN = make(D41, 'screen');
export const D31_TRAY = jonsboTray(D31);
export const D41_TRAY = jonsboTray(D41);
