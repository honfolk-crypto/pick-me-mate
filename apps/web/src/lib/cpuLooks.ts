/**
 * Processors as they really look, on their own: AM5, AM4, LGA1700 and LGA1851. Every processor of a socket shares one
 * body, so there are four bodies and the printing that goes on each. Measured off reviewers' photos; sources and guesses
 * are in docs/CPU_LOOKS.md. Batch codes are X's and 0's, and the square codes hold nothing.
 *
 * Positions are in mm from the top left corner with the text the right way up, y down.
 */
import * as THREE from 'three';
import type { CpuSpecs, Part } from '@pcbuilder/shared';
import { arc, fill, FONT, outline, squareCode, text, type Corner, type G } from './labelKit';
import type { Kit } from './looseKit';

type Rect = [x: number, y: number, w: number, h: number];

const INK = '#1d1e21';
const MONO = '"Roboto Mono", "DejaVu Sans Mono", Menlo, monospace';

// ---------- printing ----------

/** AMD's arrow, in a square of side s. */
function arrow(g: G, x: number, y: number, s: number, ink: string) {
  const at = (pts: [number, number][]): Corner[] => pts.map(([a, b]) => [x + a * s, y + b * s]);
  fill(g, ink, at([[0.03, 0], [1, 0], [1, 0.97], [0.7, 0.67], [0.7, 0.29], [0.32, 0.29]]));
  fill(g, ink, at([[0.28, 0.36], [0.28, 0.72], [0.64, 0.72], [0.35, 1], [0, 1], [0, 0.65]]));
}

/** The letters of RYZEN as strokes in a box one high and 0.86 wide. */
const RYZEN: [number, number][][][] = [
  [[[0, 0.11], [0.68, 0.11], [0.77, 0.2], [0.77, 0.48], [0.68, 0.57], [0.11, 0.57], [0.11, 1]], [[0.44, 0.57], [0.82, 1]]],
  [[[0.06, 0], [0.45, 0.54], [0.84, 0]], [[0.45, 0.5], [0.45, 1]]],
  [[[0.02, 0.11], [0.74, 0.11], [0.14, 0.89], [0.86, 0.89]]],
  [[[0, 0.11], [0.82, 0.11]], [[0.82, 0.5], [0.11, 0.5], [0.11, 0.89], [0.84, 0.89]]],
  [[[0.11, 1], [0.11, 0.08], [0.77, 0.92], [0.77, 0]]],
];
function ryzen(g: G, x: number, y: number, w: number, h: number, ink: string) {
  // Letters are a fifth of the width apart; the last ends where the word does.
  const step = w / 4.96;
  g.strokeStyle = ink;
  g.lineWidth = h * 0.215;
  g.lineJoin = 'miter';
  g.save();
  g.beginPath();
  g.rect(x - 1, y, w + 2, h);
  g.clip();
  RYZEN.forEach((strokes, i) => {
    for (const pts of strokes) {
      g.beginPath();
      pts.forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](x + step * (i + a * 1.04), y + b * h));
      g.stroke();
    }
  });
  g.restore();
}

/** One line of text drawn out to an exact width. */
const wide = (g: G, s: string, x: number, y: number, size: number, w: number, ink: string, how: { w: number; italic?: boolean; font?: string }) => {
  g.save();
  g.translate(x, y);
  g.font = `${how.italic ? 'italic ' : ''}${how.w} 10px ${how.font ?? FONT}`;
  g.scale(w / (g.measureText(s).width || w), size / 10);
  g.textAlign = 'left';
  g.fillStyle = ink;
  g.fillText(s, 0, 0);
  g.restore();
};

const amd = (g: G, x: number, y: number, h: number, ink: string) => {
  wide(g, 'AMD', x, y, h * 1.38, h * 3.1, ink, { w: 700 });
  arrow(g, x + h * 3.22, y - h * 1.03, h * 1.06, ink);
};

/** AMD's small print. Batch and serial codes differ on every chip, so they are X's and 0's here. */
const small = (g: G, x: number, y: number, step: number, p: Part<CpuSpecs>, ink: string) => {
  [trayNumber(p.mpn), 'XX 0000XXX', '0XX0000X00000', '© AMD'].forEach((s, i) => {
    if (s) wide(g, s, x, y + i * step, 1.3, s.length * 0.9, ink, { w: 500, font: MONO });
  });
};

