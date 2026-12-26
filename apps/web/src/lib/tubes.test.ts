/**
 * Checks that AIO tubes find their way from the radiator to the pump around the other parts (memory, graphics card,
 * fans, PSU and shroud) rather than through them, for every radiator position and tube end in every case.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildFanState, checkCompat, colourBase, gpuMounts, tubeEnds, zoneBlockedByGpu, type CaseSpecs, type Part } from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';

// The model paints a few textures on canvases; tests run without a DOM, so give them a canvas that draws nothing.
const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const by = (slug: string) => {
  const p = parts.find((q) => q.slug === slug);
  if (!p) throw new Error(`missing ${slug}`);
  return p;
};
// Colours of one case are separate catalogue items with the same sizes (checked in colourItems.test.ts): check one.
const cases = parts.filter((p) => p.category === 'case' && colourBase(p.slug) === p.slug) as Part<CaseSpecs>[];
const BOARDS: [string, string, string][] = [
  ['ATX', 'mobo-msi-mag-b650-tomahawk-wifi', 'psu-corsair-rm850e'],
  ['ITX', 'mobo-asus-rog-strix-b850-i-gaming-wifi', 'psu-corsair-sf850-platinum'],
  // For cases that take neither of those pairs (Tower 300: no ATX board, no SFX power supply).
  ['mATX', 'mobo-msi-pro-b650m-a-wifi', 'psu-corsair-rm850e'],
];
/** The same, with an ATX power supply beside the Mini-ITX board where a case takes no other pair (Tower 200). */
const boardsFor = (c: Part<CaseSpecs>) =>
  c.specs.ff.join() === 'ITX' && !c.specs.psu.t.some((t) => t.startsWith('SFX')) ? BOARDS.map(([ff, mobo, psu]) => [ff, mobo, ff === 'ITX' ? 'psu-corsair-rm850e' : psu] as const) : BOARDS;
/** A thick-radiator 360 with a round pump, and a 240 with a screen. */
const AIOS = ['cool-arctic-liquid-freezer-iii-360', 'cool-nzxt-kraken-elite-240'];
const AVOID = ['gpu', 'ram', 'fans', 'psu', 'shroud'];
/**
 * The fittings on the end tank are left out: where every fan position is filled, the tank of a radiator in one position
 * can sit against the fans of the next (a front radiator's top tank under the front-most top fan), which is a tight
 * fit in the real case too and not something routing can change.
 */
const FITTING = 45;
/**
 * Tube ends that have no clear way in the real case either, so the builder would pick the other end: in the A3-mATX
 * the front-top corner holds the power supply; in the CH780 the card only mounts upright at the rear, 8 mm over the
 * bottom radiator, so it covers the rear end tank; in the Retro 360 the side radiator's bottom tank is down inside the
 * power supply cover, under the front fan on that cover, so its tubes leave at the top unless the user says otherwise;
 * in the PANO 130R that tank stands right beside the front fan on the power supply cover; in the D41 a full-size board's
 * card lies about 10 mm over the fans of a thick radiator on the floor, across its rear end tank.
 */
const TIGHT = ['case-lian-li-a3-matx top front', 'case-deepcool-ch780 bottom rear', 'case-thermaltake-retro-360-tg side bottom', 'case-msi-mag-pano-130r-pz side bottom', ...['mesh', 'std', 'sc'].map((v) => `case-jonsbo-d41-${v} bottom rear`)];

