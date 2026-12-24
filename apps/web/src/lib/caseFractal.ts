/**
 * Fractal Design's Define 7, Meshify, Pop and Epoch cases, drawn as the real thing. The sisters of a line share a drawing
 * and differ in their sizes. Measured from the steel back plate as `d` (mm); the back plate sits `rx` in from the back
 * of the published depth, so a `d` is drawn at d + rx. Sources and guesses in docs/CASE_LOOKS.md.
 */
import type * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Face, Pattern, Rect } from './caseKit';
import { frame, glassPanel, ports, thumb, type BackSpec, type TraySpec } from './caseParts';
import { onBack, plus, sideFrame, type CaseOptions, type CaseStyle } from './caseStyle';

const FINE: Pattern = { k: 'hex', p: 3, open: 0.5 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** The slanted slots of the Define 7 and Meshify 2 lines. */
const WEAVE: Pattern = { k: 'weave', p: 52, q: 84, open: 0.74 };
/** The Pop's triangles. */
const TRI: Pattern = { k: 'tri-up', p: 11, bar: 1.8 };
/** Upright rounded slots, on everything newer. */
const SLOTS: Pattern = { k: 'slot', p: 14, q: 44, open: 0.5 };

/** Fractal's mark, two hooked strokes, h mm tall, its top left corner at (u, v). */
function mark(k: CaseKit, f: Face, u: number, v: number, h: number, d: number, m: THREE.Material) {
  for (const o of [0, 0.5]) k.plate(f, ([[0, 0.24], [0.5, 0], [0.5, 0.17], [0.17, 0.34], [0.17, 0.47], [0, 0.39]] as const).map(([x, y]) => [u + x * h, v + (y + o) * h]), d, d + 0.25, m);
}
/** The faint "Fractal" pressed into a shroud's side. */
function shroudName(k: CaseKit, d0: number, d1: number, h0: number, h1: number) {
  const m = k.paint(k.shade(-0.18), { roughness: 0.7 });
  const h = h1 - h0;
  mark(k, 'side', d0 + k.rx, h0, h, -4.9, m);
  k.text('side', 'Fractal', (d0 + d1) / 2 + k.rx + h * 0.35, (h0 + h1) / 2, h * 0.72, -4.8, { color: k.shade(-0.18), weight: 500, spacing: 0.02 });
}
/** The filter that slides out under the power supply, and a plain floor round it. */
function floorPlate(k: CaseKit, d0: number, d1: number, inset = 0) {
  const { W, rx, m } = k;
  const f: Rect = [rx + 22, 40, rx + 200, W - 30];
  k.plate('bottom', [rx + d0, inset, rx + d1, W - inset], -2, 0, m.shell, [{ r: f, rad: 3 }]);
  k.mesh('bottom', f, -1, SLOTS, [], 3, m.inner);
  k.plate('bottom', [rx + 4, 36, rx + 206, W - 26], 0, 2.2, m.dark, [{ r: [rx + 18, 42, rx + 200, W - 32], rad: 2 }], 2);
  k.mesh('bottom', [rx + 18, 42, rx + 200, W - 32], 1.2, DUST, [], 2, m.dark);
}

/** Glass or steel on the glass side (both are sold), plain steel on the other. */
function panels(k: CaseKit, o: CaseOptions, [d0, h0, d1, h1]: Rect, frit: [number, number, number, number] | null, onlyGlass = false) {
  const { D, rx, m } = k;
  const r: Rect = [d0 + rx, h0, d1 + rx, h1];
  if (o.side === 'solid' && !onlyGlass) k.plate('side', r, -2, 0, m.shell, [], 1);
  else glassPanel(k, 'side', r, -4, 0, frit);
  k.plate('far', [D - r[2], h0, D - r[0], h1], -2, 0, m.shell, [], 1);
}

/** The tray of the Define 7 and Meshify 2 lines, and of the Epoch: a CPU opening, an SSD plate below it. */
const trayOf = (rx: number, cpu: Rect, more: { r: Rect; rad?: number }[] = [], marks: Rect[] = []): TraySpec => {
  const at = ([a, b, c, d]: Rect): Rect => [a + rx, b, c + rx, d];
  return { holes: [{ r: at(cpu), rad: 8 }, ...more.map((q) => ({ ...q, r: at(q.r) }))], marks: marks.map(at) };
};

// ----- Define 7 and Meshify 2 -----

interface Seven {
  rx: number;
  W: number;
  /** Depth of the body, and heights of the floor and the shroud. */
  body: number;
  floor: number;
  sh: number;
  slots: number;
  /** The rear fan's vent [w0, h0, w1, h1]. */
  vent: Rect;
  /** Upright slots: how many, and where. */
  up?: { n: number; r: Rect };
  /** More slanted slots beside the main ones. */
  beside?: Rect;
  /** Where the glass and the shroud's side end. */
  glass: number;
  cover: [number, number];
  /** The plate over the storage space, from here to the front fans. */
  open?: number;
  /** The shroud's top has a cable grommet by the tray and a second vent in front of it. */
  deck?: 1;
  /** Feet [d0, d1] of both pairs. */
  feet: [Rect[0], number][];
  /** Louvred strip [d0, d1] (Define). */
  fins?: [number, number];
  /** Ports' depth and places from the glass side. */
  ports: { d: number; jacks: number[]; reset: number; c: number; power: number; usb: number[] };
  /** Meshify: its front mesh, name plate and top mesh. */
  mesh?: Rect;
  plate?: Rect;
  topMesh?: Rect;
}

/** The Meshify 2's crumpled front, 214 x 413 mm: its corners [across, down, how far they stand out], and triangles between them. */
const CRUMPLE: [number, number, number][] = [
  [0, 0, 0], [72, 9, 4], [122, 0, -2], [214, 0, 0], [39, 32, -4], [182, 27, 5], [136, 60, -3], [213, 65, -2], [72, 89, 5], [142, 102, 3], [214, 77, 2],
  [214, 138, -2], [12, 170, 4], [37, 218, -4], [130, 218, 4], [182, 181, -5], [0, 112, -3], [113, 239, 5], [35, 260, -3], [192, 247, 5], [214, 190, 0], [4, 285, 4],
  [60, 320, 4], [24, 314, -2], [105, 347, -4], [192, 334, 4], [214, 290, -2], [72, 386, 5], [0, 370, -2], [151, 413, 2], [0, 413, 0], [214, 413, 0], [214, 360, -2], [0, 215, -1], [98, 168, -2],
];
const CRUMPLE_TRIS: [number, number, number][] = [
  [0, 1, 4], [0, 4, 16], [1, 2, 6], [1, 6, 4], [4, 6, 8], [2, 3, 5], [2, 5, 6], [5, 7, 6], [3, 7, 5], [6, 7, 10], [6, 10, 9], [6, 9, 8], [9, 10, 11], [4, 8, 16],
  [16, 8, 12], [8, 34, 12], [8, 15, 34], [8, 9, 15], [9, 11, 15], [12, 34, 13], [34, 14, 13], [34, 15, 14], [16, 12, 33], [12, 13, 33], [33, 13, 18], [33, 18, 21],
  [13, 14, 17], [13, 17, 18], [14, 15, 19], [15, 20, 19], [15, 11, 20], [14, 19, 17], [19, 20, 26], [17, 19, 25], [19, 26, 25], [18, 17, 25], [18, 25, 24], [18, 24, 22],
  [18, 22, 21], [21, 22, 23], [21, 23, 28], [23, 22, 27], [23, 27, 28], [22, 24, 27], [24, 25, 29], [24, 29, 27], [25, 26, 32], [25, 32, 29], [32, 31, 29], [27, 29, 30], [28, 27, 30],
];

function seven(s: Seven): CaseStyle {
  const { rx, W } = s;
  const define = !s.mesh;
  const back: BackSpec = {
    slots: s.slots,
    vent: WEAVE,
    ventPts: plus(W, s.vent, 22),
    covers: { k: 'weave', p: 40, q: 40, open: 0.7 },
    ...(s.up ? { vertical: s.up.n, vertAt: onBack(W, s.up.r) } : {}),
    areas: s.beside ? [{ r: onBack(W, s.beside), p: WEAVE, rad: 4 }] : [],
  };
  return {
    front1: s.body - (define ? 14 : 34) + rx,
    back,
    tray: {},
    shroud: {
      top: [
        ...(define && !s.deck ? [] : [{ r: [35 + rx, s.deck ? 66 : 60, 170 + rx, W - 45] as Rect, p: WEAVE, rad: 3 }]),
        ...(s.deck ? [{ r: [203, 36, 328, 62] as Rect, rad: 9, rim: 5.6 }, { r: [272, 84, 368, 158] as Rect, p: WEAVE, rad: 3 }] : []),
      ],
      side: [],
    },
    shroudTo: [s.cover[0] + rx, s.cover[1] + rx],
    front(k, _L, o) {
      const { D, m } = k;
      const f = s.floor;
      if (define) {
        // One brushed door with a notch under it, and the slit the power light shines through.
        const alu = k.paint(o.white ? '#c9ccd0' : '#1b1c1f', { metalness: 0.75, roughness: 0.38 });
        k.plate('front', [0, 0, W, f], -13, -9, m.dark);
        const mid = W / 2;
        k.plate('front', [[0, 0], [mid - 2, 0], [mid - 2, 20], [mid + 2, 20], [mid + 2, 0], [W, 0], [W, f - 2], [W - 28, f - 2], [W - 34, f - 8], [34, f - 8], [28, f - 2], [0, f - 2]], -9, 0, alu);
        // The brush lines: hair-thin strips, some catching more light.
        const light = k.paint(o.white ? '#cfd2d6' : '#1f2023', { metalness: 0.75, roughness: 0.4 });
        for (let u = 3, i = 0; u < W - 3; u += 2.3 + ((i * 7) % 5) * 0.7, i++) k.box('front', [u, Math.abs(u - mid) < 4 ? 21 : 1, u + 0.2 + (i % 3) * 0.15, f - 9], 0, 0.04, light);
        mark(k, 'front', 12, f - 45, 24, 0.05, k.paint(o.white ? '#b6b9be' : '#303136', { metalness: 0.6, roughness: 0.5 }));
        k.box('front', [6, f - 7, W - 6, f], -12, -9.5, m.dark);
      } else {
        // A dark frame bevelled in to the crumpled mesh, its corners cut, the shell's edge round it.
        const [a, b, c, d] = s.mesh!;
        const cut = (n: number, t: number, l: number): [number, number][] => [[t + n, n], [W - t - n, n], [W - n, t + n], [W - n, f - l], [W - n - 20, f - n - 1], [n + 20, f - n - 1], [n, f - l], [n, t + n]];
        const face: [number, number][] = [[a + 7, b], [c - 7, b], [c, b + 7], [c, d - 22], [c - 22, d], [a + 22, d], [a, d - 22], [a, b + 7]];
        const hole = [{ pts: face.map(([u, v]) => [u + (u < W / 2 ? -1 : 1), v + (v < f / 2 ? -1 : 1)] as [number, number]) }];
        k.plate('front', [0, 1, W, f], -34, -14, m.shell, [{ pts: cut(3.4, 6, 34) }], 2);
        k.plate('front', cut(0, 6, 34), -14, -4, m.shell, [{ pts: cut(3.4, 6, 34) }]);
        for (const w of [0, W]) k.quad([[D - 14, f - 35, w], [D - 14, f, w], [D - 3.5, f - 0.5, w ? W - 20 : 20], [D - 3.5, f - 35, w]], m.shell);
        k.plate('front', cut(3.4, 6, 34), -12, -3, m.dark, hole);
        k.plate('front', cut(1.2, 6, 34), -4, 0, m.shell, [{ pts: cut(5, 6, 36) }]);
        k.box('front', [30, f - 5, W - 30, f], -34, -6, m.trim);
        const [sx, sy] = [(c - a) / 214, (d - b) / 413];
        const at = (i: number): [number, number, number] => [a + CRUMPLE[i]![0] * sx, b + CRUMPLE[i]![1] * sy, -11 + CRUMPLE[i]![2] * 1.15];
        k.facets('front', CRUMPLE_TRIS.map((t) => t.map(at)), { k: 'hex', p: 2.6, open: 0.36 }, face, o.white ? m.shell : m.trim);
        const [e, g, h, i] = s.plate!;
        const silver = k.paint('#c9ccd0', { metalness: 0.7, roughness: 0.35 });
        k.plate('front', [[e, g], [h, g], [h, i - 9], [h - 9, i], [e, i]], -5, -1.5, silver);
        const ink = k.paint('#2a2b2f');
        mark(k, 'front', e + 6, g + 3.4, i - g - 7, -1.45, ink);
        k.text('front', 'Fractal', e + 33.5, (g + i) / 2, 7.6, -1.35, { color: '#2a2b2f', weight: 600, spacing: 0.01 });
      }
      // The steel front of the frame, open where the fans are.
      const x = s.cover[1] + rx - D;
      k.plate('front', [6, 14, W - 6, f - 8], x, x + 1.5, m.inner, [{ r: [36, 30, W - 45, f - 24], rad: 8 }]);
    },
    top(k) {
      const { D, m } = k;
      const z = (w: number) => W - w;
      const p = s.ports;
      const at = p.d + rx;
      if (s.topMesh) {
        const [w0, d0, w1, d1] = s.topMesh;
        const r: Rect = [d0 + rx, z(w1), d1 + rx, z(w0)];
        k.plate('top', [rx, 6, D - 34, W - 6], -3, 0, m.shell, [{ r, rad: 4 }], 2);
        k.plate('top', [D - 34, 6, D - 2, W - 6], -3, 0, m.shell, [], 2);
        for (const v of [0, W - 6]) k.taper('top', [rx, v, D - 34, v + 6], [rx, v ? v : 5, D - 34, v ? v + 1 : 6], -6, -0.05, m.shell);
        k.mesh('top', r, -0.7, FINE, [], 4);
        k.plate('top', [rx - 5, W / 2 - 38, rx + 3, W / 2 + 38], -11, -4, m.dark, [], 2);
      } else {
        k.plate('top', [rx, 0, D - 13, W], -3, 0, m.shell);
        for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [rx, 0, D - 13, 10.5] : [13, 0, D - rx, 10.5], -2, -0.05, m.shell);
      }
      ports(k, 'top', 'v', at, [...p.jacks.map((w) => ['jack', z(w)] as ['jack', number]), ['c', z(p.c)]]);
      ports(k, 'top', 'v', at, p.usb.map((w, i) => [i > 1 ? 'usb3' : 'usb', z(w)] as ['usb', number]), 0, define);
      if (define) {
        k.disc('top', at, z(p.reset), 2.6, 0, 0.3, m.dark);
        k.disc('top', at, z(p.power), 11, 0, 0.4, m.dark);
        k.disc('top', at, z(p.power), 10, 0.4, 1.4, m.metal);
        k.disc('top', at, z(p.power), 4, 1.4, 1.5, m.trim);
      } else {
        k.plate('top', [at - 8, z(p.power) - 8, at + 8, z(p.power) + 8], 0, 1, m.trim, [], 1.5);
        k.plate('top', [at - 3.4, z(p.reset) - 3.4, at + 3.4, z(p.reset) + 3.4], 0, 0.6, m.trim, [], 1);
      }
      for (const w of [...p.jacks, p.c, ...p.usb]) k.box('top', [at + 10, z(w) - 1.4, at + 11, z(w) + 1.4], 0, 0.1, m.logo);
    },
    bottom(k) {
      const { m } = k;
      floorPlate(k, 0, s.body - 14);
      for (const [d0, d1] of s.feet)
        for (const v of [6, W - 6 - 42]) {
          // Blocks sloping in towards the middle of the case.
          const low: Rect = d0 < s.body / 2 ? [d0 + rx + 2, v + 2, d1 + rx - 14, v + 38] : [d0 + rx + 14, v + 2, d1 + rx - 2, v + 38];
          k.taper('bottom', [d0 + rx, v, d1 + rx, v + 42], low, 0, k.H - k.floor - 3, m.dark);
          k.box('bottom', [low[0] + 1, low[1] + 1, low[2] - 1, low[3] - 1], k.H - k.floor - 3, k.H - k.floor, m.rubber);
        }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const f = s.floor;
      const end = s.glass + rx;
      sideFrame(k, end + (s.fins ? 2 : 0), [rx + 14, 26, end - 10, f - 26]);
      panels(k, o, [0, 11, s.glass, f - 12], null);
      for (const q of ['side', 'far'] as const) {
        const band = (a: number, b: number): Rect => (q === 'side' ? [a, 0, b, 0] : [D - b, 0, D - a, 0]);
        const put = (a: number, b: number, h0: number, h1: number, d0: number, d1: number, mt: THREE.Material) => {
          const [u0, , u1] = band(a, b);
          k.box(q, [u0, h0, u1, h1], d0, d1, mt);
        };
        put(rx, s.fins ? D - 13 : end, f - 11.5, f, -2, 0, m.shell);
        if (s.fins) {
          // The louvred strip beside the door: short level fins over a dark slot, air for the front fans.
          const [a, b] = [s.fins[0] + rx, s.fins[1] + rx];
          put(end, a, 11, f - 11, -3, -0.2, m.shell);
          put(b, D - 13, 11, f - 11, -3, -0.2, m.shell);
          put(a, b, 11, f - 11, -14, -13, m.dark);
          const n = Math.round((f - 30) / 12.4);
          for (let i = 0; i <= n; i++) {
            const v = 14 + ((f - 30) * i) / n;
            put(a, b, v, v + 3, -13, -0.3, m.shell);
          }
        } else {
          // The front's shell reaches back over the frame.
          put(end, D - 14, 1, f, -3, 0, m.shell);
        }
      }
    },
    inside(k, L, o) {
      const { m } = k;
      const end = s.cover[0] + rx - 4;
      if (s.open) {
        // The open layout: a flat plate over the storage space, on a rib beside the board.
        const x = s.open + rx;
        k.box('tray', [x - 9, 22, x - 1, s.sh], 0, 5, m.inner);
        k.box('tray', [x - 1, 22, x + 1, s.sh], 0, 0.6, m.dark);
        k.plate('tray', [x + 1, 22, end, s.sh], 0, 3, m.inner, [], 2);
        frame(k, 'tray', [x + 12, 44, end - 8, s.sh - 12], 1, 3, 3.6, m.inner);
      }
      if (L.shroud && o.rad !== 'front' && o.rad !== 'bottom') {
        if (define) shroudName(k, 32, 95, s.sh + 10, s.sh + 28);
        else shroudName(k, 32, 95, s.sh + 12, s.sh + 28);
      } else if (L.shroud) shroudName(k, 32, 95, s.sh + 11, s.sh + 28);
      frameScrews(k, s.sh + 52, [28, W - 46]);
      // The clips that hold the side panels, at the top corners of the back.
      for (const u of [8, W - 30]) k.plate('back', [u, 16, u + 22, 38], 0, 3, m.dark, [{ r: [u + 5, 21, u + 17, 33], rad: 2 }], 5);
    },
  };
}

