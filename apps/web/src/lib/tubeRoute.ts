/**
 * Routes AIO tubes from the radiator to the pump around the other parts, the way a builder lays them: out of the end
 * tank, through the open space of the case, and into the side of the pump that has a clear way in.
 *
 * Works in the 3D model's space (mm). The space inside the case is cut into a grid of small cubes; cubes within reach
 * of a part (or outside the case) are blocked, and the shortest way through the free cubes is found (A*). The path is
 * then straightened where it can see past corners, and its corners are rounded off like a real tube's bend.
 */
import * as THREE from 'three';

export interface TubeRouteInput {
  /** Where the tubes leave the radiator's end tank, and the way they point out of it. */
  start: THREE.Vector3;
  startDir: THREE.Vector3;
  /** Centre of the pump block, at the height off the board where the tubes plug in. */
  pump: THREE.Vector3;
  /** How far the block's faces are from `pump` along x and along y: the fittings stand out of them. */
  pumpFace: PumpFace;
  /**
   * How far the tubes run straight out of the tank before they may turn (default 22 mm). Tubes leaving a top radiator
   * hang down most of the way to the pump before swinging across, as real tubes do under their own weight; the run is
   * cut short where a part is in the way.
   */
  startArm?: number;
  /** The sides of the pump its fittings can stand on, where the maker's design leaves only some (default: all four). */
  pumpSides?: readonly PumpSide[];
  /** Come in through elbows, as the swivel fittings of real pumps are turned where parts stand close beside the pump. */
  elbow?: boolean;
  /** The open space inside the case that tubes may use. */
  bounds: THREE.Box3;
  /** Parts the tubes must stay clear of. */
  obstacles: THREE.Box3[];
}

export interface TubeRoute {
  /** The centre line of the pair of tubes, from the tank to the pump fitting. */
  points: THREE.Vector3[];
  /** The way the tubes come into their fittings, pointing out of them. */
  pumpSide: THREE.Vector3;
  /** The side of the pump the fittings stand on: pumpSide itself, unless they are elbows. */
  port: THREE.Vector3;
  /** True where the centre line keeps the pair clear of the parts (for rounding the route's corners). */
  clear: (p: THREE.Vector3) => boolean;
  /** How far (mm) the centre line keeps from the parts: 15 with room to spare, 7 in a tight spot. */
  room: number;
  /** The parts and the open space the route was found in, for settling the tubes in it (settleTube). */
  parts: THREE.Box3[];
  bounds: THREE.Box3;
}

const CELL = 8;
/** How far a tube fitting stands out of the pump block's face; the tube starts at its tip. */
export const FITTING_LEN = 10;
/** An elbow fitting: how far its upright leg stands off the pump block, and how far off the port's height it ends. */
export const ELBOW_OUT = 9;
const ELBOW_UP = 11;
/** A side of the pump: towards the case's front, the top, the back or the bottom. */
export type PumpSide = 'front' | 'top' | 'back' | 'bottom';
const SIDES: Record<PumpSide, THREE.Vector3> = { back: new THREE.Vector3(-1, 0, 0), top: new THREE.Vector3(0, 1, 0), front: new THREE.Vector3(1, 0, 0), bottom: new THREE.Vector3(0, -1, 0) };
export const sideVector = (s: PumpSide) => SIDES[s].clone();
/** From the pump's middle to its sides: along x and y, and along -x and -y where those differ. */
export type PumpFace = [number, number] | [number, number, number, number];
export const faceOn = (f: PumpFace, side: THREE.Vector3): number => (side.x ? (side.x < 0 ? f[2] : undefined) ?? f[0] : (side.y < 0 ? f[3] : undefined) ?? f[1]);
/** The straight run square into the fitting before the tube may bend. */
const IN_ARM = 12;
/** Straight run out of the tank and into the pump before the tubes may bend. */
const ARM = 22;
/** How far towards the glass a rising run into the pump climbs. */
const RISE = 30;
/** How far the centre line keeps from parts: half the spread of the pair (9 mm) plus a tube's radius (6 mm). */
const CLEAR = [15, 11, 7];

/**
 * The ways round, the shortest first and then the shortest into each other side of the pump that is as roomy, so the
 * caller can pick the one the tubes lie easiest in. Empty when nothing gets through.
 */
