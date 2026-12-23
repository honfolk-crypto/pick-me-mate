/**
 * The SATA drives as they really look: 3.5" hard drives (Seagate BarraCuda and IronWolf, WD Blue and Red Plus) and
 * 2.5" SSDs (Samsung 870 EVO, Crucial MX500). Shapes were measured off reviewers' photos; what is a guess is in
 * docs/DRIVE_LOOKS.md. The makers' shop pictures of hard drives show a full-colour face; the real drives have a bare
 * steel lid with a white label, so that is what is drawn. Bar codes and square codes are stand-ins that hold nothing.
 *
 * All positions are in mm from the top left corner of the face being drawn, y down, with the label the right way up.
 */
import * as THREE from 'three';
import type { Part, StorSpecs } from '@pcbuilder/shared';
import { rounded, type Kit } from './looseKit';

type G = CanvasRenderingContext2D;
/** A corner at x, y, rounded by r mm. */
type Corner = [x: number, y: number, r?: number];
type Size = [length: number, width: number, height: number];

const FONT = '"Helvetica Neue", Arial, sans-serif';
const NARROW = '"Arial Narrow", "Helvetica Neue Condensed", "Roboto Condensed", Arial, sans-serif';

/** Follow the corners, cutting each one short by its radius and curving round it. */
function outline(to: { moveTo(x: number, y: number): unknown; lineTo(x: number, y: number): unknown; quadraticCurveTo(a: number, b: number, x: number, y: number): unknown }, pts: Corner[]) {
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

const fill = (g: G, colour: string, pts: Corner[]) => {
  g.fillStyle = colour;
  g.beginPath();
  outline(g, pts);
  g.closePath();
  g.fill();
};

/** Text in a chosen font, `track` mm between letters, no wider than max. */
function text(g: G, s: string, x: number, y: number, size: number, colour: string, o: { font?: string; w?: number; max?: number; track?: number; italic?: boolean; align?: CanvasTextAlign } = {}) {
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
const chance = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

function bars(g: G, x: number, y: number, w: number, h: number, colour = '#17191d') {
  g.fillStyle = colour;
  for (let at = 0, i = 0; at < w; i++) {
    const b = 0.18 + chance(i + w) * 0.3;
    g.fillRect(x + at, y, Math.min(b, w - at), h);
    at += b + 0.18 + chance(i + 90) * 0.25;
  }
}

/** A square code: a scatter of dots, with the three corner eyes of the larger kind. It cannot be read. */
function squareCode(g: G, x: number, y: number, s: number, n: number, eyes: boolean, colour = '#17191d') {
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
function marks(g: G, x: number, y: number, h: number, what: string, colour = '#17191d') {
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

// ---------- 3.5" hard drives ----------

/** Seagate's mark: one line curling in, turning back on itself and swinging out again. In hundredths of a mm from its middle. */
const CURL: [number, number][] = [[-103, -423], [-392, -258], [-465, -72], [-454, 93], [-310, 165], [-62, 93], [145, -31], [207, -134], [165, -207], [62, -207], [-186, -83], [-279, -62], [-300, -134], [-207, -238], [21, -351], [227, -372], [392, -310], [454, -134], [372, 93], [165, 300], [-52, 362]];
function seagateMark(g: G, x: number, y: number) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, 0.01);
  g.strokeStyle = '#ffffff';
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

/** The label Seagate prints on both lines: a coloured head with the line's animal, black beside it, then the details. */
function seagateLabel(g: G, part: Part<StorSpecs>, wolf: boolean) {
  const [w, h] = [61, 103];
  const shape: Corner[] = wolf
    ? [[0, 0, 5], [50, 0, 3], [61, 9, 3], [61, 102, 5], [18, 102, 4], [0, 86, 4]]
    : [[0, 0, 8], [50, 0, 4], [61, 10, 4], [61, 103, 6], [18, 103, 5], [0, 88, 5]];
  g.beginPath();
  outline(g, shape);
  g.closePath();
  g.clip();
  g.fillStyle = '#f6f7f8';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#101113';
  g.fillRect(0, 0, w, 20);
  const slant = wolf ? [33, 32] : [39, 32];
  fill(g, wolf ? '#b8131f' : '#4fb52f', [[0, 0], [slant[0]!, 0], [slant[1]! - (wolf ? 4 : 0), 20], [0, 20]]);
  if (wolf) fill(g, '#ffffff', [[15.2, 3.8], [15.8, 5.2], [17.1, 6.3], [16.9, 5.2], [18.1, 4.8], [17.6, 6.3], [19.1, 8.5], [21.2, 9.5], [21.9, 10.2], [21.2, 11.5], [19.6, 11.7], [18.2, 11.2], [15.7, 10.7], [14.6, 11.7], [12.9, 12.8], [12.6, 12.3], [13.7, 10.8], [15.9, 10.2], [18.2, 10.2], [18.6, 8.7], [17.1, 7.5], [15.9, 6.7], [14.9, 5.5], [14.1, 6.3]]);
  else {
    // The fish's head, its fin behind.
    for (const p of [[[10.9, 9.5], [12.1, 9.8], [14.1, 9.8], [16.2, 9.5], [17.3, 9.0], [15.8, 10.1], [15.8, 10.8], [16.5, 12.4], [15.4, 11.7], [14.6, 11.7], [13.8, 12.6], [13.4, 11.7], [12.6, 10.6]], [[13.1, 7.5], [14.9, 7.6], [14.4, 6.7], [15.9, 7.4], [16.2, 6.7], [16.9, 7.9], [19.8, 8.8], [22.1, 9.9], [23.6, 11.2], [23.4, 11.8], [21.6, 12.6], [18.3, 12.9], [17.3, 12.7], [16.4, 11.7], [16.1, 10.6], [17.6, 9.2], [17.1, 8.8], [14.9, 8.0]]] as Corner[][]) fill(g, '#ffffff', p);
    for (const p of [[[16.9, 9.8], [18.2, 9.6], [18.9, 10.7], [20.4, 11.2], [19.6, 11.8], [18.3, 11.7], [17.3, 10.9]], [[19.7, 11.8], [20.6, 11.2], [23.5, 11.5], [23.5, 11.6], [20.6, 11.4]]] as Corner[][]) fill(g, '#4fb52f', p);
  }
  text(g, wolf ? 'IRONWOLF' : 'BARRACUDA', wolf ? 16.5 : 18, 16.4, 2.5, '#ffffff', { w: 500, track: 0.75, align: 'center', max: 24 });
  seagateMark(g, 47.5, 8.4);
  text(g, 'SEAGATE', 47.5, 16.9, 2.5, '#ffffff', { w: 600, track: 0.6, align: 'center', max: 17 });

  const ink = '#17191d';
  const line1 = wolf ? 'IronWolf' : 'BarraCuda';
  text(g, part.specs.cap, 3, 27.6, 4, ink, { w: 700, font: NARROW });
  text(g, line1, 3, 32.4, 3.3, ink, { w: 700, font: NARROW });
  text(g, part.mpn ?? '', 3, 36.4, 1.9, ink, { w: 500 });
  for (const [y, bw] of [[37.4, 29], [42.6, 22], [47.8, 27], [53, 13]] as const) bars(g, 3, y, bw, 1.8);
  for (const [y, tw] of [[41.4, 12], [46.6, 15], [51.8, 8]] as const) {
    g.fillStyle = '#5b5f66';
    g.fillRect(3, y - 0.8, tw, 0.5);
  }
  squareCode(g, 45, 31.5, 11.5, 29, true);
  if (wolf) {
    text(g, 'R', 36.5, 48.5, 7, ink, { w: 900 });
    text(g, 'Rescue', 43, 46, 2.6, ink, { w: 500 });
    squareCode(g, 48, 50, 8, 20, false);
  } else squareCode(g, 48, 51, 7.5, 20, false);
  marks(g, 3, 66, 5, 'toob');
  marks(g, 3, 73.4, 5, 'oct');
  for (const [y, x, tw] of [[66, 44, 11], [68, 43, 12], [72, 46, 9], [74, 42, 13], [80, 42, 13], [84, 44, 11], [88, 42, 13]] as const) {
    g.fillStyle = '#5b5f66';
    g.fillRect(x, y, tw, 0.6);
  }
  for (const [y, tw] of [[84, 25], [86, 30], [91, 18]] as const) g.fillRect(9 + (y > 90 ? 3 : 0), y, tw, 0.55);
  text(g, 'SATA AF', 55, 92.6, 2.4, ink, { w: 500, align: 'right', track: 0.2 });
  squareCode(g, 38, 96, 4, 14, false);
}

/** WD's label: a coloured band at each end, white between, and a bite out of the left edge round a screw. */
function wdLabel(g: G, part: Part<StorSpecs>, red: boolean) {
  const [w, h] = [62, 104];
  g.beginPath();
  outline(
    g,
    red
      ? [[0, 0, 15], [62, 0, 15], [62, 104, 3], [0, 104, 3], [0, 85, 5], [9, 82, 4], [9, 67, 4], [0, 63, 5]]
      : [[0, 0, 13], [61, 0, 13], [61, 104, 9], [0, 104, 9], [0, 78, 5], [8.5, 75, 4], [8.5, 65, 4], [0, 61, 5]],
  );
  g.closePath();
  g.clip();
  g.fillStyle = '#f4f5f7';
  g.fillRect(0, 0, w, h);
  const band = red ? '#c00a22' : '#1f57b0';
  const ink = '#17191d';
  g.fillStyle = band;
  g.fillRect(0, 0, w, red ? 14.5 : 13);
  g.fillRect(0, 90.5, w, 14);
  if (red) {
    // Fine lines run across the white.
    g.fillStyle = '#e6e8ec';
    for (let y = 44; y < 63; y += 1.6) g.fillRect(0, y, w, 0.5);
    text(g, 'W', 9.4, 9.2, 5.4, '#ffffff', { w: 900, italic: true, max: 4.6 });
    text(g, 'Western Digital.', 15.2, 9, 5.2, '#ffffff', { w: 700, font: NARROW, max: 34 });
    text(g, 'www.wdc.com', 31, 12.4, 2, '#ffffff', { w: 600, align: 'center' });
    text(g, part.specs.cap, 5, 23.6, 7.6, ink, { w: 700, font: NARROW, max: 15 });
    text(g, part.mpn ?? '', 29, 21, 4, ink, { w: 600, font: NARROW });
    text(g, 'SATA 6Gb/s', 29, 24.4, 2.6, ink, { w: 500, font: NARROW });
    bars(g, 5, 27, 43, 2.4);
    bars(g, 5, 33, 40, 2.2);
    g.fillStyle = '#5b5f66';
    g.fillRect(5, 30.6, 30, 0.6);
    text(g, 'NASware', 5, 42.4, 3.6, ink, { w: 500, font: NARROW });
    for (const y of [63.6, 66, 68.4, 70.8]) {
      g.fillStyle = '#5b5f66';
      g.fillRect(13, y, 40 + (y % 3), 0.6);
    }
    squareCode(g, 53, 70.6, 6, 16, false);
    marks(g, 10, 76, 4.4, 'cotootb');
    g.fillStyle = '#5b5f66';
    g.fillRect(8, 85.6, 44, 0.5);
    text(g, 'WD Red  Plus', 6, 97.4, 5.6, '#ffffff', { w: 700, max: 36 });
    text(g, 'NAS Hard Drive', 6, 101.6, 3, '#ffffff', { w: 600 });
    return;
  }
  fill(g, '#ffffff', [[22.6, 2.2, 1.6], [38.4, 2.2, 1.6], [38.4, 11.6, 1.6], [22.6, 11.6, 1.6]]);
  text(g, 'WD', 30.4, 9.2, 6.4, band, { w: 900, italic: true, align: 'center', max: 11.6 });
  text(g, part.specs.cap.replace(/^(\d)TB/, '$1.0TB'), 4.6, 22.6, 8.6, ink, { w: 700, font: NARROW, max: 20 });
  text(g, 'SATA', 32.6, 19, 2.9, ink, { w: 500, font: NARROW });
  text(g, part.mpn ?? '', 32.6, 23, 3.9, ink, { w: 500, font: NARROW });
  squareCode(g, 4.6, 26, 21.6, 29, true);
  fill(g, '#f4f5f7', [[11, 34, 0.6], [20, 34, 0.6], [20, 39.6, 0.6], [11, 39.6, 0.6]]);
  text(g, 'WD', 15.5, 38.6, 4, ink, { w: 900, italic: true, align: 'center', max: 7.6 });
  g.fillStyle = '#5b5f66';
  for (const [i, tw] of [25, 19, 17, 18, 17, 13, 15, 10, 18].entries()) g.fillRect(32.6, 28 + i * 2.2, i > 2 && i < 8 ? Math.min(tw, 17) : tw, 0.7);
  for (const [i, tw] of [20, 19, 17].entries()) g.fillRect(4.6, 49 + i * 1.9, tw, 0.7);
  squareCode(g, 52, 37, 4.8, 14, false);
  bars(g, 12, 61.6, 44, 2.6);
  bars(g, 12, 67.8, 40, 2.4);
  g.fillStyle = '#5b5f66';
  for (const [y, tw] of [[59.6, 20], [66, 27], [72, 44], [74.4, 27], [76.8, 25]] as const) g.fillRect(12, y, tw, 0.7);
  marks(g, 6, 79.2, 4.6, 'ootobco');
  g.fillStyle = '#5b5f66';
  g.fillRect(5.4, 87, 51, 0.6);
  // The six-sided "Blue" sign.
  g.strokeStyle = '#ffffff';
  g.lineWidth = 0.5;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    g[i ? 'lineTo' : 'moveTo'](8.8 + Math.cos(a) * 5.2, 97 + Math.sin(a) * 5.2);
  }
  g.closePath();
  g.stroke();
  text(g, 'Blue', 8.8, 97.8, 2.2, '#ffffff', { w: 600, align: 'center' });
  text(g, 'WD Blue', 15.6, 97, 4.4, '#ffffff', { w: 500 });
  text(g, 'PC Hard Drive', 15.6, 100.8, 2.9, '#ffffff', { w: 400 });
}

interface HddLook {
  /** Which end the plug is at, with the label the right way up. */
  plug: 'top' | 'bottom';
  steel: string;
  /** The pressed-up middle of the lid, and other raised or round spots on it. */
  raised: Corner[][];
  /** Round seals over openings: x, y, across, colour. */
  seals: [number, number, number, string][];
  screws: [number, number][];
  label: [x: number, y: number, w: number, h: number, draw: (g: G, part: Part<StorSpecs>) => void];
  /** The green circuit board underneath, seen from below with the plug at the top. */
  board: Corner[];
  motor: [x: number, y: number, r: number, hub: string];
}

/** Corners along part of a circle, from one angle to another in degrees (0 to the right, 90 down). */
const arc = (cx: number, cy: number, r: number, from: number, to: number): Corner[] =>
  Array.from({ length: 9 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 8) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.12];
  });

