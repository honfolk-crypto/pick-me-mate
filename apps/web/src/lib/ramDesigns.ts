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
  /** Where its sides meet the plate, one point for each of `pts`, when they slope by different amounts. */
  foot?: Pt[];
  /** Its colour and finish on the far side, where that differs. */
  back?: { col: string; finish: Finish };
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
  /**
   * Both plates are the same shape, so the far one is the near one turned about: high where this one is low, with the
   * light standing between them. The number is the height, in the picture, of their lowest top edge.
   */
  twist?: number;
  /** The plates are twins but the light runs through both: the far face reads the same way as the near one. */
  twin?: true;
  /** How strongly the light falls on the metal beside it; 1 when left out. */
  spill?: number;
  /** Small lit windows on the face with the names only. */
  lamps?: Pt[][];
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
  /** The maker's sticker on the far side where it bridges raised parts: left, top, right and bottom. */
  sticker?: { box: [number, number, number, number]; art: (p: Pen) => void };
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

/** T-Force's wings, `w` wide, with their middle at x, y. */
const wings = (p: Pen, x: number, y: number, w: number, col: string) => {
  const at = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [x + ((a - 945) * w) / 223, y + ((b - 311) * w) / 223]);
  p.poly(col, at([[833, 258], [910, 279], [945, 284], [967, 280], [944, 305], [944, 364], [919, 310], [868, 291]]), at([[950, 362], [950, 309], [976, 277], [1056, 257], [1044, 273], [990, 290], [985, 297], [1031, 283], [1013, 307], [969, 322]]));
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

/** Hairlines across an area, rising to the right by `rise` for each unit along; `area` gives its ends at each height. */
const hairlines = (p: Pen, col: string, w: number, step: number, rise: number, area: (y: number) => [number, number], y0: number, y1: number) => {
  // Every line is found where it enters and leaves the area, in short steps down it.
  const lines: Pt[][] = [];
  const reach = (y1 - y0) / rise;
  const [a, b] = [Math.min(area(y0)[0], area(y1)[0]) - reach, Math.max(area(y0)[1], area(y1)[1])];
  for (let x = a; x < b; x += step) {
    const on = range(25).map((i): Pt => [x + (reach * i) / 24, y1 - ((y1 - y0) * i) / 24]).filter(([u, v]) => u >= area(v)[0] && u <= area(v)[1]);
    if (on.length > 1) lines.push([on[0]!, on[on.length - 1]!]);
  }
  p.line(col, w, ...lines);
};

const tridentZ5 = (neo: boolean): DesignFor => (pale) => {
  const [groove, shine] = pale ? ['rgba(70,78,92,0.5)', 'rgba(255,255,255,0.9)'] : ['rgba(0,0,0,0.8)', 'rgba(255,255,255,0.12)'];
  const plate = (p: Pen) => {
    const trim = neo ? (pale ? '#8d929b' : '#f2f3f5') : pale ? '#b9bdc4' : '#33363d';
    for (const [col, d] of [[shine, 1.1], [groove, 0]] as const) {
      hairlines(p, col, 0.9, 7.4, 0.62, (y) => [155, 372 - (y - 240) * 1.35 + d], 240 + d, 276 + d);
      hairlines(p, col, 0.9, 12.6, 0.36, (y) => [596 + (130 - y) * 2.79, 853], 58 + d, 130 + d);
    }
    p.line(trim, neo ? 3 : 2, [[152, 140], [538, 137], [565, 131], [782, 53]], [[343, 278], [418, 248], [446, 241], [860, 237]]);
    // The band is black on white kits too, so its print stays white.
    const ink = '#f2f3f5';
    p.group(708, () => {
      p.tech('TRIDEnT', 672, 184, 128, ink, { h: 15, slant: 0.4, weight: 0.2, gap: 0.2 });
      p.tech('Z', 755, 180, 34, RED, { h: 23, slant: 0.4, weight: 0.24 });
      p.tech('5', 785, 184, 20, ink, { h: 16, slant: 0.4, weight: 0.24 });
      p.tech(neo ? 'nEO RGB' : 'RGB', neo ? 762 : 780, 203, neo ? 66 : 32, ink, { h: 9, slant: 0.4, weight: 0.22, gap: 0.24 });
    });
  };
  return {
    frame: [133, 882, 304, 53],
    key: 0.489,
    twist: 101,
    body: [[152, 101], [505, 97], [530, 92], [562, 82], [600, 66], [626, 60], [780, 53], [856, 53], [860, 278], [150, 278]],
    raised: [
      { pts: [[152, 141], [540, 139], [560, 134], [856, 134], [860, 236], [150, 236]], up: 0.35, col: '#0e0f12', finish: 'brushed' },
      { pts: [[343, 277], [385, 266], [418, 250], [446, 243], [859, 239], [859, 277]], up: 0.75, slope: 0.5 },
      { pts: [[152, 101], [505, 97], [530, 92], [562, 82], [600, 66], [626, 60], [780, 53], [562, 133], [540, 137], [152, 139]], up: 0.8, slope: 0.5 },
      { pts: [[574, 132], [786, 56], [854, 55], [854, 132]], up: 0.45, slope: 0.6 },
    ],
    light: [[[153, 78], [430, 75], [562, 80], [530, 92], [505, 97], [153, 101]], [[854, 66], [868, 72], [868, 124], [854, 124]]],
    art: plate,
    back: (p) => {
      plate(p);
      gskillSticker(p, 272, 212, 230);
    },
    top: (p) => p.tech('G.SKILL', 508, 3.5, 46, '#0c0d10', { ...GSKILL, h: 9 }),
  };
};

/** G.Skill's sticker: white, with a silver seal at its left end. */
const gskillSticker = (p: Pen, x: number, y: number, w: number) => p.group(x, () => {
  const k = w / 230;
  const at = (a: number, b: number): Pt => [x + a * k, y + b * k];
  p.poly('#e8e9ea', rect(...at(-115, -21), ...at(115, 21)));
  p.fade([...at(-110, -20), '#d8dadd'], [...at(-60, 20), '#8f949c'], rect(...at(-114, -20), ...at(-52, 20)));
  p.tech('G.SKILL', ...at(-82, 4), 40 * k, '#4a4438', { ...GSKILL, h: 6 * k });
  smallPrint(p, ...([at(-46, 0)[0], at(84, 0)[0]] as Pt), [at(0, -17)[1]], 8 * k, '#1a1b1e');
  smallPrint(p, ...([at(-46, 0)[0], at(56, 0)[0]] as Pt), [at(0, -5)[1]], 5 * k, '#1a1b1e');
  code(p, ...at(-46, 3), ...at(42, 11), '#1a1b1e');
  smallPrint(p, ...([at(-46, 0)[0], at(108, 0)[0]] as Pt), [at(0, 13)[1]], 5 * k, '#33353a');
  p.word('CE', ...at(98, -6), 20 * k, '#1a1b1e', { weight: 600 });
});

const lowSkill = (name: string, big: string, line: boolean): DesignFor => () => {
  const face = (p: Pen) => {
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
  };
  return {
    frame: [35, 888, 684, 471],
    key: 0.489,
    twin: true,
    body: [[56, 474], [167, 471], [169, 477], [174, 477], [176, 471], [240, 471], [242, 477], [247, 477], [249, 471], [674, 471], [676, 477], [681, 477], [683, 471], [749, 471], [751, 477], [756, 477], [758, 471], [866, 474], [866, 657], [56, 657]],
    relief: (p) => {
      p.dots(DARK, 4.8, holes((y) => (y < 505 ? 545 : 545 - (y - 505) * 0.93), 850, 494, 648, 14.5));
      p.line(DARK, 2, [[56, 479], [866, 479]]);
    },
    top: (p) => p.tech('G.SKILL', 461, 3.5, 96, '#f2f3f5', { ...GSKILL, h: 14 }),
  art: face,
    back: (p) => {
      face(p);
      gskillSticker(p, 200, 594, 262);
    },
  };
};

