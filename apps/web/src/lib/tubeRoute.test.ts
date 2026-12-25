import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { bendOf, pairGap, routeTubes, settleTube, tubePair } from './tubeRoute';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// Out of a top radiator at the front, down to a pump at the middle, with memory standing between them.
const memory = new THREE.Box3(v(70, -70, -50), v(110, 70, 10));
const input = { start: v(230, 180, 20), startDir: v(0, -1, 0), pump: v(0, 0, -20), pumpFace: [35, 35] as [number, number], startArm: 120, bounds: new THREE.Box3(v(-200, -250, -60), v(260, 200, 90)), obstacles: [memory] };

describe('AIO tubes settling', () => {
  const ways = routeTubes(input);
  const settled = ways.map((r) => settleTube(r));

  it('offers more than one side of the pump, each settled into a loose curve', () => {
    expect(ways.length).toBeGreaterThan(1);
    expect(new Set(ways.map((r) => r.pumpSide.toArray().join())).size).toBe(ways.length);
    expect(settled.every(Boolean)).toBe(true);
  });

  it('leaves the tank and meets the pump square, clear of the memory, on every side', () => {
    for (const { curve, side } of settled.map((s) => s!)) {
      expect(curve.getPoint(0).distanceTo(input.start)).toBeLessThan(0.01);
      expect(curve.getTangent(0).dot(input.startDir)).toBeGreaterThan(0.99);
      expect(curve.getTangent(1).dot(side)).toBeLessThan(-0.99);
      expect(pairGap([curve], [memory])).toBeGreaterThan(6);
    }
  });

  it('has no sharp corner on the side that is picked, the one with the least bend', () => {
    const { curve } = settled.map((s) => s!).sort((p, q) => bendOf(p.curve) - bendOf(q.curve))[0]!;
    const n = Math.round(curve.getLength() / 10);
    for (let i = 1; i <= n; i++) expect(curve.getTangentAt(i / n).angleTo(curve.getTangentAt((i - 1) / n))).toBeLessThan(0.5); // no tighter than a 20 mm bend
  });

  it('bends less than the route it was laid along, and hangs below a level run', () => {
    const corners = new THREE.CatmullRomCurve3(ways[0]!.points, false, 'centripetal');
    expect(bendOf(settled[0]!.curve)).toBeLessThan(bendOf(corners));
    const level = { points: [v(0, 0, 0), v(25, 0, 0), v(325, 0, 0), v(350, 0, 0)], pumpSide: v(-1, 0, 0), port: v(-1, 0, 0), clear: () => true, room: 15, parts: [], bounds: new THREE.Box3(v(-500, -500, -500), v(500, 500, 500)) };
    const sag = -settleTube(level)!.curve.getPoint(0.5).y;
    expect(sag).toBeGreaterThan(5);
    expect(sag).toBeLessThan(40);
  });

  it('keeps the two tubes apart all the way', () => {
    const { curve, side } = settled[0]!;
    const [a, b] = tubePair(curve, v(0, 0, 1), 9, new THREE.Vector3().crossVectors(side, v(0, 0, 1)));
    for (const p of a.getPoints(60)) expect(Math.min(...b.getPoints(240).map((q) => q.distanceTo(p)))).toBeGreaterThan(12);
  });
});
