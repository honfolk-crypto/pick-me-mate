/**
 * SilverStone's FARA 514X: a tower whose whole front is one sheet of mesh, bent back at both sides between a plain cap
 * and a plain foot. Read off SilverStone's own straight-on pictures of all six sides (the motherboard's screws set the
 * scale inside); sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const [D0, FLOOR] = [458.6, 479];

export const FARA_514X_TRAY: TrayDetails = {
  cuts: [
    // For cables along the top, behind the processor, and beside the front fans.
    ...([[44.3, 105.5], [184.5, 246], [324.5, 383.5]] as Pt[]).map(([a, b]): Hole => ({ r: [a, 39.8, b, 64.8], rad: 6 })),
    { r: [40.1, 81.6, 211.8, 224.3], rad: 8 },
    { r: [388.5, 107.4, 409, 166.4], rad: 5 },
    { r: [388.5, 237.8, 409, 298], rad: 5 },
  ],
  tiesU: ([[145.4, 51.8], [286.4, 52.2], [195.9, 363.6], [73.8, 363.6]] as Pt[]).map(([x, y]) => [x, y, 18]),
  tiesV: ([[379.8, 114], [344.6, 114], [270.3, 114], [234.6, 114], [380, 225.5], [344.6, 225.5], [270.3, 225.5], [234.6, 225.5], [379.3, 336.6], [344.1, 336.6], [270.3, 336.6], [234.6, 336.6], [30.9, 90.9], [31.1, 246.8]] as Pt[]).map(([x, y]) => [x, y, 17]),
  screws: [[391.2, 375.2], [251.4, 375.2], [29.6, 375.2]],
  wells: [[117.6, 233.5]],
  taps: [[339.7, 74.4], [316.4, 71.8], [29.7, 73.6], [29.7, 276.6], [185.3, 276.6], [185.3, 297], [338.7, 359.9], [220.5, 249], [220.5, 279.5], [220.5, 296]],
  press: [
    ...[79.9, 194.4, 308.7].flatMap((y) => ([[373.1, 389.2], [348.3, 364.4]] as Pt[]).map(([a, b]): Rect => [a, y, b, y + 10])),
    [215, 273, 226, 302],
    [106.7, 341.6, 138.9, 350],
  ],
  etch: [['ATX', 140, 271, 4], ['MICRO ATX', 134, 281, 4], ['ITX', 140, 291, 4], ['E-ATX', 138, 301, 4]],
};

/** The front starts here on both sides (mm from the back), and its flat middle this far in. */
const [SIDE_X, IN] = [431, 30.5];
const SLANT = Math.hypot(D0 - SIDE_X, IN);
/** Where the cap ends and the foot starts, on the flat middle and at the case's sides. */
const [CAP, CAP_SIDE, FOOT, FOOT_SIDE] = [13, 15, 454, 452];
const MESH: Pattern = { k: 'round', p: 3.5, open: 0.46 };
const HEX: Pattern = { k: 'hex', p: 6.7, open: 0.62 };

/** SilverStone's snowflake in its six-sided frame, h mm tall, centred on (u, v). */
export function snowflake(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, color: string) {
  const m = k.paint(color, { roughness: 0.4 });
  const six = (q: number): Pt[] => Array.from({ length: 6 }, (_, i): Pt => [u + q * Math.sin((i * Math.PI) / 3), v - q * Math.cos((i * Math.PI) / 3)]);
  k.plate(f, six(h / 2), d, d + 0.2, m, [{ pts: six(h / 2 - 0.5) }]);
  const line = ([a, b]: Pt, [c, e]: Pt, w = 0.35) => {
    const n = Math.hypot(c - a, e - b);
    const [x, y] = [((b - e) / n) * w, ((c - a) / n) * w];
    k.plate(f, [[a + x, b + y], [c + x, e + y], [c - x, e - y], [a - x, b - y]], d, d + 0.2, m);
  };
  for (let i = 0; i < 6; i++) {
    const t = (i * Math.PI) / 3;
    const p = (q: number, turn = 0): Pt => [u + q * Math.sin(t + turn), v - q * Math.cos(t + turn)];
    line(p(h * 0.08), p(h * 0.4));
    for (const s of [-1, 1]) line(p(h * 0.2), p(h * 0.32, s * 0.38));
  }
}

