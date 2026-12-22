/**
 * The parts nearly every case has, drawn from each case's own measurements (caseStyles.ts): the rear with its I/O
 * opening, expansion slots, fan vent and power supply opening, the motherboard tray with cable holes, the power supply
 * shroud, feet, front ports and glass panels.
 */
import { SLOT1_MM, SLOT_PITCH_MM } from '@pcbuilder/shared';
import type * as THREE from 'three';
import type { CaseKit, FaceId, Hole, Pattern, Rect } from './caseKit';

/** Where the parts of this build sit in the case (case mm), so openings line up with what shows through them. */
export interface CaseLayout {
  /** The board's top-left corner. */
  bd: { x: number; y: number };
  /** Face of the motherboard, from the far side panel. */
  boardZ: number;
  /** Rear fan: centre height, centre depth (from the far side panel) and the largest size it takes. */
  rear: { y: number; z: number; size: number } | null;
  /** Rear opening of the power supply [z0, y0, z1, y1], when its end faces the back. */
  psu: Rect | null;
  /** Slots (0 = nearest the CPU) taken by the graphics card, whose covers are out. */
  taken: [number, number] | null;
  /** Whether the card stands on edge facing the glass. */
  vertical: boolean;
  /** Where the tray ends towards the front. */
  trayEnd: number;
  /** Where the shroud ends towards the front, when the case has one, and its height above the case's bottom. */
  shroud: { x1: number; h: number } | null;
}

const inset = ([a, b, c, d]: Rect, n: number): Rect => [a + n, b + n, c - n, d - n];

export interface BackSpec {
  slots: number;
  /** The fan vent's pattern, and its outline when it isn't the fan's circle. */
  vent: Pattern;
  ventShape?: 'round' | 'square';
  /** Solid or vented slot covers. */
  covers: Pattern | null;
  /** Vertical slots beside the main ones: how many. */
  vertical?: number;
  /** The slot block is one piece that turns for a vertical card (Lancool 216). */
  rotates?: 1;
  /** Extra perforated areas [z0, y0, z1, y1]. */
  areas?: { r: Rect; p: Pattern; rad?: number }[];
  /** Thumbscrews holding the side panels: heights, on both edges. */
  screws?: number[];
  /** Covers in the case's colour or black. */
  coverMat?: 'shell' | 'dark' | 'inner';
}

