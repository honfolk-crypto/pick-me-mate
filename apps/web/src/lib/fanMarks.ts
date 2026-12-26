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

/** The P14's broken ring: five notches folded inwards (seven on the P12 Slim). */
export const notchedRing = (ink: string, n = 5): Draw => (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 1.5;
  g.lineJoin = 'round';
  const R = 18.2;
  const at = (a: number, r: number): P => [r * Math.sin(a), -r * Math.cos(a)];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = a + (Math.PI * 2) / n;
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

/** The cap of Corsair's iCUE LINK fans, 39 mm across: rings of small three-armed stars round the sails. */
export const corsairDisc = (white: boolean): Draw => (g) => {
  g.strokeStyle = white ? 'rgba(255,255,255,0.7)' : 'rgba(150,152,158,0.6)';
  g.lineWidth = 0.2;
  const N = 44;
  for (let r = 7.6, i = 0; r < 18.8; i++) {
    const s = (r * Math.PI * 2) / N;
    g.beginPath();
    for (let j = 0; j < N; j++) {
      const a = ((j + (i % 2) / 2) / N) * Math.PI * 2;
      for (const t of [30, 150, 270]) {
        const b = a + (t * Math.PI) / 180;
        g.moveTo(r * Math.cos(a), r * Math.sin(a));
        g.lineTo(r * Math.cos(a) + s * 0.5 * Math.cos(b), r * Math.sin(a) + s * 0.5 * Math.sin(b));
      }
    }
    g.stroke();
    r += s * 0.86;
  }
  corsair(12, white ? '#aeb2b8' : '#8b8d92')(g);
};

/** An outline from a 24 x 24 icon, `w` mm wide (ASUS and ROG from gpuBadges.ts). */
export const iconMark = (path: string, w: number, ink: string | CanvasGradient): Draw => (g) => {
  g.save();
  g.scale(w / 24, w / 24);
  g.translate(-12, -12);
  g.fillStyle = ink;
  g.fill(new Path2D(path));
  g.restore();
};
/** The five slabs of the TUF mark, `w` mm wide between the outer two, x right and y down. */
export const TUF_SLABS: [number, number][][] = [
  [[-0.5, -0.4], [-0.29, -0.28], [-0.29, 0.13], [-0.5, 0.0]],
  [[-0.24, -0.25], [-0.03, -0.12], [-0.03, 0.4], [-0.24, 0.27]],
  [[0.03, -0.12], [0.24, -0.25], [0.24, 0.27], [0.03, 0.4]],
  [[0.29, -0.28], [0.5, -0.4], [0.5, -0.21], [0.29, -0.09]],
  [[0.29, -0.05], [0.5, -0.17], [0.5, 0.02], [0.29, 0.14]],
];
export const tufMark = (w: number, ink: string): Draw => (g) => {
  g.fillStyle = ink;
  for (const p of TUF_SLABS) {
    g.beginPath();
    for (const [x, y] of p) g.lineTo(x * w, y * w);
    g.closePath();
    g.fill();
  }
};

/** Cooler Master's badge, `w` mm wide: the name on two lines, shaped to a hexagon with a thin outline. */
export const coolerMaster = (w: number, ink: string | CanvasGradient, line = true): Draw => (g) => {
  const s = w / 2;
  if (line) {
    g.strokeStyle = ink;
    g.lineWidth = w * 0.035;
    g.lineJoin = 'round';
    g.beginPath();
    for (const [x, y] of [[-0.97, 0.52], [-0.97, -0.52], [0, -0.93], [0.97, -0.52], [0.97, 0.52], [0, 0.93]] as const) g.lineTo(x * s, y * s);
    g.closePath();
    g.stroke();
  }
  // Each letter as tall as the hexagon leaves room for.
  g.fillStyle = ink;
  for (const [text, dir] of [['COOLER', -1], ['MASTER', 1]] as const) {
    const n = text.length;
    const step = (1.66 * s) / n;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * step;
      const tall = s * (0.72 - 0.42 * (Math.abs(x) / s));
      g.save();
      g.font = '800 100px "DIN Alternate", "Roboto Condensed", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.translate(x, dir < 0 ? -s * 0.04 : s * 0.04 + tall);
      g.scale((step * 0.92) / g.measureText(text[i]!).width, tall / 72);
      g.fillText(text[i]!, 0, 0);
      g.restore();
    }
  }
};

