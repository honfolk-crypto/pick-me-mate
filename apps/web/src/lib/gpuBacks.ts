/**
 * The backplate of each graphics card line: its colour, the cut-outs over the fins, the small slots, the bracket or
 * screws behind the chip, and everything printed on it. Traced from straight-on photos (docs/GPU_LOOKS.md);
 * gpuStyles.ts turns it into the model.
 *
 * Positions are read straight off the photo, which has the bracket on the left and the slot contacts at the top: x runs
 * to the far end, y down to the top edge. `box` is the backplate in that photo, so one drawing suits every length.
 */
import type { GpuLookId } from './gpuLookList';
import type { Pt } from './gpuShapes';
import type { Finish } from './gpuShrouds';
import { amdArrow, both, diamondS, dragonFoil, dragonMark, dragonShield, hornMark, falcon, ASUS, fox, icon, pnyMark, pulseWord, ROG, steelLegend, taichi, tuf, xfxWord, challenger, type Draw } from './gpuBadges';

export interface TextOpts {
  /** Turned this many degrees clockwise. */
  rot?: number;
  /** Canvas font style and weight. */
  style?: string;
  /** Narrow or widen the letters. */
  stretch?: number;
  /** Outline only, this wide. */
  hollow?: number;
}

export interface BackPen {
  fans: number;
  len: number;
  /** 'GEFORCE RTX', 'RADEON' or 'INTEL ARC', and the chip's own number ('5070 Ti'). */
  family: string;
  chip: string;
  /** Read positions off another photo from here on (the line's two fan card): the backplate's box in it. */
  from(x0: number, y0: number, x1: number, y1: number): void;
  /** A big cut-out showing the fins. */
  window(...p: Pt[]): void;
  /** A small slot, dark inside. */
  slot(...p: Pt[]): void;
  /** Screws, plain or with a coloured washer. */
  screws(at: Pt[], washer?: string): void;
  /** The sprung X bracket behind the chip, by its outer corners. */
  spring(x0: number, y0: number, x1: number, y1: number, colour?: string): void;
  /** The fan on the backplate side. */
  fan(x: number, y: number, r: number): void;
  /** A thin raised piece, or 'lamp' for one that lights up. */
  raise(colour: string, fin: Finish, ...p: Pt[]): void;
  /** Printing. Widths are in photo pixels; text and marks are placed by their middle and never stretched. */
  poly(colour: string, ...p: Pt[]): void;
  line(colour: string, w: number, ...p: Pt[]): void;
  text(s: string, x: number, y: number, w: number, colour: string, o?: TextOpts): void;
  mark(d: Draw, x: number, y: number, size: number, colour: string): void;
  /** What is printed from here on lies over the cut-outs too (MSI's dragon). */
  over(): void;
}

type Gap = [x0: number, x1: number, deep: number, lean?: number];

export interface Back {
  col: string;
  fin?: Finish;
  box: [x0: number, y0: number, x1: number, y1: number];
  /** Corners: cut this many mm (4 when left out), or rounded. */
  cut?: number;
  round?: number;
  /** Rounded this much at the far end only. */
  far?: number;
  /** Drawn for a white card already: its colours stay as they are. */
  pale?: 1;
  /** The board leaves this share of the height free along the top edge, where fins reach the plate and show through its slots. */
  board?: number;
  /** A bare circuit board, which ends at this share of the card's length. */
  bare?: number;
  /** No gap in the edge for the power plug. */
  closed?: 1;
  /** Or a wider, deeper gap there: [start, end, depth] as shares of the length and height, and how many mm its ends slant. */
  gap?: Gap | ((chip: string) => Gap | undefined);
  draw(b: BackPen): void;
}

const W = '#e4e6e9';
const RED = '#d3262f';
const TURN = Math.PI / 180;

/** Rounded or cut rectangle. */
const rr = (x0: number, y0: number, x1: number, y1: number, r: number): Pt[] =>
  ([[x0 + r, y0 + r, 180], [x1 - r, y0 + r, 270], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90]] as const).flatMap(([x, y, a]) =>
    [0, 30, 60, 90].map((d): Pt => [x + Math.cos((a + d) * TURN) * r, y + Math.sin((a + d) * TURN) * r]),
  );
const cutBox = (x0: number, y0: number, x1: number, y1: number, c: number): Pt[] => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
const arcAt = (x: number, y: number, r: number, a0: number, a1: number): Pt[] => Array.from({ length: 11 }, (_, i): Pt => [x + Math.cos((a0 + ((a1 - a0) * i) / 10) * TURN) * r, y + Math.sin((a0 + ((a1 - a0) * i) / 10) * TURN) * r]);
const disc = (x: number, y: number, r: number, n = 48): Pt[] => Array.from({ length: n }, (_, i): Pt => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r]);

/** A convex outline filled with slanted bars: what is left of it inside each strip. `deg` is the bars' direction. */
export function hatch(p: Pt[], deg: number, w: number, gap: number): Pt[][] {
  const [nx, ny] = [-Math.sin(deg * TURN), Math.cos(deg * TURN)];
  const d = ([x, y]: Pt) => x * nx + y * ny;
  const clip = (q: Pt[], at: number, s: 1 | -1): Pt[] =>
    q.flatMap((a, i): Pt[] => {
      const b = q[(i + 1) % q.length]!;
      const [da, db] = [(d(a) - at) * s, (d(b) - at) * s];
      const hit: Pt = [a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)];
      return da >= 0 ? (db >= 0 ? [a] : [a, hit]) : db >= 0 ? [hit] : [];
    });
  const ds = p.map(d);
  const out: Pt[][] = [];
  for (let a = Math.min(...ds) + gap / 2; a < Math.max(...ds) - w * 0.4; a += w + gap) {
    const q = clip(clip(p, a, 1), a + w, -1);
    const size = Math.abs(q.reduce((s, [x, y], i) => s + x * q[(i + 1) % q.length]![1] - q[(i + 1) % q.length]![0] * y, 0)) / 2;
    if (q.length > 2 && size > 10) out.push(q);
  }
  return out;
}

/** ZOTAC GAMING's horns, in outline. */
const hornLines: Draw = (g, ink) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.075;
  for (const p of [...both([[-0.4, -0.95], [-0.62, -0.42], [-0.74, -0.2], [-0.62, 0.08], [-0.02, 0.7], [-0.02, 0.42], [-0.3, 0.08], [-0.44, -0.2], [-0.4, -0.95]]), ...both([[-0.74, 0.42], [-0.34, 0.5], [-0.04, 0.9], [-0.44, 0.76], [-0.74, 0.42]])]) {
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.stroke();
  }
};
/** A toothed wheel in outline from angle a0 to a1 (degrees, clockwise from the right), with a shaft hole or three-way spokes. */
const gear = (teeth: number, a0 = 0, a1 = 360, spokes = false): Draw => (g, ink) => {
  g.strokeStyle = ink;
  g.lineWidth = spokes ? 0.045 : 0.075;
  g.lineJoin = 'round';
  const path = (p: Pt[], close: boolean) => {
    g.beginPath();
    for (const [a, r] of p) g.lineTo(Math.cos(a * TURN) * r, Math.sin(a * TURN) * r);
    if (close) g.closePath();
    g.stroke();
  };
  const n = teeth * 4;
  path(Array.from({ length: n }, (_, i): Pt => [((i + 0.5) / n) * 360, i % 4 < 2 ? 0.96 : 0.8]).filter(([a]) => a >= a0 && a <= a1), a1 - a0 === 360);
  if (!spokes) return path(Array.from({ length: 25 }, (_, i): Pt => [a0 + ((a1 - a0) * i) / 24, 0.4]), a1 - a0 === 360);
  for (const mid of [150, 270, 30]) {
    const side = (r: number, half: number) => Array.from({ length: 9 }, (_, i): Pt => [mid - half + (half * i) / 4, r]);
    path([...side(0.72, 48), ...side(0.36, 38).reverse()], true);
  }
};

const amd = (b: BackPen, x: number, y: number, w: number, col: string) => {
  // 'AMD' with its arrow over 'RADEON', w wide; Intel cards carry their own name.
  if (b.family !== 'RADEON') return b.text(b.family, x, y, w, col, { style: '800', stretch: 1.25 });
  b.text('AMD', x - w * 0.17, y - w * 0.13, w * 0.62, col, { style: '900', stretch: 1.15 });
  b.mark(amdArrow, x + w * 0.36, y - w * 0.13, w * 0.23, col);
  b.text('RADEON', x, y + w * 0.14, w, col, { style: '800', stretch: 1.25 });
};
/** The four screws of a plain cooler mount. */
const four = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];

/** Fine slanted brushing over a black plate that ends at (x1, y1); each stroke runs `dx` along and `dy` down. */
function brushing(b: BackPen, x1: number, y1: number, dx: number, dy: number, x0 = 0, y0 = 0) {
  for (let i = 0; i < 46; i++) {
    const [x, y] = [x0 + 15 + ((i * 397) % (x1 - x0 - dx)), y0 + 10 + ((i * 211) % (y1 - y0 - 20))];
    b.line(i % 3 ? '#292a2e' : '#25262a', 2, [x, y], [x + dx, y - dy]);
  }
}

/** MSI Gaming: the dragon over a cut-out crossed by two slanted bars. */
function msiGaming(b: BackPen) {
  if (b.fans < 3) {
    b.from(0, 0, 1138, 540);
    brushing(b, 1138, 540, 280, 160);
    const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1138 - x, 1525 - y]);
    b.text(b.family, 356, 39, 425, W, { style: '700' });
    b.poly('#c9cbce', ...q([502, 1382], [725, 1382], [725, 1418], [502, 1418]));
    for (let i = 0; i < 40; i++) b.line('#16171a', 1 + (i % 3), ...q([516 + i * 5, 1394], [516 + i * 5, 1407]));
    b.screws(q([484, 1198]), '#c9cbce');
    b.window(...q([106, 1050], [280, 1050], [340, 1076], [70, 1172], [70, 1090]));
    b.window(...q([70, 1198], [200, 1152], [420, 1068], [455, 1090], [455, 1172], [200, 1300], [70, 1276]));
    b.window(...q([70, 1308], [176, 1326], [96, 1440], [70, 1440]));
    b.window(...q([455, 1218], [455, 1420], [392, 1470], [140, 1470]));
    b.over();
    b.mark(dragonFoil, 1138 - 290, 1525 - 1195, 340, W);
    return;
  }
  b.from(45, 915, 1378, 1410);
  brushing(b, 1378, 1410, 330, 190, 45, 915);
  const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1423 - x, 2325 - y]);
  b.text(b.family, 320, 1338, 358, W, { style: '700' });
  b.text('GAMING', 646, 1323, 38, W, { rot: 90, style: '700' });
  b.text('SILENT', 634, 1323, 34, W, { rot: 90, style: '700' });
  b.poly('#c9cbce', ...q([1140, 1316], [1323, 1316], [1323, 1348], [1140, 1348]));
  for (let i = 0; i < 40; i++) b.line('#16171a', 1 + (i % 3), ...q([1152 + i * 4, 1327], [1152 + i * 4, 1338]));
  b.screws(q([733, 1394]));
  // Cut-outs between two slanted bars, the shiny dragon lying over them.
  b.window(...q([140, 960], [425, 960], [500, 1010], [200, 1090], [115, 1120], [115, 985]));
  b.window(...q([115, 1170], [230, 1120], [545, 1040], [628, 1096], [628, 1115], [360, 1262], [115, 1230]));
  b.window(...q([115, 1262], [300, 1275], [180, 1368], [140, 1368], [115, 1340]));
  b.window(...q([628, 1160], [628, 1300], [505, 1368], [250, 1368]));
  b.over();
  b.mark(dragonFoil, 1423 - 365, 2325 - 1120, 400, W);
}

const PULSE_BLACK = '#202124';
const PULSE_RED = '#b3272d';
/** Sapphire Pulse, RX 7000: the heartbeat right across the plate. */
function pulse7(b: BackPen) {
  const R = '#b3474c';
  if (b.fans > 2) {
    b.from(42, 602, 612, 820);
    b.line(R, 4, [42, 691], [85, 691], [103, 719], [122, 662], [130, 672], [148, 628], [175, 716], [182, 691], [430, 691]);
    b.spring(187, 613, 344, 768, '#b9b4ac');
    b.mark(pulseWord, 110, 730, 104, W);
    b.text('RADEON', 494, 691, 84, R, { style: '800', stretch: 1.2 });
    for (const q of hatch([[62, 627], [106, 627], [100, 639], [58, 639]], 125, 7, 7)) b.slot(...q);
    for (const q of hatch([[366, 654], [400, 654], [394, 667], [360, 667]], 125, 7, 7)) b.slot(...q);
    for (const q of hatch([[488, 650], [527, 650], [520, 668], [480, 668]], 125, 7, 6)) b.slot(...q);
    for (const q of hatch([[412, 727], [450, 727], [442, 748], [402, 748]], 125, 7, 6)) b.slot(...q);
    for (const q of hatch([[555, 625], [588, 625], [588, 775], [555, 775]], 125, 15, 7)) b.window(...q);
    for (let i = 0; i < 5; i++) b.slot([64 + i * 71, 798], [122 + i * 71, 798], [134 + i * 71, 810], [76 + i * 71, 810]);
    return;
  }
  if (b.len < 265) {
    b.from(674, 586, 1260, 840);
    b.line(R, 6, [676, 690], [694, 690], [709, 735], [735, 672], [745, 706], [764, 638], [792, 724], [803, 690], [1002, 690]);
    b.spring(824, 612, 975, 770, '#4a4a4d');
    b.text('RADEON', 1070, 691, 120, R, { style: '800', stretch: 1.2 });
    b.mark(pulseWord, 960, 802, 116, W);
    for (const [y, x] of [[655, 1062], [722, 1068]] as const) for (const q of hatch([[x - 20, y - 12], [x + 40, y - 12], [x + 24, y + 13], [x - 36, y + 13]], 125, 9, 6)) b.slot(...q);
    for (const q of hatch([[1160, 605], [1233, 605], [1240, 690], [1240, 820], [1160, 820]], 135, 22, 11)) b.window(...q);
    for (let i = 0; i < 5; i++) b.slot([720 + i * 78, 822], [778 + i * 78, 822], [790 + i * 78, 832], [732 + i * 78, 832]);
    return;
  }
  b.line('#55575c', 1.2, [850, 356], [705, 356], [692, 386], [692, 470], [704, 482], [830, 482]);
  b.line('#55575c', 1.2, [985, 356], [1205, 356], [1228, 374], [1228, 462], [1212, 480], [1075, 480]);
  b.line('#55575c', 1.2, [1142, 358], [1038, 492]);
  b.line(R, 5, [690, 420], [706, 420], [717, 392], [743, 457], [766, 400], [770, 410], [790, 347], [822, 446], [832, 420], [1110, 420]);
  b.spring(835, 348, 970, 485, '#4a4a4d');
  b.mark(pulseWord, 776, 494, 110, W);
  b.text('RADEON', 1178, 420, 92, '#c96a6c', { style: '800', stretch: 1.2 });
  for (const y of [368, 481]) for (const q of hatch([[1130, y - 7], [1158, y - 7], [1148, y + 7], [1120, y + 7]], 125, 7, 6)) b.slot(...q);
  // Trapezoids leaning in turn along the edge.
  const x = [722, 806, 893, 975, 1038, 1090];
  for (let i = 0; i < 5; i++) {
    const [a, c, s] = [x[i]! + 4, x[i + 1]! - 4, i % 2 ? 1 : -1];
    b.slot([a + (s > 0 ? 0 : 22), 518], [c - (s > 0 ? 22 : 0), 518], [c, 542], [a, 542]);
  }
}

