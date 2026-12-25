/**
 * Detailed 3D models made from CAD files that part makers publish for free. Each one is converted to a small,
 * compressed .glb in `apps/web/public/models/` (see docs/CAD_MODELS.md for the sources, licences and how to add more).
 *
 * The 3D view stays synchronous: `cadModel()` returns a model only once it has been loaded, and the drawn shapes are
 * used until then (and for every part without a model). `loadCadModel()` fetches one in the background.
 *
 * Fan models use the same local frame as `fanModel.ts`: axis z, air towards +z, centred on the origin, sizes in mm.
 * The impeller is the node named `rotor`, so it can spin.
 */
import * as THREE from 'three';

import { CAD_MODELS } from './cadList';

export { CAD_MODELS } from './cadList';

/** Noctua's beige and brown, matched to its pictures: the files hold them darker and redder than the real fans. */
const BEIGE = '#c4a891';
const BROWN = '#5a332b';

const loaded = new Map<string, THREE.Group>();
const pending = new Map<string, Promise<THREE.Group | null>>();

/** The loaded model for a part, or null if it has none or it is not loaded yet. Clone it before adding to a scene. */
export function cadModel(slug: string | undefined | null): THREE.Group | null {
  const e = slug ? CAD_MODELS[slug] : undefined;
  return e ? (loaded.get(e.file) ?? null) : null;
}

/** Whether a part has a model that still needs loading. */
export function needsCadLoad(slug: string | undefined | null): boolean {
  const e = slug ? CAD_MODELS[slug] : undefined;
  return !!e && !loaded.has(e.file);
}

/** Load a part's model (once). Resolves to null when there is none or loading failed; the drawn shape is kept then. */
export function loadCadModel(slug: string | undefined | null): Promise<THREE.Group | null> {
  const e = slug ? CAD_MODELS[slug] : undefined;
  if (!e) return Promise.resolve(null);
  const have = loaded.get(e.file);
  if (have) return Promise.resolve(have);
  let p = pending.get(e.file);
  if (!p) {
    p = (async () => {
      try {
        // The loader and decoder are only fetched by builds that use a model.
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
          import('three/examples/jsm/loaders/GLTFLoader.js'),
          import('three/examples/jsm/libs/meshopt_decoder.module.js'),
        ]);
        const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
        const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
        const gltf = await loader.loadAsync(`${base}models/${e.file}`);
        const g = gltf.scene;
        g.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = true;
            const mt = m.material as THREE.MeshStandardMaterial;
            mt.side = THREE.DoubleSide;
            const { r, b } = mt.color;
            if (mt.name !== 'label' && r > 0.6 && b < 0.2) mt.color.set(BEIGE);
            else if (r > 0.012 && r < 0.02 && b < 0.004) mt.color.set(BROWN);
          }
        });
        loaded.set(e.file, g);
        return g;
      } catch (err) {
        console.warn('3D model failed to load, keeping the drawn shape', e.file, err);
        return null;
      } finally {
        pending.delete(e.file);
      }
    })();
    pending.set(e.file, p);
  }
  return p;
}

/** Nominal size of a part's model, if it has one. */
export function cadSize(slug: string | undefined | null): number | null {
  const e = slug ? CAD_MODELS[slug] : undefined;
  return e ? e.size : null;
}

/** The model's index with every triangle that reaches past radius `r` (mm) left out. */
const roundCache = new Map<string, THREE.BufferGeometry>();
function within(m: THREE.Mesh, r: number, key: string): THREE.BufferGeometry {
  const have = roundCache.get(key);
  if (have) return have;
  m.updateWorldMatrix(true, false);
  const pos = m.geometry.getAttribute('position');
  const from = m.geometry.index!;
  const v = new THREE.Vector3();
  const out = Array.from({ length: pos.count }, (_, i) => {
    v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
    return Math.hypot(v.x, v.y) > r;
  });
  const idx: number[] = [];
  for (let i = 0; i < from.count; i += 3) {
    const t = [from.getX(i), from.getX(i + 1), from.getX(i + 2)];
    if (!t.some((q) => out[q])) idx.push(...t);
  }
  const g = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(m.geometry.attributes)) g.setAttribute(n, a);
  g.setIndex(idx);
  roundCache.set(key, g);
  return g;
}

