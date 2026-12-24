import type { FormFactor } from '@pcbuilder/shared';

/**
 * Where a motherboard is screwed down, mm from its top rear corner: [towards the front, down]. From Intel's microATX
 * motherboard interface specification 1.2 (figures 2 and 3), which also gives the ATX holes; the case makers' CAD files
 * have their standoffs at the same distances.
 */
const COL = [10.16, 165.1, 237.49] as const;
/** The top rear hole sits further in, clear of the rear ports. */
const TOP_REAR = 33.02;
const ROW = { top: 6.35, mid: 163.83, r: 209.55, s: 229.87, low: 288.29 } as const;

const TOP: [number, number][] = [[TOP_REAR, ROW.top], [COL[1], ROW.top], [COL[2], ROW.top]];
const MID: [number, number][] = COL.map((x) => [x, ROW.mid]);
const ATX: [number, number][] = [...TOP, ...MID, ...COL.map((x): [number, number] => [x, ROW.low])];
const HOLES: Record<FormFactor, [number, number][]> = {
  ITX: [TOP[0]!, TOP[1]!, MID[0]!, MID[1]!],
  mATX: [...TOP, ...MID, [COL[0], ROW.r], [COL[1], ROW.r], [COL[1], ROW.s]],
  ATX,
  // Desktop E-ATX boards (up to 277 mm deep) use the ATX holes.
  EATX: ATX,
};

export const boardHoles = (ff: FormFactor): readonly [number, number][] => HOLES[ff];
