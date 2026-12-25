/** Every part a build can show has a 3D model of its own on its part page, at its catalogue size. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { boardSize, colourBase, type FormFactor, type Part } from '@pcbuilder/shared';
import { IN_3D } from './cadList';
import { amdContacts, CPU_SOCKETS } from './cpuLooks';
import { m2LineFor } from './m2LookList';

// The models paint a few textures on canvases; tests run without a DOM, so give them a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPartModel: typeof import('./partModel').buildPartModel;
let driveSize: typeof import('./looseParts').driveSize;
beforeAll(async () => {
  ({ buildPartModel } = await import('./partModel'));
  ({ driveSize } = await import('./looseParts'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
// Colours of one product share their sizes, so one of each is enough.
const of = (cat: string) => parts.filter((p) => p.category === cat && colourBase(p.slug) === p.slug);
const size = (p: Part) => {
  const m = buildPartModel(p)!;
  const s = m.size;
  m.dispose();
  return s;
};

describe('a part on its own in 3D', () => {
  for (const cat of IN_3D)
    it(`draws every ${cat}, centred, with nothing else in the picture`, () => {
      for (const p of of(cat)) {
        const m = buildPartModel(p);
        expect(m, p.slug).not.toBeNull();
        const b = new THREE.Box3().setFromObject(m!.group, true);
        const c = b.getCenter(new THREE.Vector3());
        expect(b.isEmpty(), p.slug).toBe(false);
        expect(Math.max(...c.toArray().map(Math.abs)), p.slug).toBeLessThan(0.5);
        const kinds = new Set<string>();
        m!.group.traverse((o) => o.userData.part && kinds.add(o.userData.part));
        if (cat !== 'case') for (const other of ['case', 'shroud', 'drive', 'riser']) expect(kinds.has(other), `${p.slug} shows ${other}`).toBe(false);
        m!.dispose();
      }
    }, 60_000);

  it('graphics cards are as long and as tall as the maker says', () => {
    for (const p of of('gpu')) {
      const [w, h] = size(p);
      expect(Math.abs(w - p.specs.l), `${p.slug} length`).toBeLessThan(8);
      if (p.specs.h) expect(Math.abs(h - p.specs.h), `${p.slug} height`).toBeLessThan(8);
    }
  });

  it('power supplies and boards have their real outline', () => {
    for (const p of of('psu')) expect(Math.abs(size(p)[0] - p.specs.len), p.slug).toBeLessThan(8);
    for (const p of of('mobo')) {
      const [bw, bh] = boardSize(p);
      const [w, h] = size(p);
      expect(Math.abs(w - bw), `${p.slug} width`).toBeLessThan(12);
      expect(Math.abs(h - bh), `${p.slug} height`).toBeLessThan(12);
    }
  });

  it('power supplies with fixed cables show them leaving the unit, above the floor, and no others do', () => {
    for (const p of of('psu')) {
      const m = buildPartModel(p)!;
      const fixed = /cx650|a[67]50bn|smart-bx1|mwe-bronze|pure-power-12/.test(p.slug);
      expect(!!m.cables, p.slug).toBe(fixed);
      if (m.cables) {
        const b = new THREE.Box3().setFromObject(m.cables);
        const [w, h, d] = m.size;
        // From just inside the end to well clear of it, and within the unit's own height and depth.
        expect(Math.min(Math.abs(b.min.x), Math.abs(b.max.x)), p.slug).toBeGreaterThan(w / 2 - 6);
        expect(b.max.x - b.min.x, p.slug).toBeGreaterThan(70);
        expect(b.min.y, p.slug).toBeGreaterThanOrEqual(-h / 2 - 0.1);
        expect(b.max.y, p.slug).toBeLessThan(h / 2);
        expect(Math.max(-b.min.z, b.max.z), p.slug).toBeLessThan(d / 2 + 8);
      }
      m.dispose();
    }
  });

  it('CPUs and drives have their package size', () => {
    for (const p of of('cpu')) {
      const [w, h] = size(p);
      expect([w, h].map((v) => Math.round(v * 2) / 2), p.slug).toEqual(/^LGA/.test(p.specs.sk) ? [37.5, 45] : [40, 40]);
    }
    for (const p of of('stor')) {
      const { shape, mm } = driveSize(p);
      const [l, wd] = mm;
      // Hard drives stand on end, the way their labels read.
      const [w, h] = shape === '3.5' ? size(p).slice(0, 2).reverse() as [number, number] : size(p);
      expect(Math.abs(w - l), `${p.slug} length`).toBeLessThan(1.5);
      expect(Math.abs(h - wd), `${p.slug} width`).toBeLessThan(1);
    }
  });

  it('every CPU has its socket\'s own body, and a name its lid can print', () => {
    for (const p of of('cpu')) {
      expect(CPU_SOCKETS, p.slug).toContain(p.specs.sk);
      expect(p.name, p.slug).toMatch(p.specs.sk === 'LGA1851' ? /^Core Ultra \d \d/ : p.specs.sk === 'LGA1700' ? /^Core i\d-\d/ : /^Ryzen \d \d/);
    }
  });

  it('AMD undersides have as many contacts as their sockets', () => {
    expect(amdContacts()).toEqual({ AM5: 1718, AM4: 1331 });
  });

  it('every M.2 drive has its line\'s own label', () => {
    expect(of('stor').filter((p) => p.specs.m && !m2LineFor(p.slug)).map((p) => p.slug)).toEqual([]);
  });

  it('shows a one-piece frame whole and one fan of a pack', () => {
    for (const p of of('fan')) expect(size(p)[0], p.slug).toBeLessThan(p.specs.size * (p.specs.uni ?? 1) + 12);
  });

  it('has none for monitors and operating systems', () => {
    for (const cat of ['mon', 'os']) expect(buildPartModel(of(cat)[0]!)).toBeNull();
  });
});
