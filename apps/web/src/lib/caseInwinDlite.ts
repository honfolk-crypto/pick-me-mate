/**
 * InWin's DLITE: a black steel tower between four brushed aluminium posts, under a coloured mesh front, standing on two
 * aluminium bows. The back and the underside are read off the line drawings in InWin's manual, which are to scale; the
 * front, both sides and the inside off its own 1500-pixel pictures, the motherboard's screws setting the scale. Sources
 * and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseOptions, CaseStyle } from './caseStyle';

type Pt = [number, number];
type P3 = [number, number, number];
const FLOOR = 488.5;
/** The steel ends here; the front panel hangs before it. */
const STEEL = 431;
const POST = 40;

export const DLITE_TRAY: TrayDetails = {
  cuts: [
    { r: [37.2, 84.1, 206.4, 219.1], rad: 4 },
    { r: [55.7, 58, 104, 78.3], rad: 2 },
    { r: [129.1, 58.9, 177.5, 77.9], rad: 2 },
    { r: [187.5, 58.9, 237.8, 77.9], rad: 2 },
    { r: [241.6, 75.6, 276, 215.2], rad: 2 },
    { r: [32.5, 293, 179.4, 309.6], rad: 2 },
    { r: [32.5, 345.2, 177.8, 368], rad: 2 },
    { r: [34.1, 259.3, 54.2, 274.8], rad: 2 },
    { pts: [[232, 233.4], [276, 233.4], [276, 327.8], [230.1, 327.8], [228.1, 325.8], [228.1, 309.2], [188.7, 309.2], [186.7, 307.2], [186.7, 290.7], [188.7, 288.7], [230, 288.7], [230, 235.4]] },
    { pts: [[189.5, 345.2], [246.3, 345.2], [252.1, 354.8], [267.8, 354.8], [269.8, 356.8], [269.8, 366], [267.8, 368], [189.5, 368], [187.5, 366], [187.5, 347.2]] },
    // In the ledge over the board.
    { r: [54.2, 38.4, 102.9, 49.7], rad: 3 },
    { r: [187.5, 38.4, 235.4, 49.7], rad: 3 },
    // The side fans blow through this one; its waists hold their screw slots.
    { pts: [[306.2, 31.5], [388, 31.5], [388, 363.4], [310, 363.4], [290.7, 340.1], [290.7, 282.1], [308.1, 258.9], [308.1, 232.6], [290.7, 216.4], [290.7, 170], [308.1, 144.8], [308.1, 115.8], [290.7, 96.5], [290.7, 46.2]] },
  ],
  tiesU: [[27.9, 72.1, 13], [27.9, 241.1, 13]],
  tiesV: [[208.8, 336.3, 12], [242.8, 336.3, 12], [283.7, 108.1, 15], [283.7, 198.2, 15], [283.7, 336.3, 15]],
  wells: [[132.6, 256.2], [166.3, 256.2], [182, 250]],
  screws: [[32.1, 376.5], [141.5, 376.5], [250.9, 376.5], [285.3, 376.5]],
  holes: [219.1, 258.9, 273.2, 298.8, 312.7, 352.9].map((y): P3 => [282.2, y, 1.6]),
  etch: [['A: ATX', 101, 245.5, 4], ['M: Micro ATX', 107, 251.5, 4], ['I: Mini ITX', 105, 257.5, 4]],
};

const GRID: Pattern = { k: 'square', p: 5.95, open: 0.68 };
const MESH: Pattern = { k: 'round', p: 3.3, open: 0.5 };

/** Brushed aluminium, silver with the lilac front and brown with the other. */
const metal = (k: CaseKit, o: CaseOptions) => k.paint(o.colour === 'Mocha Bronze' ? '#6d5a54' : '#cfd1d5', { metalness: 0.6, roughness: 0.42 });

