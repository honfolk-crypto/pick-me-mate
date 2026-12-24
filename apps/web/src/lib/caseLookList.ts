/**
 * Cases the 3D view draws in their own look: front, top, bottom, both sides, back and inside, measured from the maker's
 * photos and manuals. Models in caseStyles.ts, caseFractal.ts, caseLianLi.ts, caseMakers.ts and caseDeepCool.ts; sources, measurements and guesses in docs/CASE_LOOKS.md.
 * Every other case is drawn from its general look (specs.look): mesh, glass, wood or solid panels.
 */
export type CaseLookId = 'lancool-216' | '4000d-airflow' | 'h5-flow' | 'h6-flow' | 'north' | 'o11-evo' | 'y70' | 'y70-touch' | 'nr200p' | 'lancool-207' | 'lancool-207-digital' | 'xt-pro-ultra'
  | 'lancool-iii' | 'lancool-217' | 'lancool-217-inf' | 'o11-vision-compact' | 'a3-matx' | 'h9-flow' | 'h7-flow' | 'y60' | 'torrent' | 'torrent-rgb' | 'torrent-compact' | 'torrent-compact-rgb' | 'torrent-2' | 'torrent-2-ambience' | 'h3-flow' | 'h2-flow' | 'a4-h2o' | 'terra' | 'era-2' | 'ridge' | 'q58' | 'o11-vision-m' | 'o11-vision-m-digital' | 'retro-360' | 'retro-260' | 'flp02' | 'xt-view' | 'xt-view-matrix' | 'frame-4500x' | 'frame-5000d' | 'air-5400' | 'x50' | 'x50-air' | 'north-xl' | 'nv5-mkii' | 'ap201'
  | '3000d-airflow' | '5000d-core' | 'frame-4000d' | '3500x' | '2500x'
  | 'o11-evo-xl' | 'o11-evo-rgb' | 'o11-air-mini'
  | 'c5' | 'flux-pro' | 'h9-2023' | 'h9-elite' | 'focus-2' | 'view-270' | 'view-380' | 'view-390-air' | 'view-390-tg' | 'mood' | 'tower-300' | 'pb501' | 'pb501-dx' | 'gt502'
  | 'define-7' | 'define-7-compact' | 'define-7-xl' | 'meshify-2' | 'meshify-2-compact' | 'meshify-3' | 'meshify-3-xl'
  | 'pop-air' | 'pop-mini-air' | 'pop-xl-air' | 'pop-2-air' | 'pop-2-vision' | 'epoch'
  | 'g400a' | 'nv7' | 'evolv-x2' | 'light-base-600' | 'y40' | '6500x' | 'td500-mesh' | 'lancool-205' | 'air-903' | 'king-95' | 'king-65' | 'sky-two' | 'air-100' | 'c8'
  | 'o11-vision' | 'o11-mini-v2' | 'v100' | 'v100-mini' | 'sup-01'
  | 'cc560-v2' | 'ch510' | 'ch560' | 'ch780' | 'montech-xr' | 'g360a';

