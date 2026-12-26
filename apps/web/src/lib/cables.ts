/**
 * The power cables every finished build shows: the 24-pin into the board, the processor's 8-pin at the top, and the
 * graphics card's own, which comes up from below the card. Each is a ribbon of separate sleeved wires that leaves its plug square, bends over and goes
 * through a rubber-edged hole in the tray, where the rest of the run is hidden.
 *
 * The plugs sit where the board and the card really have their sockets; the way each cable bends is typical, not any
 * one builder's. A cable with no clear way to the tray past the other parts is left out rather than drawn through them.
 *
 * A Strimer (a lit extension cable, packages/shared/src/strimers.ts) takes the same ways, as a flat band at its real width.
 *
 * Works in the 3D model's space (mm): x to the front of the case, y up, z to the glass.
 */
import * as THREE from 'three';
import type { Strimer } from '@pcbuilder/shared';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface CablePlug {
  /** Middle of the socket's mouth. */
  at: THREE.Vector3;
  /** The way the plug pulls out, and the way its longer row runs. */
  out: THREE.Vector3;
  row: THREE.Vector3;
  /** One shell per plug: where along the row, how long and how wide. */
  shells: { at: number; w: number; d: number }[];
  /** Where each column of wires leaves, along the row; and how many rows of wires there are. */
  cols: number[];
  rows: number;
  /** How far the shells stand out of the socket. */
  tall: number;
  /** Radius of one sleeved wire. */
  r: number;
  /** A Strimer: the light guides over the wires, and the clip that holds them at the plug. */
  strip?: Strip;
  /** The way the wires leave, for a plug that turns a corner; the way it pulls out when left out. */
  leave?: THREE.Vector3;
}

export interface Strip {
  guides: number;
  /** Clip: along the row, across it, and how far it reaches along the cable (mm). */
  clip: [number, number, number];
}
/** Middle to middle of two light guides: twelve measure 55.8 mm across in the maker's picture of the 60 mm wide cable. */
const GUIDE = 4.65;
/** Half the thickness of a Strimer's band: 8 mm, the maker's figure for the Plus V2. */
const BAND = 4;

/** How wide a cable is where it isn't at its plug. */
export const ribbonWidth = (p: CablePlug) => (p.strip ? p.strip.guides * GUIDE : p.cols.length * PACK * p.r);
const leaving = (p: CablePlug) => p.leave ?? p.out;
/** Where a Strimer's clip starts along the way it leaves, from the back of the plug. */
const clipFrom = (p: CablePlug) => (p.leave ? -p.shells[0]!.d / 2 - 1 : -2);
/** Where the wires start: at the back of the plug, or for a Strimer just inside the far end of its stiff clip. */
const startOf = (p: CablePlug) => p.at.clone().addScaledVector(p.out, p.tall).addScaledVector(leaving(p), p.strip ? clipFrom(p) + p.strip.clip[2] - 1 : 0);

/** Where a cable may go through the tray or the power supply's cover. */
export interface Exit {
  at: THREE.Vector3;
  /** The way it faces: out of the tray unless given. */
  out?: THREE.Vector3;
  /** The long way of the opening, which the ribbon turns to lie along; as it comes when left out. */
  along?: THREE.Vector3;
  /** One of the case's own openings; elsewhere a hole is drawn. */
  real?: boolean;
  /** How long the opening is along the ribbon, which closes up to go through a shorter one. */
  long?: number;
  /** It comes up from below the part: how low (y) the cable has to go to pass under it. */
  under?: number;
  /** Parts it leads into, which don't stand in the way. */
  into?: Set<THREE.Box3>;
}
/** Best first. */
export type Exits = Exit[];

export interface CableSpace {
  /** The open space of the main chamber. */
  bounds: THREE.Box3;
  obstacles: THREE.Box3[];
  /** Those of them that belong to the part the plug is in, which it may start inside. */
  own: Set<THREE.Box3>;
}

