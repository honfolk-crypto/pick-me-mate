/**
 * Lian Li's A4-H2O, an 11 litre Mini-ITX case made with DAN Cases: the graphics card lies behind the motherboard. Every
 * size is read from Lian Li's own CAD file; see docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt = [number, number];
const W = 140;
const D = 326;
const H = 244;
/** The motherboard tray's face, and where the steel frame ends. */
const TRAY = 66.7;
const FRAME = 324;
/** 3 mm holes in staggered rows, their first one at the top rear corner of the field. */
const holes = (at: Pt): Pattern => ({ k: 'round', p: 6.286, q: 5.81, open: 0.387, at });
/** The three slots, by their middles from the far side: the first is nearest the tray. */
const SLOTS = [54, 34, 14];
const grid = (us: number[], vs: number[]): Pt[] => vs.flatMap((v) => us.map((u): Pt => [u, v]));
const far = (r: [number, number][]): Pt[] => r.map(([x, y]): Pt => [D - x, y]).reverse();

export const A4_H2O_TRAY: TrayDetails = {
  open: [{ r: [41.5, 75, 139.5, 218], rad: 7 }],
  holes: [[25.8, 72.4, 2.5], [154.3, 72.2, 2.5]],
};

/** A side panel: perforated, cut away at the front over the strip with the ports, on both sides alike. */
const PANEL: Pt[] = [[0, 2], [FRAME, 2], [FRAME, 31], [309, 46], [309, 201], [FRAME, 216], [FRAME, H], [0, H]];
const FIELD: Rect = [26.2, 43.9, 287.8, 203.6];

