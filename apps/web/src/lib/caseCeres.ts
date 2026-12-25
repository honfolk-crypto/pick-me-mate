/**
 * Thermaltake's Ceres 300, 330, 350 MX and 500: a front panel of round holes, some of them left closed, whose foot leans back
 * behind a grey chin that leans forward. Read off the scaled drawings in the two manuals (every closed hole of the front
 * and the sides included) and reviewers' photos; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';
import { box, line, screw } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import { type CaseStyle } from './caseStyle';
import { badge } from './caseTower';

type Pt = [number, number];

/** Which holes of each row are closed, counted from the left (0-9, a-z, A-C); '-' for none. */
const rows = (s: string) => s.split(' ').map((r) => [...r].filter((c) => c !== '-').map((c) => '0123456789abcdefghijklmnopqrstuvwxyzABC'.indexOf(c)));
/** The front, from the top: rows of 18 and 17 holes by turns. The Ceres 300 leaves out the first six. */
const FRONT = rows('- 2 07h 8 128 f b 9 4 ef 2 35 7cf - 2 5d e 2 3g 8 8d 2f - 2 07fh 3a d 1f 24b 6b 1f f 3a c 56 1f 18 2e af 4 8g 5 2d 8 f 1b 3 b 34de');
const HOLE = { p: 9.54, row: 8.28, u: 41 };

/** The power supply's vents in the sides: a square grid of small holes, as seen from that side. */
interface Vent { at: Pt; p: number; cols: number; shut: number[][] }

interface Ceres {
  /** Where the side panels and the lid stop and the front starts, from the back. */
  body: number;
  /** Down the outside: where the glass starts, where it ends, and the underside. */
  top: number;
  lid: number;
  floor: number;
  /** The first row of the front's holes, how many of the rows it leaves out, and where the panel bends back. */
  first: number;
  skip: number;
  bend: number;
  /** The panel's foot, down. */
  foot: number;
  /** The chin: where it starts, and its lip [from the back, down]. */
  chin: [Pt, Pt, Pt, Pt];
  side: Vent;
  far: Vent;
  /** Where the side of the power supply cover is parted. */
  seam: number;
  feet: [Pt, Pt];
  /** The chin in the case's own colour, with its badge in this one (null: the 25 years badge). */
  plain?: (o: { white: boolean; colour?: string }) => string | null;
}

/** The front panel's edges, from the glass side, and its field of holes. */
const EDGE: Pt = [9.8, 235.2];
const FIELD: Pt = [28.5, 216.5];
/** The holes themselves, whole up to the field's solid rim. */
const HOLES: Pt = [HOLE.u - 5, HOLE.u + 17 * HOLE.p + 5];

/** Small covers over the holes the maker left closed. */
const shut = (k: CaseKit, f: Face, at: Pt[], s: number, d: number) => {
  for (const [u, v] of at) k.box(f, [u - s / 2, v - s / 2, u + s / 2, v + s / 2], d, d + 0.25, k.m.shell);
};
/** A rectangle given from the back, on either side panel. */
const on = (k: CaseKit, f: FaceId, [a, b, c, d]: Rect): Rect => (f === 'side' ? [a, b, c, d] : [k.D - c, b, k.D - a, d]);
const vent = (k: CaseKit, f: 'side' | 'far', v: Vent): Rect => {
  const [u0, y0] = v.at;
  const h = v.p / 2;
  const r: Rect = [u0 - h, y0 - h, u0 + (v.cols - 0.5) * v.p, y0 + 14.5 * v.p];
  k.mesh(f, r, -0.8, { k: 'dots', p: v.p, open: 0.42, at: [r[0], r[1]] });
  k.mesh(f, [r[0] - 2, r[1] - 2, r[2] + 2, r[3] + 2], -2.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, k.m.dark);
  shut(k, f, v.shut.flatMap((l, i) => l.map((c): Pt => [u0 + c * v.p, y0 + i * v.p])), 4.4, -0.75);
  return r;
};

/** The badge of the blue ones: a white disc for the maker's 25 years. */
export const anniversary = (k: CaseKit, f: Face, u: number, v: number) => {
  k.disc(f, u, v, 6.6, 0, 0.3, k.paint('#e4e6ea', { roughness: 0.4 }));
  k.text(f, '25', u, v, 7, 0.35, { weight: 700, color: '#1b1c1f' });
};

