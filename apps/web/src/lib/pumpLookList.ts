/**
 * Screen AIOs the 3D view draws with their own pump head (block shape, finish, screen shape and bezel, and where the
 * lights are), built in code from the maker's spec pages and product photos (see docs/AIO_LOOKS.md). The models are in
 * pumpStyles.ts; this list is kept apart so the parts picker and the screen controls can use it without three.js.
 */

import { colourBase, itemColour, radFans, type CoolSpecs, type FanState, type Part } from '@pcbuilder/shared';

export type PumpLookId =
  | 'holo'
  | 'panorama'
  | 'panorama-se'
  | 'panorama-se-v2'
  | 'stage'
  | 'magfloe'
  | 'magcurve'
  | 'th-v3'
  | 'lb-ultra'
  | 'warframe'
  | 'warframe-pro'
  | 'grand-vision'
  | 'hyper-vision'
  | 'trofeo'
  | 'wonder-vision'
  | 'core-matrix'
  | 'galahad-lcd'
  | 'hs2-lcd-c'
  | 'hs2-lcd-s'
  | 'hs-lcd'
  | 'hs2-oled'
  | 'light-loop-lcd'
  | 'kraken'
  | 'kraken-elite'
  | 'titan-lcd'
  | 'titan-ii-lcd'
  | 'nautilus-lcd'
  | 'atmos-lcd'
  | 'strix-lcd'
  | 'ryujin-iii'
  | 'ryujin-iii-x'
  | 'msi-p22'
  | 'msi-p13'
  | 'id-space'
  | 'mystique'
  | 'deepcool-lm'
  | 'glacier-one-lcd'
  | 'hyte-q60';

/**
 * A colour the cooler is sold in: the maker's name for it, whether the body is drawn black or white, and an accent
 * colour for trim (the Frozen Warframe's grip panels on its red version).
 */
export type PumpColour = [name: string, finish: 'black' | 'white', accent?: string];

interface LookInfo {
  /** Colours the maker sells, the first shown first. */
  cols: PumpColour[];
  /**
   * 1 when the tube sleeves match the cooler colour (white sleeves on the white version), from maker photos. Every
   * white (Snow) version so far ships with white sleeves but HYTE's (checked on the makers' own photos, Dec 2026).
   */
  sleeve?: 1;
}

const BW: PumpColour[] = [
  ['Black', 'black'],
  ['White', 'white'],
];
/** Thermalright also sells the Frozen Warframe line in black with red trim. */
const WARFRAME: PumpColour[] = [...BW, ['Red/Black', 'black', '#c4202b']];
/** Thermaltake calls its white "Snow". */
const SNOW: PumpColour[] = [
  ['Black', 'black'],
  ['Snow', 'white'],
];

export const PUMP_LOOK_INFO: Record<PumpLookId, LookInfo> = {
  holo: { cols: BW, sleeve: 1 },
  panorama: { cols: BW, sleeve: 1 },
  'panorama-se': { cols: BW, sleeve: 1 },
  'panorama-se-v2': { cols: BW, sleeve: 1 },
  stage: { cols: BW, sleeve: 1 },
  magfloe: { cols: SNOW, sleeve: 1 },
  magcurve: { cols: SNOW, sleeve: 1 },
  'th-v3': { cols: SNOW, sleeve: 1 },
  'lb-ultra': { cols: SNOW, sleeve: 1 },
  warframe: { cols: WARFRAME, sleeve: 1 },
  'warframe-pro': { cols: WARFRAME, sleeve: 1 },
  'grand-vision': { cols: BW, sleeve: 1 },
  'hyper-vision': { cols: BW, sleeve: 1 },
  trofeo: { cols: BW, sleeve: 1 },
  'wonder-vision': { cols: BW, sleeve: 1 },
  'core-matrix': { cols: BW, sleeve: 1 },
  'galahad-lcd': { cols: BW, sleeve: 1 },
  'hs2-lcd-c': { cols: BW, sleeve: 1 },
  'hs2-lcd-s': { cols: BW, sleeve: 1 },
  'hs-lcd': { cols: BW, sleeve: 1 },
  'hs2-oled': { cols: BW, sleeve: 1 },
  'light-loop-lcd': { cols: BW, sleeve: 1 },
  kraken: { cols: BW, sleeve: 1 },
  'kraken-elite': { cols: BW, sleeve: 1 },
  'titan-lcd': { cols: BW, sleeve: 1 },
  'titan-ii-lcd': { cols: BW, sleeve: 1 },
  'nautilus-lcd': { cols: BW, sleeve: 1 },
  'atmos-lcd': { cols: BW, sleeve: 1 },
  'strix-lcd': { cols: BW, sleeve: 1 },
  'ryujin-iii': { cols: BW, sleeve: 1 },
  'ryujin-iii-x': { cols: BW, sleeve: 1 },
  'msi-p22': { cols: BW, sleeve: 1 },
  'msi-p13': { cols: BW, sleeve: 1 },
  'id-space': { cols: BW, sleeve: 1 },
  mystique: { cols: BW, sleeve: 1 },
  'deepcool-lm': { cols: BW, sleeve: 1 },
  'glacier-one-lcd': { cols: BW, sleeve: 1 },
  // White only, on black sleeves.
  'hyte-q60': { cols: [['White', 'white']] },
};