/** XPG with its swoosh, `w` wide, middle at x, y: read off KitGuru's photo. */
const xpg = (p: Pen, x: number, y: number, w: number, col: string) => {
  const at = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [x + ((a - 1593) * w) / 327, y + ((b - 253) * w) / 327]);
  p.poly(
    col,
    at([[1446, 221], [1488, 221], [1546, 296], [1503, 296]]),
    at([[1430, 296], [1474, 296], [1536, 240], [1590, 220], [1756, 214], [1757, 209], [1590, 211], [1540, 220], [1502, 242]]),
    at([[1572, 231], [1654, 231], [1662, 240], [1650, 270], [1642, 275], [1592, 275], [1583, 296], [1552, 296], [1566, 262], [1624, 262], [1630, 246], [1567, 246]]),
    at([[1682, 231], [1746, 231], [1741, 246], [1696, 246], [1682, 282], [1700, 282], [1704, 271], [1690, 271], [1695, 258], [1737, 258], [1722, 296], [1652, 296], [1650, 286], [1672, 237]]),
  );
};
// Pixels of KitGuru's square-on photos of both sides.
const lancer = (rgb: boolean): DesignFor => () => {
  const SLOPE = 0.495;
  const ribs = range(9).flatMap((k): Pt[][] => {
    // Each rib falls to the right and ends at the foot of the plate; the ones over it start at its top edge.
    const end = 248 + (k - 1) * 158;
    const y = (x: number) => 487 - SLOPE * (end - x);
    const a = Math.max(56, end - (487 - 108) / SLOPE);
    const b = Math.min(end, 1236);
    return b - a < 40 ? [] : [[[a, y(a)], [b, y(b)], [Math.min(1240, b + 14), y(b) - 14], [a + 50, Math.max(104, y(a) - 16)], [a, Math.max(104, y(a) - 40)]]];
  });
  const plate = (p: Pen) => {
    p.line('rgba(255,255,255,0.14)', 2.4, [[62, 71], [1838, 71]], [[62, 92], [1838, 92]]);
    p.line('rgba(0,0,0,0.85)', 3, [[62, 81], [1838, 81]], [[52, 99], [1848, 99]]);
    // The sheen along the lower edge of the brushed panel.
    p.fade([1500, 145, 'rgba(255,255,255,0.07)'], [1500, 425, 'rgba(255,255,255,0)'], [[720, 145], [1846, 145], [1846, 425], [1326, 425]]);
    xpg(p, 1593, 253, 327, '#f0f1f3');
    p.word('DDR5', 1592, 356, 178, '#f0f1f3', { weight: 600, tall: 1.12 });
  };
  return {
    frame: [15, 1880, 558, rgb ? 2 : 66],
    key: 0.485,
    twin: true,
    body: [[62, 66], [1838, 66], [1838, 90], [1848, 98], [1848, 490], [52, 490], [52, 98], [62, 90]],
    raised: [
      { pts: [[720, 146], [1847, 146], [1847, 426], [1328, 426]], up: 0.2, col: '#1c1d20', finish: 'brushed', slope: 0.2 },
      { pts: [[560, 103], [1847, 103], [1847, 142], [716, 142]], up: 0.5, slope: 0.9 },
      { pts: [[600, 112], [722, 150], [1324, 430], [1847, 430], [1847, 488], [1262, 488]], up: 0.5, slope: 0.9 },
      ...ribs.map((pts): Raised => ({ pts, up: 0.75, slope: 0.7 })),
    ],
    light: rgb ? [[[28, 10], [44, 2], [1851, 2], [1867, 10], [1863, 166], [1846, 166], [1842, 66], [58, 66], [52, 164], [32, 164]]] : undefined,
    top: rgb ? (p) => xpg(p, 1615, 3.5, 170, '#3a3e46') : undefined,
    sticker: {
      box: [58, 205, 786, 393],
      art: (p) => {
        p.poly('#eceded', rect(58, 205, 786, 393));
        p.poly('#c9232b', rect(76, 364, 294, 382));
        xpg(p, 116, 233, 84, '#c9232b');
        smallPrint(p, 78, 416, [262, 294, 322], 17, '#2a2c30');
        code(p, 490, 220, 730, 262, '#1a1b1e');
        p.word('CE', 566, 333, 112, '#1a1b1e', { weight: 500 });
        p.word('UK', 668, 314, 66, '#1a1b1e', { weight: 800 });
        p.word('CA', 668, 350, 66, '#1a1b1e', { weight: 800 });
        p.line('#1a1b1e', 4, [[722, 284], [730, 344], [754, 344], [762, 284], [718, 284]], [[714, 278], [770, 348]], [[770, 278], [714, 348]]);
        p.poly('#1a1b1e', rect(716, 356, 768, 372));
      },
    },
    art: (p) => {
      plate(p);
      if (rgb) p.poly('rgba(96,104,124,0.42)', ...[193, 803, 1417].map((x) => rect(x, 50, x + 284, 66)));
    },
  };
};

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
const kingstonSticker = (p: Pen, x: number, y: number, w: number) => p.group(x, () => {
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
});
/** Ripjaws V: slots under each wing's edge and round the name, both sides alike. */
const ripjawsV = (p: Pen) => {
  p.line('rgba(0,0,0,0.9)', 7, [[950, 124], [1094, 120]], [[2726 - 950, 124], [2726 - 1094, 120]], [[1168, 116], [1198, 180], [1528, 180], [1558, 116]]);
  p.line('rgba(255,255,255,0.16)', 1.5, [[966, 129.5], [1096, 125.5]], [[2726 - 966, 129.5], [2726 - 1096, 125.5]], [[1200, 185.5], [1526, 185.5]]);
};
/** Small print nobody could read at this size: strokes the height and spacing of letters, broken into words. */
const smallPrint = (p: Pen, x0: number, x1: number, ys: number[], h: number, col: string) => {
  // Strokes of a few plain letters in shuffled order, as shares of a letter's width and height.
  const [t, m] = [0.16, 0.58];
  const left = [0, 0, t, 1];
  const right = [1 - t, 0, 1, 1];
  const bar = (y: number, a = 0) => [a, y, 1, y + t];
  const glyphs = [[left, right, bar(0.42)], [left, bar(0), bar(0.42), bar(1 - t)], [left, bar(1 - t)], [bar(0), [0.42, 0, m, 1]], [left, bar(0), bar(1 - t)], [left, bar(0), bar(0.42), [1 - t, 0, 1, 0.5]], [left, right, bar(0), bar(1 - t)], [left, right, bar(1 - t)], [left, right, bar(0), bar(0.42)]];
  for (const y of ys) {
    let seed = Math.round(Math.abs(x0 * 31 + y * 17)) % 997 + 7;
    const roll = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
    const w = h * 0.52;
    for (let x = x0, left = 2 + roll(6); x + w < x1; x += w * 1.32) {
      if (!left--) {
        left = 2 + roll(7);
        continue;
      }
      p.poly(col, ...glyphs[roll(glyphs.length)]!.map(([a, b, c, d]) => rect(x + a! * w, y + b! * h, x + c! * w, y + d! * h)));
    }
  }
};
/**
 * The Vengeance's triangles, seven or eight rows of them pointing up and down in turn, smaller towards the ends. `left`
 * gives the inner end of each row; tenths of a mm, `c` is the middle of the stick.
 */
