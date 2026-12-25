/**
 * Airflow in the 3D view: thin streams that follow the air from outside the case, through the intake fans, round and
 * through the parts, and out again, turning from blue (room air) to orange as the parts warm it. A guide to which way
 * the air goes for the fans as they are set, not a simulation: how fast or how hot is never claimed.
 *
 * planAirflow() works out the paths from plain numbers (tested on its own); drawAirflow() draws them as one mesh whose
 * shader moves the streams, so a whole case of moving air costs one draw call and no work per frame.
 */
import * as THREE from 'three';

export interface FlowFan {
  /** Middle of the fan and the way it blows, model space (mm). */
  at: THREE.Vector3;
  dir: THREE.Vector3;
  size: number;
  /** True when it blows into the case. */
  intake: boolean;
  /** Thickness of a radiator it pushes or pulls air through, mm (0 for none). */
  rad: number;
}
export interface FlowScene {
  /** The case's outer box and the open space of the main chamber, model space. */
  outer: THREE.Box3;
  inner: THREE.Box3;
  fans: FlowFan[];
  /** An air cooler: where air enters its front (or top) and leaves it. */
  cooler?: { from: THREE.Vector3; to: THREE.Vector3; size: number } | null;
  /** The graphics card: its fans, and which way air leaves its fins. */
  gpu?: { box: THREE.Box3; fans: { at: THREE.Vector3; dir: THREE.Vector3; size: number }[]; out: THREE.Vector3 } | null;
  /** Solid parts the streams go round. */
  solids: THREE.Box3[];
  /** Middle of the expansion slot covers, where air leaves (or enters) a case whose fans all blow one way. */
  slots: THREE.Vector3;
  /** Which way is up in the real case, along x or y, where the viewer turns the build over or on its end. Left out: +y. */
  up?: THREE.Vector3;
}
export interface FlowLine {
  points: THREE.Vector3[];
  /** Warmth at each point, 0 (room air) to 1. */
  heat: number[];
  /** What it does: comes in through a fan, or starts at the graphics card. */
  kind: 'case' | 'gpu';
  /** Whether it got out of the case. */
  out: boolean;
}

const STEP = 7;
/** How far the streams keep from solid parts, mm. */
const MARGIN = 9;
/** How far outside the case the streams start and end, mm. */
const RUN = 95;

/** Two axes across a direction. */
function across(d: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const a = (Math.abs(d.y) > 0.8 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).cross(d).normalize();
  return [a, new THREE.Vector3().crossVectors(d, a).normalize()];
}
/** Where the streams pass through a fan: spread over the ring its blades sweep, away from the hub. */
const spread = (at: THREE.Vector3, dir: THREE.Vector3, size: number, n: number, turn = 0.4) => {
  const [a, b] = across(dir);
  return Array.from({ length: n }, (_, i) => {
    const q = turn + (i / n) * Math.PI * 2;
    return at.clone().addScaledVector(a, Math.cos(q) * size * 0.32).addScaledVector(b, Math.sin(q) * size * 0.32);
  });
};
/** Take the place nearest to `from` out of the ones still free, filling them again once all are taken. */
const claim = (free: THREE.Vector3[], all: () => THREE.Vector3[], from: THREE.Vector3) => {
  if (!free.length) free.push(...all());
  const i = free.reduce((m, p, k) => (p.distanceTo(from) < free[m]!.distanceTo(from) ? k : m), 0);
  return free.splice(i, 1)[0]!;
};
const near = (b: THREE.Box3, p: THREE.Vector3) => b.distanceToPoint(p);

