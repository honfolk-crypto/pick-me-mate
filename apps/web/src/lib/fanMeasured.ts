/**
 * Case fans built from measurements of the makers' straight-on pictures (docs/FAN_LOOKS.md): blade count, the real sweep
 * and gap of the blades at each radius, hub and opening sizes, corner pads, struts, side faces and what is printed on
 * the hub and the back label. Which catalogue fans use which look is in fanLookList.ts.
 *
 * Everything here is laid out as you look at the fan's front (the open blade side): x right, y up, z towards you, in
 * mm. The finished fan is then turned round to the frame fanStyles.ts and the scene use (front at -z, air towards +z).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FanSlot } from '@pcbuilder/shared';

import { RAD, arcPts, band, block, dome, edgePath, hueStrip, hueWheel, octagon, plate, ribbon, shapeOf, sideLine, smooth, spun, turnPts, turned, whiteDisc, withHole, type P } from './fanKit';
import { LOOK_INFO, type FanLookId, type MeasuredLookId } from './fanLookList';
import { antec, crossedScythes, snowflake, arctic, beQuiet, beQuietOrange, both, coolerMaster, corsair, corsairDisc, deepcool, dot, iconMark, label, lianLi, lianLiDisc, notchedRing, printTexture, rainbowRing, thermalright, thermalrightBlocks, roundWords, thermaltake, ttMark, tryxMotto, thinRing, tufMark, word, type Draw } from './fanMarks';
import { ASUS, DRAGON, ROG } from './gpuBadges';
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
  /** The hub's front is an infinity mirror: a well drawn by `body` in place of the cap. */
  well?: 1;
  /** A bare metal disc of this radius in the middle of the hub, with a brass boss of the second radius. */
  disc?: [metal: number, brass: number];
  /** A ring of the blades' own plastic joins their tips. */
  ringed?: 1;
  /** Frosted blades lit from the hub. */
  milky?: 1;
  /** The hub's flat front takes the lights' colour too. */
  glowCap?: 1;
  /** `mid`: this is the fan of a one-piece row that carries the maker's name (ASUS). */
  print?: (white: boolean, mid: boolean) => Draw;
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
    /** Its place in a one-piece frame of n fans, counted from the left as seen from the front. */
    readonly seg: { i: number; n: number },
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
/** P12 Slim: seven crescents with cut-off tips. */
const P12_SLIM: Blades = { n: 7, r: [18, 20, 25, 30, 35, 40, 45, 50, 54], sweep: [0, 6, 18, 28, 37, 46, 55, 63, 68], gap: [10, 12, 11, 10, 12, 14, 14, 15, 21], point: 0.05 };
/** P12 PWM PST A-RGB (straight-on picture): the frosted blades end in a ring of the same plastic. */
const P12_RGB: Blades = { n: 5, r: [21, 25, 30, 35, 40, 45, 50, 54.6], sweep: [0, 10, 20, 28, 38, 48, 59, 70], gap: [12, 14, 15.5, 15, 16.5, 18.5, 20.5, 22] };
/** P14 Slim, straight-on. */
const P14_SLIM: Blades = { n: 7, r: [19.4, 21, 25, 30, 35, 40, 45, 50, 55, 60, 64.4], sweep: [0, 6, 17, 26.5, 36, 45, 53.5, 62, 70.5, 80, 87], gap: [7, 9, 12, 14, 15.2, 16, 16.3, 17, 17.2, 17.5, 17.5], point: 0.05 };
const P14: Blades = { n: 5, r: [21, 27, 34, 40, 46, 52, 59], sweep: [0, 13, 23, 34, 44, 55, 67], gap: [4, 13, 17, 20, 22, 22, 25], point: 0.2 };
const SW4: Blades = { n: 7, r: [27, 32, 38, 43, 48, 53, 59], sweep: [0, 7, 14, 20, 26, 32, 37], gap: [15, 17, 18, 20, 21, 22, 22], ridges: 10, point: 0.35 };
/** be quiet! Light Wings Pro IO, straight-on (the reverse one looks the same from the front). */
/** be quiet! Light Wings high-speed, from its front picture squared up on the screw holes. */
const LW: Blades = { n: 9, r: [20.7, 25, 30, 35, 40, 45, 50, 52.2], sweep: [0, 9, 17.5, 27, 35, 43, 50, 51], gap: [12, 10, 10, 9, 8, 8, 10, 15], ridges: 10, point: 0.15 };
/** The quieter Light Wings: seven blades, squared up the same way. */
const LW7: Blades = { n: 7, r: [20.7, 25, 30, 35, 40, 45, 50, 52.2], sweep: [0, 7, 14, 20, 25.5, 32, 36, 37], gap: [22, 20, 19, 17, 16, 14, 13, 18], ridges: 10, point: 0.15 };
/** Light Wings Reverse, a 140 mm fan. */
const LWR: Blades = { n: 7, r: [22.8, 29, 35, 41, 47, 52.5, 58, 60.8], sweep: [0, 6, 12, 18, 24, 29, 34, 36], gap: [17, 15, 14, 13, 12, 12, 13, 17], ridges: 10, point: 0.05 };
const PW3R: Blades = { n: 7, r: [20, 25, 30, 35, 40, 45, 50, 55.5], sweep: [0, 7, 13, 20, 26, 32, 37, 41], gap: [14, 13, 12, 12, 12, 13, 14, 18], ridges: 10, point: 0.05 };
const LWP: Blades = { n: 9, r: [20.5, 25, 30, 35, 40, 45, 48.6], sweep: [0, 10, 20, 30.5, 41.5, 52, 55], gap: [10.5, 10, 10, 10, 11, 13, 17], ridges: 10, point: 0.2 };
const SWP4: Blades = { n: 9, r: [26, 30, 34, 38, 42, 46, 50], sweep: [0, 6, 12, 18, 24, 30, 37], gap: [5, 5, 4, 5, 6, 6, 8], ridges: 10, point: 0.3 };
const PW3: Blades = { n: 7, r: [24, 30, 35, 41, 47, 53, 58, 64], sweep: [0, 5, 9, 13, 17, 22, 27, 32], gap: [14, 16, 18, 19, 19, 18, 18, 19], ridges: 11 };
const P28: Blades = { n: 9, r: [24, 28, 32, 36, 41, 45, 49], sweep: [0, 5, 12, 19, 26, 31, 38], gap: [3, 5, 6, 7, 7, 7, 8], point: 0.35 };
/** The TL and SL Wireless blades only show at an angle: the P28's sweep, with the count each is sold with. */
const SL7: Blades = { ...P28, n: 7, gap: [6, 8, 10, 11, 12, 13, 14] };
/** UNI FAN TL and TL Reverse Blade, straight-on. */
const TL: Blades = { n: 9, r: [21, 25.5, 30, 35, 40, 45, 50, 52.5], sweep: [0, 7, 15, 22.5, 31, 39, 48, 52], gap: [3, 4.5, 5, 6.5, 6.5, 7, 8, 8.5], point: 0.15 };
const TL_R: Blades = { ...TL, gap: [3, 3, 2.8, 3.2, 2.6, 2.4, 3, 4] };
/** UNI FAN CL Wireless, straight on from the front: nine wide curved blades with an even slit between them. */
const CL: Blades = { n: 9, r: [24, 28, 33, 39, 45, 52], sweep: [0, 9, 19, 29, 39, 51], gap: [6, 6.6, 7.2, 6.4, 6.2, 6], point: 0.3 };
/** Corsair QX120, straight on from the front; the LX's only show turning, so they are taken to be the same. */
const QX: Blades = { n: 7, r: [20, 25, 30, 35, 40, 45, 49], sweep: [0, 7, 13, 18.7, 24.5, 30, 35], gap: [16, 15, 14, 13.5, 13, 14, 18], point: 0.3 };
const T30: Blades = { n: 7, r: [24, 28, 33, 37, 42, 46, 51], sweep: [0, 7, 15, 22, 28, 34, 41], gap: [9, 8, 9, 8, 9, 9, 10], point: 0.3 };
/** Seen only at an angle: wide, with rounded tips. The sweep is read by eye. */
const RS120: Blades = { n: 7, r: [22, 30, 38, 46, 54], sweep: [0, 8, 16, 24, 31], gap: [14, 12, 11, 11, 14], point: 0.25 };
/** RS120 MAX, straight-on, and RS120-R, from one angled picture. */
const RS120_MAX: Blades = { n: 7, r: [25, 30, 35, 40, 45, 50, 55], sweep: [0, 5, 10.5, 16, 21.5, 28.5, 37.5], gap: [11.4, 9.5, 8.4, 7.3, 7, 8.4, 12], point: 0.2 };
const RS120_R: Blades = { n: 7, r: [22, 29, 36, 43, 50, 55.5], sweep: [0, 14, 28, 41, 53, 62], gap: [24, 20, 14, 9, 7, 11], point: 0.35 };
const RS140: Blades = { n: 7, r: [25, 31, 36, 42, 47, 53, 58, 64], sweep: [0, 9, 16, 22, 28, 33, 38, 44], gap: [17, 18, 19, 20, 20, 20, 19, 20], point: 0.45 };
/** DeepCool FK120 and FC120, read off angled pictures: wide blades ending in a point on the leading side. */
/** DeepCool FD12 and FD12 ARGB, straight on. */
const FD12: Blades = { n: 9, r: [22, 25, 30, 35, 40, 45, 50, 55], sweep: [0, 5, 13, 18, 23, 28, 33, 36], gap: [5, 4, 4, 3.5, 3.5, 4, 4, 9], point: 0.1 };
/** DeepCool FL12 SE, straight on. */
const FL12: Blades = { n: 9, r: [18, 20, 25, 30, 35, 40, 45, 50], sweep: [0, 3, 9.5, 15, 19.5, 24, 28, 33], gap: [6, 6, 8, 9, 9, 9, 8, 10], point: 0.1 };
const FK120: Blades = { n: 9, r: [21, 30, 39, 48, 55], sweep: [0, 9, 18, 26, 32], gap: [6, 8, 10, 11, 12], point: 0.4 };
/** NZXT F120P: plain broad blades with little sweep. */
const F120Q: Blades = { n: 9, r: [17, 20, 25, 30, 40, 50, 55], sweep: [0, 4, 12, 19, 29, 36, 39], gap: [11, 12, 13, 14, 15, 17, 19], point: 0.15 };
/** NZXT RGB Core: broad blades, from NZXT's picture of the F360 RGB taken apart. */
const CORE: Blades = { n: 9, r: [17, 20, 25, 30, 40, 50, 55], sweep: [0, 5, 14, 22, 34, 43, 47], gap: [9, 8, 7, 7, 8, 9, 11], point: 0.15 };
/** Thermaltake TOUGHFAN EX and SWAFAN EX, straight-on; the blades of the one-piece fans are drawn as the SWAFAN's. */
const TOUGH: Blades = { n: 9, r: [25.5, 30, 35, 40, 45, 50, 53], sweep: [0, 6.5, 14.5, 23, 30.5, 37.5, 42], gap: [6, 7, 7, 8, 7, 9, 10], point: 0.1 };
/** TOUGHFAN 12, straight-on from the front; the Pro's wider blades from its straight-on back. */
const TOUGH12: Blades = { ...TOUGH, r: [25, 28, 30, 35, 40, 45, 50, 53.5], sweep: [0, 5.4, 9, 17.6, 24.3, 31.8, 40.2, 44], gap: [10, 11.5, 12, 13, 13, 12.6, 12.4, 13] };
const TOUGH_PRO: Blades = { ...TOUGH, r: [25, 30, 35, 40, 45, 50, 53.5], gap: [4, 5, 5.2, 5, 3.8, 2.6, 8.5] };
/** ASUS ProArt PF120, from its angled front picture squared up on the screw holes. */
const PF12: Blades = { n: 7, r: [23, 28, 32, 36, 40, 45, 50, 56.4], sweep: [0, 7, 13, 18, 22, 26.5, 31, 36], gap: [22, 26, 25.5, 25, 23.5, 21.5, 19.5, 16], point: 0.25 };
const SWAFAN: Blades = { n: 9, r: [19.6, 25, 30, 35, 40, 45, 51], sweep: [0, 1, 3, 5.5, 9, 14.5, 20], gap: [8, 9, 10, 11, 12, 14, 17], point: 0.05 };
/** TRYX ROTA SL and ROTA PRO, straight-on; the FOBR's are drawn as the PRO's, narrower. */
const ROTA: Blades = { n: 9, r: [20.6, 25, 30, 35, 40, 45, 50, 56], sweep: [0, 7, 14.5, 21.5, 26.5, 31.5, 37, 41.5], gap: [8, 6.5, 6.5, 6, 5.5, 5.5, 6, 9], point: 0.05 };
const ROTA_PRO: Blades = { n: 9, r: [20.6, 25, 30, 35, 40, 45, 50, 56], sweep: [0, 7, 14.5, 22.5, 28.5, 34, 39.5, 43], gap: [9, 8, 7.5, 7, 6.5, 7, 7, 10], point: 0.05 };
/** Cooler Master SickleFlow Edge: crescents that narrow to a point. */
const SICKLE: Blades = { n: 7, r: [20, 28, 36, 44, 50, 55], sweep: [0, 13, 25, 35, 42, 47], gap: [10, 11, 14, 19, 26, 36], point: 0.5 };
/** Cooler Master Mobius 120P, its tips joined by a ring. */
/** Mobius 120, straight-on. The blades end in a ring that turns with them. */
const MOBIUS_7: Blades = { n: 7, r: [22.5, 31, 41, 50, 55], sweep: [0, 16, 34, 52, 60], gap: [14, 18, 21, 23, 34], point: 0 };
const MOBIUS: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 14, 26, 36, 45], gap: [12, 13, 14, 16, 18], point: 0 };
/** Phanteks M25 Gen2. */
const M25: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 10, 20, 29, 36], gap: [9, 11, 14, 17, 22], point: 0.25 };
const D30: Blades = { n: 7, r: [20.7, 25, 30, 35, 40, 45, 50, 51.2], sweep: [0, 7.5, 14.5, 22.5, 29, 36, 43, 43.5], gap: [9.5, 9.5, 10.5, 10.5, 11.5, 13, 15, 20], point: 0 };
/** Phanteks's S25 SE, from an angled picture. */
const S25: Blades = { n: 9, r: [21, 28, 36, 45, 55], sweep: [0, 9, 18, 26, 33], gap: [16, 18, 19, 20, 22], point: 0.2 };
const F120X: Blades = { n: 7, r: [22.5, 25, 30, 35, 40, 45, 50, 55], sweep: [0, 4, 14, 23, 30, 36, 42, 45], gap: [9, 9, 8, 8, 10, 11, 12, 12], point: 0 };
const F120U: Blades = { n: 11, r: [17, 20, 25, 30, 40, 51], sweep: [0, 4, 12, 19, 29, 36], gap: [10, 10, 11, 12, 13, 14], point: 0 };
const DUO: Blades = { n: 7, r: [17.5, 25, 35, 45, 51], sweep: [0, 0, -1, -1.6, -2], gap: [7.6, 8.2, 9, 9, 9], point: 0 };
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
const H15: Blades = { n: 11, r: [21.5, 30, 38, 46, 55.5], sweep: [0, 6, 14, 24, 37], gap: [17, 17, 17, 17, 19], point: 0.2 };
/** TL-9015, in its own 92 mm size; TL-C12015 and TL-D12. */
const TL90: Blades = { n: 9, r: [16.9, 23, 30.6, 38.3, 42.3], sweep: [0, 10, 19.5, 32, 36], gap: [16, 15, 16, 19, 23], point: 0.2 };
const C15: Blades = { n: 11, r: [23.3, 34.5, 44.5, 55.5], sweep: [0, 12.5, 21.5, 28], gap: [12, 12, 13, 14], point: 0.15 };
const D12: Blades = { n: 9, r: [21, 30, 40, 50, 56], sweep: [0, 11, 23, 31, 34.5], gap: [9, 11, 12.5, 11, 12.5], point: 0.2 };
const WT12: Blades = { n: 9, r: [25, 30, 35, 40, 45, 50, 55.5], sweep: [0, -6, -13, -22, -31, -40, -47], gap: [11, 11, 12, 12, 13, 15, 21], point: 0.45 };
const UC12: Blades = { n: 9, r: [19.5, 25, 30, 35, 40, 45, 50, 53], sweep: [0, 13, 22, 30.5, 38.5, 45, 50.5, 52], gap: [4, 6, 7, 8, 8, 8, 8, 8] };
const UB12: Blades = { ...K12, r: [25.6, 32, 40, 48, 56.5] };
const ID12: Blades = { n: 7, r: [20.5, 30, 40, 50, 56], sweep: [0, 15, 30, 42, 49], gap: [12, 15.5, 14, 13, 12], point: 0.2 };
/** DeepCool's AK G2 fan, straight on, and the AG300's 92 mm one from an angled picture, in its own size. */
const G2: Blades = { n: 7, r: [20, 21.5, 25, 30, 35, 40, 45, 50, 56.5], sweep: [0, 3, 14, 29.5, 37, 44, 50, 56, 64], gap: [6, 7, 9, 10.5, 12, 12, 12, 12, 12], point: 0.15 };
const AG92: Blades = { n: 7, r: [16, 24, 32, 38, 42.4], sweep: [0, 15, 28, 36, 41], gap: [14, 14, 14, 15, 17], point: 0.3 };
/** Cooler Master's 92 mm fan on the Hyper 411, from an angled picture. */
const SILENCIO: Blades = { n: 5, r: [22, 25, 30, 35, 40, 45, 50, 55], sweep: [0, 5, 16, 25, 35, 44, 53, 60], gap: [22, 20, 15, 10, 8, 6, 6, 8], point: 0 };
const CM92: Blades = { n: 7, r: [15, 24, 33, 41.6], sweep: [0, 15, 28, 37], gap: [18, 18, 18, 20], point: 0.3 };
const TF12: Blades = { n: 9, r: [20, 30, 40, 50, 56], sweep: [0, 8.5, 16.5, 23.5, 25], gap: [13, 13, 11, 13, 15], point: 0.2 };
const IS67: Blades = { n: 11, r: [19.5, 28, 38, 48, 56], sweep: [0, 10, 20, 30, 34], gap: [13, 14, 14, 14, 16], point: 0.2 };
const AF127: Blades = { n: 7, r: [20.5, 30, 40, 50, 55], sweep: [0, 11, 24, 39, 42.5], gap: [13, 14, 15, 14, 15], point: 0.2 };
/** The FROZN A720's 140 mm fan, in its own size. */
const A720: Blades = { n: 9, r: [19.5, 35, 46.7, 58.3, 65.8], sweep: [0, 13, 20.5, 28, 31.5], gap: [17, 11, 11, 14, 14.5], point: 0.2 };
const M12Q: Blades = { n: 7, r: [20.5, 30, 40, 50, 53.2], sweep: [0, 9, 20, 32, 39], gap: [13, 15, 18, 22, 26] };
const E12: Blades = { n: 7, r: [21, 28, 36, 45, 55], sweep: [0, 4, 9, 15, 21], gap: [22, 20, 18, 18, 24], point: 0.3 };
const HYPER: Blades = { n: 7, r: [21, 30, 38, 46, 55], sweep: [0, 12, 23, 32, 40], gap: [14, 13, 13, 14, 16], point: 0.3 };
const A620: Blades = { n: 5, r: [21, 28, 35, 42, 49, 55], sweep: [0, 18, 34, 48, 62, 74], gap: [10, 13, 16, 19, 22, 25], point: 0.55 };
const PW2: Blades = { n: 9, r: [22, 30, 38, 46, 55], sweep: [0, 5, 10, 14, 18], gap: [12, 13, 14, 15, 16], ridges: 9 };
/** Fractal's Momentum, 7 blades (straight-on picture), and ARCTIC's BioniX P (its scale drawing). */
const MOMENTUM: Blades = { n: 7, r: [21, 25, 30, 35, 40, 45, 50, 53.4], sweep: [0, 7.8, 17, 25.8, 35.4, 44.6, 53.4, 57.7], gap: [7.5, 11, 13, 16, 17.3, 18.4, 18.9, 23], point: 0.2 };
/** Antec Symphony, straight-on; the Skeleton's blades only show spinning, so they stand in there too. */
const SYMPHONY: Blades = { n: 9, r: [21.4, 26, 30, 35, 40, 45, 50, 54.4], sweep: [0, 4, 6.6, 10.8, 14.3, 18, 21.6, 25], gap: [10, 8.5, 7.8, 7, 6.2, 5.5, 5, 4.4] };
/** HYTE FP12, straight-on under the tubes of the THICC Q60. */
const FP12: Blades = { n: 7, r: [21.7, 30, 38, 47, 56], sweep: [0, 11, 21, 31, 39], gap: [19, 16, 14, 12, 12], point: 0.12 };
/** SilverStone IceMyst, from an angled review photo. */
const ICE: Blades = { n: 7, r: [18.6, 26, 34, 43, 55], sweep: [0, 13, 25, 36, 48], gap: [16, 17, 18, 20, 26], point: 0.3 };
const BIONIX: Blades = { n: 7, r: [26, 30, 35, 40, 45, 50, 55.6], sweep: [0, 6, 14, 21.3, 28.1, 34.6, 41.5], gap: [4.5, 4, 4, 3.8, 4.7, 4.7, 4.7], point: 0.1 };
const KAZE: Blades = { n: 11, r: [18, 27, 36, 46, 55], sweep: [0, 6, 12, 17, 22], gap: [8, 9, 10, 11, 13], point: 0.15 };

// ---------- frames ----------

/** Thermaltake CT140, read off its straight-on picture; the CT120 is the same fan smaller. */
const CT: Blades = { n: 7, r: [21.4, 25.7, 30, 34.3, 38.6, 42.9, 47.1, 51.4, 54.9], sweep: [0, 8, 15.3, 21.5, 27, 32.9, 37.7, 43, 47.5], gap: [7, 8, 8.5, 9, 9, 9.3, 10.7, 13, 16], point: 0.1 };
/** Thermaltake's ARGB Lite 120 (LE120). */
const LE120: Blades = { n: 9, r: [21.5, 25, 30, 35, 40, 45, 50, 54], sweep: [0, 5.8, 10.7, 16.5, 21.9, 26.7, 30.2, 32.7], gap: [5.5, 6.5, 9, 8.5, 9.5, 10, 11.5, 14], point: 0.1 };
/** Fractal's Aspect 12 and 14 and its Prisma AL fans share these blades. */
const ASPECT: Blades = { n: 7, r: [19.7, 24.4, 29, 33.4, 38, 42.4, 47, 51.5], sweep: [0, 0.8, 2.1, 3.7, 5.7, 7.4, 9.5, 12.2], gap: [13.8, 13, 13.5, 13.7, 13.4, 13.8, 14.4, 15], point: 0.1 };
/** Fractal Aspect 12X, off the maker's drawing. */
const ASPECT_X: Blades = { n: 7, r: [24, 27.9, 31.8, 35.6, 39.5, 43.4, 47.2, 51.1, 55], sweep: [0, 7.8, 15.5, 22.7, 29.7, 36.9, 44.4, 51.4, 56], gap: [9.8, 11.8, 14.4, 16.2, 18.4, 20, 21.8, 21.3, 26], point: 0.1 };
const DYNAMIC_X2: Blades = { n: 7, r: [22, 26.2, 30.5, 34.8, 39, 43.2, 47.5, 51.8], sweep: [0, 1.2, 2, 2.7, 4, 5.6, 7.2, 8.7], gap: [14.2, 15, 14.1, 13.8, 13.3, 13.9, 14, 13.8], point: 0.1 };
const SP_ELITE: Blades = { n: 7, r: [21, 25.4, 29.8, 34.1, 38.5, 42.9, 47.2, 51.6], sweep: [0, -2.1, -2.7, -2.3, -1.6, -0.5, 1, 3.1], gap: [8.6, 6, 6, 6.4, 7.2, 8.3, 10, 12.1], point: 0.15 };
/** Phanteks M25, the first version. */
const M25_1: Blades = { n: 9, r: [25, 29, 33, 37, 41, 45, 49, 53], sweep: [0, 2.5, 6.8, 11, 14.8, 18.3, 21.6, 25], gap: [6, 9.4, 10.5, 11.8, 12.2, 12.4, 12.3, 13], point: 0.2 };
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
/** Thermalright's 15 mm TL-C12015: a slim ring of a frame between four chunky corner blocks. */
function c12015Body(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.4, 1.8);
  k.flange(roundedSquare(h - 1.2, 4), f - 3.6, f - 0.4, [7.5, 2.6]);
  k.flange(roundedSquare(h - 1.2, 4), b + 0.4, b + 3.6, [7.5, 2.6]);
  // The blocks are split half way down by a thin dark line.
  const block4 = k.corner([[4, 0.2], [28.5, 0.2], [28.5, 1.6], [25, 4.4], [15.5, 10.2], [10.2, 15.5], [4.4, 25], [1.6, 28.5], [0.2, 28.5], [0.2, 4], [1.3, 1.3]]);
  k.piece('pad', block4, 0.35, f, 0.3);
  k.piece('pad', block4, b, -0.35, 0.3);
  k.screws(7.5, 2.5, 3.9, 'frame', 0.3);
}
/** Its 92 mm sister, a plain square frame with flat three-sided pads in the corners. The pads and holes sit closer in. */
function tl9015Body(k: Kit) {
  const { h, f, b } = k;
  const e = 4.75;
  k.duct(1.4, 1.6);
  k.flange(roundedSquare(h - 0.3, 3), f - 3, f, [e, 2.1]);
  k.flange(roundedSquare(h - 0.3, 3), b, b + 3, [e, 2.1]);
  k.posts(e, 3.6);
  const pad = k.corner([[8.4, 1], [16.5, 1], [15.4, 4.4], [8.6, 8.6], [4.4, 15.4], [1, 16.5], [1, 8.4], [6.4, 8], [8, 6.4]]);
  k.piece('pad', pad, f - 0.2, f + 0.25);
  k.piece('pad', pad, b - 0.25, b + 0.2);
}
/** The badge of the TL-9015: small blocks and name in a dashed ring. */
const badge9015 = (disc: string, ink: string): Draw => both(dot(15, disc), (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.3;
  for (let i = 0; i < 60; i++) {
    g.beginPath();
    g.arc(0, 0, 14, (i / 60) * Math.PI * 2, ((i + 0.6) / 60) * Math.PI * 2);
    g.stroke();
  }
  g.save();
  g.translate(0, -2.4);
  thermalrightBlocks(6, ink)(g);
  g.restore();
}, word('THERMALRIGHT', 20, 3.4, ink, '600'));
const TL9015: Look = {
  blades: TL90, hub: 16.7, cap: 15.6, open: 44.2, back: 16.5, struts: { n: 4, w: 3.4, a: 45, bend: 0 },
  frame: ['#27282b', '#eceef0'], blade: ['#2d2e32', '#f0f1f3'], capCol: ['#26272a', '#f0f1f3'],
  print: (w) => (w ? both(dot(15, '#17181a'), dot(14.4, '#f4f5f7'), badge9015('#f4f5f7', '#17181a')) : badge9015('#1b1c1f', '#f2f3f5')),
  body: tl9015Body,
};
const TLC12015: Look = {
  blades: C15, hub: 22.9, cap: 21.8, open: 57, back: 21, struts: { n: 4, w: 4.4, a: 60, bend: 60 },
  // Sold in black only.
  frame: ['#28292b', '#28292b'], blade: ['#2e2f32', '#2e2f32'], capCol: ['#2c2d30', '#2c2d30'],
  print: () => both(dot(17.4, '#17181a'), thinRing(17.6, 0.6, '#a9acb2'), thermalright(1.08, '#f2f3f5')),
  body: c12015Body,
};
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

