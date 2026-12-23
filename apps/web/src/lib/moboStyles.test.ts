/** Motherboard looks: every catalogue board has its line's look and its slots, and every board stays inside its size. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { boardSize, SLOT_PITCH_MM, SLOT1_MM, type MoboSpecs, type Part } from '@pcbuilder/shared';
import { moboLayoutFor } from './moboLayout';
import { boardSlots, moboLookFor } from './moboLookList';
import { styledMobo } from './moboStyles';

// The model paints textures on canvases; tests run without a DOM, so give them a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const boards = parts.filter((p) => p.category === 'mobo') as Part<MoboSpecs>[];
const by = (slug: string) => boards.find((b) => b.slug === slug)!;

describe('motherboard looks', () => {
  it('matches every catalogue board to its line', () => {
    expect(boards.filter((m) => !moboLookFor(m)).map((m) => `${m.brand} ${m.name}`)).toEqual([]);
  });

  it('gives lines their own looks', () => {
    expect(moboLookFor(by('mobo-msi-mag-b650-tomahawk-wifi'))).toBe('msi-tomahawk');
    expect(moboLookFor(by('mobo-msi-mag-x870-tomahawk-wifi'))).toBe('msi-tomahawk-neon');
    expect(moboLookFor(by('mobo-msi-mag-b550-tomahawk'))).toBe('msi-tomahawk-rgb');
    expect(moboLookFor(by('mobo-asus-rog-strix-b850-a-gaming-wifi'))).toBe('rog-strix-white');
    expect(moboLookFor(by('mobo-asus-rog-strix-b850-i-gaming-wifi'))).toBe('rog-strix-itx');
    expect(moboLookFor(by('mobo-gigabyte-z790-aorus-pro-x'))).toBe('aorus-white');
    expect(moboLookFor(by('mobo-gigabyte-b650e-aorus-pro-x-usb4'))).toBe('aorus-master');
    expect(moboLookFor(by('mobo-msi-pro-a620m-e'))).toBe('msi-pro-basic');
  });

  it('puts each board\'s slots at real positions, the first x16 where the graphics card goes', () => {
    for (const m of boards) {
      const { slots } = boardSlots(m);
      const max = m.specs.ff === 'ITX' ? 1 : m.specs.ff === 'mATX' ? 4 : 7;
      const tag = `${m.brand} ${m.name}`;
      expect(slots.length, tag).toBeGreaterThan(0);
      expect(slots[0], tag).toEqual({ pos: m.specs.pcie ?? 1, size: 16 });
      expect(new Set(slots.map((s) => s.pos)).size, tag).toBe(slots.length);
      for (const s of slots) expect(s.pos >= 1 && s.pos <= max, tag).toBe(true);
    }
    // Read from the maker's spec page: two x16 and an x1 on the B650 Tomahawk.
    expect(boardSlots(by('mobo-msi-mag-b650-tomahawk-wifi')).slots.map((s) => s.size)).toEqual([16, 1, 16]);
  });

  it('draws every board inside its own outline', () => {
    // The rest are drawn from their measured layout: moboTraced.test.ts.
    for (const m of boards.filter((b) => !moboLayoutFor(b))) {
      const [w, h] = boardSize(m);
      const n = m.specs.ram ?? 4;
      const g = styledMobo(
        {
          look: moboLookFor(m), ff: m.specs.ff, w, h,
          socket: { x: w * 0.4, y: SLOT1_MM - 92, sk: m.specs.sk },
          ram: { xs: Array.from({ length: n }, (_, i) => (m.specs.ff === 'ITX' ? w - 18 - (n - i) * 9 : w * 0.62 + i * 9)), y0: 14, y1: 14 + Math.min(133, h * 0.6) },
          slots: boardSlots(m).slots.map((s) => ({ y: SLOT1_MM + (s.pos - 1) * SLOT_PITCH_MM, size: s.size })),
          m2: m.specs.m2 ?? 2, sata: boardSlots(m).sata, ssd: true, cpu: true,
        },
        { geo: (x) => x, mat: (p) => new THREE.MeshStandardMaterial(p), tex: (t) => t, light: () => new THREE.MeshStandardMaterial() },
      ).group;
      const b = new THREE.Box3().setFromObject(g);
      const tag = `${m.brand} ${m.name}`;
      expect(b.min.x, tag).toBeGreaterThanOrEqual(-0.01);
      expect(b.max.x, tag).toBeLessThanOrEqual(w + 0.6);
      expect(b.max.y, tag).toBeLessThanOrEqual(0.01);
      expect(b.min.y, tag).toBeGreaterThanOrEqual(-h - 0.01);
      // Nothing stands taller than the rear I/O (about 44 mm, the I/O shield's opening).
      expect(b.max.z, tag).toBeLessThanOrEqual(44);
    }
  });
});
