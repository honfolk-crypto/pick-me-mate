/**
 * The lit areas of a measured motherboard (moboTraced.ts), worked out from its photo. Makers photograph their boards
 * lit, in colours of their own, while ours run through the rainbow: so the photo's coloured light is taken out of it
 * (quiet), and what shone in it becomes a mask the moving colours show through (lightMask).
 */
import type { MoboLayout, Pt } from './moboLayout';

type Cover = MoboLayout['covers'][number];

/** Pixels per mm of the mask. */
const PX = 4;
/** How far light under a cover spreads over the board, mm. */
export const SPREAD = 13;

const box = (p: Pt[]) => {
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

/** Light that comes out from under the cover onto the board, instead of through a logo on its top. */
export function shinesUnder(v: Cover, p: Pt[]): boolean {
  const [a, b] = [box(p), box(v.p)];
  const [x, y] = [(a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2];
  const over = Math.max(b.x0 - a.x0, a.x1 - b.x1, b.y0 - a.y0, a.y1 - b.y1);
  return over > 2 || x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1;
}

/** Every lit area with its outline in the photo (mm, board frame) as `at` places it. */
function areas(L: MoboLayout, at: (p: Pt, z: number) => Pt) {
  const pale = (c: string) => parseInt(c.slice(1, 3), 16) > 0x68;
  return [
    ...L.covers.flatMap((v) => (v.light ?? []).map((p) => ({ under: shinesUnder(v, p), p: p.map((q) => at(q, v.h)), flat: p, pale: pale(v.c) }))),
    ...(L.lit ?? []).map((p) => ({ under: false, p, flat: p, pale: pale(L.pcb) })),
  ];
}

const canvas = (w: number, h: number) => {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w));
  cv.height = Math.max(1, Math.round(h));
  return cv;
};
/** An outline filled in white, `grow` px wider all round, on a canvas of its own. */
function filled(p: Pt[], w: number, h: number, grow: number): HTMLCanvasElement {
  const cv = canvas(w, h);
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = g.strokeStyle = '#fff';
  g.lineWidth = grow * 2;
  g.lineJoin = 'round';
  g.beginPath();
  for (const [x, y] of p) g.lineTo(x, y);
  g.closePath();
  g.fill();
  if (grow > 0) g.stroke();
  return cv;
}
/** Blurred by about `r` px: drawn very small and back again, twice, which every browser does alike. */
function soft(src: HTMLCanvasElement, r: number): HTMLCanvasElement {
  let at = src;
  for (const k of [r * 0.6, r * 0.4]) {
    const small = canvas(src.width / Math.max(1, k), src.height / Math.max(1, k));
    const s = small.getContext('2d')!;
    s.imageSmoothingQuality = 'high';
    s.drawImage(at, 0, 0, small.width, small.height);
    const big = canvas(src.width, src.height);
    const b = big.getContext('2d', { willReadFrequently: true })!;
    b.imageSmoothingQuality = 'high';
    b.drawImage(small, 0, 0, big.width, big.height);
    at = big;
  }
  return at;
}
const step = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Place = (p: Pt, z: number) => Pt;
/** The part of a w x h mm picture (with `m` mm of room round it) within `grow` mm of an outline, in whole px at `px` a mm. */
function around(p: Pt[], grow: number, m: number, px: number, W: number, H: number) {
  const b = box(p);
  const x = Math.max(0, Math.floor((b.x0 + m - grow) * px));
  const y = Math.max(0, Math.floor((b.y0 + m - grow) * px));
  return { x, y, w: Math.min(W, Math.ceil((b.x1 + m + grow) * px)) - x, h: Math.min(H, Math.ceil((b.y1 + m + grow) * px)) - y };
}

/** The photo with the colour taken out of its lit areas and of the light they throw. */
export function quiet(img: HTMLImageElement, L: MoboLayout, w: number, m: number, at: Place): HTMLCanvasElement {
  const cv = canvas(img.naturalWidth, img.naturalHeight);
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = cv.width / (w + m * 2);
  for (const { under, p } of areas(L, at)) {
    const far = under ? SPREAD * 3.4 : 7;
    const r = around(p, far, m, px, cv.width, cv.height);
    if (r.w < 2 || r.h < 2) continue;
    const mask = soft(filled(p.map(([x, y]) => [(x + m) * px - r.x, (y + m) * px - r.y]), r.w, r.h, far * 0.6 * px), far * 0.3 * px);
    const keep = mask.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, r.w, r.h).data;
    const d = g.getImageData(r.x, r.y, r.w, r.h);
    for (let i = 0; i < d.data.length; i += 4) {
      const t = Math.min(1, (keep[i + 3]! / 255) * 1.3);
      const [a, b, c] = [d.data[i]!, d.data[i + 1]!, d.data[i + 2]!];
      // Coloured light has one strong channel; as bright as the weaker two, only the surface it fell on is left.
      const grey = (a + b + c - Math.max(a, b, c)) / 2;
      d.data[i] = a + (grey - a) * t;
      d.data[i + 1] = b + (grey - b) * t;
      d.data[i + 2] = c + (grey - c) * t;
    }
    g.putImageData(d, r.x, r.y);
  }
  return cv;
}

