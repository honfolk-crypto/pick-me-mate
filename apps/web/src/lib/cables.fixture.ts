/** Shared by the power cable and Strimer tests: a build in every case shape, and what a cable's pieces run into. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { checkCompat, type CaseSpecs, type Part } from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';
import type { PcModel } from './scene3d';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
export const by = (slug: string) => parts.find((p) => p.slug === slug)!;
export const BOARDS = ['mobo-msi-mag-x870e-tomahawk-wifi', 'mobo-msi-mag-b550m-mortar-wifi', 'mobo-gigabyte-b850i-aorus-pro'].map(by);
export const CARDS = ['gpu-asus-tuf-gaming-geforce-rtx-5080-oc', 'gpu-gigabyte-geforce-rtx-5070-ti-windforce-oc-sff-16g'].map(by);

/** One build per case shape (colours share theirs): the biggest board and card that go in, every fan place filled. */
export function builds(): SceneInput[] {
  const seen = new Set<string>();
  const out: SceneInput[] = [];
  for (const c of parts.filter((p) => p.category === 'case') as Part<CaseSpecs>[]) {
    const { D, H, W, bd } = c.specs;
    const key = JSON.stringify([D, H, W, bd]);
    if (seen.has(key)) continue;
    seen.add(key);
    const fans = Object.fromEntries(
      c.specs.zones.map((z) => {
        const size = z.opts[120] ? 120 : Number(Object.keys(z.opts)[0]);
        return [z.id, { size, dir: 'in', slots: Array.from({ length: z.opts[size as 120] ?? 0 }, () => ({ on: true, color: 'Black', rgb: 'none', glow: '#ffffff' })) }];
      }),
    );
    const base = { case: c, cpu: null, ram: by('ram-corsair-vengeance-32gb-2-16gb-ddr5-6000-cl30'), cool: by('cool-deepcool-ak400'), psu: by('psu-corsair-rm850e'), stor: null, fans, radPos: null };
    const pick = BOARDS.flatMap((mobo) => CARDS.map((gpu) => ({ ...base, mobo, gpu }))).find((b) => {
      const small = { ...b, ram: null };
      return checkCompat(small as never).length === 0;
    });
    if (pick) out.push(pick as unknown as SceneInput);
  }
  return out;
}

/** The parts these pieces touch, point by point. `hole`: where the card's cable goes down into the power supply's cover, and `rim` how far that reaches. */
export function touching(s: SceneInput, m: PcModel, pieces: THREE.Mesh[], hole?: THREE.Vector3, rim = 30): Set<string> {
  const boxes: [string, THREE.Box3][] = [];
  for (const o of m.group.children)
    if (['ram', 'fans', 'cooler', 'psu', 'gpu', 'shroud'].includes(o.userData.part as string) && !o.userData.guide)
      o.traverse((q) => (q as THREE.Mesh).isMesh && boxes.push([o.userData.part as string, new THREE.Box3().setFromObject(q).expandByScalar(-1)]));
  const hit = new Set<string>();
  const v = new THREE.Vector3();
  for (const mesh of pieces) {
    const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 3) {
      v.fromBufferAttribute(pos, i);
      if (v.z > s.case!.specs.W / 2 - 1) hit.add('glass');
      // Within the plug's own reach of the card is where it is meant to be.
      // So is the hole it goes down in the power supply's cover, whose rim stands a little proud.
      for (const [k, b] of boxes) if (b.containsPoint(v) && !(k === 'shroud' && hole && Math.abs(v.y - hole.y) < 6 && v.distanceTo(hole) < rim)) hit.add(k);
    }
  }
  return hit;
}