const PALE = '#d9d3c8';
const SEAGATE_BOARD: Corner[] = [[1, 7], [81, 7], [81, 28], [18, 60], [1, 60]];

const BARRACUDA: HddLook = {
  plug: 'top',
  steel: '#a9aaa8',
  raised: [
    // The plate over the arm runs down into the round over the discs.
    [[9, 9, 3], [46, 9, 4], [50, 14, 4], [50, 46, 4], ...arc(50, 92, 46, -68, 40), [84, 129, 3], [66, 135.5, 8], [35, 135.5, 8], [12, 122, 6], [4, 114, 6], [3, 78, 8], [9, 65, 6], [2, 52, 5], [2, 18, 4]],
    [[62, 10, 4], [72, 10, 8], [85, 24, 12], [86, 40, 4], [79, 43, 4], [73, 38, 6], [72, 28, 7], [62, 21, 4]],
  ],
  seals: [[32, 17, 8.4, '#7fa394']],
  screws: [[14.5, 2.6], [83.5, 2.6], [97, 63], [2.6, 63], [6, 135.6], [85, 135.6]],
  label: [12.4, 24, 61, 103, (g, p) => seagateLabel(g, p, false)],
  board: SEAGATE_BOARD,
  motor: [46, 89, 42, '#b9bdc2'],
};

