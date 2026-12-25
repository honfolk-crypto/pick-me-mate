/**
 * Upright graphics card brackets, sold separately (packages/shared/src/gpuKits.ts), drawn from the makers' pictures.
 * The 89 mm slot and the 20.32 mm between card slots set the scale; sources and guesses in docs/GPU_KITS.md.
 *
 * In the card's own frame (gpuStyles.ts), in mm: x along the card from its bracket, y up from the slot contacts, z from
 * the backplate to the fans. The case's card slots are at negative x, the motherboard at negative z.
 */
import * as THREE from 'three';
import { KIT_BACK_MM, type GpuKit } from '@pcbuilder/shared';
import { cubes, Pile } from './gpuStyles';
import { plate, solid, type Pt } from './gpuShapes';
import type { Reg } from './riser';

export interface KitInput {
  kit: GpuKit;
  /** The card's length and thickness, and how tall it is. */
  len: number;
  th: number;
  h: number;
  /** Where the board's front middle screw hole is from the card's corner [x, y], when a board with one is in. */
  hole: [number, number] | null;
  /** The light strips' material (its rainbow drifts with the card's). */
  light: () => THREE.MeshStandardMaterial;
}

type Box = [number, number, number, number, number, number];
const R = (n: number) => ({ round: n });
const C = (n: number) => ({ cut: n });
const rect = (x0: number, x1: number, y0: number, y1: number, r = 0.8): Pt[] => plate(x0, x1, y0, y1, [R(r), R(r), R(r), R(r)]);
/** Sheet metal drawn from the glass (x, y), between two depths. */
const faceZ = (p: Pt[], z0: number, z1: number, holes: Pt[][] = []) => solid({ outer: p, holes: [] }, z0, z1, { slots: holes, bevel: 0.2 });
/** The same drawn from the front (z, y), between two places along the card. */
const faceX = (p: Pt[], x0: number, x1: number, holes: Pt[][] = []) => {
  const turn = (q: Pt[]): Pt[] => q.map(([z, y]): Pt => [y, z]);
  return solid({ outer: turn(p), holes: [] }, 0, x1 - x0, { slots: holes.map(turn), bevel: 0.2 })
    .applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)))
    .translate(x0, 0, 0);
};
/** The same drawn from above (x, z), between two heights. */
const faceY = (p: Pt[], y0: number, y1: number, holes: Pt[][] = []) => solid({ outer: p, holes: [] }, 0, y1 - y0, { slots: holes, bevel: 0.2 }).rotateX(Math.PI / 2).translate(0, y1, 0);
const disc = (r: number, h: number, axis: 'x' | 'y' | 'z') => {
  const g = new THREE.CylinderGeometry(r, r, h, 20);
  return axis === 'x' ? g.rotateZ(Math.PI / 2) : axis === 'z' ? g.rotateX(Math.PI / 2) : g;
};

/** Edge of the plate at the back: hooks into `n` card slots, the lowest level with the card's foot, on a plate up to z1. */
function hooks(n: number, y0: number, z1: number, wide = 10): Pt[] {
  const tip = -KIT_BACK_MM - 1;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * 20.32;
    out.push([tip + 13, y - wide / 2], [tip + 3, y - wide / 2], [tip, y - wide / 2 + 3], [tip, y + wide / 2 - 3], [tip + 3, y + wide / 2], [tip + 13, y + wide / 2]);
  }
  const [lo, hi] = [y0 - 10, y0 + (n - 1) * 20.32 + 10];
  return [[z1, lo], [tip + 13, lo], ...out, [tip + 13, hi], [z1, hi]];
}

export function buildGpuKit(o: KitInput, reg: Reg): THREE.Group {
  const g = new THREE.Group();
  const pile = new Pile();
  const white = o.kit.colour === 'White';
  const steel = reg.mat({ color: white ? '#e9eaec' : '#1d1e22', metalness: white ? 0.1 : 0.35, roughness: white ? 0.5 : 0.52 });
  const metal = reg.mat({ color: '#a9aeb6', metalness: 0.85, roughness: 0.3 });
  const dark = reg.mat({ color: '#101114', roughness: 0.6 });
  ({ phanteks, 'lian-li': lianLi, 'cooler-master': coolerMaster, nzxt })[o.kit.model]({ ...o, pile, steel, metal, dark, reg, g, white });
  pile.into(g, reg);
  return g;
}