export const DLITE: CaseStyle = {
  inner: '#1c1d20',
  front1: STEEL,
  trayEnd: 404,
  trayPast: 1,
  back: {
    mat: 'inner',
    slots: 8,
    slotW: 98,
    sunk: { d: 6, pts: [[41.7, 57.6], [90.3, 57.6], [90.3, 217], [152.5, 217], [152.5, 385.6], [41.7, 385.6]] },
    vent: GRID,
    ventPts: [[98, 43], [223.5, 43], [223.5, 60.5], [210, 60.5], [210, 90.5], [223.5, 90.5], [223.5, 174.5], [210, 174.5], [210, 203.5], [121.5, 203.5], [121.5, 174.5], [98, 174.5], [98, 90.5], [121.5, 90.5], [121.5, 60.5], [98, 60.5]],
    ventScrews: [[167, 209.5], [106.8, 209.5], [85, 49.5]],
    coverMat: 'inner',
    covers: { k: 'square', p: 5.95, open: 0.6 },
    areas: [{ r: [170, 205.5, 223.5, 366.5], p: GRID, rad: 0.5 }, { r: [20, 43, 30.5, 366.5], p: GRID, rad: 0.5 }],
  },
  tray: {},
  shroud: {
    mat: 'inner',
    top: [{ r: [34, 56, 355, 214], p: { k: 'square', p: 5.95, open: 0.55 }, rad: 2 }],
    side: [],
  },
  front(k) {
    const { W, D, m } = k;
    // The steel front with one tall opening for the fans, waisted at their screws.
    const [a, b] = [W - 183, W - 62];
    const open: Pt[] = [];
    for (let i = 0; i < 3; i++) {
      const y = 62 + i * 121;
      open.push([b - 10, y], [b, y + 12], [b, y + 107], [b - 10, y + 119]);
    }
    const left = open.map(([u, y]): Pt => [a + b - u, y]).reverse();
    k.plate('front', [2, 4, W - 2, FLOOR - 1], STEEL - 1.5 - D, STEEL - D, m.inner, [{ pts: [...open, ...left] }, ...[a - 9, a - 3, b + 3, b + 9].flatMap((u) => [70, 191, 312].map((y): Hole => ({ r: [u - 1.8, y, u + 1.8, y + 30], rad: 1.8 })))], 1);
    // The coloured front: mesh to the edges over a plain band with the sockets.
    const p: Rect = [3.4, 2.6, W - 3.4, 484.5];
    const d = -0.6;
    const mesh: Rect = [5.4, 5, W - 5.4, 425.5];
    k.plate('front', p, d - 1.4, d, m.shell, [{ r: mesh, rad: 0.5 }], 1);
    k.mesh('front', mesh, d - 0.5, MESH);
    for (const u of [p[0], p[2] - 1.2]) k.box('front', [u, p[1], u + 1.2, p[3]], d - 7, d - 1, m.shell);
    for (const y of [p[1], p[3] - 1.2]) k.box('front', [p[0], y, p[2], y + 1.2], d - 7, d - 1, m.shell);
    const y = 449.2;
    const line = k.paint('#1b1c1f');
    k.plate('front', [63.6, y - 8.2, 80, y + 8.2], d, d + 0.3, line, [], 2.4);
    k.plate('front', [64.4, y - 7.4, 79.2, y + 7.4], d + 0.3, d + 0.9, k.paint('#e9eaec', { roughness: 0.4 }), [], 2);
    k.ring('front', 71.8, y + 0.3, 2.6, 0.25, d + 1, line);
    k.box('front', [71.5, y - 3.6, 72.1, y - 0.3], d + 0.9, d + 1.1, line);
    ports(k, 'front', 'u', y, [['jack', 92], ['usb3', 111], ['usb3', 135.7], ['c', 158]], d);
    k.plate('front', [172.3, y - 3.9, 180.1, y + 3.9], d, d + 0.6, line, [], 1.4);
    const ink = '#6e6b74';
    for (const [t, u] of [['USB-A', 111], ['USB-A', 135.7], ['USB-C', 158]] as [string, number][]) k.text('front', t, u, 441.6, 2.6, d + 0.2, { color: ink, weight: 500 });
    k.text('front', 'InWin', 122.4, 467, 8.6, d + 0.2, { color: ink, weight: 800, spacing: 0.1 });
  },
  top(k) {
    const { W, m } = k;
    const f: Rect = [18, 11, 418, W - 11];
    // A black roof, with a fine magnetic filter over nearly all of it.
    k.plate('top', [1, 3.4, STEEL + 1, W - 3.4], -4.4, -3, m.inner, [{ r: f, rad: 3 }], 1);
    for (const face of ['side', 'far'] as const) k.plate(face, [face === 'far' ? 11 : 1, 3, face === 'far' ? 440 : 430, 25], -5, -3.6, m.inner, [], 0.5);
    k.box('back', [3.4, 3.2, W - 3.4, 13], -1.4, 0.1, m.inner);
    k.plate('top', f, -4.6, -3.4, m.dark, [{ r: [f[0] + 4, f[1] + 4, f[2] - 4, f[3] - 4], rad: 2 }], 3);
    k.mesh('top', [f[0] + 4, f[1] + 4, f[2] - 4, f[3] - 4], -3.7, { k: 'round', p: 2, open: 0.4 }, [], 2, m.dark);
    // The steel under it: small slots all over, with long ones for the fans' screws.
    const near: Rect = [40, 60, 402, 210];
    k.plate('top', [3, 6, 424, W - 6], -7.8, -6.4, m.inner, [{ r: near, rad: 2 }], 1);
    k.mesh('top', near, -7, { k: 'slot', p: 7, open: 0.56 }, [], 2, m.inner);
  },
  bottom(k, _L, o) {
    const { W, D, H, m } = k;
    const f: Rect = [46, 42, 394, 200];
    k.plate('bottom', [1, 1, STEEL, W - 1], -1.4, 0, m.inner, [{ r: f, rad: 2 }]);
    k.mesh('bottom', f, -1, { k: 'square', p: 5.95, open: 0.55 }, [], 2, m.inner);
    // The filter slides out sideways, on a frame with a tab.
    const q: Rect = [40.5, 35.5, 399, 209.5];
    k.plate('bottom', q, 0, 1.2, m.dark, [{ r: [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], rad: 2 }], 2);
    k.mesh('bottom', [q[0] + 4, q[1] + 4, q[2] - 4, q[3] - 4], 0.6, { k: 'round', p: 2, open: 0.42 }, [], 2, m.dark);
    k.box('bottom', [207, q[3], 233, q[3] + 5.5], 0, 1.2, m.dark);
    // Two bows of brushed aluminium, their openings narrowing inwards.
    const alu = metal(k, o);
    const curve = (w0: number, w1: number, y1: number): Pt[] => {
      const half: Pt[] = Array.from({ length: 9 }, (_, i): Pt => { const t = (i * Math.PI) / 16; return [w1 - (w1 - w0) * Math.cos(t), FLOOR + (y1 - FLOOR) * Math.sin(t)]; });
      return [...half, ...half.map(([w, y]): Pt => [W - w, y]).reverse()];
    };
    const outer = curve(7.5, 34, 512);
    const inner = curve(34, 60, 512);
    for (const front of [true, false]) {
      const x0 = front ? D - POST + 1 : 0;
      const [face, back] = front ? [D - 0.2, x0] : [0.2, POST - 1];
      const flat = (x: number, c: Pt[], flip: boolean) => k.plate(k.corner([x, flip ? 0 : W], [x, flip ? W : 0]), [[0, FLOOR], ...c, [W, FLOOR], [W, H - 1.5], [0, H - 1.5]], -1, 0, alu);
      // The two upright faces: k.corner runs left to right as seen from outside.
      flat(face, outer, !front);
      flat(back, inner, front);
      const at = (x: number, [w, y]: Pt): P3 => [x, y, W - w];
      k.skin(front ? [inner.map((q) => at(back, q)), outer.map((q) => at(face, q))] : [outer.map((q) => at(face, q)), inner.map((q) => at(back, q))], alu);
      for (const s of ['side', 'far'] as const) k.plate(s, s === 'side' ? [x0, FLOOR + 0.6, x0 + POST - 1, H - 1.5] : [D - x0 - POST + 1, FLOOR + 0.6, D - x0, H - 1.5], -1, 0, alu, [], 0.8);
      k.plate('bottom', [x0, 0.5, x0 + POST - 1, W - 0.5], H - FLOOR - 3, H - FLOOR - 1.5, alu, [], 1);
      for (const z of [11, W - 11]) k.plate('bottom', [x0 + 3, z - 7, x0 + POST - 5, z + 7], H - FLOOR - 1.5, H - FLOOR, m.rubber, [], 1.5);
      for (const z of [80, 160]) k.disc('bottom', x0 + 20, z, 2.4, H - FLOOR - 1.5, H - FLOOR - 1.3, m.dark);
    }
  },
  sides(k, _L, o) {
    const { D, m } = k;
    const alu = metal(k, o);
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const x = (a: number) => (far ? D - a : a);
      // The steel frame, with keyhole slots for the panel's hooks along the top and the foot.
      const hook = (a: number, y: number): Hole => ({ pts: ([[a, y - 4], [a + 13, y - 4], [a + 13, y - 1.6], [a + 27, y - 1.6], [a + 27, y + 1.6], [a + 13, y + 1.6], [a + 13, y + 4], [a, y + 4]] as Pt[]).map(([p, q]): Pt => [x(p), q]) });
      k.plate(f, u(1, 25, STEEL, FLOOR), -5, -3.6, m.inner, [{ r: u(17.7, 26, 409.7, 388), rad: 1 }, ...[38, 208, 362].map((a) => hook(a, 477))], 1);
      for (const a of [28, 199, 370]) k.plate(f, hookShape(x, a, 13.8), -3.6, -3.4, m.dark);
      for (const [a, y] of [[10, 398], [10, 465], [11, 477], [26, 477], [197, 477], [398, 477], [417, 477], [421, 398], [421, 458], [405, 15.5], [416, 15.5], [11, 9], [11, 17]] as Pt[]) (k.disc(f, x(a), y, 2.9, -3.6, -2.9, m.dark, 2.4), k.disc(f, x(a), y, 1.2, -2.9, -2.8, m.metal));
      if (!far && o.open) continue;
      // The panel goes from post to post; the posts are part of it.
      const p = u(POST - 0.5, 4.5, D - POST + 0.5, FLOOR - 1.5);
      if (far) {
        const mesh = u(293, 18, 397, 388);
        k.plate(f, p, -1.8, -0.6, m.inner, [{ r: mesh, rad: 1 }]);
        k.mesh(f, mesh, -1.2, { k: 'round', p: 3.3, open: 0.46 }, [], 1, m.inner);
      } else glassPanel(k, 'side', p, -4, -0.6, [6, 6, 6, 6], 1);
      for (const a of [0, D - POST]) {
        k.plate(f, u(a, 0, a + POST, FLOOR), -3, 0, alu, [], 0.8);
        // Black behind: the panel runs on under the post.
        k.plate(f, u(a + 1, 3, a + POST - 1, FLOOR - 1.5), -3.5, -3.1, m.inner);
        // Bent in at the outer edge.
        k.plate(a ? 'front' : 'back', a ? (far ? [k.W - 3, 0, k.W, FLOOR] : [0, 0, 3, FLOOR]) : far ? [0, 0, 3, FLOOR] : [k.W - 3, 0, k.W, FLOOR], -6, -0.2, alu);
      }
      // The name runs down beside the post on the right.
      upright(k, f, 'DLITE', D - POST - 13, 36);
    }
  },
  inside(k) {
    const { W, m } = k;
    // The shroud runs on beside the front fans, as a strip along the glass.
    k.plate('side', [366, 388, 409, FLOOR - 3], -6.5, -5, m.inner);
    k.plate('top', [366, 190, 409, W - 5], -389.5, -388, m.inner);
    // The step where the tray meets the side fans' plate, and the ledge over the board.
    k.box('tray', [276.6, 24, 278, 378], 0, 3, m.inner);
    k.box('tray', [24, 51.2, 276, 52.6], 0, 4, m.inner);
    // Slots for the side fans' screws, at the opening's waists.
    const slot = (a: number, y: number, h: number) => (k.plate('tray', [a - 5.5, y - h / 2, a + 5.5, y + h / 2], 0, 1, m.inner, [{ r: [a - 3.2, y - h / 2 + 2.6, a + 3.2, y + h / 2 - 2.6], rad: 3 }], 5), 0);
    for (const y of [132.6, 252.2]) slot(297, y, 37);
    // On the back: the bracket plates round the fan with two slots each, the power supply's frame, rivets and screws.
    for (const u of [106.7, 217]) for (const y of [75.5, 189]) k.plate('back', [u - 10.5, y - 14, u + (u > 200 ? 6.5 : 10.5), y + 14], 0, 1.4, m.inner, (u > 200 ? [-5] : [-5, 5]).map((e): Hole => ({ r: [u + e - 2.6, y - 11, u + e + 2.6, y + 11], rad: 2.6 })), 3);
    const [p, q, s, t]: Rect = [29, 392.6, 214, 485];
    k.plate('back', [p, q, s, t], 0, 1.4, m.inner, [{ pts: [[57, 404], [98, 404], [104, 398.4], [186, 398.4], [186, 420], [192.4, 426], [192.4, 468], [184, 479.5], [66, 479.5], [51.6, 467], [51.6, 409.5]] }], 2.5);
    for (const u of [37.3, 207]) for (const y of [406, 468.4]) thumb(k, 'back', u, y, 6);
    for (const [u, y] of [[33, 84], [160.5, 210.5], [33, 223.5], [160.5, 258], [160.5, 313], [33, 364], [33, 387.5], [50, 387.5], [143.7, 387.5], [160.5, 387.5], [219, 399.5]] as Pt[]) (k.disc('back', u, y, 3, 0, 0.9, m.inner), k.disc('back', u, y, 1.4, 0.9, 1, m.dark));
    for (const u of [26, 125, 218]) k.disc('back', u, 8, 1.7, 0.1, 0.3, m.dark);
    for (const u of [14.6, W - 16.4]) for (const y of [30, 462.5]) thumb(k, 'back', u, y, 10);
    for (const f of [0, 1]) {
      const u = f ? W - 15 : 15;
      k.plate('back', [u - 4.5, 156, u + 4.5, 266], 0, 4, m.inner, [], 4);
    }
    for (const z of k.rails) if (z.zone === 'rear' || z.zone === 'front') z.cut = 1;
  },
};

