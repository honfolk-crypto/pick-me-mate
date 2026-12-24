/** Power supply looks: every unit builds inside its own size (give or take sockets and grilles standing 1.5 mm proud). */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Part, PsuSpecs } from '@pcbuilder/shared';
import { isMeasured, psuLookFor } from './psuLookList';
import { styledPsu } from './psuStyles';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const psus = parts.filter((p) => p.category === 'psu') as Part<PsuSpecs>[];

describe('power supply looks', () => {
  it('draws every unit inside its length, height and width, both ways round', () => {
    for (const p of psus)
      for (const glassAtZ0 of [false, true]) {
        const atx = p.specs.ff === 'ATX';
        const h = atx ? 86 : 64;
        const w = atx ? 150 : 125;
        const g = styledPsu({ look: psuLookFor(p), len: p.specs.len, h, w, modular: p.specs.mod !== 'None', watts: p.specs.w, glassAtZ0 }, { geo: (x) => x, own: (x) => x, tex: (x) => x, mat: (q) => new THREE.MeshStandardMaterial(q) });
        const b = new THREE.Box3().setFromObject(g);
        const tag = `${p.brand} ${p.name}`;
        expect(b.min.x, tag).toBeGreaterThanOrEqual(-1.5);
        expect(b.max.x, tag).toBeLessThanOrEqual(p.specs.len + 1.5);
        expect(b.min.y, tag).toBeGreaterThanOrEqual(-1.5);
        expect(b.max.y, tag).toBeLessThanOrEqual(h + 0.01);
        expect(b.min.z, tag).toBeGreaterThanOrEqual(-1.5);
        expect(b.max.z, tag).toBeLessThanOrEqual(w + 1.5);
      }
  });

  it('tells the SHIFT, EDGE and ROG Aura units apart from their plain relatives', () => {
    const look = (re: RegExp) => psuLookFor(psus.find((p) => re.test(`${p.brand} ${p.name}`)));
    expect(look(/RM850x Shift/)).toBe('corsair-shift');
    expect(look(/Shift Crystal/)).toBe('corsair-shift-crystal');
    expect(look(/Edge Gold 850/)).toBe('lianli-edge-gold');
    expect(look(/Edge Platinum V2 1200/)).toBe('lianli-edge-platinum');
    expect(look(/ROG Strix 1000W/)).toBe('rog-aura');
    expect(look(/Leadex III Gold 850W White/)).toBe('sf-leadex');
  });

  it('gives every other unit its own measured look, thirty-three designs in all', () => {
    const looks = psus.map((p) => psuLookFor(p));
    for (const [i, p] of psus.entries()) expect(looks[i], `${p.brand} ${p.name}`).not.toBeNull();
    expect(new Set(looks.filter(isMeasured)).size).toBe(33);
    expect(looks.filter(isMeasured)).toHaveLength(62);
  });
});