export interface Cable {
  /** All the wires in one piece. */
  wires: THREE.BufferGeometry;
  plugs: THREE.BufferGeometry;
  /** The hole's rubber edge, and the dark opening in it; none where it goes through one of the case's own. */
  grommet: THREE.BufferGeometry | null;
  hole: THREE.BufferGeometry | null;
  /** A Strimer's light guides, its picture coordinates running along (u) and across each guide (v), its clips and the clear combs. */
  lights?: THREE.BufferGeometry;
  clips?: THREE.BufferGeometry;
  combs?: THREE.BufferGeometry;
  /** The space along its way, for the cables after it to keep clear of. */
  boxes: THREE.Box3[];
  /** Middle line, for the tests. */
  curve: THREE.Curve<THREE.Vector3>;
}

const STEPS = 36;
/** How far a cable is drawn on past one of the case's own openings in the tray, so its end isn't seen in it. */
const TAIL = 14;
/** Where a ribbon is checked: across its width, and on both faces. */
const ACROSS = [-1, -0.6, -0.2, 0.2, 0.6, 1];
const FACES = [-1, 1];
const Z = new THREE.Vector3(0, 0, 1);
/** Where along a way its middle line is looked at first. */
const SPOTS = [0.25, 0.4, 0.55, 0.7, 0.8, 0.9];

/** Wires lie closer together than they leave the plug: this far apart, in wire radii. */
const PACK = 2.15;

const evenly = (n: number, pitch: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch);

interface Frame {
  p: THREE.Vector3;
  u: THREE.Vector3;
  v: THREE.Vector3;
}
/** Directions across the ribbon at each step, one after the other: along its row, turned with the curve without
 * twisting, but for `roll` over the last two thirds of the way up to `end`. */
function* steps(curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, roll = 0, end = 1): Generator<Frame> {
  let t0 = curve.getTangent(0);
  let u = row.clone();
  const q = new THREE.Quaternion();
  for (let i = 0; i <= STEPS; i++) {
    const p = curve.getPoint(i / STEPS);
    const t = curve.getTangent(i / STEPS);
    u = u.clone().applyQuaternion(q.setFromUnitVectors(t0, t));
    u.addScaledVector(t, -u.dot(t)).normalize();
    const lie = roll ? u.clone().applyAxisAngle(t, roll * THREE.MathUtils.smoothstep(i / STEPS / end, 0.3, 0.95)) : u;
    yield { p, u: lie, v: new THREE.Vector3().crossVectors(t, lie) };
    t0 = t;
  }
}
const frames = (curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, roll = 0, end = 1) => [...steps(curve, row, roll, end)];
/** How far a ribbon has to roll to lie along an opening. */
function rollFor(curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, along?: THREE.Vector3): number {
  if (!along) return 0;
  const { u, v } = frames(curve, row)[STEPS]!;
  const a = Math.atan2(along.dot(v), along.dot(u));
  return a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a;
}

/** A straight run. three.js measures any curve in 200 steps unless told otherwise; a straight one needs one. */
function straight(from: THREE.Vector3, to: THREE.Vector3): THREE.LineCurve3 {
  const c = new THREE.LineCurve3(from, to);
  c.arcLengthDivisions = 1;
  return c;
}

/** Straight runs with rounded corners, begun `tight` before the first corner and up to `radius` before the others. The first and last runs may be all corner. */
function bent(pts: THREE.Vector3[], tight: number, radius: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const n = pts.length;
  let last = pts[0]!;
  for (let i = 1; i < n - 1; i++) {
    const [a, b, c] = [pts[i - 1]!, pts[i]!, pts[i + 1]!];
    const cut = (o: THREE.Vector3, end: boolean) => b.clone().lerp(o, Math.min(end ? 0.95 : 0.5, (i === 1 ? tight : radius) / b.distanceTo(o)));
    const [from, to] = [cut(a, i === 1), cut(c, i === n - 2)];
    path.add(straight(last, from));
    const turn = new THREE.QuadraticBezierCurve3(from, b, to);
    // Measured at every try, and 200 steps would be most of the work.
    turn.arcLengthDivisions = 8;
    path.add(turn);
    last = to;
  }
  path.add(straight(last, pts[n - 1]!));
  return path;
}

