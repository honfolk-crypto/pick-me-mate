/**
 * Where a case's fans and radiators are screwed on: slots at the real hole spacing (105 mm on a 120 mm fan, 124.5 mm on
 * a 140 mm one), long enough to slide the row a little. A radiator of the same fan size uses the same holes.
 *
 * The slots are worked out from the fan positions before the case is drawn, so CaseKit cuts them through whichever steel
 * plate lies against the fans. Where no plate is there (an open roof, or a perforated panel) rails with the slots are drawn.
 */
import { type CaseSpecs, type Zone, slotRect, railSlack } from '@pcbuilder/shared';
import * as THREE from 'three';
import type { CaseKit, Rect } from './caseKit';

/** Hole spacing (mm) by fan size, the same on every maker's fans. */
export const FAN_HOLES: Record<number, number> = { 80: 71.5, 92: 82.5, 120: 105, 140: 124.5 };
export const SLOT_W = 4.6;
/** How deep (mm) the recess is that fans screwed to the tray's own face stand in: as deep as it must be for a long graphics card to pass in front of them, as the View 270's maker says it does. */
export const ON_TRAY_DEEP = 8.5;
/** The same for one position: its own depth, where the case gives it. */
export const onTray = (on: number) => (on > 1 ? on : ON_TRAY_DEEP);

/** One slot, in model space. */
export interface RailSlot {
  /** The case's fan position, and which of its rows of slots (same side and fan size). */
  zone: string;
  line: string;
  at: THREE.Vector3;
  /** Which way it runs, across which, and into the case. */
  along: THREE.Vector3;
  into: THREE.Vector3;
  /** Half its length. */
  half: number;
  /** Middles of the screws it takes, mm from its own middle. */
  screws: number[];
  /** Set once a plate of the case has it. */
  cut?: 1;
  /** Set where fans of another size, or none, are fitted there now: no ear of its own is drawn for it. */
  idle?: 1;
}

/** Middle (mm from the far side) of a fan in a front, top or bottom row: where it was measured, kept inside the chamber. */
export function rowAcross(C: { W: number }, z: Zone, size: number, trayZ: number, t = 3): number {
  // A measured front row stands ahead of the tray, so it may reach past it to the far side; so may a top row over it, and a rear fan in a chamber behind it.
  const from = z.cz !== undefined && ((z.ax === 'v' && (z.inw[0] < 0 || z.over)) || (z.ax === 'h' && (z.outer || z.over))) ? t : trayZ;
  return Math.min(C.W - t - size / 2 - 2, Math.max(from + size / 2 + 2, z.own?.[size]?.cz ?? (size === 140 ? z.cz140 : undefined) ?? z.cz ?? (trayZ + C.W) / 2));
}

/** Where fans behind the tray are screwed on (mm from the far side): just inside the panel, or on a bracket of their own. */
export const backWall = (z: Zone, t: number) => (z.cz === undefined ? t + 1 : z.cz - 12.5);

/** Where a face-on row at the glass side is screwed on (mm from the far side): just inside the panel, or its own bracket. */
export const panelWall = (z: Zone, W: number, t: number) => (z.cz === undefined ? W - t - 1 : z.cz + 12.5);

