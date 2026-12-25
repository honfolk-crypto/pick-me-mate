/** Power cables: shown once a power supply is picked, in nearly every case, and never through another part. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { boardSize, checkCompat, type CaseSpecs, type Part } from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';

// The model draws its labels on a canvas; a stand-in is enough here.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const by = (slug: string) => parts.find((p) => p.slug === slug)!;
const BOARDS = ['mobo-msi-mag-x870e-tomahawk-wifi', 'mobo-msi-mag-b550m-mortar-wifi', 'mobo-gigabyte-b850i-aorus-pro'].map(by);
const CARDS = ['gpu-asus-tuf-gaming-geforce-rtx-5080-oc', 'gpu-gigabyte-geforce-rtx-5070-ti-windforce-oc-sff-16g'].map(by);

/** One build per case shape (colours share theirs): the biggest board and card that go in, every fan place filled. */
function builds(): SceneInput[] {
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

describe('power cables', () => {
  it('go from the board and the card to the tray, clear of the other parts', () => {
    const all = builds();
    expect(all.length).toBeGreaterThan(50);
    const have = { board: 0, cpu: 0, gpu: 0 };
    const bad: string[] = [];
    let fromBelow = 0;
    const v = new THREE.Vector3();
    for (const s of all) {
      const m = buildPcModel(s, { airflow: false });
      m.group.updateMatrixWorld(true);
      const pieces = m.group.children.filter((o) => o.userData.cables);
      const names = (pieces[0]?.userData.cables ?? []) as (keyof typeof have)[];
      for (const k of Object.keys(have) as (keyof typeof have)[]) if (names.includes(k)) have[k]++;
      // The card's cable ends below the card, at a hole in the tray or the power supply's cover.
      const way = pieces[0]?.userData.ways?.[names.indexOf('gpu')] as THREE.Curve<THREE.Vector3> | undefined;
      const card = m.group.children.find((o) => o.userData.plug);
      if (way && card && way.getPoint(1).y < new THREE.Box3().setFromObject(card).min.y) fromBelow++;
      // The wires themselves, point by point, against everything they could run into.
      const boxes: [string, THREE.Box3][] = [];
      for (const o of m.group.children)
        if (['ram', 'fans', 'cooler', 'psu', 'gpu', 'shroud'].includes(o.userData.part as string) && !o.userData.guide)
          o.traverse((q) => (q as THREE.Mesh).isMesh && boxes.push([o.userData.part as string, new THREE.Box3().setFromObject(q).expandByScalar(-1)]));
      const c = s.case!.specs;
      const pos = pieces.length ? (pieces[0] as THREE.Mesh).geometry.attributes.position! : null;
      const hit = new Set<string>();
      const hole = way?.getPoint(1);
      for (let i = 0; pos && i < pos.count; i += 3) {
        v.fromBufferAttribute(pos as THREE.BufferAttribute, i);
        if (v.z > c.W / 2 - 1) hit.add('glass');
        // Within the plug's own reach of the card is where it is meant to be.
        // So is the hole it goes down in the power supply's cover, whose rim stands a little proud.
        for (const [k, b] of boxes) if (b.containsPoint(v) && !(k === 'shroud' && hole && Math.abs(v.y - hole.y) < 6 && v.distanceTo(hole) < 30)) hit.add(k);
      }
      for (const k of hit) bad.push(`${s.case!.slug} with ${boardSize(s.mobo!).join('×')}: ${k}`);
      m.dispose();
    }
    expect(bad).toEqual([]);
    // Some tight cases leave no clear way, and there the cable is left out.
    expect(have.board / all.length).toBeGreaterThan(0.8);
    expect(have.cpu / all.length).toBeGreaterThan(0.9);
    expect(have.gpu / all.length).toBeGreaterThan(0.7);
    // Every fan place is filled here; with fewer fans even more have the room.
    expect(fromBelow / all.length).toBeGreaterThan(0.8);
  }, 120_000);

  it('only show once a power supply is picked', () => {
    const s = builds()[0]!;
    const m = buildPcModel({ ...s, psu: null }, { airflow: false });
    expect(m.group.children.some((o) => o.userData.cables)).toBe(false);
    m.dispose();
  });
});
