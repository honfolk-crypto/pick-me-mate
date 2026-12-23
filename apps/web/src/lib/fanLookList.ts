/**
 * Catalogue fans the 3D view draws in their own look (frame shape, blades, hub and where the lights are), built in
 * code from the maker's product photos and spec pages (see docs/FAN_LOOKS.md). Fans with a maker CAD model
 * (cadList.ts) use that instead. Kept apart from fanStyles.ts so the parts picker can tag them without three.js.
 */

import { colourBase } from '@pcbuilder/shared';

/** Fans built from measurements of the maker's straight-on pictures (fanMeasured.ts). */
export type MeasuredLookId =
  | 'p14'
  | 'p12-max'
  | 'p12-pro'
  | 'p12-pro-argb'
  | 'p12-pro-rev'
  | 'silent-wings-4'
  | 'silent-wings-pro-4'
  | 'pure-wings-3'
  | 'p28'
  | 'tl-wireless'
  | 'tl-lcd-wireless'
  | 'sl-wireless'
  | 'sl-wireless-lcd'
  | 't30'
  | 'rs120'
  | 'rs140-max'
  | 'tl-c12c'
  | 'tl-c12c-s'
  | 'tl-c12-pro'
  // Fans that come with an AIO (see AIO_FAN_LOOKS):
  | 'fk120'
  | 'fc120'
  | 'f120p'
  | 'light-wings-lx'
  | 'tl-c12b-s'
  | 'tl-e12b-s'
  | 'msi-argb'
  | 'rs120-black'
  | 'galahad-p28'
  // Fans that come on an air cooler (coolerMeasured.ts):
  | 'tl-c12w'
  | 'tl-c12c-x28'
  | 'tl-k12'
  | 'tl-k12-r9'
  | 'tl-h12-x28'
  | 'tl-h12-r9'
  | 'tl-e12b-v2'
  | 'hyper-212'
  | 'mf120-halo2'
  | 'id-a620'
  | 'id-214'
  | 'cg-t12'
  | 'pure-wings-2'
  | 'kaze-flex'
  | 'silent-wings-elite';

export type FanLookId =
  | MeasuredLookId
  | 'sl-v2'
  | 'sl-inf'
  | 'tl'
  | 'tl-lcd'
  | 'rota-sl'
  | 'rota-pro'
  | 'air-fusion'
  | 'light-wings'
  | 'fobr'
  | 'air-fusion-3'
  | 'rx120'
  | 'd30'
  | 'p12-argb'
  // Fans that come with an AIO (see AIO_FAN_LOOKS):
  | 'swafan-ex'
  | 'toughfan-ex'
  | 'tt-uni'
  | 'tl-p12'
  | 'tl-h12'
  | 'tr-arc'
  | 'tr-uni'
  | 'tl-m12q'
  | 'f240-core'
  | 'galahad-rgb';

interface LookInfo {
  /** Mount sizes the maker sells this line in, so a 120 mm pick also shows in the line's look at 140 mm. */
  sizes: number[];
  /** Frame thickness in mm by size, from the maker's spec (25 when left out). */
  depth?: Record<number, number>;
  /**
   * One-piece frames holding this many fans in a row (TRYX FOBR 360, Air Fusion 3). Each fan position draws its part
   * of the frame, so they only show as one piece where a position takes exactly that many fans in a row.
   */
  uni?: number;
  /** The real fan has no lights, so none are drawn whatever the lighting is set to. */
  unlit?: 1;
}