interface Pen extends KitInput {
  pile: Pile;
  steel: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  reg: Reg;
  g: THREE.Group;
  white: boolean;
}

/** Where the plate at the back of the case sits: the bracket's own reach behind the card. */
const backX = (o: Pen) => -o.kit.shift - 4;

/** Phanteks Premium Vertical GPU Bracket Gen5: slotted wall, floor, and a slanted light bar along the card's lower edge. */
function phanteks(o: Pen) {
  const { pile, steel, metal, dark } = o;
  const bx = backX(o);
  const END = 285;
  // At the back: six hooks on a plate with the slanted opening for the ports, and arcs its angle is set along.
  const rim: Pt[] = [[36, -3], [-65, -3], ...hooks(6, 25.5, 0).slice(1, -1), [-65, 130], [-59, 122], [-57, 132], [36, 132]];
  const arc = (cz: number, cy: number, r: number, a0: number, a1: number): Pt[] => {
    const at = (rr: number, a: number): Pt => [cz + rr * Math.cos(a), cy + rr * Math.sin(a)];
    const n = 8;
    return [...Array.from({ length: n + 1 }, (_, i) => at(r + 2.2, a0 + ((a1 - a0) * i) / n)), ...Array.from({ length: n + 1 }, (_, i) => at(r - 2.2, a1 + ((a0 - a1) * i) / n))];
  };
  const ports: Pt[] = [[33, 110], [3, 110], [-19, 93], [-22, 87], [0, 51], [0, 14], [4, 10], [32, 10], [36, 14], [36, 106]].map(([z, y]): Pt => [z! - 2.5, y!]);
  pile.add(steel, faceX(rim, bx, bx + 1.4, [ports, arc(-12, 72, 50, 0.95, 1.42), arc(-12, 72, 44, -2.5, -2.05), arc(-12, 72, 53, -1.2, -0.72)]));
  for (const [z, y, r] of [[19, 120, 4.6], [-37, 32, 4.6], [-41, 98, 2.8], [-41, 16, 2.8], [26, 5, 2.8]] as const) pile.add(y > 110 || r < 3 ? metal : dark, disc(r, 2, 'x').translate(bx - 0.9, y, z));
  // The frame round the card's own bracket, its slotted covers beside it, and three thumb screws on the glass side.
  pile.add(steel, cubes([[bx + 1.4, -1, 118, 120, -4, 60], [bx + 1.4, -1, -8.4, -7, -4, 60]] as Box[]));
  pile.add(steel, faceZ(rect(bx + 1.4, 1, -8, 120), 60, 61.5));
  const covers: Pt[][] = [];
  for (let c = 0; c < 2; c++) for (let i = 0; i < 8; i++) covers.push(rect(42 + c * 7, 47.4 + c * 7, 14 + i * 12 - c * 4, 23.5 + i * 12 - c * 4, 1));
  if (o.th < 52) pile.add(steel, faceX(rect(39.5, 57, 6, 116), -3.4, -2.2, covers));
  for (const y of [18, 57, 112]) pile.add(metal, disc(4.4, 8, 'z').translate(bx + 10, y, 65.6), disc(1.8, 4, 'z').translate(bx + 10, y, 60));
  // The wall behind the card: three rows of openings, laid like bricks.
  const bricks: Pt[][] = [];
  for (let row = 0; row < 3; row++)
    for (let x = 8 + (row % 2) * 8; x + 13 < 250; x += 16.5) {
      if (x + 14 > 178 && x < 193) continue;
      bricks.push(rect(x, x + 13.5, 38 + row * 7.6, 42.6 + row * 7.6, 0.6));
    }
  for (const y of [8, 21, 34]) bricks.push(rect(263, 272, y, y + 6, 0.6));
  pile.add(steel, faceZ(plate(1, END, -7, 80, [0, C(2), C(2), 0]), -3.6, -2.2, [...bricks, rect(36, 154, -5, 12, 2)]));
  for (const [x, y] of [[186, 74], [186, 58], [186, 30], [258, 74], [258, 58], [258, 30], [210, 30], [232, 30]] as const) pile.add(dark, disc(2.4, 1.2, 'z').translate(x, y, -4));
  // The floor, and the bar of light: low by the ports, then stepping up beside the card's slot.
  const front = Math.max(46, Math.min(o.th, 62));
  const top = 7.4;
  pile.add(steel, faceY(rect(1, END, -3.6, front - 10, 0.6), -8.4, -7));
  const bar: Pt[] = [[1, -9], [END, -9], [END, top - 3], [END - 2, top], [47, top], [34, 1.5], [1, 1.5]];
  // Its face leans back towards the top.
  pile.add(steel, solid({ outer: bar, holes: [] }, front - 12, front, { bevel: 1.2 }));
  const line: Pt[] = [[2, -4], [35, -4], [48, 1.6], [END - 4, 1.6], [END - 4, 3.6], [47.4, 3.6], [34.4, -2], [2, -2]];
  pile.add(o.light(), faceZ(line, front - 0.4, front + 0.5));
  pile.add(dark, disc(2.6, 1, 'z').translate(END - 9, -4, front));
  // The arm over the card's top edge, in the far or near of its two places.
  const ax = Math.min(o.len - 24, 262);
  const ay = o.h + 2.2;
  pile.add(steel, faceZ(plate(ax - 7, ax + 7, 22, ay + 1.4, [R(5), R(5), 0, 0]), -5.2, -3.8, [rect(ax - 2, ax + 2, 32, 78, 1.8)]));
  pile.add(steel, faceY([[ax - 7, -5.2], [ax + 7, -5.2], [ax + 20, 12], [ax + 20, 30], [ax - 20, 30], [ax - 20, 12]], ay, ay + 1.4));
  pile.add(dark, disc(5, 6, 'z').translate(ax, 28, -8));
}

