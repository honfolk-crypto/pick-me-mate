/**
 * be quiet!'s Light Base 500 and 500 LX: glass on the front and the main side over a plain black base, a deep recess
 * beside the front glass that the slanted side fans breathe through, and the buttons and ports up a post at the corner.
 * Read off be quiet!'s straight-on pictures of the front, the back and the open main side (the motherboard holes set the
 * scale of the tray) and its exploded view; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, FaceId, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { type CaseStyle } from './caseStyle';

type Pt = [number, number];

/** The back panel; the body's front; where the base starts; its underside; the recess, from the far side. */
const REAR = 3;
const FRONT = 429.3;
const BASE = 381.5;
const UNDER = 411;
const NICHE = [39.6, 100.4] as const;
/** The front bracket of the slanted fans, seen from outside: its corner by the glass, then the one by the tray. */
const BRACKET: [Pt, Pt] = [[391, 224], [273, 262.4]];

const HEX: Pattern = { k: 'hex', p: 8.4, open: 0.68 };
const FINE: Pattern = { k: 'round', p: 3.4, open: 0.34 };

const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);

export const LIGHT_BASE_500_TRAY: TrayDetails = {
  open: [],
  cuts: [
    { r: [31.8, 28.8, 101.7, 48.4], rad: 2 },
    { r: [151, 28.8, 220.8, 48.4], rad: 2 },
    { r: [43.7, 59.5, 165.2, 80], rad: 3 },
    { r: [174.6, 59.5, 225.5, 80], rad: 3 },
    { r: [22.4, 90.2, 201.9, 228.8], rad: 4 },
    { r: [228, 81, 250, 220], rad: 3 },
    { pts: [[228, 233], [250, 233], [250, 331], [228, 331], [228, 306.7], [174.6, 306.7], [174.6, 283.9], [228, 283.9]] },
    { r: [20.4, 283.9, 165.2, 306.7], rad: 3 },
    { r: [20.4, 345.7, 168, 369], rad: 3 },
    { r: [174.6, 345.7, 250, 369], rad: 3 },
  ],
  taps: [[15.8, 272.4], [169.7, 272.4]],
};

