/**
 * Fractal Design's Mood, a small tower for Mini-ITX: a fabric sleeve on a pale plastic rim and foot, a perforated back,
 * and a 180 mm fan under the mesh roof. Its motherboard stands on its end behind the front, ports down, with the power
 * supply over it and the graphics card on the other side of a wall. Read from Fractal's straight-on photos, with and
 * without the sleeve, and the manual's measurements; see docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { fractalMark, sandwichRiser } from './caseTerra';

type Pt = [number, number];
/** Depth and width are the same. */
const S = 212;
const H = 453;
const FLOOR = 432;
/** The roof's rim and the sill under the fabric, and the corners' radius. */
const RIM = 17.5;
const SILL = 413.5;
const R = 14;
/** The steel frame inside the sleeve: its outer faces, from each side, and its height. */
const [F0, F1] = [9, S - 9];
const [FT, FB] = [36, FLOOR];
/** The wall between the two chambers, from the back. */
const WALL = 71;
/** The floor the motherboard's ports go through, from the desk. */
const PORTS = 68;

/** A place on the wall, as the motherboard reads: [up from the desk, from the left side]. */
export const MOOD_TRAY: TrayDetails = {
  open: [{ r: [80, 35.5, 236, 180.6], rad: 6 }, { r: [250, 71, 275, 112], rad: 1 }],
  cuts: [
    // The power supply's fan breathes through here.
    ...Array.from({ length: 12 }, (_, i) => Array.from({ length: 13 }, (_, j): Pt => [272.5 + i * 8.3, 41 + j * 8.3]))
      .flat()
      .filter(([x, y]) => Math.abs(x - 318) + Math.abs(y - 91) < 73 && (x > 279 || y < 64 || y > 119))
      .map((c): Hole => ({ r: [c[0] - 3.6, c[1] - 3.6, c[0] + 3.6, c[1] + 3.6], rad: 2.9 })),
    { r: [338, 187, 370, 197], rad: 1 },
    { r: [300, 189, 322, 194], rad: 1 },
  ],
};

/** The outline of the sleeve, from the middle of the left side round by the front, with how far round it is. */
function round(inset: number, r: number): { x: number; z: number; nx: number; nz: number; s: number }[] {
  const out: { x: number; z: number; nx: number; nz: number; s: number }[] = [];
  const [a, b] = [inset + r, S - inset - r];
  const corners: [number, number, number][] = [[b, b, 0], [b, a, -Math.PI / 2], [a, a, -Math.PI], [a, b, -1.5 * Math.PI]];
  let s = 0;
  for (const [cx, cz, from] of [...corners, corners[0]!])
    for (let i = 0; i <= 8; i++) {
      const q = Math.PI / 2 + from - (i * Math.PI) / 16;
      const [nx, nz] = [Math.cos(q), Math.sin(q)];
      const p = { x: cx + r * nx, z: cz + r * nz, nx, nz, s: 0 };
      const last = out[out.length - 1];
      if (last) s += Math.hypot(p.x - last.x, p.z - last.z);
      out.push({ ...p, s });
      if (out.length > 36) return out;
    }
  return out;
}

