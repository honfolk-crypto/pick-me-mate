/**
 * What shows through a power supply's grilles: the board on the side away from the fan, with the mains filter's coils and
 * capacitors just behind the AC end, then heatsinks, the big capacitor and the transformer under the fan. A typical layout,
 * read from photos of open units (docs/PSU_LOOKS.md), not any one unit's: only its size follows the unit.
 */
import * as THREE from 'three';
import type { Rect } from './caseKit';
import type { PsuKit } from './psuKit';

/** `avoid` is the AC socket and switch, in the AC end's picture with the fan at the top: nothing tall stands behind them. */
export function psuInside(k: PsuKit, avoid: Rect[]) {
  const { len, h, w } = k;
  const f = k.F.ac('fan-up');
  // Out of the light: everything in here is painted darker than it is, and mirrors little of the room.
  const dim = (c: string, metalness = 0) => k.paint(c, { roughness: 0.85, metalness, envMapIntensity: 0.3 });
  const board = dim('#0e1812');
  const copper = dim('#6e3819', 0.25);
  const yellow = dim('#78601d');
  const blue = dim('#183d66');
  const black = dim('#101113');
  const silver = dim('#44474c', 0.3);
  const tape = dim('#5f532b');

  // The board lies `floor` mm from the fan side; parts stand on it towards the fan, which takes up the first 29 mm.
  const floor = h - 6;
  const tall = floor - 31;
  const deep = len - 12;
  k.box(f, [3, floor, w - 3, floor + 1.4], -deep, -3, board);
  const free = (a: number, b: number, top: number) => !avoid.some(([x0, , x1, y1]) => b > x0 - 1 && a < x1 + 1 && top < y1 + 1);

  /** A block standing on the board: across from a to b, `t` mm tall, from depth d0 back to d1. */
  const block = (a: number, b: number, t: number, d0: number, d1: number, m: THREE.Material) => k.box(f, [a, floor - t, b, floor], -d1, -d0, m);
  /** A wound coil standing on its edge, facing the AC end. */
  const coil = (u: number, r: number, d: number) => {
    const g = new THREE.TorusGeometry(r * 0.68, r * 0.32, 8, 20);
    g.translate(u, -(floor - r), -d);
    k.put(f, g, copper);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const ring = new THREE.TorusGeometry(r * 0.33, 0.42, 4, 10);
      ring.rotateY(Math.PI / 2);
      ring.translate(r * 0.68, 0, 0);
      ring.rotateZ(a + Math.PI / 36);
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
  if (free(16 * s, 36 * s, floor - 28 * t)) coil(26 * s, 14 * t, 24);
  pill(41 * s, 16, 6 * t);
  block(48 * s, 56 * s, 14 * t, 13, 24, yellow);
  coil(65 * s, 10.5 * t, 20);
  block(74 * s, 86 * s, 18 * t, 15, 28, yellow);
  pill(90 * s, 17, 4.5 * t);
  if (free(94 * s, 106 * s, floor - 20 * t)) coil(100 * s, 10 * t, 21);
  block(112 * s, 118 * s, 10 * t, 15, 24, yellow);
  pill(130 * s, 17, 5 * t);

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