/**
 * Catalogue slug -> pump look. Fan-bundle versions (TL, CL, SL-INF) share the pump. Each colour is its own catalogue
 * item; they are listed here by their first colour's slug (see colourItems.ts) and share the look.
 */
export const PUMP_LOOKS: Record<string, PumpLookId> = {
  'cool-tryx-holo-argb-360': 'holo',
  'cool-tryx-panorama-argb-240': 'panorama',
  'cool-tryx-panorama-argb-280': 'panorama',
  'cool-tryx-panorama-argb-360': 'panorama',
  'cool-tryx-panorama-se-360': 'panorama-se',
  'cool-tryx-panorama-se-v2-360': 'panorama-se-v2',
  'cool-tryx-stage-argb-360': 'stage',
  'cool-thermaltake-magfloe-360-ultra-argb-sync': 'magfloe',
  'cool-thermaltake-magfloe-420-ultra-argb-sync': 'magfloe',
  'cool-thermaltake-magcurve-360-ultra-argb-sync': 'magcurve',
  'cool-thermaltake-th360-v3-ultra-argb-sync': 'th-v3',
  'cool-thermaltake-lb360-ultra-argb-sync': 'lb-ultra',
  'cool-thermalright-frozen-warframe-240-black': 'warframe',
  'cool-thermalright-frozen-warframe-360-black': 'warframe',
  'cool-thermalright-frozen-warframe-pro-360': 'warframe-pro',
  'cool-thermalright-grand-vision-240': 'grand-vision',
  'cool-thermalright-grand-vision-360': 'grand-vision',
  'cool-thermalright-hyper-vision-360': 'hyper-vision',
  'cool-thermalright-trofeo-vision-360': 'trofeo',
  'cool-phanteks-glacier-one-360m25-lcd': 'glacier-one-lcd',
  'cool-hyte-thicc-q60': 'hyte-q60',
  'cool-thermalright-wonder-vision-360': 'wonder-vision',
  'cool-thermalright-core-matrix-240-vision': 'core-matrix',
  'cool-thermalright-core-matrix-360-vision': 'core-matrix',
  'cool-lian-li-galahad-ii-lcd-280': 'galahad-lcd',
  'cool-lian-li-galahad-ii-lcd-360': 'galahad-lcd',
  'cool-lian-li-galahad-ii-lcd-360-sl-inf': 'galahad-lcd',
  'cool-lian-li-hydroshift-ii-lcd-c-360tl': 'hs2-lcd-c',
  'cool-lian-li-hydroshift-ii-lcd-c-360cl': 'hs2-lcd-c',
  'cool-lian-li-hydroshift-ii-lcd-s-360tl': 'hs2-lcd-s',
  'cool-lian-li-hydroshift-ii-lcd-s-360cl': 'hs2-lcd-s',
  'cool-be-quiet-light-loop-io-lcd-240mm': 'light-loop-lcd',
  'cool-be-quiet-light-loop-io-lcd-360mm': 'light-loop-lcd',
  'cool-lian-li-hydroshift-lcd-360s': 'hs-lcd',
  'cool-lian-li-hydroshift-lcd-360r': 'hs-lcd',
  'cool-lian-li-hydroshift-lcd-360tl': 'hs-lcd',
  'cool-lian-li-hydroshift-ii-oled-curved-360tl': 'hs2-oled',
  'cool-nzxt-kraken-360': 'kraken',
  'cool-nzxt-kraken-plus-240': 'kraken',
  'cool-nzxt-kraken-plus-360': 'kraken',
  'cool-nzxt-kraken-plus-280': 'kraken',
  'cool-nzxt-kraken-plus-240-rgb': 'kraken',
  'cool-nzxt-kraken-plus-360-rgb': 'kraken',
  'cool-nzxt-kraken-elite-240': 'kraken-elite',
  'cool-nzxt-kraken-elite-240-rgb': 'kraken-elite',
  'cool-nzxt-kraken-elite-280-rgb': 'kraken-elite',
  'cool-nzxt-kraken-elite-360-rgb': 'kraken-elite',
  'cool-nzxt-kraken-elite-420-rgb': 'kraken-elite',
  'cool-nzxt-kraken-elite-360': 'kraken-elite',
  'cool-corsair-icue-link-titan-240-rx-lcd': 'titan-lcd',
  'cool-corsair-icue-link-titan-360-rx-lcd': 'titan-lcd',
  'cool-corsair-nautilus-240-rs-lcd': 'nautilus-lcd',
  'cool-corsair-nautilus-360-rs-lcd': 'nautilus-lcd',
  'cool-corsair-icue-link-titan-ii-360-rx-lcd': 'titan-ii-lcd',
  'cool-corsair-icue-link-titan-ii-ultra-360-lx-lcd': 'titan-ii-lcd',
  'cool-asus-rog-strix-lc-iii-360-argb-lcd': 'strix-lcd',
  'cool-asus-rog-ryujin-iii-240-argb': 'ryujin-iii',
  'cool-asus-rog-ryujin-iii-360-argb': 'ryujin-iii',
  'cool-asus-rog-ryujin-iii-360-argb-extreme': 'ryujin-iii-x',
  'cool-msi-mpg-coreliquid-p22-240': 'msi-p22',
  'cool-msi-mpg-coreliquid-p22-360': 'msi-p22',
  'cool-msi-mpg-coreliquid-p13-360': 'msi-p13',
  'cool-id-cooling-sl240': 'id-space',
  'cool-id-cooling-sl360': 'id-space',
  'cool-deepcool-mystique-240': 'mystique',
  'cool-deepcool-lm240': 'deepcool-lm',
  'cool-deepcool-mystique-360': 'mystique',
  'cool-deepcool-lm360': 'deepcool-lm',
  'cool-cooler-master-masterliquid-240-atmos-ii-lcd': 'atmos-lcd',
  'cool-cooler-master-masterliquid-360-atmos-ii-lcd': 'atmos-lcd',
};

