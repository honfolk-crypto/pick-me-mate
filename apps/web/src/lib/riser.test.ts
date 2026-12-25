/** Riser cables and bracket kits: in every case that takes an upright card, the cable reaches the card without passing through anything. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildFanState, colourBase, GPU_KITS, gpuKitsFor, type CaseSpecs, type Part } from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';

// Canvas textures need only exist here, not show anything.
const ctx2d: unknown = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

const parts = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8')) as Part<any>[];
const by = (slug: string) => parts.find((p) => p.slug === slug)!;
const cases = (parts as Part<CaseSpecs>[]).filter((p) => p.category === 'case' && colourBase(p.slug) === p.slug && p.specs.gm?.some((m) => !m.lie && !m.far));
const matx = parts.find((p) => p.category === 'mobo' && p.specs.ff === 'mATX')!;
const CARD = 'gpu-msi-geforce-rtx-5070-12g-ventus-3x-oc';

const input = (c: Part<CaseSpecs>, over: Partial<SceneInput>): SceneInput => {
  const ff = c.specs.ff;
  const mobo = ff.includes('ATX') ? by('mobo-msi-mag-b650-tomahawk-wifi') : ff.includes('mATX') ? matx : by('mobo-asus-rog-strix-b850-i-gaming-wifi');
  return { case: c, mobo, cpu: null, cool: null, ram: null, gpu: by(CARD), stor: null, psu: null, radPos: null, fans: buildFanState(c.specs), selected: null, spin: false, ...over } as SceneInput;
};

/** What the ribbons of a drawn build pass through, and how many cables there are. */
function through(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const cables: THREE.Object3D[] = [];
  const solid: THREE.Mesh[] = [];
  for (const o of group.children) {
    if (o.userData.guide || (o.userData.part === 'riser' && !o.userData.kit)) continue;
    o.traverse((q) => void ((q as THREE.Mesh).isMesh && solid.push(q as THREE.Mesh)));
  }
  group.traverse((o) => void (o.userData.ribbon && cables.push(o)));
  const hits = new Set<string>();
  const ray = new THREE.Raycaster();
  for (const o of cables) {
    const curve = o.userData.ribbon as THREE.Curve<THREE.Vector3>;
    for (const x of [-44, 0, 44])
      for (let k = 1; k < 15; k++) {
        const [a, b] = [curve.getPoint(k / 16), curve.getPoint((k + 1) / 16)].map((p) => o.localToWorld(p.setX(p.x + x))) as [THREE.Vector3, THREE.Vector3];
        ray.far = a.distanceTo(b);
        ray.set(a, b.sub(a).normalize());
        for (const h of ray.intersectObjects(solid, false)) {
          let p: THREE.Object3D | null = h.object;
          while (p && !p.userData.part) p = p.parent;
          hits.add(p?.userData.part ?? '?');
        }
      }
  }
  return { cables: cables.length, hits: [...hits] };
}

describe('riser cables', () => {
  it('run from the board to an upright card in the open, on every case', async () => {
    const { buildPcModel } = await import('./scene3d');
    const wrong: string[] = [];
    let n = 0;
    for (const c of cases)
      for (const at of c.specs.gm!.filter((m) => !m.lie && !m.far)) {
        // Each case that takes bracket kits is drawn with one of them, taking turns.
        const kits = at.kind === 'vertical' ? gpuKitsFor(c, at) : [];
        const kit = kits.length ? kits[n++ % kits.length]!.id : null;
        const m = buildPcModel(input(c, { gpuMount: at.kind, gpuKit: kit }), { airflow: false });
        const { cables, hits } = through(m.group);
        const what = `${c.slug} ${at.kind} ${kit ?? ''}`;
        if (!cables) wrong.push(`${what}: no cable`);
        if (hits.length) wrong.push(`${what}: through ${hits.join(', ')}`);
        const k = m.group.children.find((o) => o.userData.kit);
        if (!!k !== !!kit) wrong.push(`${what}: bracket ${k ? 'drawn' : 'missing'}`);
        if (k) {
          const b = new THREE.Box3().setFromObject(k);
          if (b.max.z > c.specs.W / 2 - 4) wrong.push(`${what}: bracket reaches the glass`);
        }
        m.dispose();
      }
    expect(wrong).toEqual([]);
  }, 600_000);

  it('hang in the cases that come with one, before a card or a board is picked', async () => {
    const { buildPcModel } = await import('./scene3d');
    for (const slug of ['case-hyte-y40', 'case-hyte-y60', 'case-hyte-y70']) {
      const m = buildPcModel(input(by(slug), { mobo: null, gpu: null }), { airflow: false });
      expect(through(m.group), slug).toEqual({ cables: 1, hits: [] });
      m.dispose();
    }
  });

  it('come with every bracket kit, which holds the card at the slots, clear of the glass', async () => {
    const { buildPcModel } = await import('./scene3d');
    const c = by('case-corsair-frame-4000d') as Part<CaseSpecs>;
    for (const kit of GPU_KITS) {
      const m = buildPcModel(input(c, { gpuMount: 'vertical', gpuKit: kit.id }), { airflow: false });
      expect(through(m.group), kit.id).toEqual({ cables: 1, hits: [] });
      const k = new THREE.Box3().setFromObject(m.group.children.find((o) => o.userData.kit)!);
      const card = new THREE.Box3();
      for (const o of m.group.children) if (o.userData.part === 'gpu') card.expandByObject(o);
      expect(k.min.x, kit.id).toBeLessThan(-c.specs.D / 2 + 6);
      expect(card.min.y - k.min.y, kit.id).toBeGreaterThan(-20);
      expect(card.max.z, kit.id).toBeLessThan(c.specs.W / 2 - 4);
      m.dispose();
    }
  }, 120_000);
});
