/**
 * Corsair's 7000D Airflow. Read from Corsair's straight-on pictures of the front, the back and both sides (scaled by the
 * published size; what lies deeper by the motherboard's screw places), and Tom's Hardware's photos of the right side;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports } from './caseParts';
import { type CaseStyle, across, sails, sideFrame } from './caseStyle';

type Pt = [number, number];
const P = 20.57;
const TRI: Pattern = { k: 'tri', p: P, bar: 1.9 };
const TRI_BACK: Pattern = { k: 'tri', p: 14.6, bar: 1.5 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The back panel, the bottom of the body, and where the front pillars and the front panel's frame start. */
const BACK = 11;
const BASE = 578;
const FRONT = 517;
/** The part between the pillars, from the glass side. */
const [IN, OUT] = [29.8, 218.2];
const grey = (k: CaseKit, white: boolean) => (white ? k.paint('#434a4f') : k.m.trim);

/** A field of Corsair's triangles, its top and bottom edges in half hexagons: `n` columns from u0, between v0 and v1. */
function triField(u0: number, v0: number, v1: number, n: number, p = P): { edge: Pt[]; pat: Pattern } {
  const q = p / Math.sqrt(3);
  const edge: Pt[] = [];
  for (let i = 0; i < n; i++) edge.push([u0 + i * p, v0 + q / 2], [u0 + (i + 0.5) * p, v0]);
  edge.push([u0 + n * p, v0 + q / 2]);
  for (let i = n - 1; i >= 0; i--) edge.push([u0 + (i + 1) * p, v1 - q / 2], [u0 + (i + 0.5) * p, v1]);
  edge.push([u0, v1 - q / 2]);
  return { edge, pat: { ...TRI, p, bar: (1.9 * p) / P, at: [u0, v0 + q / 2] } };
}

/** The slots fans slide in, down one side of an opening for them. */
const fanSlots = (u: number): Hole[] =>
  ([[60, 78], [96, 110], [165, 185], [202, 253], [267, 300], [317, 360], [374, 408], [422, 470], [484, 498], [512, 541]] as Pt[]).map(([a, b]) => ({ r: [u - 2.3, a, u + 2.3, b], rad: 2.3 }));

export const CORSAIR_7000D_TRAY: TrayDetails = {
  open: [
    { pts: [[68, 148.5], [217, 148.5], [219, 154.5], [233, 154.5], [237, 158], [237, 264], [233, 268.4], [68, 268.4], [64.2, 264], [64.2, 152.5]] },
    { r: [54.6, 70.8, 135.5, 96], rad: 2 },
    { r: [280.7, 70.8, 321.8, 96], rad: 2 },
    { r: [317.7, 156.6, 346, 386], rim: 4, slit: 'chevron' },
  ],
  cuts: [
    ...[[64.2, 79.5], [100, 115.3], [140.9, 156.1], [176.7, 191.6], [217.2, 232.4], [253, 268.3]].map(([a, b]): Hole => ({ r: [a!, 412.5, b!, 420], rad: 1 })),
    ...[[66.3, 113.2], [142, 189.8], [218.6, 266.8]].map(([a, b]): Hole => ({ r: [a!, 436, b!, 445], rad: 1 })),
  ],
  screws: [[208.3, 52]],
  wells: [[89.8, 312], [166, 312], [242.7, 312], [337.8, 51], [282.5, 295.7], [196.9, 327.3], [196.9, 347.2]],
  hooks: [[86.9, 280], [135.5, 280], [184.5, 280]],
  tiesU: [[109.3, 51, 12], [297, 51, 12], [90, 368.5, 12], [166.4, 368.5, 12], [243, 368.5, 12]],
  tiesV: [[45.4, 118, 12], [45.4, 363, 12], [332.5, 83.2, 12]],
  taps: [[58.5, 135], [52, 154.9], [153.3, 128.2], [187.3, 128.2], [257.3, 128], [226.4, 145.3], [257.3, 162], [343.8, 83.2]],
  press: [
    [[50.4, 316], [80, 313.5], [84, 306], [96, 306], [100, 313.5], [156, 313.5], [160, 306], [172, 306], [176, 313.5], [232, 313.5], [236, 306], [249, 306], [253, 313.5], [278, 313.5], [281.7, 318], [281.7, 422.8], [50.4, 422.8]],
    [142.6, 40, 274, 96],
    [[209.4, 123.3], [262.6, 123.3], [273.2, 135.3], [273.2, 168], [243.8, 168], [241.3, 154.5], [218.2, 154.5], [209.4, 146.7]],
  ],
  etch: [['REMARK', 122.4, 348.3, 4.4], ['A  ATX', 119.6, 358.2, 4.4], ['M  Micro ATX', 131, 368.1, 4.4], ['I  ITX', 118, 378, 4.4], ['E  E-ATX', 122.5, 387.6, 4.4], ['M', 209, 327.3, 4], ['M', 209, 347.2, 4]],
};

