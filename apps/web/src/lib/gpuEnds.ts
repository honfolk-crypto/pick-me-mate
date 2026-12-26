/**
 * The far end of each graphics card line, the side that faces the front glass in many cases: what is moulded, cut or
 * printed there. Read off reviewers' end-on photos (docs/GPU_LOOKS.md). Places are [across from the slot edge (0) to the
 * top edge (1), through the card from the fans (0) to the backplate (1)]. A line without an entry has a plain smooth end.
 */
import { dragonFoil, dragonShield, gigabyteG, type Draw } from './gpuBadges';
import type { GpuLookId } from './gpuLookList';
import type { TextOpts } from './gpuBacks';
import type { Paint } from './gpuShrouds';

type Spot = [u: number, v: number];

export interface GpuEnd {
  /** The shroud stops this far down and the heatsink's end plate and pipe ends show below it. */
  cover?: number;
  /** What shows there instead of the usual end plate and row of five pipe ends. */
  sink?: {
    /** Flat metal pieces standing in the opening. */
    plates?: (Paint & { p: Spot[] })[];
    /** Pipe ends, with their radius in mm. */
    pipes: [u: number, v: number, r?: number][];
    /** Bare copper pipes with drawn-out tips, not nickel ones. */
    copper?: 1;
  };
  /** The backplate's sheet bends over the end with this radius (mm) and comes down it. */
  wrap?: number;
  /** Raised or dark flat pieces, `up` mm proud (0.35 when left out). */
  pieces?: (Paint & { p: Spot[]; up?: number })[];
  /** Seams and grooves. */
  lines?: { p: Spot[]; w?: number; col?: string }[];
  /** Threaded holes for a support bracket. */
  holes?: Spot[];
  /** Round-headed screws. */
  screws?: Spot[];
  /** Words or a mark, the right way up with the backplate on top as in a tower case. */
  prints?: (TextOpts & { s?: string; d?: Draw; at: Spot; w: number; tall: number; ink: string })[];
}

const DARK = '#111214';
const range = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
/** The three holes most makers leave by the backplate, starting at the slot edge. */
const three = (v: number, a = 0.06, step = 0.24): Spot[] => [[a, v], [a + step, v], [a + 2 * step, v]];
const ribs = (n: number, v0: number, v1: number, u0 = 0.02, u1 = 0.98) => range(n, (i) => ({ p: [[u0, v0 + ((v1 - v0) * i) / (n - 1)], [u1, v0 + ((v1 - v0) * i) / (n - 1)]] as Spot[], w: 0.9, col: '#15161a' }));

const PULSE: GpuEnd = {
  lines: [
    { p: [[0.01, 0.33], [0.99, 0.33]] },
    { p: [[0.25, 0.78], [0.45, 0.34]], w: 0.8 },
    { p: [[0.01, 0.9], [0.17, 0.9], [0.24, 0.81], [0.72, 0.81], [0.83, 0.91], [0.99, 0.91]] },
    { p: [[0.07, 0.5], [0.07, 0.72]] },
    { p: [[0.93, 0.5], [0.93, 0.72]] },
  ],
  holes: three(0.9, 0.29, 0.21),
};
const ZOTAC: GpuEnd = {
  pieces: range(17, (i) => ({ col: '#0c0d0f', up: 0.15, p: ((u, d): Spot[] => [[u, 0.2 + d], [u + 0.028, 0.2 + d], [u + 0.028, 0.82], [u, 0.82]])(0.08 + i * 0.051, Math.max(0, Math.abs(i - 8) - 5) * 0.05) })),
  holes: [[0.31, 0.7], [0.69, 0.7]],
};
const OPEN: GpuEnd = { cover: 0.52 };
const MSI_WORD: NonNullable<GpuEnd['prints']>[number] = { s: 'msi', at: [0.5, 0.66], w: 0.2, tall: 0.2, ink: '#08090a', style: 'italic 900', stretch: 1.3 };
const VENTUS_HOLES = three(0.88);

/** The metal of the back bends round the end and meets the front's half in a seam, two screws just above it (HWCooling's RX 7800 XT). */
const NITRO_7: GpuEnd = { wrap: 9, lines: [{ p: [[0, 0.51], [1, 0.51]], w: 0.7, col: '#2a2b2c' }], screws: [[0.2, 0.575], [0.8, 0.575]] };

