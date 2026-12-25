/**
 * SilverStone's FLP02: a beige late-80s tower with three 5.25" bays, a turbo button and a two-digit display. Measured from
 * the scale drawings in its manual (front, both sides, seen from above, and the back and roof straightened from a slanted
 * one) and reviewers' photos; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import type { CaseStyle } from './caseStyle';
import { sideFrame } from './caseStyle';

type Pt = [number, number];
const HEX: Pattern = { k: 'hex', p: 8.2, open: 0.62 };
const STUDS: Pattern = { k: 'square', p: 5.2, q: 9, open: 0.5 };
/** Bottom of the body, and where the side panels end. */
const BODY = 481;
const STEEL = 436.6;

/** One drive bay's blank cover, made to look like a 5.25" floppy drive: v is its top. */
function bay(k: CaseKit, v: number, line: ReturnType<CaseKit['paint']>) {
  const { m } = k;
  const y = (n: number) => v + n;
  const slot: Pt[] = [[47, y(14.8)], [102.5, y(14.8)], [102.5, y(4)], [127.5, y(4)], [127.5, y(14.8)], [184, y(14.8)], [184, y(23.9)], [157, y(23.9)], [157, y(34.5)], [102.5, y(34.5)], [102.5, y(23.9)], [47, y(23.9)]];
  k.plate('front', [42.6, y(0.5), 189.4, y(42)], -4, -2, m.shell, [{ pts: slot }], 0.6);
  k.plate('front', [42.6, y(0.5), 189.4, y(42)], -9, -8, m.shell);
  // The groove's sloping upper wall, and the dark slit a disk would go in.
  k.box('front', [47, y(18.6), 184, y(20)], -8, -7.8, line);
  // The lever, turned down.
  k.plate('front', [151, y(6), 157, y(33.8)], -8, 1.5, m.shell, [], 3);
  k.disc('front', 156.4, y(8.6), 6.1, -8, 1.5, m.shell, 5.8);
}