export const LOOK_INFO: Record<FanLookId, LookInfo> = {
  'sl-v2': { sizes: [120, 140], depth: { 120: 28, 140: 25 } },
  'sl-inf': { sizes: [120, 140] },
  tl: { sizes: [120, 140], depth: { 120: 28, 140: 28 } },
  'tl-lcd': { sizes: [120, 140], depth: { 120: 28, 140: 28 } },
  // TRYX sells the ROTA SL ARGB in 140 too (the PANORAMA 280 comes with them).
  'rota-sl': { sizes: [120, 140] },
  'rota-pro': { sizes: [120], unlit: 1 },
  'air-fusion': { sizes: [120], depth: { 120: 28 } },
  'light-wings': { sizes: [120] },
  fobr: { sizes: [120], uni: 3 },
  'air-fusion-3': { sizes: [120], depth: { 120: 28 }, uni: 3 },
  rx120: { sizes: [120, 140] },
  d30: { sizes: [120], depth: { 120: 30 } },
  'p12-argb': { sizes: [120, 140], depth: { 140: 27 } },
  'swafan-ex': { sizes: [120, 140] },
  'toughfan-ex': { sizes: [120] },
  'tt-uni': { sizes: [120], uni: 3 },
  'tl-p12': { sizes: [120] },
  'tl-h12': { sizes: [120], depth: { 120: 28 } },
  'tr-arc': { sizes: [120] },
  'tr-uni': { sizes: [120], uni: 3 },
  'tl-m12q': { sizes: [120] },
  'galahad-rgb': { sizes: [120, 140] },
  'f240-core': { sizes: [120], uni: 2 },
  fk120: { sizes: [120], unlit: 1 },
  fc120: { sizes: [120] },
  f120p: { sizes: [120], unlit: 1 },
  'light-wings-lx': { sizes: [120] },
  'tl-c12b-s': { sizes: [120] },
  'tl-e12b-s': { sizes: [120] },
  'msi-argb': { sizes: [120] },
  'rs120-black': { sizes: [120], unlit: 1 },
  'galahad-p28': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  // The P12 PWM PST is the P14 PWM PST's smaller sister.
  p14: { sizes: [120, 140], depth: { 140: 27 }, unlit: 1 },
  'p12-max': { sizes: [120], unlit: 1 },
  'p12-pro': { sizes: [120], unlit: 1 },
  'p12-pro-argb': { sizes: [120, 140], depth: { 140: 27 } },
  'p12-pro-rev': { sizes: [120], depth: { 120: 27 }, unlit: 1 },
  'silent-wings-4': { sizes: [120, 140], unlit: 1 },
  'silent-wings-pro-4': { sizes: [120], unlit: 1 },
  'pure-wings-3': { sizes: [120, 140], unlit: 1 },
  p28: { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-wireless': { sizes: [120], depth: { 120: 28 } },
  'tl-lcd-wireless': { sizes: [120], depth: { 120: 28 } },
  'sl-wireless': { sizes: [120], depth: { 120: 28 } },
  'sl-wireless-lcd': { sizes: [120], depth: { 120: 28 } },
  t30: { sizes: [120], depth: { 120: 30 }, unlit: 1 },
  rs120: { sizes: [120] },
  'rs140-max': { sizes: [140], depth: { 140: 30 }, unlit: 1 },
  'tl-c12c': { sizes: [120], unlit: 1 },
  'tl-c12c-s': { sizes: [120] },
  'tl-c12-pro': { sizes: [120], unlit: 1 },
  'tl-c12w': { sizes: [120], unlit: 1 },
  'tl-c12c-x28': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-k12': { sizes: [120] },
  'tl-k12-r9': { sizes: [120], depth: { 120: 28 } },
  'tl-h12-x28': { sizes: [120, 130], depth: { 120: 28, 130: 28 }, unlit: 1 },
  'tl-h12-r9': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-e12b-v2': { sizes: [120], unlit: 1 },
  'hyper-212': { sizes: [120], unlit: 1 },
  'mf120-halo2': { sizes: [120] },
  'id-a620': { sizes: [120], unlit: 1 },
  'id-214': { sizes: [120], unlit: 1 },
  'cg-t12': { sizes: [120], unlit: 1 },
  'pure-wings-2': { sizes: [120], unlit: 1 },
  'kaze-flex': { sizes: [120], unlit: 1 },
  'silent-wings-elite': { sizes: [135], unlit: 1 },
};

/**
 * Catalogue slug -> look. Pack and reverse-blade versions of a fan look the same from the front. Colour items are
 * listed by their first colour's slug (see colourItems.ts); the other colours share the look.
 */
export const FAN_LOOKS: Record<string, FanLookId> = {
  'fan-lian-li-uni-fan-sl-v2-120': 'sl-v2',
  'fan-lian-li-uni-fan-sl-v2-120-3-pack': 'sl-v2',
  'fan-lian-li-uni-fan-sl-inf-120': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-120-3-pack': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-120-reverse-blade': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-140': 'sl-inf',
  'fan-lian-li-uni-fan-tl-120': 'tl',
  'fan-lian-li-uni-fan-tl-120-3-pack': 'tl',
  'fan-lian-li-uni-fan-tl-140': 'tl',
  'fan-lian-li-uni-fan-tl-lcd-120': 'tl-lcd',
  'fan-lian-li-uni-fan-tl-lcd-120-3-pack': 'tl-lcd',
  'fan-tryx-rota-sl-argb-120': 'rota-sl',
  'fan-tryx-rota-sl-argb-120-reverse': 'rota-sl',
  'fan-tryx-rota-pro-120': 'rota-pro',
  'fan-formula-v-line-air-fusion-1': 'air-fusion',
  'fan-formula-v-line-air-fusion-1-reverse': 'air-fusion',
  'fan-be-quiet-light-wings-120mm-pwm-high-speed-3-pack': 'light-wings',
  'fan-tryx-fobr-argb-360': 'fobr',
  'fan-formula-v-line-air-fusion-3': 'air-fusion-3',
  'fan-formula-v-line-air-fusion-3-reverse': 'air-fusion-3',
  'fan-phanteks-d30-120': 'd30',
  'fan-arctic-p12-pwm-pst-a-rgb-0db': 'p12-argb',
  'fan-arctic-p14-pwm-pst-a-rgb': 'p12-argb',
  'fan-arctic-p14-pwm-pst': 'p14',
  'fan-arctic-p12-max': 'p12-max',
  'fan-arctic-p12-max-5-pack': 'p12-max',
  'fan-arctic-p12-pro': 'p12-pro',
  'fan-arctic-p12-pro-a-rgb-ln': 'p12-pro-argb',
  'fan-arctic-p12-pro-reverse': 'p12-pro-rev',
  'fan-arctic-p12-pro-reverse-3-pack': 'p12-pro-rev',
  'fan-be-quiet-silent-wings-4-140mm-pwm-high-speed': 'silent-wings-4',
  'fan-be-quiet-silent-wings-pro-4-120mm-pwm': 'silent-wings-pro-4',
  'fan-be-quiet-pure-wings-3-120mm-pwm': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-140mm-pwm': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-140mm-pwm-high-speed': 'pure-wings-3',
  'fan-lian-li-uni-fan-p28-120': 'p28',
  'fan-lian-li-uni-fan-p28-120-3-pack': 'p28',
  'fan-lian-li-uni-fan-tl-120-wireless-3-pack': 'tl-wireless',
  'fan-lian-li-uni-fan-tl120-lcd-wireless-3-pack': 'tl-lcd-wireless',
  'fan-lian-li-uni-fan-sl-wireless-120-3-pack': 'sl-wireless',
  'fan-lian-li-uni-fan-sl-wireless-lcd-120-3-pack': 'sl-wireless-lcd',
  'fan-phanteks-t30-120': 't30',
  'fan-phanteks-t30-120-3-pack': 't30',
  'fan-corsair-rs120-argb-3-pack': 'rs120',
  'fan-corsair-rs140-max-2-pack': 'rs140-max',
  'fan-thermalright-tl-c12c-x3-3-pack': 'tl-c12c',
  'fan-thermalright-tl-c12c-s': 'tl-c12c-s',
  'fan-thermalright-tl-c12-pro': 'tl-c12-pro',
};

/**
 * The fans an AIO comes with, by cooler slug, drawn on its radiator in their own look (from the maker's spec and
 * product photos in the AIO looks sheet, see docs/AIO_LOOKS.md). A fan model picked for that position still wins.
 * Coolers left out (PANORAMA SE, HydroShift II CL) come with fans nobody has sheeted, so they keep the plain fan.
 */
export const AIO_FAN_LOOKS: Record<string, FanLookId> = {
  'cool-tryx-holo-argb-360': 'fobr',
  'cool-tryx-panorama-argb-240': 'rota-sl',
  'cool-tryx-panorama-argb-280': 'rota-sl',
  'cool-tryx-panorama-argb-360': 'rota-sl',
  'cool-tryx-panorama-se-v2-360': 'fobr',
  'cool-tryx-stage-argb-360': 'rota-sl',
  'cool-thermaltake-magfloe-360-ultra-argb-sync': 'swafan-ex',
  'cool-thermaltake-magfloe-420-ultra-argb-sync': 'swafan-ex',
  'cool-thermaltake-magcurve-360-ultra-argb-sync': 'toughfan-ex',
  'cool-thermaltake-th360-v3-ultra-argb-sync': 'tt-uni',
  'cool-thermaltake-lb360-ultra-argb-sync': 'tt-uni',
  'cool-thermalright-frozen-warframe-240-black': 'tl-p12',
  'cool-thermalright-frozen-warframe-360-black': 'tl-p12',
  'cool-thermalright-frozen-warframe-pro-360': 'tl-p12',
  'cool-thermalright-grand-vision-240': 'tl-h12',
  'cool-thermalright-grand-vision-360': 'tl-h12',
  'cool-thermalright-hyper-vision-360': 'tr-arc',
  'cool-thermalright-trofeo-vision-360': 'tr-uni',
  'cool-thermalright-wonder-vision-360': 'tr-uni',
  'cool-thermalright-core-matrix-240-vision': 'tl-m12q',
  'cool-thermalright-core-matrix-360-vision': 'tl-m12q',
  'cool-lian-li-galahad-ii-lcd-280': 'galahad-rgb',
  'cool-lian-li-galahad-ii-lcd-360': 'galahad-rgb',
  'cool-lian-li-galahad-ii-lcd-360-sl-inf': 'sl-inf',
  'cool-lian-li-hydroshift-ii-lcd-c-360tl': 'tl',
  'cool-lian-li-hydroshift-ii-lcd-s-360tl': 'tl',
  'cool-lian-li-hydroshift-ii-oled-curved-360tl': 'tl',
  'cool-corsair-icue-link-titan-360-rx-rgb': 'rx120',
  'cool-arctic-liquid-freezer-iii-240': 'p14',
  'cool-arctic-liquid-freezer-iii-280': 'p14',
  'cool-arctic-liquid-freezer-iii-360': 'p14',
  'cool-arctic-liquid-freezer-iii-420': 'p14',
  'cool-arctic-liquid-freezer-iii-pro-360': 'p12-pro',
  'cool-arctic-liquid-freezer-iii-pro-420-a-rgb': 'p12-pro-argb',
  'cool-be-quiet-silent-loop-3-360mm': 'silent-wings-4',
  'cool-be-quiet-pure-loop-3-360mm': 'pure-wings-3',
  'cool-be-quiet-pure-loop-3-lx-360mm': 'light-wings-lx',
  'cool-be-quiet-light-loop-360mm': 'light-wings-lx',
  'cool-corsair-nautilus-240-rs': 'rs120-black',
  'cool-corsair-nautilus-360-rs': 'rs120-black',
  'cool-deepcool-lt520': 'fk120',
  'cool-deepcool-lt720': 'fk120',
  'cool-deepcool-ls520': 'fc120',
  'cool-deepcool-ls720': 'fc120',
  'cool-deepcool-ls520-se-white': 'fc120',
  'cool-deepcool-le520': 'fc120',
  'cool-deepcool-le720': 'fc120',
  'cool-lian-li-galahad-ii-trinity-240': 'galahad-rgb',
  'cool-lian-li-galahad-ii-trinity-360': 'galahad-rgb',
  'cool-lian-li-galahad-ii-trinity-240-sl-inf': 'sl-inf',
  'cool-lian-li-galahad-ii-trinity-360-sl-inf': 'sl-inf',
  'cool-lian-li-galahad-ii-trinity-performance-360': 'galahad-p28',
  'cool-msi-mag-coreliquid-a13-360': 'msi-argb',
  'cool-nzxt-kraken-360': 'f120p',
  'cool-nzxt-kraken-plus-240': 'f120p',
  'cool-nzxt-kraken-elite-240': 'f120p',
  'cool-nzxt-kraken-elite-360': 'f120p',
  'cool-nzxt-kraken-core-240-rgb': 'f240-core',
  'cool-thermalright-aqua-elite-240-v3': 'tl-c12b-s',
  'cool-thermalright-aqua-elite-360-v3': 'tl-c12b-s',
  'cool-thermalright-frozen-notte-240-black-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-notte-360-black': 'tl-e12b-s',
};

/** The look of the fans this AIO comes with, at the radiator's fan size, or null. */
export function aioFanLookFor(coolerSlug: string | null | undefined, size: number): FanLookId | null {
  const look = coolerSlug ? AIO_FAN_LOOKS[colourBase(coolerSlug)] : undefined;
  return look && LOOK_INFO[look].sizes.includes(size) ? look : null;
}

/** Whether the 3D view draws this fan in its own look. */
export const hasFanLook = (slug: string | null | undefined): boolean => !!slug && colourBase(slug) in FAN_LOOKS;

/** The look to draw for this fan in a mount of this size, or null (the line isn't made in that size). */
export function fanLookFor(slug: string | null | undefined, size: number): FanLookId | null {
  const look = slug ? FAN_LOOKS[colourBase(slug)] : undefined;
  return look && LOOK_INFO[look].sizes.includes(size) ? look : null;
}

/** Frame thickness (mm) of a look at a size. */
export const lookDepth = (look: FanLookId, size: number): number => LOOK_INFO[look].depth?.[size] ?? 25;