const D7_PORTS = { d: 512, jacks: [52, 65], reset: 78, c: 92, power: 127, usb: [165, 177, 190, 203] };

// ----- Pop Air and Pop 2 -----

/** Flat-topped hexagons s mm a side pressed into a sheet, `up` mm deep: a level crease across each ('fold'), or three slanting faces ('cube'). */
function honeycomb([a, b, c, d]: Rect, s: number, up: number, kind: 'fold' | 'cube', d0: number): [number, number, number][][] {
  const h = (s * Math.sqrt(3)) / 2;
  const out: [number, number, number][][] = [];
  for (let i = -1, u = a; u < c + s; i++, u = a + i * s * 1.5)
    for (let v = b + (i % 2 ? h : 0); v < d + h; v += 2 * h) {
      const P = (x: number, y: number, z: number): [number, number, number] => [u + x * s, v + y * h, d0 + z * up];
      if (kind === 'fold') {
        const [l, r] = [P(-0.5, 0, 1), P(0.5, 0, 1)];
        out.push([P(-0.5, -1, 0), P(0.5, -1, 0), r, l], [l, r, P(0.5, 1, 0), P(-0.5, 1, 0)], [P(-1, 0, 0), P(-0.5, -1, 0), l], [P(-1, 0, 0), l, P(-0.5, 1, 0)], [P(1, 0, 0), r, P(0.5, -1, 0)], [P(1, 0, 0), P(0.5, 1, 0), r]);
      } else {
        const o = P(0, 0, 1);
        const [l, tr, br] = [P(-1, 0, 0.5), P(0.5, -1, 0.5), P(0.5, 1, 0.5)];
        out.push([l, P(-0.5, -1, 0), tr, o], [l, o, br, P(-0.5, 1, 0)], [o, tr, P(1, 0, 0), br]);
      }
    }
  return out;
}
const corners = ([a, b, c, d]: Rect): [number, number][] => [[a, b], [c, b], [c, d], [a, d]];

