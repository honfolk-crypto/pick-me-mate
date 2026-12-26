/**
 * HYTE's Y70 and its Touch and Touch Infinite versions, which have a tall touch screen where the Y70 has its corner pane.
 * Their two-colour versions (`duo`) colour only the outside: their frame, back and inside are black. Read from HYTE's photos and store
 * page; see docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseKit, Face, Hole, Rect } from './caseKit';
import { CASE_DETAILS } from './caseDetails';
import { ports } from './caseParts';
import { panelScreen } from './caseScreens';
import { bar, type CaseStyle } from './caseStyle';

/**
 * HYTE's slots (Y70, Y60): 5 mm wide, 10.7 mm apart, running forward from the back, bending 45 degrees round the cut corner
 * and across to the far side, nested like contour lines. `back` and `far` are where they start and end.
 */
export function bentSlots(D: number, W: number, back: number, far: number, cut = 83, n = 27): [number, number][][] {
  /** The path a distance o in from the glass side and front edges. */
  const path = (o: number): [number, number][] => {
    const e = cut + o * (Math.SQRT2 - 1);
    return e > o ? [[D - e, W - o], [D - o, W - e]] : [[D - o, W - o], [D - o, W - o]];
  };
  return Array.from({ length: n }, (_, i) => {
    const o = 16 + i * 10.7;
    const [a, b] = [path(o), path(o + 5)];
    return [[back, W - o], ...a, [D - o, far], [D - o - 5, far], ...b.reverse(), [back, W - o - 5]] as [number, number][];
  }).map((p) => p.filter((q, i) => !i || q[0] !== p[i - 1]![0] || q[1] !== p[i - 1]![1]));
}

/** The screens' lit sizes: the Touch Infinite's 14.9", 682 x 2560, and the first Touch's 14.1", 1100 x 3840. */
const INFINITE: [number, number] = [97.4, 365.6];
const FIRST: [number, number] = [98.6, 344.3];

/** A touch screen in its black surround (white on Snow White), filling the cut corner. */
function touchScreen(k: CaseKit, f: Face, len: number, [w, h]: [number, number], duo: boolean) {
  const [u, v] = [(len - w) / 2, 228 - h / 2];
  k.box(f, [0.8, 35, len - 0.8, 422], -14, -1.2, duo ? k.m.dark : k.m.frit);
  panelScreen(k, f, [u, v, u + w, v + h], -1);
}

/** The round plate in the processor cut-out, in the outside's colour. */
function hub(k: CaseKit) {
  const circle = Array.from({ length: 48 }, (_, i): [number, number] => [107.1 + 48 * Math.cos((i * Math.PI) / 24), 171.2 + 48 * Math.sin((i * Math.PI) / 24)]);
  k.plate('tray', circle, 0.2, 1, k.m.shell, CASE_DETAILS.y70!.open!.slice(1));
}

/** The riser that comes with the case: a canopy over the board's slot. Its cable is drawn with the build (riser.ts). */
function canopy(k: CaseKit) {
  const { m } = k;
  k.plate('tray', [[32, 256], [172, 256], [178, 261], [178, 265], [172, 270], [32, 270]], 26, 62, m.shell);
  k.text('tray', 'HYTE', 163, 263, 5.5, 62.2, { weight: 800, spacing: 0.15 });
}