/** Catalogue slug of each look's first colour; its other colours share the look. */
const SLUGS: Record<string, CaseLookId> = {
  'case-lian-li-lancool-216': 'lancool-216',
  'case-corsair-4000d-airflow': '4000d-airflow',
  'case-nzxt-h5-flow-2024': 'h5-flow',
  'case-nzxt-h6-flow': 'h6-flow',
  'case-fractal-design-north': 'north',
  'case-lian-li-o11-dynamic-evo': 'o11-evo',
  'case-hyte-y70': 'y70',
  'case-hyte-y70-touch-infinite': 'y70-touch',
  'case-cooler-master-nr200p': 'nr200p',
  'case-lian-li-lancool-207': 'lancool-207',
  'case-lian-li-lancool-207-digital': 'lancool-207-digital',
  'case-lian-li-o11-dynamic-mini-v2-flow': 'o11-mini-v2',
  'case-phanteks-xt-pro-ultra': 'xt-pro-ultra',
  'case-lian-li-lancool-iii': 'lancool-iii',
  'case-lian-li-lancool-217': 'lancool-217',
  'case-lian-li-lancool-217-inf': 'lancool-217-inf',
  'case-lian-li-o11-vision-compact': 'o11-vision-compact',
  'case-lian-li-a3-matx': 'a3-matx',
  'case-lian-li-a4-h2o': 'a4-h2o',
  'case-lian-li-q58': 'q58',
  'case-fractal-design-terra': 'terra',
  'case-fractal-design-era-2': 'era-2',
  'case-fractal-design-ridge': 'ridge',
  'case-nzxt-h9-flow-2025': 'h9-flow',
  'case-nzxt-h7-flow-2024': 'h7-flow',
  'case-hyte-y60': 'y60',
  'case-fractal-design-north-xl': 'north-xl',
  'case-phanteks-nv5-mkii': 'nv5-mkii',
  'case-asus-prime-ap201': 'ap201',
  'case-corsair-3000d-airflow': '3000d-airflow',
  'case-corsair-5000d-core-airflow': '5000d-core',
  'case-corsair-frame-4000d': 'frame-4000d',
  'case-corsair-3500x-argb': '3500x',
  'case-corsair-2500x': '2500x',
  'case-lian-li-o11-dynamic-evo-xl': 'o11-evo-xl',
  'case-lian-li-o11-dynamic-evo-rgb': 'o11-evo-rgb',
  'case-lian-li-o11-air-mini': 'o11-air-mini',
  'case-antec-c5-argb': 'c5',
  'case-antec-flux-pro': 'flux-pro',
  'case-nzxt-h9-flow-2023': 'h9-2023',
  'case-nzxt-h9-elite': 'h9-elite',
  'case-fractal-design-focus-2': 'focus-2',
  'case-thermaltake-view-270-tg-argb': 'view-270',
  'case-thermaltake-view-380-tg-argb': 'view-380',
  'case-fractal-design-mood': 'mood',
  'case-thermaltake-the-tower-300': 'tower-300',
  'case-thermaltake-view-390-air': 'view-390-air',
  'case-thermaltake-view-390-tg': 'view-390-tg',
  'case-be-quiet-pure-base-501-airflow': 'pb501',
  'case-be-quiet-pure-base-501-dx': 'pb501-dx',
  'case-asus-tuf-gaming-gt502': 'gt502',
  'case-fractal-design-define-7': 'define-7',
  'case-fractal-design-define-7-compact': 'define-7-compact',
  'case-fractal-design-define-7-xl': 'define-7-xl',
  'case-fractal-design-meshify-2': 'meshify-2',
  'case-fractal-design-meshify-2-compact': 'meshify-2-compact',
  'case-fractal-design-meshify-3-rgb': 'meshify-3',
  'case-fractal-design-meshify-3-xl-rgb': 'meshify-3-xl',
  'case-fractal-pop-air-rgb': 'pop-air',
  'case-fractal-design-pop-mini-air-rgb': 'pop-mini-air',
  'case-fractal-design-pop-xl-air-rgb': 'pop-xl-air',
  'case-fractal-design-pop-2-air': 'pop-2-air',
  'case-fractal-design-pop-2-vision': 'pop-2-vision',
  'case-fractal-design-epoch': 'epoch',
  // The same body as a sister above, with other fans.
  'case-phanteks-xt-pro': 'xt-pro-ultra',
  'case-nzxt-h5-flow-rgb-2024': 'h5-flow',
  'case-phanteks-eclipse-g400a': 'g400a',
  'case-phanteks-nv7': 'nv7',
  'case-phanteks-evolv-x2': 'evolv-x2',
  'case-be-quiet-light-base-600-lx': 'light-base-600',
  'case-hyte-y40': 'y40',
  'case-corsair-6500x': '6500x',
  'case-cooler-master-td500-mesh-v2': 'td500-mesh',
  'case-lian-li-lancool-205-mesh': 'lancool-205',
  'case-montech-air-903-max': 'air-903',
  'case-montech-king-95-pro': 'king-95',
  'case-montech-king-65-pro': 'king-65',
  'case-montech-sky-two': 'sky-two',
  'case-montech-air-100-argb': 'air-100',
  'case-antec-c8': 'c8',
  'case-lian-li-o11-vision': 'o11-vision',
  'case-lian-li-o11-vision-m': 'o11-vision-m',
  'case-lian-li-o11-vision-m-digital': 'o11-vision-m-digital',
  'case-lian-li-o11-dynamic-mini-v2': 'o11-mini-v2',
  'case-lian-li-vector-v100r': 'v100',
  'case-lian-li-vector-v100-mini': 'v100-mini',
  'case-lian-li-vector-v100r-mini': 'v100-mini',
  'case-lian-li-sup-01': 'sup-01',
  'case-deepcool-cc560-v2': 'cc560-v2',
  'case-deepcool-ch510': 'ch510',
  'case-deepcool-ch560': 'ch560',
  'case-deepcool-ch780': 'ch780',
  'case-montech-xr': 'montech-xr',
  'case-phanteks-eclipse-g360a': 'g360a',
  'case-fractal-design-torrent': 'torrent',
  'case-fractal-design-torrent-solid': 'torrent',
  'case-fractal-design-torrent-rgb': 'torrent-rgb',
  'case-fractal-design-torrent-compact': 'torrent-compact',
  'case-fractal-design-torrent-compact-rgb': 'torrent-compact-rgb',
  'case-fractal-design-torrent-compact-solid': 'torrent-compact',
  'case-fractal-design-torrent-2': 'torrent-2',
  'case-fractal-design-torrent-2-ambience-pro-rgb': 'torrent-2-ambience',
  'case-nzxt-h3-flow': 'h3-flow',
  'case-nzxt-h2-flow': 'h2-flow',
  'case-thermaltake-retro-360-tg': 'retro-360',
  'case-thermaltake-retro-260-tg': 'retro-260',
  'case-silverstone-flp02': 'flp02',
  'case-phanteks-xt-view': 'xt-view',
  'case-phanteks-xt-view-matrix': 'xt-view-matrix',
  'case-corsair-frame-4500x': 'frame-4500x',
  'case-corsair-frame-5000d-rs': 'frame-5000d',
  'case-corsair-frame-5000d-rs-argb': 'frame-5000d',
  'case-corsair-air-5400-rs-r-argb': 'air-5400',
  'case-corsair-air-5400-lx-r-rgb': 'air-5400',
  'case-hyte-x50': 'x50',
  'case-hyte-x50-air': 'x50-air',
};
const COLOURS = ['silver', 'jade', 'charcoal-gray', 'midnight-blue', 'white', 'snow-white', 'chalk-white', 'taro-milk', 'strawberry-milk', 'blueberry-milk', 'matcha-milk', 'wild-cherry', 'panda', 'black-cherry', 'snow', 'future-dusk', 'light-gray', 'red', 'turquoise', 'bumblebee', 'hydrangea-blue', 'matcha-green', 'racing-green', 'bubble-pink'];

export function caseLookFor(slug: string | null | undefined): CaseLookId | null {
  if (!slug) return null;
  if (SLUGS[slug]) return SLUGS[slug];
  const c = COLOURS.find((q) => slug.endsWith(`-${q}`) && SLUGS[slug.slice(0, -q.length - 1)]);
  return c ? SLUGS[slug.slice(0, -c.length - 1)]! : null;
}
