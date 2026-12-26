/**
 * Cases from Phanteks, be quiet!, HYTE, Corsair, Cooler Master, Lian Li, Montech and Antec, drawn as the real thing. All
 * sizes in mm, in each side's own frame (see caseKit.ts); sources and guesses in docs/CASE_LOOKS.md.
 */
import type * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Face, Hole, Pattern, Rect } from './caseKit';
import { line, screw } from './casePa602';
import { frame, glassPanel, ports } from './caseParts';
import { bar, onBack, plus, sails, sideFans, sideFrame, type CaseOptions, type CaseStyle } from './caseStyle';

type Pt = [number, number];

const FINE: Pattern = { k: 'round', p: 2.2, open: 0.42 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };
/** Phanteks' level bricks. */
const BRICK: Pattern = { k: 'brick', p: 12, q: 12.8 };


/** The floor with its opening under the power supply, and the framed dust filter over it, `cols` x `rows` cells. */
export function floorFilter(k: CaseKit, [d0, d1]: [number, number], f: Rect, [cols, rows]: [number, number], under: Pattern, net = k.m.dark) {
  const { W, m } = k;
  k.plate('bottom', [d0, 0, d1, W], -2, 0, m.shell, [{ r: f, rad: 3 }]);
  k.mesh('bottom', f, -1, under);
  cells(k, f, [cols, rows], net);
}
/** A filter's frame, split into cells of fine mesh. */
export function cells(k: CaseKit, f: Rect, [cols, rows]: [number, number], net = k.m.dark) {
  const [w, h] = [(f[2] - f[0]) / cols, (f[3] - f[1]) / rows];
  const win = Array.from({ length: cols * rows }, (_, i): Rect => {
    const [c, r] = [i % cols, Math.floor(i / cols)];
    return [f[0] + c * w + 3, f[1] + r * h + 3, f[0] + (c + 1) * w - 3, f[1] + (r + 1) * h - 3];
  });
  k.plate('bottom', [f[0] - 6, f[1] - 6, f[2] + 6, f[3] + 6], 0, 2.4, net, win.map((r) => ({ r, rad: 2 })), 3);
  k.mesh('bottom', f, 1.2, DUST, [], 0, net);
}
/** Four feet: [from, to] of the rear and front pairs, `wide` across, sloping in by `slope` towards the middle of the case. */
export function blocks(k: CaseKit, rear: [number, number], front: [number, number], wide: number, slope: number, m: THREE.Material = k.m.shell, inset = 0) {
  const { W } = k;
  const h = k.H - k.floor;
  for (const [[a, b], s] of [[rear, 1], [front, -1]] as const)
    for (const v of [inset, W - wide - inset]) {
      const low: Rect = [a + (s < 0 ? slope : 0), v + (v > W / 2 ? slope / 3 : 0), b - (s > 0 ? slope : 0), v + wide - (v > W / 2 ? 0 : slope / 3)];
      k.taper('bottom', [a, v, b, v + wide], low, 0, h - 2, m);
      k.box('bottom', [low[0] + 3, low[1] + 3, low[2] - 3, low[3] - 3], h - 2, h, k.m.rubber);
    }
}

/** An upright or lying rubber grommet with a slit pattern: a star, or arrows down its length. */
function rubberPad(k: CaseKit, r: Rect, slits: 'star' | 'arrows' | 'fan', white: boolean, d = 0) {
  // White cases have white rubber, with the slits showing dark.
  const pad = white ? k.paint(k.shade(-0.07), { roughness: 0.9 }) : k.m.rubber;
  const line = k.paint(white ? '#5b5f66' : '#4a4d53', { roughness: 0.9 });
  k.plate('tray', [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3], d, d + 1.8, pad, [{ r, rad: 5 }], 7);
  k.plate('tray', r, d, d + 0.8, pad, [], 5);
  const [x, y] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const [w, h] = [(r[2] - r[0]) / 2 - 4, (r[3] - r[1]) / 2 - 4];
  const s = (a: Pt, b: Pt) => bar(k, 'tray', a, b, 0.8, d + 0.8, d + 1, line);
  if (slits === 'star') {
    s([x, y - h], [x, y + h]);
    s([x - w, y - h * 0.55], [x + w, y + h * 0.55]);
    s([x + w, y - h * 0.55], [x - w, y + h * 0.55]);
  } else if (slits === 'arrows') {
    s([x, y - h], [x, y + h]);
    for (const o of [-0.6, 0, 0.6]) for (const g of [-1, 1]) s([x, y + o * h], [x + g * w, y + o * h + w * 0.7]);
  } else if (w > h) for (const o of [-0.55, 0, 0.55]) s([x + o * w, y - h], [x + o * w * 1.3, y + h]);
  else for (const o of [-0.55, 0, 0.55]) s([x - w, y + o * h], [x + w, y + o * h * 1.3]);
}

/**
 * Panels bent round the front of the case, standing between two heights: glass, or a metal band. From `d0` along the glass
 * side, round a corner of radius R and across the front to `w1` from the glass side, or on round the far corner to `far`.
 */
function wrap(k: CaseKit, o: { d0: number; R: number; w1: number; far?: number; in?: number; t: number; h: [number, number] }, m: THREE.Material) {
  const { D, W } = k;
  const n = 14;
  const path = (g: number): Pt[] => {
    const r = Math.max(0.5, o.R - g);
    const arc = (a0: number, at: (a: number) => Pt) => Array.from({ length: n + 1 }, (_, i) => at(a0 + (i * Math.PI) / 2 / n));
    const near = arc(0, (a) => [D - g - r + r * Math.sin(a), W - g - r + r * Math.cos(a)]);
    if (o.far === undefined) return [[o.d0, W - g], ...near, [D - g, W - o.w1]];
    return [[o.d0, W - g], ...near, ...arc(0, (a) => [D - g - r + r * Math.cos(a), g + r - r * Math.sin(a)]), [o.far, g]];
  };
  const g = o.in ?? 0;
  k.plate('top', [...path(g), ...path(g + o.t).reverse()], -o.h[1], -o.h[0], m);
}
/** The outline of a roof or floor whose front corners are rounded, R on the glass side and r on the far side. */
function rounded(k: CaseKit, d0: number, R: number, r: number): Pt[] {
  const { D, W } = k;
  const a = Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 16);
  return [[d0, 0], ...a.map((q): Pt => [D - r + r * Math.sin(q), r - r * Math.cos(q)]), ...a.map((q): Pt => [D - R + R * Math.cos(q), W - R + R * Math.sin(q)]), [d0, W]];
}

/**
 * Long slots `w` wide and `p` apart in a rectangle, crossed by diagonal bars that split them. `lean` is how far a slot
 * runs along u for each mm down, `bow` how far its middle bends out. Gives the holes to cut.
 */
function slashes([a, b, c, d]: Rect, p: number, w: number, lean: number, bow: number, bars: { every: number; lean: number; w: number; from?: number }): Hole[] {
  const out: Hole[] = [];
  const h = d - b;
  const at = (s: number, v: number) => a + s + lean * (v - b) + bow * Math.sin((Math.PI * (v - b)) / h);
  const step = 5;
  const reach = Math.abs(lean) * h + Math.abs(bow);
  const clear = (u: number, v: number) => {
    if (u < a || u + w > c) return false;
    const q = (((u + w / 2 - a - bars.lean * (v - b) - (bars.from ?? 0)) % bars.every) + bars.every) % bars.every;
    return q > bars.w;
  };
  for (let s = -reach; s < c - a + reach; s += p) {
    let run: Pt[] = [];
    const end = () => {
      if (run.length > 2) out.push({ pts: [...run, ...run.map(([u, v]): Pt => [u + w, v]).reverse()] });
      run = [];
    };
    for (let v = b; v <= d + 0.01; v += step) {
      const u = at(s, v);
      if (clear(u, v)) run.push([u, v]);
      else end();
    }
    end();
  }
  return out;
}

/** Slots nested round one corner: each runs along u from u0, then turns down to v1. The outermost bends at (u1, v0). */
function elbows(u0: number, [u1, v0]: Pt, v1: number, n: number, p: number, w: number, step = p): Hole[] {
  const s = Math.sign(v1 - v0);
  const e = Math.sign(u1 - u0);
  return Array.from({ length: n }, (_, i) => {
    const [u, v] = [u1 - e * i * step, v0 + s * i * p];
    return { pts: [[u0, v], [u, v], [u, v1], [u - e * w, v1], [u - e * w, v + s * w], [u0, v + s * w]] as Pt[] };
  });
}

/** Large hexagons, `s` mm a side, drawn as ribs over a filter. */
function hexRibs(k: CaseKit, r: Rect, s: number, d0: number, d1: number, m: THREE.Material) {
  const h = (s * Math.sqrt(3)) / 2;
  const seen = new Set<string>();
  const inside = ([u, v]: Pt): Pt => [Math.max(r[0], Math.min(r[2], u)), Math.max(r[1], Math.min(r[3], v))];
  for (let i = 0, u = r[0]; u < r[2] + s; i++, u += s * 1.5)
    for (let v = r[1] + (i % 2 ? h : 0); v < r[3] + h; v += 2 * h)
      for (let j = 0; j < 6; j++) {
        const at = (q: number): Pt => [u + s * Math.cos((q * Math.PI) / 3), v + s * Math.sin((q * Math.PI) / 3)];
        const [a, b] = [inside(at(j)), inside(at(j + 1))];
        const key = [a, b].map((q) => q.map(Math.round).join()).sort().join('|');
        if (seen.has(key) || Math.hypot(a[0] - b[0], a[1] - b[1]) < 4) continue;
        seen.add(key);
        bar(k, 'bottom', a, b, 4, d0, d1, m);
      }
}

/** Montech's mark and name on a plate above the side fans. */
function montechPlate(k: CaseKit, [a, b, c, d]: Rect, d0: number) {
  const steel = k.paint('#b9bdc4', { metalness: 0.7, roughness: 0.35 });
  k.plate('tray', [a, b, c, d], d0, d0 + 1.5, steel, [], 1);
  const v = (b + d) / 2;
  const h = d - b;
  k.plate('tray', [[a + 3, d - 3], [a + 3 + h * 0.36, b + 3], [a + 3 + h * 0.72, d - 3]], d0 + 1.5, d0 + 1.8, k.m.dark, [{ pts: [[a + 3 + h * 0.18, d - 4.5], [a + 3 + h * 0.36, b + 3 + h * 0.3], [a + 3 + h * 0.54, d - 4.5]] }]);
  k.text('tray', 'MONTECH', (a + h * 0.9 + c) / 2, v, h * 0.36, d0 + 1.9, { weight: 700, spacing: 0.03, color: '#1d1f23' });
}

/** A bright thumbscrew standing `len` mm off a side: a knurled head on its shank. */
function brightScrew(k: CaseKit, f: Face, u: number, v: number, d: number, len = 9, r = 3.6) {
  k.disc(f, u, v, r * 0.55, d, d + len * 0.4, k.m.metal);
  k.disc(f, u, v, r, d + len * 0.4, d + len, k.m.metal, r * 0.93);
  for (const [w, h] of [[r * 0.62, 0.45], [0.45, r * 0.62]] as const) k.box(f, [u - w, v - h, u + w, v + h], d + len, d + len + 0.12, k.m.dark);
}
/** Small steel rivets set flush in a side. */
function rivets(k: CaseKit, f: Face, at: Pt[], d = 0) {
  for (const [u, v] of at) (k.disc(f, u, v, 2.6, d, d + 0.5, k.m.metal, 2.2), k.disc(f, u, v, 0.9, d + 0.5, d + 0.6, k.m.dark));
}

