import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createFanGlow, LAMPS, planLamps, type FanLight } from './fanGlow';

const fan = (row: string, x: number, y: number, colour: string | null = '#ff0000'): FanLight => ({
  row, at: new THREE.Vector3(x, y, 0), flow: new THREE.Vector3(-1, 0, 0), size: 120, depth: 25, colour,
});
const lit = (root: THREE.Scene) => root.children.filter((o): o is THREE.PointLight => (o as THREE.PointLight).isPointLight && (o as THREE.PointLight).intensity > 0);

describe('light from lit fans', () => {
  it('gives a row of fans one lamp, in their colour, in from the fans', () => {
    const [lamp, ...rest] = planLamps([fan('front', 200, 120), fan('front', 200, 0), fan('front', 200, -120)]);
    expect(rest).toHaveLength(0);
    expect(lamp!.colour).toBe('#ff0000');
    expect(lamp!.at.x).toBeCloseTo(130);
  });

  it('gives a row lit in two colours a lamp for each', () => {
    expect(planLamps([fan('front', 200, 60), fan('front', 200, -60, '#0000ff')]).map((l) => l.colour).sort()).toEqual(['#0000ff', '#ff0000']);
  });

  it('keeps to the lamps the stage has, biggest rows first', () => {
    const rows = ['a', 'b', 'c', 'd', 'e'].map((r, i) => fan(r, 200, i * 10));
    const plan = planLamps([...rows, fan('e', 200, 50)]);
    expect(plan).toHaveLength(LAMPS);
    expect(plan[0]!.power).toBeGreaterThan(plan[1]!.power);
  });

  it('is dimmer in a white case', () => {
    expect(planLamps([fan('a', 200, 0)], true)[0]!.power).toBeLessThan(planLamps([fan('a', 200, 0)])[0]!.power);
  });

  it('goes dark when the fans go off, without adding or removing lights', () => {
    const root = new THREE.Scene();
    const g = createFanGlow(root);
    const count = root.children.length;
    g.set([fan('a', 200, 0), fan('b', -200, 0, null)]);
    expect(lit(root)).toHaveLength(2);
    g.set([]);
    expect(lit(root)).toHaveLength(0);
    expect(root.children).toHaveLength(count);
    g.dispose();
    expect(root.children).toHaveLength(0);
  });
});