/** The back panel. */
export function back(k: CaseKit, L: CaseLayout, s: BackSpec) {
  const { W, H, m } = k;
  const holes: Hole[] = [];
  // Rear I/O opening: 158.75 x 44.45 mm (ATX), from just above the board's top edge.
  const io: Rect = [L.boardZ - 3, L.bd.y - 1, L.boardZ + 41.5, L.bd.y + 157.75];
  holes.push({ r: io });
  const slotV = (i: number) => L.bd.y + SLOT1_MM + i * SLOT_PITCH_MM - 1;
  const z0 = L.boardZ + 2;
  const z1 = Math.min(W - 14, L.boardZ + 110);
  const block: Rect = [z0, slotV(0) - 10.5, z1, slotV(s.slots - 1) + 10.5];
  holes.push({ r: block });
  if (s.vertical) holes.push({ r: vertBlock(k, L, s, z1) });
  if (L.psu) holes.push({ r: L.psu, rad: 3 });
  if (L.rear) {
    // Never into the I/O opening or past the panel's edge.
    const { y, z, size } = L.rear;
    const r = Math.min(size / 2 - 3, W - 7 - z);
    const sq: Rect = [z - r, y - r, z + r, y + r];
    const cut = Math.max(sq[0], io[2] + 3);
    if (s.ventShape === 'square' || cut > z - r * 0.8) {
      const rr: Rect = [cut, sq[1], sq[2], sq[3]];
      holes.push({ r: rr, rad: 14 });
      k.mesh('back', rr, -0.8, s.vent, [], 14);
    } else {
      holes.push({ c: [z, y], rad: r });
      k.mesh('back', sq, -0.8, s.vent, [], r);
    }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const o = (size === 140 ? 124.5 : size === 92 ? 82.5 : 105) / 2;
      if (z + a * o > io[2] + 5 && z + a * o < W - 5) k.disc('back', z + a * o, y + b * o, 3.4, 0, 1.6, m.dark, 2.6);
    }
  }
  for (const a of s.areas ?? []) {
    holes.push({ r: a.r, rad: a.rad ?? 2 });
    k.mesh('back', a.r, -0.8, a.p, [], a.rad ?? 2);
  }
  k.plate('back', [0, 0, W, H], -1.5, 0, m.shell, holes, 2);
  // A folded lip round the I/O and slot openings.
  frame(k, 'back', block, 2, -1.5, 0.6, m.shell);

  const cover = m[s.coverMat ?? 'shell'];
  for (let i = 0; i < s.slots; i++) {
    if (L.taken && !L.vertical && i >= L.taken[0] && i <= L.taken[1]) continue;
    const r: Rect = [z0 + 2, slotV(i) - 9.1, z1 - 2, slotV(i) + 9.1];
    slotCover(k, r, s.covers, cover, false);
  }
  if (s.vertical) {
    const b = vertBlock(k, L, s, z1);
    for (let i = 0; i < s.vertical; i++) {
      if (L.vertical) continue;
      slotCover(k, [b[0] + 1.2 + i * SLOT_PITCH_MM, b[1] + 2, b[0] + 1.2 + i * SLOT_PITCH_MM + 18.2, b[3] - 2], s.covers, cover, true);
    }
  }
  if (s.rotates) for (const [u, v] of [[block[0] - 4, block[1] - 6], [block[2] + 5, block[1] - 6], [block[0] - 4, block[3] + 6], [block[2] + 5, block[3] + 6]] as const) k.disc('back', u, v, 3, 0, 1.8, m.metal);
  // Screws down the slot block's outer edge.
  for (let i = 0; i < s.slots; i++) if (z1 + 6 < W - 5) k.disc('back', z1 + 6, slotV(i), 2.8, 0, 2.4, m.metal);
  for (const v of s.screws ?? []) for (const u of [5.5, W - 5.5]) thumb(k, 'back', u, v);
}
const vertBlock = (k: CaseKit, L: CaseLayout, s: BackSpec, z1: number): Rect => {
  const w = s.vertical! * SLOT_PITCH_MM + 1.5;
  const u1 = Math.min(k.W - 8, z1 + 14 + w);
  const v0 = L.bd.y + SLOT1_MM - 6;
  return [u1 - w, v0, u1, v0 + 116];
};

function slotCover(k: CaseKit, r: Rect, p: Pattern | null, m: THREE.Material, tall: boolean) {
  const v = tall ? ([r[0] + 4, r[1] + 10, r[2] - 4, r[3] - 10] as Rect) : ([r[0] + 10, r[1] + 4, r[2] - 10, r[3] - 4] as Rect);
  k.plate('back', r, -1.2, -0.2, m, p ? [{ r: v, rad: 2 }] : []);
  if (p) k.mesh('back', v, -0.7, p, [], 2, m);
}

/** A knurled thumbscrew. */
export function thumb(k: CaseKit, f: FaceId, u: number, v: number) {
  k.disc(f, u, v, 4.2, 0, 5, k.m.dark, 3.9);
}

/** Four strips round a rectangle, `w` wide, outside it. */
export function frame(k: CaseKit, f: FaceId, [a, b, c, d]: Rect, w: number, d0: number, d1: number, m: THREE.Material) {
  k.box(f, [a - w, b - w, c + w, b], d0, d1, m);
  k.box(f, [a - w, d, c + w, d + w], d0, d1, m);
  k.box(f, [a - w, b, a, d], d0, d1, m);
  k.box(f, [c, b, c + w, d], d0, d1, m);
}

