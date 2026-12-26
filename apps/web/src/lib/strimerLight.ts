/** What a Strimer's light guides show: the rainbow or white (to be tinted) along them, brightest along the middle of each. */
import * as THREE from 'three';
import { hue } from './fanKit';

const made: { rainbow?: THREE.DataTexture; plain?: THREE.DataTexture } = {};
/** Shared by every Strimer. The rainbow one is drifted by the viewer (`driftLights`). */
export function guideLight(rainbow: boolean): THREE.DataTexture {
  const kind = rainbow ? 'rainbow' : 'plain';
  const have = made[kind];
  if (have) return have;
  const [W, H] = [rainbow ? 256 : 4, 16];
  const px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const off = Math.abs(((y + 0.5) / H) * 2 - 1);
    // Round rods: dark where two meet, and a paler core in the rainbow.
    const v = 1 - 0.72 * off ** 2.4;
    const core = rainbow ? 0.28 * Math.max(0, 1 - off * 1.8) : 0;
    for (let x = 0; x < W; x++) {
      const c = rainbow ? hue(x / W) : [255, 255, 255];
      px.set([...c.map((n) => Math.round((n + (255 - n) * core) * v)), 255], (y * W + x) * 4);
    }
  }
  const t = new THREE.DataTexture(px, W, H);
  t.wrapS = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.hue = 'scroll';
  t.needsUpdate = true;
  made[kind] = t;
  return t;
}
