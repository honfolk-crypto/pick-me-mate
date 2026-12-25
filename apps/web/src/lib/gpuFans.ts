/**
 * The fans on each graphics card line: how many blades, their shape, the size of the hub, and which cards turn the
 * middle fan the other way. Read off straight-on photos of the real cards, opened out flat (see docs/GPU_LOOKS.md).
 */
import type { GpuLookId } from './gpuLookList';
import type { BladeShape } from './gpuShapes';

export interface GpuFan extends BladeShape {
  /** Hub radius as a share of the fan's. */
  hub: number;
  /** Opening on the two fan cards, as a share of the card's length (0.39 unless given). */
  size?: number;
  /** The middle fan of three is a mirror image and turns the other way. */
  counter?: 1;
  /** Fine raised ridges along each blade. */
  ribs?: number;
  /** Bright metal rim round the hub's cap, where the real one has it. */
  rim?: 1;
  /** How far the hub's flat disc reaches, as a share of the hub (0.8 unless given). */
  cap?: number;
  /** Shiny blades. */
  gloss?: 1;
}

const BROAD = { n: 7, root: 0.6, tip: 0.72, sweep: 32, curl: 13 };
const NARROW = { n: 11, root: 0.72, tip: 0.8, sweep: 30, curl: 9 };
const GIGABYTE: GpuFan = { n: 9, root: 0.7, tip: 0.86, sweep: 34, curl: 10, hub: 0.34, hoops: 4, counter: 1, cap: 0.91 };
/** The broad blades with ridges across them of the 2025 cards. */
const HAWK: GpuFan = { ...GIGABYTE, n: 7, root: 0.62, tip: 0.7, sweep: 38, curl: 13, hub: 0.36, hoops: 5 };
const ZOTAC: GpuFan = { n: 10, root: 0.78, tip: 0.69, sweep: 42, curl: 8, hub: 0.38, cap: 0.89 };
const XFX: GpuFan = { n: 13, root: 0.6, tip: 0.62, sweep: 17, curl: 4, hub: 0.38, cap: 0.92 };
/** RX 9000 Pulse, Pure and Nitro+: seven sickle shaped blades. */
const SAPPHIRE: GpuFan = { n: 7, root: 0.74, tip: 0.78, sweep: 50, curl: 12, hub: 0.36, counter: 1, cap: 0.87 };
const MSI: GpuFan = { n: 7, root: 0.72, tip: 0.78, sweep: 45, curl: 13, hub: 0.32, ribs: 2, cap: 0.88 };
/** Nitro+ RX 7000: straight edged blades with a sharp bend half way out. */
const NITRO: GpuFan = { n: 11, root: 0.8, tip: 0.84, sweep: 61, bend: [0.5, 30], hub: 0.37, counter: 1 };