export interface FootSpec {
  /** Outline seen from below, along and across the case (mm), and how far it holds the case off the desk. */
  len: number;
  wid: number;
  h: number;
  /** Distance of the front and rear pairs' outer ends from the case's ends, and of their outer sides from its sides. */
  front: number;
  rear: number;
  side: number;
  rad?: number;
  /** A trim colour base with a rubber pad under it. */
  cap?: 'shell' | 'dark' | 'metal' | 'trim';
  /** A single rail across the full width at each end instead of two feet. */
  rail?: 1;
}
export function feet(k: CaseKit, s: FootSpec) {
  const { D, W, m } = k;
  const pad = Math.min(3, s.h * 0.3);
  for (const u of [s.rear, D - s.front - s.len])
    for (const v of s.rail ? [s.side] : [s.side, W - s.side - s.wid]) {
      const r: Rect = [u, v, u + s.len, v + (s.rail ? W - 2 * s.side : s.wid)];
      k.plate('bottom', r, 0, s.h - pad, m[s.cap ?? 'dark'], [], s.rad ?? 4);
      k.plate('bottom', inset(r, Math.min(3, s.wid * 0.12)), s.h - pad, s.h, m.rubber, [], s.rad ?? 4);
    }
}

export type Port = 'usb' | 'usb3' | 'c' | 'jack' | 'power' | 'reset' | 'button' | 'led';
/**
 * Front ports in a line: [what, position along the line, and size for buttons]. `at` is the fixed coordinate; `along`
 * says which way the line runs on that side.
 */
export function ports(k: CaseKit, f: FaceId, along: 'u' | 'v', at: number, list: [Port, number, number?][], d = 0) {
  const { m } = k;
  const rect = (p: number, l: number, w: number): Rect => (along === 'u' ? [p - l / 2, at - w / 2, p + l / 2, at + w / 2] : [at - w / 2, p - l / 2, at + w / 2, p + l / 2]);
  for (const [t, p, s] of list) {
    const [u, v] = along === 'u' ? [p, at] : [at, p];
    if (t === 'usb' || t === 'usb3') {
      // USB-A: a 13 x 5.6 mm socket in a thin rim, with its tongue.
      k.plate(f, rect(p, 14.6, 7.2), d, d + 0.5, m.metal, [{ r: rect(p, 13, 5.6) }], 1);
      k.box(f, rect(p, 13, 5.6), d, d + 0.15, m.dark);
      const [a, b, c, e] = rect(p, 11.6, 2);
      k.box(f, along === 'u' ? [a, b - 1, c, e - 1] : [a - 1, b, c - 1, e], d + 0.15, d + 0.4, t === 'usb3' ? m.lamp : m.rubber);
    } else if (t === 'c') {
      k.plate(f, rect(p, 10.4, 4.6), d, d + 0.5, m.metal, [{ r: rect(p, 9, 3.2), rad: 1.6 }], 2.3);
      k.plate(f, rect(p, 9, 3.2), d, d + 0.15, m.dark, [], 1.6);
      k.box(f, rect(p, 6.4, 0.7), d + 0.15, d + 0.35, m.metal);
    } else if (t === 'jack') {
      k.disc(f, u, v, 3.6, d, d + 0.5, m.metal);
      k.disc(f, u, v, 1.9, d + 0.5, d + 0.6, m.dark);
    } else if (t === 'led') k.disc(f, u, v, 1.2, d, d + 0.4, m.logo);
    else {
      const r = (s ?? (t === 'power' ? 14 : 6)) / 2;
      k.disc(f, u, v, r + 0.8, d, d + 0.2, m.dark);
      k.disc(f, u, v, r, d + 0.2, d + 1.2, m.trim);
      if (t === 'power') {
        k.ring(f, u, v, r * 0.4, 0.35, d + 1.2, m.logo);
        k.box(f, [u - 0.4, v - r * 0.55, u + 0.4, v - r * 0.1], d + 1.2, d + 1.6, m.logo);
      }
    }
  }
}

/** A glass panel with its printed border (widths left, top, right, bottom), from depth d0 to d1. */
export function glassPanel(k: CaseKit, f: FaceId, r: Rect, d0: number, d1: number, frit: [number, number, number, number] | null, rad = 1) {
  k.plate(f, r, d0, d1, k.m.glass, [], rad);
  if (frit) {
    const [a, b, c, d] = r;
    k.plate(f, r, d0 - 0.5, d0 - 0.1, k.m.frit, [{ r: [a + frit[0], b + frit[1], c - frit[2], d - frit[3]], rad: 2 }], rad);
  }
}

