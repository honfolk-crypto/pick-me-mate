/**
 * Catalogue fans the 3D view draws in their own look (frame shape, blades, hub and where the lights are), built in
 * code from the maker's product photos and spec pages (see docs/FAN_LOOKS.md). Fans with a maker CAD model
 * (cadList.ts) use that instead. Kept apart from fanStyles.ts so the parts picker can tag them without three.js.
 */

import { colourBase, type CaseSpecs } from '@pcbuilder/shared';

/** Fans built from measurements of the maker's straight-on pictures (fanMeasured.ts). */
export type MeasuredLookId =
  // NZXT's one-piece frames: on the Kraken coolers, and as case fans, 1 mm thinner.
  | 'f240-core'
  | 'f360-core'
  | 'f240-rgb-core'
  | 'f360-rgb-core'
  | 'f360-rgb'
  | 'f360p'
  // Fans that only come with an AIO.
  | 'tl-p12'
  | 'tl-p12-s'
  | 'tl-h12'
  | 'tr-arc'
  | 'galahad-rgb'
  | 'rota-sl'
  | 'rota-pro'
  | 'fobr'
  | 'swafan-ex'
  | 'toughfan-ex'
  | 'toughfan'
  | 'toughfan-pro'
  | 'toughfan-ex-pro'
  | 'toughfan-rgb'
  | 'pf120'
  | 'p14-slim'
  | 'tt-uni'
  | 'tl-m12q'
  | 'p14'
  | 'p12-max'
  | 'p12-max-argb'
  | 'p12-argb'
  | 'p12-slim'
  | 'p12-pro'
  | 'p12-pro-argb'
  | 'p12-pro-rev'
  | 'bionix-p'
  | 'momentum'
  | 'momentum-rgb'
  | 'silent-wings-3'
  | 'shadow-wings-2'
  | 'pure-rock-slim-3'
  | 'silent-wings-4'
  | 'silent-wings-pro-4'
  | 'pure-wings-3'
  | 'pure-wings-3-r'
  | 'p28'
  | 'tl-wireless'
  | 'tl-lcd-wireless'
  | 'sl-wireless'
  | 'sl-wireless-lcd'
  | 'cl-wireless'
  | 't30'
  | 'rs120'
  | 'rs140-max'
  | 'rs120-max'
  | 'rx-max'
  | 'rx-max-rgb'
  | 'lx120-r'
  | 'rs120-r'
  | 'rx120'
  | 'rx360-ii'
  | 'sickleflow-edge-2'
  | 'sickleflow-edge-3'
  | 'core-nex-fan'
  | 'asus-prime-2'
  | 'asus-prime-3'
  | 'asus-tuf-2'
  | 'asus-tuf-3'
  | 'rog-strix-af12s'
  | 'apex-metal'
  | 'rog-ryujin'
  | 'rog-ryujin-x'
  | 'f120q'
  | 'f120-rgb'
  | 'f120x'
  | 'f120u'
  | 'f120-duo'
  | 'sickleflow-edge'
  | 'mobius-120p'
  | 'mobius-120'
  | 'm25-rgb'
  | 'm25'
  | 'qx120'
  | 'lx120'
  | 'lx360'
  | 'tl-c12c'
  | 'tl-c12c-s'
  | 'tl-c12c-v1'
  | 'tl-9015'
  | 'tl-9015-grey'
  | 'tl-9015-red'
  | 'tl-c12015'
  | 'tl-c12015-grey'
  | 'tl-c12015-s'
  | 'tl-d12'
  | 'tl-c12-pro'
  // Fans that come with an AIO (see AIO_FAN_LOOKS):
  | 'fk120'
  | 'fk120-argb'
  | 'fc120'
  | 'fk120-argb-grey'
  | 'fd12'
  | 'fd12-argb'
  | 'fl12-se'
  | 'ch690-lcd'
  | 'f120p'
  | 'light-wings'
  | 'light-wings-7'
  | 'light-wings-r'
  | 'light-wings-lx'
  | 'tl-c12b-s'
  | 'tl-e12b-s'
  | 'msi-argb'
  | 'cycloblade7'
  | 'cycloblade9'
  | 'rs120-black'
  | 'galahad-p28'
  | 'hydroshift-r'
  // Fans that come on an air cooler (coolerMeasured.ts):
  | 'tl-c12w'
  | 'tl-c12c-x28'
  | 'tl-c12c-x28-s'
  | 'tl-k12'
  | 'tl-k12-r9'
  | 'tl-h12-x28'
  | 'tl-h12-r9'
  | 'tl-n12-r9'
  | 'tl-h12-15'
  | 'tl-e12b-v2'
  | 'hyper-212'
  | 'mf120-halo2'
  | 'id-a620'
  | 'ak-g2'
  | 'ag300'
  | 'cm-92'
  | 'd30'
  | 's25-3'
  | 'sickleflow-argb'
  | 'silencio-120'
  | 'mobius-navy'
  | 'id-tf12'
  | 'id-tf12-argb'
  | 'id-af127'
  | 'id-is67'
  | 'id-a720'
  | 'id-af125'
  | 'tl-uc36'
  | 'tl-ub36'
  | 'tl-uc24'
  | 'tl-ub24'
  | 'wonder-tornado'
  | 'id-214'
  // Not a real model: the lit fans that come with a case, where the maker doesn't name them (see CASE_FAN_LOOKS).
  | 'ct'
  | 'ct-argb'
  | 'argb-lite'
  | 'aspect'
  | 'aspect-rgb'
  | 'aspect-12x'
  | 'aspect-12x-rgb'
  | 'dynamic-x2'
  | 'dynamic-x2-18'
  | 'prisma'
  | 'prisma-18'
  | 'm25-1'
  | 'm25-1-rgb'
  | 'sp120-elite'
  | 'case-argb'
  | 'cg-t12'
  | 'pure-wings-2'
  | 'bq-tf'
  | 'm25-rgb-30'
  | 'antec-symphony'
  | 'antec-skeleton'
  | 'antec-matrix'
  | 'hyte-fp12'
  | 'icemyst'
  | 'bq-lp'
  | 'kaze-flex'
  | 'silent-wings-elite'
  | 'dark-rock-6'
  | 'dark-rock-pro-6'
  | 'light-wings-pro-io'
  | 'light-wings-pro-io-3'
  | 'sl-v2'
  | 'sl-inf'
  | 'tl'
  | 'tl-r'
  | 'tl-lcd';

