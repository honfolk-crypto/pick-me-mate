/**
 * CPUs and drives on their own, for the part pages. In a build they are mostly hidden (under the cooler, under an M.2
 * shield, in the drive cage), so the build view only draws their outline; here they are drawn as the bare part.
 *
 * Sizes: AMD AM4 and AM5 packages are 40 x 40 mm, Intel LGA1700 and LGA1851 37.5 x 45 mm. M.2 drives are 2280 (22 x 80
 * mm), 2.5" drives 100 x 69.85 x 7 mm, 3.5" drives 147 x 101.85 mm and 26.1 or 20.2 mm tall (Seagate data sheets).
 * Lid outlines, chips and labels are typical shapes with the part's name in plain type, not the maker's artwork.
 *
 * Every model faces +z with its reading direction along +x, in mm.
 */
import * as THREE from 'three';
import type { CpuSpecs, Part, StorSpecs } from '@pcbuilder/shared';

/** Height (mm) of the 3.5" drives that are slimmer than the usual 26.1 mm, from Seagate's data sheets. */
export const SLIM_HDD: Record<string, number> = {
  'stor-seagate-barracuda-2tb': 20.2,
  'stor-seagate-barracuda-4tb': 20.2,
  'stor-seagate-ironwolf-4tb': 20.2,
};
/** M.2 drives sold with a heatsink: [length, width, height] in mm (Seagate FireCuda 530R Heatsink data sheet). */
const M2_HEATSINK: [RegExp, [number, number, number]][] = [[/^stor-seagate-firecuda-530r-heatsink-/, [80.85, 24.22, 11.1]]];

export interface LooseModel {
  group: THREE.Group;
  dispose: () => void;
}

function kit() {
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
  const print = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, x: number, y: number, z: number, p: THREE.MeshStandardMaterialParameters = {}) => {
    const c = document.createElement('canvas');
    const k = 1024 / Math.max(w, h);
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
  return { group, mat, add, box, slab, print, dispose: () => trash.forEach((x) => x.dispose()) };
}

/** A rectangle with rounded corners, centred on x, y. */
function rounded(w: number, h: number, r: number, x = 0, y = 0): THREE.Shape {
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
function line(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, max: number, colour: string, weight = 700, align: CanvasTextAlign = 'left') {
  g.fillStyle = colour;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  const font = (s: number) => `${weight} ${s}px Inter, "Helvetica Neue", Arial, sans-serif`;
  g.font = font(size);
  const w = g.measureText(text)?.width ?? 0;
  if (w > max) g.font = font((size * max) / w);
  g.fillText(text, x, y);
}

// ---------- CPU ----------

/** AM5's lid: a square with a bay in each side and cut corners, leaving eight feet with the capacitors between them. */
function am5Lid(): THREE.Shape {
  const e = 18.4; // half width
  const c = 4.2; // corner cut
  const n = 4.6; // half width of a side's bay
  const d = 4; // how deep the bay goes
  const s = new THREE.Shape();
  const side: [number, number][] = [[-e + c, -e], [-n, -e], [-n, -e + d], [n, -e + d], [n, -e], [e - c, -e], [e - c, -e + c]];
  for (let q = 0; q < 4; q++) {
    const [cos, sin] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q] as [number, number];
    side.forEach(([x, y], i) => {
      const p: [number, number] = [x * cos - y * sin, x * sin + y * cos];
      if (!q && !i) s.moveTo(...p);
      else s.lineTo(...p);
    });
  }
  s.closePath();
  return s;
}

