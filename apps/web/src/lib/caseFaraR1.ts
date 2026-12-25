/**
 * SilverStone's FARA R1 V2 and R1 Pro V2: a plain ATX tower with fine mesh over most of its front, a honeycomb behind it, and
 * the buttons and ports in a strip down one side. Read off SilverStone's own straight-on pictures of all six sides and of
 * both open sides; the motherboard's screws set the scale inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W] = [420, 210];
/** Where the steel ends and the plastic front starts, the shroud's top, and the floor. */
const [STEEL, SHROUD, FLOOR] = [381.4, 342, 442.5];
/** The front grows narrower and lower towards its face. */
const [IN, LOW] = [4, 3.8];
/** The frame's opening on both sides: from the back, down. */
const OPEN: Rect = [16.5, 16.5, 365, 433];
const HEX: Pattern = { k: 'hex', p: 7.3, open: 0.62 };
const FINE: Pattern = { k: 'round', p: 1.6, open: 0.45 };
const NET: Pattern = { k: 'round', p: 2.6, open: 0.42 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const FARA_R1_V2_TRAY: TrayDetails = {
  open: [{ r: [37, 45.8, 219.4, 187.4], rad: 6 }],
  cuts: [
    { r: [46.5, 17, 91.2, 28.4], rad: 4 },
    { r: [177, 17, 221.4, 28.4], rad: 4 },
    { pts: [[309, 17], [363.6, 17], [363.6, 32], [316, 32], [312.6, 29]] },
    // The pressed field beside the board: six tall openings, and squares in its corners.
    ...at([276.4, 336], [64.4, 151, 237.4]).map(([x, y]): Hole => ({ r: [x, y, x + 25.2, y + 63.2], rad: 8 })),
    ...at([273.6, 352], [52.6, 305]).map(([x, y]): Hole => ({ r: [x, y, x + 9.4, y + 6.2], rad: 0.6 })),
  ],
  tiesU: [[131.5, 20.8, 14], [284, 20.8, 14], [69.5, 329.6, 16], [208.8, 329.6, 16]],
  tiesV: [[25, 49, 14], [25, 173.6, 14], ...at([238.6], [56.6, 176.5, 296.4]).map(([x, y]): [number, number, number] => [x, y, 16]), ...at([277.6, 300, 336.6], [139, 225.6]).map(([x, y]): [number, number, number] => [x, y, 15])],
  taps: [...at([286.8, 349.6], [58.8, 136, 228.8, 306]), [272, 172], [341, 38.4], [340.8, 325.8], [182.6, 241.5], [182.6, 262]],
  screws: [[317.6, 54], [317.6, 310], [50.9, 335.8], [191.6, 335.8], [331.4, 335.8]],
  wells: at([223.5], [227, 256.8, 274.1]),
  press: [[[364, 44], [271, 44], [263, 52], [263, 312], [271, 320], [364, 320]], [[364, 46.6], [272.6, 46.6], [265.6, 53.6], [265.6, 310.4], [272.6, 317.4], [364, 317.4]], [50.6, 302, 86, 309.6], [134.6, 302, 170, 309.6]],
};

export const FARA_R1_V2: CaseStyle = {
  front1: STEEL,
  inner: 'shell',
  trayEnd: OPEN[2],
  back: {
    slots: 7,
    slotW: 104,
    covers: { k: 'bars', p: 7, q: 6, open: 0.37 },
    vent: HEX,
    ventPts: [[97, 35], [181, 35], [181, 61], [193.4, 66], [193.4, 129.6], [181, 134.6], [181, 161], [97, 161], [97, 134.6], [84.6, 129.6], [84.6, 66], [97, 61]],
    ventScrews: [[86.4, 48], [191.8, 48], [86.4, 153], [191.8, 153]],
    cuts: [...([[36, 56], [141, 161]] as Pt[]).flatMap(([a, b]) => [86.4, 191.8].map((u): Hole => pill([u - 2.3, a, u + 2.3, b]))), { r: [150, 189.6, 192.4, 205], rad: 1 }],
  },
  tray: {},
  shroud: { top: [{ r: [24, 34, 262, 176], p: { k: 'hex', p: 7.3, open: 0.6 } }], side: [] },
  front(k, _L, o) {
    const { m } = k;
    const e = STEEL - D;
    // The steel's front, open behind the fans, with rows of slots for both sizes down both sides.
    const mid = 105;
    const slots = ([[45, 95], [101, 151], [160, 210], [218, 268], [276, 326], [334, 384], [390, 416]] as Pt[]).flatMap(([a, b]) => [-62.3, -52.5, 52.5, 62.3].map((s) => pill([mid + s - 2.4, a, mid + s + 2.4, b])));
    k.plate('front', [2, 5, W - 2, FLOOR - 4], e - 1.4, e, m.shell, [{ r: [24.5, 22, 39.4, 415], rad: 3 }, { r: [55.8, 22, 152, 415], rad: 3 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The front's four sides lean in a little; the one on the glass side is mesh as well.
    const len = Math.hypot(D - STEEL, IN);
    const hole: Rect = [8.6, 8.6, len - 0.9, 433];
    const face: Pt[] = [[0, 0.2], [len, LOW], [len, FLOOR - LOW + 1], [0, FLOOR]];
    const glass = k.corner([STEEL + 0.4, 0], [D, IN]);
    k.plate(glass, face, -1.6, 0, m.shell, [{ r: hole }]);
    k.mesh(glass, hole, -0.8, NET, [], 0, m.shell);
    k.plate(k.corner([D, W - IN], [STEEL + 0.4, W]), face.map(([u, v]): Pt => [len - u, v]), -1.6, 0, m.shell);
    const [y0, y1] = [LOW, FLOOR - LOW + 1];
    k.quad([[STEEL + 0.4, 0.3, 0], [D, y0, IN], [D, y0, W - IN], [STEEL + 0.4, 0.3, W]], m.shell);
    // Underneath, a way in for the fingers that pull the front off.
    k.plate('bottom', [[STEEL + 0.4, 0.4], [D - 1, IN], [D - 1, W - IN], [STEEL + 0.4, W - 0.4]], -LOW - 0.6, -LOW + 0.8, m.shell, [{ pts: [[STEEL + 1, 48], [STEEL + 11, 56], [STEEL + 15.6, 62], [STEEL + 15.6, 146], [STEEL + 11, 154], [STEEL + 1, 162]] }]);
    // Its face: the mesh, and beside it the plain strip.
    const net: Rect = [IN + 1.4, 7.6, 162, 437.4];
    k.plate('front', [IN, y0, W - IN, y1], -1.6, 0, m.shell, [{ r: net }]);
    k.mesh('front', net, -0.8, NET, [], 0, m.shell);
    // Behind the mesh a plate with large hexagonal holes, except where the badge sits.
    const [u0, v0] = [106.5, 346.5];
    const lim: Rect = [24.5, 22, 152, 415];
    const cells: Hole[] = [];
    for (let j = -11; j <= 2; j++) for (let i = -3; i <= 2; i++) {
      const [u, v] = [u0 + (i + (j % 2 ? 0.5 : 0)) * 33.8, v0 + j * 29.4];
      const pts = Array.from({ length: 6 }, (_, n): Pt => [u + 17.6 * Math.sin((n * Math.PI) / 3), v - 17.6 * Math.cos((n * Math.PI) / 3)]).map(([a, b]): Pt => [Math.max(lim[0], Math.min(lim[2], a)), Math.max(lim[1], Math.min(lim[3], b))]);
      const [w, h] = [0, 1].map((q) => Math.max(...pts.map((p) => p[q]!)) - Math.min(...pts.map((p) => p[q]!))) as Pt;
      if ((i || j) && w > 6 && h > 6) cells.push({ pts: pts.filter((p, n) => { const q = pts[(n + 5) % 6]!; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5; }) });
    }
    k.plate('front', [IN + 1.6, 7, 162.6, 438], -4.6, -2.6, o.white ? k.paint(k.shade(-0.14)) : m.shell, cells);
    const six = Array.from({ length: 6 }, (_, n): Pt => [u0 + 15.8 * Math.sin((n * Math.PI) / 3), v0 - 15.8 * Math.cos((n * Math.PI) / 3)]);
    k.plate('front', six, -0.6, 0.1, o.white ? m.trim : k.paint('#0d0e10', { roughness: 0.3 }));
    snowflake(k, 'front', u0, v0, 28.6, 0.1, o.white ? '#7d8288' : '#c9ced6');
    // The strip: a large square button, a small one, a light, three USB ports and one for a headset.
    const u = 180.6;
    k.box('front', [161.9, y0 + 3, 162.3, y1 - 3], 0, 0.06, m.dark);
    const square = (v: number, a: number, w: number) => {
      k.plate('front', [u - a, v - a, u + a, v + a], 0, 0.5, w > 1 ? k.paint('#5b5f64', { metalness: 0.5, roughness: 0.4 }) : m.dark, [], 0.8);
      k.plate('front', [u - a + w, v - a + w, u + a - w, v + a - w], 0.5, 1, m.shell, [], 0.5);
    };
    square(51, 8.8, 1.3);
    square(82, 5.4, 0.4);
    k.disc('front', u, 99, 1, 0, 0.2, m.dark);
    ports(k, 'front', 'v', u, [['usb', 123.6], ['usb', 149.8], ['usb', 175.8], ['jack', 198.4]], 0);
    for (const [s, v] of [['SS', 123.6], ['SS', 149.8], ['2.0', 175.8]] as [string, number][]) k.text('front', s, u + 10, v, 3, 0.05, { color: '#8d9197', turn: -Math.PI / 2 });
  },
  top(k) {
    const { m } = k;
    // The filter laid in the lid's opening, and the steel's holes under it, with slots for the fans' screws down both sides.
    const lid: Rect = [21.4, 14, 322.6, 196];
    k.plate('top', [0, 0.4, STEEL, W - 0.4], -1.4, 0, m.shell, [{ r: lid, rad: 5 }], 0.6);
    k.plate('top', [lid[0] + 0.3, lid[1] + 0.3, lid[2] - 0.3, lid[3] - 0.3], -1.2, -0.4, m.dark, [{ r: [lid[0] + 2, lid[1] + 2, lid[2] - 2, lid[3] - 2], rad: 4 }], 4.6);
    k.mesh('top', [lid[0] + 1.8, lid[1] + 1.8, lid[2] - 1.8, lid[3] - 1.8], -0.8, FINE, [], 0, m.dark);
    const field: Rect = [34, 60, 311, 151];
    const rows = [42.7, 52.5, 157.5, 167.3].flatMap((z) => Array.from({ length: 5 }, (_, i) => pill([36 + i * 55, z - 2.4, 86 + i * 55, z + 2.4])));
    k.plate('top', [1, 1.4, STEEL - 2, W - 1.4], -4, -2.8, m.shell, [{ r: field }, ...rows]);
    k.mesh('top', field, -3.4, HEX, [], 0, m.shell);
    line(k, 'top', box([31, 27, 314, 184]), -2.8, 1);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  bottom(k) {
    const { m } = k;
    // The filter's opening under the power supply, and four rows of keyholes for the drive cage's two places.
    const net: Rect = [23.6, 41.6, 180.6, 169.4];
    const xs = [214, 242.4, 308, 336.4];
    const key = (x: number, z: number): Hole => ({ pts: [[x - 3.6, z - 1.6], [x - 1.6, z - 3.6], [x + 1.6, z - 3.6], [x + 3.6, z - 1.6], [x + 3.6, z + 1.6], [x + 1.8, z + 3.6], [x + 1.8, z + 9], [x - 1.8, z + 9], [x - 1.8, z + 3.6], [x - 3.6, z + 1.6]] });
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [
      { r: [31, 49, 173, 162], rad: 3 },
      ...xs.flatMap((x) => [...[48.4, 77.4, 121.6, 152.6].map((z) => key(x, z)), { c: [x, 96.4] as Pt, rad: 1.6 }, ...[66.6, 140].map((z): Hole => ({ c: [x, z], rad: 3.4 }))]),
    ], 0.6);
    k.mesh('bottom', [31, 49, 173, 162], -0.8, { k: 'hex', p: 7.6, open: 0.6 }, [], 3, m.shell);
    for (const r of [[19, 34, 367, 176], [206, 43.4, 251, 166.4], [300, 43.4, 345, 166.4]] as Rect[]) line(k, 'bottom', box(r), 0, 1);
    k.plate('bottom', net, 0, 0.8, m.dark, [{ r: [net[0] + 4, net[1] + 4, net[2] - 4, net[3] - 4], rad: 5 }], 9);
    k.mesh('bottom', [net[0] + 4, net[1] + 4, net[2] - 4, net[3] - 4], 0.4, FINE, [], 5, m.dark);
    for (const z of [66.6, 141.8]) for (const x of [19, 179.6]) k.box('bottom', [x - 3, z - 7.4, x + 3, z + 7.4], 0.8, 1.6, m.shell);
    for (const x of [56.6, 142.4]) for (const z of [41.6, 167.4]) k.box('bottom', [x - 7.4, z - 3, x + 7.4, z + 3], 0.8, 1.6, m.shell);
    for (const [x, z] of [[5, 60], [5, 149], [80, 189], [311, 189], [375, 10], [375, 199]] as Pt[]) screw(k, 'bottom', x, z, 0, 2.4);
    // Four round black feet, hollow in the middle, with rubber rims.
    for (const [x, z] of at([33.6, 345.6], [19.8, W - 19.8])) {
      k.disc('bottom', x, z, 19.4, 0, 9.4, k.paint('#1b1c1e', { roughness: 0.35 }), 18.6);
      k.disc('bottom', x, z, 11, 9.4, 9.6, m.rubber);
      k.ring('bottom', x, z, 15.6, 2.9, 9.6, m.rubber);
      k.disc('bottom', x, z, 3.4, 9.6, 10.4, m.metal);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR - 0.4), -5.4, -4, m.shell, [{ r: u(...OPEN), rad: 2 }], 1);
      for (const [a, b] of [[13.6, 9.2], [96, 9.2], [286.6, 9.2], [369, 9.2], [8.9, 430], [369, 433]] as Pt[]) screw(k, f, x(a), b, -4, 3.4);
      k.disc(f, x(346.6), 9.2, 3.6, -4, -3.9, m.dark);
      for (const [a, b] of at([10.6, 370], [37, 406])) k.disc(f, x(a), b, 1.8, -4, -3.9, m.dark);
      for (const y of [76, 367]) k.disc(f, x(371), y, 3.4, -4, -1.6, m.rubber, 2.8);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 1.4, STEEL - 0.3, FLOOR], -4, 0, [18, 22, 23.6, 23], 1);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The shroud goes on past the front fans along the glass, up to the frame.
    k.plate('side', [300, SHROUD, OPEN[2] + 4, FLOOR - 3], -7, -5.6, m.shell);
    if (o.rad !== 'front') k.plate('top', [300, 26, OPEN[2] + 4, W - 6], -SHROUD - 1.4, -SHROUD, m.shell, [{ r: [346, 34, OPEN[2] + 1, 178], rad: 2 }]);
    // Behind the tray: a plate each for two small drives, on a thumbscrew and a tongue.
    const dent = k.paint(k.shade(-0.3));
    for (const a of [32.6, 116.4]) {
      k.plate('tray', [a, 201, a + 75.2, 305.4], -7, -5.6, m.shell, [], 3);
      k.plate('tray', [[a + 18, 201.4], [a + 27, 191], [a + 46, 191], [a + 58, 201.4]], -7, -5.6, m.shell);
      thumb(k, 'tray', a + 36.6, 195, -4);
      line(k, 'tray', box([a + 13, 221.6, a + 62, 284.7]), -7.3, 0.9);
      for (const [x, y] of at([a + 6, a + 68.4], [215, 292])) k.disc('tray', x, y, 3, -7.4, -7, dent);
    }
    // The drive cage: at the front as sold, further back beside a long radiator.
    const c0 = o.rad === 'front' ? 182 : 210.6;
    const [c1, y0, y1] = [c0 + 102, 383, 440];
    for (const a of [c0, c1 - 1.4]) k.plate('back', [8, y0, 150, y1], -a - 1.4, -a, m.shell, [{ r: [24, y0 + 8, 60, y0 + 14], rad: 2 }, { r: [96, y0 + 8, 132, y0 + 14], rad: 2 }, { r: [24, y1 - 18, 60, y1 - 12], rad: 2 }, { r: [96, y1 - 18, 132, y1 - 12], rad: 2 }]);
    k.plate('top', [c0, 8, c1, 150], -y0 - 1.4, -y0, m.shell, at([c0 + 16, c1 - 16], [32, 74, 116]).map((c): Hole => ({ c, rad: 2 })));
    k.box('top', [c0 + 4, 10, c1 - 4, 146], -y1 + 8, -y1 + 12, m.dark);
    // On the back: the pressed field round the fan, the edge of the card slots' recess, and the upright pair beside it.
    line(k, 'back', [[93, 33], [185, 33], [185, 61], [196, 61], [196, 135], [185, 135], [185, 163.4], [93, 163.4], [93, 135], [82, 135], [82, 61], [93, 61]], 0, 1);
    line(k, 'back', [[30, 192], [80, 192], [84, 188.6], [137, 188.6], [139.6, 191], [139.6, 330], [30, 330]], 0, 1.4);
    k.plate('back', [146.6, 206.6, 196.6, 330], 0, 0.9, m.shell, at([161, 181.8], Array.from({ length: 14 }, (_, i) => 216.6 + i * 7.05)).map(([z, y]): Hole => ({ r: [z, y, z + 6, y + 2.6] })), 2);
    for (const z of [157.4, 178]) for (const y of [318, 323.6]) k.box('back', [z, y, z + 14.6, y + 1.4], 0.9, 1, m.dark);
    k.box('back', [170.4, 208, 171, 327], 0.9, 1, m.dark);
    k.plate('back', [157.6, 204.4, 170, 209], 0, 1.6, m.metal);
    thumb(k, 'back', 172, 179.4, 5);
    for (const [z, y] of [[20.7, 5.6], [104, 6], [187, 5.5], [20.6, 36.6], [80, 28.4], [21, 177], [81, 167.4], [146, 171.8], [21.4, 318], [147, 334.8], [52, 345], [155.3, 344.6], [191.6, 426]] as Pt[]) (k.disc('back', z, y, 3.2, 0, 1, m.dark, 2.7), k.disc('back', z, y, 1.2, 1, 1.1, m.metal));
    for (const [z, y] of [[9.5, 24], [198.6, 24], [10, 419], [200, 418.6]] as Pt[]) thumb(k, 'back', z, y, 6);
    for (const z of [9, W - 11]) (k.plate('back', [z - 4.6, 185, z + 4.6, 256], 0, 2.6, m.shell, [], 4), k.plate('back', [z - 2, 189, z + 2, 252], 2.6, 5, m.shell, [], 1.8));
  },
};
