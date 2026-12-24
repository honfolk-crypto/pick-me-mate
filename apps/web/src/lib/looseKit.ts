/**
 * Shared tools for the parts drawn on their own (looseParts.ts, driveLooks.ts): plates, boxes and printed faces in mm,
 * and everything to throw away again when the model leaves the page.
 */
import * as THREE from 'three';

export interface LooseModel {
  group: THREE.Group;
  dispose: () => void;
}

export type Kit = ReturnType<typeof kit>;

export function kit() {
  const group = new THREE.Group();
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T): T => (trash.push(x), x);
  const mat = (p: THREE.MeshStandardMaterialParameters) => keep(new THREE.MeshStandardMaterial(p));
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(keep(g), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  /** A box centred on x, y with its back at z. */
  const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z + d / 2);
  /** An outline pushed out d mm from z, with a small rounded edge. */
  const slab = (s: THREE.Shape, d: number, m: THREE.Material, z = 0, bevel = 0) =>
    add(new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 }), m, 0, 0, z + bevel);
  /** A flat printed face w x h mm; `draw` works in mm from the top-left corner. */
  const print = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, x: number, y: number, z: number, p: THREE.MeshStandardMaterialParameters = {}, px = 1024) => {
    const c = document.createElement('canvas');
    const k = px / Math.max(w, h);
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = c.getContext('2d')!;
    g.scale(k, k);
    draw(g);
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const mesh = add(new THREE.PlaneGeometry(w, h), mat({ map: t, roughness: 0.6, ...p }), x, y, z);
    mesh.castShadow = false;
    return mesh;
  };
  return { group, trash, mat, add, box, slab, print, dispose: () => trash.forEach((x) => x.dispose()) };
}

/** A rectangle with rounded corners, centred on x, y. */
export function rounded(w: number, h: number, r: number, x = 0, y = 0): THREE.Shape {
  const [l, b] = [x - w / 2, y - h / 2];
  const s = new THREE.Shape();
  s.moveTo(l + r, b);
  s.lineTo(l + w - r, b).quadraticCurveTo(l + w, b, l + w, b + r);
  s.lineTo(l + w, b + h - r).quadraticCurveTo(l + w, b + h, l + w - r, b + h);
  s.lineTo(l + r, b + h).quadraticCurveTo(l, b + h, l, b + h - r);
  s.lineTo(l, b + r).quadraticCurveTo(l, b, l + r, b);
  return s;
}

/** Write a line of text no wider than `max` mm, shrinking it to fit. */
export function line(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, max: number, colour: string, weight = 700, align: CanvasTextAlign = 'left') {
  g.fillStyle = colour;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  const font = (s: number) => `${weight} ${s}px Inter, "Helvetica Neue", Arial, sans-serif`;
  g.font = font(size);
  const w = g.measureText(text)?.width ?? 0;
  if (w > max) g.font = font((size * max) / w);
  g.fillText(text, x, y);
}
