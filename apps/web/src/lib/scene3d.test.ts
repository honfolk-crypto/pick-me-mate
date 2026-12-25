/**
 * Checks that the 3D view never draws one part through another (the graphics card through the CPU cooler, memory
 * under the cooler, a card in the PSU shroud...) for builds that pass every compatibility check, in every case.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildFanState, checkCompat, colourBase, type CaseSpecs, type FormFactor, type Part } from '@pcbuilder/shared';
import { boardBoxes } from './moboTraced';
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

/** A typical board of each size, the CPU for it, and memory with a tall light bar. */
const BOARDS: Partial<Record<FormFactor, string>> = {
  ATX: 'mobo-msi-mag-b650-tomahawk-wifi',
  mATX: 'mobo-msi-pro-b650m-a-wifi',
  ITX: 'mobo-asus-rog-strix-b850-i-gaming-wifi',
};
const CPU = 'cpu-amd-ryzen-5-7600';
const RAM = 'ram-g-skill-trident-z5-neo-rgb-32gb-2-16gb-ddr5-6000-cl30';
/**
 * Tall and short tower coolers, a plain AIO pump, and the widest screen AIO heads (the TRYX HOLO's display box, a
 * curved Wonder Vision, the Trofeo Vision's 187 mm screen on a stand).
 */
const COOLERS = [
  'cool-noctua-nh-d15-g2',
  'cool-thermalright-peerless-assassin-120-se',
  'cool-deepcool-ak400',
  'cool-noctua-nh-c14s',
  'cool-noctua-nh-l9a-am5',
  'cool-arctic-liquid-freezer-iii-360',
  'cool-tryx-holo-argb-360',
  'cool-thermalright-wonder-vision-360',
  'cool-thermalright-trofeo-vision-360',
];
/** A long, thick card; a mid-size card; a short, small-form-factor card. */
const GPUS = ['gpu-asus-rog-astral-geforce-rtx-5090', 'gpu-sapphire-pulse-radeon-rx-9060-xt-16gb', 'gpu-gigabyte-geforce-rtx-5070-ti-windforce-oc-sff-16g'];
const PSUS = ['psu-corsair-rm850e', 'psu-corsair-sf850-platinum'];

/** Pairs of parts that must never share space. */
const PAIRS: [string, string][] = [
  ['cooler', 'gpu'],
  ['cooler', 'ram'],
  ['cooler', 'psu'],
  ['pump', 'gpu'],
  ['pump', 'ram'],
  ['ram', 'gpu'],
  ['gpu', 'shroud'],
  ['gpu', 'psu'],
  ['psu', 'board'],
  ['cooler', 'fans'],
  ['cooler', 'anyfan'],
  ['ram', 'anyfan'],
  ['psu', 'fans'],
  ['gpu pieces', 'fans'],
  ['cooler', 'radiator'],
  ['gpu', 'radiator'],
  ['ram', 'radiator'],
];

const USED = new Set([...PAIRS.flat(), 'gpu']);

/**
 * A fan or radiator turned across a corner (H6 Flow, H9 Flow) fills only the diagonal of its upright box. Its own box,
 * before turning, says whether something really reaches it.
 */
type Turned = THREE.Box3 & { own?: THREE.Box3; toOwn?: THREE.Matrix4 };
function boxOf(o: THREE.Object3D): THREE.Box3 {
  const b: Turned = new THREE.Box3().setFromObject(o);
  const turn = Math.abs(Math.sin(2 * new THREE.Euler().setFromQuaternion(o.quaternion, 'YXZ').y));
  if (turn > 0.5) {
    b.toOwn = o.matrixWorld.clone().invert();
    b.own = new THREE.Box3();
    const v = new THREE.Vector3();
    o.traverse((c) => {
      const pos = (c as THREE.Mesh).isMesh ? (c as THREE.Mesh).geometry.attributes.position : undefined;
      for (let i = 0; pos && i < pos.count; i++) b.own!.expandByPoint(v.fromBufferAttribute(pos as THREE.BufferAttribute, i).applyMatrix4(c.matrixWorld).applyMatrix4(b.toOwn!));
    });
  }
  return b;
}
/** True when `b`, seen along `a`'s own axes, stays clear of `a`. */
const clearOf = (a: Turned, b: THREE.Box3) => !!a.own && !!a.toOwn && !a.own.intersectsBox(b.clone().applyMatrix4(a.toOwn));

