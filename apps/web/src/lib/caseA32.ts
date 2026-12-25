/**
 * The ASUS A32 and A32 PLUS: two chambers side by side, glass on the front and the side, and a blank strip with the
 * sockets where the front covers the second chamber. The two differ only in their fans. Read off ASUS's straight-on
 * 1200-pixel pictures of the front, the back and both open sides, the motherboard's screws setting the scale; the vents in
 * the far panel and the roof from its three-quarter pictures. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { glassPanel, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const FLOOR = 391;
/** Where the glass stops across the front, from the glass side; the rest is a blank strip. */
const GLASS = 229.7;
const GRID: Pattern = { k: 'square', p: 5.55, open: 0.66 };

export const A32_TRAY: TrayDetails = {
  open: [
    { pts: [[28.9, 23.5], [104.1, 23.5], [123.1, 47.7], [123.1, 55.1], [118.9, 58.8], [28.9, 58.8], [26.3, 56.1], [26.3, 26.2]], rim: 5, white: 1 },
    { pts: [[133.6, 23.5], [224.1, 23.5], [226.7, 26.2], [226.7, 56.1], [224.1, 58.8], [162.0, 58.8], [130.4, 29.8], [129.4, 26.7]], rim: 5, white: 1 },
    { pts: [[261.4, 55.6], [274.0, 55.6], [276.7, 58.2], [276.7, 193.9], [264.1, 215.5], [261.4, 215.5], [258.8, 212.9], [258.8, 58.2]], rim: 5, white: 1 },
    { pts: [[274.0, 215.0], [276.7, 218.1], [276.7, 372.8], [274.0, 375.4], [261.4, 375.4], [258.8, 372.8], [258.8, 238.1]], rim: 5, white: 1 },
  ],
  cuts: [
    { r: [33.7, 71.9, 217.8, 207.6], rad: 4 },
    { r: [151.5, 307.6, 211.4, 327.6], rad: 3 },
    { r: [41.0, 363.3, 101.0, 383.3], rad: 3 },
    { r: [158.8, 363.3, 218.8, 383.3], rad: 3 },
  ],
  tiesU: [[68.4, 64.0, 17], [148.3, 64.0, 17], [228.3, 64.0, 17]],
  tiesV: [[233.0, 29.3, 18], [230.9, 173.4, 18], [230.9, 263.4, 18], [27.9, 373.8, 18], [112.6, 373.8, 18], [148.3, 373.8, 18], [228.3, 373.8, 18]],
  press: [[33.7, 229.7, 216.7, 342.3]],
  screws: [[286.7, 102.9]],
};