/** What every one of them has round its front: the panel's folded edges, the case's own front behind it and the chin. */
function casing(k: CaseKit, S: Ceres, grey: THREE.Material, ink: string | null) {
  const { D, W, m } = k;
  const lean = (y: number): number => D - (y - S.bend) * 0.468;
  // Its top and sides, folded back to the case.
  const lip = k.slope([S.body + 1, 0], [D - 8, 3]);
  k.plate(lip, [EDGE[0], 0, EDGE[1], Math.hypot(D - 9 - S.body, 3)], -2, 0, m.shell);
  const turn = Array.from({ length: 7 }, (_, i): Pt => [D - 8 + 8 * Math.sin((i * Math.PI) / 12), 11 - 8 * Math.cos((i * Math.PI) / 12)]);
  turn.slice(1).forEach((p, i) => {
    const a = turn[i]!;
    k.plate(k.slope(a, p), [EDGE[0], 0, EDGE[1], Math.hypot(p[0] - a[0], p[1] - a[1]) + 0.1], -1.6, 0, m.shell);
  });
  const profile: Pt[] = [[S.body + 1, 0], [D - 8, 3], ...turn.slice(1), [D, S.bend], [lean(S.foot), S.foot], [S.body + 1, S.foot]];
  for (const d of [-EDGE[0], EDGE[0] - W + 2]) k.plate('side', profile, d - 2, d, m.shell);
  // The case's own front in grey behind it, and the chin that grows out of it.
  k.plate('front', [0.5, 0.5, W - 0.5, S.floor - 1], S.body - D, S.body - D + 2.5, grey, [{ r: [44, 14, W - 44, S.floor - 22], rad: 3 }]);
  const [a, b, c, e] = S.chin;
  const face = k.slope(a, b);
  const h = Math.hypot(b[0] - a[0], b[1] - a[1]);
  k.plate(face, [0, 0, W, h], -1.6, 0, grey, [{ r: [FIELD[0], 6, FIELD[1], h * 0.52], rad: 2 }]);
  k.plate(k.slope(b, c), [0, 0, W, Math.hypot(c[0] - b[0], c[1] - b[1])], -1.6, 0, grey);
  k.plate(k.slope(c, e), [0, 0, W, Math.hypot(e[0] - c[0], e[1] - c[1])], -1.6, 0, grey);
  for (const d of [-1.2, 2 - W]) k.plate('side', [a, b, c, e], d - 0.8, d, m.dark);
  if (ink) badge(k, face, W / 2 - 1, h * 0.72, 0.1, ink);
  else anniversary(k, face, W / 2, h * 0.74);
}