/** Radius (mm) of a curve's sharpest bend. */
function sharpest(curve: THREE.Curve<THREE.Vector3>): number {
  const pts = Array.from({ length: 25 }, (_, i) => curve.getPoint(i / 24));
  let least = Infinity;
  for (let i = 1; i < 24; i++) {
    const [a, b] = [pts[i]!.clone().sub(pts[i - 1]!), pts[i + 1]!.clone().sub(pts[i]!)];
    const turn = a.angleTo(b);
    if (turn > 0.02) least = Math.min(least, (a.length() + b.length()) / 2 / turn);
  }
  return least;
}

/** Ways that keep a flat band flat: it bends in one plane only, square to its row, so both its edges run alike. */
function flatWays(from: THREE.Vector3, go: THREE.Vector3, to: THREE.Vector3, n: THREE.Vector3): { curve: THREE.Curve<THREE.Vector3>; within: THREE.Vector3[] }[] {
  const cubic = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => ({ curve: new THREE.CubicBezierCurve3(a, b, c, d), within: [a, b, c, d] });
  const gap = to.clone().sub(from);
  const same = go.dot(n);
  if (same > 0.9) {
    // Out and back again: an even arch from the level of the higher end, and straight in from there.
    const lift = gap.dot(n);
    const [a, d] = [from.clone().addScaledVector(n, Math.max(0, lift)), to.clone().addScaledVector(n, Math.max(0, -lift))];
    const span = a.distanceTo(d);
    return [0.6, 0.5, 0.75, 0.4, 0.95].map((h) => {
      const up = (span * h * 4) / 3;
      const { curve: arch, within } = cubic(a, a.clone().addScaledVector(n, up), d.clone().addScaledVector(n, up), d);
      arch.arcLengthDivisions = 40;
      const path = new THREE.CurvePath<THREE.Vector3>();
      if (lift > 0.5) path.add(straight(from, a));
      path.add(arch);
      if (lift < -0.5) path.add(straight(d, to));
      return { curve: path, within: [from, ...within, to] };
    });
  }
  const [ahead, down] = [gap.dot(go), -gap.dot(n)];
  if (down < 15) return [];
  // Straight on, a little to one side: the same soft bend at both ends.
  if (same < -0.9) return [0.45, 0.35, 0.6].map((k) => cubic(from, from.clone().addScaledVector(go, down * k), to.clone().addScaledVector(n, down * k), to));
  // Round one corner, or where that is too close to the glass, over the edge and back in.
  if (ahead > 15) {
    const corner = to.clone().addScaledVector(n, down);
    const round = [70, 50, 34, 24].filter((r) => r < Math.max(ahead, down)).map((r) => ({ curve: bent([from, corner, to], r, r), within: [from, corner, to] }));
    return [...[0.56, 0.7, 0.85].map((k) => cubic(from, from.clone().addScaledVector(go, ahead * k), to.clone().addScaledVector(n, down * k), to)), ...round];
  }
  return [40, 32, 25, 18].flatMap((arm) => [0.6, 0.8].map((k) => cubic(from, from.clone().addScaledVector(go, arm), to.clone().addScaledVector(n, down * k), to)));
}

/** A flat way that eases over to one side, square to the plug and to the hole at its ends. */
class Sway extends THREE.Curve<THREE.Vector3> {
  constructor(
    private way: THREE.Curve<THREE.Vector3>,
    private side: THREE.Vector3,
  ) {
    super();
    this.arcLengthDivisions = 40;
  }
  getPoint(t: number, to = new THREE.Vector3()) {
    return to.copy(this.way.getPoint(t)).addScaledVector(this.side, THREE.MathUtils.smootherstep(t, 0, 1));
  }
}

/** How much of its width a ribbon keeps, this far along its way, to fit the opening it goes to. */
const closed = (t: number, long: number | undefined, width: number) => 1 - Math.max(0, 1 - ((long ?? Infinity) - 3) / width) * THREE.MathUtils.smoothstep(t, 0.45, 0.9);

/**
 * What came of each way already followed for one plug, by its place in the order they are tried: how far it has to roll, or
 * null where it is blocked, and its sharpest bend. The gentler rounds try the same ways, so none is followed twice.
 */
type Tried = Map<string, { roll?: number | null; sharp?: number }>;

