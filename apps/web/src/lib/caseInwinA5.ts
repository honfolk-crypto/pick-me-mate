/**
 * InWin's A5: a short ATX tower with a smooth front, one slatted roof, and the power supply hung upright behind the
 * front. Read off InWin's own 1500-pixel pictures of the front, back, glass side and open far side; the motherboard's
 * screws set the scale inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { wedgeFeet } from './caseFara312z';

type Pt = [number, number];
type P3 = [number, number, number];
const CAP = 5;
const FLOOR = 384;
const FRONT = 397;
const R = 12;

export const A5_TRAY: TrayDetails = {
  cuts: [
    { pts: [[76.2, 78.9], [151.7, 78.9], [167.4, 92.1], [194.1, 93.6], [197.2, 96.8], [197.2, 212.8], [167.4, 215.9], [154.8, 228.4], [76.2, 228.4], [55.8, 208.1], [55.8, 101.5]] },
    { r: [213.6, 115.6, 231.2, 137.5], rad: 1 },
    { r: [53.3, 312.1, 78.4, 327.8], rad: 3 },
    // Behind the drive plates' hooks.
    { r: [208.9, 140, 223, 189.3], rad: 4 },
    { r: [202, 233.1, 218.6, 278], rad: 4 },
    { r: [202, 304.3, 218.6, 349.1], rad: 4 },
    // Along the roof, and at the foot by the fans.
    { r: [61.2, 23.7, 108, 41.2], rad: 5 },
    { r: [160.3, 23.7, 177.3, 41.2], rad: 1 },
    { r: [71, 363.3, 100, 372.3], rad: 3 },
    { r: [197, 363.3, 226, 372.3], rad: 3 },
  ],
  tiesU: [224.7, 286.4, 295.8, 357.6].map((y) => [202.9, y, 14]),
  wells: [[96, 256], [96, 327.2], [247.5, 111.8], [40.7, 154.1]],
  taps: [[171.5, 277], [194.7, 277], [143.8, 294.9], [28.2, 115]],
  press: [[87, 239.3, 105, 273.3], [87, 310.3, 105, 344.3]],
};

/** InWin's mark: a dot over a running line that ends in a turned square, w mm wide, from its top left corner. */
export function inwinMark(k: CaseKit, f: Face, u: number, v: number, w: number, d: number, mat: Parameters<CaseKit['plate']>[4]) {
  const s = w / 124;
  const at = ([a, b]: Pt): Pt => [u + a * s, v + b * s];
  k.disc(f, u + 29 * s, v + 9 * s, 8.5 * s, d, d + 0.3, mat);
  const line: Pt[] = [[3, 32], [8, 28], [30, 24], [37, 28], [38, 36], [35, 48], [40, 46], [50, 33], [58, 30], [64, 34], [66, 42], [72, 40], [78, 26], [95, 6], [104, 4], [122, 22], [123, 32], [101, 58], [92, 60], [80, 50], [73, 46], [62, 56], [54, 56], [50, 49], [38, 60], [28, 60], [22, 52], [22, 42], [8, 41], [2, 38]];
  k.plate(f, line.map(at), d, d + 0.3, mat);
}

