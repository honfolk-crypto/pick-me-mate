/** Strimers in the 3D view: shown in most cases, at their real width, clear of the other parts, in the lights picked. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { CABLE_IDS, type StrimerChoice, type StrimerState } from '@pcbuilder/shared';
import { builds, by, touching } from './cables.fixture';
import { planLamps } from './fanGlow';

// The model draws its labels on a canvas; a stand-in is enough here.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const lit = (model: string, o: Partial<StrimerChoice> = {}): StrimerChoice => ({ model, rgb: 'rainbow', glow: '#ffffff', clip: 'Black', ...o });
const WIRELESS: StrimerState = { board: lit('wireless-24'), cpu: lit('wireless-cpu'), gpu: lit('wireless-16-8') };
const strips = (m: { group: THREE.Group }) => m.group.children.filter((o) => o.userData.strimer) as THREE.Mesh[];
/** An O11 has room for all three. */
const roomy = () => builds().find((s) => s.case!.slug === 'case-lian-li-o11-dynamic-evo')!;

describe('Strimers', () => {
  it('fit in most case shapes, clear of the other parts', () => {
    const all = builds();
    const shown = { board: 0, cpu: 0, gpu: 0 };
    const even = { board: 0, cpu: 0, gpu: 0 };
    const real = { board: 0, cpu: 0, gpu: 0 };
    const bad: string[] = [];
    for (const s of all) {
      const m = buildPcModel({ ...s, strimers: WIRELESS }, { airflow: false });
      m.group.updateMatrixWorld(true);
      const wires = m.group.children.find((o) => o.userData.cables);
      const at = (wires?.userData.cables ?? []).indexOf('gpu');
      const hole = (wires?.userData.ways?.[at] as THREE.Curve<THREE.Vector3> | undefined)?.getPoint(1);
      for (const id of CABLE_IDS) {
        if (m.cables?.[id] !== 'strimer') continue;
        shown[id]++;
        if (wires!.userData.real[wires!.userData.cables.indexOf(id)]) real[id]++;
        // An even band bends in one plane only, so it stays level with its plug the whole way.
        const way = wires!.userData.ways[wires!.userData.cables.indexOf(id)] as THREE.Curve<THREE.Vector3>;
        const across = way.getPoints(20).map((q) => (id === 'board' ? q.y : q.x));
        if (Math.max(...across) - Math.min(...across) < 1) even[id]++;
      }
      for (const mesh of strips(m)) for (const k of touching(s, m, [mesh], mesh.userData.strimer === 'gpu' ? hole : undefined, 36)) bad.push(`${s.case!.slug} ${mesh.userData.strimer}: ${k}`);
      m.dispose();
    }
    expect(bad).toEqual([]);
    // Every fan place is filled here. Where there is no room for the wide band, the plain cable stays.
    expect(shown.board / all.length).toBeGreaterThan(0.85);
    expect(shown.cpu / all.length).toBeGreaterThan(0.85);
    expect(shown.gpu / all.length).toBeGreaterThan(0.75);
    // Most go through an opening the case really has.
    expect(real.board / shown.board).toBeGreaterThan(0.8);
    expect(real.cpu / shown.cpu).toBeGreaterThan(0.75);
    expect(real.gpu / shown.gpu).toBeGreaterThan(0.55);
    // Some of those are out of line with the plug, so not every band stays in one plane.
    expect(even.board / shown.board).toBeGreaterThan(0.8);
    expect(even.cpu / shown.cpu).toBeGreaterThan(0.6);
    expect(even.gpu / shown.gpu).toBeGreaterThan(0.3);
  }, 120_000);

  it('are as wide as the real ones', () => {
    const m = buildPcModel({ ...roomy(), strimers: WIRELESS }, { airflow: false });
    m.group.updateMatrixWorld(true);
    // The 24-pin's band runs up and down the board's edge: 12 guides, 55.8 mm in the maker's picture, in a 60 mm clip.
    const [guides, clip] = strips(m).filter((o) => o.userData.strimer === 'board').map((o) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()));
    expect(guides!.y).toBeGreaterThan(54);
    expect(guides!.y).toBeLessThan(60);
    expect(clip!.y).toBeCloseTo(60, 1);
    m.dispose();
  });

  it('take the lights and clip colour picked', () => {
    const strimers: StrimerState = { board: lit('wireless-24', { rgb: 'static', glow: '#00e5ff', clip: 'White' }), cpu: lit('wireless-cpu', { rgb: 'none' }) };
    const m = buildPcModel({ ...roomy(), strimers }, { airflow: false });
    const [guides, clip] = strips(m).filter((o) => o.userData.strimer === 'board').map((o) => o.material as THREE.MeshBasicMaterial);
    expect(guides!.color.getHexString()).toBe('00e5ff');
    expect(clip!.color.getHexString()).toBe('eceef1');
    // Only the lit one throws light, and it never takes a lamp from the fans.
    const bands = m.fanLights!.filter((l) => l.band);
    expect(bands.map((l) => l.colour)).toEqual(['#00e5ff']);
    const fan = { row: 'front', at: new THREE.Vector3(), flow: new THREE.Vector3(1, 0, 0), size: 120, depth: 25, colour: '#ff0000' };
    expect(planLamps([...bands, fan])[0]!.colour).toBe('#ff0000');
    m.dispose();
  });

  it('leave a cable plain when its plug is not the card’s', () => {
    const m = buildPcModel({ ...roomy(), gpu: by('gpu-gigabyte-radeon-rx-9070-xt-gaming-oc-16g'), strimers: { gpu: lit('wireless-16-8') } } as never, { airflow: false });
    expect(m.cables?.gpu).toBe('plain');
    expect(strips(m)).toEqual([]);
    m.dispose();
  });
});
