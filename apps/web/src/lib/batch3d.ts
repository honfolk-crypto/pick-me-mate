/**
 * Makes a finished build cheap to draw. The builders make a mesh per piece, over 500 for a full build, and every mesh costs
 * the browser time on every frame, which a phone feels long before its graphics chip does. This joins the pieces that
 * look alike into a few big ones: the same shapes, places, colours and finishes, drawn in far fewer steps.
 *
 * Pieces keep their own colour, roughness and metalness, carried by their corners (vertex attributes), so plain painted parts
 * of every kind can share one mesh. See-through pieces stay separate, because they are drawn far to near.
 *
 * Run by the viewers on a finished model (never by the builders), so the fit and overlap tests still see every piece.
 */
import * as THREE from 'three';
import { shaded, shadeGrid } from './occlude3d';
import type { PcModel } from './scene3d';

type Batchable = Pick<PcModel, 'group' | 'rotors' | 'rainbow' | 'arrows' | 'dispose'>;
type Mat = THREE.MeshStandardMaterial;

/** Settings that make no difference to the look, or that the joined mesh carries another way. */
const SKIP = new Set(['uuid', 'id', 'name', 'version', 'color', 'roughness', 'metalness', '_listeners']);

/** Everything about a material that must match for two pieces to be joined, or null when it can't be joined at all. */
function signature(m: THREE.Material, solo: Set<THREE.Material>): string | null {
  if (m.type !== 'MeshStandardMaterial' && m.type !== 'MeshBasicMaterial') return null;
  if (Object.hasOwn(m, 'onBeforeCompile') || m.vertexColors) return null;
  if (solo.has(m)) return `only ${m.uuid}`;
  const s: string[] = [m.type];
  for (const [k, v] of Object.entries(m)) {
    if (SKIP.has(k)) continue;
    // A finish read from a picture multiplies the plain number, which the corners carry as well.
    if (v === null || v === undefined || typeof v === 'function') continue;
    if ((v as THREE.Texture).isTexture) s.push(`${k}=${(v as THREE.Texture).uuid}`);
    else if ((v as THREE.Color).isColor) s.push(`${k}=${(v as THREE.Color).toArray().map((n) => n.toFixed(4))}`);
    else s.push(`${k}=${JSON.stringify(v)}`);
  }
  return s.join('|');
}

const textured = (m: THREE.Material) => Object.values(m).some((v) => (v as THREE.Texture | null)?.isTexture);
const plain = (g: THREE.BufferGeometry) =>
  !Object.keys(g.morphAttributes).length && g.drawRange.start === 0 && g.drawRange.count === Infinity && !!g.getAttribute('position') && !!g.getAttribute('normal');

/** Read the piece's own roughness and metalness from its corners instead of the material. */
function cornerFinish(m: Mat) {
  m.roughness = m.metalness = 1;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 finish;\nvarying vec2 vFinish;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFinish;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vFinish.x;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vFinish.y;');
  };
  m.customProgramCacheKey = () => 'corner-finish';
}

interface Piece {
  mesh: THREE.Mesh;
  /** Where it stands in the frame of what it is joined into. */
  at: THREE.Matrix4;
}

const v3 = new THREE.Vector3();
const n3 = new THREE.Matrix3();

