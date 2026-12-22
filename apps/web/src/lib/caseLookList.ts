/**
 * Cases the 3D view draws in their own look: front, top, bottom, both sides, back and inside, measured from the maker's
 * photos and manuals. Models in caseStyles.ts; sources, measurements and guesses in docs/CASE_LOOKS.md.
 * Every other case is drawn from its general look (specs.look): mesh, glass, wood or solid panels.
 */
export type CaseLookId = 'lancool-216' | '4000d-airflow' | 'h5-flow' | 'h6-flow' | 'north';

/** Catalogue slug of each look's first colour; its other colours share the look. */
const SLUGS: Record<string, CaseLookId> = {
  'case-lian-li-lancool-216': 'lancool-216',
  'case-corsair-4000d-airflow': '4000d-airflow',
  'case-nzxt-h5-flow-2024': 'h5-flow',
  'case-nzxt-h6-flow': 'h6-flow',
  'case-fractal-design-north': 'north',
};
const COLOURS = ['white', 'snow-white', 'chalk-white', 'taro-milk', 'strawberry-milk', 'blueberry-milk'];

export function caseLookFor(slug: string | null | undefined): CaseLookId | null {
  if (!slug) return null;
  if (SLUGS[slug]) return SLUGS[slug];
  const c = COLOURS.find((q) => slug.endsWith(`-${q}`) && SLUGS[slug.slice(0, -q.length - 1)]);
  return c ? SLUGS[slug.slice(0, -c.length - 1)]! : null;
}
