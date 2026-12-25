/**
 * The ASUS A31 and A31 PLUS: glass on two sides over a base of level ribs, with the power supply's cover sloping down to
 * the glass at 11 degrees. The two differ only in their fans. Read off ASUS's straight-on 1200-pixel pictures of the
 * front, the back, the glass side and both open sides, the motherboard's screws setting the scale. Sources and guesses in
 * docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const FLOOR = 484.6;
/** The body starts 2 mm in from the back; the glass ends above the ribbed base; the fans' plate starts here. */
const BACK = 2;
const BASE = 415;
const FANS = 275.4;
const GRID: Pattern = { k: 'square', p: 6.6, open: 0.76 };

export const A31_TRAY: TrayDetails = {
  cuts: [
    { r: [55.5, 54.9, 102.8, 74.4], rad: 3 },
    { r: [128.6, 54.9, 175.9, 74.4], rad: 3 },
    { r: [186.1, 54.9, 236.3, 74.4], rad: 3 },
    { r: [37.4, 80.8, 205.6, 216.3], rad: 4 },
    { r: [241.2, 72.5, 274.4, 211.4], rad: 4 },
    { r: [34.0, 256.8, 54.0, 271.9], rad: 2 },
    { r: [32.6, 290.4, 178.3, 306.5], rad: 3 },
    { r: [32.6, 342.6, 177.8, 365.5], rad: 3 },
    { r: [55.5, 36.4, 101.8, 44.7], rad: 3 },
    { r: [187.1, 36.4, 234.9, 44.7], rad: 3 },
    { pts: [[185.6, 285.5], [228.5, 285.5], [228.5, 234.3], [233.4, 230.4], [274.4, 230.4], [274.4, 324.5], [231.9, 324.5], [228.5, 321.1], [228.5, 306.5], [185.6, 306.5]] },
    { pts: [[186.1, 342.6], [240.7, 342.6], [243.6, 352.3], [269.0, 352.3], [269.0, 365.5], [186.1, 365.5]] },
    // The side fans blow through this one, narrowed at their screws.
    { pts: [[308.5, 24.7], [290.0, 39.3], [290.0, 85.7], [307.0, 104.2], [307.0, 151.5], [290.0, 160.2], [290.0, 218.2], [307.0, 229.5], [307.0, 272.4], [290.0, 282.1], [290.0, 339.1], [308.5, 359.6], [386.5, 359.6], [405.0, 339.1], [405.0, 282.1], [387.9, 272.4], [387.9, 229.5], [405.0, 218.2], [405.0, 160.2], [387.9, 151.5], [387.9, 104.2], [405.0, 85.7], [405.0, 39.3], [386.5, 24.7]] },
  ],
  tiesU: [[28.2, 68.1, 16], [28.2, 238.2, 16]],
  tiesV: [[38.4, 35.4, 15], [208.1, 333.3, 15], [242.2, 333.3, 15], [281.7, 104.2, 15], [281.7, 194.8, 15], [281.7, 333.3, 15]],
  holes: [[27.2, 269.4, 1.4], [181.7, 269.4, 1.4], [181.7, 289.4, 1.4]],
  etch: [['A', 40.9, 66.2, 4], ['A', 264.1, 66.2, 4], ['A', 36.0, 224.1, 4], ['A', 192.0, 224.1, 4], ['A', 264.1, 224.1, 4], ['M', 181.7, 262.6, 4], ['A', 181.7, 339.1, 4], ['A: ATX', 101.8, 243.1, 4], ['M: Micro ATX', 110.6, 248.0, 4], ['I: Mini ITX', 108.1, 253.3, 4]],
};

/** The cover over the power supply: level with the board's foot at the tray, 32 mm lower at the glass. */
const LID = { y0: 365, y1: 397, z0: 36, z1: 232 };

/** A band of level ribs [x0, x1], with a flat part left out [from, to, top, foot]. */
function ribs(k: CaseKit, f: 'side' | 'front' | 'far', x0: number, x1: number, gap: Rect | null, d: number) {
  for (let i = 0; i < 13; i++) {
    const y = BASE + 5.2 + i * 5.05;
    const cut = gap && y + 1.4 > gap[1] && y - 1.4 < gap[3];
    for (const [a, b] of cut ? [[x0, gap[0]], [gap[2], x1]] : [[x0, x1]]) if (b! - a! > 2) k.box(f, [a!, y - 1.3, b!, y + 1.3], d, d + 0.9, k.m.shell);
  }
}

