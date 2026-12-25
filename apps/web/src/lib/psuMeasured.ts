/**
 * Power supplies drawn as the real unit, side by side from measured pictures (docs/PSU_LOOKS.md lists the sources and the
 * best guesses). Each design gives, in mm from the top left corner of each side's picture: the hole pattern and fan of the
 * fan side, the holes, socket and switch of the AC end, the cable sockets, and what is printed on each side.
 */
import * as THREE from 'three';
import type { Rect } from './caseKit';
import { beQuiet, corsair, deepcool, lianLi, type Draw } from './fanMarks';
import { DRAGON, ROG, tuf } from './gpuBadges';
import {
  acOpening, area, at, block, COND, cutRect, FOLD, hexes, inCut, inRects, inRound, label, line, outline, PsuKit, slots, socketOpening, splitDiamonds, squares, triangles, turned, words, ys,
  type AcEdge, type FanEdge, type Pt, type PsuKitRegistry,
} from './psuKit';
import { psuInside } from './psuInside';
import {
  acUp, badge80, corsairSmall, corsairSquare, corsairWide, deepcoolLabel, gigabyteLabel, lianLiLabel, marks, msiLabel, nzxtLabel, rated, seasonicLabel, small, thermaltakeLabel, type Ratings,
} from './psuLabels';
import type { MeasuredPsuId } from './psuLookList';

type Ctx = CanvasRenderingContext2D;
type Frame = THREE.Matrix4;
/** Sockets in a row: [pins, from, to] along it. 12.6 pins stands for the 12V-2x6 with its sense contacts. */
type Row = { at: [number, number]; tab: 't' | 'b' | 'l' | 'r'; s: [number, number, number][]; upright?: 1; mat?: string };
interface Side {
  fan: FanEdge;
  ink?: Draw;
  /** Holes in this side: the picture's size, painted black. */
  holes?: (size: Pt) => Draw;
  rows?: Row[];
  more?: (k: PsuKit, f: Frame) => void;
}
interface PsuSpec {
  steel?: string;
  /** The four long edges are cut off at 45 degrees, this many mm across each side. */
  cut?: number;
  /**
   * The step of an L-shaped unit: the body is this much shorter, with a ledge that thick along the side away from the
   * fan. Its picture is seen from the fan side with the body at the top; `front` is its outer edge, fan side up.
   */
  ledge?: { deep: number; thick: number; rows: Row[]; ink: Draw; front?: Draw };
  /** Clear long sides and cable end; what is seen through them is drawn by those sides' `more`. */
  clear?: 1;
  fan: { ac: AcEdge; holes: (size: Pt) => Draw; at: [u: number, v: number, r: number, blades: number, colour?: string, hub?: number, grooved?: boolean]; ink?: Draw; more?: (k: PsuKit, f: Frame) => void };
  ac: { fan: FanEdge; holes: (size: Pt) => Draw; socket: Rect; /** The socket's earth blade is at its bottom or right. */ flip?: true; ears?: 'h' | 'v'; sw: Rect; swColour?: string; /** The switch's O is at its top or left end. */ oFirst?: true; ink?: Draw; more?: (k: PsuKit, f: Frame) => void };
  cables: { fan: FanEdge; rows?: Row[]; hole?: Pt; screws?: Pt[]; ink?: Draw; more?: (k: PsuKit, f: Frame) => void };
  near?: Side;
  far?: Side;
  /** Print on the side facing away from the fan. */
  top?: Draw;
}

const WHITE = '#e6e8ea';
const GREY = '#8d9096';
const SILVER = '#c3c6ca';
const all = (...d: Draw[]): Draw => (g) => d.forEach((f) => f(g));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const flat = (inside: Rect) => cutRect(inside, 0.01);

// ----- marks -----

const dragon = (x: number, y: number, w: number, ink: string): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 24, w / 24);
    g.translate(-12, -12);
    g.fillStyle = ink;
    g.fill(new Path2D(DRAGON));
  });
/** The MAG shield, traced from a photo of an A1000GL: an M folded into a six-sided frame. */
const SHIELD: Pt[][] = [
  [[215, 137], [718, 137], [833, 345], [568, 803], [463, 803], [722, 342], [660, 232], [270, 232], [70, 575], [-43, 575]],
  [[360, 340], [465, 340], [205, 795], [268, 910], [757, 910], [703, 1003], [215, 1003], [97, 797]],
  [[545, 340], [650, 340], [385, 803], [280, 803]],
  [[875, 425], [960, 572], [827, 803], [656, 803]],
];
/** MSI's six-sided shield of three folded strokes. */
const shield = (x: number, y: number, w: number, ink: string, only?: number): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 1003, w / 1003);
    g.translate(-458, -570);
    if (only) for (const l of SHIELD) line(g, ink, (only * 1003) / w, [...l, l[0]!]);
    else area(g, ink, ...SHIELD);
  });
/** Shapes traced from a photo, `from` being their box there, drawn in the rectangle `to`. */
const traced = (from: Rect, to: Rect, ink: string, shapes: Pt[][]): Draw => (g) => {
  const [kx, ky] = [(to[2] - to[0]) / (from[2] - from[0]), (to[3] - to[1]) / (from[3] - from[1])];
  g.fillStyle = ink;
  g.beginPath();
  for (const s of shapes) {
    s.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, to[0] + (x - from[0]) * kx, to[1] + (y - from[1]) * ky));
    g.closePath();
  }
  g.fill('evenodd');
};
/** Seasonic's mark: two folded strokes side by side, making one S. */
const SEASONIC_S: Pt[][] = [
  [[175, 28], [208, 28], [190, 70], [265, 213], [238, 262], [45, 262], [75, 213], [216, 213], [146, 72]],
  [[225, 28], [425, 28], [400, 78], [263, 78], [327, 212], [295, 262], [258, 262], [281, 212], [207, 72]],
];
const SEASONIC_CAP: Pt[] = [[490, 122], [392, 122], [364, 132], [349, 152], [354, 176], [378, 196], [434, 226], [428, 243], [366, 243], [350, 262], [464, 262], [486, 246], [490, 220], [474, 200], [404, 158], [396, 144], [402, 138], [478, 138]];
const seasonicS = (x: number, y: number, h: number, ink: string): Draw => traced([45, 28, 425, 262], [x - h * 0.812, y - h / 2, x + h * 0.812, y + h / 2], ink, SEASONIC_S);
const seasonic = ([a, b, c, d]: Rect, ink: string): Draw => (g) => {
  const [kx, ky] = [(c - a) / 1100, (d - b) / 234];
  traced([45, 28, 1145, 262], [a, b, c, d], ink, [...SEASONIC_S, SEASONIC_CAP])(g);
  // The small letters stand on a line that joins them.
  words(g, 'easonic', [a + 455 * kx, b + 108 * ky, c - 40 * kx, b + 232 * ky], ink, 'italic 600');
  block(g, ink, [a + 470 * kx, b + 223 * ky, c, d]);
};
const FOCUS_NAME: Pt[][] = [
  [[245, 720], [50, 720], [8, 738], [-6, 770], [-26, 918], [26, 918], [36, 848], [100, 848], [112, 808], [44, 808], [50, 776], [72, 758], [190, 758]],
  [[555, 720], [392, 720], [350, 742], [330, 780], [304, 868], [312, 900], [340, 918], [470, 918], [490, 884], [380, 884], [358, 866], [376, 792], [390, 770], [412, 762], [522, 762], [497, 850], [506, 896], [544, 918], [655, 918], [693, 720], [640, 748], [620, 884], [562, 884], [548, 868]],
  [[903, 716], [765, 716], [718, 738], [700, 776], [712, 808], [750, 824], [812, 824], [826, 838], [818, 872], [798, 884], [697, 884], [683, 918], [812, 918], [854, 898], [872, 852], [866, 812], [838, 792], [764, 792], [750, 780], [758, 762], [776, 755], [885, 755]],
];
const focusName = (r: Rect, ink: string): Draw => (g) => {
  const box: Rect = [-26, 706, 903, 918];
  traced(box, r, ink, FOCUS_NAME)(g);
  const [kx, ky] = [(r[2] - r[0]) / 929, (r[3] - r[1]) / 212];
  g.strokeStyle = ink;
  g.lineWidth = 40 * kx;
  g.beginPath();
  g.ellipse(r[0] + 236 * kx, r[1] + 114 * ky, 72 * kx, 78 * ky, 0.25, 0, 7);
  g.stroke();
  // The spark cut into the O.
  traced(box, r, '#1b1c1f', [[[238, 700], [262, 700], [252, 790], [226, 790]]])(g);
  traced(box, r, ink, [[[258, 706], [338, 706], [245, 778]]])(g);
};
const vertexName = (r: Rect, ink: string): Draw =>
  traced([48, 1133, 1170, 1443], r, ink, [
    [[48, 1200], [127, 1198], [100, 1225], [133, 1325], [232, 1192], [1155, 1133], [270, 1217], [160, 1392], [97, 1397]],
    [[268, 1240], [418, 1230], [410, 1263], [318, 1270], [313, 1290], [403, 1284], [395, 1313], [306, 1320], [300, 1350], [397, 1345], [388, 1382], [238, 1392]],
    [[432, 1226], [560, 1216], [598, 1232], [602, 1270], [570, 1300], [585, 1320], [578, 1370], [530, 1373], [535, 1330], [520, 1322], [468, 1326], [460, 1378], [412, 1381]], [[480, 1262], [535, 1257], [545, 1270], [530, 1287], [475, 1290]],
    [[622, 1214], [787, 1203], [780, 1240], [727, 1244], [703, 1364], [653, 1367], [675, 1247], [616, 1251]],
    [[808, 1202], [952, 1192], [945, 1228], [855, 1234], [850, 1257], [937, 1250], [930, 1280], [842, 1287], [836, 1318], [935, 1311], [928, 1346], [775, 1358]],
    [[970, 1192], [1030, 1188], [1060, 1228], [1110, 1182], [1168, 1178], [1088, 1262], [1170, 1373], [130, 1443], [1100, 1352], [1050, 1292], [1000, 1342], [940, 1346], [1025, 1260]],
  ]);
/** The Core name: a C of rings about (x, y), radius r, and "re" after it. */
const coreName = (x: number, y: number, r: number, ink: string): Draw => (g) => {
  const ring = (u: number, q: number, w: number, from = 0, to = 7) => { g.lineWidth = w * r; g.beginPath(); g.arc(x + u * r, y, q * r, from, to); g.stroke(); };
  const disc = (u: number, q: number) => { g.beginPath(); g.arc(x + u * r, y, q * r, 0, 7); g.fill(); };
  g.strokeStyle = g.fillStyle = ink;
  ring(0, 0.92, 0.16);
  disc(-0.12, 0.66);
  g.globalCompositeOperation = 'destination-out';
  disc(0.4, 0.5);
  g.globalCompositeOperation = 'source-over';
  ring(0.4, 0.48, 0.14, -2.3, 2.3);
  disc(0.36, 0.27);
  g.lineWidth = 0.15 * r;
  g.beginPath();
  g.moveTo(x + 1.2 * r, y + 0.55 * r);
  g.lineTo(x + 1.2 * r, y);
  g.arc(x + 1.52 * r, y, 0.32 * r, Math.PI, Math.PI * 1.6);
  g.moveTo(x + 1.82 * r, y + 0.1 * r);
  g.lineTo(x + 2.58 * r, y + 0.1 * r);
  g.arc(x + 2.18 * r, y + 0.1 * r, 0.42 * r, 0, Math.PI * 0.35 - Math.PI * 2, true);
  g.stroke();
};
/**
 * Shapes pressed into the sheet: every edge is a lit or a shaded line, by which way it faces with the light above.
 * Outlines run clockwise; `sunk` ones are pressed in instead of out. Lines left open are drawn as they are.
 */
const pressed = (shapes: Pt[][], sunk = false, w = 0.7): Draw => (g) => {
  g.lineCap = 'round';
  // A faint light rim all round, so a rib shows on black steel too.
  for (const s of shapes) line(g, 'rgba(255,255,255,0.1)', w * 1.6, [...s, s[0]!]);
  for (const s of shapes)
    s.forEach(([x0, y0], i) => {
      const [x1, y1] = s[(i + 1) % s.length]!;
      const up = ((x1 - x0) - (y1 - y0) * 0.35) / (Math.hypot(x1 - x0, y1 - y0) || 1);
      const lit = (sunk ? -up : up) > 0;
      line(g, lit ? `rgba(255,255,255,${0.1 + 0.12 * Math.abs(up)})` : `rgba(0,0,0,${0.35 + 0.35 * Math.abs(up)})`, w, [[x0, y0], [x1, y1]]);
    });
  g.lineCap = 'butt';
};
/** Where the two halves of the casing meet on a long side: a dark line, with the tab that `at` places on it. */
const shellSeam = (y: number, len: number, tab?: [number, number], down = true): Draw => (g) => {
  const [t, q] = [4.5, down ? 1 : -1];
  const run: Pt[] = tab ? [[0, y], [tab[0], y], [tab[0] + 1.5, y + t * q], [tab[1] - 1.5, y + t * q], [tab[1], y], [len, y]] : [[0, y], [len, y]];
  line(g, 'rgba(255,255,255,0.2)', 0.4, run.map(([u, v]): Pt => [u, v + 0.65]));
  line(g, '#030304', 0.85, run);
};
/** The squared, leaning letters of MSI's MAG, MPG and MEG names. */
const STROKES: Record<string, Pt[][]> = {
  M: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.5, 0], [0.5, 0.75]]],
  // MEG's own M, with pointed peaks, and its E of three bars.
  '^': [[[0, 1], [0.28, 0], [0.55, 0.65], [1, 0], [1, 1]]],
  '=': [[[0, 0], [1, 0]], [[0, 0.5], [0.9, 0.5]], [[0, 1], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 0], [1, 1]]],
  A: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.3, 0.6], [1, 0.6]]],
  P: [[[0, 1], [0, 0], [1, 0], [1, 0.58], [0, 0.58]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.9, 0.5]]],
  G: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0.55, 0.5]]],
  L: [[[0, 0], [0, 1], [1, 1]]],
  C: [[[1, 0], [0, 0], [0, 1], [1, 1]]],
  S: [[[1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1]]],
  R: [[[0, 1], [0, 0], [1, 0], [1, 0.55], [0, 0.55]], [[0.55, 0.55], [1, 1]]],
  I: [[[0.5, 0], [0.5, 1]]],
  '0': [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0], [1, 0]]],
  '1': [[[0.2, 0], [0.6, 0], [0.6, 1]]],
  '3': [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0.15, 0.5], [1, 0.5]]],
  '5': [[[1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1]]],
  '6': [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0, 0.5]]],
  '7': [[[0, 0], [1, 0], [1, 1]]],
  '8': [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [1, 0.5]]],
};
/** MAG as MSI draws it, traced from a sticker: in tenths across a 77 x 19 box, the A's point standing above it. */
const MAG: Pt[][] = [
  [[0, 18.9], [9.8, 0], [27, 0], [29.6, 3.6], [21.6, 18.9], [16.4, 18.9], [24.2, 4.2], [20.6, 4.2], [16.8, 11.6], [12.2, 11.6], [16, 4.2], [12.6, 4.2], [4.8, 18.9]],
  [[24.6, 18.9], [34.8, 0.4], [37.8, 4], [29.8, 18.9]],
  [[38, -2.4], [42.8, -2.4], [54.2, 18.9], [48.8, 18.9], [46.2, 13.8], [36, 13.8], [38.4, 9.4], [43.8, 9.4]],
  [[51.6, 0], [68.4, 0], [70.4, 3.8], [55.6, 3.8], [54.8, 5.2], [60.8, 14.4], [70.8, 14.4], [71.4, 13.4], [70, 11.4], [62.6, 11.4], [60.2, 7.2], [73.2, 7.2], [77.2, 14.4], [75, 18.9], [57.8, 18.9], [49.2, 3.8]],
];
/** The P of MPG, to stand between the M and the G of MAG. */
const MPG: Pt[][] = [
  MAG[0]!,
  [[27.6, 18.9], [37.4, 0], [53.6, 0], [56, 3.6], [51.2, 12.6], [35.9, 12.6], [38, 8.6], [47.9, 8.6], [50.3, 4.2], [40.4, 4.2], [38, 8.6], [35.9, 12.6], [32.6, 18.9]],
  MAG[3]!.map(([x, y]): Pt => [x + 6, y]),
];
/** `word` in those letters; MEG is written '^=G'. */
const msiName = (word: string, [a, b, c, d]: Rect, ink: string, lean = (d - b) * 0.25): Draw => (g) => {
  const drawn = word === 'MAG' ? MAG : word === 'MPG' ? MPG : null;
  const across = word === 'MAG' ? 77.2 : 83.2;
  if (drawn) return area(g, ink, ...drawn.map((l) => l.map(([x, y]): Pt => [a + (x / across) * (c - a), b + (y / 18.9) * (d - b)])));
  const h = d - b;
  const t = h * 0.2;
  /** Letter widths: an I is only its stroke, a space half a letter. */
  const wide = (ch: string) => (ch === 'I' ? 0.3 : ch === ' ' ? 0.35 : 1);
  const lw = (c - a - lean) / ([...word].reduce((q, ch) => q + wide(ch), 0) + (word.length - 1) * 0.28);
  let x0 = a + t / 2;
  g.strokeStyle = ink;
  g.lineWidth = t;
  g.lineJoin = 'bevel';
  for (const ch of word) {
    const q = Math.max(0, wide(ch) * lw - t);
    for (const r of STROKES[ch] ?? []) {
      g.beginPath();
      r.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, x0 + x * q + (1 - y) * lean, b + t / 2 + y * (h - t)));
      g.stroke();
    }
    x0 += (wide(ch) + 0.28) * lw;
  }
};
/** Seasonic's round badge: the two folded strokes on black, the name down the middle (`turn` as it is glued on). */
const seasonicBadge = (x: number, y: number, r: number, ring: boolean, turn = 0): Draw => (g) =>
  at(g, x, y, () => {
    g.fillStyle = '#0b0c0d';
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    // The mark fills the badge, with the name running across it.
    at(g, 0, 0, () => {
      seasonicS(0, 0, r * 1.12, '#c9ccd1')(g);
      block(g, '#0b0c0d', [-r * 0.72, -r * 0.13, r * 0.72, r * 0.17]);
      words(g, 'Seasonic', [-r * 0.6, -r * 0.09, r * 0.62, r * 0.12], WHITE, 'italic 700');
    }, Math.PI / 2);
    g.strokeStyle = ring ? WHITE : SILVER;
    g.lineWidth = ring ? 1 : 0.7;
    g.beginPath();
    g.arc(0, 0, r - 0.6, 0, 7);
    g.stroke();
  }, turn);
/** Cooler Master's six-sided badge: a rim, and the name on two lines whose letters grow to fill it. */
const coolerMaster = (x: number, y: number, w: number, h: number, ink: string, ground: string, turn = 0): Draw => (g) =>
  at(g, x, y, () => {
    const hex = (q: number): Pt[] => {
      const [a, b, c] = [w / 2 - q, h * 0.29 - q * 0.6, h / 2 - q * 1.05];
      return [[-a, -b], [-w * 0.05, -c], [w * 0.05, -c], [a, -b], [a, b], [w * 0.05, c], [-w * 0.05, c], [-a, b]];
    };
    area(g, ink, hex(0));
    area(g, ground, hex(w * 0.04));
    const reach = (u: number) => h * (0.4 - 0.36 * Math.abs(u / w));
    ['COOLER', 'MASTER'].forEach((word, row) => {
      const wide = [...word].map((ch) => (ch === 'M' ? 1.35 : ch === 'L' || ch === 'E' ? 0.85 : 1));
      const k = (w * 0.84) / wide.reduce((q, v) => q + v, 0);
      let u = -w * 0.42;
      [...word].forEach((ch, i) => {
        const to = u + wide[i]! * k;
        const r = reach((u + to) / 2);
        words(g, ch, row ? [u + w * 0.01, h * 0.025, to - w * 0.01, r] : [u + w * 0.01, -r, to - w * 0.01, -h * 0.025], ink, '800');
        u = to;
      });
    });
  }, turn);
/** Thermaltake's folded T's, traced from its label. */
const ttMark = (x: number, y: number, w: number, ink: string): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 464, w / 464);
    g.translate(-268, -236);
    for (const u of [0, 186]) {
      area(g, ink, [[36 + u, 118], [128 + u, 118], [222 + u, 186], [224 + u, 354], [131 + u, 354], [128 + u, 188], [36 + u, 188]]);
      area(g, 'rgba(0,0,0,0.35)', [[126 + u, 130], [126 + u, 188], [82 + u, 188]]);
    }
    area(g, ink, [[408, 118], [500, 118], [500, 186], [408, 186]]);
  });
const ttGear = (x: number, y: number, r: number, ink: string): Draw => (g) =>
  at(g, x, y, () => {
    g.strokeStyle = ink;
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.arc(0, 0, r * 0.72, 0, 7);
    g.stroke();
    for (let i = 0; i < 10; i++) at(g, 0, 0, () => area(g, ink, [[r * 0.7, -r * 0.16], [r, r * 0.16], [r * 0.7, r * 0.16]]), (i / 10) * Math.PI * 2);
    words(g, 'Tt', [-r * 0.38, -r * 0.34, r * 0.38, r * 0.34], ink, '800');
  });
const eighty = (r: Rect, metal = '#d9a441'): Draw => (g) => badge80(g, r, metal, metal === '#b8763a' || metal === '#c98a3f' ? 'BRONZE' : metal === '#c9cdd3' ? 'PLATINUM' : 'GOLD');
const corsairName = ([a, b, c, d]: Rect, ink = WHITE): Draw => (g) => {
  const w = c - a;
  const y = (b + d) / 2;
  at(g, a + w * 0.125, y, corsair(w * 0.25, ink));
  // The name is a tenth as tall as the whole is wide: open, evenly spaced letters, drawn as strokes.
  const h = w * 0.092;
  corsairWord([a + w * 0.29, y - h / 2 + w * 0.005, c, y + h / 2 + w * 0.005], ink)(g);
};
/** Corsair's name alone, in its own open letters. */
const corsairWord = ([x0, y0, x1, y1]: Rect, ink = WHITE): Draw => (g) => {
  const h = y1 - y0;
  const k = (x1 - x0) / 7.36;
  const r = h / 2;
  g.save();
  g.translate(x0, y0 + r);
  g.scale(k / h, 1);
  g.strokeStyle = ink;
  g.lineWidth = h * 0.155;
  g.lineJoin = 'round';
  const q = r * 0.92;
  const letter = (x: number, draw: () => void) => { g.save(); g.translate(x * h, 0); g.beginPath(); draw(); g.stroke(); g.restore(); };
  const bowl = () => { g.moveTo(0, q); g.lineTo(0, -q); g.lineTo(h * 0.38, -q); g.arc(h * 0.38, -q + h * 0.29, h * 0.29, -Math.PI / 2, Math.PI / 2); g.lineTo(0, -q + h * 0.58); g.moveTo(h * 0.32, -q + h * 0.58); g.lineTo(h * 0.64, q); };
  letter(0.5, () => g.arc(0, 0, q, 0.8, Math.PI * 2 - 0.8));
  letter(1.62, () => g.arc(0, 0, q, 0, 7));
  letter(2.5, bowl);
  letter(3.72, () => { g.arc(0.02 * h, -q + h * 0.24, h * 0.24, -0.45, Math.PI / 2, true); g.arc(0.02 * h, q - h * 0.24, h * 0.24, -Math.PI / 2, Math.PI - 0.45); });
  letter(4.88, () => { g.moveTo(-h * 0.46, q); g.lineTo(0, -q); g.lineTo(h * 0.46, q); g.moveTo(-h * 0.3, h * 0.2); g.lineTo(h * 0.3, h * 0.2); });
  letter(5.82, () => { g.moveTo(0, q); g.lineTo(0, -q); });
  letter(6.3, bowl);
  g.restore();
};
const uprightWord = (s: string, x: number, y0: number, y1: number, h: number, ink: string, dir: 1 | -1 = 1, style = '700', family?: string): Draw => (g) =>
  at(g, x, (y0 + y1) / 2, () => words(g, s, [-(y1 - y0) / 2, -h / 2, (y1 - y0) / 2, h / 2], ink, style, family), (dir * Math.PI) / 2);
/** Bracket lines round a group of sockets with its name in the middle. */
const group = (s: string, x0: number, x1: number, y: number, leg: number, ink = WHITE, h = 1.9): Draw => (g) => {
  const gap = s.length * h * 0.43 + 2;
  const m = (x0 + x1) / 2;
  if (x1 - x0 > gap * 2) line(g, ink, 0.3, [[x0, y + leg], [x0, y], [m - gap, y]], [[m + gap, y], [x1, y], [x1, y + leg]]);
  label(g, s, m, y, h, ink);
};
const RAILS = ['+3.3V', '+5V', '+12V', '-12V', '+5VSB'];
/**
 * The specification label. The headings, rails and total are what every unit's label says; figures are printed only where
 * the real label was read (`r`), and are grey bars otherwise, like the small print.
 */
const spec = ([a, b, c, d]: Rect, name: string, w: number, paper: string, ink: string, metal?: string, r?: Ratings): Draw => (g) => {
  block(g, paper, [a, b, c, d], 1);
  words(g, name, [a + 4, b + 4, a + 4 + Math.min(name.length * 3.4, (c - a) * 0.45), b + 8.5], ink, '700');
  words(g, `${w}W`, [c - 24, b + 3.5, c - 5, b + 9], ink, '800');
  const y = b + 14;
  const [x0, x1] = [a + 4, a + (c - a) * 0.6];
  const head = (x1 - x0) * 0.27;
  const col = (x1 - x0 - head) / 5;
  const faint = (g: Ctx, x: number, v: number, l: number) => {
    g.save();
    g.globalAlpha = 0.45;
    block(g, ink, [x - l / 2, v - 0.55, x + l / 2, v + 0.55], 0.3);
    g.restore();
  };
  const cell = (s: string, x: number, v: number, h = 1.5) => label(g, s, x, v, h, ink, '700');
  for (let i = 0; i < 5; i++) line(g, ink, 0.2, [[x0, y + i * 4], [x1, y + i * 4]]);
  line(g, ink, 0.2, [[x0, y], [x0, y + 16]], [[x1, y], [x1, y + 16]], [[x0 + head, y], [x0 + head, y + 16]]);
  for (let i = 1; i < 5; i++) line(g, ink, 0.2, [[x0 + head + i * col, y + 4], [x0 + head + i * col, y + 12]]);
  ['AC INPUT', 'DC OUTPUT', 'MAX. CURRENT', 'TOTAL POWER'].forEach((s, i) => cell(s, x0 + head / 2, y + 2 + i * 4, Math.min(1.5, head / 13)));
  if (r) cell(r.ac, (x0 + head + x1) / 2, y + 2);
  else faint(g, (x0 + head + x1) / 2, y + 2, col * 3);
  RAILS.forEach((s, i) => {
    const x = x0 + head + (i + 0.5) * col;
    cell(s, x, y + 6, Math.min(1.5, col / 4.4));
    if (r) cell(r.amps[i]!, x, y + 10, Math.min(1.5, col / 4.4));
    else faint(g, x, y + 10, col * 0.45);
  });
  cell(`${w}W`, (x0 + head + x1) / 2, y + 14, 1.8);
  // Small print, a row of approval marks and the serial number's bar code.
  const right = x1 + 3;
  small(g, ink, right, y + 0.4, c - 5 - right, 7, 2.3, 1.1);
  const foot = y + 19;
  if (d - foot > 7) {
    marks(g, ink, foot + 2.3, 4.4, ['CE', x0 + 1.8], ['FC', x0 + 9], ['UKCA', x0 + 15.2], ['EAC', x0 + 21], ['RCM', x0 + 27], ['BIN', x0 + 33.4]);
    const bar: Rect = [x0 + 40, foot, Math.min(x0 + 72, c - (metal ? 20 : 5)), foot + 5];
    if (bar[2] - bar[0] > 12) {
      block(g, '#eceded', bar, 0.3);
      for (let x = bar[0] + 1.2, i = 0; x < bar[2] - 1.4; x += 0.75 + ((i * 7) % 3) * 0.2, i++) block(g, '#17181a', [x, foot + 0.7, x + 0.2 + ((i * 5) % 3) * 0.12, foot + 4.3]);
    }
  }
  if (d - foot > 24) small(g, ink, x0, foot + 9, (c - a) * 0.55, Math.floor((d - foot - 12) / 3), 3, 1.4);
  if (metal) eighty([c - 16, d - 15, c - 5, d - 3], metal)(g);
};

// ----- hole layouts -----

