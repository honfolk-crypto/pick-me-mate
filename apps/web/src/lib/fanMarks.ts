/**
 * The names and symbols printed on case fan hubs, side faces and back labels, drawn on canvases in mm: the origin is the
 * middle of the print, x right and y down. Redrawn by eye from the makers' pictures (docs/FAN_LOOKS.md); the Corsair
 * sails outline is from Simple Icons (CC0). The marks remain their owners' trademarks. A hub that carries no name on
 * the real fan gets none here.
 */
import * as THREE from 'three';

type Ctx = CanvasRenderingContext2D;
type P = [number, number];
export type Draw = (g: Ctx) => void;

const cache = new Map<string, THREE.CanvasTexture>();
/** A print `w` x `h` mm as a texture, its longer side `px` pixels, made once per key and kept. Null where there is no canvas (tests). */
export function printTexture(key: string, w: number, h: number, draw: Draw, px = 512): THREE.CanvasTexture | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const have = cache.get(key);
  if (have) return have;
  const cv = document.createElement('canvas');
  const k = px / Math.max(w, h);
  cv.width = Math.round(w * k);
  cv.height = Math.round(h * k);
  const g = cv.getContext('2d');
  if (!g) return null;
  g.translate(cv.width / 2, cv.height / 2);
  g.scale(k, k);
  draw(g);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

const poly = (g: Ctx, ...shapes: P[][]) => {
  for (const s of shapes) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  }
};
const ring = (g: Ctx, r: number, w: number) => {
  g.lineWidth = w;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
};
const disc = (g: Ctx, r: number) => {
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
};

/** Words set `width` mm wide with their middle at y (canvas text is drawn large and scaled down to mm). */
export const word = (text: string, width: number, y: number, ink: string | CanvasGradient, style = '700', tall = 1): Draw => (g) => {
  g.save();
  g.font = `${style} 100px "DIN Alternate", "Roboto Condensed", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif`;
  const k = width / g.measureText(text).width;
  g.translate(0, y);
  g.scale(k, k * tall);
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 5);
  g.restore();
};

/**
 * ARCTIC's A over its name, `w` mm wide. `split` prints the left half of both darker (P12 Pro: half black, half grey).
 */
export const arctic = (w: number, ink: string, split?: string): Draw => (g) => {
  const k = w / 204;
  const fill = split ? g.createLinearGradient(-w / 2, 0, w / 2, 0) : ink;
  if (typeof fill !== 'string') {
    fill.addColorStop(0.49, split!);
    fill.addColorStop(0.51, ink);
  }
  g.save();
  g.scale(k, k);
  g.translate(-320, -315);
  if (typeof fill !== 'string') {
    // The gradient is in mm: draw the outline through its own scale.
    const f = g.createLinearGradient(218, 0, 422, 0);
    f.addColorStop(0.49, split!);
    f.addColorStop(0.51, ink);
    g.fillStyle = f;
  } else g.fillStyle = fill;
  g.fill(
    new Path2D(
      'M314 193H326L422 364H347Q340 336 316 333Q292 360 248 364H218ZM320 236L265 324Q290 322 312 329Q342 330 357 301Z',
    ),
    'evenodd',
  );
  g.restore();
  word('ARCTIC', w, w * 0.42, fill, '700', 1.12)(g);
};

/** The P14's broken ring: five notches folded inwards. */
export const notchedRing = (ink: string): Draw => (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 1.5;
  g.lineJoin = 'round';
  const R = 18.2;
  const at = (a: number, r: number): P => [r * Math.sin(a), -r * Math.cos(a)];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = a + (Math.PI * 2) / 5;
    g.beginPath();
    // Out of one notch, round to the next, and into it.
    const p = [at(a, 13.6), at(a + 0.17, 13.6), at(a + 0.1, R)];
    p.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.arc(0, 0, R, a + 0.1 - Math.PI / 2, b - 0.1 - Math.PI / 2);
    for (const [x, y] of [at(b - 0.17, 13.6), at(b, 13.6)]) g.lineTo(x, y);
    g.stroke();
  }
};
export const thinRing = (r: number, w: number, ink: string): Draw => (g) => {
  g.strokeStyle = ink;
  ring(g, r, w);
};
export const dot = (r: number, ink: string): Draw => (g) => {
  g.fillStyle = ink;
  disc(g, r);
};

