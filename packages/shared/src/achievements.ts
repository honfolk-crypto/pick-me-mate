import { checkCompat, effectiveRadPos, isAio, type ResolvedBuild } from './compat';
import type { FanState } from './fans';
import { PRESET_BUILDS } from './presets';
import { currentSlug } from './retired';
import type { BuildData, Category } from './types';

export type AchievementKey = 'save' | 'full' | 'fit' | 'fix' | 'turn' | 'light' | 'air' | 'water' | 'small' | 'three' | 'share' | 'like';

/**
 * How the site knows an achievement was earned:
 * 'build' is worked out from a build's parts and fans, and worked out again on the server;
 * 'account' is counted by the server from what is saved and shared, so it needs a login;
 * 'action' is something done on screen that leaves nothing to check, so the browser's word is taken for it.
 */
export type AchievementProof = 'build' | 'account' | 'action';

export interface Achievement {
  key: AchievementKey;
  name: string;
  /** What to do to earn it. */
  how: string;
  points: number;
  group: 'Building' | '3D view and cooling' | 'Going further';
  proof: AchievementProof;
}

/** Likes a shared build needs, not counting the owner's own. */
export const LIKES_WANTED = 5;
/** Different cases the saved builds need. */
export const CASES_WANTED = 3;

/** Every achievement, in the order the page shows them. Nothing here rewards spending more or writing reviews. */
export const ACHIEVEMENTS: Achievement[] = [
  { key: 'save', name: 'Kept it', how: 'Save a build to your account', points: 10, group: 'Building', proof: 'account' },
  { key: 'full', name: 'Full house', how: 'Choose every part a PC needs', points: 20, group: 'Building', proof: 'build' },
  { key: 'fit', name: 'Perfect fit', how: 'Finish a build with no fit problems', points: 20, group: 'Building', proof: 'build' },
  { key: 'fix', name: 'Sorted', how: 'Swap a part to fix a fit problem', points: 20, group: 'Building', proof: 'action' },
  { key: 'turn', name: 'All the way round', how: 'Drag your build a full circle in 3D', points: 10, group: '3D view and cooling', proof: 'action' },
  { key: 'light', name: 'Light show', how: 'Fit lit fans and pick their colour', points: 10, group: '3D view and cooling', proof: 'build' },
  { key: 'air', name: 'Fresh air', how: 'Finish a build with fans pulling in and pushing out', points: 20, group: '3D view and cooling', proof: 'build' },
  { key: 'water', name: 'Liquid cooled', how: 'Finish a build with a radiator that fits', points: 20, group: '3D view and cooling', proof: 'build' },
  { key: 'small', name: 'Small wonder', how: 'Finish a Mini-ITX build that fits', points: 30, group: 'Going further', proof: 'build' },
  { key: 'three', name: 'Three of a kind', how: 'Save three builds in three different cases', points: 30, group: 'Going further', proof: 'account' },
  { key: 'share', name: 'Show it off', how: 'Share a build in the gallery', points: 20, group: 'Going further', proof: 'account' },
  { key: 'like', name: "Mates' pick", how: `Get ${LIKES_WANTED} likes on a shared build`, points: 30, group: 'Going further', proof: 'account' },
];
export const ACHIEVEMENT_KEYS = ACHIEVEMENTS.map((a) => a.key) as [AchievementKey, ...AchievementKey[]];
/** The ones the browser is trusted on. */
export const ACTION_KEYS: AchievementKey[] = ACHIEVEMENTS.filter((a) => a.proof === 'action').map((a) => a.key);

/** Level 1 is where everyone starts. */
export const LEVELS: { name: string; at: number }[] = [
  { name: 'Starter', at: 0 },
  { name: 'Tinkerer', at: 40 },
  { name: 'Builder', at: 90 },
  { name: 'Rig Master', at: 150 },
  { name: 'Legend', at: 210 },
];

export interface LevelInfo {
  /** 1 to 5. */
  level: number;
  name: string;
  points: number;
  /** The level after this one, or null at the top. */
  next: { level: number; name: string; toGo: number } | null;
  /** How far through this level, 0 to 1. */
  progress: number;
}

export function levelFor(keys: Iterable<string>): LevelInfo {
  const have = new Set(keys);
  const points = ACHIEVEMENTS.reduce((t, a) => t + (have.has(a.key) ? a.points : 0), 0);
  let i = 0;
  while (LEVELS[i + 1] && points >= LEVELS[i + 1]!.at) i++;
  const here = LEVELS[i]!;
  const up = LEVELS[i + 1];
  return {
    level: i + 1,
    name: here.name,
    points,
    next: up ? { level: i + 2, name: up.name, toGo: up.at - points } : null,
    progress: up ? (points - here.at) / (up.at - here.at) : 1,
  };
}

const NEEDED: Category[] = ['case', 'mobo', 'cpu', 'cool', 'ram', 'stor', 'psu'];

/** Every part a PC needs: a video card only counts as needed when the CPU has no graphics of its own. */
export function isComplete(b: ResolvedBuild): boolean {
  const parts = b as unknown as Partial<Record<Category, unknown>>;
  return NEEDED.every((k) => !!parts[k]) && (!!b.gpu || b.cpu?.specs.igpu === 1);
}

/** A build guide opened and left as it was. Choosing the parts is the achievement, so these don't count. */
export const isUntouchedGuide = (parts: BuildData['parts']): boolean =>
  PRESET_BUILDS.some((p) => {
    const cats = new Set([...Object.keys(p.parts), ...Object.keys(parts)]) as Set<Category>;
    return [...cats].every((k) => (p.parts[k] ? currentSlug(p.parts[k]) : null) === (parts[k] ?? null));
  });

/** What a build earns by itself. The browser and the server both use this, so they always agree. */
export function buildAchievements(b: ResolvedBuild, fans: FanState | BuildData['fans']): AchievementKey[] {
  const out: AchievementKey[] = [];
  const zones = Object.values(b.case ? fans : {});
  if (zones.some((z) => z.slots.some((f) => f.on && f.rgb === 'static'))) out.push('light');

  const slugs = Object.fromEntries(
    Object.entries(b).flatMap(([k, v]) => (v && typeof v === 'object' && 'slug' in v ? [[k, (v as { slug: string }).slug]] : [])),
  ) as BuildData['parts'];
  if (!isComplete(b) || isUntouchedGuide(slugs)) return out;
  out.push('full');
  const blows = (dir: 'in' | 'out') => zones.some((z) => z.dir === dir && z.slots.some((f) => f.on));
  if (blows('in') && blows('out')) out.push('air');
  if (checkCompat(b).length) return out;
  out.push('fit');
  if (isAio(b.cool) && effectiveRadPos(b)) out.push('water');
  if (b.mobo?.specs.ff === 'ITX') out.push('small');
  return out;
}
