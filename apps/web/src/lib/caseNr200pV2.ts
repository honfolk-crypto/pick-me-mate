/**
 * Cooler Master's NR200P V2 (and MAX V2) and NR200P V3: one steel frame, with a vented or glass side on the first and a
 * mesh window running round the front corner on the second. Read off the scaled drawings in Cooler Master's manual and
 * straight-on pictures; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { badge } from './caseMasterFrame600';
import { box, line, screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseOptions, CaseStyle } from './caseStyle';

type Pt = [number, number];

/** Where the back plate stands, where the side panels end at the front, and the body's underside. */
const BACK = 12;
const FRONT = 352;
const FLOOR = 274;

export const NR200P_V2_TRAY: TrayDetails = {
  open: [{ r: [34, 80, 174, 223], rad: 9 }],
  cuts: [
    { r: [208.5, 92, 313, 184], rad: 4 },
    ...([[60, 77], [153, 77], [208, 77], [286, 77], [53, 236], [111, 236], [153, 236]] as const).map(([x, y]): Hole => ({ r: [x - 7.5, y - 2.2, x + 7.5, y + 2.2], rad: 2 })),
  ],
  taps: [[24, 105], [24, 187], [196, 77], [196, 230], [201, 176], [330, 176], [201, 190], [330, 190]],
  etch: [['SFX-L', 200, 86.5, 3.2], ['SFX', 200, 101, 3.2]],
};

/** An eight-sided long hole of radius r between two points, a hole where they are the same. */
function pill([a, b]: Pt, [c, d]: Pt, r: number): Hole {
  const t = a === c && b === d ? 0 : Math.atan2(d - b, c - a);
  const end = (x: number, y: number, from: number) => Array.from({ length: 5 }, (_, i): Pt => [x + r * Math.cos(from + (i * Math.PI) / 4), y + r * Math.sin(from + (i * Math.PI) / 4)]);
  return { pts: a === c && b === d ? end(a, b, 0).concat(end(a, b, Math.PI).slice(1, 4)) : [...end(c, d, t - Math.PI / 2), ...end(a, b, t + Math.PI / 2)] };
}

/** The side panels' vent: rows of slanting slots that change direction, with a round hole in every gap. */
const weave = (() => {
  const out: Hole[] = [];
  const up = [[0, 12.8], [0, 51.3]];
  const down = [[32, 44.9], [19.2, 32]];
  const dots = [[22.4, 54.5], [9.6, 41.6]];
  const x0 = 30.8;
  const y0 = 52.6;
  for (let c = 0; c < 24; c++)
    for (let y = y0 - 64; y < 236; y += 64) {
      const x = x0 + c * 12.8;
      const add = (dy: number, lean: number) => {
        const v = y + dy;
        if (v > y0 - 1 && v < 236) out.push(pill([x - 3.3, v + lean * 3.3], [x + 3.3, v - lean * 3.3], 2.95));
      };
      for (const v of up[c % 2]!) add(v, 1);
      for (const v of down[c % 2]!) add(v, -1);
      dots[c % 2]!.forEach((v, i) => {
        const at: Pt = [x + (i ? -3.5 : 2.6), y + v];
        if (at[1] > y0 && at[1] < 240) out.push(pill(at, at, 3));
      });
    }
  return out;
})();
const mirror = (D: number, hs: Hole[]): Hole[] => hs.map((h) => ('pts' in h ? { pts: h.pts!.map(([a, b]): Pt => [D - a, b]) } : h));

/** The hexagon outline on the front and round the power button. */
const hexagon = (u: number, v: number, a: number, b: number): Pt[] => [[u - a, v - b * 0.52], [u - a * 0.36, v - b], [u + a * 0.36, v - b], [u + a, v - b * 0.52], [u + a, v + b * 0.52], [u + a * 0.36, v + b], [u - a * 0.36, v + b], [u - a, v + b * 0.52]];

