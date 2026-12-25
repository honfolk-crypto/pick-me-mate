/**
 * An AIO's radiator, built the way real ones are: a painted frame of two folded side rails with screw tabs, a tank at
 * each end, flat water channels running between the tanks, and corrugated fins between the channels, set a little back
 * from the frame. Sizes come from the cooler's catalogue entry; the frame's proportions were read off Corsair's
 * straight-on render of a bare radiator (docs/AIO_LOOKS.md, "Radiators").
 *
 * Its own frame: u along the length, v across the width, w through the thickness, with the fans on the +w side.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Part } from '@pcbuilder/shared';
import { arctic, both, printTexture, thermalrightBlocks, word, type Draw } from './fanMarks';

/** How far the channels and fins sit back from the frame's face, mm. */
const SET_BACK = 2.5;
/** Width of the rail's folded lip, and thickness of its sheet. */
const LIP = 5;
const SHEET = 1.2;
/** Water channels: about one every 8.7 mm across, 2 mm thick. */
const PITCH = 8.7;
const CHANNEL = 2;

/** Length of one tile of the fin picture along the radiator, mm. */
const FIN_TILE = 12;
const finTex = new Map<string, THREE.DataTexture>();
/** Corrugated fins seen face-on: thin sheet folded back and forth between two channels, dark gaps showing between folds. */
function corrugated(white: boolean): THREE.DataTexture {
  const key = white ? 'w' : 'b';
  const have = finTex.get(key);
  if (have) return have;
  const [w, h, folds] = [128, 64, 5];
  const data = new Uint8Array(w * h * 4);
  const [edge, gap] = white ? [238, 96] : [96, 9];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // Each fold leans over as it crosses from one channel to the next, then turns back with a tight round bend.
      const t = (x / w) * folds;
      const f = t - Math.floor(t);
      const v = y / (h - 1);
      const line = 0.5 * v;
      const d = Math.min(Math.abs(f - line), Math.abs(f - (1 - line)), Math.abs(f - 1 - line), Math.abs(f + line));
      const lit = Math.max(0, 1 - d / 0.2);
      // The bends lie against the channels, so both edges read as a fine bright seam.
      const bend = Math.max(0, 1 - Math.min(y, h - 1 - y) / 4) * 0.35;
      const c = gap + (edge - gap) * Math.min(1, lit + bend);
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = c;
      data[i + 2] = Math.min(255, c * 1.04);
      data[i + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, w, h);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  finTex.set(key, tex);
  return tex;
}

const braidTex: { map?: THREE.DataTexture } = {};
/** Length of one tile of the braid along the tube, mm, and how many go round it. */
const BRAID_TILE = 6;
const BRAID_ROUND = 4;
/** The woven sleeve on the tubes: two sets of strands crossing over and under each other. Grey, tinted by the material. */
export function braid(): THREE.DataTexture {
  if (braidTex.map) return braidTex.map;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  const cells = 4;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = ((x + y) / n) * cells;
      const b = ((x - y + n) / n) * cells;
      const over = (Math.floor(a) + Math.floor(b)) % 2 === 0;
      const across = over ? a - Math.floor(a) : b - Math.floor(b);
      const along = over ? b - Math.floor(b) : a - Math.floor(a);
      // A strand is round across and dips under its neighbours at both ends; three threads show on each.
      const c = Math.sin(Math.PI * across) ** 0.6 * (0.45 + 0.55 * Math.sin(Math.PI * along)) * (0.86 + 0.14 * Math.cos(across * Math.PI * 6));
      const v = Math.round(150 + 105 * c);
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  const t = new THREE.DataTexture(data, n, n);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  braidTex.map = t;
  return t;
}
/** Lay the braid at its real size along a tube `len` mm long. */
export function braidUv(g: THREE.BufferGeometry, len: number) {
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * len) / BRAID_TILE, uv.getY(i) * BRAID_ROUND);
}