/** Go from `p`, heading `v`, to `goal`, curving gently and sliding round the solid parts. Null when it can't get there. */
function travel(p: THREE.Vector3, v: THREE.Vector3, goal: THREE.Vector3, solids: THREE.Box3[], room: THREE.Box3): THREE.Vector3[] | null {
  const pts: THREE.Vector3[] = [];
  const at = p.clone();
  const dir = v.clone().normalize();
  const want = new THREE.Vector3();
  const grown = solids.map((s) => s.clone().expandByScalar(MARGIN)).filter((s) => !s.containsPoint(goal) && !s.containsPoint(p));
  const far = p.distanceTo(goal);
  for (let i = 0; i < 260; i++) {
    const left = at.distanceTo(goal);
    if (left < STEP * 1.6) return pts;
    want.subVectors(goal, at).normalize();
    // Air carries on the way it was blown for a while, then bends to where it is drawn.
    const pull = 0.05 + 0.4 * Math.max(0, 1 - left / Math.max(120, far)) + i * 0.003;
    dir.lerp(want, Math.min(1, pull)).normalize();
    for (const s of grown) {
      const next = at.clone().addScaledVector(dir, STEP);
      if (!s.containsPoint(next)) continue;
      // Slide along the face it met: drop the part of its heading that goes in, and make for the nearest edge the goal
      // lies beyond.
      const gaps = (['x', 'y', 'z'] as const).flatMap((k) => [
        { k, sign: -1, d: at[k] - s.min[k] },
        { k, sign: 1, d: s.max[k] - at[k] },
      ]);
      const face = gaps.reduce((m, g) => (g.d < m.d ? g : m));
      dir[face.k] = 0;
      if (dir.length() < 0.5) {
        const ways = gaps
          .filter((g) => g.k !== face.k)
          .map((g) => ({ ...g, edge: g.sign > 0 ? s.max[g.k] : s.min[g.k] }))
          .filter((g) => (g.sign > 0 ? g.edge < room.max[g.k] - 4 : g.edge > room.min[g.k] + 4));
        const best = ways.reduce<(typeof ways)[number] | null>((m, g) => (!m || g.d + Math.abs(goal[g.k] - g.edge) * 0.5 < m.d + Math.abs(goal[m.k] - m.edge) * 0.5 ? g : m), null);
        if (best) dir[best.k] += best.sign;
      }
      dir.normalize();
      if (face.d > 0) at[face.k] += face.sign * Math.min(face.d, 2);
    }
    at.addScaledVector(dir, STEP);
    room.clampPoint(at, at);
    pts.push(at.clone());
  }
  return null;
}

/** Round the corners off a path and space its points evenly. */
function ease(raw: THREE.Vector3[]): THREE.Vector3[] {
  let pts = raw;
  for (let k = 0; k < 12; k++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : p.clone().multiplyScalar(0.5).addScaledVector(pts[i - 1]!, 0.25).addScaledVector(pts[i + 1]!, 0.25)));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const n = Math.max(8, Math.round(curve.getLength() / 11));
  return curve.getSpacedPoints(n);
}

