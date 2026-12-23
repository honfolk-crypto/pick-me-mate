/**
 * Case fans built from measurements of the makers' straight-on pictures (docs/FAN_LOOKS.md): blade count, the real sweep
 * and gap of the blades at each radius, hub and opening sizes, corner pads, struts, side faces and what is printed on
 * the hub and the back label. Which catalogue fans use which look is in fanLookList.ts.
 *
 * Everything here is laid out as you look at the fan's front (the open blade side): x right, y up, z towards you, in
 * mm. The finished fan is then turned round to the frame fanStyles.ts and the scene use (front at -z, air towards +z).
 */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FanSlot } from '@pcbuilder/shared';

import { RAD, arcPts, band, block, edgePath, hueStrip, hueWheel, octagon, plate, ribbon, shapeOf, sideLine, smooth, spun, turnPts, turned, whiteDisc, withHole, type P } from './fanKit';
import { LOOK_INFO, type FanLookId, type MeasuredLookId } from './fanLookList';
import { arctic, beQuiet, both, corsair, deepcool, dot, label, lianLi, notchedRing, printTexture, rainbowRing, thermalright, thermalrightBlocks, thinRing, word, type Draw } from './fanMarks';
import { merge, roundedSquare } from './fanModel';
import type { Registry, StyledFan } from './fanStyles';

/** A colour on the black and on the white version. */
type Two = [black: string, white: string];

/** Blade shape read from the front: at each radius, how far the blade has turned from its root and the gap to the next. */
interface Blades {
  n: number;
  r: number[];
  /** Degrees, + counter-clockwise seen from the front. */
  sweep: number[];
  gap: number[];
  /** Fine ridges running round the fan (be quiet!). */
  ridges?: number;
  /** Tip drawn to a point at the leading corner: share of the chord taken off the trailing side. */
  point?: number;
}

interface Struts {
  n: number;
  w: number;
  /** Angle of the first strut at the hub, degrees from +x, counter-clockwise seen from the front. */
  a: number;
  /** Degrees the strut turns on its way out (a curved strut). */
  bend?: number;
  /** Straight strut set this far (mm) to one side of the fan's centre, like a pinwheel. */
  off?: number;
}

interface Look {
  blades: Blades;
  /** Radius the blades grow from, and of the flat cap inside its rounded edge. */
  hub: number;
  cap: number;
  /** Radius of the opening the blades turn in. */
  open: number;
  struts: Struts;
  /** Radius of the back plate. */
  back: number;
  frame: Two;
  blade: Two;
  hubCol?: Two;
  capCol?: Two;
  /** Frosted blades lit from the hub. */
  milky?: 1;
  print?: (white: boolean) => Draw;
  backLabel?: (white: boolean) => Draw;
  body: (k: Kit) => void;
}

type Mat = 'frame' | 'pad' | 'dark' | 'metal' | 'brass' | 'hub' | 'cap' | 'blade';

/** Collects the fan's pieces by material, so each material ends up as one mesh. */
class Kit {
  readonly still = new Map<Mat, THREE.BufferGeometry[]>();
  readonly turning = new Map<Mat, THREE.BufferGeometry[]>();
  /** Light strips by brightness (1 = full). */
  readonly lights = new Map<number, THREE.BufferGeometry[]>();
  readonly h: number;
  readonly f: number;
  readonly b: number;
  constructor(
    readonly size: number,
    readonly d: number,
    readonly open: number,
    readonly white: boolean,
    readonly phase: number,
    readonly print: (key: string, w: number, h: number, draw: Draw, place: THREE.Matrix4) => void,
  ) {
    this.h = size / 2;
    this.f = d / 2;
    this.b = -d / 2;
  }
  put(m: Mat, ...g: THREE.BufferGeometry[]) {
    this.still.set(m, [...(this.still.get(m) ?? []), ...g]);
  }
  spin(m: Mat, ...g: THREE.BufferGeometry[]) {
    this.turning.set(m, [...(this.turning.get(m) ?? []), ...g]);
  }

  light(g: THREE.BufferGeometry, dim = 1) {
    this.lights.set(dim, [...(this.lights.get(dim) ?? []), g]);
  }

  /** A ring of flat faces turned round the axis through these [radius, z] points, with crisp edges between them. */
  turned(pts: P[], seg = 64): THREE.BufferGeometry {
    return turned(pts, seg);
  }
  /** The same with the profile shaded as one curve. */
  smooth(pts: P[], seg = 64): THREE.BufferGeometry {
    return smooth(pts, seg);
  }

  /** The point `along` mm from the top-right corner on the diagonal towards the hub, `side` mm off it. */
  diag(along: number, side: number): P {
    const q = Math.SQRT1_2;
    return [this.h - along * q + side * q, this.h - along * q - side * q];
  }
  /** Points given as distances from the top-right corner along its two edges. */
  corner(pts: P[]): P[] {
    return pts.map(([a, b]) => [this.h - a, this.h - b]);
  }
  /** The same piece in all four corners. */
  four(g: THREE.BufferGeometry): THREE.BufferGeometry[] {
    return [0, 1, 2, 3].map((i) => (i ? g.clone().rotateZ((i * Math.PI) / 2) : g));
  }
  /** On both flat faces of the fan. */
  faces(make: (z: number, front: boolean) => void) {
    make(this.f, true);
    make(this.b, false);
  }
  /**
   * The corner triangle between the frame's edges (`inset` mm in) and a circle of radius r round the fan, reaching
   * `reach` mm along each edge.
   */
  tri(inset: number, reach: number, r: number): P[] {
    const y = this.h - inset;
    const x = this.h - reach;
    const a0 = Math.max(Math.atan2(Math.sqrt(Math.max(0, r * r - x * x)), x), 46 * RAD);
    const top: P = [Math.max(x, r * Math.cos(a0)), y];
    const arc: P[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = a0 + ((90 * RAD - a0 - a0) * i) / 8;
      arc.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return [[y, y], top, ...arc, [y, top[0]]];
  }
  /** The screw hole positions: `inset` mm in from both edges, first the top-right one. */
  holes(inset: number): P[] {
    const c = this.h - inset;
    return [[c, c], [-c, c], [-c, -c], [c, -c]];
  }

  /** A flange: an outline with the round opening and the screw holes cut through it. */
  flange(s: THREE.Shape, z0: number, z1: number, screw: [inset: number, r: number] | null, o: { open?: number; cut?: P[][]; bevel?: number } = {}) {
    withHole(s, o.open ?? this.open + 0.8);
    for (const [x, y] of screw ? this.holes(screw[0]) : []) {
      const p = new THREE.Path();
      p.absarc(x, y, screw![1], 0, Math.PI * 2, true);
      s.holes.push(p);
    }
    for (const c of o.cut ?? [])
      for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) s.holes.push(new THREE.Path(c.map(([x, y]) => new THREE.Vector2(x * sx, y * sy))));
    this.put('frame', block(s, z0, z1, 20, o.bevel ?? 0.4));
  }
  /** The recess rim round each screw hole on both faces, and the dark hole through it. */
  screws(inset: number, r: number, rim: number, m: Mat = 'frame', proud = 0.25) {
    this.faces((z, front) => {
      for (const [x, y] of this.holes(inset)) {
        const s = front ? 1 : -1;
        const g = this.turned([[r, z - s * 3], [r, z + s * proud], [rim - 0.8, z + s * proud], [rim, z - s * 0.4]], 20);
        g.translate(x, y, 0);
        this.put(m, g);
      }
    });
  }
  /** Dark discs for screw holes that run through a solid corner, `out` mm above each face. */
  blind(inset: number, r: number, out: number, oval = 1) {
    this.faces((z, front) => {
      for (const [x, y] of this.holes(inset)) {
        const g = new THREE.CircleGeometry(r, 20);
        g.scale(1, oval, 1);
        if (!front) g.rotateY(Math.PI);
        this.put('dark', g.translate(x, y, z + (front ? out : -out)));
      }
    });
  }
  /** The round duct the blades turn in, with a lip `lip` mm wide and proud at both ends. */
  duct(wall: number, lip: number, proud = 0) {
    const R = this.open;
    const f = this.f + proud;
    const b = this.b - proud;
    this.put(
      'frame',
      this.turned([
        [R + lip, f - 0.7 - proud], [R + lip - 0.6, f], [R + 0.9, f], [R, f - 1.4],
        [R, b + 1.4], [R + 0.9, b], [R + lip - 0.6, b], [R + lip, b + 0.7 + proud],
      ]),
      this.turned([[R + wall, f - 1], [R + wall, b + 1]]),
    );
  }
  /** Round posts joining the two flanges at the corners. */
  posts(inset: number, r: number) {
    for (const [x, y] of this.holes(inset)) {
      const p = new THREE.CylinderGeometry(r, r, this.d - 4, 16, 1, true);
      p.rotateX(Math.PI / 2);
      p.translate(x, y, 0);
      this.put('frame', p);
    }
  }
  /** A flat piece of this outline from z0 to z1. */
  piece(m: Mat, pts: P[], z0: number, z1: number, bevel = 0.25) {
    this.put(m, ...this.four(plate(pts, z0, z1, bevel)));
  }
  /** Print on the four side faces, or on the pair at top and bottom, at depth z. */
  sideWord(text: string, w: number, z: number, out: number, ink: string, sides = 4) {
    for (let i = 0; i < 4; i += sides === 4 ? 1 : 2) {
      const m = new THREE.Matrix4()
        .makeRotationZ((i * Math.PI) / 2)
        .multiply(new THREE.Matrix4().makeTranslation(0, out, z))
        .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
      this.print(`side ${text} ${ink}`, w + 2, 6, word(text, w, 0, ink, '700'), m);
    }
  }
}

/** Value of a measured column at radius r, carried on in a straight line past its ends. */
function at(xs: number[], ys: number[], x: number): number {
  let i = 1;
  while (i < xs.length - 1 && x > xs[i]!) i++;
  const t = (x - xs[i - 1]!) / (xs[i]! - xs[i - 1]!);
  return ys[i - 1]! + (ys[i]! - ys[i - 1]!) * t;
}

/**
 * One blade in the measured outline. Case fans turn counter-clockwise seen from the front, so the edge on that side
 * leads: it sits nearer the front, or nearer the back on a reverse blade, which pushes air out of the front.
 */
