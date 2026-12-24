/** The M.2 lines drawn as the real drive, by the start of their slug. Kept apart from the drawings so a page can ask without loading them. */
export const M2_LINES = [
  'samsung-990-evo-plus', 'samsung-990-pro', 'samsung-9100-pro',
  'crucial-p3-plus', 'crucial-p510', 'crucial-t500', 'crucial-t705', 'crucial-p310', 'crucial-t710',
  'kingston-nv3', 'kingston-kc3000', 'kingston-fury-renegade',
  'wd-black-sn850x', 'wd-black-sn8100', 'wd-black-sn7100', 'wd-blue-sn5000',
  'lexar-nm790', 'sk-hynix-platinum-p41',
  // The heatsink one first: its slug starts the same way.
  'seagate-firecuda-530r-heatsink', 'seagate-firecuda-530r',
  'teamgroup-mp44', 'corsair-mp700-elite',
] as const;
export type M2LineId = (typeof M2_LINES)[number];

export const m2LineFor = (slug: string): M2LineId | null => M2_LINES.find((id) => slug.startsWith(`stor-${id}-`)) ?? null;