const ceres = (S: Ceres): Pick<CaseStyle, 'front' | 'bottom' | 'sides'> => ({
  front(k, _L, o) {
    const { D, W, m } = k;
    const grey = S.plain ? m.shell : k.paint('#5b5d61', { roughness: 0.55, metalness: 0.25 });
    const lean = (y: number): number => D - (y - S.bend) * 0.468;
    // The panel: flat down to the bend, then leaning back to its foot.
    const flat: Rect = [EDGE[0], 10, EDGE[1], S.bend];
    k.plate('front', flat, -2, 0, m.shell, [{ r: [FIELD[0], S.first - 12, FIELD[1], S.bend - 0.01] }]);
    const low = k.slope([D, S.bend], [lean(S.foot), S.foot]);
    const len = Math.hypot(D - lean(S.foot), S.foot - S.bend);
    const list = FRONT.slice(S.skip);
    const end = S.first + (list.length - 1) * HOLE.row + 11 - S.bend;
    k.plate(low, [EDGE[0], 0, EDGE[1], len], -2, 0, m.shell, [{ r: [FIELD[0], 0.01, FIELD[1], end] }]);
    // Hole 0 of the longer rows sits at HOLE.u; the first row here is a longer one or a shorter one.
    const pat = (v0: number): Pattern => ({ k: 'round', p: HOLE.p, q: HOLE.row * 2, open: 0.62, at: [HOLE.u + (S.skip % 2 ? HOLE.p / 2 : 0), v0] });
    k.mesh('front', [HOLES[0], S.first - 5, HOLES[1], S.bend], -1, pat(S.first));
    k.mesh(low, [HOLES[0], 0, HOLES[1], end - 6], -1, pat(S.first - S.bend));
    k.box('front', [FIELD[0], S.first - 12.1, FIELD[1], S.first - 4.9], -1.3, -0.7, m.shell);
    k.box(low, [FIELD[0], end - 6.1, FIELD[1], end], -1.3, -0.7, m.shell);
    for (const [u0, u1] of [[FIELD[0], HOLES[0]], [HOLES[1], FIELD[1]]] as Pt[]) {
      k.box('front', [u0, S.first - 5, u1, S.bend], -1.3, -0.7, m.shell);
      k.box(low, [u0, 0, u1, end - 6], -1.3, -0.7, m.shell);
    }
    const cover = list.flatMap((l, i) => ((i + S.skip) % 2 ? [-1, 17, ...l] : l).map((c): Pt => [HOLE.u + ((i + S.skip) % 2 ? HOLE.p / 2 : 0) + c * HOLE.p, S.first + i * HOLE.row]));
    shut(k, 'front', cover.filter(([, v]) => v < S.bend - 4), 8.2, -0.95);
    shut(k, low, cover.filter(([, v]) => v >= S.bend - 4).map(([u, v]): Pt => [u, v - S.bend]), 8.2, -0.95);
    // The filter behind it.
    k.mesh('front', [EDGE[0] + 8, 16, EDGE[1] - 8, S.bend], -7, { k: 'square', p: 1.7, open: 0.55 }, [], 0, m.dark);
    casing(k, S, grey, S.plain ? S.plain(o) : o.white ? '#c9cbce' : '#a5a8ad');
  },
  bottom(k, _L, o) {
    const { W, m } = k;
    const d = S.floor - k.floor;
    const r: Rect = [k.rx + 14, 42, S.body - 12, W - 42];
    k.plate('bottom', [k.rx, 0.5, S.body, W - 0.5], d - 1.5, d, m.shell, [{ r, rad: 2 }]);
    k.mesh('bottom', r, d - 0.8, { k: 'hex', p: 7.4, open: 0.55 }, [], 2);
    // A long filter in a frame of ten windows, pulled out at the front.
    const n = 5;
    const w = (r[2] - r[0]) / n;
    const wins = Array.from({ length: n }, (_, i): Rect[] => [[r[0] + i * w + 2, r[1] + 1, r[0] + (i + 1) * w - 2, W / 2 - 2], [r[0] + i * w + 2, W / 2 + 2, r[0] + (i + 1) * w - 2, r[3] - 1]]).flat();
    k.plate('bottom', [r[0] - 6, r[1] - 6, r[2] + 8, r[3] + 6], d, d + 3, m.dark, wins.map((q): Hole => ({ r: q, rad: 1.5 })), 3);
    for (const q of wins) k.mesh('bottom', q, d + 1.4, { k: 'square', p: 1.7, open: 0.5 }, [], 1.5, m.dark);
    k.box('bottom', [r[2] + 8, W / 2 - 18, S.body + 0.5, W / 2 + 18], d, d + 4.5, m.dark);
    const tall = k.H - S.floor;
    for (const [x0, x1] of S.feet) for (const [z0, z1] of [[11, 40], [W - 40, W - 11]] as Pt[]) {
      k.taper('bottom', [x0, z0, x1, z1], [x0 + 4, z0 + 2.5, x1 - 4, z1 - 2.5], d, d + tall - 2, o.colour === 'Matcha Green' ? m.inner : m.shell);
      k.box('bottom', [x0 + 6, z0 + 4, x1 - 6, z1 - 4], d + tall - 2, d + tall, m.rubber);
    }
  },
  sides(k, _L, o) {
    const { m } = k;
    const x0 = k.rx;
    const glass: Rect = [x0, S.top + 1, S.body - 0.6, S.lid];
    if (!o.open) glassPanel(k, 'side', glass, -4, 0, S.top ? [10, 8, 12, 8] : [16, 16, 18, 12], 1, o.white ? m.shell : m.frit);
    k.plate('far', on(k, 'far', glass), -1.8, 0, m.shell, [], 1);
    // Below: the cover's side, the back half with a vent and lifting off on the glass side.
    const y: Pt = [S.lid + 5.5, S.floor];
    const v = vent(k, 'side', S.side);
    k.plate('side', [x0, y[0], S.seam - 0.4, y[1]], -1.8, 0, m.shell, [{ r: v }]);
    k.plate('side', [S.seam + 0.4, y[0], S.body - 0.6, y[1]], -1.8, 0, m.shell);
    k.box('side', [x0, S.lid + 0.6, S.body - 0.6, y[0] - 0.4], -4, -2, m.shell);
    const f = vent(k, 'far', S.far);
    k.plate('far', on(k, 'far', [x0, y[0], S.body - 0.6, y[1]]), -1.8, 0, m.shell, [{ r: f }]);
    k.box('far', on(k, 'far', [x0, S.lid + 0.6, S.body - 0.6, y[0] - 0.4]), -4, -2, m.shell);
  },
});

/** The back's panel, but for its heights: round holes beside the slots, and a slot block that turns for an upright card. */
const HEX: Pattern = { k: 'hex', p: 8.2, open: 0.62 };
/** Everything on the back that sits by the fan, whose middle is `y` down: the notched vent, and the slots its screws slide in. */
const FAN = 165;
const byFan = (y: number): Pick<CaseStyle['back'], 'vent' | 'ventPts' | 'ventScrews' | 'cuts'> => ({
  vent: HEX,
  ventPts: [[-54, -73], [54, -73], [54, -60], [66, -48], [66, 48], [54, 60], [54, 73], [-54, 73], [-54, 60], [-66, 48], [-66, -48], [-54, -60]].map(([u, v]): Pt => [FAN + u!, y + v!]),
  ventScrews: [],
  cuts: [-62.25, 62.25].flatMap((a) => [-62.25, 62.25].map((b): Hole => ({ r: [FAN + a - 1.8, y + b - 7, FAN + a + 1.8, y + b + 7], rad: 1.7 }))),
});

