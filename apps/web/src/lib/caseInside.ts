/**
 * The inside of a case that has no look of its own (caseStyles.ts): the parts nearly every case has, laid out from its
 * catalogue sizes. A tray with cable holes, a wall or deck behind every fan position, a hollow power supply shroud or an
 * upright bay behind the tray, and a rear panel with its real openings, so nothing is drawn hanging in the air.
 *
 * Where a hole or bracket sits is typical, not measured. Fan positions, tray, shroud and power supply come from the
 * catalogue, so what is drawn here always lines up with the parts.
 */
import type * as THREE from 'three';
import { SLOT1_MM, SLOT_PITCH_MM, type Zone } from '@pcbuilder/shared';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { back, frame, shroud, tray, type CaseLayout } from './caseParts';

const HEX: Pattern = { k: 'hex', p: 6.5, open: 0.62 };
const FINE: Pattern = { k: 'hex', p: 4, open: 0.5 };

/** The glass corner at the front, cut back `cut` mm: in one flat, or bent round in `steps`. */
export interface Corner {
  cut: number;
  steps: number;
}
/**
 * A flat sheet across the case, seen from above [x0, z0, x1, z1], following the cut corner. A sheet whose opening reaches
 * into the corner keeps its square end.
 */
export function sheet(k: CaseKit, r: Rect, c: Corner, hole?: Rect): Rect | [number, number][] {
  if (!c.cut) return r;
  const [cx, cz] = [k.D - c.cut, k.W - c.cut];
  const [rx, rz] = [r[2] - cx, r[3] - cz];
  if (rx < 2 || rz < 2) return r;
  if (hole && hole[2] > cx && hole[3] > cz && (hole[2] - cx + 2) / rx + (hole[3] - cz + 2) / rz > 1) return r;
  const arc = Array.from({ length: c.steps + 1 }, (_, i): [number, number] => {
    const a = ((i / c.steps) * Math.PI) / 2;
    return [cx + rx * Math.cos(a), cz + rz * Math.sin(a)];
  });
  return [[r[0], r[1]], [r[2], r[1]], ...arc, [r[0], r[3]]];
}

/** The power supply standing in the chamber behind the tray (case mm); front is how far it reaches off the far side. */
export interface PsuBay {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  front: number;
}

export interface InsideSpec {
  /** Expansion slots on the back. */
  slots: number;
  /** Fan positions of the build, for the vents under and behind them. */
  zones: Zone[];
  /** Fans of the position at the back beyond the first, which the rear panel's own vent covers [z0, y0, z1, y1]. */
  rearMore: Rect[];
  /** The far side panel is perforated all over. */
  meshFar: boolean;
  bay: PsuBay | null;
  corner: Corner;
  /** Fan rows on the floor, seen from above [x0, z0, x1, z1]. */
  floorFans: Rect[];
}

const meets = (a: Rect, b: Rect, gap = 2) => a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;
/** The rectangles that touch none before them: a plate can't be cut by holes that run into each other. */
const apart = (rs: Rect[]) => rs.reduce<Rect[]>((out, r) => (out.some((o) => meets(o, r)) ? out : [...out, r]), []);