/** Sapphire Pulse, RX 9000. */
function pulse9(b: BackPen) {
  if (b.fans < 3 && b.chip === '9070') {
    b.from(0, 0, 1258, 540);
    const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1374 - x, 556 - y]);
    // Fine etched lines and slashes across the plate.
    const G = '#34353a';
    for (const p of [[[470, 470], [620, 320], [730, 210]], [[1040, 170], [1130, 95]], [[640, 500], [700, 440], [860, 440]], [[1150, 380], [1160, 340], [1250, 340]], [[1190, 540], [1310, 420], [1370, 420]], [[1090, 500], [1200, 480], [1370, 300]], [[560, 170], [640, 110]]] as Pt[][]) b.line(G, 2, ...q(...p));
    for (const [x, y] of [[640, 160], [1340, 380], [1290, 180], [560, 460], [1110, 60 + 130]] as const) b.poly('#15161a', ...q([x, y], [x + 34, y - 34], [x + 34, y - 22], [x, y + 12]));
    b.line(PULSE_RED, 13, ...q([1374, 92], [1282, 186], [1312, 252], [1176, 182], [1246, 308], [1204, 288], [1260, 408], [1092, 322], [1070, 384], [905, 554]));
    b.mark(pulseWord, 1374 - 1012, 556 - 198, 252, W);
    amd(b, 1374 - 670, 556 - 322, 206, W);
    b.spring(1374 - 1112, 556 - 546, 1374 - 822, 556 - 256, '#5a4f49');
    for (const p of hatch(q([200, 84], [330, 84], [418, 172], [172, 172], [172, 112]), 130, 50, 18)) b.window(...p);
    b.window(...q([182, 198], [446, 198], [460, 212], [460, 372], [186, 372], [174, 360], [174, 330], [192, 300], [174, 270], [174, 206]));
    for (const p of hatch(q([172, 400], [462, 400], [462, 450], [420, 490], [212, 490], [172, 450]), 130, 50, 18)) b.window(...p);
    b.line('#3a3b40', 3, ...q(...rr(152, 66, 480, 508, 40)), ...q([328, 66]));
    b.line('#3a3b40', 2.5, ...q([890, 38], [1312, 38], [1282, 104], [848, 104], [890, 38]));
    for (const p of hatch(q([885, 48], [1302, 48], [1280, 96], [862, 96]), 125, 46, 14)) b.slot(...p);
    b.screws(q([156, 58], [156, 516], [802, 64], [1360, 62], [510, 542], [1250, 541]), '#1b1c1f');
    b.screws(q([508, 242], [964, 128]));
    return;
  }
  if (b.fans < 3) {
    b.from(46, 597, 621, 846);
    b.screws(four(210, 608, 318, 717));
    b.line('#3a3b40', 1, [90, 660], [120, 632], [200, 632]);
    b.line('#3a3b40', 1, [240, 800], [290, 760], [290, 700]);
    b.line(PULSE_RED, 6, [503, 598], [402, 703], [336, 662], [362, 716], [345, 711], [374, 773], [309, 740], [326, 771], [272, 824]);
    amd(b, 122, 706, 104, W);
    b.mark(pulseWord, 176, 799, 110, W);
    b.window([522, 625], [570, 625], [583, 640], [583, 682]);
    b.window([480, 625], [506, 625], [583, 697], [583, 810], [570, 824], [550, 824], [466, 742], [466, 640]);
    b.window([466, 757], [533, 824], [480, 824], [466, 810]);
    for (const q of hatch([[118, 828], [308, 828], [314, 839], [110, 839]], 120, 22, 8)) b.slot(...q);
    return;
  }
  b.line('#3a3b40', 1, [905, 470], [985, 470], [1040, 420]);
  b.line('#3a3b40', 1, [700, 350], [760, 350], [790, 380]);
  b.line(PULSE_RED, 7, [678, 515], [712, 457], [750, 480], [722, 383], [792, 419], [868, 325]);
  b.spring(787, 329, 903, 444, '#3b3134');
  amd(b, 965, 420, 86, W);
  b.mark(pulseWord, 824, 471, 104, W);
  for (const q of hatch([[1052, 364], [1070, 347], [1230, 347], [1238, 356], [1238, 386], [1052, 386]], 130, 25, 8)) b.window(...q);
  b.window(...rr(1052, 397, 1236, 470, 6));
  for (const q of hatch([[1052, 480], [1238, 480], [1238, 505], [1226, 517], [1092, 517]], 130, 25, 8)) b.window(...q);
  for (const q of hatch([[712, 510], [890, 510], [885, 530], [706, 530]], 125, 13, 6)) b.slot(...q);
}

/** ZOTAC: horns, slanted name, two hooks and a field of slits beside a crossed window. */
function zotac2(b: BackPen, ink: string, washer?: string) {
  b.mark(hornLines, 766, 122, 92, ink);
  b.text(b.family, 916, 140, 188, ink, { rot: -45, style: '700' });
  b.line(ink, 1.6, [790, 279], [852, 212]);
  b.poly(ink, [970, 18], [1052, 18], [1000, 76], [986, 76], [1008, 44], [952, 44]);
  b.poly(ink, [882, 216], [896, 216], [872, 247], [930, 247], [900, 276], [828, 276]);
  b.text('ZOTAC GAMING', 1249, 148, 78, ink, { rot: -90, style: '900', stretch: 0.8 });
  b.screws(four(825, 60, 952, 186), washer);
  for (const q of hatch([[990, 96], [1012, 90], [1062, 150], [1062, 262], [1000, 250], [935, 180]], 45, 6, 8)) for (const r of hatch(q, -45, 42, 7)) b.slot(...r);
  b.window([1088, 26], [1192, 26], [1206, 42], [1131, 120]);
  b.window([1073, 42], [1116, 132], [1073, 176]);
  b.window([1216, 60], [1216, 215], [1141, 131]);
  b.window([1073, 196], [1129, 143], [1206, 232], [1176, 266], [1073, 266]);
  b.slot([1229, 90], [1236, 98], [1236, 230], [1229, 236]);
}

/** The band of fine lines looping over PNY's big plates, in a box. */
function pnyBand(b: BackPen, x0: number, y0: number, x1: number, y1: number) {
  const outer: Pt[] = [[400, 125], [330, 0], [195, 0], [95, 8], [25, 60], [0, 120], [15, 180], [75, 225], [165, 238], [245, 225], [325, 180], [415, 100], [505, 30], [555, 5], [582, 7], [575, 35], [535, 80], [465, 115], [400, 125]];
  const inner: Pt[] = [[400, 125], [330, 55], [195, 14], [115, 28], [62, 62], [42, 100], [55, 135], [110, 160], [180, 165], [245, 150], [310, 112], [385, 62], [465, 25], [540, 8], [582, 7], [548, 40], [505, 65], [455, 82], [400, 90]];
  const bend = (p: Pt[]): Pt[] =>
    p.slice(0, -1).flatMap((b1, i) => {
      const [a, c, d] = [p[Math.max(0, i - 1)]!, p[i + 1]!, p[Math.min(p.length - 1, i + 2)]!];
      return [0, 0.25, 0.5, 0.75].map((t): Pt => [0, 1].map((k) => 0.5 * (2 * b1[k]! + (c[k]! - a[k]!) * t + (2 * a[k]! - 5 * b1[k]! + 4 * c[k]! - d[k]!) * t * t + (3 * b1[k]! - a[k]! - 3 * c[k]! + d[k]!) * t * t * t)) as Pt);
    });
  for (let i = 0; i < 12; i++) b.line('#060607', 2.6, ...bend(outer.map(([x, y], j): Pt => [x0 + ((x + ((inner[j]![0] - x) * i) / 11) / 582) * (x1 - x0), y0 + ((y + ((inner[j]![1] - y) * i) / 11) / 238) * (y1 - y0)])));
}

/** PNY's plate with the big arrow, each size from its own picture; the EPIC-X has the arrow outlined in silver. */
function pny(b: BackPen, argb: boolean) {
  const name = `${b.family} ${b.chip}`;
  const MARKS = '#75777b';
  if (b.fans === 1) {
    // The one fan card: a plain plate with two corners cut, the names in the middle.
    b.from(77, 107, 897, 787);
    b.text(name, 492, 379, 730, W, { style: '700' });
    b.mark(pnyMark, 708, 474, 300, W);
    b.text('CE  FC  UK  CA', 377, 179, 370, MARKS, { style: '400' });
    b.screws(four(274, 282, 546, 554), '#141516');
    b.screws([[117, 126], [862, 192], [105, 680], [876, 688]]);
    return;
  }
  if (b.fans === 2) {
    // The two fan cards: the name right across, four sunk screws and an arrow cut into the far end.
    if (b.chip === '5050') {
      b.from(61, 100, 897, 568);
      b.text(name, 366, 274, 560, W, { style: '700' });
      b.mark(pnyMark, 527, 350, 238, W);
      b.text('CE  FC  UK  CA', 280, 130, 290, MARKS, { style: '400' });
      b.screws(four(204, 210, 408, 413), '#141516');
      b.screws([[87, 116], [875, 139], [644, 143], [453, 127], [77, 508], [453, 515], [655, 515], [875, 545]]);
      b.window([673, 262], [686, 253], [775, 342], [686, 430], [673, 415]);
      b.window([690, 198], [718, 170], [838, 170], [866, 198], [866, 305], [770, 215], [690, 215]);
      b.window([688, 468], [775, 468], [866, 380], [866, 490], [838, 514], [718, 514]);
      return;
    }
    b.from(115, 1265, 1084, 1694);
    b.text(name, 420, 1451, 588, W, { style: '700' });
    b.mark(pnyMark, 600, 1520, 224, W);
    b.screws(four(252, 1349, 446, 1541), '#1b1c1f');
    b.screws([[272, 1280], [484, 1280], [664, 1293], [1062, 1291], [337, 1645], [484, 1645], [675, 1645], [1062, 1671], [129, 1640]]);
    b.window([723, 1386], [745, 1366], [882, 1492], [748, 1615], [723, 1592]);
    b.window([795, 1326], [818, 1307], [988, 1307], [1047, 1367], [1047, 1467], [900, 1326]);
    b.window([784, 1675], [968, 1675], [992, 1660], [1047, 1604], [1047, 1512], [890, 1655], [784, 1655]);
    b.text('CE  FC  UK  CA', 903, 1283, 250, '#6f7278', { style: '400' });
    return;
  }
  if (!argb) {
    b.text('CE  FC  UK  CA', 883, 182, 155, MARKS, { rot: 90, style: '400' });
    if (b.chip.startsWith('5070')) {
      const ti = b.chip !== '5070';
      b.from(40, 88, 898, 389);
      pnyBand(b, 55, 110, 637, 348);
      b.spring(256, 128, 375, 312, '#2f3033');
      b.text(name, ti ? 233 : 222, 371, ti ? 376 : 340, W, { style: '700' });
      b.mark(pnyMark, 551, 295, 144, W);
      b.screws([[88, 97], [200, 97], [390, 97], [ti ? 511 : 468, 104], [60, 346], [200, 346], [390, 346], [ti ? 536 : 492, 346], [861, 125], [861, 341]]);
      b.window([656, 180], [672, 160], [755, 237], [672, 317], [656, 300]);
      b.window([705, 118], [820, 118], [868, 165], [868, 222], [780, 133], [697, 133]);
      b.window([705, 357], [820, 357], [868, 308], [868, 252], [780, 342], [697, 342]);
      return;
    }
    // RTX 5080 and 5090: a silver bracket.
    b.from(37, 80, 897, 400);
    pnyBand(b, 68, 92, 654, 332);
    const big = b.chip === '5090';
    if (big) b.spring(232, 133, 400, 336, '#c9cacc');
    else b.spring(233, 115, 343, 284, '#c9cacc');
    b.text(name, big ? 252 : 219, big ? 110 : 362, 345, W, { style: '700' });
    b.mark(pnyMark, 552, 280, 133, W);
    b.screws(big ? [[82, 92], [299, 92], [568, 92], [83, 386], [300, 386], [592, 386]] : [[79, 92], [182, 92], [355, 92], [467, 94], [55, 316], [356, 316], [489, 316], [82, 387], [590, 387]], '#1a1b1d');
    b.screws([[864, 100], [864, 380]]);
    b.window([637, 168], [655, 150], [752, 241], [655, 332], [637, 316]);
    b.window([692, 102], [825, 102], [873, 150], [873, 225], [760, 118], [684, 118]);
    b.window([692, 380], [825, 380], [873, 332], [873, 262], [765, 362], [684, 362]);
    return;
  }
  // The EPIC-X: a plain plate, its arrow outlined by a strip of light.
  b.from(47, 518, 997, 858);
  b.text(name, 442, 664, 472, W, { style: '700' });
  b.mark(pnyMark, 587, 720, 182, W);
  b.text('CE  FC  UK  CA', 678, 531, 225, MARKS, { style: '400' });
  b.screws(four(157, 583, 311, 738), '#141516');
  b.screws([[172, 530], [342, 530], [486, 541], [956, 549], [60, 817], [224, 821], [342, 821], [493, 821], [953, 811]]);
  b.window([704, 620], [735, 598], [832, 694], [735, 790], [704, 760]);
  b.window([775, 568], [800, 545], [900, 545], [930, 568], [930, 640], [854, 568]);
  b.window([775, 820], [800, 842], [900, 842], [930, 820], [930, 748], [854, 820]);
  const arrow: Pt[] = [[748, 588], [842, 588], [957, 694], [842, 800], [748, 800], [865, 694]];
  const inner: Pt[] = [[762, 594], [839, 594], [948, 694], [839, 794], [762, 794], [873, 694]];
  for (const [i, p] of arrow.entries()) b.raise('lamp', 'gloss', p, arrow[(i + 1) % 6]!, inner[(i + 1) % 6]!, inner[i]!);
}

/** XFX: a plain window and grooves pressed across the rest. */
function xfxLong(b: BackPen, ends: boolean) {
  for (let i = 0; i < 13; i++) {
    const y = 92 + i * 9.3;
    b.line('#151617', 3.4, [52 + i * 2.4, y - 26 + i * 1.6], [84, y - 26 + i * 1.6], [140, y], [456, y]);
  }
  b.window([463, 74], [578, 60], [578, 202], [463, 217]);
  if (ends) for (let i = 0; i < 13; i++) b.slot([605, 66 + i * 10], [616, 70 + i * 10], [616, 75 + i * 10], [605, 71 + i * 10]);
}

const asusMark = icon(ASUS, 2);


