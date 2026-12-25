/**
 * The power cables every finished build shows: the 24-pin into the board, the processor's 8-pin at the top, and the
 * graphics card's own. Each is a ribbon of separate sleeved wires that leaves its plug square, bends over and goes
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

/** Where a cable may go through the tray, best first. */
export type Exits = THREE.Vector3[];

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
  /** The hole's rubber edge, and the dark opening in it. */
  grommet: THREE.BufferGeometry;
  hole: THREE.BufferGeometry;
  /** Middle line, for the tests. */
  curve: THREE.CubicBezierCurve3;
}

const STEPS = 26;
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
/** Directions across the ribbon at each step, one after the other: along its row, turned with the curve without twisting. */
function* steps(curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3): Generator<Frame> {
  let t0 = curve.getTangent(0);
  let u = row.clone();
  const q = new THREE.Quaternion();
  for (let i = 0; i <= STEPS; i++) {
    const p = curve.getPoint(i / STEPS);
    const t = curve.getTangent(i / STEPS);
    u = u.clone().applyQuaternion(q.setFromUnitVectors(t0, t));
    u.addScaledVector(t, -u.dot(t)).normalize();
    yield { p, u, v: new THREE.Vector3().crossVectors(t, u) };
    t0 = t;
  }
}
const frames = (curve: THREE.Curve<THREE.Vector3>, row: THREE.Vector3) => [...steps(curve, row)];

/** The clear way for a cable from its plug to one of the exits, or null when every way is blocked. */
function wayFor(plug: CablePlug, exits: Exits, s: CableSpace): THREE.CubicBezierCurve3 | null {
  const from = plug.at.clone().addScaledVector(plug.out, plug.tall);
  const half = (plug.cols.length * PACK * plug.r) / 2;
  /** Half the row of plugs, which the wires leave at that width. */
  const wide = Math.max(half, plug.cols[plug.cols.length - 1]! + plug.r);
  const thick = (plug.rows * PACK * plug.r) / 2;
  // The part the plug sits in doesn't count until the cable is clear of it. Any other part over the plug blocks it.
  const near = s.obstacles.map((b) => b.clone().expandByScalar(1.5));
  const free = s.obstacles.map((b) => !s.own.has(b));
  if (near.some((b, k) => free[k] && b.containsPoint(from))) return null;
  const q = new THREE.Vector3();
  const reach = new THREE.Box3();
  // Hundreds of ways are tried, most of them blocked early on, so each is followed only as far as the first thing it hits.
  const fits = (curve: THREE.CubicBezierCurve3) => {
    // The curve stays within its four points, so parts away from those can't be touched.
    reach.setFromPoints([curve.v0, curve.v1, curve.v2, curve.v3]).expandByScalar(wide + thick);
    const by = near.filter((b) => b.intersectsBox(reach));
    const left = by.map((b) => !b.containsPoint(from));
    const touched = by.map(() => false);
    let i = -1;
    for (const { p, u, v } of steps(curve, plug.row)) {
      if (++i === 0) continue;
      const out = wide + (half - wide) * THREE.MathUtils.smoothstep(i / STEPS, 0, 0.35);
      touched.fill(false);
      for (const a of ACROSS)
        for (const b of FACES) {
          q.copy(p).addScaledVector(u, a * out).addScaledVector(v, b * thick);
          // The last of it is in the hole, at the tray.
          if (i < STEPS - 2 && !s.bounds.containsPoint(q)) return false;
          for (let k = 0; k < by.length; k++) {
            if (!by[k]!.containsPoint(q)) continue;
            if (left[k]) return false;
            touched[k] = true;
          }
        }
      for (let k = 0; k < by.length; k++) if (!touched[k]) left[k] = true;
    }
    return true;
  };
  for (const to of exits)
    for (const arm of [34, 26, 46, 20, 60, 12]) {
      const gap = from.distanceTo(to);
      for (const back of [0.45, 0.3, 0.65, 0.9, 1.2]) {
        const c = new THREE.CubicBezierCurve3(from, from.clone().addScaledVector(plug.out, Math.min(arm, gap * 0.6)), to.clone().addScaledVector(Z, Math.max(22, gap * back)), to);
        if (fits(c)) return c;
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
  let curve = wayFor(plug, exits, space);
  if (!curve) curve = wayFor((plug = { ...plug, tall: plug.tall - 6 }), exits, space);
  if (!curve) return null;
  const fr = frames(curve, plug.row);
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
  // The hole lies along the ribbon's row where it reaches the tray.
  const end = fr[STEPS]!;
  const turn = Math.atan2(end.u.y, end.u.x);
  const w = plug.cols.length * pitch + 9;
  const h = Math.max(15, plug.rows * pitch + 8);
  const at = (g: THREE.BufferGeometry, up: number) => g.rotateZ(turn).translate(end.p.x, end.p.y, end.p.z + up);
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