export type FanLookId =
  | MeasuredLookId
  | 'air-fusion'
  | 'air-fusion-3'
  // Fans that come with an AIO (see AIO_FAN_LOOKS):;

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
  'tl-r': { sizes: [120, 140], depth: { 120: 28, 140: 28 } },
  'tl-lcd': { sizes: [120, 140], depth: { 120: 28, 140: 28 } },
  // TRYX sells the ROTA SL ARGB in 140 too (the PANORAMA 280 comes with them).
  'rota-sl': { sizes: [120, 140] },
  'rota-pro': { sizes: [120], unlit: 1 },
  'air-fusion': { sizes: [120], depth: { 120: 28 } },
  'light-wings': { sizes: [120, 140] },
  'light-wings-7': { sizes: [120, 140] },
  'light-wings-r': { sizes: [140] },
  fobr: { sizes: [120], uni: 3 },
  'air-fusion-3': { sizes: [120], depth: { 120: 28 }, uni: 3 },
  rx120: { sizes: [120, 140] },
  qx120: { sizes: [120, 140] },
  lx120: { sizes: [120, 140] },
  lx360: { sizes: [120], uni: 3 },
  'rx360-ii': { sizes: [120], depth: { 120: 26 }, uni: 3 },
  // Cooler Master SickleFlow Edge: one frame for the radiator's two or three fans, 26.5 mm thick.
  'sickleflow-edge-2': { sizes: [120], depth: { 120: 26.5 }, uni: 2 },
  'sickleflow-edge-3': { sizes: [120], depth: { 120: 26.5 }, uni: 3 },
  'core-nex-fan': { sizes: [120] },
  // The one-piece fans on ASUS's Prime LC and TUF Gaming LC III.
  'asus-prime-2': { sizes: [120], uni: 2 },
  'asus-prime-3': { sizes: [120], uni: 3 },
  'asus-tuf-2': { sizes: [120], depth: { 120: 26.6 }, uni: 2 },
  'asus-tuf-3': { sizes: [120], depth: { 120: 26.6 }, uni: 3 },
  'rog-strix-af12s': { sizes: [120] },
  'apex-metal': { sizes: [120], unlit: 1 },
  'rog-ryujin': { sizes: [120] },
  'rog-ryujin-x': { sizes: [120], depth: { 120: 30 } },
  d30: { sizes: [120, 140], depth: { 120: 30, 140: 30 } },
  's25-3': { sizes: [120], uni: 3 },
  'p12-argb': { sizes: [120, 140], depth: { 140: 27 } },
  'swafan-ex': { sizes: [120, 140] },
  'toughfan-ex': { sizes: [120, 140] },
  toughfan: { sizes: [120, 140], unlit: 1 },
  'toughfan-pro': { sizes: [120, 140], unlit: 1 },
  'toughfan-ex-pro': { sizes: [120, 140], unlit: 1 },
  'toughfan-rgb': { sizes: [120, 140] },
  pf120: { sizes: [120], unlit: 1, depth: { 120: 28 } },
  'p14-slim': { sizes: [140], unlit: 1, depth: { 140: 16 } },
  'tt-uni': { sizes: [120], uni: 3 },
  'tl-p12': { sizes: [120], unlit: 1 },
  'tl-p12-s': { sizes: [120] },
  'tl-h12': { sizes: [120], depth: { 120: 28 } },
  'tr-arc': { sizes: [120] },
  'tl-m12q': { sizes: [120] },
  'galahad-rgb': { sizes: [120, 140] },
  'f240-core': { sizes: [120, 140], depth: { 120: 26, 140: 26 }, uni: 2 },
  'f360-core': { sizes: [120, 140], depth: { 120: 26, 140: 26 }, uni: 3 },
  'f240-rgb-core': { sizes: [120, 140], uni: 2 },
  'f360-rgb-core': { sizes: [120, 140], uni: 3 },
  'f360-rgb': { sizes: [120, 140], uni: 3 },
  f360p: { sizes: [120, 140], uni: 3, unlit: 1 },
  fk120: { sizes: [120], unlit: 1 },
  'fk120-argb': { sizes: [120] },
  fc120: { sizes: [120] },
  'fk120-argb-grey': { sizes: [120] },
  fd12: { sizes: [120], unlit: 1 },
  'fd12-argb': { sizes: [120, 140] },
  'fl12-se': { sizes: [120] },
  'ch690-lcd': { sizes: [140] },
  f120p: { sizes: [120, 140], unlit: 1 },
  f120q: { sizes: [120, 140], unlit: 1 },
  'f120-rgb': { sizes: [120, 140] },
  f120x: { sizes: [120, 140], depth: { 120: 30, 140: 30 } },
  f120u: { sizes: [120, 140] },
  'f120-duo': { sizes: [120, 140] },
  'sickleflow-edge': { sizes: [120] },
  'mobius-120p': { sizes: [120, 140] },
  'm25-rgb': { sizes: [120, 140] },
  m25: { sizes: [120, 140], unlit: 1 },
  'light-wings-lx': { sizes: [120, 140] },
  'tl-c12b-s': { sizes: [120] },
  'tl-e12b-s': { sizes: [120] },
  'msi-argb': { sizes: [120] },
  cycloblade7: { sizes: [120] },
  cycloblade9: { sizes: [120] },
  'rs120-black': { sizes: [120, 140], unlit: 1 },
  'hydroshift-r': { sizes: [120], depth: { 120: 28 } },
  'galahad-p28': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  // The P12 PWM PST is the P14 PWM PST's smaller sister.
  p14: { sizes: [120, 140], depth: { 140: 27 }, unlit: 1 },
  'p12-max': { sizes: [120, 140], depth: { 140: 27 }, unlit: 1 },
  'p12-max-argb': { sizes: [120] },
  'p12-slim': { sizes: [120], depth: { 120: 15 }, unlit: 1 },
  'p12-pro': { sizes: [120, 140], depth: { 140: 27 }, unlit: 1 },
  'p12-pro-argb': { sizes: [120, 140], depth: { 140: 27 } },
  'bionix-p': { sizes: [120, 140], depth: { 120: 26, 140: 28 } },
  momentum: { sizes: [120, 140], unlit: 1 },
  'momentum-rgb': { sizes: [120, 140] },
  'p12-pro-rev': { sizes: [120, 140], depth: { 120: 27, 140: 30 }, unlit: 1 },
  'silent-wings-3': { sizes: [120], unlit: 1, depth: { 120: 22 } },
  'shadow-wings-2': { sizes: [135], unlit: 1, depth: { 135: 22 } },
  'pure-rock-slim-3': { sizes: [100], unlit: 1 },
  'silent-wings-4': { sizes: [120, 140], unlit: 1 },
  'silent-wings-pro-4': { sizes: [120, 140], unlit: 1 },
  'pure-wings-3': { sizes: [120, 140], unlit: 1 },
  'pure-wings-3-r': { sizes: [120], unlit: 1 },
  p28: { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-wireless': { sizes: [120], depth: { 120: 28 } },
  'tl-lcd-wireless': { sizes: [120], depth: { 120: 28 } },
  'sl-wireless': { sizes: [120], depth: { 120: 28 } },
  'sl-wireless-lcd': { sizes: [120], depth: { 120: 28 } },
  'cl-wireless': { sizes: [120], depth: { 120: 28 } },
  t30: { sizes: [120, 140], depth: { 120: 30, 140: 30 }, unlit: 1 },
  rs120: { sizes: [120, 140] },
  'rs120-max': { sizes: [120], depth: { 120: 30 }, unlit: 1 },
  'rx-max': { sizes: [120, 140], depth: { 120: 30, 140: 30 }, unlit: 1 },
  'rx-max-rgb': { sizes: [120, 140], depth: { 120: 30, 140: 30 } },
  'lx120-r': { sizes: [120, 140] },
  'rs120-r': { sizes: [120] },
  'rs140-max': { sizes: [140], depth: { 140: 30 }, unlit: 1 },
  'tl-c12c': { sizes: [120], unlit: 1 },
  'tl-c12c-s': { sizes: [120] },
  'tl-c12c-v1': { sizes: [120], unlit: 1 },
  'tl-9015': { sizes: [92], depth: { 92: 15 }, unlit: 1 },
  'tl-9015-grey': { sizes: [92], depth: { 92: 15 }, unlit: 1 },
  'tl-9015-red': { sizes: [92], depth: { 92: 15 }, unlit: 1 },
  'tl-c12015': { sizes: [120], depth: { 120: 15 }, unlit: 1 },
  'tl-c12015-grey': { sizes: [120], depth: { 120: 15 }, unlit: 1 },
  'tl-c12015-s': { sizes: [120], depth: { 120: 15 } },
  'tl-d12': { sizes: [120], unlit: 1 },
  'tl-c12-pro': { sizes: [120], unlit: 1 },
  'tl-c12w': { sizes: [120], unlit: 1 },
  'tl-c12c-x28': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-c12c-x28-s': { sizes: [120], depth: { 120: 28 } },
  'tl-k12': { sizes: [120] },
  'tl-k12-r9': { sizes: [120], depth: { 120: 28 } },
  'tl-h12-x28': { sizes: [120, 130], depth: { 120: 28, 130: 28 }, unlit: 1 },
  'tl-h12-r9': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  'tl-n12-r9': { sizes: [120], unlit: 1 },
  'tl-h12-15': { sizes: [120], depth: { 120: 15 }, unlit: 1 },
  'tl-e12b-v2': { sizes: [120], unlit: 1 },
  'hyper-212': { sizes: [120], unlit: 1 },
  'mobius-120': { sizes: [120], unlit: 1 },
  'mf120-halo2': { sizes: [120] },
  'id-a620': { sizes: [120], unlit: 1 },
  'ak-g2': { sizes: [120], depth: { 120: 28 }, unlit: 1 },
  ag300: { sizes: [92], unlit: 1 },
  'cm-92': { sizes: [92], unlit: 1 },
  'sickleflow-argb': { sizes: [120] },
  'silencio-120': { sizes: [120], unlit: 1 },
  'mobius-navy': { sizes: [120, 135], unlit: 1 },
  'id-tf12': { sizes: [120], unlit: 1 },
  'id-tf12-argb': { sizes: [120] },
  'id-af127': { sizes: [120], depth: { 120: 27 } },
  'id-is67': { sizes: [120], depth: { 120: 15 }, unlit: 1 },
  'id-a720': { sizes: [140], unlit: 1 },
  'tl-uc36': { sizes: [120], uni: 3 },
  'tl-ub36': { sizes: [120], uni: 3 },
  'tl-uc24': { sizes: [120], uni: 2 },
  'tl-ub24': { sizes: [120], uni: 2 },
  'id-af125': { sizes: [120], unlit: 1 },
  'wonder-tornado': { sizes: [120], unlit: 1 },
  'id-214': { sizes: [120] },
  // Fans that only come with a case here.
  ct: { sizes: [120, 140], unlit: 1 },
  'ct-argb': { sizes: [120, 140] },
  'argb-lite': { sizes: [120] },
  aspect: { sizes: [120, 140], unlit: 1 },
  'aspect-rgb': { sizes: [120, 140] },
  'aspect-12x': { sizes: [120], unlit: 1 },
  'aspect-12x-rgb': { sizes: [120] },
  'dynamic-x2': { sizes: [120, 140], unlit: 1 },
  'dynamic-x2-18': { sizes: [180], depth: { 180: 38 }, unlit: 1 },
  prisma: { sizes: [140] },
  'prisma-18': { sizes: [180], depth: { 180: 38 } },
  'm25-1': { sizes: [120, 140], unlit: 1 },
  'm25-1-rgb': { sizes: [120, 140] },
  'sp120-elite': { sizes: [120, 140], unlit: 1 },
  'case-argb': { sizes: [120, 140, 160, 170, 180, 200] },
  'cg-t12': { sizes: [120], unlit: 1 },
  'pure-wings-2': { sizes: [120, 140], unlit: 1 },
  'm25-rgb-30': { sizes: [120], depth: { 120: 30 } },
  'antec-symphony': { sizes: [120] },
  'antec-skeleton': { sizes: [120] },
  'antec-matrix': { sizes: [120], uni: 3 },
  'hyte-fp12': { sizes: [120], unlit: 1, depth: { 120: 32 } },
  icemyst: { sizes: [120] },
  'bq-tf': { sizes: [135], unlit: 1, depth: { 135: 22 } },
  'bq-lp': { sizes: [92], unlit: 1, depth: { 92: 15 } },
  'kaze-flex': { sizes: [120], unlit: 1 },
  'silent-wings-elite': { sizes: [135], unlit: 1 },
  'dark-rock-6': { sizes: [135], unlit: 1 },
  'light-wings-pro-io': { sizes: [120, 140], depth: { 120: 28, 140: 28 } },
  'light-wings-pro-io-3': { sizes: [120, 140], depth: { 120: 28, 140: 28 }, uni: 3 },
  'dark-rock-pro-6': { sizes: [120], unlit: 1 },
};

