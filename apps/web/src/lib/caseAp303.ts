/**
 * ASUS's Prime AP303: the AP201's taller sister, a box of fine square mesh with the ports in a band along the front's top and
 * the power supply hanging behind it, next to a cover plate beside the glass. Read off ASUS's straight-on pictures of both
 * open sides and a reviewer's photos of the inside; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { frame, glassPanel, ports } from './caseParts';
import { bar, sideFrame, type CaseStyle } from './caseStyle';

/** Where the side panels end and the folded front piece starts. */
const FRONT = 475;
/** The mesh starts under the band with the ports, and ends above the plain strip at the bottom. */
const MESH: [number, number] = [55, 376];
/** The underside of the body, and the roof the fans hang from. */
const FLOOR = 400;
const ROOF = 20;
/** The cover plate beside the glass. */
const COVER: Rect = [384, 22, 459, 382];

const FINE: Pattern = { k: 'square', p: 2.5, open: 0.32 };
const WIDE: Pattern = { k: 'square', p: 6.4, open: 0.46 };

export const AP303_TRAY: TrayDetails = {
  open: [
    { r: [42, 85, 225, 218], rad: 8 },
    { r: [273, 98, 297, 220], rad: 1 },
    { r: [273, 244, 297, 351], rad: 1 },
    { r: [76, 24.5, 121, 46], rad: 5 },
    { r: [214, 24.5, 260, 46], rad: 5 },
    { r: [75, 370, 122, 391], rad: 5 },
    { r: [214, 370, 261, 391], rad: 5 },
    { r: [394, 292, 451, 349.5], rad: 6 },
  ],
  tiesU: [[60, 67.7, 18], [139, 67.7, 15], [199, 67.7, 15], [322, 66, 15], [379, 66, 15], [205, 240, 14], [205, 344, 14], [60, 361.5, 18], [140, 361.5, 18], [239, 361.5, 18], [364, 299, 18], [364, 342, 18]],
  tiesV: [[31, 111.5, 15], [31, 329, 15], [246, 117, 17], [246, 232.5, 17], [246, 334, 17], [288, 233, 15], [344, 112, 14], [344, 232.5, 14]],
  taps: [[73, 327], [135, 327], [144, 327], [206, 327], [73, 251], [206, 251], [375, 160], [436, 160], [357.5, 166], [453, 166], [357.5, 210], [453, 210], [375, 236], [436, 236]],
  screws: [[406, 99]],
  wells: [[54, 285]],
  press: [[[19, 383], [19, 60], [266, 60], [270, 64], [270, 383]]],
};

/** A rectangle given from the back, on either side panel. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

/** PRIME in wide letters up the glass's front edge: each letter's lower end [mm down] and its strokes, in mm along and up from its foot. */
const NAME: [number, [number, number, number, number][]][] = [
  [378, [[1.5, 0, 1.5, 17], [1.5, 15.5, 36, 15.5], [34.5, 15.5, 34.5, 6.5], [36, 6.5, 1.5, 6.5]]],
  [292, [[1.5, 0, 1.5, 17], [1.5, 15.5, 36, 15.5], [34.5, 15.5, 34.5, 6.5], [36, 6.5, 1.5, 6.5], [20, 6.5, 34, 0]]],
  [222, [[1.5, 0, 1.5, 17]]],
  [175, [[1.5, 0, 1.5, 17], [1.5, 16, 15, 5], [15, 5, 28.5, 16], [28.5, 0, 28.5, 17]]],
  [95, [[1.5, 0, 1.5, 17], [1.5, 1.5, 36, 1.5], [1.5, 8.5, 34, 8.5], [1.5, 15.5, 36, 15.5]]],
];
function name(k: CaseKit, colour: string) {
  const ink = k.paint(colour);
  for (const [foot, strokes] of NAME) for (const [a, b, c, d] of strokes) bar(k, 'side', [473 - b, foot - a], [473 - d, foot - c], 3, 0, 0.12, ink);
}