/** Pump heads without a screen, built from measurements of the makers' pictures (pumpMeasured.ts). */
export type MeasuredPumpId =
  | 'atmos-ii'
  | 'asus-prime'
  | 'asus-tuf'
  | 'asus-proart'
  | 'noctua-lc1'
  | 'rog-strix'
  | 'glacier-one-d30'
  | 'glacier-one-s25'
  | 'l-core'
  | 'atmos'
  | 'core-nex'
  | 'core-nex-digital'
  | 'a13'
  | 'galahad-trinity'
  | 'galahad-performance'
  | 'nautilus'
  | 'nautilus-argb'
  | 'titan-rx'
  | 'titan-rx-ii'
  | 'light-loop'
  | 'pure-loop-3'
  | 'pure-loop-3-lx'
  | 'silent-loop-3'
  | 'aqua-elite-v3'
  | 'frozen-notte'
  | 'id-fx'
  | 'id-fx-argb'
  | 'frozen-prism'
  | 'frozen-horizon'
  | 'frozen-magic'
  | 'kraken-core'
  | 'kraken-core-plain'
  | 'glacier-one-m25'
  | 'antec-symphony'
  | 'antec-skeleton'
  | 'icemyst'
  | 'liquid-freezer-iii'
  | 'liquid-freezer-iii-pro'
  | 'liquid-freezer-iii-argb'
  | 'deepcool-ls'
  | 'deepcool-ls-se'
  | 'deepcool-le'
  | 'deepcool-le-v2'
  | 'deepcool-ld'
  | 'deepcool-ls-digital'
  | 'deepcool-lt'
  | 'deepcool-lp'
  | 'deepcool-lq';