/** The number AMD prints on the chip is the boxed one with a 0 in place of the 1 and no ending. */
const trayNumber = (mpn?: string | null) => {
  const digits = /^100-1(\d{8})/.exec(mpn ?? '')?.[1];
  return digits ? `100-0${digits}` : '';
};

/** "AMD Ryzen 7 9800X3D", without words that belong to the box. */
const fullName = (p: Part<CpuSpecs>) => `AMD ${p.name.replace(/ Dual Edition$/, '')}`;

const am5Print = (g: G, p: Part<CpuSpecs>) => {
  // The 7000 series has a small AMD over a wide RYZEN; the 9000 series the other way round. The 8000 series is taken to follow
  // the 7000. Without 3D cache the 7000 series has more small print, and all of it sits higher.
  const older = /^Ryzen \d [78]/.test(p.name);
  g.save();
  if (older && !/X3D/.test(p.name)) g.translate(0, -1.8);
  if (older) {
    amd(g, 8.6, 12.4, 2.9, INK);
    ryzen(g, 8.6, 13.3, 20.1, 3.8, INK);
  } else {
    amd(g, 8.2, 12.2, 4.1, INK);
    ryzen(g, 8.3, 14.1, 16.7, 2.85, INK);
  }
  const name = fullName(p);
  wide(g, name, 8.4, 20.9, 1.95, Math.min(23.4, name.length * 1.1), INK, { w: 700, italic: true });
  squareCode(g, 8.4, 24.2, 6.2, 20, false, INK);
  small(g, 15.9, 25, 1.42, p, INK);
  g.restore();
  g.strokeStyle = '#d9d6cf';
  g.lineWidth = 0.16;
  g.beginPath();
  g.arc(4.4, 4.6, 0.55, 0, Math.PI * 2);
  g.stroke();
};

const am4Print = (g: G, p: Part<CpuSpecs>) => {
  const name = fullName(p);
  wide(g, name, 5.2, 5.4, 2.1, Math.min(29, name.length * 1.26), INK, { w: 700, italic: true });
  amd(g, 7.5, 12.9, 1.5, INK);
  ryzen(g, 7.4, 14.4, 25.8, 5.1, INK);
  squareCode(g, 7.5, 25.8, 6.1, 20, false, INK);
  small(g, 16.8, 26.7, 1.42, p, INK);
  g.strokeStyle = '#8e8b86';
  g.lineWidth = 0.14;
  g.beginPath();
  g.ellipse(5.5, 34.2, 1.25, 1, 0, 0, Math.PI * 2);
  g.stroke();
};

const intelPrint = (ultra: boolean) => (g: G, p: Part<CpuSpecs>) => {
  const ink = ultra ? '#26282b' : '#4a4d52';
  const x = 8.9;
  const y = ultra ? 0.6 : 0;
  // The small square mark.
  g.strokeStyle = ink;
  g.lineWidth = 0.22;
  g.strokeRect(x, 8.1 + y, 1.6, 1.7);
  g.strokeRect(x + 1.6, 9.8 + y, 0.6, 0.55);
  const say = (s: string, at: number, colour = ink) => text(g, s, x, at, 1.86, colour, { w: 600, font: MONO, max: s.length * 1.12 });
  if (ultra) {
    // "Core Ultra 9 285K"
    const [, line = '', model = ''] = /^Core (Ultra \d) (.+)$/.exec(p.name) ?? [];
    say(`INTEL CORE ${line.toUpperCase()}`, 14.2, '#141517');
    say(model.toUpperCase(), 17.4);
  } else {
    // "Core i9-14900K"
    const model = p.name.replace(/^Core /, '');
    text(g, 'INTEL', x, 13.6, 1.86, ink, { w: 500, font: MONO, max: 5.2 });
    text(g, 'R', x + 6.5, 13.4, 1.4, ink, { w: 500, font: MONO, align: 'center' });
    g.beginPath();
    g.arc(x + 6.5, 12.9, 1.05, 0, Math.PI * 2);
    g.stroke();
    text(g, `CORE™ ${model.slice(0, 2)}`, x + 8.6, 13.6, 1.86, ink, { w: 500, font: MONO, max: 9 });
    say(model, 16.7);
  }
  // The lot codes, as on every other label here, are X's and 0's.
  say('SX000', 19.8 + y);
  say('X000X000', 22.9 + y);
  g.beginPath();
  g.arc(x + 11.4, 22.2 + y, 1.15, 0, Math.PI * 2);
  g.stroke();
  text(g, 'e4', x + 11.4, 22.7 + y, 1.3, ink, { w: 500, font: MONO, align: 'center' });
  g.save();
  g.beginPath();
  g.rect(x, 24.7 + y * 1.4, ultra ? 7.4 : 6.6, ultra ? 2.4 : 1.7);
  g.clip();
  squareCode(g, x, 24.7 + y * 1.4, 7.4, 30, false, ink);
  g.restore();
  const [tx, ty] = ultra ? [9.1, 37.2] : [5.5, 36];
  g.lineWidth = 0.12;
  for (const k of [1, 0.55]) {
    const [a, b] = [tx + (1 - k) * 0.6, ty + (1 - k) * 2.2];
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(a, b + 3 * k);
    g.lineTo(a + 3 * k, b + 3 * k);
    g.closePath();
    g.stroke();
  }
};

