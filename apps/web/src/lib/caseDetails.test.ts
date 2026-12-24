/** Screw points and small cut-outs on the motherboard tray. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { boardSize, buildFanState, trayDepth, type CaseSpecs, type FormFactor, type MoboSpecs, type Part } from '@pcbuilder/shared';
import { boardHoles } from './boardHoles';
import { CASE_DETAILS } from './caseDetails';
import type { Hole, Rect } from './caseKit';
import { caseLookFor } from './caseLookList';
import type { SceneInput } from './renderSvg';

const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const cases = parts.filter((p) => p.category === 'case') as Part<CaseSpecs>[];

const bounds = (h: Hole): Rect => {
  if ('r' in h) return h.r;
  if ('c' in h) return [h.c[0] - h.rad, h.c[1] - h.rad, h.c[0] + h.rad, h.c[1] + h.rad];
  const [x, y] = [h.pts.map((p) => p[0]), h.pts.map((p) => p[1])];
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};

describe('motherboard screw points', () => {
  it('fit on a board of each size', () => {
    for (const ff of ['ITX', 'mATX', 'ATX', 'EATX'] as FormFactor[]) {
      const [w, h] = boardSize({ specs: { ff } } as Part<MoboSpecs>);
      for (const [x, y] of boardHoles(ff)) {
        expect(x > 4 && x < w - 4, `${ff} ${x}`).toBe(true);
        expect(y > 4 && y < h - 4, `${ff} ${y}`).toBe(true);
      }
    }
  });

  it('stand in every case, reaching the back of the board', () => {
    for (const c of cases) {
      const fans = buildFanState(c.specs);
      const m = buildPcModel({ case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, fan: null, radPos: null, fans, selected: null, spin: false } as unknown as SceneInput, { airflow: false });
      m.group.updateMatrixWorld(true);
      const box = new THREE.Box3();
      m.group.traverse((o) => {
        const q = o as THREE.Mesh;
        if (q.isMesh && (q.material as THREE.Material).name === 'standoff') box.expandByObject(q);
      });
      expect(box.isEmpty(), c.slug).toBe(false);
      // The board's back is 6 mm off the tray.
      expect(box.max.z + c.specs.W / 2 - trayDepth(c.specs), c.slug).toBeCloseTo(6.0, 0);
      m.dispose();
    }
  });
});

describe('measured tray details', () => {
  it('lie inside their case, and no cut-out runs into another', () => {
    for (const c of cases) {
      const look = caseLookFor(c.slug);
      const d = look && CASE_DETAILS[look];
      if (!d) continue;
      const { D, H } = c.specs;
      const spots = [...(d.tiesU ?? []), ...(d.tiesV ?? []), ...(d.hooks ?? []), ...(d.screws ?? []), ...(d.wells ?? []), ...(d.taps ?? []), ...(d.holes ?? []), ...(d.keys ?? [])];
      for (const [x, y] of spots) expect(x > 15 && x < D - 20 && y > 15 && y < H - 40, `${c.slug} ${x},${y}`).toBe(true);
      const cuts = (d.cuts ?? []).map(bounds);
      cuts.forEach((a, i) => {
        for (const b of cuts.slice(i + 1)) expect(a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], `${c.slug} ${a} ${b}`).toBe(false);
      });
    }
  });
});