function bladeOf(b: Blades, rh: number, rt: number, depth: number, z: number, rev: boolean): THREE.BufferGeometry {
  const U = b.ridges ? b.ridges * 4 : 16;
  const V = b.ridges ? 4 : 8;
  const pos: number[] = [];
  const idx: number[] = [];
  const s = rev ? -1 : 1;
  for (const skin of [1, -1])
    for (let i = 0; i <= U; i++) {
      const u = i / U;
      const r = rh + (rt - rh) * u;
      const mid = at(b.r, b.sweep, r);
      const chord = Math.max(8, 360 / b.n - at(b.r, b.gap, r));
      // Steep at the root, flatter at the tip.
      const pitch = depth * (1 - 0.34 * u);
      const tip = Math.max(0, (u - 0.82) / 0.18);
      const from = -0.5 + (b.point ?? 0.1) * tip ** 2;
      const thick = 0.55 + 0.35 * (1 - u);
      const ridge = b.ridges ? 0.32 * Math.sin(u * b.ridges * Math.PI * 2) * Math.min(1, u * 6) : 0;
      for (let j = 0; j <= V; j++) {
        const v = from + ((0.5 - from) * j) / V;
        const camber = (1 - 4 * v * v) * depth * 0.09 * s;
        const a = (mid + v * chord) * RAD;
        pos.push(r * Math.cos(a), r * Math.sin(a), z + s * v * pitch + camber + ridge + skin * thick);
      }
    }
  const row = V + 1;
  const N = (U + 1) * row;
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < U; i++)
      for (let j = 0; j < V; j++) {
        const a = k * N + i * row + j;
        const c = a + row;
        if (k === 0) idx.push(a, c, a + 1, c, c + 1, a + 1);
        else idx.push(a, a + 1, c, c, a + 1, c + 1);
      }
  const edge = (p: number, q: number) => idx.push(p, p + N, q, q, p + N, q + N);
  for (let i = 0; i < U; i++) {
    edge(i * row, (i + 1) * row);
    edge((i + 1) * row + V, i * row + V);
  }
  for (let j = 0; j < V; j++) edge(U * row + j, U * row + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------- blades, as measured ----------

const P12_MAX: Blades = { n: 5, r: [22, 27, 31, 36, 40, 45, 49], sweep: [0, 12, 21, 30, 38, 48, 57], gap: [12, 14, 16, 18, 19, 20, 22], point: 0.2 };
const P12_REV: Blades = { n: 5, r: [22, 27, 31, 36, 40, 45, 49], sweep: [0, 12, 22, 31, 39, 49, 58], gap: [9, 12, 13, 15, 16, 16, 16], point: 0.2 };
const P12_PRO: Blades = { n: 7, r: [27, 31, 35, 39, 42, 46, 50], sweep: [0, 6, 12, 18, 23, 29, 33], gap: [5, 5, 5, 5, 6, 5, 5] };
const P14: Blades = { n: 5, r: [21, 27, 34, 40, 46, 52, 59], sweep: [0, 13, 23, 34, 44, 55, 67], gap: [4, 13, 17, 20, 22, 22, 25], point: 0.2 };
const SW4: Blades = { n: 7, r: [27, 32, 38, 43, 48, 53, 59], sweep: [0, 7, 14, 20, 26, 32, 37], gap: [15, 17, 18, 20, 21, 22, 22], ridges: 10, point: 0.35 };
const SWP4: Blades = { n: 9, r: [26, 30, 34, 38, 42, 46, 50], sweep: [0, 6, 12, 18, 24, 30, 37], gap: [5, 5, 4, 5, 6, 6, 8], ridges: 10, point: 0.3 };
const PW3: Blades = { n: 7, r: [24, 30, 35, 41, 47, 53, 58, 64], sweep: [0, 5, 9, 13, 17, 22, 27, 32], gap: [14, 16, 18, 19, 19, 18, 18, 19], ridges: 11 };
const P28: Blades = { n: 9, r: [24, 28, 32, 36, 41, 45, 49], sweep: [0, 5, 12, 19, 26, 31, 38], gap: [3, 5, 6, 7, 7, 7, 8], point: 0.35 };
/** The TL and SL Wireless blades only show at an angle: the P28's sweep, with the count each is sold with. */
const SL7: Blades = { ...P28, n: 7, gap: [6, 8, 10, 11, 12, 13, 14] };
const T30: Blades = { n: 7, r: [24, 28, 33, 37, 42, 46, 51], sweep: [0, 7, 15, 22, 28, 34, 41], gap: [9, 8, 9, 8, 9, 9, 10], point: 0.3 };
/** Seen only at an angle: wide, with rounded tips. The sweep is read by eye. */
const RS120: Blades = { n: 7, r: [22, 30, 38, 46, 54], sweep: [0, 8, 16, 24, 31], gap: [14, 12, 11, 11, 14], point: 0.25 };
const RS140: Blades = { n: 7, r: [25, 31, 36, 42, 47, 53, 58, 64], sweep: [0, 9, 16, 22, 28, 33, 38, 44], gap: [17, 18, 19, 20, 20, 20, 19, 20], point: 0.45 };
/** DeepCool FK120 and FC120, read off angled pictures: wide blades ending in a point on the leading side. */
const FK120: Blades = { n: 9, r: [21, 30, 39, 48, 55], sweep: [0, 9, 18, 26, 32], gap: [6, 8, 10, 11, 12], point: 0.4 };
/** NZXT F120P: plain broad blades with little sweep. */
const F120P: Blades = { n: 7, r: [17, 28, 40, 55], sweep: [0, 8, 15, 22], gap: [12, 12, 13, 14], point: 0.15 };
/** be quiet! Light Wings LX: nine ridged blades. */
const LWLX: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 9, 18, 27, 36], gap: [8, 11, 13, 15, 16], ridges: 9, point: 0.35 };
/** These two sweep the other way from the rest. */
const C12C: Blades = { n: 9, r: [22, 27, 31, 36, 40, 45, 49, 54], sweep: [0, -6, -12, -17, -21, -25, -29, -33], gap: [5, 8, 9, 10, 11, 11, 11, 12], point: 0 };
const C12PRO: Blades = { n: 9, r: [21.5, 33, 44, 55.5], sweep: [0, 12, 23, 33], gap: [14, 14, 15, 15], point: 0.25 };

// ---------- fans on air coolers ----------
/** Thermalright TL-K12: nine curved blades. */
const K12: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 13, 24, 33, 41], gap: [14, 13, 13, 14, 16], point: 0.3 };
/** TL-K12-X28-R9 and TL-H12-X28-R9: narrow curved blades. */
const R9: Blades = { n: 9, r: [21, 30, 38, 46, 55], sweep: [0, 17, 31, 43, 54], gap: [18, 16, 15, 15, 17], point: 0.3 };
/** TL-H12-X28 and TL-HD13-X28: seven wide blades. */
const H12: Blades = { n: 7, r: [21, 30, 38, 46, 55], sweep: [0, 13, 25, 35, 44], gap: [16, 14, 13, 13, 15], point: 0.3 };
const E12: Blades = { n: 7, r: [21, 28, 36, 45, 55], sweep: [0, 4, 9, 15, 21], gap: [22, 20, 18, 18, 24], point: 0.3 };
const HYPER: Blades = { n: 7, r: [21, 30, 38, 46, 55], sweep: [0, 12, 23, 32, 40], gap: [14, 13, 13, 14, 16], point: 0.3 };
const A620: Blades = { n: 5, r: [21, 30, 38, 46, 55], sweep: [0, 14, 27, 38, 48], gap: [16, 16, 17, 18, 20], point: 0.3 };
const PW2: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 5, 10, 14, 18], gap: [12, 13, 14, 15, 16], ridges: 9 };
const KAZE: Blades = { n: 11, r: [18, 27, 36, 46, 55], sweep: [0, 6, 12, 17, 22], gap: [8, 9, 10, 11, 13], point: 0.15 };

// ---------- frames ----------

