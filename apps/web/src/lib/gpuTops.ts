/**
 * The long top edge of each graphics card line, the side that faces the glass once the card is fitted: how far the
 * shroud reaches down it, and the struts crossing the open part. Read off the makers' and reviewers' photos
 * (docs/GPU_LOOKS.md). The names printed there are in gpuBacks.ts.
 */
import type { GpuLookId } from './gpuLookList';
import type { Paint } from './gpuShrouds';

export interface GpuTop {
  /**
   * Where the shroud's lower edge runs, as [along the card from the bracket, share of the thickness covered from the
   * fan side]: 1 reaches the backplate.
   */
  low: [x: number, cover: number][];
  /** Struts from the shroud's edge to the backplate: where each starts and ends, and how wide it is in mm. */
  struts?: [from: number, to: number, wide: number][];
  /** The backplate folding over the edge, on the other side of the fins: [from, to, share of the thickness it covers]. */
  rail?: [from: number, to: number, cover: number][];
  /** The fold is painted like the shroud, not the backplate. */
  railDark?: 1;
  /** A lattice of triangles over the whole edge (Nitro+ RX 9000). */
  lattice?: 1;
  /** An arch in that lattice over the power plug: [from, to, share of the thickness it reaches in from the backplate]. */
  arch?: [from: number, to: number, deep: number];
  /** The backplate side reaching over the edge along its whole length, written like `low` but measured from the backplate. */
  under?: [x: number, cover: number][];
  /** One long light with round ends in a black surround, under clear plastic: [from, to, nearest and furthest edge as shares of the thickness from the fan side]. */
  bar?: [from: number, to: number, v0: number, v1: number];
  /** A black glass sign ending in an arrow, its outline lit (Taichi): written like `bar`. */
  sign?: [from: number, to: number, v0: number, v1: number];
  /** A name plate with cut corners and two screws, its name behind a lit mesh window (Steel Legend): written like `bar`. */
  frame?: [from: number, to: number, v0: number, v1: number];
  /** What fills that window when it isn't lit, where it isn't mesh. */
  window?: string;
  /** A raised block cut into ribs: [from, to, v0, v1, ribs]. */
  ribs?: [from: number, to: number, v0: number, v1: number, n: number];
  /** The two fan cards' own edge, where it differs. */
  two?: GpuTop;
  /** Or on one chip's card, by the chip's name. */
  chips?: Record<string, GpuTop>;
  /** Raised pieces of another colour: corners as [along the card, share of the thickness from the fan side], and how many mm they stand up. `long`: only on the three fan cards. */
  pieces?: (Paint & { p: [x: number, v: number][]; up?: number; long?: 1 })[];
  /** Screws standing on those pieces, by place along the card and share of the thickness. */
  screws?: [x: number, v: number][];
  /** The front rolls over into the top edge with this radius (mm). */
  roll?: number;
  /** Or is cut off at 45 degrees, this many mm from each side, with a light on the slope: corners as [along the card, share of the slope from the front]. */
  facet?: { size: number; lit: [x: number, s: number][] };
}

