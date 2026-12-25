/**
 * Lettering for the names on memory sticks: squared letters drawn as strokes, close to the wide, cut-cornered type most
 * memory makers use, plus the few marks drawn as shapes. Letters sit in a box 1 high, y down.
 */
export type Stroke = [number, number][];

const G: Record<string, [number, Stroke[]]> = {
  A: [1, [[[0, 1], [0, 0.22], [0.22, 0], [1, 0], [1, 1]], [[0, 0.62], [1, 0.62]]]],
  B: [1, [[[0, 0.5], [0.88, 0.5], [0.96, 0.4], [0.96, 0], [0, 0], [0, 1], [1, 1], [1, 0.6], [0.88, 0.5]]]],
  C: [0.95, [[[1, 0], [0, 0], [0, 1], [1, 1]]]],
  D: [1, [[[0, 0], [0.78, 0], [1, 0.22], [1, 0.78], [0.78, 1], [0, 1], [0, 0], [0.4, 0]]]],
  E: [0.9, [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.92, 0.5]]]],
  F: [0.9, [[[1, 0], [0, 0], [0, 1]], [[0, 0.5], [0.88, 0.5]]]],
  G: [1, [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.52], [0.5, 0.52]]]],
  H: [1, [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]]],
  I: [0, [[[0, 0], [0, 1]]]],
  J: [0.8, [[[1, 0], [1, 1], [0, 1], [0, 0.68]]]],
  K: [0.95, [[[0, 0], [0, 1]], [[1, 0], [0.45, 0.5], [0, 0.5]], [[0.45, 0.5], [1, 1]]]],
  L: [0.85, [[[0, 0], [0, 1], [1, 1]]]],
  M: [1.15, [[[0, 1], [0, 0], [0.5, 0.6], [1, 0], [1, 1]]]],
  N: [1, [[[0, 1], [0, 0], [1, 1], [1, 0]]]],
  O: [1, [[[0.5, 0], [1, 0], [1, 1], [0, 1], [0, 0], [0.55, 0]]]],
  P: [0.95, [[[0, 1], [0, 0], [1, 0], [1, 0.58], [0, 0.58]]]],
  R: [0.95, [[[0, 1], [0, 0], [1, 0], [1, 0.55], [0, 0.55]], [[0.45, 0.55], [1, 1]]]],
  S: [0.95, [[[1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1]]]],
  T: [0.95, [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]]],
  U: [1, [[[0, 0], [0, 1], [1, 1], [1, 0]]]],
  V: [1, [[[0, 0], [0.5, 1], [1, 0]]]],
  W: [1.35, [[[0, 0], [0.25, 1], [0.5, 0.25], [0.75, 1], [1, 0]]]],
  X: [1, [[[0, 0], [1, 1]], [[1, 0], [0, 1]]]],
  Y: [0.95, [[[0, 0], [0.5, 0.5], [1, 0]], [[0.5, 0.5], [0.5, 1]]]],
  Z: [1, [[[0, 0], [1, 0], [0, 1], [1, 1]]]],
  '2': [0.9, [[[0, 0], [1, 0], [1, 0.5], [0, 0.5], [0, 1], [1, 1]]]],
  '4': [0.9, [[[0.8, 1], [0.8, 0], [0, 0.7], [1, 0.7]]]],
  '5': [0.95, [[[1, 0], [0, 0], [0, 0.44], [1, 0.44], [1, 1], [0, 1]]]],
  '/': [0.45, [[[1, 0], [0, 1]]]],
  '-': [0.35, [[[0, 0.5], [1, 0.5]]]],
  '.': [0, [[[0, 0.98], [0, 1]]]],
  ' ': [0.4, []],
  // A rounder S, for where it stands beside a 5.
  s: [0.95, [[[1, 0], [0.2, 0], [0, 0.14], [0, 0.36], [0.16, 0.5], [0.84, 0.5], [1, 0.64], [1, 0.86], [0.8, 1], [0, 1]]]],
  // Trident's N is an arch, Corsair's A is pointed.
  n: [1, [[[0, 1], [0, 0], [1, 0], [1, 1]]]],
  a: [1.1, [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.66], [0.8, 0.66]]]],
  // Three bars with no upright, the middle one in the accent colour.
  e: [0.9, [[[0, 0], [1, 0]], [[0, 1], [1, 1]]]],
};

export interface Tech {
  /** Height, in the same units as the width; 0.24 of the letter count's width when left out. */
  h?: number;
  /** Stroke thickness as a share of the height. */
  weight?: number;
  /** Lean to the right, as a share of the height. */
  slant?: number;
  /** Gap between letters as a share of the height. */
  gap?: number;
  turn?: number;
  accent?: string;
}

