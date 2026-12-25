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
  // Lexar's A for ARES: no bar, its foot cut free.
  Λ: [1.1, [[[0, 1], [0.62, 0], [0.82, 0]], [[1, 0.1], [1, 1]]]],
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
  /** Letters drawn as an outline, filled with this colour. */
  hollow?: string;
  /** How round its corners are, as a share of the height; sharp when left out. */
  round?: number;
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
  if (o.hollow) g.miterLimit = 2;
  const tall = 1 - weight;
  let at = -w / h / 2;
  const run = (s: Stroke, wide: number, c: string) => {
    g.strokeStyle = c;
    g.beginPath();
    const p = s.map(([x, y]): [number, number] => [at + weight / 2 + x * wide, -0.5 + weight / 2 + y * tall]);
    g.moveTo(...p[0]!);
    for (let i = 1; i < p.length; i++) {
      if (o.round && i < p.length - 1) {
        // A sharp turn takes a smaller curve, so that no curve is longer than the strokes it joins.
        const [a, b, d] = [p[i - 1]!, p[i]!, p[i + 1]!];
        const [u, v] = [a, d].map((q) => [q[0] - b[0], q[1] - b[1]] as const) as [readonly [number, number], readonly [number, number]];
        const [m, n] = [Math.hypot(...u), Math.hypot(...v)];
        const half = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (m * n)))) / 2;
        g.arcTo(...b, ...d, Math.min(o.round, Math.tan(half) * Math.min(m, n) * 0.45));
      }
      else g.lineTo(...p[i]!);
    }
    g.stroke();
  };
  const letters = () => glyphs.forEach(([q, strokes], i) => {
    // Strokes running up and down end level with the top and bottom.
    for (const s of strokes) {
      const e = weight / 2;
      const ends = s.map((p): [number, number] => [...p]);
      for (const [a, b] of [[0, 1], [s.length - 1, s.length - 2]] as const) {
        const [p, r] = [s[a]!, s[b]!];
        if (p[1] === r[1]) ends[a]![0] += (Math.sign(p[0] - r[0]) * e) / Math.max(0.2, q * sx);
        else if (p[1] === 0 || p[1] === 1) ends[a]![1] += (Math.sign(p[1] - r[1]) * e) / tall;
      }
      run(ends, q * sx, ink);
    }
    if (text[i] === 'e') run([[0, 0.5], [1, 0.5]], q * sx, o.accent ?? col);
    at += q * sx + weight + gap;
  });
  let ink = col;
  letters();
  if (o.hollow) {
    ink = o.hollow;
    at = -w / h / 2;
    g.lineWidth = weight * 0.42;
    letters();
  }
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

/**
 * The FURY wordmark, `w` wide, middle at 0, 0: silver cut through by fine slanting lines. Measured from the picture in
 * Kingston's datasheet.
 */
export const furyMark = (w: number, col: string, lines = 'rgba(18,18,20,0.6)') => (g: CanvasRenderingContext2D) => {
  g.save();
  g.scale(w / 262, w / 262);
  g.translate(-135, -39);
  const letters: Stroke[] = [
    [[19, 23], [26, 32], [24, 41], [11, 70], [8, 72], [5, 66], [4, 60], [6, 50]],
    [[13, 6], [55, 5], [60, 3], [80, 3], [75, 17], [42, 18], [47, 26], [70, 26], [71, 29], [67, 39], [45, 39], [36, 64], [16, 70], [30, 32], [22, 20], [23, 16], [19, 15]],
    [[84, 3], [94, 3], [98, 8], [88, 33], [111, 33], [124, 5], [126, 3], [138, 3], [120, 50], [111, 48], [72, 48], [69, 45], [70, 38]],
    [[147, 3], [167, 3], [171, 6], [196, 6], [199, 10], [189, 37], [186, 39], [177, 39], [187, 47], [191, 57], [190, 66], [156, 39], [155, 34], [159, 26], [178, 26], [181, 18], [156, 18], [142, 48], [139, 51], [127, 50], [144, 6]],
    [[208, 6], [217, 6], [220, 10], [215, 23], [216, 26], [242, 26], [252, 4], [266, 3], [254, 36], [251, 39], [232, 39], [218, 72], [206, 63], [215, 39], [199, 39], [196, 35], [206, 8]],
    [[235, 43], [242, 43], [243, 46], [235, 67], [228, 75], [223, 75], [233, 45]],
  ];
  g.beginPath();
  for (const l of letters) {
    l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  g.fillStyle = col;
  g.fill();
  g.clip();
  g.strokeStyle = lines;
  g.lineWidth = 1.5;
  for (let x = -70; x < 270; x += 4.2) {
    g.beginPath();
    g.moveTo(x, 78);
    g.lineTo(x + 78, 0);
    g.stroke();
  }
  g.restore();
};

/** BEAST as Kingston writes it: wide, leaning letters with round corners, E, A and S joined along the foot. */
export const beastMark = (w: number, col: string) => (g: CanvasRenderingContext2D) => {
  g.save();
  g.scale(w / 202, w / 202);
  g.translate(-101, -16);
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = col;
  const lean = 0.3;
  const run = (r: number, s: Stroke) => {
    g.beginPath();
    const q = s.map(([x, y]): [number, number] => [x + (32 - y) * lean, y]);
    g.moveTo(...q[0]!);
    for (let i = 1; i < q.length - 1; i++) g.arcTo(...q[i]!, ...q[i + 1]!, r);
    g.lineTo(...q[q.length - 1]!);
    g.stroke();
  };
  run(6, [[3.5, 32], [3.5, 3], [36, 3], [36, 15.5], [4, 15.5]]);
  run(6, [[4, 15.5], [36, 15.5], [36, 29], [3.5, 29]]);
  run(8, [[77, 3], [43, 3], [43, 29], [82, 29]]);
  run(1, [[43, 15.5], [74, 15.5]]);
  // The A stands on the foot shared by its neighbours.
  for (const s of [[[84, 32], [103, 0], [112, 0], [118, 32], [110.5, 32], [105.5, 6], [91.5, 32]], [[92, 21], [113, 21], [113, 26], [90, 26]]] as Stroke[]) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  }
  run(6, [[157, 3], [122, 3], [122, 15.5], [152, 15.5], [152, 29], [115, 29]]);
  run(1, [[158, 3], [193, 3]]);
  run(1, [[175, 32], [175, 3]]);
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
