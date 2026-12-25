/**
 * The specification labels on power supplies, laid out after photos of the real ones (docs/PSU_LOOKS.md): each is drawn in
 * the pixels of the photo it was measured on and set on the casing in mm. Ratings are the ones read there or given in
 * that unit's review; a figure nobody read stays a grey bar. Warnings, addresses, part and serial numbers are only marks
 * that look like small print.
 */
import type { Rect } from './caseKit';
import type { Draw } from './fanMarks';
import { area, at, block, COND, line, outline, SANS, words, type Pt } from './psuKit';

type Ctx = CanvasRenderingContext2D;

/** What a label says: the mains line, the amps on 3.3, 5, 12, -12 and 5VSB, and the watts of 3.3 + 5, 12, -12 and 5VSB. */
export interface Ratings { ac: string; amps: string[]; watts: string[] }
export const rated = (ac: string, amps: string, watts: string): Ratings => ({ ac, amps: amps.split(' '), watts: watts.split(' ') });

/** Draw in the pixels of a photo: its box `from` lands on the box `to`, in mm. */
export const inPhoto = (from: Rect, to: Rect, d: Draw): Draw => (g) =>
  at(g, to[0], to[1], () => {
    g.scale((to[2] - to[0]) / (from[2] - from[0]), (to[3] - to[1]) / (from[3] - from[1]));
    g.translate(-from[0], -from[1]);
    d(g);
  });
/** The side away from the fan as reviewers photograph it: the mains end at the top, `w` across. */
export const acUp = (w: number, d: Draw): Draw => (g) => at(g, 0, w, d, -Math.PI / 2);