export function planAirflow(s: FlowScene): FlowLine[] {
  const lines: FlowLine[] = [];
  const ins = s.fans.filter((f) => f.intake);
  const outs = s.fans.filter((f) => !f.intake);
  const up = s.up ?? new THREE.Vector3(0, 1, 0);
  /** Height above the case's floor, and a point moved to a given height. */
  const base = s.outer.clampPoint(up.clone().multiplyScalar(-1e5), new THREE.Vector3()).dot(up);
  const height = (p: THREE.Vector3) => p.dot(up) - base;
  const atHeight = (p: THREE.Vector3, h: number) => p.clone().addScaledVector(up, h - height(p));

  /** The way in from outside to a fan: straight at it, or from the side under a case that stands on its feet. */
  const approach = (f: FlowFan, q: THREE.Vector3, i: number) => {
    const back = f.at.clone().sub(q).dot(f.dir);
    const face = q.clone().addScaledVector(f.dir, back - 14 - f.rad);
    if (f.dir.dot(up) > 0.8) {
      const side = i % 2 ? 1 : -1;
      const z = side > 0 ? s.outer.max.z : s.outer.min.z;
      return [atHeight(q, 6).setZ(z + side * 70), atHeight(q, 7).setZ(z), atHeight(q, Math.max(6, height(face) - 26)).setZ((z + q.z) / 2), face];
    }
    const wall = wallAt(face, f.dir.clone().negate());
    return [wall.clone().addScaledVector(f.dir, -RUN), wall, face];
  };
  /** The point where a line from p heading d leaves the case's outer box. */
  const wallAt = (p: THREE.Vector3, d: THREE.Vector3) => {
    let t = Infinity;
    for (const k of ['x', 'y', 'z'] as const) if (Math.abs(d[k]) > 0.2) t = Math.min(t, ((d[k] > 0 ? s.outer.max[k] : s.outer.min[k]) - p[k]) / d[k]);
    return p.clone().addScaledVector(d, Math.max(0, Number.isFinite(t) ? t : 0));
  };

  // Ways out: the exhaust fans, each open to as many streams as the others, or the slot covers when no fan blows out.
  const doors = outs.length
    ? outs.map((f) => ({ at: f.at, dir: f.dir, size: f.size, rad: f.rad, used: 0, free: [] as THREE.Vector3[] }))
    : [{ at: s.slots, dir: new THREE.Vector3(-1, 0, 0), size: 90, rad: 0, used: 0, free: [] as THREE.Vector3[] }];
  const leave = (from: THREE.Vector3, v: THREE.Vector3): { pts: THREE.Vector3[]; hot: number; ok: boolean } => {
    // The nearest exhaust draws a stream most, but a busy one leaves the next stream to its neighbour.
    const door = doors.reduce((m, d) => (from.distanceTo(d.at) + d.used * 45 < from.distanceTo(m.at) + m.used * 45 ? d : m));
    door.used++;
    const hole = claim(door.free, () => spread(door.at, door.dir, door.size, 6, 0.4 + door.used), from);
    const mouth = hole.clone().addScaledVector(door.dir, -20);
    const way = travel(from, v, mouth, s.solids, s.inner);
    if (!way) return { pts: [], hot: 0, ok: false };
    const wall = wallAt(hole.clone().addScaledVector(door.dir, 12 + door.rad), door.dir);
    return { pts: [...way, mouth, hole, wall, wall.clone().addScaledVector(door.dir, RUN)], hot: door.rad ? 0.75 : 0, ok: true };
  };

  /** Warm a path as it passes parts: through the cooler or a radiator at once, near the graphics card slowly. */
  const finish = (raw: THREE.Vector3[], kind: FlowLine['kind'], start: number, jumps: { at: THREE.Vector3; to: number }[], ok: boolean) => {
    if (raw.length < 4) return;
    const points = ease(raw);
    let h = start;
    // Each jump comes where the path passes nearest to it.
    const at = jumps.map((j) => points.reduce((m, p, i) => (p.distanceTo(j.at) < points[m]!.distanceTo(j.at) ? i : m), 0));
    const heat = points.map((p, i) => {
      jumps.forEach((j, k) => i >= at[k]! && (h = Math.max(h, j.to)));
      if (s.gpu && near(s.gpu.box, p) < 35) h = Math.min(1, h + 0.022);
      return h;
    });
    // Spread each jump over the few points round it, so the colour turns rather than snaps.
    const soft = heat.map((_, i) => {
      const w = heat.slice(Math.max(0, i - 3), i + 4);
      return w.reduce((n, x) => n + x, 0) / w.length;
    });
    lines.push({ points, heat: soft, kind, out: ok });
  };

  /** Through the air cooler, if the path runs near its mouth: only as many streams as its fan would take. */
  let coolerLeft = s.cooler ? 5 : 0;
  const mouths: THREE.Vector3[] = [];
  const viaCooler = (from: THREE.Vector3, v: THREE.Vector3) => {
    const c = s.cooler!;
    const d = c.to.clone().sub(c.from).normalize();
    const mouth = claim(mouths, () => spread(c.from, d, c.size, 5), from);
    const way = travel(from, v, mouth, s.solids, s.inner);
    if (!way) return null;
    const end = mouth.clone().add(c.to).sub(c.from);
    // Through the fins in a straight line.
    const mid = Array.from({ length: 5 }, (_, i) => mouth.clone().lerp(end, i / 4));
    return { pts: [...way, ...mid], end, d, jump: { at: mid[3]!, to: 0.7 } };
  };

  // The graphics card's fans: two streams each, drawn in and pushed out of its open edge, hot.
  const cardMouths = (s.gpu?.fans ?? []).flatMap((f) => {
    const g = s.gpu!;
    const [a] = across(f.dir);
    return [-1, 1].map((sign) => {
      const aside = a.clone().multiplyScalar(sign);
      const q = f.at.clone().addScaledVector(aside, f.size * 0.28);
      // Inside the card the air spreads through the fins to its edge.
      const inside = q.clone().addScaledVector(f.dir, 12);
      const edge = inside.clone();
      for (const c of ['x', 'y', 'z'] as const) if (g.out[c]) edge[c] = g.out[c] > 0 ? g.box.max[c] + 6 : g.box.min[c] - 6;
      s.inner.clampPoint(edge, edge);
      return { f, q, aside, inside, edge, through: [q, inside, inside.clone().lerp(edge, 0.5), edge] };
    });
  });
  /** A stream blown straight at the card's fans goes into the nearest one. */
  const viaCard = (from: THREE.Vector3, v: THREE.Vector3) => {
    const facing = cardMouths.filter((m) => m.f.dir.dot(v) > 0.8 && m.q.clone().sub(from).normalize().dot(v) > 0.6);
    if (!facing.length) return null;
    const m = facing.reduce((x, y) => (y.q.distanceTo(from) < x.q.distanceTo(from) ? y : x));
    const mouth = m.q.clone().addScaledVector(m.f.dir, -16);
    const way = travel(from, v, mouth, s.solids, s.inner);
    if (!way) return null;
    cardMouths.splice(cardMouths.indexOf(m), 1);
    return { pts: [...way, mouth, ...m.through], end: m.edge, d: s.gpu!.out.clone(), jump: { at: m.inside, to: 0.85 } };
  };

  // Which of the streams coming in go through the cooler: the ones that start nearest to its mouth.
  const seeds = ins.flatMap((f) => spread(f.at, f.dir, f.size, ins.length > 6 ? 4 : 5).map((q, i) => ({ f, q, i })));
  if (!ins.length && outs.length) {
    // Every fan blows out, so air is drawn in through the openings at the front and the slot covers.
    const x = s.inner.max.x;
    const f: FlowFan = { at: new THREE.Vector3(x, (s.inner.min.y + s.inner.max.y) / 2, (s.inner.min.z + s.inner.max.z) / 2), dir: new THREE.Vector3(-1, 0, 0), size: Math.min(300, s.inner.max.y - s.inner.min.y), intake: true, rad: 0 };
    for (const [i, q] of spread(f.at, f.dir, f.size, 8).entries()) seeds.push({ f, q, i });
  }
  const nearest = s.cooler ? [...seeds].sort((a, b) => a.q.distanceTo(s.cooler!.from) - b.q.distanceTo(s.cooler!.from)).slice(0, coolerLeft) : [];
  for (const seed of seeds) {
    const { f, q, i } = seed;
    const lead = approach(f, q, i);
    let from = q.clone().addScaledVector(f.dir, 16);
    s.inner.clampPoint(from, from);
    let v = f.dir.clone();
    const pts = [...lead, q, from];
    const jumps = f.rad ? [{ at: q, to: 0.4 }] : [];
    if (coolerLeft && nearest.includes(seed)) {
      const c = viaCooler(from, v);
      if (c) {
        coolerLeft--;
        pts.push(...c.pts);
        jumps.push(c.jump);
        from = c.end;
        v = c.d;
      }
    }
    const card = jumps.length > (f.rad ? 1 : 0) ? null : viaCard(from, v);
    if (card) {
      pts.push(...card.pts);
      jumps.push(card.jump);
      from = card.end;
      v = card.d;
    }
    const out = leave(from, v);
    if (!out.ok) continue;
    pts.push(...out.pts);
    if (out.hot) jumps.push({ at: out.pts[out.pts.length - 3]!, to: out.hot });
    finish(pts, 'case', 0, jumps, out.ok);
  }

  // Where nothing blows at the card, it draws from the air round it.
  for (const m of cardMouths) {
    const start = m.q.clone().addScaledVector(m.f.dir, -46).addScaledVector(m.aside, 16);
    s.inner.clampPoint(start, start);
    const out = leave(m.edge, s.gpu!.out);
    if (!out.ok) continue;
    finish([start, m.q.clone().addScaledVector(m.f.dir, -16), ...m.through, ...out.pts], 'gpu', 0.15, [{ at: m.inside, to: 0.85 }, ...(out.hot ? [{ at: out.pts[out.pts.length - 3]!, to: 1 }] : [])], true);
  }
  return lines;
}

