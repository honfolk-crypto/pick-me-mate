/**
 * Where a board's socket, memory slots and first graphics card slot are: measured (moboPlaces.json, written by
 * tools/boards/layouts.py along with the full layouts in moboLayouts.json), or else the usual places.
 */
import { boardSize, SLOT1_MM, SLOT_PITCH_MM, SOCKET_TO_SLOT_MM, socketAcross, type MoboSpecs, type Part } from '@pcbuilder/shared';
import places from './moboPlaces.json';

/** s: socket centre; r: middle line of each memory slot; y: where those start and end; x: start and middle line of the first x16 slot. */
const PLACES = places as unknown as Record<string, { s: [number, number]; r: number[]; y: [number, number]; x?: [number, number] } | undefined>;

export interface BoardPlace {
  /** Socket centre. */
  sx: number;
  sy: number;
  /** Left edge of each memory slot, and where the slots start and end. */
  ram: number[];
  ramY: [number, number];
  /** Middle line and start of the first x16 slot. */
  slotX: number;
  slotY: number;
}

/** Where a board's socket, memory slots and first x16 slot are, in mm from its top rear corner: measured, or else the usual places. */
export function boardPlace(m: Part<MoboSpecs>): BoardPlace {
  const [w, h] = boardSize(m);
  const L = PLACES[m.slug.replace(/^mobo-/, '')];
  const slotY = SLOT1_MM + ((m.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
  if (L) return { sx: L.s[0], sy: L.s[1], ram: L.r.map((x) => x - 3), ramY: L.y, slotX: L.x?.[0] ?? 41.5, slotY: L.x?.[1] ?? slotY };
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