/** Words from `x` on, `h` tall, about the height `y`; 'c' centres them there and 'r' ends them there. */
const text = (g: Ctx, s: string, x: number, y: number, h: number, ink: string, style = '600', where: 'l' | 'c' | 'r' = 'l', family = SANS) => {
  g.save();
  g.font = `${style} 100px ${family}`;
  g.textAlign = where === 'l' ? 'left' : where === 'c' ? 'center' : 'right';
  g.textBaseline = 'middle';
  g.translate(x, y);
  g.scale(h / 72, h / 72);
  g.fillStyle = ink;
  g.fillText(s, 0, 4);
  g.restore();
};
/** `n` lines of small print, `step` apart, as words too small to read. */
export const small = (g: Ctx, ink: string, x: number, y: number, long: number, n: number, step: number, h: number) => {
  for (let i = 0; i < n; i++) {
    const end = x + long * (i === n - 1 ? 0.72 : 1 - ((i * 5) % 4) * 0.03);
    for (let u = x, j = 0; u < end - h; j++) {
      const q = Math.min(h * (1.1 + ((j * 7 + i * 5) % 6) * 0.7), end - u);
      block(g, ink, [u, y + i * step, u + q, y + i * step + h * 0.66], h * 0.2);
      u += q + h * 0.6;
    }
  }
};
export const barCode = (g: Ctx, [a, b, c, d]: Rect, unit: number) => {
  for (let u = a, i = 0; u < c; u += unit * (2.3 + ((i * 7) % 3) * 0.7), i++) block(g, '#17181a', [u, b, u + unit * (0.7 + ((i * 5) % 3) * 0.45), d]);
};
/** The 80 PLUS badge: its metal on black, as printed on labels. */
export const badge80 = (g: Ctx, [a, b, c, d]: Rect, metal = '#e3b23c', grade = 'GOLD') => {
  const [w, h] = [c - a, d - b];
  block(g, metal, [a, b, c, d], w * 0.17);
  block(g, '#141414', [a + w * 0.05, b + h * 0.04, c - w * 0.05, d - h * 0.04], w * 0.13);
  block(g, metal, [a + w * 0.11, b + h * 0.08, c - w * 0.11, b + h * 0.75], w * 0.08);
  words(g, '80', [a + w * 0.2, b + h * 0.14, c - w * 0.2, b + h * 0.52], '#141414', '900', COND);
  words(g, 'PLUS', [a + w * 0.2, b + h * 0.58, c - w * 0.2, b + h * 0.69], '#141414', '900');
  words(g, grade, [a + w * 0.3, b + h * 0.81, c - w * 0.3, b + h * 0.9], '#f0f0f0', '700');
};
type Mark = 'CE' | 'FC' | 'UKCA' | 'EAC' | 'CCC' | 'RCM' | 'BIN' | 'TEN' | 'TUV' | 'TUVBOX' | 'KC' | 'ROHS' | 'BIS' | 'CB' | 'WARN' | 'VOLT' | 'S';
/** An approval mark `h` tall with its middle at (x, y). */
const mark = (g: Ctx, kind: Mark, x: number, y: number, h: number, ink: string) => {
  const r = h / 2;
  const t = h * 0.11;
  const ring = (u: number, v: number, q: number, from = 0, to = 7, w = t) => { g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); g.arc(u, v, q, from, to); g.stroke(); };
  const tri = (q: number): Pt[] => [[x, y - q], [x + q * 1.13, y + q * 0.86], [x - q * 1.13, y + q * 0.86]];
  switch (kind) {
    case 'CE':
      ring(x - r * 0.5, y, r * 0.85, 1, Math.PI * 2 - 1, t * 1.4);
      ring(x + r * 1.45, y, r * 0.85, 1.4, Math.PI * 2 - 1.4, t * 1.4);
      line(g, ink, t * 1.4, [[x + r * 0.65, y], [x + r * 1.3, y]]);
      break;
    case 'FC':
      line(g, ink, t * 1.6, [[x - r * 1.05, y + r * 0.9], [x - r * 1.05, y - r * 0.8], [x + r * 0.1, y - r * 0.8]], [[x - r * 1.05, y], [x - r * 0.35, y]]);
      ring(x + r * 0.45, y, r * 0.78, 0.8, Math.PI * 2 - 0.8, t * 1.4);
      ring(x + r * 0.5, y, r * 0.38, 0.9, Math.PI * 2 - 0.9, t);
      break;
    case 'UKCA':
      words(g, 'UK', [x - r * 0.95, y - r, x + r * 0.95, y - r * 0.12], ink, '800');
      words(g, 'CA', [x - r * 0.95, y + r * 0.12, x + r * 0.95, y + r], ink, '800');
      break;
    case 'EAC':
      line(g, ink, t * 1.3, [[x - r * 0.45, y - r * 0.9], [x - r * 0.98, y - r * 0.9], [x - r * 0.98, y + r * 0.9], [x - r * 0.45, y + r * 0.9]], [[x - r * 0.98, y], [x - r * 0.5, y]], [[x - r * 0.24, y + r], [x - r * 0.24, y - r * 0.9], [x + r * 0.24, y - r * 0.9], [x + r * 0.24, y + r]], [[x - r * 0.24, y + r * 0.2], [x + r * 0.24, y + r * 0.2]], [[x + r, y - r * 0.9], [x + r * 0.5, y - r * 0.9], [x + r * 0.5, y + r * 0.9], [x + r, y + r * 0.9]]);
      break;
    case 'CCC':
      g.strokeStyle = ink;
      g.lineWidth = t * 0.8;
      g.beginPath();
      g.ellipse(x, y, r * 1.25, r * 0.95, 0, 0, 7);
      g.stroke();
      for (const u of [-0.55, 0, 0.55]) ring(x + u * r, y, r * 0.42, 0.9, Math.PI * 2 - 0.9, t * 1.1);
      break;
    case 'RCM':
      line(g, ink, t, [...tri(r * 0.95), tri(r * 0.95)[0]!, tri(r * 0.95)[1]!]);
      ring(x, y + r * 0.25, r * 0.38, 0.4, 5.2);
      line(g, ink, t, [[x - r * 0.15, y + r * 0.2], [x + r * 0.05, y + r * 0.42], [x + r * 0.5, y - r * 0.1]]);
      break;
    case 'BIN':
      line(g, ink, t * 0.75, [[x - r * 0.55, y - r * 0.45], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r * 0.55, y - r * 0.45], [x - r * 0.6, y - r * 0.45]], [[x - r * 0.85, y - r * 0.95], [x + r * 0.85, y + r * 0.6]], [[x + r * 0.85, y - r * 0.95], [x - r * 0.85, y + r * 0.6]]);
      block(g, ink, [x - r * 0.75, y + r * 0.76, x + r * 0.75, y + r]);
      break;
    case 'TEN':
      ring(x, y, r * 0.85, 0.35, Math.PI - 0.1, t * 1.5);
      ring(x, y, r * 0.85, Math.PI + 0.35, Math.PI * 2 - 0.1, t * 1.5);
      text(g, '10', x, y, r * 0.75, ink, '800', 'c');
      break;
    case 'TUV':
      ring(x, y, r * 0.93, 0, 7, t * 0.7);
      line(g, ink, t, [[x, y - r * 0.6], [x + r * 0.42, y + r * 0.1], [x - r * 0.42, y + r * 0.1], [x, y - r * 0.6], [x + r * 0.42, y + r * 0.1]]);
      block(g, ink, [x - r * 0.65, y + r * 0.3, x + r * 0.65, y + r * 0.45]);
      break;
    case 'TUVBOX':
      block(g, ink, [x - r, y - r, x + r, y + r], r * 0.16);
      block(g, '#17181a', [x - r * 0.88, y - r * 0.88, x + r * 0.88, y + r * 0.5], r * 0.1);
      line(g, ink === '#17181a' ? '#d9dbdf' : ink, t, [[x, y - r * 0.65], [x + r * 0.4, y], [x - r * 0.4, y], [x, y - r * 0.65], [x + r * 0.4, y]]);
      block(g, ink === '#17181a' ? '#d9dbdf' : ink, [x - r * 0.65, y + r * 0.2, x + r * 0.65, y + r * 0.33]);
      outline(g, ink, t * 0.5, [x + r * 1.1, y - r, x + r * 3, y + r]);
      small(g, ink, x + r * 1.2, y - r * 0.8, r * 1.6, 4, r * 0.28, r * 0.17);
      small(g, ink, x + r * 1.2, y + r * 0.55, r * 1.6, 1, r * 0.28, r * 0.17);
      break;
    case 'KC':
      line(g, ink, t * 1.4, [[x - r * 0.75, y - r], [x - r * 0.75, y + r * 0.35]], [[x + r * 0.1, y - r], [x - r * 0.7, y - r * 0.3], [x - r * 0.1, y + r * 0.3]]);
      ring(x + r * 0.3, y + r * 0.25, r * 0.66, 0.9, Math.PI * 2 - 0.9, t * 1.4);
      break;
    case 'ROHS':
      ring(x, y - r * 0.25, r * 0.68, 0, 7, t * 1.1);
      line(g, ink, t * 1.3, [[x - r * 0.95, y - r * 0.25], [x + r * 0.5, y - r * 0.25]]);
      small(g, ink, x - r * 0.6, y + r * 0.66, r * 1.2, 1, 1, r * 0.3);
      break;
    case 'BIS':
      outline(g, ink, t, [x - r * 0.9, y - r * 0.95, x + r * 0.9, y + r * 0.95], r * 0.2);
      ring(x, y - r * 0.34, r * 0.3, 2.2, 6.6);
      ring(x, y + r * 0.34, r * 0.3, -1, 3.6);
      break;
    case 'CB': words(g, 'CB', [x - r * 0.95, y - r * 0.8, x + r * 0.95, y + r * 0.8], ink, '700', 'Georgia, serif'); break;
    case 'S':
      ring(x, y, r * 0.9, 0, 7, t);
      text(g, 'S', x, y, r, ink, '800', 'c');
      break;
    default: {
      area(g, ink, tri(r));
      const hole = ink === '#17181a' ? '#d9dbdf' : '#17181a';
      if (kind === 'WARN') { block(g, hole, [x - r * 0.09, y - r * 0.4, x + r * 0.09, y + r * 0.28]); block(g, hole, [x - r * 0.09, y + r * 0.42, x + r * 0.09, y + r * 0.6]); }
      else area(g, hole, [[x + r * 0.1, y - r * 0.45], [x - r * 0.35, y + r * 0.2], [x, y + r * 0.15], [x - r * 0.1, y + r * 0.65], [x + r * 0.35, y], [x + r * 0.02, y + r * 0.02]]);
    }
  }
};
export const marks = (g: Ctx, ink: string, y: number, h: number, ...row: [Mark, number][]) => { for (const [m, x] of row) mark(g, m, x, y, h, ink); };
/** The Indian standard's mark with its lines above and below. */
const bis = (g: Ctx, ink: string, x: number, y: number, h: number) => {
  text(g, 'IS 13252 (Part 1)/', x, y - h * 1.5, h * 0.29, ink, '500', 'c');
  text(g, 'IEC 60950-1', x, y - h * 1, h * 0.29, ink, '500', 'c');
  mark(g, 'BIS', x, y, h, ink);
  small(g, ink, x - h * 1.1, y + h * 0.75, h * 2.2, 1, 1, h * 0.28);
  text(g, 'www.bis.gov.in', x, y + h * 1.3, h * 0.29, ink, '500', 'c');
};

interface Table {
  ink: string;
  h: number;
  /** Lines round the cells `w` wide, or filled cells with `gap` between them. */
  rule?: number;
  fill?: string;
  style?: string;
  family?: string;
}
/** A cell: its words (null: a figure nobody read), the columns it runs over, and its own height of letter. */
type Cell = [string | null, number, number, number?];
/** Rows of cells under the edges `xs`, each row from `ys[i]` to `ys[i + 1]`. */
const table = (g: Ctx, xs: number[], ys: number[], rows: Cell[][], { ink, h, rule = 0, fill, style = '600', family }: Table) => {
  rows.forEach((row, i) => {
    const [y0, y1] = [ys[i]!, ys[i + 1]!];
    for (const [s, a, b, own] of row) {
      const [x0, x1] = [xs[a]!, xs[b]!];
      if (fill) block(g, fill, [x0 + 1, y0 + 1, x1 - 1, y1 - 1]);
      if (rule) outline(g, ink, rule, [x0, y0, x1, y1]);
      const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
      if (s === null) { g.save(); g.globalAlpha = 0.45; block(g, ink, [x - h * 1.1, y - h * 0.35, x + h * 1.1, y + h * 0.35], h * 0.15); g.restore(); }
      else if (s) text(g, s, x, y, own ?? h, ink, style, 'c', family);
    }
  });
};
const amps = (r: Ratings | undefined, unit = 'A') => (i: number) => (r ? `${r.amps[i]}${unit}` : null);
const watts = (r: Ratings | undefined, unit = 'W') => (i: number) => (r ? `${r.watts[i]}${unit}` : null);

