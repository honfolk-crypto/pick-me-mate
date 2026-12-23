/** The renderer, lights and floor shared by the build's 3D view (Viewer3D) and the single-part view (PartViewer3D). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PcModel } from './scene3d';

export interface Stage3d {
  renderer: THREE.WebGLRenderer;
  root: THREE.Scene;
  /** Catches the shadow; named 'floor'. */
  floor: THREE.Mesh;
  dispose: () => void;
}

/** Add a lit, empty stage to an element. Throws when the browser can't show WebGL. */
export function createStage(el: HTMLElement): Stage3d {
  // No preserveDrawingBuffer: every picture is read straight after its own render() call, and keeping the
  // buffer costs a copy per frame on phone GPUs.
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  el.appendChild(renderer.domElement);

  const root = new THREE.Scene();
  root.background = new THREE.Color('#0d0f14');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  root.environment = envTex;
  // The room light is soft fill only, so dark parts stay dark and lit parts and RGB stand out, as in a photo.
  root.environmentIntensity = 0.4;
  root.add(new THREE.HemisphereLight('#dfe6ff', '#1a1c22', 0.6));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(500, 900, 700);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -500, right: 500, top: 500, bottom: -500, near: 10, far: 3000 });
  key.shadow.bias = -0.0005;
  root.add(key);
  const fill = new THREE.DirectionalLight('#9fb4ff', 0.6);
  fill.position.set(-600, 200, -400);
  root.add(fill);
  // Light inside the case so the parts show through the glass.
  const inside = new THREE.PointLight('#ffffff', 2.6, 0, 0);
  inside.name = 'inside';
  root.add(inside);

  const floorGeo = new THREE.PlaneGeometry(4000, 4000);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.45 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'floor';
  root.add(floor);

  return {
    renderer,
    root,
    floor,
    dispose: () => {
      envTex.dispose();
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