/** Catalogue slug -> measured pump head. Radiator sizes, fan bundles and white versions share the head. */
export const MEASURED_PUMPS: Record<string, MeasuredPumpId> = {
  'cool-msi-mag-coreliquid-a13-240': 'a13',
  'cool-msi-mag-coreliquid-a13-360': 'a13',
  'cool-lian-li-galahad-ii-trinity-240': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-360': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-360-white': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-240-sl-inf': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-360-sl-inf': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-360-sl-inf-white': 'galahad-trinity',
  'cool-lian-li-galahad-ii-trinity-performance-360': 'galahad-performance',
  'cool-corsair-nautilus-240-rs': 'nautilus',
  'cool-corsair-nautilus-360-rs': 'nautilus',
  // The white ones are only sold with lights.
  'cool-corsair-nautilus-240-rs-white': 'nautilus-argb',
  'cool-corsair-nautilus-360-rs-white': 'nautilus-argb',
  'cool-corsair-icue-link-titan-240-rx-rgb': 'titan-rx',
  'cool-corsair-icue-link-titan-280-rx-rgb': 'titan-rx',
  'cool-corsair-icue-link-titan-360-rx-rgb': 'titan-rx',
  'cool-corsair-icue-link-titan-420-rx-rgb': 'titan-rx',
  'cool-corsair-icue-link-titan-ii-360-rx-rgb': 'titan-rx-ii',
  'cool-cooler-master-masterliquid-240-atmos-ii': 'atmos-ii',
  'cool-cooler-master-masterliquid-360-atmos-ii': 'atmos-ii',
  'cool-cooler-master-masterliquid-240l-core-argb': 'l-core',
  'cool-cooler-master-masterliquid-240l-core-argb-white': 'l-core',
  'cool-cooler-master-masterliquid-360l-core-argb': 'l-core',
  'cool-cooler-master-masterliquid-360l-core-argb-white': 'l-core',
  'cool-cooler-master-masterliquid-240-atmos': 'atmos',
  'cool-cooler-master-masterliquid-240-atmos-white': 'atmos',
  'cool-cooler-master-masterliquid-360-atmos': 'atmos',
  'cool-cooler-master-masterliquid-360-atmos-white': 'atmos',
  'cool-cooler-master-masterliquid-240-core-nex': 'core-nex',
  'cool-cooler-master-masterliquid-360-core-nex': 'core-nex',
  'cool-cooler-master-masterliquid-240-core-nex-digital': 'core-nex-digital',
  'cool-cooler-master-masterliquid-360-core-nex-digital': 'core-nex-digital',
  'cool-asus-prime-lc-240-argb': 'asus-prime',
  'cool-asus-prime-lc-360-argb': 'asus-prime',
  'cool-asus-tuf-gaming-lc-iii-240-argb': 'asus-tuf',
  'cool-asus-tuf-gaming-lc-iii-360-argb': 'asus-tuf',
  'cool-asus-proart-lc-360': 'asus-proart',
  'cool-noctua-nl-lc1-24': 'noctua-lc1',
  'cool-noctua-nl-lc1-36': 'noctua-lc1',
  'cool-noctua-nl-lc1-42': 'noctua-lc1',
  'cool-asus-proart-lc-420': 'asus-proart',
  'cool-asus-rog-strix-lc-iii-240-argb': 'rog-strix',
  'cool-asus-rog-strix-lc-iii-360-argb': 'rog-strix',
  'cool-be-quiet-light-loop-240mm': 'light-loop',
  'cool-be-quiet-light-loop-360mm': 'light-loop',
  'cool-be-quiet-pure-loop-3-240mm': 'pure-loop-3',
  'cool-be-quiet-pure-loop-3-280mm': 'pure-loop-3',
  'cool-be-quiet-pure-loop-3-360mm': 'pure-loop-3',
  'cool-be-quiet-pure-loop-3-lx-240mm': 'pure-loop-3-lx',
  'cool-be-quiet-pure-loop-3-lx-360mm': 'pure-loop-3-lx',
  'cool-be-quiet-silent-loop-3-240mm': 'silent-loop-3',
  'cool-be-quiet-silent-loop-3-360mm': 'silent-loop-3',
  'cool-be-quiet-silent-loop-3-420mm': 'silent-loop-3',
  'cool-thermalright-aqua-elite-240-v3': 'aqua-elite-v3',
  'cool-thermalright-aqua-elite-240-v3-white': 'aqua-elite-v3',
  'cool-thermalright-aqua-elite-360-v3': 'aqua-elite-v3',
  'cool-thermalright-aqua-elite-360-v3-white': 'aqua-elite-v3',
  'cool-thermalright-frozen-notte-240-black-argb': 'frozen-notte',
  'cool-thermalright-frozen-notte-360-black': 'frozen-notte',
  'cool-thermalright-frozen-prism-240-black-argb': 'frozen-prism',
  'cool-thermalright-frozen-prism-240-white-argb': 'frozen-prism',
  'cool-thermalright-frozen-horizon-240-argb-black-v2': 'frozen-horizon',
  'cool-thermalright-frozen-horizon-240-argb-white-v2': 'frozen-horizon',
  'cool-thermalright-frozen-magic-240-argb': 'frozen-magic',
  'cool-thermalright-frozen-magic-240-white-argb': 'frozen-magic',
  'cool-thermalright-frozen-prism-360-black-argb': 'frozen-prism',
  'cool-thermalright-frozen-prism-360-white-argb': 'frozen-prism',
  'cool-thermalright-frozen-horizon-360-argb-black-v2': 'frozen-horizon',
  'cool-thermalright-frozen-horizon-360-argb-white-v2': 'frozen-horizon',
  'cool-thermalright-frozen-magic-360-argb': 'frozen-magic',
  'cool-thermalright-frozen-magic-360-white-argb': 'frozen-magic',
  'cool-id-cooling-fx240': 'id-fx',
  'cool-id-cooling-fx240-white': 'id-fx',
  'cool-id-cooling-fx240-argb': 'id-fx-argb',
  'cool-id-cooling-fx240-argb-white': 'id-fx-argb',
  'cool-id-cooling-fx360': 'id-fx',
  'cool-id-cooling-fx360-white': 'id-fx',
  'cool-id-cooling-fx360-argb': 'id-fx-argb',
  'cool-id-cooling-fx360-argb-white': 'id-fx-argb',
  'cool-nzxt-kraken-core-240-rgb': 'kraken-core',
  'cool-nzxt-kraken-core-360-rgb': 'kraken-core',
  'cool-nzxt-kraken-core-360': 'kraken-core-plain',
  'cool-nzxt-kraken-core-420': 'kraken-core-plain',
  'cool-phanteks-glacier-one-360m25g2': 'glacier-one-m25',
  'cool-antec-symphony-240-argb': 'antec-symphony',
  'cool-antec-symphony-360-argb': 'antec-symphony',
  'cool-antec-skeleton-240-argb': 'antec-skeleton',
  'cool-antec-skeleton-360-argb': 'antec-skeleton',
  'cool-antec-skeleton-matrix-360-argb': 'antec-skeleton',
  'cool-silverstone-icemyst-360': 'icemyst',
  'cool-phanteks-glacier-one-360s25-se': 'glacier-one-s25',
  'cool-phanteks-glacier-one-240d30': 'glacier-one-d30',
  'cool-phanteks-glacier-one-240d30-white': 'glacier-one-d30',
  'cool-phanteks-glacier-one-360d30': 'glacier-one-d30',
  'cool-phanteks-glacier-one-360d30-white': 'glacier-one-d30',
  'cool-phanteks-glacier-one-420d30': 'glacier-one-d30',
  'cool-phanteks-glacier-one-420d30-white': 'glacier-one-d30',
  'cool-arctic-liquid-freezer-iii-240': 'liquid-freezer-iii',
  'cool-arctic-liquid-freezer-iii-280': 'liquid-freezer-iii',
  'cool-arctic-liquid-freezer-iii-360': 'liquid-freezer-iii',
  'cool-arctic-liquid-freezer-iii-420': 'liquid-freezer-iii',
  'cool-arctic-liquid-freezer-iii-pro-240': 'liquid-freezer-iii-pro',
  'cool-arctic-liquid-freezer-iii-pro-280': 'liquid-freezer-iii-pro',
  'cool-arctic-liquid-freezer-iii-pro-360': 'liquid-freezer-iii-pro',
  // ARCTIC sells the white ones with lights only.
  'cool-arctic-liquid-freezer-iii-240-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-280-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-360-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-420-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-pro-240-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-pro-280-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-pro-360-white': 'liquid-freezer-iii-argb',
  'cool-arctic-liquid-freezer-iii-pro-420-a-rgb': 'liquid-freezer-iii-argb',
  'cool-deepcool-ls520': 'deepcool-ls',
  'cool-deepcool-ls720': 'deepcool-ls',
  'cool-deepcool-ls520-se-white': 'deepcool-ls-se',
  'cool-deepcool-le240-v2': 'deepcool-le-v2',
  'cool-deepcool-ld240': 'deepcool-ld',
  'cool-deepcool-le240-v2-white': 'deepcool-le-v2',
  'cool-deepcool-ld240-white': 'deepcool-ld',
  'cool-deepcool-le360-v2': 'deepcool-le-v2',
  'cool-deepcool-ld360': 'deepcool-ld',
  'cool-deepcool-le360-v2-white': 'deepcool-le-v2',
  'cool-deepcool-ld360-white': 'deepcool-ld',
  'cool-deepcool-ls520-se-digital': 'deepcool-ls-digital',
  'cool-deepcool-ls520-se-digital-white': 'deepcool-ls-digital',
  'cool-deepcool-ls520-white': 'deepcool-ls',
  'cool-deepcool-le520-white': 'deepcool-le',
  'cool-deepcool-lt520-white': 'deepcool-lt',
  'cool-deepcool-ls720-se-digital': 'deepcool-ls-digital',
  'cool-deepcool-ls720-se-digital-white': 'deepcool-ls-digital',
  'cool-deepcool-ls720-white': 'deepcool-ls',
  'cool-deepcool-le720-white': 'deepcool-le',
  'cool-deepcool-lt720-white': 'deepcool-lt',
  'cool-deepcool-ls720-se-white': 'deepcool-ls-se',
  'cool-deepcool-le520': 'deepcool-le',
  'cool-deepcool-le720': 'deepcool-le',
  'cool-deepcool-lt520': 'deepcool-lt',
  'cool-deepcool-lt720': 'deepcool-lt',
  'cool-deepcool-lt240-argb': 'deepcool-lt',
  'cool-deepcool-lt360-argb': 'deepcool-lt',
  'cool-deepcool-lp240': 'deepcool-lp',
  'cool-deepcool-lp360': 'deepcool-lp',
  'cool-deepcool-lq240': 'deepcool-lq',
  'cool-deepcool-lq360': 'deepcool-lq',
};