export function routeTubes(r: TubeRouteInput): TubeRoute[] {
  const dir = r.startDir.clone().normalize();
  const blocked = (v: THREE.Vector3, reach = 8) => !r.bounds.containsPoint(v) || r.obstacles.some((b) => b.distanceToPoint(v) < reach);
  let arm = Math.max(ARM, r.startArm ?? ARM);
  while (arm > ARM) {
    const end = r.start.clone().addScaledVector(dir, arm);
    let ok = !blocked(end);
    for (let k = ARM; ok && k < arm; k += 6) ok = !blocked(r.start.clone().addScaledVector(dir, k), 5); // beside the next fan's frame, a tube almost touches it
    if (ok) break;
    arm -= 10;
  }
  const a = r.start.clone().addScaledVector(dir, Math.max(ARM, arm));
  // A tank right behind the fans of the next position: the tubes come out past those fans' edge, leaning away from what
  // is beside them, before they turn.
  if (r.obstacles.some((b) => b.containsPoint(a))) {
    const lean = [dir.x, dir.y, dir.z].flatMap((v, i) => (Math.abs(v) > 0.5 ? [] : [new THREE.Vector3().setComponent(i, 1), new THREE.Vector3().setComponent(i, -1)]));
    const spots = [0, 8, 16, 24].flatMap((by) => [28, 34, 40, 46].flatMap((k) => lean.map((v) => r.start.clone().addScaledVector(dir, k).addScaledVector(v, by))));
    a.copy(spots.find((p) => !blocked(p)) ?? a);
  }
  // The pump takes tubes on any of its four sides; the route picks the one with the easiest way in.
  // Each side can be taken straight out, or rising towards the glass to clear tall memory or heatsinks beside the pump.
  const names = Object.keys(SIDES) as PumpSide[];
  const flat = names.map(sideVector);
  // Low fittings with a card close by have no room for that slant: there the tubes turn up steeply right outside the pump.
  const sides = [...flat, ...flat, ...flat];
  // Every way in ends with a straight run square into the fitting, level with it; a rising way in climbs towards the
  // glass on a slant before that.
  // Where the head reaches out over the fittings (a wide cap on a narrow block, a folded screen), that run carries on
  // until it is out from under it, or the way in would count as blocked by the pump itself.
  const head = r.obstacles.filter((b) => b.containsPoint(r.pump)).reduce((u, b) => u.union(b), new THREE.Box3());
  const over = (s: THREE.Vector3, at: THREE.Vector3) => (head.isEmpty() ? 0 : s.x + s.y > 0 ? head.max.dot(s) - at.dot(s) : head.min.dot(s) - at.dot(s));
  const up = new THREE.Vector3(0, 0, 1);
  const foot = sides.map((s) => r.pump.clone().addScaledVector(s, faceOn(r.pumpFace, s)));
  // An elbow stands clear of whatever part of the head reaches out over it.
  const fit = sides.map((s, i) => (r.elbow ? foot[i]!.clone().addScaledVector(s, Math.max(ELBOW_OUT, over(s, foot[i]!) + 7)).addScaledVector(up, ELBOW_UP) : foot[i]!.clone().addScaledVector(s, FITTING_LEN)));
  const mids = sides.map((s, i) => r.elbow ? fit[i]!.clone().addScaledVector(up, IN_ARM) : fit[i]!.clone().addScaledVector(s, Math.max(IN_ARM, over(s, fit[i]!) + FITTING_LEN + IN_ARM)));
  // Out of an elbow the tubes lean away from the head as they rise, or climb past the top of it first.
  const lean = (s: THREE.Vector3, i: number) => (i < 4 ? mids[i]!.clone().addScaledVector(s, 24).addScaledVector(up, 20) : mids[i]!.clone().addScaledVector(s, i < 8 ? 12 : 4).setZ(Math.max(mids[i]!.z + RISE, (head.isEmpty() ? 0 : head.max.z) + (i < 8 ? 0 : 16))));
  const goals = sides.map((s, i) => (r.elbow ? lean(s, i) : i < 4 ? mids[i]! : mids[i]!.clone().addScaledVector(s, i < 8 ? RISE : 0).add(new THREE.Vector3(0, 0, RISE))));
  // A side is usable only if the straight run into it is clear of every part but the pump itself (a tube's radius).
  const others = r.obstacles.filter((b) => !b.containsPoint(r.pump));
  const open = sides.map((_, i) => {
    if (r.pumpSides && !r.pumpSides.includes(names[i % 4]!)) return false;
    if (r.elbow && others.some((b) => b.distanceToPoint(fit[i]!.clone().addScaledVector(up, -ELBOW_UP)) < 6.5)) return false;
    for (let k = 1; k <= 16; k++) {
      const v = k <= 8 ? fit[i]!.clone().lerp(mids[i]!, k / 8) : mids[i]!.clone().lerp(goals[i]!, (k - 8) / 8);
      if (!r.bounds.containsPoint(v) || others.some((b) => b.distanceToPoint(v) < 7)) return false;
    }
    return true;
  });
  const routes: TubeRoute[] = [];
  const done = new Set<number>();
  for (const [clear, steep] of [...CLEAR.map((c) => [c, false] as const), ...CLEAR.map((c) => [c, true] as const)]) {
    if (!open.some((o, i) => o && i >= 8 === steep && !done.has(i % 4))) continue;
    const g = new Grid(r.bounds, r.obstacles, clear);
    const near = others.map((b) => b.clone().expandByScalar(Math.min(clear, 11)));
    const pump = r.obstacles.filter((b) => b.containsPoint(r.pump)).map((b) => b.clone().expandByScalar(5));
    const past = (p: THREE.Vector3) => r.bounds.containsPoint(p) && !near.some((b) => b.containsPoint(p)) && !pump.some((b) => b.containsPoint(p));
    for (;;) {
      const found = g.search(a, goals.map((q, i) => (open[i] && i >= 8 === steep && !done.has(i % 4) ? q : null)));
      if (!found) break;
      const { path, goal } = found;
      done.add(goal % 4);
      const pts = g.pull([r.start, a, ...path, ...(goal < 4 && !r.elbow ? [] : [goals[goal]!]), mids[goal]!, fit[goal]!]);
      routes.push({ points: tidy(pts, past), pumpSide: r.elbow ? up.clone() : sides[goal]!, port: sides[goal]!, clear: past, room: clear, parts: r.obstacles, bounds: r.bounds });
    }
    if (routes.length) break;
  }
  return routes;
}

