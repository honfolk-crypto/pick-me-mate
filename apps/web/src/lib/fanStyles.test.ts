/**
 * The popular fans drawn in their own look: every look builds at each size its line is sold in, stays inside the
 * fan's real outline (so the overlap and fit tests' fan boxes still hold), and shows rainbow lighting as a gradient.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { CaseSpecs, FanSlot, Part } from '@pcbuilder/shared';
import { hasCadModel } from './cadList';
import { AIO_FAN_LOOKS, CASE_FAN_LOOKS, FAN_LOOKS, LOOK_INFO, caseFanLookFor, hasFanLook, lookDepth, type FanLookId } from './fanLookList';
import { isMeasured } from './fanMeasured';
import { styledFan, type Registry } from './fanStyles';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const reg: Registry = { geo: (g) => g, mat: (m) => m, screen: () => null };
const slot = (rgb: FanSlot['rgb'], color: FanSlot['color'] = 'Black'): FanSlot => ({ on: true, color, rgb, glow: '#00e5ff' });

describe('fan looks', () => {
  it('lists only catalogue fans, in a size and thickness the catalogue gives', () => {
    for (const [slug, look] of Object.entries(FAN_LOOKS)) {
      const p = parts.find((q) => q.slug === slug);
      expect(p, slug).toBeDefined();
      expect(p!.category).toBe('fan');
      expect(LOOK_INFO[look].sizes, slug).toContain(p!.specs.size);
      expect(lookDepth(look, p!.specs.size), `${slug} thickness`).toBe(p!.specs.t ?? 25);
    }
  });

  it("lists only catalogue AIOs, with fans in their radiator's size and thickness", () => {
    for (const [slug, look] of Object.entries(AIO_FAN_LOOKS)) {
      const p = parts.find((q) => q.slug === slug);
      expect(p, slug).toBeDefined();
      expect(p!.type, slug).toBe('AIO');
      const size = [280, 420].includes(p!.specs.r) || p!.specs.r === 140 ? 140 : 120;
      expect(LOOK_INFO[look].sizes, slug).toContain(size);
      expect(lookDepth(look, size), `${slug} fan thickness`).toBe(p!.specs.ft ?? 25);
    }
  });

  it('gives cases the fans they come with', () => {
    for (const [slug, looks] of Object.entries(CASE_FAN_LOOKS)) {
      const c = parts.find((q) => q.slug === slug);
      expect(c, slug).toBeDefined();
      const { stock } = c!.specs as CaseSpecs;
      let used = 0;
      for (const [zone, , size, style] of stock) {
        const look = caseFanLookFor(slug, stock, zone, size);
        const named = typeof looks === 'string' ? looks : looks[zone];
        if (!look || look !== named) continue;
        used++;
        // Lit where the case's fans are lit, dark where they aren't.
        expect(!LOOK_INFO[look].unlit, `${slug} ${zone}`).toBe(style === 'rgb');
      }
      expect(used, slug).toBeGreaterThan(0);
    }
  });

  it('gives a case no fans of its own in other positions or sizes, and a plain lit one where the maker names none', () => {
    const stock: CaseSpecs['stock'] = [['front', 3, 140, 'rgb'], ['rear', 1, 120, '']];
    expect(caseFanLookFor('case-x', stock, 'front', 140)).toBe('case-argb');
    expect(caseFanLookFor('case-x', stock, 'front', 120)).toBeNull();
    expect(caseFanLookFor('case-x', stock, 'top', 140)).toBeNull();
    expect(caseFanLookFor('case-x', stock, 'rear', 120)).toBeNull();
  });

  for (const look of Object.keys(LOOK_INFO) as FanLookId[]) {
    for (const size of LOOK_INFO[look].sizes) {
      it(`${look} ${size} mm stays inside its frame and lights in a gradient`, () => {
        const d = lookDepth(look, size);
        const n = LOOK_INFO[look].uni ?? 1;
        for (let i = 0; i < n; i++)
        for (const color of ['Black', 'White'] as const) {
          for (const rgb of ['none', 'static', 'rainbow'] as const) {
            const f = styledFan(look, size, d, slot(rgb, color), 0, reg, { i, n });
            const box = new THREE.Box3().setFromObject(f.group, true);
            // A share of a one-piece frame may reach up to the cover's 2.5 mm rounded edge into the next share, where
            // it is hidden inside it; the frame's own ends stay inside the fan's outline.
            expect(box.min.x, 'left edge').toBeGreaterThanOrEqual(-size / 2 - (i > 0 ? 2.6 : 0.5));
            expect(box.max.x, 'right edge').toBeLessThanOrEqual(size / 2 + (i < n - 1 ? 2.6 : 0.5));
            expect(box.max.y - box.min.y, 'height').toBeLessThanOrEqual(size + 1);
            expect(box.max.z - box.min.z, 'thickness').toBeLessThanOrEqual(d + 2);
            expect(f.rotor.children.length, "blades and hub").toBeGreaterThanOrEqual(2);
            // Fans with lights show rainbow as a moving hue gradient; unlit fans have none.
            if (rgb === 'rainbow' && !LOOK_INFO[look].unlit) expect(f.hueMaps.length, 'rainbow gradient').toBeGreaterThan(0);
            else expect(f.hueMaps.length).toBe(0);
          }
        }
      });
    }
  }

  it('draws one-piece frames as one piece: the shares of a FOBR 360 or Air Fusion 3 make one 360 mm frame', () => {
    for (const look of ['fobr', 'air-fusion-3', 'tt-uni', 'tl-ub36', 'antec-matrix', 'f360-core', 'f360-rgb'] as const) {
      const row = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const f = styledFan(look, 120, lookDepth(look, 120), slot('rainbow'), i / 3, reg, { i, n: 3 });
        f.group.position.x = (i - 1) * 120;
        row.add(f.group);
      }
      const size = new THREE.Box3().setFromObject(row, true).getSize(new THREE.Vector3());
      expect(size.x, look).toBeGreaterThan(358);
      expect(size.x, look).toBeLessThanOrEqual(361);
      expect(size.y, look).toBeLessThanOrEqual(121);
    }
  });

  it('draws every catalogue fan in its own look or from its maker model', () => {
    const plain = parts.filter((p) => p.category === 'fan' && !hasFanLook(p.slug) && !hasCadModel(p.slug)).map((p) => p.slug);
    expect(plain).toEqual([]);
  });

  describe('measured fans', () => {
    const measured = (Object.keys(LOOK_INFO) as FanLookId[]).filter(isMeasured);
    const build = (look: FanLookId, rev = false) => {
      const size = LOOK_INFO[look].sizes[0]!;
      return { size, ...styledFan(look, size, lookDepth(look, size), slot('none'), 0, reg, undefined, rev) };
    };
    /** Blade vertices as [radius, angle seen from the front (counter-clockwise +), distance towards the front]. */
    const bladePoints = (look: FanLookId, rev = false) => {
      const f = build(look, rev);
      f.group.updateMatrixWorld(true);
      const blades = f.rotor.children[0] as THREE.Mesh;
      const pos = blades.geometry.getAttribute('position');
      const v = new THREE.Vector3();
      return Array.from({ length: pos.count }, (_, i) => {
        v.fromBufferAttribute(pos, i).applyMatrix4(blades.matrixWorld);
        // The front is at -z, so x reads the other way round from there.
        return [Math.hypot(v.x, v.y), Math.atan2(v.y, -v.x), -v.z] as const;
      });
    };
    /** How many blades a circle of radius r crosses. */
    const count = (look: FanLookId, r: number) => {
      const N = 720;
      const hit = new Array<boolean>(N).fill(false);
      const pts = bladePoints(look);
      // The row of points nearest that radius, so the blade's sweep doesn't blur the gaps.
      const row = pts.reduce((m, [q]) => (Math.abs(q - r) < Math.abs(m - r) ? q : m), 0);
      for (const [q, a] of pts) if (Math.abs(q - row) < 0.05) hit[Math.floor(((a + Math.PI) / (Math.PI * 2)) * N) % N] = true;
      // One gap to each blade, going all the way round.
      const at = hit.flatMap((h, i) => (h ? [i] : []));
      return at.filter((x, i) => (i + 1 < at.length ? at[i + 1]! : at[0]! + N) - x > 17).length;
    };

    it('have the number of blades counted on the maker pictures', () => {
      // Counted half way out, where the gaps are wide; the P12 Pro's 5 degree slits are too narrow for this check.
      const want: Partial<Record<FanLookId, number>> = { p14: 5, 'p12-max': 5, 'p12-pro-rev': 5, 'silent-wings-4': 7, 'pure-wings-3': 7, 'rs140-max': 7, 'tl-c12-pro': 9, fk120: 9, fc120: 9, f120p: 7, 'light-wings-lx': 9 };
      for (const [look, n] of Object.entries(want)) expect(count(look as FanLookId, LOOK_INFO[look as FanLookId].sizes[0]! * 0.3), look).toBe(n);
    });

    it('push air out of the back, and out of the front with reverse blades', () => {
      // The fan turns counter-clockwise seen from the front, so the leading (counter-clockwise) edge is the front one.
      const lean = (rev: boolean) => {
        const n = 5;
        const pts = bladePoints('p14', rev).filter(([r]) => Math.abs(r - 40) < 1.5);
        const step = (Math.PI * 2) / n;
        // Slope of depth against angle within one blade, summed over all of them.
        let sum = 0;
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j += 7) {
            const da = pts[j]![1] - pts[i]![1];
            if (Math.abs(da) > 0.05 && Math.abs(da) < step * 0.3) sum += Math.sign(da) * (pts[j]![2] - pts[i]![2]);
          }
        return sum;
      };
      expect(lean(false)).toBeGreaterThan(0);
      expect(lean(true)).toBeLessThan(0);
    });

    it('show reverse blades without being mirrored, so names read the right way', () => {
      for (const look of measured) expect(build(look, true).ownReverse, look).toBe(true);
    });

    it('stay light enough for a phone', () => {
      for (const look of measured) {
        let tris = 0;
        let meshes = 0;
        build(look).group.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          meshes++;
          tris += (m.geometry.index?.count ?? m.geometry.getAttribute('position').count) / 3;
        });
        expect(tris, look).toBeLessThan(24_000);
        expect(meshes, look).toBeLessThan(16);
      }
    });
  });
});
