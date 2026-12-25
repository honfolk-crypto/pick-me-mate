/**
 * Thermaltake's Core P3 in tempered glass: the first Core P3, an open frame. A steel box 52 mm deep carries everything on its
 * glass side, four chromed posts hold the glass in front of it, and it stands on two splayed plastic feet. Every hole of the
 * tray is read off the line drawing in the manual, laid flat from the board's screw points; the ends, the feet and the far
 * side off Thermaltake's straight-on pictures. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { badge } from './caseTower';

type Pt = [number, number];
const [SIZE, W, H] = [470, 333, 512];
/** The box, from the far side: where its cover and its tray are. The feet stand out behind it. */
const [BACK, TRAY] = [72, 124];
/** The glass, from the far side, and the posts' middles from the back and down. */
const GLASS: Pt = [317.4, 322.4];
const POSTS: Pt[] = [[13.8, 13.8], [458, 13.8], [13.8, 454.5], [458, 454.5]];
/** The slot bracket: its heights, and where it ends across the case. */
const [SLOTS, SLOT_END]: [Pt, number] = [[180.6, 353.8], 238];
/** The three openings beside the board: from the back, and their heights. */
const BAY: Pt = [324, 398];
const BAYS: Pt[] = [[33, 154], [173, 295], [313, 435]];

const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
/** Slots 5.6 mm wide running down, given by their middle across and their ends. */
const down = (u: number, spans: Pt[], w = 5.6): Hole[] => spans.map(([a, b]): Hole => ({ r: [u - w / 2, a, u + w / 2, b], rad: w / 2 - 0.1 }));
const LONG: Pt[] = [[24.5, 74.5], [79.5, 136], [140.5, 191], [196, 246], [251, 301], [306.5, 356], [361, 411], [416, 434]];
const SHORT: Pt[] = Array.from({ length: 14 }, (_, i): Pt => [40.4 + i * 28.06, 64 + i * 28.06]);
/** Card slot covers' tongues, down the back. */
const SLITS: Pt[] = Array.from({ length: 8 }, (_, i): Pt => [189 + i * 20.32, 203.5 + i * 20.32]);

const RUBBER: Pt[] = [[278.4, 74.5], [259.8, 412.6]];

export const CORE_P3_TG_TRAY: TrayDetails = {
  open: RUBBER.map(([x, y]) => ({ r: [x - 14.6, y - 37.6, x + 14.6, y + 37.6] as Rect, rad: 14.5, rim: 8.6, slit: 'cross' as const })),
  cuts: [
    { pts: [[54, 46], [55.4, 41], [60, 38.5], [75, 38.5], [79, 36], [80, 32.6], [83, 30.5], [167, 30.5], [171, 33], [172.4, 40], [198, 40], [201, 38], [202, 34.6], [205, 33], [239, 33], [243.6, 35], [245.5, 40], [245.5, 171], [243.6, 176], [239, 178], [61, 178], [55.8, 176], [54, 171]] },
    ...BAYS.map(([a, b]): Hole => ({ r: [BAY[0], a, BAY[1], b], rad: 0.8 })),
    ...([[98, 5, 154, 21.5], [61, 195.5, 118, 212.5], [102.5, 289, 159, 306], [102.5, 363.5, 159, 380.5]] as Rect[]).map((r): Hole => ({ r, rad: 8.1 })),
    { r: [286, 132.5, 303.5, 193.5], rad: 8.6 },
    { r: [267, 210.5, 288.5, 277], rad: 10.6 },
    ...[315, 421, 441.4].flatMap((x) => down(x, LONG)),
    ...[411, 431].flatMap((x) => down(x, SHORT)),
    ...at([320.5, 396.4], [161.5, 302]).map(([x, y]): Hole => ({ r: [x, y, x + 8.6, y + 5.4], rad: 2.6 })),
    ...SLITS.map(([a, b]): Hole => ({ r: [14.4, a, 17.6, b] })),
  ],
  press: [[61.5, 222, 76, 346.5], [295, 222, 309, 346.5]],
  screws: [...at([71.6, 305], [237.5, 282.6, 327.6]), ...at([34, 63.4], [415.6, 454.6]), [408.4, 443.6]],
  holes: [
    ...([[84.6, 22.6], [206, 22.6]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 3.8]),
    ...([[219, 29], [121.8, 25.5], [129.8, 25.5], [85.4, 216], [93.4, 216], [280.5, 136.2], [280.5, 191.5]] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 2.6]),
    ...([
      [250.6, 32], [250.6, 108.6], [25, 356.5], [171.4, 356.5], [242, 356.5], [246, 341.6],
      ...at([24, 55.2, 83.6], [305.4, 420.6]), ...at([21, 41.2, 60.4, 80.6], [390.5, 439.8]), ...at([185.4, 202.6, 226], [278.6, 373, 452.4]), ...at([216], [278.6, 452.4]),
      ...at([292, 332.4, 352.8, 393, 413.2], [461]), ...at([185], [237.6, 257.8]),
    ] as Pt[]).map(([x, y]): [number, number, number] => [x, y, 1.9]),
  ],
  etch: [['I: ITX', 114, 227, 5], ['A: ATX', 115, 242, 5], ['M: MICRO ATX', 129, 257, 5], ['200', 21, 376.4, 4], ['180', 41.4, 376.4, 4], ['160', 61.6, 376.4, 4], ['140', 84, 376.4, 4]],
};