const DARK = '#17181a';

/** Corsair's ratings block, the same on every size of its white label: RM850x's, in the pixels of its photo. */
const corsairTable = (g: Ctx, w: number, r?: Ratings, rails = ['+5V', '+3.3V', '+12V', '+5Vsb']) => {
  const [A, W] = [amps(r), watts(r)];
  text(g, 'MODEL / MODELO', 248, 202, 13, DARK, '700');
  small(g, DARK, 395, 196, 290, 1, 1, 14);
  text(g, 'POWER SUPPLY / FUENTE DE ALIMENTACIÓN', 220, 224, 11, DARK, '600');
  text(g, 'PART NUMBER:', 242, 262, 15, DARK, '700');
  small(g, DARK, 418, 254, 270, 1, 1, 16);
  for (const y of [240, 281, 341, 401, 461, 581]) line(g, '#fafbfc', 3, [[165, y], [763, y]]);
  for (const x of [218, 332]) line(g, '#fafbfc', 3, [[x, 281], [x, 581]]);
  for (const x of [440, 548, 655]) line(g, '#fafbfc', 3, [[x, 341], [x, 461]]);
  for (const x of [548, 655]) line(g, '#fafbfc', 3, [[x, 461], [x, 521]]);
  line(g, '#fafbfc', 3, [[332, 521], [763, 521]]);
  [['AC INPUT', 297], ['DC OUTPUT', 357], ['MAX LOAD', 418], ['MAX POWER', 492]].forEach(([s, y]) => {
    text(g, s as string, 277, y as number, 13, DARK, '700', 'c');
    small(g, DARK, 236, (y as number) + 11, 84, 2, 14, 8);
    for (const x of [180, 198]) small(g, DARK, x, (y as number) - 10, 14, 4, 12, 9);
  });
  if (r) text(g, r.ac, 550, 313, 14, DARK, '700', 'c');
  else block(g, 'rgba(23,24,26,0.4)', [400, 307, 700, 319]);
  rails.forEach((s, i) => {
    const x = [388, 496, 603, 711][i]!;
    text(g, s, x, 370, 14, DARK, '700', 'c');
    const v = A(s === '+3.3V' ? 0 : s === '+5V' ? 1 : i === 3 ? 4 : i);
    if (v) text(g, v, x, 430, 14, DARK, '700', 'c');
  });
  const [low, high, sb] = [W(0), W(1), W(3)];
  if (low && high && sb) { text(g, low, 441, 493, 14, DARK, '700', 'c'); text(g, high, 603, 491, 14, DARK, '700', 'c'); text(g, sb, 711, 491, 14, DARK, '700', 'c'); }
  text(g, `TOTAL POWER: ${w}W`, 551, 543, 13, DARK, '700', 'c');
  small(g, DARK, 416, 556, 268, 1, 1, 11);
};
/** The warnings and addresses beside it, `h` px of letter. */
const corsairWarnings = (g: Ctx, x: number, y: number, long: number, n: number, step: number, h: number) => {
  for (let i = 0; i < n; i++) (i % 4 === 0 ? small(g, '#17181a', x, y + i * step, long * 0.45, 1, 1, h * 1.1) : small(g, '#4c4f54', x, y + i * step, long * (0.55 + ((i * 7) % 5) * 0.1), 1, 1, h * 0.9));
};
/** The label of an RMx, 102 x 81 mm: photographed on the RM750x and RM850x. `logo` draws Corsair's mark and name in a box. */
export const corsairSquare = (to: Rect, name: string, w: number, logo: (box: Rect) => Draw, r?: Ratings): Draw =>
  inPhoto([165, -30, 1343, 848], to, (g) => {
    block(g, '#101112', [165, -30, 1343, 200], 12);
    block(g, '#d9dbdf', [165, 180, 1343, 848], 12);
    block(g, '#d9dbdf', [165, 180, 1343, 220]);
    logo([230, 24, 560, 102])(g);
    words(g, name, [880, 10, 1284, 112], '#eceeef', '700', COND);
    block(g, '#a3a6aa', [763, 180, 1343, 581]);
    corsairTable(g, w, r, ['+3.3V', '+5V', '+12V', '+5Vsb']);
    corsairWarnings(g, 776, 190, 430, 29, 13.2, 9);
    marks(g, DARK, 222, 56, ['WARN', 1106], ['VOLT', 1180]);
    small(g, DARK, 1218, 210, 100, 2, 16, 11);
    small(g, '#4c4f54', 1150, 264, 170, 9, 14, 9);
    marks(g, DARK, 636, 82, ['TUVBOX', 224], ['TUVBOX', 402], ['TUV', 578], ['BIN', 657], ['ROHS', 723]);
    marks(g, DARK, 634, 64, ['FC', 808], ['UKCA', 903], ['CE', 978], ['TEN', 1086]);
    marks(g, DARK, 708, 58, ['RCM', 808], ['CCC', 898], ['KC', 972]);
    small(g, DARK, 998, 714, 98, 2, 13, 9);
    outline(g, DARK, 1.5, [185, 692, 752, 832]);
    block(g, '#fdfdfd', [190, 702, 660, 818], 8);
    barCode(g, [232, 714, 608, 782], 3);
    small(g, DARK, 230, 790, 230, 1, 1, 15);
    outline(g, DARK, 1.5, [770, 745, 1115, 805]);
    block(g, DARK, [886, 748, 1114, 790]);
    text(g, 'Hi-POT OK', 1000, 769, 23, '#d9dbdf', '500', 'c', 'Georgia, serif');
    g.strokeStyle = DARK;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(820, 774, 28, 0, 7);
    g.stroke();
    small(g, DARK, 768, 814, 545, 1, 1, 13);
    bis(g, DARK, 1226, 700, 56);
  });
/** The label of an SF, 92 x 48 mm, in the pixels of an SF1000's. */
export const corsairSmall = (to: Rect, name: string, w: number, logo: (box: Rect) => Draw, r?: Ratings): Draw =>
  inPhoto([1004, 605, 1996, 1094], to, (g) => {
    block(g, '#dfe1e4', [1004, 605, 1996, 1094]);
    block(g, '#1c1d20', [1004, 605, 1996, 661]);
    logo([1052, 612, 1216, 652])(g);
    words(g, name, [1832, 613, 1960, 650], '#eceeef', '700', COND);
    at(g, 1010, 664, () => { g.scale(0.8, 0.6); g.translate(-165, -183); corsairTable(g, w, r); });
    corsairWarnings(g, 1498, 674, 235, 18, 12.6, 9);
    marks(g, DARK, 688, 34, ['WARN', 1760], ['VOLT', 1806]);
    small(g, DARK, 1838, 677, 68, 2, 13, 9);
    small(g, '#3c3f43', 1744, 714, 240, 8, 12, 9);
    small(g, '#3c3f43', 1744, 823, 142, 6, 12.4, 9);
    small(g, '#3c3f43', 1894, 823, 94, 6, 12.4, 9);
    marks(g, DARK, 942, 52, ['CE', 1044], ['TEN', 1142], ['FC', 1224], ['UKCA', 1308], ['CCC', 1378], ['S', 1498], ['KC', 1566], ['BIN', 1636], ['ROHS', 1701]);
    outline(g, DARK, 1.5, [1421, 916, 1522, 966]);
    marks(g, DARK, 948, 62, ['TUV', 1781]);
    marks(g, DARK, 1028, 62, ['TUV', 1781]);
    mark(g, 'RCM', 1701, 1004, 42, DARK);
    outline(g, DARK, 1.5, [1018, 974, 1522, 1086]);
    block(g, '#fdfdfd', [1068, 980, 1470, 1080], 5);
    barCode(g, [1106, 991, 1433, 1037], 2.8);
    small(g, DARK, 1146, 1046, 246, 1, 1, 20);
    outline(g, DARK, 1.5, [1526, 1030, 1740, 1066]);
    block(g, DARK, [1598, 1032, 1739, 1059]);
    text(g, 'Hi-POT OK', 1668, 1046, 15, '#dfe1e4', '500', 'c', 'Georgia, serif');
    small(g, DARK, 1526, 1073, 336, 1, 1, 9);
    bis(g, DARK, 1914, 985, 44);
  });