/** The small cloth tag at the front's tray-side edge. */
function tag(k: CaseKit, h0: number, h1: number) {
  const { m } = k;
  k.box('far', [4, h0, 10, h1], 0, 4.5, m.rubber);
  k.box('front', [k.W, h0, k.W + 4.5, h1], -10, -4, m.rubber);
  mark(k, 'front', k.W + 0.6, h0 + 3, (h1 - h0) * 0.4, -3.95, m.logo);
}

interface Pop {
  rx: number;
  W: number;
  body: number;
  floor: number;
  sh: number;
  /** Where the drawer starts, and where the glass ends downwards. */
  drawer: number;
  glass: [number, number];
  slots: number;
  vent: Rect;
  beside: Rect;
  /** Where the tray steps back in front of the cable slot, and the heights of the loops for ties on that front part. */
  step: number;
  loops: number[];
  /** Filter in the roof [w0, d0, w1, d1]. */
  filter: Rect;
  portsW: number;
  /** Blanked USB-C, USB-A, USB-A, microphone, headphone, light button, power bar (d). */
  portsD: [number, number, number, number, number, number, number];
  /** Length of the front feet, and of the rear ones. */
  feet: [number, number];
}
function pop(s: Pop): CaseStyle {
  const { rx, W } = s;
  const inner = s.body - 51;
  return {
    front1: inner + rx,
    back: {
      slots: s.slots,
      slotW: 92,
      vent: TRI,
      ventPts: plus(W, s.vent, 13),
      covers: { k: 'tri-up', p: 8.6, bar: 1.6 },
      areas: [{ r: onBack(W, s.beside), p: TRI, rad: 2 }],
      screws: [18, s.glass[1] - 14],
      screwLen: 11,
    },
    tray: {},
    shroud: { top: [{ r: [28 + rx, W - 120, 150 + rx, W - 60], p: { k: 'diag', p: 9, open: 0.55 }, rad: 2 }], side: [] },
    front(k, _L, o) {
      const { D, m } = k;
      const f = s.floor;
      const r: Rect = [0.5, 0.5, W - 0.5, s.drawer - 1];
      // Hexagons pressed into fine mesh, over the whole width.
      k.facets('front', honeycomb(r, 23, 2.6, 'fold', -5), { k: 'hex', p: 2.4, open: 0.36 }, corners(r), o.white ? m.shell : m.trim);
      k.plate('front', [0, 0, W, s.drawer - 1], inner + rx - D, -6, m.shell, [{ r: [3, 3, W - 3, s.drawer - 4] }], 1);
      // The drawer's plain front, cut out between the feet.
      k.plate('front', [[0, s.drawer], [W, s.drawer], [W, k.H - 2], [W - 22, k.H - 2], [W - 32, f - 1], [32, f - 1], [22, k.H - 2], [0, k.H - 2]], -46, 0, m.shell);
      k.box('front', [1, s.drawer - 1.4, W - 1, s.drawer], -20, -2, m.dark);
      k.plate('front', [4, 4, W - 4, s.drawer - 4], inner + rx - D, inner + rx - D + 1.5, m.inner, [{ r: [38, 14, W - 38, s.drawer - 16], rad: 6 }]);
      tag(k, s.drawer - 4, s.drawer + 24);
    },
    top(k) {
      const { D, m } = k;
      const [w0, d0, w1, d1] = s.filter;
      const r: Rect = [d0 + rx, W - w1, d1 + rx, W - w0];
      k.plate('top', [rx, 0, D - 3, W], -2, 0, m.shell, [{ r, rad: 4 }], 1);
      k.plate('top', r, -0.8, 0.5, m.dark, [{ r: [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], rad: 2 }], 4);
      k.mesh('top', [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3], 0.1, { k: 'hex', p: 2.6, open: 0.45 }, [], 2, m.shell);
      const at = W - s.portsW;
      const [c, a1, a2, mic, hp, lamp, bar] = s.portsD.map((d) => d + rx) as Pop['portsD'];
      k.plate('top', [c - 6, at - 2.4, c + 6, at + 2.4], 0, 0.3, m.trim, [], 2.4);
      ports(k, 'top', 'u', at, [['usb3', a1], ['usb3', a2], ['jack', mic], ['jack', hp], ['reset', lamp, 6]]);
      k.plate('top', [bar - 9, at - 2.8, bar + 9, at + 2.8], 0, 0.8, k.paint('#cfe6f2', { emissive: '#7cc4e6', emissiveIntensity: 0.5 }), [], 2.8);
      k.text('top', 'Fractal | Pop Air', c + 12, at - 7, 2.6, 0.1, { weight: 600, spacing: 0.02 });
    },
    bottom(k) {
      const { D, m } = k;
      floorPlate(k, 0, s.body - 46);
      // Feet run on down from the side panels, the front pair with the drawer's front.
      const h = k.H - k.floor;
      for (const [d0, d1, slope] of [[rx, rx + s.feet[1], 1], [D - s.feet[0], D - 46, -1]] as const)
        for (const v of [0, W - 32]) {
          k.taper('bottom', [d0, v, d1, v + 32], [d0 + (slope < 0 ? 12 : 0), v, d1 - (slope > 0 ? 12 : 0), v + (v ? 32 : 22)], 0, h - 2, m.shell);
          k.box('bottom', [d0 + 14, v + 6, d1 - 14, v + 20], h - 2, h, m.rubber);
        }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      const [d1, h1] = s.glass;
      sideFrame(k, inner + rx, [rx + 18, 16, inner + rx - 6, h1 - 12]);
      const band = 32;
      glassPanel(k, 'side', [rx, 0.5, d1 + rx, h1], -4, 0, [16, 30, d1 - inner + 3, band]);
      k.plate('far', [D - d1 - rx, 0.5, D - rx, h1], -2, 0, m.shell);
      for (const f of ['side', 'far'] as const) {
        const at = (a: number, b: number): [number, number] => (f === 'side' ? [a, b] : [D - b, D - a]);
        const [a, b] = at(rx, D - 46);
        k.box(f, [a, h1 + 0.8, b, s.floor], -2, 0, m.shell);
        const [c, e] = at(d1 + rx, D - 5);
        k.box(f, [c, 0, e, s.drawer], -2, 0, m.shell);
      }
    },
    inside(k) {
      const { m } = k;
      const x = s.step;
      // The step in the tray in front of the cable slot, and the tie loops on the front part.
      k.box('tray', [x + 1, 6, x + 3, s.sh], -1, 3, m.inner);
      for (const v of s.loops) k.plate('tray', [x + 40, v, x + 90, v + 13], 0, 3, m.inner, [{ r: [x + 46, v + 5, x + 84, v + 13] }], 3);
      shroudName(k, 40, 90, s.sh + 2.5, s.sh + 13);
      // The hood over the slot screws, and the handle of the side panel.
      k.box('back', [2, 66, 8, 140], 0, 9, m.dark);
    },
  };
}

