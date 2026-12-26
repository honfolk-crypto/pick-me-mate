/** The cases drawn in their own look: each one builds with real parts, at its maker's size, in every colour. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildFanState, checkCompat, colourBase, type CaseSpecs, type Part } from '@pcbuilder/shared';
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
const styled = cases.filter((c) => caseLookFor(c.slug));

/** The bare case, with no parts in it. */
function bare(c: Part<CaseSpecs>) {
  const fans = buildFanState(c.specs);
  for (const z of Object.values(fans)) z.slots.forEach((f) => (f.on = false));
  const s = { case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, fan: null, radPos: null, fans, selected: null, spin: false } as unknown as SceneInput;
  return buildPcModel(s, { airflow: false });
}

describe('cases drawn in their own look', () => {
  it('covers more than eighty cases, each with all its colours', () => {
    // The Vector V100 Mini and V100R Mini share one look: the same case without and with fans.
    expect(new Set(styled.map((c) => caseLookFor(c.slug))).size).toBe(272);
    for (const c of cases) expect(caseLookFor(c.slug), c.slug).toBe(caseLookFor(colourBase(c.slug)));
  });

  it('draws each at the maker’s size: nothing more than screws and tabs sticks out, and no side falls short', () => {
    for (const c of styled) {
      const { D, H, W } = c.specs;
      const m = bare(c);
      m.group.updateMatrixWorld(true);
      const box = new THREE.Box3();
      let tris = 0;
      for (const o of m.group.children) {
        if (o.userData.guide) continue;
        box.expandByObject(o);
        o.traverse((q) => {
          const p = (q as THREE.Mesh).geometry?.attributes.position;
          if (!p) return;
          tris += p.count / 3;
          expect(p.array.every((v) => Number.isFinite(v)), `${c.slug}: broken geometry`).toBe(true);
        });
      }
      m.dispose();
      for (const [name, lo, hi, half] of [
        ['depth', box.min.x, box.max.x, D / 2],
        ['height', box.min.y, box.max.y, H / 2],
        ['width', box.min.z, box.max.z, W / 2],
      ] as const) {
        // HYTE's height for the X50 leaves out its feet, 25 mm. SilverStone's depth for the FLP02 leaves out the 15 mm cover on its back, Lian Li's for the O11 Vision-M and Thermaltake's for the V350 the slot screws' cover and its thumbscrew. Phanteks's 465 mm for the Eclipse G370A is with that cover; the body is 450 mm (read off its pictures). be quiet!'s width for the Silent Base 802 (245 mm) leaves out its feet, 281 mm across. InWin's 210 mm for the A1 Prime leaves out the panels' knobs, 224 mm with them.
        const feet = name === 'width' && c.slug.startsWith('case-be-quiet-silent-base-802');
        const knobs = name === 'width' && c.slug.startsWith('case-inwin-a1-prime') ? 7.5 : 5;
        expect(-half - lo, `${c.slug} ${name}`).toBeLessThan(feet ? 18.5 : name === 'height' && c.slug.startsWith('case-hyte-x50') ? 28 : name === 'depth' && c.slug === 'case-silverstone-flp02' ? 15.5 : name === 'depth' && c.slug.startsWith('case-lian-li-o11-vision-m') ? 16.5 : name === 'depth' && c.slug.startsWith('case-thermaltake-v350') ? 16.5 : name === 'depth' && c.slug.startsWith('case-phanteks-eclipse-g370a') ? 15.5 : knobs > 5 ? knobs : 13);
        expect(hi - half, `${c.slug} ${name}`).toBeLessThan(feet ? 18.5 : knobs);
        expect(lo + half, `${c.slug} ${name}`).toBeLessThan(5);
        expect(half - hi, `${c.slug} ${name}`).toBeLessThan(5);
      }
      expect(tris, c.slug).toBeLessThan(120_000);
    }
  });
});

describe('fit rules for the measured cases', () => {
  const by = (slug: string) => parts.find((p) => p.slug === slug)!;
  const astral = by('gpu-asus-rog-astral-geforce-rtx-5090');
  const y70 = { case: by('case-hyte-y70'), mobo: by('mobo-msi-mag-b650-tomahawk-wifi'), gpu: astral };
  const says = (b: object, re: RegExp) => checkCompat(b).some((p) => re.test(p.message));

  it('warns when a tall card standing in front of the board reaches a wide air cooler', () => {
    expect(says({ ...y70, cool: by('cool-noctua-nh-d15-g2') }, /into the CPU cooler/)).toBe(true);
    expect(says({ ...y70, cool: by('cool-noctua-nh-l9a-am5') }, /into the CPU cooler/)).toBe(false);
    expect(says({ ...y70, gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), cool: by('cool-noctua-nh-d15-g2') }, /into the CPU cooler/)).toBe(false);
  });

  it('warns when a card in the motherboard slot leaves no room for a radiator under it', () => {
    const b = { case: by('case-cooler-master-nr200p'), mobo: by('mobo-asus-rog-strix-b850-i-gaming-wifi'), gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), cool: by('cool-nzxt-kraken-elite-240'), radPos: 'bottom' };
    expect(says({ ...b, gpuMount: 'flat' }, /under it for a radiator/)).toBe(true);
    expect(says({ ...b, gpuMount: 'vertical' }, /under it for a radiator/)).toBe(false);
  });

  it('shortens the longest card by a radiator at the front', () => {
    const b = { case: by('case-lian-li-lancool-216'), mobo: y70.mobo, gpu: astral, cool: by('cool-arctic-liquid-freezer-iii-360') };
    expect(says({ ...b, radPos: 'front' }, /with that radiator/)).toBe(true);
    expect(says({ ...b, radPos: 'top' }, /with that radiator/)).toBe(false);
  });
});
