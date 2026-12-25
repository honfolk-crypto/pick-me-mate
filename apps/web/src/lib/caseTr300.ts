/**
 * Thermaltake's TR300 TG and its wooden version, the TR300 WS: a mid tower with the power supply standing behind the front
 * panel, under a plate that can be changed for a screen. The outline, the tray, the frame, the steel front and the port
 * plate are read off the scaled drawings in the manual, the back and the wood off Thermaltake's straight-on pictures;
 * sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { box, line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { field, pill, screw } from './caseTr100';
import { doubleT } from './caseView380';

type Pt = [number, number];
const D = 467;
const W = 205;
/** The back plate, behind the cover over the slot screws, and the underside, without the feet. */
const REAR = 13.5;
/** How far in the lid's cut edges reach. */
const EDGE = 10.5;
const FLOOR = 394;
/** Where the front shell starts, where it ends downwards, and how far back its face lies from the door's. */
const FRONT = 453.8;
const CHIN = 405.6;
const FACE = -3.4;
/** The seam under the plate a screen can take the place of. */
const SEAM = 108;
/** The floor inside, over the filter. */
const PAN = 382;
/** The middle of the fan at the back [from the far side, down]. */
const FAN: Pt = [133, 149];
const HOLES: Pattern = { k: 'dots', p: 5.5, open: 0.45 };

export const TR300_TRAY: TrayDetails = {
  open: [{ r: [36.3, 85.8, 220.3, 232.8], rad: 8 }],
  cuts: [
    { r: [67, 52, 121.5, 60.5], rad: 3 },
    { r: [197.3, 52, 242, 60.5], rad: 3 },
    { r: [276.6, 137.5, 297.8, 229.3], rad: 4 },
    { r: [276.6, 255.8, 297.8, 357.5], rad: 4 },
    ...[[64, 108], [126, 151], [211, 253]].map(([a, b]): Hole => ({ pts: [[a!, 379], [a! + 4, 369.5], [b! - 4, 369.5], [b!, 379]] })),
  ],
  tiesU: [[89, 28.8, 16], [258.6, 28.8, 16]],
  tiesV: [[271.3, 107.6, 18], [271.3, 180.7, 18], [271.3, 254, 18], [271.3, 341.6, 18]],
  taps: [[56.7, 70], [262.6, 70], [221.5, 240.4], [285.8, 56.5], [321.8, 56.5]],
};