export const FLP02: CaseStyle = {
  front1: 430,
  inner: '#dcd8c8',
  back: {
    slots: 7,
    slotW: 103,
    vent: HEX,
    ventPts: [[106.5, 66], [198, 66], [198, 98], [219, 98], [219, 178], [198, 178], [198, 205], [106.5, 205], [106.5, 178], [85, 178], [85, 98], [106.5, 98]],
    covers: STUDS,
    areas: [{ r: [24, 27, 203, 49], p: HEX, rad: 1 }],
    vertical: 2,
    vertAt: [160.5, 236, 202, 342],
    screws: [44, 438],
  },
  tray: {},
  shroud: {
    top: [{ r: [195.5, 140, 258.7, 165], rad: 8 }, { r: [49, 45.5, 112, 70], rad: 8 }, { r: [157, 45.5, 220, 70], rad: 8 }, { r: [265, 45.5, 328, 70], rad: 8 }, ...[176, 188.4, 200.5].flatMap((z) => [198, 262.5].map((x) => ({ r: [x - 1.7, z - 1.7, x + 1.7, z + 1.7] as Rect, rad: 1.7 })))],
    side: [],
  },
  front(k) {
    const { W, D, m } = k;
    const line = k.paint(k.shade(-0.45), { roughness: 0.8 });
    // The steel front, with one opening shaped round both fans.
    const fan = (v: number): Pt[] => [[60, v - 33], [83, v - 57], [149, v - 57], [172, v - 33], [172, v + 33], [149, v + 57], [83, v + 57], [60, v + 33]];
    const [a, b] = [fan(272), fan(393)];
    const both: Pt[] = [a[0]!, a[1]!, a[2]!, a[3]!, a[4]!, [150, 332.5], b[3]!, b[4]!, b[5]!, b[6]!, b[7]!, b[0]!, [82, 332.5], a[7]!];
    k.plate('front', [3, 4, W - 3, BODY - 3], STEEL - 1.5 - D, STEEL - D, m.inner, [{ pts: both }]);
    // Both upright corners: a plain foot and head, and 51 ribs standing on a recessed wall between them.
    const plan = (s: number, inset: number): Pt[] => {
      const z = (u: number) => (s < 0 ? u : W - u);
      return [[STEEL, z(0.6 + inset)], [460, z(2.2 + inset)], [466.8 - inset, z(20)], [466.8 - inset, z(25)], [STEEL, z(25)]];
    };
    for (const s of [-1, 1]) {
      k.plate('top', plan(s, 0), -34, 0, m.shell);
      k.plate('top', plan(s, 4), -446, -34, m.shell);
      k.plate('top', plan(s, 0), -BODY, -446, m.shell);
      for (let i = 0; i < 51; i++) k.plate('top', plan(s, 0), -38 - i * 8.08, -34 - i * 8.08, m.shell);
    }
    // The raised middle: the drive bays above, the grille below, 2.5 mm further back.
    const well: Rect = [37.5, 4, 194.5, 209];
    k.plate('front', [23.5, 1, 208.5, 221], -14, -0.5, m.shell, [{ r: well, rad: 2 }], 2);
    k.plate('front', [23.5, 221, 208.5, BODY - 2], -14, -3, m.shell, [{ r: [31, 227.5, 201, 478] }], 2);
    k.box('top', [STEEL, 22, 460, W - 22], -3, 0, m.shell);
    k.box('top', [STEEL, 22, 460, W - 22], -BODY, 3 - BODY, m.shell);
    // The flap over the ports, with its dropped lower lip.
    k.plate('front', [38, 4.5, 194, 31], -4, -1, m.shell, [], 1);
    k.box('front', [38, 30.6, 194, 33], -4, 0.8, m.shell);
    k.plate('front', [37.5, 33, 194.5, 209], -5, -3.2, m.shell, [{ r: [42, 34, 190, 208.4] }]);
    for (const v of [34, 77, 120]) bay(k, v, line);
    // The control panel.
    const grey = k.paint('#b7b8b4', { roughness: 0.6 });
    const pale = k.paint('#c9cac5', { roughness: 0.6 });
    const ink = '#2b2d30';
    k.plate('front', [42.6, 163.6, 189.4, 208], -5, -2.6, grey, [], 1);
    k.plate('front', [44.6, 165.6, 187.4, 206], -2.6, -2.3, pale, [], 1);
    k.box('front', [44.6, 166.4, 187.4, 173], -2.3, -2.2, grey);
    const red = k.paint('#c8201c', { roughness: 0.4 });
    k.plate('front', [55, 177.4, 66, 195.2], -2.3, -1.6, m.dark, [], 1);
    k.box('front', [56, 178.6, 65, 186.4], -1.6, 0.2, red);
    k.box('front', [56, 186.4, 65, 194], -1.6, 1.4, red);
    k.box('front', [60.2, 181, 60.8, 184.6], 0.2, 0.3, m.logo);
    k.ring('front', 60.5, 190, 1.7, 0.3, 1.4, m.logo);
    k.disc('front', 86, 186, 8.7, -2.3, -1.5, m.metal);
    k.disc('front', 86, 186, 6.6, -1.5, -0.4, m.metal, 6.2);
    k.disc('front', 86, 186, 3.9, -0.4, -0.3, m.dark);
    k.disc('front', 86, 186, 2.6, -0.3, 0.1, m.metal);
    k.box('front', [85.6, 184.2, 86.4, 187.8], 0.1, 0.2, m.dark);
    for (const u of [111, 134.8]) (k.disc('front', u, 186, 7.9, -2.3, -2, grey), k.disc('front', u, 186, 7.4, -2, 1.2, m.shell, 7));
    // The two-digit display, off.
    k.plate('front', [153.5, 175.6, 180, 196.6], -2.3, -1.4, m.dark, [], 1.4);
    const off = k.paint('#4a4d50', { roughness: 0.7 });
    for (const u of [157.8, 168.6]) {
      for (const v of [179.6, 185.8, 192]) k.box('front', [u + 1, v, u + 6, v + 1], -1.4, -1.3, off);
      for (const du of [0, 6]) for (const v of [180.8, 187]) k.box('front', [u + du, v, u + du + 1, v + 4.8], -1.4, -1.3, off);
      k.disc('front', u + 8.4, 192.6, 0.6, -1.4, -1.3, off);
    }
    for (const u of [60.5, 111, 134.8]) k.box('front', [u - 1.7, 170, u + 1.7, 172], -2.2, -2, m.dark);
    for (const [s, u, v, h] of [['POWER', 60.5, 168, 1.5], ['HDD', 111, 168, 1.5], ['TURBO', 134.8, 168, 1.5], ['POWER', 60.5, 200.6, 2.2], ['LOCK', 86, 200.6, 2.2], ['RESET', 111, 200.6, 2.2], ['TURBO', 134.8, 200.6, 2.2]] as const) k.text('front', s, u, v, h, -2.1, { weight: 500, spacing: 0, color: ink });
    // The grille: thin upright bars on two cross bars, a dust filter behind them, the badge at the bottom.
    const badge: Rect = [102.5, 415.6, 129.5, 443];
    for (let i = 0; i < 21; i++) {
      const u = 34 + i * 8.12;
      const mid = u > badge[0] - 3 && u < badge[2] + 1;
      for (const [v0, v1] of mid ? [[227.5, badge[1]], [badge[3], 478]] : [[227.5, 478]]) k.box('front', [u, v0!, u + 3.4, v1!], -7.5, -3.2, m.shell);
    }
    for (const v of [307.8, 386.4]) k.box('front', [31, v, 201, v + 3.4], -9.4, -7.5, m.shell);
    k.mesh('front', [31, 227.5, 201, 478], -10.2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('front', badge, -7.5, -2.6, m.metal, [], 1.5);
    const [u, v] = [116, 425.5];
    const hex = (r: number): Pt[] => Array.from({ length: 6 }, (_, i): Pt => [u + r * Math.sin((i * Math.PI) / 3), v - r * Math.cos((i * Math.PI) / 3)]);
    k.plate('front', hex(7), -2.6, -2.4, m.dark, [{ pts: hex(6.3) }]);
    for (let i = 0; i < 6; i++) {
      const [c, s] = [Math.cos((i * Math.PI) / 3 + Math.PI / 6), Math.sin((i * Math.PI) / 3 + Math.PI / 6)];
      const at = (r: number, w: number): Pt => [u + c * r - s * w, v + s * r + c * w];
      k.plate('front', [at(0.4, -0.3), at(5, -0.3), at(5, 0.3), at(0.4, 0.3)], -2.6, -2.4, m.dark);
    }
    k.plate('front', [103.3, 437, 128.7, 442.2], -2.6, -2.4, m.dark, [], 0.6);
    k.text('front', 'SILVERSTONE', u, 439.7, 2.2, -2.3, { weight: 700, spacing: 0, color: '#f2f2ee' });
  },
  top(k) {
    const { W, m } = k;
    // A lift-out cover between two rails, with a nylon filter under its square holes.
    const r: Rect = [28, 48, 398, 184];
    for (const [a, b] of [[0, 26], [W - 26, W]] as const) k.box('top', [0, a, STEEL, b], -2, 0, m.shell);
    k.plate('top', [1, 26.6, 428, W - 26.6], -2, -0.3, m.shell, [{ r }], 0.5);
    k.box('top', [428.6, 26, STEEL, W - 26], -2, 0, m.shell);
    k.mesh('top', r, -1, { k: 'square', p: 3.4, open: 0.5 }, [], 0, m.shell);
    k.mesh('top', r, -3.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    // The steel under it: three openings with rows of slots down the tray side.
    const open: Hole[] = ([[16, 132], [138.5, 252], [257.5, 374]] as Pt[]).map(([a, b]) => ({ r: [a, 96, b, 186], rad: 6 }));
    const long: Pt[] = [[18, 41], [56, 114], [130, 187], [203, 261], [277, 335], [350, 373]];
    const rows: Hole[] = [36.5, 57].flatMap((z) => long.map(([a, b]): Hole => ({ r: [a, z - 2.7, b, z + 2.7], rad: 2.7 })));
    const between: Hole[] = [[19, 78], [92, 151], [166, 225], [239, 298], [313, 372]].map(([a, b]): Hole => ({ r: [a!, 44.3, b!, 49.7], rad: 2.7 }));
    k.plate('top', [3, 4, STEEL - 2, W - 4], -9, -7.6, m.inner, [...open, ...rows, ...between]);
  },
  bottom(k) {
    const { H, W, m } = k;
    const f: Rect = [18, 48, 245, 184];
    const bars: Hole[] = Array.from({ length: 11 }, (_, i): Hole => ({ r: [f[0] + 8 + i * 20, f[1] + 6, f[0] + 16 + i * 20, f[3] - 6], rad: 4 }));
    k.plate('bottom', [0, 0, STEEL, W], -2, 0, m.shell, bars);
    // The honeycomb filter that slides out at the back by its tab.
    const frame: Rect = [4, 46, 250, 186];
    k.plate('bottom', frame, 0, 3, m.dark, [{ r: [16, 53, 243, 179], rad: 2 }], 3);
    k.mesh('bottom', [16, 53, 243, 179], 2, { k: 'hex', p: 29, open: 0.78 }, [], 0, m.dark);
    k.mesh('bottom', [16, 53, 243, 179], 0.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.box('bottom', [-3, 91, 4, 141], 0, 6, m.dark);
    for (const x of [262, 392]) k.plate('bottom', [x - 6, 40, x + 6, 210], 0, 0.6, m.shell, [], 2);
    for (const x of [33.5, 400.5]) for (const z of [22, W - 22]) {
      k.disc('bottom', x, z, 19.5, 0, H - BODY, m.dark, 19);
      k.disc('bottom', x, z, 13, H - BODY, H - BODY + 0.1, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    // Plain steel on both sides.
    sideFrame(k, 428, [18.5, 18.5, 416, 462]);
    if (!o.open) k.plate('side', [0, 1, STEEL, BODY - 1], -2, 0, m.shell, [], 1);
    k.plate('far', [D - STEEL, 1, D, BODY - 1], -2, 0, m.shell, [], 1);
  },
  inside(k, L) {
    const { W, m } = k;
    // Screw slots at the corners of the rear fan, two a corner.
    for (const v of [70, 182]) for (const [u, a, b] of [[82, 7, 17.5], [199, 6, 16.5]] as const) {
      k.plate('back', [u, v, u + 22, v + 24], 0, 0.9, m.shell, [{ r: [u + a - 2.6, v + 3, u + a + 2.6, v + 21], rad: 2.6 }, { r: [u + b - 2.6, v + 3, u + b + 2.6, v + 21], rad: 2.6 }], 3);
      for (const q of [a, b]) k.plate('back', [u + q - 2.6, v + 3, u + q + 2.6, v + 21], 0, 0.1, m.dark, [], 2.6);
    }
    // The folded cover over the upright slots' screws.
    k.box('back', [153.5, 213, 216.5, 236], 13.6, 15, m.shell);
    for (const r of [[153.5, 213, 216.5, 214.4], [153.5, 213, 154.9, 236], [215.1, 213, 216.5, 236]] as Rect[]) k.box('back', r, 0, 13.6, m.shell);
    // The cage for three drives: its upper plate near the side panel, the lower one 36 mm further in.
    k.plate('side', [305.5, 19, 400, 77.5], -7.5, -6, m.inner, [{ r: [328, 50, 338, 71], rad: 5 }, ...([[318.5, 55.5], [347.5, 65.5]] as Pt[]).map((c): Hole => ({ c, rad: 2 }))]);
    for (const [x, y] of [[318.5, 65.5], [347.5, 55.5]] as Pt[]) k.disc('side', x, y, 3.4, -6, -4.8, m.metal, 2.8);
    k.box('side', [305.5, 76, 400, 77.5], -42, -6, m.inner);
    const cuts: Hole[] = [101.5, 144.5, 187].flatMap((v): Hole[] => [
      { pts: [[348, v - 11.2], [348, v - 9], [322, v - 9], [320, v - 7], [320, v + 7.4], [322, v + 9.4], [348, v + 9.4], [348, v + 11.4], [321, v + 11.4], [317.8, v + 8.2], [317.8, v - 8], [321, v - 11.2]] },
      { c: [334, v - 5.5], rad: 2 }, { c: [334, v + 6.3], rad: 2 },
    ]);
    k.plate('side', [305.5, 77.5, 414, 214], -43.5, -42, m.inner, [...cuts, { c: [363, 97.5], rad: 2.6 }, { c: [363, 193.5], rad: 2.6 }], 1);
    // The post that holds a card up and the two 3.5" trays lift out; both are drawn while there is no card.
    if (L.taken || L.vertical) return;
    k.plate('top', [161, 168, 270, 208], -371, -369.6, m.inner, [176, 188.4, 200.5].flatMap((z): Hole[] => [[165, 197], [230, 262]].map(([a, b]): Hole => ({ r: [a!, z - 1.8, b!, z + 1.8], rad: 1.8 }))), 2);
    k.box('side', [205, 241, 224.6, 369.6], 203 - W, 204.4 - W, m.inner);
    k.box('side', [205, 241, 206.4, 369.6], 186 - W, 203 - W, m.inner);
    k.box('side', [205, 300, 206.4, 369.6], 168 - W, 186 - W, m.inner);
    for (const [y0, y1] of [[218, 246], [323.5, 352]] as Pt[]) {
      k.plate('side', [293.5, y0, 401, y1], 188 - W, 189.4 - W, m.inner, [{ r: [305, y0 + 12, 386, y0 + 21], rad: 2 }], 2);
      k.box('side', [293.5, y0, 401, y1], 38 - W, 39.4 - W, m.inner);
      k.box('side', [293.5, y0 + 8, 295, y1], 39.4 - W, 188 - W, m.inner);
      k.box('side', [399.5, y0 + 8, 401, y1], 39.4 - W, 188 - W, m.inner);
      k.plate('top', [295, 39.4, 399.5, 188], -y1, 1.4 - y1, m.inner, [{ r: [312, 58, 382, 98], rad: 5 }, { r: [312, 112, 382, 170], rad: 5 }]);
    }
  },
};