export const CERES_300_TRAY: TrayDetails = {
  open: [
    { r: [246.5, 73.4, 286.8, 181.7], rad: 9, rim: 5.6, slit: 'chevron' },
    { r: [246.5, 208.5, 286.8, 316.8], rad: 9, rim: 5.6, slit: 'chevron' },
  ],
  cuts: [
    { r: [42.3, 14, 183, 36.2], rad: 3 },
    { pts: [[44.4, 46], [162.5, 46], [162.5, 51], [187.3, 51], [187.3, 193], [34, 193], [34, 51], [44.4, 51]] },
    { r: [370.2, 128.9, 390, 178.5], rad: 4 },
    { r: [370.2, 263.5, 390, 313.6], rad: 4 },
    { r: [359.7, 12.5, 390, 57.7], rad: 4 },
  ],
  tiesV: [66.4, 181.5, 305.8].flatMap((y): [number, number, number][] => [[243.4, y - 0.1, 21], [198.4, y, 21]]).concat([[380.4, 69.8, 15], [380.4, 199.6, 15], [380.4, 329.3, 15]]),
  tiesU: [[294.6, 16.1, 15], [294.6, 45.6, 15]],
  taps: [[327, 45.2], [327, 202.7], [327, 326]],
  press: [
    [[200, 214], [206, 220], [206, 236], [216, 247], [216, 285], [206, 296], [206, 316], [200, 322], [172, 322], [172, 300], [162, 290], [162, 246], [172, 236], [172, 214]],
    [26, 222, 150, 314],
  ],
  screws: [[193, 266.5], [181, 252], [181, 281]],
};

/** The Ceres 300's outline, which the 330 and the 350 MX keep. */
const SMALL: Ceres = {
  body: 399, top: 0, lid: 351, floor: 453, first: 35.4, skip: 6, bend: 365, foot: 406.6, chin: [[401, 354], [447, 437], [446, 449], [399, 452.6]],
  side: { at: [13.6, 367.3], p: 5.106, cols: 31, shut: rows('59qt 1amp 8jt 3e 5cnr 09 eh 7kp 4h 6bntu 6lq 18cf lor 3ju -') },
  far: { at: [279.2, 367.3], p: 5.106, cols: 31, shut: rows('02kp br 369 fimt 49o 17jou dq 5an dg lu 37ip gr bm 0158kt -') },
  seam: 184, feet: [[45.5, 94], [326, 374]],
};