/** The AC end's holes everywhere but round the socket, switch and anything else in `clear`. */
const but = (inside: (x: number, y: number) => boolean, ...clear: Rect[]) => {
  const no = inRects(...clear);
  return (x: number, y: number) => inside(x, y) && !no(x, y);
};
/** Slanted slots with level ends, in staggered lengths: MSI's MPG (falling) and MEG (rising). */
const slashes = (r: Rect, dir: 1 | -1, step: number, wide: number, keep: (x: number, y: number) => boolean): Draw => (g) => {
  g.save();
  g.beginPath();
  g.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
  g.clip();
  const lens = [30, 14, 42, 22, 10, 36];
  const [w, h] = [r[2] - r[0], r[3] - r[1]];
  let n = 0;
  for (let i = -Math.ceil(h / step); i * step < w; i++) {
    let y = r[1] - ((i * 13 + 90) % 24);
    while (y < r[3]) {
      const l = lens[n++ % lens.length]!;
      const [y0, y1] = [Math.max(y, r[1]), Math.min(y + l, r[3])];
      const x = (v: number) => (dir > 0 ? r[0] + i * step + (v - r[1]) : r[2] - i * step - (v - r[1]));
      if (y1 - y0 > 3 && keep((x(y0) + x(y1)) / 2, (y0 + y1) / 2)) area(g, '#000', [[x(y0), y0], [x(y0) + dir * wide, y0], [x(y1) + dir * wide, y1], [x(y1), y1]]);
      y += l + 5;
    }
  }
  g.restore();
};
/** Round-ended slots `l` x `t` standing at `deg`, on a square grid `p` apart: MSI's BN. */
const slants = (p: number, l: number, t: number, deg: number) => ([w, h]: Pt, inside: (x: number, y: number) => boolean): Draw => (g) => {
  for (let y = p / 2; y < h; y += p) for (let x = p / 2; x < w; x += p) if (inside(x, y)) at(g, x, y, () => block(g, '#000', [-l / 2, -t / 2, l / 2, t / 2], t * 0.42), (-deg * Math.PI) / 180);
};
/** `rows` of triangles in `r`, up and down in turn along a row and down one: `p` from one to the next that points the same way. */
const triangleRow = ([a, b, c, e]: Rect, rows: number, p: number, w: number, h: number): Draw => (g) => {
  const q = (e - b) / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; (i + 1) * (p / 2) <= c - a; i++) {
    const [x, y, up] = [a + (i + 0.5) * (p / 2), b + (j + 0.5) * q, (i + j) % 2 ? 1 : -1];
    area(g, '#000', [[x - w / 2, y + (up * h) / 2], [x, y - (up * h) / 2], [x + w / 2, y + (up * h) / 2]]);
  }
};
/** Four times round a middle point, a quarter turn each: Seasonic's pinwheel grilles. */
const pinwheel = (u: number, v: number, d: Draw): Draw => (g) => {
  for (let i = 0; i < 4; i++)
    at(g, u, v, () => {
      g.translate(-u, -v);
      d(g);
    }, (i * Math.PI) / 2);
};
const opening = (pts: Pt[]): Draw => (g) => area(g, '#000', pts);
const circle = (u: number, v: number, r: number): Draw => (g) => {
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(u, v, r, 0, 7);
  g.fill();
};
const cornerScrews = (...p: Pt[]) => (k: PsuKit, f: Frame) => p.forEach(([u, v]) => k.screwHead(f, u, v));
/** The outline of a soft knob with six shallow lobes, `size` mm to the top of one. */
const softKnob = (u: number, v: number, size: number): Pt[] => Array.from({ length: 48 }, (_, i): Pt => {
  const t = (i / 48) * Math.PI * 2;
  const at = size * (0.955 + 0.045 * Math.cos(6 * t));
  return [u + at * Math.cos(t), v + at * Math.sin(t)];
});
/** The smaller screws near the edges that hold the casing shut. */
const shellScrews = (...p: Pt[]) => (k: PsuKit, f: Frame) => p.forEach(([u, v]) => k.screwHead(f, u, v, 2));
/** A raised lip along the fan edge with its screws, as where the two halves of the casing overlap. */
const lip = (x0: number, x1: number, y: number, up: boolean, h = 86, screws: number[] = []) => (k: PsuKit, f: Frame) => {
  const shape = (q: number): Pt[] => {
    const [a, b, t, s] = [x0 - q, x1 + q, y + q, Math.min(y / 2, 5)];
    return up ? [[a, 1], [b, 1], [b, t - s], [b - s, t], [a + s, t], [a, t - s]] : [[a + s, h - t], [b - s, h - t], [b, h - t + s], [b, h - 1], [a, h - 1], [a, h - t + s]];
  };
  // The seam round it reads as a dark line.
  k.plate(f, shape(0.45), 0, 0.06, k.p.well);
  k.plate(f, shape(0), 0, 0.5, k.p.steel);
  for (const u of screws) k.screwHead(f, u, up ? y / 2 + 1 : h - y / 2 - 1, 2.2);
};
/** Cooler Master's grille of eight-sided wire rings on four arms. */
const wireOct = (u: number, v: number, r0: number, r1: number, n: number, reach: number) => (k: PsuKit, f: Frame) => {
  const m = k.paint('#2a2b2e', { roughness: 0.28, metalness: 0.7 });
  for (let i = 0; i < n; i++) {
    const r = r0 + ((r1 - r0) * i) / (n - 1);
    k.loop(f, cutRect([u - r, v - r, u + r, v + r], r * 0.58), 1.5, 0.3, m);
  }
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as Pt[]) {
    // The clip that holds the wire's end.
    k.box(f, [u + x * (reach - 5) - 4.5, v + y * (reach - 5) - 4.5, u + x * (reach - 5) + 4.5, v + y * (reach - 5) + 4.5], -1.4, -0.9, k.p.plastic);
    k.wire(f, [u + x * r0 * 0.7, v + y * r0 * 0.7], [u + x * reach, v + y * reach], 1.6, -0.6, m);
    k.screwHead(f, u + x * reach, v + y * reach, 4);
  }
};
const badge = (u: number, v: number, r: number, colour: string) => (k: PsuKit, f: Frame) => k.disc(f, u, v, r, -0.5, 0.9, k.paint(colour, { roughness: 0.35 }));

const six = (y: [number, number], tab: 't' | 'b', ...s: [number, number, number][]): Row => ({ at: y, tab, s });
const V12 = 12.6;

// ----- the designs -----

/** On the fan sides the foot points at the mains end: up the picture, to the left of it, or to the right. */
const Y_UP = ys(10.65, 12.3, 3.4, -1, 0.475);
const Y_LEFT = turned(ys(10.65, 12.3, 3.4, -1, 0.475));
const Y_RIGHT = turned(ys(11, 12.7, 3.4, 1, 0.475));
/** The mains ends' own, closer set. */
const Y_AC = ys(6.15, 6.95, 2.1, 1, 0.41);
const Y_AC_UP = ys(6.15, 6.95, 2.1, -1, 0.41);
const TYPE4 = 'DESIGNED FOR USE WITH GENUINE CORSAIR TYPE 4 CABLE SETS ONLY';
type ByWatts = Record<number, Ratings>;
const RME_RATED: ByWatts = { 650: rated('100 - 240V a.c. • 10 - 5A • 47 - 63Hz', '20 20 54.2 - 3', '110 650 - 15'), 750: rated('100 - 240V a.c. • 10 - 5A • 47 - 63Hz', '20 20 62.5 - 3', '110 750 - 15'), 1000: rated('100 - 240V a.c. • 12 - 6A • 47 - 63Hz', '20 20 83.3 - 3', '150 1000 - 15') };
const RMX_RATED: ByWatts = { 750: rated('100 - 240V a.c. • 10 - 5A • 47 - 63Hz', '20 20 62.5 - 3', '150 750 - 15'), 850: rated('100 - 240V a.c. • 10 - 5A • 47 - 63Hz', '20 20 70.8 - 3', '150 849.6 - 15'), 1000: rated('100 - 240V a.c. • 12 - 6A • 47 - 63Hz', '20 20 83.3 - 3', '150 1000 - 15') };
const SF_RATED: ByWatts = { 750: rated('100V a.c. - 240V a.c. • 10A - 5A', '20 20 62.5 - 3', '130 750 - 15'), 850: rated('100V a.c. - 240V a.c. • 10A - 5A • 47Hz - 63Hz', '20 20 70.8 - 3', '130 850 - 15'), 1000: rated('100V a.c. - 240V a.c. • 12A - 6A • 47Hz - 63Hz', '20 20 83.3 - 3', '130 1000 - 15') };
const rme = (w: number): PsuSpec => ({
  cut: 5,
  fan: {
    ac: 'right', at: [66, 75, 58, 9],
    holes: (s) => Y_RIGHT(s, (x, y) => inRound(70, 75, 66)(x, y) && x > 8 && x < 132 && y > 18 && y < 134 && !(x > 98 && Math.abs(y - 75) < 7)),
    ink: (g) => {
      corsairWord([101, 73.4, 130.5, 76.8])(g);
      for (const y of [1, -1]) { const v = (q: number) => 75 - y * (75 - q); pressed([[[32, v(13.6)], [36, v(10.4)], [104, v(10.4)], [108, v(13.6)], [132, v(13.6)], [132, v(13.2)], [108.4, v(13.2)], [104.2, v(9.6)], [35.8, v(9.6)], [31.6, v(13.2)], [8, v(13.2)], [8, v(13.6)]]], false, 0.5)(g); }
    },
    more: cornerScrews([17, 22], [123, 22], [17, 128], [123, 128]),
  },
  ac: {
    fan: 'fan-up', socket: [112, 31, 144, 55], sw: [95, 32, 110, 53], oFirst: true,
    holes: (s) => Y_AC_UP(s, inRects([5, 9, 146, 27], [5, 27, 84, 82])),
    ink: all(uprightWord(`// RM${w}e`, 102, 60, 79, 2.8, WHITE, 1, '500'), (g) => at(g, 127.2, 68, corsair(17, WHITE), Math.PI)),
  },
  cables: { more: lip(19, 131, 4, false), screws: [[14.5, 52], [135.5, 52]],
    fan: 'fan-down',
    rows: [six([17, 27], 't', [10, 13, 36], [18, 37, 76], [V12, 108, 128]), six([36, 47], 'b', [6, 23, 38], [6, 38, 53], [8, 71, 90], [8, 90, 109], [8, 109, 128])],
    ink: (g) => {
      group('MOTHERBOARD', 10, 80, 9, 23)(g);
      line(g, WHITE, 0.3, [[10, 32], [131, 32], [131, 9]], [[20, 32], [20, 55], [28, 55]], [[50, 55], [62, 55], [62, 32]], [[62, 55], [88, 55]], [[110, 55], [131, 55], [131, 32]], [[105, 32], [105, 9], [109, 9]]);
      label(g, '12V-2x6', 118, 9, 1.9, WHITE);
      label(g, 'SATA / PATA', 39, 55, 1.9, WHITE);
      label(g, 'CPU / PCIe', 99, 55, 1.9, WHITE);
      words(g, TYPE4, [17, 77, 133, 79], WHITE, '500');
    },
  },
  near: {
    fan: 'fan-down',
    ink: (g) => {
      block(g, '#0a0a0b', [0, 22, 140, 64]);
      corsairName([7, 38, 50, 48])(g);
      words(g, `RM${w}e`, [83, 36, 134, 51], WHITE, '600', COND);
    },
  },
  far: { fan: 'fan-down', ink: corsairWide([0, 22, 140, 64], `RM${w}e`, w, corsairName, RME_RATED[w]) },
});

const rmx = (w: number): PsuSpec => ({
  cut: 5,
  fan: {
    ac: 'left', at: [80, 75, 67, 7, '#8f8c86', 21],
    holes: (s) => Y_LEFT(s, but(inCut([9, 6, 151, 144], 16), [8, 68, 35, 82])),
    ink: (g) => {
      at(g, 22, 75, (c) => corsairWord([-11.5, -1.4, 11.5, 1.4])(c), Math.PI);
      at(g, 143, 138, (c) => { block(c, '#0d0d0e', [-5.5, -5.5, 5.5, 5.5], 5.5); outline(c, WHITE, 0.4, [-4.7, -4.7, 4.7, 4.7], 4.7); area(c, WHITE, [[0.6, -2.6], [-1.6, 0.5], [-0.1, 0.5], [-0.6, 2.6], [1.6, -0.5], [0.1, -0.5]]); });
    },
    more: cornerScrews([17, 12], [143, 12], [17, 138]),
  },
  ac: {
    fan: 'fan-up', socket: [116, 29, 139, 58], flip: true, ears: 'v', sw: [95, 30, 112, 42],
    holes: (s) => Y_AC(s, but(inRects([5, 9, 146, 27], [5, 27, 91, 81], [91, 71, 146, 81]), [112, 16, 143, 72])),
    more: (k, f) => { for (const [size, d0, d1] of [[8.4, 0, 1.1], [7.5, 1.1, 1.45]] as const) k.plate(f, softKnob(104, 61, size), d0, d1, k.p.plastic); },
  },
  cables: { more: lip(18, 132, 5, false), screws: [[20, 52], [126, 52]],
    fan: 'fan-down',
    rows: [
      six([18, 28], 't', [18, 6, 45], [10, 46, 69], [V12, 71, 90]),
      { at: [92.5, 103.5], tab: 'r', upright: 1, s: [[8, 12, 31]] }, { at: [110.5, 121.5], tab: 'r', upright: 1, s: [[8, 12, 31], [8, 34, 53]] }, { at: [129.5, 140.5], tab: 'r', upright: 1, s: [[8, 12, 31], [8, 34, 53]] },
      six([37, 47], 'b', [6, 4, 19], [6, 19, 34], [6, 34, 49]),
    ],
    ink: (g) => {
      group('MOTHERBOARD', 4, 70, 9, 20)(g);
      line(g, WHITE, 0.3, [[4, 29], [92, 29], [92, 56], [147, 56], [147, 9], [131, 9]], [[70, 9], [70, 29]], [[92, 29], [92, 9], [110, 9]], [[2, 35], [49, 35], [49, 57], [36, 57]], [[2, 35], [2, 57], [14, 57]]);
      label(g, '12V-2x6', 81, 9, 1.9, WHITE);
      label(g, 'CPU / PCIe', 120.5, 9, 1.9, WHITE);
      label(g, 'SATA / PATA', 25, 57, 1.9, WHITE);
      words(g, TYPE4, [44, 76.4, 106, 77.6], WHITE, '500');
    },
  },
  far: {
    fan: 'fan-up',
    ink: (g) => {
      line(g, '#2c2e32', 0.6, [[0, 21], [160, 21]], [[0, 62], [160, 62]]);
      corsairName([11, 35, 57, 46])(g);
      words(g, `RM${w}x`, [88, 33, 150, 49], WHITE, '600', COND);
    },
  },
  // Glued on upside down as seen with the mains end at the top.
  top: acUp(150, (g) => at(g, 126.7, 96, corsairSquare([0, 0, 102.3, 81], `RM${w}x`, w, corsairName, RMX_RATED[w]), Math.PI)),
});

const sf = (w: number): PsuSpec => {
  const big = w > 800;
  const bits: Draw = (g) => {
    // Small triangles pressed in above and below the fan, some left out.
    const marks: Pt[][] = [];
    for (let i = 0; i < 17; i++) for (let j = 0; j < 3; j++) for (const low of [0, 1]) {
      if ((i * 7 + j * 5 + low * 3 + ((i * j) % 4)) % 5 > 2) continue;
      const [x, y, q] = [9 + i * 5, 6 + j * 4.4 + (i % 2) * 2.2 + low * 102, (i + j) % 2 ? 1 : -1];
      marks.push([[x - q * 1.6, y - 2], [x + q * 1.9, y], [x - q * 1.6, y + 2]]);
    }
    pressed(marks, false, 0.4)(g);
  };
  const poly = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i): Pt => [51 + 42.5 * Math.cos(((i + 0.5) * Math.PI) / 6), 62 + 42.5 * Math.sin(((i + 0.5) * Math.PI) / 6)]);
  return {
    fan: {
      ac: 'left', at: [51, 62, 45, 7, '#a9a69f', 16],
      holes: () => (g) => {
        opening(poly)(g);
        g.save();
        g.beginPath();
        poly.forEach(([x, y]) => g.lineTo(x, y));
        g.clip();
        for (let i = -9; i <= 9; i++) for (const a of [0, Math.PI / 3, -Math.PI / 3]) at(g, 51, 62, () => line(g, '#fff', 1.5, [[-60, i * 9.6], [60, i * 9.6]]), a);
        at(g, 51, 62, () => area(g, '#fff', [0, 1, 2, 3, 4, 5].map((i): Pt => [14.5 * Math.cos((i * Math.PI) / 3), 14.5 * Math.sin((i * Math.PI) / 3)])));
        g.restore();
      },
      ink: all(bits, (g) => at(g, 51, 62, corsair(11, WHITE))),
      more: cornerScrews([9, 20], [91, 20], [9, 104], [91, 104]),
    },
    ac: {
      fan: 'fan-up', socket: [11, 18, 42, 42], sw: [12, 43, 33, 57],
      holes: (s) => hexes(3.4, 0.85)(s, inRects([48, 12, 119, 61], [6, 12, 119, 16])),
      ink: all(uprightWord(`// SF${w}`, 37.5, 44, 59, 2.4, WHITE, 1, '500'), (g) => at(g, 46, 52, corsair(9, WHITE), Math.PI)),
      more: (k, f) => { lip(14, 111, 9, true, 64, [24, 100])(k, f); shellScrews([6.5, 24], [46, 24])(k, f); },
    },
    cables: { screws: [[5, 5], [120, 5], [12.5, 41], [119, 41]],
      fan: 'fan-down',
      rows: [
        six([7, 16], 'b', ...(big ? ([[8, 60, 79]] as [number, number, number][]) : []), [8, 83, 102]),
        six([21, 31], 'b', [6, 17, 31], [8, 38, 57], [8, 61, 80], [8, 83, 102]),
        six([35, 46], 'b', [6, 17, 31], [6, 32, 46], [18, 47, 79], [10, 80, 102]),
      ],
      ink: (g) => {
        line(g, WHITE, 0.3, big ? [[36, 34], [36, 20], [57, 20], [57, 5], [70, 5]] : [[36, 34], [36, 20], [81, 20], [81, 5], [84, 5]], [[big ? 92 : 101, 5], [104, 5], [104, 49], [87, 49]], [[36, 34], [104, 34]], [[46, 34], [46, 49], [67.5, 49]], [[15, 20], [15, 49], [46, 49]]);
        label(g, 'PCIe / CPU', big ? 81 : 92.5, 5, 1.6, WHITE);
        label(g, 'SATA / PATA', 24, 18.5, 1.6, WHITE);
        label(g, 'MOTHERBOARD', 77.5, 49, 1.6, WHITE);
        words(g, TYPE4.replace('4', '5'), [26, 51.5, 98, 53], WHITE, '500');
      },
      more: lip(6, 119, 8, false, 64, [36, 107]),
    },
    near: { fan: 'fan-down', ink: (g) => { corsairName([7, 32, 42, 40])(g); words(g, `SF${w}`, [58, 30, 94, 43], WHITE, '600', COND); } },
    far: { fan: 'fan-down', ink: corsairSmall([3, 8, 97, 54.3], `SF${w}`, w, corsairName, SF_RATED[w]) },
    top: (g) => {
      // Rows of small triangles pressed into the whole side, with Corsair's sails in the middle.
      const tris: Pt[][] = [];
      for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) {
        const [x, y] = [8 + i * 7.8, 9 + j * 8.2 + (i % 2) * 4.1];
        if (y > 118 || (Math.abs(x - 50) < 9 && Math.abs(y - 62) < 9) || (i * 5 + j * 3) % 11 === 0) continue;
        tris.push([[x - 1.7, y - 2.4], [x + 2.6, y], [x - 1.7, y + 2.4]]);
      }
      pressed(tris, false, 0.45)(g);
      at(g, 50, 62.4, corsair(13, 'rgba(255,255,255,0.16)'), Math.PI / 2);
      at(g, 50, 62, corsair(13, '#0f1012'), Math.PI / 2);
    },
  };
};

const cx: PsuSpec = {
  fan: {
    ac: 'right', at: [62, 75, 58, 7],
    holes: () => (g) => {
      g.strokeStyle = '#000';
      for (let i = 0; i < 6; i++) {
        g.lineWidth = 4.4;
        g.beginPath();
        g.arc(62, 75, 18.5 + i * 7, 0, 7);
        g.stroke();
      }
      for (const a of [1, 3, 5, 7]) for (const [r, s] of [[61.5, 0.26]] as Pt[]) { g.beginPath(); g.arc(62, 75, r, (a * Math.PI) / 4 - s, (a * Math.PI) / 4 + s); g.stroke(); }
      line(g, '#fff', 5, [[24, 37], [100, 113]], [[24, 113], [100, 37]]);
      for (const [x, y] of [[-3, -3], [3, -3], [-3, 3], [3, 3]] as Pt[]) circle(62 + x, 75 + y, 1.3)(g);
    },
    more: cornerScrews([10, 21], [115, 21], [10, 126], [115, 126]),
  },
  ac: {
    fan: 'fan-up', socket: [110.7, 30.8, 141.9, 55], sw: [94.2, 32.5, 109, 53.3], oFirst: true,
    holes: (s) => hexes(4.63, 0.7)(s, inRects([8, 28.5, 90, 80.5])),
    ink: (g) => {
      // The folded flap along the fan's edge, then a shallow panel with the sails pressed into it.
      for (const [ink, by] of [['#08090a', -0.3], ['#5a5d63', 0.3]] as [string, number][]) {
        line(g, ink, 0.5, [[20, 0], [24.4, 6.2 + by], [125.6, 6.2 + by], [130, 0]]);
        outline(g, ink, 0.45, [25, 9.4 + by, 125, 26.3 + by], 1.6);
      }
      at(g, 75.3, 18.3, corsair(11.8, '#4f5258'));
      at(g, 75, 18, corsair(11.8, '#1d1e21'));
    },
  },
  cables: { fan: 'fan-up', hole: [18, 44], more: lip(18, 128, 6, true) },
  near: { fan: 'fan-up', ink: (g) => { block(g, '#0a0a0b', [0.6, 21, 124.4, 63], 1.8); for (const x of [4.4, 119]) block(g, '#050506', [x, 6, x + 2.2, 13.5], 0.7); corsairName([8, 37.5, 44, 46.5])(g); words(g, 'CX650', [80, 36, 116, 49], WHITE, '600', COND); shellSeam(76.5, 125, [49, 76])(g); } },
  far: { fan: 'fan-up', ink: spec([4, 14, 121, 72], 'CX650', 650, '#101112', '#c6c8cb', '#b8763a') },
};

/** The MAG GL sticker: a grey angular frame round the dragon and the name, its corners full of thin slanted lines. */
const glSticker = (w: number): Side => ({
  fan: 'fan-up',
  ink: (g) => {
    const [grey, dark] = ['#8f9297', '#232428'];
    block(g, dark, [7, 6, 133, 72]);
    area(g, grey, [[7, 6.2], [102, 6.2], [108.5, 13], [90, 13], [86, 9.6], [26, 9.6], [24.4, 11.2], [7, 11.2]], [[102.8, 6.2], [133, 6.2], [133, 36]], [[7, 64], [24.4, 64], [26.4, 66], [113, 66], [115, 64.2], [133, 64.2], [133, 72], [7, 72]]);
    line(g, grey, 0.4, [[7, 12.6], [25, 12.6], [27, 10.7], [85.4, 10.7], [89.2, 14.4], [109.6, 14.4]], [[7, 62.6], [27, 62.6], [28.4, 64.2], [111, 64.2], [112.6, 62.6], [133, 62.6]]);
    for (const [x, y, q] of [[10.5, 8.2, -1], [122, 70, 1]] as const) for (let i = 0; i < 3; i++) line(g, dark, 1.1, [[x + i * 3.6 - q * 0.9, y - 1.4], [x + i * 3.6 + q * 0.6, y], [x + i * 3.6 - q * 0.9, y + 1.4]]);
    // The corner: a dark band with light slants, dark slants above and below it.
    area(g, dark, [[111.8, 10.4], [133, 10.4], [133, 17.4], [118, 17.4]]);
    for (let i = 0; i < 7; i++) line(g, grey, i % 3 ? 0.3 : 0.8, [[112.6 + i * 2.4, 16.8 - Math.max(0, 3 - i * 1.6)], [Math.min(133, 118 + i * 2.6), 10.6]]);
    for (let i = 0; i < 8; i++) line(g, dark, i % 3 === 1 ? 0.9 : 0.3, [[118 + i * 1.65, 9.6], [120.4 + i * 1.65, 6.8]]);
    for (let i = 0; i < 5; i++) line(g, dark, i % 2 ? 0.9 : 0.3, [[119.4 + i * 1.9, 20.4 + i * 1.7], [121.4 + i * 1.9, 18.2 + i * 1.2]]);
    line(g, dark, 0.35, [[106, 7], [112, 9.8]], [[106.6, 9.4], [109.6, 7]], [[113, 9.6], [111, 6.8]], [[121, 24], [133, 18.6]], [[126, 28.4], [133, 28.4]], [[128, 28.4], [133, 33.4]]);
    // Two rows along the foot: short slants above, wide and narrow ones below.
    for (let i = 0; i < 23; i++) line(g, dark, i > 6 && i < 15 ? 0.3 : 0.9, [[42 + i * 2.75, 68.2], [43.8 + i * 2.75, 66.4]]);
    line(g, dark, 0.35, [[7, 68.8], [94, 68.8]], [[8, 64.8], [12, 68.2]], [[13, 68.2], [15.4, 64.8]], [[15.4, 68.2], [13.4, 64.8]]);
    area(g, dark, [[18, 65], [20.4, 65], [22.4, 68.2], [20, 68.2]]);
    for (let i = 0; i < 17; i++) {
      const [x, l] = [8 + i * 5, i % 2 ? 2.4 : 1];
      area(g, dark, [[x + 2.2, 69.2], [x + 2.2 + l, 69.2], [x + l, 71.8], [x, 71.8]]);
    }
    dragon(38, 40, 36, WHITE)(g);
    msiName('MAG', [67, 25, 88, 31], WHITE)(g);
    msiName(`A${w}GL`, [66.5, 35.5, 116, 44.5], WHITE, 0)(g);
    msiName('PCIE5', [66.5, 46.5, 104, 55.5], WHITE, 0)(g);
    shellSeam(77, 140, [58, 81])(g);
    for (const x of [4.6, 134.4]) block(g, '#050506', [x, 47.5, x + 1.6, 54], 0.7);
  },
});
const msiMark = (r: Rect): Draw => (g) => words(g, 'msi', r, WHITE, 'italic 900');
/** The line's name as on MSI's labels: MAG, MPG or MEG, then the model. */
const msiModel = (line: string, model: string) => (r: Rect): Draw => (g) => {
  const at1 = r[0] + (r[2] - r[0]) * 0.23;
  msiName(line, [r[0], r[1], at1, r[3]], WHITE)(g);
  msiName(model, [at1 + (r[2] - r[0]) * 0.035, r[1], r[2], r[3]], WHITE, 0)(g);
};
const agl = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [70.5, 75, 58, 7],
    holes: (s) => hexes(6, 0.95)(s, inCut([19, 24, 122, 126], 28)),
    ink: (g) => {
      pressed([cutRect([10, 16, 129, 134], 1.5), cutRect([18, 20.5, 124, 129.5], 15)], false, 0.8)(g);
      // The factory seal over a corner.
      outline(g, WHITE, 0.4, [5, 131.8, 13.4, 140.2], 4.2);
      words(g, 'msi', [6.8, 134.6, 11.6, 136.4], WHITE, 'italic 900');
    },
    more: (k, f) => { cornerScrews([17, 22], [123, 22], [17, 128], [123, 128])(k, f); for (const [u, v] of [[4, 10], [135.5, 15], [135.5, 135]] as const) k.screwHead(f, u, v, 2.2); badge(70.5, 75, 18.5, '#131416')(k, f); k.print('fan-badge', f, [140, 150], (g) => { outline(g, '#85888d', 0.8, [53, 57.5, 88, 92.5], 17.5); words(g, 'msi', [57, 70.5, 84, 80], WHITE, 'italic 900'); }, 1); },
  },
  ac: { fan: 'fan-up', socket: [105, 35, 136, 58], ears: 'h', sw: [79, 36, 93, 57], oFirst: true, holes: (s) => hexes(4, 0.95)(s, but(inRects([10, 7, 141, 81]), [76, 32, 148, 61])) },
  cables: { screws: [[9, 36], [141, 36]],
    fan: 'fan-up',
    rows: [six([42, 53], 't', [10, 9, 32], [8, 32, 51], [V12, 60, 79], [8, 83, 102], [6, 105, 120], [6, 123, 138]), six([60, 71], 'b', [18, 11, 51], [8, 61, 80], [8, 83, 102], [6, 105, 120], [6, 124, 138])],
    ink: (g) => {
      shield(15, 14, 16, WHITE)(g);
      for (const [s, x] of [['ATX 24P', 24], ['CPU & PCI-E', 45], ['12V2x6', 69.5], ['CPU & PCI-E', 94], ['SATA & MOLEX', 122]] as const) label(g, s, x, 34, 1.8, WHITE);
      for (const [s, x] of [['ATX 24P', 31], ['CPU & PCI-E', 81], ['SATA & MOLEX', 122]] as const) label(g, s, x, 80.5, 1.8, WHITE);
      line(g, WHITE, 0.3, [[13, 37], [13, 34], [16, 34]], [[56, 34], [58, 34], [58, 37]], [[11, 78], [11, 81], [14, 81]], [[48, 81], [51, 81], [51, 78]], [[61, 78], [61, 81], [64, 81]], [[99, 81], [102, 81], [102, 78]], [[136, 81], [139, 81], [139, 78]], [[139, 37], [139, 34], [136, 34]]);
    },
  },
  near: glSticker(w),
  far: glSticker(w),
  top: msiLabel([15, 76, 125.5, 140], w, msiMark, msiModel('MAG', `A${w}GL PCIE5`), w === 850 ? rated('100-240V~, 12A, 47-63Hz', '20.0 20.0 70.5 0.3 2.5', '110 846 3.6 12.5') : undefined),
});