const COOL = new THREE.Color('#38a8ff');
const MILD = new THREE.Color('#c9b8ff');
const WARM = new THREE.Color('#ff7a2e');
export const heatColour = (h: number, into = new THREE.Color()) => (h < 0.45 ? into.lerpColors(COOL, MILD, h / 0.45) : into.lerpColors(MILD, WARM, Math.min(1, (h - 0.45) / 0.4)));

/** Distance between one pulse of air and the next along a stream, mm, and how fast they move, mm a second. */
const PULSE = 150;
const SPEED = 190;
/** Seconds that look right for a still picture. */
const STILL = 0.35;

export interface AirflowMesh {
  object: THREE.Object3D;
  /** Move the air on to time `ms`; null for a still picture (reduced motion). */
  tick: (ms: number | null) => void;
  dispose: () => void;
}

/** Draw the streams: tapering pulses of air that travel along each path, over a faint line that shows the whole way. */
export function drawAirflow(lines: FlowLine[]): AirflowMesh {
  const SIDES = 6;
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const run: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color();
  const t = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  lines.forEach((l, li) => {
    const base = pos.length / 3;
    const m = l.points.length;
    let s = 0;
    // Streams through one fan are out of step, so the pulses don't march in rows.
    const phase = ((li * 0.618) % 1) * PULSE;
    let total = 0;
    for (let i = 1; i < m; i++) total += l.points[i]!.distanceTo(l.points[i - 1]!);
    n.set(0, 1, 0);
    l.points.forEach((p, i) => {
      t.subVectors(l.points[Math.min(m - 1, i + 1)]!, l.points[Math.max(0, i - 1)]!).normalize();
      if (Math.abs(t.dot(n)) > 0.95) n.set(t.y, t.z, t.x);
      n.addScaledVector(t, -t.dot(n)).normalize();
      b.crossVectors(t, n);
      if (i) s += p.distanceTo(l.points[i - 1]!);
      heatColour(l.heat[i]!, c);
      const ends = Math.min(1, s / 60, (total - s) / 60);
      for (let q = 0; q < SIDES; q++) {
        const a = (q / SIDES) * Math.PI * 2;
        pos.push(p.x, p.y, p.z);
        nor.push(n.x * Math.cos(a) + b.x * Math.sin(a), n.y * Math.cos(a) + b.y * Math.sin(a), n.z * Math.cos(a) + b.z * Math.sin(a));
        col.push(c.r, c.g, c.b);
        run.push(s + phase, Math.max(0, ends));
        if (i < m - 1) {
          const k = base + i * SIDES;
          const [x, y] = [k + q, k + ((q + 1) % SIDES)];
          idx.push(x, x + SIDES, y, y, x + SIDES, y + SIDES);
        }
      }
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('run', new THREE.Float32BufferAttribute(run, 2));
  g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: { time: { value: STILL } },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec2 run;
      uniform float time;
      varying vec3 vCol;
      varying float vA;
      void main() {
        // 0 just behind a pulse's head, 1 at the end of its tail.
        float back = fract( ( time * ${SPEED.toFixed(1)} - run.x ) / ${PULSE.toFixed(1)} );
        float body = smoothstep( 0.0, 0.07, back ) * pow( 1.0 - back, 1.6 );
        float r = 0.55 + 2.9 * body;
        vA = run.y * ( 0.2 + 0.8 * body );
        vCol = color;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position + normal * r, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol;
      varying float vA;
      void main() {
        gl_FragColor = vec4( vCol, vA );
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return {
    object: mesh,
    tick: (ms) => {
      m.uniforms.time!.value = ms === null ? STILL : (ms / 1000) % ((PULSE / SPEED) * 1000);
    },
    dispose: () => {
      g.dispose();
      m.dispose();
    },
  };
}