const vengeanceCells = (p: Pen, rows: { y: number; from: number; to: number }[], fill: string, edge: string) => {
  const c = 667;
  for (const [r, { y, from, to }] of rows.entries()) {
    for (let i = 0, x = from; x <= to; i++, x += 17.3) {
      const k = 1 - Math.min(1, Math.max(0, (x - 730) / 560));
      const h = 12 + 13 * k;
      const w = h * 0.56;
      const up = (i) % 2 === 0 ? 1 : -1;
      for (const m of [1, -1]) {
        const t: Pt[] = [[0, -up * h / 2], [w, up * h / 2], [-w, up * h / 2]].map(([a, b]): Pt => [c + m * (x - c) + a!, y + b!]);
        p.poly(fill, t);
        p.line(edge, 1.6, up > 0 ? [t[1]!, t[0]!, t[2]!] : [t[1]!, t[2]!]);
      }
    }
  }
};
const CELL = { dark: ['#54565b', 'rgba(0,0,0,0.75)'], pale: ['#c4c8cf', 'rgba(90,96,108,0.55)'] } as const;
const vengeanceFace = (p: Pen, pale: boolean) => {
  const inner = [994, 979, 962, 946, 930, 742, 725, 707];
  const [fill, edge] = CELL[pale ? 'pale' : 'dark'];
  vengeanceCells(p, inner.map((from, i) => ({ y: 107 + i * 29.4, from, to: i < 4 ? 1238 : 1278 })), fill, edge);
  p.word('DDR5', 667, 283, 88, pale ? '#7d828c' : '#8f9298', { weight: 700, tall: 1.65 });
  p.word('//RGB', 1266, 156, 84, pale ? '#8d929b' : '#74777d', { weight: 400, gap: 0.25, turn: 90 });
};
/** The lower stick has no room for the name of its kind under the plate: its triangles run right through. */
const lpCells = (p: Pen) => {
  const inner = [1010, 994, 978, 960, 667, 667];
  vengeanceCells(p, inner.map((from, i) => ({ y: 142 + i * 28, from, to: i < 4 ? 1246 : 1274 })), ...CELL.dark);
  p.word('//DDR5', 1268, 190, 70, '#74777d', { weight: 400, gap: 0.2, turn: 90 });
};
/** The black panel Corsair prints the kit's details on, on the far side, in place of the nameplate. */
const corsairLabel = (p: Pen, y: number) => p.group(667, () => {
  const ink = '#c9ccd2';
  smallPrint(p, 430, 905, [y, y + 21], 11, ink);
  p.word('UK', 523, y + 48, 44, ink, { weight: 800 });
  p.word('CA', 523, y + 72, 44, ink, { weight: 800 });
  p.word('CE', 583, y + 60, 58, ink, { weight: 500 });
  p.poly(ink, rect(628, y + 38, 876, y + 84));
  code(p, 638, y + 48, 866, y + 75, '#16171a');
});
const titaniumFace = (p: Pen) => {
  p.line('#000', 1.6, [[544, 249], [951, 249]]);
  p.mark(748, 274, corsair(18, '#e8eaed'));
  p.word('DOMINATOR', 748, 294, 98, '#e8eaed', { weight: 500, gap: 0.38 });
  p.word('TITANIUM', 748, 306, 50, '#9a9ea6', { weight: 400, gap: 0.5 });
  upright(p, '//DHX', 921, 297, 26, '#6d717a');
};
const ripjawsM5 = (p: Pen, ink: string, pale: boolean) => {
  p.line(pale ? '#9a9ea6' : '#07080a', 2, [[968, 633], [1780, 633]], [[968, 646], [1780, 646]], [[968, 659], [1780, 659]]);
  p.group(1622, () => {
    p.poly(ink, [[1511, 503], [1530, 510], [1527, 515]]);
    p.tech('R', 1532, 520, 24, ink, { h: 26, slant: 0.2, weight: 0.24 });
    p.tech('IPJAWS', 1599, 523, 102, ink, { h: 19, slant: 0.2, weight: 0.25, gap: 0.2 });
    p.tech('M', 1682, 519, 38, RED, { h: 27, slant: 0.25, weight: 0.24 });
    p.tech('5', 1716, 523, 24, ink, { h: 19, slant: 0.2, weight: 0.24 });
    p.tech('RGB', 1708, 546, 34, ink, { h: 11, slant: 0.3, weight: 0.22 });
  });
};

