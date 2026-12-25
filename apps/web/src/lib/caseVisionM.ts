/**
 * Lian Li's O11 Vision-M and its Digital version: a small dual-chamber case with glass on the front, side and roof, and a
 * box along the top that hides the radiator. Every size is read from Lian Li's own CAD files; see docs/CASE_LOOKS.md.
 * All sizes in mm.
 */
import type { CaseKit, Pattern, Rect } from './caseKit';
import type { TrayDetails } from './caseDetails';
import { tilted } from './caseLianLi';
import { frame, ports, thumb } from './caseParts';
import { statsScreen } from './caseScreens';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const W = 275;
const D = 420;
const HEX: Pattern = { k: 'hex', p: 8, open: 0.7 };
const FINE: Pattern = { k: 'hex', p: 2.8, open: 0.45 };
/** Where the glass ends at the foot, and the roof's painted part ends on the glass side (from the far side). */
const FOOT = 368;
const ROOF = 155;
/** How far behind the tray's face the bracket for the fans beside the board stands. */
const DEEP = 16.7;

export const VISION_M_TRAY: TrayDetails = {
  open: [
    { pts: [[46, 124.5], [178, 124.5], [201.5, 150], [201.5, 236], [182, 255.4], [40, 255.4], [21.7, 237], [21.7, 148]] },
    { r: [251.7, 105.3, 283, 233.5], rim: 5, slit: 'line' },
    { r: [251.7, 249.5, 283, 358.5], rim: 5, slit: 'line' },
  ],
  cuts: [{ r: [79, 101.7, 87, 119.7] }, { r: [127.3, 98.5, 142.3, 119.6], rad: 3 }],
  tiesV: [[208.3, 198.6, 28], [244.3, 198.6, 28], [206.8, 281.6, 28], [244.3, 281.6, 28]],
  taps: [[36.2, 97.5], [168.3, 97.5], [225.5, 97.5]],
  holes: [[64.8, 109.9, 2.7], [192.8, 118.4, 5.2]],
};

/** The board's opening beside the fans: bracket and its window, notched where the fans' screws sit. */
const WINDOW: Pt[] = [[296, 106], [395, 106], [395, 126], [400.6, 134], [400.6, 204], [394, 212], [394, 242], [400.6, 250], [400.6, 322], [395, 330], [395, 347], [302, 347], [302, 330], [296, 322], [296, 250], [302, 242], [302, 212], [296, 204]];