const y70 = (touch: [number, number] | null, duo = false): CaseStyle => ({
  ...(duo ? { inner: '#101217', twoTone: 1 as const } : {}),
  front1: 470,
  cut: [387, 83],
  trayEnd: 300,
  back: {
    slots: 7,
    slotW: 82,
    ...(duo ? { mat: 'inner' as const, coverMat: 'inner' as const } : {}),
    vent: { k: 'bars', p: 10.6, open: 0.6 },
    ventPts: [[166, 55], [312, 55], [312, 245], [166, 245]],
    covers: { k: 'diag', p: 7, open: 0.55 },
    vertical: 4,
    vertAt: [208, 304, 295, 412],
    screws: [18],
    screwLen: 3,
  },
  tray: {},
  front(k) {
    const { W, D, m } = k;
    const frame = duo ? m.inner : m.shell;
    const a: [number, number] = [387, 0];
    const b: [number, number] = [D, 83];
    const f = k.corner(a, b);
    const len = Math.hypot(83, 83);
    // Glass on the front and across the cut corner, with only a thin seam between the panes.
    k.plate('front', [83.5, 35, 303, 422], -5, -1, m.glass);
    if (touch) touchScreen(k, f, len, touch, duo);
    else k.plate(f, [0.8, 35, len - 0.8, 422], -5, -1, m.glass);
    k.box('front', [303, 35, W, 422], -6, 0, frame);
    // Lid and base bands run right round, their outer edges sloping in.
    for (const [y0, y1, e] of [[8, 35, 0], [422, 442, 450]] as const) {
      k.box('side', [0, y0, 387, y1], -4, 0, m.shell);
      k.box(f, [0, y0, len, y1], -4, 0, m.shell);
      k.box('front', [83, y0, W, y1], -4, 0, m.shell);
      k.box('far', [0, y0, D, y1], -4, 0, m.shell);
      const s = e ? 442 : 8;
      const [c, i] = [387 - 3.3, W - 83 - 3.3 + 0]; // where the inset edge turns the corner
      k.quad([[0, s, W], [387, s, W], [c, e, W - 8], [0, e, W - 8]], m.shell);
      k.quad([[387, s, W], [D, s, W - 83], [D - 8, e, i], [c, e, W - 8]], m.shell);
      k.quad([[D, s, W - 83], [D, s, 0], [D - 8, e, 8], [D - 8, e, i]], m.shell);
      k.quad([[0, s, 0], [D, s, 0], [D - 8, e, 8], [0, e, 8]], m.shell);
    }
    // Ports on the corner's base band.
    ports(k, f, 'u', 432, [['jack', len * 0.2], ['usb3', len * 0.33], ['usb3', len * 0.68], ['c', len * 0.82]], 0, true);
    k.plate(f, [len * 0.51 - 6.5, 425.5, len * 0.51 + 6.5, 438.5], 0, 1, m.trim, [], 2);
    k.ring(f, len * 0.51, 432, 2.6, 0.35, 1.1, m.logo);
  },
  top(k) {
    const { W, D, m } = k;
    const c = 83 - 8 * 0.6;
    const out: [number, number][] = [[0, 8], [D - 8, 8], [D - 8, W - 8 - c], [D - 8 - c, W - 8], [0, W - 8]];
    k.plate('top', out, -2.5, 0, m.shell, bentSlots(D, W, 14, 14).map((pts) => ({ pts })));
  },
  bottom(k) {
    const { W, D, m } = k;
    const out: [number, number][] = [[0, 8], [D - 8, 8], [D - 8, W - 88], [D - 86, W - 8], [0, W - 8]];
    k.plate('bottom', out, -2, 0, m.shell);
    // The deck inside, with the roof's bent slots again in front of the board.
    const deck: [number, number][] = [[4, 4], [D - 4, 4], [D - 4, W - 85], [385, W - 4], [4, W - 4]];
    k.plate('bottom', deck, -4, -2.5, m.inner);
    // A raised plinth with corner feet (its vents aren't confirmed).
    k.plate('bottom', [[40, 35], [430, 35], [430, W - 100], [370, W - 32], [40, W - 32]], 0, 12, m.trim);
    for (const r of [[24, W - 62, 60, W - 26], [24, 26, 60, 62], [408, 26, 444, 62]] as Rect[]) k.plate('bottom', r, 0, 20, m.rubber, [], 8);
    k.box(k.corner([382, 32], [442, 92]), [18, 450, 68, 470], -22, 0, m.rubber);
  },
  sides(k) {
    const { D, H, m } = k;
    k.box('side', [0, 35, 18, 422], -6, 0, duo ? m.inner : m.shell);
    k.plate('side', [18, 35, 386.2, 422], -5, -1, m.glass);
    // The far side: 27 slots running down the front part, then back along the bottom.
    const ls: Hole[] = [];
    for (let i = 0; i < 27; i++) {
      const u = 17 + i * 10.4;
      const v = 420 - i * 10.4;
      ls.push({ pts: [[u, 37], [u + 5, 37], [u + 5, v - 5], [D - 20, v - 5], [D - 20, v], [u, v]] });
    }
    k.plate('far', [0, 35, D, 422], -2.5, 0, m.shell, ls);
    void H;
  },
  inside(k) {
    const { D, W, m } = k;
    // Bars that fan out across the rear vent and the side fan wall.
    for (const [f, a, b, y0, y1, d] of [['back', 166, 312, 60, 245, -1.4], ['tray', 313, 425, 64, 366, -8]] as const) {
      for (let i = 0; i < 9; i++) {
        const v = y0 + ((y1 - y0) * i) / 9;
        const drop = i * i * 0.9;
        if (v + drop + 4 < y1) k.plate(f, [[a, v], [b, v + drop], [b, v + drop + 4], [a, v + 4]], d, d + 1.2, m[f === 'back' && !duo ? 'shell' : 'inner']);
      }
    }
    k.plate('tray', [300, 37, D - 6, 420], -11, -9, m.inner, [{ r: [313, 60, 425, 368], rad: 3 }]);
    k.mesh('tray', [313, 60, 425, 368], -10, { k: 'bars', p: 10.6, open: 0.6 }, [], 3, m.inner);
    k.box('tray', [298.5, 37, 300, 420], -11, 0, m.inner);
    // The round plate with its H-shaped slot, pressed into the tray.
    k.ring('tray', 107.1, 171.2, 49.6, 0.9, 0.2, m.inner);
    if (duo) hub(k);
    canopy(k);
    // The ribs of the cover behind the tray, in the slanted opening.
    for (let v = 158; v < 252; v += 9.5) k.box('tray', [30, v, 220, v + 4.2], -5, -4, m.inner);
    for (let i = 0; i < 9; i++) bar(k, 'tray', [128 + i * 10, 140], [28 + i * 26, 256], 3, -6, -5, m.inner);
    // The deck's slots, drawn dark on its face.
    for (const pts of bentSlots(D, W, 60, 118).slice(0, 14)) k.plate('bottom', pts.map(([u, v]) => [Math.max(200, u), v]), -4.4, -4, m.dark);
    // Storage covers and nameplate on the back.
    for (const z of [28, 62]) {
      k.plate('back', [z, 106, z + 31, 240], 0, 1.5, m.shell, [], 8);
      for (const v of [117, 229]) (k.disc('back', z + 15.5, v, 8, 1.5, 6, m.metal), k.disc('back', z + 15.5, v, 3, 6, 6.2, m.dark));
    }
    k.plate('back', [205, 250, 310, 288], 0, 1.2, duo ? m.inner : m.shell, [], 4);
    k.text('back', 'HYTE', 257, 269, 6, 1.4, { weight: 800, spacing: 0.2, color: duo ? '#4a4d54' : k.shade(-0.3) });
  },
});

export const Y70 = y70(null);
export const Y70_TOUCH: CaseStyle = { ...y70(INFINITE), versions: { Panda: y70(INFINITE, true), 'Black Cherry': y70(INFINITE, true) } };
export const Y70_TOUCH_FIRST: CaseStyle = { ...y70(FIRST), versions: { 'White/Black': y70(FIRST, true), 'Red/Black': y70(FIRST, true) } };