/** The tray, rear panel, far side panel and power supply bay. */
export function insides(k: CaseKit, L: CaseLayout, s: InsideSpec) {
  const { D, W, m, trayZ, floor } = k;
  const low = L.shroud?.y ?? floor - 8;

  // ----- rear panel -----
  const lastSlot = (n: number) => L.bd.y + SLOT1_MM - 1 + (n - 1) * SLOT_PITCH_MM + 13;
  let slots = s.slots;
  while (slots > 1 && lastSlot(slots) > (L.psu && !s.bay ? L.psu[1] - 3 : floor - 6)) slots--;
  const slotTop = L.bd.y + SLOT1_MM - 14;
  const io = L.boardZ + 45;
  const more = s.rearMore.map(([a, b, c, d]): Rect => [Math.max(a, io), b, Math.min(c, W - 8), Math.min(d, slotTop)]).filter(([a, b, c, d]) => c - a > 40 && d - b > 20);
  back(k, L, { slots, vent: HEX, covers: { k: 'hex', p: 5, open: 0.5 }, areas: more.map((r) => ({ r, p: HEX, rad: 6 })), screws: [16, floor - 16] });

  // ----- motherboard tray -----
  const holes: { r: Rect; rad?: number; grommet?: 1 }[] = [];
  const x0 = L.bd.x + 250;
  // Upright cable holes in front of the board where the tray goes on past it, and a row under the board.
  if (L.trayEnd - x0 > 34) for (const y of [40, 150]) if (L.bd.y + y + 86 < low - 8) holes.push({ r: [x0 + 6, L.bd.y + y, x0 + 28, L.bd.y + y + 86], rad: 8, grommet: 1 });
  const under = L.bd.y + 312;
  if (under + 24 < low - 6) for (const x of [16, 96, 176]) holes.push({ r: [L.bd.x + x, under, L.bd.x + x + 56, under + 24], rad: 8, grommet: 1 });
  if (L.bd.y > 44) for (const x of [24, 140]) holes.push({ r: [L.bd.x + x, L.bd.y - 24, L.bd.x + x + 60, L.bd.y - 8], rad: 5 });
  const bayCuts = s.bay && s.bay.front > trayZ - 2;
  tray(k, L, { holes: bayCuts ? holes.filter((h) => h.r[3] < s.bay!.y0 - 4 || h.r[1] > s.bay!.y1 + 4) : holes });

  // ----- far side panel: vents where the case breathes through it -----
  const vents: Rect[] = [];
  const far = ([a, b, c, d]: Rect): Rect => [D - c, b, D - a, d];
  if (!s.meshFar) {
    for (const z of s.zones) {
      if (!z.tray && !z.back) continue;
      const row = Math.max(...Object.entries(z.opts).map(([q, n]) => Number(q) * n));
      const size = Math.max(...Object.keys(z.opts).map(Number));
      vents.push(z.ax === 'fh' ? [z.x + 4, z.y + 4, Math.min(D - 14, z.x + row - 4), z.y + size - 4] : [z.x + 4, Math.max(14, z.y + 4), Math.min(D - 14, z.x + size - 4), Math.min(floor - 14, z.y + row - 4)]);
    }
    if (s.bay) vents.push([Math.max(16, s.bay.x0 + 8), Math.max(14, s.bay.y0 + 8), s.bay.x1 - 8, Math.min(floor - 14, s.bay.y1 - 8)]);
  }
  const cut = apart(vents).map(far);
  if (s.meshFar) k.mesh('far', [4, 4, D - 4, floor - 4], -1.5, FINE);
  else k.plate('far', [4, 4, D - 4, floor - 4], -3, 0, m.shell, cut.map((r) => ({ r, rad: 6 })));
  for (const r of cut) k.mesh('far', r, -1.5, FINE, [], 6);

  // ----- floor: vented under fans that stand on it, or under the power supply -----
  const airIn = (L.shroud ? [[k.rx + 26, (trayZ + W) / 2 - 62, k.rx + 160, (trayZ + W) / 2 + 62] as Rect] : s.floorFans).map(([a, b, c, d]): Rect => [Math.max(a, 14), Math.max(b, 14), Math.min(c, D - 14), Math.min(d, W - 14)]);
  k.plate('bottom', sheet(k, [4, 4, D - 4, W - 4], s.corner, airIn[0]), -3, 0, m.shell, airIn.map((r) => ({ r, rad: 6 })));
  for (const r of airIn) k.mesh('bottom', r, -1.5, HEX, [], 6);

  // ----- power supply bay behind the tray -----
  if (s.bay) {
    const { x0: a, x1: b, y0, y1, front } = s.bay;
    // Shelves above and below it, and the strap round its front end.
    for (const y of [y0 - 3, y1 + 1.5]) k.box('tray', [a, y, b + 6, y + 1.5], 4 - trayZ, Math.min(front, trayZ - 3) - trayZ, m.inner);
    for (const [z0, z1] of [[4, 14], [Math.min(front, trayZ - 3) - 10, Math.min(front, trayZ - 3)]] as const) k.box('tray', [b + 4, y0 - 3, b + 6, y1 + 3], z0 - trayZ, z1 - trayZ, m.inner);
    if (L.psu) frame(k, 'back', [L.psu[0] - 1, L.psu[1] - 1, L.psu[2] + 1, L.psu[3] + 1], 5, 0, 1.4, m.shell);
    // Deeper than the chamber: a cover over it on the board's side of the tray (NV7).
    if (bayCuts) {
      const d = front + 1 - trayZ;
      k.plate('tray', [a, y0 - 5, b + 8, y1 + 5], d, d + 1.5, m.inner, [], 4);
      for (const y of [y0 - 5, y1 + 3.5]) k.box('tray', [a, y, b + 8, y + 1.5], 0, d, m.inner);
      k.box('tray', [b + 6.5, y0 - 5, b + 8, y1 + 5], 0, d, m.inner);
    }
  }
}