/** The clear way for a cable from its plug to one of the exits, or null when every way is blocked. */
function wayFor(plug: CablePlug, exits: Exits, s: CableSpace, gentle = 0, flat?: 'straight' | 'sway', tried: Tried = new Map()): { curve: THREE.Curve<THREE.Vector3>; exit: Exit; roll: number } | null {
  const from = startOf(plug);
  const go = leaving(plug);
  const half = ribbonWidth(plug) / 2;
  /** Half the row of plugs, which the wires leave at that width. */
  const wide = Math.max(half, plug.cols[plug.cols.length - 1]! + plug.r);
  const thick = plug.strip ? BAND : (plug.rows * PACK * plug.r) / 2;
  // The part the plug sits in doesn't count until the cable is clear of it. Any other part over the plug blocks it.
  const near = s.obstacles.map((b) => b.clone().expandByScalar(1.5));
  const free = s.obstacles.map((b) => !s.own.has(b));
  if (near.some((b, k) => free[k] && b.containsPoint(from))) return null;
  if (plug.strip) {
    // The clip is stiff and wider than the plug, so it needs its own room.
    const clip = new THREE.Box3();
    for (const g of clipOf(plug, plug.strip)) clip.union(new THREE.Box3().setFromBufferAttribute(g.getAttribute('position') as THREE.BufferAttribute));
    if (!s.bounds.containsBox(clip) || s.obstacles.some((b, k) => free[k] && b.intersectsBox(clip))) return null;
  }
  const q = new THREE.Vector3();
  const reach = new THREE.Box3();
  const spots = SPOTS.map(() => new THREE.Vector3());
  let turn = 0;
  const fits = (curve: THREE.Curve<THREE.Vector3>, within: THREE.Vector3[], exit: Exit): number | null => {
    const id = `${flat ?? ''}${turn++}`;
    let was = tried.get(id);
    if (!was) tried.set(id, (was = {}));
    if (was.roll === null) return null;
    if (was.roll === undefined && !midway(curve, within, exit)) return (was.roll = null);
    if (gentle && (was.sharp ??= sharpest(curve)) < gentle) return null;
    return was.roll === undefined ? (was.roll = follow(curve, within, exit)) : was.roll;
  };
  /** The parts a way could touch: the curve stays within the points it is drawn from, so those away from them can't be. */
  const beside = (within: THREE.Vector3[], exit: Exit): number[] => {
    reach.setFromPoints(within).expandByScalar(wide + thick);
    const by: number[] = [];
    for (let k = 0; k < near.length; k++) if (near[k]!.intersectsBox(reach) && !exit.into?.has(s.obstacles[k]!)) by.push(k);
    return by;
  };
  /** Whether its middle line is clear at a few places: most ways fail there already, many by leaving the open space. */
  const midway = (curve: THREE.Curve<THREE.Vector3>, within: THREE.Vector3[], exit: Exit): boolean => {
    for (let i = 0; i < SPOTS.length; i++) if (!s.bounds.containsPoint(curve.getPoint(SPOTS[i]!, spots[i]))) return false;
    const by = beside(within, exit);
    return !SPOTS.some((t, i) => by.some((k) => (t > 0.5 || free[k]) && near[k]!.containsPoint(spots[i]!)));
  };
  // Hundreds of ways are tried, most of them blocked early on, so each is followed only as far as the first thing it hits.
  const follow = (curve: THREE.Curve<THREE.Vector3>, within: THREE.Vector3[], exit: Exit): number | null => {
    const by = beside(within, exit).map((k) => near[k]!);
    const roll = rollFor(curve, plug.row, exit.along);
    const left = by.map((b) => !b.containsPoint(from));
    const touched = by.map(() => false);
    let i = -1;
    for (const { p, u, v } of steps(curve, plug.row, roll)) {
      if (++i === 0) continue;
      const out = (wide + (half - wide) * THREE.MathUtils.smoothstep(i / STEPS, 0, 0.35)) * closed(i / STEPS, exit.long, half * 2);
      touched.fill(false);
      for (const a of ACROSS)
        for (const b of FACES) {
          q.copy(p).addScaledVector(u, a * out).addScaledVector(v, b * thick);
          // The last of it is in the hole, at the tray.
          if (i < STEPS - 2 && (!s.bounds.containsPoint(q) || (exit.into && q.dot(exit.out!) < exit.at.dot(exit.out!)))) return null;
          for (let k = 0; k < by.length; k++) {
            if (!by[k]!.containsPoint(q)) continue;
            if (left[k]) return null;
            touched[k] = true;
          }
        }
      for (let k = 0; k < by.length; k++) if (!touched[k]) left[k] = true;
    }
    return roll;
  };
  if (flat) {
    // How far each hole is out of line with the plug: none for a straight way, else the least first.
    const off = (e: Exit) => q.copy(e.at).sub(from).dot(plug.row);
    const line = exits.filter((e) => Math.abs((e.out ?? Z).dot(plug.row)) < 0.1 && Math.abs(off(e)) < (flat === 'sway' ? 130 : 0.5));
    // Of the clear ones the shortest wins, with the least pull to one side and the least turning over.
    let best: ReturnType<typeof wayFor> = null;
    let least = Infinity;
    for (const [i, exit] of line.entries()) {
      // The rest of an exit's ways are passed over once one is clear, so each exit counts from its own number.
      turn = i * 100;
      const side = plug.row.clone().multiplyScalar(off(exit));
      for (const { curve, within } of flatWays(from, go, exit.at.clone().sub(side), exit.out ?? Z)) {
        const way = flat === 'sway' ? new Sway(curve, side) : curve;
        const roll = fits(way, flat === 'sway' ? [...within, ...within.map((v) => v.clone().add(side))] : within, exit);
        if (roll === null) continue;
        const cost = way.getLength() + side.length() * 1.5 + Math.abs(roll) * 70;
        if (cost < least) [best, least] = [{ curve: way, exit, roll }, cost];
        break;
      }
    }
    return best;
  }
  // Only as far out as the glass allows.
  const arms = [18, 26, 12, 34, 8, 5].filter((d) => s.bounds.containsPoint(q.copy(from).addScaledVector(go, d + thick)));
  for (const exit of exits) {
    const to = exit.at;
    // Up from below: out over the card's edge, straight down past it, and in under it to the hole.
    if (exit.under !== undefined) {
      // Out of the card's far end it turns down there, clear of the card.
      const endways = Math.abs(plug.out.x) > 0.7;
      for (const x of endways ? [null, to.x] : [from.x, THREE.MathUtils.lerp(from.x, to.x, 0.4), to.x])
        for (const arm of arms)
          for (const radius of [60, 36, 20]) {
            const a = from.clone().addScaledVector(go, arm);
            const b = a.clone().setX(x ?? a.x).setY(exit.out ? Math.max(exit.under, to.y + 8) : to.y);
            const pts = [from, a, b, ...(exit.out ? [to.clone().setY(b.y)] : []), to];
            const c = bent(pts, arm * 1.4, radius);
            const roll = fits(c, pts, exit);
            if (roll !== null) return { curve: c, exit, roll };
          }
      continue;
    }
    for (const arm of [34, 26, 46, 20, 60, 12]) {
      const gap = from.distanceTo(to);
      for (const back of [0.45, 0.3, 0.65, 0.9, 1.2, 1.5]) {
        const c = new THREE.CubicBezierCurve3(from, from.clone().addScaledVector(go, Math.min(arm, gap * 0.6)), to.clone().addScaledVector(exit.out ?? Z, Math.max(22, gap * back)), to);
        const roll = fits(c, [c.v0, c.v1, c.v2, c.v3], exit);
        if (roll !== null) return { curve: c, exit, roll };
      }
    }
  }
  return null;
}