/** Lian Li VG4v4: a plate with a dial for its tilt, two rails under the card, the front one lit. */
function lianLi(o: Pen) {
  const { pile, steel, metal, dark } = o;
  const bx = backX(o);
  const END = 234.9 + bx;
  // At the back: six hooks on a plate with a raised panel, then the box that carries the card.
  pile.add(steel, faceX(hooks(6, 7, -33), bx, bx + 1.4));
  pile.add(steel, faceX(rect(-59, -39, 14, 104, 7), bx - 0.8, bx + 0.2));
  const ports: Pt[] = [[3, 9], [36, 9], [39, 12], [39, 108], [36, 111], [3, 111], [0, 108], [-15, 30], [-13, 26], [0, 26], [0, 12]];
  pile.add(steel, faceX(rect(-33, 68, -4, 115, 2), bx + 1.4, bx + 2.8, [ports]));
  pile.add(steel, faceX([[68, -2], [75, 2], [86, 20], [86, 112], [68, 112]], bx - 0.6, bx + 0.8, [rect(74, 80, 66, 104, 2.8)]));
  // The dial over it.
  const dial: Pt[] = [[-20, 114], [-14, 124], [-5, 133], [6, 139], [13, 140], [13, 114]];
  pile.add(steel, faceX(dial, bx + 3, bx + 4.4, [[[-11, 119], [-7, 125], [0, 130], [2, 126], [-3, 122], [-6, 118]]]));
  for (const [z, y] of [[-12, 97], [55, 92], [-12, 13], [55, 18], [-23, 32], [77, 84], [-3, 120]] as const) pile.add(dark, disc(4.6, 2, 'x').translate(bx - 0.4, y, z), disc(1.6, 2.4, 'x').translate(bx - 0.5, y, z));
  pile.add(steel, cubes([[bx + 2.8, -3, 113.6, 115, -33, 68], [bx + 2.8, -3, -4, -2.6, -33, 68], [bx + 2.8, -3, -4, 115, 66.6, 68]] as Box[]));
  if (o.th < 58) pile.add(steel, faceX(rect(Math.max(42, o.th + 1), 66, 2, 110, 1), -4.4, -3));
  // The sloping plate behind the card, cut away by the slot.
  pile.add(steel, faceZ([[-3, -7], [36, -7], [36, 2], [26, 32], [22, 34], [10, 34], [7, 30], [7, 8], [-3, 8]].concat([]) as Pt[], -3.4, -2));
  pile.add(steel, faceZ([[-3, 34], [22, 34], [27, 30], [38, 9.5], [140, 9.5], [152, 6], [68, 50], [62, 52], [-3, 53]], -3.4, -2));
  // The rail under the slot and the lit one along the front, closing in on it towards the far end.
  const f0 = Math.max(48, Math.min(o.th + 1, 62));
  const f1 = f0 - 12;
  pile.add(steel, faceY(rect(-3, END, -3.4, 15, 1), -8.2, -6.8, [rect(6, 24, 8, 12, 1.6)]));
  pile.add(steel, faceY([[-3, f0 - 12], [END, f1 - 10], [END, f1], [-3, f0]], -8.2, -6.8));
  pile.add(steel, faceY([[-3, 12], [9, 12], [9, f0 - 8], [-3, f0 - 8]], -8.2, -6.8, [0, 1, 2].map((i) => rect(1, 4, 18 + i * 9, 24 + i * 9, 1))));
  pile.add(steel, faceY([[END - 10, 12], [END, 12], [END, f1 - 6], [END - 10, f1 - 6]], -8.2, -6.8));
  const lean = Math.atan2(f1 - f0, END + 3);
  const long = Math.hypot(END + 3, f1 - f0);
  const turn = (q: THREE.BufferGeometry) => q.rotateY(-lean).translate(-3, 0, f0);
  pile.add(steel, turn(cubes([[0, long, -8.8, 1, -4, 0]])));
  pile.add(o.light(), turn(cubes([[6, long - 4, -4.6, -2.2, -0.2, 0.5]])));
  // The block that holds the slot's end.
  pile.add(steel, cubes([[END - 9, END, -7, 7, -3.4, 10]]));
  pile.add(metal, disc(2, 5, 'x').translate(END + 2, 1, 3));
}