/** The box over the slot screws on the newer cases [w0, h0, w1, h1], its outer edge sloping. */
function screwBox(k: CaseKit, [w0, h0, w1, h1]: Rect, deep = 14) {
  const r = onBack(k.W, [w0, h0, w1, h1]);
  k.taper('back', r, [r[0] + 2, r[1] + 2, r[2] - 12, r[3] - 2], 0, deep, k.m.shell);
}
/** The thumbscrews of the power supply's frame, which with the panels' own make up the published depth behind the back plate. */
const frameScrews = (k: CaseKit, h: number, w: [number, number]) => w.forEach((q) => thumb(k, 'back', k.W - q, h, k.rx - 1));
/** The Meshify 3's front: a chamfered frame round folded fine mesh, on a base with two feet; the fan wall behind it stands `wall` from the back. */
function m3Front(k: CaseKit, o: CaseOptions, wall: number) {
  const { W, D, H, m } = k;
  // The same design on both sizes: 229 x 507 mm, and 245 x 515 mm for the XL.
  const h = H - 507;
  const cut = (n: number): [number, number][] => [[28 + n, n], [W - 28 - n, n], [W - n, 28 + n], [W - n, 440 + h], [W - 26 - n, 478 + h - n], [26 + n, 478 + h - n], [n, 440 + h], [n, 28 + n]];
  const [a, b, c, d] = [20, 12, W - 19, 465 + h];
  const face: [number, number][] = [[a + 14, b], [c - 14, b], [c, b + 34], [c, d - 26], [c - 24, d], [a + 24, d], [a, d - 26], [a, b + 34]];
  k.plate('front', cut(0), -48, -3, m.shell, [{ pts: cut(8) }]);
  k.plate('front', cut(3), -10, -2, m.dark, [{ pts: face.map(([u, v]) => [u + (u < W / 2 ? -1 : 1), v + (v < 230 ? -1 : 1)] as [number, number]) }]);
  k.plate('front', cut(1), -3, 0, m.shell, [{ pts: cut(5) }]);
  // Large, shallow folds.
  const v = ([[a, b, 0], [c, b, 0], [a, d, 0], [c, d, 0], [a, 195, 3], [c, 60, -2], [c, 178, 3], [a, 95, -3], [66, 150, 4], [190, 95, 4], [150, 200, -3], [62, 262, -3], [c, 290, -2], [120, 330, 4], [a, 330, 2], [186, 385, 4], [66, 400, -2], [115, 60, 4]] as [number, number, number][]).map(([x, y, z]): [number, number, number] => [x === c ? x : x === a ? x : (x * W) / 229, y === d ? y : (y * H) / 507, z]);
  const t = [[0, 1, 17], [0, 17, 7], [1, 5, 17], [17, 5, 9], [7, 17, 8], [17, 9, 8], [7, 8, 4], [5, 6, 9], [8, 9, 10], [9, 6, 10], [4, 8, 11], [8, 10, 11], [4, 11, 14], [11, 10, 13], [10, 6, 12], [10, 12, 13], [14, 11, 16], [11, 13, 16], [13, 12, 15], [13, 15, 16], [12, 3, 15], [14, 16, 2], [16, 15, 3], [16, 3, 2]];
  k.facets('front', t.map((q) => q.map((i): [number, number, number] => [v[i]![0], v[i]![1], -8 + v[i]![2]])), { k: 'hex', p: 2.6, open: 0.36 }, face, o.white ? m.shell : m.trim);
  mark(k, 'front', 42, 411 + h, 27, -2.2, m.dark);
  // The base: two feet with a wide gap between them.
  k.plate('front', [[0, 462 + h], [26, 478 + h], [W - 26, 478 + h], [W, 462 + h], [W, H - 3], [W - 40, H - 3], [W - 56, H - 18], [56, H - 18], [40, H - 3], [0, H - 3]], -46, -1, m.shell);
  k.plate('front', [6, 30, W - 6, 470 + h], wall - D, wall + 2 - D, m.inner, [{ r: [36, 36, W - 36, 462 + h], rad: 8 }]);
}
/** Its roof, open mesh from x0 to x1 and the bar with the ports in front; the ports are given from the middle: jack, USB, button, USB, USB-C. */
function m3Top(k: CaseKit, x0: number, x1: number, at: number, p: [number, number, number, number, number]) {
  const { W, D, m } = k;
  // A roof peaked like a tray turned over: flat mesh, its long sides sloping 25 mm down, and a smooth bar in front.
  const r: Rect = [x0, 26, x1, W - 26];
  k.mesh('top', r, -0.4, { k: 'round', p: 3, open: 0.5 });
  for (const g of [0, 1]) {
    const e = (d: number, w: number, h: number): [number, number, number] => [d, h, g ? w : W - w];
    k.quad([e(x1, 26, 0.4), e(D - 3, 26, 0.4), e(D - 3, 0.5, 24), e(x1, 0.5, 24)], m.shell);
    k.facets(g ? 'side' : 'far', [g ? [[x0, 24, -0.4], [x1, 24, -0.4], [x1, 0.4, -26], [x0, 0.4, -26]] : [[D - x1, 24, -0.4], [D - x0, 24, -0.4], [D - x0, 0.4, -26], [D - x1, 0.4, -26]]], { k: 'round', p: 3, open: 0.5 }, g ? corners([x0, 0, x1, 25]) : corners([D - x1, 0, D - x0, 25]));
  }
  k.plate('top', [x1, 26, D - 3, W - 26], -2, 0, m.shell);
  k.plate('back', [[0, 25], [26, 0.6], [W - 26, 0.6], [W, 25]], -1.5, 0, m.shell);
  for (const v of [40, W - 44]) k.box('top', [x0 + 6, v, x1 - 4, v + 4], -24, -22, m.inner);
  const c = W / 2;
  ports(k, 'top', 'v', at, [['jack', c + p[0]], ['usb', c + p[1]], ['usb', c + p[3]], ['c', c + p[4]]]);
  k.disc('top', at, c + p[2], 10, 0, 1, m.trim);
  k.ring('top', at, c + p[2], 9.4, 0.6, 1, m.logo);
  k.plate('top', [x0 - 6, W / 2 - 11, x0 + 4, W / 2 + 11], -16, -3, m.dark, [], 2);
}

