/**
 * Catalogue air coolers the 3D view draws from measurements of the makers' drawings and pictures (coolerMeasured.ts,
 * docs/COOLER_LOOKS.md). Kept apart from it so the parts picker can tag them without loading three.js.
 */

export type CoolerLookId =
  | 'dark-rock-tf-2'
  | 'shadow-rock-tf-2'
  | 'shadow-rock-lp'
  | 'pure-rock-lp'
  | 'nh-p1'
  | 'pa120-se'
  | 'pa120-white'
  | 'pa120-digital'
  | 'pa140'
  | 'ps120-se'
  | 'ps120'
  | 'ps120-evo'
  | 'ps120-digital'
  | 'ps120-vision'
  | 'rp130'
  | 'rp130-digital'
  | 'ax120-se'
  | 'as120-evo'
  | 'pa140-se'
  | 'ps140'
  | 'ps140-digital'
  | 'royal-knight-120-digital'
  | 'frost-tower-140'
  | 'royal-knight-120'
  | 'true-spirit'
  | 'ak120-se'
  | 'ak120-se-argb'
  | 'ba120'
  | 'pa120-mini'
  | 'axp90-x47'
  | 'axp90-x53'
  | 'axp120-x67'
  | 'ak400'
  | 'ak400-digital'
  | 'ak500'
  | 'ak500-digital'
  | 'ak620'
  | 'ak620-digital'
  | 'ag400'
  | 'ag400-plus'
  | 'ag400-argb'
  | 'ag400-digital-argb'
  | 'ag500'
  | 'ag500-argb'
  | 'ag500-digital-argb'
  | 'ag620-digital-argb'
  | 'ag300'
  | 'ak400-g2'
  | 'ak500-g2'
  | 'ak620-g2'
  | 'ag620'
  | 'pure-rock-2'
  | 'pure-rock-slim-2'
  | 'pure-rock-slim-3'
  | 'dark-rock-slim'
  | 'shadow-rock-slim-2'
  | 'pure-rock-3'
  | 'pure-rock-3-lx'
  | 'pure-rock-pro-3'
  | 'pure-rock-pro-3-lx'
  | 'dark-rock-5'
  | 'dark-rock-pro-5'
  | 'dark-rock-elite'
  | 'dark-rock-6'
  | 'dark-rock-pro-6'
  | 'freezer-36'
  | 'freezer-36-argb'
  | 'hyper-212'
  | 'hyper-212-halo'
  | 'hyper-622-halo'
  | 'hyper-411'
  | 'hyper-620s'
  | 'hyper-212-spectrum'
  | 'hyper-212-be'
  | 'hyper-612-apex'
  | 'ma824'
  | 'hyper-212-3dhp'
  | 'frozn-a620'
  | 'frozn-a410'
  | 'frozn-a610'
  | 'frozn-a620-black'
  | 'frozn-a410-argb'
  | 'frozn-a610-argb'
  | 'frozn-a620-argb'
  | 'frozn-a720'
  | 'is-67'
  | 'se-214'
  | 'fuma-3'
  | 'mugen-6'
  | 'nh-d15'
  | 'nh-d15s'
  | 'nh-d15-g2'
  | 'nh-d12l'
  | 'nh-d9l'
  | 'nh-u14s'
  | 'nh-u12a'
  | 'nh-u12s'
  | 'nh-u12s-redux'
  | 'nh-u9s'
  | 'nh-l9a'
  | 'nh-l9i'
  | 'nh-l9x65'
  | 'nh-l12s'
  | 'nh-l12sx77'
  | 'nh-c14s';

/** The metal's colour where one design is sold in several. */
export type CoolerFinish = 'silver' | 'black' | 'white' | 'copper';

type Entry = [look: CoolerLookId, finish: CoolerFinish];