/** A hook seen in its keyhole slot. */
function hookShape(x: (a: number) => number, a: number, y: number): Pt[] {
  const s: Pt[] = [[a, y - 4], [a + 13, y - 4], [a + 13, y - 1.6], [a + 27, y - 1.6], [a + 27, y + 1.6], [a + 13, y + 1.6], [a + 13, y + 4], [a, y + 4]];
  return s.map(([p, q]) => [x(p), q]);
}

/** A word running down the panel in InWin's squared letters, 7 mm wide, centred on (u, v). */
function upright(k: CaseKit, f: 'side' | 'far', word: string, u: number, v: number) {
  const ink = k.paint('#d9dadd');
  // Each letter on a 5 by 7 grid, as bars [x0, y0, x1, y1].
  const L: Record<string, Rect[]> = {
    D: [[0, 0, 1, 7], [1, 0, 4, 1], [1, 6, 4, 7], [4, 1, 5, 6]],
    L: [[0, 0, 1, 7], [1, 6, 5, 7]],
    I: [[2, 0, 3, 7]],
    T: [[0, 0, 5, 1], [2, 1, 3, 7]],
    E: [[0, 0, 1, 7], [1, 0, 5, 1], [1, 3, 4, 4], [1, 6, 5, 7]],
  };
  const pitch = 9.2;
  [...word].forEach((c, i) => {
    const y0 = v + (i - (word.length - 1) / 2) * pitch;
    // Turned a quarter: the letter's top faces the viewer's right.
    for (const [a, b, x, y] of L[c] ?? []) k.box(f, [u + 3.5 - y, y0 + (a - 2.5) * 1.3, u + 3.5 - b, y0 + (x - 2.5) * 1.3], -0.6, -0.4, ink);
  });
}