const GOLD = '#b7a173';
const meg: PsuSpec = {
  steel: '#17181a',
  fan: {
    ac: 'bottom', at: [79, 80, 66, 9, undefined, 22],
    holes: () => all((g) => { g.save(); g.transform(0, 1, 1, 0, 0, 0); slashes([13, 7, 124, 143], -1, 14.4, 10.4, (x, y) => x + y > 78)(g); g.restore(); }, (g) => { block(g, '#fff', [4, 124, 146, 149]); block(g, '#000', [8, 126, 142, 147]); }),
    ink: (g) => {
      line(g, '#34363a', 0.5, [[4, 11], [146, 11], [146, 124]], [[4, 11], [4, 62], [56, 11]]);
      g.save();
      g.translate(26, 32);
      g.rotate(-Math.PI / 4);
      msiName('^=G', [-16, -4.5, 16, 4.5], GOLD)(g);
      g.restore();
    },
    more: (k, f) => { k.holed('strip', f, [150, 160], (g) => { area(g, '#000', flat([0, 0, 150, 124]), flat([0, 149, 150, 160]), flat([0, 124, 4, 149]), flat([146, 124, 150, 149])); triangleRow([8, 126.2, 142, 146.6], 4, 8.7, 5.3, 3.5)(g); }, 0.8, k.paint('#a8a28b', { metalness: 0.4, roughness: 0.5 })); cornerScrews([75, 3.6], [138, 27])(k, f); k.disc(f, 75, 154, 4, 0, 0.3, k.p.black); },
  },
  ac: { fan: 'fan-up', socket: [110, 29, 143, 56], sw: [94, 30, 109, 52], holes: (s) => splitDiamonds(7.5, 4.15, 6.2, 1.2)(s, (x, y) => inRects([6.5, 4, 143.5, 25], [6.5, 25, 88, 83], [88, 58, 108, 83])(x, y) && x + y > 20 && 150 - x + y > 20) },
  cables: { screws: [[6, 9], [111, 9]],
    fan: 'fan-up',
    rows: [
      six([17, 28], 't', [V12, 5, 25], [8, 30, 49], [8, 52, 71], [6, 73, 88], [6, 91, 106]),
      six([37, 48], 't', [8, 5, 24], [8, 30, 49], [8, 52, 71], [6, 73, 88], [6, 91, 106]),
      six([57, 68], 't', [8, 5, 24], [8, 30, 49], [8, 52, 71], [10, 74, 98], [18, 100, 141]),
    ],
    ink: (g) => {
      const ink = '#cbbb93';
      for (const [s, x, y] of [['+12VHPWR', 15, 9], ['PCI-E', 50, 9], ['SATA & MOLEX', 90, 9], ['PCI-E', 28, 77], ['CPU', 62, 77], ['ATX 24P', 108, 77]] as const) label(g, s, x, y, 2.2, ink);
      line(g, ink, 0.3, [[4, 30], [27, 30], [27, 9], [43, 9]], [[27, 30], [27, 53], [73, 53], [73, 9], [58, 9]], [[50, 53], [50, 30], [72, 30]], [[110, 30], [110, 54], [146, 54]], [[4, 73], [4, 77], [20, 77]], [[37, 77], [50, 77], [50, 53]], [[73, 77], [96, 77]], [[73, 53], [73, 77]], [[121, 77], [146, 77], [146, 73]]);
      line(g, ink, 1.3, [[126, 25], [136, 9], [146, 25], [131, 25], [136.5, 16], [140.5, 22]]);
      label(g, 'G.I.', 135, 31, 2.2, ink);
    },
    more: (k, f) => { k.box(f, [131, 37, 138, 47], 0, 0.9, k.p.plastic); k.box(f, [133, 39, 136, 45], 0.9, 1, k.p.pin); },
  },
  far: { fan: 'fan-up', ...msiPlate('#b7a173', 'MEG', [11, 6, 38, 73], 43, 107, 150, 1) },
  near: { fan: 'fan-down', ...msiPlate('#b7a173', 'MEG', [11, 13, 38, 80], 43, 107, 150, -1) },
  top: acUp(150, msiLabel([19.5, 85, 130.5, 149], 1300, msiMark, msiModel('^=G', 'AI1300P PCIE5'), undefined, '#c9cdd3', 'PLATINUM')),
};
/** MSI's MPG and MEG long side: a metal plate at the AC end with its name, a dark facet, then slanted ribs. */
function msiPlate(colour: string, name: string, [a, b, c, d]: Rect, x0: number, x1: number, end: number, slope: 1 | -1): Pick<Side, 'ink' | 'more'> {
  const y = (v: number) => (slope > 0 ? v : d + b - v);
  const n = 6;
  const run = x1 - x0;
  const rib = (i: number, at: number): Pt[] => {
    const u = x0 + 8 + (i * (end - x1)) / n + at;
    const far = Math.min(end, u + run);
    return [[u, y(b + 2)], [far, y(b + 2 + ((far - u) * (d - b - 4)) / run)]];
  };
  return {
    // The edges of the ribs, where they catch the light.
    ink: (g) => {
      for (let i = 0; i < n; i++) pressed([slope > 0 ? [...rib(i, 5), ...rib(i, 0).reverse()].reverse() : [...rib(i, 5), ...rib(i, 0).reverse()]])(g);
      shellSeam(slope > 0 ? 79.5 : 12.5, end + 10)(g);
    },
    more: (k, f) => {
      k.box(f, [a, b, c, d], 0, 0.8, k.paint(colour, { metalness: 0.6, roughness: 0.4 }));
      k.print(`plate-${name}`, f, [160, 86], (g) => {
        const ink = colour === GOLD ? '#6f5f3c' : '#4b4e53';
        const r: Rect = [-(d - b) / 2 + 10, -6, (d - b) / 2 - 10, 6];
        at(g, (a + c) / 2, (b + d) / 2, name === 'msi' ? (q) => words(q, name, r, ink, 'italic 900') : msiName(name === 'MEG' ? '^=G' : name, r, ink), -Math.PI / 2);
      }, 0.9);
      k.plate(f, [[x0, y(b + 2)], [x1, y(d - 2)], [x0 + 16, y(d - 2)], [x0, y(d - 16)]], 0, 0.5, k.paint('#1d1e21', { roughness: 0.32 }));
    },
  };
}
const mpg = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [80, 75, 66, 9],
    holes: () => all(slashes([37, 5, 146, 147], 1, 10.6, 6.4, (x, y) => !(x > 94 && y < 20)), (g) => { block(g, '#fff', [11, 2, 37, 150]); slashes([15.5, 22, 32.5, 135], 1, 13, 7, () => true)(g); }),
    ink: (g) => {
      msiName('MPG', [98, 7, 132, 15], SILVER)(g);
      line(g, '#34363a', 0.5, [[11, 1.5], [149, 1.5]]);
    },
    more: (k, f) => {
      // The plate, open where the slots go through it.
      const m = k.paint('#b9bcc0', { metalness: 0.55, roughness: 0.4 });
      k.holed('plate', f, [150, 150], (g) => { area(g, '#000', flat([0, 0, 11, 150]), flat([37, 0, 150, 150]), flat([11, 0, 37, 2])); slashes([15.5, 22, 32.5, 135], 1, 13, 7, () => true)(g); }, 0.8, m);
      cornerScrews([142, 14], [142, 139])(k, f);
    },
  },
  ac: {
    fan: 'fan-down', socket: [12, 38, 44, 63], flip: true, sw: [45, 39, 60, 61], oFirst: true,
    holes: (s) => hexes(3.78, 0.95)(s, inRects([10, 10, 146, 34], [81, 34, 146, 66], [10, 66, 146, 73])),
    ink: (g) => at(g, 70, 42, () => label(g, 'Zero Fan', 0, 0, 1.8, WHITE), Math.PI),
    more: (k, f) => { k.button(f, [62.5, 47, 77, 61], true); },
  },
  cables: { screws: [[18, 55], [140, 57]],
    fan: 'fan-down',
    rows: [six([17, 29], 't', [18, 32, 74], [10, 76, 100], [8, 102, 121], [8, 124, 145]), six([39, 51], 't', [6, 20, 34], [6, 35, 49], [6, 50, 64], [6, 65, 79], [8, 82, 101], [8, 102, 121], [V12, 125, 145])],
    ink: (g) => {
      // MPG's round emblem: a ring cut by three slanted strokes.
      at(g, 15, 17, () => {
        g.strokeStyle = WHITE;
        g.lineWidth = 1.5;
        for (const q of [0.35, Math.PI + 0.35]) { g.beginPath(); g.arc(0, 0, 8.2, q, q + 2.55); g.stroke(); }
        line(g, WHITE, 1.5, [[-9.5, -1], [-1.5, -1], [3.5, -9]], [[-5, 6.5], [4.5, -6.5]], [[9.5, 1], [1.5, 1], [-3.5, 9]], [[-8, 2.5], [-3, 2.5]], [[8, -2.5], [3, -2.5]]);
      });
      label(g, 'ATX 24P', 66, 9, 2.4, WHITE);
      label(g, 'CPU & PCI-E', 123, 9, 2.4, WHITE);
      label(g, 'SATA & MOLEX', 50, 56, 2.4, WHITE);
      label(g, 'CPU & PCI-E', 101, 56, 2.4, WHITE);
      label(g, '+12V-2x6', 135, 64, 2.2, WHITE);
      line(g, WHITE, 0.3, [[32, 12], [32, 9], [38, 9]], [[93, 9], [99, 9], [99, 12]], [[102, 12], [102, 9], [106, 9]], [[141, 9], [145, 9], [145, 12]], [[20, 53], [20, 56], [26, 56]], [[74, 56], [79, 56], [79, 53]], [[82, 53], [82, 56], [86, 56]], [[117, 56], [121, 56], [121, 53]], [[135, 54], [135, 61]]);
    },
    more: lip(14, 140, 8, false, 86, [30, 120]),
  },
  near: { fan: 'fan-down', ...msiPlate('#b9bcc0', 'msi', [11, 18, 35, 85], 41, 108, 148, -1) },
  far: { fan: 'fan-up', ...msiPlate('#b9bcc0', 'MPG', [11, 1, 35, 68], 41, 108, 148, 1) },
  top: acUp(150, msiLabel([15.7, 73, 125.7, 136], w, msiMark, msiModel('MPG', `A${w}G PCIE5`), w === 1000 ? rated('100-240V~, 13A, 50-60Hz', '22.0 22.0 83.5 0.3 3.0', '120 1000 3.6 15') : undefined)),
});

const TT_SLOTS = slots(11.6, 2.8, 14.4, 4.9);
const gfa3Side = (w: number): Side => ({
  fan: 'fan-up',
  holes: (s) => TT_SLOTS(s, inRects([12, 9, 128, 23.5])),
  ink: (g) => {
    block(g, '#0f1012', [0.6, 24, 139, 73.6], 1.6);
    ttMark(12.4, 34.5, 15.3, WHITE)(g);
    words(g, 'thermaltake', [23.4, 31.7, 54.3, 38], GREY, '300');
    words(g, 'TOUGHPOWER SERIES', [77.5, 30.4, 134, 34.8], WHITE, '300');
    words(g, 'ATX 3.0 POWER SUPPLY', [102, 36.4, 134, 38.6], GREY, '400');
    eighty([8, 59.6, 15, 69.6])(g);
    words(g, 'TOUGHPOWER GF A3', [17.2, 61.2, 103, 68], WHITE, '300');
    words(g, `${w}W`, [105, 61.2, 131, 68], WHITE, '900');
    shellSeam(76.5, 140, [63, 75.5])(g);
  },
});
const gfa3 = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [72, 76, 58, 7],
    holes: (s) => TT_SLOTS(s, but(inRects([15, 15, 130, 138]), [50, 54, 96, 99], [10, 14, 26, 30], [118, 14, 136, 30], [10, 124, 26, 140], [118, 124, 136, 140])),
    ink: pressed([cutRect([10, 14, 135, 139], 3)], false, 0.9),
    more: (k, f) => {
      cornerScrews([18, 22], [126, 22], [18, 131], [126, 131])(k, f);
      shellScrews([5, 16.5], [135.5, 136], [5, 136])(k, f);
      k.plate(f, [54, 57, 92, 96], 0, 0.8, k.p.black, [], 2);
      k.print('badge', f, [140, 150], all(ttMark(73, 72, 28, SILVER), (g) => words(g, 'thermaltake', [59, 84, 87, 89], SILVER, '600')), 0.95);
    },
  },
  ac: {
    // Measured with the fan up and drawn fan down, as its socket stands.
    fan: 'fan-down', socket: [18.4, 34.1, 49.1, 56.3], sw: [23.8, 16.4, 44.3, 31], oFirst: true,
    holes: (s) => TT_SLOTS(s, (x, y) => but(inRects([9, 6, 144, 82]), [73, 25, 134, 53], [101, 52, 131, 71])(150 - x, 86 - y)),
    ink: (g) => at(g, 150, 86, () => { label(g, 'Smart Zero Fan', 85, 49.2, 2, WHITE); label(g, 'ON', 84.2, 34.3, 1.3, WHITE); label(g, 'OFF', 84.2, 38.7, 1.3, WHITE); }, Math.PI),
    more: (k, f) => {
      k.box(f, [60, 41, 71, 56], 0, 0.5, k.p.plastic);
      k.screwHead(f, 54, 45.6, 2.4);
      k.screwHead(f, 13.5, 45.3, 2.4);
    },
  },
  cables: {
    fan: 'fan-up',
    rows: [six([32, 44], 't', [10, 14, 38], [18, 42, 82]), six([53, 65], 't', [6, 14, 28], [6, 30, 44], [6, 46, 60]), six([67, 78], 'b', [8, 14, 33], [8, 35, 54], [8, 56, 75], [V12, 76, 96])],
    ink: (g) => {
      block(g, '#0f1011', [4, 4, 146, 84], 2);
      ttMark(18, 16, 15, SILVER)(g);
      words(g, 'thermaltake', [30, 12.5, 64, 19], SILVER, '400');
      // The printed map of the sockets.
      const row = (y: number, fill: string, ...x: Pt[]) => x.forEach(([a, b]) => block(g, fill, [a, y, b, y + 6]));
      row(34, '#d5d0b0', [102, 117], [118, 146]);
      row(59, '#d5d0b0', [102, 111], [112, 121], [122, 131]);
      row(68, '#9fa8d0', [102, 114], [115, 127], [128, 140]);
      for (const [s, y] of [['24PIN ATX', 43], ['PERIPHERAL / SATA', 55], ['CPU / 6+2 PCI-e', 77]] as const) label(g, s, 122, y, 1.7, GREY);
      outline(g, GREY, 0.25, [100, 31, 148, 46]);
      outline(g, GREY, 0.25, [100, 52, 148, 80]);
    },
  },
  far: gfa3Side(w),
  near: gfa3Side(w),
  top: thermaltakeLabel([2, 22, 138, 128], 'TOUGHPOWER GF A3', w, (r) => ttMark((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, r[2] - r[0], WHITE), w === 850 ? rated('Input Voltage: 100 - 240Vac | Input Current: 10A Max. | Frequency: 50Hz - 60Hz', '20 20 70.8 0.3 3', '100 849.6 3.6 15') : undefined),
});

const tufGold: PsuSpec = {
  fan: {
    ac: 'left', at: [76, 74, 66, 9],
    holes: () => opening(cutRect([11, 5, 141, 143], 40)),
    more: (k, f) => {
      const o = cutRect([11, 5, 141, 143], 40);
      const m = k.paint('#1a1b1d', { roughness: 0.35, metalness: 0.4 });
      for (let i = 1; i < 15; i++) {
        const y = 5 + (i * 138) / 15;
        const cut = Math.max(0, 40 - Math.min(y - 5, 143 - y));
        k.wire(f, [11 + cut, y], [141 - cut, y], 2, -1.2, m);
      }
      k.loop(f, o, 1.6, -0.3, m);
      k.plate(f, cutRect([53, 51, 99, 97], 13), -1, 1, k.paint('#b4b7bb', { metalness: 0.75, roughness: 0.35 }));
      k.print('badge', f, [150, 150], (g) => at(g, 76, 74, () => { g.scale(26, 26); tuf(g, '#6e7177'); }), 1.1);
      cornerScrews([14, 14], [137, 14], [14, 137], [137, 137])(k, f);
    },
  },
  ac: {
    fan: 'fan-up', socket: [110, 32, 141, 57], flip: true, sw: [116, 60, 136, 74], oFirst: true,
    holes: (s) => hexes(3.83, 1)(s, inRects([8, 5, 92, 81], [92, 5, 147, 17], [140, 74, 147, 81], [96, 76, 112, 81])),
    ink: (g) => { outline(g, '#3a3c40', 0.5, [95, 18, 143, 29], 1.5); at(g, 104, 23.6, () => { g.scale(6.5, 6.5); tuf(g, SILVER); }); words(g, 'TUF GAMING', [111, 21.5, 133, 25.5], SILVER, '700', COND); },
    more: shellScrews([105.8, 44.5], [145, 44.5]),
  },
  cables: { screws: [[11, 38], [145, 36]],
    fan: 'fan-up',
    rows: [six([42, 53], 't', [V12, 32, 53], [18, 56, 97], [10, 100, 124]), six([64, 75], 't', [8, 21, 41], [8, 42, 62], [8, 63, 83], [6, 85, 100], [6, 102, 117], [6, 120, 135])],
    ink: (g) => {
      group('PCI-E', 32, 53, 34, 3)(g);
      group('MB', 56, 124, 34, 3)(g);
      group('CPU / PCI-E', 21, 83, 80, -3)(g);
      group('Peripheral / SATA / Molex', 85, 135, 80, -3)(g);
    },
    more: (k, f) => { lip(14, 145, 19, true)(k, f); cornerScrews([24, 11], [131, 10])(k, f); k.print('lip', f, [150, 86], (g) => words(g, 'TUF GAMING', [34, 4, 122, 16], '#0b0c0d', '900', COND), 0.8); },
  },
  far: {
    fan: 'fan-up',
    ink: (g) => {
      words(g, 'TUF', [18, 20, 49, 39], '#0e0f10', '900', COND);
      words(g, 'GAMING', [52, 19, 92, 29], GREY, '800', COND);
      words(g, 'OUTLAST THE COMPETITION', [52, 31.5, 92, 34], GREY, '700');
      words(g, 'STAYING POWER', [52, 36, 78, 38.5], GREY, '700');
      for (let i = 0; i < 5; i++) line(g, GREY, 1, [[80 + i * 2.6, 38.5], [81.6 + i * 2.6, 36]]);
      words(g, '850W', [18, 43, 93, 66], GREY, '900', COND);
    },
    more: (k, f) => {
      const m = k.paint('#a9acb1', { metalness: 0.7, roughness: 0.35 });
      for (const s of [[[129, 33], [134, 35], [134, 49], [129, 47]], [[135, 36], [140, 39], [140, 58], [135, 54]], [[141, 39], [146, 36], [146, 54], [141, 58]], [[147, 34], [149, 33], [149, 38], [147, 39]], [[147, 42], [149, 41], [149, 47], [147, 48]]] as Pt[][]) k.plate(f, s, 0, 1.2, m);
    },
  },
  near: { fan: 'fan-up', ink: spec([8, 12, 142, 76], 'TUF GAMING 850G', 850, '#101112', '#b9bbbf', '#d9a441') },
};

const gigaSide: Side = {
  fan: 'fan-up',
  ink: (g) => {
    words(g, 'ULTRA', [9, 27, 38, 33], WHITE, '700');
    words(g, 'DURABLE', [9, 36, 51, 42], WHITE, '700');
    area(g, '#5b5e63', [[0, 44], [54, 44], [44, 50], [0, 50]]);
    words(g, 'GOLD 850', [9, 45.2, 38, 48.8], '#23252a', '700');
    area(g, '#8e9196', [[0, 65], [50, 48], [16, 70], [0, 77]], [[36, 63], [38, 77], [10, 77]]);
    line(g, '#8e9196', 0.5, [[38, 0], [58, 43], [74, 71], [138, 71]], [[58, 43], [53, 50]]);
    words(g, 'GIGABYTE', [105, 65.5, 136, 69.5], GREY, '800');
  },
};
const ud850: PsuSpec = {
  steel: '#212327',
  fan: {
    ac: 'left', at: [70, 75, 58, 9],
    holes: (s) => hexes(6, 1.1)(s, inCut([15, 19, 125, 131], 36)),
    ink: (g) => {
      // A stepped frame pressed round the holes, broken by short bars at the sides.
      for (const y of [1, -1]) {
        const v = (q: number) => 75 - y * (75 - q);
        pressed([[[37, v(13)], [103, v(13)], [103, v(14)], [37, v(14)]], [[12, v(30)], [30, v(12)], [38, v(12)], [14, v(38)], [12, v(38)]], [[128, v(30)], [110, v(12)], [102, v(12)], [126, v(38)], [128, v(38)]]], false, 0.7)(g);
      }
      pressed([[[4, 74.6], [14, 74.6], [14, 75.4], [4, 75.4]], [[126, 74.6], [136, 74.6], [136, 75.4], [126, 75.4]]], false, 0.6)(g);
    },
    more: (k, f) => {
      cornerScrews([17, 22], [123, 22], [17, 128], [123, 128])(k, f);
      shellScrews([5, 10], [135, 15], [5, 135], [135, 135])(k, f);
      k.plate(f, cutRect([53, 58, 87, 92], 10), 0, 0.9, k.paint('#17181a', { metalness: 0.6, roughness: 0.35 }));
      k.print('badge', f, [140, 150], (g) => { words(g, 'GIGABYTE', [57, 72, 83, 76], WHITE, '800'); area(g, '#8e9196', [[63, 91], [77, 91], [86, 80]]); }, 1);
    },
  },
  ac: { fan: 'fan-up', socket: [108, 26, 139, 50], flip: true, sw: [91, 27, 106, 48], oFirst: true, holes: (s) => hexes(3.6, 0.9)(s, inRects([6, 7, 90, 80], [90, 57, 146, 80])) },
  cables: { screws: [[47, 50], [142, 50]],
    fan: 'fan-down',
    rows: [six([20, 30], 'b', [8, 43, 61.5], [8, 62, 80], [8, 80.5, 99], [6, 101, 115], [6, 116, 130], [6, 131, 145]), six([43, 55], 'b', [V12, 53, 73], [10, 75, 97], [18, 98, 138])],
    ink: (g) => {
      label(g, 'CPU/PCI-E', 71, 13.5, 1.9, WHITE);
      label(g, 'Peripheral-IDE/', 122, 11, 1.9, WHITE);
      label(g, 'SATA/Molex', 122, 14, 1.9, WHITE);
      label(g, '12V-2x6', 63, 62.5, 1.9, WHITE);
      label(g, 'M/B', 106, 62.5, 1.9, WHITE);
      line(g, WHITE, 0.3, [[43, 16], [43, 13.5], [45, 13.5]], [[97, 13.5], [99, 13.5], [99, 16]], [[101, 16], [101, 13.5], [103, 13.5]], [[143, 13.5], [145, 13.5], [145, 16]], [[53, 60], [53, 62.5], [55, 62.5]], [[75, 60], [75, 62.5], [77, 62.5]], [[136, 62.5], [138, 62.5], [138, 60]]);
    },
  },
  far: gigaSide,
  near: gigaSide,
  top: acUp(150, (g) => at(g, 133.9, 4.3, gigabyteLabel([0, 0, 129.4, 115.1], 'UD850GM', 'PG5 V2', 850, rated('Input Voltage: 100-240V~  12-6.5A  60-50 Hz', '20 20 70.8 0.3 3', '105 850 3.6 15')), Math.PI / 2)),
};

const TEAL = '#35c3cc';
const pn: PsuSpec = {
  fan: {
    ac: 'left', at: [70, 74.5, 58, 7],
    holes: (s) => squares(11.5, 10, 1.6, 12.5, 17)(s, (x, y) => inRects([13, 17, 128, 132])(x, y) && !((x < 24 || x > 116) && (y < 28 || y > 120))),
    more: (k, f) => { cornerScrews([18.2, 22.7], [121.8, 22.7], [18.2, 126.3], [121.8, 126.3])(k, f); shellScrews([5, 16], [135.5, 16], [5, 135], [135.5, 135])(k, f); k.print('hub', f, [140, 150], (g) => at(g, 70, 74.5, deepcool(15, TEAL), 1.5), -5.9); },
  },
  ac: { fan: 'fan-up', socket: [105, 36, 136, 58], ears: 'h', sw: [79, 36, 93, 57], oFirst: true, swColour: '#2fb9c3', holes: (s) => squares(3.75, 2.75, 0.4, 4, 5)(s, inRects([4, 5, 146, 23.5], [4, 23, 74, 81], [73, 66, 146, 81])) },
  cables: { screws: [[10, 50], [140, 50]],
    fan: 'fan-down',
    rows: [six([15, 26], 't', [6, 10, 25], [8, 26, 45], [8, 48, 67], [8, 70, 90], [18, 98, 139]), six([33, 44], 'b', [6, 11, 26], [6, 30, 45], [8, 48, 67], [8, 98, 117], [10, 118, 141]), { at: [33, 44], tab: 'b', s: [[V12, 70, 90]], mat: '#2fb9c3' }],
    ink: (g) => {
      for (const [s, x, y, c] of [['SATA', 17, 6, WHITE], ['CPU/PCI-E', 58, 6, WHITE], ['M/B', 119, 6, WHITE], ['SATA', 28, 57, WHITE], ['CPU/PCI-E', 57.5, 57, WHITE], ['12V-2x6', 80, 57, TEAL], ['CPU/PCI-E', 107.5, 57, WHITE], ['M/B', 130, 57, WHITE]] as const) label(g, s, x, y, 1.8, c);
      for (const [a, b, y, q, c] of [[10, 24, 6, 1, WHITE], [27, 90, 6, 1, WHITE], [98, 139, 6, 1, WHITE], [11, 45, 57, -1, WHITE], [48, 67, 57, -1, WHITE], [70, 90, 57, -1, TEAL], [98, 117, 57, -1, WHITE], [119, 141, 57, -1, WHITE]] as const)
        for (const [x, s] of [[a, 1], [b, -1]] as const) for (const [i, j] of [[0, -0.5], [0, 0.6], [1, -0.5]] as const) block(g, c, [x + s * i * 1.1 - 0.35, y + q * j * 1.1 - 0.35, x + s * i * 1.1 + 0.35, y + q * j * 1.1 + 0.35]);
    },
  },
  near: { fan: 'fan-down', ink: (g) => { line(g, '#383a3e', 0.5, [[0, 12], [140, 12]]); at(g, 120, 67.5, deepcool(13, TEAL)); } },
  far: { fan: 'fan-down', ink: (g) => line(g, '#383a3e', 0.5, [[0, 12], [140, 12]]) },
  top: acUp(150, deepcoolLabel([20.4, 19.2, 130.5, 119], 'PN850M', 850, deepcool(52, '#36a9c9'), rated('100-240Vac 10-5A 50-60Hz', '20 20 70.5 0.3 3', '110 846 3.6 15'))),
};