const TUF_INK = '#0f0f10';
/** The TUF mark cut through the plate, `w` wide. */
function tufSlots(b: BackPen, x: number, y: number, w: number) {
  const m = (...q: Pt[]) => b.slot(...q.map(([u, v]): Pt => [x + ((u - 443) * w) / 107, y + ((v - 344) * w) / 107]));
  m([390, 302], [411, 309], [411, 361], [390, 354]);
  m([416, 311], [441, 321], [441, 391], [416, 379]);
  m([447, 321], [470, 311], [470, 379], [447, 391]);
  m([475, 307], [497, 299], [497, 319], [475, 328]);
  m([475, 334], [496, 326], [496, 347], [475, 357]);
}
/** TUF RX 9070: long grooves round AMD RADEON, the chip's bracket and TUF GAMING, the cooler behind four openings. */
function tufRadeon(b: BackPen) {
  b.from(42, 400, 1075, 795);
  for (const [x0, x1, y] of [[108, 735, 420], [108, 735, 467], [240, 735, 514], [240, 735, 561], [108, 735, 608], [108, 735, 655], [108, 735, 703], [108, 465, 752]] as const) {
    b.poly('#403e3c', [x0, y], [x1, y], [x1 - 8, y + 13], [x0 + 8, y + 13]);
    b.poly('#77757a', [x0 + 8, y + 13], [x1 - 8, y + 13], [x1, y + 22], [x0, y + 22]);
  }
  for (const q of hatch([[60, 420], [92, 420], [92, 602], [60, 602]], 135, 17, 18)) b.poly('#3c3a38', ...q);
  amd(b, 172, 550, 122, W);
  b.text('TUF', 548, 512, 160, TUF_INK, { style: '900', stretch: 0.95 });
  b.text('GAMING', 550, 586, 152, TUF_INK, { style: '900', stretch: 0.8 });
  for (const q of hatch([[484, 615], [565, 615], [558, 630], [477, 630]], 122, 9, 5)) b.poly(TUF_INK, ...q);
  b.spring(250, 437, 450, 638, '#1c1c1d');
  b.window([790, 463], [990, 463], [990, 482], [930, 532], [850, 532], [790, 482]);
  b.window([760, 500], [775, 500], [838, 560], [838, 625], [775, 690], [760, 690]);
  b.window([1018, 500], [1003, 500], [940, 560], [940, 625], [1003, 690], [1018, 690]);
  b.window([790, 720], [990, 720], [990, 702], [930, 655], [850, 655], [790, 702]);
  tufSlots(b, 889, 590, 92);
  b.line('#77757a', 3, [1033, 460], [1042, 451], [1051, 460], [1051, 712], [1042, 720], [1033, 712], [1033, 460]);
  b.screws([[685, 460], [685, 641]], '#1c1c1d');
  b.screws([[164, 420], [522, 418], [732, 616], [598, 616], [500, 715], [485, 779]]);
}
/** TUF RX 9060 XT: a flat plate, TUF GAMING large beside three slanted openings. */
function tufFlat(b: BackPen) {
  b.from(0, 0, 1024, 380);
  const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1028 - x, 1702 - y]);
  for (const y of [1418, 1432, 1446]) {
    b.line('#383634', 2.2, ...q([262, y], [372, y]));
    b.line('#383634', 2.2, ...q([568, y], [1012, y]));
  }
  b.text('GAMING', 1028 - 470, 1702 - 1432, 190, TUF_INK, { style: '900', stretch: 0.8 });
  b.text('TUF', 1028 - 478, 1702 - 1562, 206, TUF_INK, { style: '900', stretch: 0.95 });
  for (const h of hatch(q([452, 1467], [564, 1467], [556, 1486], [444, 1486]), 122, 11, 6)) b.poly(TUF_INK, ...h);
  b.mark(tuf, 1028 - 397, 1702 - 1477, 36, TUF_INK);
  amd(b, 1028 - 892, 1702 - 1558, 130, W);
  for (const h of hatch(q([978, 1467], [1012, 1467], [1012, 1660], [978, 1660]), 135, 17, 18)) b.poly('#33312f', ...h);
  b.window(...q([190, 1363], [257, 1363], [257, 1435]));
  b.window(...q([72, 1363], [140, 1363], [257, 1490], [257, 1582], [52, 1395], [52, 1380]));
  b.window(...q([52, 1450], [90, 1470], [257, 1628], [257, 1665], [190, 1665], [52, 1530]));
  b.window(...q([52, 1580], [140, 1665], [52, 1665]));
  b.window(...q([882, 1350], [915, 1350], [922, 1357], [922, 1386], [915, 1393], [882, 1393], [875, 1386], [875, 1357]));
  b.screws(q([635, 1498], [787, 1498], [787, 1650], [635, 1650]), '#8f6040');
  b.screws(q([350, 1424], [350, 1615], [535, 1338], [513, 1680]), '#1c1c1d');
}
/** Four short strokes pointing in from the corners of a box (Challenger). */
const corners: Draw = (g, ink) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.035;
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    g.beginPath();
    g.moveTo(x * 0.96, y * 0.17);
    g.lineTo(x * 0.87, y * 0.06);
    g.stroke();
  }
};
/** The top edge's slashes beside the bracket, a dotted line running on from them over a thin one. */
const tufTicks: Draw = (g, ink) => {
  g.fillStyle = ink;
  for (let i = 0; i < 4; i++) {
    const x = -1 + i * 0.2;
    g.beginPath();
    for (const [a, c] of [[0, 0.09], [0.11, 0.09], [0.24, -0.11], [0.13, -0.11]] as const) g.lineTo(x + a, c);
    g.fill();
  }
  for (let i = 0; i < 16; i++) g.fillRect(-0.12 + i * 0.07, 0.03, 0.03, 0.03);
  g.fillRect(-1, 0.13, 2, 0.018);
};

/** No backplate at all: the black board with its printing, small parts, ringed holes and labels. */
function bareBoard(b: BackPen) {
  const X = (x: number) => 960 - x;
  const Y = (y: number) => 1215 - y;
  const box = (col: string, x: number, y: number, w: number, h: number) => b.poly(col, [X(x), Y(y)], [X(x + w), Y(y)], [X(x + w), Y(y + h)], [X(x), Y(y + h)]);
  const GOLD = '#b98a4a';
  const CAP = '#a8997a';
  const print = (s: string, x: number, y: number, w: number) => b.text(s, X(x), Y(y), w, '#d5d7da', { rot: 180, style: '700' });
  // Traces fan out over the board.
  for (let i = 0; i < 26; i++) b.line('#1d1d22', 1.6, [X(470 + i * 5), Y(1020 + (i % 5) * 4)], [X(470 + i * 5), Y(1160)], [X(430 + i * 8), Y(1200)]);
  for (let i = 0; i < 18; i++) b.line('#1d1d22', 1.6, [X(196), Y(1010 + i * 9)], [X(330 + i * 3), Y(1010 + i * 9)], [X(375 + i * 3), Y(970 + i * 9)]);
  // Clusters of small parts: under the chip, round the memory, along the power stage and by the sockets.
  const parts: [x: number, y: number, w: number, h: number, step: number, col: string][] = [
    [502, 1056, 84, 82, 9, CAP], [468, 932, 64, 72, 13, CAP], [548, 932, 64, 72, 13, CAP], [376, 1030, 70, 62, 13, CAP], [376, 1112, 70, 62, 13, CAP],
    [240, 1025, 36, 22, 8, '#8d8f94'], [184, 1096, 28, 36, 8, CAP], [318, 975, 40, 28, 11, CAP], [320, 1085, 40, 34, 11, '#c5c7ca'], [832, 1130, 20, 40, 9, CAP],
    [900, 1000, 60, 160, 13, '#9b9da2'], [735, 932, 36, 34, 9, '#8d8f94'], [515, 1158, 60, 26, 10, '#8d8f94'], [820, 990, 20, 100, 12, '#8d8f94'],
  ];
  parts.forEach(([x, y, w, h, step, col], n) => {
    for (let i = 0; i * step < w; i++)
      for (let j = 0; j * step < h; j++) {
        const q = (i * 7 + j * 13 + n * 5 + i * j * 3) % 8;
        if (step > 9 && q > 5) continue;
        const long = q % 2 ? 1 : 0;
        box(col, x + i * step + (q % 3), y + j * step + (q % 2), step * (long ? 0.62 : 0.4), step * (long ? 0.36 : 0.6));
      }
  });
  for (const [x, y] of [[638, 1016], [638, 1045], [638, 1062], [638, 1090], [638, 1108], [638, 1124], [624, 940], [650, 940], [388, 985], [388, 1010]] as const) box('#c98238', x, y, 13, 9);
  for (let i = 0; i < 8; i++) box('#9c8c52', 248 + (i % 2) * 20, 948 + (i >> 1) * 15, 9, 9);
  box('#1f2024', 190, 958, 32, 50);
  box('#8a8c90', 286, 964, 30, 18);
  // Copper dots, and the holes in rings of them.
  for (const [x, y] of [[753, 997], [760, 1040], [712, 1072], [712, 1105], [300, 1085], [258, 1100], [845, 1010], [845, 1050], [845, 1085]] as const) b.poly(GOLD, ...disc(X(x), Y(y), 5, 12));
  for (const [x, y] of [[182, 1063], [182, 1155], [360, 945], [797, 948], [797, 1155]] as const) {
    b.poly('#c9cbce', ...disc(X(x), Y(y), 17, 24));
    b.poly('#111114', ...disc(X(x), Y(y), 15.5, 24));
    for (let i = 0; i < 8; i++) b.poly(GOLD, ...disc(X(x + Math.cos(i * 0.785) * 11.5), Y(y + Math.sin(i * 0.785) * 11.5), 2.6, 8));
    b.poly('#030303', ...disc(X(x), Y(y), 7, 16));
  }
  print('CE', 418, 948, 38);
  print('FC', 313, 1064, 30);
  print('CAN ICES-003(B)/NMB-003(B)', 753, 973, 186);
  print('RoHS', 680, 1062, 24);
  print('PCB MADE IN CHINA', 252, 1177, 128);
  b.poly('#d5d7da', ...disc(X(680), Y(1125), 23, 28));
  b.poly('#111114', ...disc(X(680), Y(1125), 20, 28));
  print('Pb', 680, 1125, 26);
  b.line('#d5d7da', 2.5, [X(582), Y(1168)], [X(605), Y(1136)], [X(628), Y(1168)], [X(582), Y(1168)], [X(605), Y(1136)]);
  // The serial number and the maker's label.
  for (const [x, y, w, h, up] of [[853, 950, 33, 207, 1], [378, 1184, 98, 22, 0]] as const) {
    box('#dcdddf', x, y, w, h);
    const n = Math.floor((up ? h * 0.45 : w - 12) / 3.4);
    for (let i = 0; i < n; i++) if (up) box('#1a1b1d', x + 4, y + 8 + i * 3.4, 12, 1 + (i % 3) * 0.6);
    else box('#1a1b1d', x + 6 + i * 3.4, y + 6, 1 + (i % 3) * 0.6, 11);
  }
  b.screws([[X(728), Y(1035)], [X(728), Y(1152)], [X(348), Y(1152)]], '#0b0b0c');
  b.screws([[X(350), Y(1035)]], '#d9dadc');
}

/** The GeForce Gigabyte Gaming's backplate: a band of fine dark lines round the chip, its names set round it. */
function gamingRtx(b: BackPen) {
  b.from(0, 0, 1340, 480);
  const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1345 - x, 1358 - y]);
  const D = '#1f1f20';
  const L = '#686766';
  b.poly(D, ...q([1245, 1358], [1245, 1030], [1130, 915], [800, 915], [588, 1125], [588, 1165], [612, 1195], [660, 1195], [835, 1000], [1080, 1000], [1160, 1085], [1160, 1358]));
  for (let i = 1; i < 11; i++) {
    const t = i * 7.7;
    b.line('#343334', 1.6, ...q([1245 - t, 1358], [1245 - t, 1030 + t * 0.55], [1130 - t * 0.55, 915 + t], [800 + t * 0.4, 915 + t], [600 + t * 0.7, 1118 + t]));
  }
  b.poly('#545352', ...q([835, 1040], [835, 1130], [700, 1270], [612, 1270], [612, 1262]));
  b.text('GAMING', 395, 414, 236, '#151516', { style: 'italic 900', stretch: 1.5 });
  b.text('GIGABYTE', 628, 193, 236, '#d5d3cc', { rot: -45, style: '800' });
  b.text(b.family, 60, 233, 372, '#cbc9c2', { rot: -90, style: '700' });
  // Moulded outlines, and the lamp shaped pod beside the chip.
  b.line(L, 1.6, ...q([612, 1285], [660, 1335], [1130, 1335], [1155, 1310], [1155, 1080], [1080, 1000], [900, 1000]));
  b.line(L, 1.6, ...q([120, 955], [160, 915], [540, 915], [660, 1035], [780, 1035]));
  b.line(L, 1.6, ...q([95, 1240], [170, 1330], [520, 1330], [560, 1290]));
  b.line(D, 3, ...q([1075, 1070], [1096, 1070], [1117, 1092], [1117, 1180], [1072, 1230], [1075, 1070], [1096, 1070]));
  b.line(D, 2, ...q([1084, 1095], [1100, 1095], [1100, 1172], [1084, 1186], [1084, 1095], [1100, 1095]));
  for (const p of hatch(q([190, 932], [495, 932], [510, 948], [205, 948]), 60, 5, 13)) b.poly(D, ...p);
  for (const p of hatch(q([205, 1296], [500, 1296], [520, 1318], [205, 1318]), 60, 4, 14)) b.poly(L, ...p);
  for (const p of hatch(q([1095, 1240], [1140, 1235], [1140, 1262], [1095, 1282]), 60, 6, 6)) b.poly(D, ...p);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7 - Math.abs(i - 2); j++) b.poly(D, ...q([560 + i * 14, 970 + i * 8 + j * 9], [566 + i * 14, 970 + i * 8 + j * 9], [566 + i * 14, 974 + i * 8 + j * 9], [560 + i * 14, 974 + i * 8 + j * 9]));
  b.slot(...q([1195, 968], [1247, 968], [1247, 1015], [1235, 1015]));
  b.spring(285, 46, 497, 353, '#1d1d1f');
  b.window(...q([120, 955], [520, 955], [583, 1030], [583, 1165], [612, 1197], [612, 1285], [140, 1285], [93, 1235], [93, 985]));
  b.screws(q([738, 958], [645, 1162], [743, 1298]), '#8a8375');
  b.screws(q([60, 978], [60, 1268], [1193, 945], [1273, 1335]));
}

/** Small squares that grow towards the middle of a slanted patch. */
const squares = (b: BackPen, x: number, y: number, nx: number, ny: number, lean: number, col: string) => {
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const r = 1.2 + 2.6 * Math.sin(((i + 1) / (nx + 1)) * Math.PI) * Math.sin(((j + 1) / (ny + 1)) * Math.PI);
      const [cx, cy] = [x + i * 13 + j * lean, y + j * 13];
      b.poly(col, [cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]);
    }
};
const BRASS = '#8a7a60';

/** Radeon RX 9070 GAMING: a ribbed band that bends down to the edge, the AMD box, a small round cornered window. */
/** The biggest GeForce Gaming cards: the name along the far end, a comb over the board and the plug's own bay. */
function gaming5080(b: BackPen) {
  b.from(0, 0, 1432, 533);
  const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1440 - x, 537 - y]);
  const D = '#19191a';
  const L = '#686766';
  b.poly(D, ...q([1384, 537], [1384, 240], [1230, 97], [838, 97], [572, 375], [572, 440], [778, 210], [870, 150], [1210, 165], [1320, 275], [1320, 537]));
  for (let i = 1; i < 9; i++) {
    const t = i * 7;
    b.line('#38383a', 2, ...q([1384 - t, 537], [1384 - t, 242 + t * 0.5], [1230 - t * 0.5, 97 + t], [838 + t * 0.4, 97 + t], [572 + t * 0.2, 375 + t]));
  }
  b.poly('#3a3b3d', ...q([715, 232], [885, 232], [912, 260], [912, 420], [885, 446], [572, 446], [572, 380]));
  b.line(L, 2, ...q([715, 230], [890, 230], [920, 260], [920, 420], [890, 450], [572, 450]));
  b.text('GAMING', 1440 - 1078, 537 - 122, 280, '#0f0f10', { style: 'italic 900', stretch: 1.5 });
  b.text('GIGABYTE', 1440 - 735, 537 - 337, 234, '#b5b4b2', { style: '800' });
  b.text(b.family, 1440 - 42, 537 - 258, 380, '#c2c1be', { rot: -90, style: '700' });
  b.poly(D, ...q([1316, 112], [1363, 112], [1363, 160]));
  // Moulded outlines, and the lamp shaped pod beside the chip.
  b.line(L, 2.2, ...q([455, 28], [165, 28], [108, 95], [108, 455], [170, 530], [490, 530], [545, 510], [1280, 510], [1312, 480], [1312, 230], [1235, 170], [870, 170], [770, 248], [645, 248], [455, 28]));
  b.line(D, 4, ...q([1162, 250], [1180, 250], [1203, 275], [1203, 375], [1160, 425], [1162, 250]));
  b.line(D, 2.4, ...q([1166, 264], [1182, 264], [1182, 365], [1164, 380], [1166, 264]));
  for (const p of hatch(q([232, 36], [440, 36], [460, 64], [252, 64]), 60, 4, 15)) b.poly(L, ...p);
  for (const p of hatch(q([305, 516], [515, 516], [495, 484], [320, 484]), 120, 4, 15)) b.poly(L, ...p);
  for (const p of hatch(q([1255, 440], [1304, 424], [1304, 440], [1255, 472]), 60, 5, 6)) b.poly(D, ...p);
  squares(b, 1440 - 640, 537 - 215, 7, 9, 9, D);
  b.slot(...q([784, 24], [975, 24], [940, 62], [784, 62]));
  b.slot(...q([1010, 24], [1130, 24], [1098, 56], [984, 56]));
  b.slot(...q([1190, 24], [1282, 24], [1255, 56], [1160, 56]));
  b.slot(...q([1312, 24], [1386, 24], [1386, 56], [1284, 56]));
  b.spring(1440 - 1150, 537 - 494, 1440 - 926, 537 - 176, '#1d1d1f');
  b.window(...q([152, 74], [478, 74], [570, 168], [570, 430], [522, 475], [148, 475], [112, 440], [112, 112]));
  b.screws(q([782, 84], [1057, 80], [596, 270]), '#8a8375');
  b.screws(q([84, 78], [90, 452], [713, 232], [736, 516], [1208, 516], [1286, 111]), '#1a1a1b');
  b.over();
  // Fin tips behind the comb.
  for (const [a, c] of [[788, 940], [1006, 1098], [1184, 1256], [1306, 1380]] as const) for (let x = a; x < c; x += 6) b.line('#8a857d', 1.6, ...q([x, 32], [x, 50]));
}
function gaming9070(b: BackPen) {
  const D = '#1d1c1d';
  const L = '#5b5958';
  b.poly(D, [285, 302], [945, 302], [985, 322], [1290, 690], [1192, 690], [935, 378], [900, 362], [285, 362], [275, 350], [275, 312]);
  for (let i = 1; i < 8; i++) b.line('#343233', 1.8, [285, 302 + i * 7.5], [938 - i * 4, 302 + i * 7.5], [980 - i * 5, 322 + i * 7], [1290 - i * 12, 690]);
  b.text('GAMING', 467, 332, 275, '#0f0f10', { style: 'italic 900', stretch: 1.5 });
  b.text('GIGABYTE', 488, 405, 315, '#bfbbb5', { style: '800' });
  // Moulded outlines.
  b.line(L, 2.4, [192, 200], [280, 293], [880, 293], [975, 200]);
  b.line(L, 2.4, [235, 640], [235, 412], [275, 371], [890, 371], [945, 396], [1195, 690]);
  b.line(L, 2.4, [1345, 690], [1115, 440], [1088, 405], [1088, 325], [1115, 297]);
  b.line(L, 2.4, [1285, 675], [1370, 594], [1384, 594], [1384, 660], [1366, 677], [1285, 677]);
  // The AMD box, in gloss black.
  b.poly('#111112', [342, 493], [365, 493], [250, 636], [222, 650], [218, 636]);
  b.line('#111112', 3.4, [350, 494], [518, 494], [625, 604], [625, 640], [602, 654], [232, 654]);
  b.line('#111112', 3.4, [348, 543], [495, 543], [546, 606], [546, 628], [534, 640], [258, 640], [246, 628], [348, 543]);
  amd(b, 400, 601, 168, '#111112');
  b.line('#19191a', 2.6, [642, 622], [812, 622], [782, 652], [612, 652], [642, 622]);
  for (let i = 0; i < 6; i++) b.poly('#121213', [286 + i * 12, 276], [292 + i * 12, 276], [297 + i * 12, 285], [291 + i * 12, 285]);
  squares(b, 806, 386, 7, 9, 9, '#1b1a1b');
  for (let i = 0; i < 8; i++) b.line('#232223', 4, [1212 + i * 11, 200], [1392, 372 - i * 11]);
  b.window([1140, 297], [1310, 297], [1333, 320], [1333, 588], [1310, 612], [1140, 612], [1118, 590], [1118, 319]);
  b.screws([[442, 230], [672, 230], [820, 268], [440, 463], [672, 463], [262, 548], [788, 598], [1340, 266], [1343, 647], [292, 213]], '#1a1a1b');
  b.screws([[558, 211], [1084, 211], [1084, 495], [555, 635]], BRASS);
}