const IRONWOLF: HddLook = {
  plug: 'top',
  steel: '#c4c1bb',
  raised: [
    [[16, 13, 5], [38, 13, 5], [42, 32, 6], [58, 32, 6], [62, 13, 5], [82, 13, 5], [95, 26, 5], [95, 46, 5], [82, 50, 6], [82, 64, 6], [91, 68, 5], ...arc(50, 94, 47, -22, 158), [11, 70, 6], [4, 60, 5], [4, 22, 5]],
  ],
  seals: [[73, 21, 16.5, PALE], [94, 57, 15, PALE], [44, 19.5, 9.5, '#bfc3ca']],
  screws: [[97.5, 5], [6, 5.5], [98, 74], [4.4, 70], [94.5, 139], [11, 137]],
  label: [17, 33, 61, 102, (g, p) => seagateLabel(g, p, true)],
  board: SEAGATE_BOARD,
  motor: [46, 89, 42, '#b9bdc2'],
};

const WD_BOARD: Corner[] = [[4, 7], [82, 7], [82, 60, 3], [76, 72], [56, 72], [36, 42], [4, 42]];

const WD_RED: HddLook = {
  plug: 'bottom',
  steel: '#c6c4be',
  raised: [
    [...arc(51, 50, 47, -190, 24), [92, 74, 6], [95, 88, 5], [95, 134, 5], [66, 137, 4], [62, 120, 5], [40, 120, 5], [36, 136, 4], [30, 136, 4], [30, 120, 5], [15, 116, 5], [15, 102, 5], [20, 82, 6], [5, 78, 5]],
  ],
  seals: [[9.4, 91, 15, '#23211f'], [51, 129, 15, '#23211f'], [19.5, 129, 15, '#23211f'], [85, 125, 9.5, '#a9a7a1']],
  screws: [[91.5, 9.5], [6, 17], [99, 75], [97.5, 138], [4.5, 139]],
  label: [26, 14, 62, 104, (g, p) => wdLabel(g, p, true)],
  board: WD_BOARD,
  motor: [50, 98, 44, '#c9a94f'],
};