/** A line of print too small to read: words of uneven length. */
const dashes = (g: Ctx, x: number, y: number, w: number, h: number, ink: string, seed: number) => {
  for (let u = 0, i = seed; u < w - 1.5; i++) {
    const l = Math.min(1.8 + ((i * 7) % 5) * 1.1, w - u);
    block(g, ink, [x + u, y - h / 2, x + u + l, y + h / 2], h * 0.3);
    u += l + 0.7;
  }
};
/** The first A1000GL's sticker, measured from a picture. */
const a1000Sticker: Draw = (g) => {
  const [grey, faint] = ['#777a7f', '#1d1e20'];
  block(g, faint, [12.5, 16, 139, 81]);
  area(g, grey,
    [[20.8, 23], [26, 18], [47.4, 18], [42.3, 23]],
    [[14.9, 29], [19, 25], [43.2, 25], [50.5, 17.8], [55.3, 17.8], [44.4, 28.8], [25.5, 29.2], [22, 32.5], [22, 63.8], [25.7, 67.5], [20.1, 73.3], [14.8, 68.2], [14.8, 59], [17.4, 56.6], [17.4, 40.2], [14.9, 37.8]],
    [[24.5, 47.2], [26.9, 49.6], [26.9, 61.5], [35.2, 69.8], [47.1, 69.8], [49.4, 72.3], [34, 72.3], [24.5, 62.7]],
    [[76, 25.4], [111.4, 25.4], [123.1, 36.6], [123.1, 42.7], [120.7, 40.3], [120.7, 37.9], [110.5, 27.8], [78.4, 27.8]],
    [[123.2, 50.7], [123.2, 59.3], [111.4, 71.3], [106.6, 71.3], [119.4, 58.4], [119.4, 54.2]],
    ...[76.3, 84, 91.5, 99].map((x): Pt[] => [[x, 71.4], [x + 5, 66], [x + 9.9, 66], [x + 4.6, 71.4]]),
    [[130.7, 23], [136.4, 28.5], [136.4, 37.4], [134, 39.8], [134, 56.4], [136.7, 58.8], [136.7, 67.6], [125.6, 78.9], [107.7, 78.9], [125.8, 60.6], [125.8, 35.8], [121.8, 32]],
    [[24.1, 70.4], [27.1, 69.2], [34, 78], [29.4, 78]],
    [[116.6, 17.8], [118.8, 17.8], [124.6, 23.6], [121.8, 23.6]]);
  line(g, grey, 0.35,
    [[54.2, 22.7], [59.2, 17.7], [125.2, 17.7], [128.5, 21], [120, 29.7], [112.3, 22.7], [54.2, 22.7]],
    [[27.3, 69.2], [32.9, 74.8], [107.8, 74.8], [103.6, 79], [26.2, 79], [21.4, 74.8], [27.3, 69.2]],
    [[113.6, 23.6], [122.9, 23.6]], [[118.2, 28.2], [120.4, 26], [114.8, 24.8]], [[117.2, 23.4], [119, 20.6], [120.3, 23.4]], [[23.8, 72.8], [28.2, 78]], [[23, 76.4], [27.6, 77.8], [29, 74.6]]);
  for (let i = 0; i < 6; i++) line(g, grey, i < 2 ? 0.3 : 0.7, [[94.6 + i * 2.5, 18.1], [97.2 + i * 2.5, 20.8]]);
  for (let i = 0; i < 14; i++) line(g, grey, i > 1 && i < 9 ? 0.25 : 0.7, [[37 + i * 2.1, 77.8], [39.5 + i * 2.1, 75.1]]);
  dragon(59.5, 48.5, 32, WHITE)(g);
  msiName('MAG', [82.2, 45.4, 107.9, 51.8], WHITE)(g);
  at(g, 130.2, 48.2, () => words(g, 'msi', [-8, -2.1, 8, 2.1], '#17181a', 'italic 900'), -Math.PI / 2);
};
/** Both long sides read with the AC end at the left, so one has the fan above and the other below. The folded edge is away from it. */
const a1000Sides = (art: Draw, top = 0): Pick<PsuSpec, 'near' | 'far'> => {
  const side = (fan: FanEdge, y: number, seam: number): Side => ({
    fan,
    ink: (g) => {
      shellSeam(seam, 150)(g);
      block(g, '#050506', [8.7, y + 16.5, 10.6, y + 23], 0.8);
      at(g, 0, y - top, () => art(g));
    },
  });
  return { near: side('fan-down', 16, 9), far: side('fan-up', 5.5, 77) };
};
/** Its label underneath, with the maker's own figures. */
const a1000Label: Draw = (g) => {
  const [paper, cell, dark] = ['#232427', '#55575c', '#17181a'];
  block(g, '#eceded', [14, 62, 64.3, 72.2], 0.3);
  for (let i = 0; i < 56; i++) block(g, dark, [18.2 + i * 0.75, 63.6, 18.4 + i * 0.75 + ((i * 7) % 4) * 0.12, 68.6]);
  block(g, paper, [14, 72.6, 125.2, 138.2]);
  words(g, 'msi', [17.2, 76.8, 33.8, 80.9], WHITE, 'italic 900');
  msiName('MAG', [48.4, 76.6, 65, 80.9], WHITE)(g);
  words(g, 'A1000GL PCIE5', [67.5, 76.2, 121.8, 81], WHITE, 'italic 900');
  const put = (t: string, x: number, y: number, h = 1.7) => label(g, t, x, y, h, WHITE, '600');
  const boxes: [Rect, string][] = [
    [[17.3, 85.2, 38.8, 89.8], 'AC INPUT'], [[17.3, 90.1, 38.8, 97.7], 'DC OUTPUT'], [[17.3, 98, 38.8, 105.6], 'TOTAL POWER'],
    [[39.2, 85.2, 109, 89.8], ''], [[39.2, 98, 66.8, 101.8], '120W'], [[67.1, 98, 80.8, 101.8], '999.6W'], [[81.1, 98, 94.7, 101.8], '3.6W'], [[95, 98, 109, 101.8], '15W'], [[39.2, 102.1, 109, 105.6], '1000W'],
    ...(['+5V', '+3.3V', '+12V', '-12V', '+5Vsb'].map((t, i): [Rect, string] => [[39.2 + i * 13.95, 90.1, 52.8 + i * 14.05, 93.8], t])),
    ...(['22.0A', '22.0A', '83.3A', '0.3A', '3.0A'].map((t, i): [Rect, string] => [[39.2 + i * 13.95, 94.1, 52.8 + i * 14.05, 97.7], t])),
  ];
  for (const [r, t] of boxes) {
    block(g, cell, r);
    if (t) put(t, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
  }
  put('100-240V~, 13A, 50-60Hz', 74, 86.4, 1.4);
  put('200-240V~, 6.5A, 50-60Hz', 74, 88.6, 1.4);
  block(g, '#f0b92a', [111.3, 86.6, 122, 101.2], 1.6);
  block(g, dark, [111.9, 87.2, 121.4, 100.6], 1.3);
  block(g, '#f0b92a', [112.4, 87.7, 120.9, 97.9], 0.9);
  label(g, '80', 116.7, 92, 5.4, dark, '900');
  label(g, 'PLUS', 116.7, 96.5, 1.7, dark, '800');
  label(g, 'GOLD', 116.7, 99.3, 1.4, '#f0b92a', '800');
  // Small print in two columns, then the approval marks.
  for (const [x, n, w] of [[22.5, 6, 39], [65, 6, 44]] as const) for (let i = 0; i < n; i++) dashes(g, x, 107.5 + i * 2.1, w - ((i * 11) % 9), 1.05, 'rgba(231,232,234,0.75)', i + n);
  for (let i = 0; i < 9; i++) outline(g, WHITE, 0.5, [20 + i * 7.3, 122.4, 25 + i * 7.3, 127.4], i % 3 ? 2.4 : 0.4);
  for (const i of [0, 1]) outline(g, WHITE, 0.4, [91.6 + i * 8, 121.2, 98.6 + i * 8, 128.4], 0.5);
  outline(g, WHITE, 0.6, [111, 122.4, 116.8, 128.6], 0.8);
  for (let i = 0; i < 4; i++) dashes(g, 20, 129.8 + i * 2.2, 24 + ((i * 13) % 17), 1.1, 'rgba(231,232,234,0.75)', i);
};
/** The second version's sticker, from its datasheet. */
const a1000Sticker2: Draw = (g) => {
  const [grey, thin] = ['#888b90', '#7a7d82'];
  area(g, '#1a1b1d', cutRect([4.5, 0, 143, 68.5], 13));
  area(g, grey,
    [[16.5, 20], [25, 10.8], [122, 11.8], [130, 19.5], [130.6, 50], [123, 58], [25, 57.2], [16.5, 49]]);
  // The frame is broad at the ends and thin along the top and bottom.
  area(g, '#1a1b1d', [[20, 20.4], [26, 12.2], [121.3, 13], [126.7, 20.2], [127.2, 49.4], [121.6, 57], [25.8, 56.2], [20, 48.6]]);
  area(g, grey, [[109.6, 12.6], [111, 12.6], [117.8, 20.6], [118.4, 49.2], [112.4, 57.2], [111, 57.2], [116.2, 49], [115.8, 20.8]]);
  line(g, thin, 0.5, [[20.3, 17.4], [25.6, 13.6], [109, 13.6], [114.2, 20.4], [114.8, 49], [109.6, 55.6], [25.6, 55.6], [20.4, 50.6]]);
  for (const s of [0, 1]) {
    const y = (v: number) => (s ? 68.5 - v : v);
    const [a, b] = s ? [54, 114] : [31, 91];
    line(g, thin, 0.5, [[a, y(1.6)], [a + 2.6, y(4.2)], [b, y(4.2)], [b + 2.6, y(1.6)]]);
    line(g, thin, 0.9, [[s ? 28 : 27, y(1.6)], [a, y(1.6)]], [[b + 2.6, y(1.6)], [s ? 119 : 114, y(1.6)]]);
    for (let i = 0; i < 4; i++) line(g, thin, 0.9, [[18.5 + i * 2.6, y(1.6)], [20.2 + i * 2.6, y(1.6)]], [[(s ? 121 : 116) + i * 2.6, y(1.6)], [(s ? 122.7 : 117.7) + i * 2.6, y(1.6)]]);
    for (let i = 0; i < 17; i++) line(g, thin, 0.6, [[74 + i * 2.1, y(15.2)], [75.4 + i * 2.1, y(16.9)]]);
  }
  line(g, '#d3dc5a', 1.3, [[14.4, 8.8], [17, 11.6]], [[128.6, 12.6], [131, 10]], [[15, 58.6], [17.6, 55.8]], [[130.2, 56.4], [132.8, 59]]);
  // The frame hides the dragon's tail.
  g.save();
  g.beginPath();
  g.rect(20, 14, 90, 40.8);
  g.clip();
  dragon(48.4, 42.3, 39.5, grey)(g);
  g.restore();
  msiName('MAG', [79, 29.4, 106.6, 36.4], grey)(g);
  words(g, 'MSI ARSENAL GAMING', [76.5, 38.2, 108.5, 40.4], grey, '600');
};
const a1000gl: PsuSpec = {
  steel: '#191a1c',
  fan: {
    ac: 'left', at: [75, 75, 66, 9],
    holes: (s) => turned(hexes(6.05, 1.5))(s, inCut([12, 12, 138, 138], 24)),
    ink: (g) => { const p = cutRect([7, 7, 143, 143], 20); line(g, '#8c8f94', 0.6, [...p, p[0]!]); },
    more: (k, f) => { cornerScrews([11, 11], [139, 11], [11, 139], [139, 139])(k, f); badge(75, 75, 19, '#0f1011')(k, f); k.print('badge', f, [150, 150], (g) => words(g, 'msi', [61, 70.5, 89, 80], WHITE, 'italic 900'), 1); },
  },
  ac: {
    fan: 'fan-up', socket: [108.7, 27.2, 140, 51.2], sw: [92.3, 28.7, 107.4, 49.2],
    holes: (s) => hexes(3.6, 0.75)(s, but(inRects([10, 16.5, 140, 76.5]), [73.4, 23.5, 142, 54])),
    more: (k, f) => {
      lip(10, 140, 11, true, 86, [16, 75, 134.5])(k, f);
      // The threaded holes that hold it to a case.
      for (const [u, v] of [[5.8, 5.4], [144.8, 6], [5.2, 69.8], [119.8, 80.5]] as const) k.plate(f, cutRect([u - 1.9, v - 1.9, u + 1.9, v + 1.9], 1.1), 0, 0.12, k.p.well);
    },
  },
  cables: { screws: [[8.5, 34], [136, 34]],
    fan: 'fan-up',
    rows: [six([40, 51], 'b', [V12, 7, 27], [8, 29, 49], [8, 52, 72], [6, 73, 88], [6, 89, 104], [6, 106, 120], [6, 122, 137]), six([60, 72], 'b', [8, 7, 27], [8, 30, 49], [18, 52, 93], [10, 95, 119])],
    ink: (g) => {
      shield(17, 23, 16, WHITE)(g);
      label(g, '12V-2x6', 18, 36, 1.8, WHITE);
      label(g, 'CPU & PCI-e', 55, 36, 1.8, WHITE);
      label(g, 'SATA & MOLEX', 105, 36, 1.8, WHITE);
      label(g, 'CPU & PCI-e', 28, 80, 1.8, WHITE);
      label(g, 'ATX 24P', 85, 80, 1.8, WHITE);
      line(g, WHITE, 0.3, [[29, 39], [29, 36], [44, 36]], [[66, 36], [71, 36], [71, 39]], [[74, 39], [74, 36], [93, 36]], [[117, 36], [136, 36], [136, 39]], [[8, 77], [8, 80], [17, 80]], [[39, 80], [49, 80], [49, 77]], [[52, 77], [52, 80], [77, 80]], [[93, 80], [119, 80], [119, 77]]);
    },
    more: (k, f) => { lip(8, 142, 11, true, 86, [14, 74, 135])(k, f); k.box(f, [11, 9.6, 138, 10.2], 0.5, 0.6, k.paint('#a9acb1', { metalness: 0.6 })); },
  },
  ...a1000Sides(a1000Sticker, 16),
  top: a1000Label,
};
/** The second version has its own sticker; its AC end and label have not been seen. */
const a1000gl2: PsuSpec = { ...a1000gl, ...a1000Sides(a1000Sticker2), top: msiLabel([20, 76, 130.5, 140], 1000, msiMark, msiModel('MAG', 'A1000GL PCIE5 II')) };

const bn = (w: number): PsuSpec => ({
  steel: '#212226',
  fan: { ac: 'left', at: [71, 64, 57, 7], holes: (s) => slants(5.5, 6.1, 3.1, 50)(s, inCut([13, 3, 129, 124], 34)), more: cornerScrews([19, 9], [123, 9], [19, 117], [123, 117]) },
  ac: { fan: 'fan-up', socket: [97, 30, 124, 53], flip: true, sw: [104, 57, 119, 69], oFirst: true, holes: (s) => hexes(4.75, 1.15)(s, inRects([4, 3, 145, 25], [4, 25, 92, 70], [4, 70, 145, 79])) },
  cables: { fan: 'fan-up', hole: [30, 43] },
  far: {
    fan: 'fan-up',
    ink: (g) => {
      block(g, '#0c0d0e', [0, 2, 140, 76]);
      // Bands of slanted panes behind it all, some filled and some only outlined.
      g.save();
      g.beginPath();
      g.rect(0, 2, 140, 74);
      g.clip();
      for (const [x0, y0, n, m] of [[2, 58, 3, 5], [16, 24, 5, 4], [56, 58, 6, 5], [76, 32, 4, 5], [96, 24, 3, 4], [112, 78, 5, 2], [124, 44, 4, 3]] as const)
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
          const [u, v, k] = [x0 + i * 4.1 + j * 3.7, y0 - j * 6.6 - i * 1.4, (i * 5 + j * 3 + x0) % 5];
          const pane: Pt[] = [[u, v], [u + 3.4, v], [u + 6.7, v - 5.9], [u + 3.3, v - 5.9]];
          if (k > 1) area(g, k > 3 ? '#4a4c50' : '#303236', pane);
          else line(g, '#4a4c50', 0.35, [...pane, pane[0]!]);
        }
      g.restore();
      // Nothing shows through the wide band under the first line.
      area(g, '#0c0d0e', [[0, 59], [86, 59], [97, 76], [0, 76]]);
      line(g, WHITE, 0.75, [[58, 2], [101, 67.5], [140, 67.5]], [[62, 2], [88, 41], [140, 41]], [[0, 59], [86, 59], [97, 76]], [[0, 64], [23, 64]], [[54, 64], [84, 64], [92, 76]]);
      // MSI's shield, its outline only, cut off by the line below it.
      g.save();
      g.beginPath();
      g.rect(80, 0, 60, 41);
      g.clip();
      shield(112.5, 34, 46, '#8a8d92', 0.4)(g);
      g.restore();
      // The line cuts the dragon's tail off.
      g.save();
      g.beginPath();
      g.rect(0, 0, 100, 58.7);
      g.clip();
      dragon(37, 37.5, 62, WHITE)(g);
      g.restore();
      msiName('MAG', [25, 63.5, 55, 71], WHITE)(g);
      for (const [s, y, x] of [['MSI', 48, 122], ['ARSENAL', 53.3, 106.5], ['GAMING', 58.6, 110]] as const) words(g, s, [x, y, 132, y + 3.5], WHITE, '600');
      shellSeam(77.5, 140)(g);
    },
  },
  near: { fan: 'fan-up', ink: spec([2, 4, 138, 74], `MAG A${w}BN PCIE5 III`, w, '#101112', '#b9bbbf', '#b8763a') },
});

const FOCUS_SLOTS: Pt[][] = [
  [[30, 9], [43, 8.5], [43.5, 10], [32, 14.5]],
  [[33, 19], [64, 8.5], [75, 8.5], [75, 11.5], [37, 25]],
  [[37, 29], [95, 9], [108.5, 9], [108.5, 11.5], [40.5, 35]],
  [[41, 40], [115, 14.5], [118, 15], [121, 19], [120, 21.5], [44, 46.5]],
  [[46.5, 51], [124, 24], [127, 24], [130, 29], [128, 31], [70, 51], [60, 54], [51, 62], [48, 62], [45, 54]],
];
const focusSide = (fan: FanEdge): Side => ({
  fan,
  ink: (g) => {
    // The slanted lines run in behind the name.
    g.save();
    g.beginPath();
    g.rect(0, 0, 140, 86);
    g.rect(8, 27, 51.5, 13);
    g.rect(8, 40, 55, 2.8);
    g.clip('evenodd');
    for (let i = 0; i < 10; i++) line(g, '#666a75', 0.4 + i * 0.15, [[18 + i * 3.7, 67.5], [82.5 + i * 3.7, 13]]);
    g.restore();
    seasonic([11, 7, 43, 15], WHITE)(g);
    focusName([10, 28.5, 58, 39.3], WHITE)(g);
    block(g, WHITE, [9.5, 40.8, 61.5, 41.8], 0.5);
    pressed([[[60, 67.5], [116, 21], [98.5, 48], [88.5, 48], [79, 58.5], [68, 67.5]], [[118, 14], [125, 14], [115, 67.5], [82, 67.5], [87, 60], [95, 60]]])(g);
    shellSeam(76, 140)(g);
  },
});
const focus = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [70, 75, 60, 7],
    holes: () => pinwheel(70, 75, (g) => area(g, '#000', ...FOCUS_SLOTS)),
    ink: all(
      pinwheel(70, 75, (g) => { line(g, '#484b51', 0.5, ...FOCUS_SLOTS.map((p) => [...p, p[0]!])); g.lineCap = 'round'; line(g, WHITE, 0.9, [[29, 18], [49, 11.2]], [[33, 28.5], [86.5, 9.5]], [[36.5, 39.5], [110.5, 13.2]], [[63, 6], [72.5, 2.8]], [[98.5, 5.6], [107.5, 2.4]]); }),
    ),
    more: (k, f) => { cornerScrews([10, 14.5], [130, 14.5], [10, 134.5], [130, 134.5])(k, f); badge(70, 75, 18.5, '#0b0c0d')(k, f); k.print('badge', f, [140, 150], seasonicBadge(70, 75, 18.5, true), 1); },
  },
  ac: {
    fan: 'fan-up', socket: [110, 30, 142, 53], sw: [95, 30, 109, 51],
    holes: (s) => turned(hexes(4.5, 0.9, 0.555))(s, inRects([4, 7, 146, 27], [4, 27, 72, 82], [72, 76, 146, 82])),
    ink: (g) => { line(g, '#3a3c40', 0.6, [[94, 56], [140, 56], [140, 69], [137, 72], [94, 72], [94, 56]]); at(g, 117, 64, (c) => seasonic([-18, -4.5, 18, 4.5], SILVER)(c), Math.PI); hybrid(83, 47, 92.3)(g); },
    more: (k, f) => { k.button(f, [76, 30, 90, 44]); },
  },
  cables: { more: lip(13, 141, 4, false), screws: [[37, 37], [99, 34]],
    fan: 'fan-down',
    rows: [six([19, 30], 't', [V12, 16, 36], [8, 37, 55.6], [8, 56, 74], [10, 75, 98], [18, 99, 139]), six([43, 54], 't', [8, 38, 57], [8, 58, 76], [8, 76.5, 95], [6, 95.5, 109], [6, 110, 124], [6, 125, 139])],
    ink: (g) => {
      group('PCIe', 14, 36, 11, 21)(g);
      group('CPU/PCIe', 38, 73, 11, 4)(g);
      group('MB', 75, 140, 11, 21)(g);
      group('CPU/PCIe', 36, 94, 58, -20)(g);
      group('Peripheral-SATA/Molex', 96, 140, 58, -20, WHITE, 1.7)(g);
      seasonic([10, 67, 52, 77], WHITE)(g);
      focusName([97, 66.5, 139, 76.3], WHITE)(g);
    },
  },
  near: focusSide('fan-up'),
  far: focusSide('fan-down'),
  top: acUp(150, seasonicLabel([8.9, 55, 143.5, 126], `GX-${w}`, w, (r) => seasonic(r, WHITE), (r) => focusName(r, WHITE), `FOCUS GX-${w}`, { 850: rated('100-240 Vac  11-5.5 A  50-60 Hz', '20 20 70 0.3 3', '100 840 3.6 15'), 1000: rated('100-240 Vac  13-6.5 A  50-60 Hz', '25 25 83 0.3 3', '125 996 3.6 15') }[w])),
});

const coreSide = (fan: FanEdge): Side => ({
  fan,
  ink: (g) => {
    const c = '#a9b1bc';
    area(g, c, [[0, 2], [82, 12], [68, 32], [0, 24]]);
    at(g, 38, 17, (q) => seasonic([-26, -7, 26, 7], '#1c1e21')(q), 0.12);
    for (let i = 0; i < 8; i++) area(g, c, [[44 + i * 3, 29 + i * 0.3], [45.8 + i * 3, 29.2 + i * 0.3], [43.8 + i * 3, 32.2 + i * 0.3], [42 + i * 3, 32 + i * 0.3]]);
    coreName(93.5, 37, 15, c)(g);
  },
});
const core = (w: number): PsuSpec => ({
  fan: {
    ac: 'top', at: [74.5, 69.5, 58, 7],
    holes: () => (g) => {
      at(g, 74.5, 69.5, () => {
        for (let i = -5; i <= 5; i++) {
          if (!i) continue;
          const y = i * 10.5;
          const half = Math.sqrt(Math.max(0, 59 ** 2 - (Math.abs(y) + 3.5) ** 2));
          // The three rows on each side of the middle are split near their ends, as the real ones are.
          const cuts: Pt[] = Math.abs(i) >= 3 ? [[-half, -half * 0.2], [-half * 0.2 + 4, half * 0.4], [half * 0.4 + 4, half]] : [[-half, half * 0.62], [half * 0.62 + 4, half]];
          for (const [a, b] of i < 0 ? cuts : cuts.map(([p, q]): Pt => [-q, -p])) if (b - a > 6) block(g, '#000', [a, y - 3.5, b, y + 3.5], 3.5);
        }
        for (const s of [-1, 1]) block(g, '#000', [s > 0 ? 34 : -58, -3.5, s > 0 ? 58 : -34, 3.5], 3.5);
      }, Math.PI / 4);
    },
    ink: (g) => { at(g, 74.5, 69.5, () => words(g, 'Seasonic', [-22, -2.4, 22, 2.4], '#0d0e0f', 'italic 700'), Math.PI / 4); at(g, 19, 134, (c) => { outline(c, SILVER, 0.6, [-4, -4, 4, 4], 4); seasonicS(0, 0, 4, SILVER)(c); }); },
    more: cornerScrews([22, 17], [127, 17], [22, 122], [127, 122]),
  },
  ac: {
    fan: 'fan-down', socket: [8, 34, 38, 58], flip: true, sw: [39, 34, 54, 57], oFirst: true,
    holes: (s) => turned(hexes(3.2, 0.75))(s, but(inRects([4, 3, 147, 83]), [5, 13, 57, 60])),
    ink: (g) => { outline(g, '#3a3c40', 0.6, [8, 15, 54, 31], 2); seasonic([15, 19, 47, 27], '#4a4d52')(g); },
  },
  cables: { screws: [[36, 37], [97, 34]],
    fan: 'fan-down',
    rows: [six([20, 31], 't', [V12, 14, 34]), six([19, 30], 't', [8, 54, 73], [10, 74, 97], [18, 98, 139]), six([43, 54], 't', [8, 55, 74], [8, 75, 94], [6, 95, 109], [6, 110, 124], [6, 125, 139])],
    ink: (g) => {
      group('PCIe', 14, 34, 12, 22)(g);
      group('CPU/PCIe', 53, 73, 11.5, 4)(g);
      group('MB', 75, 140, 11.5, 21)(g);
      group('CPU/PCIe', 53, 94, 57.5, -18)(g);
      group('Peripheral-SATA/Molex', 96, 140, 57.5, -18, WHITE, 1.7)(g);
      seasonic([8, 66, 50, 76], WHITE)(g);
      coreName(119, 70, 9, SILVER)(g);
    },
  },
  near: coreSide('fan-down'),
  far: coreSide('fan-up'),
  top: acUp(150, seasonicLabel([8.9, 55, 143.5, 126], `GX-${w}`, w, (r) => seasonic(r, WHITE), (r) => coreName(r[0] + 70, (r[1] + r[3]) / 2, 66, WHITE), `CORE GX-${w}`)),
});

/** Seasonic's words by the fan button, upside down with the fan up: a rounded frame at `u`, `v` and its two marks in line at `x`. */
const hybrid = (u: number, v: number, x: number): Draw => (g) => {
  at(g, u, v, () => { outline(g, WHITE, 0.3, [-10.4, -1.5, 10.4, 1.5], 1.5); words(g, 'HYBRID MODE', [-9.2, -0.95, 9.2, 0.95], WHITE, '500'); }, Math.PI);
  for (const [s, y, w] of [['ON', 38.7, 0.9], ['OFF', 32, 0]] as const) at(g, x, y, () => { label(g, s, 0, 0, 1.35, WHITE); outline(g, WHITE, 0.3, [-1.5, -4.6, 1.5, -1.6], 1.5); block(g, WHITE, [-0.9, -3.4, 0.9, -2.9]); if (w) block(g, WHITE, [-w / 2, -4, w / 2, -3.2]); }, Math.PI);
};
const vertexSide = (fan: FanEdge): Side => ({
  fan,
  ink: (g) => {
    pressed([[[86, 8.5], [104, 40], [99.5, 40], [88, 22.5], [63.5, 64], [145, 64], [149, 71], [50, 71]]], false, 0.9)(g);
    shellSeam(76.5, 160)(g);
    seasonic([22, 22, 68, 32], WHITE)(g);
    vertexName([78, 42, 142.5, 59.5], WHITE)(g);
  },
});
const VERTEX_SLOTS: Pt[][] = [
  [[36.5, 19], [44, 13.5], [82, 13.5], [83.5, 16], [42.5, 29.5]],
  [[43.5, 33], [95, 14.5], [106, 13.5], [116, 19], [114.5, 21], [46.5, 44]],
  [[48, 47.5], [118, 22], [121, 23], [128, 31], [126, 33], [92, 43], [68, 51], [55, 62.5], [52.5, 60], [49, 51]],
];
/** Three ribs pressed round the fan, swelling out round each corner screw. */
const vertexFrame: Draw = (g) => {
  for (const q of [0, 2, 3.6]) {
    const corner = (sx: number, sy: number): Pt[] => {
      const p = (u: number, v: number): Pt => [75.5 + sx * u, 75 + sy * v];
      const lug = Array.from({ length: 7 }, (_, i): Pt => { const t = -0.65 + (i / 6) * 2.87; return p(60.5 + (7.4 - q) * Math.cos(t), 60 + (7.4 - q) * Math.sin(t)); });
      const run = [p(68.5 - q, 0), p(68.5 - q, 38), p(63.5 - q * 0.6, 50), ...lug, p(50, 63.5 - q * 0.6), p(38, 68.5 - q), p(0, 68.5 - q)];
      return sx * sy > 0 ? run : run.reverse();
    };
    pressed([[...corner(1, 1), ...corner(-1, 1), ...corner(-1, -1), ...corner(1, -1)]], q === 2, 0.7)(g);
  }
};
const vertex = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [75, 75, 65, 7],
    holes: () => pinwheel(75, 75, (g) => area(g, '#000', ...VERTEX_SLOTS)),
    ink: all(vertexFrame, pinwheel(75, 75, (g) => line(g, 'rgba(255,255,255,0.2)', 0.6, ...VERTEX_SLOTS.map((p) => [...p, p[0]!])))),
    more: (k, f) => {
      cornerScrews([15, 15], [136, 15], [15, 135], [136, 135])(k, f);
      for (const u of [4, 155.5]) for (const v of [14.5, 135.5]) k.screwHead(f, u, v, 2);
      badge(75, 75, 18.5, '#0b0c0d')(k, f);
      k.plate(f, [147, 59, 155, 91], 0, 0.6, k.p.black, [], 1.5);
      k.print('badge', f, [160, 150], all(seasonicBadge(75, 75, 18.5, false), uprightWord('VERTEX', 151, 63, 87, 3.8, WHITE, 1, 'italic 900')), 1);
    },
  },
  ac: {
    fan: 'fan-up', socket: [110, 29, 142, 53], sw: [94, 31, 108, 53],
    holes: (s) => turned(hexes(5.35, 0.9, 0.65))(s, but(inRects([4, 4, 146, 82]), [71, 27.5, 146, 50], [89, 49, 146, 74], [114.5, 74, 125.5, 83])),
    ink: (g) => { area(g, '#17181a', [[94.5, 54], [140, 54], [140, 67], [136.5, 70.5], [94.5, 70.5]]); area(g, '#8d9095', [[95.2, 59.5], [139.3, 59.5], [139.3, 66.7], [136.2, 69.8], [95.2, 69.8]]); at(g, 117.5, 64.6, (c) => seasonic([-18, -3.9, 18, 3.9], WHITE)(c), Math.PI); at(g, 117, 56.9, (c) => words(c, 'Input Voltage: 100-240VAC', [-19, -1.1, 19, 1.1], WHITE, '500'), Math.PI); hybrid(81.2, 48.3, 91)(g); },
    more: (k, f) => { k.button(f, [74, 30, 88.5, 44]); },
  },
  cables: { screws: [[14, 9], [139, 9], [68, 47], [13, 74], [137, 74]],
    fan: 'fan-down',
    rows: [six([20, 30], 't', [10, 19, 41], [18, 43, 83], [8, 92, 111], [8, 111.5, 130]), six([39, 50], 't', [6, 19, 33], [6, 34, 48], [6, 49, 63], [8, 74, 92], [8, 93, 111], [8, 112, 130]), six([59, 70], 't', [6, 19, 33], [6, 35, 49], [V12, 110, 129])],
    ink: (g) => {
      group('M/B', 16, 86, 13, 18)(g);
      group('CPU/PCI-E', 89, 133, 13, 20)(g);
      group('Peripheral-IDE/SATA/Molex', 16, 67, 73, -38, WHITE, 1.7)(g);
      group('12VHPWR', 108, 133, 73, -20, WHITE, 1.7)(g);
      line(g, WHITE, 0.3, [[89, 32], [71, 32], [71, 53]]);
      seasonic([21, 75.5, 56, 83.5], WHITE)(g);
      vertexName([97, 74, 129, 83], WHITE)(g);
    },
  },
  near: vertexSide('fan-up'),
  far: vertexSide('fan-down'),
  top: acUp(150, seasonicLabel([6.5, 75, 142, 143], `GX-${w}`, w, (r) => seasonic(r, WHITE), (r) => vertexName(r, WHITE), `VERTEX GX-${w}`, w === 1200 ? rated('100-240Vac  15-7.5 A  50-60 Hz', '25 25 100 0.3 3', '125 1200 3.6 15') : undefined)),
});

const honeycomb = ([a, b, c, d]: Rect): Draw => (g) => {
  g.save();
  g.beginPath();
  g.rect(a, b, c - a, d - b);
  g.clip();
  for (let j = 0; b + j * 3.1 < d + 3; j++) for (let i = 0; a + i * 3.6 < c + 3; i++) { const p = [0, 1, 2, 3, 4, 5, 6].map((n): Pt => [a + i * 3.6 + (j % 2) * 1.8 + 1.9 * Math.sin((n * Math.PI) / 3), b + j * 3.1 + 1.9 * Math.cos((n * Math.PI) / 3)]); 
    // Bright in the middle and gone at the ends.
    g.globalAlpha = 0.12 + 0.6 * Math.max(0, 1 - Math.hypot((p[0]![0] - (a + c) / 2) / ((c - a) * 0.42), (p[0]![1] - (b + d) / 2) / ((d - b) * 0.62)));
    line(g, '#8a877c', 0.22, p);
  }
  g.restore();
};
const mweAc = {
  fan: 'fan-up' as const, socket: [104, 30, 136, 54] as Rect, sw: [87, 31, 101, 51] as Rect,
  holes: (s: Pt) => hexes(3.5, 0.85)(s, but(inRects([7, 13, 144, 79]), [85, 28, 139, 57])),
  more: lip(14, 136, 10, true, 86, [22, 126]),
};
const mweGold = (w: number): PsuSpec => ({
  steel: '#202124',
  fan: {
    ac: 'top', at: [75, 80, 58, 7],
    holes: (s) => hexes(3.3, 0.6)(s, but(inRects([9, 14, 141, 146]), [16, 21, 28, 33], [122, 21, 134, 33], [16, 127, 28, 139], [122, 127, 134, 139])),
    ink: (g) => { g.strokeStyle = '#4a4c50'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(6, 14); g.quadraticCurveTo(75, 9, 144, 14); g.lineTo(144, 146); g.quadraticCurveTo(75, 151, 6, 146); g.closePath(); g.stroke(); },
    more: (k, f) => { cornerScrews([22, 27], [128, 27], [22, 133], [128, 133])(k, f); k.print('badge', f, [150, 160], coolerMaster(75, 80, 30, 24, '#c9cbce', '#5b5d61'), 0.8); },
  },
  ac: mweAc,
  cables: { screws: [[9, 8], [112, 8], [9, 70], [112, 69]],
    fan: 'fan-down',
    rows: [
      { at: [8, 18], tab: 'l', upright: 1, s: [[V12, 17, 36]] },
      ...[47, 66, 86, 106].map((x): Row => ({ at: [x, x + 11], tab: 'l', upright: 1, s: [[8, 17, 36.5]] })),
      ...[12, 27, 42].map((x): Row => ({ at: [x, x + 6], tab: 'l', upright: 1, s: [[5.1, 42, 65]] })),
      six([42, 53], 'b', [10, 54, 76], [18, 77, 117]),
    ],
    ink: (g) => {
      const c = '#9aa9bd';
      label(g, '12V-2x6', 12, 13.5, 2, c);
      label(g, '8P PCIE/CPU', 84, 13.5, 2, c);
      label(g, '5P SATA/HDD', 31, 69, 2, c);
      label(g, '10P M/B', 65, 61.5, 2, c);
      label(g, '18P M/B', 97, 61.5, 2, c);
      line(g, c, 0.3, [[42, 13.5], [73, 13.5]], [[95, 13.5], [116, 13.5]], [[14, 69], [20, 69]], [[43, 69], [49, 69]], [[54, 61.5], [58, 61.5]], [[72, 61.5], [90, 61.5]], [[104, 61.5], [117, 61.5]]);
    },
    more: lip(14, 136, 10, false, 86, [20, 130]),
  },
  near: {
    fan: 'fan-down',
    ink: (g) => {
      block(g, '#17181a', [0, 14, 160, 76]);
      honeycomb([0, 14, 160, 76])(g);
      coolerMaster(37.5, 44.5, 22, 17.5, '#d6d8da', '#1c1d1f')(g);
      words(g, 'MWE GOLD', [57, 39.5, 118, 48.5], '#8a4aa6', '900');
      words(g, 'V3', [124, 42.5, 133, 48.5], '#8a4aa6', '600');
      words(g, `${w}W`, [97, 53, 133, 63], '#cfd1d4', '900');
      shellSeam(9.5, 160, [68, 93], false)(g);
    },
  },
  far: { fan: 'fan-up', ink: spec([0, 13, 160, 76], `MWE GOLD ${w} V3`, w, '#17181a', '#b9bbbf', '#e0c23a') },
});

