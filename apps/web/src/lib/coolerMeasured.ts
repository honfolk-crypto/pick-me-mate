/**
 * Air coolers built from measurements of the makers' drawings and straight-on pictures (docs/COOLER_LOOKS.md): fin
 * stacks with their real count, steps and edges, heat pipes, base, covers, wire clips and what is printed on top. Which
 * catalogue coolers use which design is in coolerLookList.ts.
 *
 * Everything here is laid out as if the cooler stood on a table with its front fan towards you: x right across the
 * fan, y up from the board, z towards you, in mm. scene3d.ts turns that to the case (y towards the glass, z towards the
 * front of the case) and adds the fans at the places returned here.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { RAD, arcPts, block, dome, hueStrip, plate, shapeOf, withHole, type P } from './fanKit';
import type { FanLookId } from './fanLookList';
import type { CoolerFinish, CoolerLookId } from './coolerLookList';
import { arctic, beQuiet, both, coolerMaster, crossedScythes, deepcool, digits, dot, printTexture, thermalrightBlocks, word, type Draw } from './fanMarks';
import { merge } from './fanModel';
import type { Registry } from './fanStyles';

type V3 = [x: number, y: number, z: number];
type Mat = 'fin' | 'core' | 'fold' | 'plate' | 'pipe' | 'base' | 'cover' | 'cover2' | 'rim' | 'screw' | 'spring' | 'clip' | 'glass' | 'slate';

/** How the front and back edges of the fins are cut. */
type Edge = 'zig' | 'saw' | 'wave' | 'check' | 'flat' | 'flare';

interface Tower {
  /** Back and front of the fins. */
  z: [number, number];
  /** Lower fins cut back on the side away from the middle: below this height, by this much. */
  cut?: [below: number, by: number];
}
interface FanSpec {
  at: 'mid' | 'front' | 'back';
  size: number;
  /** Thickness. */
  d?: number;
  /** Height of its lower edge. */
  bot: number;
  look: FanLookId | 'noctua';
  /** Round-frame Noctua fan: its own width across the pads. */
  round?: 1;
  noClip?: 1;
}
interface Pipes {
  n: number;
  /** Two towers: distance between pipes where they pass through the fins. */
  sp?: number;
  /** Two towers: every other pipe stands this far to the other side of the tower's middle. */
  zig?: number;
  /** One tower: where each pipe comes up on one side, [x, z]. The other side mirrors it. */
  pins?: P[];
  /** The other side's, where it is not a mirror image. */
  pins2?: P[];
  /** Ends above the top fin: how high, and their shape. */
  tip?: number;
  cap?: 1;
  /** Those caps are dark. */
  dark?: 1;
  copper?: 1;
}
interface TowerSpec {
  kind: 'tower';
  /** Overall height the maker gives. */
  h: number;
  w: number;
  towers: Tower[];
  /** Heights of the lowest and highest fin, and how many there are. */
  fins: [bot: number, top: number, n: number];
  edge: Edge;
  /** Folded, closed columns on the sides, as shares of the tower's depth. */
  folds?: [number, number][];
  pipes: Pipes;
  base: { w: number; d: number; h: number; finned?: 1 };
  /** The heatsink sits this far to one side of the base (up in the case, away from the graphics card). */
  lean?: number;
  cover?: (c: Ctx) => void;
  /** The part of the cover round the front fan: its size, how much its corners are cut (across, up), and the opening's radius. */
  shroud?: { w: number; h: number; top: P; bottom: P; open: number };
  fans: FanSpec[];
  /** The metal is always this colour; the finish only colours the cover and fans. */
  metal?: CoolerFinish;
  /** Black mounting bar on a silver cooler. */
  darkArms?: 1;
}
interface FlatSpec {
  kind: 'flat';
  h: number;
  /** Block of upright fins: size across, depth, height range and how many. */
  w: number;
  z: [number, number];
  y: [number, number];
  n: number;
  pipes: number;
  /** 'side': fins stacked across the cooler (NH-L9). 'deep': stacked front to back and held up by the pipes (NH-L12S). */
  stack: 'side' | 'deep';
  fan: { size: number; d: number; under?: 1 };
}
/** Thermalright's AXP coolers: one fan blowing down through a low block of fins. */
interface LowSpec {
  kind: 'low';
  h: number;
  /**
   * 'wing': a block hugging the socket, narrower towards the base, its pipes looping round both ends (AXP90).
   * 'arch': a block held up on pipes that all rise in one bend in front of the base (AXP120).
   */
  shape: 'wing' | 'arch';
  /** How far below the top of the fins their outer edges, and the narrow middle, reach. */
  drop: [edge: number, mid: number];
  fan: { size: number; look: Partial<Record<CoolerFinish, FanLookId>> };
  arch?: {
    /** Half its width, and its back and front. */
    x: number;
    z: [number, number];
    /** The part below `drop[0]`: half its width, and its back. */
    low: [x: number, back: number];
    /** Middle of the fan. */
    fan: number;
    base: [w: number, d: number, h: number];
    /** How far in front of the socket the middle of the bends is. */
    bend: number;
    /** Thickness of the end plate, and whether it carries a rubber cap over each pipe. */
    end: number;
    caps?: 1;
    /** Folded seams running over the top. */
    seams?: number[];
    /** Where each pipe enters the fins: across, how far below their top, and whether that is in the lower part. */
    pipes: [x: number, down: number, low: 0 | 1][];
  };
}
/** be quiet!'s top-down coolers: a wide block of upright fins on pipes that rise in one bend behind the base. */
interface TopSpec {
  kind: 'top';
  h: number;
  /** The block: size across, back and front, height range and how many fins. */
  w: number;
  z: [number, number];
  y: [number, number];
  n: number;
  /** A smaller block over the base: half its width at the bottom and top. */
  low?: { half: [bottom: number, top: number]; z: [number, number]; y: [number, number]; n: number };
  base: TowerSpec['base'];
  /** Where each pipe enters the block, [across, height], and how far behind the socket the bends reach. */
  pipes: P[];
  bend: number;
  /** The other end of each pipe turns back into the lower block at this height, this far in front of the socket. */
  loop?: [height: number, z: number];
  /** The plate on the front end: its thickness, and the pipe caps on it. */
  end: { t: number; caps?: number; painted?: 1 };
  fans: { size: number; d: number; top: number; z: number; look: FanLookId; screwed?: 1 }[];
}
/** Noctua's fanless NH-P1: thick plates standing far apart, with windows cut in them. */
interface PlatesSpec {
  kind: 'plates';
  h: number;
  w: number;
  z: [number, number];
  /** Bottom of the plates. */
  bot: number;
  n: number;
  base: TowerSpec['base'];
  /** Where the pipes run through the plates, seen from the back of the case: [across, height]. */
  pipes: P[];
}
type Spec = TowerSpec | FlatSpec | LowSpec | TopSpec | PlatesSpec;

/** A fan for the scene to add: its middle in this frame and which way it blows. */
export interface CoolerFan {
  size: number;
  d: number;
  at: V3;
  down?: boolean;
  look: FanLookId | 'noctua';
  round?: boolean;
  /** Drawn this tall instead of its full size (it has slid up over tall memory). */
  tall?: number;
}
export interface CoolerRoom {
  /** The height the case leaves for the cooler. */
  h: number;
  /** Where the memory starts in front of the socket, and its top. */
  ram: { z: number; top: number } | null;
  /** The tallest memory the maker says the front fan clears, and the memory's height. */
  rc?: number;
  ramHt?: number;
  /** The highest a fan may reach. */
  roof: number;
  /** Room above the socket in the case (x here), up to the fans under the roof. */
  above?: number;
  /** Height of whatever stands on the board under this area. */
  floor: (x0: number, x1: number, z0: number, z1: number) => number;
}
export interface MeasuredCooler {
  meshes: THREE.Mesh[];
  fans: CoolerFan[];
  hueMaps: THREE.Texture[];
}

const COLOURS: Record<CoolerFinish, Record<'fin' | 'core' | 'fold' | 'pipe' | 'base', string>> = {
  silver: { fin: '#c6cad0', core: '#4c5057', fold: '#dadde1', pipe: '#c9cdd3', base: '#c3c7cd' },
  black: { fin: '#25272b', core: '#0c0d0f', fold: '#2f3136', pipe: '#24262a', base: '#1f2125' },
  white: { fin: '#eceef0', core: '#a9adb4', fold: '#f3f4f6', pipe: '#e6e8eb', base: '#dfe2e5' },
  copper: { fin: '#cf7d56', core: '#5a2a1a', fold: '#e0946d', pipe: '#d98a63', base: '#d48660' },
};

// ---------- shapes ----------

/** A flat piece lying level: its outline in x and z, from height y0 to y1. */
function level(pts: P[], y0: number, y1: number, bevel = 0): THREE.BufferGeometry {
  const g = plate(pts, 0, y1 - y0, bevel);
  g.rotateX(Math.PI / 2);
  g.translate(0, y1 - bevel, 0);
  return g;
}
const bar = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** A rectangle with cut corners. */
const rect = (x: number, z0: number, z1: number, c: number): P[] => [[-x + c, z0], [x - c, z0], [x, z0 + c], [x, z1 - c], [x - c, z1], [-x + c, z1], [-x, z1 - c], [-x, z0 + c]];
/** A rectangle with round corners. */
const soft = (x: number, z0: number, z1: number, r: number): P[] =>
  ([[x - r, z1 - r, 0], [-x + r, z1 - r, 90], [-x + r, z0 + r, 180], [x - r, z0 + r, 270]] as const).flatMap(([cx, cz, a]) => arcPts(r, a, a + 90, 6).map(([p, q]) => [cx + p, cz + q] as P));

/** A round bar through these points, its corners rounded to radius `bend`. */
function tube(pts: V3[], r: number, bend: number, sides = 10): THREE.BufferGeometry {
  const v = pts.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = v[0]!;
  let steps = 2;
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1]!;
    const b = v[i]!;
    const c = v[i + 1]!;
    const d = Math.min(bend, a.distanceTo(b) * 0.48, b.distanceTo(c) * 0.48);
    const p = b.clone().add(a.clone().sub(b).setLength(d));
    const q = b.clone().add(c.clone().sub(b).setLength(d));
    if (from.distanceTo(p) > 0.05) path.add(new THREE.LineCurve3(from, p));
    path.add(new THREE.QuadraticBezierCurve3(p, b, q));
    from = q;
    steps += bend > 4 ? 9 : 5;
  }
  path.add(new THREE.LineCurve3(from, v[v.length - 1]!));
  return new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, steps, r, sides);
}

/** How far the edge of a fin steps in at x. `odd` swaps the raised and sunken squares of DeepCool's chequerboard. */
function edgePts(edge: Edge, w: number, odd: boolean): P[] {
  const h = w / 2;
  const at = (n: number, f: (i: number) => number): P[] => Array.from({ length: n + 1 }, (_, i) => [-h + (w * i) / n, f(i)]);
  switch (edge) {
    case 'zig':
      return at(Math.round(w / 3.2), (i) => (i % 2 ? 1.5 : 0));
    case 'saw':
      return at(Math.round(w / 9) * 2, (i) => (i % 2 ? 2.4 : 0));
    case 'wave':
      return at(28, (i) => 0.9 + 0.9 * Math.cos((i / 28) * Math.PI * 14));
    case 'flare':
      return at(12, (i) => 4 * (1 - Math.abs(i / 6 - 1)));
    case 'check': {
      const out: P[] = [];
      for (let c = 0; c < 6; c++) {
        const d = (c % 2 === 0) === odd ? 2.2 : 0;
        out.push([-h + (w * c) / 6 + 0.1, d], [-h + (w * (c + 1)) / 6 - 0.1, d]);
      }
      return out;
    }
    default:
      return [[-h, 0], [h, 0]];
  }
}
/** The outline of one fin between z0 and z1, corners cut. */
function finOutline(edge: Edge, w: number, z0: number, z1: number, odd: boolean): P[] {
  const h = w / 2;
  const c = 3;
  const e = edgePts(edge, w, odd).map(([x, d]) => [x, Math.max(d, Math.abs(x) - (h - c))] as P);
  // Flared fins are narrower in the middle of their depth.
  const waist: P[] = edge === 'flare' ? [[h - 4, z1 - 10], [h - 4, z0 + 10]] : [];
  return [...e.map(([x, d]) => [x, z1 - d] as P), ...waist, ...e.map(([x, d]) => [x, z0 + d] as P).reverse(), ...waist.map(([x, z]) => [-x, z] as P).reverse()];
}

/** One tower's pipes on one side, alternating between an outer and an inner row. */
const pins = (n: number, outer: number, inner: number, dz: number): P[] => Array.from({ length: n }, (_, i) => [i % 2 ? inner : outer, (i - (n - 1) / 2) * dz]);

/** Collects the pieces: one mesh per material in each part of the cooler. */
class Kit {
  readonly parts = new Map<string, Map<Mat, THREE.BufferGeometry[]>>();
  readonly lights: THREE.BufferGeometry[] = [];
  readonly prints: { g: THREE.BufferGeometry; map: THREE.Texture; lit: boolean }[] = [];
  put(part: string, m: Mat, ...g: THREE.BufferGeometry[]) {
    let p = this.parts.get(part);
    if (!p) this.parts.set(part, (p = new Map()));
    p.set(m, [...(p.get(m) ?? []), ...g]);
  }
  print(key: string, w: number, d: number, draw: Draw, place: (g: THREE.BufferGeometry) => void, lit = false) {
    const map = printTexture(`cooler ${key}`, w, d, draw, 1024);
    if (!map) return;
    const g = new THREE.PlaneGeometry(w, d);
    place(g);
    this.prints.push({ g, map, lit });
  }
}

/** What a cover function works with. */
interface Ctx {
  k: Kit;
  w: number;
  /** Top of the fins, and of the whole cooler. */
  top: number;
  h: number;
  towers: Tower[];
  finish: CoolerFinish;
  white: boolean;
  lean: number;
  ram: CoolerRoom['ram'];
  /** Something drawn flat on top at height y: x right, y towards the front, in mm from the middle of the cover. */
  art: (key: string, w: number, d: number, y: number, z: number, draw: Draw, lit?: boolean) => void;
}

// ---------- prints ----------

const line = (g: CanvasRenderingContext2D, pts: P[], w: number, ink: string) => {
  g.strokeStyle = ink;
  g.lineWidth = w;
  g.lineJoin = 'miter';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const fill = (g: CanvasRenderingContext2D, pts: P[], ink: string) => {
  g.fillStyle = ink;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
const moved = (x: number, y: number, d: Draw, turn = 0): Draw => (g) => {
  g.save();
  g.translate(x, y);
  if (turn) g.rotate(turn * RAD);
  d(g);
  g.restore();
};
/** Thermalright's name, set wide as on the covers. */
const TR = (w: number, y: number, ink: string) => word('THERMALRIGHT', w, y, ink, '600', 0.82);
/** A groove pressed into a painted cover: a dark line with a light edge. */
const groove = (pts: P[], white: boolean, w = 0.7): Draw => (g) => {
  line(g, pts, w, white ? '#b4b8be' : '#0b0c0e');
  line(g, pts.map(([x, y]) => [x + 0.35, y + 0.45] as P), w * 0.45, white ? '#ffffff' : '#4a4d54');
};
/** Cooler Master's hexagon, w mm wide. */
const hexagon = (w: number, ink: string, t = 0.9): Draw => (g) => {
  const h = w * 0.76;
  const p: P[] = [[-w / 2, h * 0.28], [-w / 2, -h * 0.28], [0, -h / 2], [w / 2, -h * 0.28], [w / 2, h * 0.28], [0, h / 2]];
  line(g, [...p, p[0]!, p[1]!], t, ink);
};
/** Thermalright's temperature display with example readings, as in its own pictures. */
const readout = (white: boolean, rows: [label: string, big: string, unit: string, small: string, unit2: string, y: number, ink: string, ink2: string][]): Draw => (g) => {
  g.fillStyle = white ? '#fbfcfd' : '#0b0c10';
  g.fillRect(-60, -60, 120, 120);
  for (const [label, big, unit, small, unit2, y, ink, ink2] of rows) {
    if (label) moved(-20, y - 5, word(label, 10, 0, ink, '600'))(g);
    digits(big, -14 - (big.length - 2) * 11.5, y, 13, ink)(g);
    moved(11, y + 2, word(unit, unit.length * 2, 0, ink, '600'))(g);
    digits(small, 18, y + 3, 9.5, ink2)(g);
    moved(18 + small.length * 7 + 3, y + 11, word(unit2, 3, 0, ink2, '600'))(g);
  }
};

// ---------- covers ----------

const mid = (t: Tower) => (t.z[0] + t.z[1]) / 2;
const deep = (t: Tower) => t.z[1] - t.z[0];
/** Something on each tower's top. */
const eachTop = (f: (c: Ctx, t: Tower, i: number) => void) => (c: Ctx) => c.towers.forEach((t, i) => f(c, t, i));
/** Round screw heads at these places. */
const screws = (c: Ctx, part: string, pts: P[], y: number, r = 2.4, m: Mat = 'screw') => c.k.put(part, m, ...pts.map(([x, z]) => new THREE.CylinderGeometry(r * 0.8, r, 1, 14).translate(x, y + 0.5, z)));

/** A thin painted plate lying on the fins with notches along its long edges, the pipe ends standing through it. */
const notched = (slant: boolean, mark: (c: Ctx, t: Tower) => void) =>
  eachTop((c, t, i) => {
    const x = c.w / 2;
    const half = deep(t) / 2 + 0.6;
    const edge = (s: 1 | -1): P[] => {
      const out: P[] = [[-x, s * (half - 7)], [-x + 6, s * (half - 1)]];
      const from = slant ? [-x + 13, x * 0.36] : [-x + 20, -9, x - 38];
      for (const a of from)
        if (slant) for (let j = 0; j < 6; j++) out.push([a + j * 5, s * half], [a + j * 5 + 1.4, s * (half - 3.4)], [a + j * 5 + 2.8, s * (half - 3.4)], [a + j * 5 + 1.6, s * half]);
        else out.push([a, s * half], [a + 2, s * (half - 1.8)], [a + 16, s * (half - 1.8)], [a + 18, s * half]);
      out.push([x - 6, s * (half - 1)], [x, s * (half - 7)]);
      return out;
    };
    const pts = [...edge(1), ...edge(-1).reverse()].map(([a, b]) => [a, b + mid(t)] as P);
    c.k.put(`cover${i}`, 'cover', level(pts, c.top + 0.4, c.top + 1.9));
    mark(c, t);
  });
/** A cover plate `thick` mm thick with a screw near each corner and something drawn on it. */
const slab = (key: string, o: { over?: number; corner?: number; bevel?: number; screw?: Mat | null; inset?: P; draw: (white: boolean, d: number) => Draw }) =>
  eachTop((c, t, i) => {
    const x = c.w / 2 + (o.over ?? 0);
    const d = deep(t) + 1;
    c.k.put(`cover${i}`, 'cover', level(rect(x, mid(t) - d / 2, mid(t) + d / 2, o.corner ?? 3), c.top + 0.5, c.h, o.bevel ?? 0.6));
    if (o.screw !== null) {
      const [a, b] = o.inset ?? [6, 5.5];
      screws(c, `cover${i}`, [[x - a, mid(t) + d / 2 - b], [-x + a, mid(t) + d / 2 - b], [x - a, mid(t) - d / 2 + b], [-x + a, mid(t) - d / 2 + b]], c.h, 2.6, o.screw ?? 'screw');
    }
    c.art(`${key} ${c.white} ${Math.round(d)}`, x * 2 - 2, d - 2, c.h + 0.06, mid(t), o.draw(c.white, d));
  });

/** DeepCool's glossy top with a fine grid of dots, in a silver rim. */
const deepcoolTop = eachTop((c, t, i) => {
  const x = c.w / 2 + 0.6;
  const [z0, z1] = [t.z[0] - 0.4, t.z[1] + 0.4];
  c.k.put(`cover${i}`, 'rim', level(soft(x, z0, z1, 4), c.top + 0.5, c.h - 0.9, 0.3));
  c.k.put(`cover${i}`, 'cover', level(soft(x - 1.1, z0 + 1.1, z1 - 1.1, 3.4), c.h - 1.2, c.h, 0.4));
  const d = z1 - z0 - 5;
  c.art(`deepcool ${Math.round(d)} ${c.white}`, x * 2 - 5, d, c.h + 0.06, mid(t), (g) => {
    g.fillStyle = c.white ? '#c9ccd1' : '#34373d';
    for (let a = -x + 5; a < x - 4; a += 1.5) for (let b = -d / 2 + 1; b < d / 2 - 0.5; b += 1.5) g.fillRect(a, b, 0.62, 0.62);
    g.fillStyle = c.white ? '#eef0f2' : '#17181b';
    g.fillRect(-x + 4, d / 2 - 9, 9, 8);
    moved(-x + 8.5, d / 2 - 5, deepcool(6, '#1fb5b0'))(g);
  });
});
/**
 * DeepCool's Digital top: one sheet of gloss over the whole heatsink (both towers and the fan between them) with the
 * reading in it. Each side is a dark grille under a lit bracket: a line along the top edge, wider at both ends.
 */
const deepcoolScreen = (c: Ctx) => {
  const z0 = Math.min(...c.towers.map((t) => t.z[0])) - 0.4;
  const z1 = Math.max(...c.towers.map((t) => t.z[1])) + 0.4;
  const x = c.w / 2 + 0.6;
  const m = (z0 + z1) / 2;
  c.k.put('cover0', 'cover', level(soft(x - 0.7, z0 + 0.4, z1 - 0.4, 3), c.top + 0.5, c.h - 1.6, 0.3));
  c.k.put('cover0', 'glass', level(soft(x, z0, z1, 3), c.h - 1.8, c.h, 0.4));
  const low = c.top + 0.9;
  const high = c.h - 1.9;
  /** A lit piece of a side from z = a to b and y = p to q, its colour running along the side. */
  const lit = (s: number, a: number, b: number, p: number, q: number) => {
    const g = new THREE.PlaneGeometry(b - a, q - p);
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    const at = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, ((at.getX(i) + (a + b) / 2 - z0) / (z1 - z0)) * 0.9);
    g.rotateY(-Math.PI / 2);
    c.k.lights.push(g.translate(s * (x - 0.35), (p + q) / 2, (a + b) / 2));
  };
  for (const s of [1, -1]) {
    lit(s, z0 + 3, z1 - 3, high - 1.6, high);
    lit(s, z0 + 3, z0 + 6.4, low, high - 1.6);
    lit(s, z1 - 6.4, z1 - 3, low, high - 1.6);
    const [a, b] = [z0 + 7.4, z1 - 7.4];
    const n = Math.round((b - a) / 1.7);
    const holes = [0, 1, 2].flatMap((row) => Array.from({ length: n }, (_, i) => new THREE.PlaneGeometry(1, 1).rotateY((s * Math.PI) / 2).translate(s * (x - 0.6), low + 0.9 + row * 1.7, a + ((i + 0.5) * (b - a)) / n)));
    c.k.put('cover0', 'core', ...holes.filter((_, i) => low + 1.6 + Math.floor(i / n) * 1.7 < high - 1.8));
  }
  c.art(`deepcool digital ${c.white}`, 60, 60, c.h + 0.06, m, (g) => {
    const ink = c.white ? '#a9aeb5' : '#f2fbfb';
    moved(0, -15.5, word('TEMP.', 6.5, 0, ink, '700'))(g);
    g.fillStyle = '#25c9c4';
    for (let i = 0; i < 6; i++) g.fillRect(-7.6 + i * 2.6, -11.5, 2, 2.2);
    digits('58', -8.4, -5, 13, ink)(g);
    moved(10.5, -3.5, word('°C', 3, 0, ink, '600'))(g);
    moved(-22, 22, deepcool(7, '#1fb5b0'))(g);
  }, true);
};
/** be quiet!'s cover, bevelled along its long edges and reaching past the fins at the ends. */
const pureRock = eachTop((c, t, i) => {
  const x = c.w / 2;
  const [z0, z1] = [t.z[0] - 1, t.z[1] + 1];
  c.k.put(`cover${i}`, 'cover', level(rect(x, z0, z1, 2.4), c.top + 0.6, c.h - 1.4, 0), level(rect(x - 0.4, z0 + 2.4, z1 - 2.4, 2), c.h - 1.5, c.h, 0.9));
  c.art(`pure rock ${Math.round(deep(t))}`, x * 2 - 6, deep(t) - 6, c.h + 0.06, mid(t), both(beQuiet(24, '#07080a'), moved(0.25, 0.3, beQuiet(24, '#3a3d43')), beQuiet(24, '#07080a')));
});
/** The Dark Rock's one cover over both towers and the fan between them, with a plain strip down each side. */
const darkRock = (name: string, top: (c: Ctx, z0: number, z1: number) => void) => (c: Ctx) => {
  const z0 = Math.min(...c.towers.map((t) => t.z[0])) - 0.5;
  const z1 = Math.max(...c.towers.map((t) => t.z[1])) + 0.5;
  const x = c.w / 2;
  c.k.put('cover0', 'cover', level(soft(x, z0, z1, 13), c.top + 0.5, c.h, 0.8));
  if (c.towers.length > 1) {
    for (const s of [1, -1]) {
      const side = level([[s * (x - 1.4), -18], [s * x, -17.4], [s * x, 17.4], [s * (x - 1.4), 18]], 47, c.top + 1);
      c.k.put(`strip${s}`, 'cover', side);
      // The strip narrows to the base below the fins.
      c.k.put(`strip${s}`, 'cover', new THREE.BoxGeometry(1.4, 34, 30).rotateZ(-s * 44 * RAD).translate(s * (x - 12.5), 35.5, 0));
      const words = name.split('|');
      c.k.print(`strip ${name}`, 80, 30, both(moved(0, -5, word(words[0]!, words[0]!.length * 5.6, 0, '#5b5e66', '700')), moved(words[1]!.length > 5 ? 0 : 14, 5, word(words[1]!, words[1]!.length * 5, 0, '#565961', '400'))), (g) => {
        g.rotateZ(Math.PI / 2);
        g.rotateY((s * Math.PI) / 2);
        g.translate(s * (x + 0.08), 100, 0);
      });
    }
  }
  top(c, z0, z1);
};
/** Flat four-sided (or three-sided) faces between these points. */
const facets = (...faces: V3[][]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap(([a, b, c, d]) => [...a!, ...b!, ...c!, ...(d ? [...a!, ...c!, ...d] : [])]), 3));
  g.computeVertexNormals();
  return g;
};
/**
 * The Dark Rock 6's cover: bevelled round the edge, a sunken brushed channel with the name running in from the back,
 * and a panel on each side that wraps round the back corner. The front fan carries the front of it (fanMeasured.ts).
 */