/** Closed at the ends, open to the fins between. */
const plain = (cover: number): GpuTop => ({ low: [[0, 1], [0.012, 1], [0.03, cover], [0.965, cover], [0.985, 1], [1, 1]] });
/** PNY's three fan cards: a hump towards the bracket with the name on a slanted glossy plate, outlined on the big ones. */
const pnyTop = (hump: number, far: number, pale: boolean, on = 0): GpuTop => {
  const [lo, hi] = [hump * 0.34, hump * 0.8];
  const outline: [number, number][] = [[0.198 + on, lo], [0.497 + on, lo], [0.417 + on, hi], [0.118 + on, hi]];
  const inside: [number, number][] = [[0.2 + on, lo + 0.02], [0.484 + on, lo + 0.02], [0.415 + on, hi - 0.02], [0.131 + on, hi - 0.02]];
  return {
    low: [[0, far], [0.035 + on, far], [0.1 + on, hump], [0.39 + on, hump], [0.47 + on, far], [1, far]],
    pieces: [...(pale ? [{ col: '#b9bcc1', long: 1 as const, up: 0.35, p: outline }] : []), { col: '#141517', fin: 'gloss', long: 1, up: 0.5, p: pale ? inside : outline }],
  };
};
const ZOTAC: GpuTop = { low: [[0, 1], [0.01, 1], [0.03, 0.5], [0.76, 0.5], [0.95, 1], [1, 1]] };
/** The Ventus cards' silver. */
const VENTUS = '#b9bbbe';
const STEPS: GpuTop = { low: [[0, 1], [0.012, 1], [0.03, 0.5], [0.3, 0.5], [0.325, 0.62], [0.42, 0.62], [0.44, 0.5], [0.7, 0.5], [0.73, 0.72], [0.96, 0.72], [0.98, 1], [1, 1]] };
/** Closed at the bracket and the far end, the light above a long open side. */
const NITRO_7: GpuTop = { low: [[0, 1], [0.022, 1], [0.03, 0.46], [0.95, 0.46], [0.958, 1], [1, 1]], bar: [0.035, 0.945, 0.12, 0.36], rail: [[0.06, 0.96, 0.09]] };

/** A grille with the fox's face at the far end and RADEON at the bracket end. */
const NITRO_9: GpuTop = {
  low: [[0, 1], [0.012, 1], [0.016, 0.3], [0.984, 0.3], [0.988, 1], [1, 1]],
  lattice: 1,
  pieces: [
    { col: '#8f8b80', fin: 'coated', up: 1.1, p: [[0.862, 0.56], [0.872, 0.46], [0.908, 0.34], [0.944, 0.46], [0.954, 0.56], [0.942, 0.74], [0.874, 0.74]] },
  ],
};

/** ASUS TUF: a window at each end, the far one closed up to `far`, and the raised name plate in the middle. */
const tufTop = (far: number, ...struts: [number, number, number][]): GpuTop => ({
  low: [[0, 1], [0.022, 1], [0.03, 0.5], [0.17, 0.5], [0.19, 0.88], [0.205, 0.88], [0.285, 0.45], [0.715, 0.45], [0.785, 1], [0.8, 1], [far < 0.6 ? 0.835 : 0.812, far], [0.945, far], [0.957, 1], [1, 1]],
  struts,
  rail: [[0.01, 0.215, 0.14], [0.68, 0.975, 0.14]],
  railDark: 1,
  pieces: [{ col: '#3b3a39', up: 0.8, p: [[0.292, 0], [0.708, 0], [0.708, 0.38], [0.292, 0.38]] }],
});

/** ASUS Prime: a bridge over the fins, and the far part folding over from the back with the maker's name on it. */
const prime = (fold: number, strut: number, wide: number): GpuTop => ({
  low: [[0, 1], [0.055, 1], [0.06, 0.62], [0.08, 0.46], [0.905, 0.46], [0.925, 0.6], [0.935, 1], [1, 1]],
  struts: [[strut, strut, wide]],
  rail: [[fold, 0.93, 0.27]],
  railDark: 1,
  roll: 9,
});