const mwe1050: PsuSpec = {
  fan: {
    ac: 'left', at: [91, 75, 67, 5],
    holes: () => opening(cutRect([24, 9, 158, 142], 13)),
    more: (k, f) => { wireOct(91, 75.5, 15, 64, 9, 66)(k, f); shellScrews([8, 25], [175, 20], [8, 131], [175, 135])(k, f); k.print('badge', f, [180, 150], coolerMaster(90, 76, 32, 25, '#c9cbce', '#5b5d61', -Math.PI / 2), 1.3); },
  },
  // Square-on in Cooler Master's gallery of the white one, which has the same shell.
  ac: {
    fan: 'fan-down', socket: [7.6, 31, 38.5, 54.8], sw: [39.6, 32.7, 54.3, 53.2], oFirst: true,
    holes: (s) => hexes(3.5, 0.72)(s, but(inRects([7, 5.6, 143, 8.6], [56, 8.6, 143, 57], [40, 56, 143, 59], [7, 59, 143, 74.5], [12, 74.5, 138, 78]), [24.5, 0, 34.5, 10])),
    ink: coolerMaster(30, 18.8, 23, 18, '#9a9da2', '#202124'),
  },
  cables: {
    fan: 'fan-down',
    screws: [[29, 59.5], [82, 33], [105, 59]],
    rows: [
      ...([34, 49.5, 64.5, 80] as const).map((u): Row => ({ at: [u, u + 6.4], tab: 'l', upright: 1, s: [[5.1, 53.5, 76.5]] })),
      six([65, 76.5], 't', [8, 90, 109.5]), six([40, 51], 't', [8, 22, 41], [8, 44, 63], [8, 66, 85], [8, 90, 109]), six([15, 26], 't', [10, 19, 42.5], [18, 45.5, 87], [V12, 90, 110]),
    ],
    ink: (g) => {
      for (const [t, x] of [['10P M/B', 31], ['18P M/B', 66], ['12V-2x6', 100]] as const) label(g, t, x, 6.5, 1.8, '#5c5f65');
      line(g, '#5c5f65', 0.25, [[19, 8.5], [19, 6.5], [25, 6.5]], [[37, 6.5], [60, 6.5]], [[72, 6.5], [93, 6.5]], [[107, 6.5], [110, 6.5], [110, 8.5]], [[20, 36], [20, 30], [55, 30]], [[73, 30], [112.5, 30], [112.5, 78]]);
      label(g, '8P PCIE/CPU', 64, 30, 1.8, '#5c5f65');
    },
  },
  near: {
    fan: 'fan-down',
    ink: (g) => {
      const grey = '#777a80';
      block(g, '#0c0d0e', [0, 16.2, 180, 81.6]);
      // Slants along both edges, hair-thin at first, then broad, then a solid band.
      for (const [y0, y1] of [[16.2, 24.1], [81.6, 73.4]] as Pt[]) {
        for (let i = 0; i < 18; i++) line(g, grey, 0.34, [[25.4 + i * 2.06, y0], [34.6 + i * 2.06, y1]]);
        for (let i = 0; i < 13; i++) area(g, grey, [[62.4 + i * 3.72, y0], [64.8 + i * 3.72, y0], [73.8 + i * 3.72, y1], [71.4 + i * 3.72, y1]]);
        area(g, grey, [[110.8, y0], [180, y0], [180, y1], [119.8, y1]]);
      }
      coolerMaster(24.4, 48.8, 26.3, 20.8, grey, '#141517')(g);
      words(g, 'MWE', [70, 38.8, 92.7, 48.2], grey, '700', COND);
      words(g, 'GOLD', [70, 50.3, 92.7, 59.4], '#d9bb2f', '600', COND);
      words(g, '1050', [94.8, 38.8, 134.2, 59.4], grey, '500', COND);
      words(g, 'V2', [137, 50.3, 147, 59.4], grey, '500', COND);
      words(g, 'FULLY MODULAR', [95.4, 62.2, 138.6, 66.4], grey, '500', COND);
    },
  },
  far: {
    fan: 'fan-up',
    ink: (g) => {
      const ink = '#b9bbbf';
      block(g, '#0c0d0e', [0, 9.5, 180, 76]);
      words(g, '1050W', [2, 13, 39, 20.5], ink, '700', COND);
      words(g, 'MODEL: MPE-A501-AFCAG', [48, 17.2, 130, 20.6], ink, '500');
      words(g, 'Switching Power Supply', [132.5, 12.8, 175, 15.6], ink, '500');
      // The ratings, as printed.
      const [x0, x1] = [2, 67];
      const v = [24, 28, 31, 34.5, 40.5, 45, 50.5, 56];
      for (const y of [24, 28, 34.5, 40.5, 45, 50.5, 56]) line(g, ink, 0.2, [[y === 28 ? 24.5 : x0, y], [x1, y]]);
      line(g, ink, 0.2, [[x0, 24], [x0, 56]], [[24.5, 24], [24.5, 56]], [[x1, 24], [x1, 56]]);
      for (const x of [32.6, 41, 50, 58.6]) line(g, ink, 0.2, [[x, 34.5], [x, x === 32.6 ? 45 : 50.5]]);
      for (const [t, y] of [['AC INPUT', 27], ['DC OUTPUT', 37.5], ['TOTAL POWER', 48]] as [string, number][]) words(g, t, [3, y - 0.9, 3 + t.length * 1.6, y + 0.9], ink, '600');
      label(g, '100-240V~, 13-6A, 50-60Hz', 45.8, 26, 1.7, ink, '500');
      label(g, '200-240V~, 6A, 50-60Hz', 45.8, 31.3, 1.7, ink, '500');
      [28.5, 36.8, 45.5, 54.3, 62.8].forEach((x, i) => {
        label(g, ['+5V', '+3.3V', '+12V', '-12V', '+5VSB'][i]!, x, 37.5, 1.7, ink, '600');
        label(g, ['20A', '20A', '87.5A', '0.3A', '3A'][i]!, x, 42.8, 1.7, ink, '500');
        if (i !== 1) label(g, ['120W', '', '1050W', '3.6W', '15W'][i]!, i ? x : 32.6, 47.8, 1.7, ink, '500');
      });
      label(g, '1050W', 45.8, 53.3, 1.7, ink, '500');
      // Warnings, the maker's line and two rows of approval marks.
      for (let i = 0; i < 8; i++) line(g, ink, i % 3 ? 0.35 : 0.6, [[72, 25 + i * 2], [i === 7 ? 95 : 176 - ((i * 13) % 17), 25 + i * 2]]);
      block(g, '#8d9095', [71, 42, 177, 47.5]);
      words(g, 'MADE IN CHINA  Cooler Master Technology Inc.', [73, 43.6, 134, 45.8], '#0c0d0e', '600');
      for (const x of [72, 80, 91, 101]) outline(g, ink, 0.4, [x, 53, x + 6.4, 59.4], x === 80 ? 0.4 : 3.2);
      for (const x of [94.2, 95.6]) line(g, ink, 0.4, [[x - 20, 57.4], [x - 19, 55], [x - 18, 57.4], [x - 20, 57.4]]);
      for (const [t, r] of [['CE', [124, 53, 131, 59.4]], ['UK', [132.5, 53, 139, 55.9]], ['CA', [132.5, 56.5, 139, 59.4]], ['FC', [72, 66, 80, 72]], ['EAC', [82, 66, 90, 72]]] as [string, Rect][]) words(g, t, r, ink, '600');
      line(g, ink, 0.6, [[94, 72], [98.3, 66.4], [102.6, 72], [94, 72]]);
      for (const x of [106, 115, 126]) outline(g, ink, 0.4, [x, 66, x + 6.4, 72.4], 3.2);
      outline(g, ink, 0.4, [134.6, 66.4, 138, 71], 0.3);
      line(g, ink, 0.3, [[133.4, 66], [139.4, 72]], [[139.4, 66], [133.4, 72]]);
      outline(g, ink, 0.9, [142, 54, 156, 70], 1.6);
      line(g, ink, 1.3, [[152.5, 58], [147, 58], [147, 61.6], [151.4, 61.6], [151.4, 65.8], [145.6, 65.8]]);
      eighty([160, 49.5, 177, 73], '#e0b32a')(g);
    },
  },
};

const v850side: Side = {
  fan: 'fan-down',
  ink: (g) => {
    // A broad C raised in the sheet, the name in its mouth.
    pressed([[[8, 10], [92, 10], [92, 22], [33, 22], [30, 25], [30, 35], [37, 39], [92, 39], [92, 50], [33, 50], [8, 38]]], false, 1.1)(g);
    shellSeam(5, 100)(g);
    shellSeam(54, 100)(g);
    coolerMaster(43.5, 30, 14.5, 12.5, '#9a9da2', '#2a2c2f')(g);
    words(g, 'V850', [53, 26.5, 72, 34.5], '#8d9096', '700', COND);
    for (let i = 0; i < 4; i++) { const y = 41 + i * 2.6; area(g, '#8d9096', [[6, y - 0.8], [6 + (50.8 - y) * 2.2, 50], [2 + (50.8 - y) * 2.2, 50], [6, y + 0.8]]); }
  },
};
const v850: PsuSpec = {
  steel: '#212326',
  fan: {
    ac: 'top', at: [62, 50, 44, 7, undefined, 15],
    holes: () => opening(cutRect([20, 8, 104, 92], 15)),
    more: (k, f) => { wireOct(62, 50, 14, 39, 5, 42)(k, f); k.print('badge', f, [125, 100], coolerMaster(61.5, 50.5, 31, 23, '#c9cbce', '#5b5d61'), 1.3); },
  },
  ac: {
    fan: 'fan-down', socket: [83, 21, 115, 45], flip: true, sw: [88, 11, 109, 20], oFirst: true,
    holes: (s) => hexes(3.6, 0.9)(s, but(inRects([5, 4, 85, 58]), [80, 18, 125, 48])),
    ink: coolerMaster(99, 53, 18, 13, '#8d9096', '#212326'),
  },
  cables: { screws: [[23, 41], [119, 41]],
    fan: 'fan-down',
    rows: [six([14, 24], 't', [10, 10, 33], [8, 44, 62], [8, 63, 81], [8, 82, 100], [8, 101, 119]), six([27, 38], 'b', [18, 10, 50], [V12, 55, 75], [6, 76, 90], [6, 91, 105], [6, 106, 119])],
    ink: (g) => { for (const [s, x, y, half] of [['10P M/B', 21.4, 5.4, 6.4], ['8P PCIE/CPU', 81, 5.4, 9.3], ['18P M/B', 30, 46.7, 6.4], ['12VHPWR', 65, 44.7, 7], ['6P HDD/SATA', 97.7, 44.7, 9.8]] as const) words(g, s, [x - half, y - 1.7, x + half, y + 1.7], '#b4bcc5', '500', COND); },
  },
  near: v850side,
  far: { ...v850side, fan: 'fan-up' },
  top: spec([8, 16, 92, 108], 'V850 SFX GOLD', 850, '#1b1d20', '#b9bbbf', '#e0c23a'),
};

/** be quiet!'s own lettering, traced from the logo on its site: "be" and "quiet!", in a box of 1112 x 258. */
const BQ_BE =
  'M82 92H121V146H165C212 146 232 176 232 220S212 295 165 295H82ZM121 178V263H152C180 263 190 248 190 220S180 178 150 178Z' +
  'M381 146H320C268 146 247 176 247 220S268 295 320 295H381V264H325C300 264 291 256 291 237H381V205H291C291 186 300 177 325 177H381Z';
const BQ_QUIET =
  'M594 146H520C466 146 445 176 445 220S466 295 520 295H555V350H594ZM555 178V263H525C496 263 485 248 485 220S496 178 525 178Z' +
  'M628 146H667V230C667 254 676 263 700 263H726V146H765V295H690C646 295 628 272 628 230ZM801 92H842V128H801ZM801 146H842V295H801Z' +
  'M1001 146H940C888 146 867 176 867 220S888 295 940 295H1001V264H945C920 264 911 256 911 237H1001V205H911C911 186 920 177 945 177H1001Z' +
  'M1040 92H1080V146H1122V175H1080V235C1080 257 1088 266 1108 266H1122V295H1095C1056 295 1040 276 1040 235V175H1012V146H1040Z' +
  'M1151 92H1194V242H1151ZM1151 259H1194V295H1151Z';
/** The name `w` mm wide with the top left of its "b" at (x, y); `be` in another colour where it is printed in two. */
const bqName = (x: number, y: number, w: number, ink: string, be = ink): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 1112, w / 1112);
    g.translate(-82, -92);
    g.fillStyle = be;
    g.fill(new Path2D(BQ_BE), 'evenodd');
    g.fillStyle = ink;
    g.fill(new Path2D(BQ_QUIET), 'evenodd');
  });

const EARS: Pt[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
/** The fan's round opening with a drop-shaped dimple about each of the grille's four screws. */
const bqOpening = (): Draw => (g) => {
  circle(80, 75, 66)(g);
  for (const [x, y] of EARS) {
    circle(80 + x * 53.5, 75 + y * 53.5, 7.2)(g);
    // The dimple widens into the opening.
    area(g, '#000', [[80 + x * 48, 75 + y * 58.8], [80 + x * 58.8, 75 + y * 48], [80 + x * 53, 75 + y * 37], [80 + x * 37, 75 + y * 53]]);
  }
};
const bqGrille = (ring: string) => (k: PsuKit, f: Frame) => {
  const m = k.paint('#17181a', { roughness: 0.35, metalness: 0.4 });
  for (let i = -8; i <= 8; i++) { const x = Math.sqrt(66 ** 2 - (i * 7.2) ** 2); k.wire(f, [80 - x, 75 + i * 7.2], [80 + x, 75 + i * 7.2], 2, -0.9, m); }
  const band = new THREE.RingGeometry(60, 63, 96);
  band.translate(80, -75, -2.8);
  k.put(f, band, k.paint(ring, { roughness: 0.4 }));
  k.ring(f, 80, 75, 64.8, 0.9, -1.4, m);
  for (const [x, y] of EARS) {
    // Each corner of the grille ends in a flat ear, held by the fan's screw at the bottom of its dimple.
    const [u, v] = [80 + x * 53, 75 + y * 53];
    k.disc(f, u + x * 0.5, v + y * 0.5, 7.6, -2.2, -1.9, k.p.steel);
    k.disc(f, u, v, 5, -1.9, -1.2, m);
    k.wire(f, [u - x * 1.5, v + y * 3], [u - x * 12.5, v - y * 3.5], 2.2, -1.1, m);
    k.wire(f, [u + x * 3, v - y * 1.5], [u - x * 2.5, v - y * 13], 2.2, -1.1, m);
    k.screwHead(f.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -1.2)), u, v, 3);
    k.screwHead(f, x < 0 ? 5 : 154, y < 0 ? 18 : 132, 2);
  }
};
/**
 * be quiet!'s specification label, 123.5 x 65 mm, as read on a Pure Power 12 1000W. The amps are the ones its site gives
 * for each wattage; the warnings and small print are grey lines.
 */
const bqLabel = ([x0, y0]: Pt, name: string, w: number, model: string, amps: string[], ac: string): Draw => (g) =>
  at(g, x0, y0, () => {
    const cell = (s: string, x: number, y: number, h = 1.6) => label(g, s, x, y, h, WHITE, '600');
    block(g, '#101113', [0, 0, 123.5, 65], 1.6);
    outline(g, '#4a4c50', 0.25, [0, 0, 123.5, 65], 1.6);
    bqName(2.6, 3, 17.6, '#ee7f1a', WHITE)(g);
    words(g, 'PURE', [26, 3.6, 37.6, 7.2], WHITE, '800');
    words(g, name, [39, 3.6, 40.5 + name.length * 2.3, 7.2], WHITE, '400');
    words(g, `Model: ${model}`, [84, 4.4, 115, 7.6], WHITE, '500');
    words(g, 'Switching Power Supply | ATX 3.1', [84, 9.2, 111, 11], WHITE, '400');
    // The ratings.
    const [l, m, r, t] = [2.6, 19.2, 71.6, 13];
    const col = (r - m) / 5;
    const rows = [0, 4.7, 9.4, 14.1, 18.4, 22.6].map((v) => t + v);
    outline(g, WHITE, 0.4, [l, t, 120, rows[5]!]);
    for (const v of rows.slice(1, 4)) line(g, WHITE, 0.3, [[l, v], [r, v]]);
    line(g, WHITE, 0.3, [[m, rows[4]!], [r, rows[4]!]], [[m, t], [m, rows[5]!]], [[r, t], [r, rows[5]!]]);
    for (const i of [1, 2, 3, 4]) line(g, WHITE, 0.3, [[m + i * col, rows[1]!], [m + i * col, i === 1 ? rows[3]! : rows[4]!]]);
    const mid = (l + m) / 2;
    cell('AC Input', mid, t + 2.4);
    cell('DC Output', mid, t + 7);
    cell('Max. Current', mid, t + 11.8);
    cell('Max. Combined', mid, t + 17, 1.45);
    cell('Power', mid, t + 19.8);
    cell(ac, (m + r) / 2, t + 2.4);
    ['3.3V', '5V', '12V', '-12V', '5VSB'].forEach((s, i) => { cell(s, m + (i + 0.5) * col, t + 7); cell(amps[i]!, m + (i + 0.5) * col, t + 11.8); });
    cell('120W', m + col, t + 16.2);
    [`${w}W`, '3.6W', '15W'].forEach((s, i) => cell(s, m + (i + 2.5) * col, t + 16.2));
    cell(`${w}W`, (m + r) / 2, t + 20.5, 2.1);
    // The approval marks.
    block(g, '#d9dcdf', [74, 15.4, 89.5, 23.2], 0.4);
    block(g, '#3b78c2', [74.6, 20.6, 81, 22.8], 0.6);
    outline(g, '#3b78c2', 0.7, [92.4, 15.4, 100, 23], 3.8);
    area(g, '#3b78c2', [[96.2, 16.8], [98.2, 20.2], [94.2, 20.2]]);
    eighty([103.4, 15, 109.4, 23.6])(g);
    words(g, 'UK', [74.4, 27, 79.6, 29.4], WHITE, '800');
    words(g, 'CA', [74.4, 30, 79.6, 32.4], WHITE, '800');
    words(g, 'EAC', [83, 27.4, 88.4, 32.4], WHITE, '700', COND);
    words(g, 'FC', [92, 27, 97.4, 31.6], WHITE, '800');
    words(g, 'CE', [101.4, 27.4, 109, 32.4], WHITE, '500');
    line(g, WHITE, 0.4, [[112, 26.6], [117, 31.6]], [[117, 26.6], [112, 31.6]], [[112.4, 27.4], [113, 31.4], [116, 31.4], [116.6, 27.4]]);
    // Warnings in three languages, the serial number and the small print.
    const text = (x: number, y: number, long: number, n: number, step: number, h: number) => {
      for (let i = 0; i < n; i++) {
        let u = x;
        const end = x + long * (i === n - 1 ? 0.7 : 1);
        for (let j = 0; u < end; j++) { const q = Math.min(1.2 + ((j * 7 + i * 5) % 6) * 0.75, end - u); block(g, '#85888d', [u, y + i * step, u + q, y + i * step + h], 0.2); u += q + 0.7; }
      }
    };
    text(2.6, 37.4, 68, 1, 2.6, 1.1);
    text(2.6, 40.2, 55, 3, 2.7, 1.1);
    text(2.6, 48.6, 55, 3, 2.6, 1.1);
    text(60.4, 38.8, 59, 4, 2.8, 1.1);
    text(60.4, 52.4, 46, 2, 2, 0.8);
    text(60.4, 57, 42, 4, 1.8, 0.8);
    block(g, '#e9eaeb', [1.4, 56, 58, 64.2], 0.4);
    for (let u = 8, i = 0; u < 52; u += 0.8 + ((i * 7) % 3) * 0.22, i++) block(g, '#17181a', [u, 57.2, u + 0.22 + ((i * 5) % 3) * 0.13, 61.6]);
    for (const u of [105.4, 111.8]) outline(g, WHITE, 0.3, [u, 56, u + 5, 61], 2.5);
  });
/** The casing's halves meeting on a long side, with a square tab and a nick near each end. */
const bqSeam = (y: number, tab: Pt, d: 1 | -1): Draw => (g) => {
  const [a, b, q] = [tab[0], tab[1], 4.8 * d];
  const run: Pt[] = [[0, y], [a, y], [a, y + q * 0.75], [a + 1.1, y + q], [b - 1.1, y + q], [b, y + q * 0.75], [b, y], [160, y]];
  line(g, 'rgba(255,255,255,0.2)', 0.4, run.map(([u, v]): Pt => [u, v + 0.65]));
  line(g, '#030304', 0.85, run);
  for (const u of [7.5, a, b, 152.5]) block(g, '#030304', [u - 0.6, Math.min(y, y - 1.8 * d), u + 0.6, Math.max(y, y - 1.8 * d)]);
};
/** The name pressed out of the sheet: only its edges catch the light. */
const bqPressed = (x: number, y: number, frame: Rect): Draw => (g) => {
  const [a, b, c, d] = frame;
  outline(g, 'rgba(255,255,255,0.15)', 0.5, [a, b + 0.5, c, d + 0.5], 2);
  outline(g, 'rgba(0,0,0,0.55)', 0.5, frame, 2);
  bqName(x - 0.4, y - 0.4, 112.5, 'rgba(0,0,0,0.85)')(g);
  bqName(x + 0.45, y + 0.45, 112.5, 'rgba(255,255,255,0.22)')(g);
  g.globalCompositeOperation = 'destination-out';
  bqName(x, y, 112.5, '#000')(g);
  g.globalCompositeOperation = 'source-over';
};
/** The mains end of the Pure Power 12 as measured with the fan up; it is drawn fan down, as its socket stands. */
const PP12_HOLES = but(inRects([12, 7, 114, 11.5], [10, 10, 114, 15], [3.6, 14, 114, 62], [10, 62, 114, 80.5]), [94.3, 25, 150, 54], [105, 24, 150, 66.5]);
const pp13 = (w: number): PsuSpec => ({
  steel: '#191a1d',
  fan: {
    ac: 'left', at: [80, 75, 64, 7, undefined, 20, true], holes: bqOpening,
    more: (k, f) => { bqGrille('#d9dbde')(k, f); k.print('hub', f, [160, 150], (g) => at(g, 80, 75, bqName(-13, -2.4, 26, WHITE), -Math.PI / 2), -5.9); },
  },
  ac: {
    // Seen with the fan down, the way its socket and print stand.
    fan: 'fan-down', socket: [10, 31, 40, 55], sw: [42.7, 32.4, 57, 53.4],
    holes: (s) => hexes(5.05, 0.9)(s, inRects([9, 64.5, 142, 78.5], [70, 4.5, 142, 66])),
    ink: (g) => { block(g, '#2b2c2f', [10.4, 56.2, 42, 60.6]); words(g, '100-240Vac', [12, 57.5, 25, 59.4], WHITE, '500'); bqName(28.4, 57.1, 11, WHITE)(g); },
  },
  cables: { screws: [[13, 67], [138, 67], [77, 49]],
    fan: 'fan-down',
    rows: [
      { at: [14, 25], tab: 'l', upright: 1, s: [[20, 17, 62]] }, { at: [34, 45], tab: 'l', upright: 1, s: [[8, 17, 40], [8, 43, 62]] }, { at: [52, 63], tab: 'l', upright: 1, s: [[8, 17, 40]] },
      ...[70, 88].map((x): Row => ({ at: [x, x + 11], tab: 'l', upright: 1, s: [[12, 17, 45]] })),
      ...[101, 111].map((x): Row => ({ at: [x, x + 6], tab: 'r', upright: 1, s: [[5.1, 17, 45]] })),
      { at: [123, 134], tab: 'l', upright: 1, s: [[V12, 17, 38]] },
    ],
    ink: (g) => { for (const [s, x, y] of [['MB', 19.5, 13], ['P8', 39.5, 13], ['P8', 57.5, 13], ['PCIe', 75.5, 13], ['PCIe', 93.5, 13], ['DRIVES', 109, 13], ['PCIe 5.1', 130, 13], ['MB', 39.5, 66]] as const) label(g, s, x, y, 2.6, WHITE, '500'); label(g, '600W', 128.5, 41.5, 1.8, WHITE); },
  },
  far: { fan: 'fan-down', ink: (g) => { bqPressed(24.2, 38, [12, 15, 149, 81])(g); bqSeam(10, [72, 88.5], -1)(g); } },
  near: { fan: 'fan-down', ink: (g) => { bqLabel([16.5, 16.5], 'POWER 13 M', w, `${w}W`, [w < 800 ? '20A' : '22A', w < 800 ? '20A' : '22A', w < 800 ? '62.5A' : w < 900 ? '70.9A' : '83.4A', '0.3A', '3A'], `100 - 240Vac   50 - 60Hz   ${w < 800 ? '10 - 5A' : '12 - 6A'}`)(g); bqSeam(10, [72, 88.5], -1)(g); } },
});
const pp12: PsuSpec = {
  steel: '#191a1d',
  fan: {
    ac: 'right', at: [80, 75, 64, 7, undefined, 20, true], holes: bqOpening,
    more: (k, f) => { bqGrille('#141517')(k, f); k.print('hub', f, [160, 150], bqName(67, 72.6, 26, WHITE), -5.9); },
  },
  ac: {
    fan: 'fan-down', socket: [11.8, 25.5, 34.2, 56.5], ears: 'v', sw: [38.4, 33, 52.6, 54],
    holes: (s) => hexes(4.03, 0.95)(s, (x, y) => PP12_HOLES(150 - x, 86 - y)),
    ink: (g) => at(g, 150, 86, () => {
      block(g, '#33342f', [121, 13.4, 135, 17.2], 0.4);
      words(g, '100-240Vac', [122, 14.4, 134, 16.2], WHITE, '600');
      block(g, '#33342f', [121, 73.6, 135, 77.4], 0.4);
      bqName(122, 74.3, 12, '#ee7f1a', WHITE)(g);
      for (const r of [[104.4, 0, 105.4, 1.8], [123.4, 0, 124.4, 1.8], [0, 4.6, 1.4, 5.6], [0, 81.4, 1.4, 82.4], [148.4, 4.6, 150, 5.6], [148.4, 82, 150, 83]] as Rect[]) block(g, '#050506', r);
    }, Math.PI),
  },
  cables: { fan: 'fan-up', hole: [22, 47] },
  far: { fan: 'fan-up', ink: (g) => { bqPressed(24.3, 28, [12, 5, 149, 71])(g); bqSeam(76, [72, 89.5], 1)(g); }, more: cornerScrews([155.3, 40]) },
  near: { fan: 'fan-down', ink: (g) => { bqLabel([16.5, 16.5], 'POWER 12', 850, 'L12-850W', ['22A', '22A', '70.9A', '0.3A', '3A'], '100 - 240Vac   50 - 60Hz   12 - 6A')(g); bqSeam(10, [71, 88], -1)(g); } },
};

const nzxtSide = (which: 'near' | 'far', w: number): Side => ({
  fan: 'fan-down',
  ink: (g) => {
    words(g, 'NZXT', [15, 34, 68, 48], '#6b6d73', '800');
    words(g, `C${w}`, [81, 34, 145, 48], '#6b6d73', '800');
    line(g, '#383a3e', 0.5, [[0, 10], [160, 10]]);
  },
  // The end of the lighter strip, folded round from the fan side.
  more: (k, f) => k.box(f, which === 'far' ? [4, 74, 17, 85.8] : [143, 74, 156, 85.8], 0, 0.6, k.paint('#77736f', { metalness: 0.6, roughness: 0.45 })),
});
const nzxtWarn = (y: number): Draw => (g) => {
  area(g, GREY, [[27.8, y + 2.2], [30.4, y - 2.5], [30.8, y - 2.5], [33.4, y + 2.2]]);
  block(g, '#17181a', [30.35, y - 1.2, 30.85, y + 0.7]);
  block(g, '#17181a', [30.35, y + 1.1, 30.85, y + 1.6]);
  words(g, 'DO NOT USE MODULAR CABLES FROM OTHER POWER SUPPLIES', [37, y - 0.9, 121, y + 0.9], GREY, '600');
};
const nzxtC = (w: number): PsuSpec => ({
  steel: '#1f2023',
  fan: {
    ac: 'left', at: [73, 75, 66, 9],
    holes: (s) => hexes(9, 1.9)(s, (x, y) => inRects([7, 9, 139, 141])(x, y) && Math.hypot(Math.abs(x - 72.5) - 60, Math.abs(y - 75) - 60) > 9),
    more: (k, f) => {
      cornerScrews([12.5, 15], [132.5, 15], [12.5, 135], [132.5, 135])(k, f);
      k.box(f, [143, 0, 156, 150], 0, 0.6, k.paint('#77736f', { metalness: 0.6, roughness: 0.45 }));
      k.print('strip', f, [160, 150], uprightWord('NZXT', 150, 66, 90, 4.5, '#55524f', 1, '800'), 0.7);
    },
  },
  ac: {
    fan: 'fan-up', socket: [109, 29, 140, 52], sw: [93, 30, 107, 50],
    holes: (s) => turned(hexes(4.03, 1))(s, but(inRects([7, 13, 143, 83]), [75, 26, 143, 57])),
    ink: (g) => { at(g, 83.8, 51.3, () => words(g, 'ZERO FAN', [-6.4, -0.95, 6.4, 0.95], GREY, '600'), Math.PI); for (const [t, x] of [['OFF', 80], ['ON', 88.3]] as const) { at(g, x, 45.8, () => label(g, t, 0, 0, 1.7, GREY, '600'), Math.PI); block(g, GREY, [x - 1.8, 47.4, x + 1.8, 48.1]); block(g, GREY, [x - 1, 48, x + 1, t === 'ON' ? 49.3 : 48.7]); } },
    more: (k, f) => { lip(12, 138, 9, true, 86, [20, 76, 130])(k, f); k.button(f, [77, 29.5, 90.5, 43], true); },
  },
  cables: { screws: [[9, 51], [138, 51]],
    fan: 'fan-down',
    rows: [six([15, 26], 't', [18, 12, 51], [10, 53, 76], [8, 77, 97], [8, 100, 119], [8, 122, 142]), six([35, 47], 't', [6, 11, 26], [6, 27, 41], [6, 42, 57], [6, 58, 73], [8, 77, 97], [8, 100, 119], [V12, 122, 142])],
    ink: (g) => {
      group('MOTHERBOARD 20+4', 12, 76, 7.5, 0, GREY)(g);
      group('CPU & PCI-E', 78, 142, 7.5, 0, GREY)(g);
      group('PERIPHERAL & SATA', 11, 73, 58, 0, GREY)(g);
      group('CPU & PCI-E', 77, 119, 58, 0, GREY)(g);
      label(g, '12V-2x6', 132, 58, 1.8, GREY);
      nzxtWarn(70)(g);
    },
    more: (k, f) => {
      lip(12, 138, 8, false, 86, [20, 76])(k, f);
      k.print('seal', f, [150, 86], (g) => { block(g, '#1b1c1f', [125.8, 74.9, 135.4, 84.4]); words(g, 'NZXT', [126.6, 77.3, 134.6, 79.9], WHITE, '800'); for (const y of [81.3, 82.8]) words(g, y < 82 ? 'WARRANTY VOID' : 'IF REMOVED', [y < 82 ? 126.4 : 127.6, y - 0.5, y < 82 ? 134.8 : 133.6, y + 0.5], WHITE, '600'); }, 0.85);
    },
  },
  near: nzxtSide('near', w),
  far: nzxtSide('far', w),
  top: acUp(150, nzxtLabel([11, 70.5, 137, 132], w, { 1000: rated('100V-240V~ 13A 50Hz-60Hz', '22 22 83.3 - 3', '120 1000 - 15'), 1200: rated('100V-240V~ 14A 50Hz-60Hz', '22 22 100 - 3', '120 1200 - 15') }[w])),
});
const coreSideNzxt: Side = {
  fan: 'fan-down',
  ink: (g) => {
    words(g, 'NZXT', [11, 35, 71, 51], '#6b6d73', '800');
    words(g, 'C750 CORE', [77, 44, 134, 52], '#6b6d73', '700');
    line(g, '#383a3e', 0.5, [[0, 10], [61, 10], [63.5, 6], [83.5, 6], [86, 10], [150, 10]]);
  },
};
const c750: PsuSpec = {
  steel: '#212225',
  fan: { ac: 'left', at: [75, 75, 66, 9], holes: (s) => hexes(9, 1.5)(s, (x, y) => inRects([7, 7, 143, 143])(x, y) && Math.hypot(Math.abs(x - 75) - 60, Math.abs(y - 75) - 60) > 9), more: cornerScrews([15, 15], [135, 15], [15, 135], [135, 135]) },
  ac: {
    fan: 'fan-down', socket: [9, 31, 42, 58], flip: true, sw: [45, 34, 60, 56],
    holes: (s) => hexes(3.75, 0.95)(s, but(inRects([62, 7, 146, 62], [5, 62, 146, 81]), [127, 40, 145, 61])),
    ink: (g) => label(g, 'ZERO RPM FAN', 135.5, 59.5, 1.3, GREY),
    more: (k, f) => { k.button(f, [129, 42.5, 142, 56.5]); },
  },
  cables: { screws: [[7, 50]],
    fan: 'fan-down',
    rows: [six([18, 29], 't', [10, 11, 33], [18, 34, 74], [V12, 76, 96], [8, 99, 118], [8, 118.5, 137]), six([37, 48], 'b', [6, 15, 29.5], [6, 30, 44.5], [6, 45, 59], [8, 99, 118], [8, 118.5, 137])],
    ink: (g) => {
      group('MOTHERBOARD 20+4', 11, 74, 10, 0, GREY)(g);
      group('12V-2x6', 76, 96, 10, 0, GREY)(g);
      group('CPU & PCI-E', 99, 137, 10, 0, GREY)(g);
      group('PERIPHERAL & SATA', 15, 59, 57, 0, GREY)(g);
      group('CPU & PCI-E', 99, 137, 57, 0, GREY)(g);
      nzxtWarn(70)(g);
      block(g, '#0c0d0e', [138, 45, 148, 54]);
      words(g, 'NZXT', [139, 47, 147, 49.5], WHITE, '800');
    },
    more: lip(20, 130, 4, false),
  },
  near: coreSideNzxt,
  far: coreSideNzxt,
  top: acUp(150, nzxtLabel([12, 66, 138, 127.5], 750)),
};

