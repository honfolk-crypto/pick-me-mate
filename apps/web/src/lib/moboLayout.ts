/**
 * Where everything sits on each motherboard, measured on the maker's straight-on photo (moboLayouts.json, one entry
 * per board; written by tools/boards/layouts.py). In mm on the board's face: x from the rear I/O edge, y down from
 * the top edge. Loaded with the 3D view only; boardPlace.ts has the few numbers the flat plan needs too. Drawn by
 * moboTraced.ts; how it was measured, and what is a guess, is in docs/MOBO_LOOKS.md.
 */
import { MAX_SLOTS, SLOT1_MM, SLOT_PITCH_MM, type FormFactor, type Part } from '@pcbuilder/shared';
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
/** An expansion slot: its middle line, where it starts, how long it is (not how fast) and whether it has metal armour. */
export interface MoboSlot {
  y: number;
  x: number;
  s: 16 | 4 | 1;
  a?: 1;
  /** Full length, but without the clip at its end. */
  open?: 1;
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
  /** Areas of the board itself that light up, through its print. */
  lit?: Pt[][];
  socket: Pt;
  /** Centre line of each memory slot, and where they start and end. */
  dimm: number[];
  dimmY: Pt;
  dimmC: string;
  slots: MoboSlot[];
  /** Shape of the clip at the end of a card slot, where it isn't the usual wide one. */
  latch?: 'square' | 'slim';
  /** Plugs, headers, ports and chips: a box and its height. */
  boxes: [...Box, z: number, colour: string][];
  /** Round parts (capacitors, the battery): centre, radius, height. */
  rounds: [x: number, y: number, r: number, z: number, colour: string][];
  ports?: MoboPort[];
  /** Colour of the rear I/O plate. */
  shield?: string;
  /** Has a picture of its rear ports (boards/rear/, REAR_VIEW): of the plate they come through, or of the bare ports. */
  rear?: 'plate' | 'bare';
  /** That picture is put together from the same kinds of port on other boards (tools/boards/ports.py). */
  rearSet?: 1;
  /** The first M.2 slot, when it has no cover: where a drive starts and its middle line. */
  ssd?: Pt;
}

/** What a rear picture shows, mm: along the board's edge from y0 to y1, off its face from z0 to z1 (tools/boards/photos.py). */
export const REAR_VIEW = { y0: -1.5, y1: 158, z0: -5, z1: 43.5 } as const;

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