/** The upright plate at the front: the button and the ports in it, two screws to each foot. */
function strip(k: CaseKit) {
  const { m } = k;
  const u = W - (BACK + TRAY) / 2;
  k.plate('front', [W - TRAY, 0.4, W - BACK, SIZE - 0.4], -1.2, 0, m.shell, [], 0.8);
  screw(k, 'front', 228, 20.4, 0, 2.6);
  for (const x of [229, 239]) k.disc('front', x, 94.6, 1.7, 0, 0.2, m.dark);
  k.ring('front', u, 111.8, 9.2, 0.6, 0.2, m.dark);
  k.disc('front', u, 111.8, 8.6, 0, 1.2, m.dark, 8.2);
  ports(k, 'front', 'v', u, [['usb3', 138.4], ['usb3', 155.2], ['usb', 171.6], ['usb', 188.2], ['jack', 208.8], ['jack', 224]], 0);
  k.ring('front', u, 244, 6.2, 0.4, 0.2, m.dark);
  k.disc('front', u, 244, 5.7, 0, 1, m.dark, 5.3);
  badge(k, 'front', u, 351, 0.1, '#26272a');
  for (const x of [220, 237]) for (const y of [408, 454.4]) screw(k, 'front', x, y, 0, 3);
}

/** One foot, splayed both ways across the case, `x` its middle from the back: a hollow plastic arch with three ribs a side. */
function foot(k: CaseKit, x: number) {
  const { m } = k;
  const shape: Pt[] = [
    [0.6, 500], [4, 490], [36, 483.6], [56, 471.4], [73, 469.8], [124, 469.8], [142, 473.6], [166, 484], [254, 491], [257, 500], [257, 510], [254, 511.6],
    [160, 511.6], [156, 507], [124, 507], [115, 502], [106, 500], [90, 500], [81, 502], [72, 507], [50, 507], [46, 511.6], [2, 511.6], [0.6, 510],
  ];
  const x0 = -x - 25;
  k.plate('back', shape, x0, x0 + 50, m.dark);
  for (const s of [-15, 0, 15]) for (const [a, b] of [[[8, 488.4], [58, 470.4]], [[249, 489.4], [140, 471.8]]] as [Pt, Pt][]) k.plate('back', [a, b, [b[0], b[1] + 5], [a[0], a[1] + 4]], x0 + 25 + s - 1.2, x0 + 25 + s + 1.2, m.dark);
  for (const [a, b] of [[5, 34], [226, 253]] as Pt[]) k.box('bottom', [x - 20, a, x + 20, b], H - 0.6 - k.floor, H - k.floor, m.rubber);
}

