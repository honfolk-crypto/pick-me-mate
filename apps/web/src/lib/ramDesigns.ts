/**
 * What each memory line looks like: its outline, raised parts, light bar and print, read off the maker's or a reviewer's
 * picture (sources in docs/RAM_LOOKS.md). Points are in picture pixels, x right and y down; `frame` says where the stick's
 * own edges are in that picture, so ramStyles.ts can put them on a real stick's length and the kit's catalogue height.
 */
import { corsair } from './fanMarks';
import { beastMark, furyMark, viperMark, type Tech } from './ramLetters';
import type { RamLookId } from './ramLookList';

export type Pt = [number, number];

/** Draws the print on one face. On the back of the stick places are mirrored, like the outline, but words still read. */
export interface Pen {
  poly: (col: string, ...shapes: Pt[][]) => void;
  /** Shapes filled from one colour at one point to another at the next. */
  fade: (from: [number, number, string], to: [number, number, string], ...shapes: Pt[][]) => void;
  line: (col: string, w: number, ...runs: Pt[][]) => void;
  dots: (col: string, r: number, at: Pt[]) => void;
  /** Words `w` wide with their middle at x, y; `turn` in degrees, clockwise. */
  word: (text: string, x: number, y: number, w: number, col: string, o?: { slant?: 1; weight?: number; tall?: number; turn?: number; gap?: number }) => void;
  /** Words in the makers' squared lettering (ramLetters.ts), `w` wide with their middle at x, y. */
  tech: (text: string, x: number, y: number, w: number, col: string, o?: Tech) => void;
  /** Things that read as one, such as the parts of a name: on the back they move together, keeping their order. */
  group: (x: number, draw: () => void) => void;
  /** A mark drawn about its own middle. */
  mark: (x: number, y: number, draw: (g: CanvasRenderingContext2D) => void) => void;
}

export type Finish = 'paint' | 'satin' | 'brushed' | 'gloss';
export interface Raised {
  pts: Pt[];
  /** How far it stands out from the body, 0 to 1 (1 is flush with the stick's full thickness). */
  up: number;
  /** Colour; the body's when left out. */
  col?: string;
  finish?: Finish;
  /** How far its sides slope in, in mm; 0.2 when left out. */
  slope?: number;
}
export interface RamDesign {
  /** Left and right edge of the circuit board, bottom of its contacts, and the top of the stick. */
  frame: [number, number, number, number];
  body: Pt[];
  /** The body's colour where the real one is not the kit's catalogue colour. */
  base?: string;
  raised?: Raised[];
  /** Parts of the light. */
  light?: Pt[][];
  /** Black parts through the whole thickness, such as fins above the light. */
  fins?: Pt[][];
  /** Openings cut through the spreader from face to face, inside the body's outline. */
  windows?: Pt[][];
  /** Shallow parts pressed out of the plate, and into it: only their edges are painted. */
  emboss?: Pt[][];
  dents?: Pt[][];
  art: (p: Pen, ink: string) => void;
  /** What the far side shows, where it was seen: usually the same plate with the maker's sticker on it. */
  back?: (p: Pen, ink: string) => void;
  /** Grooves and patterns pressed into the plate: greys darker than #808080 are cut in, lighter ones stand out. */
  relief?: (p: Pen) => void;
  /** Print on the top edge: x in picture pixels, y in mm from the back (0) to the front (7). */
  top?: (p: Pen, ink: string) => void;
  /** Screw heads on both faces: x, y and radius in mm. */
  screws?: [number, number, number][];
  /** A DDR4 board, whose key notch sits elsewhere; `key` where the maker's picture shows the other side of the board. */
  ddr4?: true;
  key?: number;
}
/** What a design may depend on: whether the kit is white. */
export type DesignFor = (pale: boolean) => RamDesign;

const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** The same shape on the other end of a picture `w` wide. */
const flip = (pts: Pt[], w = 400): Pt[] => pts.map(([x, y]) => [w - x, y]);
const both = (pts: Pt[], w = 400): Pt[][] => [pts, flip(pts, w)];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const RED = '#e01b22';

/** The T-Force wings, about 62 wide. */
const wings = (p: Pen, x: number, y: number, k: number, col: string) => {
  const s = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [x + a * k, y + b * k]);
  const l: Pt[] = [[-31, -15], [-8, -12], [-1, -4], [-1, 3], [-10, -4], [-22, -6]];
  p.poly(col, s(l), s(l.map(([a, b]) => [-a, b])), s([[-6, 2], [0, 7], [6, 2], [2, 15], [-2, 15]]));
};
const FURY = '#c3c5c9';
/** KINGSTON above FURY, which is `w` wide with its middle at x, y. */
const fury = (p: Pen, x: number, y: number, w: number, col = FURY) => {
  p.word('KINGSTON', x - w * 0.225, y - w * 0.185, w * 0.5, col, { weight: 600, gap: 0.62, tall: 1.25 });
  p.mark(x, y, furyMark(w, col));
};
/** Small print running up the end of a stick. */
const upright = (p: Pen, text: string, x: number, y: number, w: number, col: string) => p.tech(text, x, y, w, col, { h: w * 0.1, weight: 0.16, gap: 0.5, turn: 90 });
const GSKILL = { weight: 0.2, gap: 0.18 };
const DARK = '#2a2a2a';
const LIGHT = '#d8d8d8';
/** Vents of small round holes inside a shape given by its left edge at each height. */
const holes = (left: (y: number) => number, x1: number, y0: number, y1: number, step: number): Pt[] => {
  const out: Pt[] = [];
  let odd = 0;
  for (let y = y0; y <= y1; y += step * 0.87, odd ^= 1) for (let x = x1 - (odd * step) / 2; x >= left(y); x -= step) out.push([x, y]);
  return out;
};

const tridentZ5 = (neo: boolean): DesignFor => (pale) => ({
  frame: [133, 882, 304, 53],
  body: [[152, 101], [505, 97], [530, 92], [562, 82], [600, 66], [626, 60], [780, 53], [856, 53], [860, 278], [150, 278]],
  raised: [
    { pts: [[152, 141], [540, 139], [560, 134], [856, 134], [860, 236], [150, 236]], up: 0.35, col: '#0e0f12', finish: 'brushed' },
    { pts: [[343, 277], [385, 266], [418, 250], [446, 243], [859, 239], [859, 277]], up: 0.75, slope: 0.5 },
    { pts: [[152, 101], [505, 97], [530, 92], [562, 82], [600, 66], [626, 60], [780, 53], [562, 133], [540, 137], [152, 139]], up: 0.8, slope: 0.5 },
    { pts: [[574, 132], [786, 56], [854, 55], [854, 132]], up: 0.45, slope: 0.6 },
  ],
  light: [[[153, 82], [430, 79], [562, 82], [530, 92], [505, 97], [153, 101]], [[854, 66], [868, 72], [868, 124], [854, 124]]],
  fins: [[[160, 66], [388, 66], [430, 79], [160, 81]]],
  // The band is black on white kits too, so its print stays white.
  art: (p) => {
    const ink = '#f2f3f5';
    const trim = neo ? (pale ? '#8d929b' : '#f2f3f5') : pale ? '#b9bdc4' : '#33363d';
    p.line(trim, neo ? 3 : 2, [[152, 140], [538, 137], [565, 131], [782, 53]], [[343, 278], [418, 248], [446, 241], [860, 237]]);
    p.group(708, () => {
      p.tech('TRIDEnT', 672, 184, 128, ink, { h: 15, slant: 0.4, weight: 0.2, gap: 0.2 });
      p.tech('Z', 755, 180, 34, RED, { h: 23, slant: 0.4, weight: 0.24 });
      p.tech('5', 785, 184, 20, ink, { h: 16, slant: 0.4, weight: 0.24 });
      p.tech(neo ? 'nEO RGB' : 'RGB', neo ? 762 : 780, 203, neo ? 66 : 32, ink, { h: 9, slant: 0.4, weight: 0.22, gap: 0.24 });
    });
  },
  top: (p) => p.tech('G.SKILL', 476, 3.5, 46, '#0c0d10', { ...GSKILL, h: 9 }),
});

