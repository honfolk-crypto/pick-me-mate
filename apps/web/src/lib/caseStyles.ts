/**
 * Popular cases drawn as the real thing, one entry per case in STYLES. All sizes in mm, in each side's own frame (see
 * caseKit.ts). Measurements and sources in docs/CASE_LOOKS.md.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import { CaseKit, type CaseMats, type CaseRegistry } from './caseKit';
import { back, feet, glassPanel, ports, shroud, tray, type BackSpec, type CaseLayout, type FootSpec, type ShroudSpec, type TraySpec } from './caseParts';

export interface CaseOptions {
  white: boolean;
  /** Which side panel is on the glass side. */
  side: 'glass' | 'mesh' | 'solid';
}
type Draw = (k: CaseKit, L: CaseLayout, o: CaseOptions) => void;
interface CaseStyle {
  back: BackSpec;
  feet: FootSpec;
  tray: TraySpec;
  shroud?: ShroudSpec;
  front: Draw;
  /** Hidden when looking straight down, so the parts show. */
  top: Draw;
  bottom: Draw;
  /** Both side panels. */
  sides: Draw;
}

const STYLES: Record<CaseLookId, CaseStyle> = {
  'lancool-216': {
    back: { slots: 7, vent: { k: 'hex', p: 6, open: 0.7 }, covers: { k: 'hex', p: 5, open: 0.6 }, rotates: 1, screws: [20, 470] },
    feet: { len: 60, wid: 30, h: 10, front: 30, rear: 30, side: 10 },
    tray: { holes: [{ r: [300, 80, 325, 160], grommet: 1 }, { r: [300, 190, 325, 270], grommet: 1 }] },
    shroud: { top: [{ r: [150, 60, 400, 180], p: { k: 'hex', p: 6, open: 0.6 } }], side: [{ r: [30, 420, 120, 470] }] },
    front(k) {
      k.plate('front', [0, 0, k.W, k.H], -3, 0, k.m.shell, [{ r: [8, 8, k.W - 8, k.H - 8], rad: 4 }], 3);
      k.mesh('front', [8, 8, k.W - 8, k.H - 8], -1, { k: 'hex', p: 5, open: 0.6 });
      k.text('front', 'LIAN LI', k.W / 2, k.H - 20, 5, 0.3);
    },
    top(k) {
      k.plate('top', [0, 0, k.D, k.W], -2, 0, k.m.shell, [{ r: [30, 20, 440, 215], rad: 4 }], 3);
      k.mesh('top', [30, 20, 440, 215], -1, { k: 'round', p: 4, open: 0.5 });
      ports(k, 'top', 'v', 465, [['power', 60], ['usb3', 90], ['usb3', 110], ['c', 130], ['jack', 150], ['reset', 170]]);
    },
    bottom(k) {
      k.plate('bottom', [0, 0, k.D, k.W], -2, 0, k.m.shell, [{ r: [30, 40, 200, 190], rad: 4 }], 3);
      k.mesh('bottom', [30, 40, 200, 190], -1, { k: 'slot', p: 8, q: 40, open: 0.5 });
    },
    sides(k) {
      glassPanel(k, 'side', [3, 3, k.D - 20, k.H - 3], -3, 0, [10, 10, 10, 90]);
      k.plate('far', [3, 3, k.D - 3, k.H - 3], -2, 0, k.m.shell);
    },
  },
};

export interface StyledCase {
  /** Everything but the shroud and the lid. */
  body: THREE.Group;
  shroud: THREE.Group | null;
  lid: THREE.Group;
}

export function styledCase(look: CaseLookId, size: { D: number; H: number; W: number; trayZ: number }, L: CaseLayout, o: CaseOptions, mats: CaseMats, reg: CaseRegistry): StyledCase {
  const s = STYLES[look];
  const k = new CaseKit(size.D, size.H, size.W, size.trayZ, mats, reg);
  const lid = new THREE.Group();
  s.top(k, L, o);
  k.flush(lid);
  let cover: THREE.Group | null = null;
  if (L.shroud && s.shroud) {
    cover = new THREE.Group();
    shroud(k, L, s.shroud, cover);
  }
  s.front(k, L, o);
  s.sides(k, L, o);
  s.bottom(k, L, o);
  back(k, L, s.back);
  tray(k, L, s.tray);
  feet(k, s.feet);
  k.flush();
  return { body: k.group, shroud: cover, lid };
}