/** The wide label of an RMe, 140 x 42 mm, in the pixels of an RM750e's: ratings, warnings, marks. */
export const corsairWide = (to: Rect, name: string, w: number, logo: (box: Rect) => Draw, r?: Ratings): Draw =>
  inPhoto([1004, 138, 1996, 428], to, (g) => {
    block(g, '#dfe1e4', [1004, 138, 1996, 428]);
    block(g, '#0c0d0e', [1004, 138, 1996, 176]);
    logo([1032, 142, 1162, 172])(g);
    words(g, name, [1848, 143, 1984, 171], '#eceeef', '700', COND);
    // The same ratings, at this label's scale.
    at(g, 1008, 178, () => { g.scale(0.52, 0.42); g.translate(-165, -183); corsairTable(g, w, r); });
    corsairWarnings(g, 1328, 183, 215, 18, 7.8, 5.4);
    small(g, '#3c3f43', 1548, 184, 172, 8, 8.4, 6);
    small(g, '#3c3f43', 1548, 270, 78, 6, 8.6, 6);
    small(g, '#3c3f43', 1658, 270, 62, 6, 8.6, 6);
    marks(g, DARK, 387, 46, ['TUVBOX', 1044], ['TUVBOX', 1164], ['TUV', 1282]);
    outline(g, DARK, 1, [1327, 332, 1726, 414]);
    block(g, '#fdfdfd', [1331, 337, 1560, 408], 3);
    barCode(g, [1344, 345, 1548, 387], 1.9);
    small(g, DARK, 1364, 393, 160, 1, 1, 9);
    marks(g, DARK, 193, 22, ['WARN', 1745], ['VOLT', 1779]);
    small(g, DARK, 1802, 186, 52, 2, 9, 6);
    marks(g, DARK, 237, 32, ['CCC', 1762], ['ROHS', 1833]);
    marks(g, DARK, 287, 36, ['FC', 1762], ['UKCA', 1833]);
    marks(g, DARK, 339, 32, ['CE', 1755], ['TEN', 1833]);
    marks(g, DARK, 324, 36, ['KC', 1897], ['BIN', 1964]);
    bis(g, DARK, 1932, 238, 32);
    outline(g, DARK, 1, [1734, 363, 1977, 397]);
    block(g, DARK, [1804, 365, 1942, 394]);
    text(g, 'Hi-POT OK', 1873, 380, 14, '#dfe1e4', '500', 'c', 'Georgia, serif');
    small(g, DARK, 1734, 408, 230, 1, 1, 7);
  });

/** MSI's label, 111 x 62 mm: filled cells, in the pixels of an MPG A1000G's. `name` draws the line's name in a box. */
export const msiLabel = (to: Rect, w: number, msi: (box: Rect) => Draw, name: (box: Rect) => Draw, r?: Ratings, metal?: string, grade?: string): Draw =>
  inPhoto([5, 845, 1500, 1702], to, (g) => {
    const PALE = '#e4e5e7';
    const [A, W] = [amps(r), watts(r)];
    block(g, '#121314', [5, 845, 1500, 1702], 8);
    msi([40, 872, 262, 934])(g);
    name([425, 866, 1456, 938])(g);
    line(g, '#3a3c40', 1.5, [[40, 974], [1462, 974]]);
    const xs = [40, 342, 532, 722, 910, 1098, 1288];
    const cell = { ink: PALE, h: 19, fill: '#44464b', style: '600', family: COND };
    table(g, xs, [995, 1062, 1168, 1270], [[['', 0, 1], ['', 1, 6]], [['', 0, 1]], [['', 0, 1]]], cell);
    [['AC INPUT', 1012], ['DC OUTPUT', 1098], ['TOTAL POWER', 1206]].forEach(([s, y]) => { text(g, s as string, 192, y as number, 19, PALE, '600', 'c', COND); small(g, PALE, 90, (y as number) + 20, 205, 1, 1, 17); });
    if (r) { text(g, r.ac, 815, 1012, 19, PALE, '600', 'c', COND); small(g, PALE, 560, 1034, 510, 1, 1, 16); }
    else block(g, 'rgba(228,229,231,0.45)', [600, 1020, 1030, 1036]);
    // MSI prints the 5 V before the 3.3 V.
    table(g, xs, [1062, 1114, 1168], [
      ['+5V', '+3.3V', '+12V', '-12V', '+5Vsb'].map((s, i): Cell => [s, i + 1, i + 2]),
      [1, 0, 2, 3, 4].map((v, i): Cell => [A(v), i + 1, i + 2]),
    ], cell);
    table(g, xs, [1168, 1220, 1270], [[[W(0), 1, 3], [W(1), 3, 4], [W(2), 4, 5], [W(3), 5, 6]], [[`${w}W`, 1, 6]]], cell);
    badge80(g, [1316, 1002, 1457, 1199], metal ?? '#f0b92b', grade);
    mark(g, 'VOLT', 68, 1303, 44, PALE);
    text(g, 'CAUTION!', 98, 1296, 17, PALE, '700', 'l', COND);
    for (const [x, y, n] of [[108, 1318, 2], [108, 1374, 3], [676, 1284, 2], [676, 1344, 4]] as [number, number, number][]) { block(g, PALE, [x, y, x + 11, y + 11]); small(g, '#a9abb0', x + 18, y - 3, x < 400 ? 500 : 560, n, 26, 16); }
    small(g, '#a9abb0', 124, 1453, 510, 2, 17, 11);
    marks(g, PALE, 1534, 68, ['CE', 110], ['FC', 236], ['TUV', 347], ['UKCA', 433], ['EAC', 520], ['RCM', 632], ['CCC', 735], ['BIN', 831], ['KC', 908]);
    small(g, '#a9abb0', 952, 1474, 290, 7, 14.6, 10);
    text(g, 'Switching Power Supply', 88, 1620, 17, PALE, '600', 'l', COND);
    small(g, '#a9abb0', 88, 1587, 620, 1, 1, 15);
    small(g, '#a9abb0', 88, 1640, 570, 1, 1, 15);
    small(g, '#a9abb0', 88, 1674, 350, 1, 1, 15);
    marks(g, PALE, 1634, 90, ['ROHS', 777], ['TUVBOX', 875], ['TUVBOX', 1084]);
    bis(g, PALE, 1352, 1582, 62);
  });

