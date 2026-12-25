/**
 * The cables of a power supply that has them fixed on, for its part page: the bundle leaves the collar, sags and fades
 * out a hand's width away, as in the makers' own pictures. In a build the cables are drawn by cables.ts instead.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Name of the empty object that marks the collar: its z points out of the unit. */
export const CABLE_EXIT = 'cable-exit';

const LONG = 85;
const STEPS = 18;
/** Wires as they lie in the collar: one in the middle and two rings around it. */
const PACK: [n: number, r: number][] = [[1, 0], [6, 4.3], [12, 8.6]];
const R = 1.9;

/** The bundle leaving `exit`, in a space where y is up and the unit stands on `floor`. */
export function fixedCables(exit: THREE.Matrix4, floor: number): { mesh: THREE.Mesh; dispose: () => void } {
  const from = new THREE.Vector3().setFromMatrixPosition(exit);
  const [u, v, out] = [0, 1, 2].map((i) => new THREE.Vector3().setFromMatrixColumn(exit, i).normalize()) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
  const wires: THREE.BufferGeometry[] = [];
  let k = 0;
  for (const [n, r] of PACK)
    for (let i = 0; i < n; i++, k++) {
      const a = (i / n) * Math.PI * 2 + r;
      const pts = Array.from({ length: 8 }, (_, j) => {
        const t = j / 7;
        // Held tight by the collar, then looser, each wire going a little its own way.
        const loose = 1 + 0.75 * t * t;
        const p = from.clone().addScaledVector(out, t * LONG - 1);
        p.addScaledVector(u, r * Math.cos(a) * loose + Math.sin(k * 2.4) * 3 * t * t);
        p.addScaledVector(v, r * Math.sin(a) * loose + Math.cos(k * 1.7) * 3 * t * t);
        p.y -= t * t * 26;
        p.y = Math.max(p.y, floor + R + 0.6 + (k % 3) * R * 1.6 * t);
        return p;
      });
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), STEPS, R, 7, false);
      // Rings of 8 points each: the last part fades away.
      const c = new Float32Array(g.attributes.position!.count * 4).fill(1);
      for (let q = 0; q < c.length / 4; q++) c[q * 4 + 3] = 1 - THREE.MathUtils.smoothstep(Math.floor(q / 8) / STEPS, 0.4, 1);
      g.setAttribute('color', new THREE.BufferAttribute(c, 4));
      wires.push(g);
    }
  const geo = mergeGeometries(wires)!;
  for (const g of wires) g.dispose();
  const mat = new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: 0.75, metalness: 0, vertexColors: true, transparent: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'fixed-cables';
  return { mesh, dispose: () => (geo.dispose(), mat.dispose()) };
}