const darkRock6 = (o: { z: P; plate: [half: number, end: number]; rim: [half: number, end: number]; panel: P[]; tab: P; name: [text: string, w: number, z: number, y: number][] }) => (c: Ctx) => {
  const X = 70;
  const [z0, z1] = o.z;
  const [h, e, dip] = [c.h, 6, 4];
  const [pw, pz] = o.plate;
  const [bw, bz] = o.rim;
  c.k.put('cover0', 'cover', level([[X - e, z0], [X, z0 + e], [X, z1], [-X, z1], [-X, z0 + e], [-X + e, z0]], c.top + 0.4, h - 5, 0));
  c.k.put('cover0', 'cover', facets(
    [[-bw, h, bz], [-bw, h, z1], [bw, h, z1], [bw, h, bz]],
    [[-bw, h, bz], [bw, h, bz], [pw, h - dip, pz], [-pw, h - dip, pz]],
    [[-pw, h - dip, z0 + 1], [-pw, h - dip, pz], [pw, h - dip, pz], [pw, h - dip, z0 + 1]],
    [[-bw, h - 5, z0], [-pw, h - dip, z0 + 1], [pw, h - dip, z0 + 1], [bw, h - 5, z0]],
    ...[1, -1].flatMap((s): V3[][] => [
      [[s * bw, h, z0 + e], [s * (X - e), h, z0 + e], [s * (X - e), h, z1], [s * bw, h, z1]],
      [[s * (X - e), h, z0 + e], [s * X, h - 5, z0 + e], [s * X, h - 5, z1], [s * (X - e), h, z1]],
      [[s * bw, h, z0 + e], [s * (X - e), h, z0 + e], [s * (X - e), h - 5, z0], [s * bw, h - 5, z0]],
      [[s * (X - e), h, z0 + e], [s * X, h - 5, z0 + e], [s * (X - e), h - 5, z0]],
      [[s * bw, h, z0 + e], [s * bw, h, bz], [s * pw, h - dip, pz], [s * pw, h - dip, z0 + 1]],
      [[s * bw, h, z0 + e], [s * pw, h - dip, z0 + 1], [s * bw, h - 5, z0]],
    ]),
  ));
  const long = pz - z0 - 1.6;
  c.art(`dark rock 6 ${Math.round(long)}`, pw * 2 - 0.4, long, h - dip + 0.06, (pz + z0 + 1) / 2, (g) => {
    fill(g, rect(pw, -long / 2, long / 2, 0), '#3b3d42');
    // Brushed front to back.
    for (let i = 0; i < 160; i++) line(g, [[-pw + ((i * 61) % 160) * (pw / 80), -long / 2], [-pw + ((i * 61) % 160) * (pw / 80), long / 2]], 0.12, i % 2 ? '#46494e' : '#313338');
    g.rotate(Math.PI / 2);
    beQuiet(o.name.length > 1 ? 40 : 27, '#f2f3f5')(g);
  });
  // The side panels stop short of memory that would reach them.
  const reach = Math.max(...o.panel.map((p) => p[0]));
  const low = c.ram && reach > c.ram.z ? c.ram.top + 2 : 0;
  const pts = o.panel.map(([z, y]) => [z, Math.max(y, low)] as P);
  const [t0, t1] = [Math.max(o.tab[0], low), o.tab[1]];
  const back = o.panel[0]![0];
  for (const s of [1, -1]) {
    c.k.put(`panel${s}`, 'cover', plate(pts, 0, 1.4, 0.2).rotateY(-Math.PI / 2).translate(s > 0 ? X : -X + 1.4, 0, 0));
    c.k.put(`panel${s}`, 'cover', facets([[s * X, t0, back], [s * X, t1, back], [s * (X - 5), t1, z0], [s * (X - 5), t0, z0]], [[s * (X - 5), t0, z0], [s * (X - 5), t1, z0], [s * (X - 8), t1, z0], [s * (X - 8), t0, z0]]));
    for (const [text, w, z, y] of o.name)
      c.k.print(`dark rock 6 ${text}`, w + 4, 12, text === 'DARK ROCK' ? both(moved(-w * 0.255, 0, word('DARK', w * 0.47, 0, '#0b0c0e', '700')), moved(w * 0.26, 0, word('ROCK', w * 0.46, 0, '#0b0c0e', '400'))) : word(text, w, 0, '#0b0c0e', '400'), (g) => {
        g.rotateY((s * Math.PI) / 2);
        g.translate(s * (X + 0.08), y, z);
      });
  }
  if (c.towers.length < 2) return;
  // Between the towers a strip closes the sides and narrows to the base.
  for (const s of [1, -1]) {
    // Just inside the panels, clear of the fan between the towers.
    const x = X - 1.6;
    c.k.put(`strip${s}`, 'cover', level([[s * (x - 1.4), -15], [s * x, -14.4], [s * x, 14.4], [s * (x - 1.4), 15]], 47, c.top));
    c.k.put(`strip${s}`, 'cover', new THREE.BoxGeometry(1.4, 34, 26).rotateZ(-s * 44 * RAD).translate(s * (x - 13.5), 35.5, 0));
  }
};
/** The front of a cover, round the fan in it. */
function shroud(o: NonNullable<TowerSpec['shroud']>, fan: CoolerFan): THREE.BufferGeometry[] {
  const { w, h, top, bottom } = o;
  const side = (i: number): P[] => [[w / 2 - bottom[0], -h / 2 + i], [w / 2 - i, -h / 2 + bottom[1]], [w / 2 - i, h / 2 - top[1]], [w / 2 - top[0], h / 2 - i]];
  const pts = (i: number): P[] => [...side(i), ...side(i).map(([x, y]) => [-x, y] as P).reverse()];
  const [b, f] = [-fan.d / 2, fan.d / 2];
  return [block(withHole(shapeOf(pts(0.4)), o.open), b, f - 5, 48, 0.6), dome(o.open, pts(0), f, 5)].map((g) => g.translate(...fan.at));
}
const eliteTop = (c: Ctx, z0: number, z1: number) => {
  const m = (z0 + z1) / 2;
  const w = 88;
  const d = 63;
  c.art('elite', c.w - 8, z1 - z0 - 8, c.h + 0.05, m, (g) => {
    g.fillStyle = '#34363b';
    for (let a = -62; a < 62; a += 2) for (let b = -56; b < 56; b += 2) if (Math.abs(a) > w / 2 + 4 || Math.abs(b) > d / 2 + 4) if (Math.hypot(Math.max(0, Math.abs(a) - 52), Math.max(0, Math.abs(b) - 46)) < 9) g.fillRect(a, b, 0.7, 0.7);
  });
  c.k.put('cover0', 'glass', level(soft(w / 2, m - d / 2, m + d / 2, 7), c.h - 0.4, c.h + 0.1));
  c.art('elite name', 40, 12, c.h + 0.18, m, beQuiet(26, '#f2f3f5'));
  const ring = soft(w / 2 + 0.9, -d / 2 - 0.9, d / 2 + 0.9, 7.6);
  const pos: number[] = [];
  const uv: number[] = [];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]!;
    const k = (r: P, out: number): P => [r[0] * (1 + out / 50), r[1] * (1 + out / 36)];
    const [a, b, e, f] = [k(p, -0.7), k(p, 0.7), k(q, 0.7), k(q, -0.7)];
    for (const [v, u] of [[a, i], [b, i], [e, i + 1], [a, i], [e, i + 1], [f, i + 1]] as const) {
      pos.push(v[0], c.h + 0.2, v[1] + m);
      uv.push(u / ring.length, 0);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  c.k.lights.push(g);
};
const mesh = (g: CanvasRenderingContext2D, pts: P[]) => {
  fill(g, pts, '#0c0d0f');
  g.save();
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.clip();
  g.fillStyle = '#3d4046';
  for (let a = -68; a < 68; a += 1.7) for (let b = -64; b < 64; b += 1.7) g.fillRect(a, b, 0.8, 0.8);
  g.restore();
};
const pro5Top = (c: Ctx, z0: number, z1: number) =>
  // A brushed bar shaped like a wide H runs across, fine mesh either side of it.
  c.art('pro5', c.w - 10, z1 - z0 - 8, c.h + 0.06, (z0 + z1) / 2, (g) => {
    for (const s of [1, -1]) mesh(g, [[-54, s * 50], [54, s * 50], [58, s * 46], [58, s * 32], [40, s * 32], [30, s * 17], [-30, s * 17], [-40, s * 32], [-58, s * 32], [-58, s * 46]]);
    beQuiet(30, '#b9bcc2')(g);
  });
const rock5Top = (c: Ctx, z0: number, z1: number) =>
  c.art('rock5', c.w - 10, z1 - z0 - 6, c.h + 0.06, (z0 + z1) / 2, (g) => {
    const arc = (s: number): P[] => Array.from({ length: 13 }, (_, i) => [-56 + (112 * i) / 12, s * (9 + 9 * ((i - 6) / 6) ** 2)]);
    for (const s of [1, -1]) mesh(g, [...arc(s), [56, s * 31], [-56, s * 31]]);
    beQuiet(26, '#8d9197')(g);
  });
/** Thermalright's big covers over both towers and the middle fan, with a display let into them. */
const screenCover = (o: { flush?: 1; slope?: 1; display: P; draw: (white: boolean) => Draw }) => (c: Ctx) => {
  const z0 = Math.min(...c.towers.map((t) => t.z[0]));
  const z1 = Math.max(...c.towers.map((t) => t.z[1]));
  const x = c.w / 2;
  const m = (z0 + z1) / 2;
  const [sw, sd] = o.display;
  const lift = o.flush ? 0.3 : 1.6;
  const y = c.h - lift;
  if (o.slope) c.k.put('cover0', 'cover', level(rect(x, z0, z1, 3), c.top + 0.5, y - 5, 0.4), level(rect(x - 6, z0 + 6, z1 - 6, 3), y - 5, y - 2, 1), level(rect(sw / 2 + 5, m - sd / 2 - 5, m + sd / 2 + 5, 3), y - 2.4, y, 0.8));
  else c.k.put('cover0', 'cover', level(rect(x, z0, z1, 11), c.top + 0.5, y, 1));
  c.k.put('cover0', 'glass', level(rect(sw / 2, m - sd / 2, m + sd / 2, 0.8), y - 0.5, c.h, 0.2));
  const ink = c.white ? '#17181b' : '#f2f3f5';
  c.art(`big cover ${!!o.slope} ${!!o.flush} ${c.white}`, x * 2 - 4, z1 - z0 - 4, y + 0.07, m, (g) => {
    if (!o.slope) {
      // A band across the cover holds the logo and the name; fine slanted ribs fill the four corners.
      for (const s of [1, -1])
        for (const q of [1, -1])
          for (let i = 0; i < 9; i++) groove([[s * (32 + i * 3), q * 53], [s * (42 + i * 3), q * 41]].map(([a, b]) => [Math.max(-60, Math.min(60, a!)), b!] as P), c.white, 0.5)(g);
      for (const s of [1, -1]) groove([[s * 28, -53], [s * 28, -43]], c.white)(g);
      for (const s of [1, -1]) groove([[s * 30, 43], [s * 30, 53]], c.white)(g);
    }
    const side = sw / 2;
    moved(0, 0, both(moved(0, -side - 6, thermalrightBlocks(8.5, ink)), TR(42, side + 6.5, ink)), 90)(g);
  });
  c.art(`readout ${sw} ${sd} ${c.white} ${!!o.slope}`, sw - 1, sd - 1, c.h + 0.06, m, moved(0, 0, o.draw(c.white), 90), true);
};
const PA_READOUT = (w: boolean) => readout(w, [
  ['CPU', '33', '°C', '3', '%', -22, w ? '#d0288f' : '#5b48e8', w ? '#d0288f' : '#8a3fd0'],
  ['GPU', '36', '°C', '9', '%', 12, w ? '#3a3fe0' : '#5b48e8', w ? '#b030c8' : '#c23a9a'],
]);
const PS_READOUT = (w: boolean) => readout(w, [
  ['CPU', '42', '°C', '26', 'W', -18, '#8a3fd8', '#5b58e8'],
  ['', '4600', 'M', '7', '%', 10, '#a23fd0', '#6a50e0'],
]);
const RP_READOUT = (w: boolean) => readout(w, [
  ['CPU', '34', '°C', '15', 'W', -20, '#e8a020', '#d83a2a'],
  ['', '2310', 'M', '21', '%', 10, '#c8b020', '#d83a2a'],
]);
const RK_READOUT = (w: boolean) => readout(w, [
  ['CPU', '26', '°C', '23', '%', -22, '#d8c020', '#4a3ff0'],
  ['GPU', '37', '°C', '22', '%', 12, '#c8c820', '#5a30f0'],
]);
/**
 * Phantom Spirit 140 Digital: one plate over both towers. Wood grain (plain on the white one) with the reading in it, a ribbed corner with the
 * logo behind a dashed light line, and a lit bracket along one side. Its words are read from that side.
 */
const woodCover = (c: Ctx) => {
  const [z0, z1] = [c.towers[1]!.z[0], c.towers[0]!.z[1]];
  const x = c.w / 2;
  const m = (z0 + z1) / 2;
  const d = z1 - z0;
  c.k.put('cover0', 'cover', level(rect(x, z0, z1, 1.5), c.h - 7, c.h, 0.5));
  c.towers.forEach((t, i) => c.k.put(`cover${i}`, 'cover', level(rect(x, t.z[0], t.z[1], 1.5), c.top + 0.5, c.h - 6.8, 0.2)));
  // The dashed line runs from (28, back) to (front, 91) across the plate, both measured from its far back corner.
  const [p, q] = [[x - 1, -d * 0.22], [-22, d / 2 - 1]] as P[];
  const on = (t: number, side = 0): P => [p![0] + (q![0] - p![0]) * t - side, p![1] + (q![1] - p![1]) * t - side];
  c.art(`wood cover ${c.white}`, x * 2 - 2, d - 2, c.h + 0.06, m, (g) => {
    const wood: P[] = [[-x + 34, -d / 2 + 3], [x - 3, -d / 2 + 3], on(0, 4), on(1, 4), [-x + 3, d / 2 - 3], [-x + 3, -d / 2 + 34]];
    fill(g, wood, c.white ? '#f1f2f4' : '#4a3b33');
    if (!c.white) {
      g.save();
      g.beginPath();
      for (const [a, b] of wood) g.lineTo(a, b);
      g.clip();
      for (let i = 0; i < 90; i++) {
        const at = -x + i * 1.6 + ((i * 37) % 11) * 0.09;
        line(g, [[at, -d / 2], [at + ((i * 13) % 7) * 0.3 - 1, 0], [at + ((i * 29) % 5) * 0.3 - 0.6, d / 2]], 0.3 + ((i * 7) % 5) * 0.12, 'rgba(18,12,9,.55)');
      }
      g.restore();
    }
    for (let at = -20; at < x - 1; at += 2.2) {
      const t = Math.max(0, Math.min(1, (at - p![0]) / (q![0] - p![0])));
      line(g, [[at, on(t)[1] + 5], [at, d / 2 - 1.5]], 0.8, c.white ? '#b4b8be' : '#0b0c0e');
    }
    moved(0, 0, TR(46, 56, c.white ? '#2a2c30' : '#0d0a09'), 90)(g);
  });
  c.art(`wood lights ${c.white}`, x * 2 - 2, d - 2, c.h + 0.1, m, (g) => {
    const hue = (h: number) => `hsl(${h} 95% 55%)`;
    for (let i = 0; i < 6; i++) line(g, [on(i / 6 + 0.02), on((i + 0.8) / 6)], 2.4, hue(290 - i * 50));
    for (let i = 0; i < 2; i++) line(g, [[-x + 3 + i * 14, -d / 2 + 30 - i * 14], [-x + 14 + i * 14, -d / 2 + 19 - i * 14]], 2.4, hue(355));
    moved(0, 0, (r) => {
      moved(-34, -28, word('CPU', 14, 0, hue(185), '700'))(r);
      digits('47', -44, -16, 11, hue(70))(r);
      moved(-23, -13, word('°C', 5, 0, hue(70), '600'))(r);
      digits('11', -6, -12, 11, hue(55))(r);
      moved(12, -3, word('W', 3, 0, hue(35), '600'))(r);
      line(r, [[-46, 4], [16, 4]], 0.7, hue(50));
      digits('1596', -50, 10, 12, hue(300))(r);
      moved(-14, 20, word('MH', 5, 0, hue(280), '600'))(r);
      digits('2', 2, 10, 11, hue(215))(r);
      moved(13, 19, word('%', 3, 0, hue(215), '600'))(r);
      moved(40, -56, thermalrightBlocks(17, hue(210)))(r);
    }, 90)(g);
  }, true);
  const bar3 = (len: number, tall: number, z: number, y: number) => {
    const g = new THREE.PlaneGeometry(len, tall);
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    const at = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (at.getX(i) + z - z0) / d);
    c.k.lights.push(g.rotateY(-Math.PI / 2).translate(-x - 0.12, y, z));
  };
  bar3(d - 6, 1.8, m, c.h - 2.6);
  for (const s of [1, -1]) bar3(1.8, 5, m + s * (d / 2 - 3.9), c.h - 5);
};
/** The Vision's picture screen: grey facets with violet lines and two readings, as the maker shows it. */
/** A thin plate over the last fin, in the fins' own outline, the pipe ends standing through it. */
const plateTop = (key: string, draw: (c: Ctx) => Draw) => (c: Ctx) => {
  const t = c.towers[0]!;
  c.k.put('cover0', c.white ? 'cover' : 'slate', level(finOutline('zig', c.w, t.z[0], t.z[1], false), c.top + 0.6, c.top + 1.5));
  c.art(key, 60, 34, c.top + 1.56, mid(t), draw(c));
};
const visionArt = (): Draw => (g) => {
  g.fillStyle = '#08080c';
  g.fillRect(-45, -45, 90, 90);
  for (let i = -5; i <= 4; i++)
    for (let j = -3; j <= 2; j++) {
      const v = 26 + ((i * 37 + j * 53 + 200) % 60);
      const [x, y] = [i * 8 + (j % 2 ? 4 : 0), j * 8];
      fill(g, [[x, y + 8], [x + 4, y], [x + 8, y + 8]], `rgb(${v},${v},${v + 6})`);
    }
  for (const p of [[[-18, 10], [0, -18], [18, 10], [-18, 10]], [[-18, -8], [0, 20], [18, -8], [-18, -8]], [[-28, 2], [28, 2]]] as P[][]) {
    line(g, p, 2.4, 'rgba(190,40,230,.45)');
    line(g, p, 0.9, '#e070ff');
  }
  moved(-22, 28, word('35°C', 15, 0, '#ffffff', '600'))(g);
  moved(22, 28, word('39°C', 15, 0, '#ffffff', '600'))(g);
};