export function cpuModel(part: Part<CpuSpecs>): LooseModel {
  const k = kit();
  const { sk } = part.specs;
  const intel = /^LGA/.test(sk);
  const [w, h] = intel ? [37.5, 45] : [40, 40];
  const steel = k.mat({ color: '#c3c7cc', metalness: 0.75, roughness: 0.38 });
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });
  const cap = k.mat({ color: '#8d7a63', roughness: 0.6 });
  k.slab(rounded(w, h, 0.8), 1.2, k.mat({ color: intel ? '#2f6b45' : '#22543a', roughness: 0.55 }));
  // The corner mark that lines up with the socket.
  const tri = new THREE.Shape([new THREE.Vector2(-w / 2 + 0.6, -h / 2 + 0.6), new THREE.Vector2(-w / 2 + 3, -h / 2 + 0.6), new THREE.Vector2(-w / 2 + 0.6, -h / 2 + 3)]);
  k.slab(tri, 0.06, gold, 1.2);
  let top: [number, number, number];
  if (intel) {
    k.slab(rounded(34.5, 41, 2), 1.4, steel, 1.2, 0.2);
    k.slab(rounded(28.5, 37.5, 1.5), 1.9, steel, 2.5, 0.25);
    top = [28.5, 37.5, 4.4];
  } else if (sk === 'AM4') {
    k.slab(rounded(37.5, 37.5, 2.2), 3.2, steel, 1.2, 0.35);
    top = [37.5, 37.5, 4.4];
  } else {
    k.slab(am5Lid(), 3.2, steel, 1.2, 0.25);
    // Capacitors in the four bays.
    for (let q = 0; q < 4; q++)
      for (const i of [-1, 0, 1]) {
        const [x, y] = [[i * 2.6, -16.6], [16.6, i * 2.6], [i * 2.6, 16.6], [-16.6, i * 2.6]][q] as [number, number];
        k.box(q % 2 ? 1.6 : 0.9, q % 2 ? 0.9 : 1.6, 0.8, cap, x, y, 1.2);
      }
    top = [27, 27, 4.4];
  }
  // The name marked on the lid. Only the lettering is drawn, so the metal shows through.
  const [tw, th, tz] = top;
  k.print(
    tw,
    th,
    (g) => {
      line(g, part.brand.toUpperCase(), tw / 2, th * 0.36, 4.2, tw - 5, '#4a4e55', 800, 'center');
      line(g, part.name, tw / 2, th * 0.36 + 5.4, 3.2, tw - 5, '#4a4e55', 700, 'center');
      line(g, sk, tw / 2, th * 0.36 + 9.6, 2.1, tw - 5, '#5c6068', 500, 'center');
    },
    0,
    0,
    tz + 0.03,
    { transparent: true, metalness: 0.3 },
  );
  // Underneath: AM4 has pins on the CPU; the others have flat gold contacts.
  const pitch = sk === 'AM4' ? 1 : 0.94;
  const nx = Math.floor((w - 1.6) / pitch);
  const ny = Math.floor((h - 1.6) / pitch);
  const spots: [number, number][] = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [x, y] = [(i - (nx - 1) / 2) * pitch, (j - (ny - 1) / 2) * pitch];
      // The middle is left clear for capacitors.
      if (Math.abs(x) > 6 || Math.abs(y) > 5) spots.push([x, y]);
    }
  const pin = sk === 'AM4' ? new THREE.CylinderGeometry(0.22, 0.22, 3, 6) : new THREE.BoxGeometry(0.62, 0.06, 0.62);
  pin.rotateX(Math.PI / 2);
  const first = k.add(pin, gold);
  k.group.remove(first);
  const pins = new THREE.InstancedMesh(pin, gold, spots.length);
  const at = new THREE.Matrix4();
  spots.forEach(([x, y], i) => pins.setMatrixAt(i, at.makeTranslation(x, y, sk === 'AM4' ? -1.5 : -0.02)));
  k.group.add(pins);
  for (const x of [-3, -1, 1, 3]) for (const y of [-2, 1]) k.box(0.9, 1.6, 0.7, cap, x, y, -0.7);
  return { group: k.group, dispose: () => (pins.dispose(), k.dispose()) };
}

// ---------- drives ----------

export type DriveShape = 'm2' | 'm2-heatsink' | '2.5' | '3.5';

