import { readFileSync } from 'node:fs';
import { PRESET_BUILDS, type PartDto } from '@pcbuilder/shared';
import { describe, expect, it, vi } from 'vitest';
import { initialState, type BuilderState } from '../store';
import { fixedAProblem } from './achievements';
import { createTurnCounter } from './fullTurn';

const all: PartDto[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const part = (slug: string) => all.find((p) => p.slug === slug)!;
const good: BuilderState = { ...initialState, parts: Object.fromEntries(Object.entries(PRESET_BUILDS[0]!.parts).map(([k, s]) => [k, part(s)])) };
const wrongCpu = all.find((p) => p.category === 'cpu' && p.brand === 'Intel')!;
const bad: BuilderState = { ...good, parts: { ...good.parts, cpu: wrongCpu } };

describe('fixing a fit problem', () => {
  it('counts swapping the part that did not fit', () => expect(fixedAProblem(bad, good)).toBe(true));
  it('does not count taking it out, making a problem, or opening another build', () => {
    expect(fixedAProblem(bad, { ...bad, parts: { ...bad.parts, cpu: null } })).toBe(false);
    expect(fixedAProblem(good, bad)).toBe(false);
    expect(fixedAProblem({ ...bad, parts: { ...bad.parts, ram: null } }, good)).toBe(false);
  });
});

describe('turning the build right round', () => {
  const go = (angles: (number | null)[]) => {
    const full = vi.fn();
    const t = createTurnCounter(full);
    angles.forEach((a) => t.at(a));
    return full.mock.calls.length;
  };
  // Angles as the 3D view gives them: -PI to PI, jumping at the back.
  const round = (n: number, dir = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = (dir * i * Math.PI) / 8; return Math.atan2(Math.sin(a), Math.cos(a)); });
  it('counts a full circle either way, once', () => {
    expect(go(round(16))).toBe(1);
    expect(go(round(16, -1))).toBe(1);
    expect(go(round(50))).toBe(1);
  });
  it('does not count part of a circle, back and forth, or a jump to another view', () => {
    expect(go(round(15))).toBe(0);
    expect(go([...round(10), ...round(10).reverse(), ...round(10)])).toBe(0);
    expect(go([0, 1, 2, null, -1, 0])).toBe(0);
  });
});