/** The TL's hub: a frosted window over the motor, with the brass bearing in the middle. */
const tlHub = (w: boolean): Draw => both(thinRing(17.4, 0.4, w ? '#c3c6cb' : '#202226'), dot(12.6, w ? '#cfd2d6' : '#a4a8ae'), dot(7.9, w ? '#e6e8eb' : '#c9ccd1'), dot(4.7, '#b39a5e'), dot(2.4, '#ece6d3'), dot(1, '#8a7c52'));
/** A spun aluminium disc: light and dark sectors, with three fine rings turned into it. */
const spunDisc = (r: number): Draw =>
  both(
    (g) => {
      const c = g.createConicGradient(0.35, 0, 0);
      for (const [at, col] of [[0, '#f2f4f6'], [0.09, '#a9adb3'], [0.2, '#dfe2e6'], [0.31, '#8f949b'], [0.42, '#e9ebee'], [0.5, '#f4f5f7'], [0.6, '#a3a7ad'], [0.72, '#dcdfe3'], [0.84, '#969aa1'], [1, '#f2f4f6']] as const) c.addColorStop(at, col);
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    },
    ...[10.6, 9, 7.6].map((q) => thinRing(q, 0.25, '#7f848b')),
  );

/** The infinity mirror in a hub: rings of light that shrink and fade as they go down it. */
function hubWell(k: Kit, r0: number, n: number) {
  const s = k.size / 120;
  const zf = k.f - 1.6;
  k.put('dark', k.turned([[(r0 + 2.4) * s, zf], [(r0 + 1.4) * s, zf + 0.3], [r0 * s, zf]], 48));
  for (let i = 0; i < n; i++) {
    const [r, z] = [r0 * s * 0.93 ** i, zf - i * 2.2];
    k.light(ribbon(arcPts(r - 0.4 * s, 0, 360, 48), 0.8 * s, z, k.phase, 1 / (2 * Math.PI * r)), 0.62 ** i);
    k.put('dark', k.turned([[r - 0.8 * s, z], [r0 * s * 0.93 ** (i + 1), z - 2.2]], 48));
  }
  k.put('dark', new THREE.CircleGeometry(r0 * s * 0.93 ** n, 40).translate(0, 0, zf - n * 2.2));
}

/** A UNI FAN CL Wireless: covers over the corners with a curved seam, ribbed long sides, a line of light along each edge. */
function clBody(k: Kit) {
  const { h, f, b } = k;
  const c = 4.6;
  lianLiBody(k, c);
  // The covers: from the corner to a shallow curve that ends 34 mm along each edge.
  const curve = arcPts(68, 23.5, 66.5, 14);
  k.piece('pad', [[h - 1, h - c - 0.6], ...curve.filter(([x, y]) => x < h - 1 && y < h - 1), [h - c - 0.6, h - 1]], f - 0.2, f + 0.2, 0.15);
  k.blind(7.5, 2.4, 0.4, 1.25);
  const kk = 1 / (k.size * 3);
  for (const s of [1, -1] as const) {
    for (const z of [f - 0.7, b + 0.7]) k.light(sideLine(s, h + 0.12, -h + c, h - c, z, 1.3, k.phase, kk));
    for (const z of [f + 0.24, b - 0.24]) k.light(ribbon(edgePath(h, c, 0.6).map(([x, y]) => [x, y * s] as P), 1.1, z, k.phase, kk));
    for (let i = 0; i < 9; i++) {
      const z = b + 3.4 + (i * (k.d - 6.8)) / 8;
      k.put('frame', onSide(plate([[-h + c, z - 0.75], [h - c, z - 0.75], [h - c, z + 0.75], [-h + c, z + 0.75]], 0, 0.45, 0.2), s, h - 0.45));
    }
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
/**
 * Corsair's 25 mm frame: two deep pockets in each corner, one each side of a diagonal bar. The iCUE LINK fans have a
 * long frosted window in the top and bottom sides, lit from the blades, with a CORSAIR plate over it.
 */
function corsairFrame(k: Kit, o: { r?: number; window?: true } = {}) {
  const { h, f, b } = k;
  const fl = 4.2;
  k.duct(1.6, 2);
  const s = k.size / 120;
  const a = (r: number, d0: number): P => [r * s * Math.cos(d0 * RAD), r * s * Math.sin(d0 * RAD)];
  const right: P[] = [k.corner([[2.8, 16.5]])[0]!, a(60.6, 24), a(60.4, 28), a(60.4, 33), a(60.4, 38), k.corner([[9.2, 16.5]])[0]!].map(([x, y]) => [Math.min(x, h - 2.8), y] as P);
  const top = right.map(([x, y]) => [y, x] as P).reverse();
  const out = o.r ?? 4;
  for (const [z0, z1] of [[f - fl, f], [b, b + fl]] as const) k.flange(roundedSquare(h - 0.4, out), z0, z1, [7.5, 2.4], { cut: [right, top] });
  // The pockets' floors: the iCUE LINK fans are solid between the two flanges.
  const floors = o.window ? [[b + fl - 0.2, f - fl + 0.2]] : [[f - fl - 0.4, f - fl], [b + fl, b + fl + 0.4]];
  for (const [z0, z1] of floors) k.put('frame', block(withHole(roundedSquare(h - 1, out), k.open + 1.4), z0!, z1!, 48));
  k.posts(7.5, 5.4);
  k.screws(7.5, 2.3, 6.2, 'pad', 0.4);
  if (!o.window) return;
  const [w, t] = [39 * s, k.d - 2 * fl - 2];
  for (const y of [1, -1] as const) k.light(sideLine(y, h - 0.6, -w, w, 0, t, k.phase, 1 / (k.size * 3)), 0.6);
  k.sideWord('CORSAIR', 34 * s, 0, h - 0.5, '#f4f5f7', 2);
}
/**
 * Corsair's iCUE LINK LX and QX: a closed block with rubber rings round the screw holes, a wide frosted ring that
 * slopes in to the opening, and light bars along the top and bottom sides. The QX has the ring on its back too, in
 * four parts between its straight struts, and lights round its rear hub.
 */
function loopFrame(k: Kit, bars: number[], back: boolean) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const out = open + 7.8 * s;
  const mid = back ? b + 4 : b;
  // The LX360's three fans share one frame.
  const r = k.seg.n > 1 ? 1 : 6.5;
  k.put('frame', block(withHole(roundedSquare(h - 0.4, r), out), f - 4, f, 48, 0.4), block(withHole(roundedSquare(h - 0.4, r), open), mid, f - 4, 48));
  if (back) k.put('frame', block(withHole(roundedSquare(h - 0.4, r), out), b, mid, 48, 0.4));
  const turnsTo = (r: number) => 1 / (2 * Math.PI * r);
  /** A frosted ring (or part of one) sloping from z0 at its outer edge to z1 at the opening, in three steps of light. */
  const ring = (z0: number, z1: number, a0: number, a1: number) => {
    const steps: [r0: number, r1: number, dim: number][] = [[out, out - 2.2 * s, 0.8], [out - 2.2 * s, out - 5 * s, 1], [out - 5 * s, open, 0.86]];
    for (const [r0, r1, dim] of steps) {
      const at = (r: number) => z0 + ((z1 - z0) * (out - r)) / (out - open);
      const path = arcPts((r0 + r1) / 2, a0, a1, Math.ceil((a1 - a0) / 5));
      const g = ribbon(path, r0 - r1, 0, k.phase + a0 / 360, turnsTo((r0 + r1) / 2));
      const pos = g.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, at(Math.hypot(pos.getX(i), pos.getY(i))));
      g.computeVertexNormals();
      k.light(g, dim);
    }
  };
  ring(f - 0.4, f - 3.6, 0, 360);
  // The struts run on over the rear ring's gaps to the corners.
  if (back) k.put('frame', ...k.four(plate(band([k.diag(h * Math.SQRT2 - out - 1, 0), k.diag(h * Math.SQRT2 - open, 0)], 9.6 * s), b + 0.3, mid, 0.4)));
  if (back) for (let i = 0; i < 4; i++) ring(b + 0.4, b + 3.6, i * 90 - 37, i * 90 + 37);
  for (const z of [f, b])
    for (const [x, y] of k.holes(7.5)) {
      const o = z > 0 ? 1 : -1;
      k.put('pad', k.turned([[6.6, z - o * 0.5], [6.6, z + o * 0.35], [2.4, z + o * 0.35], [2.4, z - o * 3]], 28).translate(x, y, 0));
      k.put('dark', new THREE.CircleGeometry(2.4, 20).translate(x, y, z - o * 0.1 + o * 0.2));
    }
  for (const y of [1, -1] as const) for (const z of bars) k.light(sideLine(y, h - 0.3, -44 * s, 44 * s, z, back ? 3 : 2, k.phase, 1 / (k.size * 3)));
  k.put('frame', k.turned([[open, f - 3.9], [open, back ? b + 3.6 : b]]));
}
/** The screw that holds a radiator fan, seen from the front: a round head with a cross in it. */
function crossHead(k: Kit, x: number, y: number) {
  k.put('metal', k.turned([[3.9, k.f - 0.2], [3.7, k.f + 0.9], [3, k.f + 1.2], [0.01, k.f + 1.2]], 24).translate(x, y, 0));
  for (const [w, t] of [[3.6, 0.9], [0.9, 3.6]] as const) k.put('dark', new THREE.PlaneGeometry(w, t).rotateZ(0.5).translate(x, y, k.f + 1.26));
}
/** Cooler Master's flat frame with a sunken panel in each corner, its screw in a raised ring. */
function sickleBody(k: Kit) {
  plainBody(k, 5, 4.6);
  const pad = k.corner([[2.6, 7], [7, 2.6], [23, 2.6], [15.5, 9], [9, 15.5], [2.6, 23]]);
  k.piece('pad', pad, k.f - 0.2, k.f + 0.3);
  for (const [x, y] of k.holes(7.5)) crossHead(k, x, y);
}
/**
 * Two or three fans in one frame: solid sides, corner panels at the ends only. Between two fans, top and bottom:
 * Cooler Master's SickleFlow Edge has a lit bar over a dark three-sided opening, ASUS's Prime only the opening, and
 * its TUF Gaming a panel with a screw for each fan. Phanteks's S25 SE has nothing there.
 */
function edgeBody(k: Kit, gap: 'light' | 'open' | 'screws' | 'none' = 'light') {
  const { h, f, b, open } = k;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  k.duct(1.6, 2);
  const l = first ? -h + 0.3 : -h;
  const r = last ? h - 0.3 : h;
  const t = h - 0.4;
  const c = 5;
  const outline = (): THREE.Shape => shapeOf([...(last ? ([[r, -t + c], [r, t - c], [r - c, t]] as P[]) : ([[r, -t], [r, t]] as P[])), ...(first ? ([[l + c, t], [l, t - c], [l, -t + c], [l + c, -t]] as P[]) : ([[l, t], [l, -t]] as P[])), ...(last ? ([[r - c, -t]] as P[]) : [])]);
  k.put('frame', block(withHole(outline(), open + 1.4), b, f, 48, 0.4));
  for (const s of [1, -1]) {
    const end = s > 0 ? last : first;
    for (const u of [1, -1]) {
      const at = (pts: P[]): P[] => pts.map(([a, q]) => [s * (h - a), u * (h - q)]);
      if (end) {
        k.put('pad', plate(at([[2.6, 7], [7, 2.6], [23, 2.6], [15.5, 9], [9, 15.5], [2.6, 23]]), f, f + 0.5, 0.2));
        crossHead(k, s * (h - 7.5), u * (h - 7.5));
        continue;
      }
      if (gap === 'none') continue;
      if (gap === 'open') {
        k.put('dark', plate(at([[0, 7.4], [10, 7.4], [0, 19.5]]), f, f + 0.25, 0));
        k.put('pad', plate(at([[0, 6], [13.4, 6], [12.2, 7.4], [0, 7.4]]), f, f + 0.4, 0.1));
        continue;
      }
      if (gap === 'screws') {
        k.put('pad', plate(at([[0.4, 2.6], [22, 2.6], [15.5, 9], [9, 15.5], [0.4, 23]]), f, f + 0.5, 0.2));
        crossHead(k, s * (h - 7.5), u * (h - 7.5));
        continue;
      }
      // The two halves start from the same colour at the seam.
      const hue = (k.seg.i + (s > 0 ? 1 : 0)) * 0.3 + (u > 0 ? 0.55 : 0.1);
      // Half of the panel, the light bar and the opening; the next fan draws the other half.
      k.put('pad', plate(at([[0, 2.4], [22, 2.4], [16, 8], [0, 8]]), f, f + 0.5, 0.2));
      k.light(ribbon(at([[0, 10.6], [12.4, 10.6]]), 1.7, f + 0.5, hue, 1 / 260));
      k.light(ribbon(at([[0, 10.6], [12.4, 10.6]]), 3.4, f + 0.3, hue, 1 / 260), 0.5);
      k.put('dark', plate(at([[0, 12.6], [10.4, 12.6], [0, 24]]), f, f + 0.3, 0));
      k.light(ribbon(at([[0, 14.4], [6, 14.4]]), 1, f + 0.4, hue, 1 / 260), 0.35);
    }
  }
}

/** Cooler Master's 120 mm case fans: two flanges joined at the corners, soft panels in the corners of the front one. */
function coolerMasterBody(k: Kit, mobius: boolean) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  for (const [z0, z1] of [[f - 4.6, f], [b, b + 4.6]] as const) k.flange(octagon(h - 0.4, 6), z0, z1, [7.5, 2.4]);
  k.posts(7.5, 5);
  if (mobius) k.piece('pad', k.tri(3, 33, k.open + 4.5), f - 0.2, f + 0.3);
  else k.piece('pad', k.corner([[7.5, 2.4], [24, 2.4], [17, 9.4], [9.4, 17], [2.4, 24], [2.4, 7.5]]), f - 0.2, f + 0.3);
  k.blind(7.5, 2.4, 0.4);
  k.screws(7.5, 2.4, 4.4, 'pad', 0.6);
  if (mobius) return;
  // Slanted ribs round the duct between the flanges.
  for (let i = 0; i < 4; i++)
    for (let j = -5; j <= 5; j++) k.put('frame', plate(band([[j * 7 - 5, b + 5], [j * 7 + 5, f - 5]], 2.4), 0, 0.9, 0.2).rotateX(-Math.PI / 2).translate(0, k.open + 1.6, 0).rotateZ((i * Math.PI) / 2));
}
/** An upright lit band along a path, between heights z0 and z1. */
function litWall(pts: P[], z0: number, z1: number, u0: number, perMm: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  let u = u0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1]!, pts[i]!];
    const v = u + Math.hypot(b[0] - a[0], b[1] - a[1]) * perMm;
    pos.push(...a, z0, ...b, z0, ...b, z1, ...a, z0, ...b, z1, ...a, z1);
    uv.push(u, 0, v, 0, v, 1, u, 0, v, 1, u, 1);
    u = v;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
/**
 * be quiet!'s Light Wings Pro IO, alone or three in a frame: two lit bands round all the sides, the front one wrapping
 * onto the face, and a slightly smaller front that rises to the ring round each opening. Heights from a side picture.
 */
function proIoBody(k: Kit) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  k.duct(1.6, 2);
  /** The top edge from the middle of the left end to the middle of the right end, `i` mm in; open ends stop at the seam. */
  const upper = (i: number, r = 4.4): P[] => {
    const e = h - i;
    const q = Math.max(0.6, r - i * 0.6);
    const right: P[] = last ? [...arcPts(q, 90, 0, 8).map(([x, y]) => [x + e - q, y + e - q] as P), [e, 0]] : [[h, e]];
    const left: P[] = first ? [[-e, 0], ...arcPts(q, 180, 90, 8).map(([x, y]) => [x - e + q, y + e - q] as P)] : [[-h, e]];
    return [...left, ...right];
  };
  const flip = (pts: P[]) => pts.map(([x, y]) => [x, -y] as P);
  const all = (i: number): P[] => [...flip(upper(i)), ...upper(i).reverse()];
  // Heights off the back of the frame.
  const [low, mid, high, face] = [12.6, 18.8, 21.8, 25.3];
  k.put('frame', block(withHole(shapeOf(all(0.5)), open + 1.4), b, b + high, 48, 0.3));
  k.put('frame', block(withHole(shapeOf(all(2.9)), open + 1.4), b + high - 0.3, b + face, 48, 0.2));
  k.put('frame', dome(open + 1.6, all(2.9), f, f - b - face));
  k.put('dark', k.turned([[open - 0.2, f - 2], [open, f - 0.2], [open + 1.7, f + 0.05], [open + 2.2, f - 0.5]], 72));
  const kk = 1 / (k.size * 3);
  for (const side of [(p: P[]) => p, flip]) {
    const path = side(upper(0.15));
    // Each fan's share of the lights starts where the one before it stopped.
    const u0 = (k.seg.n > 1 ? k.seg.i / k.seg.n : k.phase) - (first ? (h - 4) * kk : 0);
    k.light(litWall(path, b + low, b + low + 3.1, u0, kk));
    k.light(litWall(path, b + mid, b + high, u0, kk));
    k.light(ribbon(side(upper(1.5)), 2.7, b + high + 0.12, u0, kk));
  }
  // Sunken corners with the screw holes, at the ends of the frame only.
  for (const [x, y] of k.holes(7.5)) {
    if (!(x < 0 ? first : last)) continue;
    const z = f - 1.9 * s;
    k.put('pad', k.turned([[2.5, z - 2], [2.5, z + 0.3], [4.2, z + 0.1], [4.6, z - 0.8]], 24).translate(x, y, 0));
    k.put('dark', new THREE.CircleGeometry(2.5, 20).translate(x, y, z));
    k.put('dark', new THREE.CircleGeometry(2.5, 20).rotateY(Math.PI).translate(x, y, b - 0.05));
  }
}
/**
 * Thermalright's three-fan frames. TL-UC36: a lit ring round each opening and a tunnel of thin mirrored lines in every
 * side. TL-UB36: a lit arc beside each corner pad, one line round the middle of the sides and two rows of small holes.
 */
function threeFanBody(k: Kit, tunnel: boolean) {
  const { h, f, b, open } = k;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  const t = h - 0.5;
  const [l, r] = [first ? -t : -h, last ? t : h];
  const c = tunnel ? 0.6 : 3;
  k.duct(1.6, 2);
  const out: P[] = [...(last ? ([[r, -t + c], [r, t - c], [r - c, t]] as P[]) : ([[r, -t], [r, t]] as P[])), ...(first ? ([[l + c, t], [l, t - c], [l, -t + c], [l + c, -t]] as P[]) : ([[l, t], [l, -t]] as P[])), ...(last ? ([[r - c, -t]] as P[]) : [])];
  k.put('frame', block(withHole(shapeOf(out), open + 1.4), b, f, 48, 0.05));
  // The rainbow runs once along the fans.
  const kk = 1 / (k.size * k.seg.n);
  const u0 = k.seg.i / k.seg.n;
  for (const [x, y] of k.holes(7.5)) {
    const [sx, sy] = [Math.sign(x), Math.sign(y)];
    const at = (pts: P[]): P[] => pts.map(([a, q]) => [sx * (h - a), sy * (h - q)]);
    // TL-UC36: the pads of two fans side by side meet in one triangle.
    const end = sx < 0 ? first : last;
    k.put('pad', plate(at(tunnel ? [[end ? 0.8 : 0, 0.8], [23, 0.8], [15, 7], [7, 15], [end ? 0.8 : 0, 23]] : [[3, 3], [23, 3], [15.5, 8.6], [8.6, 15.5], [3, 23]]), f, f + 0.4, 0.15));
    k.put('pad', k.turned([[2.3, f], [2.3, f + 0.5], [3.4, f + 0.5], [3.6, f]], 24).translate(x, y, 0));
    k.put('dark', new THREE.CircleGeometry(2.3, 20).translate(x, y, f + 0.42), new THREE.CircleGeometry(2.3, 20).rotateY(Math.PI).translate(x, y, b - 0.05));
    if (!tunnel) {
      const mid = (Math.atan2(y, x) / RAD + 360) % 360;
      k.light(ribbon(arcPts(open + 3.2, mid - 14, mid + 14, 12), 1, f + 0.14, u0 + (x + h) * kk, kk));
    }
  }
  if (tunnel) k.light(ribbon(arcPts(open + 1.2, 0, 360, 72), 1.2, f + 0.14, u0, 1 / (2 * Math.PI * open), true));
  for (const s of [1, -1] as const) {
    const rows: [z: number, w: number, dim: number][] = tunnel ? [[6.2, 0.9, 1], [-6.2, 0.9, 1], ...[-4, -2.7, -1.4, 0, 1.4, 2.7, 4].map((z): [number, number, number] => [z, 0.35, 0.6])] : [[0, 1.2, 1]];
    if (tunnel) k.put('dark', new THREE.PlaneGeometry(r - l - (first || last ? 6 : 0), 14).rotateX((-s * Math.PI) / 2).translate((l + r) / 2 + (first ? 3 : last ? -3 : 0), s * (t + 0.1), 0));
    const [a, e] = tunnel ? [first ? l + 6.4 : l, last ? r - 6.4 : r] : [first ? l + c : l, last ? r - c : r];
    for (const [z, w, dim] of rows) k.light(sideLine(s, t + 0.16, a, e, z, w, u0 + (a + h) * kk, kk), dim);
    if (!tunnel) for (let x = -h + 5; x < h; x += 10) for (const z of [5.5, -5.5]) k.put('dark', new THREE.PlaneGeometry(1.6, 1.6).rotateX((-s * Math.PI) / 2).translate(x, s * (t + 0.1), z));
    if (!(s > 0 ? last : first)) continue;
    const turn = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2);
    const w0 = tunnel ? 6.4 : c;
    if (tunnel) k.put('dark', turn(new THREE.PlaneGeometry(t * 2 - 6, 14).rotateX((-s * Math.PI) / 2).translate(0, s * (t + 0.1), 0)));
    for (const [z, w, dim] of rows) k.light(turn(sideLine(s, t + 0.16, -t + w0, t - w0, z, w, s > 0 ? 0 : 0.7, kk)), dim);
  }
}
/** Just the round duct and its front edge: the rest is part of the cooler the fan sits in. */
function rimOnly(k: Kit) {
  k.duct(1.6, 1.8);
  k.put('frame', k.turned([[k.open, k.f - 4], [k.open, k.f], [k.open + 1.4, k.f], [k.open + 1.4, k.f - 4]], 96));
}
/** Phanteks M25 Gen2: closed frame with a thick cover over each front corner; the D-RGB's hub is an infinity mirror. */
function m25Body(k: Kit, lit: boolean) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  k.flange(roundedSquare(h - 0.4, 2.5), f - 5, f, null);
  k.flange(roundedSquare(h - 0.4, 2.5), b, b + 5, [7.5, 2.4]);
  k.posts(7.5, 6);
  k.piece('pad', k.corner([[0.2, 1.6], [1.6, 0.2], [29, 0.2], [24, 5.6], [5.6, 24], [0.2, 29]]), f - 5, f + 0.6, 0.3);
  // Uprights in the open sides, and the name on a plate in the middle of each.
  for (let i = 0; i < 4; i++)
    for (const x of [-34, 34]) k.put('frame', new THREE.BoxGeometry(1.4, 7, k.d - 9).translate(x * (h / 60), h - 4, 0).rotateZ((i * Math.PI) / 2));
  k.put('frame', ...[0, 1, 2, 3].map((i) => new THREE.BoxGeometry(34, 1.2, 8).translate(0, h - 1.2, 0).rotateZ((i * Math.PI) / 2)));
  k.sideWord('PHANTEKS', 28, 0, h - 0.5, k.white ? '#b3b7bd' : '#0c0d0e');
  if (!lit) return;
  const s = k.size / 120;
  const zf = f - 2.2;
  // Rings that shrink and fade as they go down the hub.
  k.put('dark', k.turned([[20.6 * s, zf], [19.4 * s, zf + 0.3], [18.6 * s, zf]], 48));
  for (let i = 0; i < 5; i++) {
    const [r, z] = [(18.6 - i * 1.9) * s, zf - i * 2.1];
    k.light(ribbon(arcPts(r - 0.6 * s, 0, 360, 48), 1.2 * s, z, k.phase, 1 / (2 * Math.PI * r)), 0.72 ** i);
    k.put('dark', k.turned([[r - 1.2 * s, z], [r - 1.9 * s, z - 2.1]], 48));
  }
  k.put('dark', new THREE.CircleGeometry(9.2 * s, 40).translate(0, 0, zf - 10.4));
}
/** NZXT's F fans: closed sides with a long shallow panel (a clear window on the F120 RGB), seams round the front's corners. */
function nzxtBody(k: Kit, window: boolean) {
  const { h, f, b } = k;
  k.duct(1.6, 2.4);
  // The eased edges stand 0.4 mm out from the outline.
  k.put('frame', block(withHole(roundedSquare(h - 0.7, 4), k.open + 1.4), b, f, 48, 0.4));
  for (const s of [f, b]) {
    const out = s > 0 ? 0.16 : -0.16;
    // The seam between the corner panels and the rim.
    const seam = k.tri(1.8, 41, k.open + 3.4);
    if (s > 0) k.piece('pad', seam, s, s + out, 0);
    else k.piece('pad', seam, s + out, s, 0);
  }
  k.blind(7.5, 2.4, 0.3);
  k.screws(7.5, 2.4, 3.8, 'frame', 0.4);
  const [w, t] = [window ? 84 : 92, window ? 13 : 12];
  const long = (w * k.size) / 120;
  for (let i = 0; i < 4; i++) {
    const at = (g: THREE.BufferGeometry) => g.rotateX(-Math.PI / 2).translate(0, h - 0.3, 0).rotateZ((i * Math.PI) / 2);
    k.put('pad', at(plate(band([[-long / 2 + t / 2, 0], [long / 2 - t / 2, 0]], t), 0, 0.14, 0)));
    for (const x of [-1, 1]) k.put('pad', at(new THREE.CircleGeometry(t / 2, 20, x > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI).translate(x * (long / 2 - t / 2), 0, 0.14)));
  }
  if (window) for (const y of [1, -1] as const) for (const turn of [0, 1]) {
    const g = sideLine(y, h - 0.1, -long / 2 + 6, long / 2 - 6, 0, t - 3.5, k.phase, 1 / 360);
    k.light(turn ? g.rotateZ(Math.PI / 2) : g, 0.7);
  }
  else k.sideWord('NZXT', 13, 0, h - 0.1, k.white ? '#c9ccd1' : '#17181a', 2);
  const c = h - 13.5;
  if (!window) k.print(`nzxt corner ${k.white}`, 18, 6, word('NZXT', 16, 0, k.white ? '#c9ccd1' : '#17181a', '700'), new THREE.Matrix4().makeRotationZ(Math.PI / 4).premultiply(new THREE.Matrix4().makeTranslation(c, -c, f + 0.3)));
}