/** A box between two corners given in a frame (origin o, axes a, b, c). */
function boxIn(o: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, w: number, d: number, h0: number, h1: number, shift = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, d, h1 - h0);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(a, b, c).setPosition(o.clone().addScaledVector(a, shift).addScaledVector(c, (h0 + h1) / 2)));
  return g;
}

/** A flat rounded slot of this size, with its own hole when `ring` is given, `up` mm thick, lying in x and y. */
function slot(w: number, h: number, up: number, ring = 0): THREE.BufferGeometry {
  const path = <T extends THREE.Path>(p: T, a: number, b: number): T => {
    const r = Math.min(a, b) / 2;
    p.absarc(a / 2 - r, b / 2 - r, r, 0, Math.PI / 2, false);
    p.absarc(-a / 2 + r, b / 2 - r, r, Math.PI / 2, Math.PI, false);
    p.absarc(-a / 2 + r, -b / 2 + r, r, Math.PI, Math.PI * 1.5, false);
    p.absarc(a / 2 - r, -b / 2 + r, r, Math.PI * 1.5, Math.PI * 2, false);
    return p;
  };
  const s = path(new THREE.Shape(), w, h);
  if (ring) s.holes.push(path(new THREE.Path(), w - ring * 2, h - ring * 2));
  return new THREE.ExtrudeGeometry(s, { depth: up, bevelEnabled: false, curveSegments: 6 });
}

