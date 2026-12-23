/**
 * Drawing tools for the printed labels on drives (driveLooks.ts, m2Looks.ts). Everything is in mm, y down.
 * Bar codes, square codes and approval marks are stand-ins: they hold nothing and cannot be read.
 */
export type G = CanvasRenderingContext2D;
/** A corner at x, y, rounded by r mm. */
export type Corner = [x: number, y: number, r?: number];
export const FONT = '"Helvetica Neue", Arial, sans-serif';
export const NARROW = '"Arial Narrow", "Helvetica Neue Condensed", "Roboto Condensed", Arial, sans-serif';

/** Follow the corners, cutting each one short by its radius and curving round it. */
export function outline(to: { moveTo(x: number, y: number): unknown; lineTo(x: number, y: number): unknown; quadraticCurveTo(a: number, b: number, x: number, y: number): unknown }, pts: Corner[]) {
  const n = pts.length;
  pts.forEach(([x, y, r = 0], i) => {
    const near = ([px, py]: Corner) => {
      const d = Math.hypot(px - x, py - y) || 1;
      const t = Math.min(r / d, 0.5);
      return [x + (px - x) * t, y + (py - y) * t] as const;
    };
    const a = near(pts[(i + n - 1) % n]!);
    const b = near(pts[(i + 1) % n]!);
    if (i) to.lineTo(...a);
    else to.moveTo(...a);
    to.quadraticCurveTo(x, y, ...b);
  });
}

export const fill = (g: G, colour: string, pts: Corner[]) => {
  g.fillStyle = colour;
  g.beginPath();
  outline(g, pts);
  g.closePath();
  g.fill();
};

/** Text in a chosen font, `track` mm between letters, no wider than max. */
export function text(g: G, s: string, x: number, y: number, size: number, colour: string, o: { font?: string; w?: number; max?: number; track?: number; italic?: boolean; align?: CanvasTextAlign } = {}) {
  g.save();
  g.translate(x, y);
  g.fillStyle = colour;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  // Set at ten times the size: browsers round very small fonts.
  g.font = `${o.italic ? 'italic ' : ''}${o.w ?? 400} ${size * 10}px ${o.font ?? FONT}`;
  const track = (o.track ?? 0) * 10;
  const letters = track ? [...s] : [s];
  const widths = letters.map((c) => g.measureText(c)?.width ?? 0);
  const whole = widths.reduce((a, b) => a + b, 0) + track * (letters.length - 1);
  const k = Math.min(0.1, (o.max ?? 1e6) / (whole || 1));
  g.scale(k, 0.1);
  let at = o.align === 'center' ? -whole / 2 : o.align === 'right' ? -whole : 0;
  letters.forEach((c, i) => {
    g.fillText(c, at, 0);
    at += widths[i]! + track;
  });
  g.restore();
}

/** A repeatable stand-in for chance, so a label looks the same each time. */
export const chance = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export function bars(g: G, x: number, y: number, w: number, h: number, colour = '#17191d') {
  g.fillStyle = colour;
  for (let at = 0, i = 0; at < w; i++) {
    const b = 0.18 + chance(i + w) * 0.3;
    g.fillRect(x + at, y, Math.min(b, w - at), h);
    at += b + 0.18 + chance(i + 90) * 0.25;
  }
}

/** A square code: a scatter of dots, with the three corner eyes of the larger kind. It cannot be read. */
export function squareCode(g: G, x: number, y: number, s: number, n: number, eyes: boolean, colour = '#17191d') {
  const c = s / n;
  g.fillStyle = colour;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const eye = eyes && ((i < 8 && j < 8) || (i > n - 9 && j < 8) || (i < 8 && j > n - 9));
      if (!eye && chance(i * n + j + n) > 0.5) g.fillRect(x + i * c, y + j * c, c * 1.04, c * 1.04);
    }
  if (!eyes) return;
  g.strokeStyle = colour;
  g.lineWidth = c;
  for (const [i, j] of [[0, 0], [n - 7, 0], [0, n - 7]] as const) {
    g.strokeRect(x + (i + 0.5) * c, y + (j + 0.5) * c, 6 * c, 6 * c);
    g.fillRect(x + (i + 2) * c, y + (j + 2) * c, 3 * c, 3 * c);
  }
}