/** Radeon RX 9060 XT GAMING: the band runs straight along the plate and bends into a tall window. */
function gaming9060(b: BackPen) {
  b.from(115, 65, 1432, 550);
  const D = '#1f2122';
  const L = '#5d605e';
  b.poly(D, [188, 186], [862, 186], [904, 204], [1018, 332], [1018, 455], [852, 276], [825, 258], [188, 258]);
  for (let i = 1; i < 9; i++) b.line('#363938', 1.8, [188, 186 + i * 8], [860 - i * 4, 186 + i * 8], [900 - i * 5.5, 204 + i * 8], [1018, 332 + i * 13.6]);
  b.poly('#111213', [188, 171], [938, 171], [934, 182], [188, 182]);
  b.text('GAMING', 333, 219, 265, '#101112', { style: 'italic 900', stretch: 1.5 });
  amd(b, 275, 308, 146, '#131415');
  b.text('GIGABYTE', 685, 450, 352, '#c1c0b6', { style: '800' });
  for (const [x0, x1] of [[232, 300], [306, 394], [400, 462]] as const) b.poly('#131415', [x0, 449], [x1, 449], [x1 + 12, 461], [x0 - 8, 461]);
  for (let i = 0; i < 5; i++) b.poly('#121314', [190 + i * 11, 153], [196 + i * 11, 153], [200 + i * 11, 160], [194 + i * 11, 160]);
  b.line(L, 2.4, [120, 72], [166, 78], [188, 122], [188, 162], [742, 162], [832, 72]);
  b.line(L, 2.4, [188, 262], [820, 262], [850, 280], [1040, 476], [1040, 548]);
  b.line(L, 2.4, [188, 262], [188, 488], [126, 540]);
  b.line(L, 2.4, [200, 520], [838, 520], [850, 535]);
  b.line(L, 2.4, [1018, 330], [966, 275], [966, 128], [988, 104], [1362, 104], [1384, 128], [1384, 400], [1340, 446]);
  squares(b, 782, 272, 6, 11, 10, '#1b1d1d');
  squares(b, 715, 100, 7, 4, -5, '#1b1d1d');
  for (let i = 0; i < 7; i++) b.line(D, 4, [1290 + i * 12, 66], [1430, 212 - i * 13]);
  b.window([1018, 139], [1340, 139], [1340, 446], [1312, 474], [1045, 474], [1018, 446]);
  b.screws([[450, 105], [660, 103], [863, 91], [450, 316], [660, 316], [459, 397], [683, 397], [865, 396], [1375, 120], [1376, 474], [131, 138], [131, 301], [131, 446]], '#1a1b1c');
  b.screws([[928, 91], [545, 495], [720, 495]], BRASS);
}