export const COOLER_LOOKS: Record<string, Entry> = {
  'cool-thermalright-peerless-assassin-120-se': ['pa120-se', 'silver'],
  'cool-thermalright-peerless-assassin-120-white': ['pa120-white', 'white'],
  'cool-thermalright-peerless-assassin-120-digital-black': ['pa120-digital', 'black'],
  'cool-thermalright-peerless-assassin-120-digital-white': ['pa120-digital', 'white'],
  'cool-thermalright-peerless-assassin-140': ['pa140', 'black'],
  'cool-thermalright-peerless-assassin-140-se': ['pa140-se', 'silver'],
  'cool-thermalright-phantom-spirit-140-digital-black': ['ps140-digital', 'black'],
  'cool-thermalright-phantom-spirit-140-digital-white': ['ps140-digital', 'white'],
  'cool-thermalright-royal-knight-120-digital-black': ['royal-knight-120-digital', 'black'],
  'cool-thermalright-royal-knight-120-digital-white': ['royal-knight-120-digital', 'white'],
  'cool-thermalright-phantom-spirit-140-black': ['ps140', 'black'],
  'cool-thermalright-phantom-spirit-140-white': ['ps140', 'white'],
  'cool-thermalright-frost-tower-140-black': ['frost-tower-140', 'black'],
  'cool-thermalright-frost-tower-140-white': ['frost-tower-140', 'white'],
  'cool-thermalright-royal-knight-120-black': ['royal-knight-120', 'black'],
  'cool-thermalright-royal-knight-120-white': ['royal-knight-120', 'white'],
  'cool-thermalright-phantom-spirit-120-se': ['ps120-se', 'silver'],
  'cool-thermalright-phantom-spirit-120': ['ps120', 'silver'],
  'cool-thermalright-phantom-spirit-120-evo': ['ps120-evo', 'black'],
  'cool-thermalright-phantom-spirit-120-digital-evo': ['ps120-digital', 'black'],
  'cool-thermalright-phantom-spirit-120-digital-snow': ['ps120-digital', 'white'],
  'cool-thermalright-phantom-spirit-120-vision-evo': ['ps120-vision', 'black'],
  'cool-thermalright-royal-pretor-130': ['rp130', 'silver'],
  'cool-thermalright-royal-pretor-130-digital-black': ['rp130-digital', 'black'],
  'cool-thermalright-royal-pretor-130-digital-white': ['rp130-digital', 'white'],
  'cool-thermalright-assassin-x-120-refined-se': ['ax120-se', 'silver'],
  'cool-thermalright-assassin-spirit-120-evo-dark': ['as120-evo', 'black'],
  'cool-thermalright-true-spirit-120': ['true-spirit', 'silver'],
  'cool-thermalright-assassin-king-120-se': ['ak120-se', 'silver'],
  'cool-thermalright-assassin-king-120-se-argb-white': ['ak120-se-argb', 'white'],
  'cool-thermalright-burst-assassin-120': ['ba120', 'silver'],
  'cool-thermalright-peerless-assassin-120-mini-black': ['pa120-mini', 'black'],
  'cool-thermalright-peerless-assassin-120-mini-white': ['pa120-mini', 'white'],
  'cool-thermalright-axp90-x47': ['axp90-x47', 'silver'],
  'cool-thermalright-axp90-x47-black': ['axp90-x47', 'black'],
  'cool-thermalright-axp90-x47-white': ['axp90-x47', 'white'],
  'cool-thermalright-axp90-x47-full': ['axp90-x47', 'copper'],
  'cool-thermalright-axp90-x53': ['axp90-x53', 'silver'],
  'cool-thermalright-axp90-x53-black': ['axp90-x53', 'black'],
  'cool-thermalright-axp90-x53-white': ['axp90-x53', 'white'],
  'cool-thermalright-axp90-x53-full': ['axp90-x53', 'copper'],
  'cool-thermalright-axp120-x67': ['axp120-x67', 'silver'],
  'cool-thermalright-axp120-x67-black-argb': ['axp120-x67', 'black'],
  'cool-thermalright-axp120-x67-white-argb': ['axp120-x67', 'white'],
  'cool-deepcool-ak400': ['ak400', 'silver'],
  'cool-deepcool-ak500': ['ak500', 'silver'],
  'cool-deepcool-ak500-digital': ['ak500-digital', 'black'],
  'cool-deepcool-ak620': ['ak620', 'silver'],
  'cool-deepcool-ak400-zero-dark': ['ak400', 'black'],
  'cool-deepcool-ak400-white': ['ak400', 'white'],
  'cool-deepcool-ak500-zero-dark': ['ak500', 'black'],
  'cool-deepcool-ak500-white': ['ak500', 'white'],
  'cool-deepcool-ak620-zero-dark': ['ak620', 'black'],
  'cool-deepcool-ak620-white': ['ak620', 'white'],
  'cool-deepcool-ak400-digital': ['ak400-digital', 'black'],
  'cool-deepcool-ak620-digital': ['ak620-digital', 'black'],
  'cool-deepcool-ak400-digital-white': ['ak400-digital', 'white'],
  'cool-deepcool-ak500-digital-white': ['ak500-digital', 'white'],
  'cool-deepcool-ak620-digital-white': ['ak620-digital', 'white'],
  'cool-deepcool-ag400': ['ag400', 'silver'],
  'cool-deepcool-ag620-argb': ['ag620', 'black'],
  'cool-deepcool-ag620-argb-white': ['ag620', 'white'],
  'cool-deepcool-ag400-plus': ['ag400-plus', 'silver'],
  'cool-deepcool-ag300': ['ag300', 'silver'],
  'cool-deepcool-ag400-bk-argb': ['ag400-argb', 'black'],
  'cool-deepcool-ag400-wh-argb': ['ag400-argb', 'white'],
  'cool-deepcool-ag500': ['ag500', 'silver'],
  'cool-deepcool-ag500-bk-argb': ['ag500-argb', 'black'],
  'cool-deepcool-ag500-wh-argb': ['ag500-argb', 'white'],
  'cool-deepcool-ag400-digital-bk-argb': ['ag400-digital-argb', 'black'],
  'cool-deepcool-ag400-digital-wh-argb': ['ag400-digital-argb', 'white'],
  'cool-deepcool-ag500-digital-bk-argb': ['ag500-digital-argb', 'black'],
  'cool-deepcool-ag500-digital-wh-argb': ['ag500-digital-argb', 'white'],
  'cool-deepcool-ag620-digital-bk-argb': ['ag620-digital-argb', 'black'],
  'cool-deepcool-ag620-digital-wh-argb': ['ag620-digital-argb', 'white'],
  'cool-deepcool-ak400-g2': ['ak400-g2', 'black'],
  'cool-deepcool-ak500-g2': ['ak500-g2', 'black'],
  'cool-deepcool-ak620-g2': ['ak620-g2', 'black'],
  'cool-be-quiet-pure-rock-2': ['pure-rock-2', 'silver'],
  'cool-be-quiet-pure-rock-slim-2': ['pure-rock-slim-2', 'silver'],
  'cool-be-quiet-pure-rock-slim-3': ['pure-rock-slim-3', 'black'],
  'cool-be-quiet-dark-rock-slim': ['dark-rock-slim', 'black'],
  'cool-be-quiet-shadow-rock-slim-2': ['shadow-rock-slim-2', 'silver'],
  'cool-be-quiet-pure-rock-3': ['pure-rock-3', 'black'],
  'cool-be-quiet-pure-rock-3-lx': ['pure-rock-3-lx', 'black'],
  'cool-be-quiet-pure-rock-pro-3': ['pure-rock-pro-3', 'black'],
  'cool-be-quiet-pure-rock-pro-3-lx': ['pure-rock-pro-3-lx', 'black'],
  'cool-be-quiet-dark-rock-5': ['dark-rock-5', 'black'],
  'cool-be-quiet-dark-rock-pro-5': ['dark-rock-pro-5', 'black'],
  'cool-be-quiet-dark-rock-elite': ['dark-rock-elite', 'black'],
  'cool-be-quiet-dark-rock-6': ['dark-rock-6', 'black'],
  'cool-be-quiet-dark-rock-pro-6': ['dark-rock-pro-6', 'black'],
  'cool-arctic-freezer-36': ['freezer-36', 'silver'],
  'cool-arctic-freezer-36-black': ['freezer-36', 'black'],
  // ARCTIC sells the white one with lights only.
  'cool-arctic-freezer-36-white': ['freezer-36-argb', 'white'],
  'cool-cooler-master-hyper-212-black': ['hyper-212', 'black'],
  'cool-cooler-master-hyper-212-halo-black': ['hyper-212-halo', 'black'],
  'cool-cooler-master-hyper-212-halo-white': ['hyper-212-halo', 'white'],
  'cool-cooler-master-hyper-622-halo-black': ['hyper-622-halo', 'black'],
  'cool-cooler-master-hyper-622-halo-white': ['hyper-622-halo', 'white'],
  'cool-cooler-master-hyper-620s': ['hyper-620s', 'silver'],
  'cool-cooler-master-hyper-212-spectrum-v3': ['hyper-212-spectrum', 'silver'],
  'cool-cooler-master-hyper-212-black-edition': ['hyper-212-be', 'black'],
  'cool-cooler-master-hyper-612-apex': ['hyper-612-apex', 'black'],
  'cool-cooler-master-hyper-612-apex-white': ['hyper-612-apex', 'white'],
  'cool-cooler-master-masterair-ma824-stealth': ['ma824', 'black'],
  'cool-cooler-master-hyper-411-nano': ['hyper-411', 'black'],
  'cool-cooler-master-hyper-212-3dhp-black': ['hyper-212-3dhp', 'black'],
  'cool-id-cooling-frozn-a410-black': ['frozn-a410', 'black'],
  'cool-id-cooling-frozn-a610-black': ['frozn-a610', 'black'],
  'cool-id-cooling-frozn-a620-black': ['frozn-a620-black', 'black'],
  // ID-COOLING sells the white ones with lights only.
  'cool-id-cooling-frozn-a410-argb-white': ['frozn-a410-argb', 'white'],
  'cool-id-cooling-frozn-a610-argb-white': ['frozn-a610-argb', 'white'],
  'cool-id-cooling-frozn-a620-argb-white': ['frozn-a620-argb', 'white'],
  'cool-id-cooling-frozn-a720-black': ['frozn-a720', 'black'],
  'cool-id-cooling-is-67-xt-black': ['is-67', 'black'],
  'cool-id-cooling-is-67-xt-white': ['is-67', 'white'],
  'cool-id-cooling-frozn-a620-pro-se': ['frozn-a620', 'silver'],
  'cool-id-cooling-se-214-xt': ['se-214', 'silver'],
  'cool-scythe-mugen-6-black-edition': ['mugen-6', 'black'],
  'cool-scythe-fuma-3': ['fuma-3', 'silver'],
  'cool-noctua-nh-d15': ['nh-d15', 'silver'],
  'cool-noctua-nh-d15-chromax-black': ['nh-d15', 'black'],
  'cool-noctua-nh-d15s': ['nh-d15s', 'silver'],
  'cool-noctua-nh-d15s-chromax-black': ['nh-d15s', 'black'],
  'cool-noctua-nh-d15-g2': ['nh-d15-g2', 'silver'],
  'cool-noctua-nh-d15-g2-lbc': ['nh-d15-g2', 'silver'],
  'cool-noctua-nh-d15-g2-hbc': ['nh-d15-g2', 'silver'],
  'cool-noctua-nh-d12l': ['nh-d12l', 'silver'],
  'cool-noctua-nh-d12l-chromax-black': ['nh-d12l', 'black'],
  'cool-noctua-nh-d9l': ['nh-d9l', 'silver'],
  'cool-noctua-nh-u14s': ['nh-u14s', 'silver'],
  'cool-noctua-nh-u12a': ['nh-u12a', 'silver'],
  'cool-noctua-nh-u12a-chromax-black': ['nh-u12a', 'black'],
  'cool-noctua-nh-u12s': ['nh-u12s', 'silver'],
  'cool-noctua-nh-u12s-chromax-black': ['nh-u12s', 'black'],
  'cool-noctua-nh-u12s-redux': ['nh-u12s-redux', 'silver'],
  'cool-noctua-nh-u9s': ['nh-u9s', 'silver'],
  'cool-noctua-nh-u9s-chromax-black': ['nh-u9s', 'black'],
  'cool-noctua-nh-l9a-am5': ['nh-l9a', 'silver'],
  'cool-noctua-nh-l9a-am5-chromax-black': ['nh-l9a', 'black'],
  'cool-noctua-nh-l9i-17xx': ['nh-l9i', 'silver'],
  'cool-noctua-nh-l9i-17xx-chromax-black': ['nh-l9i', 'black'],
  'cool-noctua-nh-l9x65': ['nh-l9x65', 'silver'],
  'cool-noctua-nh-l12s': ['nh-l12s', 'silver'],
  'cool-noctua-nh-l12sx77': ['nh-l12sx77', 'silver'],
  'cool-noctua-nh-c14s': ['nh-c14s', 'silver'],
  'cool-noctua-nh-p1': ['nh-p1', 'silver'],
  'cool-be-quiet-dark-rock-tf-2': ['dark-rock-tf-2', 'black'],
  'cool-be-quiet-shadow-rock-tf-2': ['shadow-rock-tf-2', 'silver'],
  'cool-be-quiet-shadow-rock-lp': ['shadow-rock-lp', 'silver'],
  'cool-be-quiet-pure-rock-lp': ['pure-rock-lp', 'black'],
};