const lowSkill = (name: string, big: string, line: boolean): DesignFor => () => ({
  frame: [35, 888, 684, 471],
  body: [[56, 474], [167, 471], [169, 477], [174, 477], [176, 471], [240, 471], [242, 477], [247, 477], [249, 471], [674, 471], [676, 477], [681, 477], [683, 471], [749, 471], [751, 477], [756, 477], [758, 471], [866, 474], [866, 657], [56, 657]],
  relief: (p) => {
    p.dots(DARK, 4.8, holes((y) => (y < 505 ? 545 : 545 - (y - 505) * 0.93), 850, 494, 648, 14.5));
    p.line(DARK, 2, [[56, 479], [866, 479]]);
  },
  top: (p) => p.tech('G.SKILL', 461, 3.5, 96, '#f2f3f5', { ...GSKILL, h: 14 }),
  art: (p) => {
    p.dots('#07080a', 4.6, holes((y) => (y < 505 ? 545 : 545 - (y - 505) * 0.93), 850, 494, 648, 14.5));
    p.group(176, () => {
      const w = name.length > 5 ? 118 : 112;
      p.tech(name[0]!, 142 - w / 2 + 9, 516, 20, '#f2f3f5', { h: 27, slant: 0.25, weight: 0.17 });
      p.tech(name.slice(1), 142 + 11, 520, w - 24, '#f2f3f5', { h: 19, slant: 0.25, weight: 0.2, gap: 0.2 });
      p.tech(big === 'S' ? 's' : big, 224, 515, 28, RED, { h: 29, slant: 0.2, weight: 0.24 });
      p.tech('5', 254, 520, 20, '#f2f3f5', { h: 19, slant: 0.25, weight: 0.22 });
      p.poly(RED, rect(80, 547, 141, 553));
      p.poly('#f2f3f5', rect(141, 547, 209, 553));
      p.poly('#6b6f78', rect(209, 547, 273, 553));
    });
    p.tech('G.SKILL', 724, 611, 142, '#f2f3f5', { ...GSKILL, h: 21 });
    if (line) p.poly('#f2f3f5', rect(56, 650, 866, 655));
  },
});

/** The Lancer's ribs, falling to the right and ending along the slanting edge of the plain plate. */
const ribs = (): Raised[] =>
  range(17).flatMap((k) => {
    const at = (x: number): Pt => [x, 908 + (x - 806 + k * 28) * 0.52];
    const a = Math.max(682, 812 - k * 28);
    const b = Math.min(1012, 806 - k * 28 + 196);
    if (b - a < 12) return [];
    const [p, q] = [at(a), at(b)];
    return [{ pts: [p, q, [Math.min(1022, q[0] + 9), q[1] - 5], [p[0] + 9, Math.max(908, p[1] - 6)]], up: 0.65, slope: 0.35 }];
  });

const lancer = (rgb: boolean): DesignFor => () => ({
  frame: [663, 1235, 1040, rgb ? 869 : 896],
  body: rect(678, 897, 1219, 1018),
  raised: [
    { pts: rect(678, 897, 1219, 906), up: 0.7 },
    { pts: [[838, 909], [1217, 909], [1217, 1004], [1062, 1004]], up: 0.6, col: '#2b2d32', finish: 'brushed', slope: 0.5 },
    ...ribs(),
  ],
  light: rgb ? [rect(678, 869, 1219, 897)] : undefined,
  art: (p) => {
    p.line('#4b4e56', 2, [[826, 908], [1060, 1008], [1219, 1008]]);
    p.tech('XPG', 1143, 946, 82, '#f2f3f5', { h: 24, slant: 0.4, weight: 0.24, gap: 0.12 });
    p.poly('#f2f3f5', [[1112, 934], [1140, 927], [1196, 925], [1192, 929], [1144, 931]]);
    p.tech('DDR5', 1143, 976, 52, '#f2f3f5', { h: 15, weight: 0.17 });
  },
});

