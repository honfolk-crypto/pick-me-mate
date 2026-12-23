/**
 * What each memory line looks like: its outline, raised parts, light bar and print, read off the maker's or a reviewer's
 * picture (sources in docs/RAM_LOOKS.md). Points are in picture pixels, x right and y down; `frame` says where the stick's
 * own edges are in that picture, so ramStyles.ts can put them on a real stick's length and the kit's catalogue height.
 */
import { corsair } from './fanMarks';
import type { RamLookId } from './ramLookList';

export type Pt = [number, number];

/** Draws the print on one face. On the back of the stick places are mirrored, like the outline, but words still read. */
export interface Pen {
  poly: (col: string, ...shapes: Pt[][]) => void;
  line: (col: string, w: number, ...runs: Pt[][]) => void;
  dots: (col: string, r: number, at: Pt[]) => void;
  /** Words `w` wide with their middle at x, y; `turn` in degrees, clockwise. */
  word: (text: string, x: number, y: number, w: number, col: string, o?: { slant?: 1; weight?: number; tall?: number; turn?: number; gap?: number }) => void;
  /** Things that read as one, such as the parts of a name: on the back they move together, keeping their order. */
  group: (x: number, draw: () => void) => void;
  /** A mark drawn about its own middle. */
  mark: (x: number, y: number, draw: (g: CanvasRenderingContext2D) => void) => void;
}

export type Finish = 'paint' | 'brushed' | 'gloss';
export interface Raised {
  pts: Pt[];
  /** How far it stands out from the body, 0 to 1 (1 is flush with the stick's full thickness). */
  up: number;
  /** Colour; the body's when left out. */
  col?: string;
  finish?: Finish;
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
  art: (p: Pen, ink: string) => void;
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
/** Kingston FURY, `w` wide. */
const fury = (p: Pen, x: number, y: number, w: number) => {
  p.word('KINGSTON', x - w * 0.14, y - w * 0.27, w * 0.62, '#b9bcc2', { weight: 500, gap: 0.14 });
  p.word('FURY', x, y, w, '#b9bcc2', { slant: 1, weight: 900, tall: 1.1 });
};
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
    { pts: [[152, 101], [505, 97], [530, 92], [562, 82], [600, 66], [626, 60], [780, 53], [562, 133], [540, 137], [152, 139]], up: 0.8 },
  ],
  light: [[[153, 82], [430, 79], [562, 82], [530, 92], [505, 97], [153, 101]]],
  fins: [[[160, 66], [388, 66], [430, 79], [160, 81]]],
  // The band is black on white kits too, so its print stays white.
  art: (p) => {
    const ink = '#f2f3f5';
    const trim = neo ? (pale ? '#8d929b' : '#f2f3f5') : pale ? '#b9bdc4' : '#33363d';
    p.line(trim, neo ? 3 : 2, [[152, 140], [538, 137], [565, 131], [782, 53]], [[343, 278], [418, 248], [446, 241], [860, 237]]);
    p.group(708, () => {
      p.word('TRIDENT', 672, 184, 126, ink, { slant: 1, weight: 600, tall: 0.85 });
      p.word('Z', 755, 180, 32, RED, { slant: 1, weight: 800, tall: 0.8 });
      p.word('5', 784, 184, 17, ink, { slant: 1, weight: 700 });
      p.word(neo ? 'NEO RGB' : 'RGB', neo ? 764 : 780, 203, neo ? 72 : 32, ink, { slant: 1, weight: 600, tall: 0.85 });
    });
  },
});