/** The power supply shroud: vented under the fans that stand on it, cable holes by the tray, and pads for the unit inside. */
export function plainShroud(k: CaseKit, L: CaseLayout, on: Rect[], into: THREE.Object3D) {
  if (!L.shroud) return;
  const { W, m, trayZ, floor } = k;
  const { x1, y } = L.shroud;
  const x0 = k.rx + 6;
  const x9 = x1 - 14;
  // Clear of the cable holes along the tray, and of the glass-side edge.
  const [z0, z1] = [trayZ + 34, W - 16];
  const cables: Rect[] = [70, 200, 330].filter((x) => x + 62 < x9).map((x) => [x, trayZ + 6, x + 62, trayZ + 26]);
  const vents = (on.length ? on : [[x0 + 24, z0, Math.min(x9, x0 + 190), z1] as Rect]).map(([a, b, c, d]): Rect => [Math.max(a, x0 + 8), Math.max(b, z0), Math.min(c, x9), Math.min(d, z1)]).filter(([a, b, c, d]) => c - a > 20 && d - b > 20);
  const h = floor - 3 - y;
  const side: Rect[] = [[x0 + 14, y + h * 0.28, x0 + 124, floor - 3 - h * 0.28]];
  shroud(
    k,
    L,
    {
      top: [...cables.map((r) => ({ r, rad: 6 })), ...apart(vents).map((r) => ({ r, p: HEX, rad: 6 }))],
      side: side.map((r) => ({ r, p: { k: 'slot', p: 9, q: 26, open: 0.5 }, rad: 3 })),
      end: 1,
    },
    into,
  );
  // Rubber pads the power supply rests on.
  for (const x of [k.rx + 20, k.rx + 130]) for (const z of [(trayZ + W) / 2 - 50, (trayZ + W) / 2 + 38]) k.box('bottom', [x, z, x + 14, z + 12], -9, -3, m.rubber);
  k.flush(into);
}

/** Where a position's fans (or radiator and fans) sit, in case mm: [x0, x1, y0, y1, z0, z1] each. */
export type Ext = [number, number, number, number, number, number];
export interface FanRow {
  z: Zone;
  /** Every place of the row, and whether a fan is in it. */
  spots: { x: number; y: number; z: number; on: boolean }[];
  size: number;
  /** Thickness of the row's fans. */
  d: number;
  /** The radiator in the same position, which the wall has to go round. */
  rad: Ext | null;
}

/**
 * What a row of fans is screwed to: the wall it sits in at the front or beside the board, the roof or the deck, each with an
 * opening for the row. Empty places keep a plate with a round vent, as on a real bracket.
 */
