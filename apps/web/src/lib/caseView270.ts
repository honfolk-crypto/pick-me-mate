/**
 * Thermaltake's View 270: glass across the front and one side over a band of mesh, with two fans beside the board. The
 * 270 Plus is the same case with three fans fitted; the WS has four strips of wood round the band. Sources and guesses
 * in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb } from './caseParts';
import { ON_TRAY_DEEP } from './caseRails';
import { sideFrame, type CaseStyle } from './caseStyle';

const DOTS: Pattern = { k: 'dots', p: 5.25, open: 0.44 };

/** The WS's band: a strip of small holes between each two of the four wooden bars, which stand out 5 mm. */
function slats(k: CaseKit, f: 'front' | 'side', holes: [number, number][], u0: number, u1: number) {
  const { m } = k;
  const rows: Rect[] = [0, 1, 2].flatMap((i) => {
    const v = 380.6 + i * 19;
    // On the side three to a row, their gaps leaning.
    const list = f === 'side' ? [[49.5, 150.5 - i * 10.5], [166.5 - i * 11, 340.5 - i * 11], [354 - i * 11.5, 435]] : holes;
    return list.map(([a, b]): Rect => [a!, v - 4.5, b!, v + 4.5]);
  });
  k.plate(f, [u0, 360, u1, 436], -2.5, 0, m.shell, rows.map((r) => ({ r, rad: 4.4 })));
  for (const r of rows) {
    k.plate(f, [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1], -2.4, -0.8, m.shell, [{ r: [r[0] + 2.4, r[1] + 1.4, r[2] - 2.4, r[3] - 1.4], rad: 2.8 }], 5);
    k.mesh(f, [r[0] + 2, r[1] + 1, r[2] - 2, r[3] - 1], -1.6, { k: 'dots', p: 3.4, open: 0.44 });
  }
  for (let i = 0; i < 4; i++) k.box(f, [u0, 367.4 + i * 19, f === 'side' ? u1 + 4.5 : u1, 376.1 + i * 19], 0, 4.8, m.wood);
}