const lowSkill = (name: string, big: string, line: boolean): DesignFor => () => ({
  frame: [35, 888, 684, 471],
  body: [[56, 474], [167, 471], [169, 477], [174, 477], [176, 471], [240, 471], [242, 477], [247, 477], [249, 471], [674, 471], [676, 477], [681, 477], [683, 471], [749, 471], [751, 477], [756, 477], [758, 471], [866, 474], [866, 657], [56, 657]],
  art: (p) => {
    p.line('#4a4e58', 2, [[56, 480], [866, 480]]);
    p.dots('#07080a', 4.6, holes((y) => (y < 505 ? 545 : 545 - (y - 505) * 0.93), 850, 494, 648, 14.5));
    p.group(176, () => {
      p.word(name, name.length > 5 ? 141 : 139, 520, name.length > 5 ? 122 : 116, '#f2f3f5', { slant: 1, weight: 700, tall: 0.95 });
      p.word(big, 219, 516, 30, RED, { slant: 1, weight: 800 });
      p.word('5', 251, 520, 18, '#f2f3f5', { slant: 1, weight: 700 });
      p.poly(RED, rect(80, 547, 141, 553));
      p.poly('#f2f3f5', rect(141, 547, 209, 553));
      p.poly('#6b6f78', rect(209, 547, 273, 553));
    });
    p.word('G.SKILL', 724, 611, 142, '#f2f3f5', { weight: 800, tall: 0.95 });
    if (line) p.poly('#f2f3f5', rect(56, 650, 866, 655));
  },
});

const lancer = (rgb: boolean): DesignFor => () => ({
  frame: [663, 1235, 1040, rgb ? 869 : 896],
  body: rect(678, 897, 1219, 1018),
  raised: [
    { pts: rect(678, 897, 1219, 906), up: 0.7 },
    { pts: [[838, 909], [1219, 909], [1219, 1002], [1062, 1002]], up: 0.6, col: '#2b2d32', finish: 'brushed' },
  ],
  light: rgb ? [rect(678, 869, 1219, 897)] : undefined,
  art: (p) => {
    // Ribs falling to the right, each a groove with a lit edge.
    for (const k of range(17)) {
      const at = (x: number): Pt => [x, 908 + (x - 806 + k * 28) * 0.52];
      const a = Math.max(680, 806 - k * 28);
      const b = Math.min(1015, 806 - k * 28 + 208);
      if (b <= a) continue;
      p.line('#050607', 6, [at(a), at(b)]);
      p.line('#4b4e56', 1.6, [at(a + 3), at(b + 3)].map(([x, y]): Pt => [x, y - 5]));
    }
    p.line('#4b4e56', 2, [[826, 908], [1060, 1008], [1219, 1008]]);
    p.word('XPG', 1143, 946, 88, '#f2f3f5', { slant: 1, weight: 800, tall: 0.75 });
    p.word('DDR5', 1143, 975, 52, '#f2f3f5', { weight: 600 });
  },
});

/** Points along the top of a FURY Beast: blocks with gaps between them. */
const beastTop = (gaps: [number, number][], y: number, deep: number): Pt[] => [
  [4, y + 5], [8, y],
  ...gaps.flatMap(([a, b]): Pt[] => [[a, y], [a + 4, y + deep], [b - 4, y + deep], [b, y]]),
  [392, y], [396, y + 5],
];

