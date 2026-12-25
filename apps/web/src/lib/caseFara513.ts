/**
 * SilverStone's FARA 513: a plain ATX tower with a 5.25-inch bay over a mesh front, solid panels on both sides. Read off
 * SilverStone's own straight-on pictures of the front and the open main side, and a smaller one of the open far side;
 * the motherboard's screws set the scale inside. No picture shows its back, roof or floor closely: those are guesses,
 * drawn like the FARA 511Z's. Sources in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { snowflake } from './caseFara514x';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const FLOOR = 438.3;
/** The steel ends here, and the plastic front starts. */
const STEEL = 394.5;

export const FARA_513_TRAY: TrayDetails = {
  cuts: [
    { r: [40.4, 48, 200.4, 176.2], rad: 6 },
    { r: [60.4, 17.2, 116, 36.7], rad: 3 },
    { r: [188.1, 17.2, 243.7, 36.7], rad: 3 },
    // Two pairs of tall openings beside the board, and two by the drives.
    ...[77, 222].flatMap((y) => [212, 279.3].map((x) => ({ r: [x, y, x + 23, y + 64.8] as Rect, rad: 5 }))),
    { r: [326.5, 28, 386.8, 61.4], rad: 4 },
    { r: [327.6, 196.3, 386.8, 240], rad: 4 },
    { r: [324, 80, 353.3, 84.6], rad: 2.2 },
  ],
  tiesU: ([[37.8, 26.9], [149.5, 26.9], [261.7, 26.9], [103.7, 325.5]] as Pt[]).map(([x, y]) => [x, y, 18]),
  tiesV: [[28.5, 64, 18], [26, 178.3, 18], ...[55.8, 178.3, 303.3].flatMap((y) => [222.6, 290.5].map((x): [number, number, number] => [x, y, 18]))],
  screws: [[257.1, 158.2], [257.1, 198.3], [77.9, 333.2], [177.8, 333.2], [298.2, 333.2], ...[107.8, 184.4, 249.8, 326.5].flatMap((y): Pt[] => [[322.9, y], [384.7, y]]), [347.1, 264.2], [347.1, 311.6]],
  wells: [[62, 196.3], [145.4, 196.3]],
  taps: [[243.7, 39.8], [290.5, 26.4], [290.5, 325.5]],
  holes: Array.from({ length: 11 }, (_, i): [number, number, number] => [324 + i * 5.6, 70.7, 1.7]),
  press: [[44.5, 303.3, 81, 313.6], [126.8, 303.3, 163.9, 313.6], [321.4, 116.5, 390, 176.2], [321.4, 258, 390, 318.3], [321.4, 22.8, 390, 89.7]],
};

const HEX: Pattern = { k: 'hex', p: 7.2, open: 0.68 };
const MESH: Pattern = { k: 'round', p: 3.6, open: 0.5 };

