/** Power cables: shown once a power supply is picked, in nearly every case, and never through another part. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { boardSize } from '@pcbuilder/shared';
import { builds, touching } from './cables.fixture';

// The model draws its labels on a canvas; a stand-in is enough here.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

describe('power cables', () => {
  it('go from the board and the card to the tray, clear of the other parts', () => {
    const all = builds();
    expect(all.length).toBeGreaterThan(50);
    const have = { board: 0, cpu: 0, gpu: 0 };
    const bad: string[] = [];
    const real = { board: 0, cpu: 0, gpu: 0 };
    for (const s of all) {
      const m = buildPcModel(s, { airflow: false });
      m.group.updateMatrixWorld(true);
      const pieces = m.group.children.filter((o) => o.userData.cables);
      const names = (pieces[0]?.userData.cables ?? []) as (keyof typeof have)[];
      for (const k of Object.keys(have) as (keyof typeof have)[]) if (names.includes(k)) {
        have[k]++;
        if (pieces[0]!.userData.real[names.indexOf(k)]) real[k]++;
      }
      const way = pieces[0]?.userData.ways?.[names.indexOf('gpu')] as THREE.Curve<THREE.Vector3> | undefined;
      const hit = touching(s, m, pieces.slice(0, 1) as THREE.Mesh[], way?.getPoint(1));
      for (const k of hit) bad.push(`${s.case!.slug} with ${boardSize(s.mobo!).join('×')}: ${k}`);
      m.dispose();
    }
    expect(bad).toEqual([]);
    // Some tight cases leave no clear way, and there the cable is left out.
    expect(have.board / all.length).toBeGreaterThan(0.8);
    expect(have.cpu / all.length).toBeGreaterThan(0.9);
    expect(have.gpu / all.length).toBeGreaterThan(0.7);
    // Most go through an opening the case really has; the rest have none in reach, with every fan place filled here.
    expect(real.board / have.board).toBeGreaterThan(0.8);
    expect(real.cpu / have.cpu).toBeGreaterThan(0.8);
    expect(real.gpu / have.gpu).toBeGreaterThan(0.7);
  }, 120_000);

  it('only show once a power supply is picked', () => {
    const s = builds()[0]!;
    const m = buildPcModel({ ...s, psu: null }, { airflow: false });
    expect(m.group.children.some((o) => o.userData.cables)).toBe(false);
    m.dispose();
  });
});