/** Where light comes through: white where it is brightest, black for none. Covers the photo's own area. */
export function lightMask(img: HTMLImageElement, L: MoboLayout, w: number, h: number, m: number, at: Place): HTMLCanvasElement {
  const out = canvas((w + m * 2) * PX, (h + m * 2) * PX);
  const o = out.getContext('2d')!;
  o.fillStyle = '#000';
  o.fillRect(0, 0, out.width, out.height);
  const small = canvas(out.width, out.height);
  const s = small.getContext('2d', { willReadFrequently: true })!;
  s.drawImage(img, 0, 0, small.width, small.height);
  o.globalCompositeOperation = 'lighter';
  for (const { under, p, flat, pale } of areas(L, at)) {
    if (under) {
      // Drawn on the board itself, so it goes where the outline really is, not where the camera saw it.
      const r = around(flat, SPREAD * 1.6, m, PX, out.width, out.height);
      if (r.w < 2 || r.h < 2) continue;
      const q = flat.map(([x, y]): Pt => [(x + m) * PX - r.x, (y + m) * PX - r.y]);
      o.globalAlpha = 0.5;
      o.drawImage(soft(filled(q, r.w, r.h, 3 * PX), SPREAD * PX), r.x, r.y);
      o.globalAlpha = 0.4;
      o.drawImage(soft(filled(q, r.w, r.h, 0), 3 * PX), r.x, r.y);
      continue;
    }
    const r = around(p, 9, m, PX, out.width, out.height);
    if (r.w < 2 || r.h < 2) continue;
    const q = p.map(([x, y]): Pt => [(x + m) * PX - r.x, (y + m) * PX - r.y]);
    const seen = s.getImageData(r.x, r.y, r.w, r.h).data;
    const alpha = (cv: HTMLCanvasElement) => cv.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, r.w, r.h).data;
    const [tight, wide] = [alpha(filled(q, r.w, r.h, 0)), alpha(filled(q, r.w, r.h, 5 * PX))];
    // A logo on a dark cover is what is brighter than the cover; on a white one it is what has a colour.
    const bright = new Uint32Array(256);
    let [n, vivid] = [0, 0];
    for (let i = 0; i < seen.length; i += 4) {
      if (tight[i + 3]! <= 128) continue;
      const [v, min] = [Math.max(seen[i]!, seen[i + 1]!, seen[i + 2]!), Math.min(seen[i]!, seen[i + 1]!, seen[i + 2]!)];
      bright[v]!++;
      n++;
      if (v > 200 && min < v * 0.6) vivid++;
    }
    const share = (k: number) => {
      let [v, sum] = [0, 0];
      while (v < 255 && (sum += bright[v]!) < n * k) v++;
      return v / 255;
    };
    const [low, mid, high] = [share(0.2), share(0.5), share(0.97)];
    const white = pale && low > 0.5 && mid > 0.6;
    // Photographed fully lit, a logo throws a halo of its own colour, which only its brightness tells apart.
    const halo = !white && vivid > n * 0.2;
    const from = halo ? high * 0.76 : Math.min(Math.max(low + 0.12, high * 0.45), high * 0.6);
    const shape = canvas(r.w, r.h);
    const c = shape.getContext('2d')!;
    const d = c.createImageData(r.w, r.h);
    for (let i = 0; i < seen.length; i += 4) {
      const [a, b, e] = [seen[i]!, seen[i + 1]!, seen[i + 2]!];
      const v = Math.max(a, b, e) / 255;
      const sat = v ? 1 - Math.min(a, b, e) / 255 / v : 0;
      const lit = white ? step(sat, 0.22, 0.55) : step(v, from, halo ? high * 0.94 : Math.max(from + 0.12, high * 0.85));
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      // Outside the traced outline only what is clearly coloured belongs to the logo.
      d.data[i + 3] = lit * Math.max(tight[i + 3]!, wide[i + 3]! * step(sat, 0.35, 0.6));
    }
    c.putImageData(d, 0, 0);
    o.globalAlpha = 1;
    o.drawImage(shape, r.x, r.y);
    // The glow round it.
    o.globalAlpha = white ? 0.3 : 0.45;
    o.drawImage(soft(shape, 4 * PX), r.x, r.y);
  }
  return out;
}