export const A32: CaseStyle = {
  front1: 430,
  trayEnd: 426,
  back: {
    slots: 7,
    slotW: 101,
    vent: GRID,
    ventPts: [[102, 25], [261, 25], [261, 56], [255, 60], [255, 87], [261, 93], [271, 94], [271, 154.5], [261, 156], [255, 161], [255, 188], [261, 189.5], [176, 189.5], [180, 188], [180, 161], [174, 156], [164.5, 154.5], [164.5, 94], [174, 93], [180, 87], [180, 60], [176, 56], [176, 41], [102, 41]],
    ventScrews: [[94.5, 45], [93, 205.7]],
    covers: { k: 'square', p: 5.4, open: 0.6 },
    areas: [{ r: [15, 25, 86.5, 190.5], p: GRID, rad: 1 }, { r: [224, 210.5, 263, 361.5], p: GRID, rad: 1 }],
  },
  tray: {},
  front(k, _L, o) {
    const { W, D, m } = k;
    // The steel behind the blank strip, and the sill and header the glass clips to.
    k.plate('front', [GLASS - 4, 5, W - 2, FLOOR - 1], 429 - D, 430.5 - D, m.shell);
    glassPanel(k, 'front', [0.6, 5, GLASS, FLOOR - 3], -4, 0, [3, 23.6, 6.7, 23.5], 1, m.shell);
    k.plate('front', [GLASS + 0.8, 5.6, W - 0.6, FLOOR - 0.4], -2, 0, m.shell, [], 1.6);
    for (const [a, b, c] of [['ASUS', 110.6, 700], ['CASE', 136.5, 400]] as const) k.text('front', a, b, 376, 6.7, 0.1, { color: o.white ? '#74777b' : '#c9cbce', weight: c, spacing: 0.02 });
    // Down the strip: the power button, the light's button, and the sockets.
    const u = 257.8;
    k.plate('front', [u - 7.5, 230.7, u + 7.5, 245.7], 0, 0.5, m.shell, [], 2.4);
    k.ring('front', u, 238.2, 0.7, 0.35, 0.6, m.dark);
    k.plate('front', [u - 4.3, 251.2, u + 4.3, 259.8], 0, 0.5, m.shell, [], 1.8);
    k.disc('front', u, 270, 3.1, 0, 0.3, m.metal);
    k.disc('front', u, 270, 1.9, 0.3, 0.4, m.rubber);
    k.plate('front', [u - 4.6, 281.4, u + 4.6, 284.8], 0, 0.3, m.rubber, [], 1.6);
    for (const y of [299.5, 316]) {
      k.plate('front', [u - 6.6, y - 2.9, u + 6.6, y + 2.9], 0, 0.3, m.rubber, [], 0.5);
      k.box('front', [u - 5.6, y - 1.9, u + 5.6, y - 0.1], 0.3, 0.4, m.metal);
    }
    const ink = o.white ? '#9a9da1' : '#85888c';
    for (const [t, y] of [['TYPE C', 283], ['3.0', 299.6], ['3.0', 316.3]] as const) k.text('front', t, 270.8, y, 1.9, 0.1, { color: ink, weight: 600 });
    k.ring('front', 270.8, 256, 0.9, 0.2, 0.1, m.metal);
  },
  top(k) {
    const { W, D, m } = k;
    const f: Rect = [18, 76, D - 20, W - 11];
    k.plate('top', [0, 0.4, D - 0.4, W - 0.4], -4.6, 0, m.shell, [{ r: f, rad: 3 }], 1);
    k.mesh('top', f, -1, { k: 'round', p: 2, open: 0.42 }, [], 3);
    // The seam over the blank strip.
    k.box('top', [D - 40, 55, D - 0.4, 55.5], -0.4, 0.05, m.trim);
    const open: Rect = [34, 128, 400, 256];
    k.plate('top', [2, 4, 428, W - 5], -9.4, -8, m.shell, [{ r: open, rad: 3 }], 1);
    k.mesh('top', open, -8.7, { k: 'square', p: 8, open: 0.6 }, [], 3);
  },
  bottom(k) {
    const { W, D, H, m } = k;
    const f: Rect = [44, 122, 396, 262];
    const psu: Rect = [30, 14, 180, 88];
    k.plate('bottom', [0.6, 0.6, D - 0.6, W - 0.6], -2, 0, m.shell, [{ r: f, rad: 3 }, { r: psu, rad: 3 }], 1);
    k.mesh('bottom', f, -1, { k: 'square', p: 4.4, open: 0.55 }, [], 3);
    k.mesh('bottom', psu, -1, { k: 'square', p: 4.4, open: 0.55 }, [], 3);
    k.plate('bottom', [36, 114, 404, 270], 0, 1.4, m.dark, [{ r: [41, 119, 399, 265], rad: 3 }], 4);
    k.mesh('bottom', [41, 119, 399, 265], 0.8, { k: 'round', p: 2, open: 0.42 }, [], 3, m.dark);
    // Four feet, narrowing downwards all round.
    for (const z of [0.6, W - 55.6]) for (const [a, b, c, d] of [[0.6, 58, 7, 50], [378, D - 0.6, 386, 428]] as const) {
      const [z0, z1] = [z, z + 55];
      const h = H - FLOOR - 1;
      k.taper('bottom', [a, z0, b, z1], [c, z0 + 4.5, d, z1 - 4.5], 0, h, m.shell);
      k.plate('bottom', [c + 3, z0 + 8, d - 3, z1 - 8], h, h + 1, m.rubber, [], 3);
    }
  },
  sides(k, _L, o) {
    const { W, D, m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      k.plate(f, u(1, 5, 430, FLOOR - 1), -5, -3.8, m.shell, [{ r: u(15, 24.5, far ? 416 : 424, 370), rad: 2 }], 1);
      for (const a of [55, 375.5]) {
        k.plate(f, u(a - 11, 14.2, a + 11, 22), -3.8, -3, m.shell, [], 1);
        k.plate(f, u(a - 4, 13.4, a + 4, 22.8), -3, -1.4, m.dark, [], 2.5);
      }
      for (const [a, y] of [[12, 11.6], [12, 20], [421, 11.6], [421, 20], [12, 377], [12, 385], [421, 377], [421, 385]] as Pt[]) (k.disc(f, x(a), y, 3.2, -3.8, -3, m.shell, 2.8), k.disc(f, x(a), y, 1.3, -3, -2.9, m.dark));
      if (far) {
        // Three square fields for the fans and one for the power supply, each with a rounded sunken edge.
        const fields: Rect[] = [...[0, 1, 2].map((i) => u(328, 28 + i * 120, 413, 141 + i * 120)), u(28, 208, 205, 352)];
        k.plate(f, u(0, 5, D - 1, FLOOR - 0.6), -1.4, 0, m.shell, fields.map((r): Hole => ({ r, rad: 2 })), 1);
        for (const r of fields) (k.mesh(f, r, -0.9, { k: 'square', p: 3.5, open: 0.5 }, [], 2), k.plate(f, [r[0] - 1.6, r[1] - 1.6, r[2] + 1.6, r[3] + 1.6], 0, 0.3, m.shell, [{ r, rad: 2 }], 3));
      } else if (!o.open) glassPanel(k, 'side', [0.6, 5, D - 0.6, FLOOR - 3], -4, 0, [12, 23.6, 3, 23.5], 1, m.shell);
    }
    // The header and sill behind the glass's front corner.
    for (const [a, b] of [[5, 24], [369, FLOOR - 1]] as const) k.box('front', [2, a, GLASS - 4, b], -7, -5.4, m.shell);
    void W;
  },
  inside(k) {
    const { W, m } = k;
    // The step where the tray turns towards the fans, and their plate.
    k.box('tray', [274, 27.7, 275.4, 372], 0, 3, m.shell);
    // The hinged plate for drives behind the tray, with raised ribs and oval screw holes.
    const plate: Rect = [18, 46.7, 278, 157.7];
    k.plate('tray', plate, -42, -40.6, m.shell, [], 2);
    for (const a of [30, 86, 127, 154, 196, 258]) {
      k.plate('tray', [a, 56.7, a + 18, 149.7], -40.6, -38.8, m.shell, [], 2.5);
      for (const y of [64.7, 141.7]) for (const e of [5.4, 12.6]) k.plate('tray', [a + e - 1.7, y - 3.4, a + e + 1.7, y + 3.4], -38.8, -38.7, m.dark, [], 1.6);
    }
    for (const [a, b] of [[46.7, 48.9], [155.5, 157.7]] as const) k.box('tray', [18, a, 278, b], -46, -40.6, m.shell);
    // The sleeve round the power supply's chamber.
    k.box('tray', [2, 209, 190, 210.4], -k.trayZ + 6, -4, m.shell);
    // On the back: a bracket with an upright slot at each of the fan's corners, the slots' cover, rivets and thumbscrews.
    for (const u of [165, 270]) for (const y of [71, 176]) k.plate('back', [u - 5.5, y - 14, u + 5.5, y + 14], 0, 1.4, m.shell, [{ r: [u - 2.6, y - 11, u + 2.6, y + 11], rad: 0.8 }], 2);
    k.plate('back', [211.5, 208, 222, 365], 0, 7, m.shell, [], 2);
    k.plate('back', [94, 197, 274, 376], 0, 0.7, m.shell, [{ r: [95.4, 198.4, 272.6, 374.6], rad: 6 }], 7);
    k.plate('back', [120, 9.5, 219, 15], 0, 1.4, m.shell, [], 2.4);
    for (const [u, y] of [[91.8, 377.4], [14.4, 217], [88.4, 241], [14.4, 355], [78.4, 355]] as Pt[]) (k.disc('back', u, y, 2.6, 0, 1, m.shell), k.disc('back', u, y, 1.2, 1, 1.1, m.dark));
    for (const [u, y] of [[28, 12], [84, 12], [252, 12], [260.5, 286.5]] as Pt[]) thumb(k, 'back', u, y, 8);
    void W;
  },
};
