import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PUMP, colourBase, type Part } from '@pcbuilder/shared';

import { PLAIN_PUMPS, plainPump, plainPumpLook } from './plainPump';

// Logos are painted on canvases; tests run without a DOM, so give them a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const reg = { geo: <T,>(g: T) => g, mat: <T,>(m: T) => m, tex: <T,>(t: T) => t };
const screenless = parts.filter((p) => p.category === 'cool' && p.specs.r && !p.specs.lcd);

describe('screenless AIO pumps', () => {
  it('gives every screenless AIO in the catalogue its own block shape and lighting', () => {
    for (const p of screenless) expect(plainPumpLook(p.slug), p.slug).toBeTruthy();
  });

  it('lists only catalogue AIOs without a screen', () => {
    for (const slug of Object.keys(PLAIN_PUMPS)) expect(screenless.some((p) => colourBase(p.slug) === slug || p.slug === slug), slug).toBe(true);
  });

  it('stays inside its block size, with lights only on the lit ones', () => {
    const glow = new THREE.MeshStandardMaterial({ emissive: '#ff2d95' });
    for (const [slug, look] of Object.entries(PLAIN_PUMPS)) {
      const g = plainPump({ look, white: false, pump: { ...DEFAULT_PUMP, sh: look.sh }, glow }, reg);
      const box = new THREE.Box3().setFromObject(g);
      expect(box.max.x - box.min.x, slug).toBeLessThanOrEqual(DEFAULT_PUMP.w + 0.5);
      expect(box.max.y - box.min.y, slug).toBeLessThanOrEqual(DEFAULT_PUMP.d + 0.5);
      expect(box.max.z, slug).toBeLessThanOrEqual(DEFAULT_PUMP.h + 1);
      expect(box.min.z, slug).toBeGreaterThanOrEqual(-0.01);
      let lit = 0;
      g.traverse((o) => { if ((o as THREE.Mesh).material === glow) lit++; });
      expect(lit > 0, slug).toBe(look.light !== 'none');
    }
  });
});