/** One of the frame's four rails along a side opening: a wavy edge, clips for the panel and a tab with a thread. */
function rail(k: CaseKit, f: 'side' | 'far', top: boolean, mat: CaseKit['m']['shell']) {
  const { D, m } = k;
  const u = (x: number) => (f === 'side' ? x : D - x);
  const y = (v: number) => (top ? v : FLOOR + 9 - v);
  const pts: Pt[] = [[BACK + 1, 10], [351, 10], [351, 35], [341, 35], [341, 32.5], [277, 32.5], [272, 21], [87, 21], [82, 32.5], [28, 32.5], [28, 35], [BACK + 1, 35]];
  const clip = (a: number): Hole => ({ r: [Math.min(u(a), u(a + 26)), Math.min(y(19), y(25.5)), Math.max(u(a), u(a + 26)), Math.max(y(19), y(25.5))] });
  k.plate(f, pts.map(([a, b]): Pt => [u(a), y(b)]), -8, -6.6, mat, [clip(35), clip(303)]);
  for (const a of [40, 48, 56, 308, 316, 324]) k.plate(f, box([u(a) - 1.4, y(22.2) - 2.8, u(a) + 1.4, y(22.2) + 2.8]), -8.6, -6.8, m.trim);
  for (const a of [74, 290]) {
    k.plate(f, box([u(a) - 7.5, y(20) - 6, u(a) + 7.5, y(20) + 6]), -6.6, -5.4, mat, [{ c: [u(a), y(20)], rad: 2 }], 1);
  }
  for (const a of [24, 341]) screw(k, f, u(a), y(25), -6.6, 2.6);
}

/** The steel wall behind the front panel: a big opening on the glass side, and a drive plate with rubber washers. */
function wall(k: CaseKit) {
  const { D, W, m } = k;
  const d = FRONT - 2 - D;
  k.plate('front', [2, 9, W - 2, FLOOR - 4], d - 1.4, d, m.inner, [
    { pts: [[7.5, 63], [10, 60], [88, 60], [91.5, 63], [91.5, 234], [88, 237.5], [18, 237.5], [7.5, 228]] },
    { pts: [[101, 48], [153, 48], [155, 62], [162, 70], [162, 98], [101, 98]] },
    { r: [44, 41, 58, 44], rad: 1.4 },
    { r: [126, 41, 138, 44], rad: 1.4 },
  ]);
  k.box('front', [91, 98, 92.4, 237], d - 14, d - 1, m.inner);
  for (const [u, v] of [[99, 106.5], [165.5, 106.5], [99, 186.5], [165.5, 186.5]] as Pt[]) {
    k.disc('front', u, v, 6.8, d, d + 3.4, m.dark, 5.8);
    k.disc('front', u, v, 1.9, d + 3.4, d + 3.5, m.metal);
  }
  k.text('front', 'SSD', 132, 107, 6, d + 0.1, { color: k.shade(-0.3), spacing: 0.1 });
  for (const [u, v] of [[5, 22], [181, 22], [6, 47], [175, 31], [174, 72], [174, 118], [173, 203], [7, 236], [178, 233], [7, 256], [178, 256]] as Pt[]) k.disc('front', u, v, 2.6, d, d + 3, m.dark, 1.8);
}