/**
 * Drops the route's corners that only make a small detour (the grid path can step past the pump's way in and come
 * back), where the straight line past them stays clear. The arms at either end are kept.
 */
function tidy(pts: THREE.Vector3[], ok: (p: THREE.Vector3) => boolean): THREE.Vector3[] {
  const segOk = (a: THREE.Vector3, b: THREE.Vector3) => {
    const n = Math.ceil(a.distanceTo(b) / 4);
    for (let i = 1; i < n; i++) if (!ok(a.clone().lerp(b, i / n))) return false;
    return true;
  };
  const out = [...pts];
  for (let i = 2; i < out.length - 2; ) {
    if (segOk(out[i - 1]!, out[i + 1]!)) out.splice(i, 1);
    else i++;
  }
  return out;
}

class Grid {
  nx: number;
  ny: number;
  nz: number;
  o: THREE.Vector3;
  blocked: Uint8Array;
  boxes: THREE.Box3[];
  bounds: THREE.Box3;

  constructor(bounds: THREE.Box3, obstacles: THREE.Box3[], clear: number) {
    this.bounds = bounds;
    this.o = bounds.min.clone();
    const s = bounds.getSize(new THREE.Vector3());
    this.nx = Math.max(1, Math.ceil(s.x / CELL));
    this.ny = Math.max(1, Math.ceil(s.y / CELL));
    this.nz = Math.max(1, Math.ceil(s.z / CELL));
    this.blocked = new Uint8Array(this.nx * this.ny * this.nz);
    this.boxes = obstacles.map((b) => b.clone().expandByScalar(clear));
    // Keep clear of the case walls by the same distance.
    const inner = bounds.clone().expandByScalar(-clear);
    for (let k = 0; k < this.nz; k++)
      for (let j = 0; j < this.ny; j++)
        for (let i = 0; i < this.nx; i++) {
          const p = this.centre(i, j, k);
          if (!inner.containsPoint(p)) this.blocked[this.idx(i, j, k)] = 1;
        }
    for (const b of this.boxes) {
      const [i0, j0, k0] = this.cellOf(b.min, Math.ceil);
      const [i1, j1, k1] = this.cellOf(b.max, Math.floor);
      for (let k = Math.max(0, k0); k <= Math.min(this.nz - 1, k1); k++)
        for (let j = Math.max(0, j0); j <= Math.min(this.ny - 1, j1); j++)
          for (let i = Math.max(0, i0); i <= Math.min(this.nx - 1, i1); i++) this.blocked[this.idx(i, j, k)] = 1;
    }
  }

  idx(i: number, j: number, k: number) {
    return i + this.nx * (j + this.ny * k);
  }
  centre(i: number, j: number, k: number) {
    return new THREE.Vector3(this.o.x + (i + 0.5) * CELL, this.o.y + (j + 0.5) * CELL, this.o.z + (k + 0.5) * CELL);
  }
  /** The cell whose centre is the first one at or past p, rounding with `round` (ceil for a box's low corner). */
  cellOf(p: THREE.Vector3, round: (n: number) => number): [number, number, number] {
    return [round((p.x - this.o.x) / CELL - 0.5), round((p.y - this.o.y) / CELL - 0.5), round((p.z - this.o.z) / CELL - 0.5)];
  }
  near(p: THREE.Vector3): [number, number, number] {
    const c = (v: number, n: number) => Math.min(n - 1, Math.max(0, v));
    const [i, j, k] = this.cellOf(p, Math.round);
    return [c(i, this.nx), c(j, this.ny), c(k, this.nz)];
  }
  /** The free cell nearest to p, looking a few cells out. */
  free(p: THREE.Vector3, reach = 5): number | null {
    const [i0, j0, k0] = this.near(p);
    let best: number | null = null;
    let bd = Infinity;
    for (let r = 0; r <= reach && best === null; r++)
      for (let k = k0 - r; k <= k0 + r; k++)
        for (let j = j0 - r; j <= j0 + r; j++)
          for (let i = i0 - r; i <= i0 + r; i++) {
            if (i < 0 || j < 0 || k < 0 || i >= this.nx || j >= this.ny || k >= this.nz) continue;
            const id = this.idx(i, j, k);
            if (this.blocked[id]) continue;
            const d = this.centre(i, j, k).distanceToSquared(p);
            if (d < bd) [bd, best] = [d, id];
          }
    return best;
  }
  pos(id: number) {
    const i = id % this.nx;
    const j = Math.floor(id / this.nx) % this.ny;
    const k = Math.floor(id / (this.nx * this.ny));
    return this.centre(i, j, k);
  }