/** Which kind of drive this is and its [length, width, height] in mm. */
export function driveSize(part: Part<StorSpecs>): { shape: DriveShape; mm: [number, number, number] } {
  if (part.specs.m) {
    const hs = M2_HEATSINK.find(([re]) => re.test(part.slug));
    return hs ? { shape: 'm2-heatsink', mm: hs[1] } : { shape: 'm2', mm: [80, 22, 2.4] };
  }
  if (part.type === 'HDD') return { shape: '3.5', mm: [147, 101.85, SLIM_HDD[part.slug] ?? 26.1] };
  return { shape: '2.5', mm: [100, 69.85, 7] };
}

export function driveModel(part: Part<StorSpecs>): LooseModel {
  const k = kit();
  const { shape, mm } = driveSize(part);
  const [L, W, H] = mm;
  const black = k.mat({ color: '#17191d', roughness: 0.6 });
  const chip = k.mat({ color: '#0c0d0f', roughness: 0.45 });
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });
  const cap = part.specs.cap;
  const kind = part.specs.if ?? '';
  // The capacity is on its own line of the label, so leave it out of the name.
  const name = part.name.replace(cap, '').replace(/\s+/g, ' ').trim();

  if (shape === 'm2' || shape === 'm2-heatsink') {
    // A 22 x 80 mm board: gold fingers with the M-key notch at the left, the screw cut-out at the right.
    const s = new THREE.Shape();
    const e = L / 2;
    s.moveTo(-e + 4, -11).lineTo(e, -11);
    s.lineTo(e, -2.75).absarc(e, 0, 2.75, -Math.PI / 2, Math.PI / 2, true).lineTo(e, 11);
    s.lineTo(-e + 4, 11).lineTo(-e + 4, 9.9).lineTo(-e, 9.9);
    s.lineTo(-e, -5.5).lineTo(-e + 3.5, -5.5).lineTo(-e + 3.5, -6.7).lineTo(-e, -6.7);
    s.lineTo(-e, -9.9).lineTo(-e + 4, -9.9).closePath();
    k.slab(s, 0.8, k.mat({ color: '#101418', roughness: 0.5 }));
    for (let y = -9.4; y <= 9.4; y += 0.5) {
      if (y > -7.1 && y < -5.1) continue;
      for (const z of [-0.04, 0.8]) k.box(2.8, 0.3, 0.04, gold, -e + 1.6, y, z);
    }
    if (shape === 'm2-heatsink') {
      // Finned aluminium over the board, ribs running along the drive, and a back plate under it.
      const alu = k.mat({ color: '#24272c', metalness: 0.6, roughness: 0.42 });
      const x0 = 3;
      const len = L - 11;
      k.box(len, W, 1.2, alu, x0, 0, -1.2);
      k.box(len, W, 5, alu, x0, 0, 0.8);
      for (let i = 0; i < 7; i++) k.box(len, 1.5, H - 7, alu, x0, (i - 3) * ((W - 1.5) / 6), 5.8);
      for (const y of [-1, 1]) k.box(len, 0.8, 2, alu, x0, y * (W / 2 - 0.4), -0.6);
      const p = k.print(len - 6, 6, (g) => line(g, `${part.brand} ${name}  ${cap}`, 1, 4.4, 4, len - 8, '#e8eaee'), x0, W / 2 + 0.05, 4.4, { transparent: true });
      p.rotation.x = -Math.PI / 2;
    } else {
      // Controller and memory chips, with the label across them.
      k.box(12, 14, 1.4, chip, -e + 15, 0, 0.8);
      for (const x of [-e + 33, -e + 51]) k.box(14, 18, 1.5, chip, x, 0, 0.8);
      k.box(9, 12, 1.3, chip, -e + 66, 0, 0.8);
      k.print(
        62,
        20,
        (g) => {
          g.fillStyle = '#1d2026';
          g.fillRect(0, 0, 62, 20);
          line(g, part.brand.toUpperCase(), 3, 6, 3, 40, '#aeb4bf', 600);
          line(g, name, 3, 12, 5.4, 40, '#ffffff', 800);
          line(g, `M.2 2280 · ${kind}`, 3, 17, 2.4, 40, '#aeb4bf', 500);
          line(g, cap, 59, 12, 5.4, 15, '#ffffff', 800, 'right');
        },
        -e + 41,
        0,
        2.36,
      );
    }
    return { group: k.group, dispose: k.dispose };
  }

  if (shape === '2.5') {
    const silver = part.brand === 'Crucial';
    const shell = k.mat(silver ? { color: '#b9bdc4', metalness: 0.7, roughness: 0.4 } : { color: '#1b1d22', metalness: 0.5, roughness: 0.45 });
    k.slab(rounded(L, W, 2), H, shell, 0, 0.4);
    k.print(
      L - 14,
      W - 14,
      (g) => {
        const [w, h] = [L - 14, W - 14];
        g.fillStyle = silver ? '#2a4d8f' : '#26292f';
        g.fillRect(0, 0, w, h);
        line(g, part.brand.toUpperCase(), 6, 13, 6, w - 12, '#c3c8d1', 600);
        line(g, name, 6, 30, 12, w - 12, '#ffffff', 800);
        line(g, cap, 6, h - 6, 8, 40, '#ffffff', 700);
        line(g, '2.5" SATA SSD', w - 6, h - 6, 4.4, 40, '#c3c8d1', 500, 'right');
      },
      0,
      0,
      H + 0.05,
    );
    // SATA data and power connector, set in the left end.
    k.box(1, 42, 4.6, black, -L / 2 - 0.1, -4, 1);
    for (const [y, len] of [[-14.5, 20], [8, 10]] as const) k.box(1, len, 1.2, gold, -L / 2 - 0.4, y, 2.4);
    return { group: k.group, dispose: k.dispose };
  }

  // 3.5" hard drive: a cast body, a pressed lid held by screws, the label, and the circuit board underneath.
  const cast = k.mat({ color: '#8f949b', metalness: 0.65, roughness: 0.55 });
  const lid = k.mat({ color: '#c9cdd2', metalness: 0.75, roughness: 0.36 });
  k.slab(rounded(L, W, 2.5), H - 2.4, cast, 1, 0.5);
  k.slab(rounded(L - 3, W - 3, 5), 1, lid, H - 1.5, 0.3);
  k.slab(rounded(L - 14, W - 12, 12), 0.6, lid, H - 0.7, 0.2);
  for (const x of [-1, 0, 1]) for (const y of [-1, 1]) {
    const g = new THREE.CylinderGeometry(2.2, 2.2, 0.6, 20);
    g.rotateX(Math.PI / 2);
    k.add(g, cast, x * (L / 2 - 5), y * (W / 2 - 4), H - 0.3);
  }
  k.print(
    L - 34,
    W - 24,
    (g) => {
      const [w, h] = [L - 34, W - 24];
      g.fillStyle = '#f3f4f6';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#23262c';
      g.fillRect(0, 0, w, 20);
      line(g, part.brand.toUpperCase(), 6, 14, 10, w - 12, '#ffffff', 800);
      line(g, name, 6, 37, 11, w - 12, '#17191d', 800);
      line(g, cap, 6, 58, 16, w - 12, '#17191d', 800);
      line(g, `3.5" hard drive · ${kind}`, 6, h - 6, 5, w - 12, '#5a606b', 500);
    },
    0,
    0,
    H + 0.02,
  );
  k.box(L - 45, W - 12, 1, k.mat({ color: '#1f5a3c', roughness: 0.55 }), -18, 0, 0);
  for (const [x, y, s] of [[-40, 15, 14], [-15, -20, 11], [10, 18, 8]] as const) k.box(s, s, 0.8, chip, x, y, -0.8);
  k.box(1, 42, 5, black, -L / 2 - 0.1, -20, 2);
  for (const [y, len] of [[-30.5, 20], [-8, 10]] as const) k.box(1, len, 1.2, gold, -L / 2 - 0.4, y, 3.6);
  // Mounting holes along the sides.
  for (const s of [-1, 1]) for (const x of [-44.5, 0, 57]) {
    const g = new THREE.CylinderGeometry(1.7, 1.7, 0.3, 16);
    k.add(g, black, x, s * (W / 2), 6.35);
  }
  return { group: k.group, dispose: k.dispose };
}
