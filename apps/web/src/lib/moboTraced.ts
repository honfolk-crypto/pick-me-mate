/**
 * Motherboards drawn from a measured layout (moboLayout.ts): every heatsink and cover in its own outline, with its
 * fins, two-tone panels, print and lights, and each socket, slot, plug, port, choke and capacitor where it sits on the
 * real board.
 *
 * Local frame, in mm: x from the rear I/O edge, y down the board (drawn at three.js -y), z off the board's face.
 * The faces of all covers share one painted picture and the small pieces are merged per material, so a whole board is
 * a few dozen draw calls. Each cover is its own mesh, so the fit tests see its real outline.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import type { Finish, MoboLayout, MoboText, Pt } from './moboLayout';
import type { MoboRegistry } from './moboStyles';

export interface TracedInput {
  layout: MoboLayout;
  w: number;
  h: number;
  /** Socket type from the catalogue (AM5, AM4, LGA1700, LGA1851). */
  sk: string;
  /** Where the scene puts the socket down the board (coolers sit there). */
  sy?: number;
  ssd: boolean;
  cpu: boolean;
}

/** Pixels per mm of the painted pictures. */
const PX = 5;
const SLOT_LEN = { 16: 89, 4: 39, 1: 25 } as const;

const tone = (hex: string, k: number) =>
  '#' + new THREE.Color(hex).lerp(new THREE.Color(k >= 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
const lum = (hex: string) => new THREE.Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l;

/** The same numbers every time for the same board. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bbox = (p: Pt[]) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const inside = (p: Pt[], x: number, y: number) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

const ANGLE = { h: 0, v: Math.PI / 2, diag: -Math.PI / 4, diag2: Math.PI / 4 } as const;
/** Where lines running at `dir`, `pitch` apart, lie inside an outline: each as its middle, length and angle. */
export function hatch(p: Pt[], dir: keyof typeof ANGLE, pitch: number, edge = 0): { x: number; y: number; len: number; a: number }[] {
  const a = ANGLE[dir];
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // Turn the outline so the lines run along x.
  const q = p.map(([x, y]) => [x * c + y * s, -x * s + y * c] as Pt);
  const b = bbox(q);
  const n = Math.max(1, Math.floor((b.y1 - b.y0) / pitch));
  const from = b.y0 + (b.y1 - b.y0 - (n - 1) * pitch) / 2;
  const out: { x: number; y: number; len: number; a: number }[] = [];
  for (let i = 0; i < n; i++) {
    const y = from + i * pitch;
    const xs: number[] = [];
    for (let k = 0, j = q.length - 1; k < q.length; j = k++) {
      const [xi, yi] = q[k]!;
      const [xj, yj] = q[j]!;
      if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    }
    xs.sort((m, o) => m - o);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const len = xs[k + 1]! - xs[k]! - edge * 2;
      const mx = (xs[k + 1]! + xs[k]!) / 2;
      if (len > 1) out.push({ x: mx * c - y * s, y: mx * s + y * c, len, a });
    }
  }
  return out;
}

const trace = (g: CanvasRenderingContext2D, p: Pt[], close = true) => {
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x * PX, y * PX) : g.moveTo(x * PX, y * PX)));
  if (close) g.closePath();
};
const print = (g: CanvasRenderingContext2D, t: MoboText) => {
  g.save();
  g.translate(t.x * PX, t.y * PX);
  g.rotate(((t.rot ?? 0) * Math.PI) / 180);
  g.font = `700 ${Math.max(4, Math.round(t.s * PX * 1.35))}px "Arial Narrow", Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = t.c;
  g.fillText(t.t, 0, 0);
  g.restore();
};

const canvas = (w: number, h: number) => {
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * PX);
  cv.height = Math.round(h * PX);
  return cv;
};

/** The circuit board's face: solder mask, bundles of traces, vias, silkscreen, and the board's own print. */
function paintBoard(L: MoboLayout, w: number, h: number): HTMLCanvasElement {
  const cv = canvas(w, h);
  const g = cv.getContext('2d');
  if (!g) return cv;
  const light = lum(L.pcb) > 0.5;
  const r = rng(7);
  g.fillStyle = L.pcb;
  g.fillRect(0, 0, cv.width, cv.height);
  for (const a of L.art ?? []) {
    trace(g, a.p);
    g.fillStyle = a.c;
    g.fill();
  }
  // Bundles of parallel traces that run straight, turn 45° and run on, as from the socket to the slots.
  g.lineWidth = 0.9;
  g.strokeStyle = tone(L.pcb, light ? -0.07 : 0.045);
  for (let i = 0; i < 46; i++) {
    const x = r() * w;
    const y = r() * h;
    const down = r() > 0.4;
    const n = 4 + Math.floor(r() * 9);
    const [l1, l2, l3] = [8 + r() * 40, 5 + r() * 18, 8 + r() * 45];
    const turn = r() > 0.5 ? 1 : -1;
    for (let k = 0; k < n; k++) {
      const o = k * 0.75;
      const pts: Pt[] = down
        ? [[x + o, y], [x + o, y + l1], [x + o + l2 * turn, y + l1 + l2], [x + o + l2 * turn, y + l1 + l2 + l3]]
        : [[x, y + o], [x + l1, y + o], [x + l1 + l2, y + o + l2 * turn], [x + l1 + l2 + l3, y + o + l2 * turn]];
      trace(g, pts, false);
      g.stroke();
    }
  }
  g.fillStyle = tone(L.pcb, light ? -0.18 : 0.16);
  for (let i = 0; i < 900; i++) g.fillRect(r() * cv.width, r() * cv.height, 1.6, 1.6);
  // Silkscreen: part outlines with their reference marks.
  g.strokeStyle = g.fillStyle = light ? 'rgba(40,44,52,0.42)' : 'rgba(225,228,232,0.34)';
  for (let i = 0; i < 150; i++) {
    const x = r() * cv.width;
    const y = r() * cv.height;
    const [a, b] = [5 + r() * 14, 4 + r() * 9];
    g.strokeRect(x, y, a, b);
    for (let k = 0; k < 4; k++) g.fillRect(x + k * 3.4, y - 5, 2, 3);
  }
  for (const l of L.lines ?? []) {
    trace(g, l.p, false);
    g.strokeStyle = l.c;
    g.lineWidth = (l.w ?? 0.6) * PX;
    g.stroke();
  }
  for (const t of L.text ?? []) print(g, t);
  return cv;
}

/** The covers' faces, painted where they sit on the board, so one picture serves them all. */
function paintCovers(L: MoboLayout, w: number, h: number): HTMLCanvasElement {
  const cv = canvas(w, h);
  const g = cv.getContext('2d');
  if (!g) return cv;
  const r = rng(11);
  for (const c of L.covers) {
    g.save();
    trace(g, c.p);
    // A little past the outline, so no other colour shows at its edge.
    g.lineWidth = 6;
    g.strokeStyle = g.fillStyle = c.c;
    g.stroke();
    g.fill();
    g.clip();
    const b = bbox(c.p);
    const area = (col: string, f: Finish | undefined, p: Pt[]) => {
      g.save();
      trace(g, p);
      g.fillStyle = col;
      g.fill();
      g.clip();
      const q = bbox(p);
      if (f === 'brushed') {
        g.globalAlpha = 0.1;
        for (let y = q.y0 * PX; y < q.y1 * PX; y += 1) {
          g.fillStyle = r() > 0.5 ? '#ffffff' : '#000000';
          g.fillRect(q.x0 * PX, y, (q.x1 - q.x0) * PX, 1);
        }
      } else if (f !== 'gloss') {
        // The fine grain of powder-coated metal.
        g.globalAlpha = 0.07;
        const n = Math.min(9000, (q.x1 - q.x0) * (q.y1 - q.y0) * 3);
        for (let i = 0; i < n; i++) {
          g.fillStyle = i % 2 ? '#ffffff' : '#000000';
          g.fillRect((q.x0 + r() * (q.x1 - q.x0)) * PX, (q.y0 + r() * (q.y1 - q.y0)) * PX, 1.5, 1.5);
        }
      }
      g.restore();
    };
    area(c.c, c.f, c.p);
    for (const p of c.panels ?? []) {
      area(p.c, p.f ?? c.f, p.p);
      // A fine step in the metal round it.
      trace(g, p.p);
      g.lineWidth = 1.4;
      g.strokeStyle = 'rgba(0,0,0,0.4)';
      g.stroke();
    }
    for (const f of c.fins ?? []) {
      if (!f.cut) continue;
      g.lineCap = 'round';
      for (const s of hatch(f.p ?? c.p, f.dir, f.pitch, 0.6)) {
        const [dx, dy] = [(Math.cos(s.a) * s.len) / 2, (Math.sin(s.a) * s.len) / 2];
        for (const [col, off] of [['rgba(255,255,255,0.16)', 0.18], ['#07080a', 0]] as const) {
          trace(g, [[s.x - dx + off, s.y - dy + off], [s.x + dx + off, s.y + dy + off]], false);
          g.strokeStyle = col;
          g.lineWidth = f.pitch * 0.5 * PX;
          g.stroke();
        }
      }
      g.lineCap = 'butt';
    }
    for (const l of c.lines ?? []) {
      if (!l.c) {
        // A groove: the lit far edge, then the shadow.
        g.save();
        g.translate(1.2, 1.2);
        trace(g, l.p, false);
        g.strokeStyle = 'rgba(255,255,255,0.2)';
        g.lineWidth = (l.w ?? 0.7) * PX;
        g.stroke();
        g.restore();
      }
      trace(g, l.p, false);
      g.strokeStyle = l.c ?? 'rgba(0,0,0,0.72)';
      g.lineWidth = (l.w ?? 0.7) * PX;
      g.stroke();
    }
    for (const t of c.text ?? []) print(g, t);
    // Darker towards the outline, as edges catch less light under the bevel.
    trace(g, c.p);
    g.strokeStyle = 'rgba(0,0,0,0.25)';
    g.lineWidth = 3;
    g.stroke();
    g.restore();
    void b;
  }
  return cv;
}

const FINISH: Record<Finish, { metalness: number; roughness: number }> = {
  matte: { metalness: 0.35, roughness: 0.55 },
  brushed: { metalness: 0.7, roughness: 0.36 },
  gloss: { metalness: 0.15, roughness: 0.18 },
};

/** Rear ports: how far they reach in from the edge and how tall they stand (mm), and their colour. */
const PORTS: [RegExp, { d: number; z: number; c: string; metal?: 1 }][] = [
  [/lan|rj45|ethernet/i, { d: 21, z: 13.5, c: '#b9bec5', metal: 1 }],
  [/usb-?c|type-?c|thunderbolt|usb4/i, { d: 12, z: 5, c: '#b9bec5', metal: 1 }],
  [/usb/i, { d: 18, z: 15.6, c: '#b9bec5', metal: 1 }],
  [/hdmi|display|dp/i, { d: 13, z: 7, c: '#b9bec5', metal: 1 }],
  [/vga|dvi|com/i, { d: 14, z: 12, c: '#2456a8' }],
  [/audio|jack/i, { d: 15, z: 26, c: '#1b1c20' }],
  [/s\/?pdif|optical/i, { d: 12, z: 11, c: '#1b1c20' }],
  [/ps\/?2/i, { d: 13, z: 14, c: '#5b3f8c' }],
  [/wifi|antenna/i, { d: 12, z: 12, c: '#b08a3c', metal: 1 }],
  [/button|bios|cmos|flash/i, { d: 8, z: 7, c: '#1b1c20' }],
];

export function tracedMobo(c: TracedInput, reg: MoboRegistry) {
  const L = c.layout;
  const { w, h } = c;
  const group = new THREE.Group();
  const light = reg.light();
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: string, metalness = 0.1, roughness = 0.6) => {
    const k = `${color}:${metalness}:${roughness}`;
    let m = cache.get(k);
    if (!m) cache.set(k, (m = reg.mat({ color, metalness, roughness })));
    return m;
  };
  const steel = mat('#8f949b', 0.85, 0.36);
  const plug = mat('#17181b', 0, 0.65);
  const hole = mat('#050607', 0, 0.9);
  const pin = mat('#c9a852', 0.8, 0.35);

  const merged = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const put = (m: THREE.Material, g: THREE.BufferGeometry) => {
    const q = g.index ? g.toNonIndexed() : g;
    if (q !== g) g.dispose();
    merged.set(m, [...(merged.get(m) ?? []), q]);
  };
  const tall: { x0: number; x1: number; y0: number; y1: number; z: number }[] = [];
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => {
    const o = new THREE.Mesh(reg.geo(g), m);
    o.castShadow = true;
    o.receiveShadow = true;
    group.add(o);
    return o;
  };
  /** A box over x0..x1, y0..y1 (down the board), z0..z1. Tall ones become their own mesh, the rest are merged. */
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2);
    if (z1 > 8) tall.push({ x0, x1, y0, y1, z: z1 });
    if (one) one.set(m, [...(one.get(m) ?? []), g]);
    else if (z1 > 8) mesh(g, m);
    else put(m, g);
  };
  /** Boxes drawn inside `draw` belong to one tall thing (a plug, a slot): one mesh per material. */
  let one: Map<THREE.Material, THREE.BufferGeometry[]> | null = null;
  const thing = (draw: () => void) => {
    one = new Map();
    draw();
    for (const [m, list] of one) {
      const g = mergeGeometries(list, false);
      list.forEach((q) => q.dispose());
      if (g) mesh(g, m);
    }
    one = null;
  };
  const cyl = (x: number, y: number, rad: number, z0: number, z1: number, m: THREE.Material, seg = 14) => {
    const g = new THREE.CylinderGeometry(rad, rad, z1 - z0, seg);
    g.rotateX(Math.PI / 2);
    g.translate(x, -y, (z0 + z1) / 2);
    put(m, g);
  };
  const shape = (p: Pt[]) => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, -y)));
  const picture = (cv: HTMLCanvasElement) => {
    const t = reg.tex(new THREE.CanvasTexture(cv));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  /** Laid over the board: an extruded shape's faces carry their own x, y as texture position. */
  const overBoard = (cv: HTMLCanvasElement) => {
    const t = picture(cv);
    t.repeat.set(1 / w, 1 / h);
    t.offset.set(0, 1);
    return t;
  };

  // ----- circuit board -----
  const pcb = new THREE.Mesh(
    reg.geo(new THREE.BoxGeometry(w, h, 2)),
    reg.mat({ map: picture(paintBoard(L, w, h)), roughness: 0.5, metalness: 0.12 }),
  );
  pcb.position.set(w / 2, -h / 2, -1);
  pcb.receiveShadow = true;
  group.add(pcb);
  for (const [x, y] of L.holes ?? []) {
    cyl(x, y, 4, 0, 0.2, steel, 18);
    cyl(x, y, 2.9, 0.2, 1.7, steel, 14);
    box(x - 1.9, x + 1.9, y - 0.35, y + 0.35, 1.7, 1.75, hole);
    box(x - 0.35, x + 0.35, y - 1.9, y + 1.9, 1.7, 1.75, hole);
  }

  // ----- heatsinks and covers -----
  const face = overBoard(paintCovers(L, w, h));
  const faces = new Map<string, THREE.MeshStandardMaterial>();
  const faceMat = (f: Finish = 'matte') => {
    let m = faces.get(f);
    if (!m) faces.set(f, (m = reg.mat({ map: face, ...FINISH[f] })));
    return m;
  };
  const block = (p: Pt[], z0: number, z1: number, col: string, f: Finish = 'matte') => {
    const bev = Math.min(0.9, (z1 - z0) * 0.3);
    const g = new THREE.ExtrudeGeometry(shape(p), { depth: z1 - z0 - bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, z0);
    // The bevel at the foot would leave a gap to the board: press it flat.
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) if (pos.getZ(i) < z0) pos.setZ(i, z0);
    mesh(g, [faceMat(f), mat(col, FINISH[f].metalness, FINISH[f].roughness)]);
    if (z1 > 8) tall.push({ ...bbox(p), z: z1 });
  };
  for (const v of L.covers) {
    const up = (v.fins ?? []).filter((f) => !f.cut);
    const whole = up.find((f) => !f.p);
    // A sink finned all over: a base with the fins standing on it. Otherwise fins stand a little proud of the block.
    const top = whole ? v.h * 0.45 : v.h;
    block(v.p, 0, top, v.c, v.f);
    for (const f of up) {
      const z1 = f.p ? v.h + 1.6 : v.h;
      const list = hatch(f.p ?? v.p, f.dir, f.pitch, 0.4).map((s) => {
        const g = new THREE.BoxGeometry(s.len, f.pitch * 0.5, z1 - top);
        g.rotateZ(-s.a);
        g.translate(s.x, -s.y, (top + z1) / 2);
        return g;
      });
      const g = list.length ? mergeGeometries(list, false) : null;
      list.forEach((q) => q.dispose());
      if (!g) continue;
      mesh(g, mat(tone(v.c, lum(v.c) > 0.5 ? 0 : 0.05), 0.6, 0.4));
      if (z1 > 8) tall.push({ ...bbox(f.p ?? v.p), z: z1 });
    }
    for (const p of v.panels ?? []) if (p.h && p.h > v.h) block(p.p, top - 0.1, p.h, p.c, p.f ?? v.f);
    const topAt = (x: number, y: number) => Math.max(v.h, ...(v.panels ?? []).filter((p) => p.h && inside(p.p, x, y)).map((p) => p.h!));
    for (const p of v.light ?? []) {
      const b = bbox(p);
      const z = topAt((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
      const g = new THREE.ExtrudeGeometry(shape(p), { depth: 0.4, bevelEnabled: false });
      g.translate(0, 0, z);
      put(light, g);
    }
    for (const [x, y] of v.screws ?? []) {
      const z = topAt(x, y);
      cyl(x, y, 2, z, z + 0.3, mat(tone(v.c, lum(v.c) > 0.5 ? -0.3 : 0.2), 0.8, 0.3), 14);
      cyl(x, y, 0.9, z + 0.3, z + 0.35, hole, 6);
    }
  }
  const covered = (x: number, y: number) => L.covers.some((v) => inside(v.p, x, y));

  // ----- CPU socket -----
  const [sx, sy] = [L.socket[0], c.sy ?? L.socket[1]];
  if (c.sk === 'AM4') {
    const cream = mat('#ddd6c4', 0, 0.55);
    box(sx - 20, sx + 20, sy - 20, sy + 22, 0, 3.4, cream);
    if (!c.cpu) for (let y = -17; y <= 17; y += 1.6) box(sx - 17.5, sx + 17.5, sy + y - 0.25, sy + y + 0.25, 3.4, 3.45, hole);
    else {
      box(sx - 20, sx + 20, sy - 20, sy + 20, 3.4, 4.4, mat('#2f5a3a', 0, 0.6));
      box(sx - 18, sx + 18, sy - 18, sy + 18, 4.4, 6.6, mat('#c7ccd3', 0.95, 0.24));
    }
    box(sx + 21, sx + 22.6, sy - 24, sy + 22, 2, 3.6, steel);
    for (const s of [-1, 1]) {
      // The cooler clips' brackets, with a hook in the middle and a screw at each end.
      box(sx - 34, sx + 34, sy + s * 44 - 5, sy + s * 44 + 5, 0, 6, plug);
      box(sx - 9, sx + 9, sy + s * 39 - 2, sy + s * 39 + 2, 0, 7.8, plug);
      for (const e of [-27, 27]) cyl(sx + e, sy + s * 45, 3, 6, 7, steel);
    }
  } else {
    const intel = c.sk.startsWith('LGA');
    const [ox, oy] = intel ? [30, 36] : [29, 33];
    const [px, py] = intel ? [19, 22.7] : [20, 20];
    box(sx - ox + 3, sx + ox - 3, sy - oy + 4, sy + oy - 4, 0, 2.4, plug);
    if (c.cpu) {
      box(sx - px + 0.5, sx + px - 0.5, sy - py + 0.5, sy + py - 0.5, 2.4, 3.2, mat('#2f5a3a', 0, 0.6));
      const lid: Pt[] = intel
        ? [[-14, -19], [14, -19], [14, -14], [17, -14], [17, 14], [14, 14], [14, 19], [-14, 19], [-14, 14], [-17, 14], [-17, -14], [-14, -14]]
        : [[-18, -18], [-7, -18], [-7, -15], [7, -15], [7, -18], [18, -18], [18, -7], [15, -7], [15, 7], [18, 7], [18, 18], [7, 18], [7, 15], [-7, 15], [-7, 18], [-18, 18], [-18, 7], [-15, 7], [-15, -7], [-18, -7]];
      const g = new THREE.ExtrudeGeometry(shape(lid.map(([x, y]) => [sx + x, sy + y] as Pt)), { depth: 2.2, bevelEnabled: false });
      g.translate(0, 0, 3.2);
      put(mat('#c7ccd3', 0.95, 0.24), g);
    } else {
      // The bed of contacts, with the gap in its middle.
      box(sx - px + 1.5, sx + px - 1.5, sy - py + 1.5, sy + py - 1.5, 2.4, 2.8, mat('#77684a', 0.7, 0.5));
      box(sx - 5, sx + 5, sy - 6, sy + 6, 2.8, 2.9, plug);
    }
    // The load plate: a stamped steel frame with cut corners round the window, screwed down top and bottom.
    const cut = 5;
    const outer = shape([[sx - ox + cut + 3, sy - oy], [sx + ox - cut - 3, sy - oy], [sx + ox - 3, sy - oy + cut], [sx + ox - 3, sy + oy - cut], [sx + ox - cut - 3, sy + oy], [sx - ox + cut + 3, sy + oy], [sx - ox + 3, sy + oy - cut], [sx - ox + 3, sy - oy + cut]]);
    const win = 2.5;
    outer.holes.push(
      new THREE.Path(
        ([[sx - px + win, sy - py], [sx + px - win, sy - py], [sx + px, sy - py + win], [sx + px, sy + py - win], [sx + px - win, sy + py], [sx - px + win, sy + py], [sx - px, sy + py - win], [sx - px, sy - py + win]] as Pt[]).map(([x, y]) => new THREE.Vector2(x, -y)),
      ),
    );
    const plate = new THREE.ExtrudeGeometry(outer, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelOffset: -0.4, bevelSegments: 1 });
    plate.translate(0, 0, 3.6);
    put(steel, plate);
    for (const [x, y] of [[-ox + 9, -oy + 5], [ox - 9, -oy + 5], [-ox + 9, oy - 5], [ox - 9, oy - 5]] as Pt[]) {
      cyl(sx + x, sy + y, 3, 4.9, 5.7, steel, 18);
      cyl(sx + x, sy + y, 1.4, 5.7, 5.75, hole, 6);
    }
    // The lever: a bent wire down one side, ending in a hook.
    const at = (x: number, y: number, z: number) => new THREE.Vector3(sx + x, -(sy + y), z);
    const path = new THREE.CatmullRomCurve3([at(-ox + 8, -oy - 1.5, 3), at(ox - 4, -oy - 1.5, 3), at(ox, -oy + 3, 3), at(ox, 0, 3), at(ox, oy - 1, 3), at(ox + 1, oy + 5, 3.4), at(ox - 3, oy + 8, 3.6), at(ox - 8, oy + 5, 3.6)], false, 'catmullrom', 0.15);
    put(steel, new THREE.TubeGeometry(path, 40, 1.1, 6));
    if (intel) for (const x of [-39, 39]) for (const y of [-39, 39]) cyl(sx + x, sy + y, 2.6, 0, 0.12, mat('#e8eaec', 0.2, 0.5), 18);
    // AM5's cooler brackets above and below the socket.
    else
      for (const s of [-1, 1]) {
        box(sx - 33, sx + 33, sy + s * 42 - 4, sy + s * 42 + 4, 0, 5, plug);
        for (const e of [-27, 27]) cyl(sx + e, sy + s * 42, 3, 5, 6, steel);
      }
  }

  // ----- power stages: chokes and capacitors -----
  const choke = mat(L.chokeC ?? '#3b3d42', 0.3, 0.5);
  for (const [x, y] of L.chokes ?? []) {
    box(x - 4.6, x + 4.6, y - 4.6, y + 4.6, 0, 6, choke);
    box(x - 3.4, x + 3.4, y - 3.4, y + 3.4, 6, 6.25, choke);
  }
  const can = mat('#c3c7cc', 0.85, 0.3);
  const ink = mat('#26282d', 0.2, 0.6);
  for (const [x, y] of L.caps ?? []) {
    cyl(x, y, 3.2, 0, 7.6, can, 16);
    // The dark mark on the can's top.
    box(x - 2.6, x + 2.6, y - 2.4, y - 1, 7.6, 7.65, ink);
  }
  for (const [x, y] of L.acaps ?? []) {
    cyl(x, y, 3.3, 0, 7.8, mat(L.acapC ?? '#c9a23a', 0.7, 0.35), 16);
  }

  // ----- power plugs -----
  /** A plug with its rows of pin holes, standing up off the board. */
  const power = (x: number, y: number, pins: number, down: boolean, latchOut: 1 | -1) => {
    const long = (pins / 2) * 4.2 + 1.4;
    const [a, b] = down ? [9.6, long] : [long, 9.6];
    box(x, x + a, y, y + b, 0, 12.6, plug);
    for (let i = 0; i < pins / 2; i++)
      for (let k = 0; k < 2; k++) {
        const u = 1.2 + i * 4.2;
        const v = 1.1 + k * 4.2;
        const [hx, hy] = down ? [x + v, y + u] : [x + u, y + v];
        box(hx, hx + 3.2, hy, hy + 3.2, 12.6, 12.65, hole);
      }
    if (down) box(latchOut > 0 ? x + a : x - 1.2, latchOut > 0 ? x + a + 0.4 : x, y + b / 2 - 4, y + b / 2 + 4, 6, 7.9, plug);
  };
  for (const [x, y, n, d] of L.eps ?? []) thing(() => power(x, y, n, d === 'v', 1));
  const atx = L.atx;
  if (atx) thing(() => power(atx[0], atx[1], 24, atx[2] !== 'h', atx[0] > w - 13 ? -1 : 1));

  // ----- expansion slots -----
  for (const s of L.slots) thing(() => {
    const len = SLOT_LEN[s.s];
    const col = s.c ?? '#141518';
    if (s.a) {
      // Steel folded over the slot, open along the top.
      box(s.x - 1, s.x + len + 1, s.y - 4.2, s.y - 2, 0, 11.4, steel);
      box(s.x - 1, s.x + len + 1, s.y + 2, s.y + 4.2, 0, 11.4, steel);
      box(s.x, s.x + len, s.y - 2, s.y + 2, 0, 11, mat(col, 0, 0.6));
    } else box(s.x, s.x + len, s.y - 3.7, s.y + 3.7, 0, 11, mat(col, 0, 0.6));
    // The slit, with the key 11.65 mm in.
    box(s.x + 1, s.x + 11.6, s.y - 0.9, s.y + 0.9, 11, 11.08, hole);
    box(s.x + 13.4, s.x + len - 1, s.y - 0.9, s.y + 0.9, 11, 11.08, hole);
    if (s.s === 16) {
      const latch = mat(lum(col) > 0.5 ? '#dfe1e4' : '#1d1f23', 0, 0.5);
      box(s.x + len + 1, s.x + len + 9, s.y - 3.4, s.y + 3.4, 0, 7.5, latch);
      box(s.x + len + 5, s.x + len + 8, s.y - 4.6, s.y + 4.6, 0, 12, latch);
    }
  });

  // ----- bare M.2 slots, and the picked drive in the first one -----
  (L.m2 ?? []).forEach(([x, y, len], i) => {
    const s = len < 0 ? -1 : 1;
    const a = Math.min(x, x + s * 7);
    box(a, a + 7, y - 11, y + 11, 0, 4, plug);
    cyl(x + len, y, 2.6, 0, 2.4, steel, 12);
    if (i === 0 && c.ssd) {
      const [d0, d1] = [Math.min(x + s * 5, x + len), Math.max(x + s * 5, x + len)];
      box(d0, d1, y - 11, y + 11, 2.4, 3.2, mat('#101114', 0, 0.6));
      box(d0 + 8, d1 - 12, y - 9.5, y + 9.5, 3.2, 4.4, mat('#24272d', 0.1, 0.5));
    }
  });

  // ----- SATA, headers, battery, chips -----
  for (const [x, y, n, way] of L.sata ?? []) thing(() => {
    if (way === 'up') {
      for (let i = 0; i < n; i++) {
        box(x, x + 7, y + i * 17, y + 15 + i * 17, 0, 9, plug);
        box(x + 2.5, x + 4, y + 2 + i * 17, y + 13 + i * 17, 9, 9.05, hole);
      }
      return;
    }
    // Lying flat, two ports high, facing the edge.
    for (let i = 0; i < Math.ceil(n / 2); i++) {
      const y0 = y + i * 16.5;
      const top = n - i * 2 >= 2 ? 14 : 7;
      box(x, Math.min(x + 15, w + 0.5), y0, y0 + 15.5, 0, top, plug);
    }
  });
  for (const [x, y, a, b, col] of L.hdr ?? []) {
    const m = mat(col, 0, 0.6);
    const z = Math.min(a, b) > 5 ? 8 : 6;
    // A shell with its pins standing in it.
    const t = 0.7;
    box(x, x + a, y, y + t, 0, z, m);
    box(x, x + a, y + b - t, y + b, 0, z, m);
    box(x, x + t, y, y + b, 0, z, m);
    box(x + a - t, x + a, y, y + b, 0, z, m);
    box(x + t, x + a - t, y + t, y + b - t, 0, 1.4, m);
    const nx = Math.max(1, Math.floor((a - 1.6) / 2.54));
    const ny = Math.max(1, Math.floor((b - 1.6) / 2.54));
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < ny; k++) {
        const px = x + a / 2 + (i - (nx - 1) / 2) * 2.54;
        const py = y + b / 2 + (k - (ny - 1) / 2) * 2.54;
        box(px - 0.32, px + 0.32, py - 0.32, py + 0.32, 1.4, z - 0.8, pin);
      }
  }
  if (L.bat) {
    const [x, y] = L.bat;
    cyl(x, y, 11.6, 0, 2.4, plug, 28);
    cyl(x, y, 10, 2.4, 4.6, steel, 32);
    cyl(x, y, 8.6, 4.6, 4.75, mat('#c9cdd2', 0.85, 0.4), 32);
  }
  const chip = mat('#1a1b1f', 0.1, 0.42);
  for (const [x, y, a, b] of L.chips ?? []) {
    box(x - 0.8, x + a + 0.8, y - 0.8, y + b + 0.8, 0, 0.4, can);
    box(x, x + a, y, y + b, 0, 1.5, chip);
  }

  // ----- the tiny parts that fill a real board: resistors, capacitors and little chips where nothing else sits -----
  {
    const r = rng(23);
    const busy = (x: number, y: number) =>
      covered(x, y) ||
      (Math.abs(x - sx) < 34 && Math.abs(y - sy) < 40) ||
      (x > Math.min(...L.dimm) - 5 && x < Math.max(...L.dimm) + 5 && y > L.dimmY[0] - 5 && y < L.dimmY[1] + 5) ||
      L.slots.some((s) => Math.abs(y - s.y) < 6 && x > s.x - 3 && x < s.x + SLOT_LEN[s.s] + 10);
    const kinds: [number, number, number, THREE.Material][] = [
      [1.6, 0.8, 0.6, mat('#8b7d66', 0.1, 0.6)],
      [1.6, 0.8, 0.5, chip],
      [2, 1.2, 1, mat('#8f9399', 0.5, 0.4)],
      [3, 3, 1, chip],
      [5, 4, 1.4, chip],
    ];
    for (let i = 0; i < 260; i++) {
      const x = 5 + r() * (w - 10);
      const y = 5 + r() * (h - 10);
      const k = kinds[Math.floor(r() * r() * 5)]!;
      const row = 1 + Math.floor(r() * 4);
      const down = r() > 0.5;
      for (let j = 0; j < row; j++) {
        const [px, py] = down ? [x, y + j * (k[1] + 0.9)] : [x + j * (k[0] + 0.9), y];
        if (px + k[0] > w - 1 || py + k[1] > h - 1 || busy(px, py) || busy(px + k[0], py + k[1])) continue;
        box(px, px + k[0], py, py + k[1], 0, k[2], k[3]);
      }
    }
  }

  // ----- rear ports, facing out of the back of the case -----
  for (const q of L.ports ?? []) thing(() => {
    const t = PORTS.find(([re]) => re.test(q.t))?.[1] ?? { d: 14, z: 13, c: '#b9bec5', metal: 1 as const };
    const m = t.metal ? mat('#b9bec5', 0.85, 0.32) : mat(q.c ?? t.c, 0, 0.55);
    box(0, t.d, q.y, q.y + q.h, 0, t.z, m);
    // Its mouth, with the coloured tongue inside.
    box(-0.02, 0.05, q.y + 1, q.y + q.h - 1, 1.2, t.z - 1.2, t.metal && q.c ? mat(q.c, 0, 0.5) : hole);
  });

  for (const [m, list] of merged) {
    // Only position and normal matter for these plain materials, and extruded and boxed shapes carry the same sets.
    const g = mergeGeometries(list, false);
    list.forEach((q) => q.dispose());
    if (g) mesh(g, m);
  }
  const heightAt = (x0: number, x1: number, y0: number, y1: number) =>
    tall.reduce((z, t) => (t.x1 > x0 && t.x0 < x1 && t.y1 > y0 && t.y0 < y1 ? Math.max(z, t.z) : z), 0);
  return { group, heightAt };
}
