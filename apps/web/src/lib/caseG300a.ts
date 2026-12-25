/**
 * Phanteks' Eclipse G300A: a short mid tower with a mesh front between two slanted edges, the power button in its brow, and
 * a steel panel under the glass. Read off a reviewer's straight-on photographs of every side and the inside; sources and
 * guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
const [D, W, H, FLOOR] = [400, 200, 465, 441];
/** Where the side panels end and the front starts. */
const SEAM = 362.5;
/** The tray ends in a step up to a covered channel for cables, up to the front's steel. */
const STEP = 280;
const RISE = 20;

const HEX: Pattern = { k: 'hex', p: 7.8, open: 0.68 };
const MESH: Pattern = { k: 'round', p: 3.1, open: 0.4 };
const FINE: Pattern = { k: 'round', p: 2, open: 0.42 };

export const G300A_TRAY: TrayDetails = {
  open: [{ r: [38.1, 54.9, 218.2, 187.5], rad: 5 }],
  cuts: [
    { r: [33.7, 29.9, 59.5, 35.8], rad: 2 },
    { r: [178.7, 31.8, 207.1, 42.8], rad: 2 },
    { r: [135.2, 298.1, 162.8, 309.1], rad: 2 },
    { r: [26.3, 299.2, 34.4, 309.1], rad: 2 },
  ],
  tiesV: [[128.9, 34.3, 14], [228.1, 39.1, 14], [23.3, 50.8, 14], [21.9, 211.3, 14], [21.9, 278.3, 14], [30.4, 323.0, 14], [148.8, 323.0, 14]],
  taps: [[42.5, 241.7], [81.6, 241.7], [117.4, 241.7], [156.9, 241.7], [43.3, 282.3], [81.6, 282.3], [117.4, 282.3], [157.7, 282.3], [256.9, 245.3], [17.1, 244.2], [169.5, 244.2], [169.5, 263.6]],
  holes: [[15.2, 120.1, 2.4]],
};

/** A small rivet. */
const rivet = (k: CaseKit, f: 'back' | 'side' | 'tray', u: number, v: number) => k.disc(f, u, v, 2.4, 0, 0.9, k.m.metal, 1.5);

