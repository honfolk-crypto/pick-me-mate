import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { drawAirflow, planAirflow, type FlowFan, type FlowScene } from './airflow';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const fan = (at: THREE.Vector3, dir: THREE.Vector3, intake: boolean, rad = 0): FlowFan => ({ at, dir, size: 120, intake, rad });
const outer = new THREE.Box3(V(-230, -240, -110), V(230, 240, 110));
const base: FlowScene = {
  outer,
  inner: new THREE.Box3(V(-215, -130, -70), V(200, 225, 100)),
  fans: [fan(V(205, 100, 15), V(-1, 0, 0), true), fan(V(205, -30, 15), V(-1, 0, 0), true), fan(V(-205, 130, 15), V(-1, 0, 0), false)],
  cooler: null,
  gpu: null,
  solids: [],
  slots: V(-215, -40, 15),
};
const card = new THREE.Box3(V(-205, -40, -60), V(80, 10, 70));
const ends = (l: { points: THREE.Vector3[] }) => [l.points[0]!, l.points[l.points.length - 1]!] as const;

describe('airflow streams', () => {
  it('come in through the intakes and leave past the exhaust, outside the case at both ends', () => {
    const lines = planAirflow(base);
    expect(lines.length).toBe(10);
    for (const l of lines) {
      const [a, b] = ends(l);
      expect(a.x).toBeGreaterThan(outer.max.x + 50);
      expect(b.x).toBeLessThan(outer.min.x - 50);
    }
  });

  it('follow a fan that is turned round', () => {
    const lines = planAirflow({ ...base, fans: base.fans.map((f) => ({ ...f, dir: f.dir.clone().negate(), intake: !f.intake })) });
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      const [a, b] = ends(l);
      expect(a.x).toBeLessThan(outer.min.x - 50);
      expect(b.x).toBeGreaterThan(outer.max.x + 50);
    }
  });

  it('go round solid parts, never through them', () => {
    for (const l of planAirflow({ ...base, solids: [card] })) for (const p of l.points) expect(card.clone().expandByScalar(-3).containsPoint(p)).toBe(false);
  });

  it('reach a fan in the floor from the side, whichever way up the build is worked out', () => {
    // The floor is where the real case stands: below, above (a case turned over) or at the back or front (a board on its end).
    for (const up of [V(0, 1, 0), V(0, -1, 0), V(1, 0, 0), V(-1, 0, 0)]) {
      const at = up.clone().multiplyScalar(-215);
      const lines = planAirflow({ ...base, inner: outer.clone().expandByScalar(-15), fans: [fan(at, up.clone(), true), fan(up.clone().multiplyScalar(215), up.clone(), false)], up });
      expect(lines.length).toBeGreaterThan(0);
      const floor = Math.abs(outer.max.dot(up));
      for (const l of lines) {
        expect(l.points[0]!.dot(up)).toBeCloseTo(6 - floor, 0);
        expect(Math.abs(l.points[0]!.z)).toBeGreaterThan(outer.max.z + 50);
        for (const p of l.points) expect(p.dot(up)).toBeGreaterThan(-floor);
      }
    }
  });

  it('are warmed by the cooler, the radiator and the graphics card, and never cool down again', () => {
    const last = (s: FlowScene) => planAirflow(s).map((l) => l.heat[l.heat.length - 1]!);
    expect(Math.max(...last(base))).toBe(0);
    expect(Math.max(...last({ ...base, cooler: { from: V(70, 120, 15), to: V(-70, 120, 15), size: 120 } }))).toBeGreaterThan(0.6);
    expect(Math.min(...last({ ...base, fans: base.fans.map((f) => (f.intake ? f : { ...f, rad: 29 })) }))).toBeGreaterThan(0.6);
    const withCard = planAirflow({ ...base, solids: [card], gpu: { box: card, fans: [{ at: V(-60, -36, 5), dir: V(0, 1, 0), size: 90 }], out: V(0, 0, 1) } });
    expect(withCard.filter((l) => l.kind === 'gpu').length).toBe(2);
    for (const l of withCard) l.heat.forEach((h, i) => i && expect(h).toBeGreaterThanOrEqual(l.heat[i - 1]! - 1e-6));
  });

  it('leave by the slot covers when no fan blows out, and are drawn in at the front when none blows in', () => {
    for (const l of planAirflow({ ...base, fans: base.fans.filter((f) => f.intake) })) expect(ends(l)[1].x).toBeLessThan(outer.min.x);
    const drawn = planAirflow({ ...base, fans: base.fans.filter((f) => !f.intake) });
    expect(drawn.length).toBeGreaterThan(3);
    for (const l of drawn) expect(ends(l)[0].x).toBeGreaterThan(outer.max.x);
    expect(planAirflow({ ...base, fans: [] })).toEqual([]);
  });

  it('draw as one mesh, and hold still when asked', () => {
    const m = drawAirflow(planAirflow(base));
    const mesh = m.object as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    expect(mesh.geometry.getAttribute('position').array.every(Number.isFinite)).toBe(true);
    m.tick(500);
    const a = mesh.material.uniforms.time!.value;
    m.tick(900);
    expect(mesh.material.uniforms.time!.value).not.toBe(a);
    m.tick(null);
    const still = mesh.material.uniforms.time!.value;
    m.tick(null);
    expect(mesh.material.uniforms.time!.value).toBe(still);
    m.dispose();
  });
});
