/**
 * One part on its own in 3D, for the part pages. Everything the build view draws is drawn by the same code here
 * (buildPcModel), so a part looks and measures the same in both: the part is fitted to an invisible test bench, and
 * the bench is then taken away. CPUs and drives, which a build mostly hides, come from looseParts.ts.
 */
import * as THREE from 'three';
import { isMeasured, psuLookFor } from './psuLookList';
import { CABLE_EXIT, fixedCables } from './psuCables';
import { psuPose } from './psuMeasured';
import {
  newSlot,
  presetFanState,
  radBase,
  radFans,
  type CaseSpecs,
  type CoolSpecs,
  type CpuSpecs,
  type FanSlot,
  type FanSpecs,
  type FanState,
  type GpuSpecs,
  type MoboSpecs,
  type Part,
  type PsuSpecs,
  type RamSpecs,
  type StorSpecs,
  type Zone,
} from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';
import { hasCadModel } from './cadList';
import { aioFanLookFor, LOOK_INFO } from './fanLookList';
import { cpuModel, driveModel } from './looseParts';
import { aioWhite } from './pumpLookList';
import { buildPcModel, caseLook, type PcModel } from './scene3d';

export interface PartModel extends Pick<PcModel, 'rotors' | 'rainbow' | 'hueMaps'> {
  /** The part, turned the way it is shown and centred on the origin, in mm. */
  group: THREE.Group;
  /** Size as shown, in mm: [width, height, depth]. */
  size: [number, number, number];
  /** Direction to look from first. */
  from: [number, number, number];
  /** Not standing on anything (an AIO spread out), so no shadow on a floor. */
  floats?: boolean;
  /** Cables fixed to a power supply, to add to the group: they trail off, so they aren't part of its size. */
  cables?: THREE.Object3D;
  dispose: () => void;
}

const as = <S>(p: Part) => p as unknown as Part<S>;

/** The bench: a roomy case that never limits a part, with one position for fans or a radiator lying flat at the back. */
function bench(zone?: Zone): Part<CaseSpecs> {
  return {
    slug: 'bench',
    category: 'case',
    name: 'Bench',
    brand: '',
    type: null,
    samplePriceCents: null,
    specs: {
      D: 700, W: 400, H: 700,
      ff: ['EATX', 'ATX', 'mATX', 'ITX'],
      gp: 690, cc: 390,
      psu: { t: ['ATX', 'SFX', 'SFX-L'], len: 400, pos: '' },
      lay: 'std',
      bd: { x: 140, y: 170 },
      // Everything lies on one plane, so an AIO's radiator and pump are side by side.
      ...(zone ? { tz: 0 } : {}),
      zones: zone ? [zone] : [],
      stock: [], sv: 0, inc: '', notes: [], src: ['', ''],
    },
  };
}

const benchBoard: Part<MoboSpecs> = {
  slug: 'bench-board', category: 'mobo', name: '', brand: '', type: null, samplePriceCents: null,
  specs: { ff: 'ATX', sk: 'AM5', mem: 'DDR5', ram: 4 },
};

const ZONE = 'bench';
/** A row of n fans of this size at the back of the bench, its first fan at x, y. */
const row = (size: number, n: number, x: number, y: number, rad: number[] = []): Zone => ({
  id: ZONE, label: '', ax: 'fh', x, y, from: '', inw: [0, 1], dir: 'out', opts: { [size]: n }, rad, back: 1,
});
const slots = (n: number, f: Partial<FanSlot> = {}) => Array.from({ length: n }, () => ({ ...newSlot(), on: true, ...f }));

/** How many of a pack's fans are drawn: all of a one-piece frame, else one. */
export const fansShown = (f: FanSpecs) => f.uni ?? 1;

/** Turn the bench's z (off the board, towards the glass) into up. */
const STAND = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
/** Memory: its length runs left to right, its height up. */
const STICK = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));

/** Fans drawn from a maker's file stand with their top edge down when seen face-on, so turn them upright. */
const UPRIGHT = new THREE.Matrix4().makeRotationZ(Math.PI);