export const CORE_P3_TG: CaseStyle = {
  front1: SIZE,
  trayEnd: SIZE,
  rubber: 'black',
  inner: '#a9242c',
  back: {
    bare: 1,
    open: 1,
    slots: 8,
    slotW: 104,
    vent: { k: 'round', p: 6, open: 0.4 },
    covers: { k: 'square', p: 8.4, open: 0.5 },
    coverMat: '#232427',
    outline: [[TRAY, SLOTS[0]], [SLOT_END, SLOTS[0]], [SLOT_END, SLOTS[1]], [TRAY, SLOTS[1]]],
    screws: [],
  },
  tray: { outline: [[1, 1], [SIZE - 1, 1], [SIZE - 1, SIZE - 1], [1, SIZE - 1]], bottom: SIZE - 1 },
  front: strip,
  top(k) {
    // The box's upper edge, where the far side's cover meets it.
    const { m } = k;
    k.plate('top', [0.4, BACK + 0.4, SIZE - 0.4, BACK + 13], -1.2, 0, m.shell);
    k.plate('top', [0.4, BACK + 13.8, SIZE - 0.4, TRAY], -1.2, 0, m.shell);
    for (const [x, z] of [...at([7, 463], [95, 111]), ...at([25, 445], [103])]) screw(k, 'top', x, z, 0, 2.4);
  },
  bottom(k) {
    const { m } = k;
    k.box('bottom', [0.4, BACK + 0.4, SIZE - 0.4, TRAY], SIZE - 1.2 - k.floor, SIZE - k.floor, m.shell);
    for (const x of [48.8, SIZE - 48.8]) foot(k, x);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    if (!o.open) k.plate('side', [0, 0, SIZE, SIZE], GLASS[0] - W, GLASS[1] - W, m.glass, POSTS.map((c): Hole => ({ c, rad: 5 })), 7);
    // The back edge of the box, with the feet's screws.
    k.plate('back', [BACK + 0.2, 0.4, TRAY, SIZE - 0.4], -1.2, 0, m.shell, [], 0.8);
    screw(k, 'back', 104, 20.4, 0);
    for (const z of [94, 111]) for (const y of [416, 454.4]) screw(k, 'back', z, y, 0);
    // The far side's cover: a field of level slots behind the fans, holes for a screen's arm or a wall, six thumbscrews.
    const d = -BACK;
    const field: Rect = [19, 36, 135.4, 435];
    const arm: Pt[] = [...at([184, 235, 335, 386], [233, 333]), ...at([247.5, 322.5], [245.5, 320.5])];
    k.plate('far', [0.4, 0.4, SIZE - 0.4, SIZE - 0.4], d - 1.2, d, m.shell, [{ r: field }, ...arm.map((c): Hole => ({ c, rad: 2.6 }))], 1);
    for (const [u, v] of arm) k.ring('far', u, v, 4, 0.4, d - 0.1, m.shell);
    k.mesh('far', field, d - 0.6, { k: 'brick', p: 14.6, q: 9.7, open: 0.5, at: [field[0], field[1]] });
    k.mesh('far', [field[0] - 5, field[1] - 5, field[2] + 5, field[3] + 5], d - 3, { k: 'square', p: 1.5, open: 0.3 }, [], 0, m.dark);
    for (const u of [5.6, D - 5.6]) for (const v of [44, 234.5, 425]) {
      k.disc('far', u, v, 2.4, d, d + 3, m.metal);
      k.disc('far', u, v, 4.6, d + 3, d + 8.4, m.dark, 4.3);
    }
    // Rubber cones in the corners, for when it lies flat.
    for (const u of [24, D - 24]) for (const v of [24, SIZE - 24]) {
      k.disc('far', u, v, 12, d, d + 18, m.rubber, 9.4);
      k.disc('far', u, v, 4.4, d + 18, d + 18.1, m.dark);
    }
  },
  inside(k, L) {
    const { m } = k;
    // Behind each opening beside the board: a fold down both edges to a flange with two slots, for a radiator's or a pump's screws.
    BAYS.forEach(([a, b], i) => {
      for (const s of [0, 1]) {
        const e = BAY[s]!;
        const t = s ? -1 : 1;
        k.box('tray', [Math.min(e, e - t * 1.2), a + 2, Math.max(e, e - t * 1.2), b - 14], -20, -0.2, m.inner);
        const x = e + t * 6.4;
        k.plate('tray', [x - 6.4, a + 2, x + 6.4, b - 15], -20, -18.8, m.inner, i < 2 ? down(x, [[a + 6, a + 26], [b - 38, b - 18]], 4.6) : [{ c: [x, a + 9], rad: 2 }, { c: [x, b - 36], rad: 2 }]);
      }
    });
    for (const q of k.rails) if (q.zone === 'side') q.cut = 1;
    // Behind the opening for the cooler's bracket: two plastic drive trays standing on a black plate.
    const black = k.paint('#26272a', { roughness: 0.75 });
    k.plate('tray', [19, 126, 281, 202], -9.2, -8, black, [[62, 157], [110, 157], [176, 157], [231, 157]].map(([x, y]): Hole => ({ r: [x!, y!, x! + 16, y! + 13] })));
    for (const x of [34, 154]) {
      k.plate('tray', [x, 26, x + 115, 126], -14, -10, black, [
        { pts: [[x + 9, 52], [x + 40, 52], [x + 47, 59], [x + 47, 88], [x + 20, 88], [x + 9, 77]] },
        { pts: [[x + 62, 52], [x + 94, 52], [x + 100, 58], [x + 100, 76], [x + 88, 88], [x + 62, 88]] },
        { r: [x + 24, 96, x + 88, 122], rad: 2 },
      ], 3);
      for (const e of [x, x + 113]) k.box('tray', [e, 26, e + 2, 126], -30, -14, black);
      for (const [a, b] of [[x + 16, 92], [x + 104, 92]] as Pt[]) (k.disc('tray', a, b, 3.4, -10, -9, black, 3), k.disc('tray', a, b, 1.4, -9, -8.9, m.dark));
    }
    // Lower down, the plate for a 3.5" drive or a screen's arm.
    k.plate('tray', [70, 221, 302, 346], -31, -29.6, black);
    // The slot bracket stands out from the box, folded towards the front along its free edge, with eight thumbscrews.
    const e = SLOT_END - W;
    k.box('side', [1, SLOTS[0], 17.5, SLOTS[1]], e - 1.2, e, m.shell);
    k.box('tray', [1, SLOTS[0], 14, SLOTS[1]], 0, 1.2, m.shell);
    for (let i = 0; i < 8; i++) {
      const y = 184.5 + i * 20.32;
      k.disc('side', 9.6, y, 2.4, e, e + 1.6, m.metal);
      k.disc('side', 9.6, y, 4.6, e + 1.6, e + 7, m.dark, 4.3);
    }
    // The power supply is screwed to a frame that moves along the tray to suit its length; a hook holds its other end.
    const px = L.psuFrom ?? 26;
    const foot = k.corner([px - 0.2, W], [px - 0.2, 0]);
    k.plate(foot, [TRAY, 366, TRAY + 156, 460], 0, 1.4, m.dark, [{ pts: [[134, 375], [163, 375], [167, 373], [271, 373], [271, 384], [266, 386], [266, 452], [134, 452]] }]);
    k.plate('tray', [px - 14, 384, px - 1.4, 446], 0, 1.4, m.dark, [], 2);
    for (const y of [390.5, 439.8]) screw(k, 'tray', px - 6, y, 1.4, 2.4);
    k.box('top', [207, TRAY, 222, 281], -368.6, -367.2, m.dark);
    k.box('side', [207, 367.2, 222, 460], 280 - W, 281.4 - W, m.dark);
    k.box('bottom', [207, TRAY, 222, 281], 458.6 - k.floor, 460 - k.floor, m.dark);
    // The shelf for a pump or a reservoir, low at the front: a long opening, slots beside it, its edges folded down.
    const shelf: Rect = [288, TRAY + 1, 417, 282];
    k.plate('top', shelf, -459, -457.6, m.shell, [
      { r: [322, 150, 383, 262], rad: 30 },
      ...at([300, 400], [146, 222]).map(([x, z]): Hole => ({ r: [x, z, x + 5, z + 36], rad: 2.4 })),
    ], 3);
    for (const x of [288, 415.8]) k.box('top', [x, TRAY + 1, x + 1.2, 282], -470, -459, m.shell);
    k.plate('tray', [288, 457.6, 417, 468], 0, 1.2, m.shell);
    for (const x of [292, 352.8, 413.2]) screw(k, 'tray', x, 463, 1.2, 2.2);
    // Holes along the tray's edges.
    for (const [x, y, q] of [[9.4, 136.2, 2.6], [9.4, 176.5, 2.6], [6, 197.4, 1.9], [6, 217.4, 1.9], [5, 241.5, 1.9], [6, 258.2, 1.9], [9.4, 289.2, 1.9], [5, 339.2, 1.9]] as [number, number, number][]) k.disc('tray', x, y, q, 0, 0.1, m.dark);
    k.box('tray', [3, 357.4, 10.6, 360], 0, 0.1, m.dark);
    screw(k, 'tray', 459, 405.4, 0, 2.6);
    line(k, 'tray', box([1.4, 1.4, SIZE - 1.4, SIZE - 1.4]), 0, 0.6);
    // The posts, with their nuts outside the glass.
    for (const [x, y] of POSTS) {
      k.disc('side', x, y, 9, TRAY - W, GLASS[0] - 0.4 - W, m.metal);
      k.disc('side', x, y, 4.8, GLASS[0] - 0.4 - W, GLASS[1] + 0.2 - W, m.dark);
      k.disc('side', x, y, 9, GLASS[1] + 0.2 - W, 0, m.metal, 8.4);
    }
  },
};