function visionM(digital: boolean): CaseStyle {
  /** The upright face of the box that hides the radiator, from the far side. */
  const face = digital ? 154.8 : 143.5;
  return {
    front1: 414,
    trayEnd: 284.5,
    back: {
      slots: 5,
      slotW: 104,
      vent: HEX,
      ventPts: [[160, 21], [247, 21], [247, 52], [254, 60], [254, 103], [247, 112], [247, 152], [254, 160], [254, 212], [247, 222], [247, 246], [160, 246], [160, 222], [153, 212], [153, 160], [160, 152], [160, 112], [153, 103], [153, 60], [160, 52]],
      covers: { k: 'hex', p: 5.6, open: 0.6 },
      screws: [],
    },
    tray: { outline: [[1.1, 90.9], [284.5, 90.9], [284.5, 366], [252, 366], [252, 354.5], [185, 354.5], [185, 366], [149, 366], [149, 354.5], [57, 354.5], [57, 366], [1.1, 366]] },
    front(k, _L, o) {
      const { m } = k;
      // Glass meets the side and the roof edge to edge; a steel strip covers the chamber behind the board.
      k.plate('front', [1.6, 3.5, W - 64, FOOT], -4, 0, m.glass);
      k.box('front', [W - 75, 3.5, W - 64, FOOT], -5, -4.1, m.frit);
      k.box('front', [1.6, 351, W - 64, FOOT], -6, -4.1, o.white ? m.shell : m.frit);
      k.plate('front', [W - 63.4, 3.5, W, FOOT], -5, 0, m.shell, [], 1);
      // The metal corner that holds the three panes together.
      k.box('front', [5, 8, 27, 29], -8, -4.6, o.white ? m.metal : m.frit);
    },
    top(k, _L, o) {
      const { m } = k;
      // One pane covers the whole roof: painted over the far chamber, with a mesh window set in it.
      const r: Rect = [23.3, 23.3, 396.7, 139.7];
      k.plate('top', [0.5, 0.5, D - 0.5, ROOF], -3.1, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 2);
      k.plate('top', [0.5, ROOF, D - 0.5, W - 0.5], -3.1, 0, m.glass);
      k.box('top', [0.5, ROOF, 19, W - 5], -4.2, -3.3, m.frit);
      k.plate('top', [[391, W - 4.5], [415, W - 4.5], [415, W - 28.5]], -5, -3.4, o.white ? m.metal : m.frit);
      // The fan plate under it: one long opening.
      k.plate('top', [11, 6, 403, 135], -10, -9, m.inner, [{ r: [23.8, 23.6, 390.5, 130.2], rad: 6 }]);
    },
    bottom(k) {
      const { m, H } = k;
      k.plate('bottom', [0, 0.8, 414, W - 6], -1.5, 0, m.shell, [{ r: [26.3, 143.2, 386.7, 255.9], rad: 3 }], 1);
      // The fan plate in the floor, then the long filter with four windows, which slides out on the glass side.
      const at = (y: number) => y - k.floor;
      k.plate('bottom', [24.3, 135.7, 388.7, 258.5], at(371.3) - 0.8, at(371.3), m.inner, [{ r: [30.6, 147.2, 382.4, 244.8], rad: 5 }]);
      const win: Rect[] = [[28.9, 145.8, 110.7, 253.4], [115.7, 145.8, 200.7, 253.4], [205.7, 145.8, 290.7, 253.4], [295.7, 145.8, 384.1, 253.4]];
      k.plate('bottom', [15, 135.2, 398, 272.6], at(377.8), at(383.2), m.dark, win.map((r) => ({ r, rad: 3 })), 3);
      for (const r of win) k.mesh('bottom', r, at(381.2), { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      // Four sloping feet; the ports are in the front of the one on the far side.
      const foot = (a: Rect, b: Rect, pad: Rect) => {
        k.taper('bottom', a, b, 0, at(393), m.trim);
        k.box('bottom', pad, at(393), at(H), m.rubber);
      };
      foot([0, 0.5, 59, 50], [0, 0.5, 40, 31], [2, 3, 30, 23]);
      foot([0, 225, 52, W - 1], [0, 243, 40, W - 1], [2, 251.7, 38.8, 271.6]);
      foot([367, 225, D, W - 1], [380, 243, D, W - 1], [382, 251.7, 416.8, 271.6]);
      foot([359, 0.5, D, 126], [374, 0.5, D, 104], [386, 5, 416, 99]);
      k.plate('front', [W - 111, 368.5, W - 94, 384.5], 0, 0.6, m.trim, [], 2);
      ports(k, 'front', 'u', 376.3, [['jack', W - 85.9], ['c', W - 69.5], ['usb3', W - 49.5], ['usb3', W - 27.5]], 0);
    },
    sides(k, _L, o) {
      const { m } = k;
      k.plate('side', [0.5, 3.5, 418.4, FOOT], -4, 0, m.glass);
      k.box('side', [0.5, 3.5, 19, FOOT], -5.2, -4.1, o.white ? m.shell : m.frit);
      k.box('side', [0.5, 351, 414, FOOT], -5.2, -4.1, o.white ? m.shell : m.frit);
      // The far side is one sheet, perforated over most of it.
      const r: Rect = [D - 387, 64.5, D - 27, 342];
      k.plate('far', [D - 413.6, 3.6, D, FOOT], -1.6, 0, m.shell, [{ r }], 1);
      k.mesh('far', r, -0.8, FINE);
    },
    inside(k) {
      const { m } = k;
      const t = k.trayZ;
      // The box over the board: an upright face, and a perforated floor sloping up to it. It stops short at the back, where the tubes come down.
      const lcd: Rect = [59.5, 16.3, 284.6, 69.5];
      k.plate('tray', [2, 7, 413, digital ? 78 : 76.8], face - t - 1.2, face - t, m.inner, digital ? [{ r: lcd, rad: 1 }] : []);
      if (digital) {
        k.box('tray', lcd, face - t - 1.2, face - t - 1, m.dark);
        statsScreen(k, 'tray', [lcd[0] + 0.8, lcd[1] + 0.8, lcd[2] - 0.8, lcd[3] - 0.8], face - t - 0.8);
      }
      const slope = tilted(k, [W - 90, 91], [W - face, digital ? 78 : 76.8]);
      const long = Math.hypot(face - 90, 91 - 77);
      k.plate(slope, [162, 0, 411, long], -1, 0, m.inner, [{ r: [170, 5, 400, long - 5], rad: 2 }]);
      k.mesh(slope, [170, 5, 400, long - 5], -0.5, { k: 'round', p: 5, open: 0.5 }, [], 2, m.inner);
      // The bracket beside the board, for two fans.
      k.plate('tray', [283, 91, 412, 366], -DEEP, 1.5 - DEEP, m.inner, [{ pts: WINDOW }]);
      k.box('tray', [283, 91, 284.5, 366], -DEEP, 0, m.inner);
      // The bracket on the far side: the 140 mm fan's place, then room for two 120 mm fans.
      const f = 9.5 - t;
      k.plate('tray', [16.8, 67.2, 398.4, 206.4], f - 1, f, m.inner, [{ c: [86, 137.2], rad: 66 }, { c: [218, 137.2], rad: 56 }, { c: [338, 137.2], rad: 55 }]);
      // Steel frame behind the front's painted strip.
      k.box('front', [W - 64, 5, W - 7, 366], -7, -5.6, m.inner);
      // Back: the power supply's own frame, the plate over the light hub and the slot screws' cover.
      frame(k, 'back', [12, 217, 79.2, 351.8], 6, 0, 1.4, m.shell);
      k.plate('back', [13.8, 177.3, 62.8, 200.3], 0, 0.5, m.dark, [], 2);
      k.plate('back', [203, 250.6, 242, 363.6], 0, 11, m.shell, [], 2);
      for (const [z, y] of [[27.9, 14.4], [240.9, 14.4], [22.4, 123.4]] as const) thumb(k, 'back', z, y, 9);
      k.disc('back', 238, 306, 6, 11, 16, m.dark);
    },
  };
}

export const VISION_M: CaseStyle = visionM(false);
export const VISION_M_DIGITAL: CaseStyle = visionM(true);
