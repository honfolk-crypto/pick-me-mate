/** Fan and radiator screws: every fan position of every case has a hole where the fan's screws go. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, expect, it } from 'vitest';
import { buildFanState, colourBase, trayDepth, type CaseSpecs, type Part } from '@pcbuilder/shared';
import { caseLookFor } from './caseLookList';
import { railSlots, rowAcross } from './caseRails';
import type { SceneInput } from './renderSvg';

const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const cases = (parts.filter((p) => p.category === 'case') as Part<CaseSpecs>[]).filter((c) => caseLookFor(c.slug) && colourBase(c.slug) === c.slug);

it('spaces the slots as the fans’ own holes: 105 mm on 120 mm fans, 124.5 mm on 140 mm ones', () => {
  for (const c of cases) {
    for (const s of railSlots(c.specs, trayDepth(c.specs), () => false)) {
      const [zone, size, side] = s.line.split(':') as [string, string, string];
      const other = railSlots(c.specs, trayDepth(c.specs), () => false).find((q) => q.line === `${zone}:${size}:${-Number(side)}` && Math.abs(q.at.clone().sub(s.at).dot(s.along)) < 0.01)!;
      expect(other.at.distanceTo(s.at), `${c.slug} ${s.line}`).toBeCloseTo(size === '140' ? 124.5 : size === '120' ? 105 : size === '92' ? 82.5 : 71.5, 3);
      for (const q of s.screws) expect(Math.abs(q), `${c.slug} ${s.line}`).toBeLessThan(s.half);
    }
  }
});

it('puts 140 mm fans on their own middle where the maker’s slots do', () => {
  const a3 = cases.find((c) => c.slug === 'case-lian-li-a3-matx')!;
  const top = a3.specs.zones.find((z) => z.id === 'top')!;
  // The slots nearest the glass serve both sizes.
  const edge = (size: number, pitch: number) => rowAcross(a3.specs, top, size, trayDepth(a3.specs)) + pitch / 2;
  expect(Math.abs(edge(120, 105) - edge(140, 124.5))).toBeLessThan(1);
});

// Not all: where a maker’s own slots are drawn, a screw can fall on the steel between two of them until the row is slid, and
// some brackets stand behind a frame.
it('leaves the way open for nearly all of the fans’ screws', () => {
  let [all, shut] = [0, 0];
  for (const c of cases) {
    const fans = buildFanState(c.specs);
    // Some roofs only have a bracket once fans are fitted there (Vision Compact).
    for (const z of Object.values(fans)) z.slots.forEach((f) => (f.on = true));
    const m = buildPcModel({ case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, fan: null, radPos: null, fans, selected: null, spin: false } as unknown as SceneInput, { airflow: false });
    m.group.updateMatrixWorld(true);
    const steel: THREE.Mesh[] = [];
    for (const o of m.group.children) {
      if (o.userData.part === 'fans' || o.userData.guide) continue;
      o.traverse((q) => {
        const g = q as THREE.Mesh;
        const mt = g.material as THREE.MeshStandardMaterial | undefined;
        // Perforated sheets are cut by their own holes.
        if (mt && !Array.isArray(mt) && !mt.alphaMap && !mt.transparent) steel.push(g);
      });
    }
    for (const s of railSlots(c.specs, trayDepth(c.specs), (z) => z.need === 'mesh'))
      for (const q of s.screws) {
        const at = s.at.clone().addScaledVector(s.along, q).addScaledVector(s.into, 0.5);
        const hit = new THREE.Raycaster(at, s.into.clone().negate(), 0, 1.4).intersectObjects(steel, false)[0];
        all++;
        if (hit) shut++;
      }
    m.dispose();
  }
  expect(all).toBeGreaterThan(3500);
  expect(shut / all).toBeLessThan(0.08);
}, 300_000);
