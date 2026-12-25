/** Measured motherboards: every layout belongs to a catalogue board, agrees with its specs, and is drawn inside its size. */
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { boardSize, type MoboSpecs, type Part } from '@pcbuilder/shared';
import { boardHoles } from './boardHoles';
import { boardPlace } from './boardPlace';
import { inset, plugKind } from './moboDetail';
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

  it('have a picture of their rear ports exactly where the layout says so', () => {
    for (const m of boards) {
      const file = new URL(`../../public/boards/rear/${boardPhotoFor(m)}.webp`, import.meta.url);
      expect(existsSync(file), tag(m)).toBe(!!moboLayoutFor(m)!.rear);
    }
  });

  it('have their lights on the board', () => {
    for (const m of boards) {
      const [w, h] = boardSize(m);
      for (const v of moboLayoutFor(m)!.covers)
        for (const p of v.light ?? []) {
          expect(p.length, tag(m)).toBeGreaterThan(2);
          for (const [x, y] of p) expect(Math.max(-x, x - w, -y, y - h), tag(m)).toBeLessThan(4);
        }
    }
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
        { layout: moboLayoutFor(m)!, photo: null, w, h, sk: m.specs.sk, cpu: true, ssd: true, holes: boardHoles(m.specs.ff).filter(([x, y]) => x < w - 4 && y < h - 4) },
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

  it('put each picture in graphics memory once, whatever wears it', () => {
    const canvas = () => ({ width: 0, height: 0, getContext: () => null });
    vi.stubGlobal('HTMLImageElement', class {});
    vi.stubGlobal('document', { createElement: canvas });
    try {
      const m = boards.find((x) => {
        const L = moboLayoutFor(x)!;
        return !L.lit && !L.covers.some((v) => v.light);
      })!;
      const [w, h] = boardSize(m);
      const photo = Object.assign(new HTMLImageElement(), { naturalWidth: 100, naturalHeight: 100 });
      const seen: unknown[] = [];
      const worn: THREE.Texture[] = [];
      tracedMobo(
        { layout: moboLayoutFor(m)!, photo, w, h, sk: m.specs.sk, cpu: true, ssd: true, holes: [] },
        {
          geo: (x) => x,
          mat: (p) => (p.map === undefined || worn.push(p.map as THREE.Texture), new THREE.MeshStandardMaterial(p)),
          tex: (t) => (seen.push(t.image), t),
          light: () => new THREE.MeshStandardMaterial(),
        },
      );
      expect(worn.filter((t) => t.image === photo).length, tag(m)).toBeGreaterThan(1);
      expect(new Set(seen).size, tag(m)).toBe(seen.length);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('have a 24-pin plug and a CPU power plug drawn as plugs', () => {
    for (const m of boards) {
      const power = moboLayoutFor(m)!.boxes.filter((o) => plugKind(o) === 'power');
      // The Godlike's is hidden under its right-hand cover in the photo, so it was not measured.
      if (!/Godlike/i.test(m.name)) expect(power.some((o) => Math.max(o[2], o[3]) > 50), tag(m)).toBe(true);
      expect(power.some((o) => Math.max(o[2], o[3]) < 20), tag(m)).toBe(true);
    }
  });

  it('keep their upright SATA plugs on the board', () => {
    for (const m of boards) {
      const [w, h] = boardSize(m);
      for (const o of moboLayoutFor(m)!.boxes.filter((q) => plugKind(q) === 'sataUp')) {
        expect(o[0] + o[2], tag(m)).toBeLessThanOrEqual(w + 0.05);
        expect(o[1] + o[3], tag(m)).toBeLessThanOrEqual(h + 0.05);
      }
    }
  });

  it('pull a heatsink outline in evenly, and leave too narrow ones alone', () => {
    expect(inset([[0, 0], [20, 0], [20, 10], [0, 10]], 2)).toEqual([[2, 2], [18, 2], [18, 8], [2, 8]]);
    expect(inset([[0, 0], [20, 0], [20, 3], [0, 3]], 2)).toBeNull();
  });
});
