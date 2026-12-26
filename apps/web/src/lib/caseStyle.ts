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
  /** The side panel is taken off. */
  open?: boolean;
  /** Whether a fan position (its id) has any fans switched on, for panels that change with it. */
  fans: (zone: string) => boolean;
  /** How many of its fans are switched on, for a plate that makes way for the last one (Cronox ARGB). */
  fansOn: (zone: string) => number;
  /** Where the liquid cooler's radiator is mounted (a fan position's id). */
  rad: string | null;
  /** Length of the graphics card fitted, for a cover that has to come out for a long one (Tower 300). */
  card?: number;
  /** Height of the air cooler fitted, for a fan bracket that has to come off for a tall one (2000D). */
  cooler?: number;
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
  /** Colour of the inside, where every version has the same one; 'shell' where a light or coloured case is painted alike inside. */
  inner?: string;
  /** 1 where the white case's top has a pale dust filter under it, not a black one (GT302). */
  paleFilter?: 1;
  /** The rubber round the cable holes, where it doesn't go with the outside's colour. */
  rubber?: 'white' | 'black';
  /** Colours that are built differently, by the colour's name (the Y70 Touch's Panda: white outside, black inside). */
  versions?: Record<string, CaseStyle>;
  /** 1 where coloured versions keep a black frame, back and inside (Y60). */
  twoTone?: 1;
  /** A cut front corner on the glass side: where it starts [mm from the back, mm from the glass side]. Fan rails stop short of it. */
  cut?: [number, number];
  /** Where the tray ends, when it stops short of the front. */
  trayEnd?: number;
  /** 1 where the tray goes on to there behind the side fans too, with openings of its own for them. */
  trayPast?: 1;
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
export function sails(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material = k.m.logo) {
  const s = h / 12;
  for (const [x, top, w] of [[-5.6, 1.5, 3.4], [-2.2, -2, 3.8], [1.8, -5.6, 4.4]] as const) {
    k.plate(f, ([[x, 5.4], [x + 0.3, top + 3], [x + w * 0.75, top], [x + w * 0.6, top + 4], [x + w * 0.95, 5.4]] as [number, number][]).map(([a, b]) => [u + a * s, v + b * s]), d, d + 0.3, m);
  }
}

/**
 * The frame of side fans beside the board, `deep` mm behind the tray's face: a panel [x0, y0, x1, y1] with a round opening
 * for each fan (heights of their centres, all `x` mm from the back)
 * (`rad` is the opening's radius: 57 for 120 mm fans).
 */
export function sideFans(k: CaseKit, [x0, y0, x1, y1]: Rect, x: number, at: number[], deep = 28, rad = 57) {
  const holes: Hole[] = at.map((v) => ({ c: [x, v], rad }));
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
/** Rows of measured screw slots, 5 mm wide, running front to back: each row's middle [mm from the glass side], each slot's ends [mm from the back]. */
export const slotRows = (W: number, rows: number[], spans: [number, number][]): Hole[] => rows.flatMap((w) => spans.map(([a, b]): Hole => ({ r: [a, W - w - 2.5, b, W - w + 2.5], rad: 2.5 })));
/** Lian Li's rubber cable flap: a sheet over an opening, slit across every 24 mm. */
export function flap(k: CaseKit, r: Rect, d = 0) {
  k.plate('tray', r, d, d + 1.4, k.m.rubber, [], 5);
  for (let v = r[1] + 16; v < r[3] - 6; v += 24) k.box('tray', [r[0] + 3, v - 0.5, r[2] - 3, v + 0.5], d + 1.4, d + 1.7, k.m.dark);
}
/** Lian Li's open fan bracket beside the board, set back behind the tray: its outline and its opening. */
export function openBracket(k: CaseKit, r: Rect, open: Rect, deep = 31) {
  k.plate('tray', r, -deep, 1.5 - deep, k.m.inner, [{ r: open, rad: 8 }]);
  k.box('tray', [r[0] - 1.5, r[1], r[0], r[3]], -deep, 0, k.m.inner);
}