export const RAM_DESIGNS: Record<RamLookId, DesignFor | null> = {
  z5: tridentZ5(false),
  'z5-neo': tridentZ5(true),
  'z-neo-ddr4': () => ({
    frame: [856, 1412, 1102, 920],
    ddr4: true,
    twist: 964,
    body: [[874, 964], [1143, 964], [1174, 921], [1257, 921], [1242, 953], [1245, 962], [1255, 962], [1275, 921], [1314, 921], [1299, 953], [1302, 962], [1312, 962], [1332, 921], [1398, 921], [1398, 1078], [874, 1078]],
    raised: [
      { pts: [[875, 966], [1140, 966], [1069, 1077], [875, 1077]], up: 0.7, col: '#d3d6db', finish: 'satin', slope: 0.4 },
      { pts: [[1174, 921], [1257, 921], [1242, 953], [1245, 962], [1255, 962], [1275, 921], [1314, 921], [1299, 953], [1302, 962], [1312, 962], [1332, 921], [1397, 921], [1397, 1077], [1074, 1077]], up: 0.95, col: '#111215', finish: 'brushed', slope: 0.25 },
    ],
    light: [[[874, 934], [1163, 934], [1143, 964], [874, 964]]],
    top: (p) => p.tech('G.SKILL', 1140, 3.5, 40, '#0c0d10', { ...GSKILL, h: 8 }),
    art: (p) => {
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
    body: mirrored([[1160, 262], [1152, 246], [968, 231], [964, 226], [964, 126], [946, 122], [946, 100], [1075, 70], [1079, 88], [1087, 88], [1087, 66], [1140, 51], [1149, 72], [1154, 50], [1210, 50], [1224, 67]], 2726),
    raised: [
      { pts: [[1090, 76], [1636, 76], [1564, 258], [1162, 258]], up: 0.7, slope: 0.25 },
      { pts: [[1172, 78], [1554, 78], [1522, 146], [1204, 146]], up: 0.8, col: '#0a0a0c', finish: 'gloss', slope: 0.1, back: { col: '#eceded', finish: 'satin' } },
    ],
    top: (p) => p.tech('G.SKILL', 1363, 3.5, 76, '#e4e6e9', { ...GSKILL, h: 13 }),
    back: (p) => {
      ripjawsV(p);
      const ink = '#1a1b1e';
      p.group(1363, () => {
        smallPrint(p, 1254, 1392, [88], 9, ink);
        smallPrint(p, 1420, 1540, [88], 6, ink);
        smallPrint(p, 1194, 1250, [103], 8, ink);
        code(p, 1258, 95, 1450, 108, ink);
        smallPrint(p, 1200, 1465, [117], 8, ink);
        smallPrint(p, 1206, 1522, [132], 9, ink);
        p.word('CE', 1504, 108, 30, ink, { weight: 500 });
      });
    },
    art: (p) => {
      ripjawsV(p);
      // The scales behind the name.
      for (const y of range(5)) for (const x of range(12)) {
        const [u, v] = [1190 + x * 31 + (y % 2) * 15, 83 + y * 13];
        if (Math.abs(u + 13 - 1363) < 172 - (v - 78) * 0.47) p.poly('#17181c', [[u, v], [u + 20, v], [u + 26, v + 8], [u + 6, v + 8]]);
      }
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
    twist: 470,
    body: [[970, 470], [1350, 469], [1392, 463], [1425, 454], [1460, 446], [1780, 447], [1780, 673], [968, 673]],
    light: [[[973, 446], [1298, 446], [1330, 454], [1425, 454], [1392, 463], [1350, 469], [973, 470]], [[1778, 450], [1786, 456], [1786, 520], [1778, 520]]],
    back: (p, ink) => {
      ripjawsM5(p, ink, pale);
      gskillSticker(p, 1645, 588, 258);
    },
    art: (p, ink) => ripjawsM5(p, ink, pale),
    raised: [633, 646, 659].map((y) => ({ pts: rect(970, y + 1.5, 1779, y + 11.5), up: 0.45, slope: 0.35 })),
    top: (p) => p.tech('G.SKILL', 1373, 3.5, 62, '#0c0d10', { ...GSKILL, h: 11 }),
  }),
  'dominator-platinum': () => ({
    frame: [0, 400, 168, 0],
    body: [[2, 36], [27, 1.4], [373, 1.4], [398, 36], [398, 112], [388, 122], [388, 155], [12, 155], [12, 122], [2, 112]],
    raised: [{ pts: [[40, 36], [360, 36], [374, 48], [374, 150], [26, 150], [26, 48]], up: 0.8, col: '#2a2c30', slope: 0.9 }],
    screws: [[13, 62, 2.3], [13, 88, 2.3], [387, 62, 2.3], [387, 88, 2.3]],
    relief: (p) => p.line(DARK, 1.5, ...both([[2, 36], [26, 48], [26, 112], [12, 122]])),
    top: (p) => p.tech('DOMINATOR', 200, 3.5, 84, '#d9dce1', { h: 7, weight: 0.15, gap: 0.6 }),
    light: [
      ...range(38).map((i) => rect(29.6 + i * 9.1, 15, 34 + i * 9.1, 30.5)),
      ...[30, 57, 84, 111, 138, 251, 278, 305, 332, 359].map((x) => rect(x, 0, x + 12, 3)),
    ],
    spill: 0.05,
    twin: true,
    art: (p) => {
      // The slot the light shows through, and the black end blocks.
      p.poly('#0b0c0e', rect(27, 13.6, 373, 15), rect(27, 30.5, 373, 32), ...range(39).map((i) => rect(24.9 + i * 9.1, 14, 29.6 + i * 9.1, 31)));
      p.line('rgba(0,0,0,0.9)', 1.2, ...both([[24, 32], [4, 52], [22, 66], [22, 100], [4, 114]]));
      p.mark(200, 63, corsair(24, '#e8eaed'));
      p.word('DOMINATOR', 200, 83, 88, '#e8eaed', { weight: 500, gap: 0.32 });
      p.word('PLATINUM RGB', 200, 95, 58, '#a9adb5', { weight: 400, gap: 0.3 });
      upright(p, 'DDR5//DHX', 366, 78, 40, '#6d717a');
    },
  }),
  'dominator-titanium': () => ({
    frame: [543, 952, 376, 205],
    body: [[544, 205], [951, 205], [951, 300], [945, 312], [945, 364], [549, 364], [549, 312], [544, 300]],
    raised: [{ pts: rect(544, 205, 951, 215), up: 0.6 }, { pts: rect(544, 224, 951, 233), up: 0.6 }, { pts: rect(544, 241, 951, 247), up: 0.6 }],
    light: [rect(547, 216.8, 948, 222), rect(547, 234, 948, 239.2)],
    spill: 0.15,
    twin: true,
    screws: [[576, 271, 2.1], [919, 271, 2.1]],
    relief: (p) => p.line(DARK, 2, [[544, 249], [951, 249]]),
    top: (p) => {
      // A darker strip let into the cap, and the two screws that hold it.
      p.poly('#0d0e10', [[559, 1.8], [936, 1.8], [940, 3.5], [936, 5.2], [559, 5.2], [555, 3.5]]);
      p.tech('DOMINATOR', 747.5, 3.5, 78, '#8b8f97', { h: 4.6, weight: 0.14, gap: 0.5 });
      p.dots('#4a4d53', 5, [[549, 3.5], [946, 3.5]]);
      p.dots('#050506', 3, [[549, 3.5], [946, 3.5]]);
    },
    back: (p) => {
      titaniumFace(p);
      // The kit's details and serial number under the name, in place of DDR5.
      p.group(748, () => {
        const ink = '#c9ccd2';
        p.word('CE', 690, 338, 12, ink, { weight: 500 });
        p.poly(ink, rect(704, 332, 730, 344));
        code(p, 706, 334, 728, 342, '#16171a');
        smallPrint(p, 736, 800, [332, 336.5, 341], 2.6, ink);
        p.word('UK', 809, 335.5, 9, ink, { weight: 800 });
        p.word('CA', 809, 340.5, 9, ink, { weight: 800 });
      });
    },
    art: (p) => {
      titaniumFace(p);
      p.word('DDR5', 748, 338, 24, '#a9adb5', { weight: 600, tall: 1.5 });
    },
  }),
  // Tenths of a mm, off StorageReview's square-on photos of both sides.
  'vengeance-rgb': (pale) => ({
    frame: [0, 1334, 385, -55],
    key: 0.489,
    twin: true,
    body: [[0, 10], [268, -12], [1066, -12], [1334, 10], [1334, 48], [1292, 106], [1292, 324], [1283, 333], [51, 333], [42, 324], [42, 106], [0, 48]],
    raised: [
      { pts: [[0, 11], [268, -11], [1066, -11], [1334, 11], [1334, 46], [1300, 92], [992, 92], [922, 226], [900, 246], [434, 246], [412, 226], [342, 92], [34, 92], [0, 46]], up: 0.6, slope: 1.9 },
      { pts: [[342, -11], [992, -11], [897, 194], [437, 194]], up: 0.72, col: '#8b8c88', finish: 'brushed', slope: 0.25, back: { col: '#17181b', finish: 'satin' } },
    ],
    top: (p) => p.mark(667, 3.5, corsair(46, '#4a4d53')),
    light: [[[0, -4], [242, -55], [1092, -55], [1334, -4], [1334, 10], [1066, -12], [268, -12], [0, 10]]],
    back: (p) => {
      vengeanceFace(p, pale);
      corsairLabel(p, 92);
    },
    art: (p) => {
      vengeanceFace(p, pale);
      p.line('rgba(0,0,0,0.8)', 3, [[342, -11], [437, 194], [897, 194], [992, -11]]);
      vengeance(p, 667, 97, 372, '#f4f5f6');
    },
  }),
  vengeance: () => ({
    frame: [0, 1334, 350, 0],
    twin: true,
    body: [[0, 52], [30, 40], [250, 0], [1084, 0], [1304, 40], [1334, 52], [1334, 92], [1296, 140], [1296, 296], [1287, 304], [47, 304], [38, 296], [38, 140], [0, 92]],
    raised: [
      { pts: [[0, 53], [30, 41], [250, 1], [1084, 1], [1304, 41], [1334, 53], [1334, 90], [1304, 128], [985, 128], [930, 222], [905, 240], [429, 240], [404, 222], [349, 128], [30, 128], [0, 90]], up: 0.6, slope: 1.9 },
      { pts: [[330, 32], [1004, 32], [905, 208], [429, 208]], up: 0.75, col: '#8b8c88', finish: 'brushed', slope: 0.25, back: { col: '#17181b', finish: 'satin' } },
    ],
    top: (p) => p.mark(667, 3.5, corsair(44, '#c9ccd2')),
    back: (p) => {
      lpCells(p);
      corsairLabel(p, 104);
    },
    art: (p) => {
      lpCells(p);
      p.line('rgba(0,0,0,0.8)', 3, [[330, 32], [429, 208], [905, 208], [1004, 32], [330, 32]]);
      vengeance(p, 667, 122, 390, '#f4f5f6');
    },
  }),
  // Pixels of OC3D's square-on photo, the light from Corsair's own picture.
  'vengeance-rgb-pro': (pale) => {
    const W = 1424;
    const top: Pt[] = [[58, 690], [112, 624], [140, 624], [150, 654], [240, 654], [268, 682]];
    const holes: Pt[] = [[147, 680], [105, 701], [180, 702], [225, 701], [183, 722], [263, 723], [304, 701], [344, 723], [386, 701], [384, 722], [424, 723], [465, 700], [502, 722]];
    const name = (p: Pen) => {
      const dim = pale ? '#6d717a' : '#a9adb5';
      p.group(712, () => {
        p.mark(648, 711, corsair(44, dim));
        p.word('CORSAIR', 736, 714, 126, dim, { weight: 500 });
      });
      p.poly('#060708', ...both(holes, W).flat().map(([x, y]): Pt[] => {
        const m = x > W / 2 ? -1 : 1;
        return [[x - 15 * m, y - 7], [x + 6 * m, y - 7], [x + 15 * m, y + 7], [x - 6 * m, y + 7]];
      }));
    };
    return {
      frame: [30, 1394, 1105, 583],
      ddr4: true,
      twin: true,
      spill: 0.7,
      body: mirrored([[82, 1050], [68, 1036], [82, 815], [34, 780], [34, 742], [54, 736], ...top], W),
      raised: [
        { pts: mirrored([[318, 958], [102, 740], [56, 736], ...top], W), up: 0.75, slope: 2.4 },
        { pts: mirrored([[420, 853], [366, 795]], W), up: 0.8, col: '#08090b', finish: 'gloss', slope: 0.15, back: { col: pale ? '#dcdcd4' : '#17181b', finish: 'satin' } },
      ],
      light: [
        [[150, 654], [165, 590], [176, 584], [512, 584], [534, 610], [890, 610], [912, 584], [1248, 584], [1259, 590], [1274, 654], [1184, 654], [1156, 682], [268, 682], [240, 654]],
        ...both([[34, 742], [34, 688], [92, 616], [112, 624], [58, 690], [54, 736]], W),
      ],
      back: (p) => {
        name(p);
        const ink = pale ? '#1d1e21' : '#b9bcc2';
        smallPrint(p, 428, 690, [806], 20, ink);
        smallPrint(p, 446, 930, [834], 12, ink);
        code(p, 700, 803, 920, 828, ink);
        p.word('CE', 975, 832, 44, ink, { weight: 600 });
      },
      art: (p) => {
        name(p);
        p.group(712, () => {
          p.tech('VENGEANCE', 666, 824, 296, '#e4e6e9', { h: 38, slant: 0.12, weight: 0.34, gap: 0.1, hollow: '#08090b' });
          const box: Pt[] = [[822, 804], [884, 804], [884, 844], [822, 844]];
          for (const [i, col] of ['#e0409a', '#4a7de0', '#35c98c', '#d9c033'].entries()) p.line(col, 4, [box[i]!, box[(i + 1) % 4]!]);
          p.word('RGB', 853, 824, 48, '#f2f3f5', { weight: 700 });
          p.word('PRO', 934, 824, 84, '#e4e6e9', { weight: 300 });
        });
      },
    };
  },
  // Traced from Corsair's own picture, at 1500 pixels to half a stick; the far side's label from thepcenthusiast's photos.
  'vengeance-lpx': () => {
    const W = 3077;
    const teeth = range(7).map((i) => 250 + i * 125.8);
    const edge: Pt[] = [[140, 142], [244, 142], [250, 122], ...teeth.flatMap((x): Pt[] => [[x, 100], [x + 6, 82], [x + 56, 82], [x + 62, 100], [x + 66, 122]]), [1098, 122], [1104, 104]];
    const plate = (p: Pen) => {
      // Where each tooth is rolled over the top, and the long edge of the middle part.
      p.poly('rgba(255,255,255,0.3)', ...teeth.flatMap((x) => both(rect(x + 4, 82, x + 58, 100), W)), rect(1104, 104, W - 1104, 119));
      p.poly('rgba(0,0,0,0.55)', ...teeth.slice(0, 6).flatMap((x) => both(rect(x + 67, 122, x + 121, 130), W)));
      p.line('rgba(255,255,255,0.16)', 5, ...both([[1070, 215], [1180, 498], [1539, 498]], W), ...both([[1112, 645], [1118, 492], [1182, 640]], W));
      for (const x of [1284, 1412, 1538.5]) p.line('rgba(255,255,255,0.2)', 5, ...both([[x - 30, 645], [x - 28, 572], [x - 20, 565], [x + 20, 565], [x + 28, 572], [x + 30, 645]], W));
      p.line('rgba(255,255,255,0.35)', 5, [[1176, 366], [W - 1176, 366]]);
    };
    return {
      frame: [170, 2905, 765, 80],
      ddr4: true,
      key: 0.541,
      body: [...edge, ...flip([...edge], W).reverse(), [2935, 245], [2830, 252], [2830, 645], [250, 645], [250, 252], [140, 245]],
      raised: [
        ...teeth.flatMap((x) => both(rect(x + 1, 126, x + 61, 642), W)).map((pts): Raised => ({ pts, up: 0.42, slope: 0.3 })),
        { pts: [[1066, 126], [1084, 215], [1182, 497], [W - 1182, 497], [W - 1084, 215], [W - 1066, 126]], up: 0.75, slope: 0.6 },
        ...[1284, 1412, 1538.5, 1665, 1793].map((x): Raised => ({ pts: [[x - 30, 643], [x - 28, 572], [x - 20, 565], [x + 20, 565], [x + 28, 572], [x + 30, 643]], up: 0.45, slope: 0.4 })),
        ...both([[1112, 643], [1118, 492], [1182, 643]], W).map((pts): Raised => ({ pts, up: 0.45, slope: 0.3 })),
        { pts: [[1115, 150], [W - 1115, 150], [W - 1180, 360], [1180, 360]], up: 0.95, col: '#060607', finish: 'gloss', back: { col: '#c9ccd1', finish: 'satin' } },
      ],
      art: (p) => {
        plate(p);
        // Faint wings printed on the label.
        p.poly('#17181b', ...both([[1200, 340], [1370, 275], [1420, 300], [1330, 350]], W), ...both([[1140, 152], [1380, 152], [1440, 175], [1160, 190]], W));
        p.poly('#101113', ...both([[1180, 215], [1420, 300], [1330, 350], [1190, 350]], W));
        p.tech('VENGEANCE', 1537, 225, 704, '#e9e11c', { h: 62, weight: 0.24, gap: 0.14 });
        p.tech('LPX', 1540, 301, 204, '#c3c6cb', { h: 40, weight: 0.17, gap: 0.2 });
        p.word('DDR4', 1538.5, 425, 154, '#f2f3f5', { weight: 800 });
      },
      back: (p) => {
        plate(p);
        p.group(1538.5, () => {
          smallPrint(p, 1230, 1600, [172], 22, '#2a2c31');
          code(p, 1215, 206, 1640, 246, '#1d1f23');
          smallPrint(p, 1240, 1640, [262, 300], 18, '#3a3c42');
          p.word('CE', 1800, 285, 110, '#1d1f23', { weight: 500 });
          smallPrint(p, 1690, 1890, [176], 16, '#2a2c31');
        });
      },
      top: (p) => p.tech('CORSAIR', 1538.5, 3.5, 300, '#d6d8dc', { h: 42, weight: 0.17, gap: 0.24 }),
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
  // funkykit's photos of the bare stick. The chips and parts are drawn by ramStyles.ts, this is the maker's label.
  'crucial-bare': () => ({
    frame: [193, 686, 382, 271],
    body: [],
    // Drawn on the board itself: its rows of vias and the edge of the ground plane.
    relief: (p) => {
      p.dots('#2c2d33', 0.8, [...range(38).flatMap((i): Pt[] => [[214 + i * 4.8, 298 - (i % 2) * 3], [474 + i * 4.8, 298 - (i % 2) * 3]]), ...range(24).map((i): Pt => [400 + i * 3.6, 332 - (i % 2) * 3])]);
      p.line('#26272d', 0.7, [[200, 372], [200, 283], [207, 276], [396, 276], [396, 306], [408, 318], [462, 318], [474, 306], [474, 276], [672, 276], [679, 283], [679, 372]]);
      // Runs of copper under the lacquer, a solder pad with the maker's code, and the gold rings in the corners.
      p.line('#1d1e23', 0.6, ...range(16).map((i): Pt[] => [[402 + i * 3.4, 374], [402 + i * 3.4, 350 - (i % 4) * 3], [398 + i * 3.4, 344 - (i % 4) * 3]]));
      matrix(p, 498, 281, 9, '#b9764a');
      p.dots('#c9a04e', 2.6, [[202, 277], [677, 277]]);
      p.dots('#101114', 1.3, [[202, 277], [677, 277]]);
      p.dots('#c9a04e', 0.8, [[222, 312], [226, 312], [230, 312], [640, 312], [644, 312], [648, 312]]);
    },
    art: (p) => {
      p.poly('#1787dc', [[471, 317], [543, 317], [543, 365], [471, 365], [469, 363], [469, 319]]);
      p.poly('#121316', [[543, 317], [658, 317], [660, 319], [660, 363], [658, 365], [543, 365]]);
      crucial(p, 505.5, 334, 57, '#ffffff');
      p.word('Removal will void warranty', 506, 359, 60, '#ffffff', { weight: 700 });
      const say = '#e4e6ea';
      p.word('16GB DDR5-5600 UDIMM 1.1V CL46', 600, 360, 108, say, { weight: 600 });
      p.word('CT16G56C46U5', 572, 351.5, 52, say, { weight: 600 });
      p.word('Product of Malaysia', 602, 343, 56, say, { weight: 600 });
      p.poly(say, ...range(6).map((i) => rect(548 + i * 3.4, 341, 550.4 + i * 3.4, 345)));
      matrix(p, 547, 320, 16, say);
      matrix(p, 641, 320, 16, say);
      p.word('CE', 574, 328, 15, say, { weight: 500 });
      p.word('UK', 591, 324.5, 11, say, { weight: 700 });
      p.word('CA', 591, 332.5, 11, say, { weight: 700 });
      p.dots(say, 6, [[607, 328]]);
      p.dots('#121316', 4.8, [[607, 328]]);
      p.word('20', 607, 328, 6, say, { weight: 700 });
      smallPrint(p, 618, 636, [321, 329], 5, say);
      // The marks on the chips left of the label, which read up the stick.
      for (const i of range(4)) {
        const x = 212 + i * 41.8;
        p.word('2MG45', x + 11, 346, 19, '#a9abb1', { weight: 500, turn: -90 });
        p.word('D8DDZ', x + 18, 346, 19, '#a9abb1', { weight: 500, turn: -90 });
        p.line('#a9abb1', 0.8, [[x + 9, 329], [x + 14, 322], [x + 20, 325], [x + 15, 332], [x + 9, 329]]);
        p.dots('#7d7f86', 1.6, [[x + 27, 361]]);
        matrix(p, x + 25, 328, 5, '#8b8d94');
      }
    },
  }),
  // The maker's picture, and Newegg Insider's photo of a pair in a board: ribbed black metal, a tab with its name on top.
  'crucial-pro': () => {
    const ribs = (p: Pen) => {
      for (const y of [6, 8.5, 14, 17, 73.5, 76]) p.line('rgba(0,0,0,0.75)', 0.7, [[8, y], [392, y]]);
      for (const y of [7, 9.5, 15, 18, 26.6, 74.5, 77]) p.line('rgba(255,255,255,0.13)', 0.5, [[8, y], [392, y]]);
      crucial(p, 62, 50, 58, '#e4e6ea');
      p.word('DDR5 Pro', 356, 40, 44, '#e4e6ea', { weight: 700 });
    };
    return {
      frame: [0, 400, 95, 3],
      twin: true,
      body: [[8, 3], [392, 3], [392, 80], [8, 80]],
      raised: [{ pts: rect(8, 3, 392, 11), up: 0.5, finish: 'brushed', col: '#26272b' }, { pts: rect(8, 26, 392, 72), up: 0.4, slope: 0.3, finish: 'brushed', col: '#26272b' }],
      relief: (p) => p.line(DARK, 1.2, [[8, 13], [392, 13]], [[8, 16], [392, 16]], [[8, 76], [392, 76]]),
      top: (p) => {
        p.line('#b9bcc2', 0.5, [[158, 5.7], [162, 4.6], [166, 1.3], [234, 1.3], [238, 4.6], [242, 5.7]]);
        p.word('Crucial DDR5 Pro', 200, 3.4, 58, '#e4e6ea', { weight: 700 });
      },
      back: (p) => {
        ribs(p);
        crucialLabel(p, 138, 52, 262, 71);
      },
      art: ribs,
    };
  },
  // Traced from ThinkComputers' square-on photos of both sides: folded like paper, and wider than its board at the top.
  'crucial-pro-oc': (pale) => {
    const folds = (p: Pen) => {
      const [up, side, corner, low] = pale
        ? ['rgba(88,94,125,0.17)', 'rgba(88,94,125,0.09)', 'rgba(255,255,255,0.55)', 'rgba(88,94,125,0.07)']
        : ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0.17)', 'rgba(255,255,255,0.04)'];
      p.poly(up, [[125, 25], [1463, 25], [1485, 128], [122, 128]]);
      p.poly(side, ...both([[25, 118], [122, 128], [122, 340], [65, 385], [65, 212], [25, 200]], 1588));
      p.poly(corner, ...both([[25, 25], [125, 25], [25, 118]], 1588));
      p.poly(low, [[122, 340], [1466, 340], [1523, 385], [65, 385]]);
    };
    const ink = pale ? '#8b9190' : '#c3c6cb';
    return {
      frame: [36, 1552, 425, 28],
      key: 0.527,
      twin: true,
      body: [[25, 34], [34, 25], [1554, 25], [1563, 34], [1563, 190], [1550, 200], [1530, 201], [1523, 212], [1523, 372], [1510, 385], [78, 385], [65, 372], [65, 212], [58, 201], [38, 200], [25, 190]],
      raised: [
        {
          foot: [[125, 27], [1463, 27], [1561, 118], [1561, 196], [1521, 214], [1521, 383], [67, 383], [67, 214], [27, 196], [27, 118]],
          pts: [[122, 128], [1466, 128], [1466, 128.1], [1466, 196], [1466, 214], [1466, 340], [122, 340], [122, 214], [122, 196], [122, 128.1]],
          up: 0.95,
        },
      ],
      art: (p) => {
        folds(p);
        crucial(p, 800, 214, 278, ink);
      },
      back: (p) => {
        folds(p);
        p.word('Crucial DDR5 Pro', 800, 162, 292, ink, { weight: 700 });
        crucialLabel(p, 540, 222, 1056, 314);
      },
    };
  },
  lancer: lancer(false),
  'lancer-rgb': lancer(true),
  // Pixels of LanOC's square-on photo; the far side has the same print and a sticker.
  'ares-rgb': () => {
    const W = 1956;
    const recess = (p: Pen) => {
      p.fade([600, 206, 'rgba(0,0,0,0.05)'], [606, 268, 'rgba(0,0,0,0.75)'], ...both([[270, 243], [640, 214], [828, 205], [746, 266], [348, 270]], W));
      p.fade([500, 268, 'rgba(255,255,255,0.16)'], [508, 340, 'rgba(255,255,255,0.02)'], ...both([[348, 270], [746, 266], [828, 205], [762, 290], [286, 357]], W));
      p.line('rgba(255,255,255,0.34)', 3, ...both([[290, 350], [348, 271], [742, 267]], W));
      p.line('rgba(255,255,255,0.2)', 3, ...both([[286, 357], [762, 291], [828, 206]], W));
    };
    const print = (p: Pen) => {
      recess(p);
      // The step down to the narrow blocks at both ends.
      p.line('rgba(0,0,0,0.75)', 4, ...both([[150, 326], [152, 462], [276, 466], [284, 508]], W));
      p.line('rgba(255,255,255,0.16)', 3, ...both([[80, 288], [150, 322]], W), ...both([[160, 456], [280, 458], [292, 498], [978, 498]], W));
      for (const q of [[[92, 135], [142, 115], [158, 148], [248, 200], [250, 225], [100, 178]], [[106, 202], [252, 248], [254, 275], [118, 236]], [[122, 245], [254, 278], [266, 380], [205, 340], [192, 298], [130, 270]], [[204, 345], [268, 384], [270, 428], [230, 428]]] as Pt[][]) p.poly('#c3ccd2', ...both(q, W));
      p.group(978, () => {
        lexar(p, 861, 279, 234, '#dfe3e6', '#111215');
      });
      p.group(406, () => {
        p.poly('#b9c1c7', [[314, 436], [509, 436], [499, 486], [304, 486]]);
        p.tech('DDR5', 406, 461, 156, '#15171b', { h: 32, slant: 0.25, weight: 0.17, gap: 0.3 });
      });
      p.group(978, () => {
        p.tech('Λ', 916, 77, 52, '#8ff0ea', { h: 38, weight: 0.17 });
        p.tech('RES', 1017, 77, 130, '#8ff0ea', { h: 38, slant: 0.12, weight: 0.17, gap: 0.42 });
      });
    };
    return {
      frame: [55, 1901, 585, 27],
      key: 0.489,
      twin: true,
      body: mirrored([[282, 512], [274, 466], [152, 480], [150, 325], [80, 290], [60, 195], [55, 140], [72, 129], [188, 83], [214, 98], [790, 96], [850, 131]], W),
      raised: [{ pts: mirrored([[380, 77], [770, 43]], W).concat([[1166, 82], [1106, 117], [850, 117], [790, 82]]), up: 0.45, col: '#0c0d0f', finish: 'satin', slope: 0.1 }],
      light: [mirrored([[850, 131], [790, 96], [214, 98], [188, 83], [72, 129], [55, 140], [60, 110], [262, 27]], W)],
      back: (p) => {
        print(p);
        p.group(1415, () => {
          p.poly('#08090a', rect(1140, 325, 1690, 483));
          p.poly('#e9eaec', rect(1152, 336, 1475, 476));
          smallPrint(p, 1170, 1458, [350, 372, 394], 13, '#4a4c50');
          code(p, 1170, 417, 1345, 452, '#1a1b1e');
          p.word('CE', 1534, 422, 96, '#e9eaec', { weight: 500 });
          p.line('#e9eaec', 4, [[1614, 372], [1626, 430], [1656, 430], [1668, 372], [1610, 372]], [[1602, 362], [1680, 432]], [[1680, 362], [1602, 432]]);
          smallPrint(p, 1490, 1680, [463], 11, '#e9eaec');
          p.dots('#e9eaec', 12, [[1514, 358], [1554, 358], [1594, 358]]);
        });
      },
      art: print,
    };
  },
  // ThinkComputers' square-on photos of both sides: the far one is the same plate, with a white sticker across its middle.
  'viper-venom': () => ({
    twin: true,
    sticker: {
      box: [610, 246, 1112, 370],
      art: (p) => {
        const ink = '#15161a';
        p.poly('#f4f5f6', rect(610, 246, 1112, 370));
        smallPrint(p, 626, 880, [258], 17, ink);
        smallPrint(p, 626, 770, [282], 12, ink);
        smallPrint(p, 626, 796, [303, 325], 10, ink);
        p.word('WARRANTY VOID IF REMOVED', 756, 355, 262, ink, { weight: 700 });
        p.word('Made In Taiwan', 972, 266, 104, ink, { weight: 600 });
        p.word('P', 1072, 266, 24, '#1d4fa3', { weight: 800, slant: 1 });
        p.dots('#1d4fa3', 2, [[1046, 260], [1052, 268], [1040, 270], [1056, 258]]);
        code(p, 812, 290, 1092, 338, ink);
        smallPrint(p, 924, 1050, [349], 11, ink);
      },
    },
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
  // Pixels of wccftech's photo of it standing in a board, and Tech4Gamers' of both sides.
  'delta-rgb': (pale) => {
    const [ink, thin] = pale ? ['#5b6b78', '#8b98a3'] : ['#eceef4', '#aeb3c2'];
    const vents = [...range(5).map((i) => shift([[262, 214], [300, 222], [322, 288], [284, 280]], i * 54 - 54, i * 11 - 11)), ...range(3).map((i) => shift([[1512, 222], [1476, 230], [1450, 300], [1486, 292]], i * -58, i * 14))];
    const plate = (p: Pen) => {
      // The deck above the panels ends in a shallow step.
      p.line(pale ? 'rgba(70,84,100,0.35)' : 'rgba(0,0,0,0.9)', 3, [[72, 292], [655, 458], [775, 428], [948, 476], [1120, 426], [1240, 456], [1836, 284]]);
      p.line(pale ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.13)', 2, [[72, 296], [655, 462], [775, 432], [948, 480], [1120, 430], [1240, 460], [1836, 288]]);
      p.line(thin, 2.6,
        [[131, 334], [662, 490], [775, 461], [950, 510], [1120, 460], [1238, 489], [1778, 326], [1716, 569], [1174, 570], [950, 609], [728, 571], [197, 571], [131, 334]],
        [[148, 351], [664, 503], [710, 559], [207, 559], [148, 351]],
        [[676, 499], [775, 473], [950, 522], [1120, 472], [1224, 498], [1175, 557], [950, 597], [725, 558], [676, 499]],
        [[1237, 502], [1761, 344], [1706, 557], [1190, 557], [1237, 502]],
      );
    };
    return {
      frame: [18, 1895, 690, 82],
      key: 0.489,
      twin: true,
      body: [[52, 212], [335, 147], [540, 238], [650, 197], [945, 247], [1240, 194], [1360, 234], [1562, 140], [1860, 205], [1842, 338], [1810, 366], [1748, 612], [1176, 612], [1188, 588], [950, 624], [716, 588], [732, 612], [165, 612], [108, 372], [84, 352]],
      emboss: vents,
      light: [
        [[18, 196], [430, 82], [955, 174], [1490, 82], [1895, 184], [1864, 318], [1828, 352], [1846, 290], [1862, 206], [1562, 140], [1360, 234], [1240, 194], [945, 247], [650, 197], [540, 238], [335, 147], [52, 212], [66, 280], [90, 357], [58, 330]],
        [[60, 262], [100, 275], [110, 293], [66, 283]],
        [[1852, 256], [1812, 266], [1802, 286], [1846, 277]],
      ],
      lamps: [
        [[1565, 203], [1645, 178], [1673, 197], [1665, 225], [1603, 250], [1592, 290], [1575, 288], [1598, 232], [1640, 215], [1645, 203], [1585, 213]],
        [[1636, 250], [1665, 245], [1678, 258], [1645, 266]],
      ],
      back: (p) => {
        plate(p);
        p.group(970, () => {
          p.poly('#0c0d10', rect(480, 254, 1460, 276));
          p.poly('#dfe2e8', rect(480, 276, 1460, 366));
          smallPrint(p, 500, 740, [290, 314, 338], 13, '#33363d');
          code(p, 790, 292, 1180, 326, '#17181b');
          smallPrint(p, 800, 1150, [342], 11, '#5b5e66');
          p.word('CE', 1360, 308, 56, '#33363d', { weight: 500 });
          smallPrint(p, 1290, 1440, [342], 11, '#5b5e66');
        });
      },
      art: (p) => {
        plate(p);
        p.poly(ink, [[106, 254], [248, 296], [244, 304], [108, 263]], [[545, 390], [660, 418], [656, 423], [552, 393]], [[1235, 418], [1248, 409], [1292, 404], [1280, 412]], [[1572, 321], [1580, 312], [1790, 248], [1788, 257]]);
        wings(p, 945, 311, 223, ink);
        p.tech('T-FORCE', 946, 396, 288, ink, { h: 38, slant: -0.12, weight: 0.27, gap: 0.12 });
        p.poly(ink, [[292, 290], [412, 327], [395, 362], [274, 325]]);
        p.line(ink, 4, [[405, 327], [518, 361], [502, 391], [392, 359]]);
        p.tech('DDR5', 344, 326, 100, pale ? '#dfe7ee' : '#101116', { h: 27, slant: 0.2, weight: 0.15, turn: 17 });
        p.tech('RGB', 456, 359, 78, ink, { h: 24, slant: 0.2, weight: 0.24, turn: 17 });
        p.tech('DELTA', 1432, 364, 252, ink, { h: 42, slant: -0.1, weight: 0.25, gap: 0.24, turn: -16 });
      },
    };
  },
  // Pixels of the maker's own picture, square-on, at twice its size.
  'vulcan-z': () => {
    const W = 944;
    const face = (p: Pen) => {
      p.line('rgba(0,0,0,0.42)', 2.4, [[25, 95], [130, 95], [150, 130], [472, 221], [806, 130], [838, 95], [919, 95]]);
      p.line('rgba(255,255,255,0.34)', 1.8, [[25, 98], [129, 98], [149, 133], [472, 224], [807, 133], [839, 98], [919, 98]]);
      p.line('rgba(255,255,255,0.3)', 2, [[24, 68], [300, 68]], [[320, 68], [350, 68]], [[374, 68], [568, 68]], [[592, 68], [623, 68]], [[646, 68], [919, 68]]);
    };
    const slots: Pt[][] = both([[302, 78], [317, 78], [331, 113], [326, 118], [317, 116], [312, 110]], W);
    const deep: Pt[][] = both([[354, 78], [372, 78], [395, 132], [390, 138], [380, 136], [374, 129]], W);
    return {
      frame: [22, 922, 264, 63],
      ddr4: true,
      body: mirrored([[413, 238], [92, 238], [75, 150], [37, 132], [25, 97], [22, 64], [298, 64], [303, 79], [320, 79], [315, 64], [348, 64], [354, 79], [375, 79], [369, 64]], W).concat([[531, 238], [546, 211], [472, 232], [398, 211]]),
      dents: [...slots, ...deep],
      emboss: range(3).map((i) => shift([[134, 97], [152, 97], [160, 116], [156, 120], [144, 119]], i * 42, i * 10)),
      twin: true,
      top: (p, ink) => p.tech('T-FORCE', 472, 3.5, 118, ink, { h: 15, slant: -0.12, weight: 0.25, gap: 0.12 }),
      art: (p, ink) => {
        face(p);
        wings(p, 472, 125, 91, ink);
        p.tech('T-FORCE', 472, 160, 114, ink, { h: 16, slant: -0.12, weight: 0.27, gap: 0.12 });
        p.group(768, () => {
          p.tech('V', 709, 205, 30, ink, { h: 25, slant: 0.3, weight: 0.2 });
          p.tech('ULCAn', 762, 208, 86, ink, { h: 17, slant: 0.3, weight: 0.24, gap: 0.16 });
          p.tech('Z', 824, 205, 34, ink, { h: 24, slant: 0.3, weight: 0.2 });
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
/** Lexar, its x a stroke crossed by dots that grow upwards; `x`, `y` its top left corner. Traced from a photo of the stick. */
function lexar(p: Pen, x: number, y: number, w: number, ink: string, under: string) {
  const k = w / 882;
  const at = (a: number, b: number): Pt => [x + (a - 108) * k, y + (b - 147) * k];
  const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Pt[] =>
    Array.from({ length: 25 }, (_, i) => { const q = ((from + ((to - from) * i) / 24) * Math.PI) / 180; return at(cx + rx * Math.cos(q), cy + ry * Math.sin(q)); });
  p.poly(ink, [at(112, 147), at(160, 147), at(160, 340), at(234, 340), at(234, 390), at(110, 390)]);
  p.line(ink, 46 * k, [at(425, 297), at(272, 297)], arc(336, 300, 72, 68, 0, -322));
  p.poly(ink, [at(427, 211), at(496, 211), at(654, 388), at(582, 388)]);
  p.line(ink, 48 * k, arc(742, 299, 73, 67, 0, 360));
  p.poly(ink, [at(790, 211), at(836, 211), at(840, 388), at(793, 388)], [at(868, 211), at(914, 211), at(920, 388), at(873, 388)]);
  p.line(ink, 46 * k, arc(957, 296, 60, 66, 200, 285));
  for (const [cx, cy, r] of [[623, 208, 30], [579, 253, 27], [501, 340, 19], [473, 371, 16]] as [number, number, number][]) p.dots(ink, r * k, [at(cx, cy)]);
  p.dots(under, 14 * k, [at(538, 297)]);
}
/** crucial, its long bar standing in for the dot of the i, over its small "by Micron". */
function crucial(p: Pen, x: number, y: number, w: number, ink: string) {
  const at = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [x + a * w, y + b * w]);
  p.group(x, () => {
    p.word('cruc\u0131al', x, y, w, ink, { weight: 700 });
    p.poly(ink, at([[-0.44, -0.09], [0.2, -0.158], [0.238, -0.158], [0.238, -0.09], [0.165, -0.107]]));
    p.word('by Micron', x, y + w * 0.23, w * 0.42, ink, { weight: 600 });
    p.line(ink, w * 0.008, at([[-0.49, 0.23], [-0.24, 0.23]]), at([[0.24, 0.23], [0.49, 0.23]]));
  });
}
/** Crucial's black label: a code at each end, the approval marks and three lines of small print. */
function crucialLabel(p: Pen, x0: number, y0: number, x1: number, y1: number) {
  p.group((x0 + x1) / 2, () => {
    const k = (y1 - y0) / 92;
    const at = (a: number, b: number): Pt => [x0 + a * k, y0 + b * k];
    const say = '#e6e8eb';
    const right = (x1 - x0) / k;
    p.poly('#0d0e10', rect(x0, y0, x1, y1));
    matrix(p, ...at(28, 18), 54 * k, say);
    matrix(p, ...at(right - 86, 18), 54 * k, say);
    p.word('CE', ...at(120, 28), 46 * k, say, { weight: 500 });
    p.word('UK', ...at(123, 57), 34 * k, say, { weight: 700 });
    p.word('CA', ...at(123, 78), 34 * k, say, { weight: 700 });
    for (const [i, end] of [150, 210].entries()) smallPrint(p, at(150, 0)[0], at(150 + end, 0)[0], [at(0, 22 + i * 23)[1]], 13 * k, say);
    p.word('Assembled in Mexico', ...at(218, 74), 136 * k, say, { weight: 600 });
    p.dots(say, 14 * k, [at(right - 112, 28)]);
    p.dots('#0d0e10', 11 * k, [at(right - 112, 28)]);
    p.word('20', ...at(right - 112, 28), 14 * k, say, { weight: 700 });
  });
}
