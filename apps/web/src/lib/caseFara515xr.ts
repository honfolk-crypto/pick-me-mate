/**
 * SilverStone's FARA 515XR: a short ATX tower whose plastic front is a deep lattice of slanting ribs over a perforated plate,
 * with the buttons and ports on the roof. Read off SilverStone's straight-on pictures of the front, back, roof, main side and
 * both open sides; the motherboard's screws set the scale inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W, H] = [402.5, 204.8, 484.5];
/** Where the steel ends, where the side panels end against the plastic front, the shroud's top, and the floor. */
const [STEEL, PANEL, SHROUD, FLOOR] = [383, 393, 373, 469.5];
/** The frame's opening on both sides. */
const OPEN: Rect = [16, 21, 365.5, 455];
const HEX: Pattern = { k: 'hex', p: 7.5, open: 0.62 };
const FINE: Pattern = { k: 'round', p: 1.7, open: 0.45 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
/** The hooks that hold the two drive plates: a square hole with a slit below it. */
const HOOKS = at([33, 77.5, 108.6, 153.4], [287.8, 335.8]);

export const FARA_515XR_TRAY: TrayDetails = {
  open: [{ pts: [[30.2, 104.8], [58.9, 78.2], [228, 78.2], [232.6, 82.9], [232.6, 223.1], [164.5, 223.1], [148.3, 239.5], [30.2, 239.5]] }],
  cuts: [
    { r: [29, 34, 83, 57], rad: 1.6 },
    { r: [167.4, 34, 226, 57], rad: 1.6 },
    { pts: [[252, 25.4], [350.6, 25.4], [345, 38], [252, 38]] },
    ...([[46.9, 105.2], [166, 225.4], [285.8, 344.6]] as Pt[]).map(([a, b]): Hole => ({ r: [248, a, 263.2, b], rad: 1.6 })),
    { r: [271, 234.4, 274.8, 352], rad: 1.9 },
    ...HOOKS.flatMap(([x, y]): Hole[] => [{ r: [x - 3.3, y - 5, x + 3.3, y + 5.2], rad: 0.4 }, { r: [x - 1.4, y + 8.2, x + 1.4, y + 14.6], rad: 1.2 }]),
  ],
  tiesV: at([240], [52.6, 196, 315]).map(([x, y]): [number, number, number] => [x, y, 14]),
  taps: [[239, 34], [84, 263], [160, 263], [170.2, 274.6], [170.2, 294.6], [220.6, 252], [220.6, 344.6], [201, 269.4], [201, 305.4], [227, 269.4], [227, 305.4], [208, 351.6], [255.4, 359.6]],
  screws: [[25, 19.4], [133, 19.4], [240.4, 19.4], [28.8, 365.6], [126.6, 365.6], [232, 365.6], [297.6, 366.4]],
  press: [
    [[21, 29], [232.6, 29], [232.6, 61.8], [21, 61.8]],
    [[378, 48], [287, 48], [287, 361.6], [378, 361.6]],
    [[22, 248.8], [165.4, 248.8], [165.4, 305], [187.2, 305], [187.2, 273], [232.6, 232.6], [232.6, 358], [187.2, 358], [187.2, 346.6], [163.4, 346.6], [163.4, 358], [22, 358]],
  ],
};

export const FARA_515XR: CaseStyle = {
  front1: STEEL,
  inner: 'shell',
  trayEnd: OPEN[2],
  back: {
    slots: 7,
    slotW: 105,
    covers: { k: 'bars', p: 8.2, q: 8.4, open: 0.4 },
    vent: HEX,
    ventPts: [[92, 64], [179.4, 64], [179.4, 97], [187.4, 97], [187.4, 165], [179.4, 165], [179.4, 200.4], [92, 200.4], [92, 165], [83.6, 165], [83.6, 97], [92, 97]],
    ventScrews: [[82.8, 89.4], [187.4, 89.4], [82.8, 195.4], [187.4, 195.4]],
    cuts: ([[63, 94], [168, 200]] as Pt[]).flatMap(([a, b]) => [82.8, 187.4].map((u): Hole => pill([u - 2.8, a, u + 2.8, b]))),
  },
  tray: {},
  shroud: {
    top: [
      ...Array.from({ length: 17 }, (_, i) => ({ r: [40 + i * 14, 56, 47 + i * 14, 166] as Rect, rad: 3.4 })),
      { r: [57, 34, 110, 39.4], rad: 2.6 },
      { r: [150, 34, 203, 39.4], rad: 2.6 },
    ],
    side: [],
  },
  front(k, _L, o) {
    const { m } = k;
    // The steel's front, open behind the fans, with slots for both sizes down both sides.
    const e = STEEL - D;
    const mid = W / 2;
    const slots = ([[68, 100], [108, 146], [156, 214], [224, 270], [278, 334], [344, 390], [398, 436]] as Pt[]).flatMap(([a, b]) => [-62.3, -52.5, 52.5, 62.3].map((s) => pill([mid + s - 2.4, a, mid + s + 2.4, b])));
    k.plate('front', [2, 8, W - 2, FLOOR - 4], e - 1.4, e, m.shell, [{ r: [mid - 47, 62, mid + 47, 440], rad: 6 }, ...slots], 1);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The plastic front's sides, square to the panels, then a slanting face along each edge with a fine woven grain.
    const [e0, e1] = [395, 22.6];
    const [u0, v0, u1, v1] = [26.3, 22.7, W - 26.3, 450.7];
    const len = Math.hypot(D - e0, e1);
    const grain: Pattern = { k: 'dots', p: 1.5, open: 0.3 };
    for (const far of [false, true]) {
      const w = (a: number) => (far ? W - a : a);
      const flat = (p: Pt, q: Pt) => (far ? k.corner(q, p) : k.corner(p, q));
      k.plate(flat([PANEL + 0.4, w(0)], [e0, w(0)]), [0, 4, e0 - PANEL - 0.4, FLOOR - 1], -1.6, 0, m.shell);
      const face = flat([e0, w(0)], [D, w(e1)]);
      const r = far ? ([[0, 0], [len - 4, 0], [len, 5], [len, FLOOR - 6], [len - 4, FLOOR], [0, FLOOR]] as Pt[]) : ([[4, 0], [len, 0], [len, FLOOR], [4, FLOOR], [0, FLOOR - 6], [0, 5]] as Pt[]);
      k.plate(face, r, -1.6, 0, m.shell);
      k.mesh(face, [1.4, 5, len - 0.6, FLOOR - 6], 0.05, grain, [], 0, k.paint(k.shade(o.white ? -0.06 : -0.05)));
      // The slope from the edge down to the lattice.
      k.quad(far ? [[D, v0 - 3, w(e1)], [D - 4, v0, w(u0)], [D - 4, v1, w(u0)], [D, v1 + 3, w(e1)]].map(([x, y, a]): [number, number, number] => [x!, y!, W - a!]) : [[D, v0 - 3, W - e1], [D - 4, v0, W - u0], [D - 4, v1, W - u0], [D, v1 + 3, W - e1]], m.shell);
      k.box('front', far ? [u1, v0, W - e1 + 0.3, v1] : [e1 - 0.3, v0, u0, v1], -14, -4, m.shell);
    }
    // Above and below the lattice, leaning in towards it.
    k.quad([[D, 0.2, W - e1], [D, 0.2, e1], [D - 4, v0, u0], [D - 4, v0, W - u0]], m.shell);
    k.plate('front', [e1, 0.2, W - e1, 1.8], e, 0, m.shell);
    k.box('front', [e1, v0 - 1.4, W - e1, v0], -14, -4, m.shell);
    k.plate('front', [e1, v1, W - e1, FLOOR], -1.6, 0, m.shell);
    k.box('front', [e1, v1, W - e1, v1 + 1.4], -14, -1, m.shell);
    // The lattice: ribs crossing at right angles, and the perforated steel behind them.
    const step = 12.15;
    const half = 1.1;
    for (const s of [1, -1]) for (let i = -40; i < 60; i++) {
      // The rib v = c + s (u - mid), cut off at the opening's edges.
      const c = v0 + 6 + i * step;
      const v = (u: number) => c + s * (u - mid);
      const u = (y: number) => mid + (y - c) / s;
      let [a, b] = [u0, u1];
      const lim = [u(v0), u(v1)].sort((p, q) => p - q) as Pt;
      a = Math.max(a, lim[0]);
      b = Math.min(b, lim[1]);
      if (b - a < 1.5) continue;
      k.plate('front', [[a, v(a) - half], [b, v(b) - half], [b, v(b) + half], [a, v(a) + half]], -11, -4, m.shell);
    }
    k.mesh('front', [u0, v0, u1, v1], -11.4, { k: 'round', p: 1.95, open: 0.42 }, [], 0, m.shell);
    const ink = o.white ? '#8b9097' : '#dfe2e6';
    snowflake(k, 'front', 80, 462, 13, 0, ink);
    k.text('front', 'SilverStone', 109, 462.4, 6, 0.05, { weight: 600, spacing: 0, color: ink });
  },
  top(k, _L, o) {
    const { m } = k;
    // The plastic lid runs the whole length. The filter lies in its opening, over the steel's hexagons and the fans' slots.
    const lid: Rect = [18, 17.4, 331.4, 188];
    k.plate('top', [[0, 0.4], [395, 0.4], [D - 0.6, 22.6], [D - 0.6, W - 22.6], [395, W - 0.4], [0, W - 0.4]], -1.8, 0, m.shell, [{ r: lid, rad: 5 }]);
    line(k, 'top', [[391, 1], [391, W - 1]], 0, 0.5, false);
    const net: Rect = [lid[0] + 6, lid[1] + 6, lid[2] - 6, lid[3] - 6];
    k.plate('top', [lid[0] + 0.7, lid[1] + 0.7, lid[2] - 0.7, lid[3] - 0.7], -1.6, -0.5, m.shell, [{ r: net, rad: 1 }], 4.4);
    k.mesh('top', net, -0.9, FINE, [], 0, m.shell);
    const steel: Rect = [19.6, 27, 322, 156];
    k.plate('top', [1, 2, STEEL - 2, W - 2], -5, -3.6, m.shell, [
      { r: steel, rad: 1 },
      ...[161, 177].flatMap((z) => [45, 162, 284].map((x) => pill([x - 23, z - 2.6, x + 23, z + 2.6]))),
    ]);
    k.mesh('top', steel, -4.3, { k: 'hex', p: 7.9, open: 0.62 }, [...[54, 74].flatMap((z) => [45, 162, 284].map((x) => pill([x - 25, z - 5, x + 25, z + 5])))], 0, m.shell);
    for (const z of [54, 74]) for (const x of [45, 162, 284]) k.plate('top', [x - 25, z - 5, x + 25, z + 5], -5, -3.6, m.shell, [pill([x - 23, z - 2.6, x + 23, z + 2.6])], 5);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    // At the front: a wide button, a square one, two lights, two USB 3 ports and one jack for a headset.
    const x = 358;
    for (const [z, h] of [[40.6, 7.4], [61, 4.7]] as Pt[]) {
      k.plate('top', [x - 4.9, z - h - 0.2, x + 4.9, z + h + 0.2], 0, 0.1, m.dark, [], 1);
      k.plate('top', [x - 4.4, z - h + 0.3, x + 4.4, z + h - 0.3], 0.1, 0.8, m.shell, [], 0.8);
    }
    for (const [dx, c] of [[4, '#c96a62'], [-4, '#e6ecf4']] as [number, string][]) (k.disc('top', x + dx, 73.2, 1.1, 0, 0.2, k.paint(c)), k.ring('top', x + dx, 78, 1, 0.2, 0.05, k.paint(o.white ? '#9a9fa5' : '#b9bdc3')));
    ports(k, 'top', 'v', x, [['usb', 90.8], ['usb', 114], ['jack', 136.6]], 0);
  },
  bottom(k) {
    const { m } = k;
    // Plastic rails along both sides carry the feet; between them the steel floor, open under the power supply.
    const net: Rect = [27, 38, 182, 164];
    const pads = at([48, 146], [33, 169]);
    k.plate('bottom', [1, 3, D - 6, W - 3], -3, -1.6, m.shell, [
      { r: net, rad: 1 },
      ...at([222, 247, 306, 331], [52, 88, 124, 158]).map((c): Hole => ({ c, rad: 2.2 })),
    ]);
    k.mesh('bottom', net, -2.3, HEX, [], 0, m.shell);
    k.plate('bottom', [net[0] - 5, net[1] - 5, net[2] + 5, net[3] + 5], -1.6, -0.8, m.dark, [{ r: [net[0] + 1, net[1] + 1, net[2] - 1, net[3] - 1], rad: 1 }], 3);
    k.mesh('bottom', [net[0] + 1, net[1] + 1, net[2] - 1, net[3] - 1], -1.2, FINE, [], 0, m.dark);
    line(k, 'bottom', box([204, 34, 348, 172]), -1.6, 1.4);
    line(k, 'bottom', box([211, 41, 341, 165]), -1.6, 1);
    for (const [x, z] of pads) k.box('top', [x - 8, z - 4, x + 8, z + 4], -FLOOR + 3, -FLOOR + 6, k.paint('#3a3b3d', { roughness: 1 }));
    for (const far of [true, false]) {
      const z = (a: number) => (far ? a : W - a);
      const strip = (a: number, b: number, x0: number, x1: number): Rect => [x0, Math.min(z(a), z(b)), x1, Math.max(z(a), z(b))];
      k.box('bottom', strip(0.4, 10, 0, PANEL), -3, 0, m.shell);
      for (const [a, b, c, e] of [[0.4, 15.4, 45.4, 60.4], [322.7, 338, 369, 383.7]] as [number, number, number, number][]) {
        k.loft('bottom', box(strip(2, 32.6, a, e)), box(strip(5, 30, b, c)), 0, 13.6, m.shell);
        k.box('bottom', strip(6.4, 28.6, b + 1, c - 1), 13.6, H - FLOOR, m.rubber);
      }
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      const slotsAt: Rect[] = far ? [] : [[43.6, 11.4, 59, 16.6], [316, 11.4, 332, 16.6], [43.6, 459, 59, 463.4], [316, 459, 332, 463.4]];
      k.plate(f, r(0.6, 7, STEEL, FLOOR - 5), -5.6, -4.2, m.shell, [{ r: r(...OPEN), rad: 2 }, ...slotsAt.map((q): Hole => ({ r: q, rad: 1 }))]);
      const xs = far ? [8.6, 20.8, 131, 241.6, 347, 361.4, 374] : [8.6, 30, 353, 374];
      for (const a of xs) screw(k, f, x(a), 14, -4.2, 2.8);
      for (const a of far ? [8.6, 374] : [8.6, 30, 353, 374]) screw(k, f, x(a), 458.4, -4.2, 2.8);
      for (const [a, b] of far ? ([[374.6, 66.6], [374.6, 406], [9, 46], [12, 67]] as Pt[]) : ([[12, 45.8], [10, 340], [10, 427], [375.6, 62.6], [375.6, 403]] as Pt[])) k.disc(f, x(a), b, 1.7, -4.2, -4.1, m.dark);
      // The long rails above and below the panels belong to the lid and the floor.
      for (const [a, b] of [[0.3, 6.8], [460.4, FLOOR]] as Pt[]) k.plate(f, r(0, a, PANEL + 0.4, b), -5, 0, m.shell, [], 1.6);
      if (!far && o.open) continue;
      if (far) k.plate(f, r(0, 7.4, PANEL - 0.4, 459.8), -1.4, 0, m.shell);
      else glassPanel(k, 'side', [0, 7.4, PANEL - 0.4, 459.8], -4, 0, [28.4, 19, 22, 20.8], 1);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // Past the tray the shroud goes on along the glass, and round the way down for a long radiator.
    k.plate('side', [340, SHROUD, OPEN[2], FLOOR - 3], -8, -6.6, m.shell);
    if (o.rad !== 'front') k.plate('top', [340, 27, OPEN[2], W - 7], -SHROUD - 1.4, -SHROUD, m.shell, [{ r: [341, 44, OPEN[2] - 1, 172], rad: 1 }]);
    // Behind the tray: two plates for small drives, each on a thumbscrew and four hooks.
    const dent = k.paint(k.shade(-0.3));
    for (const a of [20.4, 95.8]) {
      k.plate('tray', [a, 276, a + 70, 366.4], -7, -5.6, m.shell, [{ c: [a + 35, 302], rad: 1.6 }, { c: [a + 35, 350], rad: 1.6 }], 2);
      k.plate('tray', [a + 59, 259.6, a + 70, 277], -7, -5.6, m.shell, [], 2);
      thumb(k, 'tray', a + 64.4, 265, -4);
      for (const [x, y] of HOOKS) if (x > a && x < a + 70) (line(k, 'tray', box([x - 7, y - 4, x + 7, y + 11]), -7.3, 0.8), k.box('tray', [x - 2.6, y - 1, x + 2.6, y + 7], -7.2, -7, dent));
    }
    // The drive cage on the floor: a folded top, and two sleds with clips at their ends.
    const c0 = o.rad === 'front' ? 206 : 219.6;
    const [c1, y0, y1] = [c0 + 116, 395, 464];
    for (const a of [c0, c1 - 1.4]) k.plate('back', [10, y0, 150, y1], -a - 1.4, -a, m.shell, [{ r: [24, y0 + 9, 62, y0 + 24], rad: 1 }, { r: [92, y0 + 9, 130, y0 + 24], rad: 1 }]);
    k.plate('top', [c0, 10, c1, 150], -y0 - 1.4, -y0, m.shell, at([c0 + 14, c1 - 14], [34, 78, 122]).map((c): Hole => ({ c, rad: 2 })));
    for (const y of [y0 + 26, y1 - 7]) {
      k.box('top', [c0 + 5, 12, c1 - 5, 148], -y - 3, -y, m.dark);
      for (const a of [c0 + 2, c1 - 7]) k.box('far', [D - a - 5, y - 13, D - a, y + 3], -12, -8, m.dark);
    }
    // On the back: the raised fields round the fan and the card slots, and the clamp that hides the slots' screws.
    line(k, 'back', box([19.8, 20.6, 186.4, 50.8]), 0, 1.2);
    line(k, 'back', [[90, 62], [181.6, 62], [181.6, 95], [189.6, 95], [189.6, 167], [181.6, 167], [181.6, 202.4], [90, 202.4], [90, 167], [81.4, 167], [81.4, 95], [90, 95]], 0, 1.2);
    line(k, 'back', [[28.4, 221.6], [125, 221.6], [131, 211], [187, 211], [187, 377], [28.4, 377]], 0, 1.4);
    line(k, 'back', box([80.4, 210.4, 125, 218]), 0, 1);
    line(k, 'back', box([33.6, 379.4, 184, 461.6]), 0, 1.2);
    k.plate('back', [136, 218.4, 159.4, 371.4], 0, 5, m.shell, [], 0.8);
    k.box('back', [139.6, 219, 140.2, 371], 5, 5.1, k.paint(k.shade(-0.3)));
    for (const y of [224.2, 365]) (k.plate('back', [168, y - 2.4, 184, y + 2.4], 0, 0.1, m.dark, [], 2.3), thumb(k, 'back', 165, y, 5));
    for (const [z, y] of [[32.6, 13.2], [103, 13.2], [173, 13.2], [20.8, 57.8], [19.8, 213.4], [37.7, 374], [101.4, 374], [172, 374.6], [30.4, 462.6], [187.4, 464.6]] as Pt[]) (k.disc('back', z, y, 2.9, 0, 1, m.metal, 2.4), k.disc('back', z, y, 1.1, 1, 1.1, m.dark));
    for (const [z, y] of [[10.4, 31.2], [193.6, 31.2], [8, 443.8], [192.2, 444.6]] as Pt[]) thumb(k, 'back', z, y, 7);
    // A long handle down each side panel's back edge.
    for (const z of [10.2, 192.2]) (k.plate('back', [z - 4, 186.6, z + 4, 284], 0, 2, m.shell, [], 3.6), k.plate('back', [z - 3.4, 190, z - 0.4, 280.6], 2, 6, m.shell, [], 1.4));
  },
};