/** Lian Li's symbol: two angled Ls in a ring of radius r. */
export const lianLi = (r: number, ink: string): Draw => (g) => {
  const k = r / 153;
  g.save();
  g.scale(k, k);
  g.fillStyle = ink;
  g.strokeStyle = ink;
  ring(g, 145, 16);
  const at = (p: P[]): P[] => p.map(([x, y]) => [x - 1601, y - 297]);
  poly(
    g,
    at([[1543, 168], [1606, 158], [1559, 306], [1650, 277], [1640, 303], [1490, 358], [1480, 346]]),
    at([[1665, 250], [1738, 226], [1730, 250], [1658, 274]]),
    at([[1676, 277], [1718, 262], [1668, 415], [1606, 436], [1652, 288]]),
  );
  g.restore();
};

/** Thermalright's T of three blocks with the words above and below, the blocks 15 mm wide at scale 1. */
export const thermalright = (scale: number, ink: string): Draw => (g) => {
  g.save();
  g.scale(scale, scale);
  g.fillStyle = ink;
  g.fillRect(-7.5, -7.2, 15, 6.5);
  g.fillRect(-7.5, 0.5, 6.6, 7.1);
  g.fillRect(0.9, 0.5, 6.6, 7.1);
  word('QUALITY & PERFORMANCE', 15, -8.4, ink, '500')(g);
  word('THERMALRIGHT', 15, 9, ink, '600')(g);
  g.restore();
};

const SAILS =
  'M13.073.411s1.912 3.883 1.56 5.5c0 0 4.988 1.615 5.543 4.275 0 0 2.731-3.595-7.103-9.775m-1.922 5.825c.487 1.021.707 2.118.994 3.264L9.301 8.42c.264-1.726-1.416-4.354-1.416-4.354zM6.107 8.91c.314.83.672 1.87.862 2.768l-2.564-.638c.263-1.726-1.362-3.813-1.362-3.813zm5.585-4.15s11.436 8.031 12.19 11.147c.568 2.344-1.085 4.51-1.085 4.51s-.881-6.12-22.796 3.172c2.218-2.475 3.426-5.635 3.107-9.045a11.5 11.5 0 0 0-1.076-3.93l5.136 2.722.02.244c.195 2.085.043 4.112-.428 5.99a14.1 14.1 0 0 0 1.306-7.348A14.1 14.1 0 0 0 6.907 7.76l5.49 3.657c.023.182.035.366.052.55.216 2.307.001 4.545-.592 6.587 1.291-2.393 1.925-5.155 1.655-8.04a14.1 14.1 0 0 0-1.82-5.753';
export const corsair = (w: number, ink: string): Draw => (g) => {
  g.save();
  g.scale(w / 24, w / 24);
  g.translate(-12, -12);
  g.fillStyle = ink;
  g.fill(new Path2D(SAILS));
  g.restore();
};

/** be quiet!'s wordmark. */
export const beQuiet = (w: number, ink: string, y = 0): Draw => word('be quiet!', w, y, ink, '800', 1.05);

/** A back label: a plain disc with lines of words, [text, width, y]. */
export const label = (r: number, paper: string, ink: string, lines: [string, number, number][], rim?: Draw): Draw => (g) => {
  dot(r, paper)(g);
  rim?.(g);
  for (const [t, w, y] of lines) word(t, w, y, ink, '700')(g);
};
/** The rainbow ring round the TL-C12C-S's back label. */
export const rainbowRing = (r: number, w: number): Draw => (g) => {
  g.lineWidth = w;
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `hsl(${i * 6} 90% 55%)`;
    g.beginPath();
    g.arc(0, 0, r, (i / 60) * Math.PI * 2, ((i + 1.1) / 60) * Math.PI * 2);
    g.stroke();
  }
};
export const both = (...d: Draw[]): Draw => (g) => d.forEach((f) => f(g));

/** Thermalright's symbol alone, `w` mm wide: one wide bar over two squares. */
export const thermalrightBlocks = (w: number, ink: string): Draw => (g) => {
  g.fillStyle = ink;
  g.fillRect(-w / 2, -w / 2, w, w * 0.42);
  g.fillRect(-w / 2, w * 0.02, w * 0.46, w * 0.48);
  g.fillRect(w * 0.04, w * 0.02, w * 0.46, w * 0.48);
};
/** DeepCool's two hooked strokes, `h` mm tall. */
export const deepcool = (h: number, ink: string): Draw => (g) => {
  const k = h / 53;
  g.save();
  g.scale(k, k);
  g.strokeStyle = ink;
  g.lineWidth = 8;
  g.lineJoin = 'miter';
  for (const s of [[[-2, -26.5], [-2, -9], [-15, -9], [-15, 8], [1, 8]], [[19, 12], [6, 12], [6, 26.5]]] as P[][]) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  g.restore();
};