const bx1Holes = (s: Pt): Draw => TT_SLOTS(s, inRects([10, 62, 134, 77]));
const bx1: PsuSpec = {
  steel: '#26282b',
  fan: {
    ac: 'left', at: [70, 76, 58, 7],
    holes: (s) => TT_SLOTS(s, but(inRects([11, 15, 131, 136]), [49, 54, 92, 97], [8, 14, 24, 30], [116, 14, 134, 30], [8, 121, 24, 137], [116, 121, 134, 137])),
    ink: pressed([cutRect([9, 14, 133, 138], 3)], false, 0.9),
    more: (k, f) => {
      cornerScrews([17, 23], [123, 23], [17, 129], [123, 129])(k, f);
      shellScrews([4, 17], [135.5, 17], [6, 133], [135.5, 133])(k, f);
      k.plate(f, [52, 57, 88, 94], 0, 0.8, k.p.black, [], 1.5);
      k.print('badge', f, [140, 150], all((g) => { block(g, '#060607', [52.6, 57.6, 87.4, 93.4], 1); outline(g, '#6d7076', 0.5, [52.6, 57.6, 87.4, 93.4], 1); }, ttGear(70, 73, 13, SILVER), (g) => words(g, 'Thermaltake', [55, 88, 85, 92], SILVER, '700')), 0.95);
    },
  },
  ac: { fan: 'fan-down', socket: [109, 29, 136, 52], ears: 'h', sw: [84, 30, 98, 50], holes: (s) => TT_SLOTS(s, but(inRects([9, 6, 142, 82]), [78, 24, 150, 57])) },
  cables: { fan: 'fan-up', hole: [20, 30] },
  near: {
    fan: 'fan-down',
    holes: bx1Holes,
    ink: (g) => {
      block(g, '#0b0b0c', [2, 10, 138, 60], 3);
      ttGear(11, 19, 5, WHITE)(g);
      words(g, 'Thermaltake', [17, 15.5, 54, 20.5], WHITE, 'italic 800');
      words(g, 'Cool all your life', [27, 21.8, 54, 23.4], WHITE, '600');
      words(g, 'SMART SERIES', [95, 15.5, 134, 19.5], WHITE, '400');
      words(g, 'POWER SUPPLY', [111, 22, 134, 24.4], WHITE, '400');
      eighty([8, 43, 17, 56], '#b8763a')(g);
      words(g, 'SMART BX1', [22, 44, 90, 54.5], GREY, '400', COND);
      words(g, '650W', [94, 44, 133, 54.5], WHITE, '900');
      line(g, '#45484d', 0.5, [[0, 8], [64, 8], [66, 4], [76, 4], [78, 8], [140, 8]]);
    },
  },
  far: { fan: 'fan-down', holes: bx1Holes, ink: spec([2, 10, 138, 60], 'SMART BX1', 650, '#0b0b0c', '#b9bbbf', '#b8763a') },
};

const glsSide: Side = {
  fan: 'fan-up',
  ink: (g) => {
    // Pressed into the sheet: ribs above and below a wide X, a line along each edge, and the X's own arms.
    for (const s of [-1, 1]) {
      const y = (v: number) => 38 + s * v;
      const box = (a: number, b: number, c: number, d: number): Pt[] => [[a, Math.min(y(b), y(d))], [c, Math.min(y(b), y(d))], [c, Math.max(y(b), y(d))], [a, Math.max(y(b), y(d))]];
      pressed([box(20, 32, 130, 34), ...Array.from({ length: 12 }, (_, i) => box(36.5 + i * 6.8, 15.5, 40 + i * 6.8, 30)), box(31, 22, 33.5, 30), box(118, 22, 120.5, 30), box(25, 27, 27.5, 30), box(124, 27, 126.5, 30)], false, 1)(g);
      for (const m of [0, 1]) {
        const x = (u: number) => (m ? 150 - u : u);
        for (const [q, c] of [[0, 'rgba(255,255,255,0.18)'], [0.7, 'rgba(0,0,0,0.6)']] as const) line(g, c, 0.6, [[x(7), y(32 + q)], [x(7), y(28 + q)], [x(12), y(23 + q)], [x(12), y(2)], [x(30), y(2)]], [[x(10), y(34 + q)], [x(36), y(10 + q)], [x(75), y(10 + q)]]);
      }
      line(g, '#d4d7da', 0.7, [[13, y(35)], [36, y(12)], [114, y(12)], [137, y(35)]]);
    }
    shellSeam(75, 150)(g);
    msiName('MAG', [59, 34.3, 92, 42.3], WHITE)(g);
    line(g, WHITE, 0.7, [[42, 38], [54, 38]], [[97, 38], [109, 38]]);
    area(g, WHITE, [[35, 33], [39.5, 38], [35, 43], [35, 40.5], [37, 38], [35, 35.5]], [[116, 33], [111.5, 38], [116, 43], [116, 40.5], [114, 38], [116, 35.5]]);
    for (let i = 0; i < 11; i++) for (const [x, q] of [[7, 1], [139, -1]] as const) area(g, WHITE, [[x, 17 + i * 4.1 + (q > 0 ? 2 : 0)], [x + 4, 17 + i * 4.1 + (q > 0 ? 0 : 2)], [x + 4, 19 + i * 4.1 + (q > 0 ? 0 : 2)], [x, 19 + i * 4.1 + (q > 0 ? 2 : 0)]]);
  },
};
const gls: PsuSpec = {
  steel: '#1e1d1e',
  fan: {
    ac: 'top', at: [75, 75, 65, 9],
    holes: () => opening(cutRect([10, 10, 140, 140], 26)),
    ink: (g) => { for (const x of [4, 142.5]) { for (let i = 0; i < 13; i++) if (i < 5 || i > 7) area(g, WHITE, [[x, 46 + i * 4.5 + 2], [x + 4, 46 + i * 4.5], [x + 4, 48 + i * 4.5], [x, 50 + i * 4.5]]); line(g, WHITE, 1, x < 50 ? [[x, 70], [x + 4, 75], [x, 80]] : [[x + 4, 70], [x, 75], [x + 4, 80]]); } },
    more: (k, f) => {
      const m = k.paint('#19191a', { roughness: 0.35, metalness: 0.4 });
      for (let i = 1; i < 16; i++) { const x = 10 + (i * 130) / 16; const c = Math.max(0, 26 - Math.min(x - 10, 140 - x)); k.wire(f, [x, 10 + c], [x, 140 - c], 1.8, -0.6, m); }
      k.loop(f, cutRect([10, 10, 140, 140], 26), 1.8, -0.2, m);
      k.plate(f, [[54, 75], [64, 55], [86, 55], [96, 75], [86, 95], [64, 95]], -0.5, 1, k.p.black);
      k.print('badge', f, [150, 150], shield(75, 75, 25, SILVER), 1.15);
      cornerScrews([14, 14], [136, 14], [14, 136], [136, 136])(k, f);
    },
  },
  ac: {
    fan: 'fan-up', socket: [115, 28, 138, 58], flip: true, sw: [100, 29, 112, 49],
    holes: (s) => turned(hexes(3.6, 0.9))(s, but(inRects([5, 14, 146, 83]), [88, 26, 142, 61])),
    ink: uprightWord('msi', 93, 30, 50, 5, WHITE, -1, 'italic 900'),
    more: lip(12, 138, 9, true, 86, [20, 75, 130]),
  },
  cables: { screws: [[6, 33], [105, 33]],
    fan: 'fan-up',
    rows: [six([38, 49], 't', [6, 8, 19], [6, 19.7, 30.7], [6, 31.4, 42.4], [6, 43, 54], [V12, 56, 76], [8, 80, 99], [8, 103, 122]), six([58, 69], 'b', [18, 8, 48], [10, 52, 76], [8, 80, 99], [8, 103, 122])],
    ink: (g) => {
      shield(53, 21.5, 13, WHITE)(g);
      words(g, 'MSI ARSENAL GAMING', [63, 20, 105, 23], WHITE, '500');
      group('SATA / Peripheral', 8, 54, 53.5, -2)(g);
      group('12V-2x6', 56, 76, 53.5, -2)(g);
      group('CPU / PCIe', 80, 122, 53.5, -2)(g);
      group('ATX', 8, 76, 77, -2)(g);
      group('CPU / PCIe', 80, 122, 77, -2)(g);
    },
    more: lip(10, 140, 9, true, 86, [14, 74, 135]),
  },
  near: glsSide,
  far: { ...glsSide, fan: 'fan-down' },
  top: acUp(150, msiLabel([19.4, 76, 130.3, 143], 1000, msiMark, msiModel('MAG', 'A1000GLS PCIE5'), rated('100-240V~, 12A, 47-63Hz', '20.0 20.0 83.3 0.3 3.0', '100 999.6 3.6 15'))),
};

const bronze: PsuSpec = {
  steel: '#232529',
  fan: {
    ac: 'top', at: [83, 70, 58, 5],
    holes: () => all(circle(83, 70, 59.5), opening(cutRect([26, 12, 140, 128], 14))),
    more: (k, f) => {
      const m = k.paint('#2a2b2e', { roughness: 0.28, metalness: 0.7 });
      shellScrews([15, 6], [140, 6], [15, 135], [140, 135])(k, f);
      for (let i = 0; i < 9; i++) k.ring(f, 83, 70, 5 + i * 6.55, 0.8, 0.2, m);
      for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as Pt[]) { k.wire(f, [83 + x * 3, 70 + y * 3], [83 + x * 52.5, 70 + y * 52.5], 1.6, -0.8, m); k.screwHead(f, 83 + x * 52.5, 70 + y * 52.5, 4); }
    },
  },
  ac: { fan: 'fan-up', socket: [104, 31, 132, 54], ears: 'h', sw: [108, 55.5, 128, 68], oFirst: true, holes: (s) => hexes(3.6, 0.8)(s, but(inRects([5, 6, 145, 79]), [92, 28, 146, 58], [104, 54, 132, 71])) },
  cables: { fan: 'fan-up', hole: [18, 42] },
  near: {
    fan: 'fan-down',
    ink: (g) => {
      block(g, '#0f1012', [0, 16, 140, 76]);
      // A field of dots, largest near the top.
      for (let i = 0; i < 46; i++) for (let j = 0; j < 20; j++) {
        const [u, v] = [1.5 + i * 3.05, 17.2 + j * 3.05];
        const r = 0.18 + 0.5 * Math.max(0, 1 - Math.hypot((u - 52) / 62, (v - 17) / 26));
        area(g, '#6f6347', [[u - r, v], [u, v - r], [u + r, v], [u, v + r]]);
      }
      const gold = '#b8903f';
      line(g, gold, 0.5, [[134.3, 16], [134.3, 47], [133, 53], [129, 58], [90, 76]], [[131.5, 16], [131.5, 47], [130.3, 52], [126, 56.5], [81, 76]], [[128.7, 16], [128.7, 46], [127.5, 50.5], [123, 54.5], [72, 76]], [[38, 76], [0, 61]], [[34, 76], [0, 62.8]], [[31, 76], [0, 64.4]]);
      coolerMaster(34.5, 40, 25, 20, WHITE, '#0f1012')(g);
      words(g, 'Make It Yours.', [22, 54, 47, 57.5], WHITE, 'italic 600');
      words(g, 'MWE', [61, 36, 90, 47], '#b08535', '900');
      words(g, 'V3', [91.5, 43, 97, 47.2], '#b08535', '800');
      words(g, '650', [99, 35.7, 122, 47], WHITE, '900');
      words(g, 'BRONZE', [78, 50, 97, 58.5], '#b08535', '800', COND);
      words(g, '230V', [98.5, 50, 110, 55.5], WHITE, '800', COND);
      shellSeam(8, 140)(g);
    },
  },
  far: { fan: 'fan-up', ink: spec([0, 8, 134, 70], '650W', 650, '#0f1012', '#c6c8cb', '#c98a3f') },
};

const sp = (w: number): PsuSpec => ({
  steel: '#1a1b1d',
  fan: {
    ac: 'left', at: [49, 56, 43, 7],
    holes: () => (g) => {
      // Rounded slots, the first and last shorter with a corner cut off at each end.
      for (let i = 0; i < 11; i++) {
        const y = 18 + i * 7.4;
        if (i % 10) block(g, '#000', [10, y, 88, y + 4.6], 1.6);
        else area(g, '#000', i ? [[17, y], [81, y], [81, y + 4.6], [19, y + 4.6], [17, y + 3.4]] : [[19, y], [79, y], [81, y + 1.2], [81, y + 4.6], [17, y + 4.6], [17, y + 1.2]]);
      }
    },
    ink: (g) => {
      // Brushed along its length.
      g.globalAlpha = 0.13;
      for (let i = 0; i < 260; i++) { const y = (i * 0.618 * 125) % 125; line(g, i % 2 ? '#fff' : '#000', 0.22, [[(i * 37) % 60, y], [40 + ((i * 53) % 60), y]]); }
      g.globalAlpha = 1;
    },
    more: (k, f) => {
      k.box(f, [16, 97, 82, 108], 0, 0.7, k.paint('#202124', { metalness: 0.6, roughness: 0.35 }));
      k.print('name', f, [100, 125], (g) => { block(g, '#070708', [16.4, 97.4, 81.6, 107.6], 0.8); outline(g, '#6d7076', 0.4, [16.6, 97.6, 81.4, 107.4], 0.8); at(g, 49, 102.5, () => words(g, 'LIAN LI', [-19, -3, 19, 3], WHITE, 'italic 800'), Math.PI); }, 0.85);
      cornerScrews([9, 13], [91, 13], [9, 97], [91, 97])(k, f);
      shellScrews([6, 4.5], [94, 4.5], [6, 116], [94, 116])(k, f);
    },
  },
  ac: { fan: 'fan-up', socket: [74, 18, 105, 42], sw: [50, 19, 71, 28], holes: (s) => turned(hexes(3.75, 0.95))(s, but(inRects([4, 5, 121, 60]), [47, 16, 108, 31], [71, 16, 108, 45])) },
  cables: { screws: [[117, 26], [9.5, 40], [117, 40]],
    fan: 'fan-up',
    rows: [six([25, 36], 't', [24, 12, 52], [6, 53, 67], [6, 68, 82], [6, 83, 97]), six([43, 54], 't', [10, 12, 35], [8, 37, 55.5], [8, 56, 74], [8, 75, 93], [8, 94, 112])],
    ink: (g) => {
      line(g, WHITE, 0.3, [[12, 30], [5, 30], [5, 17], [18, 17]], [[46, 17], [52, 17], [52, 24]], [[55, 24], [55, 17], [58, 17]], [[76, 17], [97, 17], [97, 24]], [[12, 48], [5, 48], [5, 57], [34, 57]], [[40, 55], [40, 58], [50, 58]], [[98, 58], [110, 58], [110, 55]]);
      label(g, '24PIN ATX', 32, 17, 2.3, WHITE, '500');
      label(g, 'PERIPHERAL', 74, 12, 2.3, WHITE, '500');
      label(g, '&SATA', 67, 17, 2.3, WHITE, '500');
      label(g, '4+4CPU&6+2PCI-E', 74, 58, 2.3, WHITE, '500');
    },
  },
  far: {
    fan: 'fan-up',
    ink: (g) => {
      line(g, '#0c0d0e', 0.8, [[0, 8], [100, 8]], [[0, 55], [100, 55]]);
      line(g, SILVER, 0.3, [[0, 40], [100, 40]]);
      at(g, 11, 31, lianLi(4.5, WHITE));
      words(g, 'LIAN LI', [18, 27.5, 43, 31.5], WHITE, '600');
      words(g, 'Feel the difference', [18, 33.2, 43, 35], WHITE, '600');
      area(g, WHITE, [[51, 21.5], [98, 21.5], [98, 40], [47, 40]]);
      words(g, `SP${w}`, [56, 25, 91, 36.5], '#1d1e20', '600', COND);
    },
  },
  near: { fan: 'fan-up', ink: (g) => { line(g, '#0c0d0e', 0.8, [[0, 8], [100, 8]], [[0, 55], [100, 55]]); lianLiLabel([1, 9.2, 99, 55], w, lianLi(27, WHITE), w === 850 ? rated('100-240V~ 60-50Hz 10A Max.', '20 20 70 0.3 2.5', '100 850 3.6 15') : undefined)(g); } },
});

/** Republic of Gamers' eye, `w` mm wide with its middle at (x, y). */
const rog = (x: number, y: number, w: number, ink: string | CanvasGradient): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 24, w / 24);
    g.translate(-12, -12);
    g.fillStyle = ink;
    g.fill(new Path2D(ROG));
  });

const TYPE5 = 'DESIGNED FOR USE WITH GENUINE CORSAIR TYPE 5 CABLE SETS ONLY';
/** "RM1000x" with SHIFT down its end between two rules. */
const shiftName = (name: string, [a, b, c, d]: Rect, ink = WHITE): Draw => (g) => {
  const h = d - b;
  words(g, name, [a, b, c - h * 0.55, d], ink, '700', COND);
  line(g, ink, h * 0.04, [[c - h * 0.38, b], [c - h * 0.38, d]]);
  uprightWord('SHIFT', c - h * 0.14, b, d, h * 0.24, ink, 1, '500')(g);
};
/** Wide slots pressed a hair deep: only their rounded edges catch the light. */
const pressedSlots = (width: number, ink: string, ...paths: ((g: Ctx) => void)[]): Draw => (g) => {
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, mode] of [[width, 'source-over'], [width - 0.9, 'destination-out']] as [number, GlobalCompositeOperation][]) {
    g.globalCompositeOperation = mode;
    g.strokeStyle = ink;
    g.lineWidth = w;
    for (const path of paths) {
      g.beginPath();
      path(g);
      g.stroke();
    }
  }
  g.restore();
};
/** The SHIFT's end label: read from the 1000W, whose currents are printed only on that one. */
const shiftLabel = (w: number): Draw => (g) => {
  const ink = '#23252a';
  const rule = '#b9bdc8';
  block(g, '#e4e5ee', [2, 18, 148, 70]);
  block(g, '#d0d2dc', [77, 19, 147, 53]);
  words(g, 'POWER SUPPLY', [21, 19.8, 46, 21.6], ink, '700');
  words(g, 'PART NUMBER', [21, 23.6, 46, 25.4], ink, '700');
  line(g, rule, 0.25, [[3, 27], [76, 27]], [[3, 32.4], [76, 32.4]], [[3, 38], [76, 38]], [[3, 43.4], [76, 43.4]], [[24, 48.6], [76, 48.6]], [[3, 53], [76, 53]], [[11, 27], [11, 53]], [[24, 27], [24, 53]]);
  for (const u of [37, 50, 63]) line(g, rule, 0.25, [[u, 32.4], [u, u === 37 ? 43.4 : 48.6]]);
  for (const [t, v] of [['AC INPUT', 29.6], ['DC OUTPUT', 35.2], ['MAX LOAD', 40.8], ['MAX POWER', 48]] as [string, number][]) label(g, t, 17.5, v, 1.3, ink, '700');
  words(g, '100-240V a.c.', [40, 28.8, 58, 30.5], ink, '600');
  ['+3.3V', '+5V', '+12V', '+5Vsb'].forEach((t, i) => label(g, t, 30.5 + i * 13, 35.2, 1.6, ink, '700'));
  if (w === 1000) ['20A', '20A', '83.3A', '3.0A'].forEach((t, i) => label(g, t, 30.5 + i * 13, 40.8, 1.6, ink, '700'));
  else for (let i = 0; i < 4; i++) block(g, '#9a9da8', [27.5 + i * 13, 40.2, 33.5 + i * 13, 41.4], 0.3);
  label(g, `${w}W`, 56.5, 46, 1.6, ink, '700');
  label(g, `TOTAL POWER: ${w}W`, 50, 50.8, 1.6, ink, '700');
  // Warnings in several languages, then the maker's addresses.
  for (const [x, n, long] of [[78, 5, 28], [112, 5, 32]] as [number, number, number][])
    for (let i = 0; i < n * 3; i++) line(g, ink, i % 3 ? 0.3 : 0.6, [[x, 20.6 + i * 2.1 + (x > 100 ? 3.6 : 0)], [x + (i % 3 ? long - ((i * 11) % 12) : long * 0.62), 20.6 + i * 2.1 + (x > 100 ? 3.6 : 0)]]);
  for (const u of [113, 119.5]) { area(g, ink, [[u, 23], [u + 2.6, 18.9], [u + 5.2, 23]]); words(g, '!', [u + 2.3, 20.2, u + 2.9, 22.5], '#e4e5ee', '800'); }
  // Approval marks: the ones on the real label, as plain letters and outlines.
  words(g, 'FC', [3.5, 54.6, 11.5, 59.6], ink, '500');
  words(g, 'CE', [17, 54.6, 26.5, 59.6], ink, '500');
  words(g, 'UK', [32.5, 54.4, 39, 56.8], ink, '800');
  words(g, 'CA', [32.5, 57.4, 39, 59.8], ink, '800');
  outline(g, ink, 0.4, [47, 54.8, 50, 58.6], 0.3);
  line(g, ink, 0.3, [[45.6, 54.6], [51.4, 59.2]], [[51.4, 54.6], [45.6, 59.2]]);
  block(g, ink, [46.4, 59.6, 50.6, 60.4]);
  line(g, ink, 0.6, [[55.5, 59.8], [60, 54.6], [64.5, 59.8], [55.5, 59.8]]);
  outline(g, ink, 0.4, [3.5, 62, 16.5, 69], 0.4);
  line(g, ink, 0.4, [[5, 66.5], [7, 63.4], [9, 66.5], [5, 66.5]]);
  for (let i = 0; i < 4; i++) line(g, ink, 0.3, [[10.5, 63.2 + i * 1.5], [15.5 - (i % 2), 63.2 + i * 1.5]]);
  for (const u of [25, 44, 54]) { outline(g, ink, 0.4, [u - 3.4, 62, u + 3.4, 68.8], 3.4); line(g, ink, 0.4, [[u - 1.7, 66.6], [u, 63.6], [u + 1.7, 66.6], [u - 1.7, 66.6]]); }
  outline(g, ink, 0.4, [31, 62, 38, 69], 0.3);
  words(g, 'KC', [61, 62, 66, 66.6], ink, '700');
  outline(g, ink, 0.3, [77, 54, 147, 62]);
  block(g, '#f6f6f8', [77.6, 54.4, 118, 61.6], 0.6);
  for (let i = 0, x = 82; x < 114; x += 0.8 + ((i * 7) % 3) * 0.22, i++) block(g, '#17181a', [x, 55.2, x + 0.25 + ((i * 5) % 3) * 0.14, 59.2]);
  outline(g, ink, 0.3, [78, 63, 83.6, 68.6], 2.8);
  block(g, ink, [88, 63.6, 108, 68]);
  words(g, 'Hi-POT OK', [90, 64.6, 106, 67], '#e4e5ee', '500', 'Georgia, serif');
  words(g, 'CORSAIR MEMORY, INC.', [126, 63.6, 147, 65.2], ink, '700');
  words(g, 'MADE IN CHINA', [132, 66.2, 147, 67.8], ink, '700');
};
/** Its sockets are on the long side; the end away from the wall only has the specification label. */
const shift = (w: number): PsuSpec => ({
  fan: {
    ac: 'left', at: [80, 75, 67, 7],
    holes: (s) => Y_LEFT(s, inCut([10, 7, 150, 143], 15)),
    more: cornerScrews([12, 11], [148, 11], [12, 139], [148, 139]),
  },
  ac: {
    fan: 'fan-up', socket: [108, 31, 139, 54], sw: [114, 58, 132, 72],
    holes: (s) => Y_AC(s, but(inRects([3, 11, 147, 26], [3, 26, 80, 82], [80, 48, 105, 82]), [82, 26, 104, 46])),
    ink: (g) => {
      line(g, '#0c0d0e', 0.5, [[9, 0], [9, 7], [11, 9.5], [137, 9.5], [139, 7], [139, 0]]);
      uprightWord(`// RM${w}x`, 109.3, 58, 74, 2.2, WHITE, 1, '500')(g);
      uprightWord('SHIFT', 106.6, 61, 69, 2, WHITE, 1, '500')(g);
      at(g, 140.5, 65, corsair(9, WHITE), Math.PI / 2);
    },
    more: (k, f) => {
      for (const [size, d0, d1] of [[9, 0, 1.1], [8, 1.1, 1.45]] as const) k.plate(f, softKnob(93, 35.5, size), d0, d1, k.p.plastic);
      shellScrews([103, 42.5], [144, 42.5])(k, f);
      k.screwHead(f, 129, 5, 2.4);
    },
  },
  cables: {
    fan: 'fan-down',
    ink: (g) => {
      block(g, '#0a0a0b', [2, 2, 148, 72]);
      shiftLabel(w)(g);
      corsairName([5, 6.5, 28, 11.5])(g);
      shiftName(`RM${w}x`, [96, 4.5, 146, 12.5])(g);
    },
  },
  near: {
    fan: 'fan-up',
    ink: (g) => {
      line(g, '#0c0d0e', 0.5, [[0, 7.5], [62, 7.5], [63, 8.3], [97, 8.3], [98, 7.5], [160, 7.5]]);
      // Four panels and the name's own, each pressed in a hair.
      const panel = (...p: Pt[]) => { for (const [ink, by] of [['#08090a', -0.35], ['#43464c', 0.35]] as [string, number][]) line(g, ink, 0.45, [...p, p[0]!].map(([x, y]): Pt => [x, y + by])); };
      panel([27, 14], [133, 14], [135, 17.5], [122, 28.5], [118, 30], [42, 30], [38, 28.5], [25, 17.5]);
      panel([27, 78], [133, 78], [135, 74.5], [122, 63.5], [118, 62], [42, 62], [38, 63.5], [25, 74.5]);
      panel([8, 23], [12, 19], [16, 19], [28, 30], [30, 34], [30, 58], [28, 62], [16, 73], [12, 73], [8, 69]);
      panel([152, 23], [148, 19], [144, 19], [132, 30], [130, 34], [130, 58], [132, 62], [144, 73], [148, 73], [152, 69]);
      panel([42, 35], [118, 35], [125, 41], [125, 51], [118, 57], [42, 57], [35, 51], [35, 41]);
      shiftName(`RM${w}x`, [45, 40, 116, 53])(g);
    },
  },
  far: {
    fan: 'fan-down',
    rows: [
      { at: [30.5, 40.5], tab: 'r', upright: 1, s: [[V12, 14.5, 34.5]] }, { at: [30.5, 38], tab: 'r', upright: 1, s: [[8, 38, 52.5]] },
      { at: [47.5, 55.5], tab: 'r', upright: 1, s: [[8, 15, 30], [10, 34.5, 53]] }, { at: [64, 72], tab: 'r', upright: 1, s: [[20, 22.5, 53]] },
      six([14.5, 22], 't', [8, 80, 95], [8, 109, 124]), six([30, 37.5], 't', [6, 80, 91.5], [6, 96, 107.5], [6, 112, 123.5]), six([45.5, 53], 't', [6, 80, 91.5], [6, 96, 107.5]),
    ],
    ink: (g) => {
      line(g, WHITE, 0.35,
        [[31, 7.2], [29.5, 7.2], [29.5, 54]], [[29.5, 36.3], [45.7, 36.3]], [[44.5, 7.2], [78, 7.2]], [[45.7, 7.2], [45.7, 56.3]], [[44, 56.3], [49, 56.3]], [[45.7, 32.4], [61.7, 32.4], [61.7, 20.5], [78, 20.5], [78, 56.3]],
        [[74, 56.3], [84, 56.3]], [[94, 7.2], [126.2, 7.2], [126.2, 39.8], [110, 39.8], [110, 56.3], [103, 56.3]], [[78, 24], [126.2, 24]]);
      label(g, '12V-2x6', 37.7, 7.2, 2, WHITE);
      label(g, 'CPU/PCIe', 86, 7.2, 2, WHITE);
      label(g, 'CPU/PCIe', 36.5, 56.3, 2, WHITE);
      label(g, 'MOTHERBOARD', 61.5, 56.3, 2, WHITE);
      label(g, 'SATA/PATA', 93.5, 56.3, 2, WHITE);
      words(g, TYPE5, [22.5, 66.3, 136.5, 68.7], WHITE, '500');
      line(g, '#0c0d0e', 0.5, [[0, 72], [64, 72], [65, 72.7], [95, 72.7], [96, 72], [160, 72]]);
      corsairWord([60, 77.2, 98.5, 81.8])(g);
    },
    more: cornerScrews([25.5, 49.5], [120, 49.5]),
  },
  top: (g) => {
    // Pressed slots: straight from the far end, then fanning out to the long sides, with nested bends towards the wall end.
    const slots: ((g: Ctx) => void)[] = [];
    for (let i = -7; i <= 7; i++) {
      const v = 75 + i * 9;
      const [n, q] = [Math.abs(i), Math.sign(i)];
      const x = 84 + n * 1.5;
      slots.push((g) => {
        g.moveTo(154, v);
        if (!i) { g.lineTo(98, v); return; }
        const run = Math.max(0, 68 - n * 9 - 9);
        g.lineTo(x + 14, v);
        g.quadraticCurveTo(x + 4, v, x - 3, v + q * Math.min(7, 68 - n * 9));
        if (run) g.lineTo(x - 3 - run, v + q * (7 + run));
      });
    }
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 12.5;
      const reach = Math.min(68, x + 5);
      slots.push((g) => {
        g.moveTo(x + 8 - reach, 75 - reach);
        g.lineTo(x, 67);
        g.quadraticCurveTo(x + 5, 75, x, 83);
        g.lineTo(x + 8 - reach, 75 + reach);
      });
    }
    pressedSlots(5.4, '#6b6f78', ...slots)(g);
  },
});