/**
 * Catalogue slug -> look. Pack and reverse-blade versions of a fan look the same from the front. Colour items are
 * listed by their first colour's slug (see colourItems.ts); the other colours share the look.
 */
export const FAN_LOOKS: Record<string, FanLookId> = {
  'fan-lian-li-uni-fan-sl-v2-120': 'sl-v2',
  'fan-lian-li-uni-fan-sl-v2-120-3-pack': 'sl-v2',
  'fan-lian-li-uni-fan-sl-v2-140': 'sl-v2',
  'fan-lian-li-uni-fan-sl-inf-120': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-120-3-pack': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-120-reverse-blade': 'sl-inf',
  'fan-lian-li-uni-fan-sl-inf-140': 'sl-inf',
  'fan-lian-li-uni-fan-tl-120': 'tl',
  'fan-lian-li-uni-fan-tl-120-3-pack': 'tl',
  'fan-lian-li-uni-fan-tl-140': 'tl',
  'fan-lian-li-uni-fan-tl-120-reverse': 'tl-r',
  'fan-lian-li-uni-fan-tl-120-reverse-3-pack': 'tl-r',
  'fan-lian-li-uni-fan-tl-140-reverse': 'tl-r',
  'fan-lian-li-uni-fan-tl-lcd-120': 'tl-lcd',
  'fan-lian-li-uni-fan-tl-lcd-120-3-pack': 'tl-lcd',
  'fan-tryx-rota-sl-argb-120': 'rota-sl',
  'fan-tryx-rota-sl-argb-120-reverse': 'rota-sl',
  'fan-tryx-rota-pro-120': 'rota-pro',
  'fan-formula-v-line-air-fusion-1': 'air-fusion',
  'fan-formula-v-line-air-fusion-1-reverse': 'air-fusion',
  'fan-be-quiet-light-wings-120mm-pwm-high-speed-3-pack': 'light-wings',
  'fan-be-quiet-light-wings-120mm-pwm': 'light-wings-7',
  'fan-be-quiet-light-wings-120mm-pwm-3-pack': 'light-wings-7',
  'fan-be-quiet-light-wings-120mm-pwm-high-speed': 'light-wings',
  'fan-be-quiet-light-wings-140mm-pwm': 'light-wings-7',
  'fan-be-quiet-light-wings-140mm-pwm-3-pack': 'light-wings-7',
  'fan-be-quiet-light-wings-140mm-pwm-high-speed': 'light-wings',
  'fan-be-quiet-light-wings-140mm-pwm-high-speed-3-pack': 'light-wings',
  'fan-be-quiet-light-wings-140mm-pwm-reverse': 'light-wings-r',
  'fan-be-quiet-light-wings-lx-120mm-pwm-high-speed-3-pack': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-120mm-pwm-3-pack': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-120mm-pwm-reverse': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-140mm-pwm-high-speed-3-pack': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-140mm-pwm': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-140mm-pwm-3-pack': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-140mm-pwm-reverse-3-pack': 'light-wings-lx',
  'fan-be-quiet-silent-wings-4-120mm-pwm': 'silent-wings-4',
  'fan-be-quiet-silent-wings-4-140mm-pwm': 'silent-wings-4',
  'fan-be-quiet-pure-wings-3-120mm-pwm-3-pack': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-120mm-pwm-high-speed': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-120mm-pwm-high-speed-3-pack': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-120mm-pwm-reverse-3-pack': 'pure-wings-3-r',
  'fan-be-quiet-pure-wings-3-140mm-pwm-3-pack': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-140mm-pwm-high-speed-3-pack': 'pure-wings-3',
  'fan-tryx-fobr-argb-360': 'fobr',
  'fan-formula-v-line-air-fusion-3': 'air-fusion-3',
  'fan-formula-v-line-air-fusion-3-reverse': 'air-fusion-3',
  'fan-phanteks-d30-120': 'd30',
  'fan-phanteks-d30-140': 'd30',
  'fan-arctic-p12-pwm-pst-a-rgb-0db': 'p12-argb',
  'fan-arctic-p14-pwm-pst-a-rgb': 'p12-argb',
  'fan-arctic-p14-pwm-pst': 'p14',
  'fan-arctic-p12-max': 'p12-max',
  'fan-arctic-p12-max-5-pack': 'p12-max',
  'fan-arctic-p14-max': 'p12-max',
  'fan-arctic-p12-pwm-pst': 'p14',
  'fan-arctic-p12-slim-pwm-pst': 'p12-slim',
  'fan-arctic-bionix-p12-a-rgb': 'bionix-p',
  'fan-arctic-bionix-p14-a-rgb': 'bionix-p',
  'fan-fractal-design-momentum-12': 'momentum',
  'fan-fractal-design-momentum-14': 'momentum',
  'fan-fractal-design-momentum-12-rgb': 'momentum-rgb',
  'fan-fractal-design-momentum-14-rgb': 'momentum-rgb',
  'fan-arctic-p12-pro': 'p12-pro',
  'fan-arctic-p12-pro-pst': 'p12-pro',
  'fan-arctic-p14-pro-pst': 'p12-pro',
  'fan-arctic-p12-pro-a-rgb': 'p12-pro-argb',
  'fan-arctic-p14-pro-a-rgb': 'p12-pro-argb',
  'fan-arctic-p14-pro-reverse': 'p12-pro-rev',
  'fan-arctic-p12-pro-a-rgb-ln': 'p12-pro-argb',
  'fan-arctic-p12-pro-reverse': 'p12-pro-rev',
  'fan-arctic-p12-pro-reverse-3-pack': 'p12-pro-rev',
  'fan-be-quiet-silent-wings-4-140mm-pwm-high-speed': 'silent-wings-4',
  'fan-be-quiet-silent-wings-4-120mm-pwm-high-speed': 'silent-wings-4',
  'fan-be-quiet-silent-wings-pro-4-120mm-pwm': 'silent-wings-pro-4',
  'fan-be-quiet-light-wings-lx-120mm-pwm-high-speed': 'light-wings-lx',
  'fan-be-quiet-light-wings-lx-140mm-pwm-high-speed': 'light-wings-lx',
  'fan-be-quiet-light-wings-pro-io-120mm': 'light-wings-pro-io',
  'fan-be-quiet-light-wings-pro-io-140mm': 'light-wings-pro-io',
  'fan-be-quiet-light-wings-pro-io-360mm': 'light-wings-pro-io-3',
  'fan-be-quiet-light-wings-pro-io-420mm': 'light-wings-pro-io-3',
  'fan-be-quiet-light-wings-pro-io-360mm-reverse': 'light-wings-pro-io-3',
  'fan-be-quiet-light-wings-pro-io-420mm-reverse': 'light-wings-pro-io-3',
  'fan-be-quiet-silent-wings-pro-4-140mm-pwm': 'silent-wings-pro-4',
  'fan-be-quiet-pure-wings-3-120mm-pwm': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-140mm-pwm': 'pure-wings-3',
  'fan-be-quiet-pure-wings-3-140mm-pwm-high-speed': 'pure-wings-3',
  'fan-lian-li-uni-fan-p28-120': 'p28',
  'fan-lian-li-uni-fan-p28-120-3-pack': 'p28',
  'fan-lian-li-uni-fan-tl-120-wireless-3-pack': 'tl-wireless',
  'fan-lian-li-uni-fan-tl120-lcd-wireless-3-pack': 'tl-lcd-wireless',
  'fan-lian-li-uni-fan-sl-wireless-120-3-pack': 'sl-wireless',
  'fan-lian-li-uni-fan-sl-wireless-lcd-120-3-pack': 'sl-wireless-lcd',
  'fan-lian-li-uni-fan-cl-wireless-120-3-pack': 'cl-wireless',
  'fan-phanteks-t30-120': 't30',
  'fan-phanteks-t30-120-3-pack': 't30',
  'fan-phanteks-t30-140': 't30',
  'fan-corsair-rs120-argb-3-pack': 'rs120',
  'fan-corsair-rs120-argb': 'rs120',
  'fan-corsair-rs120': 'rs120-black',
  'fan-corsair-rs120-3-pack': 'rs120-black',
  'fan-corsair-rs140': 'rs120-black',
  'fan-corsair-rs120-max': 'rs120-max',
  'fan-corsair-rs120-max-3-pack': 'rs120-max',
  'fan-corsair-rs140-max': 'rs140-max',
  'fan-corsair-rs120-r-argb-reverse-3-pack': 'rs120-r',
  'fan-corsair-icue-link-lx120-rgb': 'lx120',
  'fan-corsair-icue-link-lx140-rgb': 'lx120',
  'fan-corsair-icue-link-lx120-r-rgb-reverse': 'lx120-r',
  'fan-corsair-icue-link-lx120-r-rgb-reverse-3-pack': 'lx120-r',
  'fan-corsair-icue-link-lx140-r-rgb-reverse': 'lx120-r',
  'fan-corsair-icue-link-rx120-max': 'rx-max',
  'fan-corsair-icue-link-rx140-max': 'rx-max',
  'fan-corsair-icue-link-rx140-max-rgb': 'rx-max-rgb',
  'fan-corsair-rs140-max-2-pack': 'rs140-max',
  'fan-corsair-icue-link-rx120-rgb-3-pack': 'rx120',
  'fan-corsair-icue-link-rx140-rgb-2-pack': 'rx120',
  'fan-corsair-icue-link-rx120-ii-rgb': 'rx120',
  'fan-corsair-icue-link-lx120-rgb-3-pack': 'lx120',
  'fan-corsair-icue-link-qx120-rgb-3-pack': 'qx120',
  'fan-thermalright-tl-c12c-x3-3-pack': 'tl-c12c',
  'fan-nzxt-f120p': 'f120p',
  'fan-nzxt-f140p': 'f120p',
  'fan-nzxt-f120q': 'f120q',
  'fan-nzxt-f140q': 'f120q',
  'fan-nzxt-f120-rgb': 'f120-rgb',
  'fan-nzxt-f140-rgb': 'f120-rgb',
  'fan-nzxt-f120x': 'f120x',
  'fan-nzxt-f140x': 'f120x',
  'fan-nzxt-f120u': 'f120u',
  'fan-nzxt-f140u': 'f120u',
  'fan-nzxt-f120-rgb-duo': 'f120-duo',
  'fan-nzxt-f240-rgb-core': 'f240-rgb-core',
  'fan-nzxt-f280-rgb-core': 'f240-rgb-core',
  'fan-nzxt-f360-rgb': 'f360-rgb',
  'fan-nzxt-f420-rgb': 'f360-rgb',
  'fan-nzxt-f360-rgb-core': 'f360-rgb-core',
  'fan-nzxt-f420-rgb-core': 'f360-rgb-core',
  'fan-deepcool-fc120-3-in-1': 'fc120',
  'fan-deepcool-fd12-3-in-1': 'fd12',
  'fan-deepcool-fd12-argb-3-in-1': 'fd12-argb',
  'fan-deepcool-fd14-argb': 'fd12-argb',
  'fan-deepcool-fl12-se-3-in-1': 'fl12-se',
  'fan-deepcool-fk120-3-in-1': 'fk120',
  'fan-phanteks-m25-120-gen2': 'm25',
  'fan-phanteks-m25-140-gen2': 'm25',
  'fan-phanteks-m25-120-gen2-d-rgb': 'm25-rgb',
  'fan-phanteks-m25-140-gen2-d-rgb': 'm25-rgb',
  'fan-cooler-master-sickleflow-edge-120-argb': 'sickleflow-edge',
  'fan-cooler-master-mobius-120p-argb': 'mobius-120p',
  'fan-cooler-master-mobius-140p-argb': 'mobius-120p',
  'fan-cooler-master-mobius-120-black-edition': 'mobius-120',
  'fan-thermaltake-swafan-ex12-argb-3-pack': 'swafan-ex',
  'fan-thermalright-tl-c12c-s': 'tl-c12c-s',
  'fan-thermalright-tl-c12-pro': 'tl-c12-pro',
  'fan-thermalright-tl-h12-x28': 'tl-h12-x28',
  'fan-thermalright-tl-h12-x28-r9': 'tl-h12-r9',
  'fan-thermalright-tl-k12-x28-r9': 'tl-k12-r9',
  'fan-thermalright-tl-c12c-x28': 'tl-c12c-x28',
  'fan-thermalright-tl-c12015': 'tl-c12015-grey',
  'fan-thermalright-tl-c12015b': 'tl-c12015',
  'fan-thermalright-tl-c12015w-s': 'tl-c12015-s',
  'fan-thermalright-tl-d12b': 'tl-d12',
  'fan-thermalright-tl-m12q-x3': 'tl-m12q',
  'fan-thermalright-tl-m12qr-x3': 'tl-m12q',
  'fan-thermalright-tl-uc36': 'tl-uc36',
  'fan-thermalright-tl-ub36': 'tl-ub36',
  'fan-thermalright-tl-uc24': 'tl-uc24',
  'fan-thermalright-tl-ub24': 'tl-ub24',
  'fan-thermaltake-toughfan-12-white': 'toughfan',
  'fan-thermaltake-toughfan-14-white': 'toughfan',
  'fan-thermaltake-toughfan-12-pro': 'toughfan-pro',
  'fan-thermaltake-toughfan-14-pro': 'toughfan-pro',
  'fan-thermaltake-toughfan-12-rgb-3-pack': 'toughfan-rgb',
  'fan-thermaltake-toughfan-14-rgb-3-pack': 'toughfan-rgb',
  'fan-thermaltake-toughfan-ex12-pro-3-pack': 'toughfan-ex-pro',
  'fan-thermaltake-toughfan-ex14-pro-3-pack': 'toughfan-ex-pro',
  'fan-thermaltake-toughfan-ex-120-argb-3-pack': 'toughfan-ex',
  'fan-thermaltake-toughfan-ex-140-argb-3-pack': 'toughfan-ex',
  'fan-asus-proart-pf120': 'pf120',
  'fan-asus-proart-pf120-3-pack': 'pf120',
  'fan-arctic-p14-slim-pwm-pst': 'p14-slim',
};

