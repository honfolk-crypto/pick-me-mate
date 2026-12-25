/**
 * Thermaltake's V350 TG ARGB: a mid tower with one sheet of glass over the whole front, another over the side, and a strip of air
 * slots where the two meet. The outline, the vent on the far side, the tray from both sides and the power supply's window are
 * read off the scaled drawings in the manual, the back, the glass and the colours off Thermaltake's pictures; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, FLOOR] = [445, 220, 455];
/** The front edge of the steel, its front post's inside edge, and where the side panels are cut back for air. */
const STEEL = 428.4;
const POST = 416;
const CUT = 431;
/** The power supply's cover, and the middle of the front fans. */
const COVER = 357;
const MID = 109;

const HEX: Pattern = { k: 'hex', p: 7.6, open: 0.68 };
const ROUND: Pattern = { k: 'dots', p: 5, open: 0.42 };
const FINE: Pattern = { k: 'square', p: 1.6, open: 0.5 };

export const V350_TRAY: TrayDetails = {
  open: [
    { pts: [[36.9, 50.4], [33.8, 53.6], [33.8, 189.0], [36.9, 192.1], [193.4, 192.1], [196.6, 189.0], [196.6, 53.6], [193.4, 50.4], [162.5, 50.4], [162.5, 46.8], [160.9, 45.2], [45.2, 45.2], [43.7, 46.8], [43.7, 50.4]] },
    { r: [250.9, 77.0, 265.7, 193.7], rim: 3, slit: 'grid' },
    { r: [250.9, 207.0, 265.7, 323.8], rim: 3, slit: 'grid' },
  ],
  cuts: [
    { r: [28.6, 17.5, 91.4, 36.1], rad: 2.6 },
    { r: [98.7, 17.5, 161.5, 36.1], rad: 2.6 },
    { r: [168.7, 17.5, 231.5, 36.1], rad: 2.6 },
    { r: [252.9, 19.7, 262.1, 47.8], rad: 2 },
    { r: [292.6, 16.6, 299.8, 20.6], rad: 1.8 },
    { r: [337.7, 16.6, 344.9, 20.6], rad: 1.8 },
    { r: [292.6, 39.7, 299.8, 43.7], rad: 1.8 },
    { r: [337.7, 39.7, 344.9, 43.7], rad: 1.8 },
  ],
  tiesU: [[224.4, 351.0, 18], [144.3, 351.0, 18], [64.2, 351.0, 18]],
  tiesV: [[230.6, 65.5, 18], [230.6, 200.7, 18], [230.6, 335.9, 18], [18.7, 32.8, 18]],
  taps: [[168.5, 43.9], [36.1, 43.9], [201.2, 71.8], [29.1, 71.8], [201.2, 171.9], [29.1, 171.9], [185.4, 196.8], [115.2, 196.8], [45.2, 196.8], [207.5, 102.7], [207.5, 142.7], [243.4, 353.3], [128.2, 353.3], [23.1, 353.3], [274.6, 353.3]],
  press: [[58, 220, 192.6, 287.4], [[47, 207.6], [204.4, 207.6], [206.4, 209.6], [206.4, 309], [204.4, 311], [181.6, 311], [181.6, 302], [179.6, 300], [158, 300], [156, 302], [156, 311], [47, 311], [45, 309], [45, 209.6]]],
};

/** The square of holes over the back's fan, its corners cut. */
const VENT: Pt[] = [[104, 33.4], [194.6, 33.4], [205, 46], [205, 137], [194.6, 149.6], [104, 149.6], [93.6, 137], [93.6, 46]];
/** The cover over the side fans' place, as it is behind the tray, and its box in front. */
const BOX: Rect = [281.6, 74.4, 391.2, 323.8];