  /** Shortest way through free cells from a to whichever goal is nearest to reach. */
  search(a: THREE.Vector3, goals: (THREE.Vector3 | null)[]): { path: THREE.Vector3[]; goal: number } | null {
    // The tank may sit in a tight spot (under a shroud, beside fans): look further for open space to start from.
    const s = this.free(a, 12);
    // A goal counts only if a free cell lies right at it, so the last step to it stays clear.
    const gs = goals.map((g) => {
      const id = g ? this.free(g) : null;
      return id !== null && this.pos(id).distanceTo(g!) <= CELL * 1.2 ? id : null;
    });
    if (s === null || gs.every((g) => g === null)) return null;
    const goalOf = new Map<number, number>();
    gs.forEach((g, i) => g !== null && !goalOf.has(g) && goalOf.set(g, i));
    const gp = [...goalOf.keys()].map((g) => this.pos(g));
    const h = (id: number) => {
      const p = this.pos(id);
      return Math.min(...gp.map((q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(p.z - q.z)));
    };
    const n = this.blocked.length;
    const cost = new Float32Array(n).fill(Infinity);
    const from = new Int32Array(n).fill(-1);
    const heap = new Heap();
    cost[s] = 0;
    heap.push(s, h(s));
    const steps = [1, -1, this.nx, -this.nx, this.nx * this.ny, -this.nx * this.ny];
    while (heap.size) {
      const cur = heap.pop();
      if (goalOf.has(cur)) {
        const path: THREE.Vector3[] = [];
        for (let c = cur; c !== -1; c = from[c]!) path.push(this.pos(c));
        return { path: path.reverse(), goal: goalOf.get(cur)! };
      }
      const i = cur % this.nx;
      const j = Math.floor(cur / this.nx) % this.ny;
      for (let d = 0; d < 6; d++) {
        if ((d === 0 && i === this.nx - 1) || (d === 1 && i === 0) || (d === 2 && j === this.ny - 1) || (d === 3 && j === 0)) continue;
        const nb = cur + steps[d]!;
        if (nb < 0 || nb >= n || this.blocked[nb]) continue;
        // A small charge for changing direction keeps the path from zig-zagging.
        const prev = from[cur]!;
        const turn = prev !== -1 && cur - prev !== steps[d] ? CELL * 0.5 : 0;
        const c = cost[cur]! + CELL + turn;
        if (c < cost[nb]!) {
          cost[nb] = c;
          from[nb] = cur;
          heap.push(nb, c + h(nb));
        }
      }
    }
    return null;
  }

  /** True when the straight line from p to q stays clear of every part. */
  clear(p: THREE.Vector3, q: THREE.Vector3) {
    const n = Math.ceil(p.distanceTo(q) / 4);
    const v = new THREE.Vector3();
    for (let i = 1; i < n; i++) {
      v.lerpVectors(p, q, i / n);
      if (!this.bounds.containsPoint(v)) return false;
      for (const b of this.boxes) if (b.containsPoint(v)) return false;
    }
    return true;
  }

  /** Drops the points that a straight line can skip, keeping the first two and last two (the straight arms). */
  pull(pts: THREE.Vector3[]): THREE.Vector3[] {
    const out = [pts[0]!, pts[1]!];
    let i = 1;
    const last = pts.length - 2;
    while (i < last) {
      let j = last;
      while (j > i + 1 && !this.clear(pts[i]!, pts[j]!)) j--;
      out.push(pts[j]!);
      i = j;
    }
    out.push(pts[pts.length - 1]!);
    // Points closer than a few mm make kinks; merge them.
    return out.filter((p, k) => k === 0 || k === out.length - 1 || p.distanceTo(out[k - 1]!) > 3);
  }
}

/** A binary min-heap of cell ids. */
class Heap {
  ids: number[] = [];
  keys: number[] = [];
  get size() {
    return this.ids.length;
  }
  push(id: number, key: number) {
    const { ids, keys } = this;
    ids.push(id);
    keys.push(key);
    let i = ids.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (keys[p]! <= keys[i]!) break;
      [ids[p], ids[i]] = [ids[i]!, ids[p]!];
      [keys[p], keys[i]] = [keys[i]!, keys[p]!];
      i = p;
    }
  }
  pop(): number {
    const { ids, keys } = this;
    const top = ids[0]!;
    const id = ids.pop()!;
    const key = keys.pop()!;
    if (ids.length) {
      ids[0] = id;
      keys[0] = key;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < ids.length && keys[l]! < keys[m]!) m = l;
        if (r < ids.length && keys[r]! < keys[m]!) m = r;
        if (m === i) break;
        [ids[m], ids[i]] = [ids[i]!, ids[m]!];
        [keys[m], keys[i]] = [keys[i]!, keys[m]!];
        i = m;
      }
    }
    return top;
  }
}