export const RAM_DESIGNS: Record<RamLookId, DesignFor | null> = {
  z5: tridentZ5(false),
  'z5-neo': tridentZ5(true),
  'z-neo-ddr4': () => ({
    frame: [0, 400, 132, 2],
    body: [[8, 40], [158, 40], [178, 20], [392, 14], [392, 118], [8, 118]],
    raised: [
      { pts: [[8, 41], [152, 41], [112, 118], [8, 118]], up: 0.7, col: '#c9ccd2', finish: 'brushed' },
      { pts: [[166, 32], [180, 20], [392, 14], [392, 118], [120, 118]], up: 0.9, col: '#15171b', finish: 'brushed' },
    ],
    light: [[[8, 18], [158, 16], [392, 8], [392, 14], [178, 20], [158, 40], [8, 40]]],
    fins: [[[8, 4], [50, 3], [54, 11], [62, 11], [64, 3], [84, 3], [88, 11], [96, 11], [98, 3], [136, 3], [152, 16], [8, 18]]],
    art: (p) => {
      p.word('G.SKILL', 62, 30, 74, '#14161a', { slant: 1, weight: 800 });
      p.group(288, () => {
        p.word('TRIDENT', 272, 74, 92, '#f2f3f5', { slant: 1, weight: 600, tall: 0.95 });
        p.word('Z', 336, 70, 28, '#f2f3f5', { slant: 1, weight: 800 });
        p.word('NEO', 332, 94, 36, '#f2f3f5', { slant: 1, weight: 600 });
      });
    },
  }),
  'ripjaws-s5': lowSkill('RIPJAWS', 'S', false),
  'flare-x5': lowSkill('FLARE', 'X', true),
  'ripjaws-v': () => ({
    frame: [940, 1786, 305, 49],
    body: [[943, 104], [1072, 68], [1086, 90], [1140, 72], [1150, 50], [1208, 50], [1216, 68], [1508, 68], [1518, 50], [1576, 50], [1588, 72], [1640, 90], [1654, 68], [1783, 104], [1783, 236], [1610, 240], [1570, 262], [1158, 262], [1116, 240], [943, 236]],
    raised: [
      { pts: [[952, 142], [1100, 138], [1138, 232], [960, 230]], up: 0.6 },
      { pts: [[1774, 142], [1626, 138], [1588, 232], [1766, 230]], up: 0.6 },
      { pts: [[1090, 92], [1140, 74], [1202, 190], [1524, 190], [1586, 74], [1636, 92], [1572, 254], [1156, 254]], up: 0.9 },
      { pts: [[1172, 78], [1554, 78], [1522, 146], [1204, 146]], up: 0.5, col: '#0a0a0c', finish: 'gloss' },
    ],
    art: (p) => {
      p.line('#4a4a55', 2, [[1138, 92], [1200, 192], [1526, 192], [1588, 92]]);
      p.group(1363, () => {
        p.line(RED, 5, [[1242, 96], [1220, 98], [1206, 112], [1206, 126], [1218, 136]]);
        p.dots(RED, 4, [[1200, 103], [1210, 94]]);
        p.word('G.SKILL', 1257, 122, 62, RED, { weight: 700 });
        p.word('RIPJAWS', 1396, 122, 178, '#f2f3f5', { weight: 800, tall: 0.95 });
        p.word('V', 1509, 124, 34, '#f2f3f5', { weight: 800, tall: 0.85 });
        p.word('DDR4', 1512, 92, 36, '#f2f3f5', { slant: 1, weight: 700 });
      });
    },
  }),
  'ripjaws-m5': (pale) => ({
    frame: [946, 1800, 700, 445],
    body: [[970, 470], [1350, 469], [1392, 463], [1425, 454], [1460, 446], [1780, 447], [1780, 673], [968, 673]],
    light: [[[973, 446], [1298, 446], [1330, 454], [1425, 454], [1392, 463], [1350, 469], [973, 470]]],
    art: (p, ink) => {
      const dim = pale ? '#8b8f97' : '#07080a';
      p.line(dim, 3, [[968, 633], [1780, 633]], [[968, 646], [1780, 646]], [[968, 659], [1780, 659]]);
      p.group(1622, () => {
        p.word('RIPJAWS', 1586, 522, 142, ink, { slant: 1, weight: 800 });
        p.word('M', 1686, 519, 38, RED, { slant: 1, weight: 800 });
        p.word('5', 1719, 523, 24, ink, { slant: 1, weight: 800 });
        p.word('RGB', 1708, 546, 36, ink, { slant: 1, weight: 700 });
      });
    },
  }),
  'dominator-platinum': () => ({
    frame: [0, 400, 168, 0],
    body: [[2, 36], [24, 5], [376, 5], [398, 36], [398, 112], [388, 122], [388, 155], [12, 155], [12, 122], [2, 112]],
    raised: [{ pts: [[40, 36], [360, 36], [374, 48], [374, 150], [26, 150], [26, 48]], up: 0.8, col: '#2a2c30' }],
    light: [
      ...range(46).map((i) => rect(40 + i * 7, 14, 44.4 + i * 7, 31)),
      ...[36, 64, 92, 120, 268, 296, 324, 352].map((x) => rect(x, 0, x + 13, 5.2)),
    ],
    fins: [rect(26, 2, 374, 6)],
    art: (p) => {
      p.mark(200, 70, corsair(24, '#e8eaed'));
      p.word('DOMINATOR', 200, 92, 86, '#e8eaed', { weight: 500, gap: 0.16 });
      p.word('PLATINUM RGB', 200, 103, 58, '#a9adb5', { weight: 500, gap: 0.12 });
      for (const at of both([[13, 62], [13, 88]])) {
        p.dots('#0b0c0e', 6, at);
        p.dots('#4b4f57', 3.4, at);
        p.dots('#0b0c0e', 1.8, at);
      }
    },
  }),
  'dominator-titanium': () => ({
    frame: [543, 952, 376, 205],
    body: [[544, 205], [951, 205], [951, 300], [945, 312], [945, 364], [549, 364], [549, 312], [544, 300]],
    raised: [{ pts: rect(544, 205, 951, 215), up: 0.6 }, { pts: rect(544, 224, 951, 233), up: 0.6 }, { pts: rect(544, 241, 951, 247), up: 0.6 }],
    light: [rect(547, 216, 948, 223), rect(547, 234, 948, 240)],
    art: (p) => {
      p.line('#000', 1.6, [[544, 249], [951, 249]]);
      p.mark(748, 274, corsair(18, '#e8eaed'));
      p.word('DOMINATOR', 748, 294, 96, '#e8eaed', { weight: 500, gap: 0.16 });
      p.word('TITANIUM', 748, 306, 48, '#9a9ea6', { weight: 500, gap: 0.2 });
      p.word('DDR5', 748, 338, 24, '#a9adb5', { weight: 500, tall: 1.3 });
      p.dots('#5a5e67', 7, [[576, 271], [919, 271]]);
      p.dots('#0b0c0e', 5.4, [[576, 271], [919, 271]]);
      p.dots('#4b4f57', 2.6, [[576, 271], [919, 271]]);
    },
  }),
  'vengeance-rgb': (pale) => ({
    frame: [0, 400, 132, 2],
    body: [[6, 42], [82, 18], [318, 18], [394, 42], [394, 58], [388, 118], [12, 118], [6, 58]],
    raised: [
      { pts: [[6, 42], [82, 18], [318, 18], [394, 42], [394, 58], [352, 58], [286, 88], [114, 88], [48, 58], [6, 58]], up: 0.55 },
      { pts: [[116, 18], [284, 18], [262, 74], [138, 74]], up: 0.95, col: '#4c4e53', finish: 'brushed' },
    ],
    light: [[[6, 34], [80, 2], [320, 2], [394, 34], [394, 42], [318, 18], [82, 18], [6, 42]]],
    art: (p, ink) => {
      vengeance(p, 200, 44, 88, '#eceef1');
      p.word('DDR5', 200, 100, 28, pale ? '#9a9ea6' : '#8b8f97', { weight: 500, tall: 1.2 });
      triangles(p, pale ? '#d3d6dc' : '#3a3d44', 60, 112);
      p.line(ink === '#f2f3f5' ? '#3a3d44' : '#c3c7ce', 1.2, [[6, 58], [48, 58], [114, 88], [286, 88], [352, 58], [394, 58]]);
    },
  }),
  vengeance: () => ({
    frame: [0, 400, 105, 2],
    body: [[4, 18], [84, 2], [316, 2], [396, 18], [396, 34], [388, 92], [12, 92], [4, 34]],
    raised: [
      { pts: [[4, 18], [84, 2], [316, 2], [396, 18], [396, 32], [330, 32], [290, 64], [110, 64], [70, 32], [4, 32]], up: 0.55 },
      { pts: [[112, 9], [288, 9], [268, 54], [132, 54]], up: 0.95, col: '#4c4e53', finish: 'brushed' },
    ],
    art: (p) => {
      vengeance(p, 200, 31, 100, '#eceef1');
      triangles(p, '#4b4f57', 38, 88);
      p.line('#44474e', 1.2, [[4, 32], [70, 32], [110, 64], [290, 64], [330, 32], [396, 32]]);
    },
  }),
  'vengeance-rgb-pro': () => ({
    frame: [0, 400, 153, 0],
    body: [[14, 36], [36, 10], [66, 10], [72, 18], [148, 18], [163, 28], [237, 28], [252, 18], [328, 18], [334, 10], [364, 10], [386, 36], [386, 60], [396, 64], [396, 100], [388, 139], [12, 139], [4, 100], [4, 64], [14, 60]],
    raised: [
      { pts: [[40, 66], [90, 66], [116, 50], [284, 50], [310, 66], [360, 66], [360, 86], [310, 122], [90, 122], [40, 86]], up: 0.6 },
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
        p.word('VENGEANCE', 178, 79, 92, '#d9dce1', { weight: 800, slant: 1, tall: 0.95 });
        p.word('RGB', 236, 79, 14, RED, { weight: 700 });
        p.word('PRO', 262, 79, 26, '#d9dce1', { weight: 400, tall: 1.1 });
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
      body: [[766, 978], ...teeth(772, 5), [972, 975], [978, 968], [1206, 968], [1212, 975], ...teeth(1222, 5), [1417, 978], [1417, 996], [1410, 1000], [1410, 1086], [773, 1086], [773, 1000], [766, 996]],
      raised: [
        { pts: [[968, 970], [1216, 970], [1190, 1060], [996, 1060]], up: 0.7 },
        { pts: [[986, 975], [1198, 975], [1180, 1028], [1006, 1028]], up: 0.95, col: '#08090a', finish: 'gloss' },
      ],
      art: (p) => {
        for (const x of [...range(14).map((i) => 782 + i * 14), ...range(14).map((i) => 1222 + i * 14)]) p.line('#08090a', 2.4, [[x, 984], [x, 1084]]);
        for (const x of [1024, 1055, 1086, 1117, 1148]) p.line('#3c3e44', 1.6, [[x, 1084], [x + 2, 1072], [x + 16, 1072], [x + 18, 1084]]);
        p.word('VENGEANCE', 1091, 993, 166, '#e6df1c', { weight: 900, tall: 0.75 });
        p.word('LPX', 1091, 1013, 50, '#b9bcc2', { weight: 500, tall: 0.7 });
        p.word('DDR4', 1091, 1043, 36, '#f2f3f5', { weight: 800, tall: 0.95 });
      },
    };
  },
  'fury-beast': () => ({
    frame: [0, 400, 102, 3],
    body: [...beastTop([[110, 166], [316, 328]], 3, 7), [396, 32], [388, 38], [388, 90], [12, 90], [12, 38], [4, 32]],
    raised: [
      { pts: [[166, 4], [316, 4], [316, 12], [262, 12], [240, 30], [218, 12], [166, 12]], up: 0.6 },
      { pts: [[8, 4], [108, 4], [104, 10], [8, 10]], up: 0.6 },
    ],
    art: (p) => {
      for (const x of [22, 40, 58, 76]) p.poly('#050506', [[x, 5], [x + 6, 5], [x + 12, 16], [x + 6, 16]]);
      p.line('#3c3e44', 1.6, [[130, 20], [168, 20], [196, 42], [196, 56], [232, 86], [388, 86]], [[196, 24], [240, 50], [246, 66], [262, 78]]);
      for (const x of range(6)) p.line('#34363c', 1.6, [[284 + x * 14, 74], [294 + x * 14, 74], [302 + x * 14, 82]]);
      fury(p, 78, 47, 86);
      p.word('FURY', 240, 9, 34, '#b9bcc2', { slant: 1, weight: 800 });
      p.word('BEAST', 292, 58, 66, '#b9bcc2', { slant: 1, weight: 800, tall: 0.95 });
      p.word('DDR4', 362, 21, 32, '#b9bcc2', { weight: 700 });
    },
  }),
  'fury-beast-ddr5': () => ({
    frame: [0, 400, 105, 3],
    body: [...beastTop([[122, 137], [150, 170], [318, 332]], 3, 9), [396, 32], [388, 38], [388, 93], [12, 93], [12, 38], [4, 32]],
    raised: [{ pts: [[170, 4], [318, 4], [312, 12], [180, 12]], up: 0.6 }, { pts: [[8, 4], [120, 4], [116, 10], [8, 10]], up: 0.6 }],
    art: (p) => {
      for (const x of range(7)) p.poly('#030304', [[190 + x * 16, 18], [198 + x * 16, 18], [200 + x * 16, 26], [192 + x * 16, 26]]);
      p.line('#34363c', 1.6, [[150, 20], [150, 60], [190, 88], [380, 88]], [[330, 44], [372, 80]], [[340, 44], [380, 78]]);
      for (const x of range(5)) p.line('#34363c', 1.4, [[196 + x * 20, 34], [200 + x * 20, 48]]);
      for (const x of range(4)) p.line('#34363c', 1.6, [[30 + x * 14, 80], [40 + x * 14, 88]]);
      fury(p, 78, 47, 92);
      p.word('FURY', 236, 9, 30, '#b9bcc2', { slant: 1, weight: 800 });
      p.word('BEAST', 252, 68, 68, '#b9bcc2', { slant: 1, weight: 800, tall: 0.95 });
      p.word('DDR5', 362, 24, 34, '#b9bcc2', { weight: 700 });
    },
  }),
  'fury-beast-rgb': () => ({
    frame: [0, 400, 127, 4],
    body: [[6, 18], [28, 18], [28, 7], [40, 7], [40, 18], [204, 20], [214, 28], [292, 28], [300, 18], [360, 18], [360, 7], [372, 7], [372, 18], [394, 18], [394, 50], [388, 56], [388, 114], [12, 114], [12, 56], [6, 50]],
    light: [
      rect(6, 4, 28, 18), rect(372, 4, 394, 18),
      [[40, 4], [360, 4], [360, 18], [300, 18], [292, 28], [214, 28], [204, 20], [40, 18]],
    ],
    art: (p) => {
      for (const x of range(6)) p.poly('#030304', [[196 + x * 18, 46], [203 + x * 18, 46], [209 + x * 18, 66], [202 + x * 18, 66]]);
      p.line('#34363c', 1.6, [[160, 44], [160, 76], [196, 108], [380, 108]], [[326, 62], [376, 100]]);
      p.dots('#34363c', 5, [[34, 30], [366, 34]]);
      fury(p, 80, 60, 92);
      p.word('FURY', 252, 14, 42, '#14161a', { slant: 1, weight: 800 });
      p.word('BEAST', 262, 88, 68, '#b9bcc2', { slant: 1, weight: 800, tall: 0.95 });
      p.word('DDR5', 338, 42, 34, '#b9bcc2', { weight: 700 });
    },
  }),
  'fury-renegade': () => {
    const wing: Pt[] = [[8, 30], [62, 30], [114, 74], [110, 88], [126, 106], [8, 106]];
    return {
      frame: [0, 400, 118, 3],
      base: '#121317',
      body: [[4, 3], [54, 3], [64, 12], [72, 12], [80, 5], [112, 8], [122, 17], [132, 17], [140, 10], [156, 15], [244, 15], [260, 10], [268, 17], [278, 17], [288, 8], [320, 5], [328, 12], [336, 12], [346, 3], [396, 3], [396, 40], [390, 46], [390, 106], [10, 106], [10, 46], [4, 40]],
      raised: [
        ...both(wing).map((pts) => ({ pts, up: 0.5, col: '#c3c6cc', finish: 'brushed' as const })),
        { pts: [[132, 92], [268, 92], [282, 106], [118, 106]], up: 0.5, col: '#c3c6cc', finish: 'brushed' as const },
      ],
      art: (p) => {
        for (const s of [...both([[24, 40], [42, 40], [72, 68], [72, 84]]), ...both([[34, 52], [84, 96], [66, 96], [34, 70]])]) p.poly('#0c0d0f', s);
        p.word('FURY', 200, 21, 36, '#c3c6cc', { slant: 1, weight: 800 });
        fury(p, 200, 60, 92);
        p.word('RENEGADE', 200, 99, 68, '#14161a', { slant: 1, weight: 800 });
        p.word('DDR5', 372, 98, 22, '#14161a', { weight: 700 });
      },
    };
  },
  'crucial-bare': null,
  'crucial-pro': () => ({
    frame: [0, 400, 95, 3],
    body: [[8, 3], [392, 3], [392, 80], [8, 80]],
    raised: [{ pts: rect(8, 3, 392, 9), up: 0.5 }, { pts: rect(8, 26, 392, 72), up: 0.35 }],
    art: (p) => {
      p.line('#050506', 1.4, [[8, 13], [392, 13]], [[8, 16], [392, 16]], [[8, 25], [392, 25]], [[8, 73], [392, 73]]);
      crucial(p, 62, 42, 54, '#a9adb5');
      p.word('DDR5 Pro', 356, 60, 44, '#c9ccd2', { weight: 600 });
    },
  }),
  'crucial-pro-oc': (pale) => ({
    frame: [0, 400, 105, 3],
    body: [[8, 5], [30, 3], [370, 3], [392, 5], [392, 90], [8, 90]],
    raised: [{ pts: [[52, 32], [348, 32], [378, 90], [22, 90]], up: 0.6 }],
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
      { pts: [[110, 262], [270, 262], [300, 284], [440, 284], [470, 262], [612, 262], [596, 312], [612, 400], [112, 400], [128, 312]], up: 0.45 },
      { pts: [[128, 318], [204, 302], [284, 322], [140, 336]], up: 0.95, col: '#25272c' },
      { pts: [[596, 318], [520, 302], [440, 322], [584, 336]], up: 0.95, col: '#25272c' },
      { pts: [[290, 238], [450, 238], [434, 266], [306, 266]], up: 0.9 },
    ],
    light: [[[34, 262], [78, 231], [655, 231], [690, 262], [690, 268], [640, 262], [590, 250], [450, 256], [430, 271], [310, 271], [290, 256], [140, 250], [90, 258], [34, 268]]],
    art: (p) => {
      for (const s of both([[0, 0]], 724)) {
        const m = s[0]![0] ? -1 : 1;
        const o = m < 0 ? 724 : 0;
        for (const q of [[[50, 276], [98, 300], [98, 312], [56, 292]], [[56, 298], [98, 318], [98, 332], [64, 316]], [[66, 322], [98, 338], [98, 382], [84, 376], [84, 344], [70, 336]]] as Pt[][]) p.poly('#b5b8be', q.map(([x, y]): Pt => [o + m * x, y]));
      }
      p.word('ARES', 362, 254, 66, '#46d6d2', { weight: 500, gap: 0.12 });
      p.word('Lexar', 363, 344, 84, '#c9ccd2', { weight: 700 });
      p.poly('#9a9ea6', [[124, 386], [188, 386], [184, 402], [120, 402]]);
      p.word('DDR5', 154, 394, 48, '#14161a', { slant: 1, weight: 800 });
    },
  }),
  'viper-venom': () => ({
    frame: [0, 400, 129, 3],
    body: [[6, 8], [60, 8], [64, 4], [126, 4], [130, 8], [190, 8], [194, 4], [270, 4], [274, 8], [334, 8], [338, 4], [394, 4], [394, 36], [388, 42], [388, 114], [12, 114], [12, 42], [6, 36]],
    raised: [
      { pts: [[238, 38], [388, 38], [388, 114], [326, 114]], up: 0.6, col: '#c3c6cc', finish: 'brushed' },
      { pts: [[196, 38], [224, 38], [312, 114], [284, 114]], up: 0.6, col: '#8d9199', finish: 'brushed' },
    ],
    art: (p) => {
      for (const [x, w] of [[132, 20], [160, 20], [188, 16], [262, 80]] as Pt[]) p.poly('#8d9199', [[x, 10], [x + w, 10], [x + w + 20, 28], [x + 20, 28]]);
      for (const x of [118, 136, 154]) p.poly('#050506', [[x, 40], [x + 7, 40], [x + 40, 74], [x + 33, 74]]);
      // The viper's head.
      const m = (pts: Pt[]): Pt[][] => [pts, pts.map(([x, y]) => [124 - x, y])];
      p.poly(RED, ...m([[26, 38], [50, 46], [58, 56], [54, 62], [46, 52], [34, 48]]), ...m([[30, 54], [44, 60], [52, 72], [56, 92], [50, 86], [40, 68]]), ...m([[62, 50], [58, 60], [60, 76], [62, 100]]));
      p.word('VIPER', 344, 76, 62, RED, { slant: 1, weight: 900, tall: 0.9 });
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
      raised: [{ pts: [[806, 92], [988, 146], [1030, 126], [1132, 126], [1174, 146], [1356, 92], [1344, 174], [1174, 174], [1132, 188], [1030, 188], [988, 174], [818, 174]], up: 0.5, finish: 'brushed' }],
      light: [[...half, ...m([[945, 24], [900, 18], [782, 46], [782, 100], [804, 100], [796, 62], [896, 40], [950, 58]]), ...under, [782, 100]]],
      art: (p, ink) => {
        for (const s of [(q: Pt[]) => q, m]) {
          // Fewer on the right, where the R sits.
          for (const x of range(5).slice(s === m ? 3 : 0)) p.poly('#050506', s([[838 + x * 20, 50 - x], [848 + x * 20, 49 - x], [866 + x * 20, 72], [856 + x * 20, 72]]));
          p.line('#c9ccd2', 1.8, s([[814, 98], [984, 150], [990, 168], [828, 168], [814, 98]]));
        }
        p.line('#c9ccd2', 1.8, [[990, 150], [1030, 136], [1132, 136], [1172, 150], [1132, 180], [1030, 180], [990, 150]]);
        wings(p, c, 84, 1.15, ink);
        p.word('T-FORCE', c, 113, 92, ink, { weight: 800, tall: 0.9 });
        p.word('DDR5 RGB', 900, 95, 72, ink, { weight: 700, turn: 13 });
        p.word('DELTA', 1240, 103, 82, ink, { weight: 700, turn: -13 });
        p.word('R', 1300, 62, 30, '#a78be8', { slant: 1, weight: 800 });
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
      body: [...top, ...m(top), ...m(foot).slice(0, -1), ...foot],
      art: (p, ink) => {
        const edge = 'rgba(255,190,190,0.55)';
        p.line(edge, 1.8, [[34, 838], [92, 838], [106, 860], [c, 930], [600, 868], [634, 836], [688, 836]]);
        for (const x of [105, 138, 171]) p.line(edge, 1.8, [[x, 838 + (x - 105) * 0.15], [x + 14, 838 + (x - 105) * 0.15], [x + 22, 858 + (x - 105) * 0.15], [x + 8, 858 + (x - 105) * 0.15], [x, 838 + (x - 105) * 0.15]]);
        wings(p, c, 856, 1.08, ink);
        p.word('T-FORCE', c, 885, 88, ink, { weight: 800, tall: 0.9 });
        p.word('VULCAN Z', 585, 918, 108, ink, { slant: 1, weight: 700, tall: 0.9 });
      },
    };
  },
};

/** VENGEANCE with its two yellow letters. */
function vengeance(p: Pen, x: number, y: number, w: number, ink: string) {
  p.group(x, () => {
    p.word('VENGEANCE', x, y, w, ink, { weight: 500, gap: 0.1 });
    const e = w * 0.075;
    for (const at of [-0.33, 0.45]) p.poly('#d9d02c', rect(x + at * w - e / 2, y - 1, x + at * w + e / 2, y + 1));
  });
}
/** crucial, underlined by its small "by Micron". */
function crucial(p: Pen, x: number, y: number, w: number, ink: string) {
  p.word('crucial', x, y, w, ink, { weight: 600 });
  p.word('by Micron', x, y + w * 0.24, w * 0.36, ink, { weight: 500 });
  p.line(ink, 0.8, [[x - w * 0.4, y + w * 0.24], [x - w * 0.22, y + w * 0.24]], [[x + w * 0.22, y + w * 0.24], [x + w * 0.4, y + w * 0.24]]);
}
/** The Vengeance's field of small triangles, thinning out towards the ends. */
function triangles(p: Pen, col: string, y0: number, y1: number) {
  for (let r = 0, y = y0; y < y1; r++, y += 7) {
    for (let i = 0; i < 14; i++) {
      const x = 26 + i * 8 + (r % 2) * 4;
      if (x > 34 + (y - y0) * 1.4 + 52 || x < 22) continue;
      const s = 1.2 + (i / 14) * 2;
      for (const q of both([[x, y - s], [x + s, y + s], [x - s, y + s]])) p.poly(col, q);
    }
  }
}