/** Slanted grooves either side of the name, as on the Peerless Assassin 120 White and 140. */
const paGrooves = (ink: string) => (white: boolean, d: number): Draw =>
  both(
    ...[1, -1].flatMap((s) => [
      groove([[s * 60, -d * 0.18], [s * 40, -d * 0.18], [s * 26, -d / 2]], white, 1),
      groove([[s * 60, -d * 0.1], [s * 38, -d * 0.1], [s * 22, -d / 2]], white, 0.6),
      groove([[s * 26, d / 2], [s * 40, d * 0.2], [s * 60, d * 0.2]], white, 1),
      groove([[s * 22, d / 2], [s * 38, d * 0.12], [s * 60, d * 0.12]], white, 0.6),
    ]),
    TR(64, 0, ink),
  );

/** A cover pressed with grooves that mirror from the front tower to the back one, a screw in each corner. `draw` is for the front tower. */
const mirroredSlab = (key: string, corner: number, draw: (g: CanvasRenderingContext2D, white: boolean, d: number, s: 1 | -1) => void) =>
  eachTop((c, t, i) => {
    const x = c.w / 2;
    const d = deep(t) + 0.6;
    c.k.put(`cover${i}`, 'cover', level(rect(x, mid(t) - d / 2, mid(t) + d / 2, corner), c.top + 0.5, c.h - 0.6, 0.5));
    screws(c, `cover${i}`, [1, -1].flatMap((a) => [1, -1].map((b): P => [a * (x - 7), mid(t) + b * (d / 2 - 6)])), c.h - 0.6, 2.4, 'cover');
    c.art(`${key} ${c.white} ${i}`, x * 2 - 2, d - 2, c.h - 0.54, mid(t), (g) => draw(g, c.white, d, i ? -1 : 1));
  });
/** The four blocks and the name in one line, as on the Phantom Spirit 140 and Frost Tower 140. */
const trLine = (x: number, y: number, ink: string) => both(moved(x, y, thermalrightBlocks(5.4, ink)), moved(x + 29, y, TR(48, 0, ink)));
const ps140Top = mirroredSlab('ps140', 3, (g, white, d, s) => {
  // Parallel ribs run in from one end, cross the plate at a slant and carry on to the other end.
  for (let i = 0; i < 13; i++) {
    const a = -3 + i * 3.3;
    const pts: P[] = i < 7 ? [[-69, a], [-34, a], [36 - i, a - 23], [69, a - 23]] : [[-34 + (i - 7) * 12, 23], [36 - i, a - 23], [69, a - 23]];
    groove(pts.map(([x, y]) => [x, s * y] as P), white, 0.9)(g);
  }
  trLine(-54, s * (-d / 2 + 7), white ? '#17181b' : '#f2f3f5')(g);
});
const frostTop = mirroredSlab('frost tower 140', 6, (g, white, d, s) => {
  const cutIn = (...pts: P[]) => groove(pts.map(([x, y]) => [x, -s * y] as P), white, 1.1)(g);
  for (let i = 0; i < 12; i++) cutIn([i < 5 ? -32 + (i > 2 ? (i - 2) * 24 : 0) : 14 + (i - 5) * 3.6, -d / 2 + 2.5 + i * 2.6], [69, -d / 2 + 2.5 + i * 2.6]);
  cutIn([12, -7.5], [38, 18.6]);
  for (const i of [0, 1, 2]) cutIn([-50 + i * 3, -18 + i * 3.2], [-38 + i * 2, -18 + i * 3.2], [-26 + i, -5 + i * 3.2], [11 - i * 4, -5 + i * 3.2]);
  cutIn([-69, -0.4], [-31, -0.4]);
  cutIn([-69, 2.4], [1, 2.4]);
  g.fillStyle = white ? '#b4b8be' : '#0b0c0e';
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(4 + i * 3.4, -s * 2.4, 0.9, 0, 7); g.fill(); }
  trLine(-46, -s * 12, white ? '#17181b' : '#f2f3f5')(g);
});
/** Royal Knight 120: a few slanted ridges, the name along the back edge, and a tab screwed to the fins at each end. */
const royalKnightTop = (c: Ctx) => {
  slab('royal knight', {
    screw: null,
    draw: (white, d) => (g) => {
      const k = d / 43;
      const cutIn = (...pts: P[]) => groove(pts.map(([x, y]) => [x, -y * k] as P), white, 1)(g);
      fill(g, ([[-61, -20], [43, 14.6], [61, 18.7], [61, -22], [-61, -22]] as P[]).map(([x, y]) => [x, -y * k]), white ? '#e2e5e8' : '#26282c');
      cutIn([-61, -20], [43, 14.6], [61, 18.7]);
      cutIn([-41, -11], [-61, 18.7]);
      cutIn([-21, -7], [-7.6, -16.7], [61, -16.7]);
      cutIn([43, 13], [60, -16.7]);
      cutIn([21, 7], [6, 18.7], [61, 18.7]);
      moved(-25, -13.6 * k, TR(54, 0, white ? '#17181b' : '#f2f3f5'))(g);
      moved(53, -9.6 * k, thermalrightBlocks(5.5, white ? '#17181b' : '#f2f3f5'))(g);
    },
  })(c);
  c.towers.forEach((t, i) => {
    for (const s of [1, -1]) {
      c.k.put(`cover${i}`, 'cover', bar(s > 0 ? 61 : -62, s > 0 ? 62 : -61, c.h - 13, c.h - 1, mid(t) - 6.5, mid(t) + 6.5));
      c.k.put(`cover${i}`, 'cover', new THREE.CylinderGeometry(2.6, 2.6, 0.8, 14).rotateZ(Math.PI / 2).translate(s * 62.2, c.h - 7, mid(t)));
    }
  });
};

/** Noctua's owl-free wordmark pressed into bare metal. */
const pressed = (text: string, w: number, black: boolean, y = 0): Draw => both(word(text, w, y + 0.25, black ? '#3a3d43' : '#eceef0', '600'), word(text, w, y, black ? '#0d0e10' : '#8b9098', '600'));
const noctuaTop = (text = 'noctua', w = 22) =>
  eachTop((c, t) => c.art(`${text} ${c.finish}`, 40, 14, c.top + 0.62, mid(t), pressed(text, w, c.finish === 'black')));

// ---------- the designs ----------

const tw = (depth: number, gap: number, cut?: [number, number]): Tower[] => [{ z: [gap / 2, gap / 2 + depth], cut }, { z: [-gap / 2 - depth, -gap / 2], cut }];
const one = (z0: number, z1: number, cut?: [number, number]): Tower[] => [{ z: [z0, z1], cut }];
const TR_FOLD: [number, number][] = [[0.36, 0.7]];
const DC_FOLD: [number, number][] = [[0.12, 0.26], [0.36, 0.66], [0.76, 0.9]];
const NOC_FOLD: [number, number][] = [[0.06, 0.34], [0.38, 0.66], [0.7, 0.94]];
const T = (s: Omit<TowerSpec, 'kind'>): TowerSpec => ({ kind: 'tower', ...s });
const F = (s: Omit<FlatSpec, 'kind'>): FlatSpec => ({ kind: 'flat', ...s });

const NOC_BASE = { w: 40, d: 38, h: 13 };
const D15: Omit<TowerSpec, 'kind'> = {
  h: 160, w: 150, towers: tw(52, 31, [62, 20]), fins: [42, 155, 45], edge: 'saw', folds: NOC_FOLD, pipes: { n: 6, sp: 20, tip: 5 }, base: NOC_BASE, cover: noctuaTop(),
  fans: [{ at: 'mid', size: 140, bot: 19, look: 'noctua' }, { at: 'front', size: 140, bot: 28, look: 'noctua' }],
};
/** The rounded square pressed into the top fin of DeepCool's AG coolers, `half` mm to each side, the logo reading from the side. */
const agBadge = (half = 12.6, size = 14) =>
  eachTop((c, t) => c.art(`ag badge ${half} ${c.finish}`, half * 2 + 4, half * 2 + 4, c.top + 0.62, mid(t), (g) => {
    const [bed, edge, ink] = c.white ? ['#d5d8dc', '#b9bdc3', '#a3a8ae'] : c.finish === 'silver' ? ['#878d95', '#62676e', '#2e3135'] : ['#141518', '#0a0b0c', '#5d6167'];
    const s = soft(half, -half, half, 4.4);
    fill(g, s, bed);
    line(g, [...s, s[0]!], 0.6, edge);
    moved(0, 0, deepcool(size, ink), 90)(g);
  }));
/** The Digital AG coolers' cap: a solid block with fields of small holes at both ends and a little screen, front tower only. */
const agScreen = eachTop((c, t, i) => {
  const x = c.w / 2 + 1.4;
  const [z0, z1] = [t.z[0] - 0.8, t.z[1] + 0.8];
  const notch = (s: 1 | -1, z: number): P[] => [[-x + 4, z], [-x + 27, z], [-x + 28.5, z - s * 1.6], [x - 28.5, z - s * 1.6], [x - 27, z], [x - 4, z]];
  c.k.put(`cover${i}`, 'cover', level([...notch(1, z1), [x - 1.2, z1 - 1.2], [x, z1 - 4], [x, z0 + 4], [x - 1.2, z0 + 1.2], ...notch(-1, z0).reverse(), [-x + 1.2, z0 + 1.2], [-x, z0 + 4], [-x, z1 - 4], [-x + 1.2, z1 - 1.2]], c.top - 0.6, c.h, 0.8));
  // The raised lip over the fan.
  c.k.put(`cover${i}`, 'cover', bar(-24, 24, c.h - 2.4, c.h + 0.1, z1 - 3.6, z1 - 0.2));
  c.k.put(`cover${i}`, 'glass', level(soft(13, mid(t) - 14, mid(t) + 12, 4), c.h - 0.6, c.h + 0.3, 0.2));
  const d = z1 - z0 - 4;
  c.art(`ag holes ${Math.round(d)} ${c.white}`, x * 2 - 4, d, c.h + 0.05, mid(t), (g) => {
    g.fillStyle = c.white ? '#b4b8be' : '#0b0c0d';
    // Bigger and closer towards the ends.
    for (let a = 0; a < 19; a++)
      for (let b = 0; b * 1.9 < d - 6; b++) {
        const q = 1.25 - a * 0.045 - ((a * 7 + b * 5) % 4) * 0.05;
        if (a > 11 && (a * 3 + b * 7) % (a - 9) > 1) continue;
        for (const s of [1, -1]) g.fillRect(s * (x - 6 - a * 1.9) - q / 2, -d / 2 + 3.6 + b * 1.9 - q / 2, q, q);
      }
  });
  c.art(`ag screen ${i}`, 24, 24, c.h + 0.36, mid(t) - 1, (g) => {
    if (i > 0) return moved(0, 0, deepcool(12, '#25c9c4'), 90)(g);
    moved(1.4, -1, both(digits('58', -6, -5.4, 10.8, '#25c9c4'), moved(9.4, 3.6, word('°C', 3.4, 0, '#25c9c4', '600'))), 90)(g);
  }, true);
});
/** The AK G2 coolers' cap: a silver tray with a sheet of wood grain in it and the logo in metal, `at` mm along it. */
const woodTop = (at: number) =>
  eachTop((c, t, i) => {
    const x = c.w / 2 + 0.6;
    const [z0, z1] = [t.z[0] - 0.4, t.z[1] + 0.4];
    // Shallow steps in the long edges, between the ends.
    const step = (z: number, s: 1 | -1, e: number): P[] => [[-e + 2, z], [-e * 0.62, z], [-e * 0.6, z - s * 1.6], [e * 0.6, z - s * 1.6], [e * 0.62, z], [e - 2, z]];
    const ring = (e: number, a: number, b: number): P[] => [...step(b, 1, e), [e, b - 2], [e, a + 2], ...step(a, -1, e).reverse(), [-e, a + 2], [-e, b - 2]];
    c.k.put(`cover${i}`, 'rim', level(ring(x, z0, z1), c.top + 0.7, c.h - 0.3, 0.8));
    const d = z1 - z0 - 3;
    c.art(`ak g2 wood ${Math.round(d)} ${at}`, x * 2 - 3, d, c.h - 0.24, mid(t), (g) => {
      const e = x - 1.5;
      const p = ring(e, -d / 2, d / 2);
      g.save();
      g.beginPath();
      p.forEach(([a, b], j) => (j ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.closePath();
      g.clip();
      g.fillStyle = '#6b533b';
      g.fillRect(-e, -d / 2, e * 2, d);
      // Long wavy grain with short dark pores.
      for (let j = 0; j < d * 2.6; j++) {
        const b = -d / 2 + j / 2.6;
        const v = (j * 37) % 11;
        g.strokeStyle = v < 4 ? 'rgba(64,42,22,.34)' : v < 8 ? 'rgba(200,166,122,.28)' : 'rgba(96,68,40,.3)';
        g.lineWidth = 0.14 + (v % 4) * 0.08;
        g.beginPath();
        for (let a = -e; a <= e; a += 4) g.lineTo(a, b + Math.sin(a / 23 + j * 0.05) * 1.1 + Math.sin(a / 9 + j) * 0.12);
        g.stroke();
      }
      g.fillStyle = 'rgba(46,28,13,.42)';
      for (let j = 0; j < d * 12; j++) g.fillRect(-e + ((j * 73.7) % (e * 2)), -d / 2 + ((j * 29.3) % d), 1.4 + (j % 5) * 0.7, 0.12);
      g.restore();
      moved(at, 0, deepcool(8.4, '#e2e4e7'), 90)(g);
    });
  });
const AK_FAN = (at: FanSpec['at'], bot: number): FanSpec => ({ at, size: 120, bot, look: 'fk120' });
const AG400: Omit<TowerSpec, 'kind'> = {
  h: 150, w: 120, towers: one(-34.5, 10.5), fins: [37, 142.5, 51], edge: 'wave', folds: DC_FOLD, pipes: { n: 4, pins: [[47.3, -17.2], [30, -23.8], [47.3, -3.3], [30, -9.8]], pins2: [[47.3, -23.8], [30, -17.2], [47.3, -9.8], [30, -3.3]], tip: 7 }, base: { w: 35, d: 40, h: 15 },
  cover: agBadge(),
  fans: [AK_FAN('front', 30)],
};
const AG500: Omit<TowerSpec, 'kind'> = {
  h: 155, w: 120, towers: one(-35, 21.9), fins: [41, 148.3, 50], edge: 'check', folds: [[0.1, 0.24], [0.28, 0.72], [0.78, 0.9]],
  pipes: { n: 5, pins: [[45.3, -26.2], [27, -1.2], [45.3, -11.3], [27, 12.3], [45.3, 5.5]], pins2: [[27, -26.2], [45.3, -1.2], [27, -11.3], [45.3, 12.3], [27, 5.5]], tip: 7 }, base: { w: 35, d: 40, h: 15 },
  cover: agBadge(),
  fans: [AK_FAN('front', 35)],
};
const G2_FAN = (at: FanSpec['at'], bot: number): FanSpec => ({ at, size: 120, d: 28, bot, look: 'ak-g2' });
/** The Halo coolers' plate with its circuit lines, folded down along both edges. The front one of two is turned round. */
const haloTop = (half: number) => eachTop((c, t, i) => {
  const m = mid(t);
  const x = 62;
  c.k.put(`cover${i}`, 'cover', level([[-x, half - 6], [-x + 6, half], [-38, half], [-35, half - 2.6], [35, half - 2.6], [38, half], [x - 6, half], [x, half - 6], [x, 6 - half], [x - 6, -half], [38, -half], [35, 2.6 - half], [-35, 2.6 - half], [-38, -half], [-x + 6, -half], [-x, 6 - half]].map(([a, b]) => [a, b! + m] as P), c.h - 1.8, c.h, 0.5));
  for (const s of [1, -1]) c.k.put(`cover${i}`, 'cover', bar(-58, 58, c.top + 0.6, c.h - 1.2, m + s * (half - 1.6) - 0.6, m + s * (half - 1.6) + 0.6));
  c.art(`halo ${half} ${i} ${c.white}`, x * 2 - 1, half * 2 - 1, c.h + 0.06, m, (g) => {
    const ink = c.white ? '#a9adb3' : '#08090b';
    moved(0, 0, hexagon(18, ink, 1), 90)(g);
    g.save();
    if (i === 0) g.rotate(Math.PI);
    // Read off the maker's straight-on picture, in mm from the middle.
    for (const p of [
      [[62.5, -6.2], [40.8, 13.3]], [[62.5, -11.2], [51.4, -1.3], [44.2, -1.3], [28, 13.3]], [[57.5, -10], [54, -10], [40, 2.3], [35.7, 2.3], [23.4, 13.3]],
      [[58, -15], [46.8, -4.9], [43.4, -4.9], [23.4, 13.3]], [[52.3, -15], [45.3, -9], [38.8, -9], [13.5, 13.3]], [[49.9, 5.2], [42.2, 5.2]], [[31.2, 6.5], [21.5, 6.5]],
      [[-11, -15], [-43.8, 13.3]], [[-20.8, -15], [-35, -2.6], [-44.3, -2.6], [-62, 13.3]], [[-21.8, -6], [-30.8, -6]], [[-40.8, -15], [-62.3, 3.7]], [[-50.8, 7.6], [-55.7, 7.6]], [[-50.8, 2.4], [-60.9, 2.4]],
    ] as P[][]) line(g, p, 0.55, ink);
    g.restore();
  });
});
const HYPER: Omit<TowerSpec, 'kind'> = {
  h: 152, w: 122, towers: one(-23.5, 23.5), fins: [29, 142, 50], edge: 'wave', folds: [[0.3, 0.7]], pipes: { n: 4, pins: [[46, -13], [28, -6], [28, 6], [46, 13]] }, base: { w: 42, d: 40, h: 14 },
  // A folded channel over the pipe ends, open at both ends.
  cover: (c) => {
    const x = 62.5;
    const pts: P[] = [[-x, -22], [-x + 4, -25], [-x + 20, -25], [-x + 22, -23.6], [x - 22, -23.6], [x - 20, -25], [x - 4, -25], [x, -22], [x, 22], [x - 4, 25], [x - 20, 25], [x - 22, 23.6], [-x + 22, 23.6], [-x + 20, 25], [-x + 4, 25], [-x, 22]];
    c.k.put('cover0', 'cover', level(pts, c.h - 1.6, c.h, 0.5));
    for (const s of [1, -1]) c.k.put('cover0', 'cover', bar(-x + 3, x - 3, c.top + 0.6, c.h - 1.2, s * 23.4 - 0.7, s * 23.4 + 0.7));
    c.art('hyper 212', 50, 34, c.h + 0.06, 0, hexagon(24, '#08090b', 1.4));
  },
  fans: [{ at: 'front', size: 120, bot: 26, look: 'hyper-212' }],
};
const PS: Omit<TowerSpec, 'kind'> = {
  h: 157, w: 125, towers: tw(40, 30.5, [62, 9.5]), fins: [39, 153.5, 54], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 15.6 }, base: { w: 48, d: 41, h: 16.5 },
  // Bands of fine slanted ribs cross the plate, the name small in one corner.
  cover: slab('ps120', {
    draw: (white, d) => (g) => {
      const h = d / 2;
      for (let i = 0; i < 15; i++) {
        groove([[-40 + i * 2, h], [-40 + i * 2 + d, -h]], white, 0.5)(g);
        groove([[18 + i * 2, h], [18 + i * 2 + d * 0.55, -h * 0.1]], white, 0.5)(g);
      }
      groove([[-14, h], [-14 + d, -h]], white, 1.2)(g);
      groove([[14, -h], [32, 0], [14 + d * 0.4, h]], white, 1)(g);
      moved(-49, -h + 5, thermalrightBlocks(5, white ? '#17181b' : '#f2f3f5'))(g);
      moved(-33, -h + 5, TR(24, 0, white ? '#17181b' : '#f2f3f5'))(g);
    },
  }),
  fans: [{ at: 'mid', size: 120, bot: 31, look: 'tl-c12c' }, { at: 'front', size: 120, bot: 34, look: 'tl-c12c' }],
};
const PSD: Omit<TowerSpec, 'kind'> = {
  h: 160, w: 125, towers: tw(40, 30, [61, 10]), fins: [40, 147.5, 52], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 15.6 }, base: { w: 48, d: 40, h: 16 },
  cover: screenCover({ flush: 1, display: [80, 78], draw: PS_READOUT }),
  fans: [{ at: 'mid', size: 120, bot: 27.5, look: 'tl-k12' }, { at: 'front', size: 120, bot: 40, look: 'tl-k12' }],
};
const U12S: Omit<TowerSpec, 'kind'> = {
  h: 158, w: 125, towers: one(-22.5, 22.5), fins: [38, 151, 50], edge: 'saw', folds: [[0.12, 0.38], [0.42, 0.62], [0.66, 0.9]], pipes: { n: 5, pins: pins(5, 46, 27, 7.4), tip: 6 }, base: NOC_BASE, cover: noctuaTop(),
  fans: [{ at: 'front', size: 120, bot: 34, look: 'noctua' }],
};

