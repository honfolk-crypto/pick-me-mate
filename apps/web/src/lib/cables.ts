/**
 * The power cables every finished build shows: the 24-pin into the board, the processor's 8-pin at the top, and the
 * graphics card's own, which comes up from below the card. Each is a ribbon of separate sleeved wires that leaves its plug square, bends over and goes
 * through a rubber-edged hole in the tray, where the rest of the run is hidden.
 *
 * The plugs sit where the board and the card really have their sockets; the way each cable bends is typical, not any
 * one builder's. A cable with no clear way to the tray past the other parts is left out rather than drawn through them.
 *
 * Works in the 3D model's space (mm): x to the front of the case, y up, z to the glass.
 */
import * as THREE from 'three';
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
}

/** Where a cable may go through the tray or the power supply's cover. */
export interface Exit {
  at: THREE.Vector3;
  /** The way it faces: out of the tray unless given. */
  out?: THREE.Vector3;
  /** The long way of the opening, which the ribbon turns to lie along; as it comes when left out. */
  along?: THREE.Vector3;
  /** One of the case's own openings; elsewhere a hole is drawn. */
  real?: boolean;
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
  /** Middle line, for the tests. */
  curve: THREE.Curve<THREE.Vector3>;
}

const STEPS = 36;
/** Where a ribbon is checked: across its width, and on both faces. */
const ACROSS = [-1, -0.6, -0.2, 0.2, 0.6, 1];
const FACES = [-1, 1];
const Z = new THREE.Vector3(0, 0, 1);

/** Wires lie closer together than they leave the plug: this far apart, in wire radii. */
const PACK = 2.15;

const evenly = (n: number, pitch: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch);

interface Frame {
  p: THREE.Vector3;
  u: THREE.Vector3;
  v: THREE.Vector3;
}
/** Directions across the ribbon at each step, one after the other: along its row, turned with the curve without
 * twisting, but for `roll` over its last two thirds. */
function* steps(curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, roll = 0): Generator<Frame> {
  let t0 = curve.getTangent(0);
  let u = row.clone();
  const q = new THREE.Quaternion();
  for (let i = 0; i <= STEPS; i++) {
    const p = curve.getPoint(i / STEPS);
    const t = curve.getTangent(i / STEPS);
    u = u.clone().applyQuaternion(q.setFromUnitVectors(t0, t));
    u.addScaledVector(t, -u.dot(t)).normalize();
    const lie = roll ? u.clone().applyAxisAngle(t, roll * THREE.MathUtils.smoothstep(i / STEPS, 0.3, 0.95)) : u;
    yield { p, u: lie, v: new THREE.Vector3().crossVectors(t, lie) };
    t0 = t;
  }
}
const frames = (curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, roll = 0) => [...steps(curve, row, roll)];
/** How far a ribbon has to roll to lie along an opening. */
function rollFor(curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3, along?: THREE.Vector3): number {
  if (!along) return 0;
  const { u, v } = frames(curve, row)[STEPS]!;
  const a = Math.atan2(along.dot(v), along.dot(u));
  return a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a;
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
    path.add(new THREE.LineCurve3(last, from));
    const turn = new THREE.QuadraticBezierCurve3(from, b, to);
    // Measured at every try, and 200 steps would be most of the work.
    turn.arcLengthDivisions = 8;
    path.add(turn);
    last = to;
  }
  path.add(new THREE.LineCurve3(last, pts[n - 1]!));
  return path;
}