/** be quiet!'s wordmark. */
export const beQuiet = (w: number, ink: string, y = 0): Draw => word('be quiet!', w, y, ink, '800', 1.05);
/** The two-colour name: "be" in white, "quiet!" in orange. */
export const beQuietOrange = (w: number): Draw => (g) => {
  for (const [t, share, x] of [['be', 0.27, -0.365], ['quiet!', 0.69, 0.155]] as const) {
    g.save();
    g.translate(x * w, 0);
    word(t, share * w, 0, t === 'be' ? '#ffffff' : '#f39322', '800', 1.05)(g);
    g.restore();
  }
};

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

/** Words set round a circle of radius `r`, reading clockwise from `from` degrees (0 = right, + counter-clockwise), or `under` it. */
export const roundWords = (text: string, r: number, high: number, from: number, span: number, ink: string, under = false): Draw => (g) => {
  g.save();
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '500 100px "DIN Alternate", Arial, sans-serif';
  [...text].forEach((c, i) => {
    g.save();
    // Under the middle the words stand on the inside of the circle and run the other way round it.
    const along = (span * (i + 0.5)) / text.length;
    g.rotate(((under ? -90 - from - along : 90 - from + along) * Math.PI) / 180);
    g.translate(0, under ? r : -r);
    g.scale(high / 72, high / 72);
    g.fillText(c, 0, 0);
    g.restore();
  });
  g.restore();
};
/** TRYX's hub plate: its motto twice round the edge. */
export const tryxMotto = (r: number, ink: string): Draw => (g) => {
  for (const at of [0, 180]) both(roundWords('POSSIBILITIES', r, 1.6, at + 157, 60, ink), roundWords('EMPOWERING', r, 1.6, at + 45, 60, ink))(g);
};

/** Thermaltake's two joined Ts, `w` mm wide, with the name under them. */
/** Thermaltake's two linked Ts alone, `w` mm wide. */
export const ttMark = (w: number, ink: string): Draw => (g) => {
  const q = w / 565;
  g.fillStyle = ink;
  for (const x of [0, 225]) {
    g.beginPath();
    for (const [px, py] of [[55, 70], [177, 70], [283, 148], [285, 350], [170, 350], [170, 155], [55, 155]] as const) g.lineTo((px + x - 337) * q, (py - 210) * q);
    g.fill();
  }
  g.fillRect(169 * q, -140 * q, 114 * q, 85 * q);
};
export const thermaltake = (w: number, ink: string): Draw => (g) => {
  g.save();
  g.scale(w / 565, w / 565);
  g.translate(-337, -249);
  g.fillStyle = ink;
  for (const x of [0, 225]) {
    g.beginPath();
    for (const [px, py] of [[55, 70], [177, 70], [283, 148], [285, 350], [170, 350], [170, 155], [55, 155]] as const) g.lineTo(px + x, py);
    g.fill();
  }
  g.fillRect(506, 70, 114, 85);
  g.translate(340, 485);
  word('thermaltake', 465, 0, ink, '400')(g);
  g.restore();
};

