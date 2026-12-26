/**
 * Still pictures of saved builds, drawn from the same 3D model the builder shows. One hidden stage draws them one at a
 * time (browsers allow only a few WebGL views) and is let go once there is nothing left to draw.
 */
import * as THREE from 'three';
import { batchModel } from './batch3d';
import { loadBoardPhoto, needsBoardPhoto } from './boardPhotos';
import { loadCadModel } from './cadModels';
import type { SceneInput } from './renderSvg';
import { buildPcModel } from './scene3d';
import { cadWaiting, FRONT_CORNER, startFinish } from './sceneStart';
import { createStage, type Stage3d } from './stage3d';

const W = 800;
const H = 600;
const FOV = 24;

let stage: Stage3d | null = null;
let idle: ReturnType<typeof setTimeout> | undefined;
let queue: Promise<unknown> = Promise.resolve();

/** The camera at the front corner, as far back as the case needs to just fit in the picture. */
function cameraFor([x, y, z]: [number, number, number]): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 10, 20000);
  const back = new THREE.Vector3(...FRONT_CORNER).normalize();
  const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  let d = 0;
  for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) {
    const c = new THREE.Vector3(x * i, y * j, z * k);
    d = Math.max(d, c.dot(back) + Math.max(Math.abs(c.dot(right)) / (W / H), Math.abs(c.dot(up))) / tan);
  }
  cam.position.copy(back).multiplyScalar(d * 1.1);
  cam.lookAt(0, 0, 0);
  return cam;
}

async function draw(scene: SceneInput): Promise<Blob> {
  // The makers' models and the board's photo first, so the picture is only drawn once.
  await Promise.all([...cadWaiting(scene).map((s) => loadCadModel(s)), needsBoardPhoto(scene.mobo) ? loadBoardPhoto(scene.mobo) : null]);
  if (!stage) {
    stage = createStage(document.createElement('div'), { fanGlow: true });
    stage.renderer.setPixelRatio(1);
    stage.renderer.setSize(W, H, false);
  }
  const { renderer, root, glow, ground } = stage;
  const m = batchModel(buildPcModel(scene, { ...startFinish(scene), airflow: false }));
  try {
    if (m.over) m.group.quaternion.setFromRotationMatrix(m.over);
    root.add(m.group);
    ground(m.size);
    root.getObjectByName('inside')!.position.set(0, m.size[1] * 0.15, m.size[2] * 0.1);
    glow?.set(m.fanLights ?? [], m.pale);
    const cam = cameraFor(m.size);
    // Materials are prepared on the side, so the page stays responsive meanwhile.
    await renderer.compileAsync(m.group, cam, root);
    renderer.render(root, cam);
    // toBlob copies the picture straight away, before the browser clears it.
    return await new Promise<Blob>((ok, no) => renderer.domElement.toBlob((b) => (b ? ok(b) : no(new Error('No picture'))), 'image/jpeg', 0.88));
  } finally {
    root.remove(m.group);
    m.dispose();
  }
}

/** Draw a build, after any others already waiting. `wanted` is asked when its turn comes; null when it no longer is. */
export function shootBuild(scene: SceneInput, wanted: () => boolean): Promise<Blob | null> {
  const shot = queue.then(async () => {
    if (!wanted()) return null;
    clearTimeout(idle);
    try {
      return await draw(scene);
    } finally {
      idle = setTimeout(() => {
        stage?.dispose();
        stage = null;
      }, 4000);
    }
  });
  queue = shot.catch(() => {});
  return shot;
}