/** A top fin whose middle, `w` mm across, stands a step higher and carries the name (Dark Rock Slim, Shadow Rock Slim 2). */
const raisedName = (w: number, ink: string, m: 'cover' | 'fin') => (c: Ctx) => {
  const [z0, z1] = c.towers[0]!.z;
  c.k.put('raised', m, level([[-w / 2, z0], [w / 2, z0], [w / 2, z1], [-w / 2, z1]], c.top + 0.4, c.top + 2.6, 0.5));
  c.art(`raised ${ink}`, 40, 10, c.top + 2.66, (z0 + z1) / 2, beQuiet(26, ink));
};
const PURE3: Omit<TowerSpec, 'kind'> = {
  h: 154, w: 124, towers: one(-23, 23), fins: [33, 149.5, 58], edge: 'wave', folds: [[0.34, 0.7]], pipes: { n: 4, pins: [[46, -13], [28, -6], [28, 6], [46, 13]] }, base: { w: 42, d: 36, h: 15 }, cover: pureRock,
  fans: [{ at: 'front', size: 120, bot: 30, look: 'pure-wings-3' }],
};
const PUREPRO3: Omit<TowerSpec, 'kind'> = {
  h: 155, w: 124, towers: tw(42, 30), fins: [33, 151, 49], edge: 'wave', folds: [[0.34, 0.7]], pipes: { n: 6, sp: 17 }, base: { w: 46, d: 37, h: 15 }, cover: pureRock,
  fans: [{ at: 'mid', size: 120, bot: 31, look: 'pure-wings-3' }, { at: 'front', size: 120, bot: 31, look: 'pure-wings-3' }],
};
const F36: Omit<TowerSpec, 'kind'> = {
  h: 159, w: 126, darkArms: 1, towers: one(-27, 27), fins: [46, 156, 56], edge: 'wave', folds: [[0.3, 0.7]], pipes: { n: 4, pins: [[46, -14], [30, -6], [30, 6], [46, 14]], copper: 1 }, base: { w: 42, d: 42, h: 13 },
  cover: (c) => {
    const y = c.h;
    c.k.put('cover0', 'cover', level(rect(63, -27, 27, 3), c.top + 0.5, y, 0.5));
    // Rails down both sides hold the two fans.
    for (const s of [1, -1]) for (const q of [1, -1]) c.k.put(`rail${s}${q}`, 'cover', bar(s > 0 ? 61.5 : -63.4, s > 0 ? 63.4 : -61.5, 42, y - 1, q > 0 ? 21 : -27.4, q > 0 ? 27.4 : -21));
    screws(c, 'cover0', [[56, 21], [-56, 21], [56, -21], [-56, -21]], y);
    c.art('freezer 36', 120, 50, y + 0.06, 0, both(moved(0, 0, arctic(26, '#0a0b0d'), 90), groove([[-58, 0], [-24, 0]], false), groove([[24, 0], [58, 0]], false)));
},
  fans: [{ at: 'front', size: 120, bot: 38.5, look: 'p14', noClip: 1 }, { at: 'back', size: 120, bot: 38.5, look: 'p14', noClip: 1 }],
};
/**
 * ID-COOLING FROZN: a 10 mm cap with slanted stripes, three of them bright silver. The ARGB one's edge and stripes are
 * lit. `drop`: how far it stays below the cooler's height, where the fans stand taller.
 */
