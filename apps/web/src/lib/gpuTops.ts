/**
 * The long top edge of each graphics card line, the side that faces the glass once the card is fitted: how far the
 * shroud reaches down it, and the struts crossing the open part. Read off the makers' and reviewers' photos
 * (docs/GPU_LOOKS.md). The names printed there are in gpuBacks.ts.
 */
import type { GpuLookId } from './gpuLookList';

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
  /** The backplate side reaching over the edge along its whole length, written like `low` but measured from the backplate. */
  under?: [x: number, cover: number][];
  /** One long light with round ends in a black surround, under clear plastic: [from, to, nearest and furthest edge as shares of the thickness from the fan side]. */
  bar?: [from: number, to: number, v0: number, v1: number];
  /** The front rolls over into the top edge with this radius (mm). */
  roll?: number;
}

/** Closed at the ends, open to the fins between. */
const plain = (cover: number): GpuTop => ({ low: [[0, 1], [0.012, 1], [0.03, cover], [0.965, cover], [0.985, 1], [1, 1]] });
const ZOTAC: GpuTop = { low: [[0, 1], [0.01, 1], [0.03, 0.5], [0.76, 0.5], [0.95, 1], [1, 1]] };
const STEPS: GpuTop = { low: [[0, 1], [0.012, 1], [0.03, 0.5], [0.3, 0.5], [0.325, 0.62], [0.42, 0.62], [0.44, 0.5], [0.7, 0.5], [0.73, 0.72], [0.96, 0.72], [0.98, 1], [1, 1]] };
/** Closed at the bracket and the far end, the light above a long open side. */
const NITRO_7: GpuTop = { low: [[0, 1], [0.022, 1], [0.03, 0.46], [0.95, 0.46], [0.958, 1], [1, 1]], bar: [0.035, 0.945, 0.12, 0.36], rail: [[0.06, 0.96, 0.09]] };

export const GPU_TOPS: Partial<Record<GpuLookId, GpuTop>> = {
  'asus-tuf': {
    low: [[0, 1], [0.02, 1], [0.04, 0.5], [0.8, 0.5], [0.815, 1], [0.845, 1], [0.86, 0.8], [0.95, 0.8], [0.965, 1], [1, 1]],
    struts: [[0.17, 0.09, 6], [0.29, 0.37, 7], [0.565, 0.565, 9], [0.72, 0.69, 6]],
  },
  'asus-prime': {
    low: [[0, 1], [0.03, 1], [0.08, 0.55], [0.4, 0.55], [0.42, 1], [0.475, 1], [0.495, 0.55], [0.71, 0.55], [0.725, 1], [0.86, 1], [0.875, 0.8], [1, 0.8]],
    roll: 9,
  },
  'asus-dual': plain(0.52),
  'asus-dual-silver': { low: [[0, 1], [0.012, 1], [0.03, 0.52], [0.4, 0.52], [0.425, 0.6], [0.445, 0.6], [0.47, 0.52], [0.86, 0.52], [0.9, 0.85], [1, 1]] },
  'msi-ventus': { ...plain(0.45), struts: [[0.5, 0.5, 12]] },
  'msi-shadow': { ...plain(0.48), struts: [[0.36, 0.36, 10], [0.68, 0.68, 10]] },
  // A long window with square corners; the ribbed strip along its lower side is part of the shroud.
  'rog-astral': { low: [[0, 1], [0.02, 1], [0.032, 0.36], [0.962, 0.36], [0.974, 1], [1, 1]] },
  'msi-gaming': { low: [[0, 1], [0.02, 1], [0.065, 0.4], [0.21, 0.4], [0.225, 0.34], [0.8, 0.34], [0.815, 0.4], [0.915, 0.4], [0.955, 1], [1, 1]], struts: [[0.395, 0.395, 13]], rail: [[0.6, 0.935, 0.32]] },
  'msi-suprim': { low: [[0, 1], [0.03, 1], [0.042, 0.36], [0.765, 0.36], [0.777, 1], [1, 1]], rail: [[0.5, 0.77, 0.24]], railDark: 1 },
  'msi-vanguard': { low: [[0, 1], [0.03, 1], [0.045, 0.36], [0.95, 0.36], [0.965, 1], [1, 1]], struts: [[0.56, 0.56, 10]], rail: [[0.04, 0.33, 0.22]] },
  'sapphire-nitro': { low: [[0, 1], [0.012, 1], [0.016, 0.3], [0.984, 0.3], [0.988, 1], [1, 1]], lattice: 1 },
  'sapphire-nitro-7': NITRO_7,
  'sapphire-nitro-79': NITRO_7,
  'sapphire-pulse': STEPS,
  'sapphire-pulse-7': plain(0.5),
  'sapphire-pure': STEPS,
  'gb-windforce': { ...plain(0.48), struts: [[0.34, 0.34, 14], [0.68, 0.68, 14]] },
  'gb-eagle': { ...plain(0.48), struts: [[0.34, 0.34, 14], [0.68, 0.68, 14]] },
  'gb-gaming': { low: [[0, 1], [0.012, 1], [0.03, 0.48], [0.62, 0.48], [0.66, 0.85], [0.95, 0.85], [1, 1]], struts: [[0.32, 0.36, 10]] },
  aorus: { low: [[0, 1], [0.025, 1], [0.055, 0.5], [0.945, 0.5], [0.975, 1], [1, 1]] },
  'aorus-elite': { low: [[0, 1], [0.02, 1], [0.045, 0.44], [0.95, 0.44], [0.975, 1], [1, 1]], rail: [[0.02, 0.37, 0.12], [0.66, 0.975, 0.12]] },
  // A long slim window between two closed halves.
  'intel-le': { low: [[0, 1], [0.033, 1], [0.034, 0.52], [0.12, 0.33], [0.9, 0.33], [0.966, 0.52], [0.967, 1], [1, 1]], under: [[0, 0.48], [0.02, 0.48], [0.12, 0.38], [0.9, 0.38], [0.985, 0.48], [1, 0.48]] },
  'zotac-solid': ZOTAC,
  'zotac-twin': ZOTAC,
  'zotac-amp': ZOTAC,
  pny: plain(0.52),
  'pny-slim': plain(0.55),
  'pny-argb': plain(0.52),
  'xfx-swift': plain(0.5),
  'xfx-quicksilver': plain(0.5),
  'xfx-mercury': plain(0.42),
  'asrock-steel-legend': { low: [[0, 1], [0.012, 1], [0.03, 0.42], [0.06, 0.42], [0.09, 0.78], [0.4, 0.78], [0.43, 0.42], [0.62, 0.42], [0.66, 0.6], [0.97, 0.6], [1, 1]] },
  'asrock-taichi': plain(0.48),
  'asrock-challenger': { low: [[0, 1], [0.03, 1], [0.05, 0.62], [0.42, 0.62], [0.46, 0.46], [0.95, 0.46], [0.98, 1], [1, 1]] },
};

/** How much of the thickness is covered at this place along the card. */
export function coverAt(t: GpuTop, x: number): number {
  const i = t.low.findIndex(([a]) => a >= x);
  if (i <= 0) return t.low[i < 0 ? t.low.length - 1 : 0]![1];
  const [[a, p], [b, q]] = [t.low[i - 1]!, t.low[i]!];
  return p + ((q - p) * (x - a)) / (b - a || 1);
}