/** Seasonic's label, 135 x 71 mm: black, with the ratings on gold. Read on a Focus GX-850; the Vertex and Core have the same. */
export const seasonicLabel = (to: Rect, line2: string, w: number, brand: (box: Rect) => Draw, name: (box: Rect) => Draw, model: string, r?: Ratings): Draw =>
  inPhoto([-14, 870, 1514, 1690], to, (g) => {
    const [PALE, GOLD, INK] = ['#eceeef', '#a8803a', '#15130f'];
    const [A, W] = [amps(r, ' A'), watts(r, ' W')];
    block(g, '#08090a', [-14, 870, 1514, 1690], 8);
    block(g, GOLD, [767, 874, 1510, 1379]);
    brand([6, 892, 366, 970])(g);
    line(g, PALE, 2.5, [[6, 988], [397, 988], [428, 943], [752, 943]]);
    area(g, GOLD, [[456, 952], [734, 952], [712, 989], [436, 989]]);
    text(g, 'Fully Modular', 585, 972, 22, INK, '700', 'c');
    name([8, 1016, 620, 1152])(g);
    words(g, line2, [8, 1184, 446, 1243], GOLD, '800');
    words(g, 'ATX 3', [472, 1214, 628, 1243], GOLD, '800');
    line(g, PALE, 1.5, [[4, 1261], [754, 1261]], [[4, 1501], [754, 1501]]);
    small(g, '#c3c5c9', 6, 1276, 345, 9, 25, 14);
    small(g, '#c3c5c9', 398, 1277, 345, 7, 21.8, 14);
    marks(g, PALE, 1466, 54, ['WARN', 657], ['VOLT', 723]);
    text(g, 'Model:', 801, 940, 23, INK, '700');
    text(g, `( ${model} )`, 801, 984, 26, INK, '700');
    const xs = [799, 939, 1051, 1163, 1276, 1389, 1502];
    const cell = { ink: INK, h: 15, rule: 2.5, style: '600' };
    block(g, '#0d0c0a', [799, 1011, 939, 1215]);
    text(g, 'AC INPUT', 870, 1032, 15, GOLD, '600', 'c');
    small(g, GOLD, 805, 1050, 128, 1, 1, 12);
    text(g, 'DC OUTPUT', 870, 1136, 15, GOLD, '600', 'c');
    small(g, GOLD, 805, 1154, 128, 1, 1, 12);
    table(g, xs, [1011, 1074, 1109, 1145, 1180, 1215], [
      [['', 1, 6]],
      ['+3.3 V', '+5 V', '+12 V', '-12 V', '+5 VSB'].map((s, i): Cell => [s, i + 1, i + 2]),
      [0, 1, 2, 3, 4].map((v): Cell => [A(v), v + 1, v + 2]),
      [[W(0), 1, 3], [W(1), 3, 4], [W(2), 4, 5], [W(3), 5, 6]],
      [[`${w} W`, 1, 6]],
    ], cell);
    if (r) text(g, r.ac, 1220, 1030, 15, INK, '600', 'c');
    else block(g, 'rgba(21,19,15,0.45)', [1090, 1024, 1350, 1036]);
    small(g, INK, 1008, 1050, 425, 1, 1, 12);
    marks(g, INK, 1257, 62, ['TUV', 824], ['TUV', 900], ['CB', 986], ['RCM', 1084], ['CE', 1172], ['UKCA', 1277], ['EAC', 1355], ['CCC', 1450]);
    text(g, 'CAN ICES-003(B)/NMB-003(B)', 791, 1301, 14, INK, '700');
    outline(g, INK, 2, [792, 1314, 911, 1369]);
    mark(g, 'FC', 816, 1336, 32, INK);
    small(g, INK, 842, 1326, 64, 2, 11, 7);
    small(g, INK, 800, 1358, 105, 1, 1, 8);
    mark(g, 'ROHS', 973, 1348, 62, INK);
    small(g, '#c3c5c9', 773, 1394, 560, 4, 22.6, 14);
    badge80(g, [6, 1509, 118, 1660], GOLD);
    marks(g, PALE, 1629, 74, ['TEN', 175]);
    area(g, PALE, [[232, 1662], [240, 1618], [280, 1598], [322, 1596], [312, 1636], [276, 1656], [246, 1652]]);
    mark(g, 'BIN', 377, 1608, 106, PALE);
    for (const [x, y, u, v] of [[463, 1523, 1, 1], [1041, 1523, -1, 1], [463, 1661, 1, -1], [1041, 1661, -1, -1]] as [number, number, number, number][]) line(g, PALE, 2, [[x + 27 * u, y], [x + 8 * u, y + 4 * v], [x, y + 26 * v]]);
    block(g, GOLD, [1133, 1523, 1504, 1662]);
    for (const [s, a, b] of [['HI-POT', 1147, 1312], ['Grounding', 1324, 1490]] as [string, number, number][]) {
      outline(g, INK, 3, [a, 1535, b, 1651], 6);
      line(g, INK, 2, [[a + 5, 1585], [b - 5, 1585]]);
      text(g, s, (a + b) / 2, 1562, 20, INK, '700', 'c');
      text(g, 'OK', (a + b) / 2, 1618, 30, INK, '700', 'c');
    }
  });

/** NZXT's label, 126 x 58 mm: grey on black, printed on the casing. Read on a C1000. */
export const nzxtLabel = (to: Rect, w: number, r?: Ratings, paper = '#17181a'): Draw =>
  inPhoto([-26, 45, 1530, 806], to, (g) => {
    const INK = '#7d8086';
    const [A, W] = [amps(r), watts(r)];
    block(g, paper, [-26, 45, 1530, 806], 10);
    words(g, 'NZXT', [8, 86, 155, 124], '#e6e8ea', '900');
    line(g, INK, 1.2, [[4, 143], [790, 143]], [[4, 223], [790, 223]], [[4, 285], [790, 285]], [[4, 382], [790, 382]], [[4, 516], [1500, 516]], [[286, 143], [286, 516]], [[790, 143], [790, 516]]);
    [['PRODUCT TYPE', 169], ['MODEL NO.', 243], ['AC INPUT RATING', 321], ['DC OUTPUT RATING', 436]].forEach(([s, y]) => { text(g, s as string, 9, y as number, 17, INK, '500'); small(g, INK, 9, (y as number) + 16, 262, 1, 1, 17); });
    text(g, 'Switching Power Supply', 295, 169, 17, INK, '500');
    small(g, INK, 295, 187, 380, 1, 1, 16);
    small(g, INK, 295, 246, 98, 1, 1, 16);
    if (r) text(g, r.ac, 295, 310, 16, INK, '500');
    small(g, INK, 295, 327, 335, 2, 24, 15);
    const cell = { ink: INK, h: 17, rule: 1.2, style: '500' };
    table(g, [286, 412, 538, 664, 790], [382, 418, 451, 483, 516], [
      ['+3.3V', '+5V', '+12V', '+5Vsb'].map((s, i): Cell => [s, i, i + 1]),
      [0, 1, 2, 4].map((v, i): Cell => [A(v), i, i + 1]),
      [[W(0), 0, 2], [W(1), 2, 3], [W(3), 3, 4]],
      [[`${w}W`, 0, 4]],
    ], cell);
    marks(g, INK, 551, 26, ['WARN', 25], ['VOLT', 226]);
    text(g, 'CAUTION!', 44, 554, 18, INK, '700');
    text(g, 'HAZARDOUS!', 246, 554, 18, INK, '700');
    text(g, 'ITE Power Supply', 594, 554, 17, INK, '600');
    small(g, '#5d6066', 9, 575, 770, 9, 22.2, 13);
    marks(g, INK, 194, 64, ['RCM', 853], ['CE', 946], ['TEN', 1063], ['CCC', 1160], ['ROHS', 1260]);
    small(g, INK, 1300, 178, 76, 2, 22, 15);
    marks(g, INK, 280, 66, ['FC', 850], ['UKCA', 944], ['BIN', 1033], ['TUV', 1114]);
    outline(g, INK, 3, [1172, 254, 1244, 306]);
    text(g, 'NOM', 1208, 280, 26, INK, '800', 'c', COND);
    marks(g, INK, 398, 92, ['TUVBOX', 858], ['KC', 1068]);
    small(g, INK, 1108, 350, 158, 7, 13.4, 9);
    small(g, INK, 810, 476, 455, 1, 1, 17);
    bis(g, INK, 1379, 412, 62);
    badge80(g, [1397, 163, 1491, 290]);
    block(g, '#f2f3f4', [830, 545, 1464, 697], 6);
    barCode(g, [922, 596, 1386, 655], 3.4);
    small(g, DARK, 922, 566, 460, 1, 1, 18);
    small(g, DARK, 966, 665, 372, 1, 1, 18);
    small(g, '#5d6066', 810, 710, 680, 3, 22, 14);
  });