/** The box round a part in its own axes, so a fan that stands at a slant isn't given a wider one. */
function ownBox(o: THREE.Object3D): THREE.Box3 {
  const into = o.matrixWorld.clone().invert();
  const box = new THREE.Box3();
  o.traverse((q) => {
    const g = (q as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (!g) return;
    if (!g.boundingBox) g.computeBoundingBox();
    box.union(g.boundingBox!.clone().applyMatrix4(q.matrixWorld.clone().premultiply(into)));
  });
  return box;
}

describe('3D view: AIO tubes', () => {
  it('route around the other parts from the radiator to the pump', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const c of cases)
      for (const [ff, mobo, psu] of boardsFor(c))
        for (const cool of ff === 'mATX' && (c.specs.ff.includes('ATX') || c.specs.psu.t.some((t) => t.startsWith('SFX'))) ? [] : AIOS.map(by))
          for (const gpuMount of c.specs.gm?.some((m) => m.def) ? gpuMounts(c) : [null])
          for (const z of c.specs.zones) {
            // Positions that only exist with another side panel, or that the card's mount rules out (NR200P left side
            // with a vertical card), are left empty.
            if (!z.rad.includes(cool.specs.r) || z.need || zoneBlockedByGpu(c, z, gpuMount)) continue;
            const b = { case: c, mobo: by(mobo), cpu: by('cpu-amd-ryzen-5-7600'), cool, ram: by('ram-g-skill-trident-z5-neo-rgb-32gb-2-16gb-ddr5-6000-cl30'), gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), stor: null, psu: by(psu), radPos: z.id, gpuMount };
            if (checkCompat(b as never).length) continue;
            for (const end of tubeEnds(z)) {
              if (TIGHT.includes(`${c.slug} ${z.id} ${end}`)) continue;
              const fans = buildFanState(c.specs);
              for (const q of Object.values(fans)) q.slots.forEach((f) => (f.on = true));
              const m = buildPcModel({ ...b, radTubes: end, fans, selected: null, spin: false } as unknown as SceneInput, { airflow: false });
              m.group.updateMatrixWorld(true);
              const boxes: [string, THREE.Box3, THREE.Matrix4][] = [];
              const rad: THREE.Box3[] = [];
              const tubes: THREE.Mesh[] = [];
              for (const o of m.group.children) {
                const p = o.userData.part as string;
                if (p === 'tubes') tubes.push(o as THREE.Mesh);
                else if (p === 'radiator') rad.push(new THREE.Box3().setFromObject(o).expandByScalar(-1));
                else if (AVOID.includes(p)) boxes.push([p, ownBox(o).expandByScalar(-1), o.matrixWorld.clone().invert()]);
              }
              expect(tubes.length).toBe(2);
              m.dispose();
              // A radiator drawn inside the PSU shroud (floor fans in a few dual-chamber cases whose rear chamber
              // depth isn't published) has nowhere clear to start from; that is a case-data gap, not routing.
              if (rad.some((r) => boxes.some(([n, bx, into]) => (n === 'shroud' || n === 'psu') && bx.clone().applyMatrix4(into.clone().invert()).intersectsBox(r)))) continue;
              checked++;
              const hit = new Set<string>();
              for (const t of tubes) {
                const path = (t.geometry as THREE.TubeGeometry).parameters.path;
                const start = path.getPoint(0);
                for (let i = 0; i <= 80; i++) {
                  const p = path.getPoint(i / 80);
                  if (p.distanceTo(start) < FITTING) continue;
                  for (const [n, bx, into] of boxes) {
                    // Tubes from a radiator behind the tray come through it low down, by the shroud's cable cut-outs.
                    if (n === 'shroud' && z.back) continue;
                    if (bx.containsPoint(p.clone().applyMatrix4(into))) hit.add(n);
                  }
                }
              }
              if (hit.size) bad.push(`${c.slug} + ${ff} board + ${cool.slug} in ${z.id}, tubes at the ${end}: through ${[...hit].join(', ')}`);
            }
          }
    expect(checked).toBeGreaterThan(300);
    expect(bad).toEqual([]);
  }, 120_000);

  // With every top fan in place the H9's tubes have no room over the pump, so there they go in at its side.
  it('leave an upright radiator at its top and go in at the top of the pump by default, never from underneath', () => {
    for (const [caseSlug, id, up] of [['case-lian-li-o11-dynamic-evo', 'side', 20], ['case-nzxt-h9-flow-2025', 'side', -15], ['case-corsair-4000d-airflow', 'front', 20]] as const)
      for (const cool of AIOS.map(by)) {
        const c = by(caseSlug) as Part<CaseSpecs>;
        const z = c.specs.zones.find((q) => q.id === id)!;
        if (!z.rad.includes(cool.specs.r)) continue;
        expect(tubeEnds(z)[0], caseSlug).toBe('top');
        const m = buildPcModel({ case: c, mobo: by('mobo-msi-mag-b650-tomahawk-wifi'), cpu: by('cpu-amd-ryzen-5-7600'), cool, ram: by('ram-g-skill-trident-z5-neo-rgb-32gb-2-16gb-ddr5-6000-cl30'), gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), stor: null, psu: by('psu-corsair-rm850e'), radPos: id, fans: buildFanState(c.specs), selected: null, spin: false } as unknown as SceneInput, { airflow: false });
        const pump = new THREE.Box3();
        for (const o of m.group.children) if (o.userData.part === 'pump') pump.expandByObject(o);
        const middle = (pump.min.y + pump.max.y) / 2;
        const tubes = m.group.children.filter((o) => o.userData.part === 'tubes') as THREE.Mesh[];
        m.dispose();
        for (const t of tubes) {
          const path = (t.geometry as THREE.TubeGeometry).parameters.path;
          expect(path.getPoint(0).y, `${caseSlug} ${cool.slug}: tank end above the pump`).toBeGreaterThan(path.getPoint(1).y);
          // The fitting stands on the pump's upper side, straight up or as an elbow turned towards the glass.
          expect(t.userData.foot[1] - middle, `${caseSlug} ${cool.slug}: fittings on the upper side`).toBeGreaterThan(up);
          expect(path.getTangent(1).y, `${caseSlug} ${cool.slug}: not from underneath`).toBeLessThan(0.01);
        }
      }
  });

  it('plug into fittings that stand square on the pump block, side by side and level, on every pump look', async () => {
    const { PUMP_LOOKS } = await import('./pumpLookList');
    const { FITTING_LEN } = await import('./tubeRoute');
    const coolers = [...new Set(Object.values(PUMP_LOOKS))].map((look) => Object.keys(PUMP_LOOKS).find((k) => PUMP_LOOKS[k] === look)!);
    coolers.push('cool-arctic-liquid-freezer-iii-360', 'cool-nzxt-kraken-elite-240', 'cool-deepcool-lt720');
    const bad: string[] = [];
    let checked = 0;
    for (const caseSlug of ['case-lian-li-o11-dynamic-evo', 'case-lian-li-lancool-216', 'case-corsair-4000d-airflow'])
      for (const slug of coolers) {
        const c = parts.find((q) => q.slug === caseSlug) as Part<CaseSpecs> | undefined;
        const cool = parts.find((q) => q.slug === slug);
        if (!c || !cool) continue;
        const b = { case: c, mobo: by('mobo-msi-mag-b650-tomahawk-wifi'), cpu: by('cpu-amd-ryzen-5-7600'), cool, ram: by('ram-g-skill-trident-z5-neo-rgb-32gb-2-16gb-ddr5-6000-cl30'), gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), stor: null, psu: by('psu-corsair-rm850e') };
        for (const z of c.specs.zones) {
          if (!z.rad.includes(cool.specs.r) || z.need) continue;
          const m = buildPcModel({ ...b, radPos: z.id, fans: buildFanState(c.specs), selected: null, spin: false } as unknown as SceneInput, { airflow: false });
          m.group.updateMatrixWorld(true);
          const pump: THREE.Box3[] = [];
          const tubes: THREE.Mesh[] = [];
          for (const o of m.group.children) {
            if (o.userData.part === 'tubes') tubes.push(o as THREE.Mesh);
            if (o.userData.part === 'pump') o.traverse((q) => (q as THREE.Mesh).isMesh && pump.push(new THREE.Box3().setFromObject(q)));
          }
          m.dispose();
          if (tubes.length !== 2) continue;
          checked++;
          const tag = `${caseSlug} ${z.id} ${slug}`;
          const ends = tubes.map((t) => {
            const path = (t.geometry as THREE.TubeGeometry).parameters.path;
            return { foot: new THREE.Vector3(...(t.userData.foot as [number, number, number])), end: path.getPoint(1), out: path.getTangent(1).negate().normalize(), back: path.getPoint(1 - Math.min(0.5, (FITTING_LEN * 0.8) / path.getLength())) };
          });
          for (const e of ends) {
            // The last stretch runs straight out of the fitting.
            const run = e.back.clone().sub(e.end).normalize();
            if (run.dot(e.out) < 0.99) bad.push(`${tag}: tube bends inside its fitting`);
            // The fitting's foot sits on the block.
            const gap = Math.min(...pump.map((bx) => bx.distanceToPoint(e.foot)));
            if (gap > 1.5) bad.push(`${tag}: fitting ${gap.toFixed(1)} mm off the pump`);
            // The tube starts at the fitting's tip: straight out from the foot, or over an elbow no longer than it has to be.
            const reach = e.end.distanceTo(e.foot);
            if (Math.abs(e.out.z) < 0.5 ? Math.abs(reach - FITTING_LEN) > 0.5 : reach > 50) bad.push(`${tag}: tube ${reach.toFixed(1)} mm from its fitting's foot`);
          }
          // Both fittings level with each other and the same way out.
          if (Math.abs(ends[0]!.end.z - ends[1]!.end.z) > 0.5) bad.push(`${tag}: fittings not level`);
          if (ends[0]!.out.dot(ends[1]!.out) < 0.99) bad.push(`${tag}: fittings point different ways`);
        }
      }
    expect(checked).toBeGreaterThan(40);
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);

  // Kittin, 25 Dec 2026: the MAGCurve's tubes went straight into its screen. The sides are the ones in the makers' photos.
  it('leave wrap-round and display heads on the side the maker puts their fittings, and never cross in front of any head', async () => {
    const { PUMP_LOOKS } = await import('./pumpLookList');
    const SIDES: Record<string, 1 | -1> = { magcurve: 1, 'hs-lcd': 1, 'hs2-lcd-c': 1, 'hs2-lcd-s': 1, 'hs2-oled': 1, panorama: -1, 'panorama-se': -1, 'panorama-se-v2': -1, stage: -1, holo: -1, trofeo: -1, 'wonder-vision': -1, 'hyper-vision': -1, 'hyte-q60': -1, 'glacier-one-lcd': 1 };
    const bad: string[] = [];
    for (const look of new Set(Object.values(PUMP_LOOKS)))
      for (const [caseSlug, radPos] of [['case-lian-li-o11-dynamic-evo', 'side'], ['case-lian-li-lancool-216', 'top'], ['case-corsair-4000d-airflow', 'front']] as const) {
        const cool = parts.find((q) => PUMP_LOOKS[q.slug] === look && q.specs.r === 360) ?? by(Object.keys(PUMP_LOOKS).find((k) => PUMP_LOOKS[k] === look)!);
        const c = by(caseSlug) as Part<CaseSpecs>;
        if (!c.specs.zones.find((z) => z.id === radPos)!.rad.includes(cool.specs.r)) continue;
        const m = buildPcModel({ case: c, mobo: by('mobo-msi-mag-b650-tomahawk-wifi'), cpu: by('cpu-amd-ryzen-5-7600'), cool, ram: by('ram-g-skill-trident-z5-neo-rgb-32gb-2-16gb-ddr5-6000-cl30'), gpu: by('gpu-sapphire-pulse-radeon-rx-9060-xt-16gb'), stor: null, psu: by('psu-corsair-rm850e'), radPos, fans: buildFanState(c.specs), selected: null, spin: false } as unknown as SceneInput, { airflow: false });
        m.group.updateMatrixWorld(true);
        const head = new THREE.Box3();
        for (const o of m.group.children) if (o.userData.part === 'pump') head.expandByObject(o);
        const tag = `${cool.slug} in ${caseSlug}`;
        const mid = head.getCenter(new THREE.Vector3());
        // Inside the head, or ahead of its face, more than a tube's radius in from its edges.
        const front = head.clone().expandByVector(new THREE.Vector3(-8, -8, 0));
        front.max.z += 400;
        for (const t of m.group.children.filter((o) => o.userData.part === 'tubes') as THREE.Mesh[]) {
          const foot = new THREE.Vector3(...(t.userData.foot as [number, number, number]));
          if (SIDES[look] && Math.sign(foot.y - mid.y) !== SIDES[look]) bad.push(`${tag}: fittings on the wrong side`);
          const path = (t.geometry as THREE.TubeGeometry).parameters.path;
          if (path.getPoints(100).some((p) => p.distanceTo(foot) > 30 && front.containsPoint(p))) bad.push(`${tag}: tube through or across the head`);
        }
        m.dispose();
      }
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);
});