export const LIGHT_BASE_500: CaseStyle = {
  front1: 424,
  trayEnd: 254,
  paleFilter: 1,
  back: {
    slots: 7,
    slotW: 98,
    rotates: 1,
    vent: HEX,
    ventPts: [[183, 41.4], [267, 41.4], [267, 60], [288, 60], [288, 158], [267, 158], [267, 176.6], [183, 176.6], [183, 158], [162, 158], [162, 60], [183, 60]],
    covers: { k: 'hex', p: 5.4, open: 0.6 },
    screws: [],
    from: 2,
  },
  tray: { bottom: BASE },
  front(k, _L, o) {
    const { D, W, m } = k;
    const frit = o.white ? m.shell : m.frit;
    const back = FRONT - D;
    // The glass, printed along its top and where the steel post stands behind it.
    k.plate('front', [3, 2.4, W - NICHE[1] - 0.4, BASE - 0.4], back - 4, back, m.glass, [], 0.6);
    k.plate('front', [3, 2.4, W - NICHE[1] - 0.4, BASE - 0.4], back - 4.5, back - 4.1, frit, [{ r: [3.6, 26, 173, BASE - 1] }], 0.6);
    // The recess: its two walls, and the filter over the slanted fans at the back of it.
    const wall = (w: number, d0: number, d1: number, x: number) => k.box('side', [x, 3, FRONT, BASE], d0 - w, d1 - w, m.shell);
    wall(W - NICHE[1], 0, 1.4, 386);
    wall(W - NICHE[0], 0, 1.4, 391);
    k.box('front', [W - NICHE[1], 2.4, W - NICHE[0], 5], back - 60, back - 1, m.shell);
    const f = k.corner(...BRACKET);
    const w = Math.hypot(BRACKET[1][0] - BRACKET[0][0], BRACKET[1][1] - BRACKET[0][1]);
    k.plate(f, [-6, 5, w, BASE], 0, 1.4, m.shell, [{ r: [4, 12, w - 4, 376], rad: 2 }], 1);
    k.plate(k.corner([387, W - NICHE[1]], BRACKET[0]), [0, 3, Math.hypot(4, BRACKET[0][1] - W + NICHE[1]), BASE], 0, 1.4, m.shell);
    k.mesh(f, [4, 12, w - 4, 376], 0.7, { k: 'round', p: 3, open: 0.4 }, [], 2, o.white ? m.shell : m.dark);
    // The post with the light, the buttons and the ports.
    k.box('front', [W - NICHE[0], 2.4, W - 2.6, BASE], back - 38, back, m.shell);
    const u = 281;
    const ink = k.paint(k.shade(o.white ? -0.45 : 1.2));
    for (let i = 0; i < 4; i++) k.box('front', [u - 1.7, 103.9, u + 1.7, 104.2], back, back + 0.1, ink);
    k.box('front', [u - 0.2, 102.3, u + 0.2, 105.7], back, back + 0.1, ink);
    k.disc('front', u, 115, 3, back, back + 0.7, m.metal);
    ports(k, 'front', 'v', u, [['c', 138.5], ['usb', 165], ['usb', 220.6], ['jack', 241.6]], back);
    line(k, 'front', box([u - 10, 182.5, u + 10, 203]), back, 0.4);
    k.box('front', [u - 9.4, 183.1, u + 9.4, 202.4], back, back + 0.6, m.shell);
    k.box('front', [u - 1.4, 186.5, u + 1.4, 199], back + 0.6, back + 0.8, o.light());
    k.ring('front', u, 262, 3, 0.4, back + 0.2, m.metal);
    k.disc('front', u, 262, 2.8, back, back + 0.5, m.shell);
    k.ring('front', u, 272.4, 1.6, 0.25, back + 0.1, ink);
    // The base runs right round, a little proud of the glass.
    k.box('front', [0, BASE, W, UNDER], -4, 0, m.shell);
    k.text('front', 'be quiet!', 27, 396.5, 7, 0.1, { weight: 800, spacing: -0.02, color: k.shade(o.white ? -0.45 : 1.4) });
  },
  top(k) {
    const { W, m } = k;
    // A flat lid with a field of small holes over the fans, set nearer the glass.
    const r: Rect = [18, 108, 412, W - 18];
    k.plate('top', [1.8, 1.6, FRONT + 0.6, W - 1.8], -1.6, 0, m.shell, [{ r }], 0.8);
    k.mesh('top', r, -0.8, FINE);
    // The steel under it: three openings, and two rows of slots along each side of them.
    const holes = [0, 1, 2].map((i) => ({ r: [40 + i * 120.6, 158, 153 + i * 120.6, 252] as Rect, rad: 3 }));
    const slots = [142.9, 152.5, 257.5, 267.1].flatMap((v) => [0, 1, 2, 3].map((i) => ({ r: [34 + i * 92, v - 2.2, 120 + i * 92, v + 2.2] as Rect, rad: 2.1 })));
    k.plate('top', [REAR + 2, NICHE[1], FRONT - 6, W - 4], -8.6, -7.4, m.inner, [...holes, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { W, D, m } = k;
    const d = UNDER - k.floor;
    const up = BASE - k.floor;
    // The deck behind the glass, with a well the three fans sit down into, and two holes for cables by the tray.
    const well: Rect = [33, 155, 394, 288];
    k.plate('bottom', [REAR + 2, 4, FRONT - 1, W - 4], up + 0.4, up + 1.6, m.inner, [{ r: well, rad: 2 }, { r: [42, 119, 102, 131], rad: 3 }, { r: [161, 119, 221, 131], rad: 3 }]);
    for (const f of ['side', 'far'] as const) {
      const z = f === 'side' ? well[3] - W : -well[1];
      k.box(f, on(k, f, [well[0], BASE, well[2], UNDER - 1]), z, z + 1.2, m.inner);
    }
    for (const x of [well[0] - 1.2, well[2]]) k.box('bottom', [x, well[1], x + 1.2, well[3]], up, d - 1, m.inner);
    const open = [0, 1, 2].map((i) => ({ r: [40 + i * 120.4, 164, 147 + i * 120.4, 279] as Rect, rad: 6 }));
    k.plate('bottom', [2, 2, D - 2, W - 2], d - 1.6, d, m.shell, open);
    // The filter that slides out at the front, in a frame of bars, with its pull.
    const [x0, z0, x1, z1] = [28, 150, 400, 293];
    k.plate('bottom', [x0, z0, x1, z1], d, d + 2, m.dark, [{ r: [x0 + 5, z0 + 5, x1 - 5, z1 - 5], rad: 2 }], 3);
    k.mesh('bottom', [x0 + 5, z0 + 5, x1 - 5, z1 - 5], d + 0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    for (let i = 1; i < 6; i++) k.box('bottom', [x0 + 5 + (i * (x1 - x0 - 10)) / 6 - 1, z0 + 5, x0 + 5 + (i * (x1 - x0 - 10)) / 6 + 1, z1 - 5], d + 1, d + 2, m.dark);
    for (let i = 1; i < 4; i++) k.box('bottom', [x0 + 5, z0 + 5 + (i * (z1 - z0 - 10)) / 4 - 1, x1 - 5, z0 + 5 + (i * (z1 - z0 - 10)) / 4 + 1], d + 1, d + 1.9, m.dark);
    k.box('bottom', [x1, W - 151, FRONT - 1, W - 69], d, d + 6, m.shell);
    // Four feet, narrower at the floor.
    for (const [a, b, c, e] of [[20, 88, 27.7, 82.6], [344, 413, 350, 405]] as const) for (const [p, q, r, s] of [[3.5, 37.5, 9, 34], [W - 37.5, W - 3.5, W - 34, W - 9]] as const) {
      k.taper('bottom', [a, p, b, q], [c, r, e, s], d, k.H - k.floor - 1.2, m.shell);
      k.box('bottom', [c + 3, r + 2, e - 3, s - 2], k.H - k.floor - 1.2, k.H - k.floor, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    if (!o.open) glassPanel(k, 'side', [2.6, 2.4, FRONT - 0.2, BASE - 0.4], -7, -3, [24.6, 23.6, 0.5, 0.5], 0.6, o.white ? m.shell : m.frit);
    // The steel along the top of the opening and up the back, seen at the glass's edges.
    k.box('side', [REAR + 2, 4, FRONT - 5, 20], -10, -8, m.inner);
    k.box('side', [REAR + 2, 4, 24, BASE], -10, -8, m.inner);
    k.box('side', [0, BASE, D, UNDER], -4, 0, m.shell);
    k.box('far', [0, BASE, D, UNDER], -4, 0, m.shell);
    k.box('back', [0, BASE, W, UNDER], -5 + REAR, REAR, m.shell);
    // The far panel: plain at the front, small holes over the rest.
    const area = on(k, 'far', [15, 11, 345, 371]);
    k.plate('far', on(k, 'far', [2.6, 2.4, FRONT, BASE - 0.4]), -4.4, -2.6, m.shell, [{ r: area }], 0.6);
    k.mesh('far', area, -3.5, FINE);
    k.mesh('far', area, -4.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, o.white ? m.inner : m.dark);
  },
  inside(k) {
    const { m, W } = k;
    // The bracket the slanted fans are screwed to, and the wall from the tray round to it.
    for (const q of k.rails) if (q.zone === 'side' || q.zone === 'bottom') q.cut = 1;
    k.plate(k.corner([273, 262.4], [254, W - 102]), [0, 5, Math.hypot(19, 262.4 - W + 102), BASE], -1.2, 0, m.inner);
    // The board sizes, pressed into the tray.
    line(k, 'tray', box([51.6, 235, 127.7, 280.7]), 0, 0.6);
    const ink = { weight: 700, color: k.shade(0.35, m.inner) };
    k.text('tray', 'be quiet!', 89, 242.6, 9, 0.2, { ...ink, weight: 800 });
    k.text('tray', 'M/B MOUNTING INDEX', 89, 253, 4, 0.2, ink);
    ['A - ATX', 'M - MICRO ATX', 'I - MINI ITX'].forEach((s, i) => k.text('tray', s, 59 + s.length * 1.55, 262 + i * 6.8, 4, 0.2, ink));
    // The plate two drives are screwed to, behind the tray.
    k.plate('tray', [100, 126, 206, 186], -18, -16.8, m.inner, [{ pts: [[112, 134], [150, 134], [142, 146], [118, 146]] }, { pts: [[160, 134], [198, 134], [192, 146], [168, 146]] }, { pts: [[118, 166], [142, 166], [150, 178], [112, 178]] }, { pts: [[168, 166], [192, 166], [198, 178], [160, 178]] }], 2);
    // The back: the finger notch in the lid, the plate over the other power supply place, the card holder and the screws.
    k.plate('back', [[109, 5], [193, 5], [193, 9.5], [189, 13], [113, 13], [109, 9.5]], 0, 0.3, m.dark);
    k.plate('back', [11.5, 80.8, 90, 225], 0, 1, m.shell, [], 4);
    for (const y of [70.5, 241]) line(k, 'back', box([11, y - 5, 91, y + 5]), 0, 0.8);
    line(k, 'back', [[165, 201], [170, 197], [272, 197], [276, 201], [276, 370], [272, 377], [212, 377]], 0, 0.9, false);
    k.plate('back', [220, 207, 255, 363], 0, 1.2, m.shell, [], 2);
    for (const [z, y] of [[248, 224], [248, 355]] as Pt[]) thumb(k, 'back', z, y, 6);
    line(k, 'back', box([11.8, 258, 90, 399]), 0, 0.8);
    for (const [z, y] of [[27, 10.5], [101, 10.5], [202, 10.5], [276, 10.5], [52, 100.5], [46, 144], [52, 186.5], [88.6, 107.6], [15, 84], [15, 222], [78.4, 222], [98, 148.4], [98, 55.8], [98, 241], [98, 323], [98, 387], [151.6, 387], [281.7, 387]] as Pt[]) screw(k, 'back', z, y, 0, 1.9);
  },
};