/** ARCTIC P12 Pro and P12 Pro Reverse: a round ring held by a V-shaped wedge in each corner, open beside it. */
function p12ProBody(k: Kit) {
  const { h, f, b } = k;
  const fl = 4.5;
  k.duct(1.6, 3.4);
  const s = k.corner([[24, 0.2], [33, 6], [19, 19], [6, 33], [0.2, 24], [0.2, 5], [1.7, 1.7], [5, 0.2]]);
  for (const [z0, z1, face] of [[f - fl, f - 1.2, f], [b + 1.2, b + fl, b]] as const) {
    const sh = shapeOf(s);
    const hole = new THREE.Path();
    hole.absarc(h - 7.5, h - 7.5, 2.2, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    k.put('frame', ...k.four(block(sh, z0, z1, 12, 0.3)));
    // The two raised edges of the wedge, from the screw to the ring.
    const lo = face > 0 ? z1 - 0.2 : face;
    const hi = face > 0 ? face : z0 + 0.2;
    k.piece('frame', k.corner([[8, 0.6], [23, 0.6], [30, 5.5], [27, 8.6], [13.5, 5.2]]), lo, hi);
    k.piece('frame', k.corner([[0.6, 8], [5.2, 13.5], [8.6, 27], [5.5, 30], [0.6, 23]]), lo, hi);
    // The ring's flat outer band meets the frame's edges in the middle of each side.
    k.put('frame', k.turned([[k.open + 1, face > 0 ? f - fl : b + fl], [h - 0.1, face > 0 ? f - fl : b + fl], [h - 0.1, face > 0 ? f - 0.8 : b + 0.8], [k.open + 3, face > 0 ? f - 0.8 : b + 0.8]]));
  }
  // Beside the wedges you look into the dark gap between the two frames.
  for (const z of [f - fl - 0.4, b + fl]) k.put('dark', block(withHole(roundedSquare(h - 0.8, 5), k.open + 1.5), z, z + 0.4, 48));
  k.put('dark', k.turned([[k.open + 0.7, f + 0.03], [k.open + 1.4, f + 0.03]]));
  k.screws(7.5, 2.2, 5, 'frame', -0.2);
  k.posts(7.5, 4.6);
  // Side faces: a slim frame round each long window.
  for (const y of [-1, 1]) {
    const z = y * (k.d / 2 - fl - 0.9);
    for (let i = 0; i < 4; i++) {
      const path: P[] = [[-26, z], [-20, z - y * 3.4], [20, z - y * 3.4], [26, z]];
      const g = plate(band(path, 1.3), 0, 1.4, 0);
      g.rotateX(Math.PI / 2);
      g.translate(0, h - 0.3, 0);
      g.rotateZ((i * Math.PI) / 2);
      k.put('frame', g);
    }
  }
  k.sideWord('ARCTIC', 20, 0, k.open + 1.75, '#3d3f44');
}

/** TL-C12C X3 and TL-C12C-S: plain flanges with a thin rubber corner that leaves a square round the screw. */
function c12cBody(k: Kit) {
  const { h, f, b } = k;
  const fl = 4.2;
  k.duct(1.6, 2.6);
  k.flange(roundedSquare(h - 0.4, 4.6), f - fl, f, [7.5, 2.5]);
  k.flange(roundedSquare(h - 0.4, 4.6), b, b + fl, [7.5, 2.5]);
  k.posts(7.5, 4.6);
  k.screws(7.5, 2.4, 3.4, 'frame', 0.05);
  const pad = k.corner([[12.4, 1.6], [25, 1.6], [26, 3], [24, 5.6], [16.5, 9.8], [9.8, 16.5], [5.6, 24], [3, 26], [1.6, 25], [1.6, 12.4], [12.4, 12.4]]);
  k.piece('pad', pad, f - 0.2, f + 0.4);
  k.piece('pad', pad, b - 0.4, b + 0.2);
  // Thick wedges join the flanges near the corners on each side.
  sideWedges(k, fl, 17, 31, 1.2);
}

/** Sloped walls between the flanges beside each corner, as on Thermalright's frames. */
function sideWedges(k: Kit, fl: number, x0: number, x1: number, back: number) {
  const z = k.d / 2 - fl;
  for (let i = 0; i < 4; i++)
    for (const s of [1, -1]) {
      const g = plate([[s * (k.h - x0), -z], [s * (k.h - x0), z], [s * (k.h - x1), z * 0.42], [s * (k.h - x1), -z * 0.42]], 0, 1, 0);
      g.rotateX(Math.PI / 2);
      g.translate(0, k.h - back, 0);
      g.rotateZ((i * Math.PI) / 2);
      k.put('frame', g);
    }
}

/** The square closed block of Lian Li's fans, with rounded struts of light on the two sides that face out. */
function lianLiBody(k: Kit, c: number) {
  const { h, f, b } = k;
  k.duct(1.6, 2.2);
  k.put('frame', block(withHole(octagon(h - 0.5, c), k.open + 1), b, f, 48, 0.4));
}

/** A TL or SL Wireless: corner covers hiding the screws, with a tiny slanted mark near each tip. */
function wirelessBody(k: Kit, chamfer: number) {
  lianLiBody(k, 0.8);
  const { f } = k;
  k.piece('pad', k.corner([[2.6, 2.6], [chamfer - 7, 2.6], [2.6, chamfer - 7]]), f - 0.2, f + 0.25);
  k.piece('frame', k.corner([[chamfer - 11.6, 3.6], [chamfer - 10.8, 3.6], [chamfer - 12.6, 5.4], [chamfer - 13.4, 5.4]]), f + 0.1, f + 0.4, 0);
}

/** Lit rails on the front along the row's two long sides, turning 45 degrees across each corner. */
function rails(k: Kit, chamfer: number, w: number) {
  const { h, f } = k;
  const kk = 1 / (k.size * 3);
  for (const s of [1, -1]) {
    const pts = edgePath(h - 0.3, chamfer, w / 2 + 0.1).map(([x, y]) => [x, y * s] as P);
    k.light(ribbon(pts, w, f + 0.12, k.phase, kk));
  }
}
/** Places a flat strip drawn in x and depth onto the side face at +y or -y. */
const onSide = (g: THREE.BufferGeometry, s: number, out: number) => {
  g.rotateX(-Math.PI / 2);
  g.translate(0, out, 0);
  return s > 0 ? g : g.rotateZ(Math.PI);
};

function tlSides(k: Kit) {
  const kk = 1 / (k.size * 3);
  for (const s of [1, -1]) {
    k.put('dark', onSide(plate([[-k.h + 2, k.b + 3], [k.h - 2, k.b + 3], [k.h - 2, k.f - 2.4], [-k.h + 2, k.f - 2.4]], 0, 0.1, 0), s, k.h - 0.15));
    for (let i = 0; i < 5; i++) {
      const y = k.f - 2.6 - i * 4.2;
      const step = i < 2 ? 2 : 1.4;
      const e = k.h - 3 - i * 1.6;
      const g = ribbon([[-e, y - step], [-e + 12, y - step], [-e + 15, y], [e - 15, y], [e - 12, y - step], [e, y - step]], i ? 0.7 : 1.3, 0, k.phase, kk);
      k.light(onSide(g, s, k.h + 0.1), 1 - i * 0.17);
    }
  }
}
function slSides(k: Kit) {
  for (const s of [1, -1] as const) {
    // The middle of the side stands out a little; the thin second light runs its full length at the front edge.
    k.put('frame', onSide(plate([[-34, k.b + 1], [34, k.b + 1], [30, k.f - 3], [-30, k.f - 3]], 0, 0.5, 0), s, k.h - 0.5));
    k.light(sideLine(s, k.h + 0.1, -k.h + 1, k.h - 1, k.f - 1.2, 1.2, k.phase + 0.33, 1 / (k.size * 3)));
  }
}

const DARK: Two = ['#282a2e', '#cfd2d6'];
const BLADE: Two = ['#33363b', '#d2d4d8'];
const INK: Two = ['#f2f3f5', '#8d9197'];
const ink = (w: boolean) => INK[w ? 1 : 0];
/** be quiet!'s names on the Silent Wings are gloss on matt, barely visible. */
const FAINT: Two = ['#0f1012', '#b9bdc3'];

/** A plain frame of two flanges with a screw hole in each corner. */
function plainBody(k: Kit, r = 4, fl = 4.2) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  k.flange(roundedSquare(h - 0.4, r), f - fl, f, [7.5, 2.4]);
  k.flange(roundedSquare(h - 0.4, r), b, b + fl, [7.5, 2.4]);
  k.posts(7.5, 5);
  k.screws(7.5, 2.4, 4.4, 'frame', 0.2);
}
/** DeepCool FK120 and FC120: a closed square frame with thick rubber blocks for corners. */
function deepcoolBody(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  k.put('frame', block(withHole(roundedSquare(h - 0.8, 3), k.open + 1.4), b + 0.4, f - 0.4, 48, 0.4));
  const pad = k.corner([[4, 0.2], [18, 0.2], [18, 9], [9, 18], [0.2, 18], [0.2, 4], [1.4, 1.4]]);
  k.piece('pad', pad, f - 7, f + 0.3);
  k.piece('pad', pad, b - 0.3, b + 7);
  k.blind(7.5, 2.4, 0.36);
  k.screws(7.5, 2.4, 4.2, 'pad', 0.4);
}

/** Thermalright's X28 and K12 frames: closed sides, plain flanges with rubber corners. */
function closedBody(k: Kit, ribs: boolean) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  k.put('frame', block(withHole(roundedSquare(h - 0.9, 3), k.open + 1.4), b + 0.3, f - 0.3, 48, 0.4));
  const pad = k.corner([[4, 0.4], [21, 0.4], [16, 6], [11.5, 11.5], [6, 16], [0.4, 21], [0.4, 4], [1.6, 1.6]]);
  k.piece('pad', pad, f - 4, f + 0.2);
  k.piece('pad', pad, b - 0.2, b + 4);
  k.blind(7.5, 2.4, 0.26);
  k.screws(7.5, 2.4, 4, 'pad', 0.3);
  // Slanted facets on the sides, or a run of chevrons.
  const at = (g: THREE.BufferGeometry, i: number) => g.rotateX(-Math.PI / 2).translate(0, h - 0.9, 0).rotateZ((i * Math.PI) / 2);
  for (let i = 0; i < 4; i++) {
    if (ribs) for (let j = -4; j <= 4; j++) k.put('frame', at(plate(band([[j * 6 - 3, b + 2.5], [j * 6 + 3, 0], [j * 6 - 3, f - 2.5]], 2), 0, 0.8, 0.2), i));
    else k.put('frame', at(plate([[-30, b + 1], [-6, b + 1], [12, f - 1], [-22, f - 1]], 0, 0.8, 0.3), i), at(plate([[2, b + 1], [34, b + 1], [40, f - 1], [20, f - 1]], 0, 0.6, 0.3), i));
  }
}
/** Four lit arcs beside the round opening, one towards each corner. */
const cornerArcs = (k: Kit) => {
  for (let i = 0; i < 4; i++) k.light(ribbon(arcPts(k.open + 2.6, 31 + i * 90, 59 + i * 90, 14), 1.3, k.f + 0.14, k.phase + i * 0.25, 1 / 260));
};
/** The thin cube drawn on Thermalright's TL-H12 hub, a brass dot in the middle. */
const cube: Draw = (g) => {
  dot(19, '#1a1b1e')(g);
  g.strokeStyle = '#8f939a';
  g.lineWidth = 0.7;
  const p = (a: number, r: number): P => [r * Math.sin(a * RAD), -r * Math.cos(a * RAD)];
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(...p(i * 60, 11));
    g.lineTo(...p(i * 60 + 60, 11));
    if (i % 2 === 0) {
      g.moveTo(...p(i * 60, 11));
      g.lineTo(...p(i * 60, 3.4));
      g.moveTo(...p(i * 60 + 60, 5.5));
      g.lineTo(...p(i * 60, 5.5));
    }
    g.stroke();
  }
  dot(2.7, '#b8935a')(g);
};
/** Cooler Master's hexagon as an outline. */
const hexagon = (w: number, ink: string): Draw => (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.9;
  g.beginPath();
  for (const [x, y] of [[-1, 0.4], [-1, -0.4], [0, -0.76], [1, -0.4], [1, 0.4], [0, 0.76]] as P[]) g.lineTo((x * w) / 2, (y * w) / 2);
  g.closePath();
  g.stroke();
};
/** ID-COOLING's folded diamond. */
const idCooling = (w: number, ink: string): Draw => (g) => {
  g.fillStyle = ink;
  for (const s of [1, -1]) {
    g.beginPath();
    for (const [x, y] of [[0.12, -1], [1, 0], [0.12, 1], [0.12, 0.45], [0.5, 0], [0.12, -0.45]] as P[]) g.lineTo((s * x * w) / 2, (s * y * w) / 2);
    g.closePath();
    g.fill();
  }
};
/** Words set round a ring, tops outwards, or inwards along its lower half (`step` below 0). */
const ringWord = (text: string, r: number, h: number, ink: string, from: number, step: number): Draw => (g) => {
  g.save();
  g.rotate(from * RAD);
  for (const ch of text) {
    g.save();
    g.translate(0, -r);
    if (step < 0) g.rotate(Math.PI);
    word(ch, h * (ch === 'I' ? 0.3 : 0.72), 0, ink, '600')(g);
    g.restore();
    g.rotate(step * RAD);
  }
  g.restore();
};

