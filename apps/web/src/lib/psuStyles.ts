/**
 * Power supplies drawn as the real thing rather than a plain box. Units measured side by side are in psuMeasured.ts; the
 * rest are drawn here: the casing, the fan grille underneath, the vent, AC socket and switch on the outer end, the cable
 * sockets on the inner end (or a grommet for fixed cables) and the side label.
 *
 * Local frame, in mm: x from the outer end at the case wall (0) to the inner end len, y up from the bottom (0 to h),
 * z across (0 to w), with the glass-facing side at z = w, or at z = 0 when `glassAtZ0` (a unit facing the other way).
 */
import * as THREE from 'three';

import type { PsuKitRegistry } from './psuKit';
import { isMeasured, PSU_LOOKS, type PsuLook, type PsuLookId } from './psuLookList';
import { measuredPsu } from './psuMeasured';

export interface PsuRegistry extends PsuKitRegistry {
  mat(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
}

export interface PsuInput {
  look: PsuLookId | null;
  len: number;
  h: number;
  w: number;
  modular: boolean;
  /** Rated power, as printed on the unit. */
  watts: number;
  glassAtZ0?: boolean;
}

const STD: PsuLook = {};

export function styledPsu(c: PsuInput, reg: PsuRegistry): THREE.Group {
  // A measured unit is the same whichever way it faces: its two long sides each carry their own print.
  if (isMeasured(c.look)) return measuredPsu(c.look, c, reg);
  const L = (c.look && PSU_LOOKS[c.look]) || STD;
  const { len, h, w } = c;
  const g = new THREE.Group();
  /** z measured from the glass side inwards, so features can be placed on "the glass side" either way round. */
  const gz = (d0: number, d1: number): [number, number] => (c.glassAtZ0 ? [d0, d1] : [w - d1, w - d0]);
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(Math.max(0.2, x1 - x0), Math.max(0.2, y1 - y0), Math.max(0.2, z1 - z0))), m);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = true;
    g.add(mesh);
  };
  const casing = reg.mat({ color: L.colour ?? '#1c1e23', metalness: 0.45, roughness: 0.55 });
  const dark = reg.mat({ color: '#0c0d10', roughness: 0.8 });
  const white = !!L.colour && new THREE.Color(L.colour).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
  const trim = reg.mat({ color: white ? '#b9bcc2' : '#2b2e35', metalness: 0.3, roughness: 0.6 });

  box(0, len, 0, h, 0, w, casing);

  // ----- fan grille underneath -----
  const fr = Math.min(w, len) / 2 - 8;
  if (fr > 20) {
    const ring = (r: number) => {
      const m = new THREE.Mesh(reg.geo(new THREE.TorusGeometry(r, 0.9, 6, 48)), trim);
      m.rotation.x = Math.PI / 2;
      m.position.set(len / 2, -0.4, w / 2);
      g.add(m);
    };
    for (let r = fr; r > 12; r -= fr / 4) ring(r);
    box(len / 2 - fr, len / 2 + fr, -0.8, 0, w / 2 - 0.8, w / 2 + 0.8, trim);
  }

  // ----- outer end: vent, AC socket and switch -----
  box(-0.6, 0, h * 0.15, h * 0.85, w * 0.08, w * 0.6, reg.mat({ color: '#0f1013', roughness: 0.9 }));
  box(-1.2, 0, h * 0.35, h * 0.35 + 20, w * 0.68, w * 0.68 + 28, dark);
  box(-1.2, 0, h * 0.35 + 2, h * 0.35 + 16, w * 0.68 + 31, w * 0.68 + 39, reg.mat({ color: '#2a2c30', roughness: 0.6 }));

  // ----- cable sockets, or a grommet for fixed cables -----
  if (!c.modular) {
    box(len, len + 1, h * 0.3, h * 0.7, ...gz(w * 0.3, w * 0.7), dark);
  } else {
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < Math.floor((w - 18) / 26); i++) box(len, len + 1.2, h * 0.16 + r * h * 0.36, h * 0.16 + r * h * 0.36 + h * 0.26, 12 + i * 26, 32 + i * 26, dark);
  }

  // ----- glass side: the maker's label -----
  box(len * 0.12, len * 0.88, h * 0.25, h * 0.75, ...gz(-0.6, 0), reg.mat({ color: white ? '#d5d7db' : '#2b2e35', metalness: 0.3, roughness: 0.6 }));
  box(len * 0.12, len * 0.88, h * 0.25 - 2, h * 0.25, ...gz(-0.8, 0), reg.mat({ color: '#8a8f99', metalness: 0.8, roughness: 0.3 }));
  return g;
}