export function fanMount(k: CaseKit, L: CaseLayout, r: FanRow, corner: Corner) {
  const { D, W, m, trayZ, floor } = k;
  const { z, spots, size, d } = r;
  if (!spots.length || z.turn) return;
  const h = size / 2 + 0.8;
  const span = (f: (q: (typeof spots)[number]) => number): [number, number] => [Math.min(...spots.map(f)) - h, Math.max(...spots.map(f)) + h];
  const [x0, x1] = span((q) => q.x);
  const [y0, y1] = span((q) => q.y);
  const [z0, z1] = span((q) => q.z);
  const at = spots[0]!;
  const grow = (o: Rect, e: Rect | null): Rect => (e ? [Math.min(o[0], e[0] - 1), Math.min(o[1], e[1] - 1), Math.max(o[2], e[2] + 1), Math.max(o[3], e[3] + 1)] : o);
  const inside = (o: Rect, lim: Rect): Rect => [Math.max(o[0], lim[0] + 1.5), Math.max(o[1], lim[1] + 1.5), Math.min(o[2], lim[2] - 1.5), Math.min(o[3], lim[3] - 1.5)];
  const round = size / 2 - 3;
  // The fan's four screw holes, at the spacing every maker uses.
  const pitch = (size === 140 ? 124.5 : size === 92 ? 82.5 : size === 120 ? 105 : 0) / 2;
  /** Round vents in the plates over empty places. */
  const blanks = (at2: (q: (typeof spots)[number]) => [number, number], draw: (o: Rect, holes: Hole[]) => void) => {
    for (const q of spots) {
      if (q.on || r.rad) continue;
      const [u, v] = at2(q);
      draw([u - h, v - h, u + h, v + h], [{ c: [u, v], rad: round }, ...(pitch ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : []).map(([a, b]): Hole => ({ c: [u + a! * pitch, v + b! * pitch], rad: 2.2 }))]);
    }
  };

  if (z.ax === 'v') {
    if (z.inw[0] > 0) return; // The rear panel itself holds the rear fans.
    // The steel front wall, seen from the front: u runs from the glass side.
    const lim: Rect = [6, 6, W - trayZ, (L.shroud ? L.shroud.y : floor) - 4];
    const e = r.rad;
    const hole = inside(grow([W - z1, y0, W - z0, y1], e && [W - e[5], e[2], W - e[4], e[3]]), [6, 6, W - trayZ, floor - 4]);
    if (hole[3] > lim[3] - 2) lim[3] = Math.min(floor - 4, hole[3] + 3);
    const dep = at.x + d / 2 - 3 - D;
    k.plate('front', lim, dep - 1.5, dep, m.shell, [{ r: hole, rad: 2 }]);
    blanks((q) => [W - q.z, q.y], (o, c) => k.plate('front', inside(o, lim), dep - 1.5, dep, m.shell, c));
    // A return along the tray side, so the wall reads as folded steel.
    k.box('front', [W - trayZ - 1.5, lim[1], W - trayZ, lim[3]], dep - 14, dep, m.shell);
    return;
  }
  if (z.ax === 'h') {
    const top = z.inw[1] > 0;
    const lim: Rect = [k.rx + 7, trayZ, D - 7, W - 7];
    const e = r.rad;
    const hole = inside(grow([x0, z0, x1, z1], e && [e[0], e[4], e[1], e[5]]), lim);
    if (top) {
      k.plate('top', sheet(k, lim, corner, hole), -9, -7.5, m.shell, [{ r: hole, rad: 2 }]);
      blanks((q) => [q.x, q.z], (o, c) => k.plate('top', inside(o, lim), -9, -7.5, m.shell, c));
      // The rest of the roof, over the chamber behind the tray.
      if (trayZ > 36) k.plate('top', [k.rx + 7, 5, D - 7, trayZ - 1], -9, -7.5, m.shell);
      return;
    }
    // On the shroud: the shroud is what holds them.
    if (L.shroud && at.y < L.shroud.y) return;
    // Low on the floor, whether the fans stand on it or on a radiator.
    const dep = -(z.y + (z.h ?? 25) - 9);
    const deck: Rect = L.shroud ? [L.shroud.x1 + 1, trayZ, D - 7, W - 7] : lim;
    if (deck[2] - hole[2] < 0 || hole[0] < deck[0]) return;
    k.plate('top', sheet(k, deck, corner, hole), dep - 1.5, dep, m.shell, [{ r: hole, rad: 2 }]);
    blanks((q) => [q.x, q.z], (o, c) => k.plate('top', inside(o, deck), dep - 1.5, dep, m.shell, c));
    return;
  }
  if (z.tray) {
    // The wall beside the board, level with the tray.
    const lim: Rect = [L.trayEnd, 6, D - 7, floor - 3];
    const e = r.rad;
    const hole = inside(grow([x0, y0, x1, y1], e && e[5] > trayZ - 4 ? [e[0], e[2], e[1], e[3]] : null), lim);
    k.plate('tray', lim, -2, 0, m.shell, [{ r: hole, rad: 2 }]);
    blanks((q) => [q.x, q.y], (o, c) => k.plate('tray', inside(o, lim), -2, 0, m.shell, c));
    return;
  }
  // A bracket on a side panel: two rails under the screw holes, tied at both ends.
  const face = z.back ? at.z - d / 2 - 1.6 : at.z + d / 2 + 0.2;
  const s0 = 105 / 120 / 2;
  const rail = (u: Rect) => k.box('tray', u, face - trayZ, face + 1.4 - trayZ, m.shell);
  if (z.ax === 'fv') {
    for (const s of [-1, 1]) rail([at.x + s * size * s0 - 6, 6, at.x + s * size * s0 + 6, floor - 4]);
  } else for (const s of [-1, 1]) rail([k.rx + 7, at.y + s * size * s0 - 6, D - 7, at.y + s * size * s0 + 6]);
}