const WD_BLUE: HddLook = {
  plug: 'bottom',
  steel: '#aeb4bb',
  raised: [
    // Two steps, the lower one wider, both with a waist where the side screws are.
    [[15, 5, 5], [86, 5, 5], [97, 18, 5], [97, 60, 9], [89, 72, 7], [89, 82, 7], [97, 94, 9], [97, 126, 5], [85, 137, 5], [15, 137, 5], [4, 126, 5], [4, 94, 9], [12, 82, 7], [12, 72, 7], [4, 60, 9], [4, 18, 5]],
    [[20, 9, 4], [82, 9, 4], [91.5, 21, 4], [91.5, 60, 8], [84.5, 72, 6], [84.5, 82, 6], [91.5, 94, 8], [91.5, 123, 4], [81, 133, 4], [20, 133, 4], [9.5, 123, 4], [9.5, 94, 8], [15.5, 84, 6], [15.5, 70, 6], [9.5, 60, 8], [9.5, 21, 4]],
  ],
  seals: [[21, 85.4, 9.4, '#8f959c']],
  screws: [[4.6, 4.8], [96, 4.8], [3, 77], [98, 77], [4.6, 139], [95, 142]],
  label: [18.8, 16, 61, 104, (g, p) => wdLabel(g, p, false)],
  board: WD_BOARD,
  motor: [50, 98, 44, '#c9a94f'],
};