/** Montech's KING 95 PRO and 65 PRO: one chassis under different glass, panels, roof and light. */
function king(curved: boolean): CaseStyle {
  const dot: Pattern = curved ? { k: 'round', p: 8, q: 8, open: 0.45 } : { k: 'dots', p: 6.2, open: 0.46 };
  const fans = curved ? [161, 301] : [150, 290];
  const x = curved ? 360 : 350;
  const W = 300;
  return {
    front1: 452,
    trayEnd: curved ? x - 74 : 262,
    twoTone: 1,
    back: {
      slots: 7,
      slotW: 98,
      vent: dot,
      ventPts: curved ? plus(W, [12, 50, 125, 205], 20) : [[190, 42], [270, 42], [270, 90], [290, 90], [290, 160], [270, 160], [270, 375], [242, 375], [242, 200], [190, 200], [190, 160], [167, 160], [167, 90], [190, 90]],
      covers: { k: 'round', p: 6, open: 0.5 },
      areas: curved
        ? [{ r: onBack(W, [33, 212, 58, 375]), p: dot }, { r: onBack(W, [220, 75, 285, 190]), p: dot }]
        : [{ r: onBack(W, [218, 60, 285, 182]), p: dot, rad: 5 }],
      // The rear fan's screws ride in upright slots, at the vent's corners.
      ...(curved ? { screws: [24, 405] } : { cuts: [[172, 60], [285, 60], [172, 166], [285, 166]].map(([u, v]): Hole => ({ r: [u! - 3.5, v!, u! + 3.5, v! + 26], rad: 3.5 })), ventScrews: [[172, 80], [285, 80], [172, 172], [285, 172]] as Pt[] }),
      mat: 'inner',
      coverMat: 'inner',
    },
    tray: {},

    front(k, _L, o) {
      const { D, m } = k;
      const alu = k.paint(k.shade(0), { metalness: 0.45, roughness: 0.42 });
      if (curved) {
        wrap(k, { d0: 0, R: 44, w1: 212, t: 4, h: [3, 427] }, m.glass);
        const black = k.paint('#08090b', { roughness: 0.3 });
        for (const h of [[3, 34], [400, 427]] as [number, number][]) wrap(k, { d0: 0, R: 44, w1: 212, in: 4.1, t: 0.6, h }, black);
        k.box('side', [0, 34, 14, 400], -4.8, -4.1, black);
        // The light line between the glass and the panel, running on along the roof's edge.
        const lit = o.light();
        k.box('front', [212.6, 2, 216, 428], -6, -0.4, lit);
        k.box('front', [216, 0, W - 10, 2.4], -5, -0.6, lit);
        k.plate('top', [[D - 24, 0], [D - 8, 0], [D - 2.3, 2.3], [D, 8], [D, W - 216], [D - 24, W - 216]], -428, -3, alu);
      } else {
        k.plate('front', [0.5, 1, 212, 428], -4, 0, m.glass);
        k.plate('front', [0.5, 1, 212, 428], -4.6, -4.1, m.frit, [{ r: [0.7, 35, 206, 400], rad: 1 }]);
        k.box('front', [212.6, 1, W, 428], -24, 0, alu);
        for (const h of [0, 402]) k.box('front', [1, h, 212, h + 26], -16, -5, m.inner);
      }
      // Hair-thin brush lines on the panel.
      const line = k.paint(k.shade(-0.1), { metalness: 0.5, roughness: 0.35 });
      for (let u = 219, i = 0; u < W - 10; u += 2.1 + ((i * 7) % 5) * 0.6, i++) k.box('front', [u, 4, u + 0.25, 426], 0, 0.05, line);
      const u = curved ? 265 : 258;
      const [p, l, a, b, c, e, f] = curved ? [90, 117, 135, 150, 169, 196, 220] : [98, 123, 142, 156, 176, 203, 226];
      for (const [v, s] of [[p!, 9], [l!, 6]] as const) {
        k.plate('front', [u - s - 0.8, v - s - 0.8, u + s + 0.8, v + s + 0.8], 0, 0.2, m.dark, [], 3.4);
        k.plate('front', [u - s, v - s, u + s, v + s], 0.2, 0.9, alu, [], 3);
      }
      ports(k, 'front', 'v', u, [['jack', a!], ['jack', b!], ['usb', c!], ['usb', e!], ['c', f!]]);
      // The far side's strip up to the panel, and the frame's edges behind the glass.
      k.box('far', [curved ? 8 : 0, 3, curved ? 30 : 24, 428], -3, 0, curved ? alu : m.shell);
    },
    top(k) {
      const { D, m } = k;
      if (curved) {
        const r: Rect = [32, 40, 446, W - 30];
        k.plate('top', rounded(k, 0, 44, 10), -3, 0, m.shell, slashes(r, 14, 6.4, 0.5, 34, { every: 118, lean: -1.15, w: 12, from: 30 }));
        k.mesh('top', r, -3.4, DUST, [], 0, m.dark);
      } else {
        const r: Rect = [22, 24, 440, W - 18];
        k.plate('top', [0, 0, D, W], -3, 0, m.shell, [{ r, rad: 2 }]);
        k.mesh('top', r, -1.2, { k: 'round', p: 3.4, open: 0.4 }, [], 2);
      }
      k.plate('top', [4, k.trayZ, 430, W - 6], -7, -6, m.inner, [{ r: [30, W - 176, 420, W - 36], rad: 6 }]);
    },
    bottom(k, _L, o) {
      const { D, m } = k;
      const r: Rect = [18, W - 196, 430, W - 22];
      // The slide-out dust filter is white in the white 65, black in the others.
      const net = !curved && o.white ? k.paint(k.shade(-0.06), { roughness: 0.7 }) : m.dark;
      k.plate('bottom', curved ? rounded(k, 0, 44, 10) : [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 4 }]);
      k.mesh('bottom', r, -1.2, dot, [], 4, m.inner);
      k.plate('bottom', [r[0] - 8, r[1] - 8, r[2] + 6, r[3] + 8], 0, 3.4, net, [{ r, rad: 4 }], 4);
      k.mesh('bottom', r, 1.2, DUST, [], 4, net);
      hexRibs(k, r, 58, 0.4, 3.4, net);
      k.plate('back', [k.W / 2 - 60, 414, k.W / 2 + 44, 424], 0, 3, net, [], 3);
      if (curved) blocks(k, [25, 72], [390, 440], 40, 2, m.shell, 12);
      else blocks(k, [15, 75], [405, 460], 40, 2, m.shell, 6);
    },
    sides(k) {
      const { D, m } = k;
      if (!curved) {
        // On the back: the power supply bracket's own plate, the far panel's grip, and bright screws and rivets.
        k.plate('back', [[14, 44], [33, 44], [36, 38], [58, 38], [61, 44], [80, 44], [87, 52], [87, 180], [80, 187], [14, 187], [7, 180], [7, 52]], 0, 1.2, m.inner, [{ r: [15, 60, 82, 182], rad: 5 }]);
        frame(k, 'back', [16.5, 61.5, 80.5, 180.5], 1.5, 0, 2, m.inner);
        brightScrew(k, 'back', 46, 44.5, 1.2);
        k.plate('back', [0.5, 14, 8, 39], 0, 9, m.shell, [], 1.5);
        brightScrew(k, 'back', 5.5, 54, 0);
        rivets(k, 'back', [[88, 32], [150, 50], [21, 196], [74, 196], [16, 396], [70, 398], [84, 408], [146, 398], [38, 408], [240, 400]]);
      }
      sideFrame(k, 432, [18, 30, 431, 404], 3, 3);
      if (!curved) {
        glassPanel(k, 'side', [0, 1, D - 0.5, 428], -4, 0, [14, 34, 0.2, 28]);
        const v: Rect = [D - 425, 30, D - 26, 405];
        k.plate('far', [24.5, 1, D, 428], -2.5, 0, m.shell, [{ r: v, rad: 2 }], 1);
        k.mesh('far', v, -1, { k: 'round', p: 3.4, open: 0.4 }, [], 2);
        return;
      }
      const r: Rect = [D - 422, 40, D - 34, 385];
      k.plate('far', [30.5, 3, D, 428], -2.5, 0, m.shell, slashes(r, 13, 6, -0.5, -34, { every: 122, lean: 1.2, w: 12, from: 20 }), 2);
      k.mesh('far', r, -3, DUST, [], 0, m.dark);
    },
    inside(k, _L, o) {
      if (curved) {
        sideFans(k, [x - 72, 24, 448, 422], x, fans, 28, 66);
        montechPlate(k, [x - 36, fans[0]! - 98, x + 40, fans[0]! - 76], -26);
        // The drive box behind the tray, seen through the cut-out behind the CPU.
        k.plate('tray', [20, 82, 165, 190], -40, -38, k.m.inner, [], 3);
        return;
      }
      const { m } = k;
      // One tall plate holds both fans and reaches back behind the tray: a window for each fan, slots for other sizes,
      // a row of holes down its front edge and drive screws at the rear.
      const [p0, p1] = [-30, -28.5];
      const col: Rect = [420, 84, 426, 356];
      const slots = [97, 203, 237, 343].flatMap((v): Hole[] => [[298, v], [404, v]].map(([u, w]): Hole => ({ r: [u! - 2.5, w! - 13, u! + 2.5, w! + 13], rad: 2.5 })));
      k.plate('tray', [205, 22, 448, 422], p0, p1, m.inner, [...fans.map((v): Hole => ({ r: [x - 46, v - 66, x + 47, v + 66], rad: 7 })), ...slots, { r: col, rad: 1 }], 4);
      k.mesh('tray', col, p1 - 0.7, { k: 'dots', p: 6, open: 0.5 }, [], 1, m.inner);
      for (const u of [222, 268]) for (const v of [70, 150, 250, 330]) k.disc('tray', u, v, 3, p0 - 1.6, p0, m.inner, 4.6);
      // The bright screws that let it swing out.
      for (const [u, v] of [[318, 46], [x, 380]] as const) brightScrew(k, 'tray', u, v, p1, 7);
      montechPlate(k, [324, 36, 402, 58], p1);
      // The slanted wall between the tray and the fans, with two rubber flaps cut in a zigzag.
      const w = W - k.trayZ;
      const wall = k.corner([262, w], [288, w - p1]);
      const wide = Math.hypot(26, p1);
      const flaps: Rect[] = [[6, 70, wide - 7, 200], [6, 230, wide - 7, 360]];
      k.plate(wall, [0, 22, wide, 422], -1.2, 0, m.inner, flaps.map((r) => ({ r, rad: 2 })));
      const pad = o.white ? k.paint(k.shade(-0.05), { roughness: 0.9 }) : m.rubber;
      const slit = o.white ? k.paint('#5b5f66', { roughness: 0.9 }) : m.dark;
      for (const [a, b, c, d] of flaps) {
        k.plate(wall, [a, b, c, d], -1, 0.4, pad, [], 2);
        k.cableHoles.push({ r: [260, b, 276, d], deep: 6.6 });
        const n = 6;
        const step = (d - b - 8) / n;
        for (let i = 0; i < n; i++) {
          const y = b + 4 + i * step;
          bar(k, wall, [a + 3, y + step], [c - 3, y], 0.8, 0.4, 0.55, slit);
          if (i) bar(k, wall, [c - 3, y], [a + 3, y], 0.8, 0.4, 0.55, slit);
        }
      }
      // The drive box behind the tray, seen through the cut-out behind the CPU, with its four screws on the far side.
      k.box('tray', [20, 84, 166, 188], -66, -38, m.inner);
      for (const u of [42, 134]) for (const v of [104, 168]) (k.disc('tray', u, v, 4.6, -67.2, -66, m.inner), k.disc('tray', u, v, 2.2, -67.4, -67.2, m.metal));
    },
  };
}