/**
 * A smooth curve through a route's corners: straight runs joined by wide bends (up to `bend` mm), as a flexible tube
 * lies.
 */
export function roundedPath(pts: THREE.Vector3[], bend = 60, clear: (p: THREE.Vector3) => boolean = () => true): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cur = pts[0]!.clone();
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!;
    const a = pts[i - 1]!;
    const b = pts[i + 1]!;
    // The widest bend that still keeps clear of the parts the route went round (a wide bend cuts the corner).
    let q: THREE.QuadraticBezierCurve3 | null = null;
    for (const k of [1, 0.5, 0.25, 0.12, 0.05]) {
      const r = Math.min(bend * k, a.distanceTo(p) / 2, b.distanceTo(p) / 2);
      q = new THREE.QuadraticBezierCurve3(p.clone().addScaledVector(a.clone().sub(p).normalize(), r), p.clone(), p.clone().addScaledVector(b.clone().sub(p).normalize(), r));
      if (q.getPoints(8).every(clear)) break;
    }
    if (cur.distanceTo(q!.v0) > 0.01) path.add(new THREE.LineCurve3(cur, q!.v0));
    path.add(q!);
    cur = q!.v2;
  }
  path.add(new THREE.LineCurve3(cur, pts[pts.length - 1]!.clone()));
  return path;
}

/** The tightest a tube bends (mm, to its middle): a 12 mm hose kinks below about its own width. */
const TIGHTEST = 14;

/**
 * The two tubes of the pair, side by side along the centre curve, spread `spread` mm either side. At the tank they sit
 * across `atStart`; from there the pair is carried along the curve without twisting (each step turns it only as much as
 * the curve turns), as two tubes held together do, so they never wrap round each other in a tight bend, with one slow
 * roll over the whole length to sit across `atEnd` at the pump. Neither tube leaves `bounds` (the space inside the panels).
 */
export function tubePair(centre: THREE.Curve<THREE.Vector3>, atStart: THREE.Vector3, spread = 9, atEnd?: THREE.Vector3, bounds?: THREE.Box3, open = 0.7): [THREE.CatmullRomCurve3, THREE.CatmullRomCurve3] {
  const n = Math.max(12, Math.ceil(centre.getLength() / 6));
  const a: THREE.Vector3[] = [];
  const b: THREE.Vector3[] = [];
  let t = centre.getTangentAt(0).normalize();
  let side = atStart.clone().addScaledVector(t, -atStart.dot(t));
  if (side.lengthSq() < 0.05) side = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 0, 1));
  if (side.lengthSq() < 0.05) side = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0));
  side.normalize();
  const q = new THREE.Quaternion();
  const len = centre.getLength();
  // First the pair is carried along without twisting at all...
  const at = Array.from({ length: n + 1 }, (_, i) => {
    const p = centre.getPointAt(i / n);
    const way = centre.getTangentAt(i / n).normalize();
    side.applyQuaternion(q.setFromUnitVectors(t, way));
    side.addScaledVector(way, -side.dot(way)).normalize();
    t = way;
    return { p, way, side: side.clone() };
  });
  // ...then what is missing at the pump, where both tubes must meet their fittings, is made up as one slow roll on the
  // way there, done well before the pump so both show side by side through the glass (either tube fits either fitting,
  // so it is never more than a quarter turn).
  const turn = (from: THREE.Vector3, to: THREE.Vector3, way: THREE.Vector3) => {
    const e = to.clone().addScaledVector(way, -to.dot(way));
    if (e.lengthSq() < 0.1) return 0;
    const by = Math.atan2(new THREE.Vector3().crossVectors(from, e).dot(way), from.dot(e));
    return Math.abs(by) > Math.PI / 2 ? by - Math.sign(by) * Math.PI : by;
  };
  const roll = atEnd ? turn(at[n]!.side, atEnd, at[n]!.way) : 0;
  const rolled = (i: number) => roll * THREE.MathUtils.smootherstep((i / n) * len, 12, Math.max(len * 0.6, Math.min(len - 14, 120)));
  // Halfway along they lie most of the way to side by side as seen through the glass, rather than one hiding the other
  // (`open`: 0 leaves them as they come).
  const mid = at[Math.round(n / 2)]!;
  const show = turn(mid.side.clone().applyAxisAngle(mid.way, rolled(Math.round(n / 2))), new THREE.Vector3(-mid.way.y, mid.way.x, 0), mid.way) * open;
  for (let i = 0; i <= n; i++) {
    const { p, way, side } = at[i]!;
    const left = (1 - i / n) * len;
const loose = Math.sin((Math.PI * Math.min(Math.max((i / n) * len - 12, 0), len - 26)) / Math.max(len - 26, 1)) ** 2;
    side.applyAxisAngle(way, rolled(i) + show * loose);
    // Free of their fittings the two lie closer together, as tubes that bend the same way do.
    const wide = spread - 1.6 * loose;
    // With fittings at the end, the last stretch is laid straight below (the spline would round it off).
    if (atEnd && left < 13 && i < n) continue;
    if (atEnd && i === n) {
      for (const k of [12, 8, 4]) {
        const q = p.clone().addScaledVector(way, -k);
        a.push(q.clone().addScaledVector(side, spread));
        b.push(q.clone().addScaledVector(side, -spread));
      }
    }
    a.push(p.clone().addScaledVector(side, wide));
    b.push(p.clone().addScaledVector(side, -wide));
  }
  // Turning in the plane they lie in, the inner tube is squeezed into a tighter bend than a hose can make: it is eased
  // out until it is no tighter than its own width.
  for (let go = 0; go < 60; go++) {
    let tight = false;
    for (const c of [a, b])
      for (let i = 3; i < c.length - (atEnd ? 4 : 2); i++) {
        const [p, q, r] = [c[i - 1]!, c[i]!, c[i + 1]!];
        if (q.clone().sub(p).angleTo(r.clone().sub(q)) < p.distanceTo(r) / 2 / TIGHTEST) continue;
        q.lerp(p.clone().add(r).multiplyScalar(0.5), 0.4);
        tight = true;
      }
    if (!tight) break;
  }
  // Where the pair rolls over close to a panel, its outer tube is pressed against it rather than through it.
  // (Further out it is meant to be there: coming round from a radiator in the other chamber.)
  if (bounds) {
    const room = bounds.clone().expandByScalar(-4);
    for (const side of [a, b]) for (const p of side.slice(3, -4)) if (room.distanceToPoint(p) < 12) room.clampPoint(p, p);
  }
  return [new THREE.CatmullRomCurve3(a, false, 'centripetal'), new THREE.CatmullRomCurve3(b, false, 'centripetal')];
}