/** A way carried on straight through an opening in the tray, or in behind a cover: the way itself, step for step, up to `end`. */
class Onward extends THREE.Curve<THREE.Vector3> {
  readonly end: number;
  private readonly to: THREE.Vector3;
  private readonly past: THREE.Vector3;
  constructor(private readonly way: THREE.Curve<THREE.Vector3>, obstacles: THREE.Box3[], out = Z) {
    super();
    this.to = way.getPoint(1);
    // Less far where something stands close behind.
    const tail = [TAIL, 8, 3].find((d) => !obstacles.some((b) => b.distanceToPoint(this.to.clone().addScaledVector(out, -d)) < 8)) ?? 1;
    this.past = this.to.clone().addScaledVector(out, -tail);
    this.end = way.getLength() / (way.getLength() + tail);
  }
  override getPoint(t: number, o = new THREE.Vector3()): THREE.Vector3 {
    return t <= this.end ? this.way.getPoint(t / this.end, o) : o.lerpVectors(this.to, this.past, (t - this.end) / (1 - this.end));
  }
}

/** `even`: for a Strimer, only the ways that keep its band even. */
export function buildCable(plug: CablePlug, exits: Exits, space: CableSpace, even = false): Cable | null {
  // A Strimer is a stiff flat band, so the ways that don't pull it sideways come first, then those that ease over evenly,
  // and of each the ones without a sharp bend.
  const smooth: [number, ('straight' | 'sway')?][] = [[20, 'straight'], [12, 'straight'], [7, 'straight'], [20, 'sway'], [12, 'sway']];
  const tiers = plug.strip ? [...smooth, ...(even ? [] : ([[26], [15], [0]] as typeof smooth))] : ([[0]] as typeof smooth);
  let way: ReturnType<typeof wayFor> = null;
  // Close to the glass the plug is pushed right home and the wires turn at once.
  for (const p of [plug, { ...plug, tall: plug.tall - 6 }]) {
    const tried: Tried = new Map();
    for (const [gentle, flat] of tiers) if ((way ??= wayFor(p, exits, space, gentle, flat, tried))) break;
    plug = p;
    if (way) break;
  }
  if (!way) return null;
  const { exit, roll } = way;
  const on = exit.real && !exit.into ? new Onward(way.curve, space.obstacles, exit.out) : null;
  if (on) way.curve = on;
  const end = on?.end ?? 1;
  const { curve } = way;
  const width = ribbonWidth(plug);
  // Closed up where the opening is shorter than the ribbon is wide: `u` is how far one millimetre across it goes.
  const fr = frames(curve, plug.row, roll, end).map((f, i) => ({ ...f, u: f.u.multiplyScalar(closed(i / STEPS / end, exit.long, width)) }));
  const pitch = PACK * plug.r;
  const packed = evenly(plug.cols.length, pitch);
  const deep = evenly(plug.rows, pitch);
  if (plug.strip) return strimer(plug, plug.strip, way, fr);
  const wires: THREE.BufferGeometry[] = [];
  plug.cols.forEach((c0, i) =>
    deep.forEach((d, j) => {
      const pts = fr.map(({ p, u, v }, k) => {
        const t = k / STEPS;
        // Gathered from the plug's spacing within the first third; each wire bows a little of its own.
        const g = THREE.MathUtils.smoothstep(t, 0, 0.35);
        const bow = Math.sin(t * Math.PI) * plug.r * 0.35 * Math.sin(i * 2.4 + j * 1.7);
        return p.clone().addScaledVector(u, c0 + (packed[i]! - c0) * g).addScaledVector(v, d + bow);
      });
      wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), STEPS, plug.r, 6, false));
    }),
  );
  const side = new THREE.Vector3().crossVectors(plug.out, plug.row);
  // Each plug is a shell in its socket with a slimmer collar and the clip on one side.
  const plugs = plug.shells.flatMap((s) => [
    boxIn(plug.at, plug.row, side, plug.out, s.w, s.d, -2, plug.tall - 3, s.at),
    boxIn(plug.at, plug.row, side, plug.out, s.w - 1.4, s.d - 1.4, plug.tall - 3, plug.tall, s.at),
    boxIn(plug.at.clone().addScaledVector(side, s.d / 2 + 0.8), plug.row, side, plug.out, 5, 1.6, 0, plug.tall - 1, s.at),
  ]);
  const boxes = Array.from({ length: 11 }, (_, i) => new THREE.Box3().setFromCenterAndSize(curve.getPoint((i + 1) / 12), new THREE.Vector3(14, 14, 14)));
  return { wires: mergeAll(wires), plugs: mergeAll(plugs), ...holeFor(plug, exit, fr), boxes, curve };
}