/** Draws `text` with its middle at 0, 0, `w` wide. */
export function techWord(g: CanvasRenderingContext2D, text: string, w: number, col: string, o: Tech = {}) {
  const weight = o.weight ?? 0.18;
  const gap = o.gap ?? 0.16;
  const slant = o.slant ?? 0;
  const glyphs = [...text].map((c) => G[c] ?? G[' ']!);
  // Letter widths are middle to middle of the strokes, so each letter also takes one stroke.
  const units = glyphs.reduce((a, [q]) => a + q, 0);
  const fixed = glyphs.length * weight + (glyphs.length - 1) * gap;
  const h = o.h ?? w / (units + fixed);
  const sx = (w / h - fixed) / units;
  g.save();
  g.scale(h, h);
  g.transform(1, 0, -slant, 1, 0, 0);
  g.lineWidth = weight;
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
  const tall = 1 - weight;
  let at = -w / h / 2;
  const run = (s: Stroke, wide: number, c: string) => {
    g.strokeStyle = c;
    g.beginPath();
    s.forEach(([x, y], i) => {
      const p: [number, number] = [at + weight / 2 + x * wide, -0.5 + weight / 2 + y * tall];
      if (i) g.lineTo(...p);
      else g.moveTo(...p);
    });
    g.stroke();
  };
  glyphs.forEach(([q, strokes], i) => {
    // Strokes running up and down end level with the top and bottom.
    for (const s of strokes) {
      const e = weight / 2;
      const ends = s.map((p): [number, number] => [...p]);
      for (const [a, b] of [[0, 1], [s.length - 1, s.length - 2]] as const) {
        const [p, r] = [s[a]!, s[b]!];
        if (p[1] === r[1]) ends[a]![0] += (Math.sign(p[0] - r[0]) * e) / Math.max(0.2, q * sx);
        else if (p[1] === 0 || p[1] === 1) ends[a]![1] += (Math.sign(p[1] - r[1]) * e) / tall;
      }
      run(ends, q * sx, col);
    }
    if (text[i] === 'e') run([[0, 0.5], [1, 0.5]], q * sx, o.accent ?? col);
    at += q * sx + weight + gap;
  });
  g.restore();
}

const shapes = (g: CanvasRenderingContext2D, ...s: Stroke[]) => {
  g.beginPath();
  for (const q of s) {
    q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  g.fill('evenodd');
};

/** The FURY wordmark, `w` wide, middle at 0, 0. */
export const furyMark = (w: number, col: string) => (g: CanvasRenderingContext2D) => {
  g.save();
  g.scale(w / 124, w / 124);
  g.translate(-62, -24);
  g.fillStyle = col;
  shapes(g, [[0, 2], [13, 2], [7, 23], [2, 28]], [[17, 0], [46, 0], [42, 9], [26, 9], [24, 16], [38, 16], [35, 24], [21, 24], [15, 41], [6, 48], [9, 28]]);
  shapes(g, [[44, 10], [53, 10], [48, 28], [55, 28], [60, 10], [69, 10], [62, 37], [42, 37], [38, 32]]);
  shapes(g, [[71, 10], [95, 10], [91, 25], [86, 28], [90, 46], [80, 41], [78, 28], [75, 28], [72, 37], [64, 37]], [[78, 16], [77, 21], [84, 21], [85, 16]]);
  shapes(g, [[97, 10], [106, 10], [103, 21], [110, 21], [113, 10], [122, 10], [116, 30], [111, 48], [102, 44], [106, 30], [95, 30], [93, 26]]);
  g.restore();
};

/** The viper's head, `w` wide, top middle at 0, 0. */
export const viperMark = (w: number, col: string) => (g: CanvasRenderingContext2D) => {
  g.save();
  g.scale(w / 220, w / 220);
  g.fillStyle = col;
  shapes(g, [[-34, 12], [34, 12], [60, 24], [34, 36], [22, 52], [0, 68], [-22, 52], [-34, 36], [-60, 24]]);
  for (const m of [1, -1]) {
    const f = (s: Stroke): Stroke => s.map(([x, y]) => [x * m, y]);
    shapes(g, f([[-110, 0], [-66, 18], [-40, 42], [-86, 28], [-46, 118]]), f([[-72, 46], [-36, 58], [-22, 82], [-14, 148], [-34, 96], [-54, 74]]));
  }
  shapes(g, [[-4, 92], [4, 92], [9, 150], [22, 176], [0, 164], [-22, 176], [-9, 150]]);
  g.restore();
};
