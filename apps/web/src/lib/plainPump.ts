/**
 * AIO pumps without a screen, drawn in the shape and lighting of the real block instead of one generic round cap
 * with a rainbow disc: round or square (the catalogue's `pump` size), and lit the way the cooler is sold:
 *
 * - `none`: no lights (Arctic Liquid Freezer III, Corsair Nautilus RS, be quiet! Pure Loop 3): a plain cap with the
 *   maker's name.
 * - `ring`: an RGB ring round the cap (Thermalright Aqua Elite and Frozen Notte, DeepCool LE, be quiet! Light Loop
 *   and Silent Loop 3, Corsair TITAN RX, Arctic's A-RGB versions).
 * - `mirror`: an infinity mirror: dark glass with rings of light fading into it (DeepCool LT and LS, Lian Li Galahad
 *   II Trinity, NZXT Kraken Core RGB, MSI MAG CoreLiquid A13).
 *
 * Arctic's blocks also carry their small VRM fan at the top end. Sources and limits are in docs/AIO_LOOKS.md.
 *
 * Local frame as pumpStyles.ts: x towards the front of the case, y up, z off the CPU towards the glass.
 */
import * as THREE from 'three';
import { colourBase } from '@pcbuilder/shared';

export type PumpLight = 'none' | 'ring' | 'mirror';

export interface PlainLook {
  /** Shape of the block, from the maker's photos. Its size comes from the catalogue's `pump`, or the default
   * 64 mm block where the maker doesn't publish one (sizes are never guessed). */
  sh: 'round' | 'square';
  light: PumpLight;
  /** Maker's name printed on the cap. */
  logo: string;
  /** Arctic's 40 mm VRM fan at the top end of the block. */
  vrm?: 1;
}

const A: PlainLook = { sh: 'square', light: 'none', logo: 'ARCTIC', vrm: 1 };
const A_RGB: PlainLook = { sh: 'square', light: 'ring', logo: 'ARCTIC', vrm: 1 };

/** Which screenless AIOs are drawn how, by catalogue slug (colour versions share their base slug's look). */
export const PLAIN_PUMPS: Record<string, PlainLook> = {
  'cool-arctic-liquid-freezer-iii-240': A,
  'cool-arctic-liquid-freezer-iii-280': A,
  'cool-arctic-liquid-freezer-iii-360': A,
  'cool-arctic-liquid-freezer-iii-420': A,
  'cool-arctic-liquid-freezer-iii-pro-360': A,
  'cool-arctic-liquid-freezer-iii-pro-420-a-rgb': A_RGB,
  'cool-deepcool-lt520': { sh: 'square', light: 'mirror', logo: 'DEEPCOOL' },
  'cool-deepcool-lt720': { sh: 'square', light: 'mirror', logo: 'DEEPCOOL' },
  'cool-deepcool-ls520': { sh: 'square', light: 'mirror', logo: 'DEEPCOOL' },
  'cool-deepcool-ls520-se-white': { sh: 'square', light: 'mirror', logo: 'DEEPCOOL' },
  'cool-deepcool-ls720': { sh: 'square', light: 'mirror', logo: 'DEEPCOOL' },
  'cool-deepcool-le520': { sh: 'square', light: 'ring', logo: 'DEEPCOOL' },
  'cool-deepcool-le720': { sh: 'square', light: 'ring', logo: 'DEEPCOOL' },
  'cool-lian-li-galahad-ii-trinity-240': { sh: 'square', light: 'mirror', logo: 'LIAN LI' },
  'cool-lian-li-galahad-ii-trinity-360': { sh: 'square', light: 'mirror', logo: 'LIAN LI' },
  'cool-lian-li-galahad-ii-trinity-performance-360': { sh: 'square', light: 'mirror', logo: 'LIAN LI' },
  'cool-lian-li-galahad-ii-trinity-240-sl-inf': { sh: 'square', light: 'mirror', logo: 'LIAN LI' },
  'cool-lian-li-galahad-ii-trinity-360-sl-inf': { sh: 'square', light: 'mirror', logo: 'LIAN LI' },
  'cool-thermalright-frozen-notte-360-black': { sh: 'square', light: 'ring', logo: 'THERMALRIGHT' },
  'cool-thermalright-frozen-notte-240-black-argb': { sh: 'square', light: 'ring', logo: 'THERMALRIGHT' },
  'cool-thermalright-aqua-elite-240-v3': { sh: 'round', light: 'ring', logo: 'THERMALRIGHT' },
  'cool-thermalright-aqua-elite-360-v3': { sh: 'round', light: 'ring', logo: 'THERMALRIGHT' },
  'cool-be-quiet-light-loop-360mm': { sh: 'round', light: 'ring', logo: 'be quiet!' },
  'cool-be-quiet-silent-loop-3-360mm': { sh: 'round', light: 'ring', logo: 'be quiet!' },
  'cool-be-quiet-pure-loop-3-360mm': { sh: 'round', light: 'none', logo: 'be quiet!' },
  'cool-be-quiet-pure-loop-3-lx-360mm': { sh: 'round', light: 'ring', logo: 'be quiet!' },
  'cool-corsair-nautilus-240-rs': { sh: 'square', light: 'none', logo: 'CORSAIR' },
  'cool-corsair-nautilus-360-rs': { sh: 'square', light: 'none', logo: 'CORSAIR' },
  'cool-corsair-icue-link-titan-360-rx-rgb': { sh: 'square', light: 'ring', logo: 'CORSAIR' },
  'cool-nzxt-kraken-core-240-rgb': { sh: 'round', light: 'mirror', logo: 'NZXT' },
  'cool-msi-mag-coreliquid-a13-360': { sh: 'square', light: 'mirror', logo: 'MSI' },
};