// ---------- bodies ----------

/** AM5's lid: eight feet, two bays in each side with a tab between them. `e` is how near the edge the feet come. */
function octopus(e: number, r: number): Corner[] {
  const f = 40 - e;
  return [
    [e, e, r], [7.7, e, 0.7], [7.7, 5.3, 0.8], [18, 5.3, 0.8], [18, e, 0.6], [21.8, e, 0.6], [21.8, 5.3, 0.8], [32.2, 5.3, 0.8], [32.2, e, 0.7], [f, e, r],
    [f, 7.8, 0.7], [35, 7.8, 0.8], [35, 16, 0.8], [f, 16, 0.6], [f, 24.2, 0.6], [35, 24.2, 0.8], [35, 32.2, 0.8], [f, 32.2, 0.7], [f, f, r],
    [32.2, f, 0.7], [32.2, 34.8, 0.8], [21.8, 34.8, 0.8], [21.8, f, 0.6], [18, f, 0.6], [18, 34.8, 0.8], [7.7, 34.8, 0.8], [7.7, f, 0.7], [e, f, r],
    [e, 32.2, 0.7], [5, 32.2, 0.8], [5, 24.2, 0.8], [e, 24.2, 0.6], [e, 16, 0.6], [5, 16, 0.8], [5, 7.8, 0.8], [e, 7.8, 0.7],
  ];
}

const grid = (x: number, y: number, nx: number, ny: number, dx: number, dy: number, w: number, h: number): Rect[] =>
  Array.from({ length: nx * ny }, (_, i) => [x + (i % nx) * dx, y + Math.floor(i / nx) * dy, w, h]);
const round = (x0: number, y0: number, x1: number, y1: number, r: number): Corner[] => [[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]];

interface Body {
  size: [number, number];
  board: string;
  /** Half-round bites out of the top and bottom edge: x across, radius. */
  bites: [top: [number, number][], bottom: [number, number][]];
  steel: string;
  /** The lid's steps from the board up: outline, where it starts and ends above the board's face. */
  lid: [Corner[], number, number][];
  /** Small parts on the board. */
  caps: Rect[];
  /** Clear glue over them. */
  glue?: Rect[];
  print: (g: G, p: Part<CpuSpecs>) => void;
  /** Intel: the part of the underside without contacts: x0, y0, x1, y1. */
  bare?: [number, number, number, number];
}