/** Letters for the Evolv X2 Matrix, eight lights tall, a row of bits each, five wide but for the I. */
const LIGHTS: Record<string, string[]> = {
  M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1', '1...1'],
  A: ['.111.', '1...1', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
  T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'],
  R: ['1111.', '1...1', '1...1', '1111.', '1.1..', '1..1.', '1...1', '1...1'],
  I: ['111', '.1.', '.1.', '.1.', '.1.', '.1.', '.1.', '111'],
  X: ['1...1', '1...1', '.1.1.', '..1..', '..1..', '.1.1.', '1...1', '1...1'],
  9: ['.111.', '1...1', '1...1', '1...1', '.1111', '....1', '1...1', '.111.'],
  0: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  E: ['11111', '1....', '1....', '1111.', '1....', '1....', '1....', '11111'],
  V: ['1...1', '1...1', '1...1', '1...1', '1...1', '.1.1.', '.1.1.', '..1..'],
  O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  L: ['1....', '1....', '1....', '1....', '1....', '1....', '1....', '11111'],
  ' ': ['..'],
};
/** The Evolv X2 Matrix's cloth: a band along the top and bottom, round the front corner, and one up the back; 90 by 10 lights, 6.55 mm apart, shine through the lower one. */
function cloth(k: CaseKit, o: CaseOptions) {
  const { D, W, m } = k;
  const [far, R, pitch, start] = [29, 22, 6.55, 63.8];
  const [base, thread] = [k.paint(o.white ? '#6f7176' : '#141518', { roughness: 1 }), k.paint(o.white ? '#a9abb0' : '#54575e', { roughness: 1 })];
  /** Where the band is, s mm along it from its back end, g mm in from the glass: [from the back, from the far side]. */
  const [flat, bend] = [D - 7 - R - 20.8, (R * Math.PI) / 2];
  const at = (s: number, g = 7): Pt => {
    const r = R + 7 - g;
    if (s < flat) return [20.8 + s, W - g];
    const a = Math.min(bend, s - flat) / R;
    const [x, z] = [D - 7 - R + r * Math.sin(a), W - 7 - R + r * Math.cos(a)];
    return [x, z - Math.max(0, s - flat - bend)];
  };
  const end = flat + bend + W - 7 - R - far;
  const steps = [0, flat, ...Array.from({ length: 12 }, (_, i) => flat + (bend * (i + 1)) / 12), end];
  const weave: Pattern = { k: 'square', p: 1.7, q: 1.3, open: 0.42 };
  for (const h of [[26.8, 74.9], [424, 500.8]] as Pt[]) {
    // Past the lights the band goes on round the far corner in plain plastic.
    wrap(k, { d0: 20.8, R, w1: 0, far: 325, in: 7.5, t: 2, h }, m.inner);
    const rows = (g: number) => h.map((v) => steps.map((s): [number, number, number] => [at(s, g)[0], v, at(s, g)[1]]));
    k.skin(rows(7.2), base);
    k.skin(rows(7), thread, { pat: weave, at: h.map((v) => steps.map((s): Pt => [s, v])) });
    k.box('front', [W - far, h[0], W - far + 2, h[1]], -8, -6.4, o.light());
  }
  k.plate('side', [20.8, 74.9, 69, 424], -9, -7.2, base);
  k.mesh('side', [20.8, 74.9, 69, 424], -7, weave, [], 0, thread);
  const lit = k.paint('#ffffff', { emissive: '#ffffff', emissiveIntensity: 2.4 });
  let col = 0;
  for (const c of 'MATRIX 900 EVOLV') {
    const rows = LIGHTS[c]!;
    rows.forEach((bits, row) =>
      [...bits].forEach((bit, i) => {
        if (bit !== '1') return;
        const s = start - 20.8 + (col + i) * pitch;
        const [p, q] = [at(s - 2.5, 6.9), at(s + 2.5, 6.9)];
        const v = 439.7 + row * pitch;
        k.box(k.corner([p[0], W - p[1]], [q[0], W - q[1]]), [0, v - 2.5, 5, v + 2.5], 0, 0.2, lit);
      }),
    );
    col += rows[0]!.length + 1;
  }
}

/** Phanteks' Evolv X2, and the Matrix with cloth in place of its brushed bands and 900 lights behind the lower one. */
const evolvX2 = (matrix: boolean): CaseStyle => ({
  front1: 440,
  trayEnd: 325,
  back: {
    slots: 8,
    vent: { k: 'bars', p: 14.6, open: 0.62 },
    ventPts: [[91, 105], [214, 105], [214, 238], [91, 238]],
    covers: { k: 'brick', p: 12, q: 8 },
  },
  tray: {},
  shroud: { open: 1, top: [{ r: [66, 50, 428, 190], p: { k: 'hex', p: 9, open: 0.6 } }], side: [] },
  front(k, _L, o) {
    const { W, D, m } = k;
    k.plate('front', [0.5, 1, W, 520], -4, 0, m.glass);
    k.box('front', [0.5, 1, W, 21], -5, -4.1, m.frit);
    k.box('front', [0.5, 500, W, 520], -5, -4.1, m.frit);
    if (matrix) cloth(k, o);
    // Brushed bands behind the glass, their front corners rounded, a light line down each end.
    const alu = k.paint(o.white ? '#d3d6da' : '#4a4c52', { metalness: 0.6, roughness: 0.36 });
    for (const h of matrix ? [] : ([[22, 73], [422, 500]] as [number, number][])) {
      wrap(k, { d0: 20, R: 22, w1: 0, far: 325, in: 7, t: 2, h }, alu);
      k.box('far', [D - 332, h[0], D - 325, h[1]], -9, -7, o.light());
    }
    // The base: a flat box with its lower front corners bevelled.
    k.box('front', [0, 520, W, 552], -3, 0, m.shell);
  },
  top(k) {
    const { W, D, m } = k;
    // Slots that run forward and turn towards the far side, nested like a set of corners.
    k.plate('top', [0, 0, D, W], -4, 0, m.trim, elbows(16, [434, W - 17], W - 190, 16, 10.6, 5.4), 2);
    k.mesh('top', [14, W - 206, 436, W - 14], -4.4, DUST, [], 0, m.dark);
    for (const d of [365, 390]) k.plate('top', [d - 9, W - 203, d + 9, W - 193], 0, 0.8, m.metal, [], 1.5);
  },
  bottom(k) {
    const { W, D, m } = k;
    floorFilter(k, [0, D], [58, W - 180, 240, W - 40], [2, 1], { k: 'hex', p: 8, open: 0.6 });
    const h = k.H - k.floor;
    for (const [a, b, c, e] of [[37, 78, 43, 72], [380, 425, 386, 419]] as const)
      for (const v of [26, W - 66]) k.taper('bottom', [a, v, b, v + 40], [c, v + 6, e, v + 34], 0, h - 10, m.dark);
    // Two long plates the case stands on.
    for (const v of [8, W - 84]) k.plate('bottom', [0, v, D, v + 76], h - 10, h - 2, m.shell, [], 3);
    for (const v of [14, W - 78]) k.box('bottom', [8, v, D - 8, v + 64], h - 2, h, m.rubber);
  },
  sides(k, _L, o) {
    const { D, W, m } = k;
    glassPanel(k, 'side', [0, 1, D - 0.5, 520], -4, 0, [20, 21, 0.4, 20]);
    k.box('side', [0, 520, D - 3, 552], -3, 0, m.shell);
    k.text('side', 'PHANTEKS', 51, 514, 7, 0.15, { weight: 800, spacing: 0.02, color: o.white ? '#85888e' : '#d9dce1' });
    k.plate('side', [[328, 526], [446, 526], [446, 546], [318, 546]], 0, 1.2, m.trim);
    ports(k, 'side', 'u', 536, [['jack', 356], ['usb', 381], ['usb', 403], ['c', 428]], 1.2);
    // Steel as far as the tray, glass ahead of it.
    const u = D - 325;
    k.plate('far', [0.5, 1, u, 520], -4, 0, m.glass);
    k.box('far', [0.5, 1, u, 21], -5, -4.1, m.frit);
    k.box('far', [0.5, 500, u, 520], -5, -4.1, m.frit);
    k.box('far', [u + 0.6, 1, D, 520], -2.5, 0, m.shell);
    k.box('far', [3, 520, D, 552], -3, 0, m.shell);
    frame(k, 'far', [D - 313, 252, D - 307, 270], 2, 0, 0.8, m.trim);
    // The deep frame the back sits in.
    for (const z of [0, W - 9]) k.box('back', [z ? z : 4, 2, z ? W - 5 : 9, 548], 0, k.rx, m.shell);
    k.box('back', [9, 3, W - 9, 12], 0, k.rx, m.shell);
    sideFrame(k, 60, [k.rx + 8, 76, 59, 418]);
  },
  inside(k) {
    const { m } = k;
    // The tray's front edge, and the graphics card's prop on it.
    k.box('tray', [321, 74, 325, 420], -26, 3, m.inner);
    k.box('tray', [326, 352, 340, 410], -14, 12, m.inner);
    k.plate('tray', [[334, 337], [356, 337], [356, 392], [344, 404], [334, 404]], -8, 10, m.dark);
  },
});

export const MAKERS: Record<Extract<CaseLookId, 'g400a' | 'nv7' | 'evolv-x2' | 'evolv-x2-matrix' | 'light-base-600' | 'y40' | '6500x' | 'td500-mesh' | 'lancool-205' | 'air-903' | 'king-95' | 'king-65' | 'sky-two' | 'air-100' | 'c8' | 'montech-xr' | 'g360a'>, CaseStyle> = {
  // ----- Phanteks -----
  g400a: {
    front1: 449,
    back: {
      slots: 7,
      vent: BRICK,
      ventPts: plus(230, [7, 45, 145, 195], 20),
      covers: BRICK,
      areas: [{ r: onBack(230, [15, 208, 70, 370]), p: BRICK, rad: 2 }],
      screws: [30, 455],
      screwLen: 10,
    },
    tray: {},
    shroud: { top: [
        { r: [28, 60, 183, 190], p: BRICK },
        { r: [227, 60, 410, 190], p: BRICK },
        { r: [186, 60, 224, 106], p: BRICK },
        { r: [186, 140, 224, 190], p: BRICK },
        { r: [186, 109, 224, 137] },
        { r: [44, 34, 112, 50] },
      ], side: [], open: 1 },
    front(k) {
      const { W, D, m } = k;
      // The bezel leans back a little: 20 mm shallower at the top than at the foot.
      const f = k.slope([474, 0], [D, 505]);
      const cut = (n: number, c: number, h: number): Pt[] => [[n + c, n], [W - n - c, n], [W - n, n + c], [W - n, h - c], [W - n - c, h], [n + c, h], [n, h - c], [n, n + c]];
      const hole: Pt[] = [[24, 14], [80, 14], [85, 20], [145, 20], [150, 14], [206, 14], [218, 26], [218, 472], [204, 487], [26, 487], [12, 472], [12, 26]];
      k.plate(f, cut(0, 10, 496), -6, 0, m.shell, [{ pts: hole }]);
      k.plate(f, cut(5, 10, 492), -9, -5, m.trim, [{ pts: hole }]);
      k.mesh(f, hole, -3, { k: 'brick', p: 6, q: 6.4 });
      for (const s of ['side', 'far'] as const) {
        const at = (u: number) => (s === 'side' ? u : D - u);
        k.plate(s, ([[450, 0], [474, 0], [494, 500], [494, 520], [464, 520], [450, 492]] as Pt[]).map(([u, v]) => [at(u), v]), -3, 0, m.shell);
      }
      k.box('top', [450, 0, 474, W], -3, 0, m.shell);
      // The foot blocks that the bezel ends in.
      for (const u of [0, 187]) k.plate('front', u ? [[187, 496], [W, 482], [W, 520], [197, 520]] : [[0, 482], [43, 496], [33, 520], [0, 520]], -40, 0, m.shell);
      k.plate('front', [4, 4, W - 4, 488], 449 - D, 450.5 - D, m.inner, [120, 257, 396].map((v) => ({ c: [115, v] as Pt, rad: 66 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [45, 25, 444, 170];
      k.plate('top', [0, 0, 450, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 3);
      k.plate('top', [32, 82, 43, 112], 0, 0.8, m.dark, [], 2);
      ports(k, 'top', 'u', W - 218, [['c', 297], ['usb', 320], ['usb', 347], ['jack', 380], ['reset', 393, 6], ['power', 410, 13]]);
    },
    bottom(k) {
      const { W } = k;
      floorFilter(k, [0, 450], [22, W - 184, 200, W - 30], [2, 1], BRICK);
      k.box('back', [95, k.floor - 2, 145, k.floor + 4], 0, 8, k.m.dark);
      blocks(k, [3, 58], [404, 456], 40, 20);
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 449, [18, 24, 430, 392]);
      k.box('side', [0, 0, 450, 9.5], -3, 0, m.shell);
      glassPanel(k, 'side', [0, 10, 450, 412], -4, 0, [28, 29, 28, 29]);
      k.box('side', [30, 384, 420, 386.4], -5.4, -4.7, o.light());
      k.text('side', 'PHANTEKS', 388, 396.5, 8, -3.9, { weight: 800, spacing: 0.02, color: k.shade(-0.6) });
      const low: Rect = [14, 424, 436, 472];
      k.plate('side', [0, 412.6, 450, 490], -2.5, 0, m.shell, [{ r: low, rad: 1 }]);
      k.mesh('side', low, -1, { k: 'round', p: 3.2, open: 0.4 });
      const f: Rect = [D - 415, 405, D - 35, 466];
      k.plate('far', [45, 0, D, 490], -2.5, 0, m.shell, [{ r: f, rad: 1 }], 1);
      k.mesh('far', f, -1, { k: 'round', p: 3.2, open: 0.4 });
      for (const u of [1.5, k.W - 5.5]) k.plate('back', [u, 200, u + 4, 275], 0, 5, m.shell, [], 1.5);
    },
    inside(k) {
      const { m } = k;
      // The raised plate towards the front, with two rubber grommets cut into small flaps.
      k.plate('tray', [281, 47, 411, 360], 0, 3, m.inner, [], 5);
      for (const [a, b, c, d] of [[284, 107, 318, 184], [284, 228, 318, 303]] as Rect[]) {
        k.plate('tray', [a, b, c, d], 3, 4.4, m.trim, [], 4);
        for (let v = b + 10; v < d - 6; v += 11) k.box('tray', [a + 4, v, c - 4, v + 0.8], 4.4, 4.6, m.dark);
        k.box('tray', [(a + c) / 2 - 0.4, b + 5, (a + c) / 2 + 0.4, d - 5], 4.4, 4.6, m.dark);
      }
    },
  },

  nv7: {
    front1: 518,
    trayEnd: 367,
    back: {
      slots: 8,
      slotW: 104,
      vent: BRICK,
      ventPts: [[126, 37], [225, 37], [225, 300], [126, 300]],
      covers: BRICK,
      areas: [{ r: [183, 337, 233, 445], p: BRICK }, { r: [183, 480, 233, 508], p: BRICK }],
      tilt: 41,
      screws: [20],
    },
    tray: { bottom: 530 },
    front(k, _L, o) {
      const { W, D, m } = k;
      const face: Pt[] = [[0.5, 0], [W, 0], [W, 527], [0.5, 568]];
      k.plate('front', face, -4, 0, m.glass);
      k.plate('front', face, -4.8, -4.1, m.frit, [{ r: [0.8, 35, 216, 518], rad: 1 }]);
      k.box('far', [0, 0, 20, 527], -3, 0, m.shell);
      // Ports on a slanted plate under the front's sloping edge.
      const edge = (u: number) => 568 - (41 * u) / W;
      k.plate('front', [[158, edge(158) + 1], [242, edge(242) + 1], [242, edge(242) + 15], [158, edge(158) + 15]], -40, -3, m.shell);
      for (const [p, u] of [['jack', 169], ['c', 184], ['usb', 204], ['usb', 227]] as const) ports(k, 'front', 'u', edge(u) + 8, [[p, u]], -3);
      // The light lines round the cover above the board, and down its front edge.
      const lit = o.light();
      k.box('tray', [83, 176, 370, 178], 44, 50, lit);
      k.box('tray', [362, 178, 364, 500], 0, 5, lit);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [62, 37, 512, W - 10];
      k.plate('top', [0, 0, D, W], -2, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 3, open: 0.42 }, [], 3);
    },
    bottom(k) {
      const { W, D, m } = k;
      const h = k.H - k.floor;
      // The floor slopes up towards the far side, slotted for the fans that sit on the deck over it.
      const y = (z: number) => 527 + (41 * z) / W;
      k.quad([[0, y(0), 0], [D, y(0), 0], [D, y(W), W], [0, y(W), W]], m.shell);
      k.quad([[0, y(0) - 2, 0], [D, y(0) - 2, 0], [D, y(W) - 2, W], [0, y(W) - 2, W]], m.inner, true);
      const s: Hole[] = [];
      for (let d = 84; d < 500; d += 11) s.push({ r: [d, 116, d + 5, 232], rad: 2 });
      k.plate('top', [k.rx + 4, k.trayZ, D - 14, W - 6], -529, -527.5, m.inner, s);
      // An open base under it: posts at the far corners, bars along the sides and across both ends.
      for (const v of [0, W - 16]) k.box('bottom', [0, v, D, v + 16], h - 10, h - 3, m.shell);
      for (const u of [0, D - 16]) k.box('bottom', [u, 0, u + 16, W], h - 10, h - 3, m.shell);
      for (const [a, b] of [[0, 48], [484, D]] as const) {
        k.box('bottom', [a, 0, b, 14], -41, h - 3, m.shell);
        k.box('bottom', [a, W - 14, b, W], 0, h - 3, m.shell);
        for (const v of [1, W - 21]) k.box('bottom', [a + 1, v, b - 1, v + 20], h - 3, h, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 0, D - 0.5, 568], -4, 0, [40, 35, 0.4, 48]);
      sideFrame(k, 516, [k.rx + 14, 34, 515, 522]);
      const v: Rect = [22, 75, D - 375, 520];
      const s: Rect = [D - 250, 25, D - 108, 150];
      k.plate('far', [20.5, 0, D - 385, 526], -2, 0, m.shell, [{ r: [24, 75, 143, 518], rad: 2 }]);
      k.mesh('far', [24, 75, 143, 518], -1, { k: 'round', p: 3.4, open: 0.42 }, [], 2);
      k.plate('far', [v[2] - 8, 0, D, 526], -2, 0, m.shell, [{ r: s, rad: 1 }]);
      k.mesh('far', s, -1, { k: 'round', p: 3.4, open: 0.3 }, [], 1);
      // The frame the back sits in.
      k.box('back', [0, 0, 10, 526], 0, k.rx - 2, m.shell);
      k.box('back', [k.W - 10, 0, k.W - 5, 560], 0, k.rx - 2, m.shell);
    },
    inside(k) {
      const { m } = k;
      // The large cover over the power supply, above the board.
      k.plate('tray', [83, 35, 370, 174], 47, 49, m.inner, [], 1);
      k.box('tray', [83, 174, 370, 176], 0, 49, m.inner);
      k.box('tray', [368, 35, 370, 174], 0, 47, m.inner);
      k.box('tray', [83, 35, 85, 174], 0, 47, m.inner);
      k.plate('tray', [320, 197, 332, 325], 0, 14, m.dark, [], 2);
      sideFans(k, [373, 34, 516, 528], 431, [110, 230, 350, 470], 40);
    },
  },

  'evolv-x2': evolvX2(false),
  'evolv-x2-matrix': evolvX2(true),

  // ----- be quiet! -----
  'light-base-600': {
    front1: 432,
    trayEnd: 281,
    back: {
      slots: 7,
      slotW: 100,
      vent: { k: 'hex', p: 8.6, open: 0.7 },
      ventPts: plus(305, [22, 88, 135, 223], 16),
      covers: { k: 'hex', p: 5.8, open: 0.6 },
      screws: [20, 412],
      screwLen: 9,
    },
    tray: {},
    front(k, _L, o) {
      const { W, D, m } = k;
      const f = k.floor;
      k.plate('front', [0.5, 1, 222, f], -4, 0, m.glass);
      k.plate('front', [0.5, 1, 222, f], -4.6, -4.1, m.frit, [{ r: [0.7, 26, 212, f - 26], rad: 1 }]);
      const alu = k.paint(k.shade(0), { metalness: 0.4, roughness: 0.45 });
      k.box('front', [222.6, 1, 252, f], -20, 0, alu);
      const u = 237;
      ports(k, 'front', 'v', u, [['button', 144, 7], ['c', 164], ['usb', 187], ['usb', 260], ['jack', 279], ['button', 298, 5]]);
      k.plate('front', [u - 6.4, 206, u + 6.4, 240], 0, 0.8, m.trim, [], 2);
      k.box('front', [u - 0.7, 212, u + 0.7, 234], 0.8, 1, m.logo);
      // The ribbed corner: upright ribs with a strip of light between each pair, on the front and round on the far side.
      const lit = o.light();
      k.box('front', [252, 1, W - 4, f], -20, -7, m.dark);
      k.box('far', [4, 1, 81, f], -20, -7, m.dark);
      k.box('front', [W - 8, 1, W, f], -8, 0, alu);
      for (let i = 0; i < 4; i++) {
        const a = 252 + i * 11.6;
        k.box('front', [a, 1, a + 4.6, f], -7, 0, alu);
        k.box('front', [a + 5.6, 3, a + 10.4, f - 2], -7, -5.6, lit);
      }
      for (let i = 0; i < 4; i++) {
        const a = 19 + i * 18;
        k.box('far', [a, 1, a + 7, f], -7, 0, alu);
        k.box('far', [a - 9, 3, a - 2, f - 2], -7, -5.6, lit);
      }
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [14, 62, 436, W - 14];
      // Long slots from back to front, split by a few slanting bars; the ribs carry on over the edge.
      const turned = slashes([r[1], r[0], r[3], r[2]], 12, 6.4, 0, 0, { every: 96, lean: 0.62, w: 9, from: 40 }).map((h) => ({ pts: (h as { pts: Pt[] }).pts.map(([a, b]): Pt => [b, a]) }));
      k.plate('top', [0, 54, D - 4.5, W], -3, 0, m.shell, turned);
      k.mesh('top', r, -3.4, DUST, [], 0, m.dark);
      k.box('top', [0, 0, D - 20, 54], -3, 0, m.shell);
      k.box('top', [D - 20, 0, D, 54], -3, -1, m.dark);
      for (let i = 0; i < 5; i++) k.box('top', [D - 20, i * 11.6, D, i * 11.6 + 5.4], -1, 0, m.shell);
      k.text('top', 'be quiet!', 250, 30, 9, 0.2, { weight: 800, spacing: -0.02, color: k.shade(-0.4) });
    },
    bottom(k) {
      const { W, D, m } = k;
      const r: Rect = [18, W - 184, 432, W - 18];
      const turned = slashes([r[1], r[0], r[3], r[2]], 12, 6.4, 0, 0, { every: 96, lean: 0.62, w: 9, from: 40 }).map((h) => ({ pts: (h as { pts: Pt[] }).pts.map(([a, b]): Pt => [b, a]) }));
      k.plate('bottom', [0, 0, D - 5, W], -3, 0, m.shell, turned);
      k.mesh('bottom', r, -3.4, DUST, [], 0, m.dark);
      blocks(k, [24, 74], [378, 428], 34, 4, m.shell, 10);
    },
    sides(k) {
      const { D, m } = k;
      const f = k.floor;
      glassPanel(k, 'side', [0, 1, D - 0.5, f], -4, 0, [16, 25, 0.2, 25]);
      sideFrame(k, 431, [18, 26, 430, f - 26]);
      const r: Rect = [132, 24, D - 12, f - 22];
      k.plate('far', [82, 1, D, f], -2.5, 0, m.shell, slashes(r, 12, 6.4, 0, 0, { every: 128, lean: 0.75, w: 10, from: 60 }));
      k.mesh('far', r, -3, DUST, [], 0, m.dark);
      k.text('far', 'be quiet!', 101, 99, 11, 0.2, { weight: 800, spacing: -0.02, turn: -Math.PI / 2, color: k.shade(-0.45) });
    },
    inside(k) {
      sideFans(k, [284, 24, 430, 420], 345, [91, 211, 331]);
      // The drive box behind the tray, and the tall cable cover seen through the openings.
      k.plate('tray', [200, 32, 280, 405], -40, -38, k.m.inner);
      for (const h of [[118, 78, 144, 88], [160, 78, 186, 88]] as Rect[]) k.plate('tray', h, 0, 1, k.m.inner, [], 2);
    },
  },

  // ----- HYTE -----
  y40: {
    front1: 428,
    trayEnd: 274,
    twoTone: 1,
    back: {
      slots: 7,
      slotW: 60,
      vent: { k: 'square', p: 10.5, q: 15, open: 0.52 },
      ventPts: [[103, 25], [213, 25], [213, 168], [103, 168]],
      covers: { k: 'diag', p: 8, open: 0.55 },
      vertical: 4,
      vertAt: [140, 234, 223, 341],
      mat: 'inner',
      coverMat: 'inner',
      screws: [60, 400],
    },
    tray: {},
    shroud: { top: Array.from({ length: 13 }, (_, i) => ({ r: [30, 48 + i * 12, 392, 53 + i * 12] as Rect })), side: [], mat: 'inner', end: 1 },
    front(k, _L, o) {
      const { W, D, m } = k;
      const black = k.paint('#0b0c0e', { roughness: 0.35 });
      k.plate('front', [0.5, 33, W, 427], -5, -1, m.glass);
      k.box('front', [0.5, 33, W, 45], -5.7, -5.1, black);
      k.box('front', [0.5, 418, W, 427], -5.7, -5.1, black);
      k.box('front', [W - 14, 33, W, 427], -5.7, -5.1, black);
      k.box('front', [0, 2, W, 32.4], -4, 0, m.shell);
      k.box('front', [0, 427.6, W, 461], -4, 0, m.shell);
      ports(k, 'front', 'u', 443, [['jack', 78], ['usb', 95], ['usb', 141], ['c', 158]], 0, true);
      // The power button is a lit square ring.
      k.plate('front', [111, 436, 125, 450], 0, 0.8, k.paint('#f2f4f7', { emissive: '#ffffff', emissiveIntensity: 0.6 }), [{ r: [113.4, 438.4, 122.6, 447.6], rad: 0.5 }], 1);
      k.box('front', [113.4, 438.4, 122.6, 447.6], 0, 0.6, m.trim);
      void o;
    },
    top(k) {
      const { W, D, m } = k;
      // Lines that run forward and turn towards the far side.
      k.plate('top', [0, 0, D, W], -3, 0, m.shell, elbows(16, [424, W - 14], 14, 20, 10.4, 5), 2);
      k.mesh('top', [14, 12, 426, W - 12], -3.6, DUST, [], 0, m.dark);
      k.text('top', 'HYTE', 24, W - 7, 4, 0.1, { weight: 800, spacing: 0.15, color: k.shade(-0.3) });
    },
    bottom(k) {
      const { W, D, m } = k;
      const s: Hole[] = [];
      for (let i = 0; i < 14; i++) s.push({ r: [40, 40 + i * 12, 400, 45 + i * 12], rad: 2 });
      k.plate('bottom', [0, 0, D, W], -3, 0, m.shell, s, 1);
      k.mesh('bottom', [36, 36, 404, 206], -3.6, DUST, [], 0, m.dark);
      // Two low bars across.
      for (const d of [30, D - 62]) (k.plate('bottom', [d, 26, d + 32, W - 26], 0, 8, m.dark, [], 5), k.plate('bottom', [d + 3, 30, d + 29, W - 30], 8, 10, m.rubber, [], 4));
    },
    sides(k) {
      const { D, m } = k;
      const black = k.paint('#0b0c0e', { roughness: 0.35 });
      k.box('side', [0, 2, D - 4, 29], -4, 0, m.shell);
      k.box('side', [0, 427.6, D - 4, 461], -4, 0, m.shell);
      k.plate('side', [4, 30, D - 1.2, 427], -5, -1, m.glass);
      k.box('side', [4, 30, D - 5, 44], -5.7, -5.1, black);
      k.box('side', [4, 418, D - 5, 427], -5.7, -5.1, black);
      k.box('side', [0, 30, 14, 427], -7, -5.1, m.inner);
      // The far panel: upright lines at the front that turn to run back across the lower half.
      const turned = elbows(44, [417, 14], D - 14, 19, 10.6, 5).map((h) => ({ pts: (h as { pts: Pt[] }).pts.map(([v, u]): Pt => [u, v]) }));
      k.plate('far', [0, 2, D, 461], -2.5, 0, m.shell, turned);
      k.mesh('far', [12, 42, D - 12, 420], -3, DUST, [], 0, m.dark);
    },
    inside(k) {
      const { m } = k;
      const steel = m.inner;
      // The wall of the side fans: a grid with lines fanning out towards the back.
      k.plate('tray', [276, 40, 428, 346], -11, -9, steel, [{ r: [283, 54, 395, 318], rad: 3 }]);
      k.mesh('tray', [283, 54, 395, 318], -10, { k: 'bars', p: 13, open: 0.7 }, [], 3, steel);
      for (let i = 0; i < 12; i++) {
        const v = 66 + i * 20;
        bar(k, 'tray', [283, v + (v - 186) * 0.34], [395, v], 5, -10.4, -9, steel);
      }
      k.box('tray', [274.5, 40, 276, 346], -11, 0, steel);
      // The curved fins that sweep out from the round plate, behind the opening.
      for (let i = 0; i < 44; i++) {
        const a = -0.95 + i * 0.09;
        const p = (r: number, t: number): [number, number] => [107.4 + r * Math.cos(t), 100.8 + r * Math.sin(t)];
        k.plate('tray', [p(50, a), p(76, a + 0.24), p(116, a + 0.46), p(116, a + 0.485), p(76, a + 0.28), p(50, a + 0.04)], -3.4, -2.4, m.dark);
      }
      k.ring('tray', 107.4, 100.8, 50.4, 0.9, 0.2, m.dark);
      // The riser's bar in the case's colour. Its cable is drawn with the build (riser.ts).
      k.plate('tray', [29, 191, 173, 207], 58, 92, m.shell, [], 3);
      k.text('tray', 'HYTE', 154, 199, 6, 92.3, { weight: 800, spacing: 0.15, color: k.shade(-0.5) });
      // On the back: the plate over the upright slots, and the raised outline round the openings.
      k.plate('back', [135, 175, 223, 211], 0, 1.4, steel, [], 4);
      k.text('back', 'HYTE', 176, 189, 9, 1.6, { weight: 800, spacing: 0.15, color: '#d9dce1' });
      k.text('back', 'graphics', 176, 203, 4, 1.6, { weight: 600, color: '#d9dce1' });
    },
  },

  // ----- Corsair -----
  '6500x': {
    front1: 470,
    trayEnd: 314,
    accent: '#ece81a',
    back: {
      slots: 8,
      vent: { k: 'tri', p: 19, bar: 2.4 },
      ventPts: [[178, 78], [313, 78], [313, 225], [178, 225]],
      covers: { k: 'tri', p: 12, bar: 1.7 },
      areas: [
        { r: [113, 20, 283, 65], p: { k: 'tri', p: 19, bar: 2.4 }, rad: 3 },
        { r: [250, 246, 306, 395], p: { k: 'tri', p: 19, bar: 2.4 }, rad: 3 },
        { r: [158, 412, 278, 455], p: { k: 'tri', p: 19, bar: 2.4 }, rad: 3 },
        { r: [21, 50, 98, 175], p: { k: 'tri', p: 19, bar: 2.4 }, rad: 3 },
      ],
      screws: [36, 440],
      screwLen: 8,
    },
    tray: {},
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 1, 212, 470], -4, 0, m.glass);
      k.plate('front', [0.5, 1, 212, 470], -4.6, -4.1, m.frit, [{ r: [0.7, 28, 204, 440], rad: 1 }]);
      k.box('front', [212.8, 1, W, k.H - 3], -10, 0, m.shell);
      sails(k, 'front', 272, 378, 20, 0.05);
      k.box('far', [0, 1, 10, 470], -3, 0, m.shell);
      k.plate('front', [4, 4, 212, 468], 470 - D, 471.5 - D, m.inner, [{ r: [8, 30, 202, 440], rad: 2 }]);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [6, W - 208, D - 9, W - 5];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 2);
      k.plate('top', [4, k.trayZ, 468, W - 6], -6, -5, m.inner, [{ r: [30, W - 176, 450, W - 38], rad: 6 }]);
      const at = W - 301;
      ports(k, 'top', 'u', at, [['jack', 316], ['usbY', 334], ['usbY', 350], ['usbY', 367], ['usbY', 384], ['c', 400], ['led', 418]], 0, true);
      k.plate('top', [432, at - 8, 448, at + 8], 0, 0.9, m.trim, [], 2);
      frame(k, 'top', [435, at - 5, 445, at + 5], 0.7, 0.9, 1.1, m.logo);
    },
    bottom(k) {
      const { W, D, m } = k;
      const f: Rect = [30, W - 196, 440, W - 34];
      k.plate('bottom', [0, 0, D, W], -2.5, 0, m.shell, [{ r: f, rad: 3 }]);
      k.mesh('bottom', f, -1.2, { k: 'tri', p: 19, bar: 2.4 }, [], 3, m.inner);
      cells(k, f, [6, 2]);
      // Long bevelled feet across each end.
      const h = k.H - k.floor;
      for (const v of [0, W - 58]) for (const [a, b, c, e] of [[0, 65, 0, 40], [410, D - 11, 435, D - 11]] as const) {
        k.taper('bottom', [a, v, b, v + 58], [c, v, e, v + 58], 0, h - 3, m.shell);
        k.box('bottom', [c + 5, v + 6, e - 5, v + 52], h - 3, h, m.rubber);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 1, D - 0.5, 470], -4, 0, [18, 27, 0.2, 30]);
      sideFrame(k, 469, [22, 28, 468, 440]);
      const v: Rect = [14, 5, D - 4, 465];
      k.plate('far', [10.5, 1, D, 470], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, { k: 'round', p: 3, open: 0.44 }, [], 1);
    },
    inside(k) {
      const { m } = k;
      sideFans(k, [317, 26, 466, 464], 378, [125, 245, 365]);
      // The double drive plate behind the tray, and the pull tab under the slots.
      k.plate('tray', [16, 62, 184, 172], -46, -44, m.inner, [], 4);
      for (const u of [22, 102]) frame(k, 'tray', [u, 70, u + 74, 164], 1.4, -44, -43, m.inner);
      k.text('tray', 'CORSAIR', 140, 116, 7, -43.7, { spacing: 0.2, color: k.shade(-0.25) });
      k.plate('back', [138, 427, 200, 443], 0, 1.6, m.rubber, [], 3);
      sails(k, 'back', 150, 435, 9, 1.7);
      k.text('back', '//6500', 200, 10, 6, 0.15, { weight: 700, color: k.shade(-0.3) });
    },
  },

  // ----- Cooler Master -----
  'td500-mesh': {
    front1: 447,
    back: {
      slots: 7,
      slotW: 86,
      vent: { k: 'diag', p: 15, open: 0.55 },
      ventPts: [[95, 56], [186, 56], [186, 200], [95, 200]],
      covers: { k: 'diag', p: 11, open: 0.55 },
      areas: [{ r: [158, 225, 190, 367], p: { k: 'diag', p: 15, open: 0.55 }, rad: 3 }],
      screws: [50, 448],
      screwLen: 9,
    },
    tray: {},
    shroud: { top: [{ r: [26, 30, 188, 190], pts: [[26, 30], [188, 30], [100, 190], [26, 190]], p: { k: 'diag', p: 11, open: 0.5 } }], side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      // Diamonds pressed into the mesh: the corners of a lattice stand at different depths, so each one catches the light its own way.
      const [a, b] = [22, 39];
      const at = (i: number, j: number): [number, number, number] => [107 + i * a, 28 + j * b, -8 + ((((i * 5 + j * 3) % 7) + 7) % 7) * 0.9 - (((i * 3 + j) % 2) + 2) % 2 * 1.6];
      const [light, ring]: [number, number, number][][][] = [[], []];
      const near = (p: number[], c: number[], q: number): [number, number, number] => [c[0]! + (p[0]! - c[0]!) * q, c[1]! + (p[1]! - c[1]!) * q, -5 + (p[2]! + 8) * q];
      for (let i = -4; i <= 4; i++)
        for (let j = 0; j < 13; j++)
          if ((i + j) % 2 === 0) {
            const c = at(i, j);
            const out = [at(i, j - 1), at(i + 1, j), at(i, j + 1), at(i - 1, j)];
            const inn = out.map((p) => near(p, c, 0.7));
            light.push([inn[0]!, inn[1]!, inn[2]!], [inn[0]!, inn[2]!, inn[3]!]);
            out.forEach((p, n) => ring.push([p, out[(n + 1) % 4]!, inn[(n + 1) % 4]!, inn[n]!]));
          }
      const wide: Pt[] = [[44, 28], [170, 28], [182, 42], [182, 450], [170, 465], [44, 465], [32, 450], [32, 42]];
      const mesh: Pattern = { k: 'hex', p: 2.6, open: 0.36 };
      k.facets('front', light, mesh, wide, k.paint(k.shade(o.white ? 0 : 0.2), { roughness: 0.45, metalness: 0.25 }));
      k.facets('front', ring, mesh, wide, o.white ? k.paint(k.shade(-0.22), { roughness: 0.6 }) : m.trim);
      const hole: Pt[] = [[44, 28], [170, 28], [182, 42], [182, 140], [172, 160], [172, 345], [182, 362], [182, 450], [170, 465], [44, 465], [32, 450], [32, 362], [42, 345], [42, 160], [32, 140], [32, 42]];
      const rim: Pt[] = [[14, 12], [W - 14, 12], [W, 34], [W, 466], [W - 16, 490], [16, 490], [0, 466], [0, 34]];
      k.plate('front', rim, -14, -2, m.shell, [{ pts: hole }]);
      // Raised facets round it, a shade apart: flat triangles at the corners, long slopes down the sides.
      const tint = k.paint(k.shade(0.12), { roughness: 0.5, metalness: 0.2 });
      for (const g of [0, 1]) {
        const u = (q: number) => (g ? W - q : q);
        for (const [pts, mt] of [
          [[[0, 34], [32, 46], [32, 138], [0, 150]], m.shell],
          [[[14, 12], [44, 27], [31, 42], [0, 34]], tint],
          [[[0, 152], [32, 141], [41, 160], [41, 345], [32, 361], [0, 350]], m.trim],
          [[[0, 352], [32, 364], [32, 450], [0, 466]], m.shell],
          [[[0, 468], [31, 452], [44, 466], [16, 490]], tint],
        ] as [Pt[], THREE.Material][]) k.plate('front', pts.map(([x, y]) => [u(x), y]), -2, 0, mt);
      }
      // The silver hexagon, Cooler Master's mark.
      const hex = (r: number): Pt[] => [[108 - r, 389], [108 - r * 0.52, 389 - r * 0.72], [108 + r * 0.52, 389 - r * 0.72], [108 + r, 389], [108 + r * 0.52, 389 + r * 0.72], [108 - r * 0.52, 389 + r * 0.72]];
      k.plate('front', hex(20), -4, -0.5, k.paint('#c9ccd2', { metalness: 0.8, roughness: 0.25 }), [{ pts: hex(16.4) }]);
      // The frame's sides reach back to the body, their corners cut.
      for (const f of ['side', 'far'] as const) {
        const u = (d: number) => (f === 'side' ? d : D - d);
        k.plate(f, ([[447.6, 0], [462, 0], [D - 3, 34], [D - 3, 466], [486, 490], [452, 494], [447.6, 480]] as Pt[]).map(([d, h]) => [u(d), h]), -4, 0, m.shell);
        k.plate(f, ([[450, 60], [492, 150], [450, 210]] as Pt[]).map(([d, h]) => [u(d), h]), 0, 0.5, tint);
        k.plate(f, ([[450, 330], [492, 352], [450, 450]] as Pt[]).map(([d, h]) => [u(d), h]), 0, 0.5, tint);
      }
      const top = k.slope([460, 0], [D - 12, 13]);
      const L = Math.hypot(D - 12 - 460, 13);
      k.box(top, [0, 0, W, L], -3, 0, m.shell);
      k.box('top', [447.6, 0, 460, W], -3, 0, m.shell);
      ports(k, top, 'u', L * 0.5, [['usb', 47], ['usb', 71], ['jack', 130], ['reset', 148, 7], ['c', 167]], 0);
      const p = L * 0.5;
      k.plate(top, [[96, p], [101, p - 6], [111, p - 6], [116, p], [111, p + 6], [101, p + 6]], 0, 1, m.metal);
      k.plate(top, [[98.4, p], [102.4, p - 4.4], [109.6, p - 4.4], [113.6, p], [109.6, p + 4.4], [102.4, p + 4.4]], 1, 1.3, m.trim);
      k.plate('front', [4, 4, W - 4, 478], 447 - D, 448.5 - D, m.inner, [122, 255, 388].map((v) => ({ c: [107, v] as Pt, rad: 58 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, 18, 430, W - 18];
      k.plate('top', [0, 0, 447, W], -2.5, 0, m.shell, [{ r, rad: 4 }], 1);
      k.mesh('top', r, -0.6, FINE, [], 4, m.dark);
      // Slanted slats under the cover.
      k.mesh('top', r, -3, { k: 'diag', p: 15, open: 0.6 }, [], 4, m.inner);
    },
    bottom(k) {
      const { W } = k;
      floorFilter(k, [0, 447], [15, W - 172, 175, W - 40], [4, 2], { k: 'diag', p: 15, open: 0.55 });
      blocks(k, [0, 70], [372, 450], 44, 26);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 446, [18, 20, 430, 466]);
      glassPanel(k, 'side', [0, 1, 446.5, 478], -4, 0, [14, 14, 12, 14]);
      // Lines cut into the glass like a jewel.
      const line = k.paint('#aeb4bd', { metalness: 0.6, roughness: 0.25 });
      for (const [a, b] of [[[1, 87], [240, 2]], [[255, 2], [445, 119]], [[1, 400], [286, 477]], [[300, 477], [445, 398]]] as [Pt, Pt][]) bar(k, 'side', a, b, 2, 0, 0.3, line);
      k.plate('far', [D - 447, 1, D, 480], -2.5, 0, m.shell, [], 1);
      k.box('back', [1.5, 190, 5.5, 290], 0, 7, m.shell);
    },
    inside(k, _L, o) {
      // The shroud's stepped plate at the rear.
      frame(k, 'side', [22, 384, 150, 458], 2, -4.9, -4, k.m.shell);
      k.text('side', 'MASTERBOX', 385, 440, 6, -4.8, { weight: 600, color: k.shade(-0.2) });
    },
  },

  // ----- Lian Li -----
  'lancool-205': {
    front1: 390,
    back: {
      slots: 7,
      slotW: 104,
      vent: { k: 'hex', p: 9, open: 0.68 },
      covers: { k: 'diag', p: 8, open: 0.5 },
      screws: [24, 440],
    },
    tray: {},
    shroud: { open: 1, top: [{ r: [40, 60, 170, 170], p: { k: 'hex', p: 9, open: 0.6 } }], side: [], mat: 'inner' },
    front(k) {
      const { W, D, m } = k;
      const fine: Pattern = { k: 'hex', p: 3, open: 0.46 };
      // Mesh over the full width that wraps round both sides.
      k.mesh('front', [0, 2, W, 378], -0.4, fine);
      for (const f of ['side', 'far'] as const) k.mesh(f, f === 'side' ? [390.6, 2, D - 0.3, 378] : [0.3, 2, D - 390.6, 378], -0.4, fine);
      for (const v of [0, 376]) k.box('front', [0, v, W, v + 2.4], -24, 0, m.shell);
      k.box('front', [0, 380, W, 468], -3, 0, m.shell);
      k.box('far', [0, 380, 24, 468], -3, 0, m.shell);
      k.text('front', 'LIAN LI', 103, 450.5, 8, 0.15, { weight: 800, spacing: 0.06, color: '#c4c8cf' });
      k.plate('front', [2, 3, W - 2, 466], 389 - D, 390.5 - D, m.inner, [{ c: [102, 143], rad: 66 }, { c: [102, 283], rad: 66 }, { r: [40, 382, 164, 412], rad: 4 }]);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [20, 26, 352, W - 26];
      k.plate('top', [0, 0, D - 0.4, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.4, { k: 'hex', p: 2.6, open: 0.46 }, [], 2, m.dark);
      // The line of ports along the front edge, on the tray's half.
      const at = 402;
      ports(k, 'top', 'v', at, [['jack', W - 106], ['jack', W - 116], ['usb3', W - 131], ['usb3', W - 149]]);
      for (const [w, s] of [[163, 'C'], [173, 'M']] as const) {
        k.box('top', [at - 5, W - w - 4.6, at + 5, W - w + 4.6], 0, 0.6, m.trim);
        k.text('top', s, at, W - w, 4, 0.7, { turn: Math.PI / 2, color: k.shade(-0.4) });
      }
      frame(k, 'top', [at - 5, W - 193, at + 5, W - 183], 0.8, 0, 0.3, m.dark);
      k.box('top', [at - 5, W - 193, at + 5, W - 183], 0, 0.8, m.trim);
    },
    bottom(k) {
      const { W } = k;
      floorFilter(k, [0, 412], [22, W - 168, 172, W - 34], [2, 1], { k: 'slot', p: 9, q: 40, open: 0.5 });
      blocks(k, [0, 58], [335, 392], 42, 14);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 389, [18, 22, 374, 368]);
      glassPanel(k, 'side', [0, 1, 390, 378], -4, 0, [12, 14, 12, 8]);
      k.box('side', [0, 379.2, D - 3.2, 468], -2.5, 0, m.shell);
      k.box('far', [D - 390, 1, D, 468], -2.5, 0, m.shell);
    },
    inside(k) {
      const { m } = k;
      k.plate('tray', [290, 75, 333, 332], 0, 14, m.inner, [], 2);
      k.box('tray', [297, 180, 333, 184], 14, 14.4, m.dark);
      k.text('tray', 'LIAN LI', 312, 130, 9, 14.2, { weight: 800, spacing: 0.06, turn: -Math.PI / 2, color: k.shade(-0.3) });
      // The drive plate's clips.
      for (const v of [288, 336]) for (const u of [42, 87, 118, 163]) k.box('tray', [u - 2.5, v - 5, u + 2.5, v + 5], 0, 2, m.metal);
    },
  },

  // ----- Montech -----
  'air-903': {
    front1: 447,
    back: {
      slots: 7,
      slotW: 100,
      vent: { k: 'hex', p: 8.4, open: 0.7 },
      // AIR 903: the corners are cut deep for the slots the fan slides up and down in.
      ventPts: [[110, 55], [195, 55], [195, 86], [213, 86], [213, 173], [195, 173], [195, 207], [110, 207], [110, 173], [92, 173], [92, 86], [110, 86]],
      cuts: [88, 98, 203, 213].flatMap((z): Hole[] => [[56, 82], [178, 205]].map(([y0, y1]) => ({ r: [z - 2.2, y0!, z + 2.2, y1!], rad: 2.2 }))),
      ventScrews: [[88, 76], [213, 76], [88, 200], [213, 200]],
      covers: { k: 'hex', p: 6, open: 0.6 },
      areas: [{ r: onBack(230, [18, 222, 48, 360]), p: { k: 'hex', p: 8.4, open: 0.7 }, rad: 2 }],
      screws: [],
    },
    tray: {},
    shroud: { top: [{ r: [28, 58, 288, 190], p: { k: 'hex', p: 8.4, open: 0.65 } }, { r: [30, 31, 88, 46] }, { r: [138, 31, 200, 46] }, { r: [250, 31, 312, 46] }, { r: [296, 170, 338, 188] }], side: [] },
    shroudTo: [345, 440],
    front(k, _L, o) {
      const { W, D, m } = k;
      const face: Pt[] = [[14, 3], [W - 14, 3], [W - 3, 16], [W, 60], [W, 410], [W - 3, 456], [W - 14, 470], [14, 470], [3, 456], [0, 410], [0, 60], [3, 16]];
      const r: Rect = [8, 12, 222, 462];
      k.plate('front', face, -8, -1, m.trim, [{ r, rad: 12 }]);
      k.mesh('front', r, -2, FINE, [], 12);
      frame(k, 'front', [r[0] + 12, r[1], r[2] - 12, r[3]], 0.9, -1, 0, m.trim);
      // A truss of open triangles down both sides.
      const [a, b] = [446, 468];
      const n = 11;
      const p = 440 / n;
      for (const f of ['side', 'far'] as const) {
        const u = (d: number) => (f === 'side' ? d : D - d);
        const holes: Hole[] = [];
        for (let i = 0; i < n; i++) {
          const v = 16 + i * p;
          holes.push({ pts: ([[a + 3, v + 5], [a + 3, v + p - 5], [b - 5, v + p / 2]] as Pt[]).map(([d, h]) => [u(d), h]) });
          if (i < n - 1) holes.push({ pts: ([[b - 3, v + p / 2 + 5], [b - 3, v + p * 1.5 - 5], [a + 5, v + p]] as Pt[]).map(([d, h]) => [u(d), h]) });
        }
        k.plate(f, ([[442, 0], [472, 0], [472, 472], [442, 472]] as Pt[]).map(([d, h]) => [u(d), h]), -6, -0.5, m.shell, holes);
        k.mesh(f, f === 'side' ? [444, 12, 470, 462] : [D - 470, 12, D - 444, 462], -5, { k: 'round', p: 3, open: 0.4 }, [], 0, m.shell);
      }
      // The tab the mesh is pulled off by, with the name on it.
      k.plate('front', [[93, 470], [97, 461], [133, 461], [137, 470]], -1, 0.6, m.trim);
      k.text('front', 'MONTECH', 115, 465.6, 3.4, 0.7, { weight: 600, spacing: 0.08, color: k.shade(o.white ? -0.25 : 0.12) });
      k.box('front', [6, 0, W - 6, 3], -36, -6, m.shell);
      k.box('front', [6, 470, W - 6, 473], -36, -6, m.shell);
      k.plate('front', [12, 4, W - 12, 468], 446 - D, 447.5 - D, m.inner, [95, 237, 380].map((v) => ({ c: [117, v] as Pt, rad: 66 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, 34, 420, W - 24];
      k.plate('top', [0, 0, 442, W], -2.5, 0, m.shell, [{ r, rad: 6 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 6);
      const at = 15;
      k.plate('top', [421, at - 8.5, 438, at + 8.5], 0, 0.3, k.paint('#cfe6f7', { emissive: '#6fb7ff', emissiveIntensity: 0.6 }), [], 2);
      k.plate('top', [422.6, at - 6.9, 436.4, at + 6.9], 0.3, 1, m.trim, [], 1.4);
      ports(k, 'top', 'u', at, [['usb3', 405], ['usb3', 380], ['c', 360], ['jack', 344], ['jack', 331], ['button', 311, 8], ['button', 295, 8]]);
      for (const [s, d] of [['USB3.0', 405], ['USB3.0', 380], ['TYPE-C', 360], ['Reset', 311], ['LED', 295]] as const) k.text('top', s, d, at - 9, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
    },
    bottom(k) {
      const { W, m } = k;
      floorFilter(k, [0, 444], [20, W - 188, 190, W - 44], [4, 2], { k: 'hex', p: 8.4, open: 0.65 }, m.shell);
      blocks(k, [0, 95], [360, 455], 42, 36);
      // Where the drive cage hangs under the floor's front: four rows of screws and keyholes, so it can move 30 mm.
      line(k, 'bottom', [[230, 46], [432, 46], [432, 184], [230, 184]], 0.05, 1.2);
      for (const x of [262, 292, 371, 401]) {
        const on = x === 292 || x === 401;
        for (const z of [68, 164]) {
          k.plate('bottom', [x - 2.4, z, x + 2.4, z + 9], 0.05, 0.25, m.dark, [], 2.4);
          k.disc('bottom', x, z + 1, 4.4, 0.05, 0.25, m.dark);
          if (on) k.disc('bottom', x, z + 6, 4.6, 0.25, 2.2, m.metal, 4.2);
        }
        if (on) k.disc('bottom', x, 116, 4.6, 0.05, 2, m.metal, 4.2);
        else k.disc('bottom', x, 116, 1.6, 0.05, 0.25, m.dark);
        for (const [a, b] of [[82, 109], [123, 158]] as const) line(k, 'bottom', [[x - 2, a], [x + 2, a], [x + 2, b], [x - 2, b]], 0.05, 0.5);
      }
    },
    sides(k, _L, o) {
      const { D, m } = k;
      sideFrame(k, 440, [18, 20, 428, 456]);
      glassPanel(k, 'side', [0, 1, 441, 469], -4, 0, [12, 14, 12, 12]);
      k.plate('far', [D - 441, 1, D, 470], -2.5, 0, m.shell, [], 1);
      k.text('back', 'MADE IN CHINA', 53, 21, 4.6, 0.15, { weight: 500, spacing: 0.15, color: k.shade(o.white ? -0.18 : 0.12) });
      // Long knurled thumbscrews, bare steel on the white case; a grip pressed in both edges to pull the panels by; rivets.
      for (const [z, y] of [[14, 43], [216, 41], [14, 430], [216, 430]] as const) {
        const cap = o.white ? m.metal : m.dark;
        k.disc('back', z, y, 4, 0, 1.2, cap);
        k.disc('back', z, y, 4.6, 1.2, 9, cap, 4.3);
        k.box('back', [z - 3, y - 0.5, z + 3, y + 0.5], 9, 9.1, k.paint(k.shade(-0.5)));
        k.box('back', [z - 0.5, y - 3, z + 0.5, y + 3], 9, 9.1, k.paint(k.shade(-0.5)));
      }
      for (const [a, b] of [[5.5, 16.5], [224.5, 213.5]] as const) {
        k.plate('back', [[a, 189], [b, 182], [b, 288], [a, 281]], 0, 2.6, m.shell);
      }
      for (const [z, y] of [[44, 4], [109, 4], [176, 4], [22, 29], [24, 54], [79, 54], [23, 190], [25, 206], [80, 199], [146, 213], [23, 359], [148, 360], [42, 373], [177, 373], [206, 387], [206, 454]] as const) screw(k, 'back', z, y, 0.05, 1.9);
    },
    inside(k, L, o) {
      const { m } = k;
      // The tray's pressed bosses, its strip with four tabs under the board, and the name pressed in the shroud.
      for (const [x, y, r] of [[313, 91, 3.8], [387, 91, 3.8], [313, 152.4, 3.8], [387, 152.4, 3.8], [312, 261.3, 3.8], [386, 261.3, 3.8], [312, 322.5, 3.8], [386, 322.5, 3.8], [333, 220.3, 6.6], [333, 265.3, 6.6]] as const) {
        k.disc('tray', x, y, r, 0, 1.4, m.inner, r - 1);
        k.disc('tray', x, y, 1.6, 1.4, 1.5, m.dark);
      }
      if (!L.shroud) return;
      k.text('side', 'MONTECH', 366, 392, 11, -4.8, { weight: 500, spacing: 0.06, color: k.shade(o.white ? -0.14 : 0.1) });
    },
  },
  'king-95': king(true),
  'king-65': king(false),
  'sky-two': {
    front1: 418,
    trayEnd: 279,
    back: {
      slots: 7,
      slotW: 104,
      vent: { k: 'hex', p: 8.4, open: 0.7 },
      ventPts: [[85, 58], [195, 58], [195, 193], [85, 193]],
      covers: { k: 'hex', p: 6, open: 0.6 },
      screws: [30, 440],
      screwLen: 9,
    },
    tray: {},
    shroud: { open: 1, top: [{ r: [30, 60, 100, 180], p: { k: 'hex', p: 8.4, open: 0.6 } }, { r: [112, 60, 346, 168], p: { k: 'hex', p: 8.4, open: 0.6 } }], side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      const band = o.white ? m.shell : k.paint('#2f2c2a', { metalness: 0.25, roughness: 0.6 });
      k.plate('front', [0.5, 1, W, 372], -4, 0, m.glass);
      k.plate('front', [0.5, 1, W, 372], -4.6, -4.1, m.frit, [{ r: [0.7, 22, 178, 358], rad: 1 }]);
      k.box('far', [0, 0, 12, 475], -3, 0, m.shell);
      // Under the glass a band of small holes runs round the front and the glass side.
      const pat: Pattern = { k: 'round', p: 3.6, open: 0.32 };
      const f: Rect = [5, 379, W - 6, 469];
      const s: Rect = [6, 379, D - 6, 469];
      k.plate('front', [0, 373, W, 475], -3, 0, band, [{ r: f, rad: 1 }]);
      k.mesh('front', f, -1, pat, [], 1, band);
      k.plate('side', [0, 373, D - 3, 475], -3, 0, band, [{ r: s, rad: 1 }]);
      k.mesh('side', s, -1, pat, [], 1, band);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [10, 42, 416, W - 8];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, { k: 'round', p: 2.8, open: 0.42 }, [], 2);
      k.plate('top', [4, 30, 412, W - 5], -5, -4, m.inner, [{ r: [24, W - 128, 390, W - 26], rad: 6 }]);
      const at = 18;
      k.disc('top', 387, at, 9, 0, 0.2, m.dark);
      k.disc('top', 387, at, 8.2, 0.2, 1.2, m.trim);
      k.ring('top', 387, at, 4, 0.4, 1.2, m.logo);
      ports(k, 'top', 'u', at, [['led', 374], ['button', 362, 8], ['usb3', 344], ['jack', 326], ['jack', 308], ['usb3', 291], ['c', 260]]);
      for (const [t, d] of [['LED', 362], ['USB 3.0', 344], ['USB 3.0', 291], ['TYPE C', 260]] as const) k.text('top', t, d, at - 9, 2.2, 0.1, { weight: 600, turn: Math.PI, color: k.shade(-0.6) });
    },
    bottom(k) {
      const { W, D } = k;
      floorFilter(k, [0, D], [18, W - 180, 170, W - 42], [3, 3], { k: 'hex', p: 8.4, open: 0.6 });
      blocks(k, [0, 80], [345, D - 1], 46, 14, k.m.dark);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 1, D - 0.5, 372], -4, 0, [14, 18, 0.2, 14]);
      sideFrame(k, 417, [16, 22, 416, 360]);
      const v: Rect[] = [[D - 365, 90, D - 270, 196], [D - 365, 204, D - 270, 310]];
      k.plate('far', [12.6, 0, D, 475], -2.5, 0, m.shell, v.map((r) => ({ r, rad: 2 })), 1);
      for (const r of v) k.mesh('far', r, -1, { k: 'round', p: 6, open: 0.42 }, [], 2);
    },
    inside(k) {
      sideFans(k, [281, 60, 414, 372], 343, [148, 268], 16);
      montechPlate(k, [288, 66, 352, 83], -14);
    },
  },
  'air-100': {
    front1: 366,
    back: {
      slots: 4,
      slotW: 102,
      vent: { k: 'hex', p: 9, open: 0.7 },
      ventPts: plus(210, [18, 40, 128, 180], 12),
      covers: { k: 'round', p: 8, open: 0.4 },
      screws: [26, 374],
      screwLen: 9,
    },
    tray: {},
    shroud: { top: [{ r: [30, 60, 300, 170], p: { k: 'round', p: 8, open: 0.42 } }], side: [] },
    front(k) {
      const { W, D, m } = k;
      const r: Rect = [30, 5, 180, 398];
      const pat: Pattern = { k: 'round', p: 4.4, open: 0.4 };
      k.mesh('front', r, -0.6, pat);
      // Smooth bars each side that lean back to the corners, and a thin lip above and below.
      for (const [a, b] of [[30, 0], [180, W]] as const) {
        k.quad([[D, 3, W - a], [D, 402, W - a], [D - 14, 402, W - b], [D - 14, 3, W - b]], m.shell);
      }
      const lip: Pt[] = [[366, 0], [D - 14, 0], [D, 30], [D, W - 30], [D - 14, W], [366, W]];
      k.plate('top', lip, -3, 0, m.shell);
      k.plate('top', lip, -404, -400, m.shell);
      for (const f of ['side', 'far'] as const) {
        const u = (a: number, b: number): [number, number] => (f === 'side' ? [a, b] : [D - b, D - a]);
        const [a, b] = u(367, D - 14);
        const [c, e] = u(376, 387);
        k.plate(f, [a, 3, b, 402], -3, 0, m.shell, [{ r: [c, 12, e, 392], rad: 1 }]);
        k.mesh(f, [c, 12, e, 392], -1, { k: 'round', p: 5, open: 0.42 }, [], 1);
      }
      k.plate('front', [3, 3, W - 3, 402], 365 - D, 366.5 - D, m.inner, [80, 200, 320].map((v) => ({ c: [105, v] as Pt, rad: 57 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [22, 40, 338, W - 26];
      k.plate('top', [0, 0, 366, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -1, { k: 'round', p: 6, open: 0.42 }, [], 2);
      // The loose magnetic filter lying on it.
      k.plate('top', [16, 34, 344, W - 20], 0, 0.7, m.trim, [{ r, rad: 1 }], 2);
      k.mesh('top', r, 0.3, DUST, [], 0, m.dark);
      const at = 14;
      k.plate('top', [343, at - 7, 357, at + 7], 0, 1, m.trim, [], 1.5);
      frame(k, 'top', [346, at - 4, 354, at + 4], 0.6, 1, 1.2, m.metal);
      ports(k, 'top', 'u', at, [['reset', 329, 7], ['usb3', 311], ['usb3', 292], ['usb', 273], ['jack', 257], ['jack', 245]]);
    },
    bottom(k) {
      const { W } = k;
      floorFilter(k, [0, 366], [18, W - 178, 160, W - 36], [2, 1], { k: 'round', p: 8, open: 0.45 });
      blocks(k, [0, 62], [300, 365], 42, 16);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 365, [16, 18, 352, 388]);
      glassPanel(k, 'side', [2, 3, 364, 402], -4, 0, [14, 16, 14, 14]);
      // The door's hinges at the back and its metal loop at the front edge.
      for (const [a, b] of [[45, 78], [325, 355]] as const) (k.plate('side', [-1, a, 9, b], -5, 1.4, m.dark, [], 2), k.box('back', [k.W - 5, a, k.W, b], 0, 3, m.dark));
      k.plate('side', [354, 184, 366, 214], 0, 2.2, m.metal, [{ r: [356.6, 188, 363.4, 210], rad: 1 }], 2);
      k.plate('far', [D - 365, 1, D, 403], -2.5, 0, m.shell, [], 1);
    },
    inside(k, L, o) {
      if (L.shroud) k.text('side', 'MONTECH', 85, 333.5, 14, -4.8, { weight: 800, spacing: 0.02, color: o.white ? k.shade(-0.55) : '#e9ebee' });
      // The sliding cover over the slots' screws.
      k.plate('back', [144, 198, 164, 287], 0, 2.4, k.m.shell, [], 1);
      k.disc('back', 176, 240, 4.4, 0, 6, k.m.metal);
    },
  },

  // ----- Antec -----
  c8: {
    front1: 456,
    trayEnd: 288,
    back: {
      slots: 8,
      slotW: 104,
      vent: { k: 'half', p: 9.6, open: 0.64 },
      ventPts: [[158, 85], [290, 85], [290, 415], [230, 415], [230, 228], [158, 228]],
      covers: { k: 'half', p: 8.4, open: 0.62 },
      screws: [30, 436],
    },
    tray: {},
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 1, 222, 450], -4, 0, m.glass);
      k.plate('front', [0.5, 1, 222, 450], -4.6, -4.1, m.frit, [{ r: [0.7, 30, 218, 420], rad: 1 }]);
      k.box('front', [222.6, 1, W, 450], -8, 0, m.shell);
      k.text('front', 'Antec', 263.5, 434, 7, 0.15, { weight: 700, spacing: 0.02, color: k.shade(-0.4) });
      k.box('far', [0, 1, 8, 450], -3, 0, m.shell);
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [5, W - 220, 458, W - 5];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 1 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 1);
      k.plate('top', [4, k.trayZ, 454, W - 5], -6, -5, m.inner, [{ r: [28, W - 174, 440, W - 46], rad: 6 }]);
      const at = W - 262;
      k.plate('top', [35, at - 7, 49, at + 7], 0, 0.9, m.trim, [], 1.6);
      ports(k, 'top', 'u', at, [['jack', 60], ['usb', 74], ['usb', 89], ['c', 105]], 0, true);
      k.plate('top', [118, at - 4, 126, at + 4], 0, 0.8, m.trim, [], 1.2);
      k.text('top', 'CONSTELLATION', 421, 16, 4, 0.1, { weight: 600, spacing: 0.1, color: k.shade(-0.4) });
    },
    bottom(k) {
      const { W, D, m } = k;
      const f: Rect = [14, 112, 446, 264];
      k.plate('bottom', [0, 0, D, W], -2.5, 0, m.shell, [{ r: f, rad: 3 }]);
      k.mesh('bottom', f, -1.2, { k: 'half', p: 9.6, open: 0.64 }, [], 3, m.inner);
      cells(k, f, [1, 1]);
      blocks(k, [0, 88], [375, D - 1], 47, 24);
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 1, D - 0.5, 450], -4, 0, [22, 31, 0.4, 30]);
      sideFrame(k, 455, [20, 32, 454, 420]);
      const v: Rect = [10, 7, D - 4, 445];
      k.plate('far', [8.5, 1, D, 450], -2, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, { k: 'round', p: 3, open: 0.44 }, [], 1);
    },
    inside(k, _L, o) {
      const { m } = k;
      // The side fans' wall: one long opening with rails of slots each side.
      k.plate('tray', [290, 20, 452, 446], -28, -26.5, m.inner, [{ r: [314, 52, 394, 418], rad: 3 }]);
      k.box('tray', [288.5, 20, 290, 446], -28, 0, m.inner);
      // Behind the tray the drive cage, and its plate on the back.
      k.plate('tray', [24, 280, 155, 390], -44, -42, m.inner, [], 3);
      k.plate('back', [13, 277, 60, 395], 0, 1.4, m.shell, [], 3);
      for (const v of [286, 386]) k.disc('back', 36, v, 3, 1.4, 3, m.metal);
    },
  },

  'montech-xr': {
    front1: 448,
    trayEnd: 292,
    back: {
      slots: 7,
      slotW: 104,
      // Straight rows of holes round the fan and on down beside the slots, in one field.
      vent: { k: 'dots', p: 5.3, open: 0.5 },
      ventPts: [[88, 27], [213, 27], [213, 340], [184, 340], [184, 170], [88, 170]],
      ventScrews: [[100.5, 57.5], [205.5, 57.5], [100.5, 162.5], [205.5, 162.5]],
      covers: { k: 'dots', p: 3.7, open: 0.5 },
    },
    tray: {},
    shroud: { open: 1, top: [
        { r: [36, 58, 303, 205], p: { k: 'round', p: 7, open: 0.5 } },
        { r: [337, 58, 404, 205], p: { k: 'round', p: 7, open: 0.5 } },
        { r: [306, 58, 334, 132], p: { k: 'round', p: 7, open: 0.5 } },
        { r: [306, 135, 334, 192] },
        { r: [55, 33, 162, 49] },
        { r: [177, 33, 286, 49] },
        { r: [303, 33, 352, 49] },
      ], side: [] },
    front(k) {
      const { W, D, m } = k;
      k.plate('front', [0.5, 1, 190, 361], -4, 0, m.glass);
      k.plate('front', [0.5, 1, 190, 361], -4.6, -4.1, m.frit, [{ r: [0.7, 24, 184, 340], rad: 1 }]);
      k.box('front', [190.6, 1, W, 361], -8, 0, m.shell);
      k.box('front', [0, 361.6, W, 440], -4, 0, m.shell);
      k.box('far', [0, 1, 10, 440], -3, 0, m.shell);
      const h = 388;
      k.plate('front', [51, h - 6, 59, h + 6], 0, 0.9, m.trim, [], 2);
      k.plate('front', [74.5, h - 3.5, 81.5, h + 3.5], 0, 0.8, m.trim, [], 1.2);
      for (const u of [65, 69]) k.disc('front', u, h, 1, 0, 0.2, m.logo);
      ports(k, 'front', 'u', h, [['jack', 92], ['jack', 108], ['usb3', 126], ['usb3', 148], ['c', 168]]);
      k.text('front', 'MONTECH', 199, 429, 7, 0.15, { weight: 800, spacing: 0.02, color: k.shade(-0.75) });
      void D;
    },
    top(k) {
      const { W, D, m } = k;
      const r: Rect = [15, W - 192, 430, W - 14];
      k.plate('top', [0, 0, D, W], -2.5, 0, m.shell, [{ r, rad: 2 }], 1);
      k.mesh('top', r, -0.8, FINE, [], 2);
      k.plate('top', [4, k.trayZ, 446, W - 5], -5, -4, m.inner, [{ r: [28, W - 170, 420, W - 36], rad: 6 }]);
    },
    bottom(k, _L, o) {
      const { W, D, m } = k;
      // White plate, white slide-out filter over the power supply, clips and screws of the drive bays in front of it.
      const f: Rect = [21, 40, 207, 190];
      const net = o.white ? k.paint(k.shade(-0.05), { roughness: 0.7 }) : m.dark;
      const clips = [407, 376, 285, 254].flatMap((u): Rect[] => [[u - 4, 61, u + 5, 74], [u - 4, 141, u + 5, 154]]);
      k.plate('bottom', [0, 0, D, W], -2, 0, m.shell, [{ r: f, rad: 3 }, ...clips.map((r) => ({ r }))]);
      frame(k, 'bottom', [17, 32, 429, 199], 1.2, 0, 1, m.shell);
      k.mesh('bottom', f, -1, { k: 'dots', p: 5.3, open: 0.5 });
      k.mesh('bottom', f, 0.4, { k: 'dots', p: 3.2, open: 0.5 }, [], 3, net);
      for (const [a, b, c, d] of clips) (k.box('bottom', [a, b, c, d], -4, -3, m.dark), k.plate('bottom', [[a + 1.5, b], [a + 7.5, b], [a + 6, b + 8], [a + 6, d], [a + 3, d], [a + 3, b + 8]], -1.6, -0.6, m.shell));
      for (const u of [407, 376, 285, 254]) k.disc('bottom', u, 113, 1.9, 0, 0.1, m.dark);
      for (const [u, v] of [[440, 45], [440, 185], [5, 16], [5, 115], [5, 214], [391, 225], [252, 225], [57, 225]] as Pt[]) k.disc('bottom', u, v, 1.9, 0, 0.5, m.metal);
      // Long round-ended feet, a square seat for the pad with its screw hole.
      const h = k.H - k.floor;
      const oval = (u: number, v: number, n: number): Pt[] => Array.from({ length: 32 }, (_, i): Pt => {
        const a = (i / 32) * 2 * Math.PI;
        return [u + Math.sign(Math.cos(a)) * 11.5 + Math.cos(a) * (11 - n), v + Math.sin(a) * (11 - n)];
      });
      for (const u of [409, 36.5]) for (const v of [21, W - 21]) {
        k.plate('bottom', oval(u, v, 0), 0, h - 4, m.shell);
        k.plate('bottom', oval(u, v, 1), h - 4, h, m.shell, [{ r: [u - 10, v - 7, u + 10, v + 7] }]);
        k.box('bottom', [u - 10, v - 7, u + 10, v + 7], h - 4, h - 1.5, k.paint(k.shade(-0.12), { roughness: 0.9 }));
        k.disc('bottom', u, v, 4.6, h - 1.5, h - 1.4, m.dark);
      }
    },
    sides(k) {
      const { D, m } = k;
      glassPanel(k, 'side', [0, 1, D - 0.5, 360], -4, 0, [24, 23, 0.2, 22]);
      sideFrame(k, 447, [20, 24, 446, 342]);
      const b: Rect = [10, 367, D - 12, 434];
      k.plate('side', [0, 360.6, D - 4.2, 440], -2.5, 0, m.shell, [{ r: b, rad: 1 }]);
      k.mesh('side', b, -1, { k: 'round', p: 3.6, open: 0.36 }, [], 1);
      const v: Rect = [D - 412, 27, D - 307, 412];
      k.plate('far', [10.6, 1, D, 440], -2.5, 0, m.shell, [{ r: v, rad: 1 }], 1);
      k.mesh('far', v, -1, { k: 'round', p: 6.4, open: 0.4 }, [], 1);
    },
    inside(k) {
      const { m } = k;
      // The side fans stand on a perforated sheet pressed back behind the tray's face.
      const [hole, field]: Rect[] = [[294, 30, 440, 336], [302, 48, 414, 318]];
      k.plate('tray', hole, -28, -26.5, m.inner, [{ r: field, rad: 3 }]);
      k.mesh('tray', field, -27.2, { k: 'dots', p: 5.3, open: 0.5 }, [], 3, m.inner);
      frame(k, 'tray', [297, 40, 421, 328], 1.2, -26.5, -25.8, m.inner);
      k.box('tray', [292.5, 30, 294, 336], -28, 0, m.inner);
      // On the back: the cover over the card's screws with its own bright screw, the far panel's screws and grip.
      k.taper('back', [141, 178, 180, 342], [143, 180, 179, 340], 0, 8, m.shell);
      brightScrew(k, 'back', 176, 261, 8, 4.5, 3.2);
      for (const v of [14, 425]) brightScrew(k, 'back', 7, v, 0, 9, 4.2);
      k.plate('back', [5.5, 165, 11, 276], 0, 7, m.shell, [], 1.2);
      rivets(k, 'back', [[45, 5], [115, 5], [186, 5], [24, 27], [24, 180], [24, 337], [48, 345], [128, 345], [209, 345], [209, 422], [222, 18]]);
    },
  },

  g360a: {
    front1: 405,
    back: {
      slots: 7,
      slotW: 106,
      vent: { k: 'hex', p: 9, open: 0.66 },
      ventPts: [[82, 47], [182, 47], [182, 165], [82, 165]],
      covers: { k: 'bars', p: 6, open: 0.5 },
      screws: [24, 420],
      screwLen: 10,
    },
    tray: {},
    // Plain, but for a cut-out at the front beside the tray.
    shroud: { open: 1, top: [{ r: [354, 22, 383, 110], pts: [[354, 22], [383, 22], [383, 110], [368, 110]] }], side: [] },
    front(k, _L, o) {
      const { W, D, m } = k;
      // Fine mesh all over, its long edges chamfered.
      const [a, b] = [16, W - 16];
      const edge = o.white ? m.shell : m.trim;
      const outline: Pt[] = [[0, 6], [70, 6], [76, 14], [114, 14], [120, 6], [W, 6], [W, 440], [0, 440]];
      k.mesh('front', [[a, 6], [70, 6], [76, 14], [114, 14], [120, 6], [b, 6], [b, 440], [a, 440]], -0.6, { k: 'hex', p: 2.6, open: 0.4 }, [], 0, edge);
      for (const [p, q, dp, dq] of [[0, a, -13, -0.6], [b, W, -0.6, -13]] as const)
        k.facets('front', [[[p, 6, dp], [q, 6, dq], [q, 440, dq], [p, 440, dp]]], { k: 'hex', p: 2.6, open: 0.4 }, [[p, 6], [q, 6], [q, 440], [p, 440]], edge);
      k.plate('front', outline.map(([u, v]): Pt => [Math.min(b, Math.max(a, u)), v]), -9, -7, m.inner, [105, 227, 349].map((v) => ({ c: [97, v] as Pt, rad: 60 })));
      const rib = k.paint(k.shade(o.white ? -0.1 : 0.22), { roughness: 0.4, metalness: 0.2 });
      // The groove that narrows downwards, pressed into the mesh.
      bar(k, 'front', [27, 75], [48, 408], 7, -0.6, 0, rib);
      bar(k, 'front', [153, 75], [137, 408], 7, -0.6, 0, rib);
      k.plate('front', [44.5, 405, 140.5, 418], -0.6, 0, rib, [{ r: [50, 404.9, 135, 412], rad: 4 }], 5);
      for (const f of ['side', 'far'] as const) {
        const at = (d: number) => (f === 'side' ? d : D - d);
        k.plate(f, ([[405.6, 0], [436, 0], [442, 8], [442, 440], [405.6, 440]] as Pt[]).map(([d, h]) => [at(d), h]), -3, 0, m.shell);
      }
      k.plate('top', [[405.6, 0], [436, 0], [D - 2, 18], [D - 2, W - 18], [436, W], [405.6, W]], -4, 0, m.shell);
      k.box('front', [4, 440, W - 4, 446], -46, -3, m.shell);
      // The power button is the notch in the top edge.
      k.plate('top', [D - 12, W - 113, D - 2, W - 77], 0, 0.6, m.trim, [], 2);
      k.plate('front', [4, 4, W - 4, 438], 405 - D, 406.5 - D, m.inner, [105, 227, 349].map((v) => ({ c: [97, v] as Pt, rad: 57 })));
    },
    top(k) {
      const { W, m } = k;
      const r: Rect = [18, W - 160, 398, W - 12];
      k.plate('top', [0, 0, 405, W], -2.5, 0, m.shell, [{ r, rad: 3 }], 1);
      k.mesh('top', r, -0.4, FINE, [], 3);
      k.mesh('top', r, -2.6, { k: 'hex', p: 9, open: 0.62 }, [], 3, m.inner);
      const at = W - 180;
      ports(k, 'top', 'u', at, [['jack', 335], ['usb', 352], ['usb', 375]]);
      for (const d of [391, 402]) (k.disc('top', d, at, 4.6, 0, 1, m.metal), k.disc('top', d, at, 3.4, 1, 1.3, m.shell));
    },
    bottom(k) {
      const { W, m } = k;
      floorFilter(k, [0, 446], [12, W - 168, 185, W - 33], [2, 2], { k: 'hex', p: 9, open: 0.62 });
      k.plate('back', [W / 2 - 14, k.floor - 3, W / 2 + 14, k.floor + 7], 0, 6, m.dark, [{ r: [W / 2 - 9, k.floor, W / 2 + 9, k.floor + 4], rad: 1 }], 2);
      blocks(k, [0, 85], [325, 445], 38, 26);
    },
    sides(k) {
      const { D, m } = k;
      sideFrame(k, 404, [16, 20, 390, 346]);
      k.box('side', [0, 0, 405, 9.5], -3, 0, m.shell);
      glassPanel(k, 'side', [0, 10, 405, 350], -4, 0, [25, 20, 30, 15]);
      k.box('side', [0, 350.6, 405, 440], -2.5, 0, m.shell);
      k.text('side', 'PHANTEKS', 360, 362, 5, 0.1, { weight: 800, spacing: 0.02, color: k.shade(-0.3) });
      k.box('far', [D - 405, 0, D, 440], -2.5, 0, m.shell);
    },
    inside(k, L, o) {
      const { W, m } = k;
      // The light line along the shroud's glass-side edge.
      if (L.shroud) k.box('side', [20, L.shroud.y - 2, L.shroud.x1 - 4, L.shroud.y], -9, -7, o.light());
      for (const v of [206, 310]) k.disc('back', W - 32, v, 4.6, 0, 8, m.dark);
    },
  },
};