const froznTop = (lit = false, drop = 0) => eachTop((c, t, i) => {
  const [z0, z1] = [t.z[0] - 0.3, t.z[1] + 0.3];
  const x = c.w / 2 - 0.4;
  const d = z1 - z0;
  const y = c.h - drop;
  const ink = c.white ? '#b9bdc4' : '#0c0d0f';
  /** The stripes sit at the right-hand end, whatever the width. */
  const o = x - 59.6;
  c.k.put(`cover${i}`, 'cover', level(rect(x, z0, z1, 2), c.top + 0.4, y, 0.5));
  const slant = d * 0.9;
  /** A stripe across the cap with a jog in it. */
  const stripePts = (at: number, jog: number): P[] => {
    const p = (q: number, side = 0): P => [o + at - slant + slant * q + side, d / 2 - 1.5 - (d - 3) * q];
    return [p(0), p(0.55), p(0.58, jog), p(1, jog)];
  };
  const stripe = (at: number, w: number, jog: number, col: string): Draw => (g) => line(g, stripePts(at, jog), w, col);
  c.art(`frozn cap ${Math.round(d)} ${Math.round(x)} ${lit} ${c.white}`, x * 2 - 2, d - 2, y + 0.06, mid(t), (g) => {
    for (let j = 0; j < 8; j++) line(g, [[8 + o + j * 3.2, -d / 2 + 11], [10 + o + j * 3.2, -d / 2 + 8.5]], 1.1, ink);
    stripe(47.5, 1.8, 0, ink)(g);
    stripe(53, 1.4, 0, ink)(g);
    line(g, [[33 + o, d / 2 - 3], [55 + o, d / 2 - 3], [55 + o, d / 2 - 3 - 24], [33 + o, d / 2 - 3]], 0.9, ink);
    for (let j = 0; j < 3; j++) line(g, [[41 + o + j * 4.5, d / 2 - 5.5], [42.5 + o + j * 4.5, d / 2 - 7.5]], 1.4, ink);
    if (!lit) {
      stripe(42, 0.7, 1.4, '#c9ccd2')(g);
      stripe(45, 1.5, 0, '#c9ccd2')(g);
      stripe(50.5, 0.8, 1.6, '#c9ccd2')(g);
    }
    moved(-49 - o, 0, word('FROZN', 21, 0, lit ? '#7f7bd8' : '#b9bcc2', '600'), 90)(g);
  });
  if (!lit) return;
  // ----- light: flat bands on the cap and round its edge, the hue running with x and z -----
  const pos: number[] = [];
  const uv: number[] = [];
  const quad = (...v: V3[]) => {
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const [px, py, pz] = v[k]!;
      pos.push(px, py, pz);
      uv.push((px / (x * 2) + (pz - mid(t)) / 90 + 1) * 0.5, 0);
    }
  };
  for (const [at, w, jog] of [[42, 0.9, 1.4], [45, 1.7, 0], [50.5, 1, 1.6]] as const) {
    const pts = stripePts(at, jog);
    for (let q = 0; q < 3; q++) {
      const [a, b] = [pts[q]!, pts[q + 1]!];
      const m = mid(t);
      quad([a[0] - w / 2, y + 0.12, a[1] + m], [a[0] + w / 2, y + 0.12, a[1] + m], [b[0] + w / 2, y + 0.12, b[1] + m], [b[0] - w / 2, y + 0.12, b[1] + m]);
    }
  }
  const rim = (k: number) => rect(x + k, z0 - k, z1 + k, 2);
  const [out, inn] = [rim(0.08), rim(-1.5)];
  out.forEach((p, k) => {
    const n = (k + 1) % out.length;
    const [q, a, b] = [out[n]!, inn[k]!, inn[n]!];
    quad([p[0], y + 0.1, p[1]], [q[0], y + 0.1, q[1]], [b[0], y + 0.1, b[1]], [a[0], y + 0.1, a[1]]);
    quad([p[0], y + 0.1, p[1]], [q[0], y + 0.1, q[1]], [q[0], y - 2.4, q[1]], [p[0], y - 2.4, p[1]]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  c.k.lights.push(g);
});
const ID_FAN = (at: FanSpec['at'], bot: number): FanSpec => ({ at, size: 120, bot, look: 'id-af125' });
const FROZN_410: Omit<TowerSpec, 'kind'> = {
  h: 152, w: 120, towers: one(-29, 19), fins: [37, 141, 50], edge: 'wave', folds: TR_FOLD, pipes: { n: 4, pins: [[46, -16], [30, -8], [46, 1], [30, 9]] }, base: { w: 38, d: 38, h: 12 }, cover: froznTop(), fans: [ID_FAN('front', 32)],
};
const FROZN_610: Omit<TowerSpec, 'kind'> = {
  h: 155, w: 120, towers: one(-47, 19), fins: [37, 144.5, 52], edge: 'wave', folds: TR_FOLD, pipes: { n: 6, pins: [[46, -36], [30, -27], [46, -18], [30, -9], [46, 0], [30, 9]] }, base: { w: 40, d: 43, h: 13 }, cover: froznTop(), fans: [ID_FAN('front', 35)],
};
const FROZN_620: Omit<TowerSpec, 'kind'> = {
  h: 154, w: 120, towers: tw(40, 32, [61, 9]), fins: [37, 143.5, 52], edge: 'wave', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 43, d: 40, h: 13 }, cover: froznTop(), fans: [ID_FAN('mid', 33.5), ID_FAN('front', 33.5)],
};
const L = (s: Omit<LowSpec, 'kind'>): LowSpec => ({ kind: 'low', ...s });
const AXP90_FAN: LowSpec['fan'] = { size: 92, look: { silver: 'tl-9015-grey', black: 'tl-9015', white: 'tl-9015', copper: 'tl-9015-red' } };
/** The Peerless Assassin's name in the middle of each cover, between angled steps. */
const miniTop = (white: boolean, d: number): Draw => (g) => {
  const h = d / 2;
  for (const s of [1, -1]) {
    groove([[s * 62, -h * 0.34], [s * 30, -h * 0.34], [s * 16, -h]], white, 0.9)(g);
    groove([[s * 62, h * 0.34], [s * 40, h * 0.34], [s * 26, h]], white, 0.9)(g);
  }
  TR(66, 0, white ? '#2a2b2e' : '#e4e6e9')(g);
};
/** The ARGB versions: the same heatsinks with a lit cap and 27 mm fans. */
const froznArgb = (s: Omit<TowerSpec, 'kind'>): TowerSpec => T({ ...s, cover: froznTop(true), fans: s.fans.map((f) => ({ ...f, d: 27, look: 'id-af127' })) });
export const DESIGNS: Record<CoolerLookId, Spec> = {
  // ----- Thermalright -----
  'pa120-se': T({
    h: 155, w: 125, towers: tw(40.5, 31, [57, 10]), fins: [38, 145.5, 50], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18, tip: 8 }, base: { w: 46, d: 36, h: 15 },
    // Name and logo pressed in, black on black.
    cover: notched(true, (c, t) => c.art('pa120se', 80, 32, c.top + 1.96, mid(t), both(moved(0, 10, TR(62, 0.4, '#3b3e44')), moved(0, 10, TR(62, 0, '#08090b')), moved(0, -11, thermalrightBlocks(9, '#0a0b0d'))))),
    fans: [{ at: 'mid', size: 120, bot: 27, look: 'tl-c12c' }, { at: 'front', size: 120, bot: 27.5, look: 'tl-c12c' }],
  }),
  'pa120-white': T({
    h: 157, w: 125, towers: tw(41, 31, [58, 10]), fins: [38, 154, 53], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 36, h: 15 },
    cover: slab('pa120w', { screw: 'cover', draw: paGrooves('#17181b') }),
    fans: [{ at: 'mid', size: 120, bot: 31, look: 'tl-c12w' }, { at: 'front', size: 120, bot: 35, look: 'tl-c12w' }],
  }),
  'pa120-digital': T({
    h: 162, w: 125, metal: 'silver', towers: tw(40, 30, [58, 10]), fins: [38, 150, 51], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 36, h: 15 },
    cover: screenCover({ display: [81, 77], draw: PA_READOUT }),
    fans: [{ at: 'mid', size: 120, d: 28, bot: 28, look: 'tl-c12c-x28' }, { at: 'front', size: 120, d: 28, bot: 37, look: 'tl-c12c-x28' }],
  }),
  pa140: T({
    h: 158, w: 140, towers: tw(49.5, 32, [47, 16]), fins: [35, 154.5, 52], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 20 }, base: { w: 46, d: 40, h: 15 },
    cover: slab('pa140', { screw: 'spring', draw: paGrooves('#f2f3f5') }),
    fans: [{ at: 'mid', size: 140, d: 27, bot: 18, look: 'tl-c12c' }, { at: 'front', size: 120, bot: 33, look: 'tl-c12c' }],
  }),
  // Its cover is flush with the front fan and hides the middle one.
  'ps140-digital': T({
    h: 166, w: 140, towers: tw(47.5, 32, [59, 16.7]), fins: [46, 151.5, 50], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 18 }, base: { w: 46, d: 40, h: 15 }, cover: woodCover,
    fans: [{ at: 'mid', size: 140, d: 27, bot: 17, look: 'tl-n12-r9' }, { at: 'front', size: 120, bot: 45.5, look: 'tl-n12-r9' }],
  }),
  'royal-knight-120-digital': T({
    h: 162, w: 122, towers: [{ z: [0, 32] }, { z: [-75, -31.8] }], fins: [48.8, 148.8, 55], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 40, h: 15 },
    cover: screenCover({ slope: 1, display: [78, 76], draw: RK_READOUT }),
    fans: [{ at: 'mid', size: 120, d: 28, bot: 28, look: 'tl-h12-x28' }, { at: 'front', size: 120, d: 15, bot: 34, look: 'tl-h12-15' }],
  }),
  // The Peerless Assassin 140's heatsink in bare metal under a black cover.
  'pa140-se': T({
    h: 158, w: 140, metal: 'silver', towers: tw(49.5, 32, [49, 19]), fins: [44, 154.5, 49], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 20 }, base: { w: 46, d: 40, h: 15 },
    cover: slab('pa140', { screw: 'spring', draw: paGrooves('#f2f3f5') }),
    fans: [{ at: 'mid', size: 140, d: 27, bot: 17.5, look: 'tl-c12c-x28' }, { at: 'front', size: 120, d: 28, bot: 36, look: 'tl-c12c-x28' }],
  }),
  ps140: T({
    h: 157, w: 140, towers: tw(47.5, 32, [59, 16.7]), fins: [46, 153.5, 50], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 18 }, base: { w: 46, d: 40, h: 15 }, cover: ps140Top,
    fans: [{ at: 'mid', size: 140, d: 27, bot: 17, look: 'tl-n12-r9' }, { at: 'front', size: 120, bot: 37, look: 'tl-n12-r9' }],
  }),
  'frost-tower-140': T({
    h: 158, w: 140, towers: tw(43, 35, [66.5, 12.3]), fins: [47, 154.5, 50], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 18 }, base: { w: 46, d: 40, h: 15 }, cover: frostTop,
    fans: [{ at: 'mid', size: 140, d: 27, bot: 16.7, look: 'tl-n12-r9' }, { at: 'front', size: 120, bot: 37, look: 'tl-n12-r9' }],
  }),
  // A thin front tower right above the block and a thick one behind, so the 15 mm front fan stays off the memory.
  'royal-knight-120': T({
    h: 156, w: 122, towers: [{ z: [0, 32] }, { z: [-75, -31.8] }], fins: [46, 153, 55], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 40, h: 15 }, cover: royalKnightTop,
    fans: [{ at: 'mid', size: 120, d: 28, bot: 29, look: 'tl-h12-x28' }, { at: 'front', size: 120, d: 15, bot: 28, look: 'tl-h12-15' }],
  }),
  'ps120-se': T({
    h: 154, w: 125, towers: tw(40, 30, [61, 10]), fins: [40, 144.5, 51], edge: 'zig', folds: TR_FOLD, pipes: { n: 7, sp: 15.6, tip: 8 }, base: { w: 48, d: 40, h: 16 },
    cover: notched(false, (c, t) => c.art('ps120se', 80, 32, c.top + 1.96, mid(t), both(moved(0, 10, TR(58, 0, '#f2f3f5')), moved(0, -10, thermalrightBlocks(9, '#f2f3f5'))))),
    fans: [{ at: 'mid', size: 120, bot: 26, look: 'tl-c12c' }, { at: 'front', size: 120, bot: 26, look: 'tl-c12c' }],
  }),
  ps120: T(PS),
  'ps120-evo': T({ ...PS, fans: PS.fans.map((f) => ({ ...f, look: 'tl-k12' })) }),
  'ps120-digital': T(PSD),
  'ps120-vision': T({ ...PSD, cover: screenCover({ flush: 1, display: [79, 77.5], draw: visionArt }), fans: PSD.fans.map((f) => ({ ...f, d: 28, look: 'tl-k12-r9' })) }),
  rp130: T({
    h: 158, w: 130, towers: tw(41, 33, [57, 10]), fins: [44, 154.5, 56], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 41, h: 15 },
    cover: (c) => {
      slab('rp130', {
        screw: null,
        draw: (white, d) => (g) => {
          const h = d / 2;
          fill(g, [[-20, h], [62, -h], [64, -h + 6], [6, h]], '#1b1c20');
          fill(g, [[-64, -h * 0.1], [-10, h], [-64, h]], '#303237');
          groove([[-20, h], [62, -h]], white, 0.9)(g);
          groove([[6, h], [64, -h + 6]], white, 0.6)(g);
          groove([[-64, -h * 0.1], [-10, h]], white, 0.7)(g);
          groove([[30, h], [64, h * 0.05]], white, 0.7)(g);
          moved(-29, -h + 7, TR(56, 0, '#f2f3f5'))(g);
          moved(54, -h + 8, thermalrightBlocks(6.5, '#f2f3f5'))(g);
        },
      })(c);
      // A tab hangs down at the middle of each end, held by one screw.
      c.towers.forEach((t, i) => {
        for (const s of [1, -1]) {
          c.k.put(`cover${i}`, 'cover', bar(s > 0 ? 65 : -66.2, s > 0 ? 66.2 : -65, c.h - 13.5, c.h - 1, mid(t) - 7, mid(t) + 7));
          c.k.put(`cover${i}`, 'spring', new THREE.CylinderGeometry(2.6, 2.6, 0.8, 14).rotateZ(Math.PI / 2).translate(s * 66.5, c.h - 7.5, mid(t)));
        }
      });
    },
    fans: [{ at: 'mid', size: 130, d: 28, bot: 26, look: 'tl-h12-x28' }, { at: 'front', size: 120, d: 28, bot: 35, look: 'tl-h12-x28' }],
  }),
  'rp130-digital': T({
    h: 165, w: 130, towers: tw(40.5, 30, [57, 10]), fins: [45, 154, 57], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 41, h: 15 },
    cover: screenCover({ slope: 1, display: [81, 79], draw: RP_READOUT }),
    fans: [{ at: 'mid', size: 130, d: 28, bot: 26, look: 'tl-h12-x28' }, { at: 'front', size: 120, d: 28, bot: 42, look: 'tl-h12-r9' }],
  }),
  'ax120-se': T({
    h: 148, w: 120, towers: one(-23, 23), fins: [40, 138.5, 51], edge: 'zig', folds: TR_FOLD, pipes: { n: 4, pins: [[46, -11], [24, -11], [24, 11], [46, 11]], tip: 8 }, base: { w: 42, d: 50, h: 14 },
    cover: notched(true, (c, t) => c.art('ax120', 60, 14, c.top + 1.96, mid(t), both(TR(44, 0.4, '#3b3e44'), TR(44, 0, '#08090b')))),
    fans: [{ at: 'front', size: 120, bot: 26, look: 'tl-c12c' }],
  }),
  'as120-evo': T({
    h: 156, w: 120, towers: one(-38, 10), fins: [36, 153, 49], edge: 'zig', folds: [[0.2, 0.36], [0.62, 0.78]], pipes: { n: 4, pins: [[46, -28], [28, -20], [28, -8], [46, 0]] }, base: { w: 42, d: 51, h: 15.6 },
    cover: slab('as120', {
      screw: 'spring',
      draw: (white, d) => (g) => {
        const h = d / 2;
        g.fillStyle = 'rgba(255,255,255,.045)';
        for (let i = 0; i < 60; i += 2) g.fillRect(-60, -h + (d * i) / 60, 120, d / 120);
        for (const s of [1, -1]) for (const o of [0, 5]) groove([[s * (46 + o), -h], [s * (22 + o), 0], [s * (46 + o), h]], white, 1.2)(g);
        moved(0, 5, TR(34, 0, '#f2f3f5'), 90)(g);
        moved(0, -h + 6, thermalrightBlocks(5.5, '#f2f3f5'), 90)(g);
      },
    }),
    fans: [{ at: 'front', size: 120, bot: 34, look: 'tl-e12b-v2' }],
  }),
  'true-spirit': T({
    h: 153, w: 127, towers: one(-25.5, 25.5), fins: [40, 144, 51], edge: 'flare', folds: [], pipes: { n: 5, pins: [[24, -15], [48, -15], [36, 0], [48, 15], [24, 15]], tip: 7 }, base: { w: 42, d: 50, h: 15 },
    cover: (c) => {
      c.k.put('cover0', 'cover2', level(finOutline('flare', c.w, -25.5, 25.5, false), c.top + 0.6, c.top + 1.8));
      c.art('cogage', 50, 16, c.top + 1.88, 0, both(word('COGAGE', 34, 0.3, '#7d8187', '600'), word('COGAGE', 34, 0, '#2c2e33', '600')));
    },
    fans: [{ at: 'front', size: 120, bot: 27, look: 'cg-t12' }],
  }),

  // Bare fins under a slate plate, the name pressed into it.
  'ak120-se': T({
    h: 148, w: 120, towers: one(-23, 23), fins: [39, 139.5, 51], edge: 'zig', folds: [[0.32, 0.62]], pipes: { n: 5, pins: [[45, -11.2], [24, -11.2], [34.5, 0], [24, 11.2], [45, 11.2]], tip: 8 }, base: { w: 40, d: 38, h: 14 },
    cover: plateTop('ak120', (c) => TR(42, 0, c.white ? '#c6c9ce' : '#25272b')),
    fans: [{ at: 'front', size: 120, bot: 23, look: 'tl-c12c-v1' }],
  }),
  'ak120-se-argb': T({
    h: 148, w: 120, towers: one(-23, 23), fins: [39, 139.5, 51], edge: 'zig', folds: [[0.32, 0.62]], pipes: { n: 5, pins: [[45, -11.2], [24, -11.2], [34.5, 0], [24, 11.2], [45, 11.2]], tip: 8 }, base: { w: 40, d: 38, h: 14 },
    cover: plateTop('ak120 plain', () => () => {}),
    fans: [{ at: 'front', size: 120, bot: 23, look: 'tl-c12c-s' }],
  }),
  'ba120': T({
    h: 154, w: 124, towers: one(-26, 26), fins: [43, 145.5, 55], edge: 'zig', folds: [[0.32, 0.68]],
    pipes: { n: 6, pins: [[35.7, -14.4], [45.6, -7.2], [26, -0.7], [45.6, 5.9], [26, 13], [35.7, 19.7]], pins2: [[35.7, -14.4], [25.9, -7.2], [45.6, -0.7], [25.9, 5.9], [45.6, 13], [35.7, 19.7]], tip: 8 },
    base: { w: 40, d: 44, h: 14 },
    cover: plateTop('ba120', () => both(moved(0, -7, thermalrightBlocks(12, '#2b2d32')), moved(0, 6, TR(43, 0, '#25272b')))),
    fans: [{ at: 'front', size: 120, bot: 27, look: 'tl-c12c-v1' }],
  }),
  // One fan between two short towers, 135 mm tall for smaller cases.
  'pa120-mini': T({
    h: 135, w: 125, towers: tw(40, 30, [58, 10]), fins: [37.6, 129.5, 47], edge: 'zig', folds: TR_FOLD, pipes: { n: 6, sp: 18 }, base: { w: 46, d: 36, h: 14 },
    cover: slab('pa120mini', { corner: 7, screw: 'cover', draw: miniTop }),
    fans: [{ at: 'mid', size: 120, bot: 14.5, look: 'tl-d12' }],
  }),
  'axp90-x47': L({ h: 47, shape: 'wing', drop: [20.7, 26], fan: AXP90_FAN }),
  'axp90-x53': L({ h: 53, shape: 'wing', drop: [27, 32], fan: AXP90_FAN }),
  'axp120-x67': L({
    h: 67, shape: 'arch', drop: [17, 25.3],
    arch: { x: 60, z: [-71.7, 27.6], low: [44, -45], fan: -22, base: [43, 38, 15], bend: 43.3, end: 1.3, caps: 1, seams: [-52, -18.3, 18.3, 52], pipes: [[-53.4, 8.6, 0], [-27, 8.6, 0], [-9, 8.6, 0], [9, 8.6, 0], [27, 8.6, 0], [53.4, 8.6, 0]] },
    fan: { size: 120, look: { silver: 'tl-c12015-grey', black: 'tl-c12015-s', white: 'tl-c12015-s' } },
  }),

  // ----- DeepCool -----
  ak400: T({
    h: 155, w: 120, towers: one(-22.5, 22.5), fins: [37, 146, 54], edge: 'check', folds: DC_FOLD, pipes: { n: 4, pins: [[46, -13], [30, -6], [30, 6], [46, 13]] }, base: { w: 40, d: 35, h: 15 }, cover: deepcoolTop,
    fans: [AK_FAN('front', 35)],
  }),
  // Measured from DeepCool's straight-on pictures.
  'ak400-digital': T({
    h: 156, w: 120, towers: one(-22, 22), fins: [37, 146, 54], edge: 'check', folds: DC_FOLD, pipes: { n: 4, pins: [[46, -13], [30, -6], [30, 6], [46, 13]] }, base: { w: 40, d: 35, h: 15 }, cover: deepcoolScreen,
    fans: [AK_FAN('front', 35)],
  }),
  ak500: T({
    h: 158, w: 120, towers: one(-69, 21), fins: [44, 148.5, 47], edge: 'check', folds: [[0.06, 0.13], [0.17, 0.83], [0.87, 0.94]], pipes: { n: 5, pins: [[46, -48], [28, -36], [46, -24], [28, -12], [46, 0]] }, base: { w: 40, d: 40, h: 15 }, cover: deepcoolTop,
    fans: [AK_FAN('front', 38)],
  }),
  'ak500-digital': T({
    h: 160, w: 120, towers: one(-70, 21), fins: [44, 150.5, 47], edge: 'check', folds: [[0.06, 0.13], [0.17, 0.83], [0.87, 0.94]], pipes: { n: 5, pins: [[46, -48], [28, -36], [46, -24], [28, -12], [46, 0]] }, base: { w: 40, d: 40, h: 15 }, cover: deepcoolScreen,
    fans: [AK_FAN('front', 39)],
  }),
  ak620: T({
    h: 160, w: 120, towers: tw(40, 30, [54, 8]), fins: [43, 151, 50], edge: 'check', folds: DC_FOLD, pipes: { n: 6, sp: 17 }, base: { w: 42, d: 40, h: 15 }, cover: deepcoolTop,
    fans: [AK_FAN('mid', 40), AK_FAN('front', 40)],
  }),
  'ak620-digital': T({
    h: 162, w: 120, towers: tw(40, 30, [54, 8]), fins: [43, 151.2, 50], edge: 'check', folds: DC_FOLD, pipes: { n: 6, sp: 17 }, base: { w: 42, d: 40, h: 15 }, cover: deepcoolScreen,
    fans: [AK_FAN('mid', 39.5), AK_FAN('front', 39.5)],
  }),
  ag400: T(AG400),
  'ag400-argb': T({ ...AG400, fans: [{ ...AK_FAN('front', 30), look: 'fk120-argb' }] }),
  'ag400-digital-argb': T({ ...AG400, h: 152.7, cover: agScreen, fans: [{ ...AK_FAN('front', 30), look: 'fk120-argb' }] }),
  ag500: T(AG500),
  'ag500-argb': T({ ...AG500, fans: [{ ...AK_FAN('front', 35), look: 'fk120-argb' }] }),
  'ag500-digital-argb': T({ ...AG500, h: 158, cover: agScreen, fans: [{ ...AK_FAN('front', 35), look: 'fk120-argb' }] }),
  // The small one: three pipes and a 92 mm fan (scale drawing on the maker's page).
  ag300: T({
    h: 129, w: 91, towers: one(-21.4, 21.4), fins: [32, 122.3, 40], edge: 'wave', folds: [[0.14, 0.26], [0.36, 0.62], [0.74, 0.86]], pipes: { n: 3, pins: [[29, -11.4], [35.5, 0], [29, 11.8]], tip: 6.4 }, base: { w: 35, d: 35, h: 11 }, cover: agBadge(12.2, 13),
    fans: [{ at: 'front', size: 92, bot: 32.6, look: 'ag300' }],
  }),
  // The G2 coolers, measured from the maker's straight-on side pictures.
  'ak400-g2': T({
    h: 156, w: 126, towers: one(-34.4, 10.7), fins: [37.5, 146, 54], edge: 'check', folds: DC_FOLD, pipes: { n: 4, pins: [[46, -17], [30, -24], [46, -3], [30, -10]] }, base: { w: 40, d: 40, h: 15 }, cover: woodTop(-42),
    fans: [G2_FAN('front', 35)],
  }),
  'ak500-g2': T({
    h: 159, w: 126, towers: one(-69.8, 20.7), fins: [40, 148.8, 50], edge: 'check', folds: [[0.06, 0.13], [0.19, 0.8], [0.87, 0.94]], pipes: { n: 5, pins: [[46, -48], [28, -36], [46, -24], [28, -12], [46, 0]] }, base: { w: 40, d: 40, h: 15 }, cover: woodTop(-42),
    fans: [G2_FAN('front', 37)],
  }),
  'ak620-g2': T({
    h: 159, w: 125, towers: [{ z: [15.4, 55.4], cut: [68, 8] }, { z: [-61.6, -21.1], cut: [68, 0] }], fins: [37.5, 148.8, 50], edge: 'check', folds: DC_FOLD, pipes: { n: 6, sp: 17 }, base: { w: 42, d: 40, h: 15 }, cover: woodTop(0),
    fans: [G2_FAN('mid', 37), G2_FAN('front', 37)],
  }),
  // Measured from DeepCool's straight-on pictures: its front tower stands further out than the back one.
  ag620: T({
    h: 157, w: 122, towers: [{ z: [15, 55], cut: [50, 12.5] }, { z: [-54, -15], cut: [50, 12] }], fins: [38, 150, 50], edge: 'check', folds: [[0.28, 0.66], [0.72, 0.94]], pipes: { n: 6, sp: 17, zig: 8, tip: 6, cap: 1 }, base: { w: 42, d: 40, h: 15 },
    cover: agBadge(11.2, 13),
    fans: [{ at: 'mid', size: 120, bot: 34, look: 'fk120-argb' }, { at: 'front', size: 120, bot: 34, look: 'fk120-argb' }],
  }),
  'ag620-digital-argb': T({
    h: 161, w: 122, towers: [{ z: [15, 55], cut: [50, 12.5] }, { z: [-54, -15], cut: [50, 12] }], fins: [38, 150, 50], edge: 'check', folds: [[0.28, 0.66], [0.72, 0.94]], pipes: { n: 6, sp: 17, zig: 8, tip: 6, cap: 1 }, base: { w: 42, d: 40, h: 15 },
    cover: agScreen,
    fans: [{ at: 'mid', size: 120, bot: 34, look: 'fk120-argb' }, { at: 'front', size: 120, bot: 34, look: 'fk120-argb' }],
  }),
  'ag400-plus': T({ ...AG400, fans: [AK_FAN('front', 30), AK_FAN('back', 30)] }),

  // ----- be quiet! -----
  'pure-rock-2': T({
    h: 155, w: 121, towers: one(-31, 31), fins: [37, 150, 56], edge: 'wave', folds: [[0.2, 0.8]], pipes: { n: 4, pins: [[39, -20], [39, -7], [39, 7], [39, 20]], tip: 5, cap: 1, copper: 1 }, base: { w: 40, d: 40, h: 23 },
    cover: (c) => c.art('pure rock 2', 60, 14, c.top + 0.62, 0, beQuiet(28, '#17181b')),
    fans: [{ at: 'front', size: 120, bot: 34, look: 'pure-wings-2' }],
  }),
  // The slim ones from be quiet!'s scaled side, front and top pictures.
  'pure-rock-slim-2': T({
    h: 135, w: 97, towers: one(-34, 23), fins: [39.5, 129, 44], edge: 'wave', folds: [[0.39, 0.57]], pipes: { n: 3, pins: [[33, -23], [33, -7], [33, 9.5]], tip: 5, cap: 1, copper: 1 }, base: { w: 36, d: 46, h: 13, finned: 1 },
    cover: (c) => c.art('pure rock slim 2', 40, 10, c.top + 0.62, -5, beQuiet(27, '#17181b')),
    fans: [{ at: 'front', size: 92, bot: 38, look: 'pure-wings-2' }],
  }),
  'pure-rock-slim-3': T({
    h: 127, w: 100, metal: 'silver', towers: one(-38, 10.5), fins: [33, 120.5, 46], edge: 'wave', folds: [[0, 0.22], [0.33, 0.66], [0.77, 0.97]], pipes: { n: 3, pins: [[37.5, -27], [27, -15], [37.5, -2.5]], tip: 6 }, base: { w: 36, d: 38, h: 13 },
    // The top fin alone is black.
    cover: (c) => {
      const x = c.w / 2 - 0.6;
      c.k.put('top plate', 'cover', level([[-x, -38.2], [x, -38.2], [x, 11], [-x, 11]], c.top + 0.4, c.top + 1.4, 0.3));
      c.art('pure rock slim 3', 40, 10, c.top + 1.46, -14, beQuiet(25, '#8d9197'));
    },
    fans: [{ at: 'front', size: 100, bot: 19, look: 'pure-rock-slim-3' }],
  }),
  'dark-rock-slim': T({
    h: 159, w: 127, towers: one(-26.5, 23.5), fins: [37, 154.5, 48], edge: 'wave', folds: [[0.28, 0.5]], pipes: { n: 4, pins: [[49, -13], [49, 3], [32, -7], [32, 9]], tip: 4, cap: 1, dark: 1 }, base: { w: 40, d: 40, h: 19, finned: 1 },
    cover: raisedName(40, '#e9ebee', 'cover'),
    fans: [{ at: 'front', size: 120, d: 22, bot: 36, look: 'silent-wings-3', noClip: 1 }],
  }),
  'shadow-rock-slim-2': T({
    h: 161, w: 130, towers: one(-27, 25), fins: [38, 156, 50], edge: 'wave', pipes: { n: 4, pins: [[50, -13], [27, -13], [27, 13], [50, 13]], tip: 5, cap: 1, copper: 1 }, base: { w: 40, d: 40, h: 19, finned: 1 },
    cover: raisedName(44, '#17181b', 'fin'),
    fans: [{ at: 'front', size: 135, d: 22, bot: 24.5, look: 'shadow-wings-2' }],
  }),
  'pure-rock-3': T(PURE3),
  'pure-rock-3-lx': T({ ...PURE3, fans: [{ at: 'front', size: 120, bot: 30, look: 'light-wings-lx' }] }),
  'pure-rock-pro-3': T(PUREPRO3),
  'pure-rock-pro-3-lx': T({ ...PUREPRO3, fans: [{ at: 'mid', size: 120, bot: 31, look: 'light-wings-lx' }, { at: 'front', size: 120, bot: 31, look: 'light-wings-lx' }] }),
  'dark-rock-5': T({
    h: 161, w: 136, towers: one(-38, 38), fins: [37, 150, 48], edge: 'wave', folds: [[0.3, 0.42], [0.58, 0.7]], pipes: { n: 6, pins: pins(6, 48, 32, 9) }, base: { w: 44, d: 44, h: 18, finned: 1 },
    cover: darkRock('', rock5Top),
    fans: [{ at: 'front', size: 120, bot: 38, look: 'silent-wings-4', noClip: 1 }],
  }),
  'dark-rock-pro-5': T({
    h: 168, w: 136, towers: tw(48.5, 27), fins: [37, 162, 45], edge: 'wave', folds: [[0.12, 0.3], [0.5, 0.68]], pipes: { n: 7, sp: 15 }, base: { w: 48, d: 40, h: 20, finned: 1 },
    cover: darkRock('DARK ROCK|PRO 5', pro5Top),
    fans: [{ at: 'mid', size: 135, bot: 26, look: 'silent-wings-4', noClip: 1 }, { at: 'front', size: 120, bot: 38, look: 'silent-wings-4' }],
  }),
  'dark-rock-elite': T({
    h: 168, w: 136, towers: [{ z: [13.5, 62], cut: [63, 48.5] }, { z: [-62, -13.5] }], fins: [37, 162, 45], edge: 'wave', folds: [[0.12, 0.3], [0.5, 0.68]], pipes: { n: 7, sp: 15 }, base: { w: 48, d: 40, h: 20, finned: 1 },
    cover: darkRock('DARK ROCK|ELITE', eliteTop),
    fans: [{ at: 'mid', size: 135, bot: 26, look: 'silent-wings-4', noClip: 1 }, { at: 'front', size: 135, bot: 32, look: 'silent-wings-elite', noClip: 1 }],
  }),
  // From be quiet!'s scaled side, front and top pictures.
  'dark-rock-6': T({
    h: 162, w: 126, towers: one(-53.6, 16.3), fins: [36, 149.6, 46], edge: 'wave', folds: [[0.3, 0.42], [0.58, 0.7]], pipes: { n: 6, pins: pins(6, 45, 30, 9).map(([x, z]) => [x, z - 18.6]) }, base: { w: 40, d: 41, h: 18, finned: 1 },
    cover: darkRock6({ z: [-56.4, 16.4], plate: [25.5, -3.8], rim: [31, 11.8], panel: [[-46.2, 64.4], [-46.2, 135.8], [-9.9, 135.8], [-3, 144], [16.4, 144], [16.4, 56.6], [-3.5, 56.6], [-14.5, 64.4]], tab: [64.4, 135.8], name: [['DARK ROCK', 41, -15, 99.9]] }),
    shroud: { w: 139, h: 136.7, top: [12.5, 9.5], bottom: [31, 26], open: 65.9 },
    fans: [{ at: 'front', size: 135, d: 28, bot: 26.5, look: 'dark-rock-6', noClip: 1 }],
  }),
  'dark-rock-pro-6': T({
    h: 169, w: 126, towers: [{ z: [15.8, 60], cut: [60, 13] }, { z: [-60.8, -15.8] }], fins: [38, 157, 48], edge: 'wave', folds: [[0.12, 0.3], [0.5, 0.68]], pipes: { n: 7, sp: 15 }, base: { w: 42, d: 38, h: 20, finned: 1 },
    cover: darkRock6({ z: [-62.7, 60], plate: [27.3, 34.4], rim: [32.7, 54], panel: [[-55.8, 72.5], [-55.8, 132.2], [-1.6, 132.2], [27.8, 152.9], [60, 152.9], [60, 60.1], [14.9, 60.1], [-0.7, 72.5]], tab: [72.5, 132.2], name: [['DARK ROCK', 64, 1.1, 108], ['PRO', 22, 1.1, 97.5]] }),
    shroud: { w: 140, h: 122.6, top: [8, 8.5], bottom: [8, 16], open: 59.6 },
    fans: [{ at: 'mid', size: 135, bot: 24, look: 'silent-wings-4', noClip: 1 }, { at: 'front', size: 120, bot: 47.7, look: 'dark-rock-pro-6', noClip: 1 }],
  }),

  // ----- others -----
  'freezer-36': T(F36),
  'freezer-36-argb': T({ ...F36, fans: [{ at: 'front', size: 120, bot: 38.5, look: 'p12-max-argb', noClip: 1 }, { at: 'back', size: 120, bot: 38.5, look: 'p12-max-argb', noClip: 1 }] }),
  'hyper-212': T(HYPER),
  // Measured from straight-on front, side and top pictures.
  'hyper-212-3dhp': T({
    h: 158, w: 130, towers: one(-31, 26), fins: [32.5, 150.5, 54], edge: 'wave', folds: [[0.33, 0.67]], pipes: { n: 4, pins: [[37, -13.5], [13, -4.5], [13, 4], [37, 13.7]], tip: 3 }, base: { w: 35, d: 38, h: 12 },
    // A folded plate over the pipe ends, its four corners drawn out and cut at an angle.
    cover: (c) => {
      const half: P[] = [[49.6, -29.7], [49.6, -32.5], [61.5, -32.5], [66.5, -24.4], [66.5, 16], [61.5, 27.4], [52, 27.4], [49.6, 21.6]];
      const pts: P[] = [...half, ...half.map(([x, z]) => [-x, z] as P).reverse()];
      c.k.put('cover0', 'cover', level(pts, c.h - 1.8, c.h, 0.5));
      for (const s of [1, -1]) c.k.put('cover0', 'cover', bar(s * 65 - 1, s * 65 + 1, c.top + 1, c.h - 1.2, -23, 15));
      c.art('hyper 212 3dhp', 24, 24, c.h + 0.06, 0, (g) => {
        g.rotate(Math.PI / 2);
        coolerMaster(22, '#6d6f73')(g);
      });
    },
    fans: [{ at: 'front', size: 120, bot: 33, look: 'mobius-120' }],
  }),
  'hyper-212-halo': T({
    ...HYPER, h: 154, cover: haloTop(24),
    fans: [{ at: 'front', size: 120, bot: 28, look: 'mf120-halo2' }],
  }),
  // Two towers of the same, measured from the maker's straight-on side picture.
  'hyper-622-halo': T({
    h: 157, w: 125, towers: [{ z: [15.3, 57.6], cut: [57.6, 10.4] }, { z: [-57, -14.9], cut: [57.6, 10.4] }], fins: [34.6, 148.3, 50], edge: 'wave', folds: [[0.4, 0.54]], pipes: { n: 6, sp: 17 }, base: { w: 42, d: 36, h: 14 }, cover: haloTop(20.6),
    fans: [{ at: 'mid', size: 120, bot: 28.8, look: 'mf120-halo2' }, { at: 'front', size: 120, bot: 28.8, look: 'mf120-halo2' }],
  }),
  // Bare fins with the pipe ends standing out; measured from the maker's straight-on side pictures.
  'hyper-620s': T({
    h: 154.9, w: 123, towers: [{ z: [14, 56.4], cut: [59, 11] }, { z: [-59, -15.5], cut: [59, 11] }], fins: [35.5, 150, 51], edge: 'check', folds: [[0.42, 0.62]], pipes: { n: 6, sp: 16, tip: 4.5 }, base: { w: 42, d: 36, h: 14 },
    fans: [{ at: 'mid', size: 120, bot: 28, look: 'sickleflow-argb' }, { at: 'front', size: 120, bot: 28, look: 'sickleflow-argb' }],
  }),
  'hyper-212-spectrum': T({
    ...HYPER, w: 120, towers: one(-24.4, 23.4), fins: [33, 145, 47], folds: [[0.35, 0.67]], pipes: { n: 4, pins: [[46, -12.7], [28, -4], [28, 4], [46, 11.6]], tip: 6.6 },
    cover: (c) => c.art('hyper spectrum', 24, 24, c.top + 0.56, 0, hexagon(20, '#8a8f95', 0.7)),
    fans: [{ at: 'front', size: 120, bot: 30, look: 'sickleflow-argb' }],
  }),
  // A brushed plate, each pipe end in a black well under a metal cap.
  'hyper-212-be': T({
    h: 158.8, w: 116.5, towers: one(-25.5, 25.5), fins: [36, 151.6, 57], edge: 'flat', folds: [[0.3, 0.7]], base: { w: 38, d: 38, h: 14 },
    pipes: { n: 4, pins: [[34.3, -12.5], [46.9, -4.2], [34.3, 4.2], [46.9, 12.5]], pins2: [[46.7, -12.5], [34.4, -4.2], [46.7, 4.2], [34.4, 12.5]], tip: 6.6, cap: 1, dark: 1 },
    cover: (c) => {
      c.k.put('cover0', 'cover', level(rect(58.4, -25.6, 25.6, 0.8), c.top + 0.6, 154.5, 0.3));
      c.art('hyper black edition', 116, 50.6, 154.56, 0, (g) => {
        g.fillStyle = '#3b3836';
        g.fillRect(-57.6, -25, 115.2, 50);
        for (let i = 0; i < 100; i++) {
          g.fillStyle = i % 3 ? '#454240' : '#322f2e';
          g.fillRect(-57.6 + ((i * 37) % 60), -25 + i * 0.5, 40 + ((i * 53) % 55), 0.16);
        }
        for (const [x, z] of [[34.3, -12.5], [46.9, -4.2], [34.3, 4.2], [46.9, 12.5], [-46.7, -12.5], [-34.4, -4.2], [-46.7, 4.2], [-34.4, 12.5]] as P[]) moved(x, z, dot(6.1, '#0a0a0b'))(g);
        for (const [x, z] of [[-46.7, 17], [46.5, -17]] as P[]) moved(x, z, both(dot(4.2, '#0a0a0b'), dot(2.8, '#2c2b2b')))(g);
        moved(0, 0, both(hexagon(26, '#0e0e0f', 3), coolerMaster(27.5, '#aeaba7')), 90)(g);
      });
    },
    fans: [{ at: 'front', size: 120, bot: 30, look: 'silencio-120' }],
  }),
  // Closed in: a lid from front to back, a frame round the fan at each end and a rail up each corner.
  'hyper-612-apex': T({
    h: 159, w: 120, towers: one(-21.5, 21.5), fins: [35, 148, 52], edge: 'flat', folds: [[0.42, 0.58]], pipes: { n: 6, pins: [[52, -15], [38, -9], [24, -3], [24, 3], [38, 9], [52, 15]], tip: 2 }, base: { w: 42, d: 40, h: 14 },
    cover: (c) => {
      const [x, z] = [63.5, 57];
      const lid = (y0: number, y1: number, z0: number, z1: number) => c.k.put('cover0', 'cover', level(z0 < 0 && z1 < 0 ? [[-x + 4, z0], [x - 4, z0], [x, z0 + 4], [x, z1], [-x, z1], [-x, z0 + 4]] : [[-x, z0], [x, z0], [x, z1 - 4], [x - 4, z1], [-x + 4, z1], [-x, z1 - 4]], y0, y1, 0.9));
      lid(151, c.h, -z, -27.4);
      lid(151, c.h, -26.8, z);
      // Over tall memory the front frame and its posts stop short, their opening cut through at the bottom.
      const R = 58.6;
      const frame = (low: number) => {
        const open = low > 90 - R;
        const a = Math.asin(Math.min(1, (90 - low) / R));
        const arc = Array.from({ length: 41 }, (_, i) => { const t = -a + ((Math.PI + 2 * a) * i) / 40; return [R * Math.cos(t), 90 + R * Math.sin(t)] as P; });
        const f = shapeOf([[-x + 0.6, low + 4], [-x + 5, low], ...(open ? arc.reverse() : []), [x - 5, low], [x - 0.6, low + 4], [x - 0.6, 150.6], [22, 150.6], [18, 155], [-18, 155], [-22, 150.6], [-x + 0.6, 150.6]]);
        if (!open) {
          const hole = new THREE.Path();
          hole.absarc(0, 90, R, 0, Math.PI * 2, true);
          f.holes.push(hole);
        }
        return block(f, 48.4, 56.6, 48, 0.8);
      };
      const low = c.ram && c.ram.z < z ? Math.max(28, c.ram.top + 2.5) : 28;
      c.k.put('cover1', 'rim', frame(low));
      c.k.put('cover2', 'rim', frame(28).rotateY(Math.PI));
      for (const s of [1, -1]) {
        const rail = (part: string, y0: number, y1: number, z0: number, z1: number) => c.k.put(part, 'cover', bar(s * 62 - 1.4, s * 62 + 1.4, y0, y1, z0, z1));
        rail('cover1', low + 2, 151, 44, 48.6);
        rail('cover2', 30, 151, -48.6, -44);
        rail('cover2', 30, 34, -48.4, Math.min(48.4, c.ram ? c.ram.z - 1 : 99));
        rail('cover2', 34, 151, -30, -26);
      }
      c.art(`hyper 612 ${c.white}`, 120, 24, c.h + 0.06, 42, moved(-46, 0, hexagon(19, c.white ? '#a9adb3' : '#6c6f74', 0.7), 90));
    },
    fans: [{ at: 'back', size: 120, bot: 30, look: 'mobius-120', noClip: 1 }, { at: 'front', size: 120, bot: 30, look: 'mobius-120', noClip: 1 }],
  }),
  // Two brushed plates bent down along their edges and a lower bridge with the badge between them.
  ma824: T({
    h: 165.6, w: 148, towers: [{ z: [7.7, 57.8], cut: [65.8, 20] }, { z: [-73.5, -27.3] }], fins: [44, 156, 56], edge: 'flat', folds: [[0.16, 0.28], [0.72, 0.84]], pipes: { n: 8, sp: 17, zig: 5.8, tip: 6 }, base: { w: 54, d: 42, h: 14 }, darkArms: 1,
    cover: (c) => {
      const bent = (pts: P[], half: number) => c.k.put('cover0', 'cover', plate([...pts, ...pts.map(([z, y]) => [z, y - 1.6] as P).reverse()], -half, half, 0.2).rotateY(-Math.PI / 2));
      bent([[-77.4, 160], [-71.8, 165.4], [-29.8, 165.4], [-20.3, 158.8]], 75);
      bent([[5.3, 158.8], [14, 165.4], [52.5, 165.4], [57.8, 160]], 75);
      bent([[-22, 158.7], [7, 158.7]], 46);
      for (const [z0, z1] of [[-71.8, -29.8], [14, 52.5]] as const) {
        const m = (z0 + z1) / 2;
        c.art(`ma824 brushed ${m}`, 148, z1 - z0, 165.46, m, (g) => {
          for (let i = 0; i < 80; i++) {
            g.fillStyle = i % 2 ? '#2f3033' : '#1c1d1f';
            g.fillRect(-74 + ((i * 41) % 70), (z0 - z1) / 2 + ((z1 - z0) * i) / 80, 60 + ((i * 29) % 50), 0.18);
          }
        });
        c.k.put('cover0', 'rim', new THREE.CylinderGeometry(4.6, 5, 1.2, 28).translate(0, 165.4, m));
        c.art(`ma824 screw ${m}`, 10, 10, 166.04, m, (g) => {
          line(g, [[-3, 0], [3, 0]], 1.5, '#17181a');
          line(g, [[0, -3], [0, 3]], 1.5, '#17181a');
        });
      }
      c.art('ma824', 30, 30, 158.8, -7.5, moved(0, 0, both(hexagon(25, '#0d0e0f', 3), coolerMaster(25, '#b9bcc0')), 90));
    },
    fans: [{ at: 'mid', size: 135, d: 26, bot: 21, look: 'mobius-navy', noClip: 1 }, { at: 'front', size: 120, bot: 37.5, look: 'mobius-navy' }],
  }),
  // The small one with a 92 mm fan on a plate, two bent arms holding it round the fins.
  'hyper-411': T({
    h: 136, w: 86, towers: one(-36.5, 20.4), fins: [31.4, 124.6, 39], edge: 'flat', folds: [], pipes: { n: 4, pins: [[30, -26.4], [30, -14.3], [30, -2.1], [30, 10]], tip: 11 }, base: { w: 40, d: 36, h: 12 },
    cover: (c) => {
      c.k.put('cover0', 'cover', level([[-40, 19.6], [-43, -26], [-32, -36], [32, -36], [43, -26], [40, 19.6]], c.top + 0.6, c.top + 1.4));
      for (const e of [1, -1]) {
        const arm = plate([[19.6, 125], [-0.2, 104], [-0.2, 52], [19.6, 30.5], [19.6, 54.6], [11.8, 61], [11.8, 94.5], [19.6, 101]], 0, 1.4, 0.4).rotateY(-Math.PI / 2);
        c.k.put('cover0', 'cover', arm.translate(e > 0 ? 45.4 : -44, 0, 0));
      }
      c.art('hyper 411', 86, 54, c.top + 1.46, -8, (g) => {
        for (const e of [1, -1]) line(g, [[e * 17.5, -27], [e * 17.5, 27]], 2.4, '#3c3f45');
        moved(0, -2, hexagon(15, '#8a8d93', 0.5), 90)(g);
      });
    },
    fans: [{ at: 'front', size: 92, bot: 32, look: 'cm-92', noClip: 1 }],
  }),
  'frozn-a620': T({
    h: 157, w: 120, towers: tw(40, 30, [57, 10]), fins: [40, 152, 52], edge: 'wave', folds: TR_FOLD, pipes: { n: 6, sp: 17 }, base: { w: 46, d: 40, h: 15 },
    // Plastic caps that wrap over the top fins, each with a dark sticker let into it.
    cover: eachTop((c, t, i) => {
      c.k.put(`cover${i}`, 'cover', level(rect(60.6, t.z[0] - 0.5, t.z[1] + 0.5, 1.6), c.h - 11, c.h, 0.5));
      const d = deep(t);
      c.art(`frozn a620 ${Math.round(d)}`, 119, d - 1, c.h + 0.06, mid(t), (g) => {
        const [x, y] = [57.5, d / 2 - 2.5];
        fill(g, [[-x, -y], [x - 3, -y], [x, -y + 3], [x, y], [-x, y]], '#1a1b1e');
        line(g, [[-x, -y], [x - 3, -y], [x, -y + 3], [x, y], [-x, y], [-x, -y]], 0.5, '#4b4e54');
        const ink = '#4a4d53';
        for (const [at, w] of [[17, 0.8], [23, 2], [28, 0.8]] as const) line(g, [[at, y - 1], [at + 27, -y + 1]], w, ink);
        line(g, [[33, y - 2], [55.5, y - 2], [55.5, -y + 5], [33, y - 2]], 0.7, ink);
        for (let j = 0; j < 4; j++) line(g, [[47 + j * 2.2, y - 4 - j * 3], [48.6 + j * 2.2, y - 5.6 - j * 3]], 0.9, ink);
        for (let j = 0; j < 9; j++) line(g, [[-4 + j * 3, -y + 4.6], [-2.6 + j * 3, -y + 2.4]], 0.9, ink);
        for (const [out, col] of [[0.35, '#4b4e54'], [0, '#060708']] as const) moved(-49 + out, out, word('FROZN', 23, 0, col, '600'), 90)(g);
      });
    }),
    fans: [{ at: 'mid', size: 120, bot: 30, look: 'id-a620' }, { at: 'front', size: 120, bot: 34, look: 'id-a620' }],
  }),
  'frozn-a410': T(FROZN_410),
  'frozn-a610': T(FROZN_610),
  'frozn-a620-black': T(FROZN_620),
  'frozn-a410-argb': froznArgb(FROZN_410),
  'frozn-a610-argb': froznArgb(FROZN_610),
  'frozn-a620-argb': froznArgb(FROZN_620),
  // Two offset towers and two 140 mm fans that stand taller than the caps.
  'frozn-a720': T({
    h: 163, w: 139, towers: [{ z: [17.3, 63.5], cut: [54, 16.5] }, { z: [-63, -16.2], cut: [54, 16.5] }], fins: [40, 147.5, 48], edge: 'wave', folds: TR_FOLD, pipes: { n: 7, sp: 18 }, base: { w: 46.4, d: 40, h: 13 }, cover: froznTop(false, 4.4),
    fans: [{ at: 'mid', size: 140, bot: 23, look: 'id-a720' }, { at: 'front', size: 140, bot: 23, look: 'id-a720' }],
  }),
  'is-67': L({
    h: 67, shape: 'arch', drop: [12.5, 32.5], fan: { size: 120, look: { black: 'id-is67', white: 'id-is67' } },
    arch: { x: 57, z: [-68.6, 30.3], low: [44.2, -43.5], fan: -8.6, base: [43.3, 40, 13], bend: 43, end: 1.2, pipes: [[-44, 6, 0], [-14.5, 19, 1], [-4, 6, 0], [13, 19, 1], [32, 6, 0], [41, 19, 1]] },
  }),
  // The pipes come up in a zigzag, turned half round from one end to the other (the maker's picture from above).
  'se-214': T({
    h: 150, w: 120, towers: one(-24, 24), fins: [36, 140.5, 52], edge: 'zig', folds: [[0.3, 0.7]],
    pipes: { n: 4, pins: [[47, -3.8], [47, 10.8], [30.6, -10.4], [30.6, 3.8]], pins2: [[47, -10.4], [47, 3.8], [30.6, -3.8], [30.6, 10.8]], tip: 8, cap: 1, dark: 1 },
    base: { w: 42, d: 44, h: 14 },
    // A brushed plate, its middle standing higher between two slots.
    cover: (c) => {
      c.k.put('cover0', 'cover', level(rect(60, -24.4, 24.4, 0.6), c.top + 0.6, c.top + 2), level(rect(21, -24.4, 24.4, 0.6), c.top + 1.8, c.top + 5, 0.4));
      const brushed = (w: number, seed: number): Draw => (g) => {
        for (let j = 0; j < 90; j++) line(g, [[-w / 2, -23.6 + j * 0.53], [w / 2, -23.6 + j * 0.53]], 0.22, (j * seed) % 5 < 2 ? '#4a4c51' : '#1c1d20');
      };
      c.art('se214 mid', 40.6, 47.6, c.top + 5.06, 0, brushed(40.6, 7));
      c.art('se214', 119, 47.6, c.top + 2.06, 0, both(brushed(119, 3), ...[1, -1].map((s): Draw => (g) => line(g, [[s * 23, -24], [s * 23, 24]], 3.4, '#050607'))));
      screws(c, 'cover0', [[37, 0.2], [-37, 0.2]], c.top + 1.9, 1.6);
    },
    fans: [{ at: 'front', size: 120, bot: 27, look: 'id-214' }],
  }),
  // The tower stands back from the memory, and 5 mm up from the graphics card.
  'mugen-6': T({
    h: 154, w: 132, lean: 5, towers: one(-62.5, 17.5, [49.5, 8.7]), fins: [37.5, 151, 50], edge: 'zig', pipes: { n: 6, pins: [[44, -41], [30, -31], [44, -21], [30, -12], [44, -3.5], [30, 5]] }, base: { w: 39, d: 40, h: 15 },
    // A thin plate with a slot for the screwdriver and the maker's mark pressed in beside it.
    cover: slab('mugen 6', { inset: [15, 9], screw: 'cover', bevel: 0.3, draw: (_, d) => (g) => {
      for (const s of [1, -1]) for (const e of [1, -1]) line(g, [[s * 38, e * (d / 2 - 5)], [s * 62, e * (d / 2 - 5)]], 0.6, '#0b0c0e');
      fill(g, soft(8, d / 2 - 26, d / 2 - 19, 3.4), '#050607');
      moved(0, d / 2 - 10, crossedScythes(17, '#0a0b0d'))(g);
    } }),
    fans: [{ at: 'front', size: 120, bot: 32, look: 'wonder-tornado' }, { at: 'back', size: 120, bot: 32, look: 'wonder-tornado' }],
  }),
  'fuma-3': T({
    h: 154, w: 120, lean: 6, towers: [{ z: [13.5, 43.5] }, { z: [-69, -13.5], cut: [52, 26] }], fins: [40, 150, 50], edge: 'zig', folds: [[0.3, 0.7]], pipes: { n: 6, sp: 17 }, base: { w: 44, d: 40, h: 15 },
    // Tall caps that wrap down over the ends of the top fins.
    cover: eachTop((c, t, i) => {
      c.k.put(`cover${i}`, 'cover', level(soft(61, t.z[0] - 0.6, t.z[1] + 0.6, 5), c.h - 9, c.h, 1.6));
      for (const s of [1, -1]) c.k.put(`cover${i}`, 'cover', bar(s > 0 ? 60 : -61.4, s > 0 ? 61.4 : -60, c.h - 25, c.h - 4, t.z[0] + 4, t.z[1] - 4));
      c.art('fuma', 30, 24, c.h + 0.06, mid(t), (g) => {
        for (const s of [1, -1]) line(g, [[s * 8, -9], [-s * 5, 6], [-s * 8, 9]], 1.2, '#0a0b0d');
      });
    }),
    fans: [{ at: 'mid', size: 120, d: 26, bot: 30, look: 'kaze-flex' }, { at: 'front', size: 120, d: 15, bot: 32, look: 'kaze-flex' }],
  }),

  // ----- Noctua -----
  'nh-d15': T(D15),
  'nh-d15s': T({ ...D15, lean: 9, fans: [D15.fans[0]!] }),
  'nh-d15-g2': T({
    h: 168, w: 150, lean: 11, towers: [{ z: [14.5, 60], cut: [50, 25] }, { z: [-67, -14.5], cut: [50, 32] }], fins: [40, 163, 60], edge: 'saw', folds: NOC_FOLD, pipes: { n: 8, sp: 14.5, tip: 5 }, base: { w: 58, d: 40, h: 13 }, cover: noctuaTop(),
    fans: [{ at: 'mid', size: 140, bot: 26, look: 'noctua', round: 1 }, { at: 'front', size: 140, bot: 26, look: 'noctua', round: 1 }],
  }),
  'nh-d12l': T({
    h: 145, w: 125, towers: [{ z: [14.5, 65.5] }, { z: [-47.5, -14.5] }], fins: [37, 139, 38], edge: 'saw', folds: NOC_FOLD, pipes: { n: 5, sp: 20, tip: 6 }, base: NOC_BASE, cover: noctuaTop(),
    fans: [{ at: 'mid', size: 120, bot: 23, look: 'noctua', round: 1 }],
  }),
  'nh-d9l': T({
    h: 110, w: 95, towers: tw(33, 29), fins: [32, 103, 35], edge: 'saw', folds: NOC_FOLD, pipes: { n: 4, sp: 20, tip: 6 }, base: NOC_BASE, cover: noctuaTop('noctua', 18),
    fans: [{ at: 'mid', size: 92, bot: 16, look: 'noctua' }],
  }),
  'nh-u14s': T({
    h: 165, w: 150, towers: one(-26, 26), fins: [33, 153, 57], edge: 'saw', folds: NOC_FOLD, pipes: { n: 6, pins: pins(6, 56, 34, 7), tip: 6 }, base: NOC_BASE, cover: noctuaTop(),
    fans: [{ at: 'front', size: 140, bot: 25, look: 'noctua' }],
  }),
  'nh-u12a': T({
    h: 158, w: 125, towers: one(-35, 23), fins: [36, 151, 50], edge: 'saw', folds: [[0.06, 0.2], [0.24, 0.76], [0.8, 0.94]], pipes: { n: 7, pins: pins(7, 46, 28, 6.6).map(([x, z]) => [x, z - 6] as P), tip: 6 }, base: { w: 44, d: 44, h: 13 }, cover: noctuaTop(),
    fans: [{ at: 'front', size: 120, bot: 35, look: 'noctua' }, { at: 'back', size: 120, bot: 35, look: 'noctua' }],
  }),
  'nh-u12s': T(U12S),
  'nh-u12s-redux': T({
    ...U12S, fins: [35, 151, 50], pipes: { n: 4, pins: pins(4, 46, 27, 8.6), tip: 6 },
    cover: (c) => c.art('redux', 50, 18, c.top + 0.62, 0, both(pressed('REDUX', 30, false, -2), pressed('by noctua', 14, false, 5))),
  }),
  'nh-u9s': T({
    h: 125, w: 95, towers: one(-46.75, 21.75), fins: [31, 118.5, 43], edge: 'saw', folds: [[0.06, 0.16], [0.42, 0.56], [0.74, 0.86]], pipes: { n: 5, pins: [[38, 10], [24, 0], [38, -12], [24, -24], [38, -36]], tip: 6 }, base: NOC_BASE, cover: noctuaTop('noctua', 18),
    fans: [{ at: 'front', size: 92, bot: 29, look: 'noctua' }],
  }),
  'nh-l9a': F({ h: 37, w: 114, z: [-46, 46], y: [7, 22.5], n: 67, pipes: 2, stack: 'side', fan: { size: 92, d: 14 } }),
  'nh-l9i': F({ h: 37, w: 95, z: [-46, 46], y: [7, 22.5], n: 54, pipes: 2, stack: 'side', fan: { size: 92, d: 14 } }),
  'nh-l9x65': F({ h: 65, w: 95, z: [-46, 46], y: [16, 50.5], n: 50, pipes: 4, stack: 'side', fan: { size: 92, d: 14 } }),
  'nh-l12s': F({ h: 86, w: 128, z: [-34, 94], y: [44.5, 70], n: 58, pipes: 4, stack: 'deep', fan: { size: 120, d: 15, under: 1 } }),
  'nh-l12sx77': F({ h: 93, w: 128, z: [-28, 88], y: [51.5, 77], n: 55, pipes: 6, stack: 'deep', fan: { size: 120, d: 15, under: 1 } }),
  'dark-rock-tf-2': {
    kind: 'top', h: 134, w: 136, z: [-53, 81], y: [72, 107], n: 52, low: { half: [40, 48], z: [-42, 29], y: [21, 46], n: 30 }, base: { w: 44, d: 40, h: 16 },
    pipes: [[-49, 89], [-30, 89], [-12, 89], [12, 89], [30, 89], [49, 89]], bend: -72, loop: [32, 46], end: { t: 6.5, painted: 1 },
    fans: [{ size: 135, d: 25, top: 134, z: 20, look: 'bq-tf' }, { size: 135, d: 22, top: 71, z: 17, look: 'bq-tf' }],
  },
  'shadow-rock-tf-2': {
    kind: 'top', h: 112, w: 137, z: [-25, 104], y: [42, 87], n: 54, low: { half: [22, 40], z: [-20, 22], y: [15, 42], n: 17 }, base: { w: 46, d: 44, h: 14 },
    pipes: [[-51, 62], [-28, 70], [0, 46], [28, 70], [51, 62]], bend: -46, end: { t: 1, caps: 7 },
    fans: [{ size: 135, d: 22, top: 112, z: 40, look: 'bq-tf' }],
  },
  'shadow-rock-lp': {
    kind: 'top', h: 75, w: 121, z: [-19, 86], y: [30.6, 49], n: 50, low: { half: [36, 36], z: [-35, 28], y: [19, 27.5], n: 32 }, base: { w: 42, d: 40, h: 13.5 },
    pipes: [[-50, 38], [-22, 38], [22, 38], [50, 38]], bend: -41, loop: [24, 43], end: { t: 1, caps: 4.5 },
    fans: [{ size: 120, d: 25, top: 75, z: 26, look: 'pure-wings-2' }],
  },
  // Its pipes are flattened into the plate under the fins.
  'pure-rock-lp': {
    kind: 'top', h: 45, w: 92, z: [-45, 44.6], y: [11, 29.8], n: 48, base: { w: 38, d: 38, h: 11 },
    pipes: [], bend: 0, end: { t: 1, painted: 1 },
    fans: [{ size: 92, d: 15, top: 45, z: 0, look: 'bq-lp', screwed: 1 }],
  },
  'nh-p1': { kind: 'plates', h: 158, w: 154, z: [-98, 38], bot: 38, n: 13, base: { w: 44, d: 40, h: 14 }, pipes: [[71, 91], [49, 99], [21, 107], [-6, 111], [-34, 111], [-66, 106]] },
  'nh-c14s': F({ h: 142, w: 140, z: [-42, 103], y: [70, 115], n: 66, pipes: 6, stack: 'deep', fan: { size: 140, d: 25 } }),
};