interface SideName {
  key: string;
  w: number;
  h: number;
  /** Where its middle is along the radiator, from -0.5 to 0.5. */
  at: number;
  draw: (ink: string) => Draw;
}
const shift = (x: number, y: number, d: Draw): Draw => (g) => {
  g.save();
  g.translate(x, y);
  d(g);
  g.restore();
};
/** What is pressed or printed into the side rails, only where the maker's pictures show it. */
const SIDE_NAMES: Record<string, SideName> = {
  Arctic: { key: 'arctic', w: 58, h: 14, at: 0, draw: (ink) => both(shift(-22, -0.5, arcticMark(12, ink)), shift(7, 0, word('ARCTIC', 38, 0, ink, '700'))) },
  'Lian Li': { key: 'lianli', w: 62, h: 14, at: 0, draw: (ink) => word('LIAN LI', 54, 0, ink, '700', 0.8) },
  NZXT: { key: 'nzxt', w: 40, h: 14, at: 0.27, draw: (ink) => word('NZXT', 34, 0, ink, '800') },
  Thermalright: { key: 'thermalright', w: 92, h: 14, at: 0, draw: (ink) => both(shift(-38, 0, thermalrightBlocks(11, ink)), shift(8, 0, word('THERMALRIGHT', 72, 0, ink, '600'))) },
};
/** ARCTIC's triangle without the name under it. */
const arcticMark = (w: number, ink: string): Draw => (g) => {
  g.save();
  g.beginPath();
  g.rect(-w, -w, 2 * w, w * 1.33);
  g.clip();
  arctic(w, ink)(g);
  g.restore();
};

export interface RadiatorSpec {
  /** Core length between the tanks, tank lengths at the -u and +u ends, width and thickness, mm. The origin is the middle of the core. */
  core: number;
  tanks: [number, number];
  width: number;
  thick: number;
  white: boolean;
  brand: Part['brand'];
  /** The fans on it: size (mm) and where each one's middle is along u. */
  fan: number;
  fansAt: number[];
  /** How far the fans' outer faces stand off the radiator, mm: where the long screws' heads sit. */
  headsAt: number;
}

/** Distance from a fan's middle to its screw holes, mm: 52.5 for a 120 mm fan, 62.25 for a 140 mm one. */
const holeAt = (size: number) => (size >= 140 ? 62.25 : size * 0.4375);

