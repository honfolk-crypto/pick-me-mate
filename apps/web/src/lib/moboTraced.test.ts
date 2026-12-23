/** Measured motherboards: every layout belongs to a catalogue board, agrees with its specs, and is drawn inside its size. */
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { boardSize, type MoboSpecs, type Part } from '@pcbuilder/shared';
import { boardPlace } from './boardPlace';
import { boardPhotoFor, moboLayoutFor, slotPos } from './moboLayout';
import layouts from './moboLayouts.json';
import { tracedMobo } from './moboTraced';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const boards = (parts.filter((p) => p.category === 'mobo') as Part<MoboSpecs>[]).filter((m) => moboLayoutFor(m));
const tag = (m: { brand: string; name: string }) => `${m.brand} ${m.name}`;

describe('measured motherboards', () => {
  it('belong to catalogue boards and have their photo', () => {
    expect(boards.length).toBe(Object.keys(layouts).length);
    for (const m of boards) expect(existsSync(new URL(`../../public/boards/${boardPhotoFor(m)}.webp`, import.meta.url)), tag(m)).toBe(true);
  });

  it('agree with the catalogue on memory slots and where the graphics card goes', () => {
    for (const m of boards) {
      const L = moboLayoutFor(m)!;
      expect(L.dimm.length, tag(m)).toBe(m.specs.ram);
      const first = L.slots.find((s) => s.s === 16);
      expect(first, tag(m)).toBeTruthy();
      expect(slotPos(first!.y, m.specs.ff), tag(m)).toBe(m.specs.pcie ?? 1);
    }
  });

  it('have the socket between the I/O and the memory, above the first slot', () => {
    for (const m of boards) {
      const at = boardPlace(m);
      expect(at.sx, tag(m)).toBeGreaterThan(60);
      expect(at.sx + 27, tag(m)).toBeLessThan(at.ram[0]!);
      expect(at.slotY - at.sy, tag(m)).toBeGreaterThan(60);
      expect(at.slotY - at.sy, tag(m)).toBeLessThan(150);
    }
  });

  it('are drawn inside their own outline and under the rear I/O height', () => {
    for (const m of boards) {
      const [w, h] = boardSize(m);
      const g = tracedMobo(
        { layout: moboLayoutFor(m)!, photo: null, w, h, sk: m.specs.sk, cpu: true, ssd: true },
        { geo: (x) => x, mat: (p) => new THREE.MeshStandardMaterial(p), tex: (t) => t, light: () => new THREE.MeshStandardMaterial() },
      ).group;
      const b = new THREE.Box3().setFromObject(g);
      expect(b.min.x, tag(m)).toBeGreaterThanOrEqual(-0.01);
      expect(b.max.x, tag(m)).toBeLessThanOrEqual(w + 1);
      expect(b.max.y, tag(m)).toBeLessThanOrEqual(0.01);
      expect(b.min.y, tag(m)).toBeGreaterThanOrEqual(-h - 0.01);
      expect(b.max.z, tag(m)).toBeLessThanOrEqual(44);
    }
  });
});