/** Height of the underside of the base over the board, on top of the processor. */
const SEAT = 5.5;
const PIPE_R = 3;

/** The base on the processor with its mounting bar and two sprung screws. `along` is the way the bar runs. */
function base(k: Kit, b: TowerSpec['base'], along: 'x' | 'z', dark = false) {
  k.put('base', 'base', bar(-b.w / 2, b.w / 2, SEAT, SEAT + 3, -b.d / 2, b.d / 2), bar(-b.w / 2 + 1, b.w / 2 - 1, SEAT + 3, b.h, -b.d / 2 + 1, b.d / 2 - 1));
  if (b.finned) for (let i = 0; i < 9; i++) k.put('base', 'base', bar(-b.w / 2 + 1, b.w / 2 - 1, b.h, b.h + 5, -b.d / 2 + 2 + (i * (b.d - 5)) / 8, -b.d / 2 + 3.4 + (i * (b.d - 5)) / 8));
  const y = b.h - 1;
  const arm: P[] = [[-46, -5], [-24, -9], [24, -9], [46, -5], [46, 5], [24, 9], [-24, 9], [-46, 5]];
  k.put('base', dark ? 'spring' : 'screw', level(along === 'x' ? arm : arm.map(([a, c]) => [c, a] as P), y, y + 1.8));
  for (const s of [1, -1]) {
    const at = (g: THREE.BufferGeometry, up: number) => g.translate(along === 'x' ? s * 41 : 0, up, along === 'x' ? 0 : s * 41);
    k.put('base', 'spring', ...Array.from({ length: 4 }, (_, i) => at(new THREE.TorusGeometry(3.4, 0.6, 5, 14).rotateX(Math.PI / 2), y + 2.6 + i * 1.9)));
    k.put('base', 'screw', at(new THREE.CylinderGeometry(2, 2, 14, 12), y + 3), at(new THREE.CylinderGeometry(3.6, 3.6, 1.8, 16), y + 10.6));
  }
}