/**
 * The fans an AIO comes with, by cooler slug, drawn on its radiator in their own look (from the maker's spec and
 * product photos in the AIO looks sheet, see docs/AIO_LOOKS.md). A colour that comes with other fans is listed too. A fan model picked for that position still wins.
 */
export const AIO_FAN_LOOKS: Record<string, FanLookId> = {
  'cool-tryx-holo-argb-360': 'fobr',
  'cool-tryx-panorama-argb-240': 'rota-sl',
  'cool-tryx-panorama-argb-280': 'rota-sl',
  'cool-tryx-panorama-argb-360': 'rota-sl',
  'cool-tryx-panorama-se-360': 'rota-sl',
  'cool-tryx-panorama-se-v2-360': 'fobr',
  'cool-tryx-stage-argb-360': 'rota-sl',
  'cool-thermaltake-magfloe-360-ultra-argb-sync': 'swafan-ex',
  'cool-thermaltake-magfloe-420-ultra-argb-sync': 'swafan-ex',
  'cool-thermaltake-magcurve-360-ultra-argb-sync': 'toughfan-ex',
  'cool-thermaltake-th360-v3-ultra-argb-sync': 'tt-uni',
  'cool-thermaltake-lb360-ultra-argb-sync': 'tt-uni',
  'cool-thermalright-frozen-warframe-240-black': 'tl-p12',
  'cool-thermalright-frozen-warframe-360-black': 'tl-p12',
  'cool-thermalright-frozen-warframe-pro-360': 'tl-p12-s',
  'cool-thermalright-grand-vision-240': 'tl-h12',
  'cool-thermalright-grand-vision-360': 'tl-h12',
  'cool-thermalright-hyper-vision-360': 'tr-arc',
  'cool-thermalright-trofeo-vision-360': 'tl-ub36',
  'cool-thermalright-wonder-vision-360': 'tl-ub36',
  'cool-thermalright-core-matrix-240-vision': 'tl-m12q',
  'cool-thermalright-core-matrix-360-vision': 'tl-m12q',
  'cool-lian-li-galahad-ii-lcd-280': 'galahad-rgb',
  'cool-lian-li-galahad-ii-lcd-360': 'galahad-rgb',
  'cool-lian-li-galahad-ii-lcd-360-sl-inf': 'sl-inf',
  'cool-lian-li-hydroshift-ii-lcd-c-360tl': 'tl',
  'cool-lian-li-hydroshift-ii-lcd-s-360tl': 'tl',
  'cool-lian-li-hydroshift-ii-lcd-c-360cl': 'cl-wireless',
  'cool-lian-li-hydroshift-ii-lcd-s-360cl': 'cl-wireless',
  'cool-lian-li-hydroshift-ii-oled-curved-360tl': 'tl',
  'cool-corsair-icue-link-titan-240-rx-rgb': 'rx120',
  'cool-corsair-icue-link-titan-280-rx-rgb': 'rx120',
  'cool-corsair-icue-link-titan-360-rx-rgb': 'rx120',
  'cool-corsair-icue-link-titan-240-rx-lcd': 'rx120',
  'cool-corsair-icue-link-titan-360-rx-lcd': 'rx120',
  'cool-corsair-icue-link-titan-ii-360-rx-rgb': 'rx360-ii',
  'cool-corsair-icue-link-titan-ii-360-rx-lcd': 'rx360-ii',
  'cool-corsair-icue-link-titan-ii-ultra-360-lx-lcd': 'lx360',
  'cool-corsair-icue-link-titan-420-rx-rgb': 'rx120',
  'cool-arctic-liquid-freezer-iii-240': 'p14',
  'cool-arctic-liquid-freezer-iii-280': 'p14',
  'cool-arctic-liquid-freezer-iii-360': 'p14',
  'cool-arctic-liquid-freezer-iii-420': 'p14',
  'cool-arctic-liquid-freezer-iii-pro-240': 'p12-pro',
  'cool-arctic-liquid-freezer-iii-pro-280': 'p12-pro',
  'cool-arctic-liquid-freezer-iii-pro-360': 'p12-pro',
  'cool-arctic-liquid-freezer-iii-pro-240-white': 'p12-pro-argb',
  'cool-arctic-liquid-freezer-iii-pro-280-white': 'p12-pro-argb',
  'cool-arctic-liquid-freezer-iii-pro-360-white': 'p12-pro-argb',
  'cool-arctic-liquid-freezer-iii-240-white': 'p12-argb',
  'cool-arctic-liquid-freezer-iii-280-white': 'p12-argb',
  'cool-arctic-liquid-freezer-iii-360-white': 'p12-argb',
  'cool-arctic-liquid-freezer-iii-420-white': 'p12-argb',
  'cool-arctic-liquid-freezer-iii-pro-420-a-rgb': 'p12-pro-argb',
  'cool-cooler-master-masterliquid-240-atmos-ii': 'sickleflow-edge-2',
  'cool-cooler-master-masterliquid-360-atmos-ii': 'sickleflow-edge-3',
  'cool-cooler-master-masterliquid-240-atmos-ii-lcd': 'sickleflow-edge-2',
  'cool-cooler-master-masterliquid-360-atmos-ii-lcd': 'sickleflow-edge-3',
  'cool-cooler-master-masterliquid-240l-core-argb': 'sickleflow-argb',
  'cool-cooler-master-masterliquid-240l-core-argb-white': 'sickleflow-argb',
  'cool-cooler-master-masterliquid-360l-core-argb': 'sickleflow-argb',
  'cool-cooler-master-masterliquid-360l-core-argb-white': 'sickleflow-argb',
  'cool-cooler-master-masterliquid-240-atmos': 'sickleflow-edge',
  'cool-cooler-master-masterliquid-240-atmos-white': 'sickleflow-edge',
  'cool-cooler-master-masterliquid-360-atmos': 'sickleflow-edge',
  'cool-cooler-master-masterliquid-360-atmos-white': 'sickleflow-edge',
  'cool-cooler-master-masterliquid-240-core-nex': 'core-nex-fan',
  'cool-cooler-master-masterliquid-360-core-nex': 'core-nex-fan',
  'cool-cooler-master-masterliquid-240-core-nex-digital': 'core-nex-fan',
  'cool-cooler-master-masterliquid-360-core-nex-digital': 'core-nex-fan',
  'cool-asus-prime-lc-240-argb': 'asus-prime-2',
  'cool-asus-prime-lc-360-argb': 'asus-prime-3',
  'cool-asus-tuf-gaming-lc-iii-240-argb': 'asus-tuf-2',
  'cool-asus-tuf-gaming-lc-iii-360-argb': 'asus-tuf-3',
  'cool-asus-rog-strix-lc-iii-240-argb': 'rog-strix-af12s',
  'cool-asus-rog-strix-lc-iii-360-argb': 'rog-strix-af12s',
  'cool-asus-rog-strix-lc-iii-360-argb-lcd': 'rog-strix-af12s',
  'cool-asus-proart-lc-360': 'apex-metal',
  'cool-asus-rog-ryujin-iii-240-argb': 'rog-ryujin',
  'cool-asus-rog-ryujin-iii-360-argb': 'rog-ryujin',
  'cool-asus-rog-ryujin-iii-360-argb-extreme': 'rog-ryujin-x',
  'cool-be-quiet-silent-loop-3-240mm': 'silent-wings-4',
  'cool-be-quiet-silent-loop-3-360mm': 'silent-wings-4',
  'cool-be-quiet-silent-loop-3-420mm': 'silent-wings-4',
  'cool-be-quiet-pure-loop-3-240mm': 'pure-wings-3',
  'cool-be-quiet-pure-loop-3-280mm': 'pure-wings-3',
  'cool-be-quiet-pure-loop-3-360mm': 'pure-wings-3',
  'cool-be-quiet-pure-loop-3-lx-240mm': 'light-wings-lx',
  'cool-be-quiet-pure-loop-3-lx-360mm': 'light-wings-lx',
  'cool-be-quiet-light-loop-240mm': 'light-wings-lx',
  'cool-be-quiet-light-loop-io-lcd-240mm': 'light-wings-lx',
  'cool-be-quiet-light-loop-360mm': 'light-wings-lx',
  'cool-be-quiet-light-loop-io-lcd-360mm': 'light-wings-lx',
  'cool-corsair-nautilus-240-rs': 'rs120-black',
  'cool-corsair-nautilus-360-rs': 'rs120-black',
  'cool-corsair-nautilus-240-rs-white': 'rs120',
  'cool-corsair-nautilus-360-rs-white': 'rs120',
  'cool-corsair-nautilus-240-rs-lcd': 'rs120-black',
  'cool-corsair-nautilus-360-rs-lcd': 'rs120-black',
  'cool-deepcool-lt520': 'fk120',
  'cool-deepcool-lt720': 'fk120',
  'cool-deepcool-lp240': 'fd12-argb',
  'cool-deepcool-lq240': 'fd12-argb',
  'cool-deepcool-lt240-argb': 'fd12-argb',
  'cool-deepcool-mystique-240': 'fd12',
  'cool-deepcool-lm240': 'fl12-se',
  'cool-deepcool-lp360': 'fd12-argb',
  'cool-deepcool-lq360': 'fd12-argb',
  'cool-deepcool-lt360-argb': 'fd12-argb',
  'cool-deepcool-mystique-360': 'fd12',
  'cool-deepcool-lm360': 'fl12-se',
  'cool-deepcool-le240-v2': 'fk120-argb-grey',
  'cool-deepcool-ld240': 'fd12-argb',
  'cool-deepcool-le240-v2-white': 'fk120-argb-grey',
  'cool-deepcool-ld240-white': 'fd12-argb',
  'cool-deepcool-le360-v2': 'fk120-argb-grey',
  'cool-deepcool-ld360': 'fd12-argb',
  'cool-deepcool-le360-v2-white': 'fk120-argb-grey',
  'cool-deepcool-ld360-white': 'fd12-argb',
  'cool-deepcool-ls520-se-digital': 'fk120-argb',
  'cool-deepcool-ls520-se-digital-white': 'fk120-argb',
  'cool-deepcool-ls520-white': 'fk120-argb',
  'cool-deepcool-le520-white': 'fk120-argb',
  'cool-deepcool-lt520-white': 'fk120',
  'cool-deepcool-ls720-se-digital': 'fk120-argb',
  'cool-deepcool-ls720-se-digital-white': 'fk120-argb',
  'cool-deepcool-ls720-white': 'fk120-argb',
  'cool-deepcool-le720-white': 'fk120-argb',
  'cool-deepcool-lt720-white': 'fk120',
  'cool-deepcool-ls720-se-white': 'fk120-argb',
  'cool-deepcool-ls520': 'fk120-argb',
  'cool-deepcool-ls720': 'fk120-argb',
  'cool-deepcool-ls520-se-white': 'fk120-argb',
  'cool-deepcool-le520': 'fk120-argb',
  'cool-deepcool-le720': 'fk120-argb',
  'cool-lian-li-galahad-ii-trinity-240': 'galahad-rgb',
  'cool-lian-li-galahad-ii-trinity-360': 'galahad-rgb',
  'cool-lian-li-galahad-ii-trinity-240-sl-inf': 'sl-inf',
  'cool-lian-li-galahad-ii-trinity-360-sl-inf': 'sl-inf',
  'cool-lian-li-galahad-ii-trinity-performance-360': 'galahad-p28',
  'cool-lian-li-hydroshift-lcd-360s': 'galahad-p28',
  'cool-lian-li-hydroshift-lcd-360r': 'hydroshift-r',
  'cool-lian-li-hydroshift-lcd-360tl': 'tl',
  'cool-msi-mpg-coreliquid-p22-240': 'cycloblade7',
  'cool-msi-mpg-coreliquid-p22-360': 'cycloblade7',
  'cool-msi-mpg-coreliquid-p13-360': 'cycloblade9',
  'cool-msi-mag-coreliquid-a13-240': 'msi-argb',
  'cool-msi-mag-coreliquid-a13-360': 'msi-argb',
  'cool-nzxt-kraken-360': 'f120p',
  'cool-nzxt-kraken-plus-240': 'f120p',
  'cool-nzxt-kraken-elite-240': 'f120p',
  'cool-nzxt-kraken-elite-360': 'f120p',
  'cool-nzxt-kraken-plus-360': 'f120p',
  'cool-nzxt-kraken-plus-280': 'f120p',
  'cool-nzxt-kraken-core-240-rgb': 'f240-core',
  'cool-nzxt-kraken-core-360-rgb': 'f360-core',
  'cool-nzxt-kraken-core-360': 'f360p',
  'cool-nzxt-kraken-core-420': 'f360p',
  'cool-phanteks-glacier-one-360m25g2': 'm25-rgb',
  'cool-phanteks-glacier-one-360m25-lcd': 'm25-rgb-30',
  'cool-hyte-thicc-q60': 'hyte-fp12',
  'cool-antec-symphony-240-argb': 'antec-symphony',
  'cool-antec-symphony-360-argb': 'antec-symphony',
  'cool-antec-skeleton-240-argb': 'antec-skeleton',
  'cool-antec-skeleton-360-argb': 'antec-skeleton',
  'cool-antec-skeleton-matrix-360-argb': 'antec-matrix',
  'cool-silverstone-icemyst-360': 'icemyst',
  'cool-phanteks-glacier-one-360s25-se': 's25-3',
  'cool-phanteks-glacier-one-240d30': 'd30',
  'cool-phanteks-glacier-one-240d30-white': 'd30',
  'cool-phanteks-glacier-one-360d30': 'd30',
  'cool-phanteks-glacier-one-360d30-white': 'd30',
  'cool-phanteks-glacier-one-420d30': 'd30',
  'cool-phanteks-glacier-one-420d30-white': 'd30',
  'cool-nzxt-kraken-plus-240-rgb': 'f240-core',
  'cool-nzxt-kraken-plus-360-rgb': 'f360-core',
  'cool-nzxt-kraken-elite-240-rgb': 'f240-core',
  'cool-nzxt-kraken-elite-280-rgb': 'f240-core',
  'cool-nzxt-kraken-elite-360-rgb': 'f360-core',
  'cool-nzxt-kraken-elite-420-rgb': 'f360-core',
  'cool-thermalright-aqua-elite-240-v3': 'tl-c12b-s',
  'cool-thermalright-aqua-elite-360-v3': 'tl-c12b-s',
  'cool-thermalright-frozen-prism-240-black-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-prism-240-white-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-horizon-240-argb-black-v2': 'tl-c12c-x28-s',
  'cool-thermalright-frozen-horizon-240-argb-white-v2': 'tl-c12c-x28-s',
  'cool-thermalright-frozen-magic-240-argb': 'tl-c12b-s',
  'cool-thermalright-frozen-magic-240-white-argb': 'tl-c12b-s',
  'cool-thermalright-frozen-prism-360-black-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-prism-360-white-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-horizon-360-argb-black-v2': 'tl-c12c-x28-s',
  'cool-thermalright-frozen-horizon-360-argb-white-v2': 'tl-c12c-x28-s',
  'cool-thermalright-frozen-magic-360-argb': 'tl-c12b-s',
  'cool-thermalright-frozen-magic-360-white-argb': 'tl-c12b-s',
  'cool-id-cooling-fx240': 'id-tf12',
  'cool-id-cooling-fx240-white': 'id-tf12',
  'cool-id-cooling-fx240-argb': 'id-tf12-argb',
  'cool-id-cooling-fx240-argb-white': 'id-tf12-argb',
  'cool-id-cooling-fx360': 'id-tf12',
  'cool-id-cooling-fx360-white': 'id-tf12',
  'cool-id-cooling-fx360-argb': 'id-tf12-argb',
  'cool-id-cooling-fx360-argb-white': 'id-tf12-argb',
  'cool-id-cooling-sl240': 'id-af127',
  'cool-id-cooling-sl240-white': 'id-af127',
  'cool-id-cooling-sl360': 'id-af127',
  'cool-id-cooling-sl360-white': 'id-af127',
  'cool-thermalright-frozen-notte-240-black-argb': 'tl-e12b-s',
  'cool-thermalright-frozen-notte-360-black': 'tl-e12b-s',
};