/** The recessed plate's raised edge on the back. */
const recess = (k: CaseKit, r: Rect) => frame(k, 'back', onBack(k.W, r), 2, 0, 1.4, k.m.shell);

export const FRACTAL: Record<Extract<CaseLookId, `define-7${string}` | `meshify-${string}` | `pop-${string}` | 'epoch'>, CaseStyle> = {
  'define-7': seven({
    rx: 14, W: 240, body: 533, floor: 452, sh: 352, slots: 7,
    vent: [12, 48, 150, 185], up: { n: 2, r: [33, 240, 77, 345] },
    glass: 490, cover: [457, 486], open: 314, deck: 1, feet: [[50, 95], [420, 465]], fins: [497, 517], ports: D7_PORTS,
  }),
  'define-7-compact': seven({
    rx: 12, W: 210, body: 415, floor: 451, sh: 352, slots: 7,
    vent: [10, 48, 128, 182], beside: [7, 190, 63, 355],
    glass: 375, cover: [338, 368], feet: [[50, 85], [312, 345]], fins: [380, 400], ports: { d: 393, jacks: [63, 76], reset: 50, c: 90, power: 117, usb: [145, 158, 172, 187] },
  }),
  'define-7-xl': seven({
    rx: 14, W: 240, body: 590, floor: 544, sh: 445, slots: 9,
    vent: [11, 93, 146, 233], up: { n: 3, r: [11, 330, 75, 437] },
    glass: 550, cover: [502, 531], open: 365, feet: [[52, 92], [480, 520]], fins: [555, 575], ports: { ...D7_PORTS, d: 570 },
  }),
  'meshify-2': seven({
    rx: 11, W: 240, body: 531, floor: 451, sh: 352, slots: 7,
    vent: [12, 48, 148, 185], up: { n: 2, r: [33, 240, 77, 345] },
    glass: 494, cover: [455, 485], open: 314, deck: 1, feet: [[50, 97], [418, 463]], ports: { d: 517, jacks: [66, 81], reset: 141, c: 97, power: 121, usb: [157, 177] },
    mesh: [13, 12, 227, 425], plate: [11, 362, 74, 383], topMesh: [35, 28, 220, 485],
  }),
  'meshify-2-compact': seven({
    rx: 12, W: 210, body: 412, floor: 452, sh: 350, slots: 7,
    vent: [10, 48, 130, 182], beside: [6, 190, 62, 353],
    glass: 375, cover: [337, 366], feet: [[50, 95], [303, 345]], ports: { d: 398, jacks: [57, 73], reset: 132, c: 88, power: 112, usb: [148, 168] },
    mesh: [14, 12, 196, 423], plate: [13, 362, 76, 382], topMesh: [30, 28, 195, 370],
  }),

  'meshify-3-xl': {
    front1: 508,
    trayEnd: 336,
    back: {
      slots: 7,
      slotW: 98,
      from: 27,
      vent: SLOTS,
      ventPts: [[99, 83], [228, 83], [228, 378], [203, 378], [203, 228], [99, 228]],
      covers: { k: 'bars', p: 7.4, open: 0.56 },
    },
    tray: {},
    shroud: { top: [{ r: [30, 90, 205, 220], p: { k: 'diag', p: 9, open: 0.5 }, rad: 2 }], side: [] },
    front: (k, _L, o) => m3Front(k, o, 484),
    top: (k) => m3Top(k, 0, 492, 530, [47, 26, 0, -26, -47]),
    bottom(k) {
      const { W, D, H, m } = k;
      floorPlate(k, 0, 520);
      const h = H - k.floor;
      for (const [d0, d1, back] of [[0, 63, 1], [D - 76, D - 48, 0]] as const)
        for (const v of [0, W - 46]) {
          k.taper('bottom', [d0, v, d1, v + 46], [d0 + (back ? 3 : 14), v + (v ? 12 : 0), d1 - (back ? 34 : 0), v + (v ? 46 : 34)], 0, h - 3, m.shell);
          k.box('bottom', [d0 + (back ? 6 : 16), v + (v ? 16 : 6), d1 - (back ? 37 : 3), v + (v ? 40 : 30)], h - 3, h, m.rubber);
        }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 508, [16, 42, 506, 455], 6, 25);
      glassPanel(k, 'side', [0, 28, 546, 468], -4, 0, [16, 18, 48, 28]);
      // Steel with a band of mesh beside the side fans.
      const band: Rect = [D - 481, 30, D - 328, 466];
      k.plate('far', [D - 546, 28, D, 468], -2, 0, m.shell, [{ r: band }]);
      k.mesh('far', band, -1, FINE);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [0, 469, D - 46, 489] : [46, 469, D, 489], -2, 0, m.shell);
    },
    inside(k) {
      const { W, m } = k;
      // The plate for the side fans, level with the tray, and what hides its cables.
      const fans = [109, 249, 389];
      k.plate('tray', [336, 41, 484, 461], -3, -1.5, m.inner, fans.map((v) => ({ c: [409.5, v] as [number, number], rad: 67 })));
      for (const v of fans) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) k.disc('tray', 409.5 + a * 62.25, v + b * 62.25, 3, -1.5, 0, m.dark);
      // Smooth covers over the cable openings, the lower one with the mark.
      for (const [d0, h0, h1] of [[254, 85, 239.5], [248, 242, 390.6]] as const) {
        k.plate('tray', [d0, h0, 290, h1], 0, 20, m.shell, [], 3);
        k.quad([[290, h0 + 3, k.trayZ + 20], [316, h0 + 3, k.trayZ + 3], [316, h1 - 3, k.trayZ + 3], [290, h1 - 3, k.trayZ + 20]], m.shell, true);
      }
      // The hatch over the upper one, for the processor's power cable.
      k.plate('tray', [254, 49, 313, 83], 0, 3, m.inner, [{ r: [269, 65, 293, 76], rad: 2 }], 6);
      mark(k, 'tray', 273, 358, 17, 20, k.paint(k.shade(-0.25)));
      // In front of the power supply the shroud slopes down to a low shelf.
      const z1 = W - 5;
      k.quad([[282, 397, k.trayZ], [282, 397, z1], [338, 417, z1], [338, 417, k.trayZ]], m.shell, true);
      k.plate('top', [338, k.trayZ, 484, z1], -418.5, -417, m.shell);
      k.plate('side', [[282, 397], [295, 399], [330, 414], [345, 417], [506, 417], [506, k.floor - 3], [282, k.floor - 3]], -6.5, -5, m.shell);
      shroudName(k, 18, 71, 407, 424);
      recess(k, [11, 74, 232, 395]);
      // The cover over the slots' screws.
      k.taper('back', [153, 235, 190, 384], [155, 237, 176, 382], 0, 11, m.shell);
      for (const u of [18, W - 18]) thumb(k, 'back', u, 443, 8);
      for (const v of [89, 235, 481]) k.box('back', [W - 25, v - 5, W - 13, v + 5], 0, 2.4, m.rubber);
    },
  },
  'meshify-3': {
    front1: 340 + 19 - 2,
    back: {
      slots: 7,
      slotW: 98,
      from: 25,
      vent: SLOTS,
      ventPts: [[99, 75], [209, 75], [209, 365], [184, 365], [184, 220], [99, 220]],
      covers: { k: 'bars', p: 7.4, open: 0.56 },
    },
    tray: {},
    shroud: { top: [{ r: [30, 90, 180, 205], p: { k: 'diag', p: 9, open: 0.5 }, rad: 2 }], side: [] },
    front: (k, _L, o) => m3Front(k, o, 366 + 19),
    top: (k) => m3Top(k, 19, 362 + 19, 394 + 19, [39.5, 19.5, -8.5, -35.5, -57.5]),
    bottom(k) {
      const { W, D, H, m } = k;
      floorPlate(k, 0, 368);
      const h = H - k.floor;
      for (const [d0, d1, back] of [[19, 79, 1], [D - 64, D - 46, 0]] as const)
        for (const v of [0, W - 42]) {
          k.taper('bottom', [d0, v, d1, v + 42], [d0 + (back ? 0 : 6), v + (v ? 12 : 0), d1 - (back ? 22 : 0), v + (v ? 42 : 30)], 0, h - 3, m.shell);
          k.box('bottom', [d0 + 8, v + (v ? 16 : 6), d1 - (back ? 26 : 4), v + (v ? 36 : 26)], h - 3, h, m.rubber);
        }
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 366 + 19, [19 + 14, 42, 340 + 19, 455], 6, 25);
      glassPanel(k, 'side', [19, 24, 405 + 19, 459], -4, 0, [16, 18, 48, 28]);
      k.plate('far', [D - 405 - 19, 24, D - 19, 459], -2, 0, m.shell);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [19, 460, D - 46, 480] : [46, 460, D - 19, 480], -2, 0, m.shell);
    },
    inside(k) {
      const { W, m } = k;
      const x = (d: number) => d + 19;
      // Smooth covers over the cable openings, the lower one with the mark.
      for (const [h0, h1] of [[65, 230], [233, 368]] as const) {
        k.plate('tray', [x(255), h0, x(286), h1], 0, 20, m.shell, [], 3);
        k.quad([[x(286), h0 + 3, k.trayZ + 20], [x(308), h0 + 3, k.trayZ + 3], [x(308), h1 - 3, k.trayZ + 3], [x(286), h1 - 3, k.trayZ + 20]], m.shell, true);
      }
      mark(k, 'tray', x(268), 338, 13, 20, k.paint(k.shade(-0.25)));
      // In front of the power supply the shroud slopes down to a low shelf.
      const z1 = W - 5;
      k.quad([[x(185), 381, k.trayZ], [x(185), 381, z1], [x(285), 410, z1], [x(285), 410, k.trayZ]], m.shell, true);
      k.plate('top', [x(285), k.trayZ, x(338), z1], -411.5, -410, m.shell);
      k.plate('side', [[x(185), 381], [x(210), 384], [x(262), 405], [x(285), 410], [x(338), 410], [x(338), k.floor - 3], [x(185), k.floor - 3]], -6.5, -5, m.shell);
      shroudName(k, 20, 75, 388, 402);
      recess(k, [10, 58, 218, 382]);
      screwBox(k, [42, 228, 80, 381]);
      frameScrews(k, 434, [22, 184]);
      for (const v of [104, 243, 460]) k.box('back', [6, v - 5, 18, v + 5], 0, 2.4, m.rubber);
    },
  },

  'pop-air': pop({
    rx: 13, W: 215, body: 461, floor: 437, sh: 336, drawer: 335, glass: [455, 383], slots: 7,
    vent: [13, 35, 125, 175], beside: [17, 180, 60, 327], step: 307.7, loops: [120, 195],
    filter: [20, 15, 198, 310], portsW: 200, portsD: [328, 350, 373, 391, 405, 419, 440], feet: [63, 60],
  }),
  'pop-mini-air': pop({
    rx: 13, W: 215, body: 419, floor: 376, sh: 276, drawer: 274, glass: [413, 321], slots: 4,
    vent: [15, 30, 125, 165], beside: [18, 172, 62, 265], step: 294.8, loops: [],
    filter: [21, 30, 205, 286], portsW: 200, portsD: [298, 322, 344, 361, 375, 389, 408], feet: [69, 62],
  }),
  'pop-xl-air': pop({
    rx: 13, W: 230, body: 509, floor: 503, sh: 402, drawer: 401, glass: [503, 448], slots: 8,
    vent: [15, 72, 150, 208], beside: [20, 214, 78, 395], step: 333.5, loops: [85, 159, 276, 349],
    filter: [28, 20, 218, 318], portsW: 217, portsD: [372, 395, 417, 433, 447, 461, 480], feet: [64, 60],
  }),

  'pop-2-air': {
    front1: 410 + 15,
    back: {
      slots: 7,
      slotW: 100,
      vent: SLOTS,
      ventPts: [[87, 31], [203, 31], [203, 328], [185, 328], [185, 173], [87, 173]],
      covers: { k: 'bars', p: 7.4, open: 0.56 },
      screws: [16, 366],
      screwLen: 11,
    },
    tray: {},
    shroud: { top: [{ r: [35, 90, 155, 185], p: { k: 'diag', p: 9, open: 0.55 }, rad: 2 }], side: [] },
    front(k, _L, o) {
      const { W, D, H, m } = k;
      const r: Rect = [9, 9, W - 10, 432];
      k.plate('front', [0, 0, W, 436], -53, -6, m.shell, [{ r: [3, 3, W - 3, 433] }], 1);
      k.plate('front', [0, 0, W, 436], -6, 0, m.shell, [{ r: [r[0] - 2, r[1] - 2, r[2] + 2, r[3] + 2], rad: 2 }], 1);
      k.facets('front', honeycomb(r, 27, 3.6, 'cube', -9), { k: 'hex', p: 2.6, open: 0.36 }, corners(r), o.white ? m.shell : m.trim);
      frame(k, 'front', r, 1.6, -8, -3, m.dark);
      // The slanted skirt with its wide arch, a little shinier.
      const skirt = k.paint(k.shade(0.1), { roughness: 0.35, metalness: 0.25 });
      k.plate('front', [[5, 436], [W - 5, 436], [W, H - 2], [W - 28, H - 2], [W - 52, 446], [52, 446], [28, H - 2], [0, H - 2]], -52, -1, skirt);
      k.plate('front', [4, 4, W - 4, 432], 410 + 15 - D, 411.5 + 15 - D, m.inner, [{ r: [42, 12, W - 42, 392], rad: 6 }]);
      tag(k, 388, 412);
    },
    top(k) {
      const { W, D, m } = k;
      const z = (w: number) => W - w;
      const p: Rect = [10 + 15, z(180), 428 + 15, z(14)];
      const r: Rect = [23 + 15, z(167), 414 + 15, z(27)];
      k.plate('top', [15, 0, D - 2, W], -3, -0.6, m.shell, [{ r }], 1);
      k.plate('top', [15, 0, D - 2, W], -0.6, 0, m.shell, [{ r: p, rad: 9 }], 1);
      k.plate('top', [p[0] + 0.8, p[1] + 0.8, p[2] - 0.8, p[3] - 0.8], -0.6, 0, m.shell, [{ r, rad: 1 }], 8);
      k.mesh('top', r, -0.4, { k: 'round', p: 3.2, open: 0.42 });
      popPorts(k, z(204), [361, 381, 400, 419].map((d) => d + 15) as [number, number, number, number]);
    },
    bottom(k) {
      floorPlate(k, 0, 415);
      cornerFeet(k, 15, [60, 18], 53, 34);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 425, [15 + 18, 16, 418, 370]);
      glassPanel(k, 'side', [15, 0.5, 455 + 15, 381], -4, 0, [18, 28, 47, 28]);
      k.plate('far', [D - 470, 0.5, D - 15, 381], -2, 0, m.shell);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [15, 382, D - 10, 437] : [10, 382, D - 15, 437], -2, 0, m.shell);
      mark(k, 'side', 449, 400, 20, 0, k.paint(k.shade(-0.2)));
    },
    inside(k) {
      const { m } = k;
      const x = (d: number) => d + 15;
      k.box('tray', [x(295), 6, x(297), 338], -1, 3, m.inner);
      recess(k, [14, 22, 200, 338]);
      screwBox(k, [38, 180, 75, 328]);
      k.box('back', [2, 66, 8, 140], 0, 9, m.shell);
      shroudName(k, 28, 78, 348, 360);
    },
  },

  'pop-2-vision': {
    front1: 418,
    trayEnd: 275,
    back: {
      slots: 7,
      slotW: 100,
      vent: SLOTS,
      ventPts: [[107, 17], [275, 17], [275, 215], [164, 215], [164, 60], [107, 60]],
      covers: null,
      screws: [],
    },
    tray: {},
    front(k) {
      const { W, m } = k;
      // One sheet of glass meeting the side's with no pillar; its printed border is wide on the tray side.
      glassPanel(k, 'front', [0, 2, W, 417], -4, 0, [5, 26, W - 229, 40], 1);
      k.plate('front', [W - 60, 4, W - 2, 415], -8, -6, m.shell);
      k.box('front', [6, 4, W - 60, 26], -10, -6, m.shell);
      k.box('front', [6, 378, W - 60, 415], -10, -6, m.shell);
      tag(k, 352, 376);
    },
    top(k) {
      const { W, D, m } = k;
      const z = (w: number) => W - w;
      const p: Rect = [20 + 12, z(240), 415 + 12, z(30)];
      const r: Rect = [33 + 12, z(230), 402 + 12, z(43)];
      k.plate('top', [12, 0, D, W], -3, -0.6, m.shell, [{ r }], 1);
      k.plate('top', [12, 0, D, W], -0.6, 0, m.shell, [{ r: p, rad: 12 }], 1);
      k.plate('top', [p[0] + 0.8, p[1] + 0.8, p[2] - 0.8, p[3] - 0.8], -0.6, 0, m.shell, [{ r, rad: 1 }], 11);
      k.mesh('top', r, -0.4, { k: 'round', p: 3.2, open: 0.42 });
      popPorts(k, z(275), [350, 370, 388, 407].map((d) => d + 12) as [number, number, number, number]);
    },
    bottom(k) {
      floorPlate(k, 0, 420);
      cornerFeet(k, 12, [65, 65], 0, 58);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [12, 2, D - 0.5, 417], -4, 0, [20, 26, 5, 40]);
      const f: Rect[] = [[D - 12 - 406, 28, D - 12 - 275, 378], [D - 12 - 150, 28, D - 12 - 20, 378]];
      k.plate('far', [0, 0, D - 12, 417], -2, 0, m.shell, f.map((r) => ({ r, rad: 12 })), 1);
      for (const r of f) k.mesh('far', r, -0.6, { k: 'round', p: 3.2, open: 0.42 }, [], 12);
      k.box('side', [12, 0, D, 2], -20, 0, m.shell);
      k.box('side', [12, 2, D - 8, 27], -10, -5, m.inner);
      k.box('side', [12, 378, D - 8, 415], -10, -5, m.inner);
    },
    inside(k) {
      const { W, m } = k;
      const x = (d: number) => d + 12;
      // The wall beside the board: a round opening for each fan, no frame round it.
      k.plate('tray', [x(263), 3, x(406), 372], -3, 1.5, m.inner, [157, 299].map((h) => ({ c: [x(347 - 14), h] as [number, number], rad: 56 })));
      k.box('tray', [x(258), 3, x(263), 372], -3, 4, m.inner);
      // Drive plate behind the CPU opening.
      k.plate('tray', [x(18), 97, x(255), 202], -14, -12.5, m.inner);
      for (const d of [40, 99, 113, 172]) for (const h of [115, 189]) (k.disc('tray', x(d), h, 5, -12.5, -11.5, m.dark), k.disc('tray', x(d), h, 2.6, -11.5, -11, m.metal));
      // The shelf over the bottom fans, with their round openings.
      k.plate('top', [x(2), k.trayZ, x(406), W - 10], -373.5, -372, m.inner, [110, 235].map((d) => ({ c: [x(d), W - 95] as [number, number], rad: 57 })));
      k.box('side', [x(2), 372, x(406), 380], -11, -10, m.inner);
      screwBox(k, [45, 225, 80, 372]);
      frameScrews(k, 16, [14, W - 14]);
      frame(k, 'back', onBack(W, [209, 95, 283, 233]), 0.8, 0, 0.6, m.trim);
      k.text('back', 'Fractal', W - 238, 50, 9, 0.1, { color: k.shade(-0.2), weight: 500 });
      mark(k, 'back', W - 266, 43, 13, 0, k.paint(k.shade(-0.2)));
    },
  },

  epoch: {
    front1: 366 + 10,
    back: {
      slots: 7,
      slotW: 100,
      vent: SLOTS,
      ventPts: [[85, 42], [195, 42], [195, 342], [152, 342], [152, 185], [85, 185]],
      covers: { k: 'bars', p: 7.4, open: 0.56 },
      screws: [26, 424],
      screwLen: 9,
    },
    tray: {},
    shroud: { top: [{ r: [35, 90, 155, 190], p: { k: 'diag', p: 8, open: 0.5 }, rad: 2 }], side: [] },
    front(k) {
      const { W, D, m } = k;
      const f = k.floor;
      const r: Rect = [13, 14, W - 15, 437];
      // One smooth rounded shell round a flat mesh.
      k.plate('front', [0, 0, W, f], 334 + 10 - D, -7, m.shell, [{ r: [3, 3, W - 3, f - 3], rad: 9 }], 12);
      k.plate('front', [1.5, 1.5, W - 1.5, f - 1.5], -7, -3, m.shell, [{ r, rad: 7 }], 13);
      k.plate('front', [4.5, 4.5, W - 4.5, f - 4.5], -3, 0, m.shell, [{ r, rad: 7 }], 13);
      const b: Rect = [13, 376, 38, 402];
      k.mesh('front', r, -2.4, { k: 'hex', p: 3.4, open: 0.5 }, [{ r: [b[0] + 0.5, b[1], b[2], b[3]], rad: 1 }], 7);
      k.plate('front', b, -4, -1.6, k.paint(k.shade(0.12)), [], 1.5);
      mark(k, 'front', 21, 381, 16, -1.6, m.trim);
      k.plate('front', [6, 6, W - 6, f - 6], 397 + 10 - D, 398.5 + 10 - D, m.inner, [{ r: [38, 20, W - 38, 392], rad: 8 }]);
    },
    top(k) {
      const { W, m } = k;
      const z = (w: number) => W - w;
      const r: Rect = [10, 11, 340 + 10, W - 11];
      k.mesh('top', r, -0.5, FINE);
      // Rounded long edges, meshed too.
      const R = 11;
      for (const g of [0, 1]) {
        const n = 5;
        const pt = (i: number): [number, number] => [R - R * Math.sin((i * Math.PI) / 2 / n), R - R * Math.cos((i * Math.PI) / 2 / n)];
        const strips = Array.from({ length: n }, (_, i): [number, number, number][] => {
          const [[a, b], [c, d]] = [pt(i), pt(i + 1)];
          // On the side's own axes: height down, set in from the side.
          return g ? [[r[0], b, -a], [r[2], b, -a], [r[2], d, -c], [r[0], d, -c]] : [[k.D - r[2], b, -a], [k.D - r[0], b, -a], [k.D - r[0], d, -c], [k.D - r[2], d, -c]];
        });
        k.facets(g ? 'side' : 'far', strips, FINE, g ? corners([r[0], 0, r[2], R]) : corners([k.D - r[2], 0, k.D - r[0], R]));
      }
      k.box('top', [r[2] - 1, 10, r[2] + 1.5, W - 10], -2, -0.3, m.dark);
      const at = 407 + 10;
      ports(k, 'top', 'v', at, [['c', z(67)], ['usb', z(88)], ['usb', z(142)], ['jack', z(162)]]);
      k.disc('top', at, z(115), 9.8, 0, 0.2, m.dark);
      k.disc('top', at, z(115), 9, 0.2, 1, m.trim);
      k.plate('top', [4, z(120), 14, z(95)], -8, -1, m.dark, [], 2);
    },
    bottom(k) {
      const { W, m } = k;
      floorPlate(k, 0, 334, 2);
      const h = k.H - k.floor;
      for (const d of [18, 370]) for (const v of [14, W - 42]) (k.plate('bottom', [d + 10, v, d + 58, v + 28], 0, h - 3, m.trim, [], 9), k.plate('bottom', [d + 13, v + 3, d + 55, v + 25], h - 3, h, m.rubber, [], 7));
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 344, [10 + 14, 30, 334, k.floor - 24]);
      panels(k, o, [0, 12, 333, 437], [8, 8, 8, 8]);
      for (const f of ['side', 'far'] as const) k.box(f, f === 'side' ? [10, 438, 343, k.floor - 2] : [D - 343, 438, D - 10, k.floor - 2], -2, 0, m.shell);
    },
    inside(k) {
      k.box('tray', [299, 14, 309.5, 350], 0, 1, k.m.inner);
      shroudName(k, 28, 65, 358, 369);
      // The side panels' handles.
      for (const u of [2, k.W - 7]) k.plate('back', [u, 175, u + 5, 272], 0, 8, k.m.shell, [], 2);
    },
  },
};