/** The slots of every fan position but the rear one, whose holes come with its vent. */
export function railSlots(C: Pick<CaseSpecs, 'D' | 'H' | 'W' | 'zones'>, trayZ: number, skip: (z: Zone) => boolean, t = 3): RailSlot[] {
  const { D, H, W } = C;
  const P = (x: number, y: number, z: number) => new THREE.Vector3(x - D / 2, H / 2 - y, z - W / 2);
  const out: RailSlot[] = [];
  for (const z of C.zones) {
    if (z.turn || z.x < 0 || (z.ax === 'v' && z.inw[0] > 0) || skip(z)) continue;
    const level = z.ax === 'h' || z.ax === 'fh';
    const into = z.ax === 'v' ? new THREE.Vector3(z.outer ? 1 : -1, 0, 0) : z.ax === 'h' ? new THREE.Vector3(0, z.outer ? z.inw[1] : -z.inw[1], 0) : new THREE.Vector3(0, 0, z.back || z.tray ? 1 : -1);
    for (const [key, n] of Object.entries(z.opts)) {
      const size = Number(key);
      const pitch = FAN_HOLES[size];
      if (!pitch || !n) continue;
      const rects = Array.from({ length: n }, (_, i) => slotRect(z, size, i, n)).sort((a, b) => (level ? a.x - b.x : a.y - b.y));
      const mids = rects.map((r) => (level ? r.x : r.y) + size / 2);
      const screws = mids.flatMap((m) => [m - pitch / 2, m + pitch / 2]);
      // Room to slide the row, as far as the position's own rail lets it, leaving steel between the slots.
      const spare = Math.min(30, 9 + railSlack(z, size, n) / 2);
      const spans: number[][] = [];
      for (const q of screws) {
        const last = spans[spans.length - 1];
        if (last && q - last[last.length - 1]! < 40) last.push(q);
        else spans.push([q]);
      }
      for (const side of [-1, 1])
        for (const g of spans) {
          const mid = (g[0]! + g[g.length - 1]!) / 2;
          const off = (side * pitch) / 2;
          const r = rects[0]!;
          let at: THREE.Vector3;
          if (z.ax === 'v') at = P(z.outer ? r.x : r.x + r.w, mid, rowAcross(C, z, size, trayZ, t) + off);
          else if (z.ax === 'h') at = P(mid, z.inw[1] > 0 === !z.outer ? r.y : r.y + r.h, rowAcross(C, z, size, trayZ, t) + off);
          else {
            // Beside the board, fans sit just behind the tray's face; on a side panel, just inside it.
            const face = z.back ? backWall(z, t) : z.on ? trayZ - onTray(z.on) : z.tray ? (z.cz != null ? z.cz - 12.5 : Math.max(trayZ - 27, t + 1)) : panelWall(z, W, t);
            at = level ? P(mid, r.y + size / 2 + off, face) : P(r.x + size / 2 + off, mid, face);
          }
          out.push({ zone: z.id, line: `${z.id}:${size}:${side}`, at, along: level ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), into, half: (g[g.length - 1]! - g[0]!) / 2 + spare, screws: g.map((q) => (level ? q - mid : mid - q)) });
        }
    }
  }
  return out;
}

/** A rectangle less the part where `past` is above 0. */
function trimmed([a, b, c, d]: Rect, past: (p: [number, number]) => number): Rect | [number, number][] {
  const pts: [number, number][] = [[a, b], [c, b], [c, d], [a, d]];
  if (pts.every((p) => past(p) <= 0)) return [a, b, c, d];
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % 4]!;
    const [s, t] = [past(p), past(q)];
    const on: [number, number] = [p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)];
    return [...(s <= 0 ? [p] : []), ...(s <= 0 !== t <= 0 ? [on] : [])];
  });
}

/** Slots along one rail, those that touch made into one: two sizes of fan can share a rail. */
export function joined<T extends { r: Rect; rad: number }>(slots: T[]): T[] {
  const out: T[] = [];
  for (const s of slots) {
    let one = s;
    for (let i = out.length - 1; i >= 0; i--) {
      const [a, b] = [one.r, out[i]!.r];
      if (a[0] > b[2] + 1 || b[0] > a[2] + 1 || a[1] > b[3] + 1 || b[1] > a[3] + 1) continue;
      one = { ...one, r: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] };
      out.splice(i, 1);
      i = out.length;
    }
    out.push(one);
  }
  return out;
}