/** Thermalright's symbol alone, `w` mm wide: one wide bar over two squares. */
export const thermalrightBlocks = (w: number, ink: string): Draw => (g) => {
  g.fillStyle = ink;
  g.fillRect(-w / 2, -w / 2, w, w * 0.42);
  g.fillRect(-w / 2, w * 0.02, w * 0.46, w * 0.48);
  g.fillRect(w * 0.04, w * 0.02, w * 0.46, w * 0.48);
};
/** Scythe's two crossed scythes, `w` mm wide. */
export const crossedScythes = (w: number, ink: string): Draw => (g) => {
  const k = w / 2;
  g.strokeStyle = g.fillStyle = ink;
  for (const s of [1, -1]) {
    g.lineWidth = 0.05 * w;
    g.beginPath();
    g.moveTo(-s * 0.72 * k, 0.5 * k);
    g.lineTo(s * 0.68 * k, -0.78 * k);
    g.stroke();
    // The blade hangs down from the top of the handle on the outside, thinning to its tip.
    g.beginPath();
    g.moveTo(s * 0.62 * k, -0.9 * k);
    g.quadraticCurveTo(s * 1.25 * k, -0.35 * k, s * 0.3 * k, 0.36 * k);
    g.quadraticCurveTo(s * 0.92 * k, -0.3 * k, s * 0.5 * k, -0.68 * k);
    g.fill();
  }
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

/** Lian Li's round symbol in a thin ring, as engraved on the UNI FAN CL's metal cap; r is the ring's radius. */
export const lianLiDisc = (r: number, ink: string): Draw => (g) => {
  const k = r / 285;
  g.save();
  g.scale(k, k);
  g.fillStyle = ink;
  g.strokeStyle = ink;
  ring(g, 278, 13);
  g.beginPath();
  g.arc(0, 0, 226, 0, Math.PI * 2);
  g.clip();
  const at = (p: P[]): P[] => p.map(([x, y]) => [x - 365, y - 347]);
  poly(
    g,
    at([[360, 90], [560, 90], [560, 212], [478, 262], [464, 306], [294, 380]]),
    at([[100, 180], [228, 172], [168, 412], [100, 480]]),
    at([[186, 464], [448, 350], [392, 620], [100, 620]]),
    at([[462, 298], [600, 246], [620, 420], [510, 518], [556, 296], [462, 334]]),
  );
  g.restore();
};

type Point = [x: number, y: number];
/** The seven strokes of a display digit. */
const SEGMENTS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** Figures `h` mm tall made of seven strokes, their top left corner at x, y. */
export const digits = (text: string, x: number, y: number, h: number, ink: string): Draw => (g) => {
  const w = h * 0.5;
  const at: Record<string, [Point, Point]> = { a: [[0, 0], [w, 0]], b: [[w, 0], [w, h / 2]], c: [[w, h / 2], [w, h]], d: [[0, h], [w, h]], e: [[0, h / 2], [0, h]], f: [[0, 0], [0, h / 2]], g: [[0, h / 2], [w, h / 2]] };
  [...text].forEach((ch, i) => {
    for (const s of SEGMENTS[Number(ch)] ?? '') {
      const [p, q] = at[s]!;
      const e = h * 0.05;
      const ux = Math.sign(q[0] - p[0]) * e;
      const uy = Math.sign(q[1] - p[1]) * e;
      const ox = x + i * h * 0.74;
      g.strokeStyle = ink;
      g.lineWidth = h * 0.12;
      g.lineJoin = 'miter';
      g.beginPath();
      g.moveTo(ox + p[0] + ux, y + p[1] + uy);
      g.lineTo(ox + q[0] - ux, y + q[1] - uy);
      g.stroke();
    }
  });
};

/** Antec's sign, an A turning into a G, in mm from its middle at 24.6 mm wide (y up): off the Symphony's straight-on picture. */
export const ANTEC_MARK: [number, number][][] = [
  [[0, 11.4], [-12.3, -11], [6.2, -11], [4.2, -7.6], [-6.5, -7.6], [0, 4.4], [2.2, 0.6], [5.6, 0.6]],
  [[-0.6, -2], [8.6, -2], [12.4, -11], [8, -11], [5.9, -5.4], [-0.6, -5.4]],
];
/** The sign over the name, as on Antec's fans: silver and gold, `w` mm wide over the name. */
export const antec = (w: number): Draw => (g) => {
  g.save();
  g.translate(0, -w * 0.2);
  const k = (w * 0.46) / 24.6;
  ANTEC_MARK.forEach((p, i) => {
    g.fillStyle = i ? '#e3c23a' : '#f1f2f4';
    g.beginPath();
    for (const [x, y] of p) g.lineTo(x * k, -y * k);
    g.closePath();
    g.fill();
  });
  g.restore();
  word('Antec', w, w * 0.24, '#e3c23a', 'italic 700', 0.95)(g);
};
/** SilverStone's snowflake in a hexagon, `w` mm across its points. */
export const snowflake = (w: number, ink: string): Draw => (g) => {
  g.save();
  g.scale(w / 2, w / 2);
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = 0.07;
  g.beginPath();
  for (let i = 0; i < 6; i++) g.lineTo(0.96 * Math.sin((i * Math.PI) / 3), -0.96 * Math.cos((i * Math.PI) / 3));
  g.closePath();
  g.stroke();
  g.lineWidth = 0.06;
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3 + Math.PI / 6);
    g.beginPath();
    g.moveTo(0, -0.14);
    g.lineTo(0, -0.56);
    for (const y of [-0.24, -0.38]) for (const s of [1, -1]) (g.moveTo(0, y), g.lineTo(s * 0.13, y - 0.1));
    g.stroke();
    g.beginPath();
    for (const [x, y] of [[0, -0.76], [0.08, -0.54], [-0.08, -0.54]] as const) g.lineTo(x, y);
    g.fill();
    g.restore();
  }
  g.restore();
};