const LID = 3.2;
const BODIES: Record<string, Body> = {
  AM5: {
    size: [40, 40],
    board: '#04303f',
    bites: [[[17, 1.25]], [[17, 1.25]]],
    steel: '#9c9892',
    lid: [[octopus(1, 5), 0, 1.9], [octopus(2.7, 3), 1.4, LID]],
    caps: [
      ...grid(2.9, 10, 3, 4, 0.75, 1.15, 0.42, 0.8), ...grid(35.4, 10, 3, 4, 0.75, 1.15, 0.42, 0.8),
      ...grid(2.6, 26, 2, 4, 1.25, 1.15, 0.9, 0.6), ...grid(35.4, 26, 2, 4, 1.25, 1.15, 0.9, 0.6),
      ...grid(9.8, 35.3, 6, 2, 1.15, 1.4, 0.7, 0.85), ...grid(23.7, 35.3, 6, 2, 1.15, 1.4, 0.7, 0.85),
    ],
    glue: [[2.4, 9.3, 2.8, 5.4], [34.8, 9.3, 2.8, 5.4], [1.9, 25.2, 3.4, 5.2], [34.7, 25.2, 3.4, 5.2], [9.2, 34.6, 7.6, 3.4], [23.1, 34.6, 7.6, 3.4]],
    print: am5Print,
  },
  AM4: {
    size: [40, 40],
    board: '#0a3328',
    bites: [[], []],
    steel: '#a19e9b',
    lid: [[round(0.7, 1, 39, 39, 3.6), 0, LID]],
    caps: [],
    print: am4Print,
  },
  LGA1700: {
    size: [37.5, 45],
    board: '#04303c',
    bites: [[[12.8, 0.8], [30, 0.8]], [[13.4, 0.8], [30.9, 0.8]]],
    steel: '#9d9890',
    lid: [
      [[[2.7, 1.6, 2.6], [33.9, 1.6, 2.2], [33.9, 13.4, 1.4], [37.3, 15.4, 2.8], [37.3, 28.6, 2.8], [33.9, 30.6, 1.4], [33.9, 42.5, 2.6], [2.7, 42.5, 2.6], [2.7, 30.6, 1.4], [0.1, 28.6, 2.4], [0.1, 15.4, 2.4], [2.7, 13.4, 1.4]], 0, 1.4],
      [round(3.6, 2, 32.9, 41.6, 2.2), 1.2, LID],
    ],
    caps: [...grid(1.2, 31.6, 1, 4, 1, 1.65, 1.1, 0.6), ...grid(24, 43, 4, 1, 1.9, 1, 1.1, 0.6)],
    print: intelPrint(false),
    bare: [11, 9.6, 25.2, 34.6],
  },
  LGA1851: {
    size: [37.5, 45],
    board: '#043044',
    bites: [[[33.6, 0.8]], [[4.9, 0.8], [33.6, 0.8]]],
    steel: '#9b9a97',
    lid: [
      [[[2.6, 1, 2.2], [32, 1, 0.8], [34.3, 3.2, 0.8], [34.3, 13, 1.4], [37.4, 15.2, 2.8], [37.4, 28.4, 2.8], [34.3, 30.6, 1.4], [34.3, 43.4, 1.8], [6, 43.4, 0.8], [3, 40.5, 0.8], [3, 30.6, 1.4], [0.1, 28.4, 2.6], [0.1, 15.2, 2.6], [2.6, 13, 1.4]], 0, 1.4],
      [round(5.2, 1.8, 31.8, 42, 2.4), 1.2, LID],
    ],
    caps: [[1, 8.3, 1.2, 0.6], [1, 10, 1.2, 0.6], [1.2, 31.2, 1.2, 0.6], [1.2, 32.2, 1.2, 0.6], ...grid(1.2, 36.6, 1, 5, 1, 1, 1.2, 0.6), [35, 39.6, 1.1, 0.6], [35, 40.5, 1.1, 0.6]],
    print: intelPrint(true),
    bare: [11, 9.6, 25.2, 34.6],
  },
};

/** AM5: 1,718 pads in 44 staggered rows of 40 and 39, with a thin gap across the middle and room for the corners and notches. */
function am5Pads(): Rect[] {
  const out: Rect[] = [];
  for (let row = 0; row < 22; row++)
    for (let i = 0; i < 40 - (row % 2); i++) {
      // Rows are counted from the top and bottom edge inwards, which mirror each other.
      if (row === 0 && (i < 2 || i > 37 || (i > 20 && i < 25))) continue;
      if (row === 1 && (i < 1 || i > 37)) continue;
      const x = 20 + (i - 19.5 + (row % 2) / 2) * 0.947;
      for (const side of [-1, 1]) out.push([x - 0.32, 20 + side * (0.585 + (21 - row) * 0.814) - 0.34, 0.64, 0.68]);
    }
  return out;
}

/** AM4: 1,331 pins on a 1 mm grid of 39 by 39, less the middle, the corners and four pairs that key it to the socket. */
function am4Pins(): [number, number][] {
  const keys = ['9,15', '9,16', '9,22', '9,23', '29,14', '29,15', '29,22', '29,23'];
  const out: [number, number][] = [];
  for (let i = 0; i < 39; i++)
    for (let j = 0; j < 39; j++) {
      if (i > 12 && i < 26 && j > 12 && j < 26) continue;
      if (Math.min(i, 38 - i) + Math.min(j, 38 - j) < 2 || (i === 37 && j === 37)) continue;
      if (!keys.includes(`${i},${j}`)) out.push([i + 1, j + 1]);
    }
  return out;
}