/** Corsair's three-armed marks pressed into the steel: only their edges show. */
const pressedYs = (way: 1 | -1, size: Pt, inside: (x: number, y: number) => boolean): Draw => (g) => {
  const c = document.createElement('canvas');
  const px = 6;
  [c.width, c.height] = [size[0] * px, size[1] * px];
  const h = c.getContext('2d');
  if (!h) return;
  h.scale(px, px);
  ys(10.65, 12.3, 3.5, way, 0.475)(size, inside)(h);
  h.globalCompositeOperation = 'source-in';
  h.fillStyle = '#4a4e55';
  h.fillRect(0, 0, ...size);
  h.globalCompositeOperation = 'destination-out';
  ys(10.65, 12.3, 2.9, way, 0.475)(size, inside)(h);
  g.drawImage(c, 0, 0, ...size);
};
/** The same idea with three clear sides: white boards, coils, capacitors and the white fan frame show through. */
const shiftCrystal = (w: number): PsuSpec => {
  const name = `HX${w}i`;
  const BOARD = '#dfe3ec';
  /** The fan's white frame with its name plate, seen through a long side. */
  const housing = (k: PsuKit, f: Frame) => {
    const white = k.paint('#e9ebee', { roughness: 0.5 });
    k.box(f, [32, 58, 168, 84], -30, -5, white);
    k.box(f, [62, 60, 138, 76], -6, -4.6, k.paint('#a9adb5', { roughness: 0.35, metalness: 0.3 }));
  };
  const parts = (g: Ctx, n: number, [a, b, c, d]: Rect, keep: (x: number, y: number) => boolean) => {
    for (let i = 0; i < n; i++) {
      // Each a small block with solder at both ends, laid in short rows on the board's grid, and its number printed beside it.
      const row = Math.floor(i / 4);
      const x = a + ((row * 61.8 + (row % 5) * 7) % (c - a)) + (row % 2 ? (i % 4) * 2.1 : 0);
      const y = b + ((row * 37.7 + (row % 7) * 3) % (d - b)) + (row % 2 ? 0 : (i % 4) * 1.9);
      if (!keep(x, y) || x > c || y > d) continue;
      const r: Rect = row % 2 ? [x, y, x + 1.1, y + 2] : [x, y, x + 2, y + 1.1];
      block(g, '#a9aeb8', r);
      block(g, ['#7d654a', '#25272c', '#9a7f5e', '#25272c', '#6b5640'][row % 5]!, row % 2 ? [x, y + 0.45, x + 1.1, y + 1.55] : [x + 0.45, y, x + 1.55, y + 1.1]);
      if (row % 2 === 0) line(g, '#8b909b', 0.35, [[x + 2.6, y + 0.55], [x + 4.6, y + 0.55]]);
    }
  };
  const chips: Rect[] = [[33, 33, 40, 40], [66, 29, 72.5, 35.5], [94, 22, 101, 29], [88, 33, 96, 40], [72, 49, 83, 60], [101, 53, 107, 59]];
  const posts = (k: PsuKit, f: Frame, x: number) => [6, 80].forEach((v) => k.screwHead(f, x, v, 2.2));
  const rows: Row[] = [
    { at: [26, 36], tab: 'r', upright: 1, s: [[V12, 14.5, 33.5]] }, { at: [14, 21], tab: 'l', upright: 1, s: [[8, 42, 55]] },
    { at: [49, 56], tab: 'l', upright: 1, s: [[8, 16, 32], [8, 38, 54]] }, { at: [67, 74], tab: 'r', upright: 1, s: [[20, 16, 47]] }, { at: [85, 92], tab: 'r', upright: 1, s: [[8, 16, 32], [6, 39, 52]] },
    six([22, 29.5], 't', [8, 112, 130], [8, 134, 151]), six([44, 51.5], 't', [6, 104, 117], [6, 121, 134], [6, 138, 151]),
  ];
  return {
    clear: 1,
    fan: {
      ac: 'top', at: [75, 100, 64, 7, '#e4e6ea', 21],
      holes: (s) => Y_UP(s, but(inCut([11, 31, 139, 171], 12), [8, 32, 17, 42], [133, 32, 142, 42], [8, 158, 17, 168], [133, 158, 142, 168])),
      ink: (g) => {
        corsairWord([61, 189.2, 92, 192.8])(g);
        // The pattern runs on past the holes, only pressed in.
        pressedYs(-1, [150, 200], inRects([16, 14, 134, 30], [16, 172, 134, 186]))(g);
      },
      more: (k, f) => {
        // The white frame of the fan fills the whole width behind the holes.
        k.plate(f, cutRect([4, 30, 146, 170], 4), -4, -2.6, k.paint('#e9ebee', { roughness: 0.5 }), [{ pts: Array.from({ length: 48 }, (_, i): Pt => [75 + 66 * Math.cos((i * Math.PI) / 24), 100 + 66 * Math.sin((i * Math.PI) / 24)]) }]);
        cornerScrews([12, 37], [138, 37], [12, 163], [138, 163])(k, f);
      },
    },
    ac: {
      fan: 'fan-down', socket: [109, 34, 142, 58], flip: true, sw: [88, 35, 102, 56], oFirst: true,
      holes: (s) => Y_AC_UP(s, inRects([8, 5, 143, 24], [8, 24, 85, 70])),
      ink: (g) => {
        at(g, 95.5, 30.5, corsair(6, WHITE));
        words(g, `// ${name}`, [87.5, 58.5, 103, 61], WHITE, '500');
        words(g, 'SHIFT', [90.5, 62.5, 99.5, 64.6], WHITE, '500');
        line(g, '#0c0d0e', 0.6, [[12, 86], [18, 76], [132, 76], [138, 86]]);
        line(g, '#0c0d0e', 0.4, [0, 1, 2, 3, 4, 5, 6].map((i): Pt => [125.5 + 5 * Math.cos((i * Math.PI) / 3), 67 + 5 * Math.sin((i * Math.PI) / 3)]));
      },
      more: (k, f) => {
        shellScrews([25, 80.5], [125, 80.5], [126, 25.5])(k, f);
        // The end of the fan's white frame, in front of the shade there.
        k.box(f, [6, 57, 107, 76], -3.8, -3.3, k.paint('#e9ebee', { roughness: 0.5 }));
        // The socket's own walls: light comes in all round here.
        for (const r of [[109, 34, 111, 58], [140, 34, 142, 58], [109, 34, 142, 36], [109, 56, 142, 58]] as Rect[]) k.box(f, r, -11, -0.1, k.p.black);
      },
    },
    cables: {
      fan: 'fan-down',
      more: (k, f) => {
        k.box(f, [9, 7, 141, 74], -13, -11.5, k.paint(BOARD));
        k.print('end-board', f, [150, 86], (g) => {
          parts(g, 620, [14, 10, 136, 70], (x, y) => !chips.some(([a, b, c, d]) => x > a - 3 && x < c + 1 && y > b - 3 && y < d + 1) && x < 106);
          for (const [a, b, c, d] of chips) { block(g, '#8b9099', [a - 0.7, b - 0.7, c + 0.7, d + 0.7]); block(g, '#1c1e22', [a, b, c, d]); }
          for (let i = 0; i < 46; i++) block(g, '#1c1e22', [14 + i * 2.6, 8.2, 15.4 + i * 2.6, 9.6]);
          outline(g, '#23262b', 0.4, [109, 17, 139, 70]);
          label(g, 'LINK', 125, 20.5, 3, '#23262b', '800');
        }, -11.3);
        for (const [a, b, c, d] of [[113, 25, 134, 35], [113, 37, 134, 47], [113, 54, 119, 66], [124, 55, 131, 62]] as Rect[]) {
          k.box(f, [a, b, c, d], -11.5, 0.3, k.p.black);
          k.flat(f, [a + 1.4, b + 1.4, c - 1.4, d - 1.4], 0.35, k.p.dark);
        }
        posts(k, f, 6);
        posts(k, f, 144);
      },
    },
    near: {
      fan: 'fan-down',
      more: (k, f) => {
        housing(k, f);
        k.print('name-near', f, [200, 86], shiftName(name, [80, 63.5, 119, 72.5], '#3b3e45'), -4.4);
        const copper = k.paint('#b5682f', { metalness: 0.7, roughness: 0.32 });
        const white = k.paint('#eef0f2', { roughness: 0.4 });
        // Two wound coils, one end on and one showing its ring, then the two big capacitors.
        for (let i = 0; i < 15; i++) k.box(f, [33, 12 + i * 2.6, 51, 13.8 + i * 2.6], -24, -9, copper);
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * Math.PI * 2;
          k.wire(f, [70 + 6 * Math.cos(a), 34 + 6 * Math.sin(a)], [70 + 15 * Math.cos(a), 34 + 15 * Math.sin(a)], 1.9, -10, copper);
        }
        k.ring(f, 70, 34, 15, 2.2, -13, copper);
        for (const u of [101, 131]) {
          const g = new THREE.CylinderGeometry(14, 14, 45, 32);
          g.translate(u, -31.5, -20);
          k.put(f, g, white);
          const band = new THREE.CylinderGeometry(14.1, 14.1, 45.1, 8, 1, true, -0.2, 0.4);
          band.translate(u, -31.5, -20);
          k.put(f, band, k.p.black);
        }
        // What is printed on their sleeves: the maker's sails, and its three-armed mark down the dark band.
        k.print('sleeves', f, [200, 86], (g) => {
          for (const u of [101, 131]) {
            block(g, '#141518', [u - 1, 9.2, u + 6.5, 53.8]);
            for (const v of [17, 31.5, 46]) {
              at(g, u - 6, v, corsair(4.6, '#17181a'));
              words(g, '105°C', [u - 8.6, v + 3.4, u - 3, v + 5], '#17181a', '600');
              for (let i = 0; i < 3; i++) line(g, WHITE, 0.6, [[u + 2.8, v], [u + 2.8 + 2 * Math.sin((i * Math.PI * 2) / 3), v + 2 * Math.cos((i * Math.PI * 2) / 3)]]);
            }
          }
        }, -5.9);
        k.box(f, [150, 20, 166, 53], -26, -10, k.p.black);
        k.box(f, [14, 8, 16, 55], -34, -6, k.paint(BOARD));
        posts(k, f, 6);
        posts(k, f, 194);
      },
    },
    far: {
      fan: 'fan-down',
      rows,
      more: (k, f) => {
        housing(k, f);
        k.print('name-far', f, [200, 86], shiftName(name, [80, 63.5, 119, 72.5], '#3b3e45'), -4.4);
        k.box(f, [12, 8, 176, 57], -11, -9.5, k.paint(BOARD));
        k.print('side-board', f, [200, 86], (g) => {
          parts(g, 420, [14, 10, 172, 54], () => true);
          line(g, '#23262b', 0.4, [[24, 12], [24, 56], [153, 56], [153, 12], [24, 12]], [[44, 12], [44, 56]], [[62, 36], [62, 56]], [[98, 12], [98, 56]], [[98, 34], [153, 34]]);
          label(g, 'MOTHERBOARD', 80, 12, 2, '#23262b');
          label(g, 'CPU / PCIe', 130, 12, 2, '#23262b');
          label(g, 'SATA / PATA', 122, 56, 2, '#23262b');
        }, -9.3);
        // The sockets stand on that board and reach out through the clear side, with small capacitors between them.
        for (const r of rows) for (const [, a, b] of r.s) k.box(f, r.upright ? [r.at[0], a, r.at[1], b] : [a, r.at[0], b, r.at[1]], -9.5, 0, k.p.black);
        const can = k.paint('#d9dce1', { metalness: 0.6, roughness: 0.3 });
        for (const [u, v] of [[42, 18], [42, 27], [60, 20], [60, 47], [79, 18], [79, 47], [97, 18], [107, 18], [107, 30], [97, 47], [156, 24], [156, 47], [164, 16]] as Pt[]) k.disc(f, u, v, 2.6, -9.5, -3.5, can);
        posts(k, f, 6);
        posts(k, f, 194);
      },
    },
    top: (g) => {
      const hex = (r: number): Pt[] => [0, 1, 2, 3, 4, 5].map((i): Pt => [100 + r * Math.cos((i * Math.PI) / 3), 75 + r * Math.sin((i * Math.PI) / 3)]);
      pressedYs(-1, [200, 150], (x, y) => inRects([22, 14, 178, 136])(x, y))(g);
      area(g, '#0b0b0c', hex(45));
      corsairName([78, 41.5, 95, 44.6])(g);
      shiftName(name, [97, 40, 122, 45])(g);
      const [x0, x1, y0] = [74, 126, 52];
      const cell = (t: string, x: number, y: number, h = 1.5) => label(g, t, x, y, h, WHITE);
      for (const y of [0, 5, 9, 13, 17, 21]) line(g, WHITE, 0.25, [[y === 17 ? 87 : y > 4 && y < 17 ? x0 - 3 : x0, y0 + y], [y > 4 && y < 17 ? x1 + 3 : x1, y0 + y]]);
      line(g, WHITE, 0.25, [[87, y0], [87, y0 + 21]], [[97, y0 + 5], [97, y0 + 13]], [[107, y0 + 5], [107, y0 + 17]], [[117, y0 + 5], [117, y0 + 17]]);
      cell('AC INPUT', 80.5, y0 + 2.5); cell('100-240V a.c.', 106.5, y0 + 2.5);
      cell('DC OUTPUT', 80, y0 + 7); cell('MAX LOAD', 80, y0 + 11); cell('MAX POWER', 80, y0 + 17);
      ['+3.3V', '+5V', '+12V', '+5Vsb'].forEach((t, i) => cell(t, 92 + i * 10, y0 + 7));
      // As printed on the 1000 W unit.
      if (w === 1000) { ['25A', '25A', '83.3A', '3A'].forEach((t, i) => cell(t, 92 + i * 10, y0 + 11)); cell('150W', 97, y0 + 15); cell('15W', 122, y0 + 15); }
      cell(`${w}W`, 112, y0 + 15);
      cell(`TOTAL POWER: ${w}W`, 106.5, y0 + 19);
      for (let i = 0; i < 9; i++) line(g, i % 4 ? GREY : WHITE, 0.4, [[70 + i, 77 + i * 2.4], [98 - (i * 5) % 7, 77 + i * 2.4]], [[102, 77 + i * 2.4], [130 - i - (i * 3) % 5, 77 + i * 2.4]]);
      for (const x of [84, 89.5]) area(g, WHITE, [[x - 2.4, 104], [x, 99.8], [x + 2.4, 104]]);
    },
  };
};

/** Lian Li's L-shaped EDGE: the sockets are on a ledge facing the same way as the fan. The Platinum has a hub on the step. */
const edge = (w: number, platinum: boolean): PsuSpec => {
  const model = `EG${String(w).padStart(4, '0')}${platinum ? 'P' : 'G'}`;
  const hole = turned(hexes(4, 0.85));
  const black = '#17181b';
  return {
    steel: '#26282c',
    ledge: {
      deep: 48, thick: 19,
      rows: platinum
        ? [six([18, 28], 't', [8, 8, 26.5], [8, 26.8, 45.5], [8, 65.5, 84.5], [8, 84.8, 103.5], [8, 104, 123]), six([32, 42], 'b', [6, 7, 21.5], [6, 21.8, 36], [6, 36.3, 51], [18, 57.5, 98.5], [10, 99.8, 123]), { at: [126.5, 136.5], tab: 'r', upright: 1, s: [[V12, 17, 36]] }]
        : [six([17, 28], 't', [8, 8.5, 27], [8, 27.5, 46], [8, 46.5, 65.5], [8, 66, 85], [8, 85.5, 104], [8, 104.5, 123.5], [V12, 125.5, 146]), six([31, 42], 'b', [6, 9, 23], [6, 23.5, 37.5], [6, 38, 52], [6, 52.5, 66.5], [18, 73, 113], [10, 122, 145])],
      ink: (g) => {
        line(g, WHITE, 0.4, [[17, 11], [17, 7], [platinum ? 49.5 : 54, 7]], [[platinum ? 69 : 75.5, 7], [113, 7], [113, 11]]);
        label(g, 'CPU & PCI-E', platinum ? 59 : 65, 7, 2.2, WHITE, '500');
        if (platinum) {
          uprightWord('12V-2x6', 145, 19, 28, 2, WHITE, -1, '500')(g);
          uprightWord('FILTER', 133, 6, 12.5, 1.8, WHITE, -1, '500')(g);
          uprightWord('RESET', 136.5, 6, 12.5, 1.8, WHITE, -1, '500')(g);
          circle(141.5, 9, 1.6)(g);
        } else label(g, '12V-2x6', 135.5, 7, 2.2, WHITE, '500');
      },
      front: (g) => {
        line(g, WHITE, 0.4, [[16, 5], [16, 8], [21, 8]], [[41, 8], [47, 8], [47, 5]], [[platinum ? 80 : 94, 5], [platinum ? 80 : 94, 8], [platinum ? 87 : 101, 8]], [[platinum ? 106 : 124, 8], [platinum ? 112 : 131, 8], [platinum ? 112 : 131, 5]]);
        label(g, 'SATA & MOLEX', 31, 8, 1.9, WHITE, '500');
        label(g, 'M/B 18+10P', platinum ? 96.5 : 112.5, 8, 1.9, WHITE, '500');
      },
    },
    fan: {
      ac: 'right', at: [67, 75, 62, 7, '#1b1c1f', 19],
      holes: (s) => hexes(2.3, 0.5)(s, inRects([6, 6, 128, 144])),
      ink: (g) => {
        // The Platinum's mesh is folded into facets that catch the light differently; the Gold's is flat.
        if (platinum) for (const [a, ...pts] of [
          [0.2, [52, 7], [28, 44], [7.5, 50], [18, 19]], [0.2, [33, 106], [7.5, 125], [57, 125]], [0.1, [52, 7], [28, 44], [66, 60], [96, 6]], [0.07, [128, 30], [96, 6], [128, 6]],
          [0.09, [127, 100], [92, 130], [127, 143]], [0.06, [7.5, 50], [33, 106], [7.5, 124]], [0.12, [92, 130], [66, 144], [118, 143]], [0.05, [128, 30], [100, 70], [128, 98]],
        ] as [number, ...Pt[]][]) area(g, `rgba(196,200,214,${a})`, pts);
        outline(g, '#0b0c0d', 1, [5, 5, 129, 145], 1);
        outline(g, '#3d4045', 0.4, [4.2, 4.2, 129.8, 145.8], 1.4);
      },
      more: (k, f) => {
        k.plate(f, [11, 126, 57, 140], 0, 1, k.paint('#c9ccd1', { metalness: 0.8, roughness: 0.25 }), [], 1.5);
        k.plate(f, [11.8, 126.8, 56.2, 139.2], 1, 1.1, k.paint('#45484d', { metalness: 0.5, roughness: 0.4 }), [], 1);
        k.print('plate', f, [134, 150], (g) => words(g, 'LIAN LI', [14.5, 130, 53.5, 136.3], '#f2f3f5', 'italic 800'), 1.2);
        // The dust filter's pull tab.
        k.box(f, [128, 113, 134, 129], 0, 0.5, k.p.black);
        k.print('tab', f, [134, 150], uprightWord('LIAN LI', 131, 115, 127, 2.2, '#9a9da3', 1, 'italic 800'), 0.55);
      },
    },
    ac: {
      fan: 'fan-up', socket: [112, 30, 142, 54], sw: [95, 31, 110, 53],
      holes: (s) => hole(s, but(inRects([3, 5, 147, 82]), [platinum ? 78 : 91, 24.5, 143, 56], [0, 0, 11, 10], [139, 0, 150, 20], [26, 0, 34, 9], [0, 65, 10, 86], [139, 76, 150, 86], [115, 76, 125, 86])),
      ink: platinum ? (g) => words(g, 'START / STOP', [79, 27, 96, 29], WHITE, '500') : undefined,
      more: platinum ? (k, f) => {
        k.plate(f, [80, 31, 94, 45], 0, 0.9, k.p.plastic, [], 0.6);
        k.box(f, [82.6, 33, 91.6, 42.5], 0.9, 1.4, k.p.black);
      } : undefined,
    },
    cables: {
      fan: 'fan-up',
      ink: platinum ? undefined : (g) => {
        outline(g, '#0c0d0e', 0.8, [5, 5, 145, 40], 2);
        outline(g, '#4a4d53', 0.35, [5.6, 5.6, 145.6, 40.6], 2);
        for (const v of [16, 28.5]) outline(g, '#0f1011', 0.4, [22, v - 3, 28, v + 3], 3);
      },
      more: platinum ? (k, f) => {
        // The fan and light hub clipped to the step's wall.
        const body = k.paint(black, { roughness: 0.6 });
        const white = k.paint('#e8e9ec', { roughness: 0.5 });
        const pin = k.p.pin;
        k.box(f, [4, 7, 140, 40], 0, 5, body);
        k.box(f, [117, 6, 140, 40], 5, 5.6, body);
        for (let i = 0; i < 7; i++) {
          const a = (i < 6 ? 23 : 24.5) + i * 12.9;
          k.box(f, [a, 7, a + 11, 17], 5, 5.2, k.p.dark);
          k.box(f, [a, 13.5, a + 11, 17], 5, 7.5, i < 6 ? k.p.black : white);
          for (let j = 0; j < 4; j++) k.box(f, [a + 1.8 + j * 2.5, 7.5, a + 2.4 + j * 2.5, 14], 5.8, 6.4, pin);
        }
        for (let i = 0; i < 5; i++) {
          const a = 20 + i * 19.8;
          const m = i < 4 ? k.p.black : white;
          k.plate(f, [a, 23.5, a + 16.5, 32], 5, 8, m, [{ pts: flat([a + 1.3, 24.8, a + 15.2, 30.7]) }]);
          k.box(f, [a + 1.3, 24.8, a + 15.2, 30.7], 5, 5.3, i < 4 ? k.p.dark : white);
          for (let j = 0; j < 10; j++) k.box(f, [a + 3 + (j % 5) * 2.5, 26 + Math.floor(j / 5) * 2.6, a + 3.6 + (j % 5) * 2.5, 26.6 + Math.floor(j / 5) * 2.6], 5.3, 7, pin);
        }
        k.print('hub', f, [150, 86], uprightWord('LIAN LI', 12, 11, 36, 3.6, '#060607', -1, 'italic 800'), 5.1);
      } : (k, f) => {
        // The cover over the hub's place: its ribbed slider, two round marks and a knob.
        k.box(f, [7, 11, 14, 35], 0, 0.8, k.p.plastic);
        for (let i = 0; i < 9; i++) k.box(f, [7.4, 13 + i * 2.3, 13.6, 14.2 + i * 2.3], 0.8, 2, k.p.black);
        k.disc(f, 124.5, 32, 2.5, 0, 1.2, k.p.plastic);
      },
    },
    far: {
      fan: 'fan-down',
      ink: (g) => {
        block(g, black, [0.5, 0.5, 133.5, 85.5]);
        line(g, WHITE, 1.3, [[1, 67], [76, 66.3], [102, 17.6], [134, 17.2]]);
        words(g, model, [10, 17.3, platinum ? 66 : 73, 26.8], WHITE, 'italic 700');
        if (platinum) words(g, 'V2', [67, 22, 73, 26.8], WHITE, 'italic 700');
        words(g, platinum ? 'EDGE PLATINUM PSU' : 'EDGE GOLD PSU', [10, 28.7, 60, 32], GREY, 'italic 600');
        words(g, 'LIAN LI', [93.5, 62, 125, 67], WHITE, 'italic 800');
      },
    },
    near: {
      fan: 'fan-up',
      ink: (g) => {
        block(g, black, [0.5, 0.5, 133.5, 85.5]);
        at(g, 9.5, 8.5, lianLi(5, WHITE));
        words(g, model, [23, 5, 54, 9.3], WHITE, 'italic 700');
        words(g, platinum ? 'EDGE PLATINUM PSU' : 'EDGE GOLD PSU', [23, 11, 52, 13], WHITE, '600');
        eighty([109, 4, 117, 14.5], platinum ? '#b9bdc4' : '#d9a441')(g);
        line(g, WHITE, 0.35, [[1, 16.5], [133, 16.5]]);
        outline(g, SILVER, 0.25, [4, 19, 62, 51]);
        for (const v of [22.5, 30, 35.5, 41, 46]) line(g, SILVER, 0.25, [[4, v], [62, v]]);
        line(g, SILVER, 0.25, [[24, 19], [24, 51]]);
        for (const u of [31.5, 39, 47, 54.5]) line(g, SILVER, 0.25, [[u, 30], [u, 46]]);
        for (let i = 0; i < 24; i++) line(g, SILVER, 0.55, [[65, 20 + i * 2.55], [65 + 38 + ((i * 17) % 26), 20 + i * 2.55]]);
        for (let i = 0; i < 6; i++) outline(g, WHITE, 0.5, [6 + i * 9.5, 54, 12 + i * 9.5, 59], i % 2 ? 2.5 : 0.4);
        block(g, '#e6e8ea', [3, 70, 62, 83.5]);
        for (let i = 0; i < 44; i++) block(g, '#17181a', [8 + i * 1.1, 72, 8.3 + i * 1.1 + ((i * 7) % 4) * 0.15, 78]);
        words(g, `G9P${model}`, [16, 79.7, 48, 82], '#17181a', '600');
      },
    },
    top: (g) => outline(g, '#1c1d20', 0.6, [3, 3, 131, 147], 2),
  };
};