export const ENDS: Partial<Record<GpuLookId, GpuEnd>> = {
  fe: { holes: [[0.32, 0.84], [0.7, 0.84]] },
  // Two long openings with a bar between them.
  'rog-astral': {
    pieces: [
      { col: '#060607', up: 0.12, p: [[0.1, 0.25], [0.92, 0.25], [0.88, 0.47], [0.07, 0.47]] },
      { col: '#060607', up: 0.12, p: [[0.07, 0.64], [0.88, 0.64], [0.94, 0.84], [0.1, 0.84]] },
      { col: '#3a3a39', up: 0.5, p: [[0.05, 0.49], [0.95, 0.49], [0.95, 0.62], [0.05, 0.62]] },
    ],
    holes: [[0.3, 0.555], [0.54, 0.555], [0.78, 0.555]],
  },
  'asus-tuf': {
    pieces: [
      { col: '#2a2a29', p: [[0.27, 0.02], [0.71, 0.02], [0.71, 0.41], [0.27, 0.41]] },
      { col: '#0d0d0e', up: 0.15, p: [[0.27, 0.44], [0.71, 0.44], [0.71, 0.65], [0.27, 0.65]] },
      ...range(8, (i) => ({ col: '#4b4a48', up: 0.4, p: [[0.28 + i * 0.05, 0.45], [0.303 + i * 0.05, 0.45], [0.363 + i * 0.05, 0.64], [0.34 + i * 0.05, 0.64]] as Spot[] })),
      { col: '#4b4a48', p: [[0.02, 0.71], [0.58, 0.71], [0.7, 0.97], [0.02, 0.97]] },
    ],
    lines: [{ p: [[0.73, 0.02], [0.73, 0.98]] }],
    holes: three(0.82, 0.07),
    prints: [{ s: 'TUF GAMING', at: [0.49, 0.22], w: 0.32, tall: 0.12, ink: '#3f3e3c', style: '700' }],
  },
  'asus-prime': { lines: ribs(9, 0.16, 0.92), holes: three(0.8) },
  'asus-dual': { lines: ribs(7, 0.4, 0.9) },
  'asus-dual-silver': { lines: [{ p: [[0.02, 0.55], [0.3, 0.55], [0.38, 0.68], [0.98, 0.68]] }] },
  'msi-gaming': {
    pieces: [
      { col: '#0b0c0e', fin: 'gloss', p: [[0.03, 0.04], [0.74, 0.03], [0.62, 0.24], [0.5, 0.27]] },
      { col: '#141518', p: [[0.01, 0.73], [0.55, 0.73], [0.68, 0.98], [0.01, 0.98]] },
    ],
    lines: [{ p: [[0.02, 0.05], [0.07, 0.7]] }, { p: [[0.56, 0.72], [0.76, 0.03]] }],
    holes: three(0.85, 0.06, 0.22),
    prints: [{ d: dragonShield, at: [0.81, 0.5], w: 0.24, tall: 0.62, ink: '#c9ccd2' }],
  },
  'msi-ventus': {
    pieces: [{ col: '#a9acb0', fin: 'coated', p: [[0, 0.02], [1, 0.02], [1, 0.62], [0.95, 0.7], [0.82, 0.46], [0.18, 0.46], [0.05, 0.7], [0, 0.62]] }],
    lines: [{ p: [[0.01, 0.78], [0.99, 0.78]] }],
    holes: VENTUS_HOLES,
    prints: [{ ...MSI_WORD, at: [0.5, 0.61] }],
  },
  'msi-shadow': { lines: [{ p: [[0.01, 0.78], [0.99, 0.78]] }], holes: VENTUS_HOLES, prints: [{ ...MSI_WORD, at: [0.5, 0.6] }] },
  'msi-suprim': {
    pieces: [
      { col: '#16171a', p: [[0.02, 0.62], [0.42, 0.48], [0.97, 0.2], [0.97, 0.84], [0.56, 0.84], [0.5, 0.78], [0.02, 0.78]] },
      { col: '#8f959c', fin: 'metal', up: 0.42, p: [[0.9, 0.38], [0.93, 0.32], [0.96, 0.38], [0.96, 0.66], [0.93, 0.72], [0.9, 0.66]] },
    ],
    holes: three(0.86, 0.05, 0.21),
  },
  'msi-vanguard': {
    pieces: [
      ...range(3, (i) => ({ col: '#050506', up: 0.15, p: [[0.04 + i * 0.09, 0.1], [0.095 + i * 0.09, 0.1], [0.08 + i * 0.09, 0.36], [0.045 + i * 0.09, 0.4]] as Spot[] })),
      { col: '#212226', fin: 'carbon', p: [[0.37, 0.24], [0.66, 0.05], [0.91, 0.19], [0.62, 0.31], [0.46, 0.36]] },
      { col: '#1a1b1d', fin: 'gloss', p: [[0.02, 0.55], [0.74, 0.29], [0.95, 0.37], [0.98, 0.5], [0.98, 0.84], [0.92, 0.95], [0.02, 0.95]] },
      { col: '#2f3034', fin: 'carbon', up: 0.45, p: [[0.65, 0.5], [0.72, 0.42], [0.9, 0.46], [0.95, 0.56], [0.95, 0.76], [0.88, 0.85], [0.72, 0.81], [0.65, 0.7]] },
    ],
    holes: three(0.84, 0.06, 0.21),
    prints: [{ d: dragonFoil, at: [0.8, 0.63], w: 0.26, tall: 0.34, ink: '#cfd2d6' }],
  },
  'sapphire-pulse': PULSE,
  'sapphire-pure': PULSE,
  'sapphire-pulse-7': { lines: [{ p: [[0.01, 0.4], [0.99, 0.4]] }] },
  'sapphire-nitro': { lines: [{ p: [[0.01, 0.31], [0.99, 0.31]] }, { p: [[0.01, 0.63], [0.99, 0.63]], w: 1.2 }, { p: [[0.03, 0.27], [0.97, 0.27], [0.97, 0.05]] }] },
  'sapphire-nitro-96': { lines: [{ p: [[0.01, 0.29], [0.99, 0.29]] }, { p: [[0.01, 0.84], [0.99, 0.84]] }, { p: [[0.03, 0.25], [0.97, 0.25], [0.97, 0.05]] }] },
  'gb-windforce': {
    pieces: [
      { col: '#4b4d51', fin: 'mesh', p: [[0.22, 0.65], [0.7, 0.65], [0.73, 0.73], [0.19, 0.73]] },
      ...range(4, (i) => ({ col: '#4b4d51', p: [[0.05 + i * 0.035, 0.73], [0.065 + i * 0.035, 0.73], [0.08 + i * 0.035, 0.66], [0.065 + i * 0.035, 0.66]] as Spot[] })),
      { col: '#18191b', p: [[0.02, 0.76], [0.7, 0.76], [0.83, 0.98], [0.02, 0.98]] },
    ],
    holes: three(0.88, 0.07, 0.25),
  },
  'gb-eagle': {
    pieces: [
      { col: '#4b5153', fin: 'mesh', up: 0.2, p: [[0.21, 0.58], [0.79, 0.58], [0.86, 0.69], [0.14, 0.69]] },
      { col: '#2c3032', p: [[0.14, 0.71], [0.86, 0.71], [0.86, 0.98], [0.14, 0.98]] },
    ],
    lines: range(4, (j) => range(11, (i) => ({ p: [[0.2 + i * 0.024 + (j % 2) * 0.012, 0.15 + j * 0.055], [0.207 + i * 0.024 + (j % 2) * 0.012, 0.15 + j * 0.055]] as Spot[], w: 1.1 }))).flat(),
  },
  'gb-gaming': {
    pieces: [
      { col: '#515e6b', p: [[0.02, 0.12], [0.8, 0.12], [0.7, 0.5], [0.02, 0.5]] },
      { col: '#515e6b', p: [[0.85, 0.12], [0.98, 0.12], [0.98, 0.94], [0.74, 0.55]] },
      { col: '#17181a', p: [[0.02, 0.54], [0.69, 0.54], [0.84, 0.97], [0.02, 0.97]] },
    ],
    holes: three(0.76, 0.1, 0.24),
    prints: [
      { s: 'GAME ON', at: [0.4, 0.3], w: 0.14, tall: 0.08, ink: '#d5d9de', style: '700' },
      { d: gigabyteG, at: [0.91, 0.38], w: 0.12, tall: 0.24, ink: '#e8eaec' },
    ],
  },
  'aorus-elite': {
    pieces: [{ col: '#2b2c30', p: [[0.02, 0.3], [0.98, 0.52], [0.98, 0.74], [0.02, 0.5]] }],
    lines: [{ p: [[0.99, 0.95], [0.06, 0.95]], w: 0.5, col: '#8d9096' }],
    holes: three(0.85, 0.07, 0.23),
    prints: [{ s: 'AORUS', at: [0.5, 0.52], w: 0.28, tall: 0.18, ink: '#0a0b0c', style: 'italic 900', stretch: 1.4 }],
  },
  'zotac-solid': { ...ZOTAC, lines: [{ p: [[0.503, 0.2], [0.503, 0.82]], w: 1.4, col: '#c8ad7d' }] },
  'zotac-twin': ZOTAC,
  'zotac-amp': { ...ZOTAC, lines: [{ p: [[0.503, 0.2], [0.503, 0.82]], w: 1.4, col: '#c09a72' }] },
  'sapphire-nitro-7': NITRO_7,
  'sapphire-nitro-79': NITRO_7,
  // Three small fans' shroud stops low; copper pipe ends stand out of the fins above it.
  'gb-low': {
    cover: 0.44,
    sink: { pipes: [[0.86, 0.5, 3], [0.36, 0.6, 3]], copper: 1 },
    pieces: [
      { col: '#1b1c1f', p: [[0.96, 0.22], [0.2, 0.22], [0.09, 0.4], [0.83, 0.4]], up: 0.2 },
      ...range(8, (i) => ({ col: '#2f3034', up: 0.4, p: ((v, s): Spot[] => [[0.945 - s, v], [0.2 - s, v], [0.2 - s, v + 0.011], [0.945 - s, v + 0.011]])(0.232 + i * 0.02, i * 0.0145) })),
    ],
  },
  // The shroud covers the fans' half. A steel strip with three screw holes stands between it and the backplate.
  'pny-slim': {
    cover: 0.5,
    sink: { plates: [{ col: '#b4b7bb', fin: 'metal', p: [[0.02, 0.66], [0.61, 0.66], [0.61, 0.8], [0.02, 0.8]] }], pipes: [[0.68, 0.62, 2.4], [0.8, 0.7, 2.4], [0.92, 0.62, 2.4]] },
    holes: [[0.08, 0.73], [0.3, 0.73], [0.52, 0.73]],
  },
  // Closed over the fans; above that a frame round the fins, with a bright bar close under the backplate.
  'asrock-taichi': {
    cover: 0.53,
    sink: { plates: [{ col: '#a9acb1', fin: 'metal', p: [[0.12, 0.71], [0.88, 0.71], [0.88, 0.85], [0.12, 0.85]] }], pipes: [0.2, 0.35, 0.5, 0.65, 0.8].map((u): [number, number, number] => [u, 0.6, 2.5]) },
    pieces: [
      { col: '#1b1c1f', up: 0.1, p: [[0, 0.5], [0.08, 0.5], [0.08, 0.98], [0, 0.98]] },
      { col: '#1b1c1f', up: 0.1, p: [[0.92, 0.5], [1, 0.5], [1, 0.98], [0.92, 0.98]] },
    ],
    lines: [{ p: [[0.02, 0.2], [0.3, 0.12], [0.7, 0.12], [0.98, 0.2]], w: 0.8 }],
  },
  pny: OPEN,
  'pny-argb': OPEN,
  'xfx-swift': OPEN,
  'xfx-quicksilver': OPEN,
  'xfx-mercury': OPEN,
  'asrock-steel-legend': { cover: 0.45, lines: ribs(5, 0.1, 0.34, 0.06, 0.94) },
  'asrock-challenger': {
    cover: 0.56,
    pieces: range(8, (i) => ({ col: '#0c0d0e', up: 0.15, p: [[0.19 + i * 0.095, 0.42], [0.225 + i * 0.095, 0.42], [0.295 + i * 0.095, 0.18], [0.26 + i * 0.095, 0.18]] as Spot[] })),
    lines: [...range(8, (i) => ({ p: [[0.232 + i * 0.095, 0.42], [0.302 + i * 0.095, 0.18]] as Spot[], w: 0.5, col: '#707378' })), ...range(6, (i) => ({ p: [[0.03 + i * 0.02, 0.42], [0.05 + i * 0.02, 0.2]] as Spot[], w: 0.6, col: '#5a5d62' }))],
  },
};