export const plainPumpLook = (slug: string | null | undefined): PlainLook | null => (slug ? (PLAIN_PUMPS[colourBase(slug)] ?? PLAIN_PUMPS[slug] ?? null) : null);

export interface PlainInput {
  look: PlainLook | null;
  white: boolean;
  pump: { sh: 'round' | 'square'; w: number; d: number; h: number };
  /** The scene's lit material for RGB (follows the build's RGB colour or rainbow). */
  glow: THREE.Material;
}

interface Reg {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat<T extends THREE.Material>(m: T): T;
  tex<T extends THREE.Texture>(t: T): T;
}

function rrect(w: number, d: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = d / 2;
  const R = Math.max(0.01, Math.min(r, x - 0.01, y - 0.01));
  s.moveTo(-x + R, -y);
  s.lineTo(x - R, -y);
  s.absarc(x - R, -y + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x, y - R);
  s.absarc(x - R, y - R, R, 0, Math.PI / 2, false);
  s.lineTo(-x + R, y);
  s.absarc(-x + R, y - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + R);
  s.absarc(-x + R, -y + R, R, Math.PI, Math.PI * 1.5, false);
  return s;
}

function wordTexture(text: string): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 96;
  const g = cv.getContext('2d');
  if (g) {
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 54px system-ui, sans-serif';
    g.fillText?.(text, 256, 50);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The block: a rounded box or a cylinder with soft top edges, from the CPU (z 0) to h. */
export function plainPump(inp: PlainInput, reg: Reg): THREE.Group {
  const group = new THREE.Group();
  const { w, d, h } = inp.pump;
  const look: PlainLook = inp.look ?? { sh: inp.pump.sh, light: 'ring', logo: '' };
  const std = (p: THREE.MeshStandardMaterialParameters) => reg.mat(new THREE.MeshStandardMaterial(p));
  const body = std(inp.white ? { color: '#e4e6ea', metalness: 0.15, roughness: 0.45 } : { color: '#17191f', metalness: 0.4, roughness: 0.45 });
  const cap = std(inp.white ? { color: '#f2f3f5', metalness: 0.2, roughness: 0.3 } : { color: '#0f1115', metalness: 0.75, roughness: 0.32 });
  const mirror = std({ color: '#030406', metalness: 0.6, roughness: 0.05 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, z = 0, x = 0, y = 0) => {
    const o = new THREE.Mesh(reg.geo(g), m);
    o.position.set(x, y, z);
    o.castShadow = true;
    group.add(o);
    return o;
  };
  const sh = inp.pump.sh;
  const shape = sh === 'round' ? null : rrect(w, d, Math.min(w, d) * 0.16);
  const bodyGeo = (inset: number, z0: number, z1: number) => {
    const bevel = Math.min(2, (z1 - z0) / 3);
    if (!shape) {
      const g = new THREE.CylinderGeometry(w / 2 - inset, w / 2 - inset, z1 - z0, 64);
      g.rotateX(Math.PI / 2);
      g.translate(0, 0, (z0 + z1) / 2);
      return g;
    }
    const s = inset ? rrect(w - inset * 2, d - inset * 2, Math.min(w, d) * 0.16 - inset) : shape;
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.2, z1 - z0 - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 3, curveSegments: 16 });
    g.translate(0, 0, z0 + bevel);
    return g;
  };
  // Arctic's VRM fan housing takes the top end of the block; the pump cap sits in the rest.
  const vrmD = look.vrm ? Math.min(40, d * 0.4) : 0;
  const cy = -vrmD / 2;
  add(bodyGeo(0, 0, h - 3), body);
  // The cap: a slightly smaller top, in dark metal (white on white versions).
  add(bodyGeo(2, h - 3, h), cap);
  const capR = Math.min(w, d - vrmD) / 2 - 6;
  if (look.light === 'ring') {
    add(new THREE.RingGeometry(capR - 3.5, capR, 72), inp.glow, h + 0.25, 0, cy);
  } else if (look.light === 'mirror') {
    add(new THREE.CircleGeometry(capR, 72), mirror, h + 0.2, 0, cy);
    // Rings of light shrinking into the glass, thinner each time, as an infinity mirror's reflections fade.
    for (let i = 0; i < 4; i++) {
      const r = capR * (1 - i * 0.17);
      add(new THREE.RingGeometry(r - 1.8 * (1 - i * 0.22), r, 72), inp.glow, h + 0.3 + i * 0.01, 0, cy);
    }
  }
  if (look.logo) {
    const tw = Math.min(capR * 1.3, 40);
    const lm = reg.mat(new THREE.MeshBasicMaterial({ map: reg.tex(wordTexture(look.logo)), color: inp.white ? '#5b616b' : '#c9cdd4', transparent: true, depthWrite: false, toneMapped: false }));
    add(new THREE.PlaneGeometry(tw, tw * (96 / 512)), lm, h + 0.4, 0, cy);
  }
  if (look.vrm) {
    // The 40 mm fan under a round grille at the top end.
    const fy = d / 2 - vrmD / 2;
    const fr = Math.min(vrmD, w) / 2 - 3;
    add(new THREE.CircleGeometry(fr, 48), std({ color: '#050608', roughness: 0.8 }), h + 0.2, 0, fy);
    for (let i = 1; i <= 3; i++) add(new THREE.RingGeometry(fr * (i / 3.4) - 0.6, fr * (i / 3.4), 48), cap, h + 0.3, 0, fy);
  }
  return group;
}