/** Whether an air cooler is drawn from its own measurements. */
export const hasCoolerLook = (slug: string | null | undefined): boolean => !!slug && slug in COOLER_LOOKS;

/**
 * Noctua's own fan models (cadList.ts) standing in for the fans on its coolers, loaded in the background. The NF-A9
 * and NF-A9x14 have no model here, so the same shape in the bigger size is scaled down to them.
 */
const CAD: Partial<Record<CoolerLookId, string>> = {
  'nh-d15': 'fan-noctua-nf-a15-pwm',
  'nh-d15s': 'fan-noctua-nf-a15-pwm',
  'nh-d15-g2': 'fan-noctua-nf-a14x25-g2-pwm',
  'nh-d12l': 'fan-noctua-nf-a12x25-pwm',
  'nh-d9l': 'fan-noctua-nf-a14-pwm',
  'nh-u14s': 'fan-noctua-nf-a15-pwm',
  'nh-u12a': 'fan-noctua-nf-a12x25-pwm',
  'nh-u12s': 'fan-noctua-nf-f12-pwm',
  'nh-u12s-redux': 'fan-noctua-nf-p12-redux-1700-pwm',
  'nh-u9s': 'fan-noctua-nf-a14-pwm',
  'nh-l9a': 'fan-noctua-nf-a12x15-pwm',
  'nh-l9i': 'fan-noctua-nf-a12x15-pwm',
  'nh-l9x65': 'fan-noctua-nf-a12x15-pwm',
  'nh-l12s': 'fan-noctua-nf-a12x15-pwm',
  'nh-l12sx77': 'fan-noctua-nf-a12x15-pwm',
  'nh-c14s': 'fan-noctua-nf-a14-pwm',
};
/** AIOs that come with a fan whose maker publishes its model. */
const AIO_CAD: Record<string, string> = {
  'cool-asus-proart-lc-420': 'fan-noctua-nf-a14-industrialppc-3000-pwm',
  'cool-noctua-nl-lc1-24': 'fan-noctua-nf-a12x25-g2-pwm',
  'cool-noctua-nl-lc1-36': 'fan-noctua-nf-a12x25-g2-pwm',
  'cool-noctua-nl-lc1-42': 'fan-noctua-nf-a14x25-g2-pwm',
};
/** The fan model a cooler needs from cadModels.ts, by its catalogue slug. */
export const coolerCadFan = (slug: string | null | undefined): string | null => {
  if (!slug) return null;
  const e = COOLER_LOOKS[slug];
  return (e && CAD[e[0]]) ?? AIO_CAD[slug] ?? null;
};