/** TOUGHFAN 12, 14 and Pro: a closed frame whose corners are blocks of rubber, a little thicker than its waisted sides. */
function toughPlain(k: Kit) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  k.duct(1.4, 1.6);
  k.put('frame', block(withHole(roundedSquare(h - 0.5, 7), open + 1.2), f - 5.5, f - 0.2, 48, 0.3), block(withHole(roundedSquare(h - 0.5, 7), open + 1.2), b + 0.2, b + 5.5, 48, 0.3));
  k.put('frame', block(withHole(roundedSquare(h - 1.8, 7), open + 1.2), b + 5, f - 5, 48));
  const r = 19.5 * s;
  k.piece('pad', k.corner([[2.4, 0.2], [r, 0.2], [r, 1.6], [1.6, r], [0.2, r], [0.2, 2.4]]), b + 0.05, f + 0.05, 0.25);
  k.blind(7.5, 2.3, 0.12);
  k.screws(7.5, 2.3, 3.4, 'pad', 0.18);
  // The struts that run slanting from the corner blocks to the narrow middle of each side.
  for (let i = 0; i < 4; i++)
    for (const e of [1, -1]) for (const q of [1, -1]) k.put('frame', plate([[e * 40 * s, q * (f - 0.6)], [e * 40 * s, q * (f - 4)], [e * 17 * s, q * 4], [e * 17 * s, q * 7.6]], 0, 1.2, 0.2).rotateX(-Math.PI / 2).translate(0, h - 1.9, 0).rotateZ((i * Math.PI) / 2));
}
/** TOUGHFAN RGB: both faces glow all over, and light shows through little square windows in the black sides. */
function toughRgbBody(k: Kit) {
  toughFace(k, 1);
  toughFace(k, -1);
  toughWindows(k);
}
/** The two groups of small lit windows in each side of the lit TOUGHFANs, thinning out towards the corners. */
function toughWindows(k: Kit) {
  const s = k.size / 120;
  const kk = 1 / (4 * k.size);
  for (let i = 0; i < 4; i++) {
    const g: THREE.BufferGeometry[] = [];
    for (const e of [1, -1])
      for (let c = 0; c < 9; c++) {
        const reach = c < 5 ? 3 : c < 7 ? 2 : 1;
        const x = e * (13 + c * 4.1) * s;
        for (let r = -reach; r <= reach; r++) if ((c + r + 9) % 4 !== 3 || c < 3) g.push(sideLine(1, k.h - 0.18, x - 0.9, x + 0.9, r * 2.7, 1.8, k.phase + i / 4 - x * kk, kk).rotateZ((i * Math.PI) / 2));
      }
    k.light(mergeGeometries(g)!, 0.9);
  }
}
/** ASUS ProArt PF120: ribs in sunken corners, an oval pad round each screw, and two deep grooves round the sides. */
function pfBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.4, 1.6);
  const slab = (z0: number, z1: number, inset: number) => k.put('frame', block(withHole(roundedSquare(h - inset, 4), open + 1.2), z0, z1, 40, 0.25));
  slab(f - 5.2, f - 0.1, 0.4);
  slab(b + 0.1, b + 5.2, 0.4);
  slab(f - 11.6, f - 7.6, 0.6);
  slab(b + 7.6, b + 11.6, 0.6);
  k.put('frame', block(withHole(roundedSquare(h - 1.7, 4), open + 0.8), b + 4, f - 4, 40));
  // The sunken strips between the ribs, clear of the pads.
  k.faces((z, front) => {
    for (let x = -50.5; x <= 50.6; x += 5.05)
      for (const e of [1, -1]) {
        const lo = Math.sqrt(Math.max(0, (open + 2.6) ** 2 - x * x));
        const hi = Math.abs(x) > 41 ? 44 - (Math.abs(x) - 41) * 0.8 : h - 2.6;
        if (hi - lo > 1.6) k.put('dark', new THREE.PlaneGeometry(3.4, hi - lo).rotateY(front ? 0 : Math.PI).translate(x, (e * (hi + lo)) / 2, z + (front ? 0.02 : -0.02)));
      }
    const pad = arcPts(5.6, -45, 135, 14).map(([x, y]) => [x, y] as P);
    const pts: P[] = [...pad, ...arcPts(5.6, 135, 315, 14).map(([x, y]) => [x - 4.2, y - 4.2] as P)].map(([x, y]) => [x + h - 7.5, y + h - 7.5]);
    k.put('pad', ...k.four(plate(pts, front ? z - 0.4 : z - 0.3, front ? z + 0.3 : z + 0.4, 0.12)));
  });
  k.blind(7.5, 2.2, 0.38);
  // The raised panel with the ProArt sign in the middle of each side.
  for (let i = 0; i < 4; i++) k.put('frame', new THREE.BoxGeometry(12, 1, k.d - 11).translate(0, h - 1.6, 0).rotateZ((i * Math.PI) / 2));
}
/** The 135 mm fan of be quiet!'s top-down coolers: a round duct with ribs, held by one square plate round its middle. */
function tfCoolerBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.2, 1.5);
  const z = f - k.d * 0.45;
  k.flange(octagon(h - 0.3, 6), z - 2.4, z + 2.4, null, { open: open + 0.9 });
  for (const [x, y] of k.holes(h - 52.5)) {
    const boss = (z0: number, z1: number) => new THREE.CylinderGeometry(6, 6, z1 - z0, 6).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2);
    k.put('frame', boss(z - 3, z + 3));
    k.put('dark', new THREE.CircleGeometry(2.3, 18).translate(x, y, z + 3.05), new THREE.CircleGeometry(2.3, 18).rotateY(Math.PI).translate(x, y, z - 3.05));
  }
  for (let i = 0; i < 12; i++) k.put('frame', new THREE.BoxGeometry(1.2, 1.4, k.d - 5).translate(0, open + 1.3, 0).rotateZ(((i + 0.5) * Math.PI) / 6));
}
/** The 92 mm fan of the Pure Rock LP: a closed frame, slots in its sides beside every corner, its screws sunk into the front. */
function lpFanBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1, 1.2);
  k.put('frame', block(withHole(roundedSquare(h - 0.3, 5), open + 0.8), f - 2.6, f, 40, 0.3), block(withHole(roundedSquare(h - 0.3, 5), open + 0.8), b, b + 2.6, 40, 0.3), block(withHole(roundedSquare(h - 0.8, 5), open + 0.8), b + 2, f - 2, 40));
  for (const [x, y] of k.holes(5)) k.put('metal', new THREE.CylinderGeometry(2.4, 2.4, 0.4, 20).rotateX(Math.PI / 2).translate(x, y, f + 0.1));
  for (let i = 0; i < 4; i++) for (const e of [1, -1]) k.put('dark', new THREE.PlaneGeometry(17, 4.6).rotateX(-Math.PI / 2).translate(e * 24, h - 0.72, 0).rotateZ((i * Math.PI) / 2));
}
/** Antec Symphony: cut corners notched on one side, a grey arrow across each, a frosted ring round the blades. */
function symphonyBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.4, 1.2);
  const t = h - 0.3;
  const quarter: P[] = [[t, t - 24], [t - 3.4, t - 26], [t - 3.4, t - 30], [t, t - 31.5]].reverse().map(([x, y]) => [x!, y!] as P);
  const side: P[] = [...quarter, [t, t - 5.6], [t - 5.6, t]];
  const pts = [0, 1, 2, 3].flatMap((i) => side.map(([x, y]) => (i === 0 ? [x, y] : i === 1 ? [-y, x] : i === 2 ? [-x, -y] : [y, -x]) as P));
  k.flange(shapeOf(pts), f - 4.6, f, [7.5, 2.4], { open: open + 1.2 });
  k.flange(shapeOf(pts), b, b + 4.6, [7.5, 2.4], { open: open + 1.2 });
  k.posts(7.5, 5);
  k.piece('pad', k.corner([[14.5, 3], [3, 18.4], [3, 24.7], [15.6, 12.5], [20.2, 12.5], [20.7, 3]]), f - 0.4, f + 0.5, 0.15);
  k.light(ribbon(arcPts(open + 1.6, 0, 360, 72), 2.2, f + 0.12, k.phase, 1 / (2 * Math.PI * open), true));
}
/** Antec Skeleton: a clear window with cut corners inside a black frame, lit along its edges, with a screw in each corner. */
function skeletonBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.2, 1);
  k.put('frame', block(withHole(roundedSquare(h - 0.3, 5), open + 1), f - 5, f, 48, 0.3), block(withHole(roundedSquare(h - 0.3, 5), open + 1), b, b + 5, 48, 0.3));
  k.put('frame', block(withHole(roundedSquare(h - 1.6, 5), open + 0.8), b + 4, f - 4, 48));
  k.put('pad', block(withHole(octagon(h - 1.8, 25), open + 0.6), f - 0.2, f + 0.25, 48, 0.1));
  const kk = 1 / (4 * k.size);
  for (let i = 0; i < 4; i++) k.light(ribbon([[-22, h - 2.3], [22, h - 2.3]], 0.6, f + 0.3, k.phase + i / 4, kk).rotateZ((i * Math.PI) / 2), 0.9);
  for (const [x, y] of k.holes(7.2)) {
    k.put('metal', k.turned([[3.9, f], [3.9, f + 0.6], [3.2, f + 1], [0.01, f + 1]], 24).translate(x, y, 0));
    for (const a of [1, -1]) k.put('dark', new THREE.BoxGeometry(3.6, 0.9, 0.1).rotateZ((a * Math.PI) / 4).translate(x, y, f + 1.02));
  }
  k.blind(7.2, 2.3, 0.1);
}
/** One plain frame for a row of fans: the Skeleton Matrix. */
function matrixBody(k: Kit) {
  const { h, f, b, open } = k;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  const t = h - 0.4;
  const [l, r] = [first ? -t : -h, last ? t : h];
  k.duct(1.4, 1.4);
  k.put('frame', block(withHole(shapeOf([[r, -t], [r, t], [l, t], [l, -t]]), open + 1), b, f, 48, 0.05));
  for (const [x, y] of k.holes(5.5)) {
    if (!(x < 0 ? first : last)) continue;
    k.put('metal', new THREE.CircleGeometry(2.6, 20).translate(x, y, f + 0.08));
    k.put('dark', new THREE.CircleGeometry(1.2, 6).translate(x, y, f + 0.12));
  }
  for (const [x, y] of k.holes(7.5)) k.put('dark', new THREE.CircleGeometry(2.3, 20).rotateY(Math.PI).translate(x, y, b - 0.05));
}
/** HYTE FP12: a square white frame that meets the next with a hairline, black rubber round the screws. */
function hyteBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1, 1);
  k.put('frame', block(withHole(roundedSquare(h - 0.25, 1), open + 0.8), f - 6, f, 48, 0.2), block(withHole(roundedSquare(h - 0.25, 1), open + 0.8), b, b + 6, 48, 0.2));
  k.put('frame', block(withHole(roundedSquare(h - 1.4, 2), open + 0.8), b + 5, f - 5, 48));
  for (const [x, y] of k.holes(7.7)) for (const s of [1, -1]) k.put('pad', k.turned([[4.6, s * f - s], [4.6, s * (f + 0.2)], [2.2, s * (f + 0.2)], [2.2, s * (f - 0.4)], [0.01, s * (f - 0.4)]], 28).translate(x, y, 0));
}
/** The IceMyst's fan: a black frame with flat corners standing a little proud, ribs down its sides. */
function iceBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.4, 1.6);
  k.flange(octagon(h - 0.3, 3), f - 4.6, f, [7.5, 2.2]);
  k.flange(octagon(h - 0.3, 3), b, b + 4.6, [7.5, 2.2]);
  k.piece('pad', k.tri(1.2, 24, open + 2.6), f - 0.2, f + 0.5, 0.2);
  for (let i = 0; i < 3; i++) k.put('frame', block(withHole(octagon(h - 1.6, 4), open + 0.8), f - 8 - i * 3.6, f - 6.4 - i * 3.6, 40));
  k.posts(7.5, 5.4);
  k.screws(7.5, 2.2, 4.6, 'frame', 0.7);
}
/** ARCTIC P14 Slim: two thin flanges with cut corners, slanting ribs in each corner. */
function p14SlimBody(k: Kit) {
  const { h, f, b, open } = k;
  k.duct(1.4, 1.6);
  for (const [z0, z1] of [[f - 4.6, f], [b, b + 4.6]] as const) k.flange(octagon(h - 0.3, 4), z0, z1, [7.5, 2.4], { open: open + 1.2 });
  k.posts(7.5, 4.6);
  k.screws(7.5, 2.4, 4, 'frame', 0.2);
  k.faces((z, front) => {
    const out = front ? 0.03 : -0.03;
    for (const [i, w] of [[0, 21], [1, 15], [2, 9]] as const) {
      const y = 4.2 + i * 5;
      const slit = k.corner([[15 + i * 0.5, y], [15 + w + 1, y], [15 + w - 3.4, y + 2.4], [15 + i * 0.5, y + 2.4]]);
      for (const p of [slit, slit.map(([a, c]) => [c, a] as P)]) k.put('dark', ...k.four(new THREE.ShapeGeometry(shapeOf(p)).translate(0, 0, z + out)));
    }
  });
}
/** TOUGHFAN EX: the whole front face is one lit plate with cut corners, dark pads in its corners, on a black frame. */
function toughBody(k: Kit) {
  const { h, f, open } = k;
  toughFace(k, 1);
  toughWindows(k);
  const s = k.size / 120;
  const arc = arcPts(open + 5 * s, 57, 33, 6).map(([x, y]) => [h - x, h - y] as P);
  const pad = k.corner([[11.6 * s, 4.6 * s], [32 * s, 4.6 * s], ...arc, [4.6 * s, 32 * s], [4.6 * s, 11.6 * s], [9.6 * s, 11.6 * s], [11.6 * s, 9.6 * s]]);
  k.put('pad', ...k.four(plate(pad, f - 1, f + 0.25, 0.1)));
  k.blind(7.5, 2.2, 0.2);
}
/** One lit face of a TOUGHFAN: the front (1) with the black frame behind it, or the back. */
function toughFace(k: Kit, side: 1 | -1) {
  const { h, b, open } = k;
  const f = k.f * side;
  const t = h - 0.4;
  if (side > 0) {
    k.duct(1.4, 1.2);
    k.put('frame', block(withHole(octagon(t - 0.4, 4), open + 1.2), b + 0.2, k.f - 3, 48, 0.4));
  }
  // Lit from round the opening out to the edge, the colour turning with the angle.
  const rim = (deg: number) => {
    const [c, s] = [Math.abs(Math.cos(deg * RAD)), Math.abs(Math.sin(deg * RAD))];
    return Math.min(t / Math.max(c, s), (2 * t - 4) / (c + s));
  };
  const [pos, uv, idx]: [number[], number[], number[]] = [[], [], []];
  const n = 144;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 360;
    const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)];
    for (const [r, z] of [[open + 0.8, f], [rim(a), f], [rim(a), f - side * 3]] as const) {
      pos.push(r * c, r * s, z);
      uv.push(k.phase + i / n, 0.5);
    }
    if (i) for (const q of [0, 1]) idx.push(i * 3 - 3 + q, i * 3 - 2 + q, i * 3 + q, i * 3 - 2 + q, i * 3 + 1 + q, i * 3 + q);
  }
  const face = new THREE.BufferGeometry();
  face.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  face.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  face.setIndex(idx);
  face.computeVertexNormals();
  k.light(face, 0.85);
}
/** SWAFAN EX: a wide lit ring stands round the opening on both faces, between four faceted corner blocks. */
function swafanBody(k: Kit) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const R = 59.4 * s;
  k.put('frame', k.turned([[R - 1.2, b + 2], [R - 1.2, f - 2], [open, f - 2], [open, b + 2], [R - 1.2, b + 2]], 96));
  for (const [z, q] of [[f, 1], [b, -1]] as const) {
    k.put('hub', k.turned([[open, z - q * 3], [open, z - q * 0.6], [R - 0.6, z - q * 0.6], [R, z - q * 1.2], [R, z - q * 5], [R - 1.2, z - q * 5]], 96));
    const mid = (open + R) / 2;
    k.light(ribbon(arcPts(mid, 0, 360, 96), R - open - 1, z - q * 0.5, k.phase, 1 / (2 * Math.PI * mid), true), 0.9);
  }
  const block4 = k.corner([[2, 0.4], [25 * s, 0.4], [25 * s, 11.8 * s], [18 * s, 18 * s], [11.8 * s, 25 * s], [6.8 * s, 32 * s], [0.4, 32 * s], [0.4, 2]]);
  k.put('frame', ...k.four(plate(block4, b + 0.3, f - 1, 0.3)));
  // The raised facet on each block.
  k.piece('pad', k.corner([[3, 1.4], [15 * s, 1.4], [15 * s, 15 * s], [1.4, 15 * s], [1.4, 3]]), f - 1.4, f - 0.1, 0.5);
  k.blind(7.5, 2.3, 0.2);
  k.screws(7.5, 2.3, 3.6, 'pad', 0.1);
}
/** Thermaltake's three-fan frame: plain and flat, with grooved strokes that cross between the fans. */
function ttUniBody(k: Kit) {
  const { h, f, b, open } = k;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  const t = h - 0.7;
  k.duct(1.4, 1.2);
  const [l, r] = [first ? -t : -h, last ? t : h];
  k.put('frame', block(withHole(shapeOf([[r, -t], [r, t], [l, t], [l, -t]]), open + 1.2), b, f, 48, first || last ? 0.05 : 0));
  for (const [x, y] of k.holes(7.5)) {
    const [sx, sy] = [Math.sign(x), Math.sign(y)];
    const stroke = (pts: P[]) => {
      const p = pts.map(([a, q]) => [sx * (h - a), sy * (h - q)] as P);
      k.put('pad', plate(band(p, 2.6), f, f + 0.3, 0));
    };
    if (sx < 0 ? first : last) {
      stroke([[4, 21], [21, 4]]);
      k.put('dark', new THREE.CircleGeometry(2.3, 20).translate(x, y, f + 0.05));
    } else stroke([[0.6, 13.5], [12.5, 3]]), stroke([[0.6, 13.5], [4.6, 23]]);
  }
}

/** TRYX's ROTA fans: closed sides, a raised three-sided panel in every corner; the PRO's sides are pinched in twice. */
function rotaBody(k: Kit, pinched: boolean) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  k.duct(1.4, 1.4);
  k.put('frame', block(withHole(roundedSquare(h - 0.9, 2.5), open + 1.2), b, f, 48, 0.4));
  const tri = k.corner([[2.6, 2], [21.5 * s, 2], [2, 21.5 * s], [2, 2.6]]);
  k.piece('pad', tri, f - 1, f + 0.3, 0.2);
  k.piece('pad', tri, b - 0.3, b + 1, 0.2);
  k.blind(7, 2, 0.35, 1);
  if (!pinched) for (const [x, y] of k.holes(7)) k.put('dark', new THREE.PlaneGeometry(3.4, 3.6).translate(x, y, f + 0.34));
  k.screws(7, 2.6, 3.7, 'frame', 0.4);
  if (!pinched) return;
  for (let i = 0; i < 4; i++)
    for (const x of [-18 * s, 18 * s])
      for (const e of [1, -1]) {
        const g = plate([[x - 14 * s, e * (k.d / 2 - 1.2)], [x + 14 * s, e * (k.d / 2 - 1.2)], [x, e * 0.6]].map(([a, z]) => [a!, z! + (f + b) / 2] as P), 0, 0.35, 0);
        k.put('pad', g.rotateX(-Math.PI / 2).translate(0, h - 0.5, 0).rotateZ((i * Math.PI) / 2));
      }
}
/** TRYX FOBR: one line of light round all three openings, another round the plate on each long side, a lit ring on every hub. */
function fobrBody(k: Kit) {
  const { h, f, b, open } = k;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  const t = h - 0.7;
  k.duct(1.4, 1);
  const [l, r] = [first ? -t : -h, last ? t : h];
  k.put('frame', block(withHole(shapeOf([[r, -t], [r, t], [l, t], [l, -t]]), open + 1.2), b, f, 48, first || last ? 0.05 : 0));
  const kk = 1 / (k.size * k.seg.n);
  const u0 = k.seg.i / k.seg.n;
  const R = h - 2.4;
  /** The colours run once along the whole frame, whichever way a line is drawn. */
  const byX = (g: THREE.BufferGeometry) => {
    const [pos, uv] = [g.getAttribute('position'), g.getAttribute('uv') as THREE.BufferAttribute];
    for (let i = 0; i < pos.count; i++) uv.setX(i, u0 + (pos.getX(i) + h) * kk);
    return g;
  };
  for (const e of [1, -1]) {
    const pts: P[] = [
      ...(first ? arcPts(R, 174, 90, 24).map(([x, y]) => [x, e * y] as P) : [[-h, e * R] as P]),
      ...(last ? arcPts(R, 90, 6, 24).map(([x, y]) => [x, e * y] as P) : [[h, e * R] as P]),
    ];
    k.light(byX(ribbon(pts, 1.1, f + 0.15)));
    // The plate on the long side and the line round it.
    const mid = (f + b) / 2;
    const q = 6;
    const [a, c] = [first ? -h + 13 : -h, last ? h - 13 : h];
    const side = (g: THREE.BufferGeometry) => g.rotateX((-e * Math.PI) / 2).translate(0, e * (h - 0.3), 0);
    const round = (x: number, d: number) => arcPts(q, 90, 270, 14).map(([px, py]) => [x + d * px, mid + py] as P);
    const path: P[] = [...(last ? [...round(c, -1)] : [[c, mid + q], [c, mid - q]] as P[])];
    k.put('pad', side(plate([...(first ? round(a, 1).reverse() : [[a, mid - q], [a, mid + q]] as P[]), ...path], -0.1, 0, 0)));
    if (first) k.light(side(byX(ribbon([[h, mid + q], ...round(a, 1), [h, mid - q]], 1, 0.12))));
    else if (last) k.light(side(byX(ribbon([[-h, mid + q], ...round(c, -1), [-h, mid - q]], 1, 0.12))));
    else for (const z of [q, -q]) k.light(side(byX(ribbon([[-h, mid + z], [h, mid + z]], 1, 0.12))));
    // Three grooves between the fans.
    if (!last) for (const x of [-2.1, 0, 2.1]) k.put('dark', new THREE.PlaneGeometry(0.8, 17).translate(h + x, e * (h - 12), f + 0.1));
  }
  k.light(ribbon(arcPts(18.4, 0, 360, 56), 1, f - 1.1, u0, 1 / (2 * Math.PI * 18.4), true));
  for (const [x, y] of k.holes(6.5)) if (x < 0 ? first : last) k.put('dark', new THREE.CircleGeometry(2.3, 20).translate(x, y, f + 0.1));
}

/**
 * NZXT's RGB Core fans, two or three in one frame: a triangle panel and a screw only in the frame's outer corners, plain
 * faces between the openings, and a lit slot down the middle of every side. The F360 RGB (`window`) has wide clear
 * windows along its long sides instead, with the name on a plate at one end; the unlit F360P a sunken strip. From
 * angled pictures of all three.
 */
