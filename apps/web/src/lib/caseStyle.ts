/** What a case drawn in its own look is made of (caseStyles.ts, caseFractal.ts, caseLianLi.ts and caseMakers.ts), and helpers they share. */
import type * as THREE from 'three';
import type { CaseKit, Face, Hole, Rect } from './caseKit';
import type { BackSpec, CaseLayout, FootSpec, ShroudSpec, TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
  /** The colour's name, where a detail goes with it (the X50's feet). */
  colour?: string;
  /** Which side panel is on the glass side. */
  side: 'glass' | 'mesh' | 'solid';
  /** Whether a fan position (its id) has any fans switched on, for panels that change with it. */
  fans: (zone: string) => boolean;
  /** Where the liquid cooler's radiator is mounted (a fan position's id). */
  rad: string | null;
  /** Built-in lighting, made only where the case has it. */
  light: () => THREE.Material;
}
export type Draw = (k: CaseKit, L: CaseLayout, o: CaseOptions) => void;
export interface CaseStyle {
  back: BackSpec;
  /** Left out where the feet are drawn with the bottom. */
  feet?: FootSpec;
  /** The maker's accent colour (USB tongues, tabs). */
  accent?: string;
  /** Colour of the inside, where every version has the same one. */
  inner?: string;
  /** 1 where coloured versions keep a black frame, back and inside (Y60). */
  twoTone?: 1;
  /** Where the tray ends, when it stops short of the front. */
  trayEnd?: number;
  tray: TraySpec;
  shroud?: ShroudSpec;
  /**
   * Where the shroud's lift-out front section ends [top, side, mm from the back]. It is out when a radiator stands at
   * the front or lies on the floor.
   */
  shroudTo?: [number, number];
  /** Where the front panel starts (mm from the back): the tray and shroud end there. */
  front1: number;
  front: Draw;
  /** Extra details inside. */
  inside?: Draw;
  /** Hidden when looking straight down, so the parts show. */
  top: Draw;
  bottom: Draw;
  /** Both side panels. */
  sides: Draw;
}

/** Points given from the glass side, as case-frame depth (from the far side panel). */
export const across = (k: CaseKit, w: number) => k.W - w;
/** The steel frame seen behind a side panel: its opening [from the back, from the top, ..], starting `from` mm down. */
export const sideFrame = (k: CaseKit, x1: number, open: Rect, rad = 3, from = 0) => k.plate('side', [k.rx, from, x1, k.floor], -6, -4.6, k.m.inner, [{ r: open, rad }]);

/** Corsair's sails, h mm tall, centred on (u, v). */
export function sails(k: CaseKit, f: Face, u: number, v: number, h: number, d: number) {
  const s = h / 12;
  for (const [x, top, w] of [[-5.6, 1.5, 3.4], [-2.2, -2, 3.8], [1.8, -5.6, 4.4]] as const) {
    k.plate(f, ([[x, 5.4], [x + 0.3, top + 3], [x + w * 0.75, top], [x + w * 0.6, top + 4], [x + w * 0.95, 5.4]] as [number, number][]).map(([a, b]) => [u + a * s, v + b * s]), d, d + 0.3, k.m.logo);
  }
}

/**
 * The frame of side fans beside the board, `deep` mm behind the tray's face: a panel [x0, y0, x1, y1] with a round opening
 * for each fan (heights of their centres, all `x` mm from the back) and screw slots down both sides
 * (`rad` is the opening's radius: 57 for 120 mm fans).
 */
export function sideFans(k: CaseKit, [x0, y0, x1, y1]: Rect, x: number, at: number[], deep = 28, rad = 57) {
  const holes: Hole[] = at.map((v) => ({ c: [x, v], rad }));
  for (const v of at) for (const u of [x - rad - 9, x + rad + 6]) if (u > x0 + 1 && u + 4 < x1) holes.push({ r: [u, v - 42, u + 3.5, v + 42], rad: 1.7 });
  k.plate('tray', [x0, y0, x1, y1], -deep, 1.5 - deep, k.m.inner, holes);
  k.box('tray', [x0 - 1.5, y0, x0, y1], -deep, 0, k.m.inner);
}
/** A thin flat bar between two points of a side. */
export function bar(k: CaseKit, f: Face, [a, b]: [number, number], [c, d]: [number, number], w: number, d0: number, d1: number, m: THREE.Material) {
  const n = Math.hypot(c - a, d - b);
  const [x, y] = [((b - d) / n) * (w / 2), ((c - a) / n) * (w / 2)];
  k.plate(f, [[a + x, b + y], [c + x, d + y], [c - x, d - y], [a - x, b - y]], d0, d1, m);
}
/** A plus-shaped outline: a rectangle [w0, h0, w1, h1] with c mm square corners cut out for the fan's screws. */
export function plus(W: number, [w0, h0, w1, h1]: Rect, c: number): [number, number][] {
  const [a, b] = [W - w1, W - w0];
  return [[a + c, h0], [b - c, h0], [b - c, h0 + c], [b, h0 + c], [b, h1 - c], [b - c, h1 - c], [b - c, h1], [a + c, h1], [a + c, h1 - c], [a, h1 - c], [a, h0 + c], [a + c, h0 + c]];
}
/** A rectangle given from the glass side, on the back's own axis. */
export const onBack = (W: number, [w0, h0, w1, h1]: Rect): Rect => [W - w1, h0, W - w0, h1];
/** Lian Li's rubber cable flap: a sheet over an opening, slit across every 24 mm. */
export function flap(k: CaseKit, r: Rect, d = 0) {
  k.plate('tray', r, d, d + 1.4, k.m.rubber, [], 5);
  for (let v = r[1] + 16; v < r[3] - 6; v += 24) k.box('tray', [r[0] + 3, v - 0.5, r[2] - 3, v + 0.5], d + 1.4, d + 1.7, k.m.dark);
}
/** Lian Li's open fan bracket beside the board, set back behind the tray: its outline, its opening, and upright slots either side. */
export function openBracket(k: CaseKit, r: Rect, open: Rect, deep = 31) {
  const s: Hole[] = [];
  const n = Math.floor((r[3] - r[1] - 30) / 76);
  for (let i = 0; i < n; i++) for (const u of [open[0] - 14, open[2] + 8]) s.push({ r: [u, r[1] + 24 + i * 76, u + 6, r[1] + 86 + i * 76], rad: 3 });
  k.plate('tray', r, -deep, 1.5 - deep, k.m.inner, [{ r: open, rad: 8 }, ...s]);
  k.box('tray', [r[0] - 1.5, r[1], r[0], r[3]], -deep, 0, k.m.inner);
}
