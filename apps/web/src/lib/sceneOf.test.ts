import { readFileSync } from 'node:fs';
import type { PartDto } from '@pcbuilder/shared';
import { describe, expect, it } from 'vitest';
import { initialState, reducer } from '../store';
import { sceneOf } from './sceneOf';
import { startFinish } from './sceneStart';

const parts = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8')) as PartDto[];
const by = (slug: string) => {
  const p = parts.find((x) => x.slug === slug);
  if (!p) throw new Error(`No part ${slug}`);
  return { ...p, best: null, offerCount: 0 } as PartDto;
};
const catalog = new Map(parts.filter((p) => p.category === 'fan').map((p) => [p.slug, p]));

describe('the scene drawn for a build', () => {
  const c = by('case-lian-li-lancool-216');

  it('turns reverse-blade fans round and shows fans in the colour of the product picked', () => {
    let s = reducer(initialState, { type: 'setPart', cat: 'case', part: c });
    s = reducer(s, { type: 'setPart', cat: 'fan', part: by('fan-arctic-p12-pro-reverse-3-pack') });
    const id = Object.keys(s.fans)[0]!;
    const z = s.fans[id]!;
    s = { ...s, fans: { [id]: { ...z, size: 120, model: 'fan-arctic-p12-pro-reverse-3-pack', slots: z.slots.map((f) => ({ ...f, color: 'Red' as const })) } } };
    const scene = sceneOf(s, catalog);
    expect(scene.reverse).toEqual({ [id]: true });
    expect(scene.fans[id]!.slots.every((f) => f.color !== 'Red')).toBe(true);
    expect(scene.case?.slug).toBe(c.slug);
  });

  it('takes the lit cables along', () => {
    const strimers = { board: { model: 'wireless-24', rgb: 'rainbow' as const, glow: '#ffffff', clip: 'Black' as const } };
    expect(sceneOf({ ...initialState, strimers }, catalog).strimers).toEqual(strimers);
  });

  it('still works for a build with no parts', () => {
    expect(sceneOf(initialState, catalog)).toMatchObject({ case: null, gpu: null, fans: {} });
  });

  it('takes the side off a case without glass once there is something inside', () => {
    const solid = parts.filter((p) => p.category === 'case').map((p) => reducer(initialState, { type: 'setPart', cat: 'case', part: { ...p, best: null, offerCount: 0 } as PartDto }));
    const psu = by('psu-corsair-rm850e');
    const shut = solid.filter((s) => startFinish({ ...sceneOf(s, catalog), psu: psu as never }).panelOff);
    expect(shut.length).toBeGreaterThan(0);
    for (const s of shut) expect(startFinish(sceneOf(s, catalog)).panelOff).toBe(false);
  });
});