const shift = (pts: Pt[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);
/** The ten-toothed heads of the FURY Beast RGB's screws. */
const gear = (p: Pen, x: number, y: number, r: number) => {
  p.poly('#34363a', range(40).map((i): Pt => {
    const a = (i / 40) * Math.PI * 2;
    const q = i % 4 < 2 ? r : r * 0.78;
    return [x + q * Math.cos(a), y + q * Math.sin(a)];
  }));
  p.dots('#08080a', r * 0.36, [[x, y]]);
};
/** What both DDR5 FURY Beasts have pressed into their face, the RGB one `dy` lower: tenths of a mm. */
const beastFace = (dy: number) => {
  const s = (...q: Pt[][]) => q.map((pts) => shift(pts, 0, dy));
  return {
    dents: s(...range(6).map((i): Pt[] => [[740 + i * 52.4, 69 + i * 2.2], [759 + i * 52.4, 70 + i * 2.2], [738 + i * 52.4, 144], [718 + i * 52.4, 144]]), [[1050, 84], [1130, 122], [1146, 184], [1034, 144]], [[1150, 134], [1220, 168], [1232, 216], [1166, 192]]),
    emboss: s(
      [[822, 224], [1158, 224], [1162, 242], [806, 242]],
      [[742, 224], [794, 224], [768, 259], [1222, 259], [1226, 279], [698, 279]],
      [[692, 224], [716, 224], [670, 279], [590, 279], [604, 259], [662, 259]],
      ...range(8).map((i): Pt[] => [[838 + i * 52.4, 295], [868 + i * 52.4, 295], [871 + i * 52.4, 303], [832 + i * 52.4, 303]]),
      [[103, 279], [112, 279], [122, 291], [113, 291]], [[143, 279], [152, 279], [162, 291], [153, 291]],
      [[183, 279], [194, 279], [212, 302], [199, 302]], [[222, 279], [233, 279], [252, 302], [239, 302]],
    ),
    /** The deep groove falling to the left, and the shaded lower half of each dent. */
    shade: (p: Pen) => {
      p.fade([540, 190 + dy, 'rgba(255,255,255,0.07)'], [566, 224 + dy, 'rgba(255,255,255,0.01)'], ...s([[395, 303], [707, 62], [704, 84], [425, 303]]));
      p.poly('rgba(0,0,0,0.42)', ...s([[425, 303], [704, 84], [686, 144], [465, 303]]));
      p.line('rgba(255,255,255,0.13)', 2, ...s([[395, 303], [707, 62]]));
      p.line('rgba(0,0,0,0.9)', 2.5, ...s([[707, 62], [686, 144], [465, 303]], [[478, 280], [552, 280], [576, 296], [736, 296], [746, 303]], [[1232, 224], [1253, 302]]));
      p.poly('rgba(0,0,0,0.3)', ...s(...range(6).map((i): Pt[] => [[749 + i * 52.4 - 19, 104], [749 + i * 52.4, 104], [738 + i * 52.4, 144], [718 + i * 52.4, 144]]), [[1042, 116], [1138, 150], [1146, 184], [1034, 144]], [[1157, 160], [1226, 186], [1232, 216], [1166, 192]]));
    },
  };
};
/** A row of points as they come, then the same mirrored back again, on a picture `w` wide. */
const mirrored = (pts: Pt[], w: number): Pt[] => [...pts, ...pts.map(([x, y]): Pt => [w - x, y]).reverse()];
/** Rough bars and dots standing for a sticker's bar code and small print. */
const code = (p: Pen, x0: number, y0: number, x1: number, y1: number, col: string) => {
  for (let x = x0, i = 0; x < x1; i++) {
    const w = ((x1 - x0) / 60) * (1 + ((i * 7) % 3) * 0.6);
    if (i % 2 === 0) p.poly(col, rect(x, y0, Math.min(x1, x + w), y1));
    x += w;
  }
};
const matrix = (p: Pen, x: number, y: number, size: number, col: string) => {
  const n = 12;
  for (const i of range(n * n)) if ((i * 7 + ((i * i) % 11)) % 3 === 0 || i % n === 0 || i >= n * (n - 1)) p.poly(col, rect(x + ((i % n) * size) / n, y + (Math.floor(i / n) * size) / n, x + (((i % n) + 1) * size) / n, y + ((Math.floor(i / n) + 1) * size) / n));
};
/** Kingston's sticker: white, its left end red. Middle at x, y, `w` wide. */
const kingstonSticker = (p: Pen, x: number, y: number, w: number) => {
  const k = w / 330;
  const at = (a: number, b: number): Pt => [x + a * k, y + b * k];
  const box = (a: number, b: number, c: number, d: number) => rect(...at(a, b), ...at(c, d));
  p.poly('#eceded', box(-165, -38, 165, 38));
  p.poly('#c8202b', box(-165, -38, -136, 38));
  p.word('Kingston', ...at(-124, 0), 62 * k, '#1a1b1e', { weight: 700, turn: 90 });
  matrix(p, ...at(-108, -2), 32 * k, '#1a1b1e');
  code(p, ...at(-68, 12), ...at(30, 28), '#1a1b1e');
  for (const i of range(4)) p.poly('#5b5d62', box(-68, -30 + i * 10, -68 + [96, 84, 70, 90][i]!, -26 + i * 10));
  p.word('UK', ...at(62, -12), 30 * k, '#1a1b1e', { weight: 800 });
  p.word('CA', ...at(62, 14), 30 * k, '#1a1b1e', { weight: 800 });
  p.word('CE', ...at(120, 0), 58 * k, '#1a1b1e', { weight: 500 });
};
export const RAM_DESIGNS: Record<RamLookId, DesignFor | null> = {
  z5: tridentZ5(false),
  'z5-neo': tridentZ5(true),
  'z-neo-ddr4': () => ({
    frame: [856, 1412, 1102, 920],
    ddr4: true,
    body: [[874, 964], [1143, 964], [1160, 938], [1398, 938], [1398, 1078], [874, 1078]],
    raised: [
      { pts: [[875, 966], [1140, 966], [1069, 1077], [875, 1077]], up: 0.7, col: '#d3d6db', finish: 'satin', slope: 0.4 },
      { pts: [[1174, 921], [1257, 921], [1242, 953], [1245, 962], [1255, 962], [1275, 921], [1314, 921], [1299, 953], [1302, 962], [1312, 962], [1332, 921], [1397, 921], [1397, 1077], [1074, 1077]], up: 0.95, col: '#111215', finish: 'brushed', slope: 0.25 },
    ],
    light: [[[874, 936], [1161, 936], [1143, 964], [874, 964]], [[1168, 925], [1397, 925], [1397, 964], [1143, 964]]],
    fins: [[[875, 920], [937, 920], [946, 935], [875, 935]], [[954, 920], [992, 920], [1001, 935], [963, 935]], [[1008, 920], [1100, 920], [1109, 935], [1017, 935]]],
    top: (p) => p.tech('G.SKILL', 1140, 3.5, 40, '#0c0d10', { ...GSKILL, h: 8 }),
    art: (p) => {
      for (const y of [925, 930]) p.line('#5b606a', 1.4, [[875, y], [1106, y]]);
      p.line('#c9ccd2', 1.6, [[1174, 922], [1256, 922]], [[1276, 922], [1313, 922]], [[1333, 922], [1397, 922]]);
      p.tech('G.SKILL', 941, 950, 94, '#101114', { ...GSKILL, h: 13 });
      p.group(1268, () => {
        p.tech('TRIDEnT', 1244, 997, 106, '#f2f3f5', { h: 14, slant: 0.4, weight: 0.22, gap: 0.2 });
        p.tech('Z', 1326, 995, 46, '#f2f3f5', { h: 21, slant: 0.4, weight: 0.24 });
        p.tech('nEO', 1334, 1016, 46, '#f2f3f5', { h: 11, slant: 0.4, weight: 0.22, gap: 0.24 });
      });
    },
  }),
  'ripjaws-s5': lowSkill('RIPJAWS', 'S', false),
  'flare-x5': lowSkill('FLARE', 'X', true),
  'ripjaws-v': () => ({
    frame: [940, 1786, 305, 49],
    ddr4: true,
    body: [[943, 104], [1072, 68], [1086, 90], [1140, 72], [1150, 50], [1208, 50], [1216, 68], [1508, 68], [1518, 50], [1576, 50], [1588, 72], [1640, 90], [1654, 68], [1783, 104], [1783, 236], [1610, 240], [1570, 262], [1158, 262], [1116, 240], [943, 236]],
    raised: [
      { pts: [[952, 142], [1100, 138], [1138, 232], [960, 230]], up: 0.6, slope: 0.7 },
      { pts: [[1774, 142], [1626, 138], [1588, 232], [1766, 230]], up: 0.6, slope: 0.7 },
      { pts: [[1090, 92], [1140, 74], [1202, 190], [1524, 190], [1586, 74], [1636, 92], [1572, 254], [1156, 254]], up: 0.9, slope: 0.6 },
      { pts: [[1172, 78], [1554, 78], [1522, 146], [1204, 146]], up: 0.5, col: '#0a0a0c', finish: 'gloss' },
    ],
    art: (p) => {
      // The scales behind the name.
      for (const y of range(5)) for (const x of range(12)) p.poly('#1b1c21', rect(1190 + x * 31 + (y % 2) * 15, 83 + y * 13, 1210 + x * 31 + (y % 2) * 15, 91 + y * 13));
      p.group(1363, () => {
        p.line(RED, 4, [[1242, 96], [1220, 98], [1206, 112], [1206, 126], [1218, 136]]);
        p.dots(RED, 4, [[1200, 103], [1210, 94]]);
        p.tech('G.SKILL', 1259, 124, 64, RED, { ...GSKILL, h: 10 });
        p.poly('#f2f3f5', [[1296, 94], [1324, 108], [1318, 114]]);
        p.tech('R', 1326, 120, 28, '#f2f3f5', { h: 31, weight: 0.24 });
        p.tech('IPJAWS', 1416, 124, 140, '#f2f3f5', { h: 23, weight: 0.26, gap: 0.22 });
        p.tech('V', 1511, 121, 34, '#f2f3f5', { h: 31, weight: 0.26 });
        p.tech('DDR4', 1514, 94, 36, '#f2f3f5', { h: 10, slant: 0.2, weight: 0.2 });
      });
    },
  }),
  'ripjaws-m5': (pale) => ({
    frame: [946, 1800, 700, 445],
    body: [[970, 470], [1350, 469], [1392, 463], [1425, 454], [1460, 446], [1780, 447], [1780, 673], [968, 673]],
    light: [[[973, 446], [1298, 446], [1330, 454], [1425, 454], [1392, 463], [1350, 469], [973, 470]]],
    raised: [633, 646, 659].map((y) => ({ pts: rect(970, y + 1.5, 1779, y + 11.5), up: 0.45, slope: 0.35 })),
    top: (p) => p.tech('G.SKILL', 1380, 3.5, 62, '#0c0d10', { ...GSKILL, h: 11 }),
    art: (p, ink) => {
      p.line(pale ? '#9a9ea6' : '#07080a', 2, [[968, 633], [1780, 633]], [[968, 646], [1780, 646]], [[968, 659], [1780, 659]]);
      p.group(1622, () => {
        p.poly(ink, [[1511, 503], [1530, 510], [1527, 515]]);
        p.tech('R', 1532, 520, 24, ink, { h: 26, slant: 0.2, weight: 0.24 });
        p.tech('IPJAWS', 1599, 523, 102, ink, { h: 19, slant: 0.2, weight: 0.25, gap: 0.2 });
        p.tech('M', 1682, 519, 38, RED, { h: 27, slant: 0.25, weight: 0.24 });
        p.tech('5', 1716, 523, 24, ink, { h: 19, slant: 0.2, weight: 0.24 });
        p.tech('RGB', 1708, 546, 34, ink, { h: 11, slant: 0.3, weight: 0.22 });
      });
    },
  }),
  'dominator-platinum': () => ({
    frame: [0, 400, 168, 0],
    body: [[2, 36], [24, 5], [376, 5], [398, 36], [398, 112], [388, 122], [388, 155], [12, 155], [12, 122], [2, 112]],
    raised: [{ pts: [[40, 36], [360, 36], [374, 48], [374, 150], [26, 150], [26, 48]], up: 0.8, col: '#2a2c30', slope: 0.9 }],
    screws: [[13, 62, 2.3], [13, 88, 2.3], [387, 62, 2.3], [387, 88, 2.3]],
    relief: (p) => p.line(DARK, 1.5, ...both([[2, 36], [26, 48], [26, 112], [12, 122]])),
    top: (p) => p.tech('DOMINATOR', 200, 3.5, 84, '#d9dce1', { h: 7, weight: 0.15, gap: 0.6 }),
    light: [
      ...range(46).map((i) => rect(40 + i * 7, 14, 44.4 + i * 7, 31)),
      ...[36, 64, 92, 120, 268, 296, 324, 352].map((x) => rect(x, 0, x + 13, 5.2)),
    ],
    fins: [rect(26, 2, 374, 6)],
    art: (p) => {
      p.mark(200, 70, corsair(24, '#e8eaed'));
      p.tech('DOMINaTOR', 200, 92, 88, '#e8eaed', { h: 7.4, weight: 0.15, gap: 0.55 });
      p.tech('PLaTINUM RGB', 200, 103, 60, '#a9adb5', { h: 4.4, weight: 0.15, gap: 0.55 });
      upright(p, 'DDR5//DHX', 366, 78, 40, '#6d717a');
    },
  }),
  'dominator-titanium': () => ({
    frame: [543, 952, 376, 205],
    body: [[544, 205], [951, 205], [951, 300], [945, 312], [945, 364], [549, 364], [549, 312], [544, 300]],
    raised: [{ pts: rect(544, 205, 951, 215), up: 0.6 }, { pts: rect(544, 224, 951, 233), up: 0.6 }, { pts: rect(544, 241, 951, 247), up: 0.6 }],
    light: [rect(547, 216, 948, 223), rect(547, 234, 948, 240)],
    screws: [[576, 271, 2.1], [919, 271, 2.1]],
    relief: (p) => p.line(DARK, 2, [[544, 249], [951, 249]]),
    art: (p) => {
      p.line('#000', 1.6, [[544, 249], [951, 249]]);
      p.mark(748, 274, corsair(18, '#e8eaed'));
      p.tech('DOMINaTOR', 748, 294, 96, '#e8eaed', { h: 7.6, weight: 0.15, gap: 0.6 });
      p.tech('TITaNIUM', 748, 306, 50, '#9a9ea6', { h: 4.4, weight: 0.15, gap: 0.8 });
      p.tech('DDR5', 748, 338, 24, '#a9adb5', { h: 9, weight: 0.17 });
      upright(p, '//DHX', 921, 297, 26, '#6d717a');
    },
  }),
  'vengeance-rgb': (pale) => ({
    frame: [0, 400, 132, 2],
    body: [[6, 42], [82, 18], [318, 18], [394, 42], [394, 58], [388, 118], [12, 118], [6, 58]],
    raised: [
      { pts: [[6, 42], [82, 18], [318, 18], [394, 42], [394, 58], [352, 58], [286, 88], [114, 88], [48, 58], [6, 58]], up: 0.55, slope: 0.9 },
      { pts: [[116, 18], [284, 18], [262, 74], [138, 74]], up: 0.95, col: '#4c4e53', finish: 'brushed', slope: 0.3 },
    ],
    relief: (p) => triangles(p, LIGHT, 60, 114, 30),
    top: (p) => p.mark(200, 3.5, corsair(14, '#17181b')),
    light: [[[6, 34], [80, 2], [320, 2], [394, 34], [394, 42], [318, 18], [82, 18], [6, 42]]],
    art: (p) => {
      vengeance(p, 200, 44, 88, '#eceef1');
      p.tech('DDR5', 200, 101, 26, pale ? '#9a9ea6' : '#8b8f97', { h: 10, weight: 0.17 });
      triangles(p, pale ? '#d3d6dc' : '#3a3d44', 60, 114, 30);
    },
  }),
  vengeance: () => ({
    frame: [0, 400, 105, 2],
    body: [[4, 18], [84, 2], [316, 2], [396, 18], [396, 34], [388, 92], [12, 92], [4, 34]],
    raised: [
      { pts: [[4, 18], [84, 2], [316, 2], [396, 18], [396, 32], [330, 32], [290, 64], [110, 64], [70, 32], [4, 32]], up: 0.55, slope: 0.9 },
      { pts: [[112, 9], [288, 9], [268, 54], [132, 54]], up: 0.95, col: '#4c4e53', finish: 'brushed', slope: 0.3 },
    ],
    relief: (p) => triangles(p, LIGHT, 34, 90, 32),
    top: (p) => p.mark(200, 3.5, corsair(13, '#7d828b')),
    art: (p) => {
      vengeance(p, 200, 31, 100, '#eceef1');
      triangles(p, '#4f535b', 34, 90, 32);
    },
  }),
  'vengeance-rgb-pro': () => ({
    frame: [0, 400, 153, 0],
    ddr4: true,
    key: 0.53,
    body: [[14, 36], [36, 10], [66, 10], [72, 18], [148, 18], [163, 28], [237, 28], [252, 18], [328, 18], [334, 10], [364, 10], [386, 36], [386, 60], [396, 64], [396, 100], [388, 139], [12, 139], [4, 100], [4, 64], [14, 60]],
    raised: [
      { pts: [[40, 66], [90, 66], [116, 50], [284, 50], [310, 66], [360, 66], [360, 86], [310, 122], [90, 122], [40, 86]], up: 0.6, slope: 1.3 },
      { pts: [[108, 66], [292, 66], [276, 92], [124, 92]], up: 0.85, col: '#08090b', finish: 'gloss' },
    ],
    light: [
      [[66, 0], [334, 0], [328, 18], [252, 18], [237, 28], [163, 28], [148, 18], [72, 18]],
      ...both([[4, 32], [28, 4], [36, 10], [14, 36], [14, 60], [4, 64]]),
    ],
    art: (p) => {
      p.group(200, () => {
        p.mark(166, 41, corsair(14, '#a9adb5'));
        p.word('CORSAIR', 206, 42, 54, '#a9adb5', { weight: 500 });
      });
      p.group(200, () => {
        p.tech('VENGEANCE', 178, 79, 92, '#d9dce1', { h: 11, slant: 0.15, weight: 0.23, gap: 0.12 });
        p.line('#d6448f', 1, [[228, 74], [245, 74], [245, 84], [228, 84], [228, 73.5]]);
        p.tech('RGB', 236.5, 79, 13, '#f2f3f5', { h: 4.6, weight: 0.2 });
        p.tech('PRO', 262, 79, 26, '#d9dce1', { h: 11, weight: 0.11, gap: 0.24 });
      });
      for (const s of both([[0, 0]])) {
        const m = s[0]![0] ? -1 : 1;
        const o = m < 0 ? 400 : 0;
        for (const [x, y] of [[36, 28], [52, 28], [68, 32], [44, 38], [60, 38], [84, 34], [100, 38], [76, 44]] as Pt[]) p.poly('#050506', [[o + m * x, y], [o + m * (x + 8), y], [o + m * (x + 10), y + 5], [o + m * (x + 2), y + 5]]);
      }
    },
  }),
  'vengeance-lpx': () => {
    const teeth = (x0: number, n: number): Pt[] => range(n).flatMap((i): Pt[] => [[x0 + i * 40, 975], [x0 + 4 + i * 40, 962], [x0 + 18 + i * 40, 962], [x0 + 22 + i * 40, 975]]);
    return {
      frame: [765, 1418, 1122, 962],
      ddr4: true,
      key: 0.53,
      body: [[766, 978], ...teeth(772, 5), [972, 975], [978, 968], [1206, 968], [1212, 975], ...teeth(1222, 5), [1417, 978], [1417, 996], [1410, 1000], [1410, 1086], [773, 1086], [773, 1000], [766, 996]],
      raised: [
        { pts: [[968, 970], [1216, 970], [1190, 1060], [996, 1060]], up: 0.7, slope: 0.6 },
        ...[782, 1222].flatMap((x0) => range(7).map((i) => ({ pts: rect(x0 + i * 27.5, 981, x0 + 22 + i * 27.5, 1084), up: 0.55, slope: 0.6 }))),
        ...[1012, 1043, 1074, 1105, 1136].map((x): Raised => ({ pts: [[x + 2, 1070], [x + 20, 1070], [x + 23, 1085], [x - 1, 1085]], up: 0.45, slope: 0.4 })),
        { pts: [[986, 975], [1198, 975], [1180, 1028], [1006, 1028]], up: 0.95, col: '#08090a', finish: 'gloss' },
      ],
      art: (p) => {
        p.tech('VENGEANCE', 1091, 993, 164, '#e6df1c', { h: 17, weight: 0.27, gap: 0.14 });
        p.tech('LPX', 1091, 1013, 48, '#b9bcc2', { h: 11, weight: 0.16, gap: 0.2 });
        p.tech('DDR4', 1091, 1043, 36, '#f2f3f5', { h: 9.5, weight: 0.24 });
      },
    };
  },
  // Read off Kingston's own datasheets, square-on: picture pixels for DDR4, tenths of a mm for DDR5.
  'fury-beast': () => {
    const gap = (x: number): Pt[] => [[x, 14], [x + 21, 14], [x + 47, 58], [x + 27, 58]];
    const dents: Pt[][] = [
      ...range(6).map((i) => [[882, 181], [886, 177], [892, 177], [913, 194], [914, 201], [908, 205], [902, 203]].map(([x, y]): Pt => [x! + i * 43, y!])),
      ...[900, 1001, 1102].map((x): Pt[] => [[x, 237], [x + 57, 237], [x + 94, 268], [x + 37, 268]]),
    ];
    const plate = (p: Pen) => {
      p.poly('rgba(255,255,255,0.045)', [[567, 22], [1030, 8], [1062, 52], [581, 52]]);
      p.poly('rgba(0,0,0,0.5)', [[620, 119], [675, 119], [740, 173], [656, 173]]);
      // The bright fold running down between the two halves, and the steps beside it.
      p.poly('#48494c', [[690, 81], [731, 81], [799, 139], [798, 160], [871, 222], [858, 222]]);
      p.line('rgba(0,0,0,0.9)', 2, [[566, 34], [603, 96], [684, 96], [890, 268]], [[600, 81], [690, 81]], [[609, 106], [680, 106], [876, 268]], [[620, 119], [675, 119], [854, 268]], [[871, 222], [1200, 222]], [[1036, 34], [1072, 70], [1180, 70], [1202, 86], [1202, 110]], [[76, 256], [790, 256], [812, 268]], [[66, 60], [38, 110]]);
      for (const y of [136, 176]) p.line('rgba(0,0,0,0.9)', 2, [[39, y + 10], [50, y - 10], [68, y + 6], [40, y + 46]]);
      p.poly('#050506', ...range(4).map((i) => gap(100 + i * 56.5)), [[345, 34], [354, 34], [376, 58], [366, 58]]);
      p.line('rgba(255,255,255,0.16)', 1.6, [[50, 13], [340, 13]], [[361, 31], [556, 31]], [[568, 29], [1030, 14]], [[1040, 13], [1176, 13]]);
    };
    return {
      frame: [7, 1230, 320, 6],
      ddr4: true,
      body: [[8, 33], [15, 25], [45, 25], [50, 6], [340, 6], [352, 33], [360, 25], [558, 25], [560, 34], [567, 34], [566, 22], [1030, 8], [1040, 22], [1036, 6], [1177, 6], [1186, 26], [1224, 26], [1230, 33], [1230, 110], [1202, 118], [1202, 268], [38, 268], [38, 118], [8, 110]],
      windows: range(4).map((i): Pt[] => [[103 + i * 56.5, 15], [119 + i * 56.5, 15], [131 + i * 56.5, 33], [115 + i * 56.5, 33]]),
      dents,
      top: (p) => p.mark(700, 3.5, furyMark(74, '#9a9ca1')),
      back: (p) => {
        plate(p);
        kingstonSticker(p, 330, 160, 330);
      },
      art: (p) => {
        plate(p);
        fury(p, 328, 164, 342);
        p.mark(982, 134, beastMark(202, '#b4b6ba'));
        p.word('DDR4', 1127, 42, 86, '#b4b6ba', { weight: 700 });
      },
    };
  },
  'fury-beast-ddr5': () => {
    const { shade, ...face } = beastFace(0);
    const plate = (p: Pen) => {
      // The band along the top leans back and catches the light.
      p.fade([0, 0, 'rgba(255,255,255,0.10)'], [0, 60, 'rgba(255,255,255,0.03)'], [[68, 26], [76, 0], [1260, 0], [1274, 40], [1330, 40], [1328, 66], [1130, 72]]);
      p.line('rgba(0,0,0,0.7)', 2, [[68, 26], [1130, 72], [1328, 66]]);
      p.line('rgba(255,255,255,0.2)', 2, [[74, 8], [410, 8]], [[427, 8], [502, 8]], [[566, 8], [1097, 8]], [[1118, 8], [1262, 8]]);
      p.poly('#050506', [[1106, 34], [1116, 34], [1132, 71], [1116, 70]], [[404, 34], [418, 34], [416, 42], [402, 41]]);
      shade(p);
    };
    return {
      frame: [0, 1334, 349, 0],
      key: 0.489,
      ...face,
      body: [[8, 30], [60, 30], [66, 37], [76, 0], [412, 0], [403, 37], [418, 37], [428, 0], [506, 0], [496, 40], [506, 30], [550, 30], [556, 40], [568, 0], [1096, 0], [1108, 37], [1121, 37], [1108, 0], [1260, 0], [1272, 37], [1280, 29], [1330, 29], [1330, 68], [1312, 88], [1301, 196], [1304, 303], [34, 303], [34, 124], [8, 92]],
      windows: range(7).map((i): Pt[] => [[717 + i * 52.4, 27], [749 + i * 52.4, 27], [742 + i * 52.4, 54 + i * 1.6], [709 + i * 52.4, 52 + i * 1.6]]),
      top: (p) => p.mark(800, 3.5, furyMark(84, '#9a9ca1')),
      back: (p) => {
        plate(p);
        kingstonSticker(p, 320, 165, 380);
      },
      art: (p) => {
        plate(p);
        fury(p, 291, 151, 378);
        p.mark(871, 184, beastMark(218, '#b4b6ba'));
        p.word('DDR5', 1199, 39, 94, '#b4b6ba', { weight: 700 });
      },
    };
  },
  'fury-beast-rgb': () => {
    const { shade, ...face } = beastFace(75);
    const plate = (p: Pen) => {
      gear(p, 82, 82, 22);
      gear(p, 1200, 82, 22);
      shade(p);
    };
    return {
      frame: [0, 1334, 422, 0],
      key: 0.489,
      ...face,
      body: [[8, 47], [54, 47], [64, 38], [64, 28], [104, 28], [104, 40], [116, 50], [705, 74], [728, 56], [738, 26], [988, 9], [1030, 50], [1176, 50], [1179, 38], [1219, 38], [1222, 50], [1302, 50], [1317, 106], [1328, 112], [1326, 140], [1312, 165], [1300, 260], [1304, 377], [34, 377], [34, 200], [8, 168]],
      light: [
        [[8, 34], [15, 26], [64, 26], [64, 38], [54, 47], [8, 47]],
        [[104, 26], [734, 26], [728, 56], [705, 74], [116, 50], [104, 40]],
        [[738, 16], [976, 0], [988, 9], [738, 26]],
        [[988, 11], [1172, 25], [1176, 50], [1030, 50]],
        [[1222, 32], [1230, 29], [1296, 34], [1302, 50], [1222, 50]],
        [[762, 52], [934, 60], [960, 42], [980, 82], [987, 104], [970, 104], [960, 86], [942, 86], [947, 102], [930, 102], [920, 84], [776, 76]],
      ],
      top: (p) => p.mark(850, 3.5, furyMark(110, '#24262a', 'rgba(0,0,0,0)')),
      back: (p) => {
        plate(p);
        kingstonSticker(p, 320, 240, 380);
      },
      art: (p) => {
        plate(p);
        fury(p, 289, 225, 378);
        p.mark(870, 260, beastMark(218, '#d4d6d9'));
        p.word('DDR5', 1108, 102, 94, '#d4d6d9', { weight: 700 });
      },
    };
  },
  'fury-renegade': () => {
    const half: Pt[] = [[4, 82], [200, 100], [334, 256], [359, 210], [236, 58], [385, 82], [460, 170], [432, 230], [500, 314], [532, 314]];
    const wings: Pt[] = [...mirrored(half, 1445).slice(0, 10), [556, 284], [889, 284], ...mirrored(half, 1445).slice(10), [1441, 170], [1295, 326], [1326, 380], [119, 380], [150, 326], [4, 170]];
    const blades = both([[113, 126], [186, 133], [310, 281], [262, 276], [234, 266], [214, 250]], 1445);
    const plate = (p: Pen) => {
      p.line('rgba(0,0,0,0.85)', 2, ...both([[420, 84], [488, 166], [458, 230], [512, 294], [548, 252]], 1445));
      for (const x of [71, 1374]) {
        p.dots('#17181a', 18, [[x, 51]]);
        p.dots('#2c2d30', 12, [[x, 51]]);
        p.dots('#050506', 5, [[x, 51]]);
      }
    };
    return {
      frame: [3, 1442, 423, 2],
      key: 0.489,
      base: '#26272a',
      body: [...mirrored([[4, 28], [12, 28], [12, 2], [167, 2], [170, 22], [214, 76], [236, 76], [198, 10], [330, 31], [334, 42], [358, 57], [362, 47], [560, 47], [588, 90], [602, 80]], 1445), [1441, 380], [4, 380]],
      raised: [{ pts: wings, up: 0.4, col: '#c2c4c7', finish: 'brushed', slope: 0.12 }, ...blades.map((pts): Raised => ({ pts, up: 0.46, col: '#1d1e20', finish: 'brushed', slope: 0.05 }))],
      top: (p) => p.mark(722, 3.5, furyMark(100, '#c3c6cc')),
      back: (p) => {
        plate(p);
        kingstonSticker(p, 722, 200, 400);
      },
      art: (p) => {
        plate(p);
        // Cut edges of the aluminium.
        p.line('rgba(255,255,255,0.85)', 2.4, [...wings, wings[0]!], ...blades.map((b) => [...b, b[0]!]));
        fury(p, 719, 205, 354, '#e2e3e5');
        p.tech('RENEGADE', 725, 322, 216, '#1b1c1f', { h: 23, slant: 0.3, weight: 0.2, gap: 0.12, round: 0.3 });
        p.word('DDR5', 1384, 322, 92, '#e2e3e5', { weight: 700, turn: 90 });
      },
    };
  },
  // The bare board: chips and parts are drawn by ramStyles.ts, this is the maker's sticker.
  'crucial-bare': () => ({
    frame: [193, 686, 382, 271],
    body: [],
    // Drawn on the board itself: its rows of vias and the edge of the ground plane.
    relief: (p) => {
      p.dots('#14161b', 0.9, [...range(38).flatMap((i): Pt[] => [[214 + i * 4.8, 298 - (i % 2) * 3], [474 + i * 4.8, 298 - (i % 2) * 3]]), ...range(24).map((i): Pt => [400 + i * 3.6, 332 - (i % 2) * 3])]);
      p.line('#1b1e25', 0.7, [[200, 372], [200, 283], [207, 276], [396, 276], [396, 306], [408, 318], [462, 318], [474, 306], [474, 276], [672, 276], [679, 283], [679, 372]]);
    },
    art: (p) => {
      p.poly('#1d9ad6', rect(468, 318, 542, 364));
      p.poly('#17181c', rect(542, 318, 660, 364));
      p.word('crucial', 505, 338, 58, '#ffffff', { weight: 700 });
      p.word('by Micron', 505, 348, 20, '#ffffff', { weight: 600 });
      p.line('#ffffff', 0.7, [[478, 348], [492, 348]], [[518, 348], [532, 348]]);
      const say = '#e4e6ea';
      p.word('16GB DDR5-5600 UDIMM 1.1V CL46', 597, 357, 104, say, { weight: 600 });
      p.word('CT16G56C46U5', 575, 350, 46, say, { weight: 600 });
      for (const [x0, y0, n] of [[547, 321, 8], [637, 321, 8]] as const) for (const i of range(n * n)) if ((i * 7 + ((i * i) % 11)) % 3) p.poly(say, rect(x0 + (i % n) * 2.2, y0 + Math.floor(i / n) * 2.2, x0 + 2.2 + (i % n) * 2.2, y0 + 2.2 + Math.floor(i / n) * 2.2));
      p.word('CE', 578, 330, 14, say, { weight: 700 });
      // The marks on the chips left of the sticker.
      for (const i of range(4)) p.word('D8DDZ', 229 + i * 41.8, 344, 18, '#6f7178', { weight: 500, turn: 90 });
    },
  }),
  'crucial-pro': () => ({
    frame: [0, 400, 95, 3],
    body: [[8, 3], [392, 3], [392, 80], [8, 80]],
    raised: [{ pts: rect(8, 3, 392, 11), up: 0.5 }, { pts: rect(8, 26, 392, 72), up: 0.4, slope: 0.3 }],
    relief: (p) => p.line(DARK, 1.2, [[8, 13], [392, 13]], [[8, 16], [392, 16]], [[8, 76], [392, 76]]),
    art: (p) => {
      crucial(p, 62, 42, 54, '#a9adb5');
      p.word('DDR5 Pro', 356, 60, 44, '#c9ccd2', { weight: 600 });
    },
  }),
  'crucial-pro-oc': (pale) => ({
    frame: [0, 400, 105, 3],
    body: [[8, 5], [30, 3], [370, 3], [392, 5], [392, 90], [8, 90]],
    raised: [{ pts: [[52, 32], [348, 32], [378, 90], [22, 90]], up: 0.9, slope: 2.2 }],
    art: (p) => {
      // Folded-paper facets: the upper slope catches the light, the ends turn away from it.
      p.poly(pale ? 'rgba(90,96,108,0.16)' : 'rgba(255,255,255,0.07)', [[30, 3], [370, 3], [348, 32], [52, 32]]);
      for (const s of both([[8, 5], [30, 3], [52, 32], [22, 90], [8, 90]])) p.poly(pale ? 'rgba(60,66,78,0.28)' : 'rgba(255,255,255,0.14)', s);
      p.line(pale ? '#b5b9c1' : '#3a3d44', 1.2, [[30, 3], [52, 32], [348, 32], [370, 3]], [[52, 32], [22, 90]], [[348, 32], [378, 90]]);
      crucial(p, 200, 58, 64, pale ? '#7d828b' : '#b9bcc2');
    },
  }),
  lancer: lancer(false),
  'lancer-rgb': lancer(true),
  'ares-rgb': () => ({
    frame: [30, 694, 437, 230],
    body: [[34, 268], [90, 258], [140, 250], [290, 256], [310, 271], [430, 271], [450, 256], [590, 250], [640, 262], [690, 268], [684, 300], [672, 412], [52, 412], [40, 300]],
    raised: [
      { pts: [[110, 262], [270, 262], [300, 284], [440, 284], [470, 262], [612, 262], [596, 312], [612, 400], [112, 400], [128, 312]], up: 0.45, slope: 0.9 },
      { pts: [[128, 318], [204, 302], [284, 322], [140, 336]], up: 0.95, col: '#25272c', slope: 1 },
      { pts: [[596, 318], [520, 302], [440, 322], [584, 336]], up: 0.95, col: '#25272c', slope: 1 },
      { pts: [[290, 238], [450, 238], [434, 266], [306, 266]], up: 0.9 },
    ],
    light: [[[34, 262], [78, 231], [655, 231], [690, 262], [690, 268], [640, 262], [590, 250], [450, 256], [430, 271], [310, 271], [290, 256], [140, 250], [90, 258], [34, 268]]],
    art: (p) => {
      for (const s of both([[0, 0]], 724)) {
        const m = s[0]![0] ? -1 : 1;
        const o = m < 0 ? 724 : 0;
        for (const q of [[[50, 276], [98, 300], [98, 312], [56, 292]], [[56, 298], [98, 318], [98, 332], [64, 316]], [[66, 322], [98, 338], [98, 382], [84, 376], [84, 344], [70, 336]]] as Pt[][]) p.poly('#b5b8be', q.map(([x, y]): Pt => [o + m * x, y]));
      }
      p.tech('ARES', 362, 253, 66, '#46d6d2', { h: 13, weight: 0.17, gap: 0.24 });
      p.word('Lexar', 363, 344, 84, '#c9ccd2', { weight: 700 });
      p.poly('#9a9ea6', [[124, 386], [188, 386], [184, 402], [120, 402]]);
      p.tech('DDR5', 154, 394, 48, '#14161a', { h: 11, slant: 0.25, weight: 0.24 });
    },
  }),
  'viper-venom': () => ({
    frame: [270, 1508, 452, 43],
    body: [[288, 50], [300, 43], [1490, 48], [1506, 70], [1506, 190], [1492, 215], [1492, 404], [288, 404]],
    raised: [
      { pts: [[1078, 150], [1420, 150], [1447, 123], [1505, 123], [1505, 190], [1491, 215], [1491, 362], [1326, 362]], up: 0.6, col: '#cfd2d6', finish: 'satin', slope: 0.3 },
      { pts: [[945, 93], [1012, 93], [1355, 402], [1318, 402], [1250, 328], [1178, 328]], up: 0.95, col: '#cfd2d6', finish: 'satin', slope: 0.4 },
      { pts: [[985, 65], [1486, 65], [1486, 121], [1446, 121], [1419, 148], [1078, 148]], up: 0.4, slope: 0.4 },
      { pts: [[690, 45], [760, 45], [1028, 262], [984, 262]], up: 0.7, slope: 0.6 },
      { pts: [[826, 45], [895, 45], [942, 95], [1172, 332], [1040, 402], [1005, 372]], up: 0.45, slope: 0.5 },
      { pts: [[622, 178], [655, 178], [784, 310], [752, 310]], up: 0.6, slope: 0.5 },
      { pts: [[685, 160], [720, 160], [882, 328], [848, 328]], up: 0.6, slope: 0.5 },
      { pts: [[680, 360], [885, 360], [928, 403], [632, 403]], up: 0.45, slope: 0.5 },
    ],
    top: (p) => p.tech('VIPER', 889, 3.5, 165, RED, { h: 26, slant: 0.1, weight: 0.24, gap: 0.12 }),
    art: (p) => {
      p.mark(448, 178, viperMark(220, '#c8191f'));
      p.poly(RED, [[1220, 236], [1252, 236], [1262, 246], [1230, 246]]);
      p.tech('VIPER', 1334, 252, 176, RED, { h: 33, slant: 0.1, weight: 0.24, gap: 0.12 });
    },
  }),
  'delta-rgb': () => {
    const c = 1081;
    const m = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [2 * c - x, y]);
    const half: Pt[] = [[782, 46], [900, 18], [945, 24], [c, 49]];
    const under: Pt[] = [[c, 60], [950, 58], [896, 40], [796, 62], [804, 100]];
    return {
      frame: [779, 1383, 212, 17],
      body: [[796, 62], [896, 40], [950, 58], [c, 60], ...m([[950, 58], [896, 40], [796, 62]]), ...m([[804, 100], [820, 188]]), [820, 188], [804, 100]],
      raised: [{ pts: [[806, 92], [988, 146], [1030, 126], [1132, 126], [1174, 146], [1356, 92], [1344, 174], [1174, 174], [1132, 188], [1030, 188], [988, 174], [818, 174]], up: 0.5, finish: 'brushed', slope: 0.4 }],
      relief: (p) => {
        for (const q of [(v: Pt[]) => v, m]) for (const x of range(5).slice(q === m ? 3 : 0)) p.line(LIGHT, 2, q([[846 + x * 20, 59 - x], [856 + x * 20, 58 - x], [872 + x * 20, 78], [862 + x * 20, 78], [846 + x * 20, 59 - x]]));
      },
      light: [[...half, ...m([[945, 24], [900, 18], [782, 46], [782, 100], [804, 100], [796, 62], [896, 40], [950, 58]]), ...under, [782, 100]]],
      art: (p, ink) => {
        for (const s of [(q: Pt[]) => q, m]) {
          // Fewer on the right, where the R sits.
          for (const x of range(5).slice(s === m ? 3 : 0)) p.poly('#050506', s([[846 + x * 20, 59 - x], [856 + x * 20, 58 - x], [872 + x * 20, 78], [862 + x * 20, 78]]));
          p.line('#c9ccd2', 1.8, s([[814, 98], [984, 150], [990, 168], [828, 168], [814, 98]]));
        }
        p.line('#c9ccd2', 1.8, [[990, 150], [1030, 136], [1132, 136], [1172, 150], [1132, 180], [1030, 180], [990, 150]]);
        wings(p, c, 84, 1.15, ink);
        p.tech('T-FORCE', c, 113, 92, ink, { h: 13, weight: 0.24, gap: 0.14 });
        p.tech('DDR5 RGB', 900, 95, 72, ink, { h: 11, weight: 0.2, turn: 13 });
        p.tech('DELTa', 1240, 103, 82, ink, { h: 14, weight: 0.2, turn: -13 });
        p.tech('R', 1300, 62, 30, '#a78be8', { h: 26, slant: 0.3, weight: 0.24 });
        p.line(ink, 2.4, [[804, 71], [858, 86]], [[950, 110], [986, 121]], [[1178, 121], [1194, 116]], [[1284, 84], [1346, 66]]);
      },
    };
  },
  'vulcan-z': () => {
    const c = 361;
    const m = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [2 * c - x, y]).reverse() as Pt[];
    const top: Pt[] = [[30, 812], [225, 812], [238, 850], [251, 850], [241, 812], [268, 812], [281, 850], [298, 850], [288, 812]];
    const foot: Pt[] = [[c, 936], [312, 925], [302, 943], [75, 943], [62, 880], [30, 838]];
    return {
      frame: [27, 694, 966, 810],
      ddr4: true,
      body: [...top, ...m(top), ...m(foot).slice(0, -1), ...foot],
      raised: [
        // The big chevron the two halves of the face step down from, and the three small windows.
        { pts: [[32, 839], [92, 839], [106, 861], [314, 921], [301, 942], [76, 942], [63, 880]], up: 0.6, slope: 0.4 },
        { pts: [[690, 837], [634, 837], [600, 869], [408, 921], [421, 942], [646, 942], [659, 880]], up: 0.6, slope: 0.4 },
        ...[105, 138, 171].map((x): Raised => {
          const y = (x - 105) * 0.15;
          return { pts: [[x, 822 + y], [x + 14, 822 + y], [x + 22, 842 + y], [x + 8, 842 + y]], up: 0.5, slope: 0.3 };
        }),
      ],
      art: (p, ink) => {
        wings(p, c, 856, 1.08, ink);
        p.tech('T-FORCE', c, 885, 88, ink, { h: 12, weight: 0.24, gap: 0.14 });
        p.group(585, () => {
          p.tech('VULCAn', 570, 918, 78, ink, { h: 13, slant: 0.35, weight: 0.2 });
          p.tech('Z', 624, 917, 26, ink, { h: 17, slant: 0.35, weight: 0.24 });
        });
      },
    };
  },
};

