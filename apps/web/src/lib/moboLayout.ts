/**
 * Where everything sits on each motherboard, measured on the maker's straight-on photo (moboLayouts.json, one entry
 * per board; written by tools/boards/layouts.py). In mm on the board's face: x from the rear I/O edge, y down from
 * the top edge. Drawn by moboTraced.ts; how it was measured, and what is a guess, is in docs/MOBO_LOOKS.md.
 */
import {
  boardSize,
  MAX_SLOTS,
  SLOT_PITCH_MM,
  SLOT1_MM,
  socketAcross,
  SOCKET_TO_SLOT_MM,
  type FormFactor,
  type MoboSpecs,
  type Part,
} from '@pcbuilder/shared';
import layouts from './moboLayouts.json';

export type Pt = [number, number];
type Box = [x: number, y: number, w: number, h: number];

/** A heatsink or cover: its real outline, how far it stands off the board, and the parts of it that stand higher or lower. */
export interface MoboCover {
  k: 'io' | 'vrm' | 'm2' | 'chipset' | 'plate' | 'other';
  p: Pt[];
  h: number;
  /** Colour of its sides. */
  c: string;
  steps?: { p: Pt[]; h: number }[];
  /** Areas that light up. */
  light?: Pt[][];
}
/** An expansion slot: its middle line, where it starts, its size and whether it has metal armour. */
export interface MoboSlot {
  y: number;
  x: number;
  s: 16 | 4 | 1;
  a?: 1;
  /** Colour of its plastic. */
  c?: string;
}
/** A rear port: its kind, where it is down the board (y, h) and off it (z0 to z1), and the colour inside. */
export interface MoboPort {
  t: string;
  y: number;
  h: number;
  z0: number;
  z1: number;
  c?: string;
}
export interface MoboLayout {
  /** Whose photo is shown on it, when not its own (a board that looks the same). */
  photo?: string;
  /** How much the camera spread things out per mm of height, seen from the board's centre, or from `cam` on angled photos. */
  k: number;
  cam?: Pt;
  /** On photos taken from an angle: how far things lean, in mm per mm of height. */
  shift?: Pt;
  /** Room round the board in its photo, mm, when it isn't 8. */
  m?: number;
  pcb: string;
  /** The board's right-hand edge from top to bottom, where it steps in (often at the SATA ports). */
  edge?: Pt[];
  covers: MoboCover[];
  socket: Pt;
  /** Centre line of each memory slot, and where they start and end. */
  dimm: number[];
  dimmY: Pt;
  dimmC: string;
  slots: MoboSlot[];
  /** Plugs, headers, ports and chips: a box and its height. */
  boxes: [...Box, z: number, colour: string][];
  /** Round parts (capacitors, the battery): centre, radius, height. */
  rounds: [x: number, y: number, r: number, z: number, colour: string][];
  ports?: MoboPort[];
  /** Colour of the rear I/O plate. */
  shield?: string;
  /** The first M.2 slot, when it has no cover: where a drive starts and its middle line. */
  ssd?: Pt;
}

const DATA = layouts as unknown as Record<string, MoboLayout>;
const key = (m: Pick<Part, 'slug'>) => m.slug.replace(/^mobo-/, '');

/** The measured layout of a catalogue board, or null when it has not been measured. */
export function moboLayoutFor(m: Pick<Part, 'slug'> | null | undefined): MoboLayout | null {
  return (m && DATA[key(m)]) || null;
}
/** The file name of the photo a measured board is drawn with, or null. */
export function boardPhotoFor(m: Pick<Part, 'slug'> | null | undefined): string | null {
  const L = moboLayoutFor(m);
  return m && L ? (L.photo ?? key(m)) : null;
}

/** Expansion slots sit at fixed positions, 20.32 mm apart: the position a measured slot is nearest to. */
export const slotPos = (y: number, ff: FormFactor) =>
  ff === 'ITX' ? 1 : Math.max(1, Math.min(MAX_SLOTS[ff], Math.round((y - SLOT1_MM) / SLOT_PITCH_MM) + 1));

export interface BoardPlace {
  /** Socket centre. */
  sx: number;
  sy: number;
  /** Left edge of each memory slot, and where the slots start and end. */
  ram: number[];
  ramY: Pt;
  /** Middle line and start of the first x16 slot. */
  slotX: number;
  slotY: number;
}

/** Where a board's socket, memory slots and first x16 slot are, in mm from its top rear corner: measured, or else the usual places. */
export function boardPlace(m: Part<MoboSpecs>): BoardPlace {
  const [w, h] = boardSize(m);
  const L = moboLayoutFor(m);
  const first = L?.slots.find((s) => s.s === 16);
  const slotY = SLOT1_MM + ((m.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
  if (L) return { sx: L.socket[0], sy: L.socket[1], ram: L.dimm.map((x) => x - 3), ramY: L.dimmY, slotX: first?.x ?? 41.5, slotY: first?.y ?? slotY };
  const n = m.specs.ram ?? 4;
  // About 62% across a full-width board; by the right-hand edge on Mini-ITX.
  const at = (i: number) => (m.specs.ff === 'ITX' ? w - 14 - (n - i) * 9 : w * 0.62 + i * 9);
  return {
    sx: w * socketAcross(m.specs.ff),
    sy: slotY - (m.specs.sd ?? SOCKET_TO_SLOT_MM),
    ram: Array.from({ length: n }, (_, i) => at(i)),
    ramY: [14, 14 + Math.min(133, h * 0.6)],
    slotX: 50,
    slotY,
  };
}