/** ROG's squared capitals, 10 high, traced from the unit: their strokes' middles, with the slanted cuts. */
const ROG_CAPS: Record<string, [width: number, ...strokes: Pt[][]]> = {
  R: [9, [[1, 10], [1, 1], [8, 1], [8, 5.6], [3, 5.6]], [[4, 5.4], [8.4, 9.6]]],
  E: [8, [[8.4, 1], [1, 1], [1, 9], [7.8, 9]], [[1, 5], [7.2, 5]]],
  P: [8.6, [[1, 10], [1, 1], [7.6, 1], [7.6, 6.2], [2, 6.2]]],
  U: [8.6, [[1, 0], [1, 9], [7.6, 9], [7.6, 0]]],
  B: [8.8, [[1, 1], [6.6, 1], [6.6, 5], [1, 5]], [[6, 5], [7.8, 5], [7.8, 9], [1, 9], [1, 0]]],
  L: [7.4, [[1, 0], [1, 9], [7.4, 9]]],
  I: [2, [[1, 0], [1, 10]]],
  C: [8, [[8.6, 1], [1, 1], [1, 9], [8, 9]]],
  O: [8.6, [[3, 9], [1, 7.4], [1, 1], [7.6, 1], [7.6, 9], [2.4, 9]]],
  F: [8, [[1, 10], [1, 1], [8.6, 1]], [[1, 5.2], [7.4, 5.2]]],
  G: [8.8, [[8.8, 1], [1, 1], [1, 9], [7.8, 9], [7.8, 4.8], [4.8, 4.8]]],
  A: [8.6, [[1, 10], [1, 1], [7.6, 1], [7.6, 10]], [[1, 6.6], [7.6, 6.6]]],
  M: [10, [[1, 10], [1, 1.4], [5, 6], [9, 1.4], [9, 10]]],
  S: [8.4, [[8.6, 1], [1, 1], [1, 5], [7.4, 5], [7.4, 9], [0, 9]]],
};
const rogCaps = (text: string, [a, b, c, d]: Rect, ink: string): Draw => (g) => {
  let wide = -1.6;
  for (const ch of text) wide += (ROG_CAPS[ch]?.[0] ?? 3) + 1.6;
  g.save();
  g.translate(a, b);
  g.scale((c - a) / wide, (d - b) / 10);
  g.lineJoin = 'miter';
  for (const ch of text) {
    const [w, ...strokes] = ROG_CAPS[ch] ?? [3];
    line(g, ink, 2, ...strokes);
    g.translate(w + 1.6, 0);
  }
  g.restore();
};
/** The model's name in dots, seven rows of them, as printed. */
const DOTS: Record<string, string> = {
  S: '.#######/##....../##....../########/......##/......##/.######.', T: '########/...##.../...##.../...##.../...##.../...##.../...##...',
  R: '########/##....##/##....##/##.#####/##..##../##...##./##....##', I: '##/##/##/##/##/##/##', X: '##....##/.##..##./..####../..####../..####../.##..##./##....##',
  W: '##....##/##....##/##....##/##.##.##/########/##....##/#......#', 0: '######/##..##/##..##/##..##/##..##/##..##/######', 1: '###/.##/.##/.##/.##/.##/.##',
  2: '######/....##/....##/######/##..../##..../######', 5: '######/##..../##..../######/....##/....##/######', 7: '######/....##/....##/...##./..##../..##../..##..',
  8: '######/##..##/##..##/######/##..##/##..##/######',
};
const dotted = (text: string, [a, b, c, d]: Rect, ink: string): Draw => (g) => {
  const chars = [...text].map((ch) => (DOTS[ch] ?? '....').split('/'));
  const gap = 1.9;
  const wide = chars.reduce((q, ch) => q + ch[0]!.length + gap, -gap - 1);
  const [px, py] = [(c - a) / wide, (d - b) / 6];
  g.fillStyle = ink;
  g.beginPath();
  let x = a;
  for (const rows of chars) {
    rows.forEach((row, j) => [...row].forEach((q, i) => {
      if (q !== '#') return;
      g.moveTo(x + i * px + 0.3, b + j * py);
      g.arc(x + i * px, b + j * py, 0.3, 0, 7);
    }));
    x += (rows[0]!.length + gap) * px;
  }
  g.fill();
};
/** The lit eye shines through a hexagon mesh that covers the fan side and runs down both long sides. */
const rogAura = (w: number): PsuSpec => {
  const mesh = hexes(5.2, 0.8);
  const side = (fan: FanEdge, u: number, v: number, line0: number, line1: number, text: Pt): Side => {
    const up = fan === 'fan-up';
    const past = (x: number, y: number) => (up ? 1 : -1) * (line0 + ((line1 - line0) * x) / 180 - y);
    return {
      fan,
      holes: (s) => mesh(s, (x, y) => x > 5 && x < 175 && y > 1.5 && y < 84.5 && past(x, y) > 3.4),
      ink: (g) => {
        line(g, '#0a0b0c', 1.4, [[0, line0], [180, line1]]);
        line(g, '#4a4d52', 0.4, [[0, line0 + (up ? 1 : -1)], [180, line1 + (up ? 1 : -1)]]);
        const [x, y] = text;
        rogCaps('REPUBLIC OF GAMERS', [x, y, x + 62, y + 3.4], WHITE)(g);
        dotted(`STRIX${w}W`, [x + 0.3, y + 5.7, x + 61.7, y + 11], '#d3d6da')(g);
      },
      more: (k, f) => k.lit(`${fan}-eye`, f, [180, 86], (g) => {
        // Behind the holes is a plain dark wall, lit a little round the eye.
        block(g, '#070809', [0, 0, 180, 86]);
        const c = g.createLinearGradient(-0.1, 0, 24, 0);
        for (const [o, q] of [[0, '#8a2be8'], [0.3, '#b04cff'], [0.55, '#ff5fd0'], [1, '#ff9adf']] as [number, string][]) c.addColorStop(o, q);
        g.shadowColor = '#c04cff';
        g.shadowBlur = 14;
        rog(u, v, 71, c)(g);
        g.shadowBlur = 0;
      }, -1.12),
    };
  };
  const [near, far] = [side('fan-down', 135.5, 53.5, 71.5, 11.5, [10, 11.3]), side('fan-up', 140, 31.5, 13.5, 73, [20, 64.3])];
  return {
    steel: '#26282b',
    fan: {
      ac: 'left', at: [90, 75, 66, 7, '#17181a', 19],
      holes: (s) => hexes(4.4, 0.7)(s, but(inRects([6, 4, 176, 146]), [8, 7, 18, 17], [162, 7, 172, 17], [8, 133, 18, 143], [162, 133, 172, 143])),
      more: (k, f) => {
        cornerScrews([13, 12], [167, 12], [13, 138], [167, 138])(k, f);
        k.print('hub', f, [180, 150], (g) => {
          at(g, 90, 75, () => {
            g.setLineDash([1.6, 0.8]);
            g.strokeStyle = SILVER;
            g.lineWidth = 0.7;
            g.beginPath();
            g.arc(0, 0, 17.5, 0, 7);
            g.stroke();
            g.setLineDash([]);
            rog(0, 1, 24, SILVER)(g);
          }, Math.PI);
        }, -5.8);
      },
    },
    ac: {
      fan: 'fan-up', socket: [111, 30, 142, 54], sw: [94, 30, 109, 51],
      holes: (s) => hexes(4.2, 1.4)(s, but(inRects([18, 7, 135, 29], [5, 29, 73, 47], [5, 47, 94, 69], [5, 69, 140, 82]), [0, 58, 13, 72], [115, 76, 125, 86])),
      ink: (g) => {
        outline(g, WHITE, 0.4, [96, 57, 139.5, 64.3], 0.8);
        rog(107, 61, 9.5, WHITE)(g);
        line(g, WHITE, 0.3, [[114, 58], [114, 62.8]]);
        rogCaps('REPUBLIC OF', [117, 58.2, 135, 60], WHITE)(g);
        rogCaps('GAMERS', [117, 61, 128, 62.8], WHITE)(g);
        words(g, '0 dB Fan', [75.5, 44.5, 87, 46.2], WHITE, '600');
        label(g, 'ON', 91, 35.3, 1.9, WHITE);
        label(g, 'OFF', 91, 41.3, 1.9, WHITE);
        block(g, WHITE, [89.8, 31.4, 92.4, 33.4], 0.3);
        block(g, WHITE, [89.6, 38, 92.5, 39.4], 0.3);
      },
      more: (k, f) => {
        k.plate(f, [74, 30, 88, 43.5], 0, 0.9, k.p.plastic, [], 0.6);
        k.box(f, [76.5, 32.3, 85.5, 41.3], 0.9, 1.4, k.p.black);
        cornerScrews([13, 11], [8, 21], [137, 11], [142, 24], [8, 62], [142, 70])(k, f);
      },
    },
    cables: {
      fan: 'fan-up',
      rows: [six([34, 45], 't', [6, 14, 28.7], [6, 29, 43.3], [6, 43.7, 58], [8, 58.5, 77.7], [8, 78, 97], [V12, 97.5, 117]), six([56, 67], 't', [18, 14, 54], [10, 54.5, 77.5], [8, 78, 97], [8, 97.5, 117], [2, 129, 136])],
      ink: (g) => {
        rog(61.5, 11.2, 13, WHITE)(g);
        rogCaps('REPUBLIC OF', [69.5, 8.6, 94, 10.8], WHITE)(g);
        rogCaps('GAMERS', [69.5, 11.8, 85.5, 13.9], WHITE)(g);
        line(g, WHITE, 0.4, [[13.6, 25], [13.6, 22], [16.5, 22]], [[55.5, 22], [79.5, 22]], [[58.7, 22], [58.7, 25]], [[94.5, 22], [116.8, 22], [116.8, 25]]);
        label(g, 'Peripheral / SATA / Molex', 36, 22, 2, WHITE);
        label(g, 'CPU / PCI-E', 87, 22, 1.8, WHITE);
        line(g, WHITE, 0.4, [[13.6, 70], [13.6, 72.8], [42, 72.8]], [[49, 72.8], [87.5, 72.8]], [[78, 70], [78, 72.8]], [[107, 72.8], [118, 72.8]], [[116.8, 70], [116.8, 72.8]], [[134.5, 72.8], [136.2, 72.8], [136.2, 70]]);
        label(g, 'MB', 45.6, 72.8, 2, WHITE);
        label(g, 'CPU / PCI-E', 97.3, 72.8, 2, WHITE);
        label(g, 'Addressable', 126.5, 71.4, 1.7, WHITE);
        label(g, 'Aura RGB', 126.5, 73.9, 1.7, WHITE);
      },
      more: cornerScrews([8.5, 22], [140, 11], [10, 75.5], [140, 75.5]),
    },
    near,
    far,
    top: spec([20, 25, 160, 125], 'ROG STRIX', w, '#17181b', '#b9bbbf', '#d9a441'),
  };
};

/** Super Flower's butterfly, drawn by eye: two veined wings a side. */
const butterfly = (x: number, y: number, w: number, ink: string, turn = 0, veins?: string): Draw => (g) =>
  at(g, x, y, () => {
    g.scale(w / 24, w / 24);
    for (const s of [1, -1]) {
      area(g, ink, [[s * 0.4, 0], [s * 3, -5.5], [s * 7, -9], [s * 11, -9.5], [s * 11.6, -6.5], [s * 10, -1.5], [s * 7, 1.2], [s * 2, 1.5]], [[s * 0.4, 1], [s * 6.5, 2.2], [s * 8.4, 4.6], [s * 7.6, 8], [s * 4.8, 9.4], [s * 2.6, 7]]);
      if (veins) line(g, veins, 0.45, [[s * 1, 0.4], [s * 10.6, -8.6]], [[s * 1, 0.8], [s * 11, -4.6]], [[s * 4.4, -6.2], [s * 7.4, 0.8]], [[s * 7.6, -9], [s * 10, -2]], [[s * 1, 1.4], [s * 7.9, 5.8]], [[s * 1.4, 2.4], [s * 5.2, 9]], [[s * 5.4, 2.2], [s * 4, 8.2]]);
    }
    line(g, ink, 0.7, [[0, -1.5], [0, 5]], [[0, -1.5], [-1.4, -5]], [[0, -1.5], [1.4, -5]]);
  }, turn);
/** Super Flower's mark: the butterfly in an open ring, a line running out between the two words. */
const superFlower = ([a, b, c, d]: Rect, ink: string): Draw => (g) => {
  const h = d - b;
  const [x, y] = [a + h / 2, (b + d) / 2];
  butterfly(x + h * 0.02, y, h * 0.66, ink, 0.35)(g);
  g.strokeStyle = ink;
  g.lineWidth = h * 0.045;
  g.beginPath();
  g.arc(x, y, h * 0.48, 0.05, Math.PI * 1.62);
  g.stroke();
  line(g, ink, h * 0.045, [[x + h * 0.48, y], [c, y]]);
  words(g, 'SUPER', [a + h * 1.08, b + h * 0.05, a + (c - a) * 0.8, y - h * 0.08], ink, '900', 'Georgia, "Times New Roman", serif');
  words(g, 'FLOWER', [a + h * 1.08, y + h * 0.1, c, d - h * 0.03], ink, '900', 'Georgia, "Times New Roman", serif');
};

/**
 * Leadex III Gold: eight-sided ring slots round a badge, measured from photos of the black unit. The white one is the same
 * shell; its print is assumed dark where the black one's is white.
 */
const leadex = (w: number): PsuSpec => {
  const ink = '#26282c';
  const press = '#c4c7cd';
  /** Slot rings, each a stroke through the corners of an octagon, broken in the middle of its sides. */
  const rings: Draw = (g) => {
    g.strokeStyle = '#000';
    g.lineWidth = 6.8;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const r = 22.4 + i * 9.85;
      const half = r * Math.tan(Math.PI / 8);
      const gap = 5.6;
      for (let q = 0; q < 8; q++) {
        // The outermost ring runs on round the slanted sides.
        const through = i === 4;
        if (through && q % 2) continue;
        at(g, 80, 75, () => {
          g.beginPath();
          if (through) {
            g.moveTo(gap, -r);
            g.lineTo(half, -r);
            g.lineTo(r, -half);
            g.lineTo(r, -gap);
          } else {
            g.moveTo(Math.min(gap, half - 0.1), -r);
            g.lineTo(half, -r);
            const l = Math.max(0.1, half - gap) * Math.SQRT1_2;
            g.lineTo(half + l, -r + l);
          }
          g.stroke();
        }, (q * Math.PI) / 4);
      }
    }
  };
  const PADS: Pt[] = [[25, 19], [134, 19], [25, 131], [134, 131]];
  const pad = (u: number, v: number): Pt[] => {
    const [su, sv] = [u < 80 ? 1 : -1, v < 75 ? 1 : -1];
    return [[u - su * 8, v - sv * 6.5], [u + su * 15, v - sv * 6.5], [u - su * 8, v + sv * 16.5]];
  };
  const upside = (s: string, x: number, y: number, h: number): Draw => (g) => at(g, x, y, () => label(g, s, 0, 0, h, ink, '700'), Math.PI);
  const seam = (v: number, s: 1 | -1): Draw => (g) => line(g, '#8f939b', 0.45, [[0, v], [70, v], [72, v + s * 4.6], [88, v + s * 4.6], [90, v], [160, v]]);
  return {
    steel: '#e8e9ec',
    fan: {
      ac: 'left', at: [80, 75, 66, 7, '#17181a', 19],
      holes: () => rings,
      ink: all(butterfly(80, 75, 25, ink, Math.PI / 2, '#e8e9ec'), (g) => {
        // The rims of the pressed pads.
        for (const [u, v] of PADS) line(g, '#9a9ea6', 0.5, [...pad(u, v), pad(u, v)[0]!]);
      }),
      more: (k, f) => {
        // The fan's screws, and the row of dimples along the AC end.
        for (const [u, v] of PADS) {
          k.disc(f, u, v, 3, 0, 0.8, k.p.screw, 2.5);
          k.hex(f, u, v, 1.2, 0.8, 0.85, k.p.dark);
        }
        for (const [u, v] of [[6, 13.4], [6, 136.6], [154, 13.4]] as Pt[]) k.screwHead(f, u, v, 2.4);
        for (let i = 0; i < 6; i++) k.disc(f, 6, 31 + i * 17.6, 0.9, 0, 0.1, k.p.duct);
      },
    },
    ac: {
      fan: 'fan-up', socket: [120.5, 30, 141, 62], ears: 'v', sw: [104.4, 33, 115.2, 50],
      holes: (s) => hexes(4.7, 1.1)(s, but(inRects([4, 6, 146, 84]), [100.5, 19.5, 145, 53], [116, 19.5, 145, 72], [8, 27, 21, 50], [0, 0, 9, 9], [141, 0, 150, 9])),
      ink: all(upside('100V~240V', 109.5, 23, 1.9), upside('60 / 50 Hz', 109.5, 26, 1.9), upside('FAN', 14.8, 31, 2.2)),
      more: (k, f) => k.rocker(f, [11, 34.5, 18.5, 46.5]),
    },
    cables: {
      fan: 'fan-down',
      rows: [six([21.6, 32.6], 'b', [10, 16.6, 39.4], [18, 41.2, 80.6], [8, 94, 112.5], [8, 113.2, 131.7]), six([41.7, 52.3], 'b', [6, 17.1, 31.1], [6, 31.7, 45.6], [6, 46.3, 60.2], [6, 60.9, 74.8], [8, 75.8, 93.6], [8, 94.4, 112.4], [8, 113.4, 131.7])],
      ink: (g) => {
        for (const [s, x0, x1, y] of [['M/B', 17, 80.6, 18.2], ['CPU', 94.4, 131.7, 18.2], ['SATA / PERIF', 17, 75.3, 60], ['VGA', 76.4, 131.7, 60]] as [string, number, number, number][]) {
          block(g, ink, [x0, y - 1.25, x1, y + 1.25], 0.8);
          label(g, s, (x0 + x1) / 2, y, 1.9, '#f2f3f5', '600');
        }
        for (const [s, x, y] of [['1', 112, 36], ['2', 131, 36], ['1', 30.5, 56], ['2', 45, 56], ['3', 59.6, 56], ['4', 74.2, 56], ['1', 93.3, 56], ['2', 112, 56], ['3', 131, 56]] as [string, number, number][]) label(g, s, x, y, 2.3, ink, '700');
        superFlower([17, 67, 53, 79.5], ink)(g);
      },
      more: cornerScrews([86, 36.7], [9.5, 47.6], [138.5, 47.6]),
    },
    near: {
      fan: 'fan-down',
      ink: (g) => {
        const gold = '#d19a22';
        seam(10.5, -1)(g);
        block(g, '#101112', [15, 16.4, 144, 79.5], 1.2);
        outline(g, gold, 0.5, [16.5, 17.9, 142.5, 78], 1.2);
        superFlower([18.5, 20.5, 56, 33], WHITE)(g);
        words(g, 'SF-850F14HG', [94, 21, 129.5, 24.6], WHITE, '800');
        words(g, 'Switching power supply', [94, 27, 129.5, 29.8], WHITE, '600');
        eighty([131, 19.5, 141.5, 33.5], gold)(g);
        words(g, 'LEADEX III', [106, 37.8, 140.5, 41.8], gold, 'italic 900');
        // The ratings, as printed.
        const [x0, x1, y] = [17.5, 104.5, 35.3];
        const dark = '#17181a';
        block(g, gold, [x0, y, x1, y + 20.5]);
        const v = [0, 3.5, 7, 11.5, 16, 20.5].map((q) => y + q);
        for (const q of v.slice(1, -1)) line(g, dark, 0.25, [[x0, q], [x1, q]]);
        line(g, dark, 0.25, [[52, v[0]!], [52, v[5]!]]);
        const xs = [57, 67.5, 78.5, 90, 99.8];
        for (const q of [62, 73, 84, 95]) line(g, dark, 0.25, [[q, v[1]!], [q, v[3]!]]);
        for (const q of [73, 84, 95]) line(g, dark, 0.25, [[q, v[3]!], [q, v[4]!]]);
        const put = (s: string, x: number, r: number, h = 1.7) => label(g, s, x, (v[r]! + v[r + 1]!) / 2, h, dark, '700');
        put('AC INPUT', 34, 0);
        put('100Vac~240Vac  10A  60Hz/50Hz', 78, 0);
        put('DC OUTPUT', 34, 1);
        put('Max output current', 34, 2, 1.6);
        put('Max combined wattage', 34, 3, 1.6);
        put(`${w}W`, 34, 4);
        RAILS.forEach((s, i) => put(s, xs[i]!, 1));
        ['20A', '20A', '70.8A', '0.5A', '3.0A'].forEach((s, i) => put(s, xs[i]!, 2));
        ([['100W', 62], ['849.6W', 78.5], ['6W', 90], ['15W', 99.8]] as [string, number][]).forEach(([s, x]) => put(s, x, 3));
        put(`${w}W`, 78, 4);
        block(g, '#e6e7e9', [106, 44.5, 141, 56], 1);
        for (let i = 0; i < 40; i++) block(g, dark, [109 + i * 0.73, 46, 109.2 + i * 0.73 + ((i * 7) % 4) * 0.1, 52]);
        for (let i = 0; i < 9; i++) outline(g, WHITE, 0.4, [18.5 + i * 8.2, 58.3, 23.5 + i * 8.2, 62.6], i % 3 ? 2.1 : 0.4);
        for (let i = 0; i < 6; i++) line(g, i % 2 ? '#a8392f' : GREY, 0.6, [[18.5, 66 + i * 1.9], [78 - ((i * 7) % 13), 66 + i * 1.9]]);
        words(g, 'Active PFC', [103, 72, 116.5, 74.2], WHITE, '700');
      },
    },
    // The name is pressed into this side: a shaded line with a light one beside it.
    far: { fan: 'fan-up', ink: all(seam(76.3, -1), (g) => at(g, 0.5, 0.5, superFlower([26, 18, 135, 57], '#f8f9fb')), superFlower([26, 18, 135, 57], press)) },
  };
};

const DESIGNS: Record<MeasuredPsuId, (watts: number) => PsuSpec> = {
  'corsair-rme': rme,
  'corsair-rmx': rmx,
  'corsair-sf': sf,
  'corsair-cx': () => cx,
  'corsair-shift': shift,
  'corsair-shift-crystal': shiftCrystal,
  'msi-agl': agl,
  'msi-a1000gl': () => a1000gl,
  'msi-a1000gl-2': () => a1000gl2,
  'msi-gls': () => gls,
  'msi-bn': bn,
  'msi-mpg': mpg,
  'msi-meg': () => meg,
  'tt-gfa3': gfa3,
  'tt-bx1': () => bx1,
  'asus-tuf': () => tufGold,
  'rog-aura': rogAura,
  'giga-ud': () => ud850,
  'deepcool-pn': () => pn,
  'seasonic-focus': focus,
  'seasonic-core': core,
  'seasonic-vertex': vertex,
  'cm-mwe-gold-v3': mweGold,
  'cm-mwe-1050': () => mwe1050,
  'cm-v-sfx': () => v850,
  'cm-bronze-v3': () => bronze,
  'bq-pp13': pp13,
  'bq-pp12': () => pp12,
  'nzxt-c': nzxtC,
  'nzxt-c750-core': () => c750,
  'lianli-sp': sp,
  'sf-leadex': leadex,
  'lianli-edge-gold': (w) => edge(w, false),
  'lianli-edge-platinum': (w) => edge(w, true),
};

/** The long side with the unit's name on it, where that is not the near one. */
const NAMED_FAR: MeasuredPsuId[] = [
  'corsair-rmx', 'msi-agl', 'msi-a1000gl', 'msi-a1000gl-2', 'msi-bn', 'msi-mpg', 'msi-meg', 'tt-gfa3', 'asus-tuf', 'rog-aura', 'giga-ud', 'seasonic-core', 'cm-v-sfx',
  'bq-pp13', 'bq-pp12', 'lianli-sp', 'lianli-edge-gold', 'lianli-edge-platinum', 'sf-leadex',
];
/**
 * How a unit is shown on its own: with its name towards the viewer and the right way up. Names that read with the fan
 * upwards are shown lying down, fan on top; the others standing, fan in front and the name on top. `turn` takes local axes
 * to the page's (x right, y up, z towards the viewer).
 * Seen from the right, where the light falls: that is the socket end or the AC end, whichever way the name puts it. `left`
 * for the units with their sockets on a step, which would be out of sight.
 */
export function psuPose(look: MeasuredPsuId, watts: number): { turn: THREE.Matrix4; lying: boolean; left: boolean } {
  const far = NAMED_FAR.includes(look);
  const lying = DESIGNS[look](watts)[far ? 'far' : 'near']?.fan === 'fan-up';
  const x = V(lying === far ? 1 : -1, 0, 0);
  const y = lying ? V(0, -1, 0) : V(0, 0, -1);
  return { turn: new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)), lying, left: x.x < 0 && look.startsWith('lianli-edge') };
}

const socketRects = (rows: Row[] = []): Rect[] => rows.flatMap((r) => r.s.map(([, a, b]): Rect => (r.upright ? [r.at[0], a, r.at[1], b] : [a, r.at[0], b, r.at[1]])));
/** The cut-outs a panel needs for its sockets. */
const openings = (rows?: Row[]) => socketRects(rows).map(socketOpening);
/** A side's print, cut out where its sockets are. */
const clearOf = (ink: Draw, rows?: Row[]): Draw => (g) => {
  ink(g);
  const tabs = (rows ?? []).flatMap((r) => r.s.map(() => r.tab));
  socketRects(rows).forEach(([a, b, c, d], i) => {
    g.clearRect(a - 0.4, b - 0.4, c - a + 0.8, d - b + 0.8);
    const [u, v, t] = [(a + c) / 2, (b + d) / 2, tabs[i]];
    if (t === 't' || t === 'b') g.clearRect(u - 2.3, t === 't' ? b - 4.4 : d, 4.6, 4.4);
    else g.clearRect(t === 'l' ? a - 4.4 : c, v - 2.3, 4.4, 4.6);
  });
};

/** A measured unit, in psuStyles.ts's local frame. */
export function measuredPsu(look: MeasuredPsuId, c: { len: number; h: number; w: number; watts: number }, reg: PsuKitRegistry): THREE.Group {
  const { h, w } = c;
  const s = DESIGNS[look](c.watts);
  const len = c.len - (s.ledge?.deep ?? 0);
  const steel = reg.own(new THREE.MeshStandardMaterial({ color: s.steel ?? '#2d2e32', metalness: 0.35, roughness: 0.6 }));
  const k = new PsuKit(len, h, w, `${look}:${c.watts}`, steel, reg, s.cut);
  const { F, p } = k;
  const end: Pt = [w, h];
  const long: Pt = [len, h];

  const fanUp = (F.fan(s.fan.ac));
  const fanSize: Pt = s.fan.ac === 'left' || s.fan.ac === 'right' ? [len, w] : [w, len];
  // Sides stop short of the casing's edges, which are folded over; a clear unit's glass sides run right to them.
  const R = FOLD;
  if (s.clear) k.box(F.top, [12, 40, len - 16, w - 40], -(h - 29), -1.2, p.dark);
  else {
    k.folds();
    // The AC end's own picture may be upside down: the insides are laid out with the fan at the top.
    const flip = ([a, b, c, d]: Rect): Rect => (s.ac.fan === 'fan-up' ? [a, b, c, d] : [w - c, h - d, w - a, h - b]);
    psuInside(k, [flip(s.ac.socket), flip(s.ac.sw)]);
    // Unlit walls just inside the casing.
    for (const f of [F.side('near', 'fan-down'), F.side('far', 'fan-down')]) k.box(f, [1.2, 1.2, len - 1.2, h - 1.2], -9, -8.8, p.dark);
    k.plate(F.top, k.outline(F.top, [len, w], 0.4), -1.6, -1.4, p.dark);
    k.box(F.cables('fan-down'), [1.2, 1.2, w - 1.2, h - 1.2], -9, -8.8, p.dark);
  }

  // ----- fan side -----
  k.holed('fan', fanUp, fanSize, s.fan.holes(fanSize));
  k.fan(fanUp, ...s.fan.at);
  if (!s.clear) {
    // Under the fan it is nearly dark: a veil only seen from the fan's side takes the light off what lies there.
    const veil = reg.own(new THREE.MeshBasicMaterial({ color: '#050506', transparent: true, opacity: 0.6, depthWrite: false }));
    k.flat(fanUp, [2, 2, fanSize[0] - 2, fanSize[1] - 2], -27.6, veil);
    // No daylight through the AC end's holes when looking in past the fan: this wall only shows from inside.
    const inner = reg.own(new THREE.MeshBasicMaterial({ color: '#060607', side: THREE.BackSide }));
    k.flat(F.ac('fan-up'), [2 + k.cut, 1.2, w - 2 - k.cut, h - 1.2], -1.3, inner);
    // Nor out through the fan when looking in at the AC end.
    k.flat(fanUp, [2, 2, fanSize[0] - 2, fanSize[1] - 2], -3.6, inner);
    // The fan's housing closes the rest of that side: nothing shows round it but the dark.
    const [u, v, r] = s.fan.at;
    k.plate(fanUp, k.outline(fanUp, fanSize, -0.4), -3.4, -2.4, p.duct, [{ c: [u, v], rad: Math.min(r, u - 4, v - 4, fanSize[0] - u - 4, fanSize[1] - v - 4) }]);
  }
  if (s.fan.ink) k.print('fan-ink', fanUp, fanSize, s.fan.ink);
  s.fan.more?.(k, fanUp);

  // ----- AC end -----
  const ac = F.ac(s.ac.fan);
  k.holed('ac', ac, end, all(s.ac.holes(end), (g) => area(g, '#000', acOpening(s.ac.socket, s.ac.flip))));
  k.acSocket(ac, s.ac.socket, s.ac.ears, s.ac.flip);
  // The fan is out of the light behind the lowest rows of holes.
  const g0 = 1 + k.cut;
  const low: Rect = s.ac.fan === 'fan-up' ? [g0, 1, w - g0, 32] : [g0, h - 32, w - g0, h - 1];
  const [su0, sv0, su1, sv1] = s.ac.socket;
  const shade = ([a, b, c, d]: Rect) => {
    if (d - b < 1) return;
    k.flat(ac, [a, b, c, d], -4, p.dark);
    const inner = s.ac.fan === 'fan-up' ? d : b;
    k.box(ac, [a, inner - 0.5, c, inner + 0.5], -12.5, -4, p.dark);
  };
  shade([low[0], low[1], su0 + 2, low[3]]);
  shade([su1 - 2, low[1], low[2], low[3]]);
  shade(s.ac.fan === 'fan-up' ? [su0, 1, su1, Math.min(32, sv0 + 2)] : [su0, Math.max(h - 32, sv1 - 2), su1, h - 1]);
  for (const u of [su0 + 1.5, su1 - 1.5]) k.box(ac, [u - 0.5, low[1], u + 0.5, low[3]], -12.5, -4, p.dark);
  k.rocker(ac, s.ac.sw, s.ac.swColour ? k.paint(s.ac.swColour) : undefined, s.ac.oFirst);
  if (s.ac.ink) k.print('ac-ink', ac, end, s.ac.ink);
  s.ac.more?.(k, ac);
  // The screw holes that hold the unit in the case, where every maker has them.
  const std = F.ac('fan-up');
  for (const [u, v] of (h > 70 ? [[6, 6], [144, 6], [6, 70], [120, 80]] : [[6, 6], [119, 6], [6, 58], [119, 58]]) as Pt[]) k.disc(std, u, v, 1.7, 0, 0.15, p.dark);

  // ----- cable end -----
  const out = F.cables(s.cables.fan);
  if (s.clear) k.box(out, [0, 1, w, h - 1], -2.5, 0, k.m.glass);
  else k.plate(out, k.outline(out, end), -1, 0, steel, openings(s.cables.rows));
  if (s.cables.ink) k.print('cable-ink', out, end, clearOf(s.cables.ink, s.cables.rows));
  for (const [u, v] of s.cables.screws ?? []) k.screwHead(out, u, v, 2.3);
  s.cables.more?.(k, out);
  const sockets = (f: Frame, rows: Row[] = [], deep?: number) => {
    for (const r of rows) {
      const m = r.mat ? k.paint(r.mat) : undefined;
      for (const [pins, a, b] of r.s) {
        const sense = pins === V12;
        const one = pins === 5.1;
        const cols = one ? 5 : sense ? 6 : pins / 2;
        const rect: Rect = r.upright ? [r.at[0], a, r.at[1], b] : [a, r.at[0], b, r.at[1]];
        if (r.upright) k.socket(f, rect, one ? 1 : 2, cols, r.tab, sense, m, deep);
        else k.socket(f, rect, cols, one ? 1 : 2, r.tab, sense, m, deep);
      }
    }
  };
  sockets(out, s.cables.rows);
  if (s.cables.hole) {
    // Fixed cables: a collar with the bundle's cut ends in it (the cables themselves aren't drawn).
    const [u, v] = s.cables.hole;
    k.ring(out, u, v, 13.5, 1.3, 0, p.black);
    k.disc(out, u, v, 13, 0, 0.3, p.dark);
    const sleeve = k.paint('#26282b', { roughness: 0.8 });
    for (const [n, r] of [[1, 0], [6, 4.4], [12, 8.8]] as Pt[]) for (let i = 0; i < n; i++) k.disc(out, u + r * Math.cos((i / n) * Math.PI * 2), v + r * Math.sin((i / n) * Math.PI * 2), 2, 0.3, 1.4, sleeve);
  }

  // ----- the two long sides, and the side away from the fan -----
  for (const which of ['near', 'far'] as const) {
    const side = s[which];
    const f = F.side(which, side?.fan ?? 'fan-down');
    if (side?.holes) {
      k.holed(which, f, long, side.holes(long));
      k.box(f, [1, 1, len - 1, h - 1], -2.7, -2.5, p.dark);
    }
    else if (s.clear) k.box(f, [1, 1, len, h - 1], -2.5, 0, k.m.glass);
    else k.plate(f, k.outline(f, long), -1, 0, steel, openings(side?.rows));
    if (side?.ink) k.print(`${which}-ink`, f, long, clearOf(side.ink, side.rows));
    // Behind a clear side the sockets are solid blocks standing on their own board.
    sockets(f, side?.rows, s.clear ? 0.9 : undefined);
    side?.more?.(k, f);
  }
  if (s.clear) k.box(F.top, [0, 0, len, w], -1, 0, steel);
  else k.plate(F.top, k.outline(F.top, [len, w]), -1, 0, steel);
  if (s.top) k.print('top', F.top, [len, w], s.top);

  if (s.ledge) {
    const { deep, thick, rows, ink, front } = s.ledge;
    const f = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)).setPosition(len, h - thick, 0);
    k.box(f, [0, 0, w, deep], -(thick - 0.2), -8, steel);
    k.plate(f, [0, 0, w, deep], -8, 0, steel, openings(rows));
    // The body's folded edge doesn't run where the ledge joins it.
    k.box(f, [0, -R - 0.2, w, 0], -(thick - 0.2), 0, steel);
    k.print('ledge', f, [w, deep], ink);
    sockets(f, rows);
    const edge = F.cables('fan-up').clone().multiply(new THREE.Matrix4().makeTranslation(0, thick - h, deep));
    if (front) k.print('ledge-front', edge, [w, thick], front);
  }

  k.flush();
  return k.group;
}
