/**
 * The foot of the Lancool 207 Digital's front, with its 6" screen (1600 x 720), from Lian Li's CAD file for it. The rest is
 * the Lancool 207 (caseStyles.ts). All sizes in mm.
 */
import type { CaseKit } from './caseKit';
import { statsScreen } from './caseScreens';

export function screenBase(k: CaseKit) {
  const { D, W, m } = k;
  // How far the screen's glass sits behind the front face.
  const deep = 3.7;
  const x = D - deep;
  const z = 20 - (deep * 20) / 15;
  k.plate('top', [[420, 0], [441, 0], [x, z], [x, W - z], [441, W], [420, W]], -444, -353, m.shell);
  for (const s of [0, 1]) k.plate('top', ([[x, z], [D, 20], [x, 20]] as [number, number][]).map(([a, b]) => [a, s ? W - b : b]), -444, -353, m.shell);
  k.plate('front', [20, 353, W - 20, 444], -deep, 0, m.shell, [{ r: [38.5, 361.2, 180.5, 432.2], rad: 1 }]);
  k.box('front', [38.5, 361.2, 180.5, 432.2], -deep, -deep + 0.2, m.dark);
  statsScreen(k, 'front', [40.2, 362.8, 178.8, 430.6], -deep + 0.3);
  // The tab the filter pulls out by.
  k.box('front', [90, 440, 129, 445.5], -4, 1.2, m.trim);
}
