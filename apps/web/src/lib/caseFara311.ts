/**
 * SilverStone's FARA 311: a small micro ATX tower with the power supply at the top, a 5.25-inch bay and a mesh front.
 * Read off SilverStone's own straight-on pictures of the front, back and side, and a smaller one of the open main side;
 * the motherboard's screws set the scale inside. No picture shows its floor: that is a guess. Sources in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { snowflake } from './caseFara514x';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const FLOOR = 350;
/** The steel ends here, and the plastic front starts. */
const STEEL = 374;

export const FARA_311_TRAY: TrayDetails = {
  cuts: [
    { r: [45.6, 127.6, 184.6, 239.7], rad: 3 },
    { r: [203.4, 127.6, 219.4, 197.7], rad: 3 },
    { r: [203.4, 228.2, 219.4, 300.1], rad: 3 },
    // Open from the board's edge to the front, and into the upper section.
    { r: [254.7, 85, 361.9, 228.2], rad: 1 },
    { r: [156.7, 25.2, 218.3, 63], rad: 4 },
    { r: [59.2, 66.6, 131.6, 82.7], rad: 3 },
    { r: [32.5, 84.5, 51.3, 95.4], rad: 1 },
    { r: [344.2, 248.3, 363.6, 282.8], rad: 3 },
  ],
  tiesU: [[210.9, 104.6, 11]],
  tiesV: ([[194.3, 147.1], [194.3, 235.5], [239.4, 132.2], [239.4, 162.1], [239.4, 212.7], [335, 255.2], [335, 304.7]] as Pt[]).map(([x, y]) => [x, y, 11]),
  wells: [[279.3, 242], [324, 240.5], [279.3, 320.2], [342, 320.2], [240, 73.5]],
  press: [[31.3, 113.2, 234.8, 251.5], [189, 223.5, 234.8, 314.4], [31.3, 263.3, 163, 315], [14, 25.2, 129.9, 62]],
};

const HOLES: Pattern = { k: 'round', p: 7.2, open: 0.62 };
const MESH: Pattern = { k: 'round', p: 4.4, open: 0.5 };