export const BACKS: Record<GpuLookId, Back> = {
  // Two bays of fins and the silver X are built with the frame; only the chip's name is printed.
  fe: {
    col: '#5a534c',
    fin: 'metal',
    box: [46, 316, 620, 546],
    closed: 1,
    draw: (b) => {
      b.over();
      b.text(`RTX ${b.chip}`, 284, 511, 62, '#d5d5d6', { rot: -46, style: '400' });
    },
  },

  'asus-tuf': {
    col: '#555351',
    fin: 'coated',
    box: [57, 157, 866, 466],
    gap: (chip) => (chip.startsWith('9070') ? [0.437, 0.675, 0.15, 3] : chip === '9060 XT' ? [0.51, 0.595, 0.19, 3] : chip === '5070' ? [0.54, 0.7, 0.1, 3] : [0.51, 0.64, 0.13, 3]),
    draw(b) {
      if (b.family === 'RADEON') return b.chip.startsWith('9060') ? tufFlat(b) : tufRadeon(b);
      // Eight long grooves pressed into the plate: dark above, catching the light below.
      for (let i = 0; i < 8; i++) {
        const y = 171 + i * 35.6;
        b.poly('#403e3c', [97, y], [567, y], [561, y + 9], [103, y + 9]);
        b.poly('#4a4745', [103, y + 9], [561, y + 9], [561, y + 14], [103, y + 14]);
        b.poly('#77757a', [103, y + 14], [561, y + 14], [567, y + 19], [97, y + 19]);
      }
      b.text(b.family, 77, 291, 226, W, { rot: -90, style: '700' });
      b.text('TUF', 170, 292, 116, TUF_INK, { style: '900', stretch: 0.95 });
      b.text('GAMING', 170, 347, 106, TUF_INK, { style: '900', stretch: 0.8 });
      for (const q of hatch([[122, 369], [181, 369], [176, 381], [117, 381]], 122, 7, 4)) b.poly(TUF_INK, ...q);
      b.spring(246, 216, 369, 389);
      // The cooler shows through four openings and the mark between them.
      b.window([647, 197], [803, 197], [803, 222], [757, 268], [698, 268], [647, 212]);
      b.window([612, 230], [626, 230], [690, 294], [690, 336], [626, 392], [612, 392]);
      b.window([838, 230], [824, 230], [762, 294], [762, 336], [824, 392], [838, 392]);
      b.window([647, 423], [803, 423], [803, 402], [757, 356], [698, 356], [647, 408]);
      const m = (...q: Pt[]) => b.slot(...q.map(([x, y]): Pt => [726 + (x - 443) * 0.5, 312 + (y - 344) * 0.52]));
      m([390, 302], [411, 309], [411, 361], [390, 354]);
      m([416, 311], [441, 321], [441, 391], [416, 379]);
      m([447, 321], [470, 311], [470, 379], [447, 391]);
      m([475, 307], [497, 299], [497, 319], [475, 328]);
      m([475, 334], [496, 326], [496, 347], [475, 357]);
      b.screws([[583, 240], [583, 365]], '#2a2b2d');
      b.screws([[471, 320], [571, 320], [845, 184], [845, 427], [71, 443], [413, 172], [145, 172], [386, 442], [234, 442]]);
    },
  },

  'asus-prime': {
    col: '#222327',
    fin: 'brushed',
    box: [43, 82, 938, 412],
    // The small cards' plug sits under the plate, the others have a gap for it.
    gap: (chip) => ({ '5060 Ti': [0, 0, 0], '5070 Ti': [0.62, 0.717, 0.15, 2], '5080': [0.62, 0.717, 0.15, 2], '9060 XT': [0.503, 0.593, 0.22, 3], '9070': [0.493, 0.7, 0.115, 3], '9070 XT': [0.493, 0.7, 0.115, 3], '9070 EVO': [0.498, 0.692, 0.15, 3] } as Record<string, Gap>)[chip],
    draw(b) {
      const FAR = '#3d3f43';
      const NAME = '#17181a';
      const COPPER = '#7a4a2c';
      if (b.chip === '5070') {
        // One tall window and the sprung bracket.
        b.from(966, 1257, 1779, 1559);
        b.poly(FAR, [1510, 1257], [1779, 1257], [1779, 1559], [1510, 1559]);
        b.line(W, 2.4, [1054, 1259], [1054, 1280], [1058, 1290], [1068, 1295], [1508, 1295]);
        b.line(W, 2.4, [968, 1524], [1508, 1524]);
        b.line(W, 2.4, [1508, 1258], [1508, 1524]);
        b.text(b.family, 1016, 1396, 236, W, { rot: -90, style: '700' });
        b.text('PRIME', 1753, 1410, 104, NAME, { rot: -90, style: '400', stretch: 1.4 });
        b.spring(1160, 1286, 1302, 1488);
        b.screws([[1538, 1319], [1538, 1463]], '#2a2b2d');
        b.screws([[1376, 1275], [1538, 1274], [1761, 1303], [1760, 1537], [984, 1544], [1357, 1543], [1453, 1543], [1441, 1444], [1557, 1444]]);
        b.window(...rr(1569, 1290, 1725, 1520, 14));
      } else if (b.chip === '9070' || b.chip === '9070 XT') {
        // RX 9070: a silver bracket, and the white line curls the other way.
        b.from(44, 86, 935, 419);
        b.poly(FAR, [613, 86], [935, 86], [935, 419], [613, 419]);
        b.line(W, 3, [613, 86], [613, 382]);
        b.line(W, 3, [46, 363], [613, 363]);
        b.line(W, 3, [46, 121], [540, 121], [551, 117], [557, 109], [559, 88]);
        b.line('#1b1c1e', 1.4, ...rr(885, 142, 922, 362, 5), [890, 142]);
        amd(b, 134, 221, 108, W);
        b.text('PRIME', 500, 211, 110, NAME, { style: '400', stretch: 1.4 });
        b.spring(248, 133, 405, 293, '#9a9691');
        b.screws([[634, 143], [634, 308]], '#2a2b2d');
        b.screws([[892, 387], [892, 128], [463, 375], [67, 398], [63, 340], [63, 91], [483, 103], [672, 242], [549, 242], [299, 101], [154, 101]]);
        b.window(...rr(700, 128, 865, 377, 28));
      } else if (b.chip === '9070 EVO') {
        b.from(57, 74, 1198, 530);
        b.poly(FAR, [781, 74], [1198, 74], [1198, 530], [781, 530]);
        b.line(W, 3.4, [163, 76], [165, 138], [173, 152], [187, 158], [781, 158]);
        b.line(W, 3.4, [781, 76], [781, 453], [60, 453]);
        amd(b, 194, 293, 146, W);
        b.line('#1b1c1e', 1.6, ...rr(1138, 196, 1180, 446, 5), [1143, 196]);
        b.text('PRIME', 1156, 323, 144, NAME, { rot: -90, style: '400', stretch: 1.4 });
        b.spring(325, 173, 525, 379, '#47413c');
        b.screws([[79, 92], [387, 130], [630, 129], [198, 130], [81, 446], [605, 507], [1170, 168], [1170, 499], [725, 369], [886, 369]]);
        b.window(...rr(918, 161, 1112, 476, 36));
      } else if (b.chip === '9060 XT') {
        b.from(44, 87, 935, 418);
        b.poly(FAR, [613, 87], [935, 87], [935, 418], [613, 418]);
        b.line(W, 3, [613, 88], [613, 377], [574, 377]);
        b.line(W, 3, [46, 377], [490, 377]);
        b.line(W, 3, [157, 89], [160, 112], [167, 122], [178, 127], [613, 127]);
        amd(b, 138, 240, 106, W);
        b.text('PRIME', 902, 251, 115, NAME, { rot: -90, style: '400', stretch: 1.4 });
        b.screws(four(255, 125, 388, 260), COPPER);
        b.screws([[636, 162], [636, 327]], '#2a2b2d');
        b.screws([[917, 395], [917, 138], [472, 400], [63, 348], [63, 92], [493, 105], [693, 292], [565, 292], [483, 358], [145, 99], [92, 348]]);
        b.slot(...rr(133, 347, 178, 387, 6));
        b.window(...rr(718, 125, 858, 379, 28));
      } else if (b.chip === '5060 Ti') {
        // Plain screws round the chip and three windows.
        b.from(43, 89, 938, 400);
        b.poly(FAR, [549, 89], [938, 89], [938, 400], [549, 400]);
        b.line(W, 3, [549, 91], [549, 398]);
        b.line(W, 3, [46, 370], [549, 370]);
        b.line(W, 3, [123, 91], [125, 111], [131, 121], [142, 126], [549, 126]);
        b.text(b.family, 92, 233, 262, W, { rot: -90, style: '700' });
        b.text('PRIME', 907, 247, 114, NAME, { rot: -90, style: '400', stretch: 1.4 });
        b.screws(four(269, 165, 412, 309), '#3a3b3e');
        b.screws([[917, 384], [917, 137], [446, 389], [145, 389], [56, 385], [62, 350], [531, 313], [694, 292], [567, 292], [525, 104], [222, 107], [143, 99], [62, 101]]);
        b.window(...rr(710, 119, 877, 369, 34));
        b.window(...rr(571, 303, 690, 369, 28));
        b.window(...rr(571, 119, 690, 282, 28));
      } else {
        // RTX 5070 Ti and 5080.
        b.poly(FAR, [638, 82], [938, 82], [938, 412], [638, 412]);
        b.line(W, 3, [638, 84], [638, 360]);
        b.line(W, 3, [46, 372], [597, 372]);
        b.line(W, 3, [139, 84], [141, 104], [147, 114], [158, 119], [638, 119]);
        b.text(b.family, 97, 229, 258, W, { rot: -90, style: '700' });
        b.text('PRIME', 910, 250, 114, NAME, { rot: -90, style: '400', stretch: 1.4 });
        b.spring(274, 131, 397, 320);
        b.screws([[673, 149], [673, 306]], '#2a2b2d');
        b.screws([[916, 390], [916, 132], [473, 395], [93, 397], [63, 397], [63, 345], [693, 286], [567, 286], [680, 182], [673, 100], [494, 100], [579, 395]]);
        b.window(...rr(708, 121, 877, 372, 28));
      }
    },
  },

  // Dual RTX 5050: its own plate, brushed at a slant, with a rounded far end and one tall window.
  'asus-dual': {
    col: '#26272a',
    fin: 'brushed',
    far: 24,
    box: [85, 185, 1112, 725],
    gap: [0.738, 0.845, 0.1, 1],
    draw(b) {
      b.text(b.family, 129, 443, 440, W, { rot: -90, style: '700' });
      b.mark(asusMark, 819, 482, 172, W);
      b.line(W, 3, [192, 602], [340, 602], [352, 599], [362, 592], [684, 270], [696, 262], [708, 260], [911, 260]);
      b.line(W, 7, [192, 605], [250, 605]);
      b.line(W, 6, [388, 722], [591, 519]);
      b.line(W, 3, [700, 521], [896, 521], [908, 526], [911, 536], [905, 548], [790, 662], [780, 670], [768, 673], [674, 673]);
      b.line(W, 7, [674, 673], [712, 673]);
      for (let i = 0; i < 4; i++) {
        b.poly(W, [198 + i * 25, 589], [208 + i * 25, 589], [232 + i * 25, 564], [222 + i * 25, 564]);
        b.poly(W, [610 + i * 25, 544], [620 + i * 25, 544], [645 + i * 25, 519], [635 + i * 25, 519]);
      }
      for (const [x, y] of [[882, 268], [894, 268], [906, 268], [382, 594], [394, 594]] as const) b.poly(W, [x - 4, y], [x + 4, y - 4], [x + 4, y + 4]);
      b.text('MODE', 572, 671, 42, W, { style: '700', stretch: 1.2 });
      b.text('P  Q', 572, 685, 28, W, { style: '700', stretch: 1.2 });
      b.screws(four(476, 321, 723, 566), '#17181a');
      b.screws([[262, 206], [920, 215], [1062, 238], [111, 698], [785, 707], [1062, 677]]);
      b.window(...rr(960, 276, 1048, 635, 26));
    },
  },
  'asus-dual-silver': {
    col: '#26272a',
    box: [56, 118, 1000, 571],
    gap: (chip) => (chip === '5070' ? [0.652, 0.764, 0.145, 1] : [0.66, 0.747, 0.06, 1]),
    draw(b) {
      /** A ring round a screw, open where the white lines run into it. */
      const ring = (ink: string, x: number, y: number, r: number, w: number) => {
        for (const a of [0, 90, 180, 270]) b.line(ink, w, ...arcAt(x, y, r, a + 12, a + 78));
      };
      /** The box, the slashes and 2049 under the chip. */
      const code = (ink: string, x: number, y: number) => {
        b.line(ink, 3, [x, y], [x + 17, y], [x + 17, y + 17], [x, y + 17], [x, y]);
        for (const q of hatch([[x + 30, y], [x + 122, y], [x + 122, y + 17], [x + 30, y + 17]], 50, 6, 4)) b.poly(ink, ...q);
        for (const [i, d] of ['2', '0', '4', '9'].entries()) b.text(d, x + 9 + i * 36, y + 29, 11, ink, { style: '700', stretch: 1.4 });
      };
      if (b.chip === '5070') {
        b.from(55, 110, 997, 533);
        b.text(b.family, 141, 324, 362, W, { rot: -90, style: '700' });
        for (const [x, y] of four(351, 169, 508, 413)) ring(W, x, y, 32, 6);
        b.line(W, 3.4, [383, 158], [477, 158]);
        b.line(W, 3.4, [325, 185], [272, 236]);
        b.poly(W, [266, 232], [277, 236], [277, 340], [271, 347], [266, 344]);
        b.poly(W, [271, 222], [289, 194], [299, 194], [299, 200], [277, 222]);
        b.line(W, 3.4, [271, 347], [340, 279]);
        b.line(W, 3.4, [520, 275], [583, 211], [735, 211], [540, 408]);
        b.poly(W, [641, 211], [736, 211], [728, 219], [652, 219]);
        b.mark(asusMark, 684, 196, 86, W);
        b.line(W, 3.4, [334, 434], [262, 516]);
        b.poly(W, [257, 524], [263, 506], [276, 518]);
        code(W, 376, 456);
        b.text('MODE', 536, 500, 32, W, { style: '700', stretch: 1.2 });
        b.spring(351, 169, 508, 413);
        b.window([798, 148], [930, 148], [942, 160], [942, 169], [810, 259], [798, 257]);
        b.window([820, 297], [930, 215], [942, 222], [942, 372], [932, 378], [820, 303]);
        b.window([798, 338], [808, 336], [942, 418], [942, 450], [798, 450]);
        b.screws([[80, 124], [633, 131], [964, 136], [964, 192], [80, 446], [727, 371], [888, 371], [964, 410], [964, 480], [80, 511], [608, 511]], '#17181b');
        return;
      }
      const G = '#97989a';
      b.text(b.family, 125, 336, 396, G, { rot: -90, style: '700' });
      for (const [x, y] of [[587, 213], [361, 440], [587, 440]] as const) ring(G, x, y, 27, 4);
      b.line(G, 3.6, [565, 215], [396, 215], [306, 302]);
      b.poly(G, [300, 288], [300, 276], [322, 253], [334, 253]);
      b.poly(G, [301, 304], [312, 306], [312, 378], [306, 389], [301, 386]);
      b.line(G, 3.6, [306, 388], [411, 283]);
      b.line(G, 3.6, [427, 263], [525, 263], [541, 279], [541, 376], [525, 392], [427, 392], [411, 376], [411, 279], [427, 263]);
      b.line(G, 3.6, [411, 391], [380, 422]);
      b.line(G, 3.6, [342, 474], [262, 557]);
      b.line(G, 3.6, [606, 194], [637, 162], [865, 162], [606, 422]);
      b.poly(G, [766, 162], [868, 162], [860, 171], [774, 171]);
      // The angular mark in the box.
      b.line(G, 12, [482, 310], [444, 310], [435, 319], [435, 341], [444, 349], [476, 349], [496, 309], [512, 309], [512, 352]);
      b.line(G, 2.4, ...disc(490, 347, 5, 16), [495, 347]);
      code(G, 414, 427);
      b.text('MODE', 454, 527, 34, G, { style: '700', stretch: 1.2 });
      for (const [x, y] of [[421, 195], [508, 195], [528, 195]] as const) b.poly(G, [x - 5, y], [x + 4, y - 5], [x + 4, y + 5]);
      b.screws(four(361, 213, 587, 440), '#6d452c');
      b.screws([[199, 133], [308, 146], [733, 141], [941, 150], [941, 523], [76, 536], [203, 541], [625, 541]], '#1b1b1c');
      b.window([866, 204], [908, 158], [941, 190], [941, 300]);
      b.window([799, 262], [834, 229], [846, 229], [935, 320], [935, 345], [852, 440], [836, 444], [799, 408]);
      b.window([941, 362], [941, 494], [900, 498], [858, 462]);
      for (const [x, y] of [[967, 324], [955, 331], [967, 337], [955, 343], [967, 350]] as const) b.slot(...disc(x, y, 3.4, 8));
    },
  },

  'rog-astral': {
    col: '#30302f',
    box: [36, 318, 624, 544],
    draw(b) {
      const D = '#1c1c1c';
      b.text(b.family, 46, 430, 172, '#b5b3ae', { rot: -90, style: '700' });
      b.line(D, 1, [80, 334], [395, 334], [432, 366]);
      b.line(D, 1, [68, 348], [68, 520], [80, 532], [330, 532], [396, 470], [430, 470]);
      b.line(D, 1, [110, 334], [172, 396]);
      b.line(D, 1, [250, 480], [290, 440], [290, 380], [330, 334]);
      b.line(D, 1, [150, 532], [180, 500]);
      b.mark(icon(ROG, 1.9), 273, 426, 17, '#a9acb1');
      b.text('A   S   T   R   A   L', 348, 426, 104, '#8a8d92', { style: '400' });
      b.spring(175, 362, 260, 488);
      b.fan(523, 437, 93);
      b.window([582, 334], [600, 334], [600, 372]);
      b.window([600, 506], [600, 528], [582, 528]);
      b.screws([[413, 381], [413, 470]]);
    },
  },

  'msi-gaming': { col: '#2a2b30', fin: 'brushed', box: [671, 310, 1262, 543], draw: msiGaming },

  'msi-ventus': {
    col: '#232427',
    box: [674, 607, 1267, 819],
    draw(b) {
      const D = '#0f1012';
      if (b.fans < 3) {
        // The short card: a grey line round the plain half, two words stacked by the cut-outs.
        b.from(0, 0, 1067, 576);
        const G = '#7c7f83';
        const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1075 - x, 1583 - y]);
        b.poly(G, ...q([463, 1092], [835, 1092], [860, 1113], [1075, 1113], [1075, 1092], [850, 1092], [835, 1092], [842, 1100], [570, 1100], [518, 1118], [484, 1156], [472, 1200], [472, 1513], [543, 1573], [528, 1573], [463, 1513]));
        b.text('GEFORCE', 795, 66, 350, W, { style: '700' });
        b.text('RTX', 693, 140, 146, W, { style: '700' });
        b.mark(dragonShield, 145, 261, 188, W);
        b.screws([[545, 371], [282, 371], [545, 106], [282, 106]], '#3a3b3e');
        b.window(...q([78, 1085], [215, 1085], [283, 1155], [283, 1278], [150, 1278], [78, 1210]));
        b.window(...q([55, 1255], [80, 1255], [150, 1320], [212, 1320], [212, 1345], [100, 1467], [55, 1467]));
        b.window(...q([275, 1320], [355, 1320], [355, 1340], [250, 1467], [172, 1467], [172, 1450]));
        return;
      }
      b.line(D, 1.2, [678, 660], [800, 660], [820, 640], [1020, 640]);
      b.line(D, 1.2, [678, 775], [945, 775], [962, 760], [962, 640]);
      b.text(b.family, 1142, 626, 182, W, { style: '700' });
      b.mark(dragonShield, 861, 702, 64, W);
      b.screws(four(822, 637, 903, 764));
      b.window([1023, 640], [1168, 640], [1084, 705], [1023, 705]);
      b.window([1118, 718], [1200, 652], [1212, 645], [1241, 645], [1241, 754], [1226, 754], [1190, 722]);
      b.window([1023, 742], [1160, 742], [1222, 772], [1222, 793], [1023, 793]);
      for (const [x, y] of [[1060, 722], [1069, 722], [1078, 722], [1087, 722], [1064, 731], [1073, 731], [1082, 731]] as const) b.slot(...disc(x, y, 3, 10));
    },
  },

  'msi-shadow': {
    col: '#2c2e33',
    cut: 8,
    box: [75, 601, 550, 770],
    draw(b) {
      const D = '#1f2024';
      b.line(D, 1.2, [88, 768], [88, 640], [112, 612], [280, 612], [322, 646], [330, 690]);
      b.text('GEFORCE', 185, 649, 98, W, { style: '700' });
      b.text('RTX', 156, 669, 41, W, { style: '700' });
      b.text('msi', 135, 727, 76, W, { style: 'italic 900', stretch: 1.2 });
      b.screws(four(193, 627, 258, 727));
      b.window([333, 622], [342, 612], [419, 612], [419, 624], [386, 660], [386, 672], [333, 722]);
      b.window([440, 612], [500, 612], [506, 618], [362, 744], [346, 744], [336, 736], [400, 680], [400, 660]);
      b.window([516, 628], [534, 652], [538, 690], [530, 726], [516, 744], [392, 744]);
    },
  },

  'msi-suprim': {
    col: '#a19d97',
    fin: 'brushed',
    box: [33, 31, 621, 254],
    draw(b) {
      // Brushed three ways, meeting in two slanted seams.
      b.poly('#8d8983', [33, 31], [212, 31], [33, 172]);
      b.poly('#97938d', [212, 31], [268, 31], [176, 254], [33, 254], [33, 172]);
      b.poly('#3a4048', [486, 31], [621, 31], [621, 254], [398, 254]);
      b.text(b.family, 145, 46, 152, '#3a373b', { style: '700' });
      for (const q of hatch([[494, 40], [612, 40], [612, 190], [500, 247], [412, 247]], -26, 7.5, 7)) b.window(...q);
      b.raise('#c9cacd', 'metal', [532, 98], [557, 113], [557, 166], [532, 181], [508, 166], [508, 113]);
      b.over();
      b.line('#6f7175', 0.9, [508, 113], [557, 166]);
      b.line('#6f7175', 0.9, [557, 113], [508, 166]);
      b.line('#6f7175', 0.9, [532, 98], [532, 181]);
      b.line('#6f7175', 0.9, [508, 140], [557, 140]);
    },
  },

  'msi-vanguard': {
    col: '#a39c94',
    fin: 'brushed',
    box: [672, 37, 1258, 254],
    draw(b) {
      const K = '#1b1b1e';
      b.text(b.family, 793, 46, 153, '#38363a', { style: '700' });
      // The dragon runs off the plate's top.
      b.mark(dragonMark, 776, 205, 212, K);
      b.raise('#26272b', 'carbon', [908, 48], [1046, 40], [1083, 62], [1052, 80], [950, 84]);
      b.raise('#26272b', 'carbon', [923, 114], [1038, 143], [1041, 214], [1012, 230], [918, 160]);
      b.line('#74726f', 1.2, [900, 40], [880, 60], [1070, 254]);
      b.window([1062, 78], [1163, 78], [1140, 104], [1084, 103]);
      b.window([1172, 80], [1228, 80], [1228, 142], [1128, 142]);
      b.window([1130, 146], [1228, 146], [1228, 202], [1114, 158]);
      b.window([1046, 157], [1080, 157], [1136, 200], [1120, 214], [1046, 214]);
      b.window([1064, 41], [1190, 41], [1172, 53], [1082, 53]);
      b.window([1066, 236], [1192, 236], [1192, 246], [1074, 246]);
      b.poly('#2d2e32', [1200, 37], [1258, 37], [1258, 60], [1242, 60]);
      b.poly('#2d2e32', [1200, 254], [1258, 254], [1258, 232], [1242, 232]);
      b.over();
      b.text('msi', 1008, 177, 54, W, { style: 'italic 900', stretch: 1.2 });
    },
  },

  'sapphire-pulse': { col: PULSE_BLACK, box: [676, 326, 1265, 543], gap: (chip) => (chip === '9070' ? [0.521, 0.723, 0.25, 1.5] : chip === '9070 XT' ? [0.455, 0.63, 0.2, 1.5] : undefined), draw: pulse9 },
  'sapphire-pulse-7': { col: PULSE_BLACK, box: [670, 314, 1268, 557], draw: pulse7 },

  'sapphire-pure': {
    col: '#dcdee2',
    box: [1398, 1152, 1866, 1326],
    pale: 1,
    draw(b) {
      const K = '#26272b';
      const G = '#8b8f97';
      amd(b, 1445, 1204, 64, K);
      b.text('PURE', 1445, 1278, 62, K, { style: '900', stretch: 1.1 });
      b.text('SAPPHIRE', 1430, 1266, 30, K, { style: '700' });
      b.spring(1481, 1154, 1579, 1250, '#45423f');
      // Circuit traces running up to the right, each ending in a dot.
      for (const [x, y, l] of [[1580, 1254, 78], [1592, 1262, 60], [1566, 1282, 96], [1612, 1262, 86], [1600, 1294, 70], [1640, 1252, 44], [1606, 1212, 46]] as const) {
        b.line(G, 0.9, [x, y], [x + l, y - l]);
        b.line(G, 0.9, ...disc(x - 2, y + 2, 2.4, 10), [x + 0.4, y + 2]);
      }
      b.window(...rr(1712, 1170, 1832, 1188, 4));
      b.window([1675, 1203], [1690, 1198], [1832, 1198], [1832, 1236], [1716, 1236], [1716, 1226], [1675, 1222]);
      b.window(...rr(1712, 1244, 1832, 1282, 4));
      b.window(...rr(1712, 1290, 1832, 1306, 4));
      b.slot(...rr(1422, 1300, 1568, 1310, 4));
    },
  },

  'sapphire-nitro-96': {
    col: '#777876',
    box: [0, 0, 1330, 495],
    draw(b) {
      const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1335 - x, 1097 - y]);
      const K = '#232322';
      // Small dimples all over, and a fine etched star.
      for (let i = 0; i < 26; i++) for (let j = 0; j < 17; j++) b.poly('#6b6c6a', ...disc(30 + i * 27, 24 + j * 27, 3, 6));
      for (let i = 0; i < 8; i++) b.line('#6a6b69', 1.6, ...q([600 + i * 12, 900 - i * 8], [770 + i * 6, 730 + i * 16], [940 - i * 14, 960 - i * 10]));
      amd(b, 1335 - 1168, 1097 - 952, 246, K);
      b.window(...q([140, 672], [382, 672], [570, 855], [570, 1010], [552, 1028], [322, 1028], [126, 836], [126, 686]));
      b.window(...q([418, 672], [510, 672], [570, 730], [570, 812]));
      b.window(...q([126, 884], [150, 884], [272, 1006], [272, 1028], [180, 1028], [126, 980]));
      b.line('#8d8e8c', 3, ...q([150, 658], [520, 658], [582, 718], [582, 1024], [562, 1044], [178, 1044], [112, 980], [112, 690], [150, 658]));
      b.screws(q([845, 865], [1045, 865], [1047, 1064], [848, 1064]), K);
      b.screws(q([957, 690], [1273, 710], [603, 788], [935, 1077], [862, 644], [604, 1076], [1240, 1072]));
    },
  },
  'sapphire-nitro': {
    col: '#6d706b',
    box: [682, 604, 1250, 825],
    closed: 1,
    draw(b) {
      // The cover that clips over the plate and hides the power plug: rows of holes and five wide vents.
      b.from(0, 0, 1000, 384);
      amd(b, 168, 178, 170, '#2c2d2b');
      for (let i = 0; i < 22; i++)
        for (let j = 0; j < 14; j++) {
          if (i > 0 && i < 10 && j > 3 && j < 10) continue;
          const [x, y] = [40 + i * 28.4, 26 + j * 25.5];
          b.poly('#26272a', ...Array.from({ length: 6 }, (_, k): Pt => [x + Math.cos((k * Math.PI) / 3) * 4, y + Math.sin((k * Math.PI) / 3) * 4]));
        }
      for (let i = 0; i < 5; i++) {
        const y = 76 + i * 50;
        b.window([706, y], [882, y], [889, y + 7], [889, y + 29], [882, y + 36], [706, y + 36], [699, y + 29], [699, y + 7]);
      }
      // Pressed edges, and the strip that holds the cover, with its two screws.
      for (const [y, d] of [[12, 1], [372, -1]] as const) b.raise('#767973', 'plastic', [674, y], [886, y], [886, y + d * 14], [878, y + d * 22], [684, y + d * 22], [674, y + d * 12]);
      b.line('#3a3c3f', 2.2, [918, 4], [918, 96], [906, 116], [906, 268], [918, 288], [918, 380]);
      b.screws([[948, 60], [948, 324]]);
    },
  },

  'sapphire-nitro-7': {
    col: '#6d6f6d',
    gap: [0.632, 0.836, 0.27, 1.5],
    box: [0, 0, 1300, 546],
    draw(b) {
      const K = '#1b1c1e';
      const E = '#969595';
      for (const [x0, n] of [[108, 7], [838, 10]] as const)
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 5; j++) {
            b.poly(K, ...disc(x0 + i * 25, 72 + j * 27.5, 4.6, 10));
            if (n > 7 || i > 1 || j === 0 || j > 2) b.poly(K, ...disc(x0 - 3 + i * 25, 272 + j * 28, 4.6, 10));
          }
      b.line(E, 1.5, [360, 195], [90, 195], [80, 205], [80, 251], [90, 261], [360, 261]);
      b.text('RADEON', 196, 228, 190, '#5c6066', { style: '700', stretch: 1.25, hollow: 1 });
      // A clear name plate that lights up on the real card.
      b.poly('#5f6165', ...rr(863, 193, 1074, 253, 8));
      b.poly('#a0a5ac', ...rr(867, 197, 1070, 249, 6));
      b.text('SAPPHIRE', 968, 223, 180, '#7f858d', { style: '900', stretch: 1.2, hollow: 0.9 });
      b.spring(322, 78, 588, 374, '#4a443f');
      b.line(E, 3, ...arcAt(566, 100, 30, -90, 70));
      b.line(E, 3, ...arcAt(342, 352, 30, 30, 220));
      // The raised comb over the board's edge, then the power plugs' bay, then the shroud's own open end.
      b.line('#595a5d', 3, ...rr(133, 432, 790, 503, 14), [133, 446]);
      for (const [a, c] of [[144, 237], [252, 345], [359, 562], [576, 670], [684, 778]] as const) b.slot(...rr(a, 444, c, 492, 8));
      b.line('#595a5d', 3, ...cutBox(1149, 43, 1264, 499, 30), [1179, 43]);
      b.window([1186, 56], [1251, 56], [1251, 488], [1186, 488], [1158, 462], [1158, 350], [1127, 350], [1127, 258], [1158, 258], [1158, 84]);
      b.screws([[118, 26], [259, 26], [601, 54], [803, 20], [1109, 16], [622, 487], [1108, 407], [28, 423]]);
      b.screws([[120, 307], [118, 409], [794, 169], [785, 390]], '#1b1c1e');
      b.text('BIOS SWITCH', 70, 419, 52, '#5c6066', { style: '700' });
      // Fin tips behind the comb.
      b.over();
      for (const [a, c] of [[144, 237], [252, 345], [359, 562], [576, 670], [684, 778]] as const) for (let x = a + 6; x < c - 4; x += 7.4) b.line('#8a857d', 1.8, [x, 452], [x - 2, 474]);
    },
  },
  'sapphire-nitro-79': {
    col: '#55534f',
    gap: [0.7, 0.855, 0.11],
    box: [33, 320, 620, 543],
    draw(b) {
      const K = '#2a2b2d';
      for (const x0 of [78, 440])
        for (let i = 0; i < (x0 < 100 ? 7 : 8); i++) for (let j = 0; j < 11; j++) if (j < 4 || j > 6) b.poly(K, ...disc(x0 + i * 12.4, 348 + j * 12.2, 2.3, 10));
      b.line('#a3a4a0', 1, [205, 396], [76, 396], [72, 400], [72, 418], [76, 422], [205, 422]);
      b.text('RADEON', 152, 409, 88, '#c3c4c0', { style: '700', stretch: 1.25, hollow: 1 });
      b.poly('#484946', ...rr(438, 398, 530, 420, 4));
      b.text('SAPPHIRE', 484, 409, 80, '#8d8e8b', { style: '900', stretch: 1.2, hollow: 0.9 });
      b.spring(175, 328, 338, 490, '#6a5e50');
      for (let i = 0; i < 25; i++) for (const y of [521, 532]) b.poly(K, ...disc(138 + i * 12, y, 2.2, 10));
      // The plate stops short; the shroud frames an open bay at the end.
      b.window([539, 334], [592, 334], [592, 530], [539, 530]);
      b.screws([[97, 411], [410, 403], [410, 486], [257, 505]]);
    },
  },

  'gb-low': {
    col: '#111114',
    box: [0, 0, 810, 290],
    cut: 1.5,
    bare: 0.953,
    closed: 1,
    draw: bareBoard,
  },

  'gb-windforce': {
    col: '#232528',
    box: [35, 128, 900, 448],
    draw(b) {
      for (let i = 0; i < 4; i++) b.line(W, 4.2, [35, 239 + i * 8.5], [398 + i * 3, 239 + i * 8.5], [508 + i * 12, 128]);
      for (let i = 0; i < 7; i++) {
        const x = i * 13;
        b.line(i > 4 ? '#a9acb1' : W, 6, [304 + x, 448], [566 + x, 170]);
      }
      b.line('#c3c6ca', 1.3, [395, 440], [456, 376], [456, 384], [606, 232], [606, 218]);
      b.text('GIGABYTE', 141, 293, 156, '#d5d7da', { style: '800' });
      b.text(b.family, 711, 150, 262, '#a4a7ac', { style: '700' });
      b.spring(236, 160, 383, 369, '#18191c');
      b.window([645, 184], [657, 172], [842, 172], [842, 382], [820, 405], [645, 405]);
      b.poly('#a4a7ac', [612, 340], [620, 332], [620, 396], [612, 388]);
      b.screws([[529, 334], [608, 310], [514, 143], [196, 141], [196, 387]]);
    },
  },

  'gb-eagle': {
    col: '#303234',
    round: 9,
    box: [935, 128, 1800, 448],
    draw(b) {
      const D = '#1f2022';
      for (let i = 0; i < 19; i++) for (let j = 0; j < 13; j++) b.poly('#8b8e93', [986 + i * 8.6, 230 + j * 8.8], [991 + i * 8.6, 230 + j * 8.8], [991 + i * 8.6, 235 + j * 8.8], [986 + i * 8.6, 235 + j * 8.8]);
      b.poly('#303234', [1016, 252], [1148, 252], [1148, 284], [1016, 284]);
      b.poly('#202123', [986, 300], [1000, 256], [1018, 292], [1002, 282], [1010, 312], [996, 298]);
      b.line(D, 2, [1140, 176], [994, 176], [984, 186], [984, 370], [994, 380], [1110, 380], [1140, 350]);
      b.line(D, 2, [1262, 132], [1320, 190], [1060, 446]);
      b.line(D, 2, [1325, 190], [1545, 410]);
      b.line('#a4a7ac', 1.4, [1322, 198], [1498, 372], [1498, 382], [1396, 382], [1388, 390], [1144, 390], [1137, 384], [1137, 376], [1322, 198]);
      b.text('EAGLE', 1083, 267, 118, '#3fb0e0', { style: '700', stretch: 1.4 });
      b.text(b.family, 1611, 150, 262, '#a4a7ac', { style: '700' });
      b.text('GIGABYTE', 1663, 427, 158, '#a4a7ac', { style: '800' });
      b.text('RISE TO THE TOP', 1186, 398, 84, '#a4a7ac', { style: '400', stretch: 1.2 });
      for (const q of hatch([[1502, 416], [1562, 416], [1576, 440], [1516, 440]], 60, 7, 6)) b.poly(D, ...q);
      b.spring(1136, 160, 1283, 369, '#18191c');
      b.window([1525, 172], [1741, 172], [1741, 406], [1540, 406], [1525, 392]);
      b.screws([[1428, 334], [1507, 310], [1414, 143], [1096, 141], [1096, 387]]);
    },
  },

  'gb-gaming': {
    col: '#37383a',
    box: [170, 198, 1398, 690],
    gap: (chip) => (/^50([89]0|70 Ti)/.test(chip) ? [0.48, 0.572, 0.27, 1.5] : chip.startsWith('907') ? [0.535, 0.79, 0.21] : chip.startsWith('906') ? [0.56, 0.68, 0.16] : undefined),
    draw: (b) => (b.family !== 'RADEON' ? (b.chip === '5070' || b.chip.startsWith('5060') ? gamingRtx(b) : gaming5080(b)) : b.chip.startsWith('906') ? gaming9060(b) : gaming9070(b)),
  },

  aorus: {
    col: '#34373b',
    box: [30, 618, 900, 947],
    draw(b) {
      b.poly('#0e0f11', [76, 654], [570, 654], [570, 885], [160, 885], [76, 800]);
      // Rays from the falcon's eye.
      for (let i = 0; i < 88; i++) {
        const a = (i / 88) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const far = Math.min(c > 0 ? 98 / c : -372 / c, s > 0 ? 100 / s : -128 / s);
        if (far > 60) b.line('#6b6f75', 1.4, [456 + c * 58, 784 + s * 58], [456 + c * far, 784 + s * far]);
      }
      b.mark(falcon, 452, 776, 130, '#3a3d42');
      b.line('#5b5f66', 1.6, [384, 764], [410, 850], [450, 836], [520, 770]);
      b.line('#6b6f75', 2, [76, 654], [780, 654], [852, 700], [852, 905], [190, 905], [76, 800], [76, 654]);
      b.poly('#0b0c0e', [558, 654], [588, 654], [588, 885], [558, 885]);
      b.poly('#b7c3d8', [588, 654], [601, 654], [601, 885], [588, 885]);
      b.text('AORUS', 571, 746, 92, '#c78fd8', { rot: 90, style: 'italic 900', stretch: 1.2 });
      b.text(b.family, 875, 785, 216, '#a4a7ac', { rot: 90, style: '700' });
      b.spring(196, 658, 378, 874, '#3a3d42');
      b.window([602, 655], [780, 655], [850, 700], [850, 903], [602, 903]);
    },
  },

  'aorus-elite': {
    col: '#2a2c30',
    box: [937, 626, 1800, 944],
    draw(b) {
      // Glossy panels, the falcon across them.
      b.poly('#3a3c41', [1090, 626], [1800, 626], [1800, 884]);
      b.poly('#4a4c52', [1100, 626], [1420, 626], [1440, 750]);
      b.poly('#2a2c30', [1400, 660], [1500, 626], [1520, 790], [1440, 756]);
      b.mark(falcon, 1484, 722, 124, '#141518');
      for (const [x, w] of [[1022, 32], [1142, 22]] as const) b.poly('#a9adb4', [x, 944], [x + w, 944], [x + w + 262, 626], [x + 262, 626]);
      b.line('#17181b', 2, [1160, 944], [1440, 640]);
      amd(b, 1059, 720, 132, '#c9ccd0');
      b.screws(four(1101, 646, 1240, 788));
      for (let i = 0; i < 13; i++) for (const y of [908, 922]) b.slot([958 + i * 19, y], [970 + i * 19, y], [964 + i * 19, y + 8], [952 + i * 19, y + 8]);
      for (const q of hatch([[1636, 668], [1754, 668], [1754, 866], [1560, 790], [1560, 762]], -50, 12, 9)) b.window(...q);
      for (const q of hatch([[1516, 836], [1590, 872], [1754, 888], [1754, 928], [1516, 928]], 50, 12, 9)) b.window(...q);
      b.poly('#8d9197', [1520, 784], [1684, 846], [1684, 880], [1502, 812]);
      b.text('AORUS', 1595, 832, 104, '#d9c7f0', { rot: 20, style: 'italic 900', stretch: 1.2 });
    },
  },

  'zotac-solid': {
    col: '#4d4d4e',
    cut: 8,
    box: [41, 50, 626, 250],
    draw(b) {
      const G = '#b8a57c';
      b.mark(hornLines, 126, 143, 92, G);
      b.text(b.family, 332, 143, 148, '#a5a3a6', { rot: -45, style: '700' });
      b.poly(G, [402, 62], [467, 62], [424, 108], [412, 108], [431, 82], [388, 82]);
      b.poly(G, [340, 173], [351, 173], [331, 199], [374, 199], [351, 221], [292, 221]);
      b.text('ZOTAC GAMING', 618, 148, 58, G, { rot: -90, style: '900', stretch: 0.8 });
      b.screws(four(184, 77, 265, 203), '#1d1d1c');
      for (const [x, y, d] of [[171, 58, 1], [171, 222, -1]] as const) b.line(G, 3, [x - 4, y - d * 5], [x + 4, y + d * 5]);
      for (const q of hatch([[398, 110], [414, 106], [505, 196], [505, 232], [395, 232], [344, 172]], 45, 5, 6.5)) for (const r of hatch(q, -45, 32, 5)) b.slot(...r);
      b.window([453, 66], [582, 66], [591, 76], [519, 140]);
      b.window([436, 82], [507, 149], [476, 177], [436, 138]);
      b.window([601, 84], [601, 214], [532, 149]);
      b.window([520, 160], [588, 224], [578, 235], [512, 235], [512, 200], [492, 187]);
      b.slot([605, 80], [610, 86], [610, 196], [605, 202]);
    },
  },
  'zotac-amp': { col: '#5f5d60', cut: 10, box: [692, 8, 1262, 278], draw: (b) => zotac2(b, '#b99470', '#b2714e') },
  // The AMP's plate in the Twin Edge's grey.
  'zotac-twin': { col: '#33353a', cut: 10, box: [692, 8, 1262, 278], draw: (b) => zotac2(b, '#a4a7ad') },

  pny: {
    col: '#1b1c1e',
    box: [40, 88, 898, 389],
    gap: (chip) => ({ '5050': [0, 0, 0], '5060 Ti': [0, 0, 0], '5060': [0.215, 0.366, 0.04, 1], '5070': [0.416, 0.51, 0.085, 1], '5070 Ti': [0.458, 0.545, 0.085, 1], '5080': [0.42, 0.515, 0.22, 1], '5090': [0.505, 0.6, 0.03, 1] } as Record<string, Gap>)[chip],
    draw: (b) => pny(b, false),
  },
  'pny-argb': { col: '#1b1c1e', box: [47, 518, 997, 858], gap: [0, 0, 0], draw: (b) => pny(b, true) },
  'pny-slim': {
    col: '#242528',
    round: 9,
    box: [42, 87, 898, 493],
    gap: [0.455, 0.588, 0.3, 1],
    draw(b) {
      b.mark(pnyMark, 150, 240, 196, W);
      b.text(b.family.split(' ')[0]!, 148, 385, 183, W, { style: '700' });
      b.text(`RTX ${b.chip}`, b.chip.length > 4 ? 172 : 148, 422, b.chip.length > 4 ? 233 : 183, W, { style: '700' });
      b.text('CE  FC  UK  CA', 717, 108, 170, '#75777b', { style: '400' });
      b.spring(265, 131, 387, 320);
      // A round opening in a square one, the ring left standing between them.
      b.window(...disc(712, 284, 146, 64));
      for (const [x, y, sx, sy] of [[576, 145, 1, 1], [848, 145, -1, 1], [576, 423, 1, -1], [848, 423, -1, -1]] as const) b.window([x, y], [x + sx * 58, y], [x + sx * 26, y + sy * 24], [x, y + sy * 54]);
      b.screws([[90, 99], [206, 99], [402, 99], [527, 108], [861, 129], [861, 355], [62, 358], [206, 358], [402, 344], [553, 344], [73, 474]]);
    },
  },

  'xfx-swift': {
    col: '#2a2b2d',
    gap: [0.45, 0.68, 0.2],
    box: [680, 600, 1255, 840],
    draw(b) {
      for (let i = 0; i < 10; i++) {
        const y = 638 + i * 11.6;
        b.line('#151617', 4.2, [735, y], [822 - i * 7, y], [848 - i * 5, y + 58], [866 + i * 5, y + 58], [895 + i * 7, y], [1070, y]);
      }
      for (let i = 0; i < 11; i++) b.slot([697, 636 + i * 11.6], [733, 636 + i * 11.6], [733, 641 + i * 11.6], [697, 641 + i * 11.6]);
      b.window([1090, 636], [1226, 636], [1226, 806], [1090, 806]);
      b.screws([[1015, 740], [870, 783]]);
    },
  },
  'xfx-quicksilver': { col: '#2a2b2d', gap: [0.45, 0.69, 0.19], box: [36, 37, 625, 247], draw: (b) => xfxLong(b, false) },
  'xfx-mercury': { col: '#2a2b2d', gap: [0.45, 0.69, 0.19], box: [36, 37, 625, 247], draw: (b) => xfxLong(b, true) },

  'asrock-steel-legend': {
    col: '#e3e5ea',
    box: [0, 0, 1208, 524],
    pale: 1,
    draw(b) {
      const G = '#c6cad1';
      const D = '#7b7f8a';
      const bars = (p: Pt[], deg: number, w: number, gap: number, col = G) => {
        for (const q of hatch(p, deg, w, gap)) b.poly(col, ...q);
      };
      // The panel with AMD's name, its stripes above and below.
      bars([[16, 68], [205, 68], [245, 108], [262, 142], [16, 142]], 124, 56, 40);
      bars([[22, 304], [262, 304], [232, 340], [200, 377], [48, 377], [22, 350]], 56, 56, 40);
      b.line(D, 3, [16, 78], [26, 66], [205, 66], [262, 118]);
      b.line(D, 3, [16, 78], [24, 350], [52, 379], [205, 379], [285, 306], [470, 306]);
      amd(b, 144, 222, 164, D);
      // The octagon round the badge.
      const oct: Pt[] = [[570, 84], [728, 84], [828, 176], [828, 268], [728, 350], [566, 350], [462, 262], [462, 176]];
      bars(oct.map(([x, y]): Pt => [Math.min(x, 648), y]), 133, 46, 26);
      bars(oct.map(([x, y]): Pt => [Math.max(x, 652), y]), 47, 46, 26);
      b.poly('#d3d6dc', [650, 100], [768, 218], [650, 336], [532, 218]);
      b.mark(diamondS, 652, 218, 146, D);
      for (const s of [-1, 1]) for (const [d, k] of [[78, 30], [116, 20]] as const) b.poly(D, [652 + s * d, 218 - k], [652 + s * (d + 14), 218 - k], [652 + s * (d + 14 + k), 218], [652 + s * (d + 14), 218 + k], [652 + s * d, 218 + k], [652 + s * (d + k), 218]);
      // Bands and lines along the top.
      b.poly(G, [100, 8], [238, 8], [250, 34], [128, 34]);
      b.poly(G, [560, 36], [780, 36], [800, 14], [980, 14], [962, 34], [812, 34], [795, 48], [545, 48]);
      b.line(D, 3, [540, 62], [630, 62]);
      b.line(D, 6, [640, 74], [795, 74]);
      b.line(D, 3, [446, 130], [520, 58], [545, 44], [770, 44], [800, 30], [985, 30], [1000, 38], [1190, 38], [1196, 130]);
      bars([[808, 52], [858, 52], [838, 80], [808, 80]], 125, 6, 5, D);
      // And along the bottom.
      b.poly(D, [288, 306], [460, 306], [474, 321], [272, 321]);
      b.poly(G, [285, 336], [480, 336], [498, 352], [498, 386], [480, 400], [262, 400], [262, 360]);
      bars([[300, 357], [352, 357], [318, 407], [266, 407]], 124, 11, 7, D);
      bars([[362, 357], [420, 357], [386, 407], [328, 407]], 124, 11, 7, '#eceef1');
      b.line(D, 3, [112, 380], [140, 410], [250, 410], [262, 398]);
      b.line(D, 3, [448, 306], [486, 330], [545, 390], [905, 390], [962, 384], [1090, 262], [1090, 178], [1112, 138]);
      b.line(D, 6, [600, 371], [715, 371]);
      b.line(D, 6, [728, 358], [808, 358], [826, 376], [890, 376]);
      bars([[810, 352], [832, 352], [862, 382], [834, 382]], 55, 6, 5, D);
      b.line(D, 3, [985, 388], [1170, 388], [1200, 350], [1200, 160]);
      b.line(D, 4, [836, 464], [960, 464]);
      b.poly('#8b8f99', ...rr(594, 418, 666, 442, 4));
      b.text('ARGB HEADER', 630, 430, 62, '#eceef1', { style: '800' });
      b.text('LED OFF ON', 630, 405, 58, D, { style: '700' });
      b.spring(240, 20, 496, 300, '#3a3034');
      b.window([856, 60], [1130, 60], [1130, 98], [1020, 98], [925, 198], [856, 198], [831, 172], [831, 86]);
      b.window([1035, 121], [1074, 121], [1035, 168], [1035, 262], [925, 370], [856, 370], [831, 345], [831, 235], [925, 235]);
      b.window([1125, 121], [1174, 121], [1174, 335], [1140, 370], [1000, 370], [1077, 275], [1077, 172]);
      for (const x of [878, 912, 946]) b.slot([x, 479], [x + 16, 479], [x + 36, 507], [x + 20, 507]);
      b.text('ASRock', 1043, 492, 112, D, { style: 'italic 900', stretch: 1.2 });
      // The strip that folds over the edge: a dark gap above it and long openings along it.
      b.slot([120, 452], [548, 452], [530, 464], [204, 464], [192, 458], [130, 458]);
      b.slot([70, 482], [172, 482], [184, 496], [84, 496]);
      b.slot([196, 482], [378, 482], [368, 496], [208, 496]);
      b.slot([392, 482], [538, 482], [526, 496], [382, 496]);
      b.screws([[99, 25], [800, 65], [1180, 92], [115, 427], [802, 316], [1180, 440], [178, 468], [568, 470]]);
    },
  },

  'asrock-challenger': {
    col: '#29292a',
    box: [0, 0, 1243, 535],
    draw(b) {
      const D = '#141415';
      const q = (...p: Pt[]) => p.map(([x, y]): Pt => [1258 - x, 1385 - y]);
      // Broad dark stripes round the name plate, a triangle where they start, stepped lines above and below.
      for (const h of hatch(q([780, 1040], [1255, 1040], [1255, 1105], [795, 1105], [795, 1222], [1255, 1222], [1255, 1288], [560, 1288], [560, 1198], [650, 1198]), 131, 21, 19)) b.poly(D, ...h);
      b.poly('#29292a', ...q([440, 1190], [560, 1190], [650, 1300], [440, 1300]));
      b.line(D, 7, ...q([500, 1285], [560, 1222], [628, 1285], [500, 1285], [560, 1222]));
      b.poly('#1d1d1e', ...q([800, 1108], [1200, 1108], [1200, 1220], [800, 1220]));
      b.line('#3a3a3c', 2, ...q([812, 1118], [1188, 1118], [1188, 1210], [812, 1210], [812, 1118]));
      b.poly(D, ...q([438, 1012], [790, 1012], [742, 1058], [492, 1058]));
      b.line(D, 5, ...q([115, 945], [345, 945], [510, 1078], [735, 1078], [860, 930], [1068, 930], [1140, 992], [1255, 992]));
      b.line(D, 5, ...q([410, 1300], [530, 1175], [665, 1165], [800, 1010], [840, 970], [1050, 975]));
      b.line(D, 4, ...q([680, 1318], [905, 1318], [920, 1306], [1255, 1306]));
      b.over();
      b.text('ASRock', 1258 - 610, 1385 - 1034, 128, '#57585b', { style: 'italic 900', stretch: 1.2 });
      if (b.family === 'RADEON') {
        amd(b, 1258 - 1000, 1385 - 1164, 180, W);
        b.mark(challenger, 1258 - 700, 1385 - 975, 255, W);
      } else b.mark(challenger, 1258 - 998, 1385 - 1165, 330, W);
      for (const [x, y] of [[405, 955], [1060, 985], [618, 1140]] as const) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.poly('#d5d6d8', ...disc(1258 - (x + i * 14 - j * 4), 1385 - (y + j * 14), 4, 8));
      b.poly('#dcddde', ...q([1072, 1306], [1250, 1306], [1250, 1348], [1072, 1348]));
      for (let i = 0; i < 38; i++) b.line('#1b1c1e', 0.9 + (i % 3), ...q([1084 + i * 4, 1322], [1084 + i * 4, 1336]));
      b.screws(q([970, 1096], [970, 1274], [655, 1280]), '#0c0c0d');
      b.screws(q([650, 1106]), '#e2e3e5');
      b.window(...q([112, 965], [368, 965], [392, 990], [392, 1148], [248, 1292], [186, 1292], [112, 1240]));
      b.window(...q([398, 1226], [410, 1238], [410, 1334], [394, 1350], [292, 1350], [276, 1334]));
      b.slot(...q([100, 906], [212, 906], [234, 928], [100, 928]));
      b.slot(...q([246, 904], [348, 904], [370, 928], [268, 928]));
      for (const [a, c] of [[634, 732], [752, 850], [872, 970], [992, 1182]] as const) b.slot(...q([a + 8, 889], [c - 8, 889], [c, 897], [c, 910], [c - 14, 924], [a + 14, 924], [a, 910], [a, 897]));
    },
  },

  // ocinside.de's photo of the back.
  'asrock-taichi': {
    col: '#121316',
    gap: [0.538, 0.673, 0.29],
    // The board stops short of the edge; fins show through the slanted openings above it.
    board: 0.28,
    box: [45, 88, 1665, 668],
    draw(b) {
      const G = '#d9a046';
      const S = '#1e1f23';
      // Slightly raised bands along the slot edge and across the plate.
      b.poly(S, [1060, 400], [880, 432], [862, 445], [905, 480], [1020, 480], [1010, 432], [1040, 432]);
      b.poly(S, [1185, 95], [1575, 95], [1535, 132], [1130, 132]);
      b.poly(S, [610, 400], [870, 400], [850, 412], [615, 412]);
      b.line(G, 4, [80, 130], [178, 224], [370, 224]);
      b.mark(gear(16, 0, 180), 180, 226, 118, G);
      b.mark(gear(16), 696, 180, 118, G);
      b.mark(gear(30, 112, 345, true), 847, 315, 268, G);
      b.mark(gear(16, 165, 320), 1062, 318, 108, G);
      b.mark(gear(20, 188, 352), 512, 503, 195, G);
      b.line(G, 6, [1303, 88], [1042, 343], [920, 343], [612, 638], [205, 638], [180, 664]);
      b.line(G, 4, [850, 402], [1045, 402], [1172, 517], [1134, 553]);
      b.line(G, 4, [48, 418], [78, 448], [385, 448], [442, 503], [608, 503]);
      b.line(G, 4, [757, 90], [822, 143], [1040, 143]);
      amd(b, 198, 365, 254, G);
      b.text('TAICHI', 953, 119, 165, G, { style: '800', stretch: 1.3 });
      b.text('LED', 958, 498, 36, G, { style: '700' });
      b.text('OFF  ON', 960, 515, 92, G, { style: '700' });
      b.text('BIOS', 122, 498, 44, G, { style: '700' });
      b.text('Q  P', 123, 515, 40, G, { style: '700' });
      b.spring(352, 100, 655, 378, '#a39c96');
      // The far fan blows out between slanted struts.
      b.window([1128, 140], [1232, 140], [1104, 262], [1104, 158]);
      b.window([1270, 140], [1555, 140], [1198, 497], [1108, 425], [1108, 292]);
      b.window([1490, 252], [1505, 440], [1345, 618], [1200, 618], [1200, 540]);
      b.window([1520, 215], [1578, 165], [1590, 300], [1532, 357]);
      b.window([1597, 340], [1602, 570], [1555, 618], [1418, 618], [1537, 490], [1535, 405]);
      b.slot([85, 530], [235, 530], [130, 612], [80, 612]);
      b.slot([290, 535], [498, 535], [425, 608], [160, 608], [160, 592]);
      b.slot([545, 535], [715, 535], [640, 608], [455, 608]);
      b.slot([825, 529], [865, 529], [865, 612], [745, 612], [745, 604]);
      b.screws([[69, 507], [178, 490], [171, 637], [731, 637], [891, 504], [1164, 573], [1621, 165], [1643, 369], [1641, 583]], '#8f8c86');
      b.screws([[1072, 150], [1082, 411], [633, 505], [843, 108], [846, 315], [509, 97]]);
    },
  },

  'intel-le': {
    col: '#333436',
    round: 9,
    box: [43, 615, 617, 823],
    closed: 1,
    draw(b) {
      // Four arcs of small squares, growing towards the corner.
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 22; i++) {
          const a = (180 + (i / 21) * 82) * TURN;
          const r = 132 - j * 9;
          const s = 1.1 + 2 * Math.sin(((i + 2) / 25) * Math.PI) - j * 0.35;
          b.poly('#e9ebee', ...([[-s, -s], [s, -s], [s, s], [-s, s]] as Pt[]).map(([x, y]): Pt => [190 + Math.cos(a) * r + x, 752 + Math.sin(a) * r + y]));
        }
      b.text('intel', 187, 713, 70, '#eceef0', { style: '700' });
      b.text('ARC', 243, 736, 55, '#eceef0', { style: '400', stretch: 1.15 });
      b.text(b.chip, 260, 751, 27, '#eceef0', { style: '400' });
      b.poly('#141518', ...rr(371, 631, 593, 804, 9));
      b.window(...rr(394, 637, 589, 798, 7));
    },
  },
};