/** A band right round the case, from v0 to v1 mm down, leaving out the back between two places if asked. */
function band(k: CaseKit, v0: number, v1: number, m: THREE.Material, i0 = 0, i1 = i0, gap?: Pt) {
  const [p, q] = [round(i0, R), round(i1, R)];
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const quad = (a: number, b: number, cut: (z: number) => number) => {
    const at = (j: number, low: boolean) => {
      const o = (low ? q : p)[j]!;
      return { x: o.x, y: -(low ? v1 : v0), z: cut(o.z), n: [o.nx, 0, o.nz], t: [o.s / 60, (low ? v1 : v0) / 60] };
    };
    for (const [j, low] of [[a, false], [a, true], [b, true], [a, false], [b, true], [b, false]] as [number, boolean][]) {
      const c = at(j, low);
      pos.push(c.x, c.y, c.z);
      nor.push(...c.n);
      uv.push(...c.t);
    }
  };
  for (let j = 0; j + 1 < p.length; j++) {
    const flatBack = p[j]!.nx < -0.99 && p[j + 1]!.nx < -0.99;
    if (gap && flatBack) {
      quad(j, j + 1, (z) => Math.min(z, gap[0]));
      quad(j, j + 1, (z) => Math.max(z, gap[1]));
    } else quad(j, j + 1, (z) => z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // Given from the back, the top and the far side.
  k.put(new THREE.Matrix4().makeTranslation(-S / 2, H / 2, -S / 2), g, m);
}

/** The sleeve's woven cloth: fine threads with longer pale and dark streaks running round the case. */
function cloth(k: CaseKit): THREE.Material {
  const n = 256;
  const px = new Uint8Array(n * n * 4);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tone = new Float32Array(n * n);
  for (let i = 0; i < 2600; i++) {
    const [x, y, l, d] = [Math.floor(rnd() * n), Math.floor(rnd() * n), 8 + Math.floor(rnd() * 46), (rnd() - 0.5) * 0.17];
    for (let j = 0; j < l; j++) tone[y * n + ((x + j) % n)]! += d;
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const thread = (x + (y % 2) * 2) % 4 < 2 ? 0.06 : -0.08;
      const v = Math.max(0.45, Math.min(1, 0.84 + thread + tone[y * n + x]! + (rnd() - 0.5) * 0.06));
      px.set([v * 255, v * 255, v * 255, 255], (y * n + x) * 4);
    }
  const t = new THREE.DataTexture(px, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  k.reg.tex(t);
  const c = (k.m.shell as THREE.MeshStandardMaterial).color;
  return k.reg.mat(new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(0.92), map: t, roughness: 0.95, metalness: 0 }));
}

function screw(k: CaseKit, f: Face, u: number, v: number, d: number) {
  k.disc(f, u, v, 3.4, d, d + 1.2, k.m.inner, 2.9);
  k.disc(f, u, v, 1.4, d + 1.2, d + 1.3, k.m.dark);
}

export const MOOD: CaseStyle = {
  front1: 445,
  // Black inside, whichever colour the sleeve is.
  inner: '#1b1c1f',
  // The floor both boards' ports go through, as the motherboard reads.
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: [[F0 + 1, F0 + 1], [126, F0 + 1], [126, F1 - 1], [F0 + 1, F1 - 1]],
    cuts: [{ r: [14, 42, 60, 154], rad: 2 }],
  },
  tray: { outline: [[63, 16], [378, 16], [378, 195], [63, 195]] },
  front(k, _L, { open }) {
    const { m } = k;
    if (open) return;
    // The strip of sockets in the sill: a slanted join at each end.
    const line = k.shade(-0.45);
    const thin = k.paint(line);
    for (const [a, b] of [[48.2, 43], [163.4, 168.6]] as Pt[]) k.plate('front', [[a, SILL], [a + 0.4, SILL], [b + 0.4, FLOOR], [b, FLOOR]], 0, 0.1, thin);
    fractalMark(k, 'front', 21.5, SILL + 5.2, 7.6, 0.1, k.shade(-0.4));
    ports(k, 'front', 'u', 422.7, [['jack', 65.2], ['c', 82.8], ['usb3', 122.4], ['usb3', 145]], 0);
    k.plate('front', [93, 417.4, 110.6, 427.8], 0, 0.5, m.metal, [{ r: [94, 418.4, 109.6, 426.8], rad: 4.2 }], 5.2);
    k.plate('front', [94, 418.4, 109.6, 426.8], 0, 0.35, m.shell, [], 4.2);
  },
  top(k, _L, { open }) {
    const { m } = k;
    if (open) return;
    // A rim with its inner edge sloping down to the fine mesh over the fan.
    const [a, b] = [16, S - 16];
    k.plate('top', [1.5, 1.5, S - 1.5, S - 1.5], -2, 0, m.shell, [{ r: [7, 7, S - 7, S - 7], rad: 9 }], R - 1.5);
    const ring = (i: number, d: number, r: number): [number, number, number][] => {
      const at: Pt[] = [];
      for (const [cx, cz, q0] of [[S - i - r, S - i - r, 0], [i + r, S - i - r, Math.PI / 2], [i + r, i + r, Math.PI], [S - i - r, i + r, 1.5 * Math.PI]] as [number, number, number][])
        for (let j = 0; j <= 6; j++) at.push([cx + r * Math.cos(q0 + (j * Math.PI) / 12), cz + r * Math.sin(q0 + (j * Math.PI) / 12)]);
      return [...at, at[0]!].map(([x, z]) => [x, d, z]);
    };
    k.skin([ring(7, 0.4, 9), ring(16, 5, 6)], m.shell);
    k.mesh('top', [a, a, b, b], -5, { k: 'round', p: 2.6, open: 0.5 }, [], 6);
  },
  bottom(k) {
    const { m } = k;
    // The slab it stands on, open at the back for the cables, and what joins it to the frame.
    const slab: Pt[] = [];
    for (const [cx, cz, q0] of [[R, S - R, Math.PI / 2], [S - R, S - R, 0], [S - R, R, -Math.PI / 2], [R, R, -Math.PI]] as [number, number, number][])
      for (let j = 0; j <= 6; j++) {
        const q = q0 + (cx < S / 2 === cz > S / 2 ? 1 : 1) * ((q0 === Math.PI / 2 ? Math.PI / 2 : Math.PI / 2) - (j * Math.PI) / 12);
        slab.push([cx + R * Math.cos(q), cz + R * Math.sin(q)]);
      }
    const plan: Pt[] = [...slab, [0, 53.5], [54, 57], [54, S - 57], [0, S - 53.5]];
    k.plate('bottom', plan, 11.5, H - FLOOR - 1.5, m.shell);
    k.plate('bottom', plan.map(([x, z]): Pt => [S / 2 + (x - S / 2) * 0.965, S / 2 + (z - S / 2) * 0.965]), 8, 11.5, m.shell);
    k.plate('bottom', [62, 14, S - 14, S - 14], 0, 8, m.shell, [], 6);
    for (const z of [14, S - 52]) k.plate('bottom', [14, z, 62, z + 38], 0, 8, m.shell);
    for (const x of [8, S - 34]) for (const z of [10, S - 34]) k.plate('bottom', [x, z, x + 26, z + 24], H - FLOOR - 1.5, H - FLOOR, m.rubber, [], 8);
    k.plate('bottom', [2, 2, S - 2, S - 2], -1.4, 0, m.shell, [{ r: [F0 + 2, F0 + 2, F1 - 2, F1 - 2], rad: 3 }], R - 2);
    k.plate('bottom', [F0, F0, F1, F1], -3.4, -1.4, m.inner, [{ r: [16, 20, 70, S - 20], rad: 4 }]);
  },
  sides(k, _L, { open }) {
    const { m } = k;
    if (!open) {
      const gap: Pt = [20, S - 20];
      band(k, 0, RIM, m.shell, 2.2, 0);
      band(k, RIM, SILL, cloth(k), 0, 0, gap);
      band(k, SILL, FLOOR, m.shell, 0, 0.6, gap);
      const seam = k.paint(k.shade(-0.5));
      band(k, RIM - 0.2, RIM + 0.3, seam, -0.05);
      band(k, SILL - 0.3, SILL + 0.2, seam, -0.05, -0.05, gap);
    }
    // The back panel: 15 by 33 holes, the name, and a way out for the cables.
    const field: Rect = [28.3, 46, S - 28.3, 388];
    const g = 20.4;
    k.plate('back', [[g, RIM + 0.4], [S - g, RIM + 0.4], [S - g, FLOOR], [158, FLOOR], [158, 422], [153, 418], [59, 418], [54, 422], [54, FLOOR], [g, FLOOR]], -1.6, 0, m.shell, [{ r: field }]);
    k.mesh('back', field, -0.8, { k: 'dots', p: 10.36, open: 0.6, at: [field[0], field[1]] });
    k.mesh('back', [26, 44, S - 26, 388], -4, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark as THREE.MeshStandardMaterial);
    fractalMark(k, 'back', 79, 393.5, 13.5, 0.1, k.shade(-0.6));
    k.text('back', 'Fractal', 115, 401, 11, 0.1, { weight: 600, spacing: 0, color: k.shade(-0.6) });
  },
  inside(k, _L, o) {
    const { m } = k;
    sandwichRiser(k, 60.5, -10.7, -15);
    // Four corner posts, folded, with FRONT and REAR pressed into them, a ring at the top and bottom.
    for (const f of ['front', 'back', 'side', 'far'] as const) {
      const d = -F0;
      k.box(f, [F0, FT, F0 + 14, FB], d - 1.4, d, m.inner);
      k.box(f, [F1 - 14, FT, F1, FB], d - 1.4, d, m.inner);
      k.plate(f, [[F0, FT + 14], [F0 + 14, FT], [F1 - 14, FT], [F1, FT + 14], [F1 - 14, FT + 14], [F0 + 14, FT + 14]], d - 1.4, d, m.inner);
      k.box(f, [F0, FB - 8, F1, FB], d - 1.4, d, m.inner);
      for (const u of [F0 + 7, F1 - 7]) (screw(k, f, u, FT + 20, d), screw(k, f, u, FB - 5, d));
      if (f === 'front' || f === 'back') for (const u of [F0 + 7, F1 - 7]) [...(f === 'front' ? 'FRONT' : 'REAR')].forEach((c, i) => k.text(f, c, u, 116 + i * 9.2, 6.4, d + 0.1, { weight: 500, color: k.shade(0.25, m.inner) }));
    }
    // The front bracket for fans or a radiator, held by a tab in each corner and two in the middle, with slots for both sizes.
    const f0 = -F0 + 1;
    const rim: Hole = { r: [38, 75, 174, 356], rad: 4 };
    k.plate('front', [29.7, 67, 182.7, 363.5], f0 - 1.4, f0, m.inner, [rim], 3);
    for (const v of [[72, 112], [197, 235], [319, 360]] as Pt[])
      for (const left of [true, false]) {
        const [a, b] = left ? [37, 60.5] : [151.5, 175];
        k.plate('front', [a, v[0], b, v[1]], f0 - 2.6, f0 - 1.2, m.inner, [], 4);
        screw(k, 'front', left ? 45 : 167, v[0] + 5, f0 - 1.2);
      }
    // A 3.5 inch drive's tray hangs behind it, out when fans or a radiator go there.
    if (!o.fans('front') && o.rad !== 'front') {
      k.plate('front', [38, 99, 173, 214], f0 - 31, f0 - 29.6, m.inner, [44.6, 121].flatMap((u) => [136, 197].map((v): Hole => ({ c: [u, v], rad: 1.6 }))));
      for (const v of [99, 212.6]) k.box('front', [38, v, 173, v + 1.4], f0 - 31, f0 - 1.4, m.inner);
    }
    // The power supply's bracket on the left, with the cover beside it for its lead, and the lead.
    const [p0, p1] = [WALL + 2, 135];
    for (const v of [78, 193]) k.plate('side', [p0, v, p1, v + 9], -20, -18.6, m.inner, [82, 106, 126].map((x): Hole => ({ r: [x - 3.5, v + 2, x + 3.5, v + 7], rad: 2.5 })), 1);
    k.plate('side', [p1 - 4, 74, 190, 204], -20, -18.6, m.inner, [{ r: [154, 192, 173, 194], rad: 1 }, { r: [154, 197, 173, 199], rad: 1 }]);
    fractalMark(k, 'side', 151, 115, 52, -18.5, k.shade(0.18, m.inner));
    // The 2.5 inch drive's plate on the right.
    k.plate('far', [22.5, 71, 153, 169], -F0 - 3, -F0 - 1.6, m.inner, [33, 96].flatMap((u) => [81, 159].map((v): Hole => ({ c: [u, v], rad: 2 }))), 2);
    k.plate('far', [42, 82, 88, 159], -F0 - 1.6, -F0 - 0.9, m.inner, [], 5);
    fractalMark(k, 'far', 53, 95, 47, -F0 - 0.8, k.shade(0.18, m.inner));
    for (const u of [33, 96]) for (const v of [81, 159]) k.ring('far', u, v, 6.4, 1.2, -F0 - 1.2, m.inner);
    // The box round the motherboard's ports at the bottom, its front sloping, and the back's lower panel.
    const y = H - PORTS;
    for (const f of ['side', 'far'] as const) {
      const at = (x: number) => (f === 'side' ? x : S - x);
      k.plate(f, ([[F0 + 13, y], [116, y], [126, y + 11], [126, FB - 8], [F0 + 13, FB - 8]] as Pt[]).map(([x, v]): Pt => [at(x), v]), -F0 - 2.8, -F0 - 1.4, m.inner);
    }
    k.plate('back', [F0 + 14, y + 1, F1 - 14, FB - 8], -F0 - 1.4, -F0, m.inner, [{ r: [45, y + 1, 69, y + 21], rad: 4 }]);
    // The lead from its own power socket, up the left side to the power supply.
    const lead = new THREE.CatmullRomCurve3([[118, 34, 20], [150, 36, 16], [188, 60, 15], [190, 140, 15], [189, 250, 15], [184, 330, 14], [160, 362, 14], [128, 366, 13], [104, 340, 13], [92, 300, 13], [89, 268, 15]].map(([x, up, w]) => new THREE.Vector3(x! - S / 2, up! - H / 2, S / 2 - w!)));
    k.put(new THREE.Matrix4(), new THREE.TubeGeometry(lead, 70, 3.2, 10), m.rubber);
  },
};