/** The rubber-edged hole a cable goes into, unless it is one of the case's own. */
function holeFor(plug: CablePlug, exit: Exit, fr: Frame[]): Pick<Cable, 'grommet' | 'hole'> {
  if (exit.real) return { grommet: null, hole: null };
  // The hole lies along the ribbon's row where it reaches the tray.
  const end = fr[STEPS]!;
  const n = exit.out ?? new THREE.Vector3(0, 0, 1);
  const u = end.u.clone().addScaledVector(n, -end.u.dot(n)).normalize();
  const w = ribbonWidth(plug) + (plug.strip ? 5 : 9);
  const h = Math.max(15, plug.strip ? 0 : plug.rows * PACK * plug.r + 8);
  const lie = new THREE.Matrix4().makeBasis(u, new THREE.Vector3().crossVectors(n, u), n);
  const at = (g: THREE.BufferGeometry, up: number) => g.applyMatrix4(lie.clone().setPosition(end.p.clone().addScaledVector(n, up)));
  return { grommet: at(slot(w + 5, h + 5, 1.6, 2.6), 0), hole: at(slot(w, h, 0.3), 0.1) };
}

/** A Strimer on its way: round light guides side by side on the outside of the bend, the white cable under them. */
function strimer(plug: CablePlug, s: Strip, { curve, exit }: { curve: THREE.Curve<THREE.Vector3>; exit: Exit }, fr: Frame[]): Cable {
  // The lights face out of the bend, as in the maker's pictures. A straight run, or an even S, has them to the glass.
  const turned = fr.slice(1, -1).reduce((n, f, i) => n + f.p.clone().multiplyScalar(-2).add(fr[i]!.p).add(fr[i + 2]!.p).dot(f.v) / Math.max(1, fr[i + 2]!.p.distanceTo(f.p)), 0);
  const out = (Math.abs(turned) > 0.5 ? -turned : fr[Math.round(STEPS / 2)]!.v.z) < 0 ? -1 : 1;
  const len = curve.getLength();
  const guides: THREE.BufferGeometry[] = [];
  const R = GUIDE * 0.46;
  const ARC = 8;
  for (const c of evenly(s.guides, GUIDE)) {
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    fr.forEach(({ p, u, v }, i) => {
      for (let j = 0; j <= ARC; j++) {
        // The near half of a round rod, with a little of its sides.
        const a = -0.35 + (Math.PI + 0.7) * (j / ARC);
        const n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, out * Math.sin(a));
        const q = p.clone().addScaledVector(u, c).addScaledVector(v, out * (BAND - R)).addScaledVector(n, R);
        pos.push(q.x, q.y, q.z);
        nor.push(n.x, n.y, n.z);
        uv.push(((i / STEPS) * len) / 280, j / ARC);
        if (i === STEPS || j === ARC) continue;
        const k = i * (ARC + 1) + j;
        const [b, d, e] = [k + 1, k + ARC + 1, k + ARC + 2];
        idx.push(...(out > 0 ? [k, b, d, b, e, d] : [k, d, b, b, d, e]));
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    guides.push(g);
  }
  const along = (at: number, off: number, r: number) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fr.map(({ p, u, v }) => p.clone().addScaledVector(u, at).addScaledVector(v, out * off))), STEPS, r, 6, false);
  const wires = evenly(s.guides + 2, (GUIDE * s.guides - 2) / (s.guides + 1)).map((c) => along(c, -1.9, 1.95));
  const side = new THREE.Vector3().crossVectors(plug.out, plug.row);
  const plugs = plug.shells.map((q) => boxIn(plug.at, plug.row, side, plug.out, q.w, q.d, -2, plug.tall - (plug.leave ? 0 : 2), q.at));
  // Clear combs hold the guides together along the way, a short lip showing either side.
  const combs = [1 / 3, 2 / 3].flatMap((t) => {
    const f = fr[Math.round(t * STEPS)]!;
    const n = new THREE.Vector3().crossVectors(f.u, f.v);
    return [-1, 1].map((e) => boxIn(f.p.clone().addScaledVector(f.u, (e * (ribbonWidth(plug) + 1.6)) / 2), f.u, f.v, n, 1.6, BAND * 2 + 0.6, -4, 4));
  });
  const boxes = fr.filter((_, i) => i > 1 && i % 2 === 0).map(({ p, u }) => new THREE.Box3().setFromPoints([-1, 1].map((e) => p.clone().addScaledVector(u, (e * ribbonWidth(plug)) / 2))).expandByScalar(BAND + 1));
  return { wires: mergeAll(wires), plugs: mergeAll(plugs), lights: mergeAll(guides), clips: mergeAll(clipOf(plug, s)), combs: mergeAll(combs), ...holeFor(plug, exit, fr), boxes, curve };
}