/** A name, mark or light on the top edge, read with the backplate up: x runs from the bracket to the far end. */
export interface EdgePrint {
  /** Only on this chip's card, or with a ! in front on every other. */
  chip?: string;
  /** Only on cards of this family. */
  of?: 'GEFORCE' | 'RADEON';
  /** Words ({family} and {chip} are filled in from the card), or a mark. */
  s?: string;
  d?: Draw;
  /** The mark is wide and low: as wide as given, however little room there is across. */
  full?: 1;
  /** Middle and width, as fractions of the card's length. */
  x: number;
  w: number;
  ink?: string;
  /** Only on the cards with this many fans. */
  fans?: 2 | 3;
  /** Glows on cards that have lighting. */
  lit?: 1;
  style?: string;
  stretch?: number;
  /** Colour of a raised strip it sits on. */
  strip?: string;
  /** Middle, as a share of the thickness from the fan side; left out for the middle of the closed part. */
  v?: number;
  /** Room for it across the edge, as a share of the thickness (with `v`). */
  tall?: number;
  /** Printed over the rolled front edge (gpuTops.ts), on a dark patch this colour if given. */
  wrap?: 1;
  patch?: string;
  /** A see-through plate standing over the fins, this many times the name's width, narrower along its top. */
  plate?: number;
  /** Dark letters on a lit panel (Steel Legend). */
}

