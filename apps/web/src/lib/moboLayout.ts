/**
 * What a motherboard measured from its maker's straight-on photo looks like (moboLayouts.json, one entry per board).
 * Everything is in mm on the board's face: x from the rear I/O edge, y down from the top edge. Drawn by moboTraced.ts;
 * how the numbers were read, and which are guesses, is in docs/MOBO_LOOKS.md.
 */
import {
  BOARD_SIZE,
  MAX_SLOTS,
  SLOT_PITCH_MM,
  slotFromTop,
  socketAcross,
  SOCKET_TO_SLOT_MM,
  type FormFactor,
  type MoboSpecs,
  type Part,
} from '@pcbuilder/shared';
import layouts from './moboLayouts.json';

export type Pt = [number, number];
export type Finish = 'matte' | 'brushed' | 'gloss';

/** Print on a cover or on the board: x, y is its centre; rot in degrees clockwise; s the letter height. */
export interface MoboText {
  t: string;
  x: number;
  y: number;
  s: number;
  rot?: number;
  c: string;
}
/** An area of a cover in another colour. With `h` it stands that far off the board (a step up from the cover). */
export interface MoboPanel {
  p: Pt[];
  c: string;
  f?: Finish;
  h?: number;
}
/** Fins or vent slots over an area. dir: the way each fin runs. `cut`: slots in the face rather than standing fins. */
export interface MoboFins {
  p?: Pt[];
  dir: 'h' | 'v' | 'diag' | 'diag2';
  pitch: number;
  cut?: 1;
}
export interface MoboCover {
  k: 'io' | 'vrm' | 'm2' | 'chipset' | 'plate' | 'other';
  p: Pt[];
  h: number;
  c: string;
  f?: Finish;
  fins?: MoboFins[];
  panels?: MoboPanel[];
  /** Grooves and printed lines: colour (none: a groove), then points. */
  lines?: { p: Pt[]; c?: string; w?: number }[];
  text?: MoboText[];
  /** Areas that light up. */
  light?: Pt[][];
  screws?: Pt[];
}
export interface MoboSlot {
  y: number;
  x: number;
  s: 16 | 4 | 1;
  /** Metal armour round it. */
  a?: 1;
  c?: string;
}
/** A rear port: type, and its top and bottom edge (y). */
export interface MoboPort {
  t: string;
  y: number;
  h: number;
  c?: string;
}
export interface MoboLayout {
  pcb: string;
  covers: MoboCover[];
  /** Socket centre. */
  socket: Pt;
  /** Centre line (x) of each memory slot, and where they start and end. */
  dimm: number[];
  dimmY: [number, number];
  dimmC?: string[];
  slots: MoboSlot[];
  /** Bare M.2 slots that can be seen: the connector's x, y and the drive's length (minus: runs towards the rear). */
  m2?: [number, number, number][];
  /** Top left corner and pins of each CPU power plug (`v`: runs down the board). */
  eps?: [number, number, number, ('v' | 'h')?][];
  /** Top left corner of the 24-pin plug; 'h' when it lies along the board's width. */
  atx?: [number, number, ('v' | 'h')?];
  /** SATA: x, y of the block's top left corner, ports, and 'side' (lies flat, facing the edge) or 'up'. */
  sata?: [number, number, number, 'side' | 'up'][];
  /** Other plugs and headers: x, y, width, height, colour. */
  hdr?: [number, number, number, number, string][];
  bat?: Pt;
  chokes?: Pt[];
  chokeC?: string;
  caps?: Pt[];
  /** Audio capacitors, where they stand out in their own colour. */
  acaps?: Pt[];
  acapC?: string;
  /** Bare chips: x, y, width, height. */
  chips?: [number, number, number, number][];
  /** Mounting holes. */
  holes?: Pt[];
  /** Print and coloured areas on the circuit board itself. */
  art?: MoboPanel[];
  lines?: { p: Pt[]; c: string; w?: number }[];
  text?: MoboText[];
  ports?: MoboPort[];
}

const DATA = layouts as unknown as Record<string, MoboLayout | string>;

/** The measured layout of a catalogue board, or null when it has not been measured. Twins point to each other. */
export function moboLayoutFor(m: Pick<Part, 'slug'> | null | undefined): MoboLayout | null {
  if (!m) return null;
  let d = DATA[m.slug.replace(/^mobo-/, '')];
  if (typeof d === 'string') d = DATA[d];
  return d && typeof d === 'object' ? d : null;
}

/** Expansion slots sit at fixed positions, 20.32 mm apart: the position a measured slot is nearest to. */
export const slotPos = (y: number, ff: FormFactor) =>
  ff === 'ITX' ? 1 : Math.max(1, Math.min(MAX_SLOTS[ff], Math.round((y - slotFromTop(ff)) / SLOT_PITCH_MM) + 1));

export interface BoardPlace {
  /** Socket centre. */
  sx: number;
  sy: number;
  /** Left edge of each memory slot, and where the slots start and end. */
  ram: number[];
  ramY: [number, number];
}

/**
 * Where a board's socket and memory slots are, in mm from its top rear corner: measured, or else the usual places.
 * Down the board the socket goes by its distance to the first x16 slot, which cooler and card clearances use too.
 */
export function boardPlace(m: Part<MoboSpecs>): BoardPlace {
  const [w, h] = BOARD_SIZE[m.specs.ff];
  const sy = slotFromTop(m.specs.ff) + ((m.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM - (m.specs.sd ?? SOCKET_TO_SLOT_MM);
  const L = moboLayoutFor(m);
  if (L) return { sx: L.socket[0], sy, ram: L.dimm.map((x) => x - 3), ramY: L.dimmY };
  const n = m.specs.ram ?? 4;
  // About 62% across a full-width board; by the right-hand edge on Mini-ITX.
  const at = (i: number) => (m.specs.ff === 'ITX' ? w - 14 - (n - i) * 9 : w * 0.62 + i * 9);
  return { sx: w * socketAcross(m.specs.ff), sy, ram: Array.from({ length: n }, (_, i) => at(i)), ramY: [14, 14 + Math.min(133, h * 0.6)] };
}