/** The pieces as one shape, each carrying its colour (and finish) at its corners. */
function join(pieces: Piece[], { uv, colour, finish }: { uv: boolean; colour: boolean; finish: boolean }): THREE.BufferGeometry {
  let n = 0;
  let ni = 0;
  for (const { mesh } of pieces) {
    const count = mesh.geometry.getAttribute('position').count;
    n += count;
    ni += mesh.geometry.index?.count ?? count;
  }
  const pos = new Float32Array(n * 3);
  // Four numbers each, as graphics chips want data in steps of four bytes; the fourth is spare.
  const nor = new Int16Array(n * 4);
  const uvs = uv ? new Float32Array(n * 2) : null;
  const col = colour ? new Uint16Array(n * 4) : null;
  const fin = finish ? new Uint8Array(n * 4) : null;
  const idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let o = 0;
  let oi = 0;
  for (const { mesh, at } of pieces) {
    const g = mesh.geometry;
    const p = g.getAttribute('position');
    const q = g.getAttribute('normal');
    const t = uv ? g.getAttribute('uv') : null;
    const e = at.elements;
    const k = n3.getNormalMatrix(at).elements;
    // Straight from the numbers where they are stored plainly (nearly always); compressed CAD models go through getX.
    const raw = (a: typeof p) => (a instanceof THREE.BufferAttribute && a.array instanceof Float32Array && a.itemSize === 3 ? a.array : null);
    const P = raw(p);
    const N = raw(q);
    for (let i = 0; i < p.count; i++) {
      const x = P ? P[i * 3]! : p.getX(i);
      const y = P ? P[i * 3 + 1]! : p.getY(i);
      const z = P ? P[i * 3 + 2]! : p.getZ(i);
      const w = (o + i) * 3;
      pos[w] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
      pos[w + 1] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
      pos[w + 2] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
      const a = N ? N[i * 3]! : q.getX(i);
      const b = N ? N[i * 3 + 1]! : q.getY(i);
      const c = N ? N[i * 3 + 2]! : q.getZ(i);
      const nx = k[0]! * a + k[3]! * b + k[6]! * c;
      const ny = k[1]! * a + k[4]! * b + k[7]! * c;
      const nz = k[2]! * a + k[5]! * b + k[8]! * c;
      const s = 32767 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      const u = (o + i) * 4;
      nor[u] = nx * s;
      nor[u + 1] = ny * s;
      nor[u + 2] = nz * s;
    }
    if (uvs && t) for (let i = 0; i < p.count; i++) {
      uvs[(o + i) * 2] = t.getX(i);
      uvs[(o + i) * 2 + 1] = t.getY(i);
    }
    const m = mesh.material as Mat;
    if (col) {
      const c = [m.color.r, m.color.g, m.color.b, 1].map((x) => Math.round(x * 65535));
      for (let i = 0; i < p.count; i++) col.set(c, (o + i) * 4);
    }
    if (fin) {
      const c = [m.roughness, m.metalness].map((x) => Math.round(THREE.MathUtils.clamp(x, 0, 1) * 255));
      for (let i = 0; i < p.count; i++) fin.set(c, (o + i) * 4);
    }
    // A mirrored piece has its triangles the other way round.
    const flip = at.determinant() < 0;
    const count = g.index?.count ?? p.count;
    for (let i = 0; i < count; i++) {
      const j = flip ? i - (i % 3) + [0, 2, 1][i % 3]! : i;
      idx[oi + i] = o + (g.index ? g.index.getX(j) : j);
    }
    o += p.count;
    oi += count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  if (uvs) g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
  if (fin) g.setAttribute('finish', new THREE.BufferAttribute(fin, 4, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

/**
 * Join a finished model's pieces, in place. Turning rotors stay apart (each is joined within itself), and so do guides
 * such as the airflow arrows. The model's own `dispose` also frees what is made here.
 */
export function batchModel<T extends Batchable>(model: T): T {
  const { group } = model;
  const made: { dispose: () => void }[] = [];
  const animated = new Set<THREE.Material>(model.rainbow);
  const rainbow = new Set<THREE.MeshStandardMaterial>(model.rainbow);
  const rotors = new Set(model.rotors);
  const own = group.matrixAutoUpdate;
  // Measure everything from the group itself, wherever it stands.
  const parent = group.parent;
  group.removeFromParent();
  group.updateMatrixWorld(true);
  const toGroup = group.matrixWorld.clone().invert();

  const fronts = new Map<THREE.Material, [THREE.Material, THREE.Material]>();
  /** Put a piece that stays its own where it was. */
  const keep = (into: THREE.Object3D, { mesh, at }: Piece) => {
    mesh.removeFromParent();
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(at);
    const m = mesh.material as THREE.Material;
    if (!Array.isArray(m) && m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass) {
      // three.js draws a see-through piece's far faces and then its near ones, and works the material out afresh both
      // times on every frame. Two materials made once give the same picture without that.
      let two = fronts.get(m);
      if (!two) {
        two = [THREE.BackSide, THREE.FrontSide].map((side) => {
          const c = m.clone();
          c.side = side;
          if (Object.hasOwn(m, 'onBeforeCompile')) {
            c.onBeforeCompile = m.onBeforeCompile;
            c.customProgramCacheKey = m.customProgramCacheKey;
          }
          made.push(c);
          return c;
        }) as [THREE.Material, THREE.Material];
        fronts.set(m, two);
        if (rainbow.delete(m as Mat)) two.forEach((c) => rainbow.add(c as Mat));
      }
      const far = mesh.clone(false);
      far.material = two[0];
      mesh.material = two[1];
      // Of two pieces equally far away the one made first is drawn first, so the far faces need the older mesh.
      const front = far.clone(false);
      front.material = two[1];
      into.add(far, front);
      return;
    }
    into.add(mesh);
  };

  /** Join the meshes standing under `from` (not under a rotor or guide), measured from `inv`, into `into`. */
  const flatten = (from: THREE.Object3D, inv: THREE.Matrix4, into: THREE.Object3D, seeThrough: boolean) => {
    const bins = new Map<string, Piece[]>();
    const alone: Piece[] = [];
    const visit = (o: THREE.Object3D) => {
      if (o !== from && (rotors.has(o) || o.userData.guide)) return;
      if (!o.visible) return;
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const piece = { mesh, at: inv.clone().multiply(mesh.matrixWorld) };
        const m = mesh.material as THREE.Material;
        const sig = Array.isArray(m) || (mesh as THREE.InstancedMesh).isInstancedMesh || !plain(mesh.geometry) || (m.transparent && !seeThrough) ? null : signature(m, animated);
        const colour = sig && (m as Mat).color;
        const uv = sig && textured(m);
        if (!sig || (colour && Math.max(colour.r, colour.g, colour.b) > 1) || (uv && !mesh.geometry.getAttribute('uv'))) alone.push(piece);
        else {
          const key = `${mesh.castShadow} ${mesh.receiveShadow} ${mesh.renderOrder} ${sig}`;
          const bin = bins.get(key);
          if (bin) bin.push(piece);
          else bins.set(key, [piece]);
        }
      }
      for (const c of o.children) visit(c);
    };
    visit(from);
    // Take the pieces out only now, so nothing moves while the tree is walked.
    return () => {
      for (const pieces of bins.values()) {
        const first = pieces[0]!.mesh;
        const look = first.material as Mat;
        // Plain painted pieces are always carried over, even one alone, so they all share a shader: each extra one is
        // work for the graphics chip before the first picture.
        const paint = look.type === 'MeshStandardMaterial' && !look.transparent && !textured(look) && !animated.has(look);
        if (pieces.length === 1 && !paint) {
          alone.push(pieces[0]!);
          continue;
        }
        const mats = pieces.map((p) => p.mesh.material as Mat);
        const m0 = mats[0]!;
        const colour = paint || mats.some((m) => !m.color.equals(m0.color));
        const finish = paint || (m0.type === 'MeshStandardMaterial' && mats.some((m) => m.roughness !== m0.roughness || m.metalness !== m0.metalness));
        let m: Mat = m0;
        if (colour || finish) {
          m = m0.clone();
          made.push(m);
          if (colour) {
            m.color.set('#ffffff');
            m.vertexColors = true;
          }
          if (finish) cornerFinish(m);
        }
        const g = join(pieces, { uv: textured(m0), colour, finish });
        made.push(g);
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = first.castShadow;
        mesh.receiveShadow = first.receiveShadow;
        mesh.renderOrder = first.renderOrder;
        into.add(mesh);
      }
      for (const p of alone) keep(into, p);
    };
  };

  const out = new THREE.Group();
  const steps = [flatten(group, toGroup, out, false)];
  const turning: THREE.Object3D[] = [];
  for (const r of model.rotors) {
    // A rotor from a CAD file can be a mesh itself, so what turns is always a fresh, empty holder.
    const pivot = new THREE.Group();
    pivot.position.copy(r.position);
    pivot.rotation.copy(r.rotation);
    pivot.scale.copy(r.scale);
    Object.assign(pivot.userData, r.userData);
    turning.push(pivot);
    // The rotor turns in the frame it had, wherever that stands.
    const stand = new THREE.Group();
    stand.matrixAutoUpdate = false;
    if (r.parent) stand.matrix.multiplyMatrices(toGroup, r.parent.matrixWorld);
    stand.add(pivot);
    out.add(stand);
    steps.push(flatten(r, r.matrixWorld.clone().invert(), pivot, true));
  }
  /** Give every solid piece the soft shade of the parts around it (occlude3d.ts). */
  const shade = () => {
    const solid: { g: THREE.BufferGeometry; at: THREE.Matrix4 }[] = [];
    const painted: THREE.Mesh[] = [];
    out.updateMatrixWorld(true);
    out.traverse((o) => {
      const mesh = o as THREE.Mesh;
      const m = mesh.material as THREE.Material;
      if (!mesh.isMesh || Array.isArray(m) || m.type !== 'MeshStandardMaterial') return;
      painted.push(mesh);
      let turns = false;
      o.traverseAncestors((p) => (turns ||= turning.includes(p)));
      if (!m.transparent && !turns && !(mesh as THREE.InstancedMesh).isInstancedMesh) solid.push({ g: mesh.geometry, at: mesh.matrixWorld });
    });
    const s = shadeGrid(solid);
    if (!s) return;
    made.push(s);
    // A copy for each material, as some are kept from one model to the next and each model has its own shade.
    const copies = new Map<THREE.Material, THREE.Material>();
    for (const mesh of painted) {
      const m = mesh.material as Mat;
      let c = copies.get(m);
      if (!c) {
        c = m.clone();
        if (Object.hasOwn(m, 'onBeforeCompile')) {
          c.onBeforeCompile = m.onBeforeCompile;
          c.customProgramCacheKey = m.customProgramCacheKey;
        }
        shaded(c, s);
        made.push(c);
        copies.set(m, c);
        if (rainbow.delete(m)) rainbow.add(c as Mat);
      }
      mesh.material = c;
    }
    // Wherever the model is put, and at whatever scale, its grid goes along.
    const update = out.updateMatrixWorld;
    const from = s.uniforms.shadeFrom.value;
    const corner = new THREE.Matrix4().makeTranslation(s.box.min.clone().negate());
    out.updateMatrixWorld = function (force) {
      update.call(this, force);
      from.copy(this.matrixWorld).invert().premultiply(corner);
    };
  };
  const guides: THREE.Object3D[] = [];
  group.traverse((o) => {
    if (o.userData.guide && o !== group) guides.push(o);
  });
  for (const s of steps) s();
  shade();
  for (const g of guides) if (g.parent !== group) group.attach(g);
  group.clear();
  group.add(out, ...guides);
  group.matrixAutoUpdate = own;
  parent?.add(group);
  model.rotors = turning;
  model.rainbow = [...rainbow];
  const free = model.dispose;
  model.dispose = () => {
    free();
    for (const x of made) x.dispose();
  };
  return model;
}
