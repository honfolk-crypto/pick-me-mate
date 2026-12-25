import type { CaseSpecs, GpuMountSpec, Part } from './types';

/** Brackets with a riser cable, sold separately, that stand a graphics card upright behind the glass. */
export type GpuKitModel = 'phanteks' | 'lian-li' | 'cooler-master' | 'nzxt';

export interface GpuKit {
  id: string;
  model: GpuKitModel;
  brand: string;
  name: string;
  colour: 'Black' | 'White';
  mpn?: string;
  makerUrl: string;
  /** PCIe generation of the riser cable, and its length (mm). */
  gen: 4 | 5;
  cable: number;
  /** Card slots it needs at the back of the case. */
  slots: number;
  /** How far the bracket moves the card towards the front (mm). */
  shift: number;
  /** Longest card it takes (mm), where the maker gives one. */
  len?: number;
  /** Thickest card it takes (mm), where the maker gives one. */
  th?: number;
}

type Base = Omit<GpuKit, 'id' | 'colour' | 'mpn' | 'makerUrl'> & { ids: [string, string]; mpns?: [string, string]; urls: [string, string] };

/**
 * From the makers' pages (see docs/GPU_KITS.md). `shift` is Lian Li's own figure for its bracket; for the others it is
 * read from the maker's pictures, with the 89 mm slot as the scale.
 */
const KITS: Base[] = [
  {
    ids: ['phanteks-gen5', 'phanteks-gen5-white'],
    model: 'phanteks',
    brand: 'Phanteks',
    name: 'Premium Vertical GPU Bracket Gen5',
    mpns: ['PH-PGPUKT5.0_DBK01', 'PH-PGPUKT5.0_DWT01'],
    urls: ['https://phanteks.com/product/premium-vertical-gpu-bracket-gen5-black/', 'https://phanteks.com/product/premium-vertical-gpu-bracket-gen5-white/'],
    gen: 5,
    cable: 220,
    slots: 7,
    shift: 28,
    len: 365,
  },
  {
    ids: ['lian-li-vg4v4', 'lian-li-vg4v4-white'],
    model: 'lian-li',
    brand: 'Lian Li',
    name: '4 Slots Vertical GPU Kit (VG4v4)',
    mpns: ['VG4-5-V4X', 'VG4-5-V4W'],
    urls: ['https://lian-li.com/product/multi-direction-vertical-gpu-bracket/', 'https://lian-li.com/product/multi-direction-vertical-gpu-bracket/'],
    gen: 5,
    cable: 200,
    slots: 6,
    shift: 31,
    th: 81,
  },
  {
    ids: ['cooler-master-v3', 'cooler-master-v3-white'],
    model: 'cooler-master',
    brand: 'Cooler Master',
    name: 'Vertical Graphics Card Holder Kit V3',
    mpns: ['MCA-U000R-KFVK03', 'MCA-U000R-WFVK03'],
    urls: ['https://www.coolermaster.com/en-global/products/vertical-gpu-holder-kit-v3', 'https://www.coolermaster.com/en-global/products/vertical-gpu-holder-kit-v3'],
    gen: 4,
    cable: 165,
    slots: 4,
    shift: 30,
    th: 61,
  },
  {
    ids: ['nzxt-gen5', 'nzxt-gen5-white'],
    model: 'nzxt',
    brand: 'NZXT',
    name: 'Vertical GPU Mounting Kit PCIe 5.0',
    urls: ['https://nzxt.com/products/vertical-gpu-mounting-kit-pcie-5-0', 'https://nzxt.com/products/vertical-gpu-mounting-kit-pcie-5-0'],
    gen: 5,
    cable: 175,
    slots: 5,
    shift: 25,
  },
];

export const GPU_KITS: GpuKit[] = KITS.flatMap(({ ids, mpns, urls, ...k }) =>
  (['Black', 'White'] as const).map((colour, i) => ({ ...k, id: ids[i]!, colour, mpn: mpns?.[i], makerUrl: urls[i]! })),
);

/** Saved instead of a kit's id when only a riser cable is wanted, on the case's own turning slots. */
export const CABLE_ONLY = 'cable';

/** A kit's hooks sit in the case's card slots, which puts the card's backplate about this far off the board's face (mm). */
export const KIT_BACK_MM = 78;
/** From the first slot's line down to the lower edge of a card in a kit that reaches the seventh slot. */
export const KIT_DROP_MM = 120;
/** The kit's floor and light bar hang this far below the card (mm). */
export const KIT_FLOOR_MM = 9;

/** The kits this case's vertical mount can use: none where the case brings its own riser, or has too few slots. */
export function gpuKitsFor(c: Part<CaseSpecs> | null | undefined, spec: GpuMountSpec | undefined): GpuKit[] {
  if (!c || spec?.kind !== 'vertical' || spec.riser) return [];
  const slots = c.specs.ff.some((f) => f === 'ATX' || f === 'EATX') ? 7 : c.specs.ff.includes('mATX') ? 4 : 0;
  return GPU_KITS.filter((k) => k.slots <= slots);
}

/** The kit in use: the one picked, else the one the case's maker names for it, in the case's colour. */
export function pickGpuKit(c: Part<CaseSpecs> | null | undefined, spec: GpuMountSpec | undefined, want?: string | null): GpuKit | null {
  if (want === CABLE_ONLY) return null;
  const all = gpuKitsFor(c, spec);
  const picked = all.find((k) => k.id === want);
  if (picked || !c) return picked ?? null;
  const named: GpuKitModel | null = /Phanteks.*bracket/i.test(spec?.kit ?? '') ? 'phanteks' : /NZXT Vertical/i.test(spec?.kit ?? '') ? 'nzxt' : /VG4/i.test(spec?.kit ?? '') ? 'lian-li' : null;
  const colour = /white|snow/i.test(c.name) ? 'White' : 'Black';
  return all.find((k) => k.model === named && k.colour === colour) ?? null;
}