/** The slotted floor, its filter in a frame that clips on from below, and the feet that stand on that panel. */
function floor(k: CaseKit) {
  const { W, m } = k;
  const slots: Hole[] = [];
  for (let i = 0; i < 15; i++) {
    const z = 38.8 + i * 7.6;
    for (let x = i % 2 ? 49.5 : 72.5; x < 312; x += 46) {
      const [a, b] = [x, Math.min(x + 40, 314.6)];
      // The holes the fan and its rubber feet are screwed through take the place of the ends of a few slots.
      if (b - a > 8) slots.push(pill([a + 2.4, z], [b - 2.4, z], 2.4));
    }
    if (!(i % 2)) slots.push(pill([51.9, z], [65, z], 2.4));
  }
  k.slotted('bottom', [BACK, 3, FRONT - 1, W - 3], -8, m.inner, slots);
  k.plate('bottom', [BACK, 2, FRONT, W - 2], -1.6, 0, m.shell, [{ r: [37, 30, 326, 155], rad: 7 }], 1);
  k.mesh('bottom', [37, 30, 326, 155], -4.4, { k: 'round', p: 1.9, open: 0.4 }, [], 6, m.dark);
  for (const [a, b] of [[39, 174], [179, 324]] as const) k.plate('bottom', [a, 32, b, 153], -4.3, -2.6, m.dark, [{ r: [a + 6, 39, b - 6, 146], rad: 3 }], 4);
  line(k, 'bottom', [[44, 30], [319, 30], [326, 37], [326, 148], [319, 155], [44, 155], [37, 148], [37, 37]], 0, 1);
  for (const x of [207, 312]) for (const z of [38.8, 145.2]) screw(k, 'bottom', x, z, -2.6, 2.4);
}

/** The back's pressed panels, power socket, clips and the shelf over the card's brackets. */
function rear(k: CaseKit, o: CaseOptions) {
  const { m } = k;
  line(k, 'back', [[18, 21], [58, 21], [72, 34], [108, 34], [120, 21], [166, 21], [170, 25], [170, 57], [166, 61], [18, 61], [14.5, 57], [14.5, 25]], 0, 1);
  line(k, 'back', [[87, 65], [166, 65], [172, 71], [172, 250], [166, 257], [90, 257], [83, 250], [83, 69]], 0, 0.9);
  k.plate('back', [68, 66, 79.5, 264], 0, 0.7, m.shell, [], 5);
  k.plate('back', [86, 110, 88.6, 242], 0, 1, m.shell, [], 1.2);
  // The handle of the roof, and the clip of the floor.
  k.plate('back', [[65, 1], [119, 1], [119, 14], [113, 21], [71, 21], [65, 14]], 0, 3, m.shell);
  screw(k, 'back', 92, 14, 3, 3);
  k.plate('back', [[82, 264], [103, 264], [107, 268], [107, 276], [78, 276], [78, 268]], 0, 1.6, m.shell);
  screw(k, 'back', 92, 269, 1.6, 2.8);
  for (const v of [69, 257]) screw(k, 'back', 90, v, 0, 2.8);
  for (const v of [92, 217]) screw(k, 'back', 9, v, 0, 2.3);
  // The sticker about turning the card's bracket.
  k.plate('back', [114, 23, 167, 59], 0.1, 0.25, k.paint('#d9dbdd'));
  line(k, 'back', [[124, 30], [139, 30], [139, 54], [124, 54]], 0.3, 0.9);
  line(k, 'back', [[148, 30], [160, 30], [160, 54], [148, 54]], 0.3, 0.9);
  // Mains socket, screwed on from outside.
  const plug = o.white ? m.shell : m.dark;
  k.plate('back', [[9, 253], [19, 247.5], [50, 247.5], [60, 253], [60, 264], [50, 269.5], [19, 269.5], [9, 264]], 0, 2.4, plug, [{ r: [22, 249.5, 47, 267.5], rad: 4 }]);
  k.plate('back', [22, 249.5, 47, 267.5], -7, -5.5, m.dark);
  for (const [u, v] of [[34.5, 254.5], [28, 260], [41, 260]] as Pt[]) k.box('back', [u - 0.9, v - 3, u + 0.9, v + 3], -5.5, 0.5, m.metal);
  for (const u of [13, 56]) screw(k, 'back', u, 258.5, 2.4, 2.1);
  // The shelf that the card's brackets are screwed down on stands out of the back.
  k.box('back', [88, 137, 163, 138.2], -1, 11, m.shell);
  for (const u of [98.5, 119, 139.5]) k.box('back', [u - 3, 134.6, u + 3, 137], 3, 9, m.metal);
}