export const measuredPumpFor = (slug: string | null | undefined): MeasuredPumpId | null => (slug ? (MEASURED_PUMPS[slug] ?? MEASURED_PUMPS[colourBase(slug)] ?? null) : null);

/** Whether the 3D view draws this cooler's pump head in its own look. */
export const hasPumpLook = (slug: string | null | undefined): boolean => !!slug && (colourBase(slug) in PUMP_LOOKS || !!measuredPumpFor(slug));

export const pumpLookFor = (slug: string | null | undefined): PumpLookId | null => (slug ? (PUMP_LOOKS[colourBase(slug)] ?? null) : null);

/** The colour to draw this cooler in (name, body, accent): the colour of its catalogue item. Undefined without a look. */
export function pumpColour(slug: string | null | undefined): PumpColour | undefined {
  const l = pumpLookFor(slug);
  if (!l) return undefined;
  const cols = PUMP_LOOK_INFO[l].cols;
  const name = itemColour(slug);
  return cols.find((c) => c[0] === name) ?? cols[0];
}

/** Whether the body is drawn black or white. */
export const pumpFinish = (slug: string | null | undefined): 'black' | 'white' => pumpColour(slug)?.[1] ?? 'black';

/** The cooler's colour as a one-item list (empty when it has no look of its own), for the screen controls. */
export const pumpColours = (slug: string | null | undefined): PumpColour[] => {
  const c = pumpColour(slug);
  return c ? [c] : [];
};

/**
 * Whether an AIO is a white version: drawn with a white radiator (and, without a pump look of its own, a white pump and
 * sleeves). Screen AIOs drawn in their own look are white when their catalogue item is; others say so with fin.
 */
export function aioWhite(c: Part<CoolSpecs> | null | undefined): boolean {
  if (!c || c.type !== 'AIO') return false;
  return c.specs.fin === 'white' || (!!pumpLookFor(c.slug) && pumpFinish(c.slug) === 'white');
}

/**
 * The fans of a build with the ones an AIO comes with in its own colour: a white cooler has white fans on its radiator,
 * whatever the case fans are. A fan model picked for the position takes their place, and its own colour.
 */
export function aioFanColours(fans: FanState, c: Part<CoolSpecs> | null | undefined, radPos: string | null): FanState {
  const zs = radPos ? fans[radPos] : undefined;
  if (!c || c.type !== 'AIO' || !c.specs.r || !zs || zs.model) return fans;
  const n = radFans(c.specs.r);
  const color = aioWhite(c) ? 'White' : 'Black';
  return { ...fans, [radPos!]: { ...zs, slots: zs.slots.map((f, i) => (i < n ? { ...f, color } : f)) } };
}