/** The Pop 2's line of ports along the roof's edge: USB-C, USB-A, audio and a long lit power button. */
function popPorts(k: CaseKit, at: number, [c, a, j, p]: [number, number, number, number]) {
  ports(k, 'top', 'u', at, [['c', c], ['usb', a], ['jack', j]]);
  k.plate('top', [p - 9, at - 3.2, p + 9, at + 3.2], 0, 0.2, k.m.dark, [], 3.2);
  k.plate('top', [p - 7.6, at - 1.9, p + 7.6, at + 1.9], 0.2, 0.9, k.paint('#e8f1f6', { emissive: '#a9cfe0', emissiveIntensity: 0.4 }), [], 1.9);
}
/** Blocks at the corners sloping in towards the middle: rear and front lengths, `gap` mm kept clear at the front, `wide` mm across. */
function cornerFeet(k: CaseKit, rx: number, [rear, front]: [number, number], gap: number, wide: number) {
  const { D, W, m } = k;
  const h = k.H - k.floor;
  for (const [d0, d1, s] of [[rx, rx + rear, 1], [D - gap - front, D - gap, -1]] as const)
    for (const v of [0, W - wide]) {
      const slope = Math.min(26, (d1 - d0) * 0.4);
      const low: Rect = [d0 + (s < 0 ? slope : 0), v + (v ? 14 : 0), d1 - (s > 0 ? slope : 0), v + wide - (v ? 0 : 14)];
      k.taper('bottom', [d0, v, d1, v + wide], low, 0, h - 2, m.shell);
      k.box('bottom', [low[0] + 3, low[1] + 4, low[2] - 3, low[3] - 4], h - 2, h, m.rubber);
    }
}
