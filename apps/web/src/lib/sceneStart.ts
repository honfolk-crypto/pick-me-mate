/** How a build is first shown in 3D: shared by the 3D view (Viewer3D) and the pictures on My builds (buildShot.ts). */
import { cadFanForSize } from './cadList';
import { needsCadLoad } from './cadModels';
import { coolerCadFan } from './coolerLookList';
import type { SceneInput } from './renderSvg';
import { caseLook, type Scene3dOptions } from './scene3d';

/** The first view: the front corner nearest the glass side, a little from above. */
export const FRONT_CORNER: [number, number, number] = [0.62, 0.32, 0.72];

/**
 * The makers' 3D models a build still needs fetched. Each position shows its own choice, else the Case Fans pick or its
 * 120/140 mm partner.
 */
export const cadWaiting = (scene: SceneInput): string[] =>
  [
    ...Object.values(scene.fans ?? {}).map((z) => (z.model === 'none' ? null : (z.model ?? cadFanForSize(scene.fan?.slug, z.size)))),
    coolerCadFan(scene.cool?.slug),
  ].filter((x): x is string => !!x && needsCadLoad(x));

/** The case's colour and side panel before anyone picks another. */
export function startFinish(scene: SceneInput): Pick<Scene3dOptions, 'colour' | 'side' | 'panelOff'> {
  const L = scene.case ? caseLook(scene.case) : null;
  // Fans on a bracket that needs the mesh side panel (Fractal North) show that panel until another is picked.
  const meshFans = !!scene.case?.specs.zones.some((z) => z.need === 'mesh' && scene.fans[z.id]?.slots.some((f) => f.on));
  return {
    // The colour the case's picture shows, so the picture and the model agree.
    colour: L?.pic ?? 0,
    side: meshFans && L?.sd.includes('mesh') ? 'mesh' : undefined,
    // A case sold without a glass side starts with its side panel off once there is something inside to see.
    panelOff: !!L && !L.sd.includes('glass') && !!(scene.mobo || scene.gpu || scene.psu || scene.cool),
  };
}