/** Gigabyte's label, 129 x 115 mm, running up the casing: grey print, the shards on the left. `logo` is its name in a box. */
export const gigabyteLabel = (to: Rect, name: string, sub: string, w: number, r: Ratings): Draw =>
  inPhoto([260, -14, 1240, 856], to, (g) => {
    const INK = '#8b8e93';
    const [A, W] = [amps(r), watts(r)];
    block(g, '#17181a', [260, -14, 1240, 856], 10);
    words(g, 'GIGABYTE', [314, 8, 520, 37], INK, '800');
    line(g, INK, 5, [[275, 30], [402, 78], [482, 220]]);
    g.save();
    g.beginPath();
    for (const [x, y] of [[275, 42], [392, 86], [432, 160], [275, 100]] as Pt[]) g.lineTo(x, y);
    g.clip();
    for (let i = 0; i < 40; i++) line(g, INK, 2, [[240 + i * 7, 30], [320 + i * 7, 170]]);
    g.restore();
    area(g, INK, [[280, 124], [434, 174], [390, 187]]);
    line(g, INK, 3, [[281, 137], [376, 191], [281, 219], [281, 137], [376, 191]]);
    text(g, 'POWER SUPPLY', 697, 94, 15, INK, '600');
    small(g, INK, 905, 86, 308, 1, 1, 15);
    words(g, name, [592, 110, 1214, 188], INK, '800');
    words(g, sub, [984, 204, 1214, 242], INK, '800');
    badge80(g, [500, 96, 578, 206], '#e8d530');
    outline(g, INK, 2, [295, 258, 1213, 628]);
    for (const y of [305, 431, 470, 510, 549]) line(g, INK, 2, [[295, y], [1213, y]]);
    for (const y of [352, 392, 588]) line(g, INK, 2, [[621, y], [1213, y]]);
    line(g, INK, 2, [[621, 258], [621, 628]]);
    for (const x of [835, 968, 1104]) line(g, INK, 2, [[x, 470], [x, 588]]);
    line(g, INK, 2, [[733, 470], [733, 549]]);
    [['MODEL NAME', 281], ['AC INPUT', 344], ['PFC', 451], ['DC OUTPUT', 490], ['MAX LOAD', 522], ['MAXIMUM COMBINED WATTAGE', 580]].forEach(([s, y]) => text(g, s as string, 303, y as number, 14, INK, '600'));
    small(g, INK, 440, 274, 140, 1, 1, 14);
    small(g, INK, 400, 337, 175, 1, 1, 14);
    small(g, INK, 420, 483, 182, 1, 1, 14);
    small(g, INK, 303, 531, 212, 1, 1, 13);
    small(g, INK, 303, 591, 248, 1, 1, 13);
    text(g, `GP-${name} ${sub}`, 918, 282, 20, INK, '700', 'c');
    text(g, r.ac, 916, 328, 15, INK, '600', 'c');
    small(g, INK, 660, 367, 512, 1, 1, 13);
    small(g, INK, 705, 406, 418, 1, 1, 13);
    text(g, 'ACTIVE PFC', 917, 451, 15, INK, '600', 'c');
    ['+3.3V', '+5V', '+12V', '-12V', '+5Vsb'].forEach((s, i) => { const x = [672, 785, 900, 1035, 1161][i]!; text(g, s, x, 490, 15, INK, '600', 'c'); text(g, A(i)!, x, 532, 15, INK, '600', 'c'); });
    [732, 900, 1035, 1161].forEach((x, i) => text(g, W(i)!, x, 570, 15, INK, '600', 'c'));
    text(g, `${w}W`, 928, 609, 16, INK, '700', 'c');
    marks(g, INK, 676, 42, ['CE', 310], ['FC', 384], ['EAC', 438], ['TUVBOX', 492], ['TUV', 585], ['KC', 645], ['ROHS', 764], ['CCC', 831], ['RCM', 900], ['BIN', 964]);
    line(g, INK, 2.5, [[684, 678], [705, 660], [726, 678]], [[690, 676], [690, 696], [720, 696], [720, 676]]);
    block(g, '#2f9e4f', [1024, 653, 1102, 697]);
    words(g, 'RoHS', [1029, 672, 1097, 693], '#eaf5ec', '800', 'Georgia, serif');
    bis(g, INK, 1176, 676, 26);
    area(g, '#c9b92a', [[341, 740], [377, 802], [305, 802]]);
    text(g, '!', 341, 778, 32, DARK, '900', 'c');
    small(g, INK, 396, 716, 232, 5, 15, 10);
    small(g, INK, 396, 800, 248, 2, 15, 10);
    small(g, INK, 737, 716, 212, 5, 12.6, 9);
    small(g, INK, 737, 795, 240, 3, 12.6, 9);
    small(g, INK, 1078, 744, 120, 3, 11, 8);
    small(g, INK, 1078, 787, 138, 3, 13, 9);
  });