const hddLook = (p: Part<StorSpecs>): HddLook => (p.brand === 'WD' ? (/red/i.test(p.name) ? WD_RED : WD_BLUE) : /ironwolf/i.test(p.name) ? IRONWOLF : BARRACUDA);

export function hardDrive(k: Kit, part: Part<StorSpecs>, [L, W, H]: Size) {
  const look = hddLook(part);
  const shape = (pts: Corner[], put: (x: number, y: number) => [number, number]) => {
    const s = new THREE.Shape();
    outline({ moveTo: (x, y) => s.moveTo(...put(x, y)), lineTo: (x, y) => s.lineTo(...put(x, y)), quadraticCurveTo: (a, b, x, y) => s.quadraticCurveTo(...put(a, b), ...put(x, y)) }, pts);
    s.closePath();
    return s;
  };
  /** From the face with the label the right way up. */
  const face = (x: number, y: number): [number, number] => [x - W / 2, L / 2 - y];
  /** From below, with the plug at the top. */
  const below = (x: number, y: number): [number, number] => (look.plug === 'top' ? [W / 2 - x, L / 2 - y] : [x - W / 2, y - L / 2]);
  const disc = (r: number, d: number, m: THREE.Material, [x, y]: [number, number], z: number) => {
    const g = new THREE.CylinderGeometry(r, r, d, 32);
    g.rotateX(Math.PI / 2);
    return k.add(g, m, x, y, z + d / 2);
  };
  const block = (x0: number, y0: number, x1: number, y1: number, z: number, d: number, m: THREE.Material) => {
    const [a, b] = below(x0, y0);
    const [c, e] = below(x1, y1);
    return k.box(Math.abs(c - a), Math.abs(e - b), d, m, (a + c) / 2, (b + e) / 2, z);
  };

  const cast = k.mat({ color: '#1c1d20', metalness: 0.35, roughness: 0.5 });
  const ridge = k.mat({ color: '#2c2e32', metalness: 0.45, roughness: 0.42 });
  const steel = k.mat({ color: look.steel, metalness: 0.85, roughness: 0.34 });
  const bright = k.mat({ color: '#d3d6da', metalness: 0.9, roughness: 0.28 });
  const dark = k.mat({ color: '#0d0e10', roughness: 0.6 });
  const plastic = k.mat({ color: '#25272b', roughness: 0.6 });
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });

  // The cast body. Its lower half leaves room at one end for the plug.
  const low = 9;
  k.slab(shape([[0, 0, 2], [3.5, 0], [3.5, 8.5], [61, 8.5], [61, 0], [W, 0, 2], [W, L, 2], [0, L, 2]], below), low - 2.4, cast, 2.4);
  k.slab(shape([[0, 0, 2], [W, 0, 2], [W, L, 2], [0, L, 2]], below), H - 1.4 - low, cast, low, 0.3);
  // The rim and ribs underneath, and the round over the motor.
  block(0, 8.5, 1, L, 0, 2.4, cast);
  block(W - 4, 0, W, L, 0, 2.4, cast);
  block(0, L - 6, W, L, 0, 2.4, ridge);
  const [mx, my, across, hub] = look.motor;
  for (const [x0, x1] of [[1, mx - across / 2 + 1], [mx + across / 2 - 1, W - 4]] as const) for (const y of [my - 14, my, my + 24]) block(x0, y, x1, y + 2.4, 0.9, 1.5, ridge);
  k.slab(shape(arc(mx, my, across / 2, 0, 320).map(([x, y]) => [x, y, 9]), below), 1.9, ridge, 0.5, 0.4);
  disc(6, 0.4, k.mat({ color: hub, metalness: 0.85, roughness: 0.35 }), below(mx, my), 0.15);
  // The circuit board, its screws, and the flat cable to the motor.
  k.slab(shape(look.board, below), 1, k.mat({ color: '#2f7a55', roughness: 0.5 }), 1.4);
  const low2 = look.board[2]!;
  for (const [x, y] of [[7, 11], [look.board[1]![0] - 4, 11], [low2[0] - 5, low2[1] - 5], [22, 38]] as const) disc(1.9, 0.5, bright, below(x, y), 0.95);
  const chips = k.mat({ color: '#1c5239', roughness: 0.5 });
  for (const [x, y, s] of [[44, 21, 8], [16, 26, 6], [62, 16, 5], [30, 16, 4]] as const) block(x, y, x + s, y + s, 1.33, 0.1, chips);
  const from = look.plug === 'top' ? 47 : 66;
  const cable = block(-4.5, 0, 4.5, my - 8 - from, 0.35, 0.3, k.mat({ color: '#d9822b', roughness: 0.45 }));
  {
    const [ax, ay] = below(look.plug === 'top' ? 36 : 62, from);
    const [bx, by] = below(mx, my - 6);
    cable.position.x = (ax + bx) / 2;
    cable.position.y = (ay + by) / 2;
    cable.rotation.z = Math.atan2(by - ay, bx - ax) + Math.PI / 2;
  }
  // The plug: power, data and four pins side by side in one black block.
  block(4, 4.5, 60.5, 8.5, 1.2, 7, plastic);
  block(4, 0.2, 60.5, 4.5, 1.2, 1, plastic);
  for (const x of [4, 32.6, 47.6, 59]) block(x, 0.2, x + 1.5, 4.5, 1.2, 7, plastic);
  for (const [x, w] of [[6.6, 23], [35.4, 10.6]] as const) {
    block(x, 0.8, x + w, 4.5, 4, 1.4, plastic);
    for (let i = 0; i * 1.27 < w - 1; i++) block(x + 0.6 + i * 1.27, 0.7, x + 1.3 + i * 1.27, 4.5, 3.94, 0.1, gold);
  }
  for (let i = 0; i < 4; i++) block(51 + i * 2, 1, 51.6 + i * 2, 4.5, 4.4, 0.6, gold);
  // Mounting holes along the sides and underneath.
  for (const y of [28.5, 70, 130.1]) for (const s of [-1, 1]) {
    const g = new THREE.CylinderGeometry(1.7, 1.7, 0.06, 20);
    g.rotateZ(Math.PI / 2);
    k.add(g, dark, s * (W / 2 + 0.02), look.plug === 'top' ? L / 2 - y : y - L / 2, 6.35);
  }

  // The steel lid: a flat sheet with its middle pressed up, screws round the edge.
  const flat = H - 1.5;
  const step = 1.15 / look.raised.length;
  k.slab(shape([[1.2, 1.4, 3], [W - 1.2, 1.4, 3], [W - 1.2, L - 6, 5], [W - 9, L - 2, 5], [9, L - 2, 5], [1.2, L - 6, 5]], look.plug === 'top' ? face : (x, y) => face(x, L - y)), 0.5, steel, flat - 0.1, 0.1);
  const nested = look === WD_BLUE;
  look.raised.forEach((r, i) => k.slab(shape(r, face), nested ? step + 0.2 : 1.35, steel, flat + 0.2 + (nested ? i * step : 0), nested ? 0.38 : 0.6));
  const top = flat + (nested ? 0.4 + step * 2 : 1.55);
  for (const [x, y, d, colour] of look.seals) disc(d / 2, 0.08, k.mat({ color: colour, metalness: 0.1, roughness: 0.55 }), face(x, y), top - 0.05);
  for (const [x, y] of look.screws) {
    disc(2.4, 0.9, bright, face(x, y), flat + 0.2);
    disc(0.9, 0.05, dark, face(x, y), flat + 1.08);
  }
  const [lx, ly, lw, lh, draw] = look.label;
  k.print(lw, lh, (g) => draw(g, part), ...face(lx + lw / 2, ly + lh / 2), top + 0.06, { transparent: true, roughness: 0.5 }, 1536);
}

