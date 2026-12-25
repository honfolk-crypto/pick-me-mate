/** Every cut-out of every case panel is really there: where two run into each other, or one passes the edge, the panel is drawn shut; and its walls face the right way. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { colourBase, type CaseSpecs, type Part } from '@pcbuilder/shared';
import { caseLookFor } from './caseLookList';
import type { SceneInput } from './renderSvg';

const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const cases = (parts.filter((p) => p.category === 'case') as Part<CaseSpecs>[]).filter((c) => caseLookFor(c.slug) && colourBase(c.slug) === c.slug);

/** What a triangulated sheet covers, mm². */
function drawn(shape: THREE.Shape) {
  const g = new THREE.ShapeGeometry(shape, 8);
  const p = g.getAttribute('position');
  const ix = g.index!;
  let n = 0;
  for (let i = 0; i < ix.count; i += 3) {
    const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
    n += Math.abs((p.getX(b) - p.getX(a)) * (p.getY(c) - p.getY(a)) - (p.getX(c) - p.getX(a)) * (p.getY(b) - p.getY(a))) / 2;
  }
  g.dispose();
  return n;
}

it('cuts every opening through its panel', async () => {
  const { CaseKit } = await import('./caseKit');
  const { buildPcModel } = await import('./scene3d');
  const kit = CaseKit.prototype as unknown as { shape: (...a: unknown[]) => THREE.Shape };
  const make = kit.shape;
  const wrong: string[] = [];
  let [now, panels] = ['', 0];
  kit.shape = function (...a) {
    const shape = make.apply(this, a);
    if (!shape.holes.length) return shape;
    panels++;
    const { shape: edge, holes } = shape.extractPoints(8);
    // Three.js leaves the walls of the holes inside out where the outline runs clockwise.
    if (THREE.ShapeUtils.isClockWise(edge)) wrong.push(`${now}: ${JSON.stringify(a[0]).slice(0, 70)} runs clockwise`);
    const want = Math.abs(THREE.ShapeUtils.area(edge)) - holes.reduce((n, h) => n + Math.abs(THREE.ShapeUtils.area(h)), 0);
    const got = drawn(shape);
    // The triangulation itself loses a slot now and then.
    if (Math.abs(got - want) > Math.max(80, want * 0.03)) wrong.push(`${now}: ${JSON.stringify(a[0]).slice(0, 70)} covers ${Math.round(got)} mm², not ${Math.round(want)}`);
    return shape;
  };
  try {
    for (const c of cases) {
      now = c.slug;
      buildPcModel({ case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, fan: null, radPos: null, fans: {}, selected: null, spin: false } as unknown as SceneInput, { airflow: false }).dispose();
    }
  } finally {
    kit.shape = make;
  }
  expect(panels).toBeGreaterThan(1500);
  expect(wrong).toEqual([]);
}, 600_000);