export function buildRadiator(r: RadiatorSpec, reg: { geo: (g: THREE.BufferGeometry) => THREE.BufferGeometry; mat: (p: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial }): { radiator: THREE.Group; screws: THREE.Group } {
  const out = new THREE.Group();
  /** Kept apart: the heads sit out on the fans, and the tubes run past the radiator's own outline. */
  const screws = new THREE.Group();
  const [L, W, T] = [r.core, r.width, r.thick];
  const paint = reg.mat(r.white ? { color: '#e6e8ec', metalness: 0.15, roughness: 0.45 } : { color: '#17191e', metalness: 0.35, roughness: 0.5 });
  const add = (parts: THREE.BufferGeometry[], m: THREE.Material, to = out) => {
    if (!parts.length) return;
    const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
    const g = reg.geo(mergeGeometries(flat)!);
    for (const p of [...parts, ...flat]) p.dispose();
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    to.add(mesh);
  };
  const box = (u0: number, u1: number, v0: number, v1: number, w0: number, w1: number) => new THREE.BoxGeometry(u1 - u0, v1 - v0, w1 - w0).translate((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2);

  // The tanks: closed boxes with softly rounded edges, their seam to the core a hair's breadth in.
  const frame: THREE.BufferGeometry[] = [];
  const tank = (len: number, end: 1 | -1) => {
    if (len < 4) return;
    const b = Math.min(1.6, len / 4);
    const s = new THREE.Shape();
    const [hw, ht, c] = [W / 2 - b, T / 2 - b, 1.5];
    s.moveTo(-hw + c, -ht);
    s.lineTo(hw - c, -ht);
    s.quadraticCurveTo(hw, -ht, hw, -ht + c);
    s.lineTo(hw, ht - c);
    s.quadraticCurveTo(hw, ht, hw - c, ht);
    s.lineTo(-hw + c, ht);
    s.quadraticCurveTo(-hw, ht, -hw, ht - c);
    s.lineTo(-hw, -ht + c);
    s.quadraticCurveTo(-hw, -ht, -hw + c, -ht);
    const g = new THREE.ExtrudeGeometry(s, { depth: len - 0.3 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 });
    // Extruded along z; turn its length to u, its x to v and its y to w.
    g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
    g.translate(end > 0 ? L / 2 + 0.3 + b : -L / 2 - len + b, 0, 0);
    frame.push(g);
  };
  tank(r.tanks[0], -1);
  tank(r.tanks[1], 1);

  // The side rails: a plate along each side, folded over both faces, with a tab wherever a screw goes in.
  const h = holeAt(r.fan);
  const holes = r.fansAt.flatMap((c) => [c - h, c + h]).filter((u) => Math.abs(u) < L / 2 - 3);
  const holeV = Math.min(h, W / 2 - 5);
  const dark: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const edge = (side * W) / 2;
    const [v0, v1] = [Math.min(edge, edge - side * SHEET), Math.max(edge, edge - side * SHEET)];
    frame.push(box(-L / 2, L / 2, v0, v1, -T / 2 + SHEET / 2, T / 2 - SHEET / 2));
    for (const face of [-1, 1]) {
      const [w0, w1] = [Math.min((face * T) / 2, (face * T) / 2 - face * SHEET), Math.max((face * T) / 2, (face * T) / 2 - face * SHEET)];
      frame.push(box(-L / 2, L / 2, Math.min(edge, edge - side * LIP), Math.max(edge, edge - side * LIP), w0, w1));
      for (const u of holes) {
        const g = new THREE.CylinderGeometry(4.2, 4.2, SHEET, 18).rotateX(Math.PI / 2).translate(u, side * holeV, (w0 + w1) / 2);
        frame.push(g);
        dark.push(new THREE.CircleGeometry(1.7, 14).rotateY(face > 0 ? 0 : Math.PI).translate(u, side * holeV, (face * T) / 2 + face * 0.08));
      }
    }
  }
  add(frame, paint);
  add(dark, reg.mat({ color: '#050506', roughness: 1 }));

  // The long screws that hold the fans: only their heads show, sunk in the corner holes of the fans' frames (frames
  // with covered corners hide them, as the real ones do).
  const heads: THREE.BufferGeometry[] = [];
  const slots: THREE.BufferGeometry[] = [];
  for (const c of r.fansAt)
    for (const u of [c - h, c + h])
      for (const v of [-h, h]) {
        const w = T / 2 + r.headsAt;
        heads.push(new THREE.CylinderGeometry(2.3, 2.7, 1.5, 16).rotateX(Math.PI / 2).translate(u, v, w - 0.55));
        for (const q of [0, Math.PI / 2]) slots.push(new THREE.PlaneGeometry(2.6, 0.55).rotateZ(q + 0.5).translate(u, v, w + 0.23));
      }
  add(heads, reg.mat(r.white ? { color: '#c9ccd2', metalness: 0.9, roughness: 0.3 } : { color: '#3a3d45', metalness: 0.85, roughness: 0.32 }), screws);
  add(slots, reg.mat({ color: '#08090b', roughness: 0.9 }), screws);

  // The water channels, and the fins between them on both faces.
  const inner = W - 2 * SHEET;
  const gaps = Math.max(2, Math.round(inner / PITCH));
  const step = inner / gaps;
  const deep = T / 2 - SET_BACK;
  const channels: THREE.BufferGeometry[] = [];
  for (let i = 0; i <= gaps; i++) {
    const v = Math.max(-inner / 2 + CHANNEL / 2, Math.min(inner / 2 - CHANNEL / 2, -inner / 2 + i * step));
    channels.push(box(-L / 2, L / 2, v - CHANNEL / 2, v + CHANNEL / 2, -deep, deep));
  }
  add(channels, paint);
  const fin = reg.mat({ map: corrugated(r.white), metalness: 0.25, roughness: 0.6 });
  const faces = [-1, 1].map((face) => {
    const g = new THREE.PlaneGeometry(L, inner);
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * L) / FIN_TILE, uv.getY(i) * gaps);
    if (face < 0) g.rotateY(Math.PI);
    return g.translate(0, 0, face * (deep - 0.7));
  });
  add(faces, fin);

  // The maker's name on both side rails.
  const n = SIDE_NAMES[r.brand];
  if (n && T >= 20) {
    const ink = r.white ? '#b4b8c0' : '#3b3f48';
    const tex = printTexture(`rad-${n.key}-${r.white ? 'w' : 'b'}`, n.w, n.h, n.draw(ink), 512);
    if (tex) {
      const m = reg.mat({ map: tex, transparent: true, roughness: 0.35, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -1 });
      const plates = [-1, 1].map((side) => {
        const g = new THREE.PlaneGeometry(n.w, n.h);
        g.rotateX(side > 0 ? -Math.PI / 2 : Math.PI / 2);
        return g.translate(n.at * L, side * (W / 2 + 0.12), 0);
      });
      add(plates, m);
    }
  }
  return { radiator: out, screws };
}