const BASE_300: CaseStyle = {
  front1: 399,
  trayEnd: 394,
  rubber: 'black',
  inner: 'shell',
  back: {
    slots: 7,
    coverMat: 'dark',
    slotW: 104,
    ...byFan(97),
    areas: [{ r: [196, 178, 231, 338], p: HEX, rad: 3 }],
    covers: { k: 'hex', p: 5.4, open: 0.6 },
    rotates: 1,
    screws: [369, 431],
    screwLen: 12,
  },
  tray: { bottom: 346 },
  shroudTo: [312, 312],
  shroud: { top: [{ r: [18, 52, 176, 226], p: { k: 'round', p: 9, open: 0.4 }, rad: 2 }, { r: [190, 40, 250, 62], rad: 4 }, { r: [320, 38, 352, 100], rad: 4 }], side: [], open: 1 },
  ...ceres(SMALL),
  top(k, _L, o) {
    const { W, m } = k;
    // One steel roof, its field pressed a little lower: round holes, some closed, and two pairs of slot rows for the fans.
    const fields: Rect[] = [[24, 124, 380, 206], [24, 24, 380, 88]];
    const slots: Hole[] = [97.75, 107.5, 212.5, 222.25].flatMap((z) => Array.from({ length: 4 }, (_, i): Hole => ({ r: [22 + i * 91, z - 2.2, 106 + i * 91, z + 2.2], rad: 2.1 })));
    k.plate('top', [0.5, 0.5, 398.6, W - 0.5], -1.6, 0, m.shell, [{ r: [8, 14, 391, W - 14], rad: 3 }]);
    k.plate('top', [6, 12, 393, W - 12], -2.8, -1.4, m.shell, [...fields.map((r): Hole => ({ r })), ...slots]);
    for (const [i, r] of fields.entries()) {
      k.mesh('top', r, -2, { k: 'round', p: HOLE.row * 2, q: HOLE.p, open: 0.6, at: [r[0] + 4, r[1] + 4] });
      shut(k, 'top', FRONT.slice(2, 45).flatMap((l, a) => l.map((c): Pt => [r[0] + 4 + a * HOLE.row, r[1] + 4 + ((c - i * 9) + (a % 2 ? 0.5 : 0)) * HOLE.p])).filter(([, z]) => z > r[1] + 3.5 && z < r[3] - 3.5), 8.2, -1.95);
    }
    for (const x of [68, 154, 240, 326]) k.box('top', [x - 0.7, 24, x + 0.7, 206], -1.9, -1.4, m.shell);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    k.mesh('top', [10, 16, 389, W - 16], -4.4, { k: 'square', p: 1.7, open: 0.55 }, [], 0, o.white ? m.inner : m.dark);
    // The button and the ports, on a strip of their own at the front of the roof.
    const f = k.slope([400, 0], [439, 3]);
    k.plate(f, [59.5, 1, 184, 25], 0, 0.4, m.shell, [], 3);
    ports(k, f, 'u', 13, [['jack', 86], ['jack', 101], ['usb', 119], ['usb', 134], ['c', 149]], 0.4);
    k.plate(f, [68.5, 9.5, 75.5, 16.5], 0.4, 1, m.shell, [], 1);
    k.text(f, 'R', 72, 21, 3, 0.45, { weight: 500, color: k.shade(-0.4) });
    for (const v of [9.5, 16.5]) k.disc(f, 158, v, 1, 0.4, 0.6, m.logo);
    k.plate(f, [165, 6, 179, 20], 0.4, 1.1, m.metal, [], 1.5);
  },
  inside(k) {
    const { W, D, m } = k;
    // Slot rails across the front, with the fans hung behind them.
    const at = [55, 64.7, 180.3, 190];
    const slots: Hole[] = at.flatMap((u) => Array.from({ length: 8 }, (_, i): Hole => ({ r: [u - 2.2, 62 + i * 46, u + 2.2, 104 + i * 46], rad: 2.1 })));
    k.plate('front', [6, 8, W - 6, 446], 397.2 - D, 398.6 - D, m.inner, [{ r: [70, 26, 175, 430], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    backMarks(k, 184, 170, 346);
  },
};

/** The tray of the 330 and the 350 MX, with long openings for boards whose plugs are at the back. */
export const CERES_330_TRAY: TrayDetails = {
  open: [{ r: [263.3, 64.9, 291.3, 161.6], rad: 9, rim: 5.6, slit: 'chevron' }, { r: [263.3, 205.1, 291.3, 301.7], rad: 9, rim: 5.6, slit: 'chevron' }],
  cuts: [
    { r: [229.7, 51.9, 255.5, 194.8], rad: 3 },
    { r: [229.7, 210.0, 255.5, 312.6], rad: 3 },
    { r: [175.3, 33.0, 226.0, 53.8], rad: 3 },
    { r: [376.2, 129.4, 391.1, 179.1], rad: 3 },
    { r: [376.2, 264.4, 391.1, 314.1], rad: 3 },
    { r: [359.7, 12.5, 390, 57.7], rad: 4 },
    { r: [38.8, 13.7, 169.5, 28.2], rad: 4 },
    { pts: [[165.0, 36.5], [161.5, 33.0], [47.3, 33.0], [43.8, 36.5], [43.8, 190.1], [47.3, 193.6], [192.9, 193.6], [196.4, 190.1], [196.4, 61.4], [192.9, 57.9], [168.5, 57.9], [165.0, 54.4]] },
    { pts: [[237.6, 324.5], [234.1, 321.0], [179.0, 321.0], [175.5, 324.5], [175.5, 342.9], [179.0, 346.4], [246.1, 346.4], [249.6, 342.9], [249.6, 336.1], [246.1, 332.6], [241.1, 332.6], [237.6, 329.1]] },
    { r: [20.2, 321.0, 166.0, 346.4], rad: 3 },
  ],
  tiesU: [[341.2, 25.8, 16], [191.2, 25.8, 16]],
  tiesV: [[296.5, 41.8, 21], [296.5, 184.9, 21], [296.5, 326.9, 21], [262.5, 41.8, 21], [262.5, 184.9, 21], [262.5, 326.9, 21], [379.7, 77.3, 16], [379.7, 202.4, 16], [379.7, 327.3, 16], [204.6, 74.8, 16], [204.6, 184.9, 16], [204.6, 294.9, 16], [23.7, 44.1, 16], [23.7, 176.3, 16], [23.7, 308.2, 16]],
  taps: [[327.8, 45.8], [327.8, 203.2], [327.8, 332.8], [207.2, 203.2]],
  press: [[22.7, 206.9, 196.4, 297.7], [[187.1, 204.6], [183.6, 201.1], [49.8, 201.1], [46.3, 204.6], [46.3, 213.2], [43.6, 218.9], [29.9, 230.1], [27.2, 235.8], [27.2, 268.5], [29.9, 274.2], [43.6, 285.4], [46.3, 291.1], [46.3, 299.9], [49.8, 303.4], [183.6, 303.4], [187.1, 299.9]]],
  screws: [[179.5, 221.3], [179.5, 283.1], [103.1, 221.3], [103.1, 283.1], [170.5, 248.9], [170.5, 269.3]],
};

/** The two plates for drives behind the tray, beside the board. */
const drivePlates = (k: CaseKit) => {
  const { m } = k;
  for (const y of [61.6, 216.6]) {
    k.plate('tray', [[310.1, y], [363.7, y], [348.0, y - 11], [326.2, y - 11]], -5.2, -4, m.shell);
    k.plate('tray', [299.0, y, 375.4, y + 106.4], -5.2, -4, m.shell, [{ c: [368.0, y + 11], rad: 2.1 }, { c: [368.0, y + 92.7], rad: 2.1 }, { c: [306.2, y + 11], rad: 2.1 }, { c: [306.2, y + 92.7], rad: 2.1 }]);
    k.text('tray', 'SSD', 336.3, y + 50.6, 7.6, -5.3, { weight: 600, color: k.shade(-0.4) });
    k.disc('tray', 337.1, y - 6.6, 4.7, -7.4, -5.2, m.dark);
  }
};

const PLAIN: Ceres = { ...SMALL, plain: (o) => (o.colour === 'Hydrangea Blue' ? null : o.white || o.colour === 'Matcha Green' ? '#26282c' : '#e4e6ea') };
/** A coloured one: the steel box in a colour of its own, and `folds`, where the panels fold round the back's edges. */
const boxed = (s: CaseStyle, inner: string, folds: Rect[]): CaseStyle => ({
  ...s,
  inner,
  back: { ...s.back, mat: 'inner', coverMat: 'inner' },
  shroud: { ...s.shroud!, mat: 'inner' },
  inside(k, L, o) {
    s.inside?.(k, L, o);
    for (const r of folds) k.box('back', r, 0.02, 0.6, k.m.shell);
  },
});
const BLACK = '#2c2d31';
export const CERES_300: CaseStyle = { ...BASE_300, versions: { 'Matcha Green': boxed(BASE_300, BLACK, [[0.5, 352, 15.5, 452], [229.5, 352, 244.5, 452], [0.5, 0.5, 6, 352]]) } };

/** On these the roof and both side panels fold over, all the way down. */
const FOLDS: Rect[] = [[0.5, 0.5, 15.5, 452], [229.5, 0.5, 244.5, 452], [15.5, 0.5, 229.5, 10]];
const inks = (s: CaseStyle): CaseStyle => ({
  ...s,
  versions: { Snow: { ...s, back: { ...s.back, coverMat: 'shell' } }, 'Hydrangea Blue': boxed(s, '#e9eaed', FOLDS), 'Matcha Green': boxed(s, BLACK, FOLDS) },
});

const BASE_330: CaseStyle = {
  ...BASE_300,
  ...ceres(PLAIN),
  inside(k, L, o) {
    BASE_300.inside?.(k, L, o);
    drivePlates(k);
  },
};
export const CERES_330: CaseStyle = inks(BASE_330);

/** The 350 MX: a deep frame round a sheet of glass that stands clear of it, air going in on both sides. */
export const CERES_350: CaseStyle = inks({
  ...BASE_330,
  front(k, _L, o) {
    const { D, m } = k;
    const S = PLAIN;
    const [u0, u1, v0] = [31.4, 213.9, 26.2];
    const [a0, a1, b0] = [40.3, 204.7, 35.3];
    const deep = 9;
    const end = 379.6;
    const foot = Math.hypot(S.foot - S.bend, (S.foot - S.bend) * 0.468);
    const at = (y: number) => (y - S.bend) * 1.104;
    k.plate('front', [EDGE[0], 10, EDGE[1], S.bend], -2, 0, m.shell, [{ r: [u0, v0, u1, S.bend - 0.01] }]);
    const low = k.slope([D, S.bend], [D - (S.foot - S.bend) * 0.468, S.foot]);
    const mouth: Rect = [61, at(384.4), 184, at(404)];
    k.plate(low, [EDGE[0], 0, EDGE[1], foot], -2, 0, m.shell, [{ r: [u0, 0.01, u1, at(end)] }, { r: mouth, rad: 2 }]);
    k.mesh(low, [mouth[0] - 1, mouth[1] - 1, mouth[2] + 1, mouth[3] + 1], -3, { k: 'square', p: 1.7, open: 0.55 }, [], 0, m.dark);
    // The bevel round the opening, and the walls behind it.
    const w = Math.hypot(deep, a0 - u0);
    const side: Pt[] = [[0, v0], [w, b0], [w, end], [0, S.bend]];
    k.plate(k.corner([D, u0], [D - deep, a0]), side, -1, 0, m.shell);
    k.plate(k.corner([D - deep, a1], [D, u1]), side.map(([u, v]): Pt => [w - u, v]).reverse(), -1, 0, m.shell);
    k.plate(k.slope([D - deep, b0], [D, v0]), [[a0, 0], [a1, 0], [u1, Math.hypot(deep, b0 - v0)], [u0, Math.hypot(deep, b0 - v0)]], -1, 0, m.shell);
    const back = S.body + 3 - D;
    for (const u of [a0 - 1.4, a1]) k.box('front', [u, b0, u + 1.4, end], back, -deep, m.shell);
    k.box('front', [a0, b0 - 1.4, a1, b0], back, -deep, m.shell);
    k.box('front', [a0, end, a1, end + 1.4], back, -deep, m.shell);
    // The glass, 4 mm, on a bar at its top and one at its foot.
    const [g0, g1, top, bottom] = [53.3, 191.7, 31.7, 351];
    glassPanel(k, 'front', [g0, top + 14, g1, bottom - 13.4], -5, -1, [1, 1, 1, 1], 0.5, m.frit);
    k.plate('front', [g0, top, g1, top + 14], -22, -1, m.shell, [], 1);
    k.plate('front', [g0, bottom - 13.4, g1, bottom], -22, -1, m.shell, [], 1);
    casing(k, S, m.shell, S.plain!(o));
  },
});

/** The back's screws and pressed lines, and the rail that holds the turning slot block. */
function backMarks(k: CaseKit, z: number, y0: number, y1: number) {
  const { m } = k;
  k.plate('back', [z - 34, y0 + 4, z - 26, y1 - 4], 0, 6, m.inner, [], 1);
  line(k, 'back', box([z - 14, y0 + 8, z - 5, y1 - 14]), 0, 0.9);
  for (const [a, b] of [[z - 20, y0 + 4], [z - 20, y1 - 4], [30, y0 + 10], [30, y1 - 6], [14, y0 - 60], [14, y0 + 40], [k.W - 14, y0 - 60], [k.W - 14, y0 + 40]] as Pt[]) screw(k, 'back', a, b, 0, 2);
  // The holder that stands beside the slots on the far side.
  k.plate('back', [8, y0 - 30, 16, y0 + 70], 0, 9, m.shell, [], 2);
}

export const CERES_500_TRAY: TrayDetails = {
  open: [
    { r: [254.8, 116, 295, 223.5], rad: 9, rim: 5.6, slit: 'chevron' },
    { r: [254.8, 250.4, 295, 358], rad: 9, rim: 5.6, slit: 'chevron' },
  ],
  cuts: [
    { r: [47, 44.5, 187.8, 77.3], rad: 4 },
    { pts: [[48.8, 88.4], [168, 88.4], [168, 93.4], [192.7, 93.4], [192.7, 235], [39.8, 235], [39.8, 93.4], [48.8, 93.4]] },
    { r: [419.7, 170.7, 439.7, 220.6], rad: 4 },
    { r: [419.7, 305.7, 439.7, 355], rad: 4 },
    { r: [409.4, 42, 439.7, 74.3], rad: 4 },
  ],
  tiesU: [96.4, 120.8, 211, 235.5, 334.6, 359].map((y): [number, number, number] => [226, y, 46]),
  tiesV: [[422, 98, 8], [422, 233, 8], [422, 368, 8]],
  taps: [[334, 87], [334, 244.6], [334, 373.5], [352, 84.6], [329, 77.3], [360, 172.6]],
  press: [[[28, 253], [195.4, 253], [195.4, 374], [186, 374], [186, 361], [162, 361], [162, 374], [28, 374]], [306, 180, 413, 330.6]],
  screws: [[182.6, 258.5], [140, 258.5], [102, 258.5], [70, 258.5], [182.6, 354], [140, 354], [102, 354], [70, 354], [320, 187], [397, 187], [404, 217.4], [404, 249], [404, 293.4], [320, 322.5], [397, 322.5]],
};

export const CERES_500: CaseStyle = {
  front1: 449,
  trayEnd: 444,
  rubber: 'black',
  inner: 'shell',
  back: {
    slots: 7,
    coverMat: 'dark',
    slotW: 104,
    ...byFan(145),
    areas: [{ r: [196, 224, 232, 390], p: HEX, rad: 3 }, { r: [22, 43, 221, 59], p: HEX, rad: 2 }],
    covers: { k: 'hex', p: 5.4, open: 0.6 },
    rotates: 1,
    outline: [[1, 41], [244, 41], [244, 504], [1, 504]],
    screws: [420, 482],
    screwLen: 6,
  },
  tray: { bottom: 395 },
  shroudTo: [350, 350],
  shroud: { top: [{ r: [18, 52, 232, 226], p: { k: 'round', p: 7, open: 0.4 }, rad: 2 }, { r: [246, 52, 340, 226], p: { k: 'round', p: 7, open: 0.4 }, rad: 2 }, { r: [370, 38, 408, 100], rad: 4 }], side: [], open: 1 },
  ...ceres({
    body: 449, top: 40, lid: 399.5, floor: 504.5, first: 36.7, skip: 0, bend: 416, foot: 455, chin: [[451, 407], [496.6, 489], [495.6, 501], [449, 504]],
    side: { at: [18.2, 417.1], p: 5.148, cols: 39, shut: rows('9qz 1ampt 8jvC 3eyB 5cnr 09vx ehA 7kp 4hw 6bntzC 6lqw 18cf lorA 3j 5asx') },
    far: { at: [277.6, 417.1], p: 5.148, cols: 39, shut: rows('9qz 1ampt 8jvC 3eyB 5cnr 09vx ehA 7kp 4hw 6bntzC 6lqw 18cf lorA 3j 5asx') },
    seam: 233.8, feet: [[51, 100], [376, 425]],
  }),
  top(k, _L, o) {
    const { D, W, m } = k;
    // The lid lifts off whole: chamfered along both sides, 40 mm deep, with a field of the front's holes.
    const r: Rect = [40, 34, 404, W - 34];
    k.plate('top', [5, 10, 448.6, W - 10], -2, 0, m.shell, [{ r }]);
    k.mesh('top', r, -1, { k: 'round', p: HOLE.row * 2, q: HOLE.p, open: 0.6, at: [r[0] + 6, r[1] + 6] });
    shut(k, 'top', FRONT.slice(2, 45).flatMap((l, a) => l.map((c): Pt => [r[0] + 6 + a * HOLE.row, r[1] + 6 + (c + (a % 2 ? 0.5 : 0)) * HOLE.p])).filter(([, z]) => z < r[3] - 4), 8.2, -0.95);
    k.mesh('top', [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6], -5, { k: 'square', p: 1.7, open: 0.55 }, [], 0, o.white ? m.inner : m.dark);
    const wall = (s: Pt[]): Pt[] => s.map(([u, v]): Pt => [W - u, v]);
    const left: Pt[] = [[0, 39.6], [0, 10.4], [10.4, 0], [10.4, 2.6], [2, 11.2], [2, 39.6]];
    for (const p of [left, wall(left)]) k.plate('front', p, 2.6 - D, 448.6 - D, m.shell);
    k.plate('back', [[0, 39.6], [0, 10.4], [10.4, 0.2], [W - 10.4, 0.2], [W, 10.4], [W, 39.6]], 3.4, 5, m.shell);
    // The steel roof under it: one long window crossed by thin bars, and the fans' slots along both sides.
    const slots: Hole[] = [93.75, 103.5, 208.5, 218.25].flatMap((z) => Array.from({ length: 8 }, (_, i): Hole => ({ r: [16 + i * 51, z - 2.2, 59 + i * 51, z + 2.2], rad: 2.1 })));
    k.plate('top', [k.rx + 1, 3, 447, W - 3], -41.8, -40.4, m.inner, [{ r: [16, 110, 424, 202], rad: 3 }, ...slots, ...[40, 170, 300].map((x): Hole => ({ r: [x, 14, x + 46, 30], rad: 3 }))]);
    for (const x of [118, 220, 322]) k.box('top', [x - 3, 109, x + 3, 203], -41.8, -40.6, m.inner);
    for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
  },
  inside(k) {
    const { W, D, m } = k;
    // The fans stand in front of the steel, on a frame that comes out with them.
    const slots: Hole[] = [60.25, 70, 175, 184.75].flatMap((u) => Array.from({ length: 9 }, (_, i): Hole => ({ r: [u - 2.2, 66 + i * 46, u + 2.2, 108 + i * 46], rad: 2.1 })));
    k.plate('front', [6, 44, W - 6, 498], 433 - D, 434.4 - D, m.inner, [{ r: [76, 62, 169, 484], rad: 3 }, ...slots]);
    for (const q of k.rails) if (q.zone === 'front') q.cut = 1;
    // The button and the ports down the glass side of the front panel.
    const d = -EDGE[0];
    k.plate('side', [[452, 40.5], [478, 42.5], [480, 45], [480, 158], [477.5, 161], [452, 163.5]], d, d + 0.5, m.shell);
    ports(k, 'side', 'v', 466, [['c', 75.7], ['usb', 90], ['usb', 106.5], ['jack', 122.4], ['jack', 138.3]], d + 0.5);
    k.plate('side', [459, 46.7, 473, 60.7], d + 0.5, d + 1.4, m.metal, [], 1.5);
    k.plate('side', [463, 150.7, 469, 156.7], d + 0.5, d + 1.1, m.shell, [], 0.8);
    for (const x of [461, 471]) k.disc('side', x, 67, 1, d + 0.5, d + 0.7, m.logo);
    // Three by four dots at the top of both its sides.
    for (const f of ['side', 'far'] as const) for (const x of [470, 475, 480]) for (const y of [11.5, 17.6, 23.6, 29.6]) k.disc(f, f === 'side' ? x : D - x, y, 1.2, d, d + 0.12, m.dark);
    // The glass opens like a door: a latch at the front, two hinges at the back.
    k.disc('side', 420.7, 220, 8.5, 0, 3, m.dark);
    k.box('side', [419.7, 212.5, 421.7, 227.5], 3, 4.4, m.dark);
    for (const [a, b] of [[72, 118], [322, 368]] as Pt[]) {
      k.box('side', [k.rx, a, k.rx + 12, b], 0, 1.4, m.dark);
      k.box('back', [W - 6, a, W - 0.5, b], 0, 5.5, m.dark);
    }
    for (const z of [62, W - 60]) thumb(k, 'back', z, 32, 5);
    // The drive cage under the cover, two trays high.
    const [x0, x1, y0, y1] = [272, 394, 420, 488];
    for (const y of [y0, 453, y1]) k.plate('top', [x0, 40, x1, 170], -y - 1.2, -y, m.inner, [{ r: [x0 + 16, 56, x1 - 16, 154], rad: 3 }]);
    for (const x of [x0, x1 - 1.2]) k.box('far', on(k, 'far', [x, y0, x + 1.2, y1]), -170, -40, m.inner);
    for (const y of [425, 458]) k.box('far', on(k, 'far', [x0 + 6, y, x1 - 6, y + 22]), -41, -38, m.dark);
    // Behind the tray, the straps for the cables.
    for (const y of [108.5, 223.2, 346.8]) {
      k.plate('tray', [196, y - 9.5, 254, y + 9.5], -12, -10.6, k.paint('#1d1f22', { roughness: 0.9 }), [], 4);
      k.text('tray', 'thermaltake', 226, y, 4.4, -12.1, { weight: 600, spacing: 0, color: '#d9dbde' });
    }
    backMarks(k, 184, 216, 392);
  },
};