export const G300A: CaseStyle = {
  front1: SEAM,
  trayEnd: STEP,
  inner: 'shell',
  back: {
    slots: 7,
    slotW: 105,
    covers: { k: 'brick', p: 11, q: 11.6, open: 0.55 },
    vent: HEX,
    ventPts: [[86, 48], [177, 48], [177, 71.5], [182, 71.5], [182, 147], [177, 147], [177, 168], [86, 168], [86, 147], [80, 147], [80, 71.5], [86, 71.5]],
    ventScrews: [],
    screws: [],
    cuts: [pill([75.5, 46, 80.5, 69]), pill([179.5, 46, 184.5, 69]), pill([75.5, 152, 80.5, 175]), pill([179.5, 152, 184.5, 175])],
  },
  tray: { bottom: 341 },
  shroud: { edge: 4, top: [{ r: [58.5, 18.5, 85.5, 23], rad: 1.5 }, { r: [163, 18.5, 228, 24], rad: 1.5 }], side: [] },
  front(k, _L, o) {
    const { m } = k;
    // The mesh, flat between its folded edges and cut out round the button.
    const [a, b] = [12.6, W - 12.6];
    const [t, e] = [3, 440.5];
    const cut: Pt[] = [[73, t], [80.5, 11.5], [119.5, 11.5], [127, t]];
    k.mesh('front', [[a, t], ...cut, [b, t], [b, e], [a, e]], -0.8, MESH, [], 0, m.shell);
    // The frame: its sides run back to the seam, each with a slanted edge.
    for (const f of ['side', 'far'] as const) {
      const at = (x: number) => (f === 'side' ? x : D - x);
      k.box(f, [Math.min(at(SEAM + 0.4), at(386)), 7, Math.max(at(SEAM + 0.4), at(386)), e], -2.4, 0, m.shell);
    }
    for (const [u0, u1, d0, d1] of [[0, a, D - 386, 0.4], [b, W, 0.4, D - 386]] as const)
      k.quad([[D - d0, 1.8, W - u0], [D - d1, 1.8, W - u1], [D - d1, e, W - u1], [D - d0, e, W - u0]], m.shell);
    // The brow: the lid's own slanted corners, and the button with a clear strip over it that lights up.
    k.plate('front', [[a, 0.4], [b, 0.4], [b, t], [a, t]], -4, -0.4, m.shell);
    k.loft('front', cut, cut, -4, -0.6, k.paint(k.shade(o.white ? -0.2 : 0.05), { roughness: 0.32, metalness: 0.7 }));
    k.plate('front', [73, 1.2, 127, 3.2], -0.4, 0.2, o.light());
    // The bumper it stands on, cut away in the middle.
    const foot: Pt[] = [[a, 441], [b, 441], [b, 460], [b - 3, H - 2], [b - 31, H - 2], [b - 45, 449], [57.6, 449], [43.6, H - 2], [a + 3, H - 2], [a, 460]];
    k.plate('front', foot, -34, -1.4, m.trim);
    for (const [u0, u1] of [[a - 9, a], [b, b + 9]] as Pt[]) k.plate('front', [[u0, 441], [u1, 441], [u1, H - 2], [u0, H - 4]], -34, -12, m.trim);
    for (const [u0, u1] of [[a + 5, 41], [159, b - 5]] as Pt[]) k.box('front', [u0, H - 2, u1, H], -30, -8, m.rubber);
    // The steel behind: the fans' bracket with its long slots, the clips the panel snaps on, four holes for cables.
    const c = W / 2;
    const d = 361.4 - D;
    const holes: Hole[] = [
      { r: [c - 50, 30, c + 50, 52], rad: 3 },
      ...[118, 240, 362].map((v): Hole => ({ c: [c, v], rad: 58 })),
      ...[66, 172, 189, 294, 311, 417].flatMap((v) => [c - 54, c + 54].map((u) => pill([u - 2.3, v - 7, u + 2.3, v + 7]))),
      ...[[72, 99], [174, 204], [285, 315], [400, 422]].map(([p, q]): Hole => pill([172, p!, 182, q!])),
    ];
    k.plate('front', [2, 12, W - 2, 438], d - 1.4, d, m.inner, holes);
    for (const u of [9, W - 9]) for (const v of [32, 220, 378]) k.box('front', [u - 4, v - 9, u + 4, v + 9], d, d + 4, m.dark);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
  },
  top(k) {
    const { m } = k;
    // The lid runs out over the front, its corners cut off.
    const lid: Pt[] = [[-1.6, 0], [386, 0], [D - 0.4, 12.6], [D - 0.4, W - 12.6], [386, W], [-1.6, W]];
    const r: Rect = [32, 74, 290, 187];
    const over: Pt[] = [[24, 50.5], [57, 50.5], [63, 58], [288, 58], [292, 62], [292, 192], [24, 192]];
    k.plate('top', lid, -2, 0, m.shell, [{ pts: over }]);
    // A shallow tray for the filter: hexagons, and six pressed slots for the fans' screws.
    const slots = [[33, 54], [139, 179], [260, 288]].flatMap(([p, q]) => [81.5, 183].map((z): Rect => [p!, z - 5, q!, z + 5]));
    k.plate('top', over, -3.2, -2, m.shell, [{ r }]);
    k.mesh('top', r, -2.8, { k: 'hex', p: 6.6, open: 0.62 }, slots.map((s): Hole => ({ r: s, rad: 5 })), 0, m.shell);
    for (const s of slots) k.plate('top', s, -3.8, -2.4, m.shell, [pill([s[0] + 4, s[1] + 2.6, s[2] - 4, s[3] - 2.6])], 5);
    // The magnetic filter that lies in it.
    k.plate('top', [27, 60, 290.6, 190.6], -1.4, -0.7, m.dark, [{ r: [29.4, 62.4, 288.2, 188.2], rad: 1.5 }], 3);
    k.mesh('top', [29.4, 62.4, 288.2, 188.2], -1, FINE, [], 1.5, m.dark);
    // Along the far side: sound, USB-C, USB, and the button for the lights.
    const z = 16;
    ports(k, 'top', 'u', z, [['jack', 293], ['c', 311], ['usb', 333]], 0.05);
    k.disc('top', 352, z, 4.6, 0, 0.3, m.dark);
    k.disc('top', 352, z, 3.9, 0.3, 0.9, m.trim);
  },
  bottom(k) {
    const { m } = k;
    const d = FLOOR - k.floor;
    const z = (n: number) => W - n;
    const round: Pattern = { k: 'round', p: 10.6, open: 0.62 };
    const vent: Pt[] = [[16, z(130)], [52, z(130)], [52, z(168)], [157, z(168)], [157, z(30)], [52, z(30)], [52, z(65)], [16, z(65)]];
    const pads = [[35, 144.5], [128, 145.5], [36, 54], [128, 54]] as Pt[];
    const cage = [[227, 139.6], [322.5, 138.6], [227, 93.5], [322.5, 93.5]] as Pt[];
    k.plate('bottom', [1, 1, SEAM, W - 1], d - 1.6, d, m.shell, [
      { pts: vent },
      ...cage.map((c): Hole => ({ c, rad: 1.8 })),
      { r: [312, 106, 326, 125], rad: 2 },
      ...([[94, 196, 2.6], [210, 173, 1.8], [210, 64, 1.8], [301.6, 72.4, 2.6], [347, 64, 1.5]] as const).map(([x, y, r]): Hole => ({ c: [x, y], rad: r })),
    ]);
    k.mesh('bottom', vent, d - 0.8, round, pads.filter(([x]) => x > 60).map((c): Hole => ({ c, rad: 13 })), 0, m.shell);
    for (const [x, y] of pads) (k.disc('bottom', x, y, 13.4, d - 1.4, d - 0.4, m.shell, 12), k.ring('bottom', x, y, 7, 0.8, d - 0.3, m.inner));
    for (const [x, y] of cage) (k.ring('bottom', x, y, 11.4, 0.8, d, m.inner), k.ring('bottom', x, y, 5, 1.6, d + 0.1, m.dark));
    line(k, 'bottom', [[166, 144.6], [187, 144.6], [190.4, 141], [190.4, 76]], d, 3.4, false);
    // The filter slides out at the back by its handle: six cells of fine mesh, held by clips at its edges.
    const f: Rect = [18, 30.5, 170, 166];
    const cell = [[22, 55], [59, 128], [133, 164]].flatMap(([p, q]) => [[36, 95], [100, 160]].map(([s, t]): Rect => [p!, s!, q!, t!]));
    k.plate('bottom', f, d + 1.4, d + 3.6, m.dark, cell.map((r) => ({ r, rad: 1 })), 4);
    for (const r of cell) k.mesh('bottom', r, d + 2.4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
    k.plate('bottom', [[-3, 66], [3, 60], [18, 60], [18, 134], [3, 134], [-3, 128]], d + 1.4, d + 3.6, m.dark, [{ r: [2, 66, 14, 128], rad: 4 }]);
    for (const [p, q] of [[22, 50], [126, 154]] as Pt[]) for (const y of [29, 167.5]) k.box('bottom', [p, y - 2.6, q, y + 2.6], d, d + 4.4, m.shell);
    k.box('bottom', [167, 74, 175, 123], d, d + 4.4, m.shell);
    // Four feet, their inner ends cut back at a slant.
    for (const far of [true, false]) {
      const s = (n: number) => (far ? n : W - n);
      for (const [x0, x1, lx0, lx1] of [[1, 82, 1, 62], [272, 365, 291, 365]] as const) {
        const out = (p: number, q: number, w: number): Pt[] => [[p, s(1.5)], [q, s(1.5)], [q, s(w)], [p, s(w)]];
        k.loft('bottom', out(x0, x1, 27), out(lx0, lx1, 25), d, d + 22, m.trim);
      }
      for (const [p, q] of [[14, 48], [308, 342]] as Pt[]) k.box('bottom', [p, Math.min(s(7), s(20)), q, Math.max(s(7), s(20))], d + 22, H - k.floor, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const split = 352;
    if (!o.open) glassPanel(k, 'side', [0.6, 9.4, SEAM - 0.4, split], -4, 0, [16, 16, 40, 20], 1);
    // The lid's folded edge, and the steel panel in front of the power supply.
    for (const f of ['side', 'far'] as const) {
      const [a, b] = f === 'side' ? [-1.6, SEAM] : [D - SEAM, D + 1.6];
      k.box(f, [a, 0.4, b, 8.4], -2, 0, m.shell);
    }
    k.box('side', [0.4, split + 0.8, SEAM - 0.4, FLOOR], -1.8, 0, m.shell);
    k.text('side', 'PHANTEKS', 320, 364.5, 5.4, 0.05, { weight: 700, spacing: 0.1, color: k.shade(o.white ? -0.12 : 0.1) });
    k.box('far', [D - SEAM + 0.4, 9.4, D - 0.4, FLOOR], -1.8, 0, m.shell);
    // The frame behind the glass: narrower at the bottom of its front post.
    const e = -5.4;
    k.plate('side', [2, 9, SEAM - 1, FLOOR - 2], e - 1.2, e, m.inner, [{ pts: [[15, 27], [345, 27], [345, 181], [350, 187], [350, 330], [345, 337], [345, 346], [15, 346]] }]);
    for (const x of [8.6, 353]) {
      k.plate('side', [x - 6, 11, x + 6, 27], e, e + 0.5, m.inner, [], 2.5);
      screw(k, 'side', x, 21, e + 0.5);
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const zt = k.trayZ;
    for (const p of [[[251.4, 40.6], [251.7, 38.3], [252.7, 36.7], [254.3, 35.8], [256.6, 35.4], [267.6, 35.4], [269.9, 35.8], [271.5, 36.7], [272.5, 38.3], [272.8, 40.6], [272.8, 285.6], [272.5, 287.9], [271.5, 289.5], [269.9, 290.4], [267.6, 290.8], [37.0, 290.8], [34.7, 290.4], [33.1, 289.5], [32.2, 287.9], [31.8, 285.6], [31.8, 213.8], [32.2, 211.6], [33.1, 210.0], [34.7, 209.0], [37.0, 208.7], [245.5, 208.7], [247.7, 208.4], [249.4, 207.4], [250.3, 205.8], [250.6, 203.6], [250.6, 190.8], [250.3, 188.5], [249.4, 186.9], [247.7, 185.9], [245.5, 185.6], [237.4, 185.6], [235.1, 185.3], [233.5, 184.3], [232.5, 182.7], [232.2, 180.5], [232.2, 60.7], [232.5, 58.5], [233.5, 56.9], [235.1, 55.9], [237.4, 55.6], [246.2, 55.6], [248.5, 55.3], [250.1, 54.3], [251.1, 52.7], [251.4, 50.5]], [[31.8, 54.1], [32.2, 51.6], [33.3, 49.7], [35.2, 48.6], [37.7, 48.3], [217.8, 48.3], [220.4, 48.6], [222.2, 49.7], [223.3, 51.6], [223.7, 54.1], [223.7, 187.8], [223.3, 190.4], [222.2, 192.2], [220.4, 193.3], [217.8, 193.7], [37.7, 193.7], [35.2, 193.3], [33.3, 192.2], [32.2, 190.4], [31.8, 187.8]], [[162.8, 243.8], [163.0, 241.7], [163.6, 240.0], [164.6, 238.6], [165.9, 237.7], [167.7, 237.1], [169.8, 236.9], [169.9, 236.9], [172.0, 237.1], [173.7, 237.7], [175.1, 238.6], [176.1, 240.0], [176.7, 241.7], [176.8, 243.8], [176.8, 263.7], [176.7, 265.8], [176.1, 267.5], [175.1, 268.9], [173.7, 269.8], [172.0, 270.4], [169.9, 270.6], [169.8, 270.6], [167.7, 270.4], [165.9, 269.8], [164.6, 268.9], [163.6, 267.5], [163.0, 265.8], [162.8, 263.7]]] as Pt[][]) line(k, 'tray', p, 0, 1);
    // The cover's top is folded down along its front, clear of a radiator there; only a strip by the glass runs on.
    for (const n of [0, 1.2]) k.quad([[292, 343 + n, W - 30], [320, 357 + n, W - 30], [320, 357 + n, zt + RISE], [292, 343 + n, zt]], m.inner, n > 0);
    k.plate('top', [291, W - 30, 365, W - 5], -344.5, -343, m.inner);
    for (const x of [300, 330, 350]) (k.disc('top', x, W - 14, 2.6, -343, -342.2, m.dark, 2.3), k.disc('top', x, W - 14, 1, -342.2, -342.1, m.metal));
    // The channel for cables beside the tray: its face, and the folded step with four openings towards the board.
    const X = (n: number) => 284.6 + n;
    k.plate('tray', [STEP + 0.6, 24, 361, 341], RISE - 1.2, RISE, m.inner, [
      { r: [X(5), 32, X(49), 44.6], rad: 3 },
      { r: [X(57), 306.6, X(70), 338], rad: 2 },
      ...[218, 253.6].map((v): Hole => pill([X(9), v - 2, X(25), v + 2])),
      ...[[X(33), 65], [X(10.6), 180.8], [X(10), 295.4]].map(([x, v]): Hole => ({ r: [x! - 3.4, v! - 9, x! + 3.4, v! + 9], rad: 1 })),
    ]);
    for (const [x, v] of [[X(33), 65], [X(10.6), 180.8], [X(10), 295.4]] as Pt[]) k.box('tray', [x - 1.3, v - 9, x + 1.3, v + 9], RISE - 0.4, RISE + 2.2, m.inner);
    for (const v of [181, 294.6]) (k.disc('tray', X(60.6), v, 5, RISE, RISE + 1.6, m.inner, 4), k.disc('tray', X(60.6), v, 1.6, RISE + 1.6, RISE + 1.7, m.dark));
    const gaps = [[43, 87], [109, 185.6], [207.6, 235], [249, 323]] as Pt[];
    let from = 24;
    for (const [p, q] of [...gaps, [341, 341] as Pt]) {
      if (p > from) k.box('tray', [STEP - 0.6, from, STEP + 0.6, p], -1, RISE, m.inner);
      from = q;
    }
    k.box('tray', [359.8, 24, 361, 341], -zt + 4, RISE, m.inner);
    k.box('tray', [STEP - 0.6, 24, 361, 25.2], -zt + 4, RISE, m.inner);
    // Behind the tray's opening: the plate for a 2.5 inch drive hangs beside it; in the floor, the drive cage's rubber feet.
    for (const [x, z] of [[227, 139.6], [322.5, 138.6], [227, 93.5], [322.5, 93.5]] as Pt[]) k.disc('top', x, z, 7, -FLOOR + 2, -FLOOR + 9, m.rubber, 4);
    // Round the back: the lid's and panels' screws, rivets, the lines pressed round the slots and the opening for the ports.
    for (const [z, v] of [[22, 11], [102, 11], [182, 11]] as Pt[]) (k.disc('back', z, v, 3, 0, 1.4, m.metal, 2.4), k.disc('back', z, v, 1, 1.4, 1.5, m.dark));
    for (const [z, v] of [[7.6, 39], [191, 38], [190, 327], [6.4, 414]] as Pt[]) thumb(k, 'back', z, v, 9);
    for (const [z, v] of [[15.6, 36], [14, 182], [12, 278], [14.6, 341], [32.6, 342], [121, 342], [188.4, 342], [188.4, 358.6], [187, 419], [19.6, 433], [180, 433]] as Pt[]) rivet(k, 'back', z, v);
    line(k, 'back', [[18, 27], [86, 27]], 0, 1.6, false);
    line(k, 'back', [[72, 28], [72, 190]], 0, 1.6, false);
    line(k, 'back', [[24, 345], [24, 193.6], [75, 193.6], [77, 178], [183, 178], [183, 183.6], [124, 183.6], [122, 196]], 0, 1.4, false);
    // The cover beside the card slots slides to free their screws.
    k.plate('back', [135, 188.4, 179, 345], 0, 1.2, m.shell, [pill([152, 204.6, 172, 209.4]), pill([152, 307.6, 172, 312.4])], 1);
    for (const v of [207, 310]) (k.disc('back', 171, v, 3.2, 1.2, 2.6, m.metal, 2.6), k.disc('back', 171, v, 1, 2.6, 2.7, m.dark));
    // A finger's hollow in the edge of each side panel.
    for (const [z, a, b] of [[W - 6.4, 121, 240], [2.4, 169, 285]] as [number, number, number][]) k.plate('back', [z, a, z + 4, b], 0, 0.4, m.dark, [], 2);
  },
};