const B7 = '700';
const IT = 'italic 900';
const fam = (x: number, w = 0.24, more: Partial<EdgePrint> = {}): EdgePrint => ({ s: '{family}', x, w, style: B7, ...more });

/** A row of slanted dashes, 2 wide. */
const dashes = (n: number, h: number): Draw => (g, ink) => {
  g.fillStyle = ink;
  const p = 2 / n;
  for (let i = 0; i < n; i++) {
    const x = -1 + i * p;
    g.beginPath();
    for (const [a, b] of [[0, h], [p * 0.5, h], [p * 0.95, -h], [p * 0.45, -h]] as const) g.lineTo(x + a, b);
    g.fill();
  }
};
/** TUF's lit mark in its outline, with a small dash at each corner. */
const tufLamp: Draw = (g, ink) => {
  g.save();
  g.scale(0.72, 0.72);
  tuf(g, ink);
  g.restore();
  g.strokeStyle = ink;
  g.lineWidth = 0.09;
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    g.beginPath();
    g.moveTo(x * 0.96, y * 0.43);
    g.lineTo(x * 0.8, y * 0.3);
    g.stroke();
  }
};

/** Suprim's lit gem: a tall hexagon split into facets. */
const suprimGem: Draw = (g, ink) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.13;
  g.lineJoin = 'round';
  const [w, a] = [0.62, 0.52];
  g.beginPath();
  for (const [x, y] of [[0, -0.95], [w, -a], [w, a], [0, 0.95], [-w, a], [-w, -a]] as const) g.lineTo(x, y);
  g.closePath();
  for (const [x0, y0, x1, y1] of [[0, -0.95, 0, 0.95], [-w, -a, w, a * 0.4], [w, -a, -w, a * 0.4], [-w, a * 0.4, w, a * 0.4]] as const) {
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
  }
  g.stroke();
};