/** DeepCool's label, 110 x 100 mm. Read on a PN850M. `logo` is its mark in a box. */
export const deepcoolLabel = (to: Rect, name: string, w: number, logo: Draw, r: Ratings): Draw =>
  inPhoto([243, 835, 1265, 1702], to, (g) => {
    const [INK, SOFT] = ['#dcdee1', '#9b9ea4'];
    const [A, W] = [amps(r), watts(r)];
    block(g, '#1b1c20', [243, 835, 1265, 1702], 4);
    words(g, name, [318, 872, 636, 932], '#eceeef', '700');
    words(g, 'DeepCool', [914, 876, 1130, 907], INK, '600');
    at(g, 1173, 890, logo);
    badge80(g, [1130, 948, 1193, 1035]);
    text(g, 'Switching Power Supply', 316, 1021, 20, INK, '700');
    small(g, INK, 580, 1012, 160, 1, 1, 18);
    const xs = [318, 626, 740, 854, 967, 1080, 1194];
    const ys = [1040, 1074, 1107, 1140, 1173, 1207, 1240];
    table(g, xs, ys, [
      [['', 0, 1], [`${name}-FC`, 1, 6]], [['', 0, 1], [r.ac, 1, 6]],
      [['', 0, 1], ...['+3.3V', '+5V', '+12V', '-12V', '+5VSB'].map((s, i): Cell => [s, i + 1, i + 2])],
      [['', 0, 1], ...[0, 1, 2, 3, 4].map((v): Cell => [A(v), v + 1, v + 2])],
      [['', 0, 1], [W(0), 1, 3], [W(1), 3, 4], [W(2), 4, 5], [W(3), 5, 6]],
      [['', 0, 1], [`${w}W`, 1, 6]],
    ], { ink: INK, h: 14, rule: 3, style: '700' });
    ['Model No.', 'AC Input', 'DC Output', 'Max Output Current', 'Max Combined Wattage', 'Total Output'].forEach((s, i) => text(g, s, 331, (ys[i]! + ys[i + 1]!) / 2, 14, INK, '700'));
    marks(g, INK, 1292, 62, ['VOLT', 352]);
    marks(g, INK, 1360, 62, ['WARN', 352]);
    small(g, SOFT, 446, 1261, 296, 6, 23.2, 14);
    small(g, SOFT, 769, 1261, 415, 5, 23.2, 14);
    small(g, SOFT, 317, 1400, 332, 5, 19.8, 13);
    g.setLineDash([9, 7]);
    outline(g, SOFT, 1.5, [727, 1395, 1192, 1489], 6);
    g.setLineDash([]);
    marks(g, INK, 1538, 50, ['CE', 338], ['FC', 450], ['TEN', 540]);
    marks(g, INK, 1613, 50, ['EAC', 351], ['RCM', 464], ['CCC', 540]);
    marks(g, INK, 1576, 110, ['TUVBOX', 655]);
    marks(g, INK, 1590, 82, ['TUV', 1064], ['BIN', 1163]);
    bis(g, INK, 928, 1573, 46);
    block(g, '#36a9c9', [243, 1653, 1265, 1661]);
    small(g, SOFT, 317, 1681, 552, 1, 1, 14);
    small(g, SOFT, 997, 1678, 196, 1, 1, 14);
  });

/** Thermaltake's label, 136 x 105 mm in its photo and squeezed to its side. Read on a Toughpower GF A3 850W. */
export const thermaltakeLabel = (to: Rect, name: string, w: number, logo: (box: Rect) => Draw, r?: Ratings): Draw =>
  inPhoto([1140, 570, 1860, 1130], to, (g) => {
    const [INK, SOFT] = ['#c9cbcf', '#8f9298'];
    const [A, W] = [amps(r), watts(r)];
    block(g, '#121315', [1140, 570, 1860, 1130], 6);
    logo([1154, 590, 1230, 630])(g);
    text(g, 'thermaltake', 1249, 612, 27, INK, '300');
    text(g, 'TOUGHPOWER SERIES', 1840, 601, 14, INK, '300', 'r');
    text(g, 'ATX 3.0 POWER SUPPLY', 1840, 629, 11, INK, '300', 'r');
    words(g, name, [1228, 652, 1684, 690], INK, '300');
    words(g, `${w}W`, [1696, 652, 1834, 690], '#eceeef', '800');
    const xs = [1154, 1318, 1422, 1527, 1632, 1738, 1843];
    const ys = [703, 764, 799, 833, 868, 903];
    table(g, xs, ys, [
      [['', 0, 1], ['', 1, 6]],
      [['', 0, 1], ...['+3.3V', '+5V', '+12V', '-12V', '+5VSB'].map((s, i): Cell => [s, i + 1, i + 2])],
      [['', 0, 1], ...[0, 1, 2, 3, 4].map((v): Cell => [A(v), v + 1, v + 2])],
      [['', 0, 1], [W(0), 1, 3], [W(1), 3, 4], [W(2), 4, 5], [W(3), 5, 6]],
      [['', 0, 1], [`${w}W`, 1, 6]],
    ], { ink: INK, h: 13, rule: 2, style: '400' });
    ['AC INPUT', 'DC OUTPUT', 'Max Output Current', 'Max Output Power', 'Total Power'].forEach((s, i) => { const y = i ? ys[i]! + 9 : 724; text(g, s, 1167, y, 11, INK, '600'); small(g, SOFT, 1165, y + 10, 118, 1, 1, 9); });
    if (r) r.ac.split(' | ').forEach((s, i) => text(g, s, 1334, 716 + i * 18, 10.5, INK, '400'));
    small(g, INK, 1158, 920, 104, 2, 19, 11);
    block(g, '#d9dbdf', [1270, 911, 1843, 959], 8);
    marks(g, '#2b74b8', 934, 42, ['TUV', 1293], ['TUV', 1342]);
    marks(g, DARK, 934, 34, ['FC', 1390], ['S', 1430], ['ROHS', 1465], ['RCM', 1504], ['CCC', 1546], ['EAC', 1586], ['UKCA', 1625], ['CE', 1660], ['BIN', 1709]);
    text(g, '10', 1751, 936, 28, '#c22c34', '900', 'c', COND);
    small(g, '#c22c34', 1770, 930, 32, 2, 12, 8);
    badge80(g, [1810, 913, 1841, 957]);
    small(g, SOFT, 1158, 960, 340, 3, 14, 9);
    block(g, '#e4e6e9', [1154, 1003, 1499, 1118], 3);
    small(g, DARK, 1187, 1020, 264, 2, 24, 13);
    barCode(g, [1183, 1062, 1452, 1101], 2.2);
    for (const [y, n] of [[969, 3], [1005, 4], [1047, 3], [1083, 4]] as Pt[]) { small(g, INK, 1507, y, 62, 1, 1, 9); small(g, SOFT, 1507, y + 11, 168, n, 7.4, 5.4); }
    mark(g, 'VOLT', 1701, 981, 26, INK);
    small(g, SOFT, 1716, 971, 122, 4, 8, 5.6);
    small(g, SOFT, 1690, 1006, 152, 6, 12.4, 9);
    for (const x of [1753, 1796]) { g.strokeStyle = SOFT; g.lineWidth = 1.5; g.beginPath(); g.arc(x, 1105, 20, 0, 7); g.stroke(); small(g, SOFT, x - 13, 1098, 26, 2, 11, 7); }
  });