const BLACK: CaseStyle = {
  front1: FRONT,
  trayEnd: 358,
  shroudTo: [354, 354],
  back: {
    slots: 8,
    vent: TRI_BACK,
    ventPts: [[128.8, 109.7], [200.7, 109.7], [200.7, 134.5], [215, 143], [222, 138.9], [229.6, 143], [229.6, 216.5], [222, 220.7], [215, 216.5], [200.7, 225], [200.7, 249.9], [128.8, 249.9], [128.8, 225], [114, 216.5], [107, 220.7], [99.8, 216.5], [99.8, 143], [107, 138.9], [114, 143], [128.8, 134.5]],
    covers: { k: 'tri', p: 9, bar: 1.4 },
    coverMat: 'dark',
    vertical: 3,
    vertAt: [171, 335.5, 231.5, 440],
    sunk: { d: 21, pts: [[39.8, 109.5], [89.7, 109.5], [89.7, 275], [164, 275], [164, 442.5], [39.8, 442.5]] },
    areas: [{ r: [44.6, 46, 203.3, 94], p: TRI_BACK, rad: 1 }],
    cuts: [
      ...[[102.2, 112.1], [217.2, 227.2]].flat().flatMap((z): Hole[] => [{ r: [z - 2.6, 111, z + 2.6, 130], rad: 2.6 }, { r: [z - 2.6, 230, z + 2.6, 249.2], rad: 2.6 }]),
      { r: [195.4, 283.6, 199.4, 304], rad: 2 },
    ],
  },
  tray: {},
  shroud: {
    top: [
      { r: [48, 78, 250, 192], p: { k: 'tri', p: 14.6, bar: 1.9 } },
    ],
    side: [{ r: [44.9, 486.4, 191.8, 543.8], rad: 3 }],
  },
  front(k, _L, o) {
    const { W, D, m } = k;
    const g = grey(k, o.white);
    // The pillars: flat at the edge, then sloping back into a channel beside the panel.
    for (const s of [0, 1]) {
      const z = (w: number) => (s ? w : W - w);
      k.plate('top', [[FRONT, z(0)], [D, z(0)], [D, z(8.7)], [D - 26, z(IN - 0.6)], [FRONT, z(IN - 0.6)]], -BASE, -6, g);
      k.plate('top', [[FRONT, z(0)], [D, z(0)], [D, z(IN - 0.6)], [FRONT, z(IN - 0.6)]], -6, 0, g);
      k.plate('top', [[FRONT, z(0)], [D, z(0)], [D, z(IN - 0.6)], [FRONT, z(IN - 0.6)]], -BASE, -BASE + 7, g);
    }
    // The steel panel, its sides folded back.
    const { edge, pat } = triField(52, 48.3, 547.8, 7);
    const q = P / Math.sqrt(3);
    const hex = [0, 1, 2, 3, 4, 5].map((i): Pt => [124 + Math.sin((i * Math.PI) / 3) * q, 538.6 - Math.cos((i * Math.PI) / 3) * q]);
    k.plate('front', [IN, 7.8, OUT, BASE], -2, 0, m.shell, [{ pts: edge }]);
    k.mesh('front', edge, -0.5, pat, [{ pts: hex }]);
    k.plate('front', hex, -1, -0.4, m.shell);
    sails(k, 'front', 124, 538.6, 11.5, -0.4, o.white ? g : m.logo);
    for (const u of [IN, OUT - 1.2]) k.box('front', [u, 7.8, u + 1.2, BASE], -30, -2, m.shell);
    k.box('front', [IN, BASE - 1.5, OUT, BASE], -30, -2, m.shell);
    k.mesh('front', [IN + 6, 20, OUT - 6, 570], -12, DUST, [], 0, m.dark);
    // The frame the front fans are screwed to.
    k.plate('front', [6, 14, W - 6, BASE - 4], FRONT - 28 - D, FRONT - 26.5 - D, m.inner, [{ r: [62, 40, 186, 560], rad: 5 }, ...fanSlots(56), ...fanSlots(192)]);
  },
  top(k, _L, o) {
    const { W, D, m } = k;
    const edge = 509;
    // The lift-off roof, and in front of it the strip with the ports.
    const f = triField(across(k, 196), 34, 484, 7);
    const lay = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [b, a]);
    const field: Rect = [34, across(k, 196), 484, across(k, 52)];
    k.plate('top', [BACK, W - OUT, edge - 0.4, W - IN], -2, 0, m.shell, [{ pts: lay(f.edge) }]);
    k.mesh('top', lay(f.edge), -0.8, { k: 'tri-up', p: P / Math.sqrt(3), bar: 1.9, at: [field[0] + P / Math.sqrt(12), field[1]] });
    k.mesh('top', field, -2.6, DUST, [], 0, m.dark);
    k.plate('top', [edge + 0.4, W - OUT, D, W - IN], -8, 0, m.shell, [], 1);
    const at = 532;
    k.plate('top', [at - 5.5, across(k, 76.3), at + 5.5, across(k, 62.5)], 0, 0.7, m.dark, [], 1);
    k.ring('top', at, across(k, 69.4), 2.6, 0.4, 0.8, m.logo);
    ports(k, 'top', 'v', at, [['usbY', across(k, 89)], ['usbY', across(k, 105.2)], ['usbY', across(k, 121.2)], ['usbY', across(k, 137.2)], ['c', across(k, 151.7)], ['jack', across(k, 165.7)]], 0, true);
    k.plate('top', [at - 3, across(k, 184.8), at + 3, across(k, 178.2)], 0, 0.7, m.dark, [], 0.8);
    for (const w of [89, 105.2, 121.2, 137.2, 151.7, 165.7, 181.5]) k.box('top', [at + 9, across(k, w + 2.4), at + 10, across(k, w - 2.4)], 0, 0.1, o.white ? m.dark : m.logo);
    // The edges on both sides slope down to the doors; the glass side's is a fine grille.
    for (const s of [0, 1]) k.plate('front', ([[IN, 1], [IN, 3], [7, 16.5], [6, 14.8]] as Pt[]).map(([a, b]) => [s ? W - a : a, b]), BACK - D, FRONT - D, m.shell);
    const lean = k.lean(1, IN, 14.8, 6);
    k.mesh(lean, [70, 4, FRONT - 8, 22], 0.2, { k: 'round', p: 2.2, open: 0.45 }, [], 1, m.dark);
    // The catch at the back that lets the roof go.
    k.plate(lean, [26, 4, 60, 20], 0, 3, m.dark, [], 2);
    k.plate(lean, [44, 7, 62, 16], 3, 4.2, m.accent, [], 1);
  },
  bottom(k, _L, o) {
    const { W, D, H, m } = k;
    const r: Rect = [48, 50, 250, W - 48];
    k.plate('bottom', [BACK, 0, FRONT, W], -2, 0, m.shell, [{ r, rad: 3 }]);
    k.mesh('bottom', r, -1, { k: 'tri', p: 14.6, bar: 1.9 });
    k.plate('bottom', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], 0, 3, m.dark, [{ r, rad: 2 }], 3);
    k.mesh('bottom', r, 1.5, DUST, [], 2, m.dark);
    // The legs: a loop at each end of a bar across the case, with fins inside it.
    const g = grey(k, o.white);
    for (const [a, b] of [[8.5 - D, 47 - D], [FRONT - 6 - D, 0]] as const) {
      for (const s of [0, 1]) {
        const p = (pts: Pt[]) => pts.map(([u, v]): Pt => [s ? W - u : u, v]);
        k.plate('front', p([[0.7, BASE], [0.7, 592], [7, 598], [31, 598], [60, 581], [96, 581], [96, BASE]]), a, b, g, [{ pts: p([[3.4, BASE + 1], [3.4, 591], [8, 595.2], [30.2, 595.2], [57.5, BASE + 1]]) }]);
        for (let i = 0; i < 7; i++) {
          const u = 8.5 + i * 7.2;
          const v = Math.min(595.5, 595.2 - (u + 1.5 - 30.2) * 0.63);
          k.box('front', s ? [W - u - 2.4, BASE, W - u, v] : [u, BASE, u + 2.4, v], a + 1, b - 1, g);
        }
        k.box('front', s ? [W - 28, 598, W - 8, H] : [8, 598, 28, H], a + 3, b - 3, m.rubber);
      }
      k.box('front', [96, BASE, W - 96, BASE + 3], a, b, g);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    sideFrame(k, FRONT, [30.5, 22, 497, 555], 2, 2);
    // Two hinged doors, glass and steel.
    if (!o.open) glassPanel(k, 'side', [BACK, 3, FRONT - 1, BASE - 1], -4, 0, [16, 16, 16, 16]);
    const f = triField(0, 57, 541, 5);
    const x0 = D - 480;
    const edge = f.edge.map(([u, v]): Pt => [x0 + u, v]);
    k.plate('far', [D - FRONT + 1, 3, D - BACK, BASE - 1], -2, 0, m.shell, [{ pts: edge }], 1);
    k.mesh('far', edge, -1, { ...f.pat, at: [x0, f.pat.at![1]] });
    // The bracket for the side fans.
    k.plate('far', [D - 496, 20, D - 354, 569], -5.4, -4.2, m.inner, [{ r: [D - 472, 56, D - 381, 545], rad: 5 }, ...fanSlots(D - 479.5), ...fanSlots(D - 373.8)]);
    // The slots along the body's top edge, seen with the door open.
    for (const x of [137.4, 390.8]) {
      k.box('side', [x - 12, 15, x + 12, 18.6], -4.5, -4.3, m.dark);
      for (const s of [-1, 1]) k.disc('side', x + s * 29, 16.8, 1.8, -4.5, -4.3, m.dark);
    }
  },
  inside(k, L, o) {
    const { W, D, m } = k;
    // The doors' hinges on the back, each held by three screws.
    for (const s of [0, 1]) {
      const z = (u: number) => (s ? W - u : u);
      const r = (a: number, b: number, c: number, d: number): Rect => (s ? [W - c, b, W - a, d] : [a, b, c, d]);
      for (const y of [41.7, 510.3]) {
        k.plate('back', r(17.4, y, 41.2, y + 55.5), 0, 1.4, m.shell, [], 2.5);
        for (const [u, v] of [[36.2, 10.7], [23.9, 28.2], [36.2, 45.7]] as Pt[]) k.disc('back', z(u), y + v, 3.4, 1.4, 3, m.dark, 2.8);
        k.disc('top', 6, z(13), 4.4, -(y + 55), -(y - 3), m.shell);
        k.disc('top', 6, z(13), 3.6, -(y - 3), -(y - 5), m.dark);
        k.box('back', r(12, y, 19, y + 55), 0.4, 6, m.shell);
      }
    }
    for (const u of [54.4, 193.5]) k.disc('back', u, 14.8, 3.4, 0, 1.6, m.dark, 2.8);
    for (const v of [333.9, 424]) k.disc('back', 158.4 + 9, v, 3.4, 0, 1.6, m.dark, 2.8);
    // The bar the upright cards are screwed to.
    k.plate('back', [164.7, 313.7, 230, 334], 0, 1, m.shell, [], 1.5);
    k.box('back', [164.7, 332.6, 230, 334.6], 1, 14, m.shell);
    for (const u of [171.2, 191.6, 212.1]) k.disc('top', BACK - 8, u, 4.8, -332.6, -321.6, m.dark, 4.4);
    // The plate for two drives, seen through the opening behind the processor.
    k.plate('tray', [70, 146, 206, 272], -16, -14.8, m.inner, [[88, 158], [148, 158], [134, 173], [177.5, 173], [88, 192], [148, 192], [124, 206], [199, 206], [124, 266], [177.5, 266]].map(([x, y]): Hole => ({ c: [x!, y!], rad: 1.7 })), 2);
    // The tall cover in front of the side fans' place, folded back towards the front. It comes out for them.
    if (!o.fans('sidepanel') && o.rad !== 'sidepanel') {
      const z = W - k.trayZ;
      k.plate('tray', [299, 119, 363, 444], 18.6, 20, m.shell, [], 1);
      k.box('tray', [299, 119, 300.4, 444], 0, 18.6, m.shell);
      k.plate(k.corner([363, z - 20], [397, z + 4]), [0, 119, Math.hypot(34, 24), 444], -1.4, 0, m.shell);
      k.plate('tray', [397, 119, 488, 444], -5.4, -4, m.shell);
      k.text('tray', 'CORSAIR', 331, 417, 4.6, 20.05, { turn: Math.PI / 2, spacing: 0.4, color: '#8d929b' });
      k.box('tray', [329.4, 439.4, 332.8, 442.8], 20, 20.3, m.accent);
    }
    // The cover's front half lifts out for a radiator at the front.
    if (L.shroud && o.rad !== 'front') {
      const y = L.shroud.y;
      k.plate('top', [354.6, k.trayZ, 488, W - 5], -y - 1.5, -y, m.shell);
      k.box('side', [354.6, y, 488, k.floor - 25], -6.5, -5, m.shell);
      k.text('side', '//7000D', 480, 500, 4.4, -4.9, { turn: -Math.PI / 2, color: '#6a6e76' });
    }
    void D;
  },
};
export const CORSAIR_7000D: CaseStyle = { ...BLACK, versions: { White: { ...BLACK, back: { ...BLACK.back, coverMat: '#434a4f' } } } };