// ---------- 2.5" SSDs ----------

/** The front of an 870 EVO: name in the middle, a grey square under it. There is no capacity on it. */
function evoFront(g: G) {
  text(g, 'SΛMSUNG', 49.6, 36.6, 7.2, '#f2f3f5', { w: 900, align: 'center', max: 36, track: 0.45 });
  text(g, 'Solid State Drive', 49.6, 41.2, 3.8, '#83868c', { w: 400, align: 'center', max: 27 });
  g.fillStyle = '#8b8d91';
  g.fillRect(44.5, 56.5, 10.3, 10.3);
  fill(g, '#8b8d91', [[94.5, 32.4], [96.2, 34], [94.5, 35.6]]);
}

function evoBack(g: G, part: Part<StorSpecs>) {
  fill(g, '#26272b', [[16.4, 10.8, 2], [87.6, 10.8, 2], [86.4, 58.6, 2], [16.4, 58.6, 2]]);
  const white = '#eceef1';
  const grey = '#a9acb2';
  text(g, 'V-NAND SSD', 20.4, 16.4, 2.6, grey, { max: 15.6 });
  text(g, '870', 20.2, 21, 4.6, white, { w: 700, max: 8.2 });
  text(g, 'EVO', 29.6, 21, 4.6, '#e8703a', { w: 700, max: 9.4 });
  text(g, part.specs.cap, 49.6, 20.4, 4.4, grey, { w: 600, max: 11 });
  text(g, 'SΛMSUNG', 83.8, 16.8, 3.1, white, { w: 900, align: 'right', max: 15.6, track: 0.2 });
  g.fillStyle = '#e8703a';
  g.fillRect(20, 21.9, 64, 0.35);
  text(g, `MODEL ${(part.mpn ?? '').replace(/BW$/, '')}`, 21, 28.2, 1.7, grey);
  g.fillStyle = grey;
  for (const [x, y, w] of [[21, 25, 19], [21, 29.6, 20], [29, 34.4, 21], [29, 36.6, 43], [60, 39.6, 20], [54, 28.6, 20], [54, 34.4, 22]] as const) g.fillRect(x, y, w, 0.6);
  bars(g, 54, 24, 28, 3.2, grey);
  bars(g, 54, 30.2, 26, 3.2, grey);
  squareCode(g, 21, 31.4, 6.4, 18, false, grey);
  marks(g, 19.6, 45.8, 4.6, 'ootobcooo', white);
  g.fillStyle = grey;
  for (const [y, w] of [[52.8, 65], [54.6, 64], [56.4, 65]] as const) g.fillRect(18.6, y, w, 0.6);
}

