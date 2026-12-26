import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, buildAchievements, checkCompat, LEVELS, levelFor, PRESET_BUILDS, type FanState, type Part, type ResolvedBuild } from './index';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../data/parts.json', import.meta.url), 'utf8'));
const bySlug = new Map(parts.map((p) => [p.slug, p]));
const guide = (id: string, swap: Record<string, string | null> = {}) =>
  Object.fromEntries(Object.entries({ ...PRESET_BUILDS.find((b) => b.id === id)!.parts, ...swap }).map(([k, slug]) => [k, slug ? bySlug.get(slug)! : null])) as unknown as ResolvedBuild;
const fan = (rgb: 'none' | 'static' | 'rainbow' = 'none') => ({ on: true, color: 'Black' as const, rgb, glow: '#00e5ff' });
const both: FanState = { front: { size: 120, dir: 'in', slots: [fan()] }, rear: { size: 120, dir: 'out', slots: [fan()] } };
const itx = PRESET_BUILDS.find((b) => bySlug.get(b.parts.mobo!)!.specs.ff === 'ITX')!;
const id = PRESET_BUILDS[0]!.id;

describe('achievements', () => {
  it('have unique keys, and the top level can be reached without all of them', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.key)).size).toBe(ACHIEVEMENTS.length);
    const all = levelFor(ACHIEVEMENTS.map((a) => a.key));
    expect(all).toMatchObject({ level: LEVELS.length, next: null, progress: 1, points: 240 });
  });

  it('works out levels from points, and ignores keys it does not know', () => {
    expect(levelFor([])).toMatchObject({ level: 1, name: 'Starter', points: 0, next: { level: 2, toGo: 40 }, progress: 0 });
    expect(levelFor(['full', 'fit'])).toMatchObject({ level: 2, points: 40 });
    expect(levelFor(['full', 'full', 'nonsense'])).toMatchObject({ level: 1, points: 20, progress: 0.5 });
  });

  it('gives nothing for a build guide opened and left as it was', () => {
    for (const p of PRESET_BUILDS) expect(buildAchievements(guide(p.id), both), p.name).toEqual([]);
  });

  it('counts a finished build once a part is changed', () => {
    const b = guide(id, { mon: null, stor: 'stor-samsung-9100-pro-2tb' });
    expect(b.stor).toBeTruthy();
    expect(checkCompat(b)).toEqual([]);
    expect(buildAchievements(b, both)).toEqual(['full', 'air', 'fit']);
    expect(buildAchievements(b, { front: both.front! })).toEqual(['full', 'fit']);
    expect(buildAchievements({ ...b, psu: null }, both)).toEqual([]);
  });

  it('gives no "Perfect fit" to a build with a problem', () => {
    const other = parts.find((p) => p.category === 'cpu' && p.brand === 'Intel')!;
    const b = guide(id, { cpu: other.slug });
    expect(checkCompat(b).length).toBeGreaterThan(0);
    expect(buildAchievements(b, both)).toEqual(['full', 'air']);
  });

  it('knows Mini-ITX builds and radiators', () => {
    const small = guide(itx.id, { mon: null, os: null, stor: 'stor-samsung-9100-pro-2tb' });
    expect(buildAchievements(small, {})).toContain('small');
    const wet = PRESET_BUILDS.find((b) => bySlug.get(b.parts.cool!)!.type === 'AIO')!;
    expect(buildAchievements(guide(wet.id, { mon: null, ram: 'ram-crucial-32gb-2-16gb-ddr5-5600-cl46' }), {})).toContain('water');
  });

  it('gives "Light show" for a colour someone picked, not the rainbow a case comes with', () => {
    const c = { case: guide(id).case } as ResolvedBuild;
    expect(buildAchievements(c, { front: { size: 120, dir: 'in', slots: [fan('rainbow')] } })).toEqual([]);
    expect(buildAchievements(c, { front: { size: 120, dir: 'in', slots: [fan('static')] } })).toEqual(['light']);
  });
});