export const A5: CaseStyle = {
  front1: FRONT - 2,
  trayEnd: 262,
  back: {
    slots: 7,
    slotW: 106,
    outline: [[R, CAP], [215 - R, CAP], [215 - R, FLOOR], [R, FLOOR]],
    vent: { k: 'hex', p: 11, open: 0.78 },
    ventPts: [[100, 84], [186, 84], [198, 96], [198, 190], [186, 202], [100, 202], [88, 190], [88, 96]],
    ventScrews: [[90, 90], [196, 90], [90, 196], [196, 196]],
    covers: { k: 'round', p: 5.6, open: 0.36 },
  },
  tray: {},
  shroud: { top: [], side: [] },
  front(k) {
    const { W, D, m } = k;
    // One folded sheet: a flat front between two round corners.
    const arc = (cx: number, cz: number, a: number, b: number): Pt[] => Array.from({ length: 9 }, (_, i): Pt => { const t = ((a + ((b - a) * i) / 8) * Math.PI) / 180; return [cx + R * Math.cos(t), cz + R * Math.sin(t)]; });
    const rows = (l: Pt[], y0: number, y1: number): P3[][] => [y0, y1].map((y) => l.map(([x, z]): P3 => [x, y, z]));
    k.skin(rows([[FRONT - 14.5, W], ...arc(FRONT - R, W - R, 90, 0), ...arc(FRONT - R, R, 0, -90), [FRONT - 14.5, 0]], CAP, FLOOR), m.shell);
    // The back's own two corners.
    k.skin(rows([[R + 1, 0], ...arc(R, R, -90, -180)], CAP, FLOOR), m.shell);
    k.skin(rows([...arc(R, W - R, 180, 90), [R + 1, W]], CAP, FLOOR), m.shell);
    k.plate('front', [2, CAP + 1, W - 2, FLOOR - 1], FRONT - 6 - D, FRONT - 4.5 - D, m.dark);
    inwinMark(k, 'front', 87, 44, 36, FRONT - D, k.paint('#d9dbde', { metalness: 0.85, roughness: 0.3 }));
  },
  top(k) {
    const { W, m } = k;
    // The roof: a black plastic cap with round corners, open from end to end under slanting slats.
    const [x0, x1, z0, z1] = [0.3, FRONT - 0.3, 0.3, W - 0.3];
    const arc = (cx: number, cz: number, a: number): Pt[] => Array.from({ length: 7 }, (_, i): Pt => { const t = ((a + 15 * i) * Math.PI) / 180; return [cx + R * Math.cos(t), cz + R * Math.sin(t)]; });
    const rim: Pt[] = [...arc(x0 + R, z0 + R, 180), ...arc(x1 - R, z0 + R, 270), ...arc(x1 - R, z1 - R, 0), ...arc(x0 + R, z1 - R, 90)];
    const open: Pt[] = [[13, 11], [226, 11], [226, 53], [373, 53], [373, W - 11], [13, W - 11]];
    k.plate('top', rim, -CAP, 0, m.dark, [{ pts: open }]);
    k.mesh('top', open, -1.6, { k: 'diag', p: 9, open: 0.58 }, [], 0, m.dark);
    for (const z of [48, 85, 122, 159]) k.box('top', [z < 50 ? 13 : 13, z, z < 50 ? 226 : 373, z + 4], -3.6, -1.8, m.dark);
    k.mesh('top', open, -4.4, { k: 'round', p: 2.2, open: 0.42 }, [], 0, m.dark);
    // The sockets on a strip of their own at the far side, and the brass-coloured bar along the front.
    const line = k.paint('#050506');
    k.plate('top', [229, 9, 379, 48], 0, 0.15, line, [{ r: [229.7, 9.7, 378.3, 47.3], rad: 0.8 }], 1.2);
    const z = 27;
    ports(k, 'top', 'u', z, [['c', 254], ['jack', 275], ['usb3', 297], ['usb3', 321]], 0.1, true);
    k.ring('top', 348, z, 8.6, 0.9, 0.3, line);
    k.disc('top', 348, z, 8.6, 0, 0.5, k.paint('#25272b', { metalness: 0.7, roughness: 0.35 }));
    k.disc('top', 367, z, 0.9, 0, 0.2, line);
    k.plate('top', [382.5, 10, 389.5, W - 10], 0, 0.3, k.paint('#c99a63', { metalness: 0.75, roughness: 0.32 }), [], 2.5);
    // The steel under it, with slots for the fans' screws.
    k.plate('top', [4, 4, 286, W - 4], -9.4, -8, m.inner, [
      { r: [34, 86, 268, 190], rad: 3 },
      ...[[30, 130], [150, 262]].flatMap(([a, b]) => [80, 196].map((v): Hole => ({ r: [a!, v - 2.2, b!, v + 2.2], rad: 2.2 }))),
    ], 1);
  },
  bottom(k) {
    const { W, H, m } = k;
    const f: Rect = [30, 78, 286, 198];
    k.plate('bottom', [2, 2, FRONT - 3, W - 2], -1.4, 0, m.shell, [{ r: f, rad: 3 }], R - 2);
    k.mesh('bottom', f, -1, { k: 'hex', p: 17, open: 0.72 }, [], 3, m.shell);
    // The dust filter slides in under it, on a frame with a tab at the front.
    k.plate('bottom', [22, 40, 372, W - 14], 0, 1.4, m.dark, [{ r: [30, 48, 364, W - 22], rad: 3 }], 3);
    k.mesh('bottom', [30, 48, 364, W - 22], 0.8, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    k.box('bottom', [FRONT - 14, 36, FRONT - 8, W - 36], 0, 4.6, m.dark);
    k.box('bottom', [FRONT - 9, W / 2 - 8, FRONT - 6.5, W / 2 + 8], 0.6, 3.6, m.dark);
    const h = H - FLOOR;
    wedgeFeet(k, { top: [13, 83], foot: [18.5, 57] }, FLOOR, h, [[2, 39, 10, 35.6]]);
    wedgeFeet(k, { top: [309, 380], foot: [337, 374.5] }, FLOOR, h, [[2, 39, 10, 35.6]]);
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // The top edge is cut away in a long notch to lift the panel by: the body shows through.
    const [p0, p1] = [12.5, 380.5];
    const notch: Pt[] = [[98, 8], [119, 20.5], [273, 20.5], [296, 8]];
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      // The frame behind the panel, with two ball catches at the top and two hooks' slots at the foot.
      k.plate(f, u(p0 - 0.5, CAP, FRONT - 14, FLOOR), -6.4, -5, m.shell, [{ r: far ? u(20, 24, 372, 362) : u(21, 24, 297, 366), rad: 2 }], 1);
      for (const a of [84, 298]) {
        k.plate(f, u(a - 11, 8, a + 11, 17), -5, -4.4, m.dark, [], 1);
        for (const e of [-4, 4]) k.box(f, u(a + e - 1.6, 9, a + e + 1.6, 16), -4.4, -2.4, m.rubber);
      }
      for (const [a, b] of [[20, 19], [372, 19], [20, 368], [372, 368]] as Pt[]) (k.disc(f, x(a), b, 2.7, -5, -4.4, m.dark), k.disc(f, x(a), b, 1.2, -4.4, -4.3, m.metal));
      k.plate(f, u(p0, FLOOR - 9.5, p1 + 4, FLOOR), -1.4, 0, m.shell);
      if (!far && o.open) continue;
      const outline: Pt[] = [[p0 + 0.6, 8], ...notch, [p1 - 0.6, 8], [p1 - 0.6, FLOOR - 10.4], [p0 + 0.6, FLOOR - 10.4]];
      if (far) k.plate(f, outline.map(([a, b]): Pt => [x(a), b]), -1.2, 0, m.shell);
      else {
        glassPanel(k, 'side', [p0 + 0.6, 20.6, p1 - 0.6, FLOOR - 10.4], -4, 0, [2.5, 8.5, 2.5, 27], 1);
        // Beside the notch the glass runs on up to the roof, printed black.
        for (const q of [[[p0 + 0.6, 8], notch[0], notch[1], [p0 + 0.6, 20.5]], [notch[3], [p1 - 0.6, 8], [p1 - 0.6, 20.5], notch[2]]] as Pt[][]) k.plate('side', q, -4, 0, m.dark);
      }
      k.plate(f, ([[97, CAP], [97, 8], [118, 21.5], [274, 21.5], [297, 8], [297, CAP]] as Pt[]).map(([a, b]): Pt => [x(a), b]), -4.6, -4.2, m.shell);
      // The strip over the panel.
      k.plate(f, u(p0, CAP, p1 + 4, 7.8), -1.4, 0, m.shell);
    }
  },
  inside(k, L) {
    const { W, H, m } = k;
    // The wall in front of the power supply, beside the glass: long slots for the holder's screws.
    const x = 299;
    k.plate('side', [x, 24, 372, FLOOR - 2], -14.4, -13, m.inner, [
      ...[[158, 213], [240, 291], [294, 345]].map(([a, b]): Hole => ({ r: [x + 6.5, a!, x + 10.5, b!], rad: 2 })),
      { c: [x + 8.5, 219], rad: 2.4 },
      { c: [x + 8.5, 235.5], rad: 1.8 },
      { r: [364, 66, 366, 86], rad: 1 },
      { r: [364, 304, 366, 324], rad: 1 },
    ]);
    k.disc('side', x + 8.5, 219, 3, -13, -12, m.metal);
    const etch = k.shade(-0.25);
    k.text('side', 'PSU', 328, 170, 5.4, -12.9, { color: etch, weight: 500 });
    k.text('side', 'VGA', 328, 265, 5.4, -12.9, { color: etch, weight: 500 });
    // The tray's front edge, folded towards the far side.
    k.box('tray', [260.4, 36, 262, FLOOR - 4], -14, 0, m.inner);
    // Behind the tray: a plate over the processor's opening, and two for the drives.
    const plate = (r: Rect, holes: Hole[] = []) => k.plate('tray', r, -7, -5.6, m.dark, holes, 2);
    plate([44, 102.9, 206, 207.2], [{ r: [166.3, 130.5, 195.2, 179.7], rad: 1 }, ...[107, 202.9].flatMap((y) => [90.2, 122.6, 167.4].map((a): Hole => ({ c: [a, y], rad: 2 }))), ...[123.8, 186.3].flatMap((y) => [79, 156.3].map((a): Hole => ({ c: [a, y], rad: 2 })))]);
    k.plate('tray', [[33, 142.3], [44, 128.3], [44, 182.3], [33, 168.3]], -7, -5.6, m.dark);
    thumb(k, 'tray', 38.4, 155.3, -5);
    const line = k.paint('#3a3c40');
    for (const y of [221.9, 293.9]) {
      plate([104, y, 206.5, y + 70.2], [[114, 4], [114, 66], [191.7, 4], [191.7, 66]].map(([a, b]): Hole => ({ c: [a!, y + b!], rad: 1.8 })));
      k.plate('tray', [[89, y + 27], [104, y + 14], [104, y + 56], [89, y + 44]], -7, -5.6, m.dark);
      thumb(k, 'tray', 94.2, y + 35.8, -5);
      k.plate('tray', [122, y + 15.5, 183, y + 53.5], -7.2, -7, line, [{ r: [122.7, y + 16.2, 182.3, y + 52.8], rad: 0.4 }], 0.8);
      for (const a of [114, 191.7]) k.disc('tray', a, y + 35.3, 2.8, -7.2, -7, m.rubber);
    }
    // The board behind the sockets, up in the corner.
    k.box('far', [k.D - 340, 26, k.D - 230, 34], -26, -24.4, k.paint('#10131a'));
    for (const [a, b] of [[318, 14], [298, 14], [255, 14]] as Pt[]) k.box('far', [k.D - a - b / 2, 27, k.D - a + b / 2, 33], -24.4, -19, m.dark);
    // On the back: the mains socket, the cover over the slots' screws and its lock, and screws.
    k.plate('back', [[21, 30], [32, 18], [59, 18], [70, 30], [59, 40], [32, 40]], 0, 3, m.dark, [], 3);
    k.plate('back', [33, 20, 58, 38], 3, 3.4, m.rubber, [], 3);
    for (const [u, v] of [[39, 31], [52, 31], [45.5, 27]] as Pt[]) k.box('back', [u - 0.8, v - 2.6, u + 0.8, v + 2.6], 3.4, 4, m.metal);
    for (const u of [25, 66]) (k.disc('back', u, 30, 2.4, 3, 3.8, m.dark), k.disc('back', u, 30, 1.1, 3.8, 3.9, m.metal));
    k.box('back', [146.5, 214, 150, 372], 0.2, 5.5, m.shell);
    k.box('back', [79.6, 66, 82.6, 221], 0, 2.4, m.shell);
    const edge = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, edge, [{ r: [p + 0.7, q + 0.7, s - 0.7, t - 0.7], rad: Math.max(0.4, rad - 0.7) }], rad);
    frame([150.5, 215, 176, 372], 3);
    frame([170, 281, 187, 304], 2);
    for (const u of [156, 166]) k.plate('back', [u - 1, 232, u + 1, 354], 0, 0.6, m.shell, [], 1);
    thumb(k, 'back', 178.5, 294, 2);
    for (const y of [57, 203, 349]) (k.disc('back', 21.5, y, 2.6, 0, 0.7, m.shell), k.disc('back', 21.5, y, 1.1, 0.7, 0.8, m.dark));
    void L;
    void H;
    void W;
  },
};
