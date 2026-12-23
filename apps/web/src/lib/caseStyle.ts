/** What a case drawn in its own look is made of (caseStyles.ts, caseFractal.ts and caseLianLi.ts), and helpers they share. */
import type * as THREE from 'three';
import type { CaseKit, Hole, Rect } from './caseKit';
import type { BackSpec, CaseLayout, FootSpec, ShroudSpec, TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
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