/** Crucial's name with the swoosh over it and "by Micron" under it. */
function crucial(g: G, x: number, y: number, w: number) {
  text(g, 'crucial', x, y, w * 0.29, '#17191d', { w: 700, max: w, font: '"Trebuchet MS", Arial, sans-serif' });
  fill(g, '#17191d', [[x + w * 0.2, y - w * 0.22], [x + w * 0.7, y - w * 0.27], [x + w * 0.72, y - w * 0.23], [x + w * 0.5, y - w * 0.235]]);
  text(g, 'by Micron', x + w * 0.52, y + w * 0.12, w * 0.085, '#17191d', { w: 600, align: 'center' });
}

function mxFront(g: G) {
  g.beginPath();
  outline(g, [[12.4, 9.6, 1], [87, 9.6, 14], [87, 59, 1], [12.4, 59, 14]]);
  g.closePath();
  g.clip();
  g.fillStyle = '#05070b';
  g.fillRect(12, 9, 76, 51);
  // Streaks of blue light, brightest at the right.
  for (const [y0, y1, w, a] of [[20, 27, 1.4, 0.35], [24, 34, 2.4, 0.45], [28, 38, 1.2, 0.8], [31, 40.5, 3, 0.6], [35, 41, 1, 0.9], [40, 37, 2, 0.35], [43, 33, 1.2, 0.3], [47, 27, 0.8, 0.25], [18, 30, 0.6, 0.4], [54, 58, 2, 0.45]] as const) {
    const shine = g.createLinearGradient(12, 0, 88, 0);
    shine.addColorStop(0, 'rgba(10,60,140,0)');
    shine.addColorStop(0.65, `rgba(20,100,220,${a})`);
    shine.addColorStop(1, `rgba(30,120,235,${a * 0.6})`);
    fill(g, shine as unknown as string, [[12, y0], [88, y1 - w], [88, y1 + w], [12, y0 + 0.4]]);
  }
  // "MX" in one thin blue line.
  g.strokeStyle = '#174f8c';
  g.lineWidth = 0.18;
  g.beginPath();
  for (const [i, [x, y]] of ([[14, 44.6], [21.8, 31.4], [23.4, 44.6], [40, 44.6], [44.6, 31.4], [43, 44.6], [57, 44.6], [71.6, 37.6], [79, 44.6]] as const).entries()) g[i ? 'lineTo' : 'moveTo'](x, y);
  for (const [i, [x, y]] of ([[12.4, 24], [18.6, 15], [31, 15], [31.6, 34.4], [41.6, 15], [66, 15], [73, 23.4], [84.6, 15]] as const).entries()) g[i ? 'lineTo' : 'moveTo'](x, y);
  g.moveTo(57, 19);
  g.lineTo(65.4, 30);
  g.lineTo(54.8, 37.6);
  g.closePath();
  g.stroke();
  const steel = g.createLinearGradient(12, 0, 88, 0);
  for (const [i, c] of ['#b9bbbe', '#d9dbdd', '#aeb0b4', '#dcdee0', '#b6b8bc', '#d5d7da', '#bdbfc3'].entries()) steel.addColorStop(i / 6, c);
  g.fillStyle = steel;
  g.fillRect(12, 45, 76, 9.2);
  crucial(g, 18, 50.4, 17.4);
  text(g, '2.5-inch SOLID STATE DRIVE', 83.6, 50.6, 2.7, '#17191d', { w: 600, italic: true, align: 'right', max: 34.6, track: 0.05 });
}

