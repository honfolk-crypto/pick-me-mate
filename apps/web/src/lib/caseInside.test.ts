/** Cases without a look of their own still have an inside: nothing hangs in the air, and the power supply has a place. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCaseTemplate, buildFanState, colourBase, hasShroud, type CaseSpecs, type Part } from '@pcbuilder/shared';
import { caseLookFor } from './caseLookList';
import type { SceneInput } from './renderSvg';

const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const by = (slug: string) => parts.find((p) => p.slug === slug)!;

/** Cases people add from photos, which never have a look of their own. */
const added = (['std', 'dual'] as const).map((layout) => {
  const three = { fans: { '120': 3 }, rad: [360] };
  const specs = buildCaseTemplate({
    name: layout, brand: 'Test', D: 460, W: layout === 'dual' ? 290 : 225, H: 470, ff: ['ATX'], gp: 380, cc: 165, psu: { t: ['ATX'], len: 200 }, layout,
    mounts: { front: three, top: three, bottom: { fans: { '120': 2 }, rad: [] }, rear: { fans: { '120': 1 }, rad: [] }, ...(layout === 'std' ? { sidepanel: { fans: { '120': 2 }, rad: [] } } : {}) },
    included: [], notes: [], source: null,
  });
  return { slug: `user-${layout}`, category: 'case', name: layout, brand: 'Test', type: 'Mid tower', specs } as unknown as Part<CaseSpecs>;
});
const plain = [...(parts.filter((p) => p.category === 'case' && !caseLookFor(p.slug) && colourBase(p.slug) === p.slug) as Part<CaseSpecs>[]), ...added];

function build(c: Part<CaseSpecs>, on: boolean) {
  const fans = buildFanState(c.specs);
  for (const z of Object.values(fans)) z.slots.forEach((f) => (f.on = on));
  const s = { case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: by('psu-corsair-rm850e'), fan: null, radPos: null, fans, selected: null, spin: false } as unknown as SceneInput;
  const m = buildPcModel(s, { airflow: false });
  m.group.updateMatrixWorld(true);
  return m;
}

/** Whether any of the case's panels reaches into a box. */
function touches(box: THREE.Box3, panels: THREE.Mesh[]) {
  const tri = new THREE.Triangle();
  return panels.some((q) => {
    q.geometry.computeBoundingBox();
    if (!q.geometry.boundingBox!.clone().applyMatrix4(q.matrixWorld).intersectsBox(box)) return false;
    const p = q.geometry.attributes.position!;
    const ix = q.geometry.index;
    const n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)) as [number, number, number];
      tri.setFromAttributeAndIndices(p, a, b, c);
      for (const v of [tri.a, tri.b, tri.c]) v.applyMatrix4(q.matrixWorld);
      if (box.intersectsTriangle(tri)) return true;
    }
    return false;
  });
}

const meshes = (m: ReturnType<typeof build>, want: string[]) => {
  const out: THREE.Mesh[] = [];
  for (const o of m.group.children) if (want.includes(o.userData.part as string)) o.traverse((q) => (q as THREE.Mesh).isMesh && out.push(q as THREE.Mesh));
  return out;
};

describe('the inside of cases without a look of their own', () => {
  it('holds every fan: a wall, deck, roof, rail or the shroud meets its frame', () => {
    const loose: string[] = [];
    for (const c of plain) {
      const m = build(c, true);
      const panels = meshes(m, ['case', 'shroud']);
      for (const o of m.group.children) {
        if (o.userData.part !== 'fans' || o.userData.guide || !o.userData.zone) continue;
        const box = new THREE.Box3().setFromObject(o).expandByScalar(3);
        if (!touches(box, panels)) loose.push(`${c.slug}: ${o.userData.zone}`);
      }
      m.dispose();
    }
    expect(loose).toEqual([]);
  });

  it('has a place for the power supply: a shroud over it, or a bay behind the tray', () => {
    const missing: string[] = [];
    for (const c of plain) {
      const m = build(c, false);
      const psu = new THREE.Box3();
      for (const q of meshes(m, ['psu'])) psu.expandByObject(q);
      if (hasShroud(c.specs)) {
        const cover = new THREE.Box3();
        for (const q of meshes(m, ['shroud'])) cover.expandByObject(q);
        if (cover.isEmpty() || cover.max.y < psu.max.y - 1) missing.push(`${c.slug}: shroud`);
      } else if (!touches(psu.clone().expandByScalar(4), meshes(m, ['case']))) missing.push(`${c.slug}: bay`);
      m.dispose();
    }
    expect(missing).toEqual([]);
  });
});