export const A31: CaseStyle = {
  front1: 432,
  trayEnd: 421,
  trayPast: 1,
  back: {
    slots: 7,
    slotW: 104,
    sunk: { d: 8, pts: [[38, 55], [88, 55], [88, 206], [149.5, 206], [149.5, 362.4], [38, 362.4]] },
    vent: GRID,
    ventPts: [[94, 39.6], [220.5, 39.6], [220.5, 59], [205, 59], [205, 86], [220.5, 86], [220.5, 172], [205, 172], [205, 200], [220.5, 200], [220.5, 201.5], [114, 201.5], [114, 172], [94, 172], [94, 86], [114, 86], [114, 59], [94, 59]],
    ventScrews: [[80.6, 47], [104, 206.8]],
    covers: { k: 'square', p: 6.4, open: 0.72 },
    areas: [{ r: [17.5, 39.6, 27.5, 363.5], p: GRID, rad: 0.5 }, { r: [166, 202.5, 220.5, 363.5], p: GRID, rad: 0.5 }],
  },
  tray: {},
  front(k) {
    const { W, D, m } = k;
    // The steel: a post beside the tray only, and the base, which the power supply's chamber runs up to.
    k.plate('front', [W - 38.5, 12, W - 3, FLOOR - 1], 424 - D, 425.5 - D, m.shell, [], 1);
    k.plate('front', [3, LID.y1 - 6, W - 3, FLOOR - 1], 426 - D, 427.5 - D, m.shell);
    glassPanel(k, 'front', [0.6, 0.6, W - 0.6, BASE - 1], -4, 0, [3, 25.7, 38.5, 18], 1, m.shell);
    // The base, ribbed all round but for a flat part with the sockets.
    k.plate('front', [0.4, BASE, W - 0.4, FLOOR], -3, -1, m.shell, [], 1);
    const flat: Rect = [56, 443, 182, 462.5];
    ribs(k, 'front', 1.5, W - 1.5, flat, -1);
    k.plate('front', [flat[0] + 1, flat[1] + 1, flat[2] - 1, flat[3] - 1], -1, -0.2, m.shell, [], 2);
    const y = 452;
    const d = -0.2;
    k.plate('front', [59.6, y - 8.6, 76.8, y + 8.6], d, d + 0.5, m.shell, [], 2.2);
    k.mesh('front', [60.6, y - 7.6, 75.8, y + 7.6], d + 0.55, { k: 'diag', p: 1.6, open: 0.4 }, [], 1.6, m.trim);
    k.ring('front', 68.2, y + 0.4, 2.6, 0.3, d + 0.8, m.metal);
    k.box('front', [67.9, y - 3.8, 68.5, y - 0.2], d + 0.6, d + 0.9, m.metal);
    ports(k, 'front', 'u', y, [['jack', 88], ['usb3', 107.5], ['usb3', 132], ['c', 154]], d);
    k.plate('front', [168.7, y - 2.6, 177.4, y + 2.6], d, d + 0.6, m.dark, [], 1.4);
    const ink = '#8f9296';
    for (const [t, u] of [['3.0', 107.5], ['3.0', 132], ['TYPE C', 154]] as const) k.text('front', t, u, 459.6, 2.4, d + 0.1, { color: ink, weight: 600 });
  },
  top(k) {
    const { W, D, m } = k;
    const f: Rect = [BACK + 11, 12, D - 14, W - 12];
    k.plate('top', [BACK, 0.4, D - 0.4, W - 0.4], -2, 0, m.shell, [{ r: f, rad: 4 }], 1);
    k.mesh('top', f, -0.9, { k: 'round', p: 2.1, open: 0.42 }, [], 4);
    // The steel under it, with long slots for the fans' screws beside a wide opening.
    const open: Rect = [32, 84, 398, 212];
    k.plate('top', [6, 5, 424, W - 5], -7.4, -6, m.shell, [{ r: open, rad: 3 }, ...[34, 158, 282].flatMap((x) => [62, 74].map((z): Hole => ({ r: [x, z - 2.2, x + 112, z + 2.2], rad: 2.2 })))], 1);
    k.mesh('top', open, -6.7, { k: 'square', p: 7, open: 0.6 }, [], 3);
  },
  bottom(k) {
    const { W, D, H, m } = k;
    const f: Rect = [32, 50, 206, 190];
    k.plate('bottom', [BACK, 0.4, D - 0.6, W - 0.4], -2, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.mesh('bottom', f, -1, { k: 'square', p: 6.6, open: 0.6 }, [], 3);
    const q: Rect = [24, 42, 214, 198];
    k.plate('bottom', q, 0, 1.4, m.dark, [{ r: [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], rad: 3 }], 4);
    k.mesh('bottom', [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], 0.8, { k: 'round', p: 2, open: 0.42 }, [], 3, m.dark);
    // Four wedge feet, broad at the top.
    for (const z of [0, W - 28.5]) {
      k.plate('side', [[BACK, FLOOR + 0.5], [70, FLOOR + 0.5], [59, H - 1.2], [BACK, H - 1.2]], z - W, z + 28.5 - W, m.shell);
      k.plate('side', [[366, FLOOR + 0.5], [D - 0.4, FLOOR + 0.5], [D - 0.4, H - 1.2], [377, H - 1.2]], z - W, z + 28.5 - W, m.shell);
      for (const [a, b] of [[8, 53], [383, 429]] as const) k.plate('bottom', [a, z + 4, b, z + 24.5], H - FLOOR - 1.2, H - FLOOR, m.rubber, [], 2);
    }
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The steel frame, with keyholes for the panel's hooks.
      const hook = (a: number, y: number): Hole => ({ pts: ([[a, y - 4], [a + 13, y - 4], [a + 13, y - 1.6], [a + 26, y - 1.6], [a + 26, y + 1.6], [a + 13, y + 1.6], [a + 13, y + 4], [a, y + 4]] as Pt[]).map(([p, q]): Pt => [x(p), q]) });
      const foot = far ? 465 : 397.5;
      k.plate(f, u(BACK + 1, 1.5, far ? 424 : 432, far ? FLOOR - 1 : BASE - 1), -5, -3.8, m.shell, [{ r: u(19, 24, far ? 408 : 421, foot), rad: 2 }, ...(far ? [54, 212, 366] : [29, 198, 367]).flatMap((a) => [hook(a, 13), hook(a, far ? 474 : 405.5)])], 1);
      for (const [a, y] of far ? ([[13, 13], [413, 13], [391, 13], [13, 473], [421, 473]] as Pt[]) : ([[12.6, 9], [12.6, 16], [404, 14.5], [414.6, 14.5], [425, 14.5], [414, 405.5], [425, 405.5]] as Pt[])) (k.disc(f, x(a), y, 3, -3.8, -3, m.dark, 2.5), k.disc(f, x(a), y, 1.2, -3, -2.9, m.metal));
      if (far) {
        const mesh = u(284, 14, 411, 366);
        k.plate(f, u(BACK, 0.6, D - 1, FLOOR), -1.4, 0, m.shell, [{ r: mesh, rad: 2 }], 1);
        k.mesh(f, mesh, -0.7, { k: 'square', p: 2.6, open: 0.5 }, [], 2);
        continue;
      }
      if (!o.open) glassPanel(k, 'side', [BACK, 0.6, D - 0.6, BASE - 1], -4, 0, [23, 25.5, 3, 19], 1, m.shell);
      k.plate(f, [BACK, BASE, D - 0.6, FLOOR], -3, -1, m.shell, [], 1);
      const name: Rect = [12, 459, 106, 472.5];
      ribs(k, 'side', BACK + 1, D - 1.5, name, -1);
      k.text('side', 'ASUS CASE', 59, 465.7, 10.4, -0.9, { color: k.shade(0.12), weight: 500, spacing: 0.04 });
    }
    // The base's corner post runs up behind neither pane: only a narrow angle holds the roof's front.
    k.box('front', [2, 1.5, W - 2, 24], -7, -5.4, m.shell);
  },
  inside(k) {
    const { W, m } = k;
    // The sloping cover: two fields of square holes, and two ways through for cables beside the board.
    const len = Math.hypot(LID.z1 - LID.z0, LID.y1 - LID.y0);
    const lid = k.lean(LID.y0, W - LID.z0, LID.y1, W - LID.z1);
    const fields: Rect[] = [[22, 46, 222, len - 14], [236, 46, 412, len - 14]];
    k.plate(lid, [BACK + 8, 0, 424, len], -1.4, 0, m.shell, [...fields.map((r): Hole => ({ r, rad: 3 })), ...([[54, 112], [186, 246]] as Pt[]).map(([a, b]): Hole => ({ r: [a, 7, b, 24], rad: 2 }))]);
    k.mesh(lid, fields[0]!, -0.7, { k: 'square', p: 8, open: 0.72 }, [], 3);
    k.mesh(lid, fields[1]!, -0.7, { k: 'square', p: 5.4, open: 0.62 }, [], 3);
    k.box('side', [BACK + 8, LID.y1, 424, LID.y1 + 8], LID.z1 - W - 1.4, LID.z1 - W, m.shell);
    // The ledge over the board, and the fans' plate standing forward of the tray with its raised slots.
    k.box('tray', [20, 47.8, FANS, 49.2], 0, 3, m.shell);
    k.box('tray', [FANS - 0.7, 24, FANS + 0.7, 364], 0, 3, m.shell);
    for (const [a, b, c] of [[295.8, 15.5, 12], [295.8, 128.1, 33], [295.8, 247.0, 33], [295.8, 357.7, 12], [399.6, 15.5, 12], [399.6, 128.1, 33], [399.6, 247.0, 33], [399.6, 357.7, 12]] as [number, number, number][]) k.plate('tray', [a - 6.6, b - c / 2 - 3, a + 6.6, b + c / 2 + 3], 0, 1.6, m.shell, [{ r: [a - 3, b - c / 2 + 0.6, a + 3, b + c / 2 - 0.6], rad: 2.9 }], 6);
    // On the back: a bracket with two slots at each of the fan's corners, the power supply's plate, grips and rivets.
    for (const u of [103, 213.5]) for (const y of [72.3, 186]) k.plate('back', [u - 9, y - 13.3, u + (u > 200 ? 7 : 9), y + 13.3], 0, 1.5, m.shell, (u > 200 ? [-3.6, 3.6] : [-3.8, 3.8]).map((e): Hole => ({ r: [u + e - 2.4, y - 10.6, u + e + 2.4, y + 10.6], rad: 2.4 })), 3);
    k.plate('back', [35, 394, 186.5, 479], 0, 1.5, m.shell, [{ pts: [[52, 398], [66, 401], [72, 397.4], [176, 397.4], [176, 409], [182, 412], [182, 472.5], [40, 472.5], [40, 404], [46, 398]] }], 3);
    for (const [u, y] of [[38.8, 399.5], [181.6, 399.5], [38.8, 473.6], [166, 473.6], [181.6, 473.6], [29.4, 80.5], [29.4, 221.5], [29.4, 361], [157, 207.5], [157, 254.5], [157, 317], [157, 365.5], [104, 365.5], [73, 381.5], [202, 399.5], [24, 4.8], [122, 4.8], [214.5, 4.8]] as Pt[]) (k.disc('back', u, y, 2.6, 0, 1, m.shell), k.disc('back', u, y, 1.2, 1, 1.1, m.dark));
    for (const [u, y] of [[12, 25], [226, 25], [226, 390], [12, 461]] as Pt[]) thumb(k, 'back', u, y, 8);
    for (const u of [12.5, 225.5]) k.plate('back', [u - 4.5, 155, u + 4.5, 262.5], 0, 4.5, m.shell, [], 4);
    // The cage for two drives, in front of the power supply.
    const [a, b, c, d] = [286, 400, 386, 478];
    for (const z of [44, 148]) k.plate('side', [a, b + 4, c, d], z - W - 1, z - W, m.shell, [410, 443].flatMap((y) => [a + 8, a + 52].map((p): Hole => ({ r: [p, y, p + 34, y + 20], rad: 2 }))), 2);
    for (const y of [b + 4, 437, 470]) k.plate('top', [a, 44, c, 148], -y - 1, -y, m.shell, [{ r: [a + 14, 62, c - 14, 130], rad: 5 }], 2);
  },
};