function nzxtCoreBody(k: Kit, style: 'slot' | 'window' | 'plain' = 'slot') {
  const window = style === 'window';
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const [first, last] = [k.seg.i === 0, k.seg.i === k.seg.n - 1];
  const e = h - 0.3;
  k.duct(1.6, 1.8);
  const corner = (cx: number, cy: number, from: number): P[] => arcPts(4, from, from + 90, 6).map(([x, y]) => [cx + x, cy + y] as P);
  // The eased edges stand 0.4 mm out from the outline.
  const t = e - 0.4;
  const right: P[] = last ? [...corner(t - 4, -t + 4, -90), ...corner(t - 4, t - 4, 0)] : [[h, -t], [h, t]];
  const left: P[] = first ? [...corner(-t + 4, t - 4, 90), ...corner(-t + 4, -t + 4, 180)] : [[-h, t], [-h, -t]];
  k.put('frame', block(withHole(shapeOf([...right, ...left]), open + 1.4), b, f, 48, 0.4));
  const seam = k.tri(1.8, 34 * s, open + 3.4);
  for (const [x, y] of k.holes(7.5)) {
    if (!(x < 0 ? first : last)) continue;
    const [sx, sy] = [Math.sign(x), Math.sign(y)];
    const pts = seam.map(([a, q]) => [sx * a, sy * q] as P);
    k.put('pad', plate(sx * sy > 0 ? pts : pts.reverse(), f, f + 0.16, 0), plate(sx * sy > 0 ? pts : pts.reverse(), b - 0.16, b, 0));
    for (const [z, q] of [[f, 1], [b, -1]] as const) {
      k.put('frame', k.turned([[2.4, z - q * 3], [2.4, z + q * 0.4], [3.4, z + q * 0.4], [4.2, z - q * 0.4]], 20).translate(x, y, 0));
      k.put('dark', (q > 0 ? new THREE.CircleGeometry(2.4, 20) : new THREE.CircleGeometry(2.4, 20).rotateY(Math.PI)).translate(x, y, z + q * 0.3));
    }
  }
  if (style === 'plain') {
    const [a, c] = [first ? -h + 12 : -h, last ? h - 12 : h];
    for (const side of [1, -1] as const) k.put('pad', new THREE.PlaneGeometry(c - a, 11).rotateX((-side * Math.PI) / 2).translate((a + c) / 2, side * (e + 0.05), 0));
    return;
  }
  // The slots: one along each long side, a shorter one on each end.
  const kk = 1 / (k.size * k.seg.n);
  const u0 = k.seg.i / k.seg.n;
  const line = (side: 1 | -1, a: number, c: number, from: number) => [
    new THREE.PlaneGeometry(c - a + 2, window ? 10.5 : 3.6).rotateX((-side * Math.PI) / 2).translate((a + c) / 2, side * (e + 0.05), 0),
    sideLine(side, e + 0.12, a, c, 0, window ? 8.5 : 1.8, from, kk),
  ];
  for (const side of [1, -1] as const) {
    const [near, far] = window ? [36, 12] : [15, 15];
    const [dark, lit] = line(side, first ? -h + near : -h, last ? h - far : h, u0 + (first ? near * kk : 0));
    k.put('dark', dark!);
    k.light(lit!, window ? 0.75 : 1);
    if (window) {
      if (!first) continue;
      k.put('pad', new THREE.PlaneGeometry(24, 10.5).rotateX((-side * Math.PI) / 2).translate(-h + 22, side * (e + 0.06), 0));
      continue;
    }
    if (!(side > 0 ? last : first)) continue;
    const [endDark, endLit] = line(side, -h + 18, h - 18, side > 0 ? 0.8 : 0);
    k.put('dark', endDark!.rotateZ(-Math.PI / 2));
    k.light(endLit!.rotateZ(-Math.PI / 2));
  }
  // The name, pressed into the frame beside the last fan's lower corner.
  const c = h - 14.5 * s;
  if (last && !window) k.print(`nzxt core ${k.white}`, 16, 5, word('NZXT', 14, 0, k.white ? '#d3d6da' : '#141517', '700'), new THREE.Matrix4().makeRotationZ(Math.PI / 4).premultiply(new THREE.Matrix4().makeTranslation(c, -c, f + 0.3)));
}

/**
 * NZXT's fans with a lit ring standing round the opening on both faces: closed sides that draw in towards the middle.
 * `pads` are the F120U's three-sided corners; the F120 RGB Duo's holes sit in raised rings.
 */
function nzxtRing(k: Kit, pads: boolean) {
  const { h, f, b } = k;
  const s = k.size / 120;
  const [r0, r1] = [k.open + 0.6, 58.3 * s];
  k.duct(1.6, 2);
  const [c, dip] = [h - 0.3, h - 1.8];
  const curve = (sx: number): P[] => [[c, sx * 26 * s], [dip, sx * 10 * s]];
  const side: P[] = [...curve(-1), ...curve(1).reverse()];
  const pts: P[] = [0, 1, 2, 3].flatMap((i) => [...side, ...arcPts(4, 0, 90, 5).map(([x, y]) => [c - 4 + x, c - 4 + y] as P)].map(([x, y]) => (i === 0 ? [x, y] : i === 1 ? [-y, x] : i === 2 ? [-x, -y] : [y, -x]) as P));
  k.put('frame', block(withHole(shapeOf(pts), r0), b + 1.4, f - 1.4, 48, 0.8));
  for (const [z, q] of [[f - 1.4, 1], [b + 1.4, -1]] as const) {
    const lap = (r: number) => 1 / (2 * Math.PI * r);
    const m = (r0 + r1) / 2;
    k.light(ribbon(arcPts(m, 0, 360, 72), r1 - r0, z + q * 1.6, k.phase, lap(m), true));
    for (const r of [r0, r1]) k.light(litWall(arcPts(r, 0, 360, 72), Math.min(z, z + q * 1.6), Math.max(z, z + q * 1.6), k.phase, lap(r)), 0.8);
  }
  if (pads) k.piece('pad', k.tri(2.4, 25, r1 + 1.6), f - 1.5, f - 1);
  k.blind(7.5, 2.4, 0.3);
  k.screws(7.5, 2.4, 4, 'frame', 0.4);
  k.sideWord('NZXT', 9, -h + 9, h - 0.2, k.white ? '#b9bdc3' : '#0d0e0f', 2);
}
/**
 * Phanteks D30, straight-on and side pictures: 30 mm, a raised block over each corner, two short lights by each end and
 * a lit line along both faces of the two long sides of a row, stepping out round a name plate.
 */
function phanteksD30(k: Kit) {
  const { h, f, b } = k;
  const s = k.size / 120;
  k.duct(1.6, 2);
  const mm = (pts: P[]): P[] => pts.map(([x, y]) => [x * s, y * s]);
  const half: P[] = [[60, 60], [33, 60], [30.6, 57.6], [-30.6, 57.6], [-33, 60], [-60, 60]];
  const body = shapeOf(mm([...half, ...half.map(([x, y]) => [-x, -y] as P)].map(([x, y]) => [x * 0.996, y * 0.996] as P)));
  k.put('frame', block(withHole(body, k.open + 1.2), b + 0.8, f - 0.8, 48, 0.4));
  for (const z of [f - 0.8, b + 0.3]) for (const x of [-1, 1]) for (const y of [-1, 1]) k.put('pad', plate(([[60, 60], [33, 60], [48.5, 44.1], [60, 44.1]] as P[]).map(([a, c]) => [x * a * s * 0.996, y * c * s * 0.996] as P), z, z + 0.5, 0.3));
  k.blind(7.5, 2.4, 0);
  k.screws(7.5, 2.4, 4, 'pad', 0);
  const lap = 1 / (k.size * 3);
  for (const x of [-1, 1]) for (const y of [-1, 1]) k.light(ribbon(mm([[x * 43.9, y * 32.9], [x * 55, y * 32.9]]), 2.7 * s, f - 0.7, k.phase, lap));
  for (const y of [1, -1]) {
    for (const z of [1, -1]) {
      const path: P[] = [[-37.5, 10.4], [-30, 10.4], [-26, 12.9], [26, 12.9], [30, 10.4], [37.5, 10.4]].map(([x, q]) => [x! * s, z * q!] as P);
      k.light(onSide(ribbon(path, 2, 0, k.phase, lap), y, 59.6 * s));
      k.put('pad', onSide(plate([[-25.6 * s, z * 11.8], [25.6 * s, z * 11.8], [21 * s, z * 6.4], [-21 * s, z * 6.4]], 0, 0.6, 0.2), y, 57.6 * s));
    }
    k.light(ribbon(mm([[-26, y * 58.9], [26, y * 58.9]]), 1.5 * s, f - 0.7, k.phase, lap));
  }
  for (const z of [9.2, -9.2]) k.sideWord('PHANTEKS', 30 * s, z, 58.35 * s, k.white ? '#a9adb3' : '#050506', 2);
}
/** NZXT's 30 mm F120X: closed sides with a long panel, dark corners, and four short lights over the corners. */
function nzxtX(k: Kit) {
  const { h, f, b } = k;
  const s = k.size / 120;
  k.duct(1.6, 2);
  k.put('frame', block(withHole(roundedSquare(h - 0.3, 5), k.open + 1.2), b, f, 48, 0.6));
  k.piece('pad', k.tri(2.6, 21, 65.5 * s), f - 0.1, f + 0.25);
  k.blind(7.5, 2.4, 0.3);
  k.screws(7.5, 2.4, 4, 'pad', 0.4);
  for (let i = 0; i < 4; i++) {
    k.light(ribbon(arcPts(61.3 * s, i * 90 + 26, i * 90 + 64, 16), 3.2, f + 0.3, k.phase + i / 4, 1 / (2 * Math.PI * 61.3 * s)));
    k.put('pad', plate(roundedSquareBar(82 * s, k.d - 7), 0, 0.14, 0).rotateX(-Math.PI / 2).translate(0, h - 0.3, 0).rotateZ((i * Math.PI) / 2));
  }
  k.sideWord('NZXT', 9, -h + 9.5, h - 0.2, k.white ? '#b9bdc3' : '#0d0e0f', 2);
}
const roundedSquareBar = (w: number, t: number): P[] => [[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2], [-w / 2, t / 2]];