/** VENGEANCE with its two yellow letters. */
function vengeance(p: Pen, x: number, y: number, w: number, ink: string) {
  p.group(x, () => {
    p.tech('VeNGEaNCe', x, y, w, ink, { h: w * 0.115, weight: 0.13, gap: 0.24, accent: '#d9d02c' });
  });
}
/** crucial, underlined by its small "by Micron". */
function crucial(p: Pen, x: number, y: number, w: number, ink: string) {
  p.word('crucial', x, y, w, ink, { weight: 600 });
  p.word('by Micron', x, y + w * 0.24, w * 0.36, ink, { weight: 500 });
  p.line(ink, 0.8, [[x - w * 0.4, y + w * 0.24], [x - w * 0.22, y + w * 0.24]], [[x + w * 0.22, y + w * 0.24], [x + w * 0.4, y + w * 0.24]]);
}
/**
 * The Vengeance's field of small triangles: it fills the plate under the ridge round the name, largest beside the ridge and
 * thinning out towards the ends. `y0` is the ridge's height at the ends, `drop` how far it falls beside the name.
 */
function triangles(p: Pen, col: string, y0: number, y1: number, drop: number) {
  const step = 6.4;
  const slope = [y0 === 60 ? 48 : 70, y0 === 60 ? 114 : 110] as const;
  for (let r = 0, y = y0 + 4; y < y1; r++, y += step * 0.87) {
    for (let x = 18 + (r % 2) * (step / 2); x < 176; x += step) {
      const ridge = y0 + drop * Math.min(1, Math.max(0, (x - slope[0]) / (slope[1] - slope[0])));
      if (y < ridge + 5) continue;
      const near = x < 100 ? (x - 18) / 82 : 1 - (x - 100) / 95;
      const s = 0.9 + near * 1.9;
      for (const q of both([[x, y - s], [x + s, y + s * 0.8], [x - s, y + s * 0.8]])) p.poly(col, q);
    }
  }
}
