import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { CoolSpecs, Part } from '@pcbuilder/shared';

import { hasCadModel } from './cadList';
import { COOLER_LOOKS, coolerCadFan, hasCoolerLook } from './coolerLookList';
import { DESIGNS, measuredCooler, type CoolerRoom } from './coolerMeasured';
import { LOOK_INFO } from './fanLookList';

const parts: Part<CoolSpecs>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const air = parts.filter((p) => p.category === 'cool' && p.type === 'Air');
const reg = { geo: <T extends THREE.BufferGeometry>(g: T) => g, mat: <T extends THREE.Material>(m: T) => m };
const room = (o: Partial<CoolerRoom> = {}): CoolerRoom => ({ h: 200, ram: null, roof: 220, floor: () => 0, ...o });
const build = (slug: string, o?: Partial<CoolerRoom>) => measuredCooler(...COOLER_LOOKS[slug]!, room(o), reg as never);
const boxOf = (ms: THREE.Mesh[]) => ms.reduce((b, m) => b.union(new THREE.Box3().setFromObject(m)), new THREE.Box3());
/** The tall memory modules used below: from 53 mm in front of the socket. */
const ram = { z: 53, top: 44 };

describe('air coolers drawn from measurements', () => {
  it('covers every air cooler in the catalogue, and nothing else', () => {
    expect(air.filter((p) => !hasCoolerLook(p.slug)).map((p) => p.slug)).toEqual([]);
    expect(Object.keys(COOLER_LOOKS).filter((s) => !air.some((p) => p.slug === s))).toEqual([]);
  });

  it('draws each one as tall as the maker says, with sound shapes', () => {
    for (const p of air) {
      const s = DESIGNS[COOLER_LOOKS[p.slug]![0]];
      const m = build(p.slug, { h: p.specs.h });
      for (const q of m.meshes) for (const v of q.geometry.getAttribute('position').array) if (!Number.isFinite(v)) throw new Error(`${p.slug} has a broken point`);
      let top = boxOf(m.meshes).max.y;
      for (const f of m.fans) top = Math.max(top, f.at[1] + (f.down ? f.d : (f.tall ?? f.size)) / 2);
      // The NH-L12S pair have the fan underneath as sold; the maker's height is with it on top.
      const under = s.kind === 'flat' && s.fan.under ? s.fan.d + 1 : 0;
      expect(Math.abs(top + under - p.specs.h!), `${p.slug} is ${top.toFixed(1)} mm`).toBeLessThan(5);
    }
  });

  it('has the fans the catalogue lists', () => {
    for (const p of air) {
      expect(p.specs.air, p.slug).toBeDefined();
      const sizes = build(p.slug).fans.map((f) => f.size).sort();
      expect(sizes, p.slug).toEqual([...p.specs.air!.fans].sort());
      for (const f of build(p.slug).fans) {
        if (f.look === 'noctua') expect(hasCadModel(coolerCadFan(p.slug)), p.slug).toBe(true);
        else expect(LOOK_INFO[f.look], p.slug).toBeDefined();
      }
    }
  });

  it('keeps every fan and fin clear of tall memory', () => {
    for (const p of air) {
      const m = build(p.slug, { h: p.specs.h, ram, rc: p.specs.rc, ramHt: 44 });
      // Some top-down coolers really leave less room than that over the slots (compat.ts says so): never less than listed.
      const top = ram.top - Math.max(0, 44 - (p.specs.under ?? 44));
      for (const q of m.meshes) {
        const b = new THREE.Box3().setFromObject(q);
        expect(b.max.z > ram.z && b.min.y < top, `${p.slug}: ${JSON.stringify(b)}`).toBe(false);
      }
      for (const f of m.fans) {
        const [reach, low] = f.down ? [f.at[2] + f.size / 2, f.at[1] - f.d / 2] : [f.at[2] + f.d / 2, f.at[1] - (f.tall ?? f.size) / 2];
        expect(reach > ram.z && low < ram.top, `${p.slug} fan`).toBe(false);
      }
    }
  });

  it('says in the catalogue how far the wide ones reach towards the graphics card', () => {
    const bad: string[] = [];
    for (const p of air) {
      const m = build(p.slug, { h: p.specs.h });
      const reach = Math.max(-boxOf(m.meshes).min.x, ...m.fans.map((f) => f.size / 2 - f.at[0]));
      const { gp } = p.specs.air!;
      if (gp === undefined ? reach >= 66 : Math.abs(reach - gp) > 1) bad.push(`${p.slug}: drawn ${reach.toFixed(1)} mm, listed ${gp ?? 'nothing'}`);
    }
    expect(bad).toEqual([]);
  });

  it('is squeezed into a case that is too shallow rather than drawn through its side', () => {
    const m = build('cool-noctua-nh-u12a', { h: 120, roof: 130 });
    expect(boxOf(m.meshes).max.y).toBeLessThan(121);
  });

  it('puts the fan of an NH-L12S on top over parts too tall for it underneath', () => {
    const low = build('cool-noctua-nh-l12s').fans[0]!.at[1];
    const high = build('cool-noctua-nh-l12s', { ram }).fans[0]!.at[1];
    expect(low).toBeLessThan(44.5);
    expect(high + 7.5).toBeCloseTo(86, 0);
  });
});