function tip(k: Kit, p: Pipes, x: number, z: number, top: number) {
  const h = p.tip;
  if (!h) return;
  if (p.cap) k.put('pipes', p.dark ? 'cover2' : 'screw', new THREE.CylinderGeometry(4.2, 4.2, h, 18).translate(x, top + h / 2, z));
  else k.put('pipes', 'pipe', new THREE.LatheGeometry([[3.1, 0], [3.1, h * 0.38], [2.5, h * 0.62], [1.3, h * 0.94], [0.01, h]].map(([r, y]) => new THREE.Vector2(r, y)), 14).translate(x, top, z));
}

function tower(k: Kit, s: TowerSpec, c: Ctx, room: CoolerRoom): CoolerFan[] {
  const { w } = s;
  const { lean } = c;
  const [bot, top, n] = s.fins;
  const x0 = -w / 2 + lean;
  const shift = (g: THREE.BufferGeometry) => (lean ? g.translate(lean, 0, 0) : g);

  // ----- fins -----
  const lowest = s.towers.map(() => top);
  s.towers.forEach((t, i) => {
    const outer = s.towers.length > 1 ? (i === 0 ? 1 : -1) : 0;
    const under = room.floor(x0, x0 + w, t.z[0], t.z[1]) + 1.5;
    const made = new Map<string, { z0: number; z1: number; y0: number; y1: number; fin: [THREE.BufferGeometry, THREE.BufferGeometry]; g: THREE.BufferGeometry[] }>();
    for (let j = 0; j < n; j++) {
      const y = bot + ((top - bot) * j) / (n - 1);
      if (y < under) continue;
      let [z0, z1] = t.z;
      if (t.cut && y < t.cut[0]) {
        if (outer > 0) z1 -= t.cut[1];
        else z0 += t.cut[1];
      }
      // Fins that would reach over the memory stop short of it, as makers cut theirs.
      if (room.ram && y < room.ram.top + 2) z1 = Math.min(z1, room.ram.z - 1.5);
      if (z1 - z0 < 14) continue;
      lowest[i] = Math.min(lowest[i]!, y);
      const key = `${z0.toFixed(1)} ${z1.toFixed(1)}`;
      let m = made.get(key);
      if (!m) made.set(key, (m = { z0, z1, y0: y, y1: y, fin: [false, true].map((odd) => level(finOutline(s.edge, w, z0, z1, odd), 0, 0.5)) as [THREE.BufferGeometry, THREE.BufferGeometry], g: [] }));
      m.y1 = y + 0.5;
      m.g.push(m.fin[Math.floor((n - j) / 8) % 2]!.clone().translate(lean, y, 0));
    }
    let q = 0;
    for (const m of made.values()) {
      const part = `tower${i}-${q++}`;
      const d = m.z1 - m.z0;
      const inset = { zig: 2, saw: 2.9, wave: 2.3, check: 2.7, flat: 1, flare: 4.6 }[s.edge];
      k.put(part, 'fin', ...m.g);
      // What shows between the fins: the dark inside of the stack.
      k.put(part, 'core', shift(bar(-w / 2 + (s.edge === 'flare' ? 6 : 1.1), w / 2 - (s.edge === 'flare' ? 6 : 1.1), m.y0 + 0.2, m.y1 - 0.2, m.z0 + inset, m.z1 - inset)));
      for (const [a, b] of s.folds ?? []) for (const e of [1, -1]) k.put(part, 'fold', shift(bar(e > 0 ? w / 2 - 1.8 : -w / 2 + 0.3, e > 0 ? w / 2 - 0.3 : -w / 2 + 1.8, m.y0, m.y1, m.z0 + d * a, m.z0 + d * b)));
      for (const f of m.fin) f.dispose();
    }
  });

  // ----- pipes and base -----
  const p = s.pipes;
  const yb = SEAT + 4.5;
  const two = s.towers.length > 1;
  base(k, s.base, two ? 'x' : 'z', !!s.darkArms || (c.finish === 'black' && s.metal !== 'silver'));
  for (let i = 0; i < p.n; i++) {
    const j = i - (p.n - 1) / 2;
    if (two) {
      const xb = j * Math.min(6.6, (s.base.w - 5) / p.n);
      const x = j * p.sp! + lean;
      s.towers.forEach((t, a) => {
        const dir = a === 0 ? 1 : -1;
        const at = mid(t) + (i % 2 ? 1 : -1) * (p.zig ?? 0);
        const z = dir > 0 ? Math.min(at, room.ram ? room.ram.z - 5 : Infinity) : at;
        k.put('pipes', 'pipe', tube([[xb, yb, 0], [xb, yb, dir * (s.base.d / 2 + 1)], [xb + (x - xb) * 0.3, yb, z], [x, Math.max(34, bot - 2), z], [x, top + 0.4, z]], PIPE_R, 10));
        tip(k, p, x, z, top + 0.4);
      });
    } else {
      const zb = j * Math.min(7, (s.base.d - 4) / p.n);
      for (const e of [1, -1]) {
        const [x, z] = ((e < 0 && p.pins2) || p.pins!)[i]!;
        k.put('pipes', 'pipe', tube([[0, yb, zb], [e * (s.base.w / 2 + 2), yb, zb], [e * (x - 3), 24, (zb + z) / 2], [e * x, bot - 1, z], [e * x, top + 0.4, z]], PIPE_R, 11));
        tip(k, p, e * x, z, top + 0.4);
      }
    }
  }

  // ----- cover -----
  s.cover?.(c);

  // ----- fans and their clips -----
  return s.fans.map((f) => {
    const d = f.d ?? 25;
    const first = s.towers[0]!;
    const last = s.towers[s.towers.length - 1]!;
    const z = f.at === 'mid' ? (first.z[0] + last.z[1]) / 2 : f.at === 'front' ? first.z[1] + d / 2 + 0.6 : last.z[0] - d / 2 - 0.6;
    let y = f.bot + f.size / 2;
    let tall: number | undefined;
    const ram = room.ram && z + d / 2 > room.ram.z ? room.ram : null;
    if (ram && f.bot < ram.top + 4) {
      if (room.rc && room.ramHt) {
        // The maker gives the memory height this fan clears as well as the cooler's height: over taller memory it
        // slides up just the difference, which is the height the checks use (airCoolerHeight).
        const roof = room.h + Math.max(0, Math.ceil(room.ramHt - room.rc));
        const from = ram.top + 4;
        tall = Math.min(f.size, roof - from);
        y = Math.max(from, Math.min(f.bot, roof - tall)) + tall / 2;
      } else y = ram.top + 4 + f.size / 2;
    }
    if (!ram) y = Math.min(y, room.roof - f.size / 2);
    if (!f.noClip) {
      // Two bent wires hook into the fan's corners and into the side of the tower the fan sits against.
      const back = f.at === 'back';
      const dir = back ? 1 : -1;
      const face = back ? last.z[0] : f.at === 'mid' ? last.z[1] : first.z[1];
      const half = (tall ?? f.size) / 2;
      // Noctua's big round fans carry the wires on ears nearer the middle.
      const ears = f.look === 'noctua' && (f.round || f.size === 140);
      const hole = ears ? half * 0.8 : half - 7;
      for (const e of [1, -1]) {
        const xf = e * (ears ? f.size * 0.44 : f.size / 2 + 0.9) + lean;
        const xt = e * (Math.max(w, f.size - 6) / 2 + 0.6) + lean;
        const zf = z - dir * (d / 2 + 0.6);
        const zb = z + dir * d * 0.18;
        const path = (q: 1 | -1): V3[] => [[xf - e * 8, y + q * hole, zf], [xf, y + q * hole, zf], [xf, y + q * hole, zb], [xt, y + q * hole * 0.42, face + dir * 7], [xt, y + q * hole * 0.42, face + dir * 11], [xt, y + q * hole * 0.36, face + dir * 11]];
        const up = path(1);
        const low = path(-1);
        const jog: V3[] = [[xt, y + hole * 0.24, face + dir * 11], [xt, y + hole * 0.24, face + dir * 14], [xt, y - hole * 0.24, face + dir * 14], [xt, y - hole * 0.24, face + dir * 11]];
        k.put(`clip${f.at}${e}`, 'clip', tube([...up, ...jog, ...low.reverse()], 0.75, 2, 6));
      }
    }
    return { size: f.size, d, at: [lean, y, z] as V3, look: f.look, round: !!f.round, tall: tall !== undefined && tall < f.size ? tall : undefined };
  });
}