/** On the Nitro+ RX 7000's long light. */
const NITRO_BAR: EdgePrint[] = [{ s: 'RADEON', x: 0.1, w: 0.1, v: 0.24, tall: 0.24, style: B7, stretch: 1.25, ink: '#3a3c40' }, { d: (g, ink) => fox(g, ink), x: 0.9, w: 0.05, v: 0.24, tall: 0.24, ink: '#3a3c40' }];

export const EDGES: Record<GpuLookId, EdgePrint[]> = {
  fe: [fam(0.84, 0.22, { lit: 1, v: 0.5, tall: 0.4 })],
  'asus-tuf': [{ d: tufTicks, x: 0.13, w: 0.185, v: 0.28, tall: 0.7, ink: '#d8d9d8' }, 
    fam(0.425, 0.29, { v: 0.21, tall: 0.3, ink: '#c9c9c5', of: 'GEFORCE' }), { d: dashes(6, 0.24), x: 0.645, w: 0.12, v: 0.21, tall: 0.3, ink: '#c9c9c5', of: 'GEFORCE' }, fam(0.5, 0.29, { v: 0.21, tall: 0.36, ink: '#d3d3d0', of: 'RADEON' }),
    { d: tufLamp, x: 0.875, w: 0.15, v: 0.25, tall: 0.42, lit: 1, chip: '!9060 XT' }, { d: tufLamp, x: 0.875, w: 0.15, v: 0.36, tall: 0.5, lit: 1, chip: '9060 XT' },
  ],
  'asus-prime': [fam(0.255, 0.35, { wrap: 1 }), { s: 'PRIME', x: 0.71, w: 0.5, style: '900', stretch: 2, ink: '#0b0c0e', wrap: 1 }, { s: 'ASUS', x: 0.812, w: 0.125, v: 0.855, tall: 0.2, style: IT, stretch: 1.4 }],
  'asus-dual': [fam(0.24, 0.39, { v: 0.27, tall: 0.34 }), { s: 'ASUS', x: 0.77, w: 0.28, v: 0.27, tall: 0.34, style: IT, stretch: 1.4, ink: '#2b2c2f' }],
  'asus-dual-silver': [fam(0.225, 0.35), { s: 'ASUS', x: 0.565, w: 0.177, style: IT, stretch: 1.4, chip: '!5070' }, { s: 'ASUS', x: 0.845, w: 0.16, style: IT, stretch: 1.4, chip: '5070' }],
  'rog-astral': [{ d: icon(ROG, 2), x: 0.08, w: 0.055, v: 0.125, tall: 0.2, ink: '#c9c7c2' }, fam(0.235, 0.265, { v: 0.125, tall: 0.18, ink: '#c9c7c2' }), { s: 'R E P U B L I C    O F    G A M E R S', x: 0.765, w: 0.41, v: 0.22, tall: 0.07, style: B7, stretch: 1.6, ink: '#2b2d31' }],
  'msi-gaming': [
    { d: dragonMark, x: 0.31, w: 0.07, v: 0.17, lit: 1, fans: 3 },
    { s: 'msi', x: 0.435, w: 0.125, v: 0.17, tall: 0.36, style: IT, stretch: 1.35, lit: 1, fans: 3 },
    { d: dashes(3, 0.8), x: 0.68, w: 0.08, v: 0.17, lit: 1, fans: 3 },
    fam(0.765, 0.29, { v: 0.84, tall: 0.34, fans: 3 }),
    { d: dragonMark, x: 0.16, w: 0.072, v: 0.19, lit: 1, fans: 2 },
    { s: 'msi', x: 0.31, w: 0.17, v: 0.19, style: IT, stretch: 1.2, lit: 1, fans: 2 },
    { d: dashes(3, 0.8), x: 0.48, w: 0.12, v: 0.19, ink: '#6f5f50', fans: 2 },
    fam(0.745, 0.37, { v: 0.87, tall: 0.2, fans: 2 }),
  ],
  'msi-ventus': [
    fam(0.23, 0.33, { fans: 3, v: 0.83, tall: 0.31 }),
    { s: 'msi', x: 0.77, w: 0.13, v: 0.83, tall: 0.34, style: IT, stretch: 1.3, fans: 3 },
    fam(0.335, 0.385, { fans: 2, v: 0.46, tall: 0.32 }),
    { s: 'msi', x: 0.15, w: 0.16, v: 0.82, tall: 0.36, style: IT, stretch: 1.3, fans: 2 },
  ],
  'msi-shadow': [{ s: 'msi', x: 0.14, w: 0.13, style: IT, stretch: 1.2 }, fam(0.72, 0.3)],
  'msi-suprim': [{ s: 'S U P R I M', x: 0.265, w: 0.24, v: 0.455, tall: 0.21, style: '500', stretch: 1.3, lit: 1, plate: 1.24 }, fam(0.677, 0.255, { v: 0.9, tall: 0.22 }), { d: suprimGem, x: 0.963, w: 0.055, v: 0.56, tall: 0.4, lit: 1 }],
  'msi-vanguard': [fam(0.185, 0.27, { v: 0.9, tall: 0.24, ink: '#1d1e21' }), { d: dragonMark, x: 0.735, w: 0.05, v: 0.45, tall: 0.26, lit: 1 }, { s: 'msi', x: 0.825, w: 0.085, v: 0.45, tall: 0.26, style: IT, stretch: 1.2, lit: 1 }],
  'sapphire-pulse': [
    { s: 'SAPPHIRE', x: 0.46, w: 0.155, v: 0.26, tall: 0.2, style: B7, stretch: 1.4, ink: '#a3262c', chip: '!9070' },
    fam(0.875, 0.14, { v: 0.17, ink: '#b8323a', style: '800', stretch: 1.2, chip: '!9070' }),
    { s: 'SAPPHIRE', x: 0.885, w: 0.15, v: 0.17, tall: 0.2, style: B7, stretch: 1.3, ink: '#a32c33', chip: '9070' },
    fam(0.13, 0.15, { v: 0.17, ink: '#a32c33', style: '800', stretch: 1.2, chip: '9070' }),
  ],
  'sapphire-pulse-7': [{ s: 'SAPPHIRE', x: 0.3, w: 0.2, style: B7, stretch: 1.3, ink: '#b6b9be' }, fam(0.86, 0.2, { ink: '#d3262f', style: '800', stretch: 1.2 })],
  'sapphire-pure': [{ s: 'SAPPHIRE', x: 0.45, w: 0.12, v: 0.27, tall: 0.18, style: B7, stretch: 1.4, ink: '#3a3c42' }, fam(0.875, 0.14, { v: 0.17, ink: '#a3a6ac', style: '800', stretch: 1.2 })],
  'sapphire-nitro': [{ s: 'RADEON', x: 0.135, w: 0.12, v: 0.5, style: '800', stretch: 1.2, ink: '#262521', plate: 1.2 }, { d: fox, x: 0.908, w: 0.075, v: 0.56, tall: 0.34, ink: '#262521' }],
  'sapphire-nitro-96': [{ s: 'RADEON', x: 0.13, w: 0.12, v: 0.52, style: '800', stretch: 1.2, ink: '#262521', plate: 1.2 }, { d: fox, x: 0.908, w: 0.075, v: 0.56, tall: 0.34, ink: '#262521' }],
  'sapphire-nitro-7': NITRO_BAR,
  'sapphire-nitro-79': NITRO_BAR,
  'gb-low': [{ s: 'GIGABYTE', x: 0.25, w: 0.3, v: 0.266, tall: 0.22, style: '900', stretch: 1.15, ink: '#1d1e21' }, fam(0.735, 0.415, { v: 0.262, tall: 0.26, ink: '#c6c8cb' })],
  'gb-windforce': [{ s: 'GIGABYTE', x: 0.222, w: 0.235, v: 0.255, tall: 0.24, style: '800', stretch: 1.15, ink: '#141518' }, fam(0.78, 0.31, { v: 0.255, tall: 0.24, ink: '#a9acb1' })],
  'gb-eagle': [{ s: 'GIGABYTE', x: 0.235, w: 0.18, v: 0.265, tall: 0.24, style: '800', stretch: 1.1, ink: '#141518' }, fam(0.795, 0.27, { v: 0.265, tall: 0.24 })],
  'gb-gaming': [fam(0.293, 0.254, { v: 0.185, tall: 0.24, ink: '#d9dadb' }), { s: 'GIGABYTE', x: 0.747, w: 0.12, v: 0.19, tall: 0.18, style: '800', ink: '#e3e4e5' }],
  aorus: [fam(0.25, 0.26, { v: 0.3, tall: 0.3 }), { s: 'AORUS', x: 0.685, w: 0.18, v: 0.28, tall: 0.3, style: IT, stretch: 1.3, ink: '#84878d' }],
  'aorus-elite': [{ s: 'RADEON', x: 0.15, w: 0.19, v: 0.24, tall: 0.24, style: '700', stretch: 1.25 }, { s: 'AORUS', x: 0.87, w: 0.16, v: 0.25, tall: 0.28, style: IT, stretch: 1.25, ink: '#77797e' }],
  'zotac-solid': [fam(0.24, 0.31, { ink: '#f4f2ec', strip: '#a8966f' }), { d: dashes(5, 0.9), x: 0.5, w: 0.07, ink: '#2b2b29' }, { s: 'ZOTAC GAMING', x: 0.7, w: 0.15, style: '900', stretch: 0.85, lit: 1 }, { d: hornMark, x: 0.88, w: 0.06, v: 0.38, lit: 1 }],
  'zotac-twin': [fam(0.24, 0.36), { d: dashes(3, 0.8), x: 0.46, w: 0.055, ink: '#1b1c1e' }, { s: 'ZOTAC GAMING', x: 0.62, w: 0.22, style: '900', stretch: 0.85, ink: '#8d9096' }, { d: hornMark, x: 0.87, w: 0.075, v: 0.4, ink: '#8d9096' }],
  'zotac-amp': [fam(0.24, 0.34, { ink: '#f4f2ec', strip: '#b99470' }), { d: dashes(3, 0.8), x: 0.46, w: 0.055, ink: '#1b1c1e' }, { s: 'ZOTAC GAMING', x: 0.63, w: 0.22, style: '900', stretch: 0.85, lit: 1 }, { d: hornMark, x: 0.87, w: 0.075, v: 0.4, ink: '#8d9096' }],
  pny: [
    { d: pnyMark, full: 1, x: 0.31, w: 0.17, v: 0.36, tall: 0.3, fans: 3 },
    { s: '{family} {chip}', x: 0.745, w: 0.42, v: 0.27, tall: 0.42, style: B7, fans: 3 },
    { d: pnyMark, full: 1, x: 0.335, w: 0.2, v: 0.27, tall: 0.34, fans: 2, chip: '!5060' },
    { s: '{family} {chip}', x: 0.72, w: 0.52, v: 0.27, tall: 0.5, style: B7, fans: 2, chip: '!5060' },
    { d: pnyMark, full: 1, x: 0.19, w: 0.25, v: 0.26, tall: 0.36, chip: '5060' },
    fam(0.665, 0.53, { v: 0.26, tall: 0.5, chip: '5060' }),
  ],
  'pny-slim': [{ s: '{family} {chip}', x: 0.235, w: 0.4, v: 0.22, tall: 0.42, style: B7 }, { d: pnyMark, full: 1, x: 0.89, w: 0.155, v: 0.22, tall: 0.3 }],
  'pny-argb': [{ d: pnyMark, full: 1, x: 0.367, w: 0.15, v: 0.51, tall: 0.3, lit: 1 }, { s: '{family} {chip}', x: 0.775, w: 0.4, v: 0.25, tall: 0.42, style: B7 }],
  'xfx-swift': [fam(0.12, 0.17, { v: 0.25, tall: 0.22, style: '800', stretch: 1.25 }), { d: xfxWord, x: 0.885, w: 0.15, v: 0.24, tall: 0.42, lit: 1 }],
  'xfx-quicksilver': [fam(0.12, 0.17, { v: 0.25, tall: 0.22, style: '800', stretch: 1.25 }), { d: xfxWord, x: 0.885, w: 0.145, v: 0.24, tall: 0.42, lit: 1 }],
  // The Mercury wears its names on the lit slope.
  'xfx-mercury': [{ s: 'RADEON', x: 0.095, w: 0.125, style: '800', stretch: 1.25, ink: '#f4f5f7', wrap: 1 }, { d: xfxWord, x: 0.912, w: 0.1, ink: '#f4f5f7', wrap: 1 }],
  'asrock-steel-legend': [{ s: 'STEEL LEGEND', x: 0.322, w: 0.215, v: 0.285, style: '900', stretch: 1.15, ink: '#2b2d33' }, { d: steelLegend, x: 0.184, w: 0.04, v: 0.285, ink: '#2b2d33' }, fam(0.897, 0.13, { v: 0.15, ink: '#7a7e8c', style: '800', stretch: 1.2 })],
  'asrock-challenger': [{ s: 'ASRock', x: 0.218, w: 0.155, v: 0.365, tall: 0.24, style: 'italic 900', stretch: 1.25 }, { d: corners, x: 0.565, w: 0.17, v: 0.2, tall: 0.2 }, fam(0.835, 0.19, { v: 0.24, tall: 0.24, style: '800', stretch: 1.2 })],
  'asrock-taichi': [{ d: taichi, x: 0.115, w: 0.05, v: 0.245, tall: 0.26, lit: 1 }, { s: 'TAICHI', x: 0.24, w: 0.17, v: 0.245, tall: 0.26, style: B7, stretch: 1.3, lit: 1 }, fam(0.83, 0.2, { v: 0.27, tall: 0.3, ink: '#d59a3c', style: '800', stretch: 1.35 })],
  'intel-le': [{ s: 'intel ARC', x: 0.31, w: 0.125, v: 0.8, tall: 0.2, style: '500' }],
};