/** Intel: an even grid round the bare middle. */
function intelPads({ size: [w, h], bare: [x0, y0, x1, y1] = [0, 0, 0, 0], bites }: Body): Rect[] {
  const pitch = 0.94;
  const nx = Math.floor((w - 1) / pitch);
  const ny = Math.floor((h - 1) / pitch);
  return grid(w / 2 - ((nx - 1) / 2) * pitch, h / 2 - ((ny - 1) / 2) * pitch, nx, ny, pitch, pitch, 0.62, 0.62)
    .filter(([x, y], n) => {
      const [i, j] = [n % nx, Math.floor(n / nx)];
      if (x > x0 && x < x1 && y > y0 && y < y1) return false;
      if (Math.min(i, nx - 1 - i) + Math.min(j, ny - 1 - j) < 2) return false;
      return !bites.some((list, end) => list.some(([bx, r]) => Math.hypot(w - x - bx, y - end * h) < r + 0.5));
    })
    .map(([x, y, pw, ph]) => [x - 0.31, y - 0.31, pw, ph]);
}

/** Pads or pins underneath the AMD sockets, for the test. */
export const amdContacts = () => ({ AM5: am5Pads().length, AM4: am4Pins().length });

/** Sockets with a body of their own; any other would borrow the nearest one. */
export const CPU_SOCKETS = Object.keys(BODIES);