/** The clip that closes over the guides behind the plug, its lid a little narrower than its body. */
function clipOf(plug: CablePlug, s: Strip): THREE.BufferGeometry[] {
  const go = leaving(plug);
  const [w, th, deep] = s.clip;
  const o = plug.at.clone().addScaledVector(plug.out, plug.tall);
  const h0 = clipFrom(plug);
  const across = new THREE.Vector3().crossVectors(go, plug.row);
  return [boxIn(o, plug.row, across, go, w, th - 1.2, h0, h0 + deep), boxIn(o, plug.row, across, go, w - 8, th, h0 + 1.5, h0 + deep - 1.5)];
}

function mergeAll(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts)!;
  for (const p of parts) p.dispose();
  return g;
}

/** Plug shapes: the wires' columns 4.2 mm apart in full-size plugs, 3 mm in the 16-pin. */
export function atxPlug(at: THREE.Vector3, out: THREE.Vector3, row: THREE.Vector3, pins: number): CablePlug {
  const n = pins / 2;
  return { at, out, row, shells: [{ at: 0, w: n * 4.2 + 1.4, d: 9.8 }], cols: evenly(n, 4.2), rows: 2, tall: 15, r: 1.6 };
}
/** The graphics card's: one 16-pin, or one to three 8-pins side by side 24 mm apart. */
export function gpuPlug(at: THREE.Vector3, out: THREE.Vector3, row: THREE.Vector3, plugs: string): CablePlug {
  if (plugs === '16pin') return { at, out, row, shells: [{ at: 0, w: 20, d: 8.6 }], cols: evenly(6, 3), rows: 2, tall: 17, r: 1.4 };
  const each = evenly(Number(plugs[0]), 24);
  return { at, out, row, shells: each.map((x) => ({ at: x, w: 18.4, d: 9.6 })), cols: each.flatMap((x) => evenly(4, 4.2).map((c) => x + c)), rows: 2, tall: 15, r: 1.6 };
}

/** The same plug on a Strimer. `leave`: the way the band goes from a plug that turns a corner. */
export function strimerPlug(p: CablePlug, s: Strimer, leave?: THREE.Vector3): CablePlug {
  // The Plus V2 is 8 mm thick over everything, clips too; the Wireless has a deeper clip close behind the plug.
  const clip: Strip['clip'] = [s.w, s.series === 'wireless' ? Math.min(s.th, 15) : 9.4, s.series === 'wireless' ? 15.6 : 13];
  if (leave) return { ...p, strip: { guides: s.guides, clip }, leave, tall: 21, shells: [{ at: 0, w: 21, d: 12 }] };
  return { ...p, strip: { guides: s.guides, clip } };
}
