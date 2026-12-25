/**
 * SilverStone's FARA H1M and H1M Pro: a small tower for micro ATX boards, fine mesh over the whole front between two cut-off
 * corners, each with a long air scoop. Read off the line drawings in their manual (both open sides to scale; the roof, the
 * front's steel, the shroud's lid and the floor laid flat from isometric views) and SilverStone's pictures of the front, the
 * back and the side. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { snowflake } from './caseFara514x';
import { pill } from './caseTr100';

type Pt = [number, number];
const [D, W] = [366, 210];
/** Where the steel ends and the plastic front starts, where the corners are cut off, and the floor. */
const [STEEL, CUT, FLOOR] = [330, 340, 381];
/** How wide a cut-off corner is seen from the front, and across its own face. */
const EDGE = 27.3;
const FACE = Math.hypot(EDGE, D - 0.4 - CUT);
const SHROUD = 280;
/** The frame's opening on both sides: from the back, down. */
const OPEN: Rect = [15.8, 15.8, 314.5, 370.6];
const HEX: Pattern = { k: 'hex', p: 8, open: 0.66 };
const FINE: Pattern = { k: 'round', p: 1.6, open: 0.45 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));

export const FARA_H1M_TRAY: TrayDetails = {
  open: [{ r: [32.2, 44.8, 205, 187], rad: 7 }],
  cuts: [
    ...[45, 155.4].map((x): Hole => ({ r: [x, 16.6, x + 44.8, 31.2], rad: 5 })),
    { r: [273, 60.4, 295.6, 125.6], rad: 10 },
    { r: [273, 176, 295.6, 241], rad: 10 },
    { pts: [[299.4, 17], [313.6, 17], [313.6, 25], [308.6, 28.6], [303, 28.6], [299.4, 25]] },
  ],
  tiesU: [[122.4, 24.8, 15], [232.8, 24.8, 15], [47.5, 263.6, 15], [192, 263.6, 15]],
  tiesV: [[24, 50, 15], [24, 211.6, 15], [284.3, 41.4, 15], [284.3, 150.6, 15], [284.3, 259.6, 15]],
  taps: at([259.4], [46.8, 123.6, 188, 264.7]),
  screws: [[50, 275], [165.3, 275], [280.4, 275]],
  wells: [[220.2, 205.9], [220.2, 253.2], [240.9, 195]],
  press: [[32, 200.6, 205.6, 233.3], [232, 43.8, 249.8, 264.6], [270.6, 58.4, 298, 127.6], [270.6, 174.2, 298, 243]],
  etch: [
    ['AUI', 45.4, 37.2, 3.2], ['AUI', 177.8, 37.2, 3.2], ['AU', 233, 37.2, 3.2], ['SSD', 259.4, 54, 3.4], ['SSD', 259.4, 196, 3.4], ['AUI', 22.4, 195.2, 3.2], ['AU', 229, 189, 3.2],
    ['U   MICRO ATX', 101.6, 245.6, 3.6], ['I             ITX', 101.6, 255.8, 3.6], ['U', 175.4, 240.8, 3], ['U', 175.4, 261.4, 3], ['U', 20, 240.8, 3],
  ],
};

