/**
 * Lian Li cases drawn as the real ones: O11 Vision, O11 Dynamic Mini V2, the Vector V100 family and the SUP01. Sizes in
 * mm, in each side's own frame (see caseKit.ts); measurements and sources in docs/CASE_LOOKS.md. The older Lian Li cases
 * are in caseStyles.ts.
 */
import * as THREE from 'three';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import type { CaseLookId } from './caseLookList';
import { frame, glassPanel, ports, thumb } from './caseParts';
import { flap, openBracket, sideFrame, type CaseStyle } from './caseStyle';

const HEX: Pattern = { k: 'hex', p: 8.6, open: 0.68 };
const HEX_SMALL: Pattern = { k: 'hex', p: 5.6, open: 0.6 };
const FINE: Pattern = { k: 'hex', p: 2.8, open: 0.36 };

/** A flat plane on the glass side turned to run from one point [mm from the back, mm down] towards another: u along it, v down from it. */
function along(k: CaseKit, [d0, h0]: [number, number], [d1, h1]: [number, number]): THREE.Matrix4 {
  const x = new THREE.Vector3(d1 - d0, h0 - h1, 0).normalize();
  const z = new THREE.Vector3(0, 0, 1);
  return new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z).setPosition(d0 - k.D / 2, k.H / 2 - h0, k.W / 2);
}
/** A floor tilted across the case, from one point [mm from the glass side, mm down] to another: u from the back, v from the first point to the second, facing down. */
function tilted(k: CaseKit, [w0, h0]: [number, number], [w1, h1]: [number, number]): THREE.Matrix4 {
  const x = new THREE.Vector3(1, 0, 0);
  const y = new THREE.Vector3(0, h1 - h0, w1 - w0).normalize();
  return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(-k.D / 2, k.H / 2 - h0, k.W / 2 - w0);
}
/** A square flat button in a thin groove. */
function key(k: CaseKit, f: 'side' | THREE.Matrix4, u: number, v: number, s: number) {
  k.plate(f, [u - s / 2 - 0.5, v - s / 2 - 0.5, u + s / 2 + 0.5, v + s / 2 + 0.5], 0, 0.12, k.m.dark, [], 1.2);
  k.plate(f, [u - s / 2, v - s / 2, u + s / 2, v + s / 2], 0.12, 0.8, k.m.shell, [], 1);
}

