/** What a case drawn in its own look is made of (caseStyles.ts and caseFractal.ts), and two helpers they share. */
import type * as THREE from 'three';
import type { CaseKit, Rect } from './caseKit';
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