/** The part's model, or null for parts that have none (monitors and operating systems). */
export function buildPartModel(part: Part): PartModel | null {
  const empty: SceneInput = { case: bench(), mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, radPos: null, fans: {}, selected: null, spin: false };
  /** Draw it on the bench, keep only what `keep` picks, and turn it by `turn`. */
  const onBench = (s: Partial<SceneInput>, keep: (o: THREE.Object3D) => boolean, from: PartModel['from'], turn?: THREE.Matrix4) => {
    const m = buildPcModel({ ...empty, ...s }, { airflow: false });
    for (const o of [...m.group.children]) if (!keep(o)) m.group.remove(o);
    return finish(m.group, m, from, turn);
  };
  const is = (...names: string[]) => (o: THREE.Object3D) => names.includes(o.userData.part as string);

  switch (part.category) {
    case 'case': {
      const c = as<CaseSpecs>(part);
      // With the fans that come in the box, where that has been checked.
      const fans: FanState = c.specs.sv ? presetFanState(c.specs, 'starter') : {};
      // Fans that come with reverse blades show their open side, as in a build.
      const reverse = Object.fromEntries((c.specs.rs ?? []).map((id) => [id, true]));
      const m = buildPcModel({ ...empty, case: c, fans, reverse }, { airflow: false, colour: caseLook(c).pic });
      return finish(m.group, m, [0.62, 0.32, 0.72], m.over ?? undefined);
    }
    case 'mobo':
      return onBench({ mobo: as<MoboSpecs>(part) }, is('board', 'ram'), [-0.4, 0.25, 0.9]);
    case 'ram':
      return onBench({ mobo: benchBoard, ram: as<RamSpecs>(part) }, (o) => !!o.userData.stick, [0.45, 0.35, 0.85], STICK);
    case 'gpu':
      return onBench({ gpu: as<GpuSpecs>(part) }, is('gpu'), [0.35, 0.3, 0.9], STAND);
    case 'psu': {
      const psu = as<PsuSpecs>(part);
      const look = psuLookFor(psu);
      // A SHIFT unit has its sockets on the long side the others stand on, so it stands on the other one.
      if (look?.startsWith('corsair-shift')) return onBench({ psu }, is('psu'), [0.6, 0.45, 0.75], new THREE.Matrix4().makeRotationZ(Math.PI).multiply(STAND));
      if (!isMeasured(look)) return onBench({ psu }, is('psu'), [0.6, 0.45, 0.75], STAND);
      const { turn, lying, left } = psuPose(look, psu.specs.w);
      const m = onBench({ psu }, is('psu'), [left ? -0.6 : 0.6, lying ? 0.75 : 0.5, lying ? 0.95 : 0.75], turn);
      const exit = m.group.getObjectByName(CABLE_EXIT);
      if (!exit) return m;
      m.group.updateMatrixWorld(true);
      const { mesh, dispose } = fixedCables(exit.matrixWorld, -m.size[1] / 2);
      return { ...m, cables: mesh, dispose: () => (m.dispose(), dispose()) };
    }
    case 'cool': {
      const c = as<CoolSpecs>(part);
      if (c.type !== 'AIO' || !c.specs.r) return onBench({ mobo: benchBoard, cool: c }, is('cooler'), [0.8, 0.35, 0.6], STAND);
      const size = radBase(c.specs.r);
      const n = radFans(c.specs.r);
      const z = row(size, n, 40, 40, [c.specs.r]);
      // Its own fans, in the cooler's colour and lit when the real ones have lights.
      const look = aioFanLookFor(c.slug, size);
      const own: Partial<FanSlot> = { color: aioWhite(c) ? 'White' : 'Black', rgb: look && !LOOK_INFO[look].unlit ? 'rainbow' : 'none' };
      const m = onBench(
        { case: bench(z), mobo: benchBoard, cool: c, radPos: ZONE, fans: { [ZONE]: { size, dir: 'out', slots: slots(n, own) } } },
        is('fans', 'radiator', 'pump', 'tubes'),
        [0.3, 0.2, 0.95],
      );
      return { ...m, floats: true };
    }
    case 'fan': {
      const f = part.specs as unknown as FanSpecs;
      const n = fansShown(f);
      const color = f.col?.[0] ?? (/white/i.test(part.name) ? 'White' : 'Black');
      // Turned so the open blade side faces the viewer, whichever way the fan blows.
      const dir = f.rev ? 'in' : 'out';
      return onBench(
        {
          case: bench(row(f.size, n, 40, 40)),
          fan: part,
          fans: { [ZONE]: { size: f.size, dir, slots: slots(n, { color, rgb: f.led ? 'rainbow' : 'none' }) } },
          reverse: { [ZONE]: !!f.rev },
          thick: f.t ? { [ZONE]: f.t } : {},
        },
        is('fans'),
        [0.45, 0.2, 0.9],
        hasCadModel(part.slug) ? UPRIGHT : undefined,
      );
    }
    case 'cpu': {
      const m = cpuModel(as<CpuSpecs>(part));
      return finish(m.group, { rotors: [], rainbow: [], dispose: m.dispose }, [0.35, 0.3, 0.9]);
    }
    case 'stor': {
      const m = driveModel(as<StorSpecs>(part));
      return finish(m.group, { rotors: [], rainbow: [], dispose: m.dispose }, [-0.35, 0.3, 0.9]);
    }
    default:
      return null;
  }
}

/** Turn the model, centre it and measure it. */
function finish(inner: THREE.Group, m: Pick<PcModel, 'rotors' | 'rainbow' | 'hueMaps' | 'dispose'>, from: PartModel['from'], turn?: THREE.Matrix4): PartModel {
  const group = new THREE.Group();
  if (turn) inner.quaternion.setFromRotationMatrix(turn);
  group.add(inner);
  const b = new THREE.Box3().setFromObject(group, true);
  inner.position.sub(b.getCenter(new THREE.Vector3()));
  const s = b.getSize(new THREE.Vector3());
  return { group, rotors: m.rotors, rainbow: m.rainbow, hueMaps: m.hueMaps, size: [s.x, s.y, s.z], from, dispose: m.dispose };
}