export const GPU_TOPS: Partial<Record<GpuLookId, GpuTop>> = {
  // Closed pods at both ends, each with a long opening, and a raised plate between them for the name.
  'asus-tuf': {
    ...tufTop(0.5, [0.437, 0.437, 9]),
    chips: { '5080': tufTop(0.5, [0.415, 0.415, 9], [0.5, 0.385, 9]), '5090': tufTop(0.5, [0.415, 0.415, 9], [0.5, 0.385, 9]), '9060 XT': tufTop(0.72, [0.49, 0.49, 10]) },
  },
  'asus-prime': {
    ...prime(0.64, 0.478, 15),
    chips: { '5060 Ti': prime(0.578, 0.454, 12), '5070 Ti': prime(0.709, 0.468, 14.5), '5080': prime(0.709, 0.468, 14.5), '9060 XT': prime(0.665, 0.453, 25), '9070': prime(0.71, 0.464, 15), '9070 XT': prime(0.71, 0.464, 15), '9070 EVO': prime(0.695, 0.476, 15) },
  },
  'asus-dual': { low: [[0, 1], [0.02, 1], [0.03, 0.5], [0.56, 0.5], [0.725, 0.97], [0.765, 0.97], [0.775, 0.5], [0.955, 0.5], [0.965, 1], [1, 1]] },
  'asus-dual-silver': {
    low: [[0, 1], [0.085, 1], [0.1, 0.45], [0.565, 0.45], [0.575, 1], [0.66, 1], [0.67, 0.45], [0.875, 0.45], [0.885, 1], [1, 1]],
    chips: { '5070': { low: [[0, 1], [0.07, 1], [0.08, 0.45], [0.525, 0.45], [0.535, 1], [0.61, 1], [0.62, 0.45], [0.905, 0.45], [0.915, 1], [1, 1]] } },
  },
  // The names sit on the backplate's fold, over a thin shroud that is silver at the corners and the middle fan.
  'msi-ventus': {
    low: [[0, 1], [0.012, 1], [0.025, 0.24], [0.975, 0.24], [0.988, 1], [1, 1]],
    rail: [[0.012, 0.425, 0.33], [0.53, 0.988, 0.33]],
    pieces: [
      { col: VENTUS, fin: 'metal', p: [[0.4, 0], [0.6, 0], [0.59, 0.24], [0.41, 0.24]] },
      { col: VENTUS, fin: 'metal', p: [[0.003, 0], [0.065, 0], [0.065, 0.2], [0.05, 0.34], [0.003, 0.34]] },
      { col: VENTUS, fin: 'metal', p: [[0.997, 0], [0.935, 0], [0.935, 0.2], [0.95, 0.34], [0.997, 0.34]] },
    ],
    two: {
      low: [[0, 1], [0.01, 0.6], [0.63, 0.6], [0.645, 0.54], [0.89, 0.54], [0.96, 0.8], [1, 0.84]],
      rail: [[0.004, 0.33, 0.32], [0.75, 0.997, 0.1]],
      pieces: [
        { col: VENTUS, fin: 'metal', p: [[0.003, 0], [0.11, 0], [0.11, 0.38], [0.05, 0.58], [0.003, 0.58]] },
        { col: VENTUS, fin: 'metal', p: [[0.64, 0], [0.997, 0], [0.997, 0.82], [0.96, 0.78], [0.895, 0.53], [0.65, 0.53], [0.655, 0.3], [0.64, 0.2]] },
      ],
    },
  },
  'msi-shadow': { ...plain(0.48), struts: [[0.36, 0.36, 10], [0.68, 0.68, 10]] },
  // A long window with square corners; the ribbed strip along its lower side is part of the shroud.
  'rog-astral': {
    low: [[0, 1], [0.02, 1], [0.032, 0.39], [0.962, 0.39], [0.974, 1], [1, 1]],
    rail: [[0.68, 0.98, 0.13]],
    railDark: 1,
    // The chrome strip that carries the Republic of Gamers name.
    pieces: [{ col: '#d2d2d0', fin: 'metal', up: 0.5, p: [[0.516, 0.27], [0.974, 0.27], [0.974, 0.17], [0.534, 0.17]] }],
  },
  'msi-gaming': {
    low: [[0, 1], [0.05, 1], [0.077, 0.42], [0.2, 0.36], [0.8, 0.36], [0.925, 0.42], [0.945, 0.97], [1, 1]],
    struts: [[0.41, 0.41, 14]],
    rail: [[0.6, 0.94, 0.27]],
    // The see-through plate from the front comes over the edge.
    pieces: [{ col: '#2b2826', fin: 'gloss', up: 0.9, p: [[0.232, 0], [0.817, 0], [0.812, 0.31], [0.232, 0.33]] }],
    two: {
      low: [[0, 1], [0.035, 1], [0.06, 0.42], [0.72, 0.38], [0.93, 0.38], [0.945, 0.97], [1, 1]],
      rail: [[0.525, 0.973, 0.24]],
      pieces: [{ col: '#2b2826', fin: 'gloss', up: 0.9, p: [[0.07, 0], [0.72, 0], [0.715, 0.35], [0.07, 0.36]] }],
    },
  },
  // One long opening in a slate frame; the silver blade from the front folds over the edge between two screws.
  'msi-suprim': {
    low: [[0, 1], [0.02, 1], [0.03, 0.36], [0.915, 0.36], [0.926, 1], [1, 1]],
    rail: [[0.005, 0.35, 0.17], [0.48, 0.99, 0.17]],
    railDark: 1,
    pieces: [{ col: '#a3a19c', fin: 'coated', up: 0.9, p: [[0.25, 0], [0.766, 0], [0.766, 0.25], [0.25, 0.25]] }],
    screws: [[0.264, 0.19], [0.752, 0.19]],
  },
  'msi-vanguard': {
    low: [[0, 1], [0.04, 1], [0.05, 0.36], [0.945, 0.36], [0.955, 1], [1, 1]],
    struts: [[0.427, 0.427, 8]],
    rail: [[0.005, 0.36, 0.2], [0.72, 0.985, 0.18]],
    // A name plate with a bright rim hangs over the fins, and a comb of notches runs along the front edge.
    pieces: [
      { col: '#9a9da2', fin: 'metal', up: 0.4, p: [[0.632, 0.25], [0.924, 0.25], [0.868, 0.65], [0.69, 0.65]] },
      { col: '#17181a', fin: 'gloss', up: 0.8, p: [[0.643, 0.28], [0.913, 0.28], [0.861, 0.62], [0.697, 0.62]] },
      ...Array.from({ length: 8 }, (_, i): Paint & { p: [number, number][]; up: number } => ({ col: '#050506', up: 0.1, p: [[0.55 + i * 0.044, 0.04], [0.572 + i * 0.044, 0.04], [0.566 + i * 0.044, 0.12], [0.55 + i * 0.044, 0.12]] })),
    ],
  },
  'sapphire-nitro': NITRO_9,
  'sapphire-nitro-96': { ...NITRO_9, arch: [0.35, 0.59, 0.5] },
  'sapphire-nitro-7': NITRO_7,
  // The black plate over its memory, a comb of short fins, shows between the light bar and the backplate.
  'sapphire-nitro-79': {
    ...NITRO_7,
    pieces: [
      { col: '#17181a', up: 0, p: [[0.09, 0.84], [0.47, 0.84], [0.5, 0.76], [0.6, 0.76], [0.6, 0.9], [0.09, 0.9]] },
      ...Array.from({ length: 20 }, (_, i) => ({ col: '#1d1e20', up: 0, p: [[0.092 + i * 0.019, 0.64], [0.102 + i * 0.019, 0.64], [0.102 + i * 0.019, 0.85], [0.092 + i * 0.019, 0.85]] as [number, number][] })),
    ],
  },
  'sapphire-pulse': {
    // The RX 9070's has no steel plate, only the post.
    chips: {
      '9070': {
        low: [[0, 1], [0.012, 1], [0.02, 0.33], [0.9, 0.33], [0.955, 0.93], [1, 0.95]],
        ribs: [0.36, 0.66, 0, 0.2, 8],
        pieces: [{ col: '#26272b', up: 0.4, p: [[0.4, 0.3], [0.47, 0.3], [0.47, 0.95], [0.4, 0.95]] }],
      },
    },
    low: [[0, 1], [0.012, 1], [0.02, 0.33], [0.9, 0.33], [0.955, 0.93], [1, 0.95]],
    ribs: [0.305, 0.615, 0, 0.14, 9],
    // The steel name plate, held by two screws, over a post that carries it from the backplate.
    pieces: [
      { col: '#1b1c1f', up: 0.4, long: 1, p: [[0.365, 0.4], [0.43, 0.4], [0.43, 0.95], [0.365, 0.95]] },
      { col: '#b4b5b8', fin: 'metal', up: 0.9, p: [[0.3, 0.16], [0.62, 0.16], [0.62, 0.36], [0.5, 0.36], [0.478, 0.48], [0.36, 0.48], [0.36, 0.36], [0.3, 0.36]] },
    ],
    screws: [[0.32, 0.26], [0.6, 0.26]],
  },
  'sapphire-pulse-7': plain(0.5),
  'sapphire-pure': {
    low: [[0, 1], [0.012, 1], [0.02, 0.33], [0.9, 0.33], [0.955, 0.93], [1, 0.95]],
    ribs: [0.305, 0.615, 0, 0.1, 9],
    pieces: [{ col: '#e6e7ea', up: 0.4, long: 1, p: [[0.365, 0.4], [0.43, 0.4], [0.43, 0.95], [0.365, 0.95]] }],
    frame: [0.3, 0.63, 0.1, 0.42],
    window: '#cfcbe0',
  },
  'gb-low': {
    // Open to both ends: the board stands over the fins on its own.
    low: [[0, 0.44], [1, 0.44]],
    pieces: [
      { col: '#1a1b1e', up: 0.25, p: [[0.03, 0.4], [0.406, 0.4], [0.985, 0.4], [0.985, 0.22], [0.96, 0.1], [0.085, 0.1]] },
      { col: '#b4b5b7', fin: 'coated', up: 0.6, p: [[0.046, 0.395], [0.406, 0.395], [0.461, 0.136], [0.0975, 0.136]] },
    ],
  },
  // A brushed silver name plate with slanted ends at the bracket end, thin seams, and open fins from end to end.
  'gb-windforce': {
    low: [[0, 1], [0.025, 1], [0.05, 0.5], [0.95, 0.5], [0.975, 1], [1, 1]],
    pieces: [
      { col: '#17181a', up: 0.35, p: [[0.045, 0.06], [0.365, 0.06], [0.42, 0.45], [0.045, 0.45]] },
      { col: '#a2a5a9', fin: 'coated', up: 0.7, p: [[0.052, 0.08], [0.36, 0.08], [0.405, 0.43], [0.085, 0.43], [0.052, 0.21]] },
      ...[0, 1, 2, 3].map((i): Paint & { p: [number, number][]; up: number } => ({ col: '#101113', up: 0.35, p: [[0.425 + i * 0.024, 0.15], [0.434 + i * 0.024, 0.15], [0.451 + i * 0.024, 0.34], [0.442 + i * 0.024, 0.34]] })),
    ],
  },
  // A silver name plate at the bracket end, five ticks before the name.
  'gb-eagle': {
    low: [[0, 1], [0.03, 1], [0.055, 0.48], [0.945, 0.48], [0.97, 1], [1, 1]],
    pieces: [
      { col: '#a7aaad', fin: 'coated', up: 0.5, p: [[0.05, 0.08], [0.34, 0.08], [0.43, 0.46], [0.05, 0.46]] },
      ...[0, 1, 2, 3, 4].map((i): Paint & { p: [number, number][]; up: number } => ({ col: '#17181a', up: 0.62, p: [[0.066 + i * 0.012, 0.18], [0.071 + i * 0.012, 0.18], [0.071 + i * 0.012, 0.34], [0.066 + i * 0.012, 0.34]] })),
    ],
  },
  'gb-gaming': {
    low: [[0, 1], [0.015, 1], [0.04, 0.6], [0.05, 0.38], [0.95, 0.38], [0.96, 0.6], [0.985, 1], [1, 1]],
    rail: [[0.02, 0.41, 0.12], [0.57, 0.98, 0.1]],
    railDark: 1,
    // Slanted corners, and the plate that slides along the edge with the maker's name in a panel of its own.
    pieces: [
      { col: '#465260', p: [[0.004, 0.03], [0.15, 0.02], [0.15, 0.1], [0.045, 0.78], [0.004, 0.82]] },
      { col: '#465260', p: [[0.996, 0.03], [0.855, 0.02], [0.855, 0.1], [0.955, 0.7], [0.996, 0.74]] },
      { col: '#3b3c40', fin: 'metal', up: 0.9, p: [[0.42, 0], [0.853, 0], [0.9, 0.37], [0.44, 0.37], [0.42, 0.25]] },
      { col: '#364252', up: 1.1, p: [[0.6, 0.1], [0.852, 0.1], [0.83, 0.27], [0.58, 0.27]] },
    ],
  },
  aorus: {
    low: [[0, 1], [0.025, 1], [0.045, 0.5], [0.955, 0.5], [0.975, 1], [1, 1]],
    // One long glossy panel with cut lower corners holds the names and the side screen.
    pieces: [{ col: '#0b0c0e', fin: 'gloss', up: 0.4, p: [[0.012, 0.28], [0.085, 0.07], [0.915, 0.07], [0.988, 0.28], [0.95, 0.48], [0.05, 0.48]] }],
  },
  'aorus-elite': { low: [[0, 1], [0.02, 1], [0.045, 0.44], [0.95, 0.44], [0.975, 1], [1, 1]], rail: [[0.02, 0.37, 0.12], [0.66, 0.975, 0.12]] },
  // A long slim window between two closed halves.
  'intel-le': { low: [[0, 1], [0.033, 1], [0.034, 0.52], [0.12, 0.33], [0.9, 0.33], [0.966, 0.52], [0.967, 1], [1, 1]], under: [[0, 0.48], [0.02, 0.48], [0.12, 0.38], [0.9, 0.38], [0.985, 0.48], [1, 0.48]] },
  'zotac-solid': ZOTAC,
  'zotac-twin': ZOTAC,
  'zotac-amp': ZOTAC,
  pny: {
    ...pnyTop(0.62, 0.43, false),
    chips: {
      '5070 Ti': pnyTop(0.53, 0.36, false),
      '5080': pnyTop(0.7, 0.44, true),
      '5090': pnyTop(0.62, 0.38, true),
      '5050': { low: [[0, 0.48], [0.92, 0.48], [0.945, 1], [1, 1]] },
      '5060 Ti': { low: [[0, 0.48], [0.92, 0.48], [0.945, 1], [1, 1]] },
      '5060': { low: [[0, 1], [0.08, 1], [0.09, 0.45], [0.895, 0.45], [0.905, 1], [1, 1]] },
    },
  },
  'pny-slim': { low: [[0, 0.7], [0.075, 0.7], [0.09, 0.4], [1, 0.4]] },
  'pny-argb': pnyTop(0.85, 0.42, true, 0.07),
  // Deep at both ends for the names, shallower between, with a glossy trim along the front that swells at the ends.
  'xfx-swift': {
    low: [[0, 1], [0.012, 1], [0.02, 0.5], [0.25, 0.5], [0.29, 0.4], [0.68, 0.4], [0.73, 0.52], [1, 0.52]],
    pieces: [{ col: '#1b1c1e', fin: 'gloss', up: 0.4, p: [[0.27, 0.02], [0.73, 0.02], [0.755, 0.1], [0.7, 0.25], [0.31, 0.25], [0.245, 0.1]] }],
  },
  // Long facets crossing from a wide end to a narrow middle.
  'xfx-quicksilver': {
    low: [[0, 1], [0.012, 1], [0.02, 0.5], [0.2, 0.5], [0.45, 0.36], [0.55, 0.36], [0.76, 0.5], [1, 0.5]],
    pieces: [
      { col: '#2d2e31', up: 0.4, p: [[0.2, 0.02], [0.5, 0.02], [0.62, 0.3], [0.48, 0.3]] },
      { col: '#1f2022', up: 0.55, p: [[0.5, 0.02], [0.79, 0.02], [0.6, 0.2], [0.55, 0.14]] },
    ],
  },
  // The light runs along a slope between the front and the edge, a line in the middle and wide at both ends.
  'xfx-mercury': { ...plain(0.42), facet: { size: 11, lit: [[0.012, 0.02], [0.235, 0.42], [0.765, 0.42], [0.988, 0.02], [0.988, 0.98], [0.9, 0.98], [0.755, 0.62], [0.245, 0.62], [0.1, 0.98], [0.012, 0.98]] } },
  'asrock-steel-legend': {
    low: [[0, 0.56], [0.05, 0.54], [0.056, 0.36], [0.905, 0.36], [0.925, 0.7], [1, 0.71]],
    under: [[0, 0.44], [0.045, 0.42], [0.09, 0.17], [0.478, 0.17], [0.49, 0.1], [0.5, 0], [0.665, 0], [0.73, 0.2], [0.97, 0.2], [0.98, 0.17], [1, 0.17]],
    frame: [0.11, 0.505, 0.08, 0.53],
    ribs: [0.615, 0.825, 0.08, 0.23, 8],
  },
  'asrock-taichi': { low: [[0, 1], [0.012, 1], [0.03, 0.45], [0.4, 0.45], [0.43, 0.36], [0.72, 0.36], [0.76, 0.52], [0.91, 0.52], [0.95, 0.8], [0.955, 1], [1, 1]], sign: [0.03, 0.41, 0.09, 0.4], rail: [[0.012, 0.52, 0.2], [0.68, 0.96, 0.08]], pieces: [{ col: '#7b7d83', fin: 'metal', up: 0.4, p: [[0.68, 0], [0.9, 0], [0.915, 0.035], [0.672, 0.05]] }, { col: '#55575d', fin: 'metal', up: 0.4, p: [[0.905, 0.52], [0.93, 0.52], [0.952, 0.8], [0.944, 0.8]] }] },
  // A thick block at the bracket end with the light along its front edge, stepping down to a thinner side.
  'asrock-challenger': {
    low: [[0, 1], [0.02, 0.62], [0.4, 0.62], [0.41, 0.42], [0.925, 0.42], [0.95, 0.86], [1, 0.86]],
    pieces: [
      { col: '#0d0d0e', up: 0.5, p: [[0.056, 0.24], [0.068, 0.17], [0.366, 0.17], [0.378, 0.24], [0.378, 0.5], [0.366, 0.56], [0.068, 0.56], [0.056, 0.5]] },
      { col: '#242528', up: 0.8, p: [[0.063, 0.25], [0.072, 0.2], [0.362, 0.2], [0.371, 0.25], [0.371, 0.49], [0.362, 0.53], [0.072, 0.53], [0.063, 0.49]] },
      { col: '#0b0b0c', fin: 'gloss', up: 1.05, p: [[0.078, 0.44], [0.1, 0.27], [0.118, 0.27], [0.096, 0.44]] },
      { col: '#0b0b0c', fin: 'gloss', up: 1.05, p: [[0.318, 0.44], [0.34, 0.27], [0.358, 0.27], [0.336, 0.44]] },
    ],
  },
};

/** How much of the thickness is covered at this place along the card. */
export function coverAt(t: GpuTop, x: number): number {
  const i = t.low.findIndex(([a]) => a >= x);
  if (i <= 0) return t.low[i < 0 ? t.low.length - 1 : 0]![1];
  const [[a, p], [b, q]] = [t.low[i - 1]!, t.low[i]!];
  return p + ((q - p) * (x - a)) / (b - a || 1);
}