export const FARA_311: CaseStyle = {
  front1: STEEL,
  trayEnd: 366,
  back: {
    slots: 4,
    slotW: 104,
    vent: HOLES,
    ventPts: [[64, 118.5], [171.5, 118.5], [171.5, 229.6], [64, 229.6]],
    ventScrews: [[65.2, 121.9], [170.7, 121.9], [65.2, 226.9], [170.7, 226.9]],
    covers: null,
  },
  tray: {},
  shroud: { top: [], side: [] },
  front(k) {
    const { W, D, m } = k;
    // The steel front: two round openings for the fans, and one for the bay.
    const slots: Hole[] = [34, 44, W - 44, W - 34].flatMap((u) => Array.from({ length: 3 }, (_, i): Hole => ({ r: [u - 2.2, 68 + i * 90, u + 2.2, 144 + i * 90], rad: 2.2 })));
    k.plate('front', [3, 6, W - 3, FLOOR - 4], STEEL - 1.5 - D, STEEL - D, m.shell, [{ r: [17, 11, W - 17, 55], rad: 1 }, { r: [50, 64, W - 50, 340], rad: 8 }, ...slots], 1);
    // The plastic front: straight sides, slanted from 384 to 410 mm, and a bevel round the face.
    const at = (w: number, y: number, x: number): [number, number, number] => [x, y, W - w];
    const face = D - 0.6;
    const [t0, b0, t1, b1] = [0.4, FLOOR, 12, 338];
    for (const f of ['side', 'far'] as const) {
      const x = (a: number) => (f === 'far' ? D - a : a);
      k.plate(f, ([[STEEL + 0.5, t0], [380, t0], [399, 12], [399, 339], [380, b0], [STEEL + 0.5, b0]] as Pt[]).map(([a, y]): Pt => [x(a), y]), -1.5, 0, m.shell);
    }
    const w1 = 12.6;
    k.skin([[at(0, 12, 399), at(w1, t1, face)], [at(0, 339, 399), at(w1, b1, face)]], m.shell);
    k.skin([[at(W - w1, t1, face), at(W, 12, 399)], [at(W - w1, b1, face), at(W, 339, 399)]], m.shell);
    k.skin([[at(0, t0, 380), at(W, t0, 380)], [at(0, 12, 399), at(W, 12, 399)]], m.shell);
    k.skin([[at(0, 12, 399), at(W, 12, 399)], [at(w1, t1, face), at(W - w1, t1, face)]], m.shell);
    k.skin([[at(w1, b1, face), at(W - w1, b1, face)], [at(0, 339, 399), at(W, 339, 399)]], m.shell);
    k.skin([[at(0, 339, 399), at(W, 339, 399)], [at(0, b0, 380), at(W, b0, 380)]], m.shell);
    // The bay's cover lies back in a dark frame; under it the mesh, bevelled to the face.
    const bay: Rect = [w1 + 1, 12.5, W - 9, 54.5];
    const mesh: Rect = [30.5, 66.5, 157, 336.5];
    const d = face - D;
    k.plate('front', [w1, t1, W - w1, b1], d - 1.5, d, m.shell, [{ r: [bay[0], bay[1], W - w1 - 1, bay[3]], rad: 0.5 }, { r: mesh, rad: 0.5 }]);
    k.plate('front', [w1, t1, W - w1, 58], d - 6, d - 5, m.shell);
    const line = k.paint(k.shade(-0.4));
    k.plate('front', [bay[0], bay[1], W - w1 - 1, bay[3]], d - 5, d - 0.2, line, [{ r: [bay[0] + 2, bay[1] + 1.6, W - w1 - 3, bay[3] - 1], rad: 0.5 }], 0.5);
    k.mesh('front', mesh, d - 1, MESH);
    k.mesh('front', mesh, d - 6, { k: 'square', p: 1.5, open: 0.62 }, [], 0, m.dark);
    const groove = (a: Pt, b: Pt) => {
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [x, y] = [((a[1] - b[1]) / n) * 0.4, ((b[0] - a[0]) / n) * 0.4];
      k.plate('front', [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]], d, d + 0.15, line);
    };
    groove([w1 + 2, 56.5], [mesh[0], mesh[1]]);
    groove([W - w1 - 2, 56.5], [mesh[2], mesh[1]]);
    groove([w1 + 0.6, b1 - 0.8], [mesh[0], mesh[3]]);
    groove([W - w1 - 0.6, b1 - 0.8], [mesh[2], mesh[3]]);
    // The buttons, light and sockets stand in a column beside the mesh.
    const u = 163.8;
    for (const [y, a, b] of [[90.5, 4.9, 9.2], [118, 4.1, 5.6]] as [number, number, number][]) (k.plate('front', [u - a, y - b, u + a, y + b], d, d + 0.2, line, [], 0.6), k.plate('front', [u - a + 0.7, y - b + 0.7, u + a - 0.7, y + b - 0.7], d + 0.2, d + 0.6, m.shell, [], 0.4));
    k.disc('front', u, 138, 1.4, d, d + 0.3, m.lamp);
    const well: Pt[] = [[157.8, 152], [169.8, 148], [169.8, 246], [157.8, 238]];
    k.plate('front', well, d, d + 0.15, line, [{ pts: [[158.4, 152.6], [169.2, 149], [169.2, 244.8], [158.4, 237.4]] }]);
    ports(k, 'front', 'v', u, [['jack', 160.4], ['usb', 177.4], ['usb3', 201.2], ['usb3', 224]], d + 0.1);
    snowflake(k, 'front', 93.5, 307.5, 23, d - 0.6, k.shade(0.45));
  },
  top(k) {
    const { W, m } = k;
    // One plain sheet, folded down over both edges.
    k.plate('top', [0, 0.4, STEEL + 6, W - 0.4], -1.4, 0, m.shell, [], 1);
    k.box('back', [0.6, 0.8, W - 0.6, 5.5], -1.4, 0.2, m.shell);
  },
  bottom(k) {
    const { W, H, m } = k;
    const keys: Hole[] = [140, 184, 240].flatMap((x) => [44, 138].map((z): Hole => ({ r: [x - 6, z - 1.8, x + 6, z + 1.8], rad: 1.8 })));
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [...keys, { r: [STEEL - 40, 40, STEEL - 14, 143], rad: 2 }], 1);
    k.plate('bottom', [STEEL, 0.5, 381, W - 0.5], -0.8, 0, m.shell, [{ r: [STEEL + 0.6, 45, 380, 138], rad: 2 }]);
    const h = H - FLOOR;
    for (const x of [44, 326]) for (const u of [35.5, W - 35.5]) {
      k.disc('bottom', x, u, 17, 0, h - 3, m.dark, 18.6);
      k.ring('bottom', x, u, 11, 5.8, h - 0.01, m.rubber);
      k.disc('bottom', x, u, 3, h - 3, h - 2, m.metal);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      // The frame, with the short slots the panel's hooks slide into along all four sides.
      const hooks: Hole[] = [
        ...[15, 342].flatMap((y) => [26, 56, 78, 101, 123, 163, 186, 209, 231, 293, 315, 338].map((a): Hole => ({ r: u(a - 5, y - 2, a + 6, y + 2), rad: 1 }))),
        ...[[7, [122, 145, 168, 191, 214, 237]], [369, [66, 93, 120, 147, 174, 201, 228, 255, 282, 309]]].flatMap(([a, l]) => (l as number[]).map((y): Hole => ({ r: u((a as number) - 2, y - 6, (a as number) + 2, y + 6), rad: 1 }))),
      ];
      k.plate(f, u(1, 5.8, STEEL - 1, FLOOR), -5.4, -4, m.shell, [{ r: u(13, 25, 363, 333), rad: 2 }, ...hooks], 1);
      for (const [a, b] of [[12.5, 15.5], [264, 15.5], [363, 15.5], [12.5, 342.5], [363, 342.5]] as Pt[]) (k.disc(f, x(a), b, 3.4, -4, -3, m.dark, 2.8), k.disc(f, x(a), b, 1.3, -3, -2.9, m.metal));
      if (!far && o.open) continue;
      k.plate(f, u(0.5, 6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      k.plate(f, u(0, 0.4, STEEL + 5, 5.6), -1.2, 0, m.shell);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The ledge the power supply rests on, under it.
    k.plate('top', [4, 20, 60, 164], -97, -95.8, m.shell, [{ r: [12, 30, 52, 154], rad: 2 }], 1);
    // The tray's edges: the upper section over the board, and the step in front of it.
    k.box('tray', [8, 83.5, 252, 84.7], 0, 3, m.shell);
    k.box('tray', [252.4, 85.5, 253.8, 338], 0, 3, m.shell);
    // The 5.25-inch bay: two side plates with slots, joined by its floor.
    for (const z of [18, 163.6]) k.plate('side', [239, 13, 372, 57], z - W, z - W + 1.2, m.shell, [
      ...[[252, 287], [334, 368]].flatMap(([a, b]) => [36, 49].map((y): Hole => ({ r: [a!, y - 1.5, b!, y + 1.5], rad: 1.5 }))),
      { c: [248, 52], rad: 1.6 },
      { c: [282, 52], rad: 1.6 },
    ], 1);
    k.plate('top', [239, 19, 372, 164], -57, -55.8, m.shell, [{ r: [262, 40, 350, 144], rad: 3 }], 1);
    // The caddy for one 3.5-inch drive hangs under it.
    for (const z of [34, 137]) k.plate('side', [246, 62, 328, 93], z - W, z - W + 1.2, m.shell, [{ r: [254, 69, 320, 80], rad: 5 }, ...[253, 295, 312].map((x): Hole => ({ c: [x, 89], rad: 1.6 }))], 2);
    k.plate('top', [246, 35, 328, 138], -94, -92.8, m.shell, [{ r: [260, 52, 314, 121], rad: 3 }], 2);
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // On the back: the power supply's plate, pressed outlines, the cover beside the slots, screws and grips.
    const line = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.8, q + 0.8, s - 0.8, t - 0.8], rad: Math.max(0.4, rad - 0.8) }], rad);
    frame([14, 7, 176, 94], 3);
    frame([72, 100, 170, 111], 4);
    frame([132, 243, 169, 344], 4);
    frame([66, 241, 134, 257], 6);
    k.ring('back', 117.8, 174.4, 50.6, 0.9, 0.2, line);
    for (const [u, y] of [[12, 4.5], [170, 4.5], [17, 346.5], [90, 346.5], [164, 346.5], [59.3, 104.5], [100, 255.6], [126, 266], [61.5, 235], [125.6, 337]] as Pt[]) (k.disc('back', u, y, 2.6, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const u of [4.5, W - 4.5]) for (const y of [58, 305]) thumb(k, 'back', u, y, 6);
    for (const u of [5.5, W - 5.5]) k.plate('back', [u - 3.5, 135, u + 3.5, 229], 0, 4, m.shell, [], 3);
  },
};