export const FARA_514X: CaseStyle = {
  front1: 413,
  trayEnd: 411,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 104,
    vent: HEX,
    ventPts: [[102, 69], [188, 69], [188, 107], [199, 107], [199, 170], [188, 170], [188, 208], [102, 208], [102, 170], [89, 170], [89, 107], [102, 107]],
    ventScrews: [[92.5, 97.5], [196, 98.5], [92.5, 202.5], [196, 203]],
    covers: { k: 'hex', p: 4, open: 0.55 },
    areas: [{ r: [30, 26.5, 194, 44.5], p: HEX, rad: 1 }, { r: [168, 229.5, 197, 367.5], p: HEX, rad: 1 }],
    cuts: ([[70.5, 93], [174.5, 198]] as Pt[]).flatMap(([a, b]) => [92.5, 196].map((u): Hole => ({ r: [u - 2.6, a, u + 2.6, b], rad: 2.6 }))),
  },
  tray: {},
  shroud: {
    top: [
      { r: [332, 101, 372, 172], rad: 3 },
      ...([[60, 115], [155, 210], [248, 303]] as Pt[]).map(([a, b]) => ({ r: [a, 38, b, 41] as Rect, rad: 1 })),
    ],
    side: [],
    mat: 'inner',
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel front with its three round openings, and slots for the fans' screws.
    const [y0, x1] = [128, 412.5];
    k.plate('front', [3, 6, W - 3, FLOOR - 4], x1 - D - 1.5, x1 - D, m.inner, [
      ...[0, 121, 242].flatMap((y): Hole[] => [{ c: [110.5, y0 + y], rad: 57 }, ...[-52.5, 52.5].flatMap((v) => [-52.5, 52.5].map((u): Hole => ({ r: [110.5 + u - 2, y0 + y + v - 5, 110.5 + u + 2, y0 + y + v + 5], rad: 2 })))]),
      { r: [70, 20, 150, 50], rad: 4 },
    ], 1);
    // The plastic front's frame, and its fine filter.
    k.plate('front', [0, 0.5, W, FLOOR], SIDE_X - D - 3, SIDE_X - D - 1, m.shell, [{ r: [30, 40, W - 30, 445], rad: 4 }], 1);
    k.mesh('front', [30, 40, W - 30, 445], SIDE_X - D - 2, { k: 'square', p: 1.5, open: 0.62 }, [], 3, m.dark);
    // The mesh, bent back along both upright edges, one sheet for the eye.
    const s = SLANT / IN;
    k.mesh('front', [IN, CAP, W - IN, FOOT], -0.6, MESH);
    for (const far of [0, 1]) {
      const f = far ? k.corner([D, W - IN], [SIDE_X, W]) : k.corner([SIDE_X, 0], [D, IN]);
      const p = (l: Pt[]) => l.map(([w, y]): Pt => [far ? SLANT - w * s : w * s, y]);
      k.mesh(f, p([[0, CAP_SIDE], [IN, CAP], [IN, FOOT], [0, FOOT_SIDE]]), -0.6, MESH);
      k.plate(f, p([[0, 3.5], [IN, 0.8], [IN, CAP], [0, CAP_SIDE]]), -2, 0, m.shell);
      k.plate(f, p([[0, FOOT_SIDE], [IN, FOOT], [IN, 484], [0, 481]]), -2, 0, m.shell);
    }
    k.plate('front', [IN, 0.8, W - IN, CAP], -2, 0, m.shell);
    k.plate('front', [IN, FOOT, W - IN, 484], -2, 0, m.shell);
    const top: Pt[] = [[SIDE_X, 0], [D, IN], [D, W - IN], [SIDE_X, W]];
    k.plate('top', top, -2.8, -0.8, m.shell);
    // From below: a grip to pull the front off by.
    k.plate('bottom', top.map(([x, z]): Pt => [Math.min(x, D - 0.5), z]), 3, 5, m.shell, [{ pts: [[SIDE_X + 0.5, 47], [D - 16, 64], [D - 16, 157], [SIDE_X + 0.5, 173]] }]);
    const ink = o.white ? '#2c2e33' : '#b9bcc2';
    snowflake(k, 'front', 88, 470, 15, 0.1, ink);
    k.text('front', 'SILVERSTONE', 121, 470.5, 4.6, 0.2, { weight: 600, spacing: 0.02, color: ink });
  },
  top(k) {
    const { W, m } = k;
    const cover: Rect = [20.5, 33.5, 413, 203];
    // The lid, folded down over the back and sides.
    k.plate('top', [0, 0.5, SIDE_X, W - 0.5], -1.4, 0, m.shell, [{ r: cover, rad: 7 }], 1);
    k.box('back', [2, 0.8, W - 2, 17.5], -1.4, 0.2, m.shell);
    // The magnetic filter in its bed.
    k.plate('top', cover, -1.8, -0.4, m.dark, [{ r: [30, 42, 404, 193], rad: 3 }], 6);
    k.mesh('top', [30, 42, 404, 193], -1, { k: 'square', p: 1.6, open: 0.62 }, [], 3, m.dark);
    // The steel under it: six-sided holes, and long slots for the screws of 120 and 140 mm fans.
    const D = k.D;
    const slots: Hole[] = [
      ...([[57, 119], [210, 271], [361, 390]] as Pt[]).map(([a, b]): Hole => ({ r: [D - b, 60, D - a, 72], rad: 6 })),
      ...([[57, 99], [161, 204], [280, 322], [384, 402]] as Pt[]).map(([a, b]): Hole => ({ r: [D - b, 80, D - a, 91.5], rad: 6 })),
      ...([[57, 119], [161, 200], [222, 262], [280, 322]] as Pt[]).map(([a, b]): Hole => ({ r: [D - b, 183.5, D - a, 191], rad: 3.5 })),
    ];
    const near: Rect = [50, 95, 402, 180];
    k.plate('top', [3, 4, 424, W - 4], -6.4, -5, m.inner, [...slots, { r: near }], 1);
    k.mesh('top', near, -5.6, { k: 'hex', p: 10, open: 0.62 }, [], 0, m.inner);
    // The buttons and sockets, along the far side.
    const z = 18;
    const x = (v: number) => D - v;
    k.ring('top', x(58), z, 7, 0.9, 0.3, m.dark);
    k.disc('top', x(58), z, 6.4, 0, 0.9, m.shell);
    k.disc('top', x(73), z, 2, 0, 0.4, m.lamp);
    k.ring('top', x(86), z, 4.2, 0.8, 0.3, m.dark);
    k.disc('top', x(86), z, 3.6, 0, 0.8, m.shell);
    k.disc('top', x(98), z, 1, 0, 0.3, m.dark);
    ports(k, 'top', 'u', z, [['usb', x(116.5)], ['usb', x(138)], ['jack', x(154.5)], ['jack', x(168)], ['c', x(194)]], 0);
  },
  bottom(k) {
    const { W, D, m } = k;
    const x = (v: number) => D - v;
    const f: Rect = [x(428), 52, x(268), 168];
    k.plate('bottom', [2, 0.5, SIDE_X, W - 0.5], -1.4, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.mesh('bottom', f, -1, { k: 'hex', p: 6.6, open: 0.6 }, [], 3, m.shell);
    // The filter under the power supply, held by eight clips.
    const q: Rect = [x(436), 44, x(253), 175];
    k.plate('bottom', q, 0, 1, m.dark, [{ r: [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], rad: 3 }], 5);
    k.mesh('bottom', [q[0] + 3, q[1] + 3, q[2] - 3, q[3] - 3], 0.6, { k: 'round', p: 2.2, open: 0.42 }, [], 3, m.dark);
    for (const v of [76, 144]) for (const u of [q[0], q[2] - 2.4]) k.box('bottom', [u, v - 8.5, u + 2.4, v + 8.5], 0, 2, m.shell);
    for (const u of [x(290), x(401)]) for (const v of [q[1], q[3] - 2.4]) k.box('bottom', [u - 9.5, v, u + 9.5, v + 2.4], 0, 2, m.shell);
    // Pressed outlines, screws and plain holes. Across, the picture was read from the glass side.
    const line = k.paint(k.shade(-0.3));
    const ring = ([a, b, c, e]: Rect, rad: number) => k.plate('bottom', [a, b, c, e], 0, 0.15, line, [{ r: [a + 0.8, b + 0.8, c - 0.8, e - 0.8], rad: rad - 0.8 }], rad);
    ring([x(440), W - 185, x(51), W - 36], 4);
    ring([2.5, W - 213, x(447), W - 8], 2.4);
    for (const [u, v] of [[53.5, 96], [163, 96], [54, 227], [163.5, 227], [21.5, 147], [22, 384], [41, 452], [111, 451.5], [181, 452]] as Pt[]) (k.disc('bottom', x(v), W - u, 2.8, 0, 0.8, m.dark), k.disc('bottom', x(v), W - u, 1.2, 0.8, 0.9, m.metal));
    for (const [u, v] of [[65, 114.5], [110, 114.5], [194, 112], [65, 210], [110, 210], [13.5, 384]] as Pt[]) k.disc('bottom', x(v), W - u, 1.9, 0, 0.1, m.rubber);
    for (const [a, b] of [[91, 111], [380, 400]] as Pt[]) k.box('bottom', [x(b), W - 8, x(a), W - 4.5], 0, 0.1, m.rubber);
    // Round feet: rubber rings on plastic cups.
    const h = k.H - FLOOR;
    for (const v of [68.5, 422]) for (const z of [22, W - 22]) {
      k.disc('bottom', x(v), z, 18, 0, h - 4, m.dark, 18.5);
      k.ring('bottom', x(v), z, 18.4, 7, h - 0.01, m.rubber);
      k.disc('bottom', x(v), z, 3, h - 4, h - 3, m.metal);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      // The frame: open from edge to edge, a wide lip above, a narrow one below.
      k.plate(f, u(1, 1.4, 427, FLOOR), -5.4, -4, m.inner, [{ r: u(18, 19.5, 410, 463), rad: 6 }], 1);
      for (const [a, b] of [[14, 11], [50, 11], [222.5, 11], [418.5, 11], [406, 9.5], [340.5, 9.5], [291, 9.5], [10.5, 468], [416.5, 470]] as Pt[]) (k.disc(f, u(a, 0, a, 0)[0], b, 3.4, -4, -3, m.dark, 2.8), k.disc(f, u(a, 0, a, 0)[0], b, 1.4, -3, -2.9, m.metal));
      for (const y of [80.5, 240.5, 400.5]) k.disc(f, u(417, 0, 417, 0)[0], y, 4.2, -4, 0, m.dark, 3.6);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 2.6, SIDE_X - 0.6, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 2.6, SIDE_X - 0.6, FLOOR], -4, 0, [27, 28, 27, 41], 1.5);
    }
  },
  inside(k) {
    const { W, m } = k;
    const inner = m.inner;
    // The shroud runs on beside a front radiator, as a strip along the glass.
    k.plate('side', [373, 377.5, 409, FLOOR - 3], -6.5, -5, inner);
    k.plate('top', [373, 175, 409, W - 5], -379, -377.5, inner);
    // The cable channel: the tray stands out in front of the board's edge, and slopes back towards the front.
    const [a, b, c, y0, y1, d] = [276.5, 303.7, 326, 87.6, 372, 15];
    const at = (x: number, y: number, e: number): [number, number, number] => [x, y, k.trayZ + e];
    k.plate('tray', [a, y0, b, y1], d - 1.4, d, inner, [...Array.from({ length: 7 }, (_, i): Hole => ({ c: [288.9, 256.8 + i * 9.75], rad: 1.9 })), { r: [287.4, 333, 290.4, 352], rad: 1.4 }]);
    k.box('tray', [a, y0, a + 1.4, y1], 0, d, inner);
    k.skin([[at(b, y0, d), at(c, y0, 0.4)], [at(b, y1, d), at(c, y1, 0.4)]], inner);
    for (const y of [y0, y1 - 1.4]) k.box('tray', [a, y, b, y + 1.4], 0, d, inner);
    // The card's holder on it: a clip on a rail, held by a thumbscrew.
    k.plate('tray', [278.5, 318, 301.5, 354], d, d + 1.4, inner, [{ r: [287.4, 333, 290.4, 351], rad: 1.4 }], 2);
    k.box('tray', [278.5, 317, 301.5, 322], d, d + 24, m.dark);
    k.disc('tray', 288.9, 329, 4.2, d + 1.4, d + 5, m.dark, 3.8);
    // Behind the tray: the plate for two small drives or one large, and the fans' hub.
    const sunk = ([p, q, r, s]: Rect): Hole => ({ r: [p, q, r, s], rad: 3 });
    const wins: Rect[] = [[132.7, 251.6, 177.3, 329.8], [57.7, 251.6, 102.3, 329.8]];
    k.plate('tray', [41.1, 238.3, 193.5, 343.6], -8, -6.6, inner, [...wins.map(sunk), ...[251.5, 327].flatMap((y) => [48.5, 111, 124, 186.5].map((x): Hole => ({ c: [x, y], rad: 1.6 }))), ...[243.5, 338].flatMap((y) => [77, 109, 153.5].map((x): Hole => ({ c: [x, y], rad: 2 })))], 4);
    for (const q of wins) k.plate('tray', q, -9.5, -8, inner, [], 3);
    k.box('tray', [206.3, 228, 236, 300], -7, -5.4, k.paint('#17201b'));
    for (const y of [240, 252, 264, 276]) k.box('tray', [230, y, 236, y + 8], -13, -7, m.dark);
    // The drive cage in front of the power supply: two trays in a steel frame.
    const cage: Rect = [223.2, 403.2, 333.5, 470];
    for (const x of [cage[0], cage[2] - 1.4]) k.plate('back', [6, cage[1], 156, cage[3]], -x - 1.4, -x, inner, [{ r: [24, cage[1] + 12, 138, cage[3] - 14], rad: 3 }], 2);
    k.plate('top', [cage[0], 6, cage[2], 156], -cage[1] - 1.4, -cage[1], inner, [{ r: [cage[0] + 14, 24, cage[2] - 14, 138], rad: 3 }], 2);
    for (const y of [430, 464]) k.box('top', [cage[0] + 3, 8, cage[2] - 3, 150], -y, -y + 4, m.dark);
    for (const q of k.rails) if (q.zone === 'rear' || q.zone === 'front') q.cut = 1;
    // On the back: pressed outlines, screws, and the pads beside the side panels' grips.
    const line = k.paint(k.shade(-0.3));
    const frame = ([p, q, s, t]: Rect, rad = 2) => k.plate('back', [p, q, s, t], 0, 0.15, line, [{ r: [p + 0.8, q + 0.8, s - 0.8, t - 0.8], rad: Math.max(0.4, rad - 0.8) }], rad);
    for (const u of [92.5, 196]) for (const [p, q] of [[68, 103], [173, 209]] as Pt[]) frame([u - 4.8, p, u + 4.8, q], 4.6);
    frame([164.5, 227, 199.5, 370], 3);
    frame([24, 381, 194.5, 474.5], 3);
    frame([33.5, 388, 185.5, 474], 3);
    for (const [u, y] of [[17.5, 9], [64.5, 12], [154, 12.5], [200, 10], [24.5, 73], [85, 58.5], [25, 204.5], [85, 214], [30, 233.5], [153, 233.5], [30.5, 359], [153.5, 359], [45, 380], [108.5, 380.5], [171, 380.5], [197, 396.5]] as Pt[]) (k.disc('back', u, y, 2.7, 0.2, 1, m.dark), k.disc('back', u, y, 1.2, 1, 1.1, m.metal));
    for (const y of [74, 406]) for (const u of [9.5, W - 11]) thumb(k, 'back', u, y, 6);
    for (const u of [10, W - 11]) (k.plate('back', [u - 4, 196, u + 4, 284], 0, 0.2, m.dark, [], 1), k.box('back', [u - 3, 199.5, u + 3.6, 280], 0.2, 1.6, m.shell));
  },
};