interface Vector {
  /** The glass's lower edge: its height at the back, where it starts to slope, and its low point at the front. */
  glass: [number, number, number, number];
  /** The bottom of the panel under it. */
  low: number;
  /** The front's steel strip starts here, and its lettering [w0, w1, height of its middle]. */
  strip: number;
  name: [number, number, number];
  slots: number;
  vent: Rect;
  beside: Rect;
  tray: Rect[];
  /** Fan openings beside the board: [from the back, tops]. */
  fans: [number, number[]];
  roof: Rect;
  shroud: Rect;
  /** Ports on the slope, mm along it from where it starts, and how far under its edge. */
  ports: [number, number, number, number, number, number];
  under: number;
}
/** The Vector V100 and V100 Mini: glass over a grooved panel whose top edge slopes down to the front, with a light along it. */
function vector(s: Vector): CaseStyle {
  const [h0, d0, h1, d1] = s.glass;
  return {
    front1: s.fans[0] + 128,
    trayEnd: s.fans[0] - 4,
    back: { slots: s.slots, slotW: 104, vent: HEX, ventPts: [[s.vent[0], s.vent[1]], [s.vent[2], s.vent[1]], [s.vent[2], s.vent[3]], [s.vent[0], s.vent[3]]], covers: HEX_SMALL, areas: [{ r: s.beside, p: HEX, rad: 3 }], screws: [] },
    tray: { holes: s.tray.map((r, i) => ({ r, rad: i ? 3 : 6 })) },
    shroud: { top: [{ r: s.shroud, p: HEX, rad: 3 }], side: [], open: 1 },
    front(k) {
      const { W, m } = k;
      glassPanel(k, 'front', [0.5, 12, W - 0.5, s.strip], -4, 0, [2, 26, 30, 12]);
      k.box('front', [0, s.strip + 0.6, W, s.low], -18, 0, m.shell);
      k.text('front', 'LIAN LI', (s.name[0] + s.name[1]) / 2, s.name[2], 9.5, 0.3, { weight: 800, spacing: 0.04 });
      k.box('front', [W - 30, 14, W, s.strip], -18, -5, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const b = 8;
      const r: Rect = [15, 28, D - 16, W - 28];
      // The bevelled lid, its long slots cut by leaning bars.
      k.plate('top', [b, b, D - b, W - b], -1.8, 0, m.shell, [{ r, rad: 1 }]);
      k.mesh('top', r, -0.8, { k: 'cut', p: 40, q: 62, n: 5, side: 'v', lean: -1, open: 0.55 });
      const c = (d: number, w: number, h: number): [number, number, number] => [d, h, w];
      const [o, i] = [[[0, 0], [D, 0], [D, W], [0, W]], [[b, b], [D - b, b], [D - b, W - b], [b, W - b]]] as [number, number][][];
      for (let n = 0; n < 4; n++) {
        const [p, q, u, v] = [o![n]!, o![(n + 1) % 4]!, i![(n + 1) % 4]!, i![n]!];
        k.quad([c(...p, 10), c(...q, 10), c(...u, 0), c(...v, 0)], m.shell);
      }
      for (const f of ['side', 'far'] as const) k.box(f, [0, 10, D, 12], -3, 0, m.shell);
      for (const f of ['front', 'back'] as const) k.box(f, [0, 10, W, 12], -3, 0, m.shell);
      // Fine mesh under it, and the fan plate.
      k.mesh('top', r, -3, { k: 'round', p: 2.4, open: 0.45 }, [], 0, m.dark);
      const [x0, z0, x1, z1] = s.roof;
      const cuts: Hole[] = [{ r: s.roof, rad: 5 }];
      for (let x = x0; x < x1 - 60; x += 64) for (const z of [z0 - 12, z1 + 6]) cuts.push({ r: [x, z, x + 48, z + 5], rad: 2.5 });
      k.plate('top', [4, 4, D - 6, W - 4], -13.5, -12, m.inner, cuts);
    },
    bottom(k) {
      const { W, D, H, m } = k;
      const h = H - k.floor;
      const win: Rect[] = [24, 78, 132].flatMap((d) => [[d, W - 188, d + 50, W - 119], [d, W - 115, d + 50, W - 47]] as Rect[]).map(([a, b, c, d]) => [a, Math.max(24, b), c, d]);
      k.plate('bottom', [0, 2, D - 2, W - 2], -3, 0, m.shell, [{ r: [22, 24, 184, W - 44], rad: 4 }], 1);
      k.mesh('bottom', [22, 24, 184, W - 44], -1.5, HEX);
      k.plate('bottom', [0, 20, 188, W - 40], 0, 3, m.trim, win.map((r) => ({ r, rad: 3 })), 4);
      k.mesh('bottom', [18, 22, 186, W - 42], 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      for (const v of [2, W - 24]) for (const [a, b] of [[2, 118], [D - 118, D - 4]] as const) {
        k.taper('bottom', [a, v, b, v + 22], [a + (a < 9 ? 12 : 30), v + 4, b - (a < 9 ? 30 : 12), v + 18], 0, h - 2.5, m.shell);
        k.box('bottom', [a + (a < 9 ? 16 : 34), v + 5, b - (a < 9 ? 34 : 16), v + 17], h - 2.5, h, m.rubber);
      }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      // Glass down to the panel, a clear edge where it meets the front's.
      const glass: [number, number][] = [[0.5, 12.5], [D - 0.5, 12.5], [D - 0.5, h1], [d1, h1], [d0, h0], [0.5, h0]];
      k.plate('side', glass, -4, 0, m.glass);
      const run = (h1 - h0) / (d1 - d0);
      k.plate('side', glass, -4.6, -4.1, m.frit, [{ pts: [[22, 38], [D - 5, 38], [D - 5, h1 - 6], [d1, h1 - 12], [d0 + 12 * run, h0 - 12], [22, h0 - 12]] }]);
      // The panel under it, two skins: ribs on the back two thirds, running down towards the front.
      const panel: [number, number][] = [[0, h0 + 0.8], [d0, h0 + 0.8], [d1, h1 + 0.8], [D - 18, h1 + 0.8], [D - 18, s.low], [0, s.low]];
      k.plate('side', panel, -5, -2, m.shell);
      const lean = 0.46;
      // Ribs lie under this line; everything over it is the smooth skin.
      const top0 = 105;
      const end = top0 + (s.low - h0) / lean;
      k.plate('side', [[top0, h0 + 0.8], [d0, h0 + 0.8], [d1, h1 + 0.8], [D - 18, h1 + 0.8], [D - 18, s.low], [end, s.low]], -2, 0, m.shell);
      const pitch = 17;
      for (let v = h0 - lean * top0 + pitch; v < s.low; v += pitch) {
        // Each rib: a flat face with a slope under it, cut off at the panel's back, top and bottom edges.
        const at = (off: number): [[number, number], [number, number]] => {
          const y = v + off;
          const a: [number, number] = y >= h0 + 0.8 ? [0, y] : [(h0 + 0.8 - y) / lean, h0 + 0.8];
          const b: [number, number] = [(s.low - y) / lean, s.low];
          return [a, b];
        };
        const [[a, b], [c, d], [e, f]] = [at(0), at(8.5), at(14)];
        if (v + 14 >= s.low) break;
        k.plate('side', [a, b, d, c], -2, 0, m.shell);
        const W = k.W;
        k.quad([[c[0], c[1], W], [d[0], d[1], W], [f[0], f[1], W - 2], [e[0], e[1], W - 2]], m.shell);
      }
      // The light along its top edge, just inside the glass.
      k.plate('side', [[24, h0 - 2.6], [d0 + 0.5, h0 - 2.6], [d1 - 2, h1 - 3.2], [d1 - 2, h1 - 0.6], [d0, h0 - 0.3], [24, h0 - 0.3]], -4.09, -4.02, o.light());
      const f = along(k, [d0, h0], [d1, h1]);
      const [a, b, c, j, r, p] = s.ports;
      ports(k, f, 'u', s.under, [['usb', a], ['usb', b], ['c', c], ['jack', j]], 0, true);
      key(k, f, r, s.under, 9);
      key(k, f, p, s.under, 13);
      // Far side: fine mesh over the fans and along the bottom, an L.
      const u = (d: number) => D - d;
      const [x, v0, v1, v2] = [s.fans[0] - 1, s.fans[1][0]! - 4, h0 - 16, s.low - 12];
      const ell: [number, number][] = [[u(x + 124), v0], [u(x), v0], [u(x), v1], [u(14), v1], [u(14), v2], [u(x + 124), v2]];
      k.plate('far', [0, 12.5, D, s.low], -2, 0, m.shell, [{ pts: ell }], 1);
      k.mesh('far', ell, -1, FINE);
    },
    inside(k, L) {
      const { W, m, trayZ } = k;
      // Beside the board: a square opening with rounded corners for each fan.
      const [x, tops] = s.fans;
      k.plate('tray', [x - 4, 30, x + 126, s.low], 2.5 - trayZ, 4 - trayZ, m.inner, tops.map((v) => ({ r: [x + 3, v + 3, x + 117, v + 117] as Rect, rad: 18 })));
      k.box('tray', [x - 5.5, 30, x - 4, s.low], 2.5 - trayZ, 0, m.inner);
      if (L.shroud) {
        // The shroud's front half slopes down to the front, perforated near the glass.
        const f = k.slope([L.shroud.x1 - 1, L.shroud.y], [d1 + 6, h1 - 6]);
        const len = Math.hypot(d1 + 7 - L.shroud.x1, h1 - 6 - L.shroud.y);
        const r: Rect = [W - 150, 12, W - 42, len - 14];
        k.plate(f, [6, 0, W - trayZ, len], -1.5, 0, m.shell, [{ r: [40, r[1], 108, r[3]], rad: 3 }]);
        k.mesh(f, [40, r[1], 108, r[3]], -0.7, HEX);
      }
      for (const [d, h] of [[120, 214], [174, 214], [120, 272], [174, 272]] as const) k.box('tray', [d - 5, h - 4, d + 5, h + 4], 0, 2.5, m.inner);
      for (const u of [10, W - 48]) k.plate('back', [u, 12, u + 38, 16], 0, 2.5, m.shell, [], 1);
      frame(k, 'back', L.psu ? [L.psu[0], L.psu[1], L.psu[2], L.psu[3]] : [0, 0, 1, 1], 4, 0, 0.8, m.shell);
    },
  };
}

type Looks = 'o11-vision' | 'o11-mini-v2' | 'v100' | 'v100-mini' | 'sup-01';
export const LIAN_LI: Record<Extract<CaseLookId, Looks>, CaseStyle> = {
  'o11-vision': {
    front1: 474,
    trayEnd: 293,
    back: {
      slots: 7,
      slotW: 110,
      vent: HEX,
      ventPts: [[184, 58], [274, 58], [274, 118], [282, 126], [282, 162], [274, 170], [274, 206], [184, 206], [184, 170], [174, 162], [174, 126], [184, 118]],
      covers: HEX_SMALL,
      areas: [
        { r: [122, 15, 169, 45], p: HEX, rad: 2 }, { r: [186, 15, 272, 45], p: HEX, rad: 2 },
        { r: [238, 230, 282, 365], p: HEX, rad: 3 }, { r: [120, 382, 284, 416], p: HEX, rad: 2 },
        { r: [10, 75, 88, 206], p: { k: 'hex', p: 13, open: 0.4 }, rad: 2 },
      ],
      screws: [],
    },
    tray: {
      holes: [{ r: [70, 78, 122, 88], rad: 2 }, { r: [152, 78, 220, 88], rad: 2 }, { r: [69, 390, 194, 404], rad: 2 }, { r: [269, 78, 291, 256], rad: 3 }, { r: [269, 270, 291, 410], rad: 3 }],
      areas: [{ r: [48, 98, 158, 215], p: HEX }, { r: [190, 98, 220, 215], p: HEX }],
    },
    front(k) {
      const { W, m } = k;
      glassPanel(k, 'front', [1, 4, 236, 434], -4, 0, [1, 1, 5, 12]);
      k.box('front', [237, 3, W, 434], -4, 0, m.trim);
      k.box('far', [0, 3, 19, 434], -3, 0, m.trim);
      // Dark corner plates behind the panes where front, side and roof meet.
      k.plate('front', [[1, 4], [28, 4], [1, 32]], -5, -4.1, m.frit);
      // Power button on the outer corner, reset under it round the side.
      k.plate('front', [[290, 77], [W, 77], [W, 85], [292, 85]], 0, 0.9, m.trim);
      k.box('far', [0, 77, 12, 85], 0, 0.9, m.trim);
      k.plate('far', [5, 92, 11, 98], 0, 0.8, m.dark, [], 1);
    },
    top(k) {
      const { W, D, m } = k;
      const z = W - 236;
      k.box('top', [0, 0, D, z - 0.8], -4, 0, m.trim);
      k.plate('top', [0, z, D, W - 0.5], -3.5, 0, m.glass);
      k.box('top', [0, z, D - 4, z + 15], -4.2, -3.6, m.frit);
      k.box('top', [0, z, 14, W], -4.2, -3.6, m.frit);
      k.plate('top', [[D - 1, W - 28], [D - 1, W - 1], [D - 28, W - 1]], -4.2, -3.6, m.frit);
    },
    bottom(k) {
      const { W, D, H, m } = k;
      const z = (w: number) => W - w;
      const h = H - k.floor;
      const win = [40, 148, 246, 354].map((d, i): Rect => [d, z(162), d + (i === 3 ? 90 : i === 2 ? 98 : 88), z(16)]);
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ r: [34, z(166), 446, z(12)], rad: 4 }], 1);
      // The fan plate over it: one long opening between rows of slots.
      const s: Hole[] = [];
      for (let d = 34; d < 440; d += 68) for (const w of [18, 131, 145, 156]) s.push({ r: [d, z(w + 5), d + 56, z(w)], rad: 2.5 });
      k.plate('top', [23, z(179), 453, z(9)], -422.5, -421, m.inner, [{ r: [34, z(120), 442, z(34)], rad: 6 }, ...s]);
      k.plate('bottom', [25, z(182), 453, z(2)], 0, 6, m.dark, win.map((r) => ({ r, rad: 3 })), 4);
      k.mesh('bottom', [36, z(166), 446, z(12)], 3, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      const foot = (a: Rect, b: Rect) => {
        k.taper('bottom', a, b, 0, h - 3, m.trim);
        k.box('bottom', [b[0] + 4, b[1] + 4, b[2] - 4, b[3] - 4], h - 3, h, m.rubber);
      };
      foot([0, z(74), 64, W], [0, z(50), 40, W]);
      foot([0, 0, 64, 78], [0, 0, 40, 54]);
      foot([D - 62, z(72), D, W], [D - 40, z(50), D, W]);
      foot([D - 68, 0, D, z(194)], [D - 48, 0, D, z(220)]);
      ports(k, 'front', 'u', 441.5, [['jack', 216], ['c', 233], ['usb3', 253], ['usb3', 275]], 0);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0.5, 4, D - 1, 434], -4, 0, [14, 1, 1, 12]);
      const r: Rect = [D - 448, 14, D - 300, 424];
      k.plate('far', [19.5, 3, D, 434], -2, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('far', r, -1, FINE, [], 2);
    },
    inside(k, _L, o) {
      const { m } = k;
      // Grey rubber sheets in frames with slanted ends: two lying along the top, two standing at the board's front edge.
      const grey = k.paint(o.white ? '#8b8f96' : '#17181b', { roughness: 0.9 });
      for (const [a, b] of [[27, 123], [147, 243]] as const) {
        k.plate('tray', [a, 9, b, 55], 0, 2, m.inner, [{ r: [a + 7, 16, b - 7, 44], rad: 4 }], 5);
        k.plate('tray', [a + 7, 16, b - 7, 44], 0, 1.2, grey, [], 4);
        for (let u = a + 21; u < b - 12; u += 18) k.box('tray', [u - 0.6, 20, u + 0.6, 40], 1.2, 1.5, m.dark);
      }
      for (const [a, b] of [[75, 258], [267, 412]] as const) {
        k.plate('tray', [[268, a], [274, a], [292, a + 14], [292, b - 14], [274, b], [268, b]], 0, 5, m.inner, [{ r: [272, a + 16, 288, b - 16], rad: 4 }]);
        k.plate('tray', [272, a + 16, 288, b - 16], 0, 4, grey, [], 4);
        for (let v = a + 34; v < b - 24; v += 24) k.box('tray', [273, v - 0.6, 287, v + 0.6], 4, 4.3, m.dark);
      }
      openBracket(k, [295, 29, 451, 415], [327, 76, 419, 384]);
      k.box('tray', [451, 6, 472, 432], -31, -29.5, m.inner);
      k.box('tray', [470.5, 6, 472, 432], k.W - 237 - k.trayZ, -30, m.inner);
      // The power supply's bracket stands off the back.
      frame(k, 'back', [12, 238, 92, 384], 5, 0, 10, m.shell);
      for (const [z, v] of [[92, 28], [292, 28]] as const) thumb(k, 'back', z, v, 8);
      for (const z of [172, 278]) for (const v of [62, 144]) k.plate('back', [z, v, z + 5, v + 52], 0, 0.12, m.dark, [], 2.5);
    },
  },

  'o11-mini-v2': {
    front1: 418,
    trayEnd: 284,
    back: {
      slots: 6,
      slotW: 104,
      vent: { k: 'cut', p: 105, q: 28, n: 10, side: 'u', lean: 1, open: 0.55 },
      ventPts: [[155, 48], [251, 48], [251, 92], [261, 102], [261, 142], [251, 152], [251, 196], [155, 196], [155, 152], [146, 142], [146, 102], [155, 92]],
      covers: { k: 'bars', p: 17, open: 0.72 },
      screws: [],
    },
    tray: {
      holes: [
        { r: [50, 93, 208, 202], rad: 8 }, { r: [55, 48, 104, 68], rad: 3 }, { r: [130, 48, 178, 68], rad: 3 }, { r: [190, 48, 238, 68], rad: 3 },
        { r: [48, 24, 100, 34], rad: 2 }, { r: [106, 24, 160, 34], rad: 2 }, { r: [186, 24, 238, 34], rad: 2 }, { r: [264, 92, 281, 236], rad: 3 },
      ],
    },
    front(k) {
      const { W, m } = k;
      // The glass's lower edge drops towards the glass corner, over a slanted base.
      const g: [number, number][] = [[1, 2], [W - 1, 2], [W - 1, 364.5], [125, 364.5], [1, 385]];
      k.plate('front', g, -4, 0, m.glass);
      k.plate('front', g, -4.6, -4.1, m.frit, [{ pts: [[3, 24], [212, 24], [212, 351], [122, 351], [3, 371]] }]);
      k.plate('front', [[0, 386], [125, 365.2], [W, 365.2], [W, 388], [0, 388]], -51, 0, m.trim);
      k.plate('front', [153, 367, 268, 385], 0, 0.4, m.shell, [], 1.5);
      ports(k, 'front', 'u', 376, [['jack', 173], ['usb3', 190], ['usb3', 210], ['c', 230]], 0.4);
      k.plate('front', [240, 369.5, 254, 382.5], 0.4, 0.9, m.trim, [], 1.5);
      k.box('front', [214, 4, W - 2, 363], -9, -5, m.inner);
    },
    top(k) {
      const { W, D, m } = k;
      const z = W - 211;
      const r: Rect = [20, W - 187, 404, W - 25];
      k.plate('top', [0, z, D, W], -2, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -0.8, { k: 'cut', p: 28, q: 101, n: 10, side: 'v', lean: -1, open: 0.55 });
      k.mesh('top', r, -3, { k: 'round', p: 2.4, open: 0.45 }, [], 0, m.dark);
      k.box('top', [0, 0, D, z - 1], -4, 0, m.trim);
      const s: Hole[] = [];
      for (let d = 20; d < 380; d += 62) for (const w of [14, 141]) s.push({ r: [d, W - w - 5, d + 48, W - w], rad: 2.5 });
      k.plate('top', [6, W - 155, 408, W - 4], -9, -7.5, m.inner, [{ r: [28, W - 134, 396, W - 32], rad: 6 }, ...s]);
    },
    bottom(k) {
      const { W, D, H, m } = k;
      const z = (w: number) => W - w;
      // Under the tray the floor is level; under the fans it slants down towards the glass.
      k.plate('bottom', [2, 2, D - 3, z(150)], -2, 0, m.shell, [], 1);
      k.plate('bottom', [188, z(238), 270, z(144)], 0, 1.6, m.rubber, [], 6);
      const f = tilted(k, [6, 386], [150, 361]);
      const win = [[14, 118], [126, 270], [280, 398]].map(([a, b]): Hole => ({ r: [a!, 26, b!, 126], rad: 5 }));
      k.plate(f, [2, 0, D - 4, 146], -1.5, 0, m.shell, win);
      k.plate(f, [16, 22, 400, 130], 0, 2, m.dark, win, 3);
      k.mesh(f, [16, 24, 398, 128], 1, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      // Two bars across the full width.
      const at = (h: number) => h - k.floor;
      for (const [a, b] of [[1, 52], [373, D]] as const) k.plate('back', [[0, k.floor], [148, k.floor], [W, 386], [W, 389], [0, 389]], a === 1 ? -b : -b, -a, m.trim);
      for (const [a, b] of [[8, 40], [384, 414]] as const) for (const v of [22, W - 52]) k.box('bottom', [a, v, b, v + 30], at(389), at(H), m.rubber);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0.5, 2, D - 0.5, 388], -4, 0, [22, 22, 2, 16]);
      const [v, p]: [Rect, Rect] = [[D - 405, 28, D - 295, 345], [D - 252, 62, D - 15, 225]];
      k.plate('far', [0, 2, D, 368], -2, 0, m.shell, [{ r: v }, { r: p, rad: 2 }], 1);
      k.mesh('far', v, -0.8, { k: 'cut', p: 110, q: 28, n: 11, side: 'u', lean: 1, open: 0.55 });
      k.mesh('far', v, -3, { k: 'round', p: 2.4, open: 0.45 }, [], 0, m.dark);
      // The power supply's mesh stands proud.
      k.plate('far', p, -2, 2, m.shell, [{ r: [p[0] + 1.5, p[1] + 1.5, p[2] - 1.5, p[3] - 1.5], rad: 2 }], 2);
      k.mesh('far', p, 1.4, { k: 'round', p: 3.4, open: 0.3 }, [], 2);
    },
    inside(k) {
      const { W, D, m } = k;
      flap(k, [262, 90, 283, 238]);
      for (const v of [262, 324]) for (const u of [60, 140, 194]) k.box('tray', [u, v, u + 18, v + 6], 0, 2.5, m.inner);
      openBracket(k, [286, 25, 414, 354], [302, 44, 398, 346]);
      k.box('tray', [414, 6, D - 5, 362], -31, -29.5, m.inner);
      k.box('tray', [416, 6, 417.5, 362], W - 213 - k.trayZ, -31, m.inner);
      // The upright card support on its slotted post.
      k.plate('tray', [275, 262, 295, 345], 2, 5, m.inner, [{ r: [282.5, 268, 287.5, 330], rad: 2.5 }], 2);
      k.box('tray', [277, 306, 293, 326], 5, 34, m.inner);
      k.box('tray', [279, 308, 291, 324], 34, 37, m.rubber);
      // Back: the sliding plates round the ports, the drive cage's screws and the power supply's frame.
      frame(k, 'back', [12, 74, 77, 214], 3, 0, 1, m.shell);
      for (const z of [22, 62]) for (const v of [240, 268, 293, 318, 340]) k.disc('back', z, v, 3.6, 0, 1.4, m.metal);
      for (const z of [34, 92, 248]) thumb(k, 'back', z, 11, 8);
    },
  },

  v100: vector({
    glass: [384, 283, 439, 420],
    low: 470,
    strip: 439,
    name: [92, 145, 456],
    slots: 7,
    vent: [96, 52, 206, 198],
    beside: [164, 214, 211, 350],
    tray: [[41, 76, 206, 203], [54, 51, 103, 70], [130, 51, 178, 70], [188, 51, 236, 70], [242, 67, 287, 205], [242, 225, 287, 318], [35, 253, 63, 273], [32, 282, 177, 300], [187, 282, 238, 300], [32, 341, 177, 360], [187, 341, 260, 360]],
    fans: [303, [43, 163, 283]],
    roof: [32, 104, 410, 196],
    shroud: [40, 106, 274, 196],
    ports: [22, 41, 60, 74, 90, 111],
    under: 20,
  }),
  'v100-mini': vector({
    glass: [343, 290, 383, 420],
    low: 430,
    strip: 414,
    name: [82, 135, 424],
    slots: 5,
    vent: [98, 56, 207, 207],
    beside: [160, 215, 207, 332],
    tray: [[45, 90, 205, 212], [62, 40, 100, 52], [90, 62, 130, 78], [146, 62, 190, 78], [198, 62, 238, 78], [242, 90, 258, 215], [268, 90, 284, 215], [242, 225, 258, 300], [40, 285, 64, 300], [74, 285, 185, 300], [195, 285, 236, 300]],
    fans: [300, [32, 151, 271]],
    roof: [30, 92, 400, 180],
    shroud: [36, 92, 276, 182],
    ports: [16, 35, 55, 70, 86, 105],
    under: 27,
  }),

  'sup-01': {
    front1: 398,
    trayEnd: 292,
    back: {
      slots: 7,
      slotW: 72,
      vent: { k: 'dots', p: 7.8, open: 0.4 },
      ventPts: [[14, 14], [100, 14], [100, 416], [14, 416]],
      covers: { k: 'dots', p: 9, open: 0.36 },
      areas: [
        { r: [108, 12, 192, 28], p: { k: 'dots', p: 7.8, open: 0.4 }, rad: 0 },
        { r: [159, 40, 192, 188], p: { k: 'dots', p: 7.8, open: 0.4 }, rad: 0 },
        { r: [108, 344, 192, 416], p: { k: 'dots', p: 7.8, open: 0.4 }, rad: 0 },
      ],
      screws: [438],
      screwLen: 9,
    },
    tray: {
      bottom: 418,
      holes: [
        { r: [35, 67, 145, 195], rad: 6 }, { r: [40, 46, 88, 60], rad: 2 }, { r: [118, 46, 130, 60], rad: 2 }, { r: [168, 46, 220, 60], rad: 2 },
        { r: [165, 60, 192, 196], rad: 4 }, { r: [229, 60, 248, 200], rad: 4 }, { r: [229, 218, 248, 310], rad: 4 },
        { r: [172, 334, 244, 348], rad: 2 }, { r: [18, 334, 40, 350], rad: 2 }, { r: [100, 334, 160, 350], rad: 2 },
      ],
    },
    shroud: { top: [], side: [], open: 1 },
    front(k, _L, o) {
      const { W, D, m } = k;
      k.plate('front', [0, 2, W, 424], -3, 0, m.shell, [{ r: [4, 6, W - 4, 420], rad: 1 }], 1);
      k.mesh('front', [4, 6, W - 4, 420], -0.6, { k: 'round', p: 2.6, open: 0.3 });
      k.box('front', [0, 426, W, 431], -3, -0.4, o.light());
      k.box('front', [0, 432, W, k.floor], -8, 0, m.shell);
      k.text('front', 'LIAN LI', 108, 490, 10, 0.3, { weight: 800, spacing: 0.04 });
      // The frame the mesh clips to, round the card's window.
      k.plate('front', [3, 4, W - 3, 420], 392 - D, 393.5 - D, m.inner, [{ r: [24, 34, W - 24, 408], rad: 4 }]);
    },
    top(k) {
      const { W, D, m } = k;
      k.plate('top', [0, 0, D, W], -4, 0, m.shell, [{ r: [4, 4, D - 4, W - 4], rad: 1 }], 1);
      k.mesh('top', [4, 4, D - 4, W - 4], -0.6, { k: 'round', p: 2.6, open: 0.3 });
      k.plate('top', [3, 3, D - 5, W - 3], -7.5, -6, m.inner, [{ r: [14, W - 98, 280, W - 14], rad: 4 }, { r: [14, 12, 280, W - 122], rad: 4 }, { r: [298, 14, 388, W - 14], rad: 4 }]);
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [10, W - 160, 188, W - 34];
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, [{ r, rad: 3 }], 1);
      k.plate('bottom', [-10, W - 164, 194, W - 30], 0, 3, m.trim, [{ r: [14, W - 158, 186, W - 98], rad: 2 }, { r: [14, W - 94, 186, W - 36], rad: 2 }], 5);
      k.mesh('bottom', r, 1.5, { k: 'square', p: 1.6, open: 0.5 }, [], 3, m.dark);
      // The feet are not in Lian Li's height.
      for (const a of [2, D - 52]) for (const v of [2, W - 30]) (k.plate('bottom', [a, v, a + 50, v + 28], 0, 7.5, m.trim, [], 5), k.plate('bottom', [a + 3, v + 3, a + 47, v + 25], 7.5, 10, m.rubber, [], 4));
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 398, [16, 40, 384, 406], 3);
      glassPanel(k, 'side', [0.5, 2, D - 8, 424], -4, 0, [16, 38, 12, 18]);
      k.box('side', [0, 426, D - 0.5, 431], -3, -0.4, o.light());
      k.box('side', [0, 432, D - 0.5, k.floor], -3, 0, m.shell);
      const at = 489;
      k.disc('side', 261, at, 2.6, 0, 0.7, m.trim);
      k.disc('side', 274, at, 2.6, 0, 0.7, m.trim);
      ports(k, 'side', 'u', at, [['jack', 289], ['c', 304], ['usb', 325], ['usb', 347]]);
      const r: Rect = [D - 390, 6, D - 4, 520];
      k.plate('far', [2, 2, D, 524], -2, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('far', r, -0.8, { k: 'round', p: 2.6, open: 0.3 }, [], 2);
    },
    inside(k, L, o) {
      const { D, W, m } = k;
      const u = (d: number) => D - d;
      // The two fan brackets behind the tray: three round openings, and an open frame for the radiator.
      k.plate('far', [u(290), 8, u(162), 420], -30.5, -29, m.inner, [102, 222, 342].map((v) => ({ c: [u(224), v] as [number, number], rad: 57 })));
      k.plate('far', [u(159), 6, u(5), 422], -31, -29.5, m.inner, [{ r: [u(140), 26, u(24), 402], rad: 6 }]);
      // Rubber cable flaps, standing and lying.
      flap(k, [252, 62, 290, 200]);
      flap(k, [252, 226, 290, 310]);
      for (const [a, b] of [[16, 142], [168, 244]] as const) {
        k.plate('tray', [a, 354, b, 394], 0, 1.4, m.rubber, [], 5);
        for (let x = a + 16; x < b - 8; x += 20) k.box('tray', [x - 0.5, 360, x + 0.5, 388], 1.4, 1.7, m.dark);
      }
      // The riser's cover, lit along its front edge.
      k.taper('tray', [2, 226, 156, 240], [2, 229, 140, 237], 8, 68, m.shell);
      k.box('tray', [6, 231, 132, 234.5], 68, 68.8, o.light());
      if (!L.board) {
        // The riser cable as it comes: five flat ribbons bowed out from the slot down to the opening in the tray.
        const ribbon = k.paint(o.white ? '#e6e8ec' : '#17191d', { roughness: 0.75 });
        const n = 12;
        const p = (i: number): [number, number] => [240 + (136 * i) / n, k.trayZ + 6 + 42 * Math.sin((Math.PI * Math.min(1, 0.12 + (i / n) * 0.88))) ** 0.8];
        for (let r = 0; r < 5; r++) for (let i = 0; i < n; i++) {
          const [a, b] = [46 + r * 18, 46 + r * 18 + 17];
          const [[h0, z0], [h1, z1]] = [p(i), p(i + 1)];
          k.quad([[a, h0, z0], [b, h0, z0], [b, h1, z1], [a, h1, z1]], ribbon, false);
          k.quad([[a, h0, z0 - 0.8], [b, h0, z0 - 0.8], [b, h1, z1 - 0.8], [a, h1, z1 - 0.8]], ribbon, true);
        }
      }
      // The clamp and the shelf that hold the upright card.
      k.box('top', [294, 34, 394, W - 34], -14, -12.5, m.inner);
      // Outside: the rear fan's bracket, when one is fitted.
      if (o.fans('rear')) {
        for (const z of [56, 176]) k.plate('back', [z, 232, z + 6, 366], 0, 33, m.shell, [], 1);
        k.plate('back', [56, 232, 182, 366], 33, 34.5, m.shell, [{ c: [119, 299], rad: 57 }], 3);
      }
      frame(k, 'back', L.psu ?? [60, 433, 200, 510], 8, 0, 1.2, m.shell);
      k.plate('back', [10, 434, 32, 472], 0, 1.6, m.rubber, [], 4);
    },
  },
};