/** The fine mesh roof with a smooth stripe along the far side, and the ports in a notch at its front edge. */
function roof(k: CaseKit, o: CaseOptions, r: number) {
  const { D, W, m } = k;
  const [n0, n1] = [W - 142, W - 44];
  const c = r * 0.6;
  const out: Pt[] = [[10, 3], [D - 3 - c, 3], [D - 3, 3 + c], [D - 3, n0], [347, n0], [347, n1], [D - 3, n1], [D - 3, W - 3 - c], [D - 3 - c, W - 3], [10, W - 3]];
  const steel = o.white ? m.shell : m.dark;
  k.mesh('top', out, 0, { k: 'round', p: 2.6, open: 0.36 }, [], 0, steel);
  k.box('top', [10.5, 18.5, D - 3.5, 39.5], 0.05, 0.4, steel);
  // The lid's folded edges, over the side panels.
  k.box('top', [6, 0, FRONT, 2.6], -8, 0.4, m.shell);
  k.box('top', [6, W - 2.6, FRONT, W], -8, 0.4, m.shell);
  k.box('top', [6, 2, 10.5, W - 2], -8, 0.4, m.shell);
  k.plate('top', [[347, n0], [D - 2, n0], [D - 2, n1], [347, n1]], -7, -4.5, steel);
  for (const [a, b] of [[[347, n0], [347, n1]], [[347, n0], [D - 2, n0]], [[347, n1], [D - 2, n1]]] as [Pt, Pt][]) k.box('top', [a[0] - 0.5, a[1] - 0.5, b[0] + 0.5, b[1] + 0.5], -5, 0.3, steel);
  const at = 360;
  ports(k, 'top', 'v', at, [['c', W - 52.6], ['usb', W - 71], ['usb', W - 113], ['jack', W - 130]], -4.5);
  const hex = (a: number, b: number) => hexagon(W - 92, at, a, b).map(([u, v]): Pt => [v, u]);
  k.plate('top', hex(8.8, 7.3), -4.5, -3.2, m.metal, [{ pts: hex(8, 6.5) }]);
  k.plate('top', hex(7.9, 6.4), -4.5, -3, m[o.white ? 'shell' : 'dark']);
}

const arc = (cx: number, cw: number, r: number, from: number, n = 6): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => {
  const t = from + (i * Math.PI) / 2 / n;
  return [cx + r * Math.sin(t), cw - r * Math.cos(t)];
});

/** The front panel: one bent sheet with round edges, closed at the top but for the ports' notch. */
function shell(k: CaseKit, r: number, window?: (f: Parameters<CaseKit['plate']>[0], u: Rect) => void) {
  const { D, W, m } = k;
  const near = arc(D - r, r, r, 0);
  const far = arc(D - r, W - r, r, Math.PI / 2);
  const bend = [near, far];
  bend.forEach((pts, side) => {
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1]!, pts[i]!];
      const f = k.corner(a, b);
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (side || !window) k.plate(f, [0, 0, w, FLOOR], -1.6, 0, m.shell);
      else window(f, [0, 0, w, FLOOR]);
    }
  });
  // Seen from below, the sheet is folded in, with a hollow to pull it off by.
  const edge = [...near, ...far].map(([x, w]): Pt => [x, W - w]);
  k.plate('bottom', [[FRONT, W], ...edge, [FRONT, 0], [FRONT, W - 142], [357, W - 137], [357, W - 49], [FRONT, W - 44]], -1.6, 0, m.shell);
}

