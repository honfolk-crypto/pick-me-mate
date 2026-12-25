/**
 * What shows through a power supply's grilles: the board on the side away from the fan, with the mains filter's coils and
 * capacitors just behind the AC end, then heatsinks, the big capacitor and the transformer under the fan. A typical layout,
 * read from photos of open units (docs/PSU_LOOKS.md), not any one unit's: only its size follows the unit.
 */
import * as THREE from 'three';
import type { Rect } from './caseKit';
import type { PsuKit } from './psuKit';

/** Behind the AC end, from its left: wound coils seen face on or by their rim, blue discs, yellow capacitors and fins. */
const FILTERS: ['coil' | 'rim' | 'pill' | 'box' | 'fin', across: number, size: number, deep: number][][] = [
  [['rim', 20, 13, 24], ['pill', 36, 6, 16], ['box', 50, 10, 18], ['coil', 67, 10, 22], ['box', 84, 12, 20], ['pill', 98, 4.5, 16], ['rim', 110, 9, 22], ['pill', 130, 5, 17]],
  [['fin', 14, 4, 26], ['rim', 30, 14, 26], ['pill', 46, 4.5, 15], ['pill', 57, 4.5, 15], ['rim', 72, 11, 22], ['box', 88, 11, 18], ['box', 104, 8, 18], ['coil', 128, 9, 22]],
  [['pill', 16, 5, 15], ['box', 30, 12, 18], ['fin', 44, 5, 30], ['coil', 62, 13, 25], ['box', 82, 8, 17], ['rim', 96, 10, 22], ['pill', 112, 5, 16], ['box', 130, 11, 19]],
  [['box', 18, 9, 18], ['rim', 34, 12, 24], ['rim', 48, 12, 24], ['fin', 60, 4, 30], ['box', 74, 13, 20], ['pill', 90, 5, 16], ['pill', 104, 5, 16], ['rim', 124, 9, 22]],
];

/** `avoid` is the AC socket and switch, in the AC end's picture with the fan at the top: nothing tall stands behind them. */
export function psuInside(k: PsuKit, avoid: Rect[]) {
  const { len, h, w } = k;
  const f = k.F.ac('fan-up');
  // Out of the light: everything in here is painted darker than it is, and mirrors little of the room.
  const dim = (c: string, metalness = 0) => k.paint(c, { roughness: 0.85, metalness, envMapIntensity: 0.3 });
  const board = dim('#0e1812');
  const copper = dim('#4e2712', 0.25);
  const yellow = dim('#4d3e14');
  const blue = dim('#10273f');
  const black = dim('#101113');
  const silver = dim('#2c2e32', 0.2);
  const tape = dim('#3f371d');

  // The board lies `floor` mm from the fan side; parts stand on it towards the fan, which takes up the first 29 mm.
  const floor = h - 6;
  const tall = floor - 31;
  const deep = len - 12;
  k.box(f, [3, floor, w - 3, floor + 1.4], -deep, -3, board);
  // The casing's own walls, seen from inside through the end holes, stay in the dark too.
  const c = k.cut;
  k.box(f, [1.2, 2 + c, 2.2, h - 1.2 - c], -deep, -1.2, k.p.dark);
  k.box(f, [w - 2.2, 2 + c, w - 1.2, h - 1.2 - c], -deep, -1.2, k.p.dark);
  k.box(f, [2.2 + c, floor + 1.6, w - 2.2 - c, h - 1.2], -deep, -1.2, k.p.dark);
  const free = (a: number, b: number, top: number) => !avoid.some(([x0, , x1, y1]) => b > x0 - 1 && a < x1 + 1 && top < y1 + 1);

  /** A block standing on the board: across from a to b, `t` mm tall, from depth d0 back to d1. */
  const block = (a: number, b: number, t: number, d0: number, d1: number, m: THREE.Material) => k.box(f, [a, floor - t, b, floor], -d1, -d0, m);
  /** A wound coil standing on its edge, facing the AC end or, `side` on, showing it only its rim. */
  const coil = (u: number, r: number, d: number, side = false) => {
    const g = new THREE.TorusGeometry(r * 0.68, r * 0.32, 8, 20);
    if (side) g.rotateY(Math.PI / 2);
    g.translate(u, -(floor - r), -d);
    k.put(f, g, copper);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const ring = new THREE.TorusGeometry(r * 0.33, 0.42, 4, 10);
      ring.rotateY(Math.PI / 2);
      ring.translate(r * 0.68, 0, 0);
      ring.rotateZ(a + Math.PI / 36);
      if (side) ring.rotateY(Math.PI / 2);
      ring.translate(u, -(floor - r), -d);
      // The gaps between the turns.
      k.put(f, ring, i % 2 ? black : copper);
    }
  };
  /** An upright can (its axis towards the fan) with a bare metal top. */
  const can = (u: number, d: number, r: number, t: number, m: THREE.Material) => {
    const g = new THREE.CylinderGeometry(r, r, t, 18);
    g.translate(u, -(floor - t / 2), -d);
    k.put(f, g, m);
    const top = new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.4, 18);
    top.translate(u, -(floor - t), -d);
    k.put(f, top, silver);
  };
  const pill = (u: number, d: number, r: number) => {
    const g = new THREE.CylinderGeometry(r, r, 4, 18);
    g.rotateX(Math.PI / 2);
    g.translate(u, -(floor - r - 1.5), -d);
    k.put(f, g, blue);
  };

  // ----- the mains filter, behind the AC end -----
  const s = w / 150;
  const t = tall / 49;
  // Every line has its own order of parts; which one a unit gets is fixed by its name.
  const pick = [...k.key].reduce((q, ch) => (q * 31 + ch.charCodeAt(0)) % 997, 7) % FILTERS.length;
  for (const [kind, u, r, d] of FILTERS[pick]!) {
    if (kind === 'coil' || kind === 'rim') {
      const half = kind === 'coil' ? r * t : r * t * 0.34;
      if (free(u * s - half, u * s + half, floor - r * 2 * t)) coil(u * s, r * t, d, kind === 'rim');
    } else if (kind === 'pill') pill(u * s, d, r * t);
    else block((u - r / 2) * s, (u + r / 2) * s, (kind === 'box' ? r * 1.5 : 26) * t, d - 4, d + 5, kind === 'box' ? yellow : silver);
  }

  // ----- under the fan -----
  const mid = deep / 2 + 6;
  const fins = (a: number, b: number, d0: number, d1: number) => {
    block(a, a + 3, tall * 0.94, d0, d1, silver);
    for (let d = d0 + 1; d < d1 - 1; d += 4.5) block(a + 3, b, tall * 0.9, d, d + 1.2, silver);
  };
  fins(12 * s, 24 * s, 46, deep - 22);
  fins(98 * s, 110 * s, 46, deep - 26);
  can(130 * s, 48, 13 * s, tall * 0.84, black);
  can(130 * s, 48 + 28 * s, 13 * s, tall * 0.84, black);
  block(44 * s, 80 * s, tall * 0.8, mid - 4, mid + 26, black);
  block(47 * s, 77 * s, tall * 0.8 + 1.5, mid, mid + 22, tape);
  block(36 * s, 86 * s, tall * 0.5, 36, 42, black);
  // The upright board that carries the sockets, with its small capacitors.
  block(5, w - 5, tall * 0.98, deep - 2.4, deep - 0.8, board);
  for (let i = 0; i < 9; i++) can((20 + i * 13) * s, deep - 10 - (i % 2) * 7, 4, tall * 0.42, i % 3 ? black : blue);
}