/** DeepCool FK120 and FC120: a closed square frame with thick rubber blocks for corners. */
/** DeepCool FL12 SE: a lit ring round the opening, a lit bar down two sides, and corners cut by an arc. */
function fl12Body(k: Kit) {
  const { h, f, b } = k;
  k.put('frame', k.turned([[k.open + 5.2, f - 0.4], [k.open + 4.8, f], [k.open + 4.2, f]]));
  k.put('frame', k.turned([[k.open, f - 1.2], [k.open, b + 0.4], [k.open + 0.8, b], [k.open + 2, b]]));
  k.put('frame', k.turned([[k.open + 4.2, f - 0.4], [k.open, f - 0.4], [k.open, f - 1.2]]));
  k.light(ribbon(arcPts(k.open + 2.1, 0, 360, 72), 3.8, f + 0.05, k.phase, 1 / (2 * Math.PI * (k.open + 2.1))));
  k.put('frame', block(withHole(roundedSquare(h - 0.8, 3), k.open + 1.4), b + 0.4, f - 0.4, 48, 0.4));
  k.flange(roundedSquare(h - 0.3, 3), f - 3, f, [7.5, 2.4], { open: k.open + 4.2 });
  k.flange(roundedSquare(h - 0.3, 3), b, b + 3, [7.5, 2.4]);
  k.piece('pad', k.tri(1.4, 26, k.open + 7.5), f - 1, f + 0.2, 0.2);
  k.blind(7.5, 2.4, 0.26);
  k.screws(7.5, 2.4, 3.8, 'pad', 0.3);
  // On the sides that meet the next fan in a row.
  for (const s of [1, -1] as const) k.light(sideLine(s, h + 0.05, -h * 0.76, h * 0.76, f - 7, 4, k.phase, 1 / (k.size * 3)).rotateZ(Math.PI / 2));
}
/** The CH690 LCD's: an arc of light at each side of the opening, and a bar on the side of the frame next to it. */
function ch690Body(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  k.put('frame', block(withHole(roundedSquare(h - 0.8, 3), k.open + 1.4), b + 0.4, f - 0.4, 48, 0.4));
  k.put('frame', k.turned([[k.open + 5.4, f - 0.4], [k.open + 5, f + 0.1], [k.open + 4.6, f - 0.4]]));
  for (const a of [90, 270]) k.light(ribbon(arcPts(k.open + 2.6, a - 56, a + 56, 30), 3.6, f + 0.1, k.phase, 1 / (2 * Math.PI * k.open)));
  const pad = k.corner([[4, 0.2], [14, 0.2], [14, 14], [0.2, 14], [0.2, 4], [1.4, 1.4]]);
  k.piece('pad', pad, f - 7, f + 0.3);
  k.piece('pad', pad, b - 0.3, b + 7);
  k.blind(7.5, 2.4, 0.36);
  k.screws(7.5, 2.4, 4, 'pad', 0.4);
  for (const s of [1, -1] as const) k.light(sideLine(s, h + 0.05, -h * 0.76, h * 0.76, 0, 7, k.phase, 1 / (k.size * 3)));
}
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
  // The pads and screw rims stand only a hair proud, so the fan stays as thick as the maker says.
  k.piece('pad', pad, f - 4, f + 0.1);
  k.piece('pad', pad, b + 0.1, b + 4);
  k.blind(7.5, 2.4, 0.17);
  k.screws(7.5, 2.4, 4, 'pad', 0.2);
  // Slanted facets on the sides, or a run of chevrons.
  const at = (g: THREE.BufferGeometry, i: number) => g.rotateX(-Math.PI / 2).translate(0, h - 0.9, 0).rotateZ((i * Math.PI) / 2);
  for (let i = 0; i < 4; i++) {
    if (ribs) for (let j = -4; j <= 4; j++) k.put('frame', at(plate(band([[j * 6 - 3, b + 2.5], [j * 6 + 3, 0], [j * 6 - 3, f - 2.5]], 2), 0, 0.8, 0.2), i));
    else k.put('frame', at(plate([[-30, b + 1], [-6, b + 1], [12, f - 1], [-22, f - 1]], 0, 0.8, 0.3), i), at(plate([[2, b + 1], [34, b + 1], [40, f - 1], [20, f - 1]], 0, 0.6, 0.3), i));
  }
}
/** Four lit arcs beside the round opening, one towards each corner. */
/** ID-COOLING's closed 25 mm frame: a long rubber pad in every corner, cut round along the opening. */
function tfBody(k: Kit) {
  plainBody(k, 5, 4.6);
  // A raised rib along each edge and round each corner's screw.
  k.piece('pad', k.corner([[4, 0.5], [40, 0.5], [40, 1.6], [15, 2.4], [13.6, 12], [12, 13.6], [2.4, 15], [1.6, 40], [0.5, 40], [0.5, 4], [1.6, 1.6]]), k.f - 0.2, k.f + 0.25);
  k.blind(7.5, 2.6, 0.5);
}
function idBody(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.4, 1.6);
  k.put('frame', block(withHole(roundedSquare(h - 0.6, 2), 57.2), b + 0.3, f - 0.1, 48, 0.4));
  const pad = k.corner([[3, 1], [36, 1], ...arcPts(60, 22, 68, 12).map(([x, y]): P => [60 - x, 60 - y]).reverse(), [1, 36], [1, 3]]);
  k.piece('pad', pad, f - 3, f + 0.15, 0.1);
  k.piece('pad', pad, b - 0.15, b + 3, 0.1);
  k.blind(7.5, 2.4, 0.26);
  k.screws(7.5, 2.4, 4, 'pad', 0.25);
}
const cornerArcs = (k: Kit) => {
  for (let i = 0; i < 4; i++) k.light(ribbon(arcPts(k.open + 2.6, 31 + i * 90, 59 + i * 90, 14), 1.3, k.f + 0.14, k.phase + i * 0.25, 1 / 260));
};
/** Thermalright's nine short slots round a brass-coloured centre, no name. */
const toughMarks = (): Draw => (g) => {
  for (const x of [-16.2, 16.2]) {
    g.save();
    g.translate(x, 0);
    ttMark(7.2, '#c9ccd1')(g);
    g.restore();
  }
};
const slots = (w: boolean): Draw => (g) => {
  g.strokeStyle = w ? '#a9adb4' : '#0b0c0d';
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.arc(0, 0, 15, (i / 9) * Math.PI * 2, ((i + 0.45) / 9) * Math.PI * 2);
    g.stroke();
  }
  dot(3.6, '#b8935a')(g);
  thinRing(8.2, 0.4, w ? '#a9adb4' : '#111214')(g);
};
/** The TL-M12Q's hub: Thermalright's four-piece mark in outline with eight thin curved lines turning round it. */
const swirl = (ink: string): Draw => (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.4;
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    for (let j = 0; j <= 10; j++) {
      const r = 6.5 + j * 0.92;
      const a = i * 45 * RAD + ((j / 10) ** 1.4) * 0.95;
      g.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    g.stroke();
  }
  g.lineWidth = 0.5;
  for (const [x, y, w, h] of [[-3.6, -4, 3.2, 3.6], [0.3, -4, 3.2, 3.6], [-3.6, 0.4, 3.2, 3.6], [0.3, 0.4, 3.2, 3.6]] as const) g.strokeRect(x, y, w, h);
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
/** The TL-P12's hub plate: thin lines running out from a brass centre, two of them bolder. */
const rays = (ink: string, bold: string): Draw => (g) => {
  for (const [a, w, from] of [[-6, 0.25, 3], [60, 0.25, 3], [104, 0.25, 3], [160, 0.25, 3], [262, 0.25, 3], [306, 0.25, 3], [32, 0.7, 5], [216, 0.7, 5]] as [number, number, number][]) {
    g.strokeStyle = w > 0.5 ? bold : ink;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(from * Math.cos(a * RAD), -from * Math.sin(a * RAD));
    g.lineTo(15.6 * Math.cos(a * RAD), -15.6 * Math.sin(a * RAD));
    g.stroke();
  }
  both(dot(2.9, '#b8935a'), dot(1.2, '#d9dbde'))(g);
};
/** Thermalright's one-piece rows: the TL-UC and TL-UB, for two fans or three. */
const UC_FAN: Look = {
  blades: UC12, hub: 19.6, cap: 17.6, open: 54.6, back: 20, struts: { n: 4, w: 4, a: 60, bend: 40 }, ringed: 1,
  frame: ['#26272a', '#e6e8eb'], blade: ['#2f3135', '#e9ebee'], capCol: ['#5a5d64', '#c9ccd1'],
  body: (k) => {
    threeFanBody(k, true);
    k.light(ribbon(arcPts(18.3, 0, 360, 60), 1, k.f + 0.05, k.phase, 1 / 115, true));
  },
};
const UB_FAN: Look = {
  blades: UB12, hub: 25.8, cap: 22, open: 57.2, back: 22, struts: { n: 4, w: 4.5, a: 60, bend: 30 },
  frame: ['#26272a', '#e6e8eb'], blade: ['#2a2b2f', '#e9ebee'], capCol: ['#222326', '#dfe1e4'],
  print: slots,
  body: (k) => threeFanBody(k, false),
};
const P12_FAN: Look = {
  blades: { ...H12, r: [18.5, 28, 37, 46, 55] }, hub: 18.6, cap: 17, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
  frame: ['#1c1d1f', '#e9ebee'], blade: ['#17181a', '#eceef0'], capCol: ['#101113', '#e3e5e8'],
  print: (w) => rays(w ? '#c3c6cb' : '#6d7077', w ? '#aeb2b8' : '#f2f3f5'),
  body: c12cBody,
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
/** ID-COOLING's mark: "ID" in a five-sided shield. */
const idCooling = (w: number, ink: string): Draw => (g) => {
  const k = w / 2;
  const at = (pts: P[], close: boolean) => {
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x * k, y * k);
    if (close) g.closePath();
    g.stroke();
  };
  g.strokeStyle = ink;
  g.lineWidth = 0.13 * k;
  at([[-0.68, -0.85], [0.68, -0.85], [0.93, -0.08], [0, 0.9], [-0.93, -0.08]], true);
  g.lineWidth = 0.22 * k;
  at([[-0.38, -0.55], [-0.38, 0.28]], false);
  at([[0, 0.46], [0, -0.44], [0.4, -0.44], [0.56, -0.06], [0.06, 0.46]], false);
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

/** be quiet! Light Wings: a frosted light ring stands round the opening; four thin arcs glow at the back, between the struts. */
function lightWingsBody(k: Kit) {
  const { h, f, b } = k;
  const face = f - 1.6;
  k.duct(1.6, 2);
  // Each corner stands level with the face; between the corners the frame dips and draws in.
  const outline = () => shapeOf([0, 1, 2, 3].flatMap((i) => turnPts([[h - 1.8, -30], [h - 1.8, 30], [h - 0.3, 35], [h - 0.3, h - 4.5], [h - 1.6, h - 1.6], [h - 4.5, h - 0.3], [35, h - 0.3], [30, h - 1.8]], i)));
  k.flange(outline(), face - 4, face, [7.5, 2.3]);
  k.flange(outline(), b, b + 4, [7.5, 2.3]);
  k.posts(7.5, 5);
  const pad = k.corner([[3.2, 6], [6, 3.2], [16, 3.2], [21.6, 6.4], [21.6, 13.5], [18, 20], [13.5, 21.6], [6.4, 21.6], [3.2, 16]]);
  k.piece('pad', pad, face - 0.1, face + 0.35);
  k.piece('pad', pad, b - 0.35, b + 0.1);
  k.screws(7.5, 2.2, 3.4, 'pad', 0.4);
  k.blind(7.5, 2.2, 0.45);
  const lap = (r: number) => 1 / (2 * Math.PI * r);
  // The ring's rounded front as three bands, over a frosted wall.
  const r0 = k.open - 0.6;
  k.light(ribbon(arcPts(r0 + 3, 0, 360, 72), 3.4, f - 0.05, k.phase, lap(r0 + 3), true));
  for (const [r, z] of [[r0 + 0.7, f - 0.5], [r0 + 5.2, f - 0.5]] as const) k.light(ribbon(arcPts(r, 0, 360, 72), 1.4, z, k.phase, lap(r), true), 0.75);
  for (const r of [r0, r0 + 5.9]) k.light(litWall(arcPts(r, 0, 360, 72), face - 0.4, f - 0.5, k.phase, lap(r)), 0.7);
  const rb = k.open + 3.2;
  for (let i = 0; i < 4; i++) k.light(ribbon(arcPts(rb, i * 90 - 10, i * 90 + 58, 18), 1, b - 0.14, k.phase + i / 4, lap(rb)), 0.8);
  k.sideWord('be quiet!', 26, -1, k.open + 1.75, '#3d3f44', 2);
}
const LIGHT_WINGS: Look = {
  blades: LW7, hub: 20.7, cap: 15.8, open: 54, back: 20.5, struts: { n: 4, w: 6, a: 19, bend: -45 },
  frame: ['#26282b', '#e2e4e7'], blade: ['#303236', '#e6e8eb'], capCol: ['#1b1c1e', '#eceef0'],
  print: (w) => beQuiet(27, w ? '#3a3c40' : '#ffffff'),
  backLabel: () => label(19, '#141517', '#e9ebee', [['be quiet!', 18, -10], ['LIGHT WINGS', 23, -4], ['Made in China', 12, 9]]),
  body: lightWingsBody,
};
/** be quiet! Light Wings Pro IO, from straight-on front and side pictures. */
const PRO_IO: Look = {
  blades: LWP, hub: 20.2, cap: 17.6, open: 54, back: 20, struts: { n: 4, w: 5.5, a: 45, bend: -40 },
  frame: ['#2a2c2f', '#e6e8eb'], blade: ['#e9ebee', '#f0f2f4'], milky: 1, capCol: ['#e4e6e9', '#eceef0'],
  print: (w) => both(dot(16, w ? '#dfe1e4' : '#0c0d0f'), thinRing(16.2, 0.3, w ? '#b9bdc3' : '#1a1b1d'), beQuiet(23, w ? '#8f949b' : '#9aa3ab')),
  backLabel: (w) => label(19, w ? '#dfe1e4' : '#121315', w ? '#7d8289' : '#d5d8dc', [['be quiet!', 17, -9], ['LIGHT WINGS PRO IO', 26, -3]]),
  body: proIoBody,
};
const EDGE: Look = {
  blades: SICKLE, hub: 20.8, cap: 17, open: 56.5, back: 20, struts: { n: 4, w: 4, a: 45 },
  frame: ['#2a2b2e', '#dfe1e5'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1b1c1e', '#d9dbdf'],
  print: (w) => hexagon(17, w ? '#8f949b' : '#94979c'),
  body: (k) => edgeBody(k),
};
/** Seven wide blades with narrow gaps, from ASUS's box picture of the ROG Strix fans unlit; its other coolers' pictures show the fans lit up only. */
const STRIX: Blades = { n: 7, r: [17, 26, 35, 45, 55], sweep: [0, 8, 16, 23, 29], gap: [12, 14, 13, 11, 9], point: 0.2 };
const ASUS_LIT = { blades: STRIX, open: 56.5, back: 20, struts: { n: 4, w: 4, a: 45 }, frame: ['#242528', '#dfe1e5'], blade: ['#e9ebee', '#eef0f2'], milky: 1 } satisfies Partial<Look>;
/** NZXT's RGB Core: hazy blades that glow as one disc, and a bright rim round a frosted hub. */
const NZXT_CORE: Look = {
  blades: CORE, hub: 18.4, cap: 16, open: 56.5, back: 18, struts: { n: 4, w: 6, a: 45, bend: 32 },
  frame: ['#26272a', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], hubCol: ['#f4f5f7', '#f4f5f7'], milky: 1, glowCap: 1, capCol: ['#6f7278', '#8d9096'],
  body: (k) => nzxtCoreBody(k),
};
const PRIME_FAN: Look = {
  ...ASUS_LIT, hub: 20.5, cap: 18.4, capCol: ['#b9bcc0', '#e3e5e8'],
  print: (w, mid) => (mid ? iconMark(ASUS, 25, w ? '#a5a9ae' : '#1a1b1d') : word('PRIME', 26, 0, w ? '#a5a9ae' : '#1a1b1d', '700', 0.75)),
  body: (k) => edgeBody(k, 'open'),
};
const TUF_FAN: Look = {
  ...ASUS_LIT, hub: 20.5, cap: 18.8, capCol: ['#1a1b1d', '#e3e5e8'],
  print: (w, mid) => (mid ? iconMark(ASUS, 26, w ? '#a5a9ae' : '#b9bbbe') : tufMark(19, w ? '#a5a9ae' : '#c9cbce')),
  body: (k) => edgeBody(k, 'screws'),
};
/** ROG Strix AF-12S (straight-on picture): cut corners with a ribbed clip across each, sides drawn in slightly. */
function strixBody(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  for (const [z0, z1] of [[f - 4.4, f], [b, b + 4.4]] as const) k.flange(octagon(h - 0.4, 6), z0, z1, [7.5, 2.4]);
  k.posts(7.5, 5);
  k.piece('pad', k.corner([[7, 1], [21, 1], [27, 6.4], [16.5, 16.5], [6.4, 27], [1, 21], [1, 7]]).map(([x, y]) => [x, y] as P), f - 0.2, f + 0.15);
  k.piece('frame', k.corner([[9, 2.4], [22, 2.4], [14.6, 11]]), f, f + 0.5, 0.2);
  k.piece('frame', k.corner([[2.4, 9], [2.4, 22], [11, 14.6]]), f, f + 0.5, 0.2);
  for (const d of [-2.4, 0, 2.4]) k.piece('frame', band([k.diag(15, d), k.diag(24, d)], 1.2), f, f + 0.7, 0.1);
  k.blind(7.5, 2.4, 0.3);
  k.screws(7.5, 2.4, 4.2, 'pad', 0.5);
}
/** Fractal's Momentum: a rounded square with a long rubber pad round each screw hole, and on the RGB one a lit ring at the opening. */
function momentumBody(k: Kit, lit: boolean) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  k.duct(1.6, 2);
  for (const [z0, z1] of [[f - 4, f], [b, b + 4]] as const) k.flange(roundedSquare(h - 0.2, 8.5 * s), z0, z1, [7.5, 2.2], { bevel: 0.5 });
  // Between the flanges the sides stand a little further in.
  k.put('frame', block(withHole(roundedSquare(h - 1.6, 7.5 * s), open + 0.8), b + 4, f - 4));
  const pad = (r: number): P[] => {
    const arc = (at: number, from: number): P[] => Array.from({ length: 13 }, (_, i) => [at + r * Math.cos((from + i * 15) * RAD), at + r * Math.sin((from + i * 15) * RAD)]);
    return k.corner([...arc(7.5, 135), ...arc(13.2 * s, -45)]);
  };
  k.faces((z, front) => {
    const o = front ? 1 : -1;
    for (const [r, up, m] of [[5.75, 0.25, 'dark'], [5.4, 0.55, 'pad'], [4.3, 0.75, 'pad']] as const) k.put(m, ...k.four(plate(pad(r), Math.min(z, z + o * up), Math.max(z, z + o * up), 0.1)));
  });
  k.blind(7.5, 2.2, 0.85);
  if (!lit) return;
  const r = open + 2.9 * s;
  k.light(ribbon(arcPts(r, 0, 360, 72), 4.5 * s, f + 0.35, k.phase, 1 / (2 * Math.PI * r)));
  k.put('frame', k.turned([[r + 2.25 * s, f - 0.1], [r + 2.25 * s, f + 0.34]]), k.turned([[r - 2.25 * s, f + 0.34], [r - 2.25 * s, f - 0.1]]));
}
/** ARCTIC's BioniX P: a solid square, sunk three-cornered pockets beside each screw plate, and a frosted bar on two sides. */
function bionixBody(k: Kit, bar = true) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const mm = (pts: P[]): P[] => pts.map(([x, y]) => [x * s, y * s]);
  const flip = (pts: P[]): P[] => pts.map(([x, y]) => [y, x]);
  const face = f - 0.25;
  const low = 5;
  k.duct(1.6, 2);
  // The pocket's inner edge follows the opening's rim, 60 mm out on the 120 mm fan.
  const rim: P[] = Array.from({ length: 9 }, (_, i) => {
    const a = (123 + ((105.2 - 123) * i) / 8) * RAD;
    return [60 + 60 * Math.cos(a), 60 - 60 * Math.sin(a)];
  });
  const pocket = mm([[14.3, 2], ...rim]);
  const cut = [pocket, flip(pocket)].flatMap((p) => [0, 1, 2, 3].map((i) => k.corner(p).map(([x, y]): P => turnPts([[x, y]], i * 90)[0]!)));
  k.flange(octagon(h - 0.1, 5), face - low, face, [7.5, 2.2], { cut, bevel: 0.3 });
  k.flange(octagon(h - 0.1, 5), b, 0, [7.5, 2.2], { bevel: 0.3 });
  k.put('frame', block(withHole(octagon(h - 0.25, 5.1), open + 0.8), -0.2, face - low + 0.2));
  // Each pocket falls away to its deepest point half way along the outer wall.
  const facets: number[] = [];
  const at = ([x, y]: P, z: number): [number, number, number] => [h - x, h - y, z];
  const deep = at([24.5 * s, 2 * s], face - low + 0.3);
  for (let i = 0; i < pocket.length; i++) {
    const p = at(pocket[i]!, face - 0.3);
    const q = at(pocket[(i + 1) % pocket.length]!, face - 0.3);
    facets.push(...p, ...q, ...deep, ...[q, p, deep].flatMap(([x, y, z]) => [y, x, z]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(facets, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((facets.length / 3) * 2), 2));
  g.computeVertexNormals();
  k.put('frame', ...k.four(g));
  const platePts = mm([[8.9, 2], [25, 11.3], [19.5, 15.9], [15.9, 19.5], [11.3, 25], [2, 8.9], [2, 5.4], [5.4, 2]]);
  k.piece('dark', k.corner(platePts.map(([x, y]): P => [x - 0.15, y - 0.15])), face - 0.2, face + 0.1, 0);
  k.piece('frame', k.corner(platePts), face, f, 0.1);
  k.blind(7.5, 2.2, 0.3);
  if (!bar) return;
  const half = 49 * s;
  const ink = k.white ? '#a4a8ae' : '#0b0c0d';
  for (const y of [1, -1] as const) {
    k.light(sideLine(y, h + 0.02, -half, half, 0, 6.2, k.phase, 1 / (k.size * 3)).rotateZ(-Math.PI / 2), 0.8);
    const m = new THREE.Matrix4()
      .makeRotationZ((-y * Math.PI) / 2)
      .multiply(new THREE.Matrix4().makeTranslation(-y * (half - 9.5), h + 0.02, -6.4))
      .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    k.print(`bionix side ${ink}`, 20, 5.5, word('ARCTIC', 17.5, 0, ink, '600'), m);
  }
}
/** Fractal's two folded strokes, drawn as a thin outline as on the hub. */
const fractalMark = (ink: string): Draw => (g) => {
  g.strokeStyle = ink;
  g.lineWidth = 0.3;
  for (const y of [-3.85, 3.85]) {
    g.beginPath();
    for (const [a, b] of [[-4.2, -0.7], [1.1, -3.85], [3.75, -2.25], [-1.5, 0.8], [-1.5, 3.85], [-4.2, 2.3]] as const) g.lineTo(a, b + y);
    g.closePath();
    g.stroke();
  }
};
/** ROG's magnetic fans on the Ryujin III (straight-on and side pictures): cut corners with a flat pad in each and a dark gap beside it. */
function ryujinBody(k: Kit, deep: boolean) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  for (const [z0, z1] of [[f - 4.4, f], [b, b + 4.4]] as const) k.flange(octagon(h, 5), z0, z1, [7.5, 2.4]);
  k.blind(7.5, 2.4, 0.3);
  k.posts(7.5, 5);
  k.piece('frame', k.corner([[6, 1.2], [26, 1.2], [21, 6.4], [6.4, 21], [1.2, 26], [1.2, 6]]), f - 0.2, f + 0.4, 0.15);
  if (!deep) k.piece('dark', k.corner([[33, 1], [43, 1], [39, 4]]), f - 0.1, f + 0.12, 0.02);
  k.screws(7.5, 2.4, 4.2, 'pad', 0.5);
  // The walls between the two flanges are closed.
  k.put('frame', block(withHole(octagon(h - 0.5, 5), k.open + 0.8), b + 4, f - 4));
  if (deep)
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Matrix4().makeRotationZ((i * Math.PI) / 2).multiply(new THREE.Matrix4().makeTranslation(-22, h + 0.06, 0)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
      k.print(`ryujin side ${k.white}`, 60, 24, (g) => {
        g.strokeStyle = k.white ? '#b9bdc3' : '#0a0b0c';
        g.lineWidth = 0.9;
        for (let x = -28; x < 24; x += 2.6) {
          g.beginPath();
          g.moveTo(Math.max(-28, x), -9);
          g.lineTo(Math.min(28, x + 10), 9);
          g.stroke();
        }
      }, m);
    }
}
/** The ROG eye as a row of upright bars, as on the Ryujin III's fans. */
const rogBars = (white: boolean): Draw => (g) => {
  g.fillStyle = white ? '#7f8fd0' : '#d5d8dd';
  for (let x = -15; x < 16; x += 1.25) g.fillRect(x, -16, 0.72, 32);
  g.globalCompositeOperation = 'destination-in';
  g.rotate(-0.12);
  iconMark(ROG, 31, '#000')(g);
  g.rotate(0.12);
  g.globalCompositeOperation = 'source-over';
};
/** The ROG eye in blue and pink on the Strix fan's hub. */
const rogHub = (white: boolean): Draw => (g) => {
  if (!white) thinRing(16.9, 0.5, '#c9ccd2')(g);
  const c = g.createLinearGradient(2, 15, 22, 7);
  c.addColorStop(0, '#2ba7d6');
  c.addColorStop(0.55, '#3d63cf');
  c.addColorStop(1, white ? '#5a49b8' : '#c79fe0');
  iconMark(ROG, 29, c)(g);
};

/** The same two strokes filled in, `w` mm wide. */
const fractalSolid = (w: number, ink: string, x = 0, y0 = 0): Draw => (g) => {
  const s = w / 8;
  g.fillStyle = ink;
  for (const y of [-3.85, 3.85]) {
    g.beginPath();
    for (const [a, b] of [[-4.2, -0.7], [1.1, -3.85], [3.75, -2.25], [-1.5, 0.8], [-1.5, 3.85], [-4.2, 2.3]] as const) g.lineTo(x + a * s, y0 + (b + y) * s);
    g.closePath();
    g.fill();
  }
};
/** The label on the back of Fractal's fans since the Aspect. */
const fractalLabel = (r: number, paper: string, ink: string): Draw => both(dot(r, paper), fractalSolid(7.5, ink, -6, -5), (g) => {
  g.save();
  g.translate(4.6, 0);
  word('Fractal', 15, 2.6, ink, '600')(g);
  g.restore();
});
/** Fractal's older label: ice-blue branches in one corner over the maker's name. */
const frostLabel = (r: number): Draw => (g) => {
  dot(r, '#0b0c0e')(g);
  g.strokeStyle = '#35b6ea';
  g.lineWidth = 1.1;
  const branch = (x: number, y: number, deg: number, len: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(deg * RAD);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(len, 0);
    for (const at of [0.35, 0.65, 0.9]) for (const o of [-1, 1]) {
      g.moveTo(len * at, 0);
      g.lineTo(len * at + 2, o * 2);
    }
    g.stroke();
    g.restore();
  };
  branch(-13.5, -8.5, 95, 12);
  branch(-13.5, -8.5, 40, 11);
  branch(-13, -9, -12, 12);
  word('fractal', 15, 3.4, '#4b4e54', '500')(g);
  word('design', 7, 7.6, '#4b4e54', '400')(g);
};
/** A round fan housing as wide as the fan, with a flat tab at each corner of both faces reaching `reach` mm along the edges. */
function tabbedBody(k: Kit, reach: number, corner = 4) {
  const { h, f, b } = k;
  const s = k.size / 120;
  const out = h - 0.4;
  k.duct(1.2, out - k.open - 0.4);
  k.put('frame', k.turned([[out - 0.4, f - 0.6], [out - 0.4, b + 0.6]], 96));
  const rest = k.tri(0.4, reach * s, k.open + 1).slice(1);
  const c = 0.4 + corner;
  const tab: P[] = [...Array.from({ length: 5 }, (_, i): P => [h - c + corner * Math.cos(i * 22.5 * RAD), h - c + corner * Math.sin(i * 22.5 * RAD)]), ...rest];
  k.piece('frame', tab, f - 4.2, f, 0.3);
  k.piece('frame', tab, b, b + 4.2, 0.3);
  k.posts(7.5, 4.6);
}
/** Fractal's Aspect fans: a thin raised line round the triangle that holds each screw. */
function aspectBody(k: Kit) {
  const { f, b } = k;
  tabbedBody(k, 36);
  const line = band([[1.7, 5], [2.4, 2.4], [5, 1.7], [18, 1.7], [19.4, 4.2], [4.2, 19.4], [1.7, 18], [1.7, 5]].map(([x, y]) => [k.h - x!, k.h - y!] as P), 0.8);
  k.put('frame', ...k.four(plate(line, f - 0.2, f + 0.5, 0.1)), ...k.four(plate(line, b - 0.5, b + 0.2, 0.1)));
  k.blind(7.5, 2.3, 0.85);
  k.screws(7.5, 2.3, 3.6, 'frame', 0.3);
}
/** Fractal's Prisma AL fans and the 180 mm Dynamic X2: a rubber pad over each corner; the Prisma's front rim is a lit ring. */
function prismaBody(k: Kit, lit: boolean) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  tabbedBody(k, 34, 3);
  const pad = k.tri(1.2, 32 * s, open + 8.5 * s);
  k.piece('pad', pad, f - 0.2, f + 0.45, 0.15);
  k.piece('pad', pad, b - 0.45, b + 0.2, 0.15);
  k.blind(7.5, 2.4, 0.85);
  if (!lit) return;
  const r = (open + h) / 2 - 0.2;
  k.light(ribbon(arcPts(r, 0, 360, 72), 2 * s, f + 0.3, k.phase, 1 / (2 * Math.PI * r)));
}
/** Thermaltake's CT fans: a closed frame with a sunken corner round each screw, which sits in a rubber ring. */
function ctBody(k: Kit) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  const deep = 4;
  k.duct(1.6, 1.8);
  k.put('frame', block(withHole(roundedSquare(h - 0.4, 3.4), open + 0.8), b + deep, f - deep, 48));
  const half = 23 * s;
  const R = open + 1;
  const a0 = Math.asin(half / R) / RAD;
  const side: P[] = [[h - 0.4, -half], [h - 0.4, half], ...Array.from({ length: 9 }, (_, i): P => [R * Math.cos((a0 - (i * a0) / 4) * RAD), R * Math.sin((a0 - (i * a0) / 4) * RAD)])];
  // The corner's thin outer wall.
  const e = h - 0.4;
  const wall = band([[e - 0.6, half - 1], [e - 0.6, e - 3], [e - 1.4, e - 1.4], [e - 3, e - 0.6], [half - 1, e - 0.6]], 1.2);
  for (const [z0, z1] of [[f - deep, f], [b, b + deep]] as const) k.put('frame', ...k.four(plate(side, z0, z1, 0.3)), ...k.four(plate(wall, z0, z1, 0)));
  k.faces((z, front) => {
    const o = front ? 1 : -1;
    for (const [x, y] of k.holes(7.5)) {
      k.put('pad', k.turned([[5.6, z - o * deep], [5.6, z + o * 0.1], [5.1, z + o * 0.5], [2.6, z + o * 0.5], [2.2, z - o * 1.5]], 28).translate(x, y, 0));
      k.put('dark', new THREE.CircleGeometry(2.3, 20).translate(x, y, z - o * 1.4));
    }
  });
}
/** Thermaltake's ARGB Lite 120: two flanges with cut corners and a narrow slot beside each screw hole. */
function liteBody(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  const slot: P[] = k.corner([[1.8, 14], [1.8, 27], [4.4, 25], [4, 15]]);
  const cut = [slot, slot.map(([x, y]) => [y, x] as P).reverse()];
  for (const [z0, z1] of [[f - 4.2, f], [b, b + 4.2]] as const) k.flange(octagon(h - 0.4, 7), z0, z1, [7.5, 2.4], { cut });
  k.posts(7.5, 5);
  k.screws(7.5, 2.4, 3.6, 'frame', 0.2);
}
/** Corsair's SP120 Elite and AirGuide fans: a round housing with cut-off corner tabs, a rubber pad let into each. */
function spEliteBody(k: Kit) {
  const { h, f, b, open } = k;
  const s = k.size / 120;
  k.duct(1.2, h - open - 0.8);
  k.put('frame', k.turned([[h - 0.8, f - 0.6], [h - 0.8, b + 0.6]], 96));
  const rest = k.tri(0.4, 27 * s, open + 1).slice(1);
  const tab: P[] = [[h - 0.4, h - 5.4], [h - 5.4, h - 0.4], ...rest];
  const pad = k.corner([[2, 6.2], [6.2, 2], [22, 2], [22, 6], [16, 11.5], [11.5, 16], [6, 22], [2, 22]]);
  for (const [z0, z1] of [[f - 5, f], [b, b + 5]] as const) k.piece('frame', tab, z0, z1, 0.4);
  k.piece('pad', pad, f - 0.2, f + 0.45, 0.2);
  k.piece('pad', pad, b - 0.45, b + 0.2, 0.2);
  k.posts(7.5, 5);
  k.blind(7.5, 2.4, 0.85);
}
/** Phanteks's first M25: flanges with cut corners, and a lighter rubber pad round each screw hole. */
function firstM25Body(k: Kit) {
  const { h, f, b } = k;
  k.duct(1.6, 2);
  for (const [z0, z1] of [[f - 5, f], [b, b + 5]] as const) k.flange(octagon(h - 0.4, 3.5), z0, z1, [7.5, 2.4]);
  k.posts(7.5, 6);
  const pad = k.corner([[1.4, 4.4], [4.4, 1.4], [14.5, 1.4], [15.5, 3.4], [12.6, 9.4], [9.4, 12.6], [3.4, 15.5], [1.4, 14.5]]);
  k.piece('pad', pad, f - 0.2, f + 0.5, 0.2);
  k.piece('pad', pad, b - 0.5, b + 0.2, 0.2);
  k.blind(7.5, 2.4, 0.85);
  k.sideWord('PHANTEKS', 28, 0, h - 0.5, k.white ? '#b3b7bd' : '#0c0d0e');
}
const MOMENTUM_FAN = {
  blades: MOMENTUM, hub: 21.3, cap: 21, open: 54.6, back: 21, struts: { n: 4, w: 3.4, a: 45, off: 8 },
  frame: ['#26272a', '#e9ebee'], blade: ['#26272a', '#e6e8eb'], capCol: ['#2b2c2f', '#eceef0'],
  print: (w) => fractalMark(w ? '#b4b8be' : '#0d0e0f'),
  backLabel: (w) => fractalMark(w ? '#b4b8be' : '#0d0e0f'),
} satisfies Partial<Look>;

const CT_FAN = {
  blades: CT, hub: 21.2, cap: 20, open: 56.6, back: 21, struts: { n: 4, w: 4, a: 27, off: 19 },
  frame: ['#232427', '#e9ebee'], capCol: ['#0c0d0e', '#0c0d0e'],
  print: () => thermaltake(26, '#f2f3f5'),
  body: ctBody,
} satisfies Partial<Look>;
const ASPECT_FAN = {
  blades: ASPECT, hub: 20.5, cap: 17.4, open: 57.2, back: 20.5, struts: { n: 4, w: 4, a: 59, off: 18 },
  frame: ['#232427', '#e9ebee'],
  backLabel: (w) => (w ? fractalLabel(17.4, '#e2e4e7', '#55585e') : fractalLabel(17.4, '#141517', '#f2f3f5')),
  body: aspectBody,
} satisfies Partial<Look>;
const ASPECT_X_FAN = { ...ASPECT_FAN, blades: ASPECT_X, hub: 23.4, cap: 22.6 } satisfies Partial<Look>;
const FIRST_M25 = {
  blades: M25_1, hub: 24.3, cap: 23, open: 56.5, back: 24, struts: { n: 4, w: 4.6, a: 131, bend: -68 },
  frame: ['#232427', '#e9ebee'],
  print: (w) => (g) => {
    thinRing(15, 0.35, w ? '#c3c7cd' : '#7d8085')(g);
    thinRing(1, 0.4, w ? '#c3c7cd' : '#7d8085')(g);
  },
  backLabel: (w) => both(dot(21.5, w ? '#dfe1e4' : '#0c0d0e'), thinRing(18.6, 1.4, w ? '#6a6d73' : '#e9ebee'), (g) => {
    g.fillStyle = w ? '#dfe1e4' : '#0c0d0e';
    g.fillRect(-21, -5, 42, 9);
    word('PHANTEKS', 32, -0.4, w ? '#4a4d53' : '#f2f3f5', '800')(g);
  }),
  body: firstM25Body,
} satisfies Partial<Look>;
/** MSI's dragon on the hub, black on dark grey or white on light grey. */
const msiHub = {
  frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3f4043', '#aeb0b3'],
  print: (w: boolean) => iconMark(DRAGON, 19, w ? '#f6f6f7' : '#0b0b0c'),
} satisfies Partial<Look>;