export const FARA_513: CaseStyle = {
  front1: STEEL,
  trayEnd: 392.5,
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [[91, 55], [175, 55], [175, 93], [186, 93], [186, 156], [175, 156], [175, 165], [91, 165], [91, 156], [80, 156], [80, 93], [91, 93]],
    ventScrews: [[80.5, 47.5], [185.5, 47.5], [80.5, 152.5], [185.5, 152.5]],
    covers: { k: 'slot', p: 6, open: 0.4 },
    areas: [{ r: [28, 14, 176, 27], p: HEX, rad: 1 }],
  },
  tray: {},
  shroud: {
    top: [
      { r: [196, 24, 232, 29], rad: 2 },
      { r: [60, 24, 110, 29], rad: 2 },
      { r: [314, 24, 353, 90], rad: 3 },
    ],
    side: [],
  },
  front(k) {
    const { W, D, m } = k;
    // The steel front, open for the fans below and the 5.25-inch bay above.
    const slots: Hole[] = [36, 47, W - 47, W - 36].flatMap((u) => Array.from({ length: 3 }, (_, i): Hole => ({ r: [u - 2.2, 98 + i * 100, u + 2.2, 180 + i * 100], rad: 2.2 })));
    k.plate('front', [3, 6, W - 3, FLOOR - 4], STEEL - 1.5 - D, STEEL - D, m.shell, [{ r: [54, 92, W - 54, 400], rad: 8 }, { r: [25, 44, W - 25, 87], rad: 1 }, ...slots], 1);
    k.plate('front', [0.4, 0.6, W - 0.4, FLOOR], STEEL + 0.6 - D, STEEL + 2 - D, m.dark, [{ r: [20, 98, W - 20, 420], rad: 4 }], 2);
    for (const f of ['side', 'far'] as const) k.plate(f, f === 'side' ? [STEEL + 0.5, 0.8, 408, FLOOR - 0.5] : [D - 408, 0.8, D - STEEL - 0.5, FLOOR - 0.5], -1.5, 0, m.shell, [], 1);
    // An upper block with the ports and the bay, and a lower one round the mesh, both slanting back to the sides.
    const at = (w: number, y: number, x: number): [number, number, number] => [x, y, W - w];
    const [in0, up, low, back] = [22, 429, 434.5, 407.5];
    const both = (draw: (w: (a: number) => number, turn: boolean) => void) => (draw((a) => a, false), draw((a) => W - a, true));
    const quad = (turn: boolean, [a, b, c, e]: [number, number, number][], mt = m.shell) => k.skin(turn ? [[b!, a!], [e!, c!]] : [[a!, b!], [c!, e!]], mt);
    both((w, t) => {
      quad(t, [at(w(0), 1.5, back), at(w(in0), 17, up), at(w(0), 74, back), at(w(in0), 89, up)]);
      quad(t, [at(w(0), 74, back), at(w(in0), 89, up), at(w(0), 78, back), at(w(in0), 95, low)], m.dark);
      quad(t, [at(w(0), 78, back), at(w(in0), 95, low), at(w(0), 433, back), at(w(in0), 420, low)]);
      // The plain panel set in each slanted side, in a dark line.
      const mid = (q: number, y: number, e: number) => at(w(in0 * q), y, back + (low - back) * q + e);
      quad(t, [mid(0.12, 86, 0.3), mid(0.93, 101, 0.3), mid(0.12, 427, 0.3), mid(0.93, 415, 0.3)], m.dark);
      quad(t, [mid(0.17, 89.5, 0.6), mid(0.86, 102.5, 0.6), mid(0.17, 424, 0.6), mid(0.86, 413.5, 0.6)]);
      quad(t, [at(w(0), 433, back), at(w(in0), 420, low), at(w(0), FLOOR, back), at(w(in0), FLOOR, back + 2)]);
    });
    k.skin([[at(0, 0.8, back - 4), at(W, 0.8, back - 4)], [at(0, 1.5, back), at(W, 1.5, back)]], m.shell);
    k.skin([[at(0, 1.5, back), at(W, 1.5, back)], [at(in0, 17, up), at(W - in0, 17, up)]], m.shell);
    k.skin([[at(in0, 89, up), at(W - in0, 89, up)], [at(in0, 95, low), at(W - in0, 95, low)]], m.dark);
    k.skin([[at(in0, 420, low), at(W - in0, 420, low)], [at(in0, FLOOR, back + 2), at(W - in0, FLOOR, back + 2)]], m.shell);
    k.plate('front', [in0, 17, W - in0, 89], up - D - 2, up - D, m.shell);
    const line = k.paint(k.shade(-0.35));
    const bay: Rect = [25, 44.5, 179, 88];
    k.plate('front', bay, up - D, up - D + 0.2, line, [{ r: [bay[0] + 0.8, bay[1] + 0.8, bay[2] - 0.8, bay[3] - 0.8], rad: 0.4 }], 0.6);
    const [d, y] = [up - D, 26.5];
    ports(k, 'front', 'u', y, [['jack', 30.5], ['usb', 53], ['usb3', 79.7], ['usb3', 106.7]], d);
    k.plate('front', [128.2, y - 2.6, 133.4, y + 2.6], d, d + 0.2, m.lamp, [], 0.5);
    for (const [u, h] of [[148.2, 4.6], [168.9, 7.8]] as Pt[]) (k.plate('front', [u - h, y - h, u + h, y + h], d, d + 0.2, line, [], 0.8), k.plate('front', [u - h + 0.7, y - h + 0.7, u + h - 0.7, y + h - 0.7], d + 0.2, d + 0.5, m.shell, [], 0.5));
    const mesh: Rect = [24.5, 101.5, 179.5, 417.5];
    k.plate('front', [in0, 95, W - in0, 420], low - D - 2, low - D, m.shell, [{ r: mesh, rad: 1 }]);
    k.mesh('front', mesh, low - D - 1, MESH);
    k.mesh('front', mesh, low - D - 5, { k: 'square', p: 1.5, open: 0.62 }, [], 0, m.dark);
    snowflake(k, 'front', W / 2, 377.5, 25, low - D - 0.6, k.shade(0.55));
    // From below, a grip to pull the front off by.
    k.plate('bottom', [[STEEL + 0.6, 0.5], [back, 0.5], [back + 4, 20], [back + 4, W - 20], [back, W - 0.5], [STEEL + 0.6, W - 0.5]], -0.5, 1, m.shell, [{ r: [STEEL + 1, 60, back + 1, 143], rad: 2 }]);
    k.box('bottom', [back, 61, back + 3, 142], 1, 4, m.shell);
  },
  top(k) {
    const { W, m } = k;
    const cover: Rect = [24, 22, 318, 182];
    k.plate('top', [0, 0.4, STEEL + 9, W - 0.4], -1.4, 0, m.shell, [{ r: cover, rad: 5 }], 1);
    k.box('back', [1, 0.8, W - 1, 12], -1.4, 0.2, m.shell);
    k.plate('top', cover, -1.8, -0.4, m.dark, [{ r: [30, 28, 312, 176], rad: 3 }], 4);
    k.mesh('top', [30, 28, 312, 176], -1, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    k.plate('top', [3, 4, 388, W - 4], -6.4, -5, m.shell, [{ r: [38, 34, 300, 170] }], 1);
    k.mesh('top', [38, 34, 300, 170], -5.6, { k: 'hex', p: 9, open: 0.6 }, [], 0, m.shell);
  },
  bottom(k) {
    const { W, H, m } = k;
    const f: Rect = [30, 34, 176, 164];
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.mesh('bottom', f, -1, { k: 'slot', p: 7, open: 0.5 }, [], 3, m.shell);
    const q: Rect = [24, 28, 182, 170];
    k.plate('bottom', q, 0, 1, m.dark, [{ r: [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], rad: 3 }], 4);
    k.mesh('bottom', [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], 0.6, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    const h = H - FLOOR;
    for (const x of [27, 371]) for (const u of [21.5, W - 21.5]) {
      k.disc('bottom', x, u, 18, 0, h - 4, m.dark, 18.8);
      k.ring('bottom', x, u, 11.6, 7, h - 0.01, m.rubber);
      k.disc('bottom', x, u, 3, h - 4, h - 3, m.metal);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const slots = [[39, 59], [168, 187], [298, 316]].flatMap(([a, b]) => [[4, 7], [431, 434]].map(([p, q]): Hole => ({ r: u(a!, p!, b!, q!), rad: 1 })));
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR), -5.4, -4, m.shell, [{ r: u(15, 13, 381, 425), rad: 2 }, ...slots], 1);
      // Folded tabs in the four corners, each with a screw and a hole.
      for (const a of [10, 383]) for (const [y, e] of [[11, 11], [427, -10]] as Pt[]) (k.disc(f, x(a), y, 3.2, -4, -3, m.dark, 2.7), k.disc(f, x(a), y, 1.3, -3, -2.9, m.metal), k.disc(f, x(a + (a < 100 ? 3 : -3)), y + e, 2, -4, -3.8, m.rubber));
      for (const a of [71, 215, 356, 368]) (k.disc(f, x(a), 6, 3.2, -4, -3, m.dark, 2.7), k.disc(f, x(a), 6, 1.3, -3, -2.9, m.metal));
      if (!far && o.open) continue;
      k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside a front radiator, as a strip along the glass.
    k.plate('side', [354, 337.8, 391, FLOOR - 3], -6.5, -5, m.shell);
    k.plate('top', [354, 176, 391, W - 5], -339.3, -337.8, m.shell);
    // The 5.25-inch bay's two side plates and floor, with rows of screw holes.
    for (const z of [24, 178.4]) k.plate('side', [362, 30, 392, 89], z - W, z - W + 1.2, m.shell, [{ r: [368, 41, 388, 49], rad: 1 }, ...[366, 371.5, 377, 382.5, 388].flatMap((x): Hole[] => [{ c: [x, 66], rad: 1.7 }]), { r: [368, 77, 388, 81], rad: 1.5 }], 1);
    k.plate('top', [362, 25, 392, 178], -31.4, -30, m.shell);
    // The tray's step beside the drives.
    k.box('tray', [313.4, 22, 315.2, 335], 0, 3, m.shell);
    // Behind the tray: two plates for small drives, each on a tab and a thumbscrew.
    for (const a of [20, 103.5]) {
      const r: Rect = [a, 203, a + 80, 303];
      k.plate('tray', r, -7, -5.6, m.shell, [], 3);
      k.plate('tray', [a + 26, 192, a + 58, 206], -7, -5.6, m.shell, [], 4);
      thumb(k, 'tray', a + 42, 196.3, -5);
      const line = k.paint(k.shade(-0.3));
      k.plate('tray', [a + 5, 208, a + 75, 298], -7.3, -7, line, [{ r: [a + 5.8, 208.8, a + 74.2, 297.2], rad: 3 }], 3.6);
      for (const x of [a + 8, a + 72]) for (const y of [211, 288]) k.disc('tray', x, y, 1.6, -7.5, -7.3, m.dark);
    }
    // The drive cage in front of the power supply.
    const [c0, y0, c1, y1] = [223, 344, 336, 433];
    for (const x of [c0, c1 - 1.4]) k.plate('back', [6, y0, 154, y1], -x - 1.4, -x, m.shell, [{ r: [24, y0 + 12, 136, y0 + 36], rad: 3 }, { r: [24, y0 + 52, 136, y1 - 12], rad: 3 }], 2);
    k.plate('top', [c0, 6, c1, 154], -y0 - 1.4, -y0, m.shell, [{ r: [c0 + 14, 24, c1 - 14, 136], rad: 3 }], 2);
    for (const y of [y0 + 42, y1 - 4]) k.box('top', [c0 + 3, 8, c1 - 3, 150], -y, -y + 4, m.dark);
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // On the back: the folded cover over the slots' screws, pressed outlines and screws.
    k.plate('back', [124, 183, 146, 324], 0.2, 5, m.shell, [], 1.5);
    const line = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.8, q + 0.8, s - 0.8, t - 0.8], rad: Math.max(0.4, rad - 0.8) }], rad);
    frame([26, 345, 180, 433], 3);
    for (const y of [195, 215.3, 235.6, 256, 276.3, 296.6, 317]) (k.disc('back', 118, y, 2.6, 0.2, 1.2, m.dark), k.disc('back', 118, y, 1.2, 1.2, 1.3, m.metal));
    for (const [u, y] of [[50, 5], [150, 5], [18, 100], [18, 185], [40, 342], [170, 342], [50, 435], [150, 435]] as Pt[]) (k.disc('back', u, y, 2.7, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const u of [8, W - 8]) for (const y of [42, 400]) thumb(k, 'back', u, y, 5);
  },
};