/** Cooler Master Vertical Graphics Card Holder Kit V3: a pressed wall with slanted openings, and a post with its name. */
function coolerMaster(o: Pen) {
  const { pile, steel, metal, dark, reg } = o;
  const bx = backX(o);
  // At the back: four hooks on a plate that slides in the frame.
  pile.add(steel, faceX(hooks(4, 27, -22, 12), bx, bx + 1.4));
  // The frame round the ports: roof, floor, and a post facing the glass.
  const front = KIT_FRONT - KIT_BACK_MM;
  pile.add(steel, cubes([[bx + 1.4, 2, 124, 125.4, -24, front], [bx + 1.4, 2, -8.6, -7.2, -6, front], [bx + 1.4, 2, -7.2, 124, -24, -22.6]] as Box[]));
  pile.add(steel, faceX(rect(-24, front, -8, 125, 1), -4.6, -3.2, [rect(1, front - 7, 6, 112, 2)]));
  pile.add(steel, faceZ(rect(bx + 1.4, 1, -14, 125.4, 1), front - 1.4, front));
  pile.add(metal, disc(5.4, 7, 'y').translate(bx + 14, 129.4, 30), disc(6.4, 1.2, 'y').translate(bx + 14, 126.2, 30));
  // The wall: its outline, the band of slanted openings, the gap for the slot.
  const wall: Pt[] = [[1, -7.4], [208, -7.4], [208, 34], [231, 42], [240, 88], [240, 94], [210, 105], [1, 105]];
  const cuts: Pt[][] = [plate(48, 190, -5, 13, [R(2), R(2), C(3), C(3)]), rect(219, 226, 60, 84, 1), [[216, 50], [221, 46.5], [229, 48], [232, 52], [227, 56], [219, 55]]];
  cuts.push(rect(32, 40, 52, 66, 3.6), rect(110, 119, 52, 66, 3.6));
  for (const x of [48, 62, 76, 90, 126, 142, 158]) cuts.push([[x, 50], [x + 8, 50], [x + 18, 68], [x + 10, 68]].map(([a, b]): Pt => [Math.min(a!, 196), b!]));
  cuts.push([[176, 68], [183, 68], [193, 50], [186, 50]]);
  pile.add(steel, faceZ(wall, -3.6, -2.2, cuts));
  // Pressed ribs round the panel.
  pile.add(steel, cubes([[12, 100, 76, 77.4, -4.4, -3.6], [110, 200, 76, 77.4, -4.4, -3.6], [16, 206, 36, 37.4, -4.4, -3.6], [16, 17.4, 36, 72, -4.4, -3.6], [204.6, 206, 36, 72, -4.4, -3.6]] as Box[]));
  // Two grey cams that steady the back of the card.
  const grey = reg.mat({ color: '#6c7079', roughness: 0.6 });
  for (const x of [82, 182]) pile.add(grey, disc(9, 3, 'z').translate(x, 88, -5.2), cubes([[x - 4, x + 4, 72, 84, -6.6, -3.8]]));
  for (const x of [82, 182]) pile.add(dark, disc(4, 1, 'z').translate(x, 88, -7));
  pile.add(steel, faceY(rect(1, 208, -3.6, 21, 1), -8.8, -7.4));
  const words = lettering('COOLER MASTER', reg, o.white ? '#8b8f96' : '#6f747c');
  const mesh = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(88, 11)), words);
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set((bx + 2.4) / 2, 58, front + 0.15);
  o.g.add(mesh);
}
/** The Cooler Master frame's published 148.1 mm, hooks to post, from the board's face. */
const KIT_FRONT = 147;