export interface TraySpec {
  /** Cable holes in the tray [x0, y0, x1, y1], with a rubber grommet or bare. */
  holes: { r: Rect; rad?: number; grommet?: 1 }[];
  /** A vertical cover in front of the cable holes: [x0, x1], how far it stands off the tray, and its colour. */
  bar?: { x: [number, number]; y: [number, number]; d: number; m: 'shell' | 'dark' | 'inner' };
  /** Perforated areas of the tray. */
  areas?: { r: Rect; p: Pattern }[];
}
export function tray(k: CaseKit, L: CaseLayout, s: TraySpec) {
  const { H, m } = k;
  const y1 = H - 3;
  const inside = ({ r }: { r: Rect }) => r[0] > 5 && r[2] < L.trayEnd - 2 && r[1] > 5 && r[3] < y1 - 2;
  const hs = s.holes.filter(inside);
  const as = (s.areas ?? []).filter(inside);
  k.plate('tray', [3, 3, L.trayEnd, y1], -2, 0, m.inner, [...hs.map((h) => ({ r: h.r, rad: h.rad ?? 4 })), ...as.map((a) => ({ r: a.r, rad: 3 }))]);
  for (const a of as) k.mesh('tray', a.r, -1, a.p, [], 3, m.inner);
  for (const h of hs) {
    if (!h.grommet) continue;
    k.plate('tray', inset(h.r, -2.5), 0, 1.4, m.rubber, [{ r: inset(h.r, 1.5), rad: 4 }], 6);
    // The rubber flaps, cut across the middle.
    const [a, b, c, d] = h.r;
    const mid = (a + c) / 2;
    const up = d - b > c - a;
    if (up) (k.box('tray', [a, b, mid - 0.5, d], -0.6, 0, m.rubber), k.box('tray', [mid + 0.5, b, c, d], -0.6, 0, m.rubber));
    else (k.box('tray', [a, b, c, (b + d) / 2 - 0.5], -0.6, 0, m.rubber), k.box('tray', [a, (b + d) / 2 + 0.5, c, d], -0.6, 0, m.rubber));
  }
  if (s.bar) k.box('tray', [s.bar.x[0], s.bar.y[0], s.bar.x[1], s.bar.y[1]], 0, s.bar.d, m[s.bar.m]);
}

export interface ShroudSpec {
  /** Vents in its top [x0, z0, x1, z1]. */
  top: { r: Rect; p?: Pattern; rad?: number }[];
  /** Openings and vents in its side facing the glass [x0, y0, x1, y1]. */
  side: { r: Rect; p?: Pattern; rad?: number }[];
  /** Closed at its front end. */
  end?: 1;
  mat?: 'shell' | 'inner';
}
/** The power supply shroud: a folded steel cover, open where the case's is, so the power supply shows through. */
export function shroud(k: CaseKit, L: CaseLayout, s: ShroudSpec, into: THREE.Object3D) {
  if (!L.shroud) return;
  const { H, W, m, trayZ } = k;
  const { x1, h } = L.shroud;
  const y0 = H - h;
  const y1 = H - 3;
  const z1 = W - 5;
  const mt = m[s.mat ?? 'shell'];
  const fits = (r: Rect, lim: Rect) => r[0] > lim[0] && r[1] > lim[1] && r[2] < lim[2] && r[3] < lim[3];
  const tops = s.top.filter((q) => fits(q.r, [6, trayZ, x1, z1]));
  const sides = s.side.filter((q) => fits(q.r, [6, y0, x1 + 1, y1 + 1]));
  // Drawn on the case's outer faces' axes, set back to where the shroud is.
  k.plate('top', [6, trayZ, x1, z1], -y0 - 1.5, -y0, mt, tops.map((q) => ({ r: q.r, rad: q.rad ?? 2 })));
  k.plate('side', [6, y0, x1, y1], z1 - W - 1.5, z1 - W, mt, sides.map((q) => ({ r: q.r, rad: q.rad ?? 2 })));
  for (const q of tops) if (q.p) k.mesh('top', q.r, -y0 - 0.7, q.p, [], q.rad ?? 2, mt);
  for (const q of sides) if (q.p) k.mesh('side', q.r, z1 - W - 0.7, q.p, [], q.rad ?? 2, mt);
  if (s.end) k.box('front', [W - z1, y0, W - trayZ, y1], x1 - k.D - 1.5, x1 - k.D, mt);
  k.flush(into);
}