function look(v3: boolean, black = v3): CaseStyle {
  const R = v3 ? 16 : 9;
  /** The V3's window: along the glass side from here, round the corner and across the front to here, and its height. */
  const WIN = { x: 32, u: 91, y0: 95, y1: 229.5 };
  const FINE = { k: 'hex', p: 3.4, open: 0.6 } as const;
  return {
    front1: FRONT - 2,
    trayEnd: 334,
    back: {
      slots: 0,
      vent: { k: 'round', p: 6, open: 0.5 },
      covers: v3 ? { k: 'bars', p: 80, open: 0.3 } : { k: 'square', p: 6.6, open: 0.42 },
      coverMat: v3 ? 'dark' : 'shell',
      vertical: 3,
      vertAt: [98.7, 139, 161.5, 259],
      areas: [{ r: [91, 72.5, 171, 107], p: { k: 'round', p: 6, open: 0.52 } }],
      cuts: [
        { r: [95, 121, 163, 136.5] },
        ...Array.from({ length: 13 }, (_, i): Hole => ({ c: [170.5, 151.5 + i * 7.1], rad: 2.3 })),
        ...[125, 197].map((v): Hole => ({ r: [79.8, v, 82, v + 13] })),
        { r: [152, 63.5, 164, 65.8] },
      ],
      from: 2,
    },
    feet: { len: 41, wid: 44, h: 18, front: v3 ? 27 : 20, rear: 13, side: 4, slope: [4, 15], cap: black ? 'dark' : 'shell' },
    tray: { outline: [[BACK + 3, 70], [334, 70], [334, 208], [209, 208], [206, 211], [195, 237], [190, 241], [BACK + 3, 241]] },
    front(k, _L, o) {
      const { D, W, m } = k;
      wall(k);
      if (!v3) {
        shell(k, R);
        k.plate('front', [R, 0, W - R, FLOOR], -1.6, 0, m.shell);
        const grey = o.colour === 'Grey';
        k.plate('front', hexagon(W / 2, 186, 15.5, 12.2), 0, 0.25, k.paint(grey ? '#d5d7d9' : k.shade(-0.4)), [{ pts: hexagon(W / 2, 186, 14.9, 11.6) }]);
        for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [FRONT, 0, D - R, FLOOR] : [R, 0, D - FRONT, FLOOR], -1.6, 0, m.shell);
        return;
      }
      const lip = k.paint(k.shade(0.45), { metalness: 0.8, roughness: 0.3 });
      const part = (f: Parameters<CaseKit['plate']>[0], [a, , b]: Rect) => {
        k.plate(f, [a, 0, b, WIN.y0], -1.6, 0, m.shell);
        k.plate(f, [a, WIN.y1, b, FLOOR], -1.6, 0, m.shell);
        k.mesh(f, [a, WIN.y0, b, WIN.y1], -2.4, FINE, [], 0, m.dark);
        for (const v of [WIN.y0, WIN.y1]) k.box(f, [a, v - 0.7, b, v + 0.7], -2.6, 0.15, lip);
      };
      shell(k, R, part);
      part('side', [FRONT, 0, D - R, 0]);
      k.box('far', [R, 0, D - FRONT, FLOOR], -1.6, 0, m.shell);
      // The window ends part way across the front, its corners cut off.
      const end: Pt[] = [[R, WIN.y0], [WIN.u - 9, WIN.y0], [WIN.u, WIN.y0 + 9], [WIN.u, WIN.y1 - 9], [WIN.u - 9, WIN.y1], [R, WIN.y1]];
      k.plate('front', [[R, 0], [W - R, 0], [W - R, FLOOR], [R, FLOOR], ...[...end].reverse()], -1.6, 0, m.shell);
      k.mesh('front', end, -2.4, FINE, [], 0, m.dark);
      for (let i = 1; i < end.length; i++) k.plate('front', strip(end[i - 1]!, end[i]!, 1.4), -2.6, 0.15, lip);
      badge(k, 149, 260, 0, m.shell, '#c9cccf', 0.75);
    },
    top: (k, _L, o) => roof(k, o, R),
    bottom: floor,
    sides(k, _L, o) {
      const { D, m } = k;
      const frame = o.colour === 'Grey' ? m.shell : m.inner;
      for (const f of ['side', 'far'] as const) for (const t of [true, false]) rail(k, f, t, frame);
      for (const x of [BACK + 1, 341]) for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [x, 34, x + 10, 249] : [D - x - 10, 34, D - x, 249], -8, -6.6, frame);
      for (const y of [64.5, 244]) screw(k, 'side', 24, y, -6.6, 2.6);
      const panel: Rect = [BACK, 9, FRONT - 1, FLOOR];
      const steel = (f: 'side' | 'far') => {
        const r: Rect = f === 'side' ? panel : [D - panel[2], panel[1], D - panel[0], panel[3]];
        k.slotted(f, r, 0, m.shell, f === 'side' ? weave : mirror(D, weave));
        k.mesh(f, f === 'side' ? [24, 46, 336, 240] : [D - 336, 46, D - 24, 240], -1.4, { k: 'round', p: 1.9, open: 0.45 }, [], 0, m.shell);
        // Folded edges, so the sheet has a thickness where it can be seen.
        for (const [a, b] of [[r[0], r[0] + 1.2], [r[2] - 1.2, r[2]]] as const) k.box(f, [a, r[1], b, r[3]], -6, -0.1, m.shell);
      };
      steel('far');
      if (v3) {
        const c = 9;
        const win: Pt[] = [[FRONT - 1, WIN.y0], [WIN.x + c, WIN.y0], [WIN.x, WIN.y0 + c], [WIN.x, WIN.y1 - c], [WIN.x + c, WIN.y1], [FRONT - 1, WIN.y1]];
        k.plate('side', [[BACK, 9], [FRONT - 1, 9], ...win, [FRONT - 1, FLOOR], [BACK, FLOOR]], -1.6, 0, m.shell);
        k.mesh('side', win, -2.4, FINE, [], 0, m.dark);
        const lip = k.paint(k.shade(0.45), { metalness: 0.8, roughness: 0.3 });
        for (let i = 1; i < win.length; i++) k.plate('side', strip(win[i - 1]!, win[i]!, 1.4), -2.6, 0.15, lip);
      } else if (o.side === 'glass') glassPanel(k, 'side', panel, -4, 0, [17, 27, 16, 26], 3, o.white ? m.shell : m.dark);
      else steel('side');
    },
    inside(k, _L, o) {
      const { m } = k;
      rear(k, o);
      // The power supply hangs in a cage, its lid full of holes, standing between it and the glass side.
      const d = 67.6;
      const holes: Hole[] = [];
      for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) if (!(j === 10 && (i === 5 || i === 14))) holes.push(dot(207.5 + i * 7.2, 107 + j * 7.2, 2.4));
      for (const [x, y] of [[232, 97.5], [246, 97.5], [276, 97.5], [308, 97.5], [232, 194.5], [276, 194.5], [308, 194.5]] as Pt[]) holes.push(dot(x, y, 3.3));
      k.slotted('tray', [198, 92, 326, 201], d, m.inner, holes);
      k.box('tray', [198, 92, 326, 93.2], 40, d, m.inner);
      for (const x of [198, 324.8]) k.box('tray', [x, 92, x + 1.2, 201], 40, d, m.inner);
      k.plate('tray', [188, 94, 198, 199], d - 1.2, d, m.inner, [{ r: [191, 150, 195, 164] }]);
    },
  };
}
const dot = (x: number, y: number, r: number): Hole => pill([x, y], [x, y], r);
/** A thin strip along a line. */
function strip([a, b]: Pt, [c, d]: Pt, w: number): Pt[] {
  const n = Math.hypot(c - a, d - b);
  const [x, y] = [((b - d) / n) * (w / 2), ((c - a) / n) * (w / 2)];
  return [[a + x, b + y], [c + x, d + y], [c - x, d - y], [a - x, b - y]];
}

/** The grey MAX V2 stands on black feet. */
export const NR200P_V2: CaseStyle = { ...look(false), versions: { Grey: look(false, true) } };
export const NR200P_V3 = look(true);
