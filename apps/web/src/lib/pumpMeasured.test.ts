/**
 * AIO pump heads without a screen, drawn from measurements (pumpMeasured.ts): every one in the catalogue has a design
 * and a measured size, each stays inside that size, keeps clear of memory and the heatsinks behind the socket, and is
 * lit only when the real one is. Also: every AIO in the catalogue has its own pump and its own fans.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { colourBase, pumpBlock, radBase, type CoolSpecs, type Part } from '@pcbuilder/shared';
import { coolerCadFan } from './coolerLookList';
import { aioFanLookFor } from './fanLookList';
import { hasPumpLook, MEASURED_PUMPS, measuredPumpFor, type MeasuredPumpId } from './pumpLookList';
import type { PumpRegistry } from './pumpStyles';

// Marks are painted on canvases; tests run without a DOM, so give them a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let m: typeof import('./pumpMeasured');
let clear: { x: number; z: number };
beforeAll(async () => {
  m = await import('./pumpMeasured');
  const s = await import('./pumpStyles');
  clear = { x: s.RAM_CLEAR_X, z: s.RAM_CLEAR_Z };
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const reg: PumpRegistry = { geo: (g) => g, mat: (x) => x, tex: (t) => t };
const aios = parts.filter((p) => p.category === 'cool' && p.specs.r);
const screenless = aios.filter((p) => !p.specs.lcd);
/** Heads with no lights on the real ones. */
const UNLIT: MeasuredPumpId[] = ['nautilus', 'pure-loop-3', 'liquid-freezer-iii', 'liquid-freezer-iii-pro', 'kraken-core-plain', 'asus-proart', 'noctua-lc1', 'id-fx'];
/** Screw tabs and clamp plates that stick out past the head's catalogue size, along y (mm in all). */
const TABS: Partial<Record<MeasuredPumpId, number>> = { 'silent-loop-3': 11, 'aqua-elite-v3': 33, 'asus-proart': 20, 'frozen-prism': 29 };
/** The Aqua Elite's and Frozen Prism's metal foot plates and the ProArt LC's bracket are wider than the body (mm in all). */
const PLATE: Partial<Record<MeasuredPumpId, number>> = { 'aqua-elite-v3': 4, 'asus-proart': 13, 'frozen-prism': 2.4 };
/** Coolers whose own fans aren't drawn yet (docs/AIO_LOOKS.md), so the general fan stands in. */
const GENERAL_FANS = ['cool-tryx-panorama-se-360'];

describe('measured pump heads', () => {
  it('cover every AIO without a screen in the catalogue, each with a measured size', () => {
    for (const p of screenless) {
      expect(measuredPumpFor(p.slug), p.slug).toBeTruthy();
      expect(p.specs.pump, `${p.slug} pump size`).toBeDefined();
    }
  });

  it('list only catalogue AIOs without a screen', () => {
    for (const slug of Object.keys(MEASURED_PUMPS)) expect(screenless.some((p) => p.slug === slug), slug).toBe(true);
  });

  it('leave no AIO in the catalogue on a general pump, and only the listed ones on general fans', () => {
    for (const p of aios) {
      expect(hasPumpLook(p.slug), `${p.slug} pump`).toBe(true);
      expect(!!aioFanLookFor(p.slug, radBase(p.specs.r)) || !!coolerCadFan(p.slug), `${p.slug} fans`).toBe(!GENERAL_FANS.includes(colourBase(p.slug)));
    }
  });

  for (const [slug, design] of Object.entries(MEASURED_PUMPS)) {
    it(`${slug} (${design}) fits its size and clears memory and heatsinks`, () => {
      const p = parts.find((q) => q.slug === slug)!;
      const pb = pumpBlock(p);
      for (const white of [false, true]) {
        const sp = m.measuredPump(design, pb, white, reg);
        sp.group.updateMatrixWorld(true);
        const all = new THREE.Box3().setFromObject(sp.group, true);
        expect(all.max.x - all.min.x, 'width').toBeLessThanOrEqual(pb.w + 1 + (PLATE[design] ?? 0));
        expect(all.max.y - all.min.y, 'depth').toBeLessThanOrEqual(pb.d + 1 + (TABS[design] ?? 0));
        expect(all.max.z, 'height').toBeLessThanOrEqual(pb.h + 1.5);
        // The drawing fills the size it is given, so a wrong catalogue size shows up here too.
        expect(all.max.x - all.min.x, 'width').toBeGreaterThan(pb.w - 3);
        expect(all.max.z, 'height').toBeGreaterThan(pb.h - 3);
        expect(all.min.z, 'nothing under the CPU').toBeGreaterThanOrEqual(-0.01);
        let tris = 0;
        let meshes = 0;
        sp.group.traverse((o) => {
          const me = o as THREE.Mesh;
          if (!me.isMesh) return;
          meshes++;
          const g = me.geometry;
          tris += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
          const b = new THREE.Box3().setFromObject(o, true);
          if (b.max.x > clear.x + 1) expect(b.min.z, 'over the memory').toBeGreaterThanOrEqual(clear.z - 0.5);
          if (b.min.x < -47) expect(b.min.z, 'on the heatsinks').toBeGreaterThanOrEqual(16);
        });
        // Light enough for a phone.
        expect(tris, 'triangles').toBeLessThan(40000);
        expect(meshes, 'meshes').toBeLessThanOrEqual(16);
        expect(sp.hueMaps.length > 0, 'rainbow lights').toBe(!UNLIT.includes(design));
      }
    });
  }
});

describe("an AIO's own fans", () => {
  it('are white on a white cooler and black on a black one, whatever the case fans are', async () => {
    const { aioFanColours } = await import('./pumpLookList');
    const slot = (color: 'Black' | 'White') => ({ on: true, color, rgb: 'none' as const, glow: '#fff' });
    const fans = { top: { size: 120, dir: 'out' as const, slots: [slot('Black'), slot('Black'), slot('Black'), slot('Black')] }, rear: { size: 120, dir: 'out' as const, slots: [slot('White')] } };
    const cool = (slug: string) => parts.find((p) => p.slug === slug) as Part<CoolSpecs>;
    const white = aioFanColours(fans, cool('cool-thermalright-aqua-elite-360-v3-white'), 'top');
    expect(white.top!.slots.map((f) => f.color)).toEqual(['White', 'White', 'White', 'Black']);
    expect(white.rear).toBe(fans.rear);
    expect(aioFanColours(fans, cool('cool-thermalright-aqua-elite-360-v3'), 'rear').rear!.slots[0]!.color).toBe('Black');
    // A fan model picked for the radiator keeps its own colour, and air coolers change nothing.
    const picked = { ...fans, top: { ...fans.top, model: 'fan-noctua-nf-a12x25-pwm' } };
    expect(aioFanColours(picked, cool('cool-thermalright-aqua-elite-360-v3-white'), 'top')).toBe(picked);
    expect(aioFanColours(fans, cool('cool-noctua-nh-d15'), null)).toBe(fans);
  });
});