/**
 * A tube that curves along nearly its whole length, as a real one does: a smooth spline that uses the route's corners
 * as guide points (it leaves the tank and meets the pump square, sweeps round each corner in a long arc, and sags a
 * little along long runs). Where the sweep would cut too close past a part, the sag goes and the corners pull it in
 * tighter, and as a last resort the tube takes rounded corners (roundedPath).
 */
export function smoothPath(pts: THREE.Vector3[], clear: (p: THREE.Vector3) => boolean = () => true): THREE.Curve<THREE.Vector3> {
  // Tubes are soft and heavy, so a long run between two corners sags in the middle; doubling the corners holds the
  // spline closer to them where a wide sweep would clip a part.
  // The route itself may pass close to parts (its arms by the tank's fans and the pump's neighbours, or where it had
  // to squeeze out of a tight spot), so only where the sweep leaves the route is it checked.
  const arms = pts.slice(1).map((q, i) => new THREE.Line3(pts[i]!, q));
  const tmp = new THREE.Vector3();
  const ok = (p: THREE.Vector3) => clear(p) || arms.some((l) => l.closestPointToPoint(p, true, tmp).distanceTo(p) < 3);
  const tries: [number, number][] = [[1, 0.18], [1, 0.1], [2, 0.1], [2, 0], [3, 0]];
  for (const [hold, droop] of tries) {
    // The straight arms out of the tank and into the pump are held exactly (a point given three times is passed
    // through); the corners between are swept round.
    const n = pts.length;
    const ctrl: THREE.Vector3[] = [pts[0]!, pts[0]!, pts[0]!];
    for (let i = 1; i < n - 1; i++) {
      const arm = i === 1 || i === n - 2;
      for (let k = 0; k < (arm ? 3 : hold); k++) ctrl.push(pts[i]!);
      const q = pts[i + 1]!;
      const span = pts[i]!.distanceTo(q);
      if (i < n - 2 && span > 80 && droop) ctrl.push(pts[i]!.clone().lerp(q, 0.5).add(new THREE.Vector3(0, -droop * span, 0)));
    }
    const last = pts[n - 1]!;
    ctrl.push(last, last, last);
    const out: THREE.Vector3[] = [];
    for (let i = 0; i + 3 < ctrl.length; i++) {
      const [p0, p1, p2, p3] = [ctrl[i]!, ctrl[i + 1]!, ctrl[i + 2]!, ctrl[i + 3]!];
      const n = Math.max(4, Math.ceil(p1.distanceTo(p2) / 10));
      for (let j = 0; j < n; j++) {
        const t = j / n;
        // Uniform cubic B-spline basis.
        const b0 = (1 - t) ** 3 / 6;
        const b1 = (3 * t ** 3 - 6 * t ** 2 + 4) / 6;
        const b2 = (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6;
        const b3 = t ** 3 / 6;
        out.push(new THREE.Vector3().addScaledVector(p0, b0).addScaledVector(p1, b1).addScaledVector(p2, b2).addScaledVector(p3, b3));
      }
    }
    out.push(last.clone());
    const pruned = out.filter((p, i) => i === 0 || p.distanceTo(out[i - 1]!) > 0.5);
    if (pruned.every(ok)) return new THREE.CatmullRomCurve3(pruned, false, 'centripetal');
  }
  return roundedPath(pts, 400, clear);
}

/** How much a tube bends all told (radians squared per mm along it): lower is a more relaxed tube. */
export function bendOf(curve: THREE.Curve<THREE.Vector3>): number {
  const len = curve.getLength();
  const n = Math.max(8, Math.round(len / 10));
  let sum = 0;
  let t = curve.getTangentAt(0);
  for (let i = 1; i <= n; i++) {
    const u = curve.getTangentAt(i / n);
    sum += t.angleTo(u) ** 2 / (len / n);
    t = u;
  }
  return sum;
}

/** Distance between the points a settling tube is worked out at. */
const LINK = 9;
/** Weight of a filled tube against its stiffness: about 15 mm of sag over a free 350 mm. */
const WEIGHT = 0.0025;
/** While settling: how firmly a part holds the tube off, and how slowly a free point moves. */
const HOLD = 0.5;
const DRAG = 0.003;

/**
 * Lets a tube laid along a route settle the way a real one does. A tube is a springy hose held square at both ends: it
 * spreads its bend over its whole length, hangs a little under its own weight, and rests against whatever is in its
 * way. The shape with the least bend is found from the route's own length of tube, so it keeps to the side of each part
 * the route took and never cuts through one. Between parts that sit tight
 * together it is let closer to them; null where even that has no room (the caller keeps to the route).
 *
 * `slack` is how much more tube there is than the route needs: a real cooler comes with 400 mm or so whatever the case,
 * so in most builds it leaves the tank and the pump in wide loops instead of taking the shortest way.
 */
export function settleTube(r: TubeRoute, slack = 1, room = r.room): { curve: THREE.Curve<THREE.Vector3>; side: THREE.Vector3; port: THREE.Vector3 } | null {
  const { points, parts, bounds } = r;
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const outOf = points[1]!.clone().sub(first).normalize();
  const line = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < points.length; i++) line.add(new THREE.LineCurve3(points[i - 1]!, points[i]!));
  const len = line.getLength();
  const n = Math.max(12, Math.round((len * slack) / LINK));
  const h = (len * slack) / n;
  // Both ends are held: the collar at the tank, and the straight run into the pump's fitting.
  const headArm = points[points.length - 2]!.distanceTo(last);
  const holdA = Math.max(1, Math.round(16 / h));
  const holdB = Math.max(1, Math.round(headArm / h));
  if (holdA + holdB + 5 > n) return null;
  const laid = Array.from({ length: n + 1 }, (_, i) => line.getPointAt(i / n));
  const x = laid.map((p, i) => (i <= holdA ? first.clone().addScaledVector(outOf, i * h) : n - i <= holdB ? last.clone().addScaledVector(r.pumpSide, (n - i) * h) : p.clone()));
  // Beside the tank's own fans and the pump the tube starts out close to parts, so it parts from those by degrees.
  const depth = (b: THREE.Box3, p: THREE.Vector3) => Math.min(p.x - b.min.x, b.max.x - p.x, p.y - b.min.y, b.max.y - p.y, p.z - b.min.z, b.max.z - p.z);
  const gap = (b: THREE.Box3, from: number, to: number) => Math.min(...x.slice(from, to).map((p) => b.distanceToPoint(p) - Math.max(0, depth(b, p))));
  const near = parts.map((b) => [gap(b, 0, holdA + 1), gap(b, n - holdB, n + 1)] as const);
  const keepOff = (i: number, k: number) => Math.min(room, near[k]![0] + Math.max(0, i - holdA) * h * 0.2, near[k]![1] + Math.max(0, n - i - holdB) * h * 0.2);
  const [wallA, wallB] = [depth(bounds, x[holdA]!), depth(bounds, x[n - holdB]!)];
  const inner = x.map((_, i) => bounds.clone().expandByScalar(-Math.min(room, 11, wallA + Math.max(0, i - holdA) * h * 0.4, wallB + Math.max(0, n - i - holdB) * h * 0.4)));
  // A tube from the other chamber starts outside the open space: that stretch is not pushed back into it.
  const roomy = laid.map((p, i) => bounds.clone().expandByScalar(-room).distanceToPoint(p) < 6);
  // The parts' faces for each point, pushed out by how far that point keeps off: this is looked at millions of times.
  const faces = new Float64Array((n + 1) * parts.length * 6);
  for (let i = 0, at = 0; i <= n; i++)
    for (const [j, b] of parts.entries()) {
      const k = keepOff(i, j);
      for (const v of [b.min.x - k, b.max.x + k, b.min.y - k, b.max.y + k, b.min.z - k, b.max.z + k]) faces[at++] = v;
    }
  const push = (p: THREE.Vector3, i: number) => {
    const from = i * parts.length * 6;
    const to = from + parts.length * 6;
    for (let go = 0; go < 3; go++) {
      let moved = false;
      for (let f = from; f < to; f += 6) {
        // Most points are nowhere near most parts, so the first side found clear settles it.
        const left = p.x - faces[f]!;
        if (left <= 0.01) continue;
        const right = faces[f + 1]! - p.x;
        if (right <= 0.01) continue;
        const under = p.y - faces[f + 2]!;
        if (under <= 0.01) continue;
        const over = faces[f + 3]! - p.y;
        if (over <= 0.01) continue;
        const behind = p.z - faces[f + 4]!;
        if (behind <= 0.01) continue;
        const before = faces[f + 5]! - p.z;
        if (before <= 0.01) continue;
        // Out by the nearest face.
        const least = Math.min(left, right, under, over, behind, before);
        if (least === left) p.x -= least;
        else if (least === right) p.x += least;
        else if (least === under) p.y -= least;
        else if (least === over) p.y += least;
        else if (least === behind) p.z -= least;
        else p.z += least;
        moved = true;
      }
      if (!moved) break;
    }
    if (roomy[i]) p.clamp(inner[i]!.min, inner[i]!.max);
    return p;
  };

  // The least bend (the sum of the squared second differences), a small step at a time: each round moves the tube
  // towards it, and wherever that takes a point into a part, a stiff spring holds it at the face it went in by (only
  // across that face, so it can still slide along it). Each axis is a small banded system, solved directly.
  const lo = holdA + 1;
  const m = n - holdB - lo;
  const D = [1, -4, 6, -4, 1];
  const d = new Float64Array(m);
  const l1 = new Float64Array(m);
  const l2 = new Float64Array(m);
  const v = new Float64Array(m);
  const y = x.map((p) => p.clone());
  const held = (i: number) => i < lo || i >= lo + m;
  for (let round = 0; round < 250; round++) {
    let most = 0;
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < m; i++) {
        const at = lo + i;
        const [was, to] = [x[at]!.getComponent(c), y[at]!.getComponent(c)];
        const w = Math.abs(was - to) > 1e-6 ? HOLD : DRAG;
        l2[i] = i > 1 ? 1 / d[i - 2]! : 0;
        l1[i] = i > 0 ? (-4 - (i > 1 ? l1[i - 1]! : 0)) / d[i - 1]! : 0;
        d[i] = 6 + w - (i > 0 ? l1[i]! ** 2 * d[i - 1]! : 0) - (i > 1 ? 1 / d[i - 2]! : 0);
        let f = w * to - (c === 1 ? WEIGHT : 0);
        for (let k = -2; k <= 2; k++) if (held(at + k)) f -= D[k + 2]! * x[Math.min(n, Math.max(0, at + k))]!.getComponent(c);
        v[i] = f - (i > 0 ? l1[i]! * v[i - 1]! : 0) - (i > 1 ? l2[i]! * v[i - 2]! : 0);
      }
      for (let i = m - 1; i >= 0; i--) {
        v[i] = v[i]! / d[i]! - (i + 1 < m ? l1[i + 1]! * v[i + 1]! : 0) - (i + 2 < m ? l2[i + 2]! * v[i + 2]! : 0);
        most = Math.max(most, Math.abs(v[i]! - x[lo + i]!.getComponent(c)));
        x[lo + i]!.setComponent(c, v[i]!);
      }
    }
    for (let i = lo; i < lo + m; i++) push(y[i]!.copy(x[i]!), i);
    if (most < 0.05) break;
  }
  // Resting against a part is fine; anything deeper means it didn't find its way.
  for (let i = lo; i < lo + m; i++) if (push(y[i]!.copy(x[i]!), i).distanceTo(x[i]!) > 4) return room > 7 ? settleTube(r, slack, 7) : null;
  return { curve: new THREE.CatmullRomCurve3(x, false, 'centripetal'), side: r.pumpSide, port: r.port };
}

/** How close (mm) a pair of tubes comes to any of the parts, by their centre lines, past the fittings at the tank. Below zero where they go through one, by how many of the points looked at do. */
export function pairGap(pair: THREE.Curve<THREE.Vector3>[], parts: THREE.Box3[]): number {
  let least = Infinity;
  let through = 0;
  const inside = parts.map((b) => b.clone().expandByScalar(-1)); // brushing past is not going through
  for (const c of pair) {
    const from = c.getPoint(0);
    for (const p of c.getPoints(80)) {
      if (p.distanceTo(from) <= 45) continue;
      for (const b of parts) least = Math.min(least, b.distanceToPoint(p));
      if (p.distanceTo(from) > 55 && inside.some((b) => b.containsPoint(p))) through++;
    }
  }
  return through ? -through : least;
}