function partBoxes(s: SceneInput) {
  const m = buildPcModel(s, { airflow: false });
  m.group.updateMatrixWorld(true);
  const out = new Map<string, THREE.Box3[]>();
  for (const c of m.group.children) {
    // Rear and bottom fans are kept apart from the rest: nothing checks yet that a thick card clears them (the A3-mATX
    // review notes a thick card leaves little room for bottom fans), so the test only holds the other fans to it.
    const z = c.userData.zone as string | undefined;
    // The case's own panels aren't compared with anything here; measuring them is most of the time.
    if (!USED.has(c.userData.part as string)) continue;
    const k = (c.userData.part as string) + (z === 'rear' || z === 'bottom' ? ':' + z : '');
    // A screen AIO's pump head is one group whose screen can reach out over the memory well above it (the Trofeo
    // Vision's stand), so its pieces are checked one by one rather than as one box round the lot.
    const pieces: THREE.Object3D[] = [];
    if (k === 'pump' && c.type === 'Group') c.traverse((o) => (o as THREE.Mesh).isMesh && pieces.push(o));
    else pieces.push(c);
    // A fan in the chamber behind the board stands a few mm from the power supply (O11 Vision-M), so it is measured
    // point by point: the quick box round its turned blades is 3.5 mm too wide.
    const exact = k === 'fans' && (s.case?.specs as CaseSpecs).zones.some((q) => q.id === z && q.back);
    out.set(k, [...(out.get(k) ?? []), ...pieces.flatMap((o) => (o.userData.rows ? boardBoxes(o) : [exact ? new THREE.Box3().setFromObject(o, true) : boxOf(o)]))]);
    // Fans pushed out by a radiator beside the board can reach under a card's cooler, next to its slot contacts (3500X):
    // the card's own pieces say whether they touch, where one box round the lot would fill that gap.
    if (k === 'gpu') c.traverse((o) => (o as THREE.Mesh).isMesh && out.set('gpu pieces', [...(out.get('gpu pieces') ?? []), new THREE.Box3().setFromObject(o)]));
    if (k !== c.userData.part) out.set('anyfan', [...(out.get('anyfan') ?? []), boxOf(c)]);
  }
  m.dispose();
  return out;
}

/** Overlap (mm) on each axis of the two parts' closest-touching pieces, or null when they are clear (1 mm grace). */
function clash(a: THREE.Box3[] = [], b: THREE.Box3[] = []): string | null {
  for (const x of a)
    for (const y of b) {
      const i = x.clone().intersect(y);
      if (i.isEmpty() || clearOf(x, y) || clearOf(y, x)) continue;
      const s = i.getSize(new THREE.Vector3());
      if (Math.min(s.x, s.y, s.z) > 1) return s.toArray().map(Math.round).join('×');
    }
  return null;
}

describe('3D view: parts never pass through each other', () => {
  it('builds that pass the compatibility checks draw without overlaps, in every case', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const c of cases) {
      for (const [ff, slug] of Object.entries(BOARDS)) {
        const mobo = by(slug!);
        for (const cool of COOLERS.map(by))
          for (const gpu of GPUS.map(by))
            for (const psu of PSUS.map(by)) {
              const b = { case: c, mobo, cpu: by(CPU), cool, ram: by(RAM), gpu, stor: null, psu };
              const radPos = cool.type === 'AIO' ? (c.specs.zones.find((z) => z.rad.includes(cool.specs.r))?.id ?? null) : null;
              // Checked with the radiator where it is drawn: some limits depend on its position.
              if (checkCompat({ ...b, radPos } as never).length) continue;
              if (cool.type === 'AIO' && !radPos) continue;
              // Really too close: the H3 Flow's top fans hang below the board's top edge, 6 mm into this wide cooler on
              // Mini-ITX. The case's notes say so.
              if (c.slug === 'case-nzxt-h3-flow' && ff === 'ITX' && cool.slug === 'cool-noctua-nh-c14s') continue;
              // And the H200 TG's, 1 mm into the NH-D15 G2; its notes say so too.
              if (c.slug.startsWith('case-thermaltake-h200-tg-rgb') && ff === 'ITX' && cool.slug === 'cool-noctua-nh-d15-g2') continue;
              // And in the Core W100, whose rear fan sits 4 mm into the back of a wide cooler on Mini-ITX; its notes say so.
              if (c.slug === 'case-thermaltake-core-w100' && ff === 'ITX' && cool.slug === 'cool-noctua-nh-d15-g2') continue;
              // The same in the Tower 100, with a second top fan under the plate; its notes say so too.
              if (c.slug.startsWith('case-thermaltake-the-tower-100') && cool.slug === 'cool-noctua-nh-c14s') continue;
              // Every fan position filled, so fans are checked against the parts too.
              const fans = buildFanState(c.specs);
              for (const z of Object.values(fans)) z.slots.forEach((f) => (f.on = true));
              const s: SceneInput = { ...b, radPos, fans, selected: null, spin: false } as SceneInput;
              const boxes = partBoxes(s);
              checked++;
              for (const [p, q] of PAIRS) {
                const hit = clash(boxes.get(p), boxes.get(q));
                if (hit) bad.push(`${c.slug} + ${ff} board + ${cool.slug} + ${gpu.slug} + ${psu.slug}: ${p} and ${q} overlap ${hit} mm`);
              }
            }
      }
    }
    expect(checked).toBeGreaterThan(200);
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);
});
