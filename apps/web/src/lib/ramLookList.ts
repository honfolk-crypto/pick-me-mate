/**
 * Memory kits the 3D view draws in their line's own look: the heatspreader's top outline, finish and insert, and the
 * light bar. Designs in ramDesigns.ts, drawn by ramStyles.ts; sources in docs/RAM_LOOKS.md. Kept apart so the parts picker can tell which kits have a look without three.js.
 */
import type { Part, RamSpecs } from '@pcbuilder/shared';

export type RamLookId =
  | 'z5'
  | 'z5-neo'
  | 'z-neo-ddr4'
  | 'ripjaws-s5'
  | 'ripjaws-v'
  | 'ripjaws-m5'
  | 'flare-x5'
  | 'dominator-platinum'
  | 'dominator-titanium'
  | 'vengeance-rgb'
  | 'vengeance-rgb-pro'
  | 'vengeance'
  | 'vengeance-lpx'
  | 'fury-beast'
  | 'fury-beast-ddr5'
  | 'fury-beast-rgb'
  | 'fury-renegade'
  | 'crucial-bare'
  | 'crucial-pro'
  | 'crucial-pro-oc'
  | 'lancer'
  | 'lancer-rgb'
  | 'ares-rgb'
  | 'viper-venom'
  | 'delta-rgb'
  | 'vulcan-z';

const RULES: [RegExp, RamLookId][] = [
  [/G\.Skill Trident Z5 Neo/i, 'z5-neo'],
  [/G\.Skill Trident Z5/i, 'z5'],
  [/G\.Skill Trident Z Neo/i, 'z-neo-ddr4'],
  [/G\.Skill Ripjaws S5/i, 'ripjaws-s5'],
  [/G\.Skill Ripjaws V/i, 'ripjaws-v'],
  [/G\.Skill Ripjaws M5/i, 'ripjaws-m5'],
  [/G\.Skill Flare X5/i, 'flare-x5'],
  [/Corsair Dominator Platinum/i, 'dominator-platinum'],
  [/Corsair Dominator Titanium/i, 'dominator-titanium'],
  [/Corsair Vengeance RGB Pro/i, 'vengeance-rgb-pro'],
  [/Corsair Vengeance RGB/i, 'vengeance-rgb'],
  [/Corsair Vengeance LPX/i, 'vengeance-lpx'],
  [/Corsair Vengeance/i, 'vengeance'],
  [/Kingston Fury Beast RGB/i, 'fury-beast-rgb'],
  [/Kingston Fury Beast.*DDR5/i, 'fury-beast-ddr5'],
  [/Kingston Fury Beast/i, 'fury-beast'],
  [/Kingston Fury Renegade/i, 'fury-renegade'],
  [/Crucial Pro Overclocking/i, 'crucial-pro-oc'],
  [/Crucial Pro/i, 'crucial-pro'],
  [/^Crucial \d/i, 'crucial-bare'],
  [/XPG Lancer Blade RGB/i, 'lancer-rgb'],
  [/XPG Lancer/i, 'lancer'],
  [/Lexar ARES RGB/i, 'ares-rgb'],
  [/Patriot Viper Venom/i, 'viper-venom'],
  [/T-Force Delta RGB/i, 'delta-rgb'],
  [/T-Force Vulcan/i, 'vulcan-z'],
];

export function ramLookFor(r: Pick<Part<RamSpecs>, 'brand' | 'name'> | null | undefined): RamLookId | null {
  if (!r) return null;
  const s = `${r.brand} ${r.name}`;
  return RULES.find(([re]) => re.test(s))?.[1] ?? null;
}