/** NZXT Vertical GPU Mounting Kit PCIe 5.0: a plain bent tray, a solid wall over the empty slots, and a strut to the board. */
function nzxt(o: Pen) {
  const { pile, steel, dark } = o;
  const bx = backX(o);
  const front = 56;
  // At the back: five hooks on a wall that hides the slots, with a raised panel.
  pile.add(steel, faceX(hooks(5, 25, -8, 11), bx, bx + 1.4));
  pile.add(steel, faceX(rect(-58, -26, 26, 100, 4), bx + 1.2, bx + 2.2));
  for (const y of [32, 92]) pile.add(dark, disc(3.4, 1.8, 'x').translate(bx - 0.6, y, -17));
  // The open frame round the ports.
  pile.add(steel, faceX(rect(-9, front, -8, 118, 1), -4.4, -3, [rect(-1.5, front - 9, 4, 113, 1.5)]));
  pile.add(steel, cubes([[bx + 1.4, -3, 116.6, 118, -9, front], [bx + 1.4, -3, -8, 118, -9, -7.6]] as Box[]));
  pile.add(steel, faceZ(plate(bx + 1.4, -3, -12, 120, [C(3), 0, 0, C(3)]), front - 1.4, front));
  pile.add(steel, cubes([[bx + 6, bx + 14, 22, 92, front, front + 2.4]] as Box[]));
  for (const y of [30, 84, -7]) pile.add(dark, disc(3.6, 1.6, 'z').translate(bx + 10, y, front + (y > 0 ? 3 : 0.6)));
  // The tray: a low wall that sweeps up at the ports, a floor, and a lip in front with a gap for the slot's clip.
  const sweep: Pt[] = Array.from({ length: 9 }, (_, i): Pt => [22 - 18 * Math.sin((i / 8) * (Math.PI / 2)), 60 - 18 * Math.cos((i / 8) * (Math.PI / 2))]);
  pile.add(steel, faceZ([[-3, -8], [222, -8], [226, -4], [226, 38], [222, 42], ...sweep, [4, 116], [-3, 116]], -3.6, -2.2, [rect(38, 152, -5, 13, 2)]));
  pile.add(steel, faceY(plate(-3, 226, -3.6, 24, [0, 0, C(10), 0]), -8.6, -7.2));
  pile.add(steel, faceZ([[12, -8.6], [214, -8.6], [214, 4], [211, 6], [150, 6], [150, 1], [147, -2], [134, -2], [131, 1], [131, 6], [15, 6], [12, 4]], 22.6, 24));
  letters(o, 'NZXT', 34, 28, 11);
  // Rubber behind the far end of the card, and the strut from there up to the board's screw hole.
  pile.add(steel, faceZ(rect(213, 222, -3, 38, 4), -2.2, -0.6));
  if (o.hole) {
    const [hx, hy] = o.hole;
    const from = new THREE.Vector3(Math.min(218, hx), 3, -8);
    const to = new THREE.Vector3(hx, hy, -KIT_BACK_MM + 25);
    const arm = cubes([[-6, 6, 0, from.distanceTo(to), -0.8, 0.8]]);
    arm.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())).translate(from.x, from.y, from.z);
    pile.add(steel, arm, disc(3, 24, 'z').translate(hx, hy, -KIT_BACK_MM + 13));
    pile.add(dark, disc(3.6, 1.6, 'z').translate(hx, hy, -KIT_BACK_MM + 26));
  }
}

/** A name pressed into the wall behind the card, which shows when no card is in. */
function letters(o: Pen, word: string, x: number, y: number, size: number) {
  const mesh = new THREE.Mesh(o.reg.geo(new THREE.PlaneGeometry(size * word.length, size)), lettering(word, o.reg, o.white ? '#c4c7cc' : '#3a3c42'));
  mesh.position.set(x, y, -2);
  o.g.add(mesh);
}

/** A name as flat lettering, sized to fill a plane of the same shape. */
function lettering(word: string, reg: Reg, colour: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = colour;
  g.font = '800 52px "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 256, 34, 500);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return reg.mat({ map: reg.tex(t), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 });
}
