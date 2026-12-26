/**
 * Graphics card looks: every card in the catalogue is matched to its line's look, and every card builds inside its
 * own size (length x height x thickness), with lights only on cards that have them and the power plugs its chip uses.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { GpuSpecs, Part } from '@pcbuilder/shared';
import { BACKS, EDGES, type BackPen } from './gpuBacks';
import { badgeFor } from './gpuBadges';
import { ENDS } from './gpuEnds';
import { fanFor } from './gpuFans';
import { GPU_LOOKS, gpuLookFor, powerPlugs } from './gpuLookList';
import { gpuBracket, styledGpu, ventsFor, type GpuRegistry } from './gpuStyles';
import { coverAt, GPU_TOPS } from './gpuTops';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const gpus = parts.filter((p) => p.category === 'gpu') as Part<GpuSpecs>[];

function build(g: Part<GpuSpecs>) {
  const lightM = new THREE.MeshStandardMaterial({ emissive: '#ff2d95' });
  const reg: GpuRegistry = {
    geo: (x) => x,
    mat: (p) => new THREE.MeshStandardMaterial(p),
    tex: (t) => t,
    light: () => lightM,
  };
  const look = gpuLookFor(g);
  const n = Math.max(1, (g.specs.fans ?? 3) - (look && GPU_LOOKS[look].backFan ? 1 : 0));
  const h = g.specs.h ?? 125;
  const th = g.specs.th ?? 40;
  const fs = Math.round(Math.min(100, (g.specs.l - 20) / n - 6, h - 16));
  const s = styledGpu({ look, len: g.specs.l, h, th, colour: g.specs.c, white: false, fans: n, fanSize: fs, fe: g.specs.fe === 1, led: g.specs.led, plugs: powerPlugs(g, look), over: false }, reg);
  s.group.updateMatrixWorld(true);
  let lit = 0;
  s.group.traverse((o) => (o as THREE.Mesh).isMesh && (o as THREE.Mesh).material === lightM && lit++);
  return { group: s.group, spinners: s.rotors, tris: triangles(s.group), box: new THREE.Box3().setFromObject(s.group), rotors: s.rotors.length, lit, n, h, th, fs };
}

function triangles(g: THREE.Object3D) {
  let n = 0;
  g.traverse((o) => {
    const p = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (p) n += (p.index?.count ?? p.getAttribute('position').count) / 3;
  });
  return n;
}

describe('graphics card looks', () => {
  it('matches every catalogue card to its line', () => {
    const none = gpus.filter((g) => !gpuLookFor(g)).map((g) => `${g.brand} ${g.name}`);
    expect(none).toEqual([]);
  });

  it('draws every card inside its own size, with its fans and only the lights it has', () => {
    for (const g of gpus) {
      const r = build(g);
      const tag = `${g.brand} ${g.name}`;
      // Lights and trim may stand up to 1.5 mm proud; nothing else leaves the card's box.
      expect(r.box.min.x, tag).toBeGreaterThanOrEqual(-0.5);
      expect(r.box.max.x, tag).toBeLessThanOrEqual(g.specs.l + 0.5);
      expect(r.box.min.y, tag).toBeGreaterThanOrEqual(-0.5);
      expect(r.box.max.y, tag).toBeLessThanOrEqual(r.h + 1.5);
      expect(r.box.min.z, tag).toBeGreaterThanOrEqual(-0.5);
      expect(r.box.max.z, tag).toBeLessThanOrEqual(r.th + 1.5);
      const look = gpuLookFor(g)!;
      expect(r.rotors, tag).toBe(r.n + (GPU_LOOKS[look].backFan ? 1 : 0));
      if (!g.specs.led) expect(r.lit, tag).toBe(0);
    }
  });

  it('gives every line its own backplate, with openings and printing inside the plate', () => {
    for (const g of gpus) {
      const look = gpuLookFor(g)!;
      const tag = `${g.brand} ${g.name}`;
      expect(EDGES[look], tag).toBeDefined();
      const back = BACKS[look];
      let box = back.box;
      let drawn = 0;
      const inside = (what: string, ...p: [number, number][]) => {
        drawn++;
        for (const [x, y] of p) expect(x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3], `${tag}: ${what} at ${x}, ${y}`).toBe(true);
      };
      const pen: BackPen = {
        fans: g.specs.fans ?? 3,
        len: g.specs.l,
        family: 'GEFORCE RTX',
        chip: '5070',
        from: (...b) => void (box = b),
        window: (...p) => inside('window', ...p),
        slot: (...p) => inside('slot', ...p),
        screws: (list) => inside('screw', ...list),
        spring: (x0, y0, x1, y1) => inside('bracket', [x0, y0], [x1, y1]),
        fan: (x, y) => inside('fan', [x, y]),
        raise: () => void drawn++,
        poly: () => void drawn++,
        line: () => void drawn++,
        text: (s, x, y) => inside(s, [x, y]),
        mark: (_, x, y) => inside('mark', [x, y]),
        over: () => undefined,
      };
      back.draw(pen);
      expect(drawn, tag).toBeGreaterThan(0);
    }
  });

  it('puts a mark only on fans whose real hubs carry one', () => {
    // Plain on the real card.
    const plain = new Set(['fe', 'intel-le', 'msi-suprim']);
    for (const g of gpus) {
      const look = gpuLookFor(g)!;
      for (let i = 0; i < (g.specs.fans ?? 3); i++) {
        const b = badgeFor(look, i);
        // Nitro+ has its fox on the middle fan only.
        const none = plain.has(look) || (look.startsWith('sapphire-nitro') && i !== 1);
        expect(!!b && !b.plain, `${g.brand} ${g.name} fan ${i + 1}`).toBe(!none);
      }
    }
  });

  it('spins the middle fan the other way only on the cards whose real middle fan is mirrored', () => {
    for (const g of gpus) {
      const look = gpuLookFor(g)!;
      const r = build(g);
      const fan = fanFor(look, r.n, '');
      const dirs = r.spinners.slice(0, r.n).map((s) => s.userData.dir as number);
      const mirrored = dirs.map((d) => d !== dirs[0]);
      expect(mirrored, `${g.brand} ${g.name}`).toEqual(dirs.map((_, i) => !!fan.counter && r.n === 3 && i === 1));
    }
  });

  it('keeps every top edge between the backplate and the front, from bracket to far end', () => {
    for (const [look, t] of Object.entries(GPU_TOPS)) {
      const xs = t!.low.map(([x]) => x);
      expect([...xs].sort((a, b) => a - b), look).toEqual(xs);
      for (let x = 0; x <= 1; x += 0.05) {
        expect(coverAt(t!, x), look).toBeGreaterThan(0);
        expect(coverAt(t!, x), look).toBeLessThanOrEqual(1);
      }
    }
  });

  it('keeps everything on a far end on that end, and names a real line', () => {
    for (const [look, end] of Object.entries(ENDS)) {
      expect(GPU_LOOKS, look).toHaveProperty(look);
      const spots = [...(end.pieces ?? []).flatMap((q) => q.p), ...(end.lines ?? []).flatMap((q) => q.p), ...(end.holes ?? []), ...(end.screws ?? []), ...(end.sink?.plates ?? []).flatMap((q) => q.p), ...(end.sink?.pipes ?? []).map(([u, v]) => [u, v]), ...(end.prints ?? []).map((q) => q.at)];
      for (const at of spots) for (const n of at) {
        expect(n, look).toBeGreaterThanOrEqual(0);
        expect(n, look).toBeLessThanOrEqual(1);
      }
      for (const q of end.pieces ?? []) expect(q.up ?? 0.35, look).toBeLessThanOrEqual(0.5);
    }
  });

  it('turns the low profile card\'s power socket out of its far end, where the real one is', () => {
    const r = build(gpus.find((g) => gpuLookFor(g) === 'gb-low')!);
    const plug = r.group.getObjectsByProperty('type', 'Group').map((g) => g.userData.plug).find(Boolean);
    expect(plug.end).toBeTruthy();
    expect(plug.at.x).toBeGreaterThan(r.box.max.x - 25);
  });

  it('keeps the air holes of every slot bracket inside the plate', () => {
    const reg: GpuRegistry = { geo: (x) => x, mat: (p) => new THREE.MeshStandardMaterial(p), tex: (t) => t, light: () => new THREE.MeshStandardMaterial() };
    for (const look of ['asus-tuf', 'pny', 'asrock-challenger'] as const) {
      for (const z1 of [18, 37, 57]) {
        const g = gpuBracket({ z0: -2, z1, y0: 8, y1: 115, black: false, vents: ventsFor(look) }, reg);
        const box = new THREE.Box3().setFromObject(g);
        expect(box.min.z, look).toBeGreaterThanOrEqual(-2.5);
        expect(box.max.z, look).toBeLessThanOrEqual(z1 + 0.5);
      }
    }
  });

  it('gives each card the power plugs its chip and maker use', () => {
    const by = (slug: string) => gpus.find((g) => g.slug === slug)!;
    // Reviews: Pulse RX 9070 XT two 8-pin; Steel Legend RX 9070 XT two 8-pin; GAMING OC RX 9070 XT three 8-pin;
    // TUF RTX 5070 Ti one 16-pin; Arc B580 Limited Edition one 8-pin.
    const plug = (slug: string) => powerPlugs(by(slug), gpuLookFor(by(slug)));
    expect(plug('gpu-sapphire-pulse-radeon-rx-9070-xt')).toBe('2x8');
    expect(plug('gpu-asrock-radeon-rx-9070-xt-steel-legend-16gb')).toBe('2x8');
    expect(plug('gpu-gigabyte-radeon-rx-9070-xt-gaming-oc-16g')).toBe('3x8');
    expect(plug('gpu-asus-prime-radeon-rx-9070-xt-oc')).toBe('3x8');
    expect(plug('gpu-asus-tuf-gaming-geforce-rtx-5070-ti')).toBe('16pin');
    expect(plug('gpu-intel-arc-b580-limited-edition')).toBe('1x8');
  });

  it('leaves every fan open to the front, on every card', () => {
    for (const g of gpus) {
      const r = build(g);
      // The low profile card's fans are only 50 mm across.
      const off = Math.min(26, r.fs * 0.4);
      for (const rotor of r.spinners.slice(0, r.n)) {
        const hub = rotor.getWorldPosition(new THREE.Vector3());
        // Looking straight in at eight points round each fan: a blade, the fins or a gap between them, never the shroud.
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const from = new THREE.Vector3(hub.x + Math.cos(a) * off, hub.y + Math.sin(a) * off, r.th + 50);
          const hit = new THREE.Raycaster(from, new THREE.Vector3(0, 0, -1)).intersectObject(r.group, true)[0];
          expect(hit ? hit.point.z : 0, `${g.brand} ${g.name}`).toBeLessThan(r.th - 2);
        }
      }
    }
  }, 30_000);

  it('stays light enough for phones: under 60,000 triangles a card', () => {
    for (const g of gpus) expect(build(g).tris, `${g.brand} ${g.name}`).toBeLessThan(60000);
  });
});