const LOOKS: Record<MeasuredLookId, Look> = {
  // ----- fans that only come on an AIO's radiator -----
  fk120: {
    blades: FK120, hub: 21.5, cap: 18.6, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: BLADE, capCol: ['#161719', '#eceef0'],
    print: () => deepcool(17, '#1fb5b0'),
    body: deepcoolBody,
  },
  fc120: {
    blades: FK120, hub: 21.5, cap: 18.2, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#161719', '#eceef0'],
    print: () => deepcool(17, '#1fb5b0'),
    body: deepcoolBody,
  },
  f120p: {
    blades: F120P, hub: 17.5, cap: 16, open: 56.5, back: 18, struts: { n: 4, w: 4.5, a: 45 },
    frame: DARK, blade: BLADE, capCol: ['#33353a', '#e6e8ea'],
    body: (k) => plainBody(k, 3),
  },
  'light-wings-lx': {
    blades: LWLX, hub: 22, cap: 17.5, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 45, bend: -35 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0f1012', '#0f1012'],
    print: () => beQuiet(22, '#ffffff'),
    body: (k) => {
      plainBody(k, 5, 3.6);
      k.sideWord('be quiet!', 26, 0, k.open + 1.75, '#3d3f44', 2);
    },
  },
  'tl-c12b-s': {
    blades: C12C, hub: 21, cap: 20, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2b2b2e', '#d2d4d8'], blade: ['#eceef0', '#eef0f2'], milky: 1, capCol: ['#eceef0', '#eef0f2'],
    print: () => both(dot(15.5, '#0d0e10'), thermalrightBlocks(15, '#f2f3f5')),
    body: c12cBody,
  },
  'tl-e12b-s': {
    blades: C12C, hub: 21, cap: 20, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2b2b2e', '#d2d4d8'], blade: ['#eceef0', '#eef0f2'], milky: 1, capCol: ['#eceef0', '#eef0f2'],
    // No name on the hub: a thin ring round a brass-coloured centre.
    print: () => both(dot(17, '#131416'), thinRing(10.5, 0.5, '#6b6e74'), dot(3.6, '#b8935a')),
    body: c12cBody,
  },
  'msi-argb': {
    blades: { ...FK120, sweep: [0, 10, 20, 29, 36] }, hub: 20, cap: 17.5, open: 56.5, back: 20, struts: { n: 4, w: 4, a: 45, bend: -30 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3a3c40', '#8d9197'],
    body: (k) => {
      plainBody(k, 4);
      const pad = k.corner([[9, 1], [22, 1], [20, 5], [13.5, 13.5], [5, 20], [1, 22], [1, 9], [9, 9]]);
      k.piece('pad', pad, k.f - 0.1, k.f + 0.4);
    },
  },
  'rs120-black': {
    blades: RS120, hub: 21.5, cap: 20, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#d2d4d8'], blade: BLADE, capCol: ['#2a2c30', '#eceef0'],
    print: () => corsair(12, '#5a5d63'),
    body: (k) => LOOKS.rs120.body(k),
  },
  'galahad-p28': {
    blades: P28, hub: 24, cap: 22.5, open: 54.5, back: 22, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#2a2a30', '#cccdd3'], blade: ['#3d3e47', '#d2d3d8'], capCol: ['#77797d', '#d6d7dc'],
    body: (k) => LOOKS.p28.body(k),
  },

  p14: {
    blades: P14, hub: 20.5, cap: 19.6, open: 66, back: 21, struts: { n: 4, w: 4.4, a: 0, bend: -115 },
    frame: DARK, blade: BLADE, capCol: ['#1b1c1f', '#eceef0'],
    print: (w) => both(arctic(16.5, ink(w)), notchedRing(ink(w))),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 4.8;
      k.duct(1.6, 2.4);
      // Five slanted louvres in each corner, stepping down along the round opening.
      const cut = ([[24, 5.2, 8.4], [18, 12, 15.6], [13.5, 18.2, 21.8], [8.5, 24, 28], [4, 29.6, 34]] as const).map(([from, t0, t1]): P[] => {
        const inner = (t: number) => Math.sqrt(Math.max(0, (k.open + 3) ** 2 - (h - t) ** 2));
        return [[h - from, h - t0], [h - from + 3, h - t1], [Math.max(inner(t1), 0), h - t1], [Math.max(inner(t0), h - from - 16), h - t0]];
      });
      k.flange(octagon(h - 0.4, 2), f - fl, f, [7.5, 2.25], { cut });
      k.flange(octagon(h - 0.4, 2), b, b + fl, [7.5, 2.25], { cut });
      for (const z of [f - fl - 0.3, b + fl]) k.piece('dark', k.tri(3, 40, k.open + 1.8), z, z + 0.3, 0);
      k.screws(7.5, 2.25, 4.5, 'frame', 0.15);
      k.posts(7.5, 4.5);
    },
  },
  'p12-max': {
    blades: P12_MAX, hub: 20.5, cap: 19.6, open: 55, back: 21, struts: { n: 4, w: 4.5, a: 45 },
    frame: ['#2b2d30', '#d0d3d7'], blade: BLADE, capCol: ['#1f2023', '#c3c7cc'],
    print: (w) => both(arctic(15.1, w ? '#ffffff' : INK[0]), thinRing(16.35, 0.75, w ? '#ffffff' : INK[0])),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.8, 3.6);
      // The corners stand a little lower than the round lip, and the edges step in along the middle.
      const outline = () => shapeOf([0, 1, 2, 3].flatMap((i) => turnPts([[h - 0.9, -14], [h - 0.9, 14], [h - 0.3, 20], [h - 0.3, h - 5], [h - 1.8, h - 1.8], [h - 5, h - 0.3], [20, h - 0.3], [14, h - 0.9]], i)));
      k.flange(outline(), f - 4.6, f - 0.9, [7.5, 2.3]);
      k.flange(outline(), b + 0.9, b + 4.6, [7.5, 2.3]);
      k.posts(7.5, 4.6);
      // One rubber tongue per corner, round at the screw and widening towards the ring.
      const tongue: P[] = [...Array.from({ length: 9 }, (_, i) => k.diag(10.6 - 5.4 * Math.cos(((i / 8) * 180 - 90) * RAD), 5.4 * Math.sin(((i / 8) * 180 - 90) * RAD))), k.diag(24.6, 6.5), k.diag(25.6, 0), k.diag(24.6, -6.5)];
      k.piece('pad', tongue, f - 1, f - 0.2);
      k.piece('pad', tongue, b + 0.2, b + 1);
      k.screws(7.5, 2.2, 3.4, 'pad', -0.05);
      k.blind(7.5, 2.2, -0.12);
      k.put('dark', k.turned([[k.open + 0.6, f + 0.03], [k.open + 1.1, f + 0.03]]));
    },
  },
  'p12-pro': {
    blades: P12_PRO, hub: 26, cap: 21, open: 55.5, back: 25, struts: { n: 4, w: 4.5, a: 41, off: 20 },
    frame: DARK, blade: ['#2f3135', '#2f3135'], capCol: ['#26272a', '#26272a'],
    print: () => arctic(18, '#6b6e74', '#08090a'),
    backLabel: () => arctic(17, '#3b3d42'),
    body: p12ProBody,
  },
  'p12-pro-argb': {
    blades: P12_PRO, hub: 26, cap: 21, open: 55.5, back: 25, struts: { n: 4, w: 4.5, a: 41, off: 20 },
    frame: DARK, blade: ['#e9ebee', '#e9ebee'], milky: 1, capCol: ['#1a1b1e', '#1a1b1e'],
    print: () => arctic(18, '#7a7d83', '#3a3c40'),
    backLabel: () => arctic(17, '#3b3d42'),
    body: p12ProBody,
  },
  'p12-pro-rev': {
    blades: P12_REV, hub: 20.5, cap: 19.8, open: 55, back: 20, struts: { n: 4, w: 2.6, a: 52, off: 4 },
    frame: DARK, blade: ['#33353a', '#33353a'], capCol: ['#2b2d30', '#2b2d30'],
    print: () => arctic(15.3, '#7a7d83', '#08090a'),
    body: p12ProBody,
  },
  'silent-wings-4': {
    blades: SW4, hub: 25.5, cap: 21.5, open: 64.5, back: 25, struts: { n: 4, w: 5.5, a: 165, bend: -42 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'],
    print: (w) => beQuiet(33, FAINT[w ? 1 : 0]),
    backLabel: () => label(22.5, '#121315', '#f2f3f5', [['be quiet!', 20, -12], ['SILENT WINGS 4', 31, -5]]),
    body: (k) => {
      const { h, f, b } = k;
      // The round duct is the fan's main shape, bulging to the frame's edge half way along each side.
      k.put('frame', k.turned([[k.open + 2.4, f - 0.6], [k.open + 1.8, f], [k.open + 0.9, f], [k.open, f - 1.4], [k.open, b + 1.4], [k.open + 0.9, b], [k.open + 1.8, b], [k.open + 2.4, b + 0.6]]));
      k.put('frame', k.smooth([[k.open + 2.4, f - 0.6], [h - 1.4, f - 5], [h - 0.2, 4.5], [h - 0.2, -4.5], [h - 1.4, b + 5], [k.open + 2.4, b + 0.6]]));
      // A thin square body behind it, notched near the corner mounts.
      const e = h - 0.4;
      const quarter: P[] = [[e, -48], [e, 48], [e - 1.6, 49], [e - 1.6, 53], [e, 54], [e, e - 3], [e - 3, e], [54, e], [53, e - 1.6], [49, e - 1.6], [48, e]];
      const body = shapeOf([0, 1, 2, 3].flatMap((i) => turnPts(quarter.slice(1), i)));
      withHole(body, k.open + 1.5);
      k.put('frame', block(body, -4.5, 4.5, 48, 0.3));
      // Rubber mounts clipped into the corners, standing the full depth, each with its screw hole.
      for (const [x, y] of k.holes(7.5)) {
        const m = k.turned([[2.2, f - 5], [2.2, f], [4.9, f], [5.7, f - 0.8], [5.7, b + 0.8], [4.9, b], [2.2, b], [2.2, b + 5]], 24);
        m.translate(x, y, 0);
        k.put('pad', m);
      }
      k.piece('pad', [k.diag(6.4, 6), k.diag(6.4, -6), k.diag(19, -4), k.diag(19, 4)], -8.5, 8.5);
      k.blind(7.5, 2.2, 0.04);
      k.sideWord('be quiet!', 26, 0, h - 0.05, k.white ? '#c4c8cd' : '#121315', 2);
    },
  },
  'silent-wings-pro-4': {
    blades: SWP4, hub: 25.5, cap: 21.5, open: 56, back: 25, struts: { n: 4, w: 5, a: 165, bend: -45 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'],
    print: (w) => beQuiet(32, FAINT[w ? 1 : 0]),
    backLabel: () => label(23, '#121315', '#f2f3f5', [['be quiet!', 20, -12.5], ['SILENT WINGS PRO 4', 35, -6.5], ['M / HS / UHS', 12, 12]], (g) => {
      // The speed switch at the bottom of the label.
      g.fillStyle = '#26282b';
      g.fillRect(-9, 15, 18, 4);
      g.fillStyle = '#5a5d63';
      g.fillRect(-2.5, 15.7, 5, 2.6);
    }),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 3.2);
      k.put('frame', block(withHole(roundedSquare(h - 1, 3.6), k.open + 1.4), b + 2.2, f - 2.2, 48));
      const cut = [k.tri(3, 27, k.open + 3.6)];
      k.flange(roundedSquare(h - 0.4, 4), f - 2.4, f, null, { cut, open: k.open + 1.4 });
      k.flange(roundedSquare(h - 0.4, 4), b, b + 2.4, null, { cut, open: k.open + 1.4 });
      // A raised square plate, turned 45 degrees, carries each screw hole over the sunken corner.
      const c = 7.5 * Math.SQRT2;
      const sq: P[] = [k.diag(c - 7, 3.3), k.diag(c - 7, -3.3), k.diag(c + 6, -6), k.diag(c + 6, 6)];
      for (const [z0, z1] of [[f - 2.3, f - 0.1], [b + 0.1, b + 2.3]] as const) k.piece('frame', sq, z0, z1);
      k.screws(7.5, 2.3, 3.4, 'frame', 0.1);
      k.blind(7.5, 2.3, 0.04);
      // Closed sides: a rail along the middle and a clip near each end.
      for (let i = 0; i < 4; i++) {
        for (const [a, c2, z0, z1] of [[-30, 30, -6.4, -5.2], [-30, 30, 5.2, 6.4], [-47, -40, -4, 4], [40, 47, -4, 4]] as const) {
          const g = plate([[a, z0], [c2, z0], [c2, z1], [a, z1]], 0, 0.7, 0.2);
          g.rotateX(-Math.PI / 2);
          g.translate(0, h - 1, 0);
          g.rotateZ((i * Math.PI) / 2);
          k.put('frame', g);
        }
      }
      k.sideWord('be quiet!', 26, 0, h - 0.9, k.white ? '#c4c8cd' : '#121315', 2);
    },
  },
  'pure-wings-3': {
    blades: PW3, hub: 22.5, cap: 18.5, open: 66.5, back: 20, struts: { n: 4, w: 4, a: 45, bend: -35 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#36393d', '#d6d8dc'], capCol: ['#17181a', '#eceef0'],
    print: (w) => beQuiet(26, w ? '#8d9197' : '#ffffff'),
    backLabel: () => label(18.5, '#121315', '#f2f3f5', [['be quiet!', 15, -9], ['PURE WINGS 3', 21, -4]]),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 3.6;
      k.duct(1.2, 2.2);
      // Between the flanges the duct flares out to both, so each side narrows to a slot in the middle.
      k.put('frame', k.smooth([[h - 0.3, f - fl], [h - 0.9, 7], [k.open + 1.4, 4], [k.open + 1.4, -4], [h - 0.9, -7], [h - 0.3, b + fl]]));
      k.flange(roundedSquare(h - 0.4, 3), f - fl, f, [7.5, 2.25]);
      k.flange(roundedSquare(h - 0.4, 3), b, b + fl, [7.5, 2.25]);
      k.posts(7.5, 4.4);
      k.screws(7.5, 2.25, 5, 'frame', 0.2);
      // The smooth band round the opening ends in a fine step, and an L-shaped groove follows the corner.
      const groove = (pts: P[], w: number) => {
        k.piece('dark', band(pts, w), f, f + 0.06, 0);
        k.piece('dark', band(pts, w), b - 0.06, b, 0);
      };
      const s = k.size / 140;
      groove(arcPts(k.open + 7.6 * s, 25, 65), 0.45);
      groove(k.corner([[28 * s, 2.6], [14.6, 2.6], [14.6, 7.5]]), 0.7);
      groove(k.corner([[2.6, 28 * s], [2.6, 14.6], [7.5, 14.6]]), 0.7);
    },
  },
  p28: {
    blades: P28, hub: 23, cap: 20, open: 54.5, back: 22, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#2a2a30', '#cccdd3'], blade: ['#3d3e47', '#d2d3d8'], capCol: ['#1d1c21', '#d6d7dc'],
    print: (w) => lianLi(11.5, w ? '#a9adb4' : '#e3e5ea'),
    body: (k) => {
      const { h, f, b } = k;
      lianLiBody(k, 4);
      const c: P[] = [[4.4, 0.8], [18, 0.8], [23.5, 1.8], [22, 5.4], [18.6, 7.2], [13.4, 13.4], [7.2, 18.6], [5.4, 22], [1.8, 23.5], [0.8, 18], [0.8, 4.4]];
      k.piece('pad', k.corner(c), f - 0.2, f + 0.6);
      k.piece('pad', k.corner(c), b - 0.6, b + 0.2);
      k.blind(8, 2.1, 0.65, 1.3);
      // The two sides that face out of a row carry a brushed strip with a bright outline and centre line.
      for (const s of [1, -1]) {
        k.put('frame', onSide(plate([[-54, b + 3], [54, b + 3], [54, f - 3], [-54, f - 3]], 0, 0.4, 0), s, h - 0.6));
        const line = (pts: P[]) => k.put('metal', onSide(plate(band(pts, 0.6), 0, 0.15, 0), s, h - 0.2));
        line([[-52, b + 5], [52, b + 5]]);
        line([[-52, f - 5], [52, f - 5]]);
        line([[-52, b + 5], [-52, f - 5]]);
        line([[52, b + 5], [52, f - 5]]);
        line([[-44, 0], [44, 0]]);
      }
      // The sides that join carry gold connector pads.
      for (const s of [1, -1]) {
        const g = new THREE.BoxGeometry(0.3, 12, 7);
        g.translate(s * (h - 0.4), -30 * s, 0);
        k.put('dark', g);
      }
    },
  },
  'tl-wireless': {
    blades: P28, hub: 21, cap: 19.5, open: 54, back: 21, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#1f2125', '#d3d5d9'], blade: ['#2e3035', '#d3d5d9'],
    print: (w) => both(thinRing(12.6, 0.3, w ? '#7f848c' : '#8a8e96'), lianLi(9, w ? '#7f848c' : '#8a8e96')),
    body: (k) => {
      wirelessBody(k, 30);
      rails(k, 30, 2);
      tlSides(k);
    },
  },
  'tl-lcd-wireless': {
    blades: P28, hub: 26, cap: 24.6, open: 54, back: 24, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#1f2125', '#d3d5d9'], blade: ['#2e3035', '#d3d5d9'],
    body: (k) => {
      wirelessBody(k, 30);
      rails(k, 30, 2);
      tlSides(k);
    },
  },
  'sl-wireless': {
    blades: SL7, hub: 18, cap: 17, open: 54, back: 18, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#1f2125', '#d3d5d9'], blade: ['#2e3035', '#d3d5d9'],
    print: () => both(thinRing(10.4, 0.4, '#7f848c'), lianLi(8, '#7f848c')),
    body: (k) => {
      wirelessBody(k, 28);
      rails(k, 28, 4.6);
      slSides(k);
    },
  },
  'sl-wireless-lcd': {
    blades: P28, hub: 25, cap: 23.8, open: 54, back: 24, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#1f2125', '#d3d5d9'], blade: ['#2e3035', '#cfd2d6'],
    body: (k) => {
      wirelessBody(k, 28);
      rails(k, 28, 4.6);
      slSides(k);
    },
  },
  t30: {
    blades: T30, hub: 22.5, cap: 21.6, open: 55.5, back: 22, struts: { n: 4, w: 5, a: 42.6, off: 18 },
    // Sold in grey only.
    frame: ['#2f3135', '#2f3135'], blade: ['#54575f', '#54575f'], hubCol: ['#6e7178', '#6e7178'],
    // No name on the hub: faint radial marks and a ring of small dimples.
    print: () => (g) => {
      g.strokeStyle = '#62656c';
      g.fillStyle = '#4c4f56';
      g.lineWidth = 0.35;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        g.beginPath();
        g.moveTo(6 * Math.cos(a), 6 * Math.sin(a));
        g.lineTo(17 * Math.cos(a), 17 * Math.sin(a));
        g.stroke();
        g.beginPath();
        g.arc(18.8 * Math.cos(a + 0.3), 18.8 * Math.sin(a + 0.3), 0.8, 0, Math.PI * 2);
        g.fill();
      }
    },
    backLabel: () => label(19.5, '#17181b', '#f2f3f5', [['T30', 8, -12], ['PHANTEKS', 30, -3], ['ADVANCED', 10, 7], ['PERFORMANCE', 13, 10], ['HYBRID', 7, 13]]),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 4.6;
      k.duct(1.6, 1.8);
      const z1 = f - 0.4;
      k.flange(roundedSquare(h - 0.4, 4.6), z1 - fl, z1, [7.5, 2.4]);
      k.flange(roundedSquare(h - 0.4, 4.6), b + 0.4, b + 0.4 + fl, [7.5, 2.4]);
      k.posts(7.5, 4.6);
      // Three fine raised lines curve round the opening in each corner.
      for (const r of [58.6, 60.8, 63]) {
        const a = Math.acos(Math.min(1, (h - 1.2) / r)) / RAD;
        for (const [lo, hi] of [[z1 - 0.1, f], [b, b + 0.5]] as const) k.piece('frame', band(arcPts(r, a, 90 - a, 14), 0.9), lo, hi, 0.2);
      }
      const pad = k.corner([[4.6, 0.7], [14.5, 0.7], [16.6, 2.4], [15.6, 5.2], [5.2, 15.6], [2.4, 16.6], [0.7, 14.5], [0.7, 4.6], [1.8, 1.8]]);
      k.piece('pad', pad, z1 - 0.1, f + 0.5);
      k.piece('pad', pad, b - 0.5, b + 0.5);
      k.screws(7.5, 2.4, 3.8, 'pad', 0.55);
      k.blind(7.5, 2.4, 0.56);
      // Open sides: a thin rib half way that splits into a long six-sided loop, two uprights near each end.
      k.put('frame', block(withHole(roundedSquare(h - 1.2, 4), k.open + 1.2), -0.5, 0.5, 48));
      for (let i = 0; i < 4; i++) {
        for (const s of [1, -1]) {
          const g = plate(band([[-17, 0], [-12, s * 2.6], [12, s * 2.6], [17, 0]], 1), 0, 2, 0);
          g.rotateX(Math.PI / 2);
          g.translate(0, h - 0.6, 0);
          g.rotateZ((i * Math.PI) / 2);
          k.put('frame', g);
          for (const x of [44, 48.5]) {
            const u = new THREE.BoxGeometry(1, 6, k.d - 2 * fl);
            u.translate(s * x, h - 4.4, 0);
            u.rotateZ((i * Math.PI) / 2);
            k.put('frame', u);
          }
        }
      }
      k.sideWord('PHANTEKS', 24, z1 - fl / 2, h - 0.3, '#63666c');
    },
  },
  rs120: {
    blades: RS120, hub: 21.5, cap: 20, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#d2d4d8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1a1b1e', '#eceef0'],
    print: (w) => corsair(12, w ? '#4a4d53' : '#4b4e54'),
    backLabel: (w) => corsair(15, w ? '#c4c8cd' : '#3b3d42'),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 4.2;
      k.duct(1.6, 2);
      // Two deep pockets in each corner, one each side of a diagonal bar.
      const a = (r: number, d0: number): P => [r * Math.cos(d0 * RAD), r * Math.sin(d0 * RAD)];
      const right: P[] = [k.corner([[2.8, 16.5]])[0]!, a(60.6, 24), a(60.4, 28), a(60.4, 33), a(60.4, 38), k.corner([[9.2, 16.5]])[0]!].map(([x, y]) => [Math.min(x, h - 2.8), y] as P);
      const top = right.map(([x, y]) => [y, x] as P).reverse();
      for (const [z0, z1] of [[f - fl, f], [b, b + fl]] as const) k.flange(roundedSquare(h - 0.4, 4), z0, z1, [7.5, 2.4], { cut: [right, top] });
      // The pockets' floors.
      for (const z of [f - fl - 0.4, b + fl]) k.put('frame', block(withHole(roundedSquare(h - 1, 4), k.open + 1.4), z, z + 0.4, 48));
      k.posts(7.5, 5.4);
      k.screws(7.5, 2.3, 6.2, 'pad', 0.4);
    },
  },
  'rs140-max': {
    blades: RS140, hub: 23, cap: 21.6, open: 67.5, back: 23, struts: { n: 9, w: 2.5, a: 0, bend: -38 },
    // Sold in black only.
    frame: ['#2a2c2e', '#2a2c2e'], blade: ['#313336', '#313336'], capCol: ['#26272a', '#26272a'],
    print: () => corsair(11, '#0c0d0e'),
    backLabel: () => corsair(14, '#0c0d0e'),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 5;
      k.duct(1.4, 1.8);
      for (const [z0, z1] of [[f - fl, f], [b, b + fl]] as const) k.flange(octagon(h - 0.4, 8), z0, z1, [7.5, 2.4]);
      // Solid corners the full depth, leaving one long sunken window in each side.
      k.piece('frame', k.corner([[8.6, 0.8], [21, 0.8], [26, 7], [12, 12], [7, 26], [0.8, 21], [0.8, 8.6]]), b + 1, f - 1, 0);
      const pad: P[] = [k.diag(6.4, 5.5), k.diag(6.4, -5.5), k.diag(26, -5.5), k.diag(26, 5.5)];
      k.piece('pad', pad, f - 0.2, f + 0.5);
      k.piece('pad', pad, b - 0.5, b + 0.2);
      k.blind(7.5, 2.3, 0.54);
    },
  },
  'tl-c12c': {
    blades: C12C, hub: 21, cap: 20.2, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    // Sold in black only.
    frame: ['#2b2b2e', '#2b2b2e'], blade: ['#34353a', '#34353a'], capCol: ['#2b2b2e', '#2b2b2e'],
    print: () => both(dot(15, '#212225'), thinRing(15.5, 0.7, '#a9acb2'), thermalright(1, '#f2f3f5')),
    backLabel: () => label(18, '#eceef0', '#1a1b1e', [['TR', 6, -11], ['TL-C12C PWM', 20, -6], ['1550RPM', 9, -2.5]]),
    body: c12cBody,
  },
  'tl-c12c-s': {
    blades: C12C, hub: 21, cap: 20, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2b2b2e', '#d2d4d8'], blade: ['#eceef0', '#eef0f2'], milky: 1, capCol: ['#eceef0', '#eef0f2'],
    print: () => both(dot(15.5, '#141517'), thermalright(0.92, '#f2f3f5')),
    backLabel: () => label(18, '#141517', '#f2f3f5', [['TR', 6, -11], ['TL-C12C-S PWM', 22, -6], ['1550RPM', 9, -2.5]], rainbowRing(17.4, 0.9)),
    body: c12cBody,
  },
  'tl-c12-pro': {
    blades: C12PRO, hub: 21.5, cap: 21, open: 57, back: 21, struts: { n: 4, w: 4, a: 60, bend: -60 },
    frame: ['#2b2b2e', '#d2d4d8'], blade: ['#34353a', '#d3d5d9'], capCol: ['#2f3034', '#e9ebed'],
    // No name on the hub: nine short slots in a ring.
    print: (w) => (g) => {
      g.strokeStyle = w ? '#8f949b' : '#0d0e10';
      g.lineWidth = 2.2;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.arc(0, 0, 17, (i / 9) * Math.PI * 2, ((i + 0.55) / 9) * Math.PI * 2);
        g.stroke();
      }
      g.lineWidth = 0.3;
      g.beginPath();
      g.arc(0, 0, 8.4, 0, Math.PI * 2);
      g.stroke();
    },
    backLabel: () => label(19, '#26282c', '#f2f3f5', [['TR', 7, -11], ['TL-C12 PRO PWM', 24, -6], ['1850RPM', 9, -2.5]]),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 4.2;
      k.duct(1.6, 2);
      k.flange(roundedSquare(h - 1, 4), f - 0.4 - fl, f - 0.4, [7.5, 2.5]);
      k.flange(roundedSquare(h - 1, 4), b + 0.4, b + 0.4 + fl, [7.5, 2.5]);
      k.posts(7.5, 5);
      // Thick rubber over each corner of both flanges, its inner edge following the opening.
      const cover = k.tri(0.2, 29, k.open + 2.2);
      cover.splice(0, 1, [h - 0.2, h - 5], [h - 1.7, h - 1.7], [h - 5, h - 0.2]);
      k.piece('pad', cover, f - fl - 0.8, f + 0.2, 0.4);
      k.piece('pad', cover, b - 0.2, b + fl + 0.8, 0.4);
      k.blind(7.5, 2.5, 0.28);
      k.screws(7.5, 2.5, 4.5, 'pad', 0.4);
      sideWedges(k, fl, 26, 40, 1.4);
    },
  },

  // ----- fans that come on air coolers -----
  'tl-c12w': {
    blades: C12C, hub: 21, cap: 20.2, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    // Sold in white only; the logo is white on white.
    frame: ['#e9ebee', '#e9ebee'], blade: ['#eef0f2', '#eef0f2'], capCol: ['#eef0f2', '#eef0f2'],
    print: () => both(thinRing(15.5, 1.1, '#9ea2a8'), thermalright(0.95, '#dde0e4')),
    body: c12cBody,
  },
  'tl-c12c-x28': {
    blades: C12C, hub: 21, cap: 20.2, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2b2b2e', '#e9ebee'], blade: ['#34353a', '#eef0f2'], capCol: ['#2b2b2e', '#eef0f2'],
    print: (w) => (w ? thermalrightBlocks(15, '#cfd3d8') : both(dot(15, '#212225'), thinRing(15.5, 0.7, '#a9acb2'), thermalright(1, '#f2f3f5'))),
    body: c12cBody,
  },
  'tl-k12': {
    blades: K12, hub: 22, cap: 20, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2b2c30', '#e6e8eb'], blade: ['#303136', '#e9ebee'], capCol: ['#26272b', '#e3e5e8'],
    // Nine short slots round a brass-coloured centre, no name.
    print: (w) => (g) => {
      g.strokeStyle = w ? '#a9adb4' : '#0b0c0d';
      g.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.arc(0, 0, 15, (i / 9) * Math.PI * 2, ((i + 0.45) / 9) * Math.PI * 2);
        g.stroke();
      }
      dot(3.6, '#b8935a')(g);
      thinRing(8.2, 0.4, w ? '#a9adb4' : '#111214')(g);
    },
    body: (k) => {
      closedBody(k, true);
      cornerArcs(k);
    },
  },
  'tl-k12-r9': {
    blades: R9, hub: 21, cap: 19.5, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2b2c30', '#e6e8eb'], blade: ['#34363c', '#e9ebee'], capCol: ['#5a5d64', '#c9ccd1'],
    body: (k) => {
      closedBody(k, true);
      cornerArcs(k);
    },
  },
  'tl-h12-x28': {
    blades: H12, hub: 21, cap: 19.4, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2a2b2e', '#e6e8eb'], blade: ['#303236', '#e9ebee'], capCol: ['#1d1e21', '#d6d8dc'],
    print: () => cube,
    body: (k) => closedBody(k, false),
  },
  'tl-h12-r9': {
    blades: R9, hub: 21, cap: 19.5, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2a2b2e', '#e6e8eb'], blade: ['#34363a', '#e9ebee'], capCol: ['#5a5d64', '#c9ccd1'],
    body: (k) => closedBody(k, false),
  },
  'tl-e12b-v2': {
    blades: E12, hub: 21, cap: 19.8, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#29292c', '#29292c'], blade: ['#313236', '#313236'], capCol: ['#1d1d20', '#1d1d20'],
    print: () => both(ringWord('THERMALRIGHT', 13.4, 2.6, '#d9dbdf', -52, 9.4), ringWord('THERMALRIGHT', 13.4, 2.6, '#d9dbdf', 232, -9.4), thinRing(10.8, 0.3, '#a9acb2'), dot(4, '#8a6a22'), dot(1.6, '#c9a24a')),
    body: (k) => {
      plainBody(k, 4);
      k.piece('pad', k.corner([[4, 0.6], [24, 0.6], [17, 7], [11, 11], [7, 17], [0.6, 24], [0.6, 4], [1.6, 1.6]]), k.f - 0.2, k.f + 0.3);
      k.blind(7.5, 2.4, 0.36);
      sideWedges(k, 4.2, 17, 31, 1.2);
    },
  },
  'hyper-212': {
    blades: HYPER, hub: 20.5, cap: 18.5, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2a2b2e', '#2a2b2e'], blade: ['#2f3034', '#2f3034'], capCol: ['#232427', '#232427'],
    print: () => hexagon(17, '#b9bcc2'),
    body: (k) => {
      plainBody(k, 5);
      k.piece('pad', k.corner([[5, 0.4], [26, 0.4], [18, 7], [12, 12], [7, 18], [0.4, 26], [0.4, 5], [2, 2]]), k.f - 0.2, k.f + 0.4);
      k.blind(7.5, 2.4, 0.46);
      sideWedges(k, 4.2, 14, 34, 1);
    },
  },
  'mf120-halo2': {
    blades: HYPER, hub: 21, cap: 19, open: 55, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#232427', '#232427'], blade: ['#e9ebee', '#e9ebee'], milky: 1, capCol: ['#17181a', '#17181a'],
    print: () => hexagon(17, '#85888f'),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 4);
      // An X-shaped frame: the corners stand out, the sides are cut back to the ring.
      for (const [z0, z1] of [[f - 5, f - 0.4], [b + 0.4, b + 5]] as const) k.piece('frame', k.corner([[8, 0.4], [20, 6], [31, 7], [27, 19], [19, 27], [7, 31], [6, 20], [0.4, 8], [0.4, 0.4]]), z0, z1, 0.4);
      k.posts(7.5, 5);
      k.blind(7.5, 2.4, 0.1);
      // A lit ring round the opening on both faces.
      for (const z of [f + 0.15, b - 0.15]) k.light(ribbon(arcPts(k.open + 2, 0, 360, 72), 2.6, z, k.phase, 1 / (2 * Math.PI * (k.open + 2)), true));
      k.put('frame', k.turned([[h - 1, f - 4], [h - 1, b + 4]]));
    },
  },
  'id-a620': {
    blades: A620, hub: 21, cap: 19, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#26272a'], blade: ['#2d2e32', '#2d2e32'], capCol: ['#1e1f22', '#1e1f22'],
    print: () => idCooling(13, '#9a9da4'),
    body: (k) => plainBody(k, 4),
  },
  'id-214': {
    blades: { ...FK120, point: 0.2 }, hub: 21, cap: 19, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#232427', '#232427'], blade: ['#85888e', '#85888e'], capCol: ['#17181a', '#17181a'], hubCol: ['#17181a', '#17181a'],
    print: () => both(thinRing(15, 0.8, '#f2f3f5'), idCooling(11, '#f2f3f5')),
    body: (k) => {
      plainBody(k, 4);
      k.piece('pad', k.corner([[4, 0.4], [16, 0.4], [16, 8], [8, 16], [0.4, 16], [0.4, 4], [1.6, 1.6]]), k.f - 0.1, k.f + 0.4);
      k.piece('pad', k.corner([[4, 0.4], [16, 0.4], [16, 8], [8, 16], [0.4, 16], [0.4, 4], [1.6, 1.6]]), k.b - 0.4, k.b + 0.1);
      k.blind(7.5, 2.4, 0.46);
    },
  },
  'cg-t12': {
    blades: C12C, hub: 21, cap: 20, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#45484e', '#45484e'], blade: ['#b9bdc3', '#b9bdc3'], capCol: ['#141517', '#141517'], hubCol: ['#141517', '#141517'],
    print: () => both(word('COGAGE', 22, 0, '#f2f3f5', '700'), (g) => {
      g.strokeStyle = '#f2f3f5';
      g.fillStyle = '#f2f3f5';
      g.lineWidth = 1.1;
      for (const a of [0, Math.PI]) {
        g.save();
        g.rotate(a);
        g.beginPath();
        g.arc(0, 0, 13.5, 1.25 * Math.PI, 1.72 * Math.PI);
        g.stroke();
        g.beginPath();
        g.moveTo(10.6, -10.8);
        g.lineTo(6.6, -9.8);
        g.lineTo(9.6, -13.2);
        g.fill();
        g.restore();
      }
    }),
    body: c12cBody,
  },
  'pure-wings-2': {
    blades: PW2, hub: 22, cap: 18.5, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#232427', '#232427'], blade: ['#2d2e32', '#2d2e32'], capCol: ['#17181a', '#17181a'],
    print: () => (g) => {
      // "be" is white, "quiet!" orange, as on the maker's black label.
      g.save();
      g.translate(-8.6, 0);
      word('be', 6.4, 0, '#f2f3f5', '800', 1.05)(g);
      g.translate(12, 0);
      word('quiet!', 16.5, 0, '#f08a24', '800', 1.05)(g);
      g.restore();
    },
    body: (k) => plainBody(k, 4),
  },
  'kaze-flex': {
    blades: KAZE, hub: 18.5, cap: 17, open: 56.5, back: 19, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#26272a'], blade: ['#2b2c30', '#2b2c30'], capCol: ['#1b1c1f', '#1b1c1f'],
    print: () => both(word('SCYTHE', 15, 8.4, '#8d9197', '600'), (g) => {
      g.strokeStyle = '#8d9197';
      g.lineWidth = 0.9;
      for (const s of [1, -1]) {
        g.beginPath();
        g.moveTo(s * 6.5, -10);
        g.quadraticCurveTo(s * 1.5, -3, -s * 7, 4.6);
        g.stroke();
      }
    }),
    body: (k) => {
      plainBody(k, 4);
      k.piece('pad', k.corner([[4, 0.4], [18, 0.4], [18, 9], [9, 18], [0.4, 18], [0.4, 4], [1.6, 1.6]]), k.f - 0.1, k.f + 0.4);
      k.blind(7.5, 2.4, 0.46);
    },
  },
  'silent-wings-elite': {
    blades: { ...SW4, r: SW4.r.map((r) => r * 0.955) }, hub: 24, cap: 21, open: 61.5, back: 24, struts: { n: 4, w: 5.5, a: 165, bend: -42 },
    frame: ['#26282b', '#26282b'], blade: ['#303236', '#303236'],
    print: () => beQuiet(32, FAINT[0]),
    // One big cover over the fan with its corners cut, thicker in the middle than at the edges.
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 1.8);
      const cut = 22;
      k.put('frame', block(withHole(octagon(h - 0.8, cut), k.open + 1.4), b, f - 7, 48, 0.8));
      const front = octagon(h, cut).getPoints();
      const rim = Array.from({ length: 96 }, (_, i) => (i / 96) * Math.PI * 2);
      const edge = (a: number): P => {
        const [c, s] = [Math.cos(a), Math.sin(a)];
        let t = Infinity;
        front.forEach((p, i) => {
          const q = front[(i + 1) % front.length]!;
          const det = c * (p.y - q.y) - s * (p.x - q.x);
          if (Math.abs(det) < 1e-9) return;
          const r = (p.x * (p.y - q.y) - p.y * (p.x - q.x)) / det;
          const m = (c * p.y - s * p.x) / det;
          if (r > 0 && m >= -1e-6 && m <= 1 + 1e-6) t = Math.min(t, r);
        });
        return [t * c, t * s];
      };
      const pos: number[] = [];
      rim.forEach((a, i) => {
        const e = rim[(i + 1) % rim.length]!;
        const o: P = [(k.open + 1.4) * Math.cos(a), (k.open + 1.4) * Math.sin(a)];
        const q: P = [(k.open + 1.4) * Math.cos(e), (k.open + 1.4) * Math.sin(e)];
        const [oa, qa] = [edge(a), edge(e)];
        pos.push(...o, f, ...oa, f - 7, ...qa, f - 7, ...o, f, ...qa, f - 7, ...q, f);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const joined = mergeVertices(g, 1e-3);
      joined.computeVertexNormals();
      k.put('frame', joined);
    },
  },
};