/** Lian Li's SFX label, 98 x 45 mm: photographed on an SP850. `logo` is its mark in a box. */
export const lianLiLabel = (to: Rect, w: number, logo: Draw, r?: Ratings): Draw =>
  inPhoto([190, 158, 1305, 682], to, (g) => {
    const [INK, SOFT] = ['#dcdee1', '#aeb1b6'];
    const [A, W] = [amps(r), watts(r)];
    at(g, 250, 217, logo);
    words(g, 'LIAN LI', [290, 192, 442, 221], INK, '800');
    words(g, 'Feel the difference', [292, 229, 442, 242], INK, '700');
    text(g, `Model: SP${w}`, 638, 205, 16, INK, '700');
    text(g, 'SWITCHING POWER SUPPLY', 638, 226, 13.5, INK, '500');
    small(g, INK, 638, 240, 308, 1, 1, 15);
    area(g, '#d9cfa6', [[1000, 199], [1172, 199], [1172, 255], [970, 255]]);
    words(g, `${w}W`, [1016, 213, 1146, 243], DARK, '800');
    badge80(g, [1183, 199, 1286, 337], '#d9cfa6');
    outline(g, INK, 2, [225, 262, 1168, 364]);
    line(g, INK, 2, [[225, 297], [1168, 297]], [[451, 330], [1168, 330]], [[557, 262], [557, 297]]);
    text(g, 'AC Input', 236, 279, 18, INK, '500');
    small(g, INK, 330, 270, 216, 1, 1, 17);
    if (r) text(g, r.ac, 565, 281, 17, INK, '500');
    text(g, 'DC Output', 236, 315, 18, INK, '500');
    small(g, INK, 237, 336, 200, 1, 1, 18);
    const xs = [451, 534, 638, 732, 844, 932, 1090, 1168];
    for (const x of xs.slice(0, -1)) line(g, INK, 2, [[x, 297], [x, 364]]);
    ['+5V', '+3.3V', '+12V', '+5VSB', '-12V', '+5V&+3.3V', 'MAX.'].forEach((s, i) => {
      const x = (xs[i]! + xs[i + 1]!) / 2;
      text(g, s, x, 315, 15.5, INK, '500', 'c');
      const v = i === 6 ? `${w}W` : i === 5 ? W(0) : A([1, 0, 2, 4, 3][i]!);
      if (v) text(g, v, x, 348, 17, INK, '500', 'c');
      else block(g, 'rgba(220,222,225,0.45)', [x - 18, 343, x + 18, 354]);
    });
    marks(g, INK, 394, 46, ['VOLT', 253]);
    marks(g, INK, 444, 46, ['WARN', 253]);
    small(g, SOFT, 286, 372, 492, 10, 17, 11.5);
    small(g, SOFT, 795, 376, 490, 3, 21, 14);
    marks(g, INK, 468, 46, ['CB', 829], ['CCC', 918], ['RCM', 1015], ['CE', 1096], ['FC', 1192], ['BIN', 1262]);
    marks(g, INK, 541, 62, ['TUV', 826], ['TUVBOX', 903], ['ROHS', 1061], ['KC', 1142]);
    small(g, SOFT, 1197, 513, 84, 3, 23, 13);
    block(g, '#f1f2f3', [226, 543, 761, 658], 12);
    barCode(g, [244, 562, 740, 613], 3.4);
    small(g, DARK, 318, 629, 336, 1, 1, 21);
    small(g, SOFT, 792, 586, 178, 4, 18, 12);
    small(g, SOFT, 986, 586, 292, 4, 18, 12);
  });

/** Lian Li's EDGE label: a black panel over the whole long side, after the 1000 W Gold's. `model` and `line2` are drawn by the caller. */
export const edgeLabel = (to: Rect, model: string, w: number, platinum: boolean, logo: Draw, name: (box: Rect) => Draw, line2: (box: Rect) => Draw, r?: Ratings): Draw =>
  inPhoto([35, 0, 1465, 844], to, (g) => {
    const WHITE = '#e4e5e8';
    at(g, 143, 63, logo);
    name([222, 14, 668, 78])(g);
    line2([222, 92, 584, 115])(g);
    if (platinum) badge80(g, [1140, 8, 1225, 122], '#c9cdd3', 'PLATINUM');
    else {
      // Cybenetics' six-sided badge, which the Gold carries in place of the 80 PLUS one.
      const six = (q: number): Pt[] => [[1179, 64 - 56 * q], [1179 + 50 * q, 64 - 29 * q], [1179 + 50 * q, 64 + 29 * q], [1179, 64 + 56 * q], [1179 - 50 * q, 64 + 29 * q], [1179 - 50 * q, 64 - 29 * q]];
      area(g, '#c9a24a', six(1));
      area(g, WHITE, six(0.93));
      area(g, '#a8812f', six(0.87));
      area(g, WHITE, [[1142, 57], [1216, 57], [1216, 86], [1179, 107], [1142, 86]]);
      text(g, 'CYBENETICS', 1179, 47, 9, WHITE, '700', 'c');
      text(g, 'GOLD', 1179, 73, 10, '#8a6a26', '800', 'c');
    }
    line(g, WHITE, 3, [[35, 151], [1465, 151]]);
    outline(g, WHITE, 2, [78, 177, 698, 499]);
    for (const y of [223, 288, 341, 394, 446]) line(g, WHITE, 2, [[78, y], [698, y]]);
    line(g, WHITE, 2, [[294, 177], [294, 499]], [[375, 288], [375, 394]], [[456, 288], [456, 446]], [[536, 288], [536, 446]], [[617, 288], [617, 446]]);
    for (const [t, y] of [['Model No.', 189], ['AC Input', 246], ['Rated Output Voltage', 303], ['Rated Output Current', 356], ['Rated Combined Wattage', 410], ['Total Output Wattage', 462]] as const) { text(g, t, 86, y, 12, WHITE, '500'); small(g, WHITE, 86, y + 15, 150, 1, 1, 10); }
    text(g, model, 496, 201, 13, WHITE, '500', 'c');
    if (r) text(g, r.ac, 490, 239, 12, WHITE, '500', 'c');
    else small(g, WHITE, 392, 233, 200, 1, 1, 11);
    small(g, WHITE, 300, 252, 390, 1, 1, 10);
    small(g, WHITE, 332, 270, 330, 1, 1, 10);
    const cell = (v: string | undefined, x: number, y: number) => (v ? text(g, v, x, y, 13, WHITE, '600', 'c') : block(g, '#5d6066', [x - 17, y - 5, x + 17, y + 5], 2));
    ['+3.3V', '+5V', '+12V', '-12V', '+5Vsb'].forEach((t, i) => { cell(t, 334 + i * 80.8, 314); cell(r && `${r.amps[i]}A`, 334 + i * 80.8, 367); });
    [375, 496, 577, 657].forEach((x, i) => cell(r && `${r.watts[i]}W`, x, 420));
    cell(`${w}W`, 496, 473);
    marks(g, WHITE, 552, 54, ['CCC', 112], ['RCM', 208], ['FC', 310], ['CE', 412], ['EAC', 508], ['UKCA', 588], ['ROHS', 666]);
    marks(g, WHITE, 635, 76, ['TUVBOX', 157], ['TUV', 335], ['BIN', 445]);
    marks(g, WHITE, 628, 48, ['KC', 583]);
    small(g, WHITE, 78, 685, 196, 1, 1, 12);
    small(g, WHITE, 512, 658, 146, 2, 20, 11);
    block(g, '#eceaea', [67, 699, 709, 842], 18);
    barCode(g, [124, 720, 652, 784], 3.2);
    small(g, '#17181a', 168, 798, 438, 1, 1, 22);
    marks(g, WHITE, 177, 25, ['VOLT', 1350], ['WARN', 1384]);
    let y = 184;
    for (const [title, n, long] of [['CAUTION!', 2, 670], ['VORSICHT!', 2, 630], ['Prudence!', 3, 715], ['\u00a1PRECAUCI\u00d3N!', 2, 690], ['\u041e\u0421\u0422\u041e\u0420\u041e\u0416\u041d\u041e!', 2, 720]] as const) {
      text(g, title, 720, y, 13, WHITE, '700');
      small(g, WHITE, 720, y + 14, long, n, 20.5, 13);
      y += 26 + n * 20.7;
    }
    small(g, WHITE, 720, 541, 560, 1, 1, 13);
    [310, 410, 125, 165, 398, 88, 133, 508, 220].forEach((long, i) => small(g, WHITE, 720, 569 + i * 20.6, long, 1, 1, 12));
    [478, 314, 456, 268].forEach((long, i) => small(g, WHITE, 720, 761 + i * 20, long, 1, 1, 13));
  });