/** Noctua's top-down coolers: a block of upright fins, its end plates marked, and one fan blowing at the board. */
function flat(k: Kit, s: FlatSpec, black: boolean, room: CoolerRoom): CoolerFan[] {
  const { w, n } = s;
  const [z0, z1] = s.z;
  const x = w / 2;
  let [y0, y1] = s.y;
  const under = Math.max(room.floor(-x, x, z0, z1) + 1, room.ram && z1 > room.ram.z ? room.ram.top + 2 : 0);
  let fanY: number;
  if (s.fan.under) {
    // The fan hangs under the fins, as sold. Over parts too tall for that it goes on top, as Noctua also allows.
    const fits = y0 - s.fan.d - 1 >= under;
    fanY = fits ? y0 - s.fan.d / 2 - 0.4 : s.h - s.fan.d / 2;
  } else fanY = s.h - s.fan.d / 2;
  if (y0 < under && !(s.fan.under && fanY < y0)) y0 = Math.min(under, y1 - 10);
  y1 = Math.max(y1, y0 + 10);

  const mark = (e: number, place: (g: THREE.BufferGeometry) => void) => k.print(`noctua plate ${black} ${e}`, 60, 14, both(pressed('noctua', 38, black)), place);
  if (s.stack === 'side') {
    // Fins stacked across the cooler between two folded end plates.
    for (let i = 0; i < n; i++) {
      const at = -x + 0.6 + ((w - 1.2) * i) / (n - 1);
      k.put('tower0-0', 'fin', bar(at - 0.25, at + 0.25, y0, y1, z0, z1));
    }
    k.put('tower0-0', 'core', bar(-x + 1, x - 1, y0 + 2.5, y1 - 2, z0 + 2.5, z1 - 2.5));
    for (const e of [1, -1]) {
      k.put('tower0-0', 'fold', bar(e > 0 ? x - 0.8 : -x - 0.2, e > 0 ? x + 0.2 : -x + 0.8, y0, y1, z0 - 0.5, z1 + 0.5));
      mark(s.h, (g) => g.rotateY((e * Math.PI) / 2).translate(e * (x + 0.28), (y0 + y1) / 2 + 1, 0));
      if (s.pipes === 2)
        for (const q of [1, -1]) k.put('tower0-0', 'pipe', new THREE.SphereGeometry(3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ((-e * Math.PI) / 2).translate(e * (x + 0.2), (y0 + y1) / 2 + 1, q * (z1 - 6)));
    }
    k.put('base', 'base', bar(-20, 20, SEAT, Math.max(y0 + 1, SEAT + 2), -19, 19));
    if (s.pipes > 2)
      // Four pipes leave one side of the base and curl round into the block.
      for (let i = 0; i < s.pipes; i++) {
        const z = (i - 1.5) * 9;
        const e = i % 2 ? 1 : -1;
        k.put('pipes', 'pipe', tube([[0, SEAT + 4, z * 0.8], [e * (x + 3), SEAT + 4, z], [e * (x + 3), (y0 + y1) / 2, z], [e * (x - 12), (y0 + y1) / 2, z]], PIPE_R, 14));
      }
  } else {
    // Fins stacked front to back, carried by pipes that rise in one big bend behind the base.
    for (let i = 0; i < n; i++) {
      const at = z0 + 0.6 + ((z1 - z0 - 1.2) * i) / (n - 1);
      k.put('tower0-0', 'fin', bar(-x, x, y0, y1, at - 0.25, at + 0.25));
    }
    k.put('tower0-0', 'core', bar(-x + 3, x - 3, y0 + 2.5, y1 - 2.5, z0 + 1, z1 - 1));
    for (const e of [1, -1]) k.put('tower0-0', 'fold', bar(e > 0 ? x - 1.5 : -x + 0.2, e > 0 ? x - 0.2 : -x + 1.5, y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.72, z0, z1));
    k.put('tower0-0', 'fold', bar(-x, x, y0, y1, z1 - 0.5, z1 + 0.3));
    mark(s.h, (g) => g.scale(0.42, 0.42, 1).translate(0, (y0 + y1) / 2, z1 + 0.4));
    base(k, NOC_BASE, 'x', black);
    const yp = y0 + (y1 - y0) * 0.62;
    for (let i = 0; i < s.pipes; i++) {
      const j = i - (s.pipes - 1) / 2;
      const xp = Math.sign(j) * x * (s.pipes === 6 ? [0.22, 0.39, 0.86] : [0.3, 0.86])[Math.abs(j) - 0.5]!;
      const zb = z0 - 14;
      k.put('pipes', 'pipe', tube([[j * 6.4, SEAT + 4.5, 17], [j * 6.4, SEAT + 4.5, -20], [xp * 0.8, y0 * 0.42, zb], [xp, yp, zb], [xp, yp, z0 + 4]], PIPE_R, 13));
      k.put('tips', 'pipe', new THREE.CylinderGeometry(2, 3, 5, 14).rotateX(Math.PI / 2).translate(xp, yp, z1 + 2.6));
    }
  }
  const zf = s.stack === 'side' ? 0 : fanY < y0 ? z0 + 4 + s.fan.size / 2 : (z0 + z1) / 2;
  return [{ size: s.fan.size, d: s.fan.d, at: [0, fanY, zf], down: true, look: 'noctua' }];
}

function low(k: Kit, s: LowSpec, finish: CoolerFinish, room: CoolerRoom): CoolerFan[] {
  const top = s.h - 15.3;
  const { size } = s.fan;
  const yf = s.h - 7.5;
  /** Bent wires from the fan's holes, in towards its middle and back out to a notch in the fins. */
  const wires = (z: number, half: number, x: number, xt: number, inner: number, foot: P) => {
    const y = s.h - 0.4;
    for (const e of [1, -1]) for (const q of [1, -1])
      k.put(`clip${e}`, 'clip', tube([[e * (x - 7), y, z + q * half], [e * (x + 0.9), y, z + q * half], [e * xt, top + 5, z + q * inner], [e * xt, foot[1], z + q * foot[0]]], 0.7, 2, 6));
  };
  if (s.shape === 'wing') {
    const x = 47.25;
    const z = 47.5;
    // Parts of the board under the outer edges push those up, but not the narrow middle over the socket.
    const under = Math.max(room.floor(-x, x, -z, -30), room.floor(-x, x, 30, z), room.ram && z > room.ram.z ? room.ram.top + 1 : 0) + 1;
    const edge = Math.min(Math.max(top - s.drop[0], under), top - 9);
    const bot = Math.min(Math.max(SEAT + 3, top - s.drop[1]), edge);
    const pts: P[] = [[-z + 1.5, top], [z - 1.5, top], [z, top - 1.5], [z, edge], [37, edge], [13, bot], [-13, bot], [-37, edge], [-z, edge], [-z, top - 1.5]];
    const n = 50;
    // Shape x becomes z here, and the sheet's thickness runs across the cooler.
    const sheet = (x0: number, x1: number, p = pts) => plate(p, x0, x1, 0).rotateY(-Math.PI / 2).scale(-1, 1, 1);
    for (let i = 1; i < n - 1; i++) {
      const at = -x + (2 * x * i) / (n - 1);
      k.put('tower0-0', 'fin', sheet(at - 0.2, at + 0.2));
    }
    for (const e of [1, -1]) k.put('tower0-0', 'fold', sheet(e > 0 ? x - 0.5 : -x, e > 0 ? x : -x + 0.5));
    const dark: P[] = [[-z + 2.5, top - 2.5], [z - 2.5, top - 2.5], [z - 2.5, edge + 1.5], [36, edge + 1.5], [12.5, bot + 1], [-12.5, bot + 1], [-36, edge + 1.5], [-z + 2.5, edge + 1.5]];
    k.put('tower0-0', 'core', sheet(-x + 1, x - 1, dark));
    // A folded seam along the middle of the top, and one half way down each side.
    k.put('tower0-0', 'fold', bar(-x, x, top - 1, top + 0.1, -2.4, 2.4));
    for (const q of [1, -1]) k.put('tower0-0', 'fold', bar(-x, x, (top + edge) / 2 - 2, (top + edge) / 2 + 2, q > 0 ? z - 1 : -z - 0.1, q > 0 ? z + 0.1 : -z + 1));
    // Two loops at each end, turned half round from one end to the other, and the closed ends of the pipes beside them.
    const yb = SEAT + 4;
    const slot = (z0: number, y0: number, e: number): V3[] => [[e * (x - 6), yb, z0 < 0 ? -5 * e : 5 * e], [e * (x + 4), yb, (z0 < 0 ? -5 : 5) * e], [e * (x + 4), y0, z0 * e], [e * (x - 4), y0, z0 * e]];
    for (const e of [1, -1]) {
      k.put('pipes', 'pipe', tube(slot(-30, Math.max(top - 10.6, edge + 4), e), PIPE_R, 7), tube(slot(15, top - 5.4, e), PIPE_R, 7));
      for (const [zt, yt] of [[-15.6, top - 6], [30, Math.max(top - 12, edge + 4)], [-11, yb], [11, yb]] as P[]) k.put('pipes', 'pipe', new THREE.CylinderGeometry(1.4, 2.9, 5, 14).rotateZ((-e * Math.PI) / 2).translate(e * (x + 2.4), yt, zt * e));
    }
    for (const q of [-16.5, -5.5, 5.5, 16.5]) k.put('pipes', 'pipe', tube([[-x, yb, q * 0.9], [x, yb, q * 0.9]], PIPE_R, 1));
    k.put('base', 'base', bar(-26, 26, SEAT, SEAT + 2.6, -19, 19));
    // Four arms from the corners of the base to the screws.
    for (const e of [1, -1]) for (const q of [1, -1]) {
      const a = Math.atan2(22, 14);
      k.put('base', finish === 'black' ? 'spring' : 'screw', new THREE.BoxGeometry(27, 1.6, 6).rotateY(-e * q * a).translate(e * 29, SEAT + 3.4, q * 27));
      k.put('base', 'spring', new THREE.CylinderGeometry(3.4, 3.4, 3.4, 18).translate(e * 37, SEAT + 1, q * 38));
    }
    wires(0, 41, 46, x + 0.9, 33, [45, top - 4]);
    return [{ size, d: 15, at: [0, yf, 0], down: true, look: s.fan.look[finish]! }];
  }

  const A = s.arch!;
  const { x } = A;
  const [z0, z1] = A.z;
  const [xl, zl] = A.low;
  const n = Math.round((z1 - z0) / 1.9) + 1;
  const under = room.floor(-x, x, z0, z1) + 1;
  const y0 = Math.min(Math.max(top - s.drop[0], under), top - 9);
  const ylow = Math.max(top - s.drop[1], room.floor(-xl, xl, zl, z1) + 1);
  const deepPart = ylow < y0 - 2;
  for (let i = 0; i < n; i++) {
    const at = z0 + ((z1 - z0) * i) / (n - 1);
    k.put('tower0-0', 'fin', bar(-x, x, y0, top, at - 0.2, at + 0.2));
    if (at >= zl && deepPart) k.put('tower0-1', 'fin', bar(-xl, xl, ylow, y0, at - 0.2, at + 0.2));
  }
  k.put('tower0-0', 'core', bar(-x + 3, x - 3, y0 + 1.5, top - 2.5, z0 + 1, z1 - 1));
  if (deepPart) k.put('tower0-1', 'core', bar(-xl + 2, xl - 2, ylow + 1.5, y0 + 1, zl + 1, z1 - 1));
  for (const q of A.seams ?? []) k.put('tower0-0', 'fold', bar(q - 2, q + 2, top - 1, top + 0.1, z0, z1));
  // A folded seam down each side.
  for (const e of [1, -1]) k.put('tower0-0', 'fold', bar(e > 0 ? x - 1 : -x - 0.1, e > 0 ? x + 0.1 : -x + 1, (y0 + top) / 2 - 2, (y0 + top) / 2 + 2, z0, z1));
  // The end plates.
  const end: Mat = finish === 'silver' ? 'slate' : 'cover';
  if (A.caps) {
    const cap: P[] = [[-x + 2, y0], [x - 2, y0], [x, y0 + 2], [x, y0 + 5], [x - 3, y0 + 7], [x - 3, top - 7], [x, top - 5], [x, top - 1.5], [x - 1.5, top], [-x + 1.5, top], [-x, top - 1.5], [-x, top - 5], [-x + 3, top - 7], [-x + 3, y0 + 7], [-x, y0 + 5], [-x, y0 + 2]];
    k.put('end', end, plate(cap, z0 - 0.3 - A.end, z0 - 0.3, 0.3));
  } else {
    k.put('end', end, bar(-x - 0.3, x + 0.3, y0 - 0.3, top, z0 - A.end, z0));
    if (deepPart) k.put('end', end, bar(-xl, xl, ylow, y0, zl - 1, zl - 0.2));
  }
  const zp = Math.min(A.bend, (room.ram ? room.ram.z - 1 : Infinity) - PIPE_R);
  A.pipes.forEach(([px, down, low], i) => {
    const y = low ? Math.max(top - down, ylow + 4) : top - down;
    if (A.caps) for (let r = 0; r < 4; r++) k.put('end', end, new THREE.CylinderGeometry(r % 2 ? 4.3 : 3.9, r % 2 ? 4.3 : 3.9, 1.3, 18).rotateX(Math.PI / 2).translate(px, y, z0 - 2.2 - r * 1.2));
    else if (low && deepPart) k.put('pipes', 'pipe', new THREE.CylinderGeometry(2.9, 2.2, 4, 16).rotateX(Math.PI / 2).translate(px, y, zl - 3));
    const xb = (i - (A.pipes.length - 1) / 2) * 6.6;
    // The lower pipes turn back sooner.
    const zb = low ? zp - 7 : zp;
    k.put('pipes', 'pipe', tube([[xb, SEAT + 4.5, -A.base[1] / 2 - 2], [xb, SEAT + 4.5, A.base[1] / 2 + 1], [xb + (px - xb) * 0.55, SEAT + 8, zb - 4], [px, y - 8, zb], [px, y, zb], [px, y, z1 - 3]], PIPE_R, 11));
  });
  const [bw, bd, bh] = A.base;
  base(k, { w: bw, d: bd, h: bh }, 'x', finish === 'black');
  if (A.caps) wires(A.fan, 53, 60, x + 0.9, 30, [45, top - 7]);
  return [{ size, d: 15, at: [0, yf, A.fan], down: true, look: s.fan.look[finish]! }];
}

function topFlow(k: Kit, s: TopSpec, finish: CoolerFinish, room: CoolerRoom): CoolerFan[] {
  const x = s.w / 2;
  const [z0, z1] = s.z;
  const [y0, y1] = s.y;
  const { ram } = room;
  // The block is drawn in nine parts, so that tall things on the board only shorten the fins right above them.
  const over = (a: number, b: number, c: number, d: number) => Math.min(y1 - 3, Math.max(y0, room.floor(a, b, c, d) + 1.5, ram && d > ram.z ? ram.top + 1.5 : 0));
  const across = [-x, -Math.min(34, x - 10), Math.min(34, x - 10), x];
  const deepAt = [z0, -28, (ram?.z ?? 53) - 1.5, z1].filter((v, i, a) => i === 0 || i === a.length - 1 || (v > z0 + 4 && v < z1 - 4));
  const step = (z1 - z0) / (s.n - 1);
  for (let q = 0; q < deepAt.length - 1; q++) {
    const [a, b] = [deepAt[q]!, deepAt[q + 1]!];
    const part = `tower0-${q}`;
    for (let c = 0; c < 3; c++) {
      const [l, r] = [across[c]!, across[c + 1]!];
      const y = over(l, r, a, b);
      for (let i = 0; i < s.n; i++) {
        const at = z0 + step * i;
        if (at >= a && (at < b || (q === deepAt.length - 2 && at <= b + 0.01))) k.put(part, 'fin', bar(l, r, y, y1, at - 0.22, at + 0.22));
      }
      k.put(part, 'core', bar(c === 0 ? l + 2.5 : l, c === 2 ? r - 2.5 : r, y + 1.5, y1 - 2.5, a + 0.3, b - 0.3));
      // The folded seam half way up each side.
      const m = (y0 + y1) / 2;
      if (c !== 1 && y < m - 3) k.put(part, 'fold', bar(c ? x - 1.2 : -x + 0.1, c ? x - 0.1 : -x + 1.2, m - 2.4, m + 2.4, a, b));
    }
  }
  if (s.low) {
    const { half: [hb, ht], z: [a, b], y: [bot, up], n } = s.low;
    const p: P[] = [[-hb, bot], [hb, bot], [ht, up], [-ht, up]];
    for (let i = 0; i < n; i++) {
      const at = a + ((b - a) * i) / (n - 1);
      k.put('low', 'fin', plate(p, at - 0.22, at + 0.22, 0));
    }
    k.put('low', 'core', plate([[-hb + 2, bot + 1.5], [hb - 2, bot + 1.5], [ht - 2, up - 1.5], [-ht + 2, up - 1.5]], a + 0.5, b - 0.5, 0));
  }

  // ----- base and pipes -----
  base(k, s.base, 'x', finish === 'black');
  const yb = SEAT + 4.5;
  s.pipes.forEach(([px, py], i) => {
    const xb = (i - (s.pipes.length - 1) / 2) * Math.min(6.8, (s.base.w - 5) / s.pipes.length);
    const front = s.base.d / 2;
    const back: V3[] = [[xb, yb, -front], [xb + (px - xb) * 0.45, yb + 1, s.bend], [px, (yb + py) / 2 + 4, s.bend], [px, py, s.bend], [px, py, z0 + 2]];
    if (s.loop) {
      const [yl, zl] = s.loop;
      const z = Math.min(zl, ram ? ram.z - PIPE_R - 0.8 : zl);
      const xl = xb * 1.9;
      k.put('pipes', 'pipe', tube([[xl, yl, s.low!.z[1] - 2], [xl, yl, z], [xb * 1.4, yb, z], [xb, yb, front], ...back], PIPE_R, 15, 12));
    } else {
      k.put('pipes', 'pipe', tube([[xb, yb, front + 3], ...back], PIPE_R, 15, 12));
      k.put('pipes', 'pipe', new THREE.CylinderGeometry(1.2, 3, 6, 14).rotateX(Math.PI / 2).translate(xb, yb, front + 6));
    }
  });

  // ----- the plate on the front end -----
  const ye = Math.max(over(-x, 0, z1 - 1, z1 + s.end.t), over(0, x, z1 - 1, z1 + s.end.t));
  const cut = Math.min(3, (y1 - ye) / 3);
  const whole = ye < y0 + 1;
  const m: Mat = s.end.painted ? 'plate' : 'fold';
  const rim: P[] = whole
    ? [[-x, y0], ...([-0.62, -0.2, 0.2, 0.62] as const).flatMap((q): P[] => [[x * q - 1.2, y0], [x * q - 1.2, y0 + cut], [x * q + 1.2, y0 + cut], [x * q + 1.2, y0]]), [x, y0], [x, y1], [-x, y1]]
    : [[-x, ye], [x, ye], [x, y1], [-x, y1]];
  k.put('end', m, plate(rim, z1 + 0.3, z1 + 0.3 + s.end.t, s.end.t > 2 ? 0.6 : 0.2));
  const face = z1 + s.end.t + (s.end.t > 2 ? 0.95 : 0.55);
  if (s.end.caps) for (const [px, py] of s.pipes) if (py - 5 > ye) k.put('end', 'screw', new THREE.CylinderGeometry(4.4, 4.4, s.end.caps, 20).rotateX(Math.PI / 2).translate(px, py, face + s.end.caps / 2 - 0.4), new THREE.CylinderGeometry(3.6, 4.4, 0.8, 20).rotateX(Math.PI / 2).translate(px, py, face + s.end.caps));
  if (s.end.painted && whole && s.end.t > 2) for (const e of [1, -1]) for (const y of [y0 + 7, y1 - 6]) k.put('end', 'spring', new THREE.CylinderGeometry(2.4, 2.4, 0.5, 16).rotateX(Math.PI / 2).translate(e * (x - 5), y, face));
  if (whole) k.print(`be quiet top ${finish}`, 44, 12, finish === 'black' ? beQuiet(28, '#e9ebee') : beQuiet(28, '#4b4f55'), (g) => g.translate(0, (y0 + y1) / 2, face + 0.06));

  // ----- fans and their clips -----
  const fans: CoolerFan[] = [];
  for (const [i, f] of s.fans.entries()) {
    const lower = f.top < y1;
    // be quiet! sells the lower fan as one you may leave out for tall memory.
    if (lower && ram && f.z + f.size / 2 > ram.z && f.top - f.d < ram.top) continue;
    let y = f.top - f.d / 2;
    if (!lower && ram && f.z + f.size / 2 > ram.z) y = Math.max(y, ram.top + 1 + f.d / 2);
    fans.push({ size: f.size, d: f.d, at: [0, y, f.z], down: true, look: f.look });
    const hole = 52.5;
    if (f.screwed) continue;
    const up = lower ? -1 : 1;
    const edge = lower ? y0 : y1;
    const far = y + (f.size > 120 ? 2.5 : f.d / 2 + 0.5) * up;
    for (const e of [1, -1]) {
      const xt = e * (x + 0.8);
      const xf = e * (f.size > 120 ? hole + 14 : f.size / 2 + 0.8);
      const leg = (q: 1 | -1): V3[] => [[e * hole, far, f.z + q * hole], [xf, far, f.z + q * hole], [xt, edge + up * 5, f.z + q * hole * 0.62], [xt, edge - up * 9, f.z + q * hole * 0.6]];
      k.put(`clip${i}${e}`, 'clip', tube([...leg(1), ...leg(-1).reverse()], 0.75, 2, 6));
    }
  }
  return fans;
}

function plates(k: Kit, s: PlatesSpec, room: CoolerRoom): CoolerFan[] {
  const x = s.w / 2;
  const [z0, z1] = s.z;
  const { ram } = room;
  const front = Math.min(z1, ram ? ram.z - 8 : z1);
  const tongue = 21;
  const cols = [-63, -42, -21, 0, 21, 42, 63];
  const rows: [y: number, cols: number[]][] = [[139.5, cols], [124.5, [-63, -21, 0, 21, 63]], [79.5, cols], [64, cols], [48.5, cols]];
  for (let i = 0; i < s.n; i++) {
    const at = z0 + ((front - z0) * i) / (s.n - 1);
    const low = Math.max(s.bot, room.floor(-x, x, at - 1, at + 1) + 2);
    const deepPart = Math.abs(at) < s.base.d / 2;
    const c = 4;
    const out: P[] = [[-x + c, s.h], [-x, s.h - c], [-x, low + c], [-x + c, low], ...(deepPart ? ([[-tongue, low], [-tongue, s.base.h - 1], [tongue, s.base.h - 1], [tongue, low]] as P[]) : []), [x - c, low], [x, low + c], [x, s.h - c], [x - c, s.h]];
    const shape = shapeOf(out);
    for (const [y, at2] of rows)
      if (y - 5 > low)
        for (const cx of at2) {
          const hole = new THREE.Path();
          hole.moveTo(cx - 5, y - 3.4);
          hole.lineTo(cx - 5, y + 3.4);
          hole.lineTo(cx + 5, y + 3.4);
          hole.lineTo(cx + 5, y - 3.4);
          shape.holes.push(hole);
        }
    k.put('tower0-0', 'fin', new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false }).translate(0, 0, at - 0.75));
    // Folded tabs that keep the plates apart, on both sides.
    if (i < s.n - 1) for (const e of [1, -1]) for (const y of [132, 58]) if (y - 4 > low) k.put('tower0-0', 'fold', bar(e > 0 ? x - 1 : -x, e > 0 ? x : -x + 1, y - 3, y + 3, at, at + (front - z0) / (s.n - 1)));
  }
  base(k, s.base, 'x');
  const yb = SEAT + 4.5;
  const bend = Math.min(front + 11, ram ? ram.z - PIPE_R - 1 : Infinity);
  s.pipes.forEach(([px, py], i) => {
    const xb = ((s.pipes.length - 1) / 2 - i) * 6.6;
    k.put('pipes', 'pipe', tube([[xb, yb, -s.base.d / 2 - 3], [xb, yb, bend - 4], [xb + (px - xb) * 0.6, s.bot * 0.9, bend], [px, py - 6, bend], [px, py, bend - 1], [px, py, z0 - 1]], PIPE_R, 11, 12));
    k.put('pipes', 'pipe', new THREE.LatheGeometry([[4.2, 0], [4.2, 1], [3.1, 1.6], [2.6, 4], [1.2, 6.4], [0.01, 6.8]].map(([r, y]) => new THREE.Vector2(r, y)), 14).rotateX(-Math.PI / 2).translate(px, py, z0 - 0.8));
  });
  k.print('noctua p1', 60, 16, pressed('noctua', 44, false), (g) => g.rotateY(Math.PI).translate(-4, 95, z0 - 0.85));
  return [];
}

/** Build one cooler for the room it has. The meshes and fan places are in the frame described at the top. */
export function measuredCooler(look: CoolerLookId, finish: CoolerFinish, room: CoolerRoom, reg: Registry): MeasuredCooler {
  const s = DESIGNS[look];
  const k = new Kit();
  const white = finish === 'white';
  let fans: CoolerFan[];
  if (s.kind === 'low') fans = low(k, s, finish, room);
  else if (s.kind === 'top') fans = topFlow(k, s, finish, room);
  else if (s.kind === 'plates') fans = plates(k, s, room);
  else if (s.kind === 'flat') fans = flat(k, s, finish === 'black', room);
  else {
    // A heatsink set to one side leans only as far as the case's top fans allow, as the picture's few mm of doubt about
    // where the socket sits must not push it into them.
    const lean = s.lean ? Math.max(0, Math.min(s.lean, (room.above ?? Infinity) - s.w / 2 - 1)) : 0;
    const c: Ctx = {
      k, w: s.w, top: s.fins[1], h: s.h, towers: s.towers, finish, white, lean, ram: room.ram,
      art: (key, w, d, y, z, draw, lit) => k.print(`${key}`, w, d, draw, (g) => g.rotateX(-Math.PI / 2).translate(0, y, z), lit),
    };
    fans = tower(k, s, c, room);
    const front = fans[fans.length - 1];
    if (s.shroud && front) k.put('shroud', 'cover', ...shroud(s.shroud, front));
    // Covers are drawn over the middle of the base: move them with the fins.
    if (lean) {
      for (const [part, mats] of k.parts) if (/^(cover|strip|rail)/.test(part)) for (const geos of mats.values()) for (const g of geos) g.translate(lean, 0, 0);
      for (const p of k.prints) p.g.translate(lean, 0, 0);
    }
  }

  // A cooler taller than the case allows is drawn squeezed into it; the checks say it doesn't fit.
  const squeeze = Math.min(1, room.h / s.h);
  const metal = COLOURS[(s.kind === 'tower' && s.metal) || finish];
  const shiny = (s.kind === 'tower' && s.metal) || finish;
  const std = (p: THREE.MeshStandardMaterialParameters) => reg.mat(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p }));
  const metalness = shiny === 'silver' || shiny === 'copper' ? 0.82 : shiny === 'black' ? 0.35 : 0.1;
  const copper = finish === 'silver' && (s.kind === 'top' || (s.kind === 'tower' && s.pipes.copper));
  const paint = white ? '#eef0f2' : '#26282c';
  const make: Record<Mat, () => THREE.Material> = {
    fin: () => std({ color: metal.fin, metalness, roughness: 0.36 }),
    core: () => std({ color: metal.core, metalness: 0.2, roughness: 0.8 }),
    fold: () => std({ color: metal.fold, metalness, roughness: 0.42 }),
    // Brushed black aluminium.
    plate: () => std({ color: '#34363b', metalness: 0.6, roughness: 0.38 }),
    pipe: () => std(copper ? { color: '#c98560', metalness: 0.85, roughness: 0.28 } : { color: metal.pipe, metalness: shiny === 'white' ? 0.1 : 0.88, roughness: 0.24 }),
    base: () => std({ color: metal.base, metalness: shiny === 'white' ? 0.1 : 0.75, roughness: 0.32 }),
    cover: () => std({ color: paint, metalness: 0.15, roughness: 0.6 }),
    slate: () => std({ color: '#3d4047', metalness: 0.2, roughness: 0.55 }),
    cover2: () => std({ color: '#4d5056', metalness: 0.4, roughness: 0.5 }),
    rim: () => std(look === 'hyper-612-apex' ? (white ? { color: '#eef0f2', metalness: 0.1, roughness: 0.5 } : { color: '#858b92', metalness: 0.5, roughness: 0.45 }) : { color: '#c3c7cc', metalness: 0.85, roughness: 0.3 }),
    screw: () => std({ color: '#c9ccd1', metalness: 0.85, roughness: 0.3 }),
    spring: () => std({ color: '#1a1b1e', metalness: 0.5, roughness: 0.4 }),
    clip: () => std(shiny === 'black' || look === 'pure-rock-3' ? { color: '#17181b', metalness: 0.5, roughness: 0.4 } : { color: '#b9bdc3', metalness: 0.85, roughness: 0.3 }),
    glass: () => std({ color: white ? '#f8f9fa' : '#08090b', metalness: 0.1, roughness: 0.12 }),
  };
  const mats = new Map<Mat, THREE.Material>();
  const meshes: THREE.Mesh[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, shadow = true) => {
    if (squeeze < 1) g.scale(1, squeeze, 1);
    const o = new THREE.Mesh(reg.geo(g), m);
    o.castShadow = shadow;
    o.receiveShadow = shadow;
    meshes.push(o);
  };
  for (const parts of k.parts.values())
    for (const [m, geos] of parts) {
      if (!mats.has(m)) mats.set(m, make[m]());
      add(merge(geos), mats.get(m)!);
    }
  const hueMaps: THREE.Texture[] = [];
  if (k.lights.length) {
    const map = hueStrip();
    hueMaps.push(map);
    add(mergeGeometries(k.lights.map((g) => (g.index ? g.toNonIndexed() : g)))!, reg.mat(new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide })), false);
  }
  for (const { g, map, lit } of k.prints) {
    const flags = { map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false };
    add(g, reg.mat(lit ? new THREE.MeshBasicMaterial({ ...flags, toneMapped: false }) : new THREE.MeshStandardMaterial({ ...flags, roughness: 0.55 })), false);
  }
  if (squeeze < 1) for (const f of fans) f.at[1] = Math.min(f.at[1] * squeeze, room.roof - (f.down ? f.d : (f.tall ?? f.size)) / 2);
  return { meshes, fans, hueMaps };
}