function mxBack(g: G, part: Part<StorSpecs>) {
  const ink = '#17191d';
  fill(g, '#e6e8ec', [[19.4, 14.8, 1.4], [89.6, 14.8, 1.4], [89.6, 54.6, 1.4], [19.4, 54.6, 1.4]]);
  crucial(g, 21.4, 21, 21.6);
  text(g, 'MX500 2.5 SSD', 47, 18.8, 2.8, ink, { w: 600, max: 18 });
  text(g, '5V   1.7A', 47, 20.9, 1.4, ink);
  fill(g, ink, [[75.6, 16.2, 0.4], [87.2, 16.2, 0.4], [87.2, 21.2, 0.4], [77, 21.2, 1], [75.6, 19.6, 1]]);
  text(g, part.specs.cap.replace('TB', '000GB'), 81.4, 19.4, 2, '#f2f3f5', { w: 600, align: 'center' });
  text(g, `MDL: ${part.mpn ?? ''}`, 21.4, 29, 1.6, ink, { w: 500 });
  text(g, 'SATA 6Gb/s SED', 21.4, 37.1, 1.6, ink, { w: 500 });
  text(g, 'HALOGEN FREE', 87.2, 43, 1.6, ink, { w: 500, align: 'right' });
  squareCode(g, 77.8, 26.2, 9.4, 22, false);
  marks(g, 21.4, 45, 4.6, 'ootooboco');
  g.fillStyle = '#5b5f66';
  for (const [y, w] of [[51.2, 20], [52.8, 14]] as const) g.fillRect(27, y, w, 0.6);
}

export function sataSsd(k: Kit, part: Part<StorSpecs>, [L, W, H]: Size) {
  const evo = part.brand === 'Samsung';
  const shell = k.mat(evo ? { color: '#1d1e21', metalness: 0.4, roughness: 0.62 } : { color: '#b9b7b1', metalness: 0.55, roughness: 0.5 });
  const plastic = k.mat({ color: '#17181b', roughness: 0.6 });
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });
  // Seen from the front the plug is at the right, its open side towards the back.
  const y0 = evo ? 18 : 16.4;
  const s = rounded(L, W, evo ? 2.5 : 3.4);
  k.slab(s, H - 4.4, shell, 4.4, 0.35);
  const cut = new THREE.Shape();
  const [r, t] = [L / 2, W / 2];
  cut.moveTo(-r + 3, -t).lineTo(r - 3, -t).quadraticCurveTo(r, -t, r, -t + 3);
  cut.lineTo(r, t - y0 - 45.4).lineTo(r - 6.4, t - y0 - 45.4).lineTo(r - 6.4, t - y0).lineTo(r, t - y0).lineTo(r, t - 3);
  cut.quadraticCurveTo(r, t, r - 3, t).lineTo(-r + 3, t).quadraticCurveTo(-r, t, -r, t - 3).lineTo(-r, -t + 3).quadraticCurveTo(-r, -t, -r + 3, -t);
  k.slab(cut, 4.4, shell, 0);
  // The plug: seven data contacts above fifteen for power.
  const block = (x: number, y: number, w: number, h: number, z: number, d: number, m: THREE.Material) => k.box(w, h, d, m, r - x - w / 2, t - y - h / 2, z);
  block(5, y0, 1.4, 45.4, 0.4, 4, plastic);
  for (const y of [0, 15.2, 43.8]) block(0.3, y0 + y, 4.8, 1.6, 0.4, 4, plastic);
  for (const [y, n] of [[3.4, 7], [19.4, 15]] as const) {
    block(0.6, y0 + y, 4.6, n * 1.27 + 1.2, 1.9, 1.2, plastic);
    for (let i = 0; i < n; i++) block(0.5, y0 + y + 0.85 + i * 1.27, 4.6, 0.75, 1.84, 0.08, gold);
  }
  const print = (draw: (g: G) => void, back: boolean) => {
    const m = k.print(L, W, draw, 0, 0, back ? -0.05 : H + 0.05, { transparent: true, roughness: evo ? 0.55 : 0.45, metalness: evo ? 0 : 0.15 }, 1536);
    if (back) m.rotation.y = Math.PI;
  };
  print(evo ? evoFront : mxFront, false);
  print((g) => (evo ? evoBack : mxBack)(g, part), true);
  // Screw points: bright tabs at the corners of the EVO, plain holes in the MX500.
  const bright = k.mat({ color: '#d3d6da', metalness: 0.85, roughness: 0.3 });
  const hole = k.mat({ color: '#2a2b2e', roughness: 0.7 });
  for (const x of evo ? [13.2, 90.6] : [13.8, 90.6])
    for (const top of [true, false]) {
      const y = (top ? 1 : -1) * (t - (evo ? 3.9 : 4));
      if (evo) k.box(4.4, 6.4, 0.12, bright, r - x, (top ? 1 : -1) * (t - 3.4), -0.08);
      const g = new THREE.CylinderGeometry(1.5, 1.5, 0.1, 20);
      g.rotateX(Math.PI / 2);
      k.add(g, hole, r - x, y, evo ? -0.12 : -0.03);
    }
}