export const isMeasured = (look: FanLookId): look is MeasuredLookId => look in LOOKS;

/** The size a design was measured at, where that isn't the first one in LOOK_INFO. */
const MEASURED_AT: Partial<Record<MeasuredLookId, number>> = { p14: 140, 'silent-wings-4': 140, 'pure-wings-3': 140 };
/** The same design in the line's other size: everything round scales with the frame, the corners keep their size. */
const scaled = (look: MeasuredLookId, size: number): Look => {
  const l = LOOKS[look];
  const s = size / (MEASURED_AT[look] ?? LOOK_INFO[look].sizes[0]!);
  if (s === 1) return l;
  const grown: Look = {
    ...l,
    hub: l.hub * s,
    cap: l.cap * s,
    open: l.open * s,
    back: l.back * s,
    blades: { ...l.blades, r: l.blades.r.map((r) => r * s) },
    struts: { ...l.struts, w: l.struts.w * s, off: l.struts.off === undefined ? undefined : l.struts.off * s },
    print: l.print && ((w) => (g) => {
      g.save();
      g.scale(s, s);
      l.print!(w)(g);
      g.restore();
    }),
  };
  // The 120 mm Pure Wings 3's hub: be quiet! gives its flat face (30 mm).
  return look === 'pure-wings-3' ? { ...grown, hub: 19, cap: 15, back: 17.5, print: l.print } : grown;
};