/** Steel rails for the slots no plate of the case has, one along each side of the row. */
export function drawRails(k: CaseKit, slots: RailSlot[], lim: { x: [number, number]; y: [number, number]; z: [number, number] }, cut?: [number, number]) {
  const { D, H, W } = k.built;
  // One rail along a side with no slots at all; just an ear round each missing one where a plate has some of them.
  const side = (s: RailSlot) => `${s.zone}:${s.line.split(':')[2]}`;
  const some = new Set(slots.filter((s) => s.cut).map(side));
  const sides = new Map<string, RailSlot[]>();
  for (const [i, s] of slots.entries()) {
    if (s.cut) continue;
    const ear = some.has(side(s));
    if (ear && s.idle) continue;
    const key = ear ? `${i}` : side(s);
    sides.set(key, [...(sides.get(key) ?? []), s]);
  }
  for (const list of sides.values()) {
    const { along, into, at: a0 } = list[0]!;
    const out = into.clone().negate();
    // Across the row, away from its middle on this side.
    const cross = new THREE.Vector3().crossVectors(out, along);
    // The rail's own flat frame: u along it, v (down) across, d out of the case.
    const o = new THREE.Vector3().addScaledVector(out, a0.dot(out));
    const mx = new THREE.Matrix4().makeBasis(along, cross, out).setPosition(o);
    const uv = (p: THREE.Vector3): [number, number] => [p.dot(along), -p.dot(cross)];
    const flat = list.map((s) => ({ s, u: uv(s.at)[0], v: uv(s.at)[1] }));
    // Which way is outwards on this side: the wider spacing lies further out.
    const all = slots.filter((s) => s.zone === list[0]!.zone);
    const mid = all.reduce((n, s) => n + uv(s.at)[1], 0) / all.length;
    const sign = Math.sign(flat[0]!.v - mid) || 1;
    // The case's inside, in the rail's frame.
    const box = [new THREE.Vector3(lim.x[0] - D / 2, H / 2 - lim.y[0], lim.z[0] - W / 2), new THREE.Vector3(lim.x[1] - D / 2, H / 2 - lim.y[1], lim.z[1] - W / 2)].map(uv);
    const [ua, ub] = [Math.min(box[0]![0], box[1]![0]), Math.max(box[0]![0], box[1]![0])];
    const [va, vb] = [Math.min(box[0]![1], box[1]![1]), Math.max(box[0]![1], box[1]![1])];
    const vs = flat.map((q) => q.v * sign);
    const [near, far] = [Math.min(...vs) - 7, Math.max(...vs) + 9];
    const r: Rect = [Math.max(ua, Math.min(...flat.map((q) => q.u - q.s.half)) - 9), Math.max(va, Math.min(near * sign, far * sign)), Math.min(ub, Math.max(...flat.map((q) => q.u + q.s.half)) + 9), Math.min(vb, Math.max(near * sign, far * sign))];
    if (r[2] - r[0] < 20 || r[3] - r[1] < 6) continue;
    const holes = flat.map(({ s, u, v }) => ({ r: [Math.max(r[0] + 2, u - s.half), v - SLOT_W / 2, Math.min(r[2] - 2, u + s.half), v + SLOT_W / 2] as Rect, rad: SLOT_W / 2 }))
      .filter((h) => h.r[2] - h.r[0] > SLOT_W && h.r[1] > r[1] + 1 && h.r[3] < r[3] - 1);
    const shape = cut && Math.abs(out.y) > 0.5 ? trimmed(r, ([u, v]) => {
      const p = new THREE.Vector3(u, -v, 0).applyMatrix4(mx);
      // How far past the cut corner, less 14 mm for the panel and a roof's sloping edge.
      const [d, w] = [p.x + D / 2, W / 2 - p.z];
      const [e, n] = [D - cut[0], cut[1]];
      return ((d - cut[0]) * n - w * e) / Math.hypot(e, n) + 14;
    }) : r;
    // Past the cut corner the rail ends sooner, and its slots with it.
    const poly = typeof shape[0] === 'number' ? null : (shape as [number, number][]);
    const on = (u: number, v: number) => !poly || poly.every(([x, y], i) => {
      const [p, q] = poly[(i + 1) % poly.length]!;
      return ((p - x) * (v - y) - (q - y) * (u - x)) / Math.hypot(p - x, q - y) > 1.5;
    });
    const ends = joined(holes).flatMap((h) => {
      let [a, b, c, d] = h.r;
      while (c - a > SLOT_W && !(on(a, b) && on(a, d))) a += 1;
      while (c - a > SLOT_W && !(on(c, b) && on(c, d))) c -= 1;
      return c - a > SLOT_W ? [{ ...h, r: [a, b, c, d] as Rect }] : [];
    });
    k.plate(mx, shape, 0.07, 0.93, k.m.inner, ends, 2);
  }
}