export const PRIME_AP303: CaseStyle = {
  paleFilter: 1,
  front1: FRONT,
  trayEnd: 468,
  back: {
    slots: 7,
    vent: WIDE,
    // Mesh from the roof down past the fan, and on down beside the slots.
    ventPts: [[91, 23], [200, 23], [200, 378], [164, 378], [164, 219], [91, 219]],
    covers: { k: 'square', p: 6.4, open: 0.42 },
    areas: [{ r: [44, 23, 85, 60], p: WIDE, rad: 0 }],
    slotW: 106,
    screws: [],
  },
  tray: {},
  front(k) {
    const { W, D, m } = k;
    // One folded piece: the front and a narrow strip round each corner, mesh between two plain bands.
    k.plate('front', [0, 2, W, MESH[0]], -1.6, 0, m.shell);
    k.plate('front', [0, MESH[1], W, FLOOR], -1.6, 0, m.shell);
    for (const u of [0, W - 2]) k.box('front', [u, MESH[0], u + 2, MESH[1]], -1.6, 0, m.shell);
    k.mesh('front', [2, MESH[0], W - 2, MESH[1]], -0.8, FINE);
    for (const f of ['side', 'far'] as const) {
      k.box(f, on(k, f, [FRONT + 0.6, 2, D - 1.6, MESH[0]]), -1.6, 0, m.shell);
      k.box(f, on(k, f, [FRONT + 0.6, MESH[1], D - 1.6, FLOOR]), -1.6, 0, m.shell);
      k.mesh(f, on(k, f, [FRONT + 0.6, MESH[0], D - 1.6, MESH[1]]), -0.8, FINE);
    }
    // The ports in the band, a square power button in the middle.
    ports(k, 'front', 'u', 27.5, [['c', 47.7], ['jack', 68], ['reset', 87.2, 6.5], ['usb', 138.8], ['usb', 167.5]]);
    k.plate('front', [102.9, 21, 115.9, 34], 0, 0.3, m.logo, [], 1.4);
    k.plate('front', [103.8, 21.9, 115, 33.1], 0.3, 0.4, m.shell, [], 1);
    k.ring('front', 109.4, 27.7, 1.9, 0.3, 0.4, m.logo);
    k.box('front', [109.15, 24.7, 109.65, 27.3], 0.4, 0.7, m.logo);
    const ink = { weight: 600, spacing: 0.06, color: k.shade(1.2) };
    k.text('front', 'TYPE C', 47.7, 35.4, 2.6, 0.05, ink);
    for (const u of [138.8, 167.5]) k.text('front', '3.0', u, 35.4, 2.6, 0.05, ink);
    // The steel front behind it: open for the power supply, square holes above and below.
    k.plate('front', [3, 3, W - 3, 398], FRONT - D - 1.5, FRONT - D, m.inner, [{ r: [38, 58, W - 38, 372], rad: 1 }]);
    k.mesh('front', [38, 58, W - 38, 372], FRONT - D - 0.7, WIDE, [], 0, m.inner);
  },
  top(k) {
    const { W, D, m } = k;
    const r: Rect = [20, 18, D - 24, W - 18];
    k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r }], 1);
    k.mesh('top', r, -0.8, { k: 'square', p: 2.9, open: 0.34 });
  },
  bottom(k, _L, o) {
    const { W, m } = k;
    const up = 397 - k.floor;
    const r: Rect = [14, 45, 384, W - 12];
    k.plate('bottom', [2, 3, FRONT - 2, W - 3], up, up + 1.4, m.inner, [{ r }]);
    k.mesh('bottom', r, up + 0.7, WIDE, [], 0, m.inner);
    // Raised strips with the fans' screw slots in them, a row each side.
    for (const v of [72.5, 177.5]) for (const u of [47, 142, 262, 357]) k.plate('bottom', [u - 17, v - 4, u + 17, v + 4], up - 1.6, up, m.inner, [{ r: [u - 13, v - 1.6, u + 13, v + 1.6], rad: 1.6 }], 2);
    k.plate('bottom', [0, 0, FRONT, W], FLOOR - k.floor - 1.4, FLOOR - k.floor, m.shell, [{ r: [18, 40, 392, W - 14], rad: 2 }]);
    // The filter slides out over it: two by four windows.
    const win: Rect[] = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) win.push([24 + i * 92, 46 + j * 78, 110 + i * 92, 120 + j * 78]);
    k.plate('bottom', [16, 38, 394, W - 12], FLOOR - k.floor, FLOOR - k.floor + 2.4, m.dark, win.map((q): Hole => ({ r: q, rad: 2 })), 2);
    for (const q of win) k.mesh('bottom', q, FLOOR - k.floor + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    const leg = o.white ? k.paint('#d3d4d6', { roughness: 0.5 }) : m.dark;
    const deep = k.H - FLOOR;
    for (const u of [4, 448]) for (const v of [5, W - 29]) {
      k.taper('bottom', [u, v, u + 24, v + 24], [u + 3, v + 3, u + 21, v + 21], FLOOR - k.floor, FLOOR - k.floor + deep - 2, leg);
      k.box('bottom', [u + 4.5, v + 4.5, u + 19.5, v + 19.5], FLOOR - k.floor + deep - 2, FLOOR - k.floor + deep, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      if (f === 'side' && o.side === 'glass') {
        glassPanel(k, 'side', [0, 2.5, FRONT, FLOOR], -4, 0, [16, 20, 22, 18]);
        name(k, o.white ? '#b4b6bb' : '#7d8086');
        continue;
      }
      const r = (q: Rect) => on(k, f, q);
      k.box(f, r([0, 2.5, FRONT, MESH[0]]), -2, 0, m.shell);
      k.box(f, r([0, MESH[1], FRONT, FLOOR]), -2, 0, m.shell);
      k.box(f, r([0, MESH[0], 3, MESH[1]]), -2, 0, m.shell);
      k.mesh(f, r([3, MESH[0], FRONT, MESH[1]]), -0.8, FINE);
    }
  },
  inside(k, _L, o) {
    const { W, D, m } = k;
    // The frame behind each side panel, with the clips and screws along its top rail.
    sideFrame(k, 472, [14, 21.5, 461, 382], 2, 3);
    k.plate('far', on(k, 'far', [3, 3, 472, FLOOR]), -6, -4.6, m.inner, [{ r: on(k, 'far', [14, 21.5, 461, 382]), rad: 2 }]);
    for (const f of ['side', 'far'] as const) {
      for (const x of [60, 418]) {
        k.plate(f, on(k, f, [x - 11, 10.5, x + 11, 17.5]), -4.6, -4.3, m.inner, [], 1);
        for (const g of [-4, 0, 4]) k.box(f, on(k, f, [x + g - 0.9, 11.5, x + g + 0.9, 16.5]), -4.3, -4.1, m.dark);
      }
      for (const x of [94, 382]) k.disc(f, f === 'side' ? x : D - x, 14, 2.8, -4.6, -4.4, m.dark);
      for (const [x, y] of [[8, 16], [18, 16], [456, 16], [467, 16], [8, 388], [467, 388]] as const) k.disc(f, f === 'side' ? x : D - x, y, 1.9, -4.6, -4.3, m.metal);
    }
    // The roof: open to the lid's mesh, with rows of screw slots for 120 and 140 mm fans.
    const slots: Hole[] = [];
    for (const v of [71.8, 82, 92.5, 197]) for (let i = 0; i < 12; i++) slots.push({ r: [18 + i * 36, v - 2, 47 + i * 36, v + 2], rad: 2 });
    k.plate('top', [3, 4, FRONT - 2, W - 4], -ROOF - 1.2, -ROOF, m.inner, [{ r: [16, 100, 448, 189], rad: 2 }, ...slots]);
    for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    // The cover plate that hides the power supply, screwed to the rails.
    k.box('side', COVER, -9, -7.6, m.inner);
    k.box('side', [COVER[0], COVER[1], COVER[0] + 1.4, COVER[3]], -24, -9, m.inner);
    for (const y of [16.5, 387.5]) {
      k.plate('side', [COVER[0], y - 5.5, COVER[0] + 14, y + 5.5], -4.6, -4, m.inner, [], 1);
      k.disc('side', COVER[0] + 7, y, 2.6, -4, -2.6, m.metal);
    }
    k.text('side', 'ASUS PRIME CASE', 443, 329, 5, -7.5, { weight: 600, spacing: 0.08, turn: Math.PI / 2, color: k.shade(o.white ? -0.25 : 1) });
    // The shelf the power supply hangs from.
    k.plate('top', [375, 42, 466, 202], -101, -99.4, m.inner, [{ r: [388, 54, 455, 188], rad: 2 }]);
    // The rail for the bracket that carries a long card, and the bracket on its own upright rail below.
    k.plate('tray', [302, 198, 378, 218], 0, 5, m.inner, [], 3);
    for (const x of [309, 321, 334, 346, 358, 371]) k.disc('tray', x, 208, 1.8, 5, 5.15, m.dark);
    k.plate('tray', [300, 268, 312, 348], 0, 5, m.inner, [], 2);
    for (const y of [276, 292, 308, 341]) k.disc('tray', 306, y, 1.8, 5, 5.15, m.dark);
    k.box('tray', [300, 322, 318, 324], 5, 62, m.inner);
    k.box('tray', [300, 324, 301.5, 332], 5, 62, m.inner);
    // The plates for drives behind the tray.
    k.plate('tray', [352, 90, 460, 250], -12, -10.6, m.inner, [[375, 160], [436, 160], [357.5, 166], [453, 166], [357.5, 210], [453, 210], [375, 236], [436, 236]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.8 })), 2);
    for (const x of [353, 459]) k.box('tray', [x - 1, 90, x + 1, 250], -10.6, 0, m.inner);
    k.disc('tray', 406, 99, 5, -16, -12, m.metal);
    k.plate('tray', [67, 238, 212, 340], -10, -8.6, m.inner, [[73, 251], [206, 251], [73, 327], [135, 327], [144, 327], [206, 327]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.8 })), 2);
    for (const x of [68, 211]) k.box('tray', [x - 1, 238, x + 1, 340], -8.6, 0, m.inner);
    k.disc('tray', 54, 285, 5, -8, -4, m.metal);
    // The power lead along the top behind the tray, from the socket at the back to the front.
    const lead = o.white ? k.paint('#dcdde0', { roughness: 0.6 }) : m.rubber;
    k.box('tray', [12, 28, 36, 56], -28, -6, lead);
    k.box('tray', [36, 35, 440, 43.5], -18, -9.5, lead);
    // The straps down the cable channel.
    for (const y of [122, 232, 330]) k.plate('tray', [297, y - 5, 350, y + 5], -14, -12.5, lead, [], 2);
    // The wall socket on the back, and the name over the slots.
    k.plate('back', [9, 27, 34, 58], 0, 2, m.dark, [], 3);
    for (const [z, y] of [[16.5, 42.5], [26.5, 42.5], [21.5, 36.5]] as const) k.box('back', [z - 0.9, y - 2.4, z + 0.9, y + 2.4], 2, 2.2, m.metal);
    frame(k, 'back', [10, 8, W - 10, 390], 3, 0, 1.6, m.shell);
    k.text('back', 'ASUS CASE', 126, 224, 5, 0.1, { weight: 700, spacing: 0.08, color: k.shade(-0.2) });
    line(k, 'back', [[10, 396], [W - 10, 396]], 0, 0.8, false);
  },
};