/** The clear way for a cable from its plug to one of the exits, or null when every way is blocked. */
function wayFor(plug: CablePlug, exits: Exits, s: CableSpace): { curve: THREE.Curve<THREE.Vector3>; exit: Exit; roll: number } | null {
  const from = plug.at.clone().addScaledVector(plug.out, plug.tall);
  const half = (plug.cols.length * PACK * plug.r) / 2;
  /** Half the row of plugs, which the wires leave at that width. */
  const wide = Math.max(half, plug.cols[plug.cols.length - 1]! + plug.r);
  const thick = (plug.rows * PACK * plug.r) / 2;
  // The part the plug sits in doesn't count until the cable is clear of it. Any other part over the plug blocks it.
  const near = s.obstacles.map((b) => b.clone().expandByScalar(1.5));
  const mine = new Set(near.filter((_, k) => s.own.has(s.obstacles[k]!)));
  const free = s.obstacles.map((b) => !s.own.has(b));
  if (near.some((b, k) => free[k] && b.containsPoint(from))) return null;
  const q = new THREE.Vector3();
  const reach = new THREE.Box3();
  // Hundreds of ways are tried, most of them blocked early on, so each is followed only as far as the first thing it hits.
  const fits = (curve: THREE.Curve<THREE.Vector3>, within: THREE.Vector3[], exit: Exit): number | null => {
    // The curve stays within the points it is drawn from, so parts away from those can't be touched.
    reach.setFromPoints(within).expandByScalar(wide + thick);
    const by = near.filter((b, k) => b.intersectsBox(reach) && !exit.into?.has(s.obstacles[k]!));
    // Its middle line first: most ways fail there already.
    for (const t of [0.25, 0.4, 0.55, 0.7, 0.8, 0.9]) {
      curve.getPoint(t, q);
      if (!s.bounds.containsPoint(q) || by.some((b) => b.containsPoint(q) && (t > 0.5 || !mine.has(b)))) return null;
    }
    const roll = rollFor(curve, plug.row, exit.along);
    const left = by.map((b) => !b.containsPoint(from));
    const touched = by.map(() => false);
    let i = -1;
    for (const { p, u, v } of steps(curve, plug.row, roll)) {
      if (++i === 0) continue;
      const out = wide + (half - wide) * THREE.MathUtils.smoothstep(i / STEPS, 0, 0.35);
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
  // Only as far out as the glass allows.
  const arms = [18, 26, 12, 34, 8, 5].filter((d) => s.bounds.containsPoint(q.copy(from).addScaledVector(plug.out, d + thick)));
  for (const exit of exits) {
    const to = exit.at;
    // Up from below: out over the card's edge, straight down past it, and in under it to the hole.
    if (exit.under !== undefined) {
      // Out of the card's far end it turns down there, clear of the card.
      const endways = Math.abs(plug.out.x) > 0.7;
      for (const x of endways ? [null, to.x] : [from.x, THREE.MathUtils.lerp(from.x, to.x, 0.4), to.x])
        for (const arm of arms)
          for (const radius of [60, 36, 20]) {
            const a = from.clone().addScaledVector(plug.out, arm);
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
        const c = new THREE.CubicBezierCurve3(from, from.clone().addScaledVector(plug.out, Math.min(arm, gap * 0.6)), to.clone().addScaledVector(exit.out ?? Z, Math.max(22, gap * back)), to);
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

export function buildCable(plug: CablePlug, exits: Exits, space: CableSpace): Cable | null {
  // Close to the glass the plug is pushed right home and the wires turn at once.
  let way = wayFor(plug, exits, space);
  if (!way) way = wayFor((plug = { ...plug, tall: plug.tall - 6 }), exits, space);
  if (!way) return null;
  const { curve, exit, roll } = way;
  const fr = frames(curve, plug.row, roll);
  const pitch = PACK * plug.r;
  const packed = evenly(plug.cols.length, pitch);
  const deep = evenly(plug.rows, pitch);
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
  if (exit.real) return { wires: mergeAll(wires), plugs: mergeAll(plugs), grommet: null, hole: null, curve };
  // The hole lies along the ribbon's row where it reaches the tray.
  const end = fr[STEPS]!;
  const n = exit.out ?? new THREE.Vector3(0, 0, 1);
  const u = end.u.clone().addScaledVector(n, -end.u.dot(n)).normalize();
  const w = plug.cols.length * pitch + 9;
  const h = Math.max(15, plug.rows * pitch + 8);
  const lie = new THREE.Matrix4().makeBasis(u, new THREE.Vector3().crossVectors(n, u), n);
  const at = (g: THREE.BufferGeometry, up: number) => g.applyMatrix4(lie.clone().setPosition(end.p.clone().addScaledVector(n, up)));
  return { wires: mergeAll(wires), plugs: mergeAll(plugs), grommet: at(slot(w + 5, h + 5, 1.6, 2.6), 0), hole: at(slot(w, h, 0.3), 0.1), curve };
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