/** The look of the fans this AIO comes with, at the radiator's fan size, or null. */
export function aioFanLookFor(coolerSlug: string | null | undefined, size: number): FanLookId | null {
  const look = coolerSlug ? (AIO_FAN_LOOKS[coolerSlug] ?? AIO_FAN_LOOKS[colourBase(coolerSlug)]) : undefined;
  return look && LOOK_INFO[look].sizes.includes(size) ? look : null;
}

/**
 * The fans that come with a case, where its maker names the model and we have that fan's look: one look for all of its
 * positions, or one for each position. Fans in a size the look isn't made in, and cases left out, get a plain fan: frosted
 * blades that light up if the case's fans do, dark ones if not.
 * Every colour of a case shares its entry.
 */
export const CASE_FAN_LOOKS: Record<string, FanLookId | Record<string, FanLookId>> = {
  'case-nzxt-h2-flow': 'f120q',
  'case-nzxt-h3-flow': 'f120q',
  'case-nzxt-h5-flow-2024': 'f120q',
  'case-nzxt-h5-flow-rgb-2024': { front: 'f360-rgb-core', rear: 'f120q' },
  'case-nzxt-h6-flow': 'f120q',
  'case-nzxt-h7-flow-2024': 'f120q',
  'case-nzxt-h9-flow-2023': 'f120q',
  'case-nzxt-h9-flow-2025': 'f120q',
  'case-nzxt-h9-elite': { side: 'f120-duo', rear: 'f120q' },
  'case-corsair-3500x-argb': 'rs120',
  'case-corsair-frame-4000d-wood-rs': 'rs120-black',
  'case-corsair-frame-4000d-lcd-rs-argb': 'rs120',
  'case-deepcool-ch690-lcd': 'ch690-lcd',
  'case-corsair-frame-4500x': 'rs120-r',
  'case-corsair-frame-4500x-lx-r': 'lx120-r',
  'case-corsair-frame-5000d-rs': 'rs120-black',
  'case-corsair-frame-5000d-wood-rs': 'rs120-black',
  'case-corsair-air-5400-rs-r-argb': 'rs120-r',
  'case-corsair-air-5400-lx-r-rgb': 'lx120-r',
  'case-be-quiet-light-base-500': { side: 'pure-wings-3-r', rear: 'pure-wings-3' },
  'case-be-quiet-light-base-500-lx': 'light-wings-lx',
  'case-be-quiet-light-base-600-lx': 'light-wings-lx',
  'case-be-quiet-light-base-900-fx': 'light-wings-lx',
  'case-be-quiet-pure-base-501-airflow': 'pure-wings-3',
  'case-be-quiet-pure-base-501-dx': 'pure-wings-3',
  'case-be-quiet-shadow-base-800': 'pure-wings-3',
  'case-be-quiet-shadow-base-800-dx': 'pure-wings-3',
  'case-be-quiet-shadow-base-800-fx': 'light-wings-7',
  'case-fractal-design-epoch': 'momentum',
  'case-fractal-design-meshify-3-rgb': 'momentum-rgb',
  'case-fractal-design-meshify-3-xl-rgb': 'momentum-rgb',
  'case-phanteks-eclipse-g400a': 'm25-rgb',
  'case-cooler-master-masterframe-600': 'mobius-120',
  'case-cooler-master-masterframe-600-silver': 'sickleflow-argb',
  'case-cooler-master-haf-500': { rear: 'sickleflow-argb' },
  'case-corsair-3000d-airflow': 'sp120-elite',
  'case-corsair-4000d-airflow': 'sp120-elite',
  'case-corsair-7000d-airflow': 'sp120-elite',
  'case-corsair-frame-5000d-rs-argb': 'rs120',
  'case-be-quiet-silent-base-802': 'pure-wings-2',
  'case-be-quiet-silent-base-802-window': 'pure-wings-2',
  'case-fractal-design-define-7': 'dynamic-x2',
  'case-fractal-design-define-7-compact': 'dynamic-x2',
  'case-fractal-design-define-7-xl': 'dynamic-x2',
  'case-fractal-design-era-2': 'aspect',
  'case-fractal-design-focus-2': 'aspect',
  'case-fractal-design-meshify-2': 'dynamic-x2',
  'case-fractal-design-meshify-2-compact': 'dynamic-x2',
  'case-fractal-design-mood': 'dynamic-x2-18',
  'case-fractal-design-north': 'aspect',
  'case-fractal-design-north-xl': 'aspect',
  'case-fractal-design-pop-2-air': 'aspect-12x',
  'case-fractal-design-pop-2-vision': 'aspect-12x',
  'case-fractal-design-pop-mini-air-rgb': 'aspect-rgb',
  'case-fractal-design-pop-xl-air-rgb': 'aspect-rgb',
  'case-fractal-design-ridge': 'aspect',
  'case-fractal-design-torrent': { front: 'dynamic-x2-18', bottom: 'dynamic-x2' },
  'case-fractal-design-torrent-solid': { front: 'dynamic-x2-18', bottom: 'dynamic-x2' },
  'case-fractal-design-torrent-compact': 'dynamic-x2-18',
  'case-fractal-design-torrent-compact-solid': 'dynamic-x2-18',
  'case-fractal-design-torrent-compact-rgb': 'prisma-18',
  'case-fractal-design-torrent-rgb': { front: 'prisma-18', bottom: 'prisma' },
  'case-fractal-pop-air-rgb': 'aspect-rgb',
  'case-phanteks-eclipse-g370a': 'm25-1-rgb',
  'case-phanteks-xt-pro': 'm25-1',
  'case-phanteks-xt-pro-ultra': 'm25-1-rgb',
  'case-phanteks-xt-view': 'm25-1-rgb',
  'case-phanteks-xt-view-matrix': 'm25-1-rgb',
  'case-thermaltake-ax500': 'ct',
  'case-thermaltake-cte-c700-air': 'ct',
  'case-thermaltake-cte-c700-tg-argb': 'ct-argb',
  'case-thermaltake-cte-c750-air': 'ct',
  'case-thermaltake-cte-c750-tg-argb': 'ct-argb',
  'case-thermaltake-cte-t500-air': 'ct',
  'case-thermaltake-cte-t500-tg-argb': 'ct-argb',
  'case-thermaltake-h570-tg-argb': 'argb-lite',
  'case-thermaltake-s370-ws': 'ct',
  'case-thermaltake-the-tower-200': 'ct',
  'case-thermaltake-the-tower-250': 'ct',
  'case-thermaltake-the-tower-300': 'ct',
  'case-thermaltake-the-tower-600': 'ct',
  'case-thermaltake-v350-tg-argb': 'ct-argb',
  'case-thermaltake-view-270-tg-argb': 'ct-argb',
  'case-thermaltake-view-380-tg-argb': 'argb-lite',
  'case-thermaltake-view-380-ws-argb': 'argb-lite',
  'case-thermaltake-view-390-air': 'ct',
  'case-thermaltake-view-390-tg': 'ct',
};

/** The look of the fans a case came with, for a position they came in. */
export function caseFanLookFor(caseSlug: string | null | undefined, stock: CaseSpecs['stock'] | undefined, zone: string, size: number): FanLookId | null {
  const came = caseSlug ? stock?.find(([id, , mm]) => id === zone && mm === size) : undefined;
  if (!caseSlug || !came) return null;
  const own = CASE_FAN_LOOKS[caseSlug] ?? CASE_FAN_LOOKS[colourBase(caseSlug)];
  const look = typeof own === 'string' ? own : own?.[zone];
  if (look && LOOK_INFO[look].sizes.includes(size)) return look;
  return came[3] === 'rgb' && LOOK_INFO['case-argb'].sizes.includes(size) ? 'case-argb' : null;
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