/**
 * A Noctua fan as it comes on a cooler, from the loaded model of the fan sold on its own: scaled to a smaller size
 * (92 mm), all black for the chromax.black coolers, or with the round frame Noctua only fits to coolers. Null until
 * the model has loaded. Its shapes are shared with the model; only the materials are new.
 */
export function noctuaFan(slug: string, size: number, depth: number, o: { black: boolean; round: boolean }, mat: <T extends THREE.Material>(m: T) => T): THREE.Group | null {
  const src = cadModel(slug);
  const e = CAD_MODELS[slug];
  if (!src || !e) return null;
  const g = src.clone(true);
  const paint = new Map<THREE.Material, THREE.Material>();
  const thick = slug.includes('a12x15') ? 15 : 25;
  const std = (color: string) => mat(new THREE.MeshStandardMaterial({ color, roughness: 0.62, side: THREE.DoubleSide }));
  const redux = slug.includes('redux');
  const black = o.black ? std('#26272b') : null;
  const cream = o.black ? black! : std(redux ? '#8f918f' : BEIGE);
  const brown = o.black ? black! : std(redux ? '#474e51' : BROWN);
  const r = e.size / 2;
  g.traverse((n) => {
    const m = n as THREE.Mesh;
    if (!m.isMesh) return;
    const was = m.material as THREE.MeshStandardMaterial;
    if (o.round && !insideRotor(m)) m.geometry = within(m, was.name === 'blades' ? r - 2 : r + 0.6, `${slug} ${m.name} ${was.name} ${m.geometry.id}`);
    if (was.name === 'label') return;
    // The files' greys on the redux fans are lighter than the real ones.
    const light = was.color.r > 0.3;
    if (!paint.has(was)) paint.set(was, light ? cream : brown);
    m.material = paint.get(was)!;
  });
  if (o.round) {
    // The frame's own round wall with four ears for the clips and two rubber pads on each side.
    const wall = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 72).rotateX(Math.PI / 2);
    const f = depth / 2;
    const add = (geo: THREE.BufferGeometry, m: THREE.Material) => {
      const q = new THREE.Mesh(geo, m);
      q.castShadow = true;
      g.add(q);
    };
    add(once(`round ${r}`, () => wall([[r - 3, f], [r + 0.4, f], [r + 0.8, f - 1], [r + 0.8, 4], [r, 3], [r, -3], [r + 0.8, -4], [r + 0.8, -f + 1], [r + 0.4, -f], [r - 3, -f]])), cream);
    const c = r * 0.755;
    for (const [x, y] of [[c, c], [-c, c], [-c, -c], [c, -c]] as const)
      for (const z of [f - 2, -f + 2]) {
        const q = new THREE.Mesh(once('ear', () => new THREE.CylinderGeometry(6, 6, 4, 20).rotateX(Math.PI / 2)), cream);
        q.position.set(x, y, z);
        g.add(q);
      }
    for (const s of [62, 118, 242, 298].map((a) => (a * Math.PI) / 180))
      for (const z of [f - 5, -f + 5]) {
        const pad = once(`pad ${r}`, () => {
          const shape = new THREE.Shape();
          shape.absarc(0, 0, r + 3.4, -0.17, 0.17, false);
          shape.absarc(0, 0, r - 1.4, 0.17, -0.17, true);
          return new THREE.ExtrudeGeometry(shape, { depth: 10, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -5);
        });
        const q = new THREE.Mesh(pad, brown);
        q.rotation.z = s;
        q.position.z = z;
        g.add(q);
      }
  }
  const out = new THREE.Group();
  g.scale.set(size / e.size, size / e.size, depth / thick);
  out.add(g);
  return out;
}
const insideRotor = (o: THREE.Object3D | null): boolean => !!o && (o.name === 'rotor' || insideRotor(o.parent));
/** Shapes made once and kept, like the loaded models. */
const shapes = new Map<string, THREE.BufferGeometry>();
const once = (key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = shapes.get(key);
  if (!g) shapes.set(key, (g = make()));
  return g;
};
