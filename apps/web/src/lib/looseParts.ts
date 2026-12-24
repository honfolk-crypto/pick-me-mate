/**
 * CPUs and drives on their own, for the part pages. In a build they are mostly hidden (under the cooler, under an M.2
 * shield, in the drive cage), so the build view only draws their outline; here they are drawn as the bare part.
 *
 * Sizes: AMD AM4 and AM5 packages are 40 x 40 mm, Intel LGA1700 and LGA1851 37.5 x 45 mm. M.2 drives are 2280 (22 x 80
 * mm), 2.5" drives 100 x 69.85 x 7 mm (6.8 for the 870 EVO), 3.5" drives 147 x 101.85 mm and 26.1 or 20.2 mm tall (Seagate data sheets).
 * Drives are drawn as the real ones in driveLooks.ts (SATA) and m2Looks.ts. CPUs are in cpuLooks.ts.
 *
 * Every model faces +z with its reading direction along +x, in mm.
 */
import * as THREE from 'three';
import type { CpuSpecs, Part, StorSpecs } from '@pcbuilder/shared';
import { drawCpu } from './cpuLooks';
import { hardDrive, sataSsd } from './driveLooks';
import { m2Drive } from './m2Looks';
import { kit, line, rounded, type LooseModel } from './looseKit';

/** Height (mm) of the 3.5" drives that are slimmer than the usual 26.1 mm, from Seagate's data sheets. */
export const SLIM_HDD: Record<string, number> = {
  'stor-seagate-barracuda-2tb': 20.2,
  'stor-seagate-barracuda-4tb': 20.2,
  'stor-seagate-ironwolf-4tb': 20.2,
};
/** M.2 drives sold with a heatsink: [length, width, height] in mm (Seagate FireCuda 530R Heatsink data sheet). */
const M2_HEATSINK: [RegExp, [number, number, number]][] = [[/^stor-seagate-firecuda-530r-heatsink-/, [80.85, 24.22, 11.1]]];

export function cpuModel(part: Part<CpuSpecs>): LooseModel {
  const k = kit();
  drawCpu(k, part);
  return { group: k.group, dispose: k.dispose };
}

// ---------- drives ----------

export type DriveShape = 'm2' | 'm2-heatsink' | '2.5' | '3.5';

/** Which kind of drive this is and its [length, width, height] in mm. */
export function driveSize(part: Part<StorSpecs>): { shape: DriveShape; mm: [number, number, number] } {
  if (part.specs.m) {
    const hs = M2_HEATSINK.find(([re]) => re.test(part.slug));
    return hs ? { shape: 'm2-heatsink', mm: hs[1] } : { shape: 'm2', mm: [80, 22, 2.4] };
  }
  if (part.type === 'HDD') return { shape: '3.5', mm: [147, 101.85, SLIM_HDD[part.slug] ?? 26.1] };
  return { shape: '2.5', mm: [100, 69.85, part.brand === 'Samsung' ? 6.8 : 7] };
}

export function driveModel(part: Part<StorSpecs>): LooseModel {
  const k = kit();
  const { shape, mm } = driveSize(part);
  if (shape === '2.5') sataSsd(k, part, mm);
  else if (shape === '3.5') hardDrive(k, part, mm);
  else m2Drive(k, part, mm, shape === 'm2-heatsink');
  return { group: k.group, dispose: k.dispose };
}