/** `tint`: coloured outside only, with the glass edged in that colour and the back like the inside. */
const view270 = (wood = false, tint = false): CaseStyle => ({
  front1: 448,
  back: {
    slots: 7,
    slotW: 98,
    vent: DOTS,
    ...(tint ? { mat: 'inner' as const, coverMat: 'inner' as const } : {}),
    ventPts: [[85, 27], [210.3, 27], [210.3, 169], [85, 169]],
    covers: { k: 'dots', p: 4.1, open: 0.55 },
    areas: [{ r: [178.8, 170, 210.3, 337], p: DOTS, rad: 0 }],
    screwLen: 9,
  },
  tray: {},
  shroud: { open: 1, top: [
      { r: [56, 77, 306, 203], p: DOTS },
      { r: [338, 77, 402, 203], p: DOTS },
      { r: [307, 77, 337, 147], p: DOTS },
      { r: [310, 149.5, 334, 199], rad: 4 },
      { r: [57, 37.5, 169, 60], rad: 4 },
      { r: [181, 37.5, 294, 60], rad: 4 },
      { r: [310, 37.5, 362, 60], rad: 4 },
    ], side: [], mat: 'inner' },
  front(k) {
    const { W, D, m } = k;
    const band = { k: 'dots', p: 2.4, open: 0.4 } as const;
    k.plate('front', [0.5, 1, W, 359], -5, 0, m.glass);
    k.plate('front', [0.5, 1, W, 359], -5.6, -5.1, tint ? m.shell : m.frit, [{ r: [0.7, 20, 190, 338], rad: 1 }]);
    // Under the glass a band of mesh, plain at its far end.
    if (wood) slats(k, 'front', [[34, 178]], 0, W);
    else {
      k.plate('front', [0, 360, W, 436], -3, 0, m.shell, [{ r: [2, 365, 190.5, 431], rad: 1 }]);
      k.mesh('front', [2, 365, 190.5, 431], -1, band);
    }
    // The frame behind the glass: a post on the far side, a beam above, the shroud's edge below.
    k.plate('front', [4, 2, W - 5, 436], 446.4 - D, 448 - D, m.inner, [{ r: [28, 17, 196, 337], rad: 5 }, { r: [4.5, 17, 27, 337] }]);
    for (const v of [66, 166, 275]) (k.disc('front', 214, v, 3.6, 448 - D, 449 - D, m.metal), k.disc('front', 214, v, 1.7, 449 - D, 449.1 - D, m.dark));
  },
  top(k) {
    const { W, D, m } = k;
    const g = (a: number, w0: number, b: number, w1: number): Rect => [a, W - w1, b, W - w0];
    const r = g(33, 18, 435, 190.5);
    k.plate('top', [18, 1, D - 5, W - 3], -2, 0, m.shell, [{ r: g(30, 15, 438, 193.5), rad: 5 }], 1);
    k.plate('top', g(30.6, 15.6, 437.4, 193), -1.4, -0.6, m.shell, [{ r, rad: 3 }], 4);
    k.mesh('top', r, -0.9, { k: 'square', p: 2.4, open: 0.48 }, [], 3);
    // The steel under the filter: long slots 105 and 125 mm from the outer row, round holes between.
    const open = [g(46, 28, 435, 115), g(46, 131.6, 435, 136.8), g(46, 152.5, 435, 179.5)];
    const spans = [[46, 132], [147, 234], [248, 335], [349, 434]] as const;
    k.plate('top', [20, 6, 446, W - 6], -3, -2, m.inner, [
      ...open.map((q) => ({ r: q })),
      ...[19, 124.2, 144].flatMap((w) => spans.map(([a, b]): Hole => ({ r: g(a, w - 2.7, b, w + 2.7), rad: 2.7 }))),
    ]);
    for (const q of open) k.mesh('top', q, -2.5, DOTS, [], 0, m.inner);
    ports(k, 'top', 'u', 19.5, [['power', 432, 11], ['reset', 408, 7], ['jack', 394], ['jack', 379], ['usb3', 360], ['usb3', 338], ['c', 318]], 0);
    for (const v of [17, 22.4]) k.disc('top', 419.5, v, 0.8, 0, 0.2, m.logo);
  },
  bottom(k) {
    const { W, D, m } = k;
    const g = (a: number, w0: number, b: number, w1: number): Rect => [a, W - w1, b, W - w0];
    const r = g(41, 46, 195, 186);
    // Clips and thumbscrews hold the drive cage in either of two places.
    const clips = [244, 274, 362, 392].flatMap((x) => [84, 164].map((w) => g(x + 14, w - 6.5, x + 22, w + 6.5)));
    k.plate('bottom', [18, 0, D - 5, W], -2, 0, m.shell, [{ r, rad: 3 }, ...clips.map((q) => ({ r: q })), ...[274, 392].map((x): Hole => ({ c: [x + 18, W - 118], rad: 2.2 }))]);
    for (const q of clips) k.box('bottom', [q[0] + 2.4, q[1] + 1, q[2] - 2.4, q[3] - 1], -1, 1, m.shell);
    for (const x of [245, 363]) (k.disc('bottom', x + 18, W - 118, 4.4, 1, 6, m.dark, 4.1), k.disc('bottom', x + 18, W - 118, 2.6, 0, 1, m.metal));
    k.mesh('bottom', r, -1.4, DOTS);
    k.plate('bottom', g(37, 41, 217, 191), 0, 1.6, m.dark, [{ r, rad: 2 }], 5);
    k.mesh('bottom', r, 0.8, { k: 'square', p: 1.6, open: 0.5 }, [], 2, m.dark);
    // Feet with round ends, a rubber pad in each.
    for (const x of [35, 390]) for (const w of [14, 201]) {
      const f = g(x, w, x + 39, w + 19.5);
      k.plate('bottom', f, 0, 19, m.trim, [], 9.7);
      k.box('bottom', [f[0] + 9.5, f[1] + 3, f[2] - 9.5, f[3] - 3], 19, 20, m.rubber);
    }
  },
  sides(k) {
    const { D, m } = k;
    glassPanel(k, 'side', [18, 1, D - 5, 359], -4, 0, [16, 17, 0.2, 21], 1, tint ? m.shell : m.frit);
    sideFrame(k, 447.5, [35, 15.7, 445.5, 337]);
    // Clips the glass snaps into along the top, and tabs with screws along the shroud's edge.
    for (const u of [78, 390]) k.box('side', [u - 12, 4, u + 12, 11.6], -4.6, -4.2, m.rubber);
    for (const u of [84.8, 209.6, 384.5]) {
      k.plate('side', [u - 9.3, 343.7, u + 9.3, 359], -4.6, -4.2, m.inner, [], 3);
      k.disc('side', u, 351.9, 4, -4.3, -4.1, m.metal);
    }
    if (wood) slats(k, 'side', [], 18, D - 0.5);
    else {
      const v: Rect = [20, 365, D - 6, 431];
      k.plate('side', [18, 360, D - 0.5, 436], -2.5, 0, m.shell, [{ r: v, rad: 1 }]);
      k.mesh('side', v, -1, { k: 'dots', p: 2.4, open: 0.4 });
      // The maker's badge on the band.
      k.plate('side', [361, 396, 436, 412], -0.5, 0.6, m.dark, [], 1.5);
      k.text('side', 'thermaltake', 406, 405, 5.4, 0.8, { weight: 500, spacing: 0, color: '#e9ebee' });
      k.box('side', [367, 400, 374, 401.4], 0.6, 0.9, m.logo);
      for (const u of [368.6, 371.4]) k.box('side', [u, 401.4, u + 1.3, 408], 0.6, 0.9, m.logo);
    }
    const f: Rect = [38.5, 26.6, 143.4, 410];
    k.plate('far', [5, 1, D - 18, 436], -2, 0, m.shell, [{ r: f, rad: 1 }], 1);
    k.mesh('far', f, -1, DOTS, [], 1);
  },
  inside(k) {
    const { m, W } = k;
    // The recess the side fans are screwed into, with a round opening behind each fan's hub.
    const d = -ON_TRAY_DEEP;
    const up: [number, number][] = [[410.6, 51.2], [322.4, 51.2], [322.4, 77.3], [312.1, 77.3], [312.1, 154.7], [322.4, 154.7], [322.4, 175.9], [410.6, 175.9], [410.6, 154.7], [420.9, 154.7], [420.9, 77.3], [410.6, 77.3]];
    const low: [number, number][] = [[410.6, 182.3], [322.4, 182.3], [322.4, 198.0], [312.1, 198.0], [312.1, 275.6], [322.4, 275.6], [322.4, 301.7], [410.6, 301.7], [410.6, 275.6], [420.9, 275.6], [420.9, 198.0], [410.6, 198.0]];
    const hubs: Hole[] = [{ c: [366.5, 116.5], rad: 18 }, { c: [366.5, 236.4], rad: 18 }];
    const r: Rect = [303.5, 40.1, 429.8, 312.6];
    k.plate('tray', r, d - 1.2, d, m.inner, [{ pts: up }, { pts: low }, ...([[416.5, 56.4, 421.7, 71.7], [416.5, 161.3, 421.7, 191.6], [416.5, 281.3, 421.7, 296.5], [311.6, 56.4, 316.8, 71.7], [311.6, 161.3, 316.8, 191.6], [311.6, 281.3, 316.8, 296.5]] as Rect[]).map((q) => ({ r: q, rad: 2.6 }))], 5);
    for (const [i, pts] of [up, low].entries()) {
      k.mesh('tray', pts, d - 0.6, DOTS, [hubs[i]!], 0, m.inner);
      k.ring('tray', 366.5, i ? 236.4 : 116.5, 16.9, 2.2, d - 0.1, m.inner);
    }
    frame(k, 'tray', [r[0] + 0.8, r[1] + 0.8, r[2] - 0.8, r[3] - 0.8], 0.8, d, 0, m.inner);
    // The cover over the slots' screws, standing out behind the case, and the screws and rivets round it.
    k.plate('back', [148, 179, 176, 341], 0, 1.6, tint ? m.inner : m.shell, [], 3);
    k.box('back', [140.8, 185, 142.2, 330], 0, 16.7, tint ? m.inner : m.shell);
    k.box('back', [133, 185, 142.2, 330], 15.5, 16.7, tint ? m.inner : m.shell);
    thumb(k, 'back', 158, 257, 11);
    for (const v of [17.9, 417.7]) thumb(k, 'back', 5.6, v, 10);
    for (const s of [87.8, 212.3]) for (const v of [46.2, 171]) k.disc('back', s, v, 2.6, 0, 0.1, m.dark);
    for (const [u, v] of [[23, 29], [23, 180], [23, 335], [48, 343], [126.6, 342.5], [205.6, 342], [205.6, 418.5], [W - 5, 17], [W - 5, 418]] as const) k.disc('back', u, v, 1.9, 0, 0.3, m.dark);
  },
});

const TINTED = view270(false, true);
export const VIEW_270: CaseStyle = {
  ...view270(),
  versions: {
    'Bubble Pink': { ...TINTED, inner: '#84c5dc' },
    'Matcha Green': { ...TINTED, inner: '#1f2023' },
    'Hydrangea Blue': { ...TINTED, inner: '#e9eaed' },
  },
};
export const VIEW_270_WS = view270(true);