/** Build one measured fan; see styledFan for the arguments. */
export function measuredFan(look: MeasuredLookId, size: number, d: number, slot: FanSlot, phase: number, reg: Registry, rev: boolean): StyledFan {
  const l = scaled(look, size);
  const white = slot.color === 'White';
  const pick = (c: Two) => c[white ? 1 : 0];
  const lit = slot.rgb !== 'none';
  const rainbow = slot.rgb === 'rainbow';
  const glow = new THREE.Color(slot.glow);
  const hueMaps: THREE.Texture[] = [];
  const group = new THREE.Group();
  /** The fan as seen from its front, turned round to the scene's frame. */
  const inner = new THREE.Group();
  inner.rotation.y = Math.PI;
  group.add(inner);
  const rotor = new THREE.Group();
  inner.add(rotor);
  // Case fans turn counter-clockwise seen from the front. (The rotor hangs in the turned-round group, so this is +.)
  const std = (p: THREE.MeshStandardMaterialParameters) => reg.mat(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p }));
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = inner) => {
    const o = new THREE.Mesh(reg.geo(g), m);
    to.add(o);
    return o;
  };
  const strip = (dim = 1): THREE.Material => {
    if (!lit) return std({ color: white ? '#f4f5f7' : '#4a4e57', roughness: 0.3 });
    if (!rainbow) return reg.mat(new THREE.MeshBasicMaterial({ color: glow.clone().multiplyScalar(dim), toneMapped: false, side: THREE.DoubleSide }));
    const t = hueStrip();
    if (!hueMaps.includes(t)) hueMaps.push(t);
    return reg.mat(new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(dim, dim, dim), toneMapped: false, side: THREE.DoubleSide }));
  };
  const print = (key: string, w: number, h: number, draw: Draw, place: THREE.Matrix4, to: THREE.Object3D = inner) => {
    const map = printTexture(key, w, h, draw);
    if (!map) return;
    const g = new THREE.PlaneGeometry(w, h);
    g.applyMatrix4(place);
    mesh(g, reg.mat(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })), to);
  };

  const k = new Kit(size, d, l.open, white, phase, print);
  l.body(k);

  // ----- struts and back plate -----
  const zs = k.b + 0.3;
  const st = l.struts;
  const R = l.open + 0.8;
  for (let i = 0; i < st.n; i++) {
    const a = (st.a + (i * 360) / st.n) * RAD;
    let path: P[];
    if (st.off !== undefined) {
      const run = (r: number): P => {
        const t = Math.sqrt(Math.max(0, r * r - st.off! ** 2));
        return [t * Math.cos(a) - st.off! * Math.sin(a), t * Math.sin(a) + st.off! * Math.cos(a)];
      };
      path = [run(Math.max(l.back - 1.5, st.off + 0.1)), run(R)];
    } else {
      const n = st.bend ? 14 : 1;
      path = Array.from({ length: n + 1 }, (_, j) => {
        const t = j / n;
        const r = l.back - 1.5 + (R - l.back + 1.5) * t;
        const q = a + (st.bend ?? 0) * RAD * t;
        return [r * Math.cos(q), r * Math.sin(q)];
      });
    }
    k.put('frame', plate(band(path, st.w), zs, zs + 4, 0.4));
  }
  k.put('frame', k.turned([[l.back, zs + 4.5], [l.back, zs + 0.5], [l.back - 0.6, zs], [0.01, zs]], 48));
  if (l.backLabel) {
    const s = l.back * 2;
    print(`${look} back ${white}`, s, s, l.backLabel(white), new THREE.Matrix4().makeRotationY(Math.PI).premultiply(new THREE.Matrix4().makeTranslation(0, 0, zs - 0.06)));
  }

  // ----- rotor -----
  const zf = k.f - 2.2;
  const zr = zs + 5.2;
  const depth = zf - 0.8 - zr;
  const tip = l.open - 0.8;
  for (let i = 0; i < l.blades.n; i++) {
    const g = bladeOf(l.blades, l.hub - 0.8, tip, depth, zr + depth / 2, rev);
    k.spin('blade', g.rotateZ((i * Math.PI * 2) / l.blades.n));
  }
  // Sides, a rounded shoulder, then the flat cap.
  const round = l.hub - l.cap;
  const drop = Math.min(round, 5);
  k.spin(
    'hub',
    k.smooth([[l.hub, zr], [l.hub, zf - drop - 0.01], ...Array.from({ length: 7 }, (_, i) => [l.cap + round * Math.cos((i / 6) * 90 * RAD), zf - drop + drop * Math.sin((i / 6) * 90 * RAD)] as P)], 56),
    k.turned([[l.hub, zr], [0.01, zr]], 40),
  );
  k.spin('cap', new THREE.CircleGeometry(l.cap, 56).translate(0, 0, zf));
  if (look === 't30' || look === 'tl-c12-pro' || look === 'galahad-p28') {
    k.spin('brass', k.turned([[0.01, zf + 0.5], [2.9, zf + 0.5], [3.7, zf + 0.1], [3.7, zf - 0.2]], 24));
  }
  if (look === 'p28') {
    // The hub's thick rounded rim.
    k.spin('hub', new THREE.TorusGeometry(l.cap + 1.4, 1.3, 8, 56).translate(0, 0, zf - 0.6));
  }
  if (l.print) print(`${look} hub ${size} ${white}`, l.cap * 2, l.cap * 2, l.print(white), new THREE.Matrix4().makeTranslation(0, 0, zf + 0.06), rotor);
  const metalCap = look === 'tl-wireless' || look === 'sl-wireless' || look === 'tl-k12-r9' || look === 'tl-h12-r9';
  if (metalCap) {
    const g = new THREE.CircleGeometry(l.cap - 0.2, 56).translate(0, 0, zf + 0.03);
    mesh(g, std({ map: spun(look !== 'sl-wireless' && !white ? 'dark' : 'light'), metalness: 0.6, roughness: 0.32 }), rotor);
  }
  if (look === 'tl-lcd-wireless' || look === 'sl-wireless-lcd') {
    // The round 1.6" screen stands still while the blades turn.
    const map = reg.screen?.() ?? null;
    const g = new THREE.CircleGeometry(19, 56).translate(0, 0, zf + 0.3);
    mesh(g, reg.mat(map ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshBasicMaterial({ color: '#05070a' })));
  }

  // ----- one mesh per material -----
  const frameM = std({ color: pick(l.frame), roughness: 0.62, metalness: 0.06 });
  const milky = !!l.milky;
  const bladeM = milky
    ? // Lit from the hub, the frosted plastic takes the lights' colour rather than its own white.
      std({ color: lit ? '#8d9096' : pick(l.blade), roughness: 0.32, transparent: true, opacity: 0.86, emissive: lit && !rainbow ? glow : new THREE.Color('#ffffff'), emissiveIntensity: lit ? (rainbow ? 0.12 : 0.35) : 0 })
    : std({ color: pick(l.blade), roughness: 0.5, metalness: 0.06 });
  if (milky && lit) bladeM.userData.glow = rainbow ? '#ff2d95' : slot.glow;
  const PADS: Partial<Record<MeasuredLookId, Two>> = {
    'p12-max': ['#5a5d62', '#b9bdc3'],
    t30: ['#7b7e83', '#7b7e83'],
    'id-214': ['#85888e', '#85888e'],
    'rs140-max': ['#18191b', '#18191b'],
    'tl-wireless': ['#17181b', '#d9dbdf'],
    'tl-lcd-wireless': ['#17181b', '#d9dbdf'],
    'sl-wireless': ['#17181b', '#d9dbdf'],
    'sl-wireless-lcd': ['#17181b', '#d9dbdf'],
  };
  const make: Record<Mat, () => THREE.Material> = {
    frame: () => frameM,
    pad: () => std({ color: pick(PADS[look] ?? l.frame), roughness: 0.92 }),
    dark: () => std({ color: white && look !== 'tl-wireless' && look !== 'tl-lcd-wireless' ? '#6d7177' : '#08090a', roughness: 0.6 }),
    metal: () => std({ color: '#d5d8dd', metalness: 0.7, roughness: 0.3 }),
    brass: () => std({ color: '#c9a24a', metalness: 0.85, roughness: 0.32 }),
    blade: () => bladeM,
    hub: () => (l.hubCol ? std({ color: pick(l.hubCol), roughness: 0.55 }) : bladeM),
    cap: () => std({ color: pick(l.capCol ?? l.hubCol ?? l.blade), roughness: 0.55 }),
  };
  const mats = new Map<Mat, THREE.Material>();
  const matOf = (m: Mat) => {
    if (!mats.has(m)) mats.set(m, make[m]());
    return mats.get(m)!;
  };
  for (const [dim, geos] of k.lights) mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)))!, strip(dim));
  for (const [m, geos] of k.still) mesh(merge(geos), matOf(m));
  for (const [m, geos] of k.turning) mesh(merge(geos), matOf(m), rotor);

  // Frosted blades glow as one still disc, brightest at the hub.
  if (milky && lit) {
    const tex = rainbow ? hueWheel() : whiteDisc();
    if (rainbow) hueMaps.push(tex);
    for (const [z, opacity] of [[zf + 0.4, 0.62], [zr - 0.6, 0.35]] as const) {
      const m = reg.mat(new THREE.MeshBasicMaterial({ map: tex, color: rainbow ? '#ffffff' : glow, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      mesh(new THREE.RingGeometry(look === 'tl-c12c-s' || look === 'tl-c12b-s' || look === 'tl-e12b-s' ? 15.5 : l.cap, tip, 64).translate(0, 0, z), m).renderOrder = 2;
    }
  }
  return { group, rotor, hueMaps, ownReverse: true };
}