const style: CaseStyle = {
  front1: STEEL,
  trayEnd: 394,
  back: {
    slots: 7,
    slotW: 98,
    covers: { k: 'hex', p: 4.4, open: 0.62 },
    vent: HEX,
    ventPts: VENT,
    screws: [],
    cuts: Array.from({ length: 7 }, (_, i): Hole => pill([31, 201 + i * 20.32, 33.4, 216.6 + i * 20.32])),
    outline: [[1, 1.6], [W - 1, 1.6], [W - 1, FLOOR - 1.4], [1, FLOOR - 1.4]],
  },
  tray: { bottom: COVER },
  shroud: { edge: 4, top: [{ r: [30, 46, 232, W - 24], rad: 3 }, { r: [341, 60, 373, 150], rad: 3 }], side: [{ r: [14, 375.4, 149.4, 436], rad: 3.4 }] },
  front(k, _L, o) {
    const { m } = k;
    // One sheet of glass over everything, its wide edge printed.
    glassPanel(k, 'front', [0.6, 3.4, W - 0.6, FLOOR - 3], -4, 0, [34.4, 25.6, 35.4, 17.4], 0.8, m.frit);
    k.box('front', [0.4, 0, W - 0.4, 2.8], -14, 0, m.shell);
    k.box('front', [0.4, FLOOR - 2.4, W - 0.4, FLOOR], -14, 0, m.shell);
    // The maker's name on the steel behind the foot of the window.
    k.box('front', [30, 415, W - 30, 440], -13, -12, m.inner);
    const ink = o.white ? '#4a4d52' : '#c9ccd0';
    const name = k.paint(ink, { roughness: 0.4 });
    for (const u of [83, 90.6]) (k.box('front', [u, 422, u + 6.4, 424], -11.9, -11.6, name), k.box('front', [u + 2.2, 424, u + 4.4, 428.4], -11.9, -11.6, name));
    k.text('front', 'thermaltake', 121.6, 425.4, 5, -11.8, { weight: 500, spacing: 0, color: ink });
    // The steel behind the glass, with one tall opening for the fans and slots for their screws.
    k.plate('front', [1.6, 3, W - 1.6, FLOOR - 3], STEEL - 1.2 - D, STEEL - D, m.inner, [
      { r: [MID - 47, 54, MID + 47, 412], rad: 5 },
      ...[-62.25, -52.5, 52.5, 62.25].flatMap((a) => [0, 1, 2, 3, 4, 5].map((i) => pill([MID + a - 2.2, 58 + i * 60, MID + a + 2.2, 110 + i * 60]))),
      ...[10, W - 10].flatMap((u): Hole[] => [[60, 82], [306, 328]].map(([a, b]): Hole => ({ r: [u - 3.6, a!, u + 3.6, b!], rad: 1 }))),
    ]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k, _L, o) {
    const { m } = k;
    // A plain steel lid, a square filter held on it by magnets, and the sockets in a row across its front edge.
    const r: Rect = [79, 60, 180, 162];
    k.plate('top', [0, 0.4, D - 0.4, W - 0.4], -1.4, 0, m.shell, [{ r: [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], rad: 3 }], 0.6);
    k.plate('top', r, 0, 0.8, m.dark, [{ r: [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], rad: 3 }], 3);
    k.mesh('top', [r[0] + 4, r[1] + 4, r[2] - 4, r[3] - 4], 0.4, FINE, [], 3, m.dark);
    k.mesh('top', [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], -0.9, HEX, [], 3, m.shell);
    const x = 408;
    ports(k, 'top', 'v', x, [['c', 53], ['usb3', 74], ['usb3', 97], ['jack', 118]], 0.05, true);
    k.disc('top', x, 141, 4.4, 0, 0.9, m.trim);
    k.disc('top', x, 141, 0.9, 0.9, 1, m.logo);
    k.disc('top', x, 165, 9.4, 0, 0.2, m.dark);
    k.disc('top', x, 165, 8.8, 0.2, 1.2, m.trim);
    k.ring('top', x, 165, 3, 0.4, 1.2, o.white ? m.dark : m.logo);
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    // The floor: holes under the power supply and the drive cage, over one long filter that pulls out at the back.
    const vents: Rect[] = [[34, 50, 178, 176], [198, 50, 336, 176]];
    k.plate('bottom', [0.8, 0.8, D - 0.6, W - 0.8], d - 1.6, d, m.shell, vents.map((r): Hole => ({ r, rad: 3 })));
    for (const r of vents) k.mesh('bottom', r, d - 0.8, HEX, [], 3, m.shell);
    const f: Rect = [-2, 29, 355, 166];
    k.plate('bottom', f, d + 0.3, d + 3.4, m.dark, [0, 1, 2, 3].map((i): Hole => ({ r: [f[0] + 6 + i * 87.4, f[1] + 5, f[0] + 88 + i * 87.4, f[3] - 5], rad: 2 })), 3);
    k.mesh('bottom', [f[0] + 4, f[1] + 3, f[2] - 3, f[3] - 3], d + 2, FINE, [], 0, m.dark);
    k.plate('bottom', [-3.4, 78, 4, 118], d + 3.4, d + 5.2, m.dark, [], 1);
    for (const z of [15.6, W - 15.6]) for (const [a, b] of [[40.2, 89.4], [355.4, 404.8]] as Pt[]) {
      k.loft('bottom', box([a, z - 11.4, b, z + 11.4]), box([a + 3, z - 8.6, b - 3, z + 8.6]), d, d + 18.4, m.shell);
      k.box('bottom', [a + 5, z - 7, b - 5, z + 7], d + 18.4, d + 20, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const x = (v: number) => (f === 'side' ? v : D - v);
      const flat = (a: number, y0: number, b: number, y1: number): Rect => [Math.min(x(a), x(b)), y0, Math.max(x(a), x(b)), y1];
      // Where the panel's front edge is cut back, a strip of level slots lets air in behind the front glass.
      const slots = Array.from({ length: 58 }, (_, i): Hole => ({ r: flat(CUT + 1.4, 41 + i * 6.4, D - 6.4, 44.6 + i * 6.4) }));
      k.plate(f, flat(STEEL, 3, D - 4.6, FLOOR - 3), -7, -5.8, m.dark, slots);
      if (o.open && f === 'side') continue;
      // The panel's two ends that reach further forward.
      const [skin, d] = f === 'side' ? [m.frit, -4] : [m.shell, -1.4];
      k.plate(f, ([[CUT, 2], [D - 4.6, 2], [D - 4.6, 28], [CUT, 40]] as Pt[]).map(([a, y]): Pt => [x(a), y]), d, 0, skin);
      k.plate(f, ([[CUT, 413], [D - 4.6, 425], [D - 4.6, FLOOR - 2.4], [CUT, FLOOR - 2.4]] as Pt[]).map(([a, y]): Pt => [x(a), y]), d, 0, skin);
    }
    if (!o.open) glassPanel(k, 'side', [0.4, 2, CUT, FLOOR - 2.4], -4, 0, [30, 29.6, 29, 28], 0.8, m.frit);
    // The far side: steel, with a field of round holes beside the side fans.
    const v: Rect = [45.6, 80.6, 170.8, 326.4];
    k.plate('far', [D - CUT, 2, D - 0.6, FLOOR - 2.4], -1.4, 0, m.shell, [{ r: v }]);
    k.mesh('far', v, -0.7, ROUND, [], 0, m.shell);
    k.mesh('far', [v[0] + 5, v[1] + 5, v[2] - 5, v[3] - 5], -2.4, FINE, [], 0, m.dark);
    // The steel round the glass side's opening: its corners cut across, sockets for the panel's clips, and screws.
    const e = -5.2;
    k.plate('side', [2, 2, STEEL - 1, FLOOR - 2], e - 1.2, e, m.shell, [
      { pts: [[12.8, 25], [20, 15.4], [404, 15.4], [POST, 27], [POST, 429], [404, 440], [18, 440], [12.8, 434]] },
      ...([[68.4, 5, 84.6, 11.8], [346.8, 5, 363, 11.8], [122, 442.6, 142, 451.8], [362.4, 442.6, 382.4, 451.8]] as Rect[]).map((r): Hole => ({ r, rad: 0.6 })),
      pill([210, 444.4, 227.6, 449.8]),
    ]);
    for (const [x, y] of [[14.8, 7.4], [408, 6], [8.2, 439.4], [15.2, 447.4], [420.8, 439.4], [408, 449.4]] as Pt[]) screw(k, 'side', x, y, e);
    for (const x of [2, POST]) k.box('far', [D - x - 12, 3, D - x, FLOOR - 3], -3.4, -2.4, m.inner);
  },
  inside(k) {
    const { m } = k;
    const zt = k.trayZ;
    // The top of the power supply's cover: small holes over its back half, and two plates that lift out.
    k.mesh('top', [30, 46, 232, W - 24], -COVER - 0.6, { k: 'round', p: 6, open: 0.5 }, [], 3, m.inner);
    for (const x of [44, 156]) line(k, 'top', box([x, zt + 4, x + 70, zt + 12]), -COVER + 1, 0.8);
    // The box over the side fans' place: a shallow plate with drive screws down both edges, held by one thumbscrew.
    const [a, b, c, d] = BOX;
    k.plate('tray', [312, 59.2, 361, b], 0, 1.2, m.inner, [], 2);
    k.disc('tray', 336.6, 64.6, 4.6, 1.2, 4.6, m.dark, 4.2);
    k.plate('tray', [a + 17.4, b, c, d], 4.8, 6, m.inner, [], 0.8);
    k.quad([[a, b, zt], [a, d, zt], [a + 17.4, d, zt + 6], [a + 17.4, b, zt + 6]], m.inner);
    k.plate('tray', [a + 17.4, b, c, b + 1.2], 0, 4.8, m.inner);
    k.plate('tray', [a + 17.4, d - 1.2, c, d], 0, 4.8, m.inner);
    k.plate('tray', [c - 1.2, b, c, d], 0, 4.8, m.inner);
    for (const x of [304.6, 381.4]) for (const y of [89.2, 151, 169, 231, 249.2, 311.2]) (k.disc('tray', x, y, 3.6, 6, 6.4, m.shell), k.disc('tray', x, y, 1.6, 6.4, 6.5, m.dark));
    // Behind the tray: two plates for 2.5 inch drives, each on a thumbscrew.
    for (const x of [38, 138.4]) {
      const p: Pt[] = [[x, 221.6], [x + 14, 221.6], [x + 25, 211.4], [x + 52, 211.4], [x + 63, 221.6], [x + 76.6, 221.6], [x + 76.6, 321.4], [x, 321.4]];
      k.plate('tray', p, -7, -5.8, m.inner, [{ r: [x + 12.4, 244, x + 64.4, 296], rad: 3 }, ...[7.6, 69].flatMap((u) => [232, 308.6].map((y): Hole => ({ c: [x + u, y], rad: 1.8 })))]);
      k.plate('tray', [x + 12.4, 244, x + 64.4, 296], -5.6, -4.6, m.inner, [], 3);
      k.disc('tray', x + 38.4, 215.4, 4.2, -11, -7, m.dark);
    }
    // The drive cage on the floor, behind the cover.
    for (const x of [244, 359]) k.plate('tray', [x, 371, x + 1.2, FLOOR - 4], 6 - zt, 108 - zt, m.inner, []);
    for (const y of [371, 404.4, 440]) k.plate('top', [244, 6, 360, 108], -y - 1.2, -y, m.inner, [{ r: [262, 22, 342, 92], rad: 3 }]);
    // Bars across the sockets' board, under the front of the roof.
    k.box('tray', [390, 6, 417, 8], 46 - zt, 176 - zt, m.dark);
    // The back: the pressed edges, the hood round the cards' screws, the two side panels' grips and thumbscrews, screws.
    line(k, 'back', box([86, 30, 90.4, 187]), 0, 1);
    line(k, 'back', [[91, 161.6], [198, 161.6], [203, 166], [203, 340], [198, 346], [193, 346], [188.6, 340], [188.6, 176], [91, 176]], 0, 0.8, false);
    line(k, 'back', [[19.6, 199], [84, 199], [96, 192], [110, 187], [151, 187]], 0, 1.4, false);
    line(k, 'back', [[19.6, 199], [19.6, 351], [151, 351]], 0, 1.4, false);
    k.box('back', [149, 184.6, 152.6, 351.6], 0, 16, m.shell);
    line(k, 'back', box([44.4, 365, 200.6, 447.6]), 0, 0.8);
    for (let i = 0; i < 7; i++) (k.plate('back', [154, 191.6 + i * 20.32, 162, 203.6 + i * 20.32], 0, 0.1, m.dark), k.disc('back', 158, 197.6 + i * 20.32, 3.4, 0.1, 5.6, m.dark, 3));
    k.plate('back', [163.6, 201, 170, 337], 0, 0.8, m.shell, [], 3);
    for (const z of [4.4, 207.4]) k.plate('back', [z, 178.4, z + 8.2, 279.4], 0, 5.4, m.shell, [{ r: [z + 1.8, 184, z + 6.4, 274], rad: 1 }], 2.4);
    for (const [z, y] of [[9, 80.4], [9, 377.6], [211, 26.4], [211, 354.2]] as Pt[]) (k.plate('back', [z - 5, y - 6, z + 5, y + 6], 0, 1.6, m.shell, [], 1), thumb(k, 'back', z, y, 8));
    for (const [z, y] of [[20.8, 6.2], [110, 6.2], [200, 6.2], [29.4, 25.6], [29.4, 103.6], [29.4, 181.4], [23, 207], [23, 345], [57.4, 354.2], [182, 354.2], [206, 373], [206, 428], [20.8, 450.8], [110, 450.8], [200, 450.8], [176.4, 196], [176.4, 346.4], [136, 191.4], [136, 345.6]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[53, 369.6], [191.4, 369.6], [53, 443], [191.4, 443]] as Pt[]) screw(k, 'back', z, y, 0);
    for (const [z, y] of [[17, 244], [183, 243]] as Pt[]) k.box('back', [z - 1, y - 6, z + 1, y + 6], 0, 0.1, m.dark);
  },
};
/** The white one's slot covers are black. */
export const V350: CaseStyle = { ...style, versions: { Snow: { ...style, back: { ...style.back, coverMat: 'dark' } } } };