/** The row of approval marks, as plain signs: rings, a triangle, a crossed bin and "CE". */
export function marks(g: G, x: number, y: number, h: number, what: string, colour = '#17191d') {
  g.strokeStyle = colour;
  g.lineWidth = h * 0.11;
  const r = h / 2;
  for (const m of what) {
    const cx = x + r;
    g.beginPath();
    if (m === 'o') g.arc(cx, y + r, r * 0.88, 0, Math.PI * 2);
    else if (m === 't') {
      g.moveTo(cx, y + h * 0.08);
      g.lineTo(cx + r, y + h * 0.9);
      g.lineTo(cx - r, y + h * 0.9);
      g.closePath();
    } else if (m === 'c') {
      g.arc(cx + r * 0.2, y + r, r * 0.82, Math.PI * 0.35, Math.PI * 1.65);
      g.moveTo(cx + r * 2.2, y + r * 0.35);
      g.arc(cx + r * 1.95, y + r, r * 0.82, Math.PI * 1.65, Math.PI * 0.35, true);
      g.moveTo(cx + r * 1.2, y + r);
      g.lineTo(cx + r * 1.95, y + r);
    } else {
      g.rect(cx - r * 0.45, y + h * 0.2, r * 0.9, h * 0.62);
      g.moveTo(cx - r * 0.8, y + h * 0.05);
      g.lineTo(cx + r * 0.8, y + h * 0.95);
      g.moveTo(cx + r * 0.8, y + h * 0.05);
      g.lineTo(cx - r * 0.8, y + h * 0.95);
    }
    g.stroke();
    x += h * (m === 'c' ? 2.1 : 1.25);
  }
}

/** Seagate's mark: one line curling in, turning back on itself and swinging out again. In hundredths of a mm from its middle. */
const CURL: [number, number][] = [[-103, -423], [-392, -258], [-465, -72], [-454, 93], [-310, 165], [-62, 93], [145, -31], [207, -134], [165, -207], [62, -207], [-186, -83], [-279, -62], [-300, -134], [-207, -238], [21, -351], [227, -372], [392, -310], [454, -134], [372, 93], [165, 300], [-52, 362]];
export function seagateMark(g: G, x: number, y: number, size = 1, colour = '#ffffff') {
  g.save();
  g.translate(x, y);
  g.scale(size / 100, size / 100);
  g.strokeStyle = colour;
  // The line starts thin and ends thick.
  for (const [from, to, w] of [[0, 3, 52], [2, 13, 78], [12, 17, 100], [16, 20, 124]] as const) {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...(from ? mid(CURL[from]!, CURL[from + 1]!) : CURL[0]!));
    for (let i = from + 1; i < to; i++) g.quadraticCurveTo(...CURL[i]!, ...mid(CURL[i]!, CURL[i + 1]!));
    if (to === 20) g.lineTo(...CURL[20]!);
    g.stroke();
  }
  g.restore();
}
const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Corners along part of a circle, from one angle to another in degrees (0 to the right, 90 down). */
export const arc = (cx: number, cy: number, r: number, from: number, to: number): Corner[] =>
  Array.from({ length: 9 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 8) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.12];
  });

/** Crucial's name with the swoosh over it and "by Micron" under it. */
export function crucial(g: G, x: number, y: number, w: number, ink = '#17191d') {
  text(g, 'crucial', x, y, w * 0.29, ink, { w: 700, max: w, font: '"Trebuchet MS", Arial, sans-serif' });
  fill(g, ink, [[x + w * 0.2, y - w * 0.22], [x + w * 0.7, y - w * 0.27], [x + w * 0.72, y - w * 0.23], [x + w * 0.5, y - w * 0.235]]);
  text(g, 'by Micron', x + w * 0.52, y + w * 0.12, w * 0.085, ink, { w: 600, align: 'center' });
}