const tr300 = (wood: boolean, light: boolean): CaseStyle => {
  const logo = light ? '#17181b' : '#e6e7ea';
  return {
    front1: FRONT,
    trayEnd: 331,
    inner: 'shell',
    accent: '#2f78c8',
    back: {
      slots: 7,
      slotW: 95,
      covers: { k: 'dots', p: 4.2, open: 0.4 },
      coverMat: 'shell',
      vent: HOLES,
      ventPts: [[91, 84], [177, 84], [177, 118], [189, 127], [189, 181], [177, 190], [177, 221], [91, 221], [91, 190], [77.5, 181], [77.5, 127], [91, 118]],
      ventScrews: [],
      areas: [{ r: [43, 30, 187, 68], p: HOLES }, { r: [171, 226, 188, 290], p: HOLES }, { r: [171, 313, 188, 371], p: HOLES }],
      cuts: [
        ...[-52.5, 52.5].flatMap((a) => [100, 203].map((v): Hole => pill([FAN[0] + a - 2.4, v - 16, FAN[0] + a + 2.4, v + 16]))),
        { r: [15.4, 34, 34.4, 61], rad: 1 },
      ],
      outline: [[1, 11.4], [W - 1, 11.4], [W - 1, FLOOR - 0.6], [1, FLOOR - 0.6]],
    },
    tray: { bottom: PAN - 1 },
    front(k) {
      const { m } = k;
      // The shell: its corners cut, its edge bevelled, and a seam under the upper plate.
      const [c, b] = [EDGE, 4];
      const upper: Pt[] = [[0, SEAM - 0.3], [0, 11], [c, 0], [W - c, 0], [W, 11], [W, SEAM - 0.3]];
      const upperIn: Pt[] = [[b, SEAM - 0.3], [b, 12.2], [c + 1.2, b], [W - c - 1.2, b], [W - b, 12.2], [W - b, SEAM - 0.3]];
      const low: Pt[] = [[0, SEAM + 0.3], [W, SEAM + 0.3], [W, CHIN - 11], [W - c, CHIN], [c, CHIN], [0, CHIN - 11]];
      const lowIn: Pt[] = [[b, SEAM + 0.3], [W - b, SEAM + 0.3], [W - b, CHIN - 12.2], [W - c - 1.2, CHIN - b], [c + 1.2, CHIN - b], [b, CHIN - 12.2]];
      const cut = ([x0, y0, x1, y1]: Rect, q: number): Pt[] => [[x0 + q, y0], [x1 - q, y0], [x1, y0 + q], [x1, y1 - q], [x1 - q, y1], [x0 + q, y1], [x0, y1 - q], [x0, y0 + q]];
      const door: Rect = [8, 119.6, 197.4, 387];
      const mid = FACE - 4.6;
      k.plate('front', upper, FRONT - D, mid, m.shell);
      k.loft('front', upper, upperIn, mid, FACE, m.shell);
      k.plate('front', low, FRONT - D, mid, m.shell, [{ pts: cut(door, 4) }]);
      k.plate('front', lowIn, mid, FACE, m.shell, [{ pts: cut(door, 4) }]);
      low.forEach((p, i) => {
        if (!i) return;
        const j = (i + 1) % 6;
        const at = ([u, v]: Pt, d: number): [number, number, number] => [D + d, v, W - u];
        k.quad([at(p, mid), at(low[j]!, mid), at(lowIn[j]!, FACE), at(lowIn[i]!, FACE)], m.shell);
      });
      // The door: mesh or wooden slats, and a plain strip with the ports.
      const [x0, y0, x1, y1] = [12.2, 123.6, 193.2, 383];
      const strip = 161;
      const face = wood ? -3 : 0;
      if (wood) {
        for (const v of [152.5, 187, 221.5, 256, 290.5, 325, 359.5]) k.box('front', [x0 + 1, v - 0.8, strip - 1, v + 0.8], -10, -8.6, m.shell);
        k.mesh('front', [x0, y0, strip, y1], -11.4, { k: 'round', p: 2.6, open: 0.45 }, [], 0, m.shell);
        for (const q of [[x0, y0, strip, y0 + 2], [x0, y1 - 2, strip, y1]] as Rect[]) k.box('front', q, -11, -5, m.shell);
        for (let i = 0; i < 7; i++) {
          const u = 13 + i * 23.4;
          k.taper('front', [u, 121.4, u + 8.3, 385], [u, 124.6, u + 8.3, 381.6], -7, 0, m.wood);
          k.box('front', [u, 121.4, u + 8.3, 385], -8.6, -7, m.wood);
        }
        k.plate('front', [strip + 1.4, y0, x1, y1], -11, face, m.shell, [], 3);
      } else {
        const inn: Rect = [x0 + 4.8, y0 + 5, x1 - 4.8, y1 - 5];
        k.plate('front', cut([x0, y0, x1, y1], 3), -11, FACE, m.shell, [{ r: [x0 + 3, y0 + 3, x1 - 3, y1 - 3] }]);
        const at = (u: number, v: number, d: number): [number, number, number] => [D + d, v, W - u];
        k.quad([at(x0, y0, FACE), at(x1, y0, FACE), at(inn[2], inn[1], 0), at(inn[0], inn[1], 0)], m.shell);
        k.quad([at(x0, y1, FACE), at(x1, y1, FACE), at(inn[2], inn[3], 0), at(inn[0], inn[3], 0)], m.shell);
        k.quad([at(x0, y0, FACE), at(x0, y1, FACE), at(inn[0], inn[3], 0), at(inn[0], inn[1], 0)], m.shell);
        k.quad([at(x1, y0, FACE), at(x1, y1, FACE), at(inn[2], inn[3], 0), at(inn[2], inn[1], 0)], m.shell);
        k.mesh('front', [inn[0], inn[1], strip, inn[3]], -0.4, { k: 'round', p: 2.6, open: 0.5 }, [], 0, m.shell);
        k.plate('front', [strip, inn[1], inn[2], inn[3]], -1.2, 0, m.shell);
      }
      // The ports, on a plate let into the strip.
      const u = 175;
      line(k, 'front', box([165.5, 245, 184.6, 373.5]), face, 0.7);
      line(k, 'front', box([171.6, 253.2, 178.6, 268.6]), face, 0.7);
      k.plate('front', [171.9, 253.5, 178.3, 268.3], face, face + 0.6, m.shell, [], 3.1);
      k.disc('front', u, 261, 0.7, face + 0.6, face + 0.7, m.logo);
      k.disc('front', u, 283, 3.8, face, face + 0.1, m.dark);
      k.disc('front', u, 283, 3.3, face + 0.1, face + 0.6, m.shell);
      ports(k, 'front', 'v', u, [['c', 303], ['jack', 319], ['usbY', 336.5], ['usbY', 360.5]], face);
      for (const [t, v] of [['R', 276.4], ['TYPE-C', 296], ['USB3.0', 327.4], ['USB3.0', 351]] as [string, number][]) k.text('front', t, u, v, t === 'R' ? 3 : 1.7, face + 0.1, { color: logo });
      const ink = k.paint(logo, { roughness: 0.4 });
      doubleT(k, 'front', 85.5, 394.4, 7.4, FACE + 0.05, ink);
      k.text('front', 'thermaltake', 112, 394.6, 4.4, FACE + 0.2, { weight: 500, spacing: 0, color: logo });
    },
    top(k) {
      const { m } = k;
      // The lid, its long edges cut, with lying slots over a filter.
      const edge: Pt[] = [[0, 11], [EDGE, 0.4], [EDGE + 1.6, 0.4], [EDGE + 1.6, 1.8], [EDGE + 0.6, 1.8], [1.4, 11.4]];
      k.plate('back', edge, REAR - FRONT, 1.5, m.shell);
      k.plate('back', edge.map(([u, v]): Pt => [W - u, v]).reverse(), REAR - FRONT, 1.5, m.shell);
      k.plate('top', [REAR - 1.5, EDGE + 1.6, FRONT, W - EDGE - 1.6], -1.8, -0.4, m.shell, field(34, 27.6, 0, 17, 434, 8.8));
      k.mesh('top', [30, 20, 438, W - 20], -4, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      // The frame under it: a window over the fans, slots for their screws, and the opening the power supply goes in by.
      const slots = [-62.25, -52.5, 52.5, 62.25].flatMap((a) => [36, 130, 224, 318].map((x): Hole => pill([x, 102.5 + a - 2.3, x + 86, 102.5 + a + 2.3])));
      const wins = [0, 1, 2].map((i): Hole => ({ r: [42 + i * 125, 58, 160 + i * 125, 147], rad: 4 }));
      k.plate('top', [REAR + 1, 4, FRONT - 1, W - 4], -13.6, -12.4, m.shell, [...slots, ...wins, { r: [420, 40, 446, 165], rad: 3 }]);
      for (const q of k.rails) if (q.zone === 'top') q.cut = 1;
    },
    bottom(k) {
      const { m } = k;
      const d = FLOOR - k.floor;
      const r: Rect = [40, 30, 432, W - 30];
      k.plate('bottom', [REAR + 0.6, 0.6, FRONT, W - 0.6], d - 1.5, d, m.shell, [{ r, rad: 3 }, ...[52, 152].map((z): Hole => ({ c: [REAR + 8, z], rad: 1.8 }))]);
      // The filter slides out at the side, in a frame of bars.
      const [a, b, c, e]: Rect = [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5];
      const step = (c - a - 5) / 6;
      k.plate('bottom', [a, b, c, e], d, d + 1.6, m.dark, Array.from({ length: 12 }, (_, i): Hole => ({ r: [a + 5 + (i % 6) * step, i < 6 ? b + 5 : 104, a + (i % 6 + 1) * step, i < 6 ? 101 : e - 5], rad: 1.5 })), 2);
      k.mesh('bottom', [a + 3, b + 3, c - 3, e - 3], d + 0.6, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      // Four feet, cut back at the ends that face each other.
      for (const [x0, x1, y0, y1, p, q] of [[14, 79, 14, 59.5, 18, 44], [381.5, FRONT, 401.5, FRONT, 405, 431]] as const) for (const s of [0, 1]) {
        const z = (o: number, w: number): Pt => (s ? [W - o - w, W - o] : [o, o + w]);
        const [t0, t1] = z(2, 31);
        const [u0, u1] = z(8.5, 24.5);
        k.taper('bottom', [x0, t0, x1, t1], [y0, u0, y1, u1], d, d + 21.5, m.shell);
        const [g0, g1] = z(12, 17);
        k.box('bottom', [p, g0, q, g1], d + 21.5, d + 25, m.rubber);
      }
    },
    sides(k, _L, { open, white }) {
      const { m } = k;
      const [x0, x1, y0, y1] = [REAR + 1.5, FRONT - 0.4, 11.4, FLOOR - 0.4];
      if (!open) {
        glassPanel(k, 'side', [x0, y0, x1, y1], -3, 0, [17.4, 21.8, 36, 23], 1, white ? m.shell : m.frit);
      }
      // The far panel: plain above, lying slots below, over a filter.
      k.plate('far', [D - x1, y0, D - x0, y1], -1.4, 0, m.shell, field(36.4, 211.4, 0, 18, 425.6, 8.52), 0.6);
      k.mesh('far', [32, 204, 430, 371], -2.8, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
      for (const f of ['side', 'far'] as const) {
        const r = ([a, b, c, e]: Rect): Rect => (f === 'side' ? [a, b, c, e] : [D - c, b, D - a, e]);
        const e = -4.6;
        for (const q of [[x0, y0, 434.5, 25.3], [x0, 379.6, 434.5, 393], [x0, 25.3, 28.8, 379.6], [434.5, y0, FRONT - 0.6, 393]] as Rect[]) k.plate(f, r(q), e - 1.2, e, m.shell);
        for (const x of [92, 374.5]) {
          k.box(f, r([x - 12, 14, x + 12, 22]), e, e + 0.1, m.dark);
          k.box(f, r([x - 9, 14.6, x + 9, 21.4]), e + 0.1, e + 1.2, m.shell);
        }
        for (const [x, y] of [[26.7, 18.2], [26.7, 385.4], [422, 18.2], [422, 385.4]] as Pt[]) screw(k, f, r([x, 0, x, 0])[0], y, e);
      }
      // The upright cover in front of the power supply, folded once, screwed to the rails with four tabs.
      const e = -9;
      k.plate('side', [364, 25.4, 419, 379.4], e - 1.2, e, m.shell);
      k.plate(k.corner([341.4, W + e - 5], [364, W + e]), [0, 25.4, Math.hypot(22.6, 5), 379.4], -1.2, 0, m.shell);
      k.box('side', [341.4, 25.4, 342.6, 379.4], e - 40, e - 5, m.shell);
      k.box('side', [417.8, 25.4, 419, 379.4], e - 30, e, m.shell);
      for (const x of [348.8, 401]) for (const [v0, v1, s] of [[15.4, 27, 21], [377, 388.6, 383.2]] as const) {
        k.plate('side', [x - 9, v0, x + 9, v1], -4.6, -3.6, m.shell, [], 3);
        screw(k, 'side', x, s, -3.6);
      }
    },
    inside(k) {
      const { m } = k;
      // Pressed into the tray: the panel two drives go behind, a narrow one beside it, a hook and an oval.
      for (const r of [[37.3, 243, 219.3, 366], [230.5, 86, 267.5, 366], [179.4, 279.5, 189.8, 311]] as Rect[]) line(k, 'tray', box(r), 0, 0.9);
      k.plate('tray', [151, 284, 160, 310], 0, 3, m.shell, [], 1);
      for (const [x, y] of [[47.6, 297.5], [257, 240.4]] as Pt[]) {
        k.disc('tray', x, y, 5.6, 0, 0.6, m.shell);
        k.disc('tray', x, y, 2, 0.6, 0.7, m.dark);
      }
      for (const y of [285, 306.5]) k.disc('tray', 184.6, y, 1.8, 0, 0.1, m.dark);
      // The steel front the power supply stands against.
      const dot = { k: 'dots', p: 5.5, open: 0.38 } as Pattern;
      const field1: Rect = [44.7, 33, 159.8, 372.8];
      k.plate('front', [2, 11.4, W - 2, FLOOR - 1], 434.7 - D, 436 - D, m.shell, [
        { pts: [[44.7, 33], [147, 33], [147, 44.5], [159.8, 44.5], [159.8, 372.8], [44.7, 372.8]] }, { r: [149, 25.5, 183, 42.5], rad: 3 }, { r: [165.5, 295, 187, 374], rad: 4 },
        ...[53.5, 68.5, 90, 105].flatMap((v) => [30.5, 174.5].map((u): Hole => ({ r: [u - 6, v - 3.2, u + 6, v + 3.2] }))),
        ...[187.8, 203, 224.5, 239.7].flatMap((v) => [30.5, 174.5].map((u): Hole => ({ c: [u, v], rad: 2 }))),
      ]);
      const oval: Hole[] = [47.5, 152.6].flatMap((u) => [257.7, 362.6].map((v): Hole => pill([u - 2.6, v - 9.6, u + 2.6, v + 9.6])));
      k.mesh('front', field1, 435.6 - D, dot, oval.map((h) => ({ pts: ('pts' in h ? h.pts : []) })), 0, m.shell);
      for (const u of [47.5, 152.6]) for (const v of [257.7, 362.6]) k.plate('front', [u - 5, v - 12, u + 5, v + 12], 435.6 - D, 436.6 - D, m.shell, [pill([u - 2.6, v - 9.6, u + 2.6, v + 9.6])], 4.8);
      for (const q of k.rails) if (q.zone === 'front' || q.zone === 'bottom') q.cut = 1;
      // The floor over the filter, small holes nearly to its edges, with the fans' slots.
      const area: Rect = [30, 26, 428, W - 26];
      const slots = [-52.5, 52.5].flatMap((a) => [40, 160, 280].map((x): Hole => pill([x, 102.5 + a - 2.3, x + 112, 102.5 + a + 2.3])));
      k.plate('top', [REAR + 1.4, k.trayZ - 2, 434, W - 4], -PAN - 1.2, -PAN, m.shell, [{ r: area }]);
      k.mesh('top', area, -PAN - 0.6, { k: 'dots', p: 5.5, open: 0.38 }, slots, 0, m.shell);
      // Behind the tray's front end: the plate with a drive on it, and the box the screen's cable comes through.
      k.plate('tray', [331, 88, 422, 274], -2, -0.8, m.shell, [], 2);
      k.box('tray', [331, 25, 434, 88], -2, -0.8, m.shell);
      k.box('tray', [331, 25, 332.2, 274], -0.8, 8, m.shell);
      k.plate('tray', [348, 128, 417, 226], -9, -7.8, m.shell, [{ r: [358, 138, 407, 216], rad: 3 }], 3);
      k.plate('tray', [58, 262, 158, 338], -9, -7.8, m.shell, [{ r: [70, 272, 146, 328], rad: 3 }], 3);
      k.box('tray', [321.8, 204, 333.4, 229], 0, 5, m.rubber);
      // The power supply's rack: a frame at its sockets on two arms.
      const top = 52;
      k.plate('top', [343, 27, 433.6, 179], -top, -top + 1.2, m.shell, [{ r: [349, 34, 428, 172], rad: 3 }]);
      for (const z of [25.4, 179.4]) k.box('top', [420, z, 433.6, z + 1.2], -192, -top, m.shell);
      // The lead from the back to it.
      const lead = light ? k.paint('#e4e6e9', { roughness: 0.6 }) : m.rubber;
      const path: [number, number, number][] = [[34, 47.5, 25], [70, 45, 21], [150, 38, 12], [230, 33, 9], [310, 31, 16], [352, 32, 60], [372, 36, 84]];
      k.put('side', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(([x, y, w]) => new THREE.Vector3(x, -y, w - W)), false, 'centripetal'), 60, 3.3, 10), lead);
      k.box('back', [17.5, 36, 32.5, 59.5], -22, -13, lead);
      k.box('top', [362, 74, 382, 98], -top, -32, lead);
      // The socket, standing, screwed on above and below.
      k.plate('back', [[17, 26], [25, 22.6], [33, 26], [35.6, 34], [35.6, 61], [33, 69], [25, 72.4], [17, 69], [14.4, 61], [14.4, 34]], 0, 1.6, lead, [{ r: [15.8, 34, 34.2, 61], rad: 1 }]);
      k.plate('back', [15.8, 34, 34.2, 61], -1, 3, lead, [{ pts: [[17.4, 39.5], [20.6, 36.4], [32.6, 36.4], [32.6, 58.6], [20.6, 58.6], [17.4, 55.5]] }], 1);
      k.box('back', [17.4, 36.4, 32.6, 58.6], -13, -11, m.dark);
      for (const [a, b] of [[27.6, 40.5], [22.6, 47.5], [27.6, 54.5]] as Pt[]) k.box('back', [a - 2, b - 0.7, a + 2, b + 0.7], -11, 0, m.metal);
      for (const v of [27, 68]) screw(k, 'back', 25, v, 1.6);
      // The back: the lid's end with its handle and thumbscrews, the pressed frames, and the cover over the slot screws.
      k.plate('back', [[1, 11], [10.8, 1.4], [W - 10.8, 1.4], [W - 1, 11], [W - 1, 20], [1, 20]], 0, 1.4, m.shell, [{ r: [62, 7.5, 142, 19.6], rad: 3 }]);
      k.box('back', [62, 7.5, 142, 19.6], 0, 0.3, m.dark);
      for (const z of [33, 172]) thumb(k, 'back', z, 12.5, 11);
      line(k, 'back', box([11.6, 25, 193.6, 380]), 0, 1);
      line(k, 'back', box([41, 28, 189, 70]), 0, 0.9);
      k.box('back', [70.6, 74, 72, 231], 0, 1.2, m.shell);
      for (const a of [-52.5, 52.5]) for (const v of [97, 201.5]) screw(k, 'back', FAN[0] + a, v, 0.2);
      k.plate('back', [139, 226, 167, 377], 11.6, 12.8, m.shell, [], 1);
      k.box('back', [139, 226, 140.2, 377], 0, 12, m.shell);
      k.box('back', [139, 226, 167, 227.2], 0, 12, m.shell);
      k.box('back', [139, 375.8, 167, 377], 0, 12, m.shell);
      k.plate('back', [167, 290.5, 187, 311.5], 0, 1.2, m.shell, [], 2);
      thumb(k, 'back', 177, 301, 6);
      for (const z of [52, 152]) screw(k, 'back', z, 387, 0);
    },
  };
};

const pair = (wood: boolean): CaseStyle => ({ ...tr300(wood, false), versions: { Snow: tr300(wood, true) } });
export const TR300: CaseStyle = pair(false);
export const TR300_WS: CaseStyle = pair(true);