export const GPU_FANS: Record<GpuLookId, GpuFan> = {
  fe: { ...BROAD, root: 0.68, tip: 0.76, sweep: 28, hub: 0.36, cap: 0.88 },
  'asus-tuf': { ...NARROW, hub: 0.34, counter: 1, rim: 1, cap: 0.88 },
  'asus-prime': { ...NARROW, tip: 0.84, sweep: 28, hub: 0.33, counter: 1, cap: 0.89 },
  'asus-dual': { ...NARROW, n: 9, tip: 0.74, sweep: 32, hub: 0.34, cap: 0.89 },
  'asus-dual-silver': { ...NARROW, tip: 0.84, sweep: 28, hub: 0.33, cap: 0.89 },
  'rog-astral': { ...BROAD, root: 0.7, sweep: 28, hub: 0.33, counter: 1, rim: 1, cap: 0.87 },
  'msi-gaming': MSI,
  'msi-ventus': { ...NARROW, n: 9, root: 0.7, tip: 0.76, sweep: 42, curl: 11, hub: 0.36, size: 0.44, cap: 0.9, gloss: 1 },
  'msi-shadow': { ...NARROW, n: 9, root: 0.6, tip: 0.72, sweep: 32, hub: 0.32 },
  'msi-suprim': MSI,
  'msi-vanguard': MSI,
  'sapphire-pulse': SAPPHIRE,
  'sapphire-pulse-7': { ...NARROW, n: 9, hub: 0.33, counter: 1 },
  'sapphire-pure': SAPPHIRE,
  'sapphire-nitro-96': { ...SAPPHIRE, root: 0.7, sweep: 46, hub: 0.32, cap: 0.9 },
  'sapphire-nitro': { ...SAPPHIRE, hub: 0.34 },
  'sapphire-nitro-7': NITRO,
  'sapphire-nitro-79': NITRO,
  'gb-windforce': HAWK,
  'gb-low': { ...BROAD, n: 7, root: 0.5, tip: 0.66, sweep: 24, hub: 0.44 },
  'gb-eagle': HAWK,
  'gb-gaming': { ...GIGABYTE, n: 7, root: 0.6, tip: 0.74, sweep: 33, curl: 13, hub: 0.4 },
  aorus: { ...HAWK, root: 0.6, tip: 0.8, hub: 0.3, rim: 1, cap: 0.88 },
  'aorus-elite': { ...HAWK, hub: 0.34 },
  'zotac-solid': ZOTAC,
  'zotac-amp': ZOTAC,
  'zotac-twin': ZOTAC,
  pny: { ...BROAD, root: 0.7, tip: 0.76, sweep: 42, hub: 0.34, cap: 0.92 },
  'pny-slim': { ...BROAD, n: 9, tip: 0.76, hub: 0.36, round: 1, size: 0.43 },
  'pny-argb': { ...BROAD, n: 9, root: 0.74, tip: 0.86, sweep: 36, hub: 0.39, ribs: 2, cap: 0.93 },
  'xfx-swift': XFX,
  'xfx-quicksilver': XFX,
  'xfx-mercury': XFX,
  'asrock-steel-legend': { ...NARROW, n: 9, tip: 0.8, sweep: 34, hub: 0.34, hoops: 4, gloss: 1, cap: 0.9 },
  'asrock-challenger': { n: 13, root: 0.62, tip: 0.86, sweep: 30, curl: 4, hub: 0.32, hoops: 5, gloss: 1, round: 1, rim: 1, cap: 0.9 },
  'asrock-taichi': { n: 13, root: 0.62, tip: 0.72, sweep: 30, curl: 4, hub: 0.33, gloss: 1, cap: 0.9, counter: 1, hoops: 2 },
  'intel-le': { ...NARROW, hub: 0.38, size: 0.34 },
};
const PLAIN: GpuFan = { ...NARROW, n: 9, hub: 0.34 };

/** The fan on this card. A few lines fit another one on their biggest or their two-fan cards. */
export function fanFor(look: GpuLookId | null, fans: number, chip = ''): GpuFan {
  if (!look) return PLAIN;
  if (look === 'asus-tuf' && /50[89]0/.test(chip)) return { ...BROAD, sweep: 27, hub: 0.34, counter: 1, rim: 1, cap: 0.88 };
  // PNY's biggest and its one fan card have broad blades, the others slim shiny ones.
  if (look === 'pny' && fans > 2 && chip.startsWith('5070')) return { n: chip === '5070' ? 11 : 9, root: 0.52, tip: 0.6, sweep: 46, curl: 9, hub: 0.38, gloss: 1, cap: 0.92 };
  if (look === 'pny' && fans === 2) return { n: 9, root: 0.5, tip: 0.56, sweep: 38, curl: 6, hub: 0.32, round: 1, cap: 0.9 };
  // The RX 9060 XT Gaming has eleven slim blades where the bigger cards have seven broad ones.
  if (look === 'gb-gaming' && chip.startsWith('9060')) return { ...GIGABYTE, n: 11, root: 0.74, tip: 0.72, sweep: 40, curl: 9, hub: 0.36 };
  // The biggest GeForce ones have nine.
  if (look === 'gb-gaming' && /^50([89]0|70 Ti)/.test(chip)) return { ...GIGABYTE, root: 0.68, tip: 0.8, sweep: 38, curl: 11, hub: 0.32 };
  return GPU_FANS[look];
}