export function drawCpu(k: Kit, part: Part<CpuSpecs>) {
  const { sk } = part.specs;
  const intel = /^LGA/.test(sk);
  const b = BODIES[sk] ?? BODIES[intel ? 'LGA1700' : 'AM5']!;
  const [w, h] = b.size;
  const at = (x: number, y: number): [number, number] => [x - w / 2, h / 2 - y];
  const shape = (pts: Corner[]) => {
    const s = new THREE.Shape();
    outline({ moveTo: (x, y) => s.moveTo(...at(x, y)), lineTo: (x, y) => s.lineTo(...at(x, y)), quadraticCurveTo: (c, d, x, y) => s.quadraticCurveTo(...at(c, d), ...at(x, y)) }, pts);
    s.closePath();
    return s;
  };
  /** Many small boxes in one go. */
  const many = (list: Rect[], z: number, d: number, m: THREE.Material, geo: THREE.BufferGeometry = new THREE.BoxGeometry(1, 1, 1)) => {
    const first = k.add(geo, m);
    k.group.remove(first);
    const all = new THREE.InstancedMesh(geo, m, list.length);
    const to = new THREE.Matrix4();
    list.forEach(([x, y, bw, bh], i) => {
      const [cx, cy] = at(x + bw / 2, y + bh / 2);
      all.setMatrixAt(i, to.makeScale(bw, bh, d).setPosition(cx, cy, z + d / 2));
    });
    all.receiveShadow = true;
    k.group.add(all);
    k.trash.push(all);
  };

  const FACE = 1.2;
  const board = k.mat({ color: b.board, roughness: 0.7 });
  k.slab(
    shape([[0, 0, 0.5], ...b.bites[0].flatMap(([x, r]) => arc(x, 0, r, 180, 0)), [w, 0, 0.5], [w, h, 0.5], ...[...b.bites[1]].reverse().flatMap(([x, r]) => arc(x, h, r, 0, -180)), [0, h, 0.5]]),
    FACE,
    board,
  );
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });
  // The gold corner that lines up with the socket.
  if (sk === 'AM5') k.slab(shape([[0.4, 0.4], [2.5, 0.4], [0.4, 2.5]]), 0.05, gold, FACE);
  else k.slab(shape(intel ? [[0.4, h - 0.4], [0.4, h - 1.4], [1.4, h - 0.4]] : [[0.4, h - 0.4], [0.4, h - 1.1], [1.1, h - 0.4]]), 0.05, gold, FACE);

  if (intel) {
    // Bare test points: one near each corner, and fine fields of them along the edges.
    const fields: Rect[] = sk === 'LGA1700' ? [...grid(22, 0.45, 18, 3, 0.4, 0.4, 0.2, 0.2), ...grid(0.7, 9.8, 6, 9, 0.4, 0.45, 0.22, 0.22), ...grid(21.6, 43.7, 12, 2, 0.4, 0.4, 0.2, 0.2), ...grid(36.3, 31.4, 2, 11, 0.4, 0.45, 0.2, 0.2)] : grid(35.9, 31.8, 2, 6, 0.4, 0.45, 0.2, 0.2);
    many([[0.7, 0.7, 0.4, 0.4], [w - 1.1, 0.7, 0.4, 0.4], [w - 1.1, h - 1.1, 0.4, 0.4], ...fields], FACE, 0.03, k.mat({ color: '#b9b7a8', metalness: 0.6, roughness: 0.4 }));
  }

  const steel = k.mat({ color: b.steel, metalness: 0.8, roughness: 0.4 });
  for (const [pts, z0, z1] of b.lid) k.slab(shape(pts), z1 - z0, steel, FACE + z0, 0.3);
  if (b.caps.length) {
    many(b.caps, FACE, 0.45, k.mat({ color: '#b9b4a8', metalness: 0.5, roughness: 0.4 }));
    // The brown middle between the two silver ends.
    many(b.caps.map(([x, y, cw, ch]): Rect => (cw > ch ? [x + cw * 0.27, y, cw * 0.46, ch] : [x, y + ch * 0.27, cw, ch * 0.46])), FACE, 0.47, k.mat({ color: '#7d6646', roughness: 0.6 }));
    if (b.glue) many(b.glue, FACE, 0.62, k.mat({ color: '#a9d3e6', transparent: true, opacity: 0.3, roughness: 0.15 }));
  }
  k.print(w, h, (g) => b.print(g, part), 0, 0, FACE + LID + 0.03, { transparent: true, metalness: 0, roughness: 0.85 }, 1536);

  // Underneath, measured as seen from below, so left and right swap here.
  const under = (list: Rect[]) => list.map(([x, y, cw, ch]): Rect => [w - x - cw, y, cw, ch]);
  const pads = k.mat({ color: '#dcbd7c', metalness: 0.55, roughness: 0.45 });
  if (sk === 'AM4') {
    const pins = under(am4Pins().map(([x, y]) => [x - 0.22, y - 0.22, 0.44, 0.44]));
    const pin = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    pin.rotateX(Math.PI / 2);
    many(pins, -3, 3, pads, pin);
    // The round foot each pin is soldered to.
    const foot = new THREE.CircleGeometry(0.5, 12);
    foot.rotateY(Math.PI);
    many(pins.map(([x, y]): Rect => [x - 0.2, y - 0.2, 0.84, 0.84]), -0.05, 0.02, pads, foot);
  } else many(under(intel ? intelPads(b) : am5Pads()), -0.05, 0.06, pads);
  // AMD's gold corner is on this side too.
  if (!intel) {
    const y = sk === 'AM4' ? h : 0;
    const d = sk === 'AM4' ? -1 : 1;
    k.slab(shape([[0.4, y + 0.4 * d], [2.3, y + 0.4 * d], [0.4, y + 2.3 * d]]), 0.05, gold, -0.05);
  }
  if (intel) {
    const cap = k.mat({ color: '#a89a80', roughness: 0.5 });
    // Three tall ones abreast down the middle, in pairs of rows, with fine columns on both sides.
    many(under([10.1, 14.7, 16.4, 19.8, 21.5, 24.9, 26.6, 30.1].flatMap((y) => grid(17.6, y, 3, 1, 0.95, 1, 0.75, 1.2))), -0.65, 0.65, cap);
    many(
      under([
        ...grid(12.9, 10.2, 1, 3, 1, 0.95, 1.1, 0.65), ...grid(14.4, 10.2, 3, 3, 0.95, 0.75, 0.6, 0.42), ...grid(21, 10.2, 3, 3, 0.95, 0.75, 0.6, 0.42),
        ...grid(15.2, 13.1, 2, 8, 0.95, 0.72, 0.6, 0.42), ...grid(21, 13.1, 2, 8, 0.95, 0.72, 0.6, 0.42),
        ...grid(12.2, 19.2, 1, 19, 1, 0.72, 0.6, 0.42), ...grid(14.2, 19.2, 3, 13, 0.95, 0.75, 0.6, 0.42), ...grid(21, 19.2, 3, 10, 0.95, 0.75, 0.6, 0.42),
        ...grid(23.2, 27.6, 1, 8, 1, 0.75, 0.6, 0.42), ...grid(14.8, 31.6, 3, 1, 0.95, 1, 0.6, 0.42), ...grid(16.4, 32.5, 3, 1, 1.4, 1, 0.42, 0.7),
      ]),
      -0.4, 0.4, cap,
    );
  }
}
