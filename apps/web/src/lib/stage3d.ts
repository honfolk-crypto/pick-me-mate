/** The renderer, lights and floor shared by the build's 3D view (Viewer3D) and the single-part view (PartViewer3D). */
import * as THREE from 'three';
import { createFanGlow, type FanGlow } from './fanGlow';
import type { PcModel } from './scene3d';

export interface Stage3d {
  renderer: THREE.WebGLRenderer;
  root: THREE.Scene;
  /** Catches the shadow; named 'floor'. */
  floor: THREE.Mesh;
  /** The light lit fans throw into the case; null on a stage made without it. */
  glow: FanGlow | null;
  /** Put the floor under a model of this size (mm, [x, y, z]) and fit the soft dark patch beneath it. */
  ground: (size: [number, number, number], strength?: number) => void;
  dispose: () => void;
}

/**
 * How brightness becomes screen colour. Everything up to 80% is shown as it is, so red light stays red instead of turning
 * pink, dark grey stays grey and white paint stays white; only brighter highlights are rolled off, softly, towards white.
 * (The same shoulder as the Khronos neutral tone mapper, without its darkening of the shadows, which turned black cases
 * navy; here near-blacks only deepen a little, keeping their colour.)
 */
const TONE = /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure;
  float peak = max( color.r, max( color.g, color.b ) );
  color *= peak / ( peak + 0.012 );
  if ( peak < 0.8 ) return color;
  float d = 0.2;
  float to = 1.0 - d * d / ( peak + d - 0.8 );
  color *= to / peak;
  return mix( color, vec3( to ), 1.0 - 1.0 / ( 0.04 * ( peak - to ) + 1.0 ) );
}`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TONE);

/** How bright the picture is drawn. The colours are chosen so a part comes out the colour its maker sells it in. */
const EXPOSURE = 1;

/**
 * The studio that metal, paint and glass reflect: a dark room with a big soft light overhead, a tall strip light either
 * side and a low one behind, the way product photos are lit. Only ever seen in reflections.
 */
function studio(): THREE.Scene {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.24, 0.24, 0.25), side: THREE.BackSide }));
  s.add(room);
  /** A soft light, dimmer towards its lower edge (`low`, a share of v), so flat panels shade from top to bottom. */
  const light = (w: number, h: number, v: number, x: number, y: number, z: number, low = 1) => {
    const g = new THREE.PlaneGeometry(w, h);
    g.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, low, low, low, low, low, low], 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), vertexColors: true, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  light(11, 7, 5, 1, 5.8, 1);
  light(2.2, 9, 5, 9, 1, 5);
  light(2.2, 9, 3.5, -8, 1, 7);
  light(9, 2, 2.5, 0, 2, -9);
  // Big dim screens facing the panels, brighter at the top: what gives black steel and plastic their shape.
  light(13, 9, 1.5, 0, 1, 9.6, 0.1);
  light(13, 9, 1.6, 0, 1, -9.7, 0.1);
  light(13, 9, 1.4, 9.7, 1, 0, 0.1);
  light(13, 9, 1.6, -9.7, 1, 0, 0.1);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.07, 0.07, 0.075) }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -5.9;
  s.add(ground);
  return s;
}

/** A picture fading from `stops`' first colour in the middle to its last at the edge. */
function radial(stops: [number, string][], cy = 0.5): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const f = g.createRadialGradient(128, 256 * cy, 0, 128, 256 * cy, cy === 0.5 ? 128 : 190);
  for (const [at, col] of stops) f.addColorStop(at, col);
  g.fillStyle = f;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Add a lit, empty stage to an element. Throws when the browser can't show WebGL. `fanGlow` adds the lamps that lit fans
 * tint the case with, for views that show a case.
 */
export function createStage(el: HTMLElement, { fanGlow = false } = {}): Stage3d {
  // No preserveDrawingBuffer: every picture is read straight after its own render() call, and keeping the
  // buffer costs a copy per frame on phone GPUs.
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Nothing that throws a shadow moves (turning fans' blades aside, too quick to follow), so shadows are worked out once
  // per model, in ground(), rather than on every frame, which would draw the whole build twice.
  renderer.shadowMap.autoUpdate = false;
  el.appendChild(renderer.domElement);

  const root = new THREE.Scene();
  const backdrop = radial([[0, '#4a4e57'], [0.5, '#2b2d33'], [1, '#121317']], 0.55);
  root.background = backdrop;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio();
  const env = pmrem.fromScene(room, 0.02);
  room.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    (m.material as THREE.Material).dispose();
  });
  root.environment = env.texture;
  root.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight('#fffaf4', 2.4);
  key.position.set(500, 900, 800);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -500, right: 500, top: 500, bottom: -500, near: 10, far: 3000 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.6;
  key.shadow.radius = 3;
  root.add(key);
  // From behind, so the back and far side of a black case can still be made out.
  const fill = new THREE.DirectionalLight('#eef2ff', 1.8);
  fill.position.set(-500, 60, -700);
  root.add(fill);
  // Light inside the case so the parts show through the glass.
  const inside = new THREE.PointLight('#ffffff', 1.3, 0, 0);
  inside.name = 'inside';
  root.add(inside);
  const glow = fanGlow ? createFanGlow(root) : null;

  const floorGeo = new THREE.PlaneGeometry(4000, 4000);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.45 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'floor';
  root.add(floor);
  // The soft dark patch where the case meets the ground, and a pool of light around it. Both move with the floor.
  const poolTex = radial([[0, 'rgba(255,255,255,0.2)'], [0.45, 'rgba(255,255,255,0.07)'], [1, 'rgba(255,255,255,0)']]);
  const patchTex = radial([[0, 'rgba(0,0,0,0.85)'], [0.5, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]);
  const flat = new THREE.PlaneGeometry(1, 1);
  const layer = (map: THREE.Texture, size: number, order: number) => {
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    const o = new THREE.Mesh(flat, m);
    o.scale.setScalar(size);
    o.position.z = 0.1 * order;
    o.renderOrder = order - 5;
    floor.add(o);
    return { m, o };
  };
  const pool = layer(poolTex, 2600, 1);
  const patch = layer(patchTex, 900, 2);

  return {
    renderer,
    root,
    floor,
    glow,
    ground: ([x, y, z], strength = 1) => {
      floor.position.y = -y / 2 - 0.5;
      renderer.shadowMap.needsUpdate = true;
      patch.o.scale.set(x * 1.7, z * 1.9, 1);
      patch.m.opacity = strength;
      pool.m.opacity = strength;
    },
    dispose: () => {
      glow?.dispose();
      backdrop.dispose();
      poolTex.dispose();
      patchTex.dispose();
      flat.dispose();
      pool.m.dispose();
      patch.m.dispose();
      env.dispose();
      pmrem.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
      // Browsers only keep a handful of WebGL views alive. Without this, opening many part pages would make the
      // browser drop the oldest one, which is the build's own 3D view.
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export interface Pace {
  /** Whether the picture is softer than the screen allows just now. */
  readonly eased: boolean;
  /** Call on every frame; true when the sharpness changed, so the picture has to be drawn again. */
  step: (now: number, turning: boolean) => boolean;
}

/** Shares of the full sharpness to fall back to, and the frame time (ms) that calls for it: under about 36 a second. */
const EASE = [1, 0.75, 0.55];
const SLOW = 28;

/**
 * Keeps turning smooth on devices that can't draw the full picture quickly enough: while the camera moves, fewer
 * pixels; as soon as it rests, all of them again. A device that keeps up never notices.
 */
export function createPace(renderer: THREE.WebGLRenderer): Pace {
  const full = renderer.getPixelRatio();
  let level = 0;
  let on = 0;
  let last = -Infinity;
  let times: number[] = [];
  const use = (l: number) => {
    if (l === on) return false;
    on = l;
    renderer.setPixelRatio(full * EASE[l]!);
    return true;
  };
  return {
    get eased() {
      return on > 0;
    },
    step: (now, turning) => {
      const dt = now - last;
      last = turning ? now : -Infinity;
      if (!turning) {
        times = [];
        return use(0);
      }
      // Not the first of a turn (endless), nor a pause while the browser did something else.
      if (dt < 1000) times.push(dt);
      const total = times.reduce((a, b) => a + b, 0);
      // The middle one of a few, so a single hiccup doesn't count.
      if (times.length >= 5 && total > 300) {
        const mid = [...times].sort((a, b) => a - b)[times.length >> 1]!;
        times = [];
        if (mid > SLOW && level < EASE.length - 1) level++;
      }
      return use(level);
    },
  };
}

type Lit = Pick<PcModel, 'rainbow' | 'hueMaps'>;

/** Whether the model has rainbow lighting to move. */
export const hasMovingLights = (m: Lit): boolean => m.rainbow.length > 0 || !!m.hueMaps?.length;

/** Move the model's rainbow lighting on to time `now` (ms): one colour cycle every 4 seconds. */
export function driftLights(m: Lit, now: number) {
  const t = now / 4000;
  for (const r of m.rainbow) r.emissive.setHSL(t % 1, 1, 0.5);
  // Styled fans' rainbow gradients drift along their strips and turn round their blade discs.
  for (const x of m.hueMaps ?? []) {
    if (x.userData.hue === 'turn') x.rotation = -t * Math.PI * 2;
    else x.offset.x = -t;
  }
}