/** The steel frame along a side. */
function frame(k: CaseKit, f: 'side' | 'far') {
  const { m } = k;
  const u = (x: number) => (f === 'side' ? x : D - x);
  const r = ([a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [D - c, b, D - a, d]);
  const wide: Hole[] = [{ r: r([14.5, 62.5, 307.5, 230.5]), rad: 1 }];
  k.plate(f, r([1, 3, 323, 243]), -2.5, -1.5, m.inner, wide);
  // The long clips the panels press on to, and the screws of the radiator's bracket.
  for (const x of [7.7, 313.3]) (k.box(f, r([x - 2.7, 20, x + 2.7, 38]), -1.5, -1.4, m.dark), k.box(f, r([x - 1.6, 25, x + 1.6, 33]), -1.4, -1.2, m.metal));
  for (const x of [45, 265]) (k.box(f, r([x - 9, 233, x + 9, 238.5]), -1.5, -1.4, m.dark), k.box(f, r([x - 4, 234.2, x + 4, 237.3]), -1.4, -1.2, m.metal));
  for (const [x, y] of [[7.5, 13], [7.5, 55], [315, 13], [9.5, 234.5], [314.5, 234.5]] as Pt[]) (k.disc(f, u(x), y, 2.6, -1.5, -1.1, m.metal), k.disc(f, u(x), y, 1.1, -1.1, -1, m.dark));
}

/** The bracket a power supply hangs from, fan to the side panel and its AC socket at the top. */
function psuBracket(k: CaseKit) {
  const { m } = k;
  const vents = grid([202.5, 222.5, 242.5, 262.5, 282.5], [102.5, 122.5, 142.5, 162.5, 182.5]).map((c): Hole => ({ c, rad: 8 }));
  k.plate('side', [[179, 71], [306, 71], [307, 87], [307, 212.5], [302.5, 214], [213.5, 214], [179, 194.5]], -5.3, -4.3, m.inner, vents);
  // Its edges step out to the frame, with a tab at each corner.
  k.plate('side', [[179, 71], [179, 65], [181.5, 63], [181.5, 52], [195.5, 52], [198.5, 63], [284.5, 63], [287.5, 52], [300.5, 52], [302.5, 63], [302.5, 71]], -2.8, -1.8, m.inner);
  k.plate('side', [[213.5, 214], [302.5, 214], [302.5, 241], [287.5, 241], [284.5, 229], [231.5, 229], [228.5, 241], [213.5, 241]], -2.8, -1.8, m.inner);
  k.box('side', [179, 70, 302.5, 71], -5.3, -1.8, m.inner);
  k.box('side', [213.5, 214, 302.5, 215], -5.3, -1.8, m.inner);
  for (const [x, y] of [[188.5, 57], [294, 57], [222, 236], [294, 236]] as Pt[]) (k.disc('side', x, y, 2.7, -1.8, -1.3, m.metal), k.disc('side', x, y, 1.1, -1.3, -1.2, m.dark));
  // Its two ends, cut back to a slope, and the tabs that take the power supply's screws.
  const end: Pt[] = [[4.3, 87], [W - 70.7, 87], [W - 70.7, 118], [6, 194], [4.3, 194]];
  k.plate('front', end, 178 - D, 179 - D, m.inner);
  k.plate('front', end, 306 - D, 307 - D, m.inner);
  for (const [a, x] of [[179, 186], [293.5, 299]] as const) k.plate('top', [a, 70.7, a + 12.5, 134.2], -87, -86, m.inner, [77.1, 128.3].map((z): Hole => ({ r: [x - 3, z - 2, x + 3, z + 2], rad: 2 })));
}

/** The included riser: from the motherboard's slot, down and back up behind the tray, to the slot the card hangs from. */
function riser(k: CaseKit) {
  const { m } = k;
  const ribbon = k.paint('#1b1c20', { roughness: 0.75 });
  k.plate('tray', [41.5, 226.5, 138, 229], 9, 22, m.dark);
  k.plate('tray', [44.4, 226, 134.2, 239.4], 22, 33, m.rubber, [], 2);
  const [n, w] = [6, 90.2 / 6];
  for (let i = 0; i < n; i++) {
    const [a, b] = [45.5 + i * w + 0.3, 45.5 + (i + 1) * w - 0.3];
    k.box('tray', [a, 239.4, b, 240.2], -3.6, 31, ribbon);
    k.box('tray', [a, 76, b, 240.2], -4, -3.4, ribbon);
  }
  // Its board, on two posts, and the slot.
  k.plate('tray', [22, 64.9, 158.1, 78.1], -6.5, -4.9, m.dark, [], 2);
  for (const x of [25.8, 154.3]) (k.hex('tray', x, 72.3, 2.6, -4.9, 4, m.brass), k.disc('tray', x, 72.3, 2.6, 4, 5.4, m.metal));
  k.plate('tray', [46.4, 78.1, 149.3, 88.2], -11.1, -2.1, m.rubber, [{ r: [48, 86, 147.6, 88.2] }]);
}

export const A4_H2O: CaseStyle = {
  front1: 323,
  // Black inside and at the back, whichever colour the panels are.
  inner: '#1b1c1f',
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: [[1.7, 2], [138.7, 2], [138.7, H], [1.7, H]],
    cuts: [
      // The power socket.
      { r: [22, 39.6, 53, 62.5], rad: 4 },
      // Per slot: the opening, and above it the notch for the end of the card's bracket. Between slots, a narrow one.
      ...SLOTS.flatMap((z): Hole[] => [{ r: [z - 7, 81.4, z + 7, 182.4], rad: 1 }, { r: [z - 7, 69.4, z + 7, 73.4], rad: 0.5 }]),
      ...[23.9, 43.9].map((z): Hole => ({ r: [z - 0.9, 81.4, z + 0.9, 178.4], rad: 0.9 })),
      { r: [66.9, 133.4, 68.5, 153.4] },
    ],
  },
  tray: {
    outline: [[1, 63.8], [176.5, 63.8], [176.5, 241.7], [141.5, 241.7], [141.5, 235], [139.5, 233.2], [43, 233.2], [41.3, 235], [41.3, 241], [11.5, 241], [1, 230]],
  },
  front(k) {
    const { m } = k;
    // One flat aluminium plate, 2 mm thick, nothing on it.
    k.plate('front', [0, 0, W, H], -2, 0, m.shell, [], 0.6);
    // The frame behind it, open for a long card to slide in.
    k.plate('front', [2.6, 3, W - 2.7, 243], -3, -2.05, m.inner, [{ r: [W - 78.2, 68.4, W - 6.7, 221], rad: 5 }, { c: [20.5, 125.5], rad: 5 }, { c: [20.5, 201.5], rad: 5 }]);
  },
  top(k) {
    const { m } = k;
    const r: Rect = [26.2, 16.2, 294, 124];
    k.plate('top', [0, 0, FRAME, W], -2, 0, m.shell, [{ r }], 0.6);
    k.mesh('top', r, -1, holes([27.8, 17.8]));
    // The frame's ends under it.
    for (const e of [[1, 3.7, 13.5, 136.7], [307.5, 3.7, 323, 136.7]] as Rect[]) k.plate('top', e, -3, -2.05, m.inner, [16.7, 123.7].map((z): Hole => ({ r: [(e[0] + e[2]) / 2 - 2.7, z - 9, (e[0] + e[2]) / 2 + 2.7, z + 9], rad: 1 })));
    // The lift-out bracket: a radiator hangs under it, its fans under that.
    k.plate('top', [15, 9.2, 306, 131.2], -6, -5, m.inner, [{ r: [21, 25.2, 154.4, 115.2], rad: 3 }, { r: [166.5, 25.2, 300, 115.2], rad: 3 }, { r: [158, 23.3, 163, 117.1], rad: 2.5 }]);
    for (const x of [10, 311]) for (const z of [41.2, 99.2]) (k.box('top', [Math.min(x, x < 20 ? x - 4 : 306), z - 6, Math.max(x, x < 20 ? 15 : x + 4), z + 6], -6, -5, m.inner), k.disc('top', x, z, 2.3, -5, -4.4, m.metal), k.disc('top', x, z, 1, -4.4, -4.3, m.dark));
    // The shelf that closes the radiator's space off from the rest.
    k.plate('top', [16.5, 2.7, 321.8, 137.7], -63.5, -62.5, m.inner, [{ r: [36.4, 8.2, 306, 132.2], rad: 2 }]);
  },
  bottom(k) {
    const { m } = k;
    k.plate('bottom', [1, 2, 323, 138], -1, 0, m.inner, [{ r: [41.5, 24.2, 282.5, 116.2], rad: 1 }]);
    // The lift-out panel: three rows of slots, and rubber mounts for a 2.5" drive.
    const row = (x: number, n: number, z: number): Hole[] => Array.from({ length: n }, (_, i): Hole => ({ r: [x + i * 7 - 1.75, z - 10, x + i * 7 + 1.75, z + 10] }));
    k.plate('bottom', [42, 26.7, 282, 113.6], -0.9, 0.1, m.inner, [...row(58.8, 17, 42.2), ...row(58.8, 12, 70), ...row(58.8, 17, 98), ...[42.2, 70, 98].flatMap((z) => row(202, 9, z))]);
    for (const z of [[15.2, 26.7], [113.6, 125.2]]) k.plate('bottom', [42, z[0]!, 282, z[1]!], 0.1, 1.2, m.inner);
    for (const x of [191.7, 268.3]) for (const z of [39.3, 101]) (k.plate('bottom', [x - 4, z - 4, x + 4, z + 4], 0.1, 1.5, m.rubber, [], 2), k.disc('bottom', x, z, 1.7, 1.5, 1.6, m.dark));
    for (const [x, z] of [[49.5, 20.2], [274.5, 20.2], [49.5, 120.2], [274.5, 120.2], [158.6, 74.2]] as Pt[]) (k.disc('bottom', x, z, 2.6, 0.1, 1.5, m.metal), k.disc('bottom', x, z, 1.1, 1.5, 1.6, m.dark));
    k.disc('bottom', 26.7, 74.2, 1.7, 0, 0.1, m.dark);
    // Two feet, each as wide as the case.
    for (const x of [5, 289]) {
      k.taper('bottom', [x, 2.2, x + 30, 138.2], [x + 3, 5.2, x + 27, 135.2], 0, 7, m.inner);
      for (const z of [22.2, 118.2]) k.disc('bottom', x + 15, z, 3.9, 7, 7.1, m.dark);
    }
  },
  sides(k, _L, { open }) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      frame(k, f);
      if (f === 'side' && open) continue;
      const pts = f === 'side' ? PANEL : far(PANEL);
      const r: Rect = f === 'side' ? FIELD : [D - FIELD[2], FIELD[1], D - FIELD[0], FIELD[3]];
      k.plate(f, pts, -1.5, 0, m.shell, [{ r }]);
      k.mesh(f, r, -0.7, holes([f === 'side' ? 27.8 : D - 286.1, 45.5]));
      // Folded in across the back, wider at the ends, where the thumbscrews go through.
      const u = (z: number) => (f === 'side' ? z : W - z);
      const lip: Pt[] = [[0, 2], [11, 2], [11, 36], [6, 45], [6, 202.6], [11, 211], [11, H], [0, H]];
      k.plate('back', f === 'side' ? lip.map(([z, y]): Pt => [W - z, y]).reverse() : lip, 0.05, 1.5, m.shell);
      for (const y of [17, 229]) thumb(k, 'back', u(132.7), y, 11);
    }
    // The strip of the frame the ports sit in, seen in the panel's cut-out.
    k.disc('side', 315.7, 56.5, 4.9, -1.5, -1.4, m.dark);
    k.disc('side', 315.7, 56.5, 4, -1.4, 0.4, m.inner);
    ports(k, 'side', 'v', 315.7, [['c', 141.5], ['jack', 159], ['jack', 172], ['usb', 189.5]], -1.5);
  },
  inside(k, L) {
    const { m } = k;
    psuBracket(k);
    riser(k);
    // Slot covers, with Lian Li's slashes cut through, and the shelf outside that they are screwed to.
    SLOTS.forEach((z, i) => {
      if (L.taken && i <= L.taken[1]) return;
      const cut = Array.from({ length: 6 }, (_, j): Hole => {
        const y = 84 + j * 16;
        return { pts: j % 2 ? [[z - 5, y + 6], [z + 5, y], [z + 5, y + 7], [z - 5, y + 13]] : [[z - 5, y], [z + 5, y + 6], [z + 5, y + 13], [z - 5, y + 7]] };
      });
      k.plate('back', [z - 9.2, 66.4, z + 9.2, 186.2], -2, -1.1, m.inner, cut);
      k.box('back', [z - 9.2, 185.2, z + 9.2, 186.2], -2, 9, m.inner);
    });
    k.plate('bottom', [-10, 6.7, 0, 66.9], 186.4 - H, 187.4 - H, m.inner);
    for (const z of [22.2, 42.5, 62.9]) k.disc('bottom', -4, z - 1, 3.4, 187.4 - H, 189.6 - H, m.metal);
    // The power socket, and the lead from it to the power supply.
    k.plate('back', [[13, 51], [22, 41], [24.5, 39.6], [50.5, 39.6], [53, 41], [62, 51], [53, 61], [50.5, 62.5], [24.5, 62.5], [22, 61]], -1.9, 0.6, m.rubber, [{ pts: [[25, 48], [30.2, 42.8], [45.2, 42.8], [50.4, 48], [50.4, 59.4], [25, 59.4]] }]);
    k.box('back', [25, 42.8, 50.4, 59.4], -18, -16, m.dark);
    for (const [z, y] of [[37.6, 47.4], [31, 53.5], [44.2, 53.5]] as Pt[]) k.box('back', [z - 1, y - 2.2, z + 1, y + 2.2], -16, -2, m.metal);
    for (const z of [17.7, 57.5]) (k.disc('back', z, 51, 2.6, 0.6, 1.3, m.metal), k.disc('back', z, 51, 1.1, 1.3, 1.4, m.dark));
    // The makers' names, in a pressed panel.
    k.plate('back', [24, 10.5, 116.5, 33], 0, 0.3, m.inner, [{ r: [25.2, 11.7, 115.3, 31.8], rad: 2 }], 3);
    k.text('back', 'LIAN LI', 49, 21.8, 6.2, 0.2, { weight: 900, color: '#d9dbe0' });
    k.box('back', [71, 15.5, 71.6, 28], 0.1, 0.3, m.logo);
    k.text('back', 'DAN', 91, 21.8, 6.2, 0.2, { weight: 400, spacing: 0.12, color: '#d9dbe0' });
  },
};