export const FARA_H1M: CaseStyle = {
  front1: STEEL,
  trayEnd: OPEN[2],
  back: {
    slots: 4,
    slotW: 104,
    covers: { k: 'round', p: 5.6, open: 0.42 },
    vent: HEX,
    ventPts: [[94, 36], [186, 36], [186, 63], [193, 63], [193, 139.6], [186, 139.6], [186, 166], [94, 166], [94, 140], [86, 140], [86, 64], [94, 64]],
    ventScrews: [[86.4, 46], [192.4, 46], [86.4, 151], [192.4, 151]],
    cuts: ([[36, 60.6], [141.4, 167]] as Pt[]).flatMap(([a, b]) => [[84, 88.8], [190, 194.8]].map(([u0, u1]): Hole => pill([u0!, a, u1!, b]))),
  },
  tray: {},
  shroud: {
    top: [
      { r: [21, 32, 261, 178], p: { k: 'hex', p: 6.9, open: 0.6 } },
      { r: [268.6, 40, 300, 175], rad: 4 },
    ],
    side: [],
  },
  front(k) {
    const { m } = k;
    const e = STEEL - D;
    // The steel's front: slots for both sizes of fan round one opening, a cable's way above it, and holes for the front's pins.
    const hole = [[57, 67.4], [148.4, 67.4], [148.4, 91], [166, 112], [166, 171], [148.4, 191], [148.4, 209], [166, 234], [166, 295], [148.4, 313], [148.4, 342.6], [57, 342.6], [57, 313], [39.4, 294], [39.4, 235], [57, 209], [57, 191], [39.4, 172], [39.4, 112], [57, 91]] as Pt[];
    const slots = ([[67, 97], [192, 217], [312, 342.4]] as Pt[]).flatMap(([a, b]) => [39.8, 49.8, 155.4, 165.4].map((u) => pill([u - 2.7, a, u + 2.7, b])));
    k.plate('front', [4, 11, W - 4, FLOOR - 10], e - 1.4, e, m.shell, [
      { pts: hole },
      { r: [40.4, 20, 166.4, 50], rad: 5 },
      ...slots.filter((_, i) => i % 4 === 0 || i % 4 === 3),
      ...at([14, W - 14], [25, 45, 180, 200, 330, 350]).map((c): Hole => ({ c, rad: 5.4 })),
      ...([[105, 140], [230, 266]] as Pt[]).map(([a, b]) => pill([186, a, 197.6, b])),
    ], 1);
    line(k, 'front', box([32.6, 58, 174, 354]), e, 1.2);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The plastic behind the mesh: a honeycomb of large holes, solid behind the badge.
    const [u0, v0] = [W / 2, 264.8];
    const net: Rect = [EDGE, 8, W - EDGE, 373];
    const lim: Rect = [net[0] + 6, 30, net[2] - 6, 356];
    const cells: Hole[] = [];
    for (let j = -7; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const [u, v] = [u0 + (i + (j % 2 ? 0.5 : 0)) * 42, v0 + j * 36.4];
      const pts = Array.from({ length: 6 }, (_, n): Pt => [u + 21.7 * Math.sin((n * Math.PI) / 3), v - 21.7 * Math.cos((n * Math.PI) / 3)]).map(([a, b]): Pt => [Math.max(lim[0], Math.min(lim[2], a)), Math.max(lim[1], Math.min(lim[3], b))]);
      const [w, h] = [0, 1].map((q) => Math.max(...pts.map((p) => p[q]!)) - Math.min(...pts.map((p) => p[q]!))) as Pt;
      if ((i || j) && w > 9 && h > 12) cells.push({ pts: pts.filter((p, n) => { const q = pts[(n + 5) % 6]!; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5; }) });
    }
    k.plate('front', net, -5, -3, m.dark, cells);
    k.mesh('front', net, -0.9, { k: 'round', p: 2.9, open: 0.5 }, [], 0, m.shell);
    k.plate('front', [net[0] - 0.2, net[1] - 2.6, net[2] + 0.2, net[3] + 2.6], -1.6, -0.4, m.trim, [{ r: [net[0] + 0.8, net[1], net[2] - 0.8, net[3]] }]);
    const six = Array.from({ length: 6 }, (_, n): Pt => [u0 + 15.4 * Math.sin((n * Math.PI) / 3), v0 - 15.4 * Math.cos((n * Math.PI) / 3)]);
    k.plate('front', six, -0.8, -0.1, k.paint('#0b0c0e', { roughness: 0.3 }));
    snowflake(k, 'front', u0, v0, 28, -0.1, '#c9ced6');
    // The two cut-off corners, each with a scoop that lets air in behind a long raised grip.
    for (const far of [false, true]) {
      const f = far ? k.corner([D - 0.4, W - EDGE], [CUT, W]) : k.corner([CUT, 0], [D - 0.4, EDGE]);
      // w mm in from the case's side, on the slanted face.
      const p = (list: Pt[]): Pt[] => list.map(([w, y]): Pt => [far ? FACE - (w / EDGE) * FACE : (w / EDGE) * FACE, y]);
      const both = (list: Pt[]): Pt[] => [...list, ...[...list].reverse().map(([w, y]): Pt => [w, FLOOR - y])];
      const scoop = both([[0.7, 27], [15.6, 45.6], [18.6, 51], [20.2, 58]]);
      k.plate(f, p([[0, 0.6], [EDGE, 5], [EDGE, FLOOR - 5], [0, FLOOR]]), -1.4, 0, m.shell, [{ pts: p(scoop) }]);
      k.plate(f, p(both([[0.3, 61], [10.4, 74], [12.4, 78], [13, 83]])), -1.6, -0.2, m.shell);
      // Down in the scoop: its floor at both ends, the grip's inner wall, two ribs, a clip, and the fine net.
      k.plate(f, p([[-5, 24], [14, 24], [14, FLOOR - 24], [-5, FLOOR - 24]]), -9, -8, m.shell);
      k.mesh(f, p([[13.6, 40], [23, 40], [23, FLOOR - 40], [13.6, FLOOR - 40]]), -8.4, FINE, [], 0, m.dark);
      const wall = p([[12.6, 0], [13.4, 0]]).map(([u]) => u).sort((a, b) => a - b);
      k.box(f, [wall[0]!, 82, wall[1]!, FLOOR - 82], -8, -1.6, m.shell);
      for (const up of [true, false]) k.plate(f, p(([[13, 84], [20.6, 95], [20.6, 104], [13, 93]] as Pt[]).map(([w, y]): Pt => [w, up ? y : FLOOR - y])), -7.6, -5, m.shell);
      const clip = p([[14.6, 0], [20.8, 0]]).map(([u]) => u).sort((a, b) => a - b);
      k.box(f, [clip[0]!, 172, clip[1]!, 208.6], -7, -2.4, m.shell);
      // The strip between the steel and the corner, with the scoop's edge cut into it.
      const s = far ? 'far' : 'side';
      const x = (a: number) => (far ? D - a : a);
      const r = (a: number, c: number): Pt => (far ? [D - c, D - a] : [a, c]);
      const [a0, a1] = r(STEEL + 0.3, CUT);
      k.plate(s, [a0, 0.4, a1, FLOOR], -1.4, 0, m.shell);
      for (const up of [true, false]) line(k, s, ([[CUT, 27], [336, 20.6], [336, 54], [CUT, 60.6]] as Pt[]).map(([a, y]): Pt => [x(a), up ? y : FLOOR - y]), 0, 0.7, false);
    }
    // Its top and underside slope to the mesh.
    const [d0, z0, z1] = [D - 0.5, EDGE, W - EDGE];
    const [top, low] = [5, FLOOR - 5];
    k.quad([[CUT, 0.5, 0], [d0, top, z0], [d0, top, z1], [CUT, 0.5, W]], m.shell);
    k.quad([[CUT, FLOOR - 0.2, W], [d0, low, z1], [d0, low, z0], [CUT, FLOOR - 0.2, 0]], m.shell);
    k.plate('top', [STEEL + 0.3, 0.4, CUT + 0.2, W - 0.4], -1.4, -0.3, m.shell);
    k.plate('bottom', [STEEL + 0.3, 0.4, CUT + 0.2, W - 0.4], -1.4, -0.3, m.shell);
  },
  top(k) {
    const { m } = k;
    const lid: Rect = [21.6, 24.2, 273.4, 185.6];
    k.plate('top', [0, 0.4, STEEL, W - 0.4], -1.4, 0, m.shell, [{ r: lid, rad: 4 }], 0.6);
    // The filter laid in the opening, and the steel's holes under it.
    k.plate('top', [lid[0] + 0.3, lid[1] + 0.3, lid[2] - 0.3, lid[3] - 0.3], -1.2, -0.4, m.dark, [{ r: [lid[0] + 2, lid[1] + 2, lid[2] - 2, lid[3] - 2], rad: 3 }], 3.6);
    k.mesh('top', [lid[0] + 1.8, lid[1] + 1.8, lid[2] - 1.8, lid[3] - 1.8], -0.8, FINE, [], 0, m.dark);
    const field: Rect = [26, 32, 272, 182.6];
    k.plate('top', [1, 1.4, STEEL - 2, W - 1.4], -4, -2.8, m.shell, [{ r: field }]);
    k.mesh('top', field, -3.4, { k: 'hex', p: 7.2, open: 0.62 }, [], 0, m.shell);
    // The buttons and ports, in one row across the front end.
    const x = 307;
    ports(k, 'top', 'v', x, [['jack', 43.6], ['jack', 55.6], ['usb', 70], ['usb', 87], ['usb', 103.8]], 0, true);
    k.ring('top', x, 153, 2.6, 0.5, 0.2, m.dark);
    k.disc('top', x, 153, 2.3, 0, 0.6, m.dark);
    for (const s of [-4.2, 4.2]) k.disc('top', x + s, 162, 0.9, 0, 0.2, m.dark);
    k.ring('top', x, 177.6, 10, 0.8, 0.3, m.dark);
    k.disc('top', x, 177.6, 9.2, 0, 0.9, m.trim);
    const ink = '#aab0b8';
    for (const [s, z] of [['USB3.0', 103.8], ['USB', 87], ['USB', 70]] as [string, number][]) k.text('top', s, x + 10.4, z, 2, 0.05, { color: ink, turn: -Math.PI / 2 });
  },
  bottom(k) {
    const { m } = k;
    // Pressed in a little: the filter's opening, and two rails with keyholes for the drive cage's two places.
    const net: Rect = [16.4, 40, 166.4, 169.4];
    const rails = [195.6, 291.2];
    const keys = rails.flatMap((x): Hole[] => [68, 98, 144.4].map((z): Hole => ({ c: [x, z], rad: 3.6 })));
    k.plate('bottom', [0.5, 0.5, STEEL, W - 0.5], -1.4, 0, m.shell, [{ r: [24, 48, 158, 162], rad: 3 }, ...keys, ...rails.flatMap((x) => [75, 119].map((z): Hole => ({ pts: [[x - 4, z + 1], [x - 2, z - 1], [x + 2, z - 1], [x + 4, z + 1], [x + 4, z + 6], [x + 2, z + 8.6], [x + 2, z + 14], [x - 2, z + 14], [x - 2, z + 8.6], [x - 4, z + 6]] })))], 0.6);
    k.mesh('bottom', [24, 48, 158, 162], -0.8, HEX, [], 3, m.shell);
    line(k, 'bottom', box([14, 32, 318, 178]), 0, 1);
    for (const a of [182, 277.6]) line(k, 'bottom', box([a, 40.4, a + 25.8, 171.4]), 0, 1.2);
    for (const x of rails) for (const z of [53, 157.6]) screw(k, 'bottom', x, z, 0, 3.2);
    k.plate('bottom', net, 0, 0.8, m.dark, [{ r: [net[0] + 4, net[1] + 4, net[2] - 4, net[3] - 4], rad: 5 }], 8);
    k.mesh('bottom', [net[0] + 4, net[1] + 4, net[2] - 4, net[3] - 4], 0.4, FINE, [], 5, m.dark);
    for (const r of [[41, 38, 54, 43], [127, 38, 140, 43], [41, 164.6, 54, 169.6], [127, 164.6, 140, 169.6], [16, 59, 19.4, 72.6], [16, 135, 19.4, 148.6], [162, 59, 168, 72.6], [162, 135, 168, 148.6]] as Rect[]) k.plate('bottom', r, 0.8, 1.6, m.shell);
    k.text('bottom', 'MADE IN CHINA', 164.6, 191.6, 5, 0.1, { color: k.shade(-0.4), weight: 700, spacing: 1 });
    for (const [x, z] of [[79.4, 189.8], [262, 189.8], [4.4, 104.6]] as Pt[]) screw(k, 'bottom', x, z, 0, 2);
    // Four round feet in brushed silver, rubber underneath.
    for (const [x, z] of at([33.8, 296], [20.4, W - 20.4])) {
      k.disc('bottom', x, z, 19.4, 0, 9.6, k.paint('#b9bdc3', { metalness: 0.7, roughness: 0.35 }), 19);
      k.disc('bottom', x, z, 16.6, 9.6, 11, m.rubber, 15.6);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const u = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      k.plate(f, u(1, 1.4, STEEL - 1, FLOOR - 0.4), -5.4, -4, m.shell, [{ r: u(...OPEN), rad: 2 }], 1);
      for (const [a, b] of [[12.6, 8.6], [295.6, 8.6], [318, 8.6], [8.8, 369.4], [317.8, 373], ...(far ? [[70, 8.6], [250.2, 8.6]] : [])] as Pt[]) screw(k, f, x(a), b, -4, 3.4);
      for (const [a, b] of at([10.8, 319.6], [36.6, 344.8])) k.disc(f, x(a), b, 1.8, -4, -3.9, m.dark);
      if (far) for (const y of [46.8, 123.6, 188, 264.7]) screw(k, f, x(321.6), y, -4, 2.6);
      if (!far && o.open) continue;
      if (far) k.plate(f, u(0.5, 1.6, STEEL - 0.3, FLOOR), -1.2, 0, m.shell, [], 1);
      else glassPanel(k, 'side', [0.5, 1.4, STEEL - 0.3, FLOOR], -4, 0, [23, 25, 17, 22], 1);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    // The shroud goes on along the glass past the front fans, up to the frame; its lid stands in a pressed rim.
    k.plate('side', [300, SHROUD, OPEN[2] + 4, FLOOR - 3], -7, -5.6, m.shell);
    if (o.rad !== 'front') k.plate('top', [300, 182, OPEN[2] + 4, W - 6], -SHROUD - 1.4, -SHROUD, m.shell);
    line(k, 'top', box([18, 27, 263.4, 183]), -SHROUD, 1.2);
    for (const [x, z] of at([27.6, 133, 148.4, 253.4], [175])) k.disc('top', x, z, 1.8, -SHROUD, -SHROUD + 0.1, m.dark);
    // The drive cage in front of the power supply: a drive in a tray, one more on its lid.
    const [c0, y0, c1, y1] = [189.6, 332, 294, 379];
    for (const a of [c0, c1 - 1.4]) k.plate('back', [8, y0, 150, y1], -a - 1.4, -a, m.shell, [{ r: [24, y0 + 8, 60, y0 + 14], rad: 2 }, { r: [96, y0 + 8, 132, y0 + 14], rad: 2 }, { r: [24, y1 - 16, 60, y1 - 10], rad: 2 }, { r: [96, y1 - 16, 132, y1 - 10], rad: 2 }]);
    k.plate('top', [c0, 8, c1, 150], -y0 - 1.4, -y0, m.shell, at([c0 + 16, c1 - 16], [32, 74, 116]).map((c): Hole => ({ c, rad: 2 })));
    k.box('top', [c0 + 4, 10, c1 - 4, 146], -y1 + 5, -y1 + 9, m.dark);
    // On the back: the pressed ridge round the board's and the slots' openings, the fan's raised field, and the plate that covers the slots' screws.
    line(k, 'back', [[23, 22.6], [79.4, 22.6], [79.4, 177.2], [188.8, 177.2], [188.8, 181.6], [134.6, 181.6], [134.6, 192.6], [26.4, 192.6], [26.4, 280], [189, 280], [189, 290], [23, 290]], 0, 1.4);
    line(k, 'back', [[91, 34], [188.8, 34], [188.8, 63.4], [196, 63.4], [196, 139.4], [188.8, 139.4], [188.8, 169], [91, 169], [91, 140.4], [83.2, 140.4], [83.2, 63.6], [91, 63.6]], 0, 1.4);
    for (const y of [213, 233.2, 253.2]) k.box('back', [27, y - 1.4, 137, y + 1.4], 0, 0.8, m.shell);
    k.plate('back', [140, 185.6, 166.4, 276], 0.8, 2.4, m.shell, [], 1);
    k.plate('back', [173, 228.6, 193, 232.8], 0, 0.2, m.dark, [], 2);
    thumb(k, 'back', 171.6, 230.8, 4);
    for (const [u, y] of [[105, 6.4], [17, 41], [17.4, 232], [51.6, 285], [155, 284.6], [191, 366]] as Pt[]) screw(k, 'back', u, y, 0.2, 3);
    for (const u of [9.2, W - 8.8]) for (const y of [27.2, 356]) thumb(k, 'back', u, y, 5);
    k.plate('back', [0.8, 154.6, 12.4, 228], 0, 3.4, m.shell, [], 5);
    k.plate('back', [3.6, 158, 9.6, 224.4], 3.4, 7, m.shell, [], 3);
    k.plate('back', [W - 12.6, 157, W - 7.6, 227], 0, 5, m.shell, [], 2.4);
  },
};
