/** Joining a build's pieces for drawing changes nothing about what is drawn: same size, same triangles, same colours. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Part } from '@pcbuilder/shared';
import { initialState, reducer } from '../store';

// Tests run without a DOM, so give the models a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
let batchModel: typeof import('./batch3d').batchModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
  ({ batchModel } = await import('./batch3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));

/** A full build with lit fans, moving air and a mirrored (reversed) fan position. */
function build() {
  let s = initialState;
  for (const slug of [
    'case-lian-li-o11-dynamic-evo-rgb', 'mobo-asus-rog-strix-z790-e-gaming-wifi-ii', 'cpu-intel-core-i9-14900f',
    'cool-lian-li-galahad-ii-lcd-360-white', 'ram-g-skill-trident-z5-rgb-32gb-2-16gb-ddr5-6000-cl30',
    'gpu-gigabyte-aorus-geforce-rtx-5090-master-32g', 'psu-corsair-rm1000x-2024', 'fan-lian-li-uni-fan-sl-inf-120',
  ]) {
    const part = parts.find((p) => p.slug === slug) as never as { category: 'case' };
    s = reducer(s, { type: 'setPart', cat: part.category, part: part as never });
  }
  for (const z of Object.values(s.fans)) for (const f of z.slots) Object.assign(f, { on: true, rgb: 'rainbow' });
  const p = s.parts as Record<string, never>;
  const zones = Object.keys(s.fans);
  return buildPcModel(
    { case: p.case!, mobo: p.mobo!, cpu: p.cpu!, cool: p.cool!, ram: p.ram!, gpu: p.gpu!, stor: null, psu: p.psu!, fan: p.fan!, radPos: s.radPos, fans: s.fans, reverse: { [zones[0]!]: true }, selected: null, spin: false },
    { airflow: true },
  );
}

const meshes = (g: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  g.updateMatrixWorld(true);
  g.traverse((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
  return out;
};
/** Total area facing each way (x, y, z, and their opposites), which a lost, moved, scaled or inside-out piece changes. */
function facing(all: THREE.Mesh[]) {
  const sum = [0, 0, 0, 0, 0, 0];
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (const m of all) {
    const p = m.geometry.getAttribute('position');
    const ix = m.geometry.index;
    const flip = m.matrixWorld.determinant() < 0 ? -1 : 1;
    // The far and near faces of a see-through piece are two meshes of the same shape after joining: count one.
    if ((m.material as THREE.Material).side === THREE.BackSide && (m.material as THREE.Material).transparent) continue;
    for (let i = 0; i < (ix?.count ?? p.count); i += 3) {
      [a, b, c].forEach((v, j) => v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m.matrixWorld));
      b.sub(a);
      c.sub(a);
      b.cross(c).multiplyScalar(flip / 2);
      b.toArray().forEach((v, j) => (sum[v > 0 ? j : j + 3]! += Math.abs(v)));
    }
  }
  return sum;
}

describe('a build joined up for drawing', () => {
  it('looks the same in far fewer pieces', () => {
    const a = build();
    const before = meshes(a.group);
    const area = facing(before);
    const box = new THREE.Box3().setFromObject(a.group, true);
    const rotors = a.rotors.map((r) => r.getWorldPosition(new THREE.Vector3()));

    const b = batchModel(build());
    const after = meshes(b.group);
    expect(after.length).toBeLessThan(before.length / 2);
    facing(after).forEach((v, i) => expect(Math.abs(v / area[i]! - 1)).toBeLessThan(0.001));
    const now = new THREE.Box3().setFromObject(b.group, true);
    expect(now.min.distanceTo(box.min) + now.max.distanceTo(box.max)).toBeLessThan(0.01);
    // Fans still turn about their own middles, and each has something to turn.
    expect(b.rotors).toHaveLength(rotors.length);
    b.rotors.forEach((r, i) => {
      expect(r.getWorldPosition(new THREE.Vector3()).distanceTo(rotors[i]!)).toBeLessThan(0.01);
      expect(meshes(r).length).toBeGreaterThan(0);
    });
    // Rainbow lights and the moving air are still in the picture for the viewer to move.
    const shown = new Set(after.map((m) => m.material));
    expect(b.rainbow.length).toBeGreaterThan(0);
    for (const m of b.rainbow) expect(shown.has(m)).toBe(true);
    expect(b.air).toBeDefined();
    expect(b.air!.object.parent).toBe(b.group);
    a.dispose();
    b.dispose();
  }, 30_000);

  it('keeps each piece its own colour and finish', () => {
    const group = new THREE.Group();
    const add = (color: string, roughness: number, x: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.5 }));
      m.position.x = x;
      group.add(m);
    };
    add('#ff0000', 0.2, 0);
    add('#0000ff', 0.8, 5);
    batchModel({ group, rotors: [], rainbow: [], dispose: () => {} });
    const all = meshes(group);
    expect(all).toHaveLength(1);
    const { position: p, color: c, finish: f } = all[0]!.geometry.attributes as Record<string, THREE.BufferAttribute>;
    for (let i = 0; i < p!.count; i++) {
      const red = p!.getX(i) < 2;
      expect([c!.getX(i), c!.getZ(i)]).toEqual(red ? [1, 0] : [0, 1]);
      expect(f!.getX(i)).toBeCloseTo(red ? 0.2 : 0.8, 2);
    }
  });
});