const M25_LIT: Look = {
  blades: M25, hub: 22, cap: 20.6, open: 56.5, back: 22, struts: { n: 4, w: 6, a: 45 }, well: 1,
  frame: ['#232427', '#e4e6ea'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0c0d0e', '#0c0d0e'],
  backLabel: (w) => both(thinRing(18.5, 1, w ? '#c3c7cd' : '#8b8e94'), word('PHANTEKS', 26, -3, w ? '#c3c7cd' : '#b9bcc1', '700')),
  body: (k) => m25Body(k, true),
};
const LX: Look = {
  blades: QX, hub: 20.5, cap: 17.3, open: 50.6, back: 19.8, struts: { n: 9, w: 2.4, a: 0, bend: -22 },
  frame: ['#202225', '#e2e4e8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3f4043', '#cfd2d6'],
  print: (w) => corsairDisc(w),
  backLabel: (w) => corsairDisc(w),
  body: (k) => loopFrame(k, [0], false),
};

const LOOKS: Record<MeasuredLookId, Look> = {
  // ----- fans that only come on an AIO's radiator -----
  fk120: {
    blades: FK120, hub: 21.5, cap: 18.6, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: BLADE, capCol: ['#161719', '#eceef0'],
    print: () => deepcool(17, '#1fb5b0'),
    body: deepcoolBody,
  },
  // The fans of DeepCool's LP, LQ and LT coolers (ARGB) and of the MYSTIQUE (plain), also sold alone.
  fd12: {
    blades: FD12, hub: 22, cap: 15.5, open: 57.2, back: 21, struts: { n: 4, w: 5, a: 30, bend: -25 },
    frame: DARK, blade: BLADE, capCol: ['#1c1d1f', '#eceef0'],
    print: (w) => deepcool(15.5, w ? '#c4c8cd' : '#c3c6ca'),
    body: deepcoolBody,
  },
  'fd12-argb': {
    blades: FD12, hub: 22, cap: 18.5, open: 57.2, back: 21, struts: { n: 4, w: 5, a: 30, bend: -25 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#161719', '#eceef0'],
    print: (w) => deepcool(15.5, w ? '#c4c8cd' : '#8d9095'),
    body: deepcoolBody,
  },
  'fl12-se': {
    blades: FL12, hub: 17.5, cap: 12, open: 51.6, back: 19, struts: { n: 4, w: 5, a: 30, bend: -40 },
    frame: DARK, blade: BLADE, capCol: ['#232427', '#eceef0'],
    print: (w) => deepcool(12, w ? '#c4c8cd' : '#f2f3f5'),
    body: fl12Body,
  },
  // The CH690 LCD's own, from DeepCool's pictures of the case at an angle.
  'ch690-lcd': {
    blades: { ...FL12, r: [18, 23, 29, 35, 41, 47, 53, 59] }, hub: 18, cap: 14, open: 60.5, back: 21, struts: { n: 4, w: 6, a: 30, bend: -40 },
    frame: DARK, blade: BLADE, capCol: ['#4a4c50', '#eceef0'],
    print: () => deepcool(13, '#f2f3f5'),
    body: ch690Body,
  },
  // The AG620 ARGB's fans.
  'fk120-argb': {
    blades: FK120, hub: 21, cap: 18, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1c1d1f', '#eceef0'],
    print: () => deepcool(17, '#1fd0ca'),
    body: deepcoolBody,
  },
  // The LE V2's: the same with a grey logo.
  'fk120-argb-grey': {
    blades: FK120, hub: 21, cap: 18, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1c1d1f', '#eceef0'],
    print: (w) => deepcool(15, w ? '#c9cdd2' : '#c3c6ca'),
    body: deepcoolBody,
  },
  fc120: {
    blades: FK120, hub: 22.6, cap: 21, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 50, bend: -40 },
    frame: DARK, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0b0c0d', '#eceef0'],
    print: (w) => (g) => {
      g.save();
      g.translate(-3, 0);
      word('DEEPCOOL', 21, 0, w ? '#2b2d31' : '#f2f3f5', '700')(g);
      g.translate(14.4, 0);
      deepcool(6, '#1fb5b0')(g);
      g.restore();
    },
    body: deepcoolBody,
  },
  f120p: {
    blades: F120P, hub: 17.5, cap: 16, open: 56.5, back: 18, struts: { n: 4, w: 6, a: 45, bend: 32 },
    frame: DARK, blade: BLADE, capCol: ['#33353a', '#e6e8ea'],
    body: (k) => nzxtBody(k, false),
  },
  // NZXT F120Q and F140Q (straight-on front) and F120 RGB (angled pictures lit; its blades are drawn as the F120Q's).
  f120q: {
    blades: F120Q, hub: 17.5, cap: 16, open: 56.5, back: 18, struts: { n: 4, w: 6, a: 45, bend: 32 },
    frame: DARK, blade: BLADE, capCol: ['#33353a', '#e6e8ea'],
    body: (k) => nzxtBody(k, false),
  },
  'f120-rgb': {
    blades: F120Q, hub: 18.5, cap: 16, open: 56.5, back: 18, struts: { n: 4, w: 6, a: 45, bend: 32 },
    frame: ['#1f2023', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#c4c6ca', '#d6d8dc'],
    body: (k) => nzxtBody(k, true),
  },
  'f240-core': NZXT_CORE,
  'f360-core': NZXT_CORE,
  'f240-rgb-core': NZXT_CORE,
  'f360-rgb-core': NZXT_CORE,
  // F360P and F420P (Kraken Core without lights): the same frame, plain black.
  f360p: {
    ...NZXT_CORE, blades: F120P, hub: 17, cap: 15.6, hubCol: undefined, milky: undefined, glowCap: undefined,
    frame: ['#232427', '#e4e6e9'], blade: ['#1f2022', '#eef0f2'], capCol: ['#242528', '#e4e6e9'],
    body: (k) => nzxtCoreBody(k, 'plain'),
  },
  // The older F360 RGB: no bright rim round the hub.
  'f360-rgb': { ...NZXT_CORE, hubCol: undefined, capCol: ['#a9acb1', '#b9bcc0'], body: (k) => nzxtCoreBody(k, 'window') },
  // Phanteks D30, its hub a turned metal disc in a clear rim.
  d30: {
    blades: D30, hub: 20.7, cap: 19, open: 51.8, back: 20, struts: { n: 4, w: 5, a: 58, bend: 0 },
    frame: ['#26272a', '#eceef0'], blade: ['#e4e6ea', '#eef0f2'], milky: 1, capCol: ['#4a4c50', '#b9bcc0'],
    print: (w) => both(...[17.5, 15.5, 13.5, 11.5, 9.5, 7.5, 5.5, 3.5, 1.5].map((r) => thinRing(r, 0.4, w ? '#8f9297' : '#26272a'))),
    backLabel: (w) => word('PHANTEKS', 28, 0, w ? '#9a9ea4' : '#0a0b0c', '700'),
    body: phanteksD30,
  },
  // Three fans in one frame, the frosted motor showing through the hub.
  's25-3': {
    blades: S25, hub: 21, cap: 17, open: 56.5, back: 20, struts: { n: 4, w: 4, a: 45 },
    frame: ['#2b2c2f', '#2b2c2f'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#b5b8bc', '#b5b8bc'],
    print: () => dot(1.4, '#77797e'),
    body: (k) => edgeBody(k, 'none'),
  },
  // NZXT F120X, F120U and F120 RGB Duo: straight-on pictures of the X and the Duo, angled ones of the U.
  f120x: {
    blades: F120X, hub: 22.5, cap: 21.4, open: 57.4, back: 20, struts: { n: 4, w: 4, a: 45, bend: 30 },
    frame: ['#26272a', '#e4e6e9'], blade: ['#1c1d1f', '#e9ebee'], capCol: ['#2b2c2f', '#dfe1e4'],
    print: (w) => both(dot(20.4, w ? '#eceef0' : '#0e0f10'), dot(9.4, '#c3c6ca'), dot(8.4, '#dcdee1'), dot(5, '#b08d43'), dot(3.8, '#e9e4d4'), dot(2.4, '#b08d43'), dot(1, '#f4f1e6')),
    body: nzxtX,
  },
  f120u: {
    blades: F120U, hub: 17, cap: 16.4, open: 51.6, back: 17, struts: { n: 4, w: 4.5, a: 45, bend: 55 },
    frame: ['#2b2c2f', '#eceef0'], blade: ['#dfe1e4', '#eef0f2'], milky: 1, capCol: ['#a9acb0', '#b9bcc0'],
    print: () => both(...[15, 13, 11, 9, 7, 5, 3].map((r) => thinRing(r, 0.35, '#8a8d92'))),
    body: (k) => nzxtRing(k, true),
  },
  'f120-duo': {
    blades: DUO, hub: 17.5, cap: 17, open: 51.4, back: 19, struts: { n: 4, w: 6, a: 45, bend: 25 },
    frame: ['#232427', '#eceef0'], blade: ['#28292c', '#eceef0'], capCol: ['#2b2c2f', '#eceef0'],
    print: (w) => word('NZXT', 22, 0, w ? '#c9ccd1' : '#0c0d0e', '800', 1),
    body: (k) => nzxtRing(k, false),
  },
  // Cooler Master's case fans, from angled pictures lit and unlit.
  'sickleflow-edge': { ...EDGE, body: (k) => coolerMasterBody(k, false) },
  'mobius-120p': {
    blades: MOBIUS, hub: 22, cap: 19, open: 56.5, back: 20, struts: { n: 5, w: 4, a: 18 }, ringed: 1,
    frame: ['#2f3032', '#dfe1e5'], blade: ['#dfe1e4', '#eef0f2'], milky: 1, capCol: ['#8f9195', '#cfd2d6'],
    // No name: the motor shows through the frosted hub.
    print: () => both(thinRing(17.4, 0.8, '#d5d7da'), thinRing(9, 0.5, '#7d8085'), dot(4.4, '#7b7e83'), dot(1.6, '#c9ccd0')),
    body: (k) => coolerMasterBody(k, true),
  },
  // The black fan of the Hyper 212 3DHP, from a straight-on picture.
  'mobius-120': {
    blades: MOBIUS_7, hub: 22.6, cap: 21, open: 57.2, back: 20, struts: { n: 4, w: 4, a: 45, bend: 30 }, ringed: 1,
    frame: ['#2f3032', '#dfe1e5'], blade: ['#1f2022', '#eceef0'], capCol: ['#2b2c2e', '#e4e6e9'],
    body: (k) => coolerMasterBody(k, true),
  },
  'm25-rgb': M25_LIT,
  // The same fan as Phanteks lists it for the Glacier One 360M25 LCD: 30 mm.
  'm25-rgb-30': M25_LIT,
  // Sold in black only.
  m25: {
    blades: M25, hub: 22, cap: 20.4, open: 56.5, back: 22, struts: { n: 4, w: 6, a: 45 },
    frame: ['#232427', '#232427'], blade: ['#1f2023', '#1f2023'], capCol: ['#2c2d30', '#2c2d30'],
    print: () => (g) => {
      thinRing(13.6, 0.4, '#17181a')(g);
      g.strokeStyle = '#0a0b0c';
      g.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.arc(0, 0, 17, (i * 60 + 24) * RAD, (i * 60 + 38) * RAD);
        g.stroke();
      }
    },
    backLabel: () => both(thinRing(18.5, 1, '#8b8e94'), word('PHANTEKS', 26, -3, '#b9bcc1', '700')),
    body: (k) => m25Body(k, false),
  },
  'light-wings': {
    ...LIGHT_WINGS,
    blades: LW,
    print: (w) => (w ? beQuiet(27, '#3a3c40') : beQuietOrange(27)),
  },
  'light-wings-7': LIGHT_WINGS,
  'light-wings-r': { ...LIGHT_WINGS, blades: LWR, hub: 22.8, cap: 19.3, open: 63, back: 24, struts: { n: 4, w: 7, a: 19, bend: -45 } },
  'light-wings-lx': {
    blades: LWLX, hub: 22, cap: 17.5, open: 56.5, back: 21, struts: { n: 4, w: 4, a: 45, bend: -35 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0f1012', '#eceef0'],
    print: (w) => beQuiet(22, w ? '#b9bdc3' : '#ffffff'),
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
  cycloblade7: {
    ...msiHub, blades: { n: 7, r: [20, 28, 36, 44, 50, 56], sweep: [0, 13, 25, 36, 44, 52], gap: [6, 9, 11, 13, 14, 15], point: 0.4 }, hub: 20.3, cap: 16.2, open: 57.2, back: 20, struts: { n: 4, w: 5, a: 78, bend: -10 },
    body: (k) => {
      plainBody(k, 4.4);
      k.put('dark', k.turned([[16.1, k.f - 0.45], [15.1, k.f - 0.45]]));
      const pad = k.corner([[4, 1.1], [21.6, 1.1], [23.4, 3], [17, 7.9], [11.6, 12.6], [7.9, 17], [3, 23.4], [1.1, 21.6], [1.1, 4]]);
      k.piece('dark', pad, k.f - 0.1, k.f + 0.05, 0);
      k.piece('pad', k.corner([[4.2, 1.5], [21.4, 1.5], [22.7, 3], [16.7, 7.6], [11.3, 12.3], [7.6, 16.7], [3, 22.7], [1.5, 21.4], [1.5, 4.2]]), k.f - 0.1, k.f + 0.35);
    },
  },
  cycloblade9: {
    ...msiHub, blades: { n: 9, r: [21, 30, 39, 48, 55.4], sweep: [0, 14, 27, 38, 47], gap: [3.5, 4, 4.5, 4.5, 4.5], point: 0.2 }, ringed: 1, hub: 22, cap: 19.4, open: 57.2, back: 21, struts: { n: 3, w: 7, a: 83 },
    body: (k) => bionixBody(k, false),
  },
  'rs120-black': {
    blades: RS120, hub: 21.5, cap: 20, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#d2d4d8'], blade: BLADE, capCol: ['#2a2c30', '#eceef0'],
    print: () => corsair(12, '#5a5d63'),
    body: (k) => LOOKS.rs120.body(k),
  },
  // The lit fans of the HydroShift LCD 360R, from angled pictures lit and unlit.
  'hydroshift-r': {
    blades: P28, hub: 21.5, cap: 20.5, open: 55.5, back: 21, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#2a2b2f', '#e4e6ea'], blade: ['#dfe2e6', '#eef0f3'], milky: 1, capCol: ['#0d0e10', '#0d0e10'],
    print: () => both(dot(11.4, '#aeb2b8'), dot(10.6, '#dfe2e6'), lianLi(9, '#3a3d42')),
    body: (k) => {
      const { h, f } = k;
      lianLiBody(k, 4);
      const c: P[] = [[3.2, 3.2], [14, 3.2], [20, 7.4], [14.6, 14.6], [7.4, 20], [3.2, 14]];
      k.piece('pad', k.corner(c), f - 0.2, f + 0.5);
      k.blind(8, 2.1, 0.65, 1.3);
      // A thin line of light down both long edges of the row, stepping in at the corners.
      for (const s of [1, -1]) k.light(ribbon([[-h + 0.4, s * (h - 4.6)], [-h + 4.2, s * (h - 1.1)], [h - 4.2, s * (h - 1.1)], [h - 0.4, s * (h - 4.6)]], 1.1, f + 0.35, k.seg.i * 0.3 + (s > 0 ? 0.55 : 0.1), 1 / 300));
    },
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
  // The P12 Max's frame with frosted blades, as on the Freezer 36 A-RGB.
  'p12-max-argb': {
    blades: P12_MAX, hub: 20.5, cap: 19.6, open: 55, back: 21, struts: { n: 4, w: 4.5, a: 45 },
    frame: ['#2b2d30', '#dcdee2'], blade: ['#e6e8eb', '#e9ebee'], milky: 1, capCol: ['#3a3c40', '#c3c7cc'],
    print: () => both(arctic(15.1, '#ffffff'), thinRing(16.35, 0.4, '#ffffff')),
    body: (k) => LOOKS['p12-max'].body(k),
  },
  // The P12 / P14 PWM PST A-RGB, also on the white Liquid Freezer III: black (grey on white) cap over a frosted hub.
  'p12-argb': {
    blades: P12_RGB, hub: 20.5, cap: 19.3, open: 56.4, back: 21, struts: { n: 4, w: 2.6, a: 55, bend: -80 }, ringed: 1,
    frame: ['#2b2d30', '#dcdee2'], blade: ['#e6e8eb', '#e9ebee'], milky: 1, capCol: ['#1b1c1f', '#c3c7cc'],
    print: () => both(arctic(15.4, '#ffffff'), thinRing(16.4, 0.5, '#ffffff')),
    body: (k) => LOOKS['p12-max'].body(k),
  },
  'p12-slim': {
    blades: P12_SLIM, hub: 17, cap: 16.6, open: 57, back: 19, struts: { n: 4, w: 4, a: 0, bend: -115 },
    frame: DARK, blade: BLADE, capCol: ['#1b1c1f', '#eceef0'],
    print: (w) => (g) => {
      g.save();
      g.scale(0.84, 0.84);
      both(arctic(16.5, ink(w)), notchedRing(ink(w), 7))(g);
      g.restore();
    },
    body: (k) => LOOKS.p14.body(k),
  },
  'p12-pro': {
    blades: P12_PRO, hub: 26, cap: 21, open: 55.5, back: 25, struts: { n: 4, w: 4.5, a: 41, off: 20 },
    frame: DARK, blade: ['#2f3135', '#eceef0'], capCol: ['#26272a', '#e4e6e9'],
    print: (w) => (w ? arctic(18, '#a4a8ae', '#c3c6cb') : arctic(18, '#6b6e74', '#08090a')),
    backLabel: () => arctic(17, '#3b3d42'),
    body: p12ProBody,
  },
  'p12-pro-argb': {
    blades: P12_PRO, hub: 26, cap: 21, open: 55.5, back: 25, struts: { n: 4, w: 4.5, a: 41, off: 20 },
    frame: DARK, blade: ['#e9ebee', '#e9ebee'], milky: 1, capCol: ['#1a1b1e', '#e9ebee'],
    print: (w) => (w ? arctic(18, '#a4a8ae', '#c3c6cb') : arctic(18, '#7a7d83', '#3a3c40')),
    backLabel: () => arctic(17, '#3b3d42'),
    body: p12ProBody,
  },
  'bionix-p': {
    blades: BIONIX, hub: 26, cap: 21, open: 56.4, back: 25, struts: { n: 4, w: 4.5, a: 41, off: 20 },
    frame: DARK, blade: ['#e9ebee', '#e9ebee'], milky: 1, capCol: ['#1a1b1e', '#e9ebee'],
    print: (w) => arctic(18, w ? '#a4a8ae' : '#050506'),
    backLabel: () => arctic(17, '#3b3d42'),
    body: (k) => bionixBody(k),
  },
  momentum: { ...MOMENTUM_FAN, body: (k) => momentumBody(k, false) },
  'momentum-rgb': { ...MOMENTUM_FAN, body: (k) => momentumBody(k, true) },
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
  // The fans of the Dark Rock Slim, Shadow Rock Slim 2 and Pure Rock Slim 3, from the coolers' pictures.
  'silent-wings-3': {
    blades: LW7, hub: 21, cap: 17, open: 56, back: 21, struts: { n: 4, w: 5, a: 45, bend: -40 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'], capCol: ['#34363a', '#eceef0'],
    print: () => beQuietOrange(27),
    body: (k) => plainBody(k, 6, 3.6),
  },
  'shadow-wings-2': {
    blades: { ...LW, r: [23.5, 28, 34, 39.5, 45, 51, 57, 62.5] }, hub: 23.5, cap: 19.5, open: 64.4, back: 23, struts: { n: 4, w: 5, a: 19, bend: -45 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'], capCol: ['#34363a', '#eceef0'],
    print: () => beQuietOrange(31),
    body: (k) => LOOKS['silent-wings-4'].body(k),
  },
  'pure-rock-slim-3': {
    blades: { ...LW, r: [18.5, 22, 26, 30, 34, 38, 42, 46] }, hub: 18.5, cap: 15.5, open: 47.6, back: 18, struts: { n: 4, w: 4, a: 45, bend: -35 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'], capCol: ['#17181a', '#eceef0'],
    print: (w) => beQuiet(23, w ? '#8d9197' : '#ffffff'),
    body: (k) => plainBody(k, 5, 3.6),
  },
  // Pure Wings 3 Reverse 120.
  'pure-wings-3-r': {
    blades: PW3R, hub: 20, cap: 16.5, open: 57, back: 18.5, struts: { n: 4, w: 4, a: 45, bend: 35 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#36393d', '#d6d8dc'], capCol: ['#17181a', '#eceef0'],
    print: (w) => beQuiet(23, w ? '#8d9197' : '#ffffff'),
    backLabel: () => label(17.5, '#121315', '#f2f3f5', [['be quiet!', 14, -9], ['PURE WINGS 3 REVERSE', 25, -4]]),
    body: (k) => LOOKS['pure-wings-3'].body(k),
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
  // UNI FAN TL and SL V2 are drawn from straight-on pictures; the SL-Infinity's front from one of a lit fan (its blades
  // blur into a disc there, so their sweep is judged from angled ones).
  tl: {
    blades: TL, hub: 20.9, cap: 19.8, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: -35 },
    frame: ['#232529', '#e4e6ea'], blade: ['#26282d', '#e9ebee'], capCol: ['#33353a', '#e4e6ea'],
    print: tlHub,
    body: (k) => {
      wirelessBody(k, 30.5);
      rails(k, 30.5, 3);
      tlSides(k);
    },
  },
  'tl-r': {
    blades: TL_R, hub: 20.9, cap: 19.8, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: -35 },
    frame: ['#232529', '#e4e6ea'], blade: ['#26282d', '#e9ebee'], capCol: ['#33353a', '#e4e6ea'],
    print: tlHub,
    body: (k) => LOOKS.tl.body(k),
  },
  'tl-lcd': {
    blades: TL, hub: 26, cap: 24.6, open: 56, back: 24, struts: { n: 4, w: 4.5, a: 60, bend: -35 },
    frame: ['#232529', '#e4e6ea'], blade: ['#26282d', '#e9ebee'],
    body: (k) => LOOKS.tl.body(k),
  },
  'sl-v2': {
    blades: P28, hub: 16.8, cap: 15.8, open: 52.8, back: 18, struts: { n: 4, w: 4.5, a: 30, bend: -35 },
    frame: ['#232529', '#e4e6ea'], blade: ['#26282d', '#e6e8ec'], capCol: ['#b9bcc1', '#c6c9ce'],
    print: () => spunDisc(15.7),
    body: (k) => {
      lianLiBody(k, 2);
      k.piece('pad', k.corner([[1.6, 1.6], [25.5, 1.6], [1.6, 25.5]]), k.f - 0.2, k.f + 0.35);
      k.blind(7.5, 2.3, 0.45, 1.25);
      rails(k, 28, 5);
      slSides(k);
    },
  },
  'sl-inf': {
    blades: { ...SL7, r: [18, 24, 30, 36, 42, 47, 51] }, hub: 17.4, cap: 14.8, open: 53.6, back: 19, struts: { n: 4, w: 4, a: 30, bend: 40 }, milky: 1, well: 1,
    frame: ['#232529', '#e4e6ea'], blade: ['#dfe2e6', '#eef0f3'],
    body: (k) => {
      lianLiBody(k, 2);
      k.piece('pad', k.corner([[1.6, 1.6], [24, 1.6], [1.6, 24]]), k.f - 0.2, k.f + 0.35);
      k.blind(6.8, 2.3, 0.45, 1.25);
      const kk = 1 / (k.size * 3);
      for (const s of [1, -1]) k.light(ribbon(edgePath(k.h, 28.6, 4.4).map(([x, y]) => [x, y * s] as P), 1.3, k.f + 0.12, k.phase, kk));
      tlSides(k);
      hubWell(k, 14.9, 6);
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
  'cl-wireless': {
    blades: CL, hub: 21.5, cap: 19.5, open: 54.5, back: 20, struts: { n: 4, w: 4.5, a: 30, bend: -30 },
    frame: ['#1d1f23', '#dcdee3'], blade: ['#e6e8ec', '#eceef2'], milky: 1, capCol: ['#3a3d42', '#c9ccd1'],
    print: (white) => lianLiDisc(11.4, white ? '#f4f5f7' : '#8d9198'),
    body: clBody,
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
    body: (k) => corsairFrame(k),
  },
  // Corsair iCUE LINK RX120 and RX140 RGB (Corsair's angled renders): the RS's blades and frame, lit from the hub.
  rx120: {
    blades: RS120, hub: 23.5, cap: 19.5, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#e2e4e8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3f4043', '#cfd2d6'],
    print: (w) => corsairDisc(w),
    body: (k) => corsairFrame(k, { r: 6, window: true }),
  },
  // The same fans, second version, three in one frame (RX360 II).
  'rx360-ii': {
    blades: RS120, hub: 23.5, cap: 19.5, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#e2e4e8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3f4043', '#cfd2d6'],
    print: (w) => corsairDisc(w),
    body: (k) => corsairFrame(k, { r: 1, window: true }),
  },
  // The fans on Cooler Master's MasterLiquid Atmos II and Core Nex, from the coolers' own angled pictures.
  'sickleflow-edge-2': EDGE,
  'sickleflow-edge-3': EDGE,
  'core-nex-fan': { ...EDGE, print: (w) => coolerMaster(18, w ? '#8f949b' : '#b9bbbd'), body: sickleBody },
  'asus-prime-2': PRIME_FAN,
  'asus-prime-3': PRIME_FAN,
  'asus-tuf-2': TUF_FAN,
  'asus-tuf-3': TUF_FAN,
  // Alphacool Apex Stealth Metal, on ASUS's ProArt LC 360: two metal plates with a gap between them, bare hub.
  'apex-metal': {
    blades: R9, hub: 22, cap: 21, open: 53, back: 20.5, struts: { n: 4, w: 3.2, a: 40 },
    frame: ['#1b1c1e', '#1b1c1e'], blade: ['#1f2022', '#1f2022'], capCol: ['#26272a', '#26272a'],
    body: (k) => {
      const { h, f, b } = k;
      k.duct(0.9, 0.9);
      for (const [z0, z1] of [[f - 3.2, f], [b, b + 3.2]] as const) k.flange(roundedSquare(h - 0.2, 6), z0, z1, [7.5, 2.4], { bevel: 0.2 });
      k.posts(7.5, 4);
      k.screws(7.5, 2.2, 4, 'metal', 0.2);
    },
  },
  'rog-ryujin': { ...ASUS_LIT, hub: 20.5, cap: 18.2, capCol: ['#0f1012', '#f0f1f3'], print: rogBars, body: (k) => ryujinBody(k, false) },
  'rog-ryujin-x': { ...ASUS_LIT, back: 25, hub: 20.5, cap: 18.2, capCol: ['#0f1012', '#f0f1f3'], print: (w) => iconMark(ROG, 29, w ? '#777b82' : '#e3e5e8'), body: (k) => ryujinBody(k, true) },
  'rog-strix-af12s': { ...ASUS_LIT, hub: 18.5, cap: 17.4, capCol: ['#0c0d0f', '#e9ebed'], print: rogHub, body: strixBody },
  // Corsair iCUE LINK QX (straight-on front, back and side pictures) and LX (angled pictures).
  qx120: {
    blades: QX, hub: 20, cap: 16.5, open: 50.6, back: 19.8, struts: { n: 4, w: 9.6, a: 45 },
    frame: ['#202225', '#e2e4e8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0c0c0e', '#0c0c0e'],
    print: () => corsair(15, '#e9eaec'),
    backLabel: () => both(rainbowRing(17.4, 2.6), dot(16, '#0c0c0e'), corsair(15, '#ffe14d')),
    body: (k) => loopFrame(k, [4, -4], true),
  },
  lx120: LX,
  lx360: LX,
  'rs120-max': {
    blades: RS120_MAX, hub: 22.5, cap: 19.6, open: 57.2, back: 22, struts: { n: 9, w: 2.4, a: 10, bend: -38 },
    // Sold in black only.
    frame: ['#2a2c2e', '#2a2c2e'], blade: ['#313336', '#313336'], capCol: ['#26272a', '#26272a'],
    print: () => corsair(11, '#0c0d0e'),
    backLabel: () => corsair(14, '#0c0d0e'),
    body: (k) => LOOKS['rs140-max'].body(k),
  },
  // Corsair iCUE LINK RX MAX: the RX in 30 mm; the plain one has black blades and closed sides.
  'rx-max': {
    blades: RS120, hub: 23.5, cap: 19.5, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#e2e4e8'], blade: BLADE, capCol: ['#3f4043', '#cfd2d6'],
    print: (w) => corsairDisc(w),
    body: (k) => corsairFrame(k, { r: 6 }),
  },
  'rx-max-rgb': {
    blades: RS120, hub: 23.5, cap: 19.5, open: 56.5, back: 21, struts: { n: 9, w: 2.6, a: 0, bend: -24 },
    frame: ['#232529', '#e2e4e8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#3f4043', '#cfd2d6'],
    print: (w) => corsairDisc(w),
    body: (k) => corsairFrame(k, { r: 6, window: true }),
  },
  // Corsair's reverse-blade fans stand on four straight struts, like a pinwheel.
  'lx120-r': { ...LX, struts: { n: 4, w: 5, a: 14, off: 15 } },
  'rs120-r': {
    blades: RS120_R, hub: 23, cap: 18.6, open: 56.5, back: 21, struts: { n: 4, w: 5, a: 14, off: 15 },
    frame: ['#232529', '#d2d4d8'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1a1b1e', '#eceef0'],
    print: (w) => corsair(12, w ? '#4a4d53' : '#4b4e54'),
    backLabel: (w) => corsair(15, w ? '#c4c8cd' : '#3b3d42'),
    body: (k) => corsairFrame(k),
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
  // The first TL-C12C: the same fan in grey-green with slate corners, still sold on the Assassin King and Burst Assassin.
  'tl-c12c-v1': {
    blades: C12C, hub: 21, cap: 20.2, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#8a8c84', '#8a8c84'], blade: ['#44474d', '#44474d'], capCol: ['#3c3e43', '#3c3e43'],
    print: () => both(dot(15, '#2a2b2e'), thinRing(15.5, 0.7, '#a9acb2'), thermalright(1, '#f2f3f5')),
    body: c12cBody,
  },
  'tl-9015': TL9015,
  'tl-9015-grey': {
    ...TL9015, frame: ['#7a7c7d', '#7a7c7d'], blade: ['#4b5259', '#4b5259'], capCol: ['#4b5259', '#4b5259'],
    print: () => badge9015('#3b3f45', '#f2f3f5'),
  },
  'tl-9015-red': {
    ...TL9015, frame: ['#7c1f2d', '#7c1f2d'], blade: ['#e2712c', '#e2712c'], capCol: ['#e2712c', '#e2712c'],
    print: () => badge9015('#7c2a33', '#f2f3f5'),
  },
  'tl-c12015': TLC12015,
  'tl-c12015-grey': { ...TLC12015, frame: ['#84867e', '#84867e'], blade: ['#3b3e43', '#3b3e43'], capCol: ['#3b3e43', '#3b3e43'] },
  'tl-c12015-s': {
    ...TLC12015, frame: ['#28292b', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#e9ebee', '#eef0f2'],
    print: () => both(dot(17, '#141517'), thermalright(1, '#f2f3f5')),
  },
  // An eight-sided frame whose corner blocks clip on over the ring.
  'tl-d12': {
    blades: D12, hub: 20.8, cap: 19.6, open: 57, back: 20, struts: { n: 4, w: 4.2, a: 60, bend: 60 },
    frame: ['#262729', '#e8eaed'], blade: ['#2b2c2f', '#eef0f2'], capCol: ['#2a2b2e', '#eef0f2'],
    print: (w) => both(w ? dot(0, '#fff') : dot(15.2, '#1b1c1e'), thinRing(15.4, 0.6, w ? '#9ea2a8' : '#a9acb2'), thermalright(0.96, w ? '#8f949b' : '#f2f3f5')),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 5;
      k.duct(1.6, 2);
      k.flange(octagon(h - 1, 14), f - fl, f - 0.4, [12, 2.3]);
      k.flange(octagon(h - 1, 14), b + 0.4, b + fl, [12, 2.3]);
      k.posts(12, 4);
      const pad = k.corner([[14, 0.1], [29, 0.1], [27, 3.6], [16.5, 10.4], [10.4, 16.5], [3.6, 27], [0.1, 29], [0.1, 14]]);
      k.piece('pad', pad, f - fl - 1, f, 0.3);
      k.piece('pad', pad, b, b + fl + 1, 0.3);
      k.screws(12, 2.3, 3.4, 'dark', 0.2);
    },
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
  'tl-c12c-x28-s': {
    blades: C12C, hub: 21, cap: 20.2, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2b2b2e', '#e9ebee'], blade: ['#eceef0', '#eef0f2'], milky: 1, capCol: ['#eceef0', '#eef0f2'],
    print: () => both(dot(15.5, '#141517'), thermalright(0.92, '#f2f3f5')),
    body: c12cBody,
  },
  'tl-k12': {
    blades: K12, hub: 22, cap: 20, open: 56, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2b2c30', '#e6e8eb'], blade: ['#303136', '#e9ebee'], capCol: ['#26272b', '#e3e5e8'],
    print: slots,
    body: (k) => {
      closedBody(k, true);
      cornerArcs(k);
    },
  },
  // The front is lit along the top and bottom, the line breaking into five dashes across each corner; the two lit sides
  // are tunnels of mirrored lines. Measured from Thermalright's straight-on picture.
  'tl-m12q': {
    blades: M12Q, hub: 20.6, cap: 16.4, open: 54.6, back: 21, struts: { n: 4, w: 5, a: 45 },
    frame: ['#26272a', '#e6e8eb'], blade: ['#2c2e32', '#e9ebee'], capCol: ['#2b2c30', '#dfe1e4'],
    print: (w) => swirl(w ? '#8f949b' : '#c9ccd1'),
    body: (k) => {
      const { h, f, b, phase } = k;
      const kk = 1 / 260;
      k.duct(1.6, 2);
      k.put('frame', block(withHole(roundedSquare(h - 0.9, 1.5), k.open + 1.4), b, f, 48, 0.4));
      k.piece('pad', k.corner([[2, 2], [24, 2], [2, 24]]), f - 4, f + 0.15);
      k.blind(7.5, 2.4, 0.26);
      for (const s of [1, -1] as const) {
        k.light(ribbon([[-30.6, s * 57.4], [30.6, s * 57.4]], 1.1, f + 0.14, phase + s * 0.1, kk));
        for (const x of [1, -1])
          for (let i = 0; i < 5; i++) {
            const at = (t: number): P => [x * (30.6 + t * 0.713), s * (57.4 - t * 0.701)];
            k.light(ribbon([at(i * 7.6), at(i * 7.6 + 5.7)], 2.3 - i * 0.35, f + 0.14, phase + s * 0.1 + (x > 0 ? 61 : 0) * kk + x * i * 7.6 * kk, kk));
          }
        // The lit side: a bright outline, then fainter copies of it further in.
        const mid = (f + b) / 2;
        const half = (f - b) / 2;
        k.put('dark', new THREE.BoxGeometry(h * 2 - 6, 0.5, half * 2 - 3).translate(0, s * (h - 0.75), mid));
        [[1, 1.1, 1], [4, 0.7, 0.5], [6.5, 0.5, 0.25]].forEach(([inset, w, dim]) => {
          for (const e of [1, -1]) k.light(sideLine(s, h - 0.3, -h + 1 + inset!, h - 1 - inset!, mid + e * (half - inset!), w!, phase + s * 0.1, kk), dim);
        });
      }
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
  // The Phantom Spirit 140's and Frost Tower 140's fan: the R9's blades and hub in a 25 mm frame with open, slotted sides.
  'tl-n12-r9': {
    blades: R9, hub: 21.5, cap: 20.3, open: 56.5, back: 20, struts: { n: 4, w: 5, a: 60, bend: 55 },
    frame: ['#2a2b2e', '#e6e8eb'], blade: ['#34363a', '#e9ebee'], capCol: ['#5a5d64', '#c9ccd1'],
    body: c12cBody,
  },
  // The Royal Knight 120's 15 mm front fan (TL-H12015).
  'tl-h12-15': {
    blades: H15, hub: 21.5, cap: 18.6, open: 57, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2a2b2e', '#e6e8eb'], blade: ['#303236', '#e9ebee'], capCol: ['#1d1e21', '#d6d8dc'],
    print: () => cube,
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
  // An open frame, its flanges webbed at the corners.
  // The ARGB fan of the Hyper 620S, Hyper 212 Spectrum V3 and L Core coolers.
  'sickleflow-argb': {
    ...EDGE,
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 2);
      for (const [z0, z1] of [[f - 4.6, f], [b, b + 4.6]] as const) k.flange(octagon(h - 0.4, 6), z0, z1, [7.5, 2.4]);
      k.posts(7.5, 5);
      k.piece('pad', k.corner([[2.6, 7], [7, 2.6], [30, 2.6], [17, 9], [9, 17], [2.6, 30]]), f - 0.2, f + 0.3);
      k.blind(7.5, 2.4, 0.4);
      k.screws(7.5, 2.4, 4.4, 'pad', 0.6);
      sideWedges(k, 4.8, 14, 46, 1);
    },
  },
  // The Hyper 212 Black Edition's: five wide blades and a plain cap, straight-on.
  'silencio-120': {
    blades: SILENCIO, hub: 22.3, cap: 20.6, open: 57.5, back: 20, struts: { n: 4, w: 4, a: 45, bend: 20 },
    frame: ['#232427', '#232427'], blade: ['#1c1d1f', '#1c1d1f'], capCol: ['#232427', '#232427'],
    body: (k) => plainBody(k, 4),
  },
  // The Mobius with a navy ring, blades and corners (MasterAir MA824 Stealth).
  'mobius-navy': {
    blades: MOBIUS_7, hub: 22.6, cap: 21, open: 57.2, back: 20, struts: { n: 4, w: 4, a: 45, bend: 30 }, ringed: 1,
    frame: ['#1d1e20', '#1d1e20'], blade: ['#1f2c40', '#1f2c40'], capCol: ['#24334a', '#24334a'],
    body: (k) => coolerMasterBody(k, true),
  },
  'cm-92': {
    blades: CM92, hub: 15, cap: 13.4, open: 43, back: 17, struts: { n: 4, w: 3.6, a: 45, bend: 0 },
    frame: ['#2a2b2e', '#2a2b2e'], blade: ['#2f3034', '#2f3034'], capCol: ['#36373b', '#36373b'],
    print: () => hexagon(14, '#8e9197'),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 2);
      const web = { cut: [[[h - 13, h - 2], [h - 23, h - 2], [h - 14.5, h - 8.5]], [[h - 2, h - 13], [h - 8.5, h - 14.5], [h - 2, h - 23]]] as P[][] };
      k.flange(roundedSquare(h - 0.4, 3), f - 4, f, [5, 2.1], web);
      k.flange(roundedSquare(h - 0.4, 3), b, b + 4, [5, 2.1], web);
      k.posts(6, 3.4);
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
    frame: ['#232427', '#e6e8eb'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#17181a', '#eceef0'],
    print: (w) => hexagon(17, w ? '#9b9fa5' : '#85888f'),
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
  'tl-uc36': UC_FAN,
  'tl-uc24': UC_FAN,
  'tl-ub36': UB_FAN,
  'tl-ub24': UB_FAN,
  // Fans that only come with Thermalright's and Lian Li's AIOs, from the makers' pictures of the whole cooler.
  // TL-P12 (Frozen Warframe) and its lit version (Frozen Warframe Pro).
  'tl-p12': P12_FAN,
  'tl-p12-s': { ...P12_FAN, milky: 1, blade: ['#eceef0', '#eef0f2'], capCol: ['#101113', '#d6d8dc'] },
  // Grand Vision: a dark plate with a brass centre inside the lit hub.
  'tl-h12': {
    blades: H12, hub: 20.6, cap: 18.6, open: 57, back: 21, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#1f2022', '#e6e8eb'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#f1f3f5', '#f1f3f5'],
    print: () => both(dot(15.3, '#17181a'), thinRing(12.4, 0.5, '#3a3c40'), hexagon(17, '#55585e'), thinRing(6.4, 0.5, '#0c0d0e'), dot(3.6, '#b8935a'), dot(1.4, '#d9dbde')),
    body: (k) => closedBody(k, false),
  },
  // Hyper Vision: the TL-K12's lit corners with a wide grooved hub.
  'tr-arc': {
    blades: { ...K12, r: [25, 32, 40, 48, 55.5] }, hub: 25, cap: 24, open: 56, back: 24, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#2b2c2e', '#e6e8eb'], blade: ['#1c1d1f', '#e9ebee'], capCol: ['#34363a', '#d9dbdf'],
    print: (w) => both(...[21.5, 19, 16.5, 13].map((r) => thinRing(r, 0.4, w ? '#b3b7bd' : '#232427')), thinRing(8, 1, w ? '#9ea2a8' : '#151618'), dot(4.3, '#b8935a'), dot(1.5, '#d9dbde')),
    body: (k) => {
      closedBody(k, true);
      cornerArcs(k);
    },
  },
  // Galahad II: a black hub with a spun metal disc in a bright ring.
  'galahad-rgb': {
    blades: { ...K12, r: [20.6, 29, 38, 47, 56] }, hub: 22, cap: 20.6, open: 57, back: 21, struts: { n: 4, w: 4.5, a: 45, bend: 30 },
    frame: ['#1d1e20', '#e6e8eb'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#141517', '#141517'],
    print: () => both(dot(12.2, '#8f9297'), ...[10.4, 8.6, 6.8, 5].map((r) => thinRing(r, 0.5, '#75787d')), dot(3, '#6b6e73'), dot(0.8, '#2a2b2e'), thinRing(12.4, 0.8, '#e6e8eb')),
    body: (k) => closedBody(k, false),
  },
  // Thermaltake: straight-on pictures of the TOUGHFAN EX and SWAFAN EX, angled ones of the one-piece fans.
  'toughfan-ex': {
    blades: TOUGH, hub: 25.5, cap: 22.4, open: 54.8, back: 22, struts: { n: 6, w: 3.6, a: 50, bend: -17 },
    frame: ['#1c1d1f', '#e6e8eb'], blade: ['#2c2d2f', '#eceef0'], capCol: ['#2a2b2d', '#eef0f2'],
    print: (w) => thermaltake(23.7, w ? '#2a2b2e' : '#f2f3f5'),
    body: toughBody,
  },
  // TOUGHFAN: a black cap with a bare steel disc and brass bearing in the middle, and Thermaltake's sign on both sides.
  toughfan: {
    blades: TOUGH12, hub: 24.6, cap: 22.8, open: 54.4, back: 24, struts: { n: 7, w: 3.2, a: 112, bend: -17 }, disc: [10.2, 4.2],
    frame: ['#1c1d1f', '#eceef0'], blade: ['#4a4c50', '#a9acb1'], hubCol: ['#4a4c50', '#a9acb1'], capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => toughMarks(),
    backLabel: () => label(23, '#0c0d0e', '#e9ebee', [['TT-1225', 20, -8], ['Hong Sheng   Made in China', 27, 7]]),
    body: toughPlain,
  },
  'toughfan-pro': {
    blades: TOUGH_PRO, hub: 24.6, cap: 22.6, open: 54.4, back: 23, struts: { n: 4, w: 6, a: 117, bend: -50 }, disc: [10.2, 4.2],
    frame: ['#26272a', '#eceef0'], blade: ['#35373b', '#eceef0'], capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => toughMarks(),
    backLabel: () => label(22, '#0c0d0e', '#e9ebee', [['TT-1225', 20, -8], ['Hong Sheng   Made in China', 27, 7]]),
    body: toughPlain,
  },
  'toughfan-ex-pro': {
    blades: TOUGH_PRO, hub: 24.6, cap: 22.6, open: 54.4, back: 23, struts: { n: 4, w: 6, a: 117, bend: -50 }, disc: [8.6, 3.8],
    frame: ['#26272a', '#eceef0'], blade: ['#3d3f44', '#eceef0'], capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => both(toughMarks(), roundWords('TOUGHFAN EX Pro', 18.6, 2.2, 128, 76, '#d6d8dc'), roundWords('Standard Fan Blade', 18.6, 2.2, 232, 76, '#d6d8dc', true)),
    body: toughPlain,
  },
  'toughfan-rgb': {
    blades: TOUGH12, hub: 25.4, cap: 22.8, open: 55.6, back: 24.6, struts: { n: 6, w: 4, a: 115, bend: -20 }, disc: [10.2, 4.2],
    frame: ['#141517', '#141517'], blade: ['#4a4c50', '#4a4c50'], hubCol: ['#26272a', '#26272a'], capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => toughMarks(),
    body: toughRgbBody,
  },
  pf120: {
    blades: PF12, hub: 23.4, cap: 21.3, open: 56.8, back: 21, struts: { n: 4, w: 4.6, a: 60, bend: 0 }, disc: [0, 5.2],
    frame: ['#1b1c1e', '#eceef0'], blade: ['#35383d', '#f0f1f3'], capCol: ['#17181a', '#eceef0'],
    body: pfBody,
  },
  'bq-tf': {
    blades: { ...LW, n: 7, r: [23.5, 28, 34, 39.5, 45, 51, 57, 64.5] , gap: [15, 17, 18, 20, 21, 22, 22, 24] }, hub: 23.5, cap: 21, open: 66, back: 23, struts: { n: 4, w: 5, a: 19, bend: -45 },
    frame: ['#26282b', '#cfd2d5'], blade: ['#303236', '#d6d8dc'], capCol: ['#34363a', '#eceef0'],
    print: () => beQuietOrange(33),
    body: tfCoolerBody,
  },
  'antec-symphony': {
    blades: SYMPHONY, hub: 21.4, cap: 15.8, open: 55.6, back: 21, struts: { n: 4, w: 5, a: 60, bend: 25 },
    frame: ['#17181a', '#eceef0'], blade: ['#dcdde1', '#f0f1f3'], milky: 1, capCol: ['#0b0c0d', '#0b0c0d'],
    print: () => antec(23.5),
    body: symphonyBody,
  },
  'antec-skeleton': {
    blades: { ...SYMPHONY, r: [20.7, 26, 30, 35, 40, 45, 50, 55.6] }, hub: 20.7, cap: 16, open: 56.8, back: 20, struts: { n: 4, w: 5, a: 58, bend: 12 }, ringed: 1,
    frame: ['#141517', '#eceef0'], blade: ['#dcdde1', '#f0f1f3'], milky: 1, capCol: ['#2b2d30', '#d3d5d9'],
    print: (w) => word('Antec', 18, 0, w ? '#4a4c50' : '#f1f2f4', 'italic 700', 0.95),
    body: skeletonBody,
  },
  'antec-matrix': {
    blades: { ...SYMPHONY, r: [19.4, 26, 30, 35, 40, 45, 50, 55.6] }, hub: 19.4, cap: 18.2, open: 56.8, back: 20, struts: { n: 4, w: 5, a: 58, bend: 12 }, ringed: 1,
    frame: ['#1b1c1e', '#eceef0'], blade: ['#dcdde1', '#f0f1f3'], milky: 1, capCol: ['#3a3c40', '#c9ccd1'],
    body: matrixBody,
  },
  // Sold with white frames and black blades only.
  'hyte-fp12': {
    blades: FP12, hub: 21.7, cap: 20.6, open: 57.2, back: 21, struts: { n: 4, w: 5, a: 45, bend: 20 },
    frame: ['#e2e4e7', '#e2e4e7'], blade: ['#1b1c1e', '#1b1c1e'], capCol: ['#202124', '#202124'],
    // The H sunk into the hub, its bar cut free of the uprights.
    print: () => (g) => {
      g.fillStyle = '#0b0c0d';
      for (const x of [-9.6, 5.8]) (g.beginPath(), g.roundRect(x, -9, 3.8, 18, 1.8), g.fill());
      g.beginPath();
      g.roundRect(-3.8, -1.9, 7.6, 3.8, 1.8);
      g.fill();
    },
    body: hyteBody,
  },
  icemyst: {
    blades: ICE, hub: 18.6, cap: 15.4, open: 56.4, back: 19.5, struts: { n: 4, w: 5, a: 45, bend: -20 },
    frame: ['#1a1b1d', '#1a1b1d'], blade: ['#e4e7ec', '#e4e7ec'], milky: 1, capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => both(thinRing(14, 0.5, '#e9ebee'), snowflake(20, '#e9ebee')),
    body: iceBody,
  },
  'bq-lp': {
    blades: { ...LW, r: [15.5, 19, 23, 27, 31, 35, 39, 42.6] }, hub: 15.8, cap: 14.2, open: 43.6, back: 16, struts: { n: 4, w: 4, a: 45, bend: -35 },
    frame: ['#1f2023', '#cfd2d5'], blade: ['#303236', '#d6d8dc'], capCol: ['#141517', '#eceef0'],
    print: () => beQuietOrange(22),
    body: lpFanBody,
  },
  'p14-slim': {
    blades: P14_SLIM, hub: 19.4, cap: 18.6, open: 65.2, back: 20.5, struts: { n: 4, w: 4.4, a: 56, bend: -14 },
    frame: DARK, blade: BLADE, capCol: ['#1b1c1f', '#eceef0'],
    print: (w) => (g) => {
      g.save();
      g.scale(0.95, 0.95);
      both(arctic(16.5, ink(w)), notchedRing(ink(w), 7))(g);
      g.restore();
    },
    body: p14SlimBody,
  },
  'swafan-ex': {
    blades: SWAFAN, hub: 19.6, cap: 17.4, open: 51.8, back: 19, struts: { n: 7, w: 5, a: 45, bend: 10 },
    frame: ['#3a3b3e', '#e6e8eb'], blade: ['#e9ebee', '#eef0f2'], hubCol: ['#e4e6e9', '#eef0f2'], milky: 1, capCol: ['#f4f5f7', '#f4f5f7'],
    print: () => both(thinRing(16.2, 0.5, '#2a2b2e'), thermaltake(19.7, '#1d1e20')),
    body: swafanBody,
  },
  'tt-uni': {
    blades: { ...SWAFAN, r: [19, 25, 31, 37, 43, 49, 56.5] }, hub: 20.6, cap: 17, open: 57.8, back: 20, struts: { n: 4, w: 4.5, a: 45, bend: 30 },
    frame: ['#2b2c2f', '#e6e8eb'], blade: ['#e9ebee', '#eef0f2'], hubCol: ['#f1f3f5', '#f1f3f5'], milky: 1, capCol: ['#eceef0', '#f4f5f7'],
    print: () => thermaltake(20, '#1d1e20'),
    body: ttUniBody,
  },
  // TRYX: straight-on pictures of the ROTA fans, angled ones of the FOBR.
  'rota-sl': {
    blades: ROTA, hub: 20.4, cap: 17.8, open: 57.2, back: 20, struts: { n: 4, w: 4, a: 60, bend: -78 },
    frame: ['#2a2b2d', '#e4e6e9'], blade: ['#dfe2e5', '#eceef0'], hubCol: ['#c9ccd0', '#dfe1e4'], milky: 1, capCol: ['#e3e5e8', '#e9ebee'],
    print: () => tryxMotto(15.3, '#8b8f95'),
    body: (k) => rotaBody(k, false),
  },
  'rota-pro': {
    blades: ROTA_PRO, hub: 20.6, cap: 18.4, open: 57.2, back: 20, struts: { n: 4, w: 4, a: 60, bend: -78 },
    frame: ['#1d1e20', '#e4e6e9'], blade: ['#4c4f54', '#9b9fa5'], hubCol: ['#2b2c2f', '#dfe1e4'], capCol: ['#2b2c2f', '#dfe1e4'],
    print: () => both(dot(16.7, '#f4f3f1'), tryxMotto(15.2, '#8f9296')),
    body: (k) => rotaBody(k, true),
  },
  fobr: {
    blades: { ...ROTA_PRO, r: [20.4, 25, 30, 35, 40, 45, 50, 54], gap: [12, 13, 14, 14, 14, 14, 15, 18] }, hub: 20.4, cap: 19.4, open: 55, back: 20, struts: { n: 4, w: 4, a: 60, bend: -78 },
    frame: ['#2b2c2e', '#e6e8eb'], blade: ['#2a2b2d', '#e9ebee'], hubCol: ['#1b1c1e', '#e3e5e8'], capCol: ['#3a3c40', '#dcdee2'],
    print: (w) => both(dot(11, w ? '#cfd2d6' : '#55585d'), tryxMotto(13.8, w ? '#8b8f95' : '#c9ccd1')),
    body: fobrBody,
  },
  // ID-COOLING AF-125-K (FROZN coolers), measured from their straight-on picture.
  'id-af125': {
    blades: ID12, hub: 20.8, cap: 17.6, open: 57, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#26272a'], blade: ['#2d2e32', '#2d2e32'], capCol: ['#2f3034', '#2f3034'],
    print: () => idCooling(17, '#b9bcc2'),
    body: idBody,
  },
  // The FX liquid coolers' fan, and its lit twin with a plain dark hub.
  // Thick rubber corners, slotted sides and a chrome ring round the hub.
  'ak-g2': {
    blades: G2, hub: 20, cap: 18.2, open: 57.6, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#34363a', '#e4e6e9'], blade: ['#2c2d30', '#e9ebee'], capCol: ['#1b1c1e', '#eef0f2'], hubCol: ['#85888e', '#c9ccd1'],
    print: (w) => deepcool(13, w ? '#aeb2b8' : '#d9dbdf'),
    body: (k) => {
      const { h, f, b } = k;
      const fl = 4;
      k.duct(1.4, 1.8);
      for (const [lo, hi] of [[f - fl, f - 1], [b + 1, b + fl]] as const) k.put('frame', block(withHole(roundedSquare(h - 0.8, 3), k.open + 1.2), lo, hi, 48, 0.4));
      // Slim ribs either side of each corner on the faces.
      for (const [lo, hi] of [[f - 1.2, f - 0.4], [b + 0.4, b + 1.2]] as const) {
        k.piece('frame', k.corner([[17, 1.4], [40, 1.4], [38, 2.4], [18, 2.4]]), lo, hi, 0.1);
        k.piece('frame', k.corner([[1.4, 40], [1.4, 17], [2.4, 18], [2.4, 38]]), lo, hi, 0.1);
      }
      const pad = k.corner([[3, 0.1], [15.5, 0.1], [15.5, 13.6], [13.6, 15.5], [0.1, 15.5], [0.1, 3], [1.2, 1.2]]);
      k.piece('pad', pad, b, f, 0.5);
      k.blind(7.2, 2, 0.08);
      k.screws(7.2, 2, 4, 'dark', 0.2);
      // The sides: two long bars and a plain middle over the duct.
      const side = (g: THREE.BufferGeometry, i: number) => g.rotateX(-Math.PI / 2).translate(0, h - 2.2, 0).rotateZ((i * Math.PI) / 2);
      for (let i = 0; i < 4; i++) {
        for (const z of [-4.2, 4.2]) k.put('frame', side(plate([[-(h - 15), z - 0.7], [h - 15, z - 0.7], [h - 15, z + 0.7], [-(h - 15), z + 0.7]], 0, 1.6, 0.2), i));
        k.put('frame', side(plate([[-6, b + 3], [6, b + 3], [6, f - 3], [-6, f - 3]], 0, 1.6, 0.2), i));
      }
    },
  },
  ag300: {
    blades: AG92, hub: 15.6, cap: 14.2, open: 43.6, back: 17, struts: { n: 4, w: 3.6, a: 60, bend: -40 },
    frame: DARK, blade: BLADE, capCol: ['#161719', '#eceef0'],
    print: () => deepcool(14, '#1fb5b0'),
    body: deepcoolBody,
  },
  'id-tf12': {
    blades: TF12, hub: 20, cap: 17.8, open: 57, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#e4e6e9'], blade: ['#2b2c30', '#eceef0'], capCol: ['#222326', '#e9ebee'],
    print: (w) => both(thinRing(17.4, 0.7, w ? '#c9ccd1' : '#5b5e64'), idCooling(18, w ? '#a9adb4' : '#b9bcc2')),
    body: tfBody,
  },
  'id-tf12-argb': {
    blades: TF12, hub: 18.4, cap: 17.8, open: 57, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#08090a', '#eef0f2'],
    print: (w) => both(thinRing(8.6, 1.6, w ? '#cdd0d5' : '#4a4c50'), dot(5.6, w ? '#d9dbdf' : '#5a5c61'), dot(3, w ? '#eef0f2' : '#17181a')),
    body: tfBody,
  },
  // A lit ring round the opening, and two lit lines along each side.
  'id-af127': {
    blades: AF127, hub: 20.8, cap: 17.6, open: 55.6, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#e4e6e9'], blade: ['#3a3c41', '#e9ebee'], capCol: ['#3a3c41', '#e9ebee'],
    print: (w) => idCooling(17, w ? '#c3c6cb' : '#8b8e95'),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.4, 1.6);
      k.put('frame', block(withHole(roundedSquare(h - 0.5, 2), 58), b + 0.3, f - 0.1, 48, 0.4));
      k.light(ribbon(arcPts(56.9, 0, 360, 96), 1.9, f - 0.3, k.phase, 1 / 358));
      const pad = k.corner([[3, 1], [37, 1], ...arcPts(60, 22, 68, 12).map(([x, y]): P => [60 - x, 60 - y]).reverse(), [1, 37], [1, 3]]);
      k.piece('pad', pad, f - 3, f + 0.15, 0.1);
      k.blind(7.5, 2.4, 0.26);
      k.screws(7.5, 2.4, 4, 'pad', 0.25);
      for (const z of [f - 5.5, b + 5.5])
        for (const s of [1, -1] as const) {
          k.light(sideLine(s, h + 0.06, -h + 5, h - 5, z, 0.9, k.phase, 1 / 260));
          k.light(sideLine(s, h + 0.06, -h + 5, h - 5, z, 0.9, k.phase + 0.4, 1 / 260).rotateZ(Math.PI / 2));
        }
    },
  },
  'id-is67': {
    blades: IS67, hub: 19.4, cap: 18.8, open: 57, back: 19.4, struts: { n: 4, w: 4.2, a: 45, bend: 40 },
    frame: ['#26272a', '#e6e8eb'], blade: ['#2b2c2f', '#eceef0'], capCol: ['#303135', '#eceef0'],
    print: (w) => idCooling(17, w ? '#cfd2d7' : '#85888f'),
    body: c12015Body,
  },
  'id-a720': {
    blades: A720, hub: 19.4, cap: 17.8, open: 66.4, back: 19, struts: { n: 4, w: 4.6, a: 60, bend: 40 },
    frame: ['#26272a', '#26272a'], blade: ['#2b2c30', '#2b2c30'], capCol: ['#303135', '#303135'],
    print: () => both(thinRing(17.6, 0.6, '#5b5e64'), idCooling(18, '#a4a7ae')),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 2);
      for (const [z0, z1] of [[f - 5, f - 0.3], [b + 0.3, b + 5]] as const) k.flange(octagon(h - 0.8, 22), z0, z1, [17.5, 2.6]);
      k.posts(17.5, 4.6);
      const pad = k.corner([[22, 0.1], [47, 0.1], [45, 2.6], [27.5, 7], [15.5, 15.5], [7, 27.5], [2.6, 45], [0.1, 47], [0.1, 22]]);
      k.piece('pad', pad, f - 6, f, 0.3);
      k.piece('pad', pad, b, b + 6, 0.3);
      k.screws(17.5, 2.6, 4, 'pad', 0.3);
    },
  },
  // The AS-120-K: a boxy frame with two lines run round its sides and arcs raised in the corners.
  'id-a620': {
    blades: A620, hub: 20.4, cap: 18.4, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#26272a', '#26272a'], blade: ['#36373b', '#36373b'], capCol: ['#2b2c2f', '#2b2c2f'],
    print: () => both(thinRing(17.4, 1.2, '#6b6e74'), idCooling(17, '#a4a7ae')),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 2);
      for (const [z0, z1, inset] of [[b, b + 5, 0.3], [b + 5, b + 5.8, 1.1], [b + 5.8, f - 5.8, 0.3], [f - 5.8, f - 5, 1.1], [f - 5, f, 0.3]] as const)
        k.put('frame', block(withHole(roundedSquare(h - inset, 2.4), k.open + 0.8), z0, z1, 32, 0));
      for (const r of [59.6, 61.9, 64.2]) {
        const a = Math.acos((h - 1.4) / (r + 1.2)) / RAD;
        k.piece('pad', [...arcPts(r + 1.2, a, 90 - a, 18), ...arcPts(r, a, 90 - a, 18).reverse()], f - 0.1, f + 0.4, 0.1);
      }
      k.blind(7.5, 2.4, 0.46);
      k.screws(7.5, 2.4, 4.4, 'frame', 0.45);
    },
  },
  // The usual lit case fan, with no maker's marks.
  ct: {
    ...CT_FAN, blade: ['#2a2b2f', '#e9ebee'],
  },
  'ct-argb': { ...CT_FAN, blade: ['#e9ebee', '#eef0f2'], milky: 1 },
  'argb-lite': {
    blades: LE120, hub: 21, cap: 15.4, open: 56.5, back: 21, struts: { n: 4, w: 7.4, a: 168, bend: -40 },
    frame: ['#232427', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => thermaltake(19, '#f2f3f5'),
    backLabel: () => label(18.6, '#0c0d0e', '#e9ebee', [['thermaltake', 20, -8], ['TT-1225', 18, 1], ['Hong Sheng   Made in China', 26, 7]]),
    body: liteBody,
  },
  aspect: {
    ...ASPECT_FAN, blade: ['#26272a', '#e6e8eb'], capCol: ['#1b1c1e', '#e2e4e7'],
    print: (w) => fractalSolid(8, w ? '#8d9196' : '#7b7e83'),
  },
  'aspect-rgb': {
    ...ASPECT_FAN, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#0c0d0e', '#eceef0'],
    print: (w) => fractalSolid(8, w ? '#8d9196' : '#dfe1e4'),
  },
  'aspect-12x': {
    ...ASPECT_X_FAN, blade: ['#26272a', '#e6e8eb'], capCol: ['#1f2022', '#e6e8eb'],
    print: (w) => fractalSolid(8, w ? '#b4b8be' : '#0d0e0f'),
  },
  'aspect-12x-rgb': {
    ...ASPECT_X_FAN, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1f2022', '#e6e8eb'],
    print: (w) => fractalSolid(8, w ? '#b4b8be' : '#0d0e0f'),
  },
  'dynamic-x2': {
    // The white version keeps the black frame.
    blades: DYNAMIC_X2, hub: 20.6, cap: 19.6, open: 57, back: 20.6, struts: { n: 4, w: 4.2, a: 62, off: 8 },
    frame: ['#232427', '#232427'], blade: ['#2a2b2e', '#e6e8eb'], capCol: ['#2c2d30', '#e2e4e7'],
    print: (w) => (g) => {
      for (const at of [0, 120, 240]) roundWords('FRACTAL DESIGN', 14.6, 1.7, at + 60, 62, w ? '#b9bdc3' : '#131416')(g);
      thinRing(1.1, 0.4, w ? '#b9bdc3' : '#131416')(g);
    },
    backLabel: () => frostLabel(18.4),
    body: (k) => {
      plainBody(k, 4);
      k.screws(7.5, 2.4, 5.2, 'pad', 0.5);
    },
  },
  'dynamic-x2-18': {
    ...ASPECT_FAN, blade: ['#26272a', '#e6e8eb'], capCol: ['#222326', '#e2e4e7'], frame: ['#232427', '#e9ebee'],
    print: (w) => fractalSolid(7, w ? '#8d9196' : '#7b7e83'),
    body: (k) => prismaBody(k, false),
  },
  prisma: {
    ...ASPECT_FAN, cap: 18.2, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1a1b1d', '#1a1b1d'], frame: ['#1f2023', '#e9ebee'],
    print: () => (g) => {
      for (const at of [0, 120, 240]) roundWords('FRACTAL DESIGN', 14.8, 1.7, at + 60, 62, '#55585d')(g);
    },
    backLabel: () => frostLabel(18.4),
    body: (k) => prismaBody(k, true),
  },
  'prisma-18': {
    ...ASPECT_FAN, hub: 19.4, cap: 16.4, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1a1b1d', '#1a1b1d'], frame: ['#1f2023', '#e9ebee'],
    print: () => fractalSolid(7, '#0b0c0d'),
    body: (k) => prismaBody(k, true),
  },
  'm25-1': {
    ...FIRST_M25, blade: ['#26272a', '#e6e8eb'], capCol: ['#232427', '#e2e4e7'],
  },
  'm25-1-rgb': { ...FIRST_M25, glowCap: 1, blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#e4e6e9', '#e9ebee'] },
  'sp120-elite': {
    // Corsair puts the same black fans in its white cases.
    blades: SP_ELITE, hub: 20.8, cap: 20.2, open: 57, back: 20.5, struts: { n: 9, w: 3.4, a: 0, bend: -30 },
    frame: ['#232427', '#232427'], blade: ['#2b2c2f', '#2b2c2f'], capCol: ['#08090a', '#08090a'],
    print: () => corsair(12, '#f2f3f5'),
    backLabel: () => both(dot(18.8, '#0c0d0e'), (g) => {
      // The lower part of the label is white.
      g.fillStyle = '#e4e6e9';
      g.beginPath();
      g.arc(0, 0, 18.8, 5 * RAD, 175 * RAD);
      g.fill();
      word('12V DC 0.219A', 17, 5, '#2a2b2e', '700')(g);
      g.save();
      g.translate(0, -7);
      corsair(11, '#f2f3f5')(g);
      g.restore();
    }),
    body: spEliteBody,
  },
  'case-argb': {
    blades: { ...FK120, point: 0.2 }, hub: 20.5, cap: 18.4, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#232427', '#e4e6e9'], blade: ['#e9ebee', '#eef0f2'], milky: 1, capCol: ['#1a1b1e', '#e9ebee'],
    body: (k) => plainBody(k, 4),
  },
  // Frosted blades lit from the hub, with a black disc and the badge on it.
  'id-214': {
    blades: { ...FK120, point: 0.2 }, hub: 21, cap: 16, open: 56.5, back: 20, struts: { n: 4, w: 4.5, a: 60, bend: 40 },
    frame: ['#232427', '#232427'], blade: ['#e9ebee', '#e9ebee'], milky: 1, capCol: ['#0c0d0e', '#0c0d0e'],
    print: () => idCooling(13, '#f2f3f5'),
    body: (k) => plainBody(k, 4),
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
  // Scythe WONDER TORNADO 120 (Mugen 6 Black Edition), measured from Scythe's straight-on picture.
  'wonder-tornado': {
    blades: WT12, hub: 25, cap: 19.5, open: 56.8, back: 25, struts: { n: 4, w: 4.5, a: 60, bend: -55 },
    frame: ['#2a2b2f', '#2a2b2f'], blade: ['#303136', '#303136'], capCol: ['#1d1e21', '#1d1e21'], hubCol: ['#36373c', '#36373c'],
    print: () => both(crossedScythes(19, '#d5d7db'), word('SCYTHE', 17, 8.4, '#d5d7db', '700')),
    body: (k) => {
      const { h, f, b } = k;
      k.duct(1.6, 2.4);
      k.flange(roundedSquare(h - 0.8, 4), f - 5, f - 0.5, [7.5, 2.4]);
      k.flange(roundedSquare(h - 0.8, 4), b + 0.5, b + 5, [7.5, 2.4]);
      // Rubber blocks wrap the corners from front to back, two slots pressed into each face.
      const pad = k.corner([[4, 0], [28, 0], [26.5, 3], [18, 8.5], [8.5, 18], [3, 26.5], [0, 28], [0, 4], [1.2, 1.2]]);
      k.piece('pad', pad, f - 6, f, 0.3);
      k.piece('pad', pad, b, b + 6, 0.3);
      k.blind(7.5, 2.4, 0.2);
      k.screws(7.5, 2.4, 4.4, 'pad', 0.3);
      for (const slot of [[[15, 2.2], [22, 2.2], [21, 4], [15.5, 6]], [[2.2, 15], [2.2, 22], [4, 21], [6, 15.5]]] as P[][]) k.piece('dark', k.corner(slot), f - 0.4, f + 0.05, 0);
      sideWedges(k, 5, 28, 42, 1.2);
    },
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
  'light-wings-pro-io': PRO_IO,
  'light-wings-pro-io-3': PRO_IO,
  // The front fans of the Dark Rock 6 and Pro 6, each inside the cooler's own cover (coolerMeasured.ts), from be quiet!'s scaled pictures.
  'dark-rock-6': {
    blades: { ...SW4, r: SW4.r.map((r) => r * 1.0) }, hub: 22.5, cap: 19.5, open: 64.5, back: 24, struts: { n: 4, w: 5.5, a: 165, bend: -42 },
    frame: ['#2b2d30', '#2b2d30'], blade: ['#303236', '#303236'], capCol: ['#2b2d30', '#2b2d30'],
    print: () => beQuiet(26, FAINT[0]),
    body: (k) => rimOnly(k),
  },
  'dark-rock-pro-6': {
    blades: SWP4, hub: 24.5, cap: 21.5, open: 58.2, back: 24, struts: { n: 4, w: 5, a: 165, bend: -45 },
    frame: ['#2b2d30', '#2b2d30'], blade: ['#303236', '#303236'], capCol: ['#2b2d30', '#2b2d30'],
    print: () => beQuiet(30, FAINT[0]),
    body: (k) => rimOnly(k),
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
      k.put('frame', dome(k.open + 1.4, octagon(h, cut).getPoints().map(({ x, y }) => [x, y] as P), f, 7));
    },
  },
};

export const isMeasured = (look: FanLookId): look is MeasuredLookId => look in LOOKS;

/** The size a design was measured at, where that isn't the first one in LOOK_INFO. */
const MEASURED_AT: Partial<Record<MeasuredLookId, number>> = { prisma: 120, 'prisma-18': 120, 'dynamic-x2-18': 120, p14: 140, 'silent-wings-4': 140, 'pure-wings-3': 140 };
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
    print: l.print && ((w, mid) => (g) => {
      g.save();
      g.scale(s, s);
      l.print!(w, mid)(g);
      g.restore();
    }),
    backLabel: l.backLabel && ((w) => (g) => {
      g.save();
      g.scale(s, s);
      l.backLabel!(w)(g);
      g.restore();
    }),
  };
  // The 120 mm Pure Wings 3's hub: be quiet! gives its flat face (30 mm).
  // The 140 mm Silent Wings Pro 4 has the plain Silent Wings 4's seven blades.
  if (look === 'silent-wings-pro-4') return { ...grown, blades: SW4 };
  return look === 'pure-wings-3' ? { ...grown, hub: 19, cap: 15, back: 17.5, print: l.print } : grown;
};

/** Name of the mesh that carries the print on a fan's back plate, so a scene can turn it the right way up. */
export const BACK_LABEL = 'back-label';
/** Build one measured fan; see styledFan for the arguments. */
export function measuredFan(look: MeasuredLookId, size: number, d: number, slot: FanSlot, phase: number, reg: Registry, rev: boolean, seg: { i: number; n: number } = { i: 0, n: 1 }): StyledFan {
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
    if (!map) return null;
    const g = new THREE.PlaneGeometry(w, h);
    g.applyMatrix4(place);
    return mesh(g, reg.mat(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })), to);
  };

  const k = new Kit(size, d, l.open, white, phase, { i: seg.n - 1 - seg.i, n: seg.n }, print);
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
    const tag = print(`${look} back ${size} ${white}`, s, s, l.backLabel(white), new THREE.Matrix4().makeRotationY(Math.PI).premultiply(new THREE.Matrix4().makeTranslation(0, 0, zs - 0.06)));
    if (tag) tag.name = BACK_LABEL;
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
  if (l.ringed) k.spin('blade', k.turned([[tip, zf - 1], [tip - 1, zf - 0.6], [tip - 1, zr + 4], [tip, zr + 3.6]], 72));
  if (!l.well) k.spin('cap', new THREE.CircleGeometry(l.cap, 56).translate(0, 0, zf));
  if (look === 't30' || look === 'tl-c12-pro' || look === 'galahad-p28') {
    // Steel on the T30-140.
    k.spin(look === 't30' && k.size > 120 ? 'metal' : 'brass', k.turned([[0.01, zf + 0.5], [2.9, zf + 0.5], [3.7, zf + 0.1], [3.7, zf - 0.2]], 24));
  }
  if (l.disc) {
    const [r, c] = l.disc;
    if (r) k.spin('metal', new THREE.CircleGeometry(r, 48).translate(0, 0, zf + 0.12));
    k.spin('brass', k.turned([[0.8, zf + 0.9], [c * 0.45, zf + 0.9], [c * 0.6, zf + 0.5], [c, zf + 0.5], [c, zf + 0.1]], 24));
    // The ProArt's thin gold ring round the edge of its cap.
    if (look === 'pf120') k.spin('brass', k.turned([[l.cap - 0.7, zf + 0.02], [l.cap - 0.6, zf + 0.25], [l.cap, zf + 0.25], [l.cap + 0.1, zf - 0.2]], 64));
  }
  if (look === 'p28') {
    // The hub's thick rounded rim.
    k.spin('hub', new THREE.TorusGeometry(l.cap + 1.4, 1.3, 8, 56).translate(0, 0, zf - 0.6));
  }
  const mid = seg.i === (look === 'asus-prime-2' ? 0 : 1);
  if (l.print) print(`${look} hub ${size} ${white} ${mid}`, l.cap * 2, l.cap * 2, l.print(white, mid), new THREE.Matrix4().makeTranslation(0, 0, zf + 0.06), rotor);
  const metalCap = look === 'tl-wireless' || look === 'sl-wireless' || look === 'tl-k12-r9' || look === 'tl-h12-r9' || look === 'tl-n12-r9' || look === 'tl-uc36' || look === 'tl-uc24' || look === 'antec-matrix' || look === 'cl-wireless' || look.startsWith('asus-');
  if (metalCap) {
    const g = new THREE.CircleGeometry(l.cap - 0.2, 56).translate(0, 0, zf + 0.03);
    mesh(g, std({ map: spun(look !== 'sl-wireless' && !look.startsWith('asus-prime') && !white ? 'dark' : 'light'), metalness: 0.6, roughness: 0.32 }), rotor);
  }
  // The spun metal disc in the middle of the ROTA SL's plate.
  if (look === 'rota-sl') mesh(new THREE.CircleGeometry(12.8 * (size / 120), 48).translate(0, 0, zf + 0.09), std({ map: spun('light'), metalness: 0.6, roughness: 0.32 }), rotor);
  if (look === 'tl-lcd' || look === 'tl-lcd-wireless' || look === 'sl-wireless-lcd') {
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
    'p12-argb': ['#5f666b', '#c9cccf'],
    'light-wings': ['#1e1f20', '#dfe1e4'],
    'light-wings-7': ['#1e1f20', '#dfe1e4'],
    'light-wings-r': ['#1e1f20', '#dfe1e4'],
    'p12-max-argb': ['#76797e', '#d6d9dd'],
    t30: ['#7b7e83', '#7b7e83'],
    toughfan: ['#5b5f66', '#5b5f66'],
    'toughfan-pro': ['#1f2022', '#e3e5e8'],
    'toughfan-ex-pro': ['#1f2022', '#e3e5e8'],
    pf120: ['#1f2022', '#f3f4f6'],
    'mobius-navy': ['#24334a', '#24334a'],
    'id-a620': ['#3a3b3f', '#3a3b3f'],
    'tl-c12c-v1': ['#565c66', '#565c66'],
    'tl-9015-grey': ['#5d646c', '#5d646c'],
    'tl-9015-red': ['#7c1f2d', '#7c1f2d'],
    'tl-c12015-grey': ['#3f4348', '#3f4348'],
    'rs140-max': ['#18191b', '#18191b'],
    tl: ['#1a1b1f', '#dcdee2'],
    'tl-r': ['#1a1b1f', '#dcdee2'],
    'tl-lcd': ['#1a1b1f', '#dcdee2'],
    'sl-v2': ['#17181b', '#dadce0'],
    'sl-inf': ['#17181b', '#dadce0'],
    'tl-wireless': ['#17181b', '#d9dbdf'],
    'tl-lcd-wireless': ['#17181b', '#d9dbdf'],
    'sl-wireless': ['#17181b', '#d9dbdf'],
    'sl-wireless-lcd': ['#17181b', '#d9dbdf'],
    'cl-wireless': ['#26282d', '#e2e4e8'],
    'sickleflow-edge-2': ['#1f2022', '#d3d5d9'],
    'sickleflow-edge-3': ['#1f2022', '#d3d5d9'],
    'core-nex-fan': ['#1f2022', '#d3d5d9'],
    'asus-prime-2': ['#17181a', '#cfd2d6'],
    'asus-prime-3': ['#17181a', '#cfd2d6'],
    'asus-tuf-2': ['#1c1d1f', '#d6d8dc'],
    'asus-tuf-3': ['#1c1d1f', '#d6d8dc'],
    'rog-strix-af12s': ['#17181a', '#d6d8dc'],
    'sickleflow-edge': ['#1c1d1f', '#d3d5d9'],
    'mobius-120p': ['#26272a', '#d3d5d9'],
    'm25-rgb': ['#1b1c1e', '#dadce0'],
    'm25-rgb-30': ['#1b1c1e', '#dadce0'],
    'antec-symphony': ['#76787c', '#d6d8dc'],
    'antec-skeleton': ['#6a6c71', '#f4f5f7'],
    'hyte-fp12': ['#17181a', '#17181a'],
    icemyst: ['#202124', '#202124'],
    m25: ['#1b1c1e', '#1b1c1e'],
    ct: ['#4c4f54', '#4c4f54'],
    'ct-argb': ['#4c4f54', '#4c4f54'],
    'dynamic-x2': ['#1a1b1d', '#1a1b1d'],
    'dynamic-x2-18': ['#1b1c1e', '#dadce0'],
    prisma: ['#17181a', '#dadce0'],
    'prisma-18': ['#17181a', '#dadce0'],
    'm25-1': ['#7b7e84', '#d3d5d9'],
    'm25-1-rgb': ['#7b7e84', '#d3d5d9'],
    'sp120-elite': ['#1c1d1f', '#1c1d1f'],
    f120p: ['#25272a', '#d6d9dd'],
    f120q: ['#25272a', '#d6d9dd'],
    'f120-rgb': ['#151618', '#d6d9dd'],
    'f240-core': ['#1c1d1f', '#dcdee2'],
    'f360-core': ['#1c1d1f', '#dcdee2'],
    'f240-rgb-core': ['#1c1d1f', '#dcdee2'],
    'f360-rgb-core': ['#1c1d1f', '#dcdee2'],
    'f360-rgb': ['#1c1d1f', '#dcdee2'],
    f360p: ['#17181a', '#d6d9dd'],
    'tt-uni': ['#141517', '#cfd2d6'],
    'rota-sl': ['#5c6168', '#d3d5d8'],
    'rota-pro': ['#46494e', '#d3d5d8'],
    fobr: ['#3a3b3e', '#d9dbdf'],
    'swafan-ex': ['#4a4b4f', '#eef0f2'],
  };
  const make: Record<Mat, () => THREE.Material> = {
    frame: () => frameM,
    pad: () => std({ color: pick(PADS[look] ?? l.frame), roughness: 0.92 }),
    dark: () => std({ color: white && look !== 'tl-wireless' && look !== 'tl-lcd-wireless' && look !== 'tl' && look !== 'tl-r' && look !== 'tl-lcd' && look !== 'sl-inf' && !look.startsWith('m25-rgb') ? (look.startsWith('p12-pro') ? '#b9bdc3' : '#6d7177') : '#08090a', roughness: 0.6 }),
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
  // Frosted blades and their glow are see-through, and so is a case's perforated front, which hides what is drawn after
  // it: draw the fan first, so its light shows through the holes.
  const BEHIND = -0.5;
  for (const [m, geos] of k.turning) {
    const o = mesh(merge(geos), matOf(m), rotor);
    if (o.material === bladeM && milky) o.renderOrder = BEHIND;
  }

  // Frosted blades glow as one still disc, brightest at the hub.
  if (milky && lit) {
    const tex = rainbow ? hueWheel() : whiteDisc();
    if (rainbow) hueMaps.push(tex);
    for (const [z, opacity] of [[zf + 0.4, 0.62], [zr - 0.6, 0.35]] as const) {
      const m = reg.mat(new THREE.MeshBasicMaterial({ map: tex, color: rainbow ? '#ffffff' : glow, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      mesh(new THREE.RingGeometry(look === 'tl-c12c-s' || look === 'tl-c12c-x28-s' || look === 'tl-c12b-s' || look === 'tl-e12b-s' ? 15.5 : look === 'tl-c12015-s' ? 17 : l.cap, tip, 64).translate(0, 0, z), m).renderOrder = BEHIND + 0.1;
    }
    if (l.glowCap && rainbow) {
      // The colours round the hub carry on across its front (the wheel's own middle is blank, so take them further out).
      const g = new THREE.RingGeometry(0.5, l.cap, 48);
      const [pos, uv] = [g.getAttribute('position'), g.getAttribute('uv') as THREE.BufferAttribute];
      for (let i = 0; i < pos.count; i++) {
        const q = 0.3 / Math.hypot(pos.getX(i), pos.getY(i));
        uv.setXY(i, 0.5 + pos.getX(i) * q, 0.5 + pos.getY(i) * q);
      }
      mesh(g.translate(0, 0, zf + 0.4), reg.mat(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }))).renderOrder = BEHIND + 0.1;
    }
  }
  return { group, rotor, hueMaps, ownReverse: true };
}
