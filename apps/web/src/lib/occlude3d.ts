/**
 * Soft shade where light can't easily reach: in corners, under the graphics card, behind the cooler, deep in the case.
 * Games work this out from the screen on every frame, which is too much for a phone. A build stands still, so here it is
 * worked out once: the space the parts fill is noted in a small 3D grid, and each point of a surface looks a few steps
 * out from itself into that grid to see how crowded it is.
 *
 * Only solid, still pieces count: glass lets light through, and turning blades are never in one place.
 */
import * as THREE from 'three';

/** Cells along the longest side: about 8 mm each in a mid tower. */
const CELLS = 64;

export interface Shade {
  uniforms: { shadeGrid: { value: THREE.Data3DTexture }; shadeFrom: { value: THREE.Matrix4 }; shadeCell: { value: number }; shadeDark: { value: number } };
  /** The box the grid covers, for the tests. */
  box: THREE.Box3;
  dispose: () => void;
}

/** Note which cells the shapes pass through. Positions are in the model's own frame, in mm. */
export function shadeGrid(shapes: { g: THREE.BufferGeometry; at?: THREE.Matrix4 }[]): Shade | null {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (const { g, at } of shapes) {
    g.computeBoundingBox();
    const b = g.boundingBox!.clone();
    box.union(at ? b.applyMatrix4(at) : b);
  }
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3());
  const cell = Math.max(size.x, size.y, size.z) / (CELLS - 4);
  // Two empty cells all round, so nothing outside the model is taken for crowded.
  box.expandByScalar(cell * 2);
  box.getSize(size);
  // In eights, so each coarser copy of the grid lines up with the finer one.
  const [nx, ny, nz] = size.toArray().map((s) => Math.ceil(s / cell / 8 - 1e-6) * 8) as [number, number, number];
  const data = new Uint8Array(nx * ny * nz);
  // Plain numbers rather than vectors: a build has some 300,000 triangles.
  for (const { g, at } of shapes) {
    const p = g.getAttribute('position');
    const ix = g.index?.array;
    const n = g.index?.count ?? p.count;
    const cells = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (at) v.applyMatrix4(at);
      cells[i * 3] = (v.x - box.min.x) / cell;
      cells[i * 3 + 1] = (v.y - box.min.y) / cell;
      cells[i * 3 + 2] = (v.z - box.min.z) / cell;
    }
    for (let i = 0; i < n; i += 3) {
      const a = (ix ? ix[i]! : i) * 3;
      const b = (ix ? ix[i + 1]! : i + 1) * 3;
      const c = (ix ? ix[i + 2]! : i + 2) * 3;
      const ax = cells[a]!, ay = cells[a + 1]!, az = cells[a + 2]!;
      const bx = cells[b]! - ax, by = cells[b + 1]! - ay, bz = cells[b + 2]! - az;
      const cx = cells[c]! - ax, cy = cells[c + 1]! - ay, cz = cells[c + 2]! - az;
      const long = Math.max(bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz, (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2);
      // Enough points across a big triangle to leave no cell out; one is plenty for the many tiny ones.
      const k = Math.max(1, Math.ceil(Math.sqrt(long) / 0.7));
      for (let s = 0; s < k; s++) {
        for (let t = 0; t < k - s; t++) {
          const u = (s + 1 / 3) / k;
          const w = (t + 1 / 3) / k;
          data[Math.floor(ax + bx * u + cx * w) + nx * (Math.floor(ay + by * u + cy * w) + ny * Math.floor(az + bz * u + cz * w))] = 255;
        }
      }
    }
  }
  const grid = new THREE.Data3DTexture(data, nx, ny, nz);
  grid.format = THREE.RedFormat;
  grid.magFilter = THREE.LinearFilter;
  // Only whole steps of coarseness are looked up, so no blending between them is needed.
  grid.minFilter = THREE.LinearMipmapNearestFilter;
  grid.generateMipmaps = true;
  grid.unpackAlignment = 1;
  grid.needsUpdate = true;
  return {
    // The grid's own frame: 0 to 1 across it.
    uniforms: { shadeGrid: { value: grid }, shadeFrom: { value: new THREE.Matrix4() }, shadeCell: { value: cell }, shadeDark: { value: 1 } },
    box,
    dispose: () => grid.dispose(),
  };
}

/** Make a painted material darken where the grid is crowded. Keeps what the material already changes in its shader. */
export function shaded(m: THREE.Material, s: Shade) {
  const before = Object.hasOwn(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
  const key = before ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    before?.call(m, sh, r);
    Object.assign(sh.uniforms, s.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 shadeFrom;\nvarying vec3 vShadeAt;\nvarying vec3 vShadeOut;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 shadeP = vec4(transformed, 1.0);
        vec3 shadeN = objectNormal;
        #ifdef USE_INSTANCING
          shadeP = instanceMatrix * shadeP;
          shadeN = mat3(instanceMatrix) * shadeN;
        #endif
        mat4 shadeM = shadeFrom * modelMatrix;
        vShadeAt = (shadeM * shadeP).xyz;
        vShadeOut = mat3(shadeM) * shadeN;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform highp sampler3D shadeGrid;
        uniform float shadeCell;
        uniform float shadeDark;
        varying vec3 vShadeAt;
        varying vec3 vShadeOut;
        float shadeCrowd(vec3 at, float coarse) {
          vec3 p = at / (shadeCell * vec3(textureSize(shadeGrid, 0)));
          // Outside the grid is open air.
          vec3 q = min(p, 1.0 - p);
          return min(q.x, min(q.y, q.z)) < 0.0 ? 0.0 : textureLod(shadeGrid, p, coarse).r;
        }
        float shadeOpen(float side) {
          vec3 n = normalize(vShadeOut) * side * shadeCell;
          float open = 1.0 - 0.6 * shadeCrowd(vShadeAt + n * 1.6, 0.0);
          open *= max(0.0, 1.0 - 1.3 * shadeCrowd(vShadeAt + n * 3.6, 1.0));
          open *= max(0.0, 1.0 - 2.6 * shadeCrowd(vShadeAt + n * 8.0, 2.0));
          return mix(1.0, max(open, 0.1), shadeDark);
        }`,
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
        float shadeO = shadeOpen(faceDirection);
        reflectedLight.indirectDiffuse *= shadeO;
        reflectedLight.indirectSpecular *= shadeO;
        reflectedLight.directDiffuse *= mix(1.0, shadeO, 0.65);
        reflectedLight.directSpecular *= mix(1.0, shadeO, 0.4);`,
      );
  };
  m.customProgramCacheKey = () => `shade ${key}`;
}
