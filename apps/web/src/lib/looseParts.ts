/**
 * CPUs and drives on their own, for the part pages. In a build they are mostly hidden (under the cooler, under an M.2
 * shield, in the drive cage), so the build view only draws their outline; here they are drawn as the bare part.
 *
 * Sizes: AMD AM4 and AM5 packages are 40 x 40 mm, Intel LGA1700 and LGA1851 37.5 x 45 mm. M.2 drives are 2280 (22 x 80
 * mm), 2.5" drives 100 x 69.85 x 7 mm (6.8 for the 870 EVO), 3.5" drives 147 x 101.85 mm and 26.1 or 20.2 mm tall (Seagate data sheets).
 * Drives are drawn as the real ones in driveLooks.ts (SATA) and m2Looks.ts. CPUs have typical lids with the part's name
 * in plain type.
 *
 * Every model faces +z with its reading direction along +x, in mm.
 */
import * as THREE from 'three';
import type { CpuSpecs, Part, StorSpecs } from '@pcbuilder/shared';
import { hardDrive, sataSsd } from './driveLooks';
import { m2Drive } from './m2Looks';
import { kit, line, rounded, type LooseModel } from './looseKit';

/** Height (mm) of the 3.5" drives that are slimmer than the usual 26.1 mm, from Seagate's data sheets. */
export const SLIM_HDD: Record<string, number> = {
  'stor-seagate-barracuda-2tb': 20.2,
  'stor-seagate-barracuda-4tb': 20.2,
  'stor-seagate-ironwolf-4tb': 20.2,
};
/** M.2 drives sold with a heatsink: [length, width, height] in mm (Seagate FireCuda 530R Heatsink data sheet). */
const M2_HEATSINK: [RegExp, [number, number, number]][] = [[/^stor-seagate-firecuda-530r-heatsink-/, [80.85, 24.22, 11.1]]];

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
  return { shape: '2.5', mm: [100, 69.85, part.brand === 'Samsung' ? 6.8 : 7] };
}

export function driveModel(part: Part<StorSpecs>): LooseModel {
  const k = kit();
  const { shape, mm } = driveSize(part);
  if (shape === '2.5') sataSsd(k, part, mm);
  else if (shape === '3.5') hardDrive(k, part, mm);
  else m2Drive(k, part, mm, shape === 'm2-heatsink');
  return { group: k.group, dispose: k.dispose };
}
