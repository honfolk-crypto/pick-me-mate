/**
 * Motherboards drawn in their line's own look (moboLookList.ts) with the parts every board has: the circuit board with
 * its traces and mounting holes, the CPU socket and its load plate and lever, VRM chokes beside the socket under the
 * VRM heatsinks, the rear I/O shroud (or bare ports), CPU power plugs, M.2 shields or bare M.2 slots, the expansion
 * slots in their real sizes with any metal armour, the chipset cover, SATA ports, the 24-pin and USB headers, the
 * headers along the bottom edge, the audio section and the CMOS battery. Lights where the line has them.
 *
 * Local frame, in mm: x across the board from the rear I/O edge (0) to the front edge (w), y down from the top edge
 * (drawn at three.js -y, so the group can be placed at the board's top-left corner), z up off the board's face (0).
 * Small pieces are merged per material to keep the draw calls down on phones; tall pieces stay separate meshes so the
 * fit tests see their real outline.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FormFactor } from '@pcbuilder/shared';

import { MOBO_LOOKS, type CoverPattern, type MoboLook, type MoboLookId, type SlotSize } from './moboLookList';

export interface MoboRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  tex<T extends THREE.Texture>(t: T): T;
  /** The board's RGB lighting (cycles through the rainbow in the viewer). */
  light(): THREE.Material;
}

export interface MoboInput {
  look: MoboLookId | null;
  ff: FormFactor;
  w: number;
  h: number;
  /** Socket centre, and the socket type from the catalogue (AM5, AM4, LGA1700, LGA1851). */
  socket: { x: number; y: number; sk: string };
  /** Memory slots: left edge (x) of each, and where they start and end down the board. Drawn by the scene. */
  ram: { xs: number[]; y0: number; y1: number };
  /** Expansion slots: centre line (y) and size. The first x16 slot is the one the graphics card uses. */
  slots: { y: number; size: SlotSize }[];
  /** M.2 slots (catalogue), SATA ports (maker spec). */
  m2: number;
  sata: number;
  /** The catalogue says the board is white (wins over the line's colour). */
  pcbWhite?: boolean;
  /** An M.2 drive is fitted (drawn in the first M.2 slot, under its shield if it has one). */
  ssd: boolean;
  /** A CPU is in the socket. */
  cpu: boolean;
}

export interface MoboModel {
  group: THREE.Group;
  /** The look used (the line's, or a plain fallback). */
  look: MoboLook;
  /** Highest point (z, mm off the board) of the board's parts over a footprint, for a top-down cooler's fins. */
  heightAt(x0: number, x1: number, y0: number, y1: number): number;
}

/** A plain board for boards without a look yet: black, with modest finned heatsinks and shields. */
export const PLAIN_MOBO: MoboLook = {
  pcb: '#15171b', hs: '#2c3038', metal: 0.6, hs2: '#4a4f58', pattern: 'none',
  io: { k: 'cover', h: 26 }, vrm: { k: 'fins', h: 20, side: 16 }, m2: 'shield', lower: 'shields', armor: 'none', slot: '#121317',
};

/** Connector lengths along the board (PCI Express CEM): x16 89 mm, x4 39 mm, x1 25 mm. */
const SLOT_LEN: Record<SlotSize, number> = { 16: 89, 4: 39, 1: 25 };
/** Expansion slots start this far from the rear edge (all sizes share the rear end). */
export const SLOT_X = 50;

/** A small deterministic random number source, so a board looks the same every time it is drawn. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const lighten = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  return '#' + c.lerp(new THREE.Color(k >= 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
};
const isLight = (hex: string) => new THREE.Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55;

/** The circuit board's face: copper traces and silkscreen outlines on the board colour. */
function pcbCanvas(w: number, h: number, col: string, seed: string): HTMLCanvasElement {
  const px = 3; // pixels per mm
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * px);
  cv.height = Math.round(h * px);
  const g = cv.getContext('2d');
  if (!g) return cv;
  const r = rng(seed);
  g.fillStyle = col;
  g.fillRect(0, 0, cv.width, cv.height);
  // Traces: runs of 45° and straight segments in a slightly lighter (or darker, on white boards) tone.
  g.strokeStyle = lighten(col, isLight(col) ? -0.04 : 0.022);
  g.lineWidth = 1;
  for (let i = 0; i < 110; i++) {
    let x = r() * cv.width;
    let y = r() * cv.height;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const len = 10 + r() * 60;
      const dir = Math.floor(r() * 8) * (Math.PI / 4);
      x += Math.cos(dir) * len;
      y += Math.sin(dir) * len;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // Silkscreen: small component outlines and reference marks.
  g.strokeStyle = isLight(col) ? 'rgba(40,44,52,0.3)' : 'rgba(235,238,242,0.16)';
  for (let i = 0; i < 70; i++) {
    const x = r() * cv.width;
    const y = r() * cv.height;
    g.strokeRect(x, y, 6 + r() * 18, 4 + r() * 10);
  }
  return cv;
}

/** A transparent decal for a cover's face: the line's pattern and its name. */
function decalCanvas(wmm: number, hmm: number, pattern: CoverPattern, col: string, accent: string | undefined, label: string | undefined, seed: string): HTMLCanvasElement {
  const px = 6;
  const cv = document.createElement('canvas');
  cv.width = Math.max(8, Math.round(wmm * px));
  cv.height = Math.max(8, Math.round(hmm * px));
  const g = cv.getContext('2d');
  if (!g) return cv;
  const W = cv.width;
  const H = cv.height;
  const r = rng(seed);
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = Math.max(2, px * 0.6);
  switch (pattern) {
    case 'stripes':
      for (let i = 0; i < 3; i++) {
        const y = H * (0.18 + i * 0.07);
        g.fillRect(W * 0.04, y, W * (0.5 - i * 0.1), px * 0.7);
      }
      break;
    case 'diag':
      for (let x = -H; x < W; x += px * 9) {
        g.beginPath();
        g.moveTo(x, H);
        g.lineTo(x + H * 0.6, 0);
        g.stroke();
      }
      break;
    case 'carbon':
      g.globalAlpha = 0.5;
      for (let y = 0; y < H; y += px * 2)
        for (let x = (y / (px * 2)) % 2 ? px : 0; x < W; x += px * 2) g.fillRect(x, y, px, px);
      g.globalAlpha = 1;
      break;
    case 'camo':
      g.globalAlpha = 0.55;
      for (let i = 0; i < (W * H) / (px * px * 60); i++) {
        const x = r() * W;
        const y = r() * H;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 4; k++) g.lineTo(x + (r() - 0.3) * px * 14, y + (r() - 0.3) * px * 8);
        g.closePath();
        g.fill();
      }
      g.globalAlpha = 1;
      break;
    case 'chevron':
      for (let i = 0; i < 3; i++) {
        const x = W * (0.55 + i * 0.12);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + W * 0.08, H / 2);
        g.lineTo(x, H);
        g.stroke();
      }
      break;
    default:
  }
  if (accent) {
    g.fillStyle = accent;
    g.fillRect(0, H - px * 1.2, W * 0.35, px * 0.8);
  }
  if (label && wmm >= 40) {
    const size = Math.min(H * 0.42, (W * 0.8) / (label.length * 0.75));
    g.font = `italic 700 ${Math.round(size)}px "Arial Black", Arial, sans-serif`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillStyle = accent ?? col;
    g.fillText(label, W * 0.95, H * 0.55);
  }
  return cv;
}

export function styledMobo(c: MoboInput, reg: MoboRegistry): MoboModel {
  const L = (c.look && MOBO_LOOKS[c.look]) || PLAIN_MOBO;
  const { w, h } = c;
  const itx = c.ff === 'ITX';
  const group = new THREE.Group();
  // Small pieces merged per material and per patch of the board (so each merged mesh's outline stays local).
  const merged = new Map<string, { m: THREE.Material; list: THREE.BufferGeometry[] }>();
  const matId = new Map<THREE.Material, number>();
  const put = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number) => {
    if (!matId.has(m)) matId.set(m, matId.size);
    const k = `${matId.get(m)}:${Math.floor(x / 60)}:${Math.floor(y / 50)}`;
    const e = merged.get(k) ?? { m, list: [] };
    e.list.push(g);
    merged.set(k, e);
  };
  const tall: { x0: number; x1: number; y0: number; y1: number; z: number }[] = [];

  const pcbCol = c.pcbWhite ? '#e4e6e9' : L.pcb;
  const whiteBoard = isLight(pcbCol);
  const M = {
    hs: reg.mat({ color: L.hs, metalness: L.metal, roughness: L.metal > 0.6 ? 0.32 : 0.5 }),
    hs2: reg.mat({ color: L.hs2, metalness: Math.min(1, L.metal + 0.15), roughness: 0.4 }),
    fin: reg.mat({ color: lighten(L.hs, isLight(L.hs) ? -0.05 : 0.12), metalness: Math.max(0.5, L.metal), roughness: 0.35 }),
    slot: reg.mat({ color: L.slot, roughness: 0.55 }),
    slotIn: reg.mat({ color: '#050608', roughness: 0.9 }),
    steel: reg.mat({ color: '#a9aeb6', metalness: 0.9, roughness: 0.28 }),
    darkSteel: reg.mat({ color: '#5a5f68', metalness: 0.85, roughness: 0.35 }),
    choke: reg.mat({ color: '#4b4e55', metalness: 0.4, roughness: 0.55 }),
    cap: reg.mat({ color: '#2a2b30', metalness: 0.5, roughness: 0.4 }),
    plug: reg.mat({ color: '#141518', roughness: 0.7 }),
    whitePlug: reg.mat({ color: '#ecebe6', roughness: 0.6 }),
    gold: reg.mat({ color: '#c9a23a', metalness: 0.8, roughness: 0.35 }),
    chip: reg.mat({ color: '#1b1c20', roughness: 0.45 }),
    socketBody: reg.mat({ color: '#1c1d21', roughness: 0.7 }),
    pins: reg.mat({ color: '#8c7a4c', metalness: 0.8, roughness: 0.45 }),
    ihs: reg.mat({ color: '#c7ccd3', metalness: 0.95, roughness: 0.22 }),
    am4: reg.mat({ color: '#e9e4d6', roughness: 0.6 }),
    ssd: reg.mat({ color: '#101114', roughness: 0.6 }),
    ssdLabel: reg.mat({ color: '#2b2f36', roughness: 0.5 }),
    accent: L.accent ? reg.mat({ color: L.accent, roughness: 0.45, metalness: 0.3 }) : null,
  };
  const light = reg.light();

  /** A box from x0..x1, y0..y1 (down the board), z0..z1 (off it). Tall pieces become their own mesh. */
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, solo = false) => {
    const g = new THREE.BoxGeometry(Math.max(0.2, x1 - x0), Math.max(0.2, y1 - y0), Math.max(0.2, z1 - z0));
    g.translate((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2);
    if (z1 > 8) tall.push({ x0, x1, y0, y1, z: z1 });
    if (solo || z1 > 14) {
      const mesh = new THREE.Mesh(reg.geo(g), m);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return;
    }
    put(m, g, (x0 + x1) / 2, (y0 + y1) / 2);
  };
  /** A cylinder standing up off the board (capacitors, screws, the CMOS battery). */
  const cyl = (x: number, y: number, r: number, z0: number, z1: number, m: THREE.Material, seg = 12) => {
    const g = new THREE.CylinderGeometry(r, r, Math.max(0.2, z1 - z0), seg);
    g.rotateX(Math.PI / 2);
    g.translate(x, -y, (z0 + z1) / 2);
    put(m, g, x, y);
  };
  /** A flat picture laid on a face at height z (pattern and name on a cover). */
  const decal = (x0: number, x1: number, y0: number, y1: number, z: number, tex: THREE.Texture, emissive = false) => {
    const g = reg.geo(new THREE.PlaneGeometry(x1 - x0, y1 - y0));
    const m = reg.mat({ map: tex, transparent: true, roughness: 0.45, metalness: 0.3, depthWrite: false, ...(emissive ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.4 } : {}) });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set((x0 + x1) / 2, -(y0 + y1) / 2, z + 0.05);
    group.add(mesh);
  };
  const pattern = (x0: number, x1: number, y0: number, y1: number, z: number, label?: string, rotate = false) => {
    if (L.pattern === 'none' && !label && !L.accent) return;
    const [ww, hh] = rotate ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0];
    const cv = decalCanvas(ww, hh, L.pattern, L.hs2, L.accent, label, `${c.look}:${x0}:${y0}`);
    const t = reg.tex(new THREE.CanvasTexture(cv));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (rotate) {
      t.center.set(0.5, 0.5);
      t.rotation = Math.PI / 2;
    }
    decal(x0, x1, y0, y1, z, t);
  };
  /**
   * A heatsink block: finned (fins run across its short side, showing as stripes from the glass), a solid block with
   * grooves, or slats. `cap` closes the top with a cover plate (the shroud wrapping over it).
   */
  const sink = (x0: number, x1: number, y0: number, y1: number, ht: number, kind: MoboLook['vrm']['k'], cap = false) => {
    if (x1 - x0 < 4 || y1 - y0 < 4 || ht <= 0) return;
    if (kind === 'fins' && !cap) {
      const base = ht * 0.35;
      box(x0, x1, y0, y1, 0, base, M.hs, true);
      const along = x1 - x0 >= y1 - y0;
      const n = Math.floor((along ? x1 - x0 : y1 - y0) / 3.2);
      for (let i = 0; i < n; i++) {
        const a = (along ? x0 : y0) + 1 + i * 3.2;
        if (along) box(a, a + 1.4, y0 + 0.5, y1 - 0.5, base, ht, M.fin);
        else box(x0 + 0.5, x1 - 0.5, a, a + 1.4, base, ht, M.fin);
      }
      // End plates in the cover colour, as on most finned VRM sinks.
      if (along) {
        box(x0, x0 + 2, y0, y1, base, ht, M.hs, true);
        box(x1 - 2, x1, y0, y1, base, ht, M.hs, true);
      } else {
        box(x0, x1, y0, y0 + 2, base, ht, M.hs, true);
        box(x0, x1, y1 - 2, y1, base, ht, M.hs, true);
      }
      return;
    }
    box(x0, x1, y0, y1, 0, ht, M.hs, true);
    if (kind === 'slats' || kind === 'fins') {
      // Fin tips showing through slots in the cover's top.
      const along = x1 - x0 >= y1 - y0;
      const len = along ? x1 - x0 : y1 - y0;
      for (let a = 6; a < len - 6; a += 6) {
        if (along) box(x0 + a, x0 + a + 2.2, y0 + 3, y1 - 3, ht, ht + 0.4, M.slotIn);
        else box(x0 + 3, x1 - 3, y0 + a, y0 + a + 2.2, ht, ht + 0.4, M.slotIn);
      }
    } else {
      // A solid block: a raised inset panel in the second colour.
      box(x0 + 2, x1 - 2, y0 + 2, y1 - 2, ht, ht + 0.8, M.hs2);
    }
  };

  // ----- circuit board -----
  {
    const t = reg.tex(new THREE.CanvasTexture(pcbCanvas(w, h, pcbCol, String(c.look))));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const pcb = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(w, h, 2)), reg.mat({ map: t, roughness: whiteBoard ? 0.55 : 0.65, metalness: 0.1 }));
    pcb.position.set(w / 2, -h / 2, -1);
    pcb.receiveShadow = true;
    group.add(pcb);
    // Mounting holes: plated rings with the case's standoff screws in them. Positions are the usual ATX ones.
    const xs = itx ? [6.4, w - 6.4] : [6.4, Math.min(w - 6.4, 163), w - 6.4];
    const ys = itx ? [10, h - 22] : c.ff === 'mATX' ? [10, 0.52 * h, h - 10] : [10, 0.54 * h, h - 10];
    for (const x of xs)
      for (const y of ys) {
        if (x === w - 6.4 && !itx && y === ys[1]) continue;
        cyl(x, y, 4, 0, 0.2, M.gold, 16);
        cyl(x, y, 2.8, 0, 1.6, M.steel, 12);
      }
  }

  const sx = c.socket.x;
  const sy = c.socket.y;
  const firstSlot = c.slots[0]?.y ?? h - 15;
  const intel = /^LGA/.test(c.socket.sk);
  const am4 = c.socket.sk === 'AM4';

  // ----- CPU socket -----
  {
    // Socket frame: AM5 and Intel boards have a steel load plate over the socket with a lever down the side; AM4 is a
    // cream PGA socket with its lever and black cooler retention brackets above and below it.
    const hx = intel ? 26 : 27;
    const hy = intel ? 33 : 31;
    if (am4) {
      box(sx - 20, sx + 20, sy - 22, sy + 22, 0, 3.5, M.am4);
      box(sx + 20, sx + 23, sy - 22, sy + 20, 0, 4, M.am4);
      box(sx + 21, sx + 22.5, sy - 26, sy + 22, 3.5, 5, M.steel);
      if (c.cpu) box(sx - 20, sx + 20, sy - 20, sy + 20, 3.5, 5, M.ihs);
      // Retention brackets, top and bottom, for clip-on coolers.
      for (const s of [-1, 1]) box(sx - 27, sx + 27, sy + s * 46 - 5, sy + s * 46 + 5, 0, 7, M.plug);
    } else {
      const pkg = intel ? [37.5, 45] : [40, 40];
      box(sx - hx, sx + hx, sy - hy, sy + hy, 0, 2.2, M.socketBody);
      // The pins (or contact field) seen through the plate's window when there is no CPU, the CPU's lid when there is.
      box(sx - pkg[0]! / 2, sx + pkg[0]! / 2, sy - pkg[1]! / 2, sy + pkg[1]! / 2, 2.2, c.cpu ? 4.8 : 2.8, c.cpu ? M.ihs : M.pins);
      // Load plate: a steel frame round the window.
      const fx = pkg[0]! / 2 + 1.5;
      const fy = pkg[1]! / 2 + 1.5;
      box(sx - hx + 3, sx + hx - 3, sy - hy + 3, sy - fy, 2.2, 4, M.steel);
      box(sx - hx + 3, sx + hx - 3, sy + fy, sy + hy - 3, 2.2, 4, M.steel);
      box(sx - hx + 3, sx - fx, sy - fy, sy + fy, 2.2, 4, M.steel);
      box(sx + fx, sx + hx - 3, sy - fy, sy + fy, 2.2, 4, M.steel);
      // Lever down the right-hand side, hooked at the bottom, and its hinge.
      box(sx + hx - 1, sx + hx + 1.4, sy - hy + 2, sy + hy + 4, 1.2, 3.2, M.steel);
      box(sx + hx - 4, sx + hx + 1.4, sy + hy + 2, sy + hy + 4, 1.2, 3.2, M.steel);
      box(sx - hx + 4, sx - hx + 14, sy - hy - 2, sy - hy + 1, 0, 3, M.darkSteel);
    }
  }

  // ----- rear I/O, CPU power, VRM -----
  const ioX1 = itx ? 26 : 30;
  const ioY1 = Math.min(firstSlot - 12, itx ? h - 30 : 0.52 * h);
  const vrmTopY0 = 12;
  const vrmTopY1 = Math.max(vrmTopY0 + 8, sy - 33 - 11);
  const vrmTopX1 = Math.min(sx + 40, (c.ram.xs.length ? Math.min(...c.ram.xs) : w) - 6);
  const vrmSideX1 = sx - 27 - 12;
  // Chokes: grey squares beside the socket, along the top and down the side between the heatsinks and the socket.
  {
    const ty0 = vrmTopY1 + 1;
    for (let x = ioX1 + 4; x + 9 <= vrmTopX1 + 2; x += 10.5) box(x, x + 9, ty0, ty0 + 9, 0, 6.5, M.choke);
    const sx0 = Math.max(ioX1 + 1, vrmSideX1 + 1);
    if (sx0 + 9 < sx - 27)
      for (let y = ty0 + 12; y + 9 <= sy + 30; y += 10.5) box(sx0, sx0 + 9, y, y + 9, 0, 6.5, M.choke);
    // Solid capacitors in the corner between the rows.
    for (let i = 0; i < 3; i++) cyl(sx0 + 3 + i * 3.4, ty0 + 12 - 3, 1.5, 0, 6, M.cap, 10);
  }
  // CPU power: one 8-pin plug at the top edge, two on boards built for overclocking.
  {
    const two = L.io.h >= 36 || !!L.qcode;
    const x0 = ioX1 + 6;
    for (let i = 0; i < (two ? 2 : 1); i++) {
      box(x0 + i * 21, x0 + i * 21 + 19, 1.5, 11, 0, 12.5, M.plug, true);
      // The latch ridge on the plug's outer side.
      box(x0 + i * 21 + 6, x0 + i * 21 + 13, 0.5, 1.5, 6, 11, M.plug);
    }
  }
  // VRM heatsinks: along the top (under the shroud's wrap) and down the side of the socket.
  {
    const top = L.vrm.h;
    const wrap = L.io.k !== 'bare' && !!L.io.wrap;
    if (L.vrm.k !== 'bare' && top > 0) sink(ioX1 - (wrap ? 2 : -1), vrmTopX1, vrmTopY0, vrmTopY1, top, L.vrm.k, wrap);
    if (L.vrm.k !== 'bare' && L.vrm.side > 0 && vrmSideX1 - (ioX1 + 1) >= 6) sink(ioX1 + 1, vrmSideX1, vrmTopY1 + 1, Math.min(ioY1, sy + 34), L.vrm.side, L.vrm.k);
    if (wrap && top > 0) pattern(ioX1, vrmTopX1, vrmTopY0, vrmTopY1, top + 0.8);
  }
  // Rear I/O: a shroud over the ports, a low cover, or the bare port stacks.
  if (L.io.k === 'bare') {
    const stacks: [number, number, THREE.Material][] = [
      [14, 16, M.steel],
      [14, 14, M.steel],
      [10, 12, M.plug],
      [14, 16, M.steel],
      [16, 14, M.steel],
    ];
    let y = 6;
    for (const [len, ht, m] of stacks) {
      if (y + len > ioY1 - 22) break;
      box(0, 18, y, y + len, 0, ht, m, true);
      y += len + 4;
    }
    // Audio jacks at the bottom of the I/O.
    for (let i = 0; i < 3 && y + 7 <= ioY1; i++, y += 7) cyl(9, y + 3.5, 3.2, 0, 12, M.plug, 14);
  } else {
    const ht = L.io.h;
    const y0 = L.io.k === 'cover' ? 4 : 1.5;
    const x0 = 0.5;
    box(x0, ioX1, y0, ioY1, 0, ht, M.hs, true);
    // Inset panel on the face, with the line's pattern, and a chamfer strip along the inner edge.
    box(x0 + 3, ioX1 - 4, y0 + 6, ioY1 - 6, ht, ht + 0.8, M.hs2);
    box(ioX1 - 2, ioX1, y0, ioY1, ht - 3, ht + 0.4, M.fin);
    pattern(x0 + 3, ioX1 - 4, y0 + 6, ioY1 - 6, ht + 0.8, L.label && L.lower !== 'plate' ? L.label : undefined, true);
    if (L.accent) box(ioX1 - 6, ioX1 - 4.5, y0 + 10, y0 + (ioY1 - y0) * 0.6, ht + 0.8, ht + 1.1, M.accent!);
    const lt = L.io.light;
    if (lt === 'strip') box(ioX1 - 1.6, ioX1 + 0.2, y0 + 8, ioY1 - 8, ht * 0.35, ht - 4, light);
    else if (lt === 'panel') box(x0 + 5, ioX1 - 6, y0 + 14, y0 + 14 + Math.min(70, (ioY1 - y0) * 0.55), ht + 0.8, ht + 1.3, light);
    else if (lt === 'logo') box(x0 + 7, ioX1 - 8, y0 + 22, y0 + 22 + (ioX1 - 15), ht + 0.8, ht + 1.3, light);
    else if (lt === 'screen') {
      // A display set into the shroud (MSI Dynamic Dashboard, ROG's lit panel): dark glass with a lit picture.
      box(x0 + 4, ioX1 - 5, y0 + 12, y0 + 12 + Math.min(80, (ioY1 - y0) * 0.6), ht + 0.8, ht + 1.2, reg.mat({ color: '#07080c', roughness: 0.15, metalness: 0.2 }));
      box(x0 + 7, ioX1 - 8, y0 + 18, y0 + 6 + Math.min(80, (ioY1 - y0) * 0.6), ht + 1.2, ht + 1.5, light);
    }
  }

  // ----- memory side: 24-pin, USB headers, debug lights, fan headers -----
  {
    const ramX1 = c.ram.xs.length ? Math.max(...c.ram.xs) + 6 : w - 30;
    const px0 = itx ? w - 12 : Math.max(ramX1 + 6, w - 15);
    const p24 = itx ? 12 : 0.3 * h;
    // 24-pin ATX power, standing up at the right-hand edge.
    box(px0, Math.min(w - 1, px0 + 10.5), p24, p24 + 52, 0, 13.5, M.plug, true);
    box(px0 - 1.2, px0, p24 + 20, p24 + 32, 4, 11, M.plug);
    if (!itx) {
      // USB 3 header (19-pin) and USB-C front header below it.
      box(px0, px0 + 9.5, p24 + 60, p24 + 82, 0, 9, M.plug);
      box(px0 + 1, px0 + 8.5, p24 + 88, p24 + 98, 0, 7, M.plug);
      // Debug lights (CPU, DRAM, VGA, BOOT) above the 24-pin.
      for (let i = 0; i < 4; i++) box(px0 + 2, px0 + 5, p24 - 26 + i * 5, p24 - 24 + i * 5, 0, 1.2, M.whitePlug);
      if (L.qcode) {
        box(px0 - 4, px0 + 9, p24 - 48, p24 - 32, 0, 4, M.plug);
        box(px0 - 2, px0 + 7, p24 - 46, p24 - 34, 4, 4.3, reg.mat({ color: '#2a0505', emissive: '#ff2a1a', emissiveIntensity: 1.6 }));
      }
      if (L.buttons) {
        box(w - 16, w - 6, 4, 12, 0, 5, M.plug);
        cyl(w - 11, 8, 3, 5, 6, reg.mat({ color: '#300', emissive: '#ff3b30', emissiveIntensity: 0.8 }), 14);
      }
      // CPU and pump fan headers at the top edge.
      for (let i = 0; i < 2; i++) box(ramX1 - 30 + i * 12, ramX1 - 20 + i * 12, 2, 7, 0, 6, whiteBoard ? M.whitePlug : M.plug);
    }
  }

  // ----- expansion slots -----
  const firstX16 = c.slots.findIndex((s) => s.size === 16);
  c.slots.forEach((s, i) => {
    const len = SLOT_LEN[s.size];
    const x0 = SLOT_X;
    const x1 = SLOT_X + len;
    const armoured = s.size === 16 && (L.armor === 'all' || (L.armor === 'first' && i === firstX16));
    if (armoured) {
      box(x0 - 1.2, x1 + 1, s.y - 4.3, s.y + 4.3, 0, 11.6, M.steel);
      box(x0 + 1, x1 - 1, s.y - 0.9, s.y + 0.9, 11.6, 11.7, M.slotIn);
    } else {
      box(x0, x1, s.y - 3.8, s.y + 3.8, 0, 11, M.slot);
      box(x0 + 1, x1 - 1, s.y - 0.9, s.y + 0.9, 11, 11.1, M.slotIn);
    }
    // The retention clip at the front end of an x16 slot.
    if (s.size === 16) box(x1, x1 + 7, s.y - 4, s.y + 4, 0, 12, whiteBoard || L.slot !== '#121317' ? M.whitePlug : M.darkSteel);
  });

  // ----- M.2 slots -----
  // The first sits between the socket and the first x16 slot; the rest in the gaps between slots, under the plate or
  // their own shields. Drives are 80 mm long (2280) and 22 mm wide.
  const pitch = 20.32;
  const m2Rows: number[] = [];
  if (c.m2 > 0) {
    m2Rows.push(firstSlot - (itx ? 26 : 21));
    if (!itx) {
      const ys = c.slots.map((s) => s.y);
      for (let y = firstSlot + pitch; y < h - 20 && m2Rows.length < c.m2; y += pitch) if (!ys.some((q) => Math.abs(q - y) < 1)) m2Rows.push(y);
    }
  }
  const m2X0 = itx ? ioX1 + 4 : SLOT_X - 12;
  const m2X1 = m2X0 + 96;
  m2Rows.forEach((y, i) => {
    const first = i === 0;
    // The socket (key M) and the drive's standoff.
    box(m2X0, m2X0 + 6, y - 11, y + 11, 0, 4, M.plug);
    cyl(m2X0 + 84, y, 2.4, 0, 2.5, M.steel, 10);
    if (first && c.ssd) {
      box(m2X0 + 5, m2X0 + 85, y - 11, y + 11, 3, 4.4, M.ssd);
      box(m2X0 + 30, m2X0 + 78, y - 9, y + 9, 4.4, 4.6, M.ssdLabel);
    }
    const shield = first ? L.m2 : L.lower === 'shields' ? 'shield' : 'none';
    if (L.lower === 'plate' && !first) return;
    if (shield === 'shield') {
      box(m2X0 - 2, m2X1, y - 13, y + 13, 0, 8, M.hs, true);
      box(m2X0, m2X1 - 2, y - 11, y + 11, 8, 8.6, M.hs2);
      pattern(m2X0, m2X1 - 2, y - 11, y + 11, 8.6, first && L.lower !== 'plate' ? L.label : undefined);
      for (const sx2 of [m2X0 + 3, m2X1 - 5]) cyl(sx2, y, 1.6, 8.6, 9.4, M.steel, 10);
    } else if (shield === 'thick') {
      // A tall finned stack (Mini-ITX boards stack two drives under it).
      const y0 = Math.max(sy + 36, y - 22);
      sink(m2X0 - 2, Math.min(w - 40, m2X1 + 10), y0, y + 13, 18, 'fins', true);
      pattern(m2X0, Math.min(w - 42, m2X1 + 8), y0 + 2, y + 11, 18.8, L.label);
    }
  });

  // ----- chipset and lower half -----
  if (!itx) {
    const cx0 = 0.6 * w;
    const cx1 = Math.min(w - 18, 0.84 * w);
    const cy0 = Math.max(firstSlot + 34, c.ff === 'mATX' ? 0.68 * h : 0.66 * h);
    const cy1 = Math.min(h - 26, cy0 + (c.ff === 'mATX' ? 40 : 52));
    const ys = c.slots.map((s) => s.y);
    if (L.lower === 'plate') {
      // One big plate: strips between the slots on the left, solid on the right over the chipset and drives.
      const top = h - 14;
      const rows = [firstSlot, ...ys.filter((y) => y > firstSlot), top + 6];
      for (let i = 0; i < rows.length - 1; i++) {
        const a = rows[i]! + 6;
        const b = rows[i + 1]! - 6;
        if (b - a >= 4) {
          box(SLOT_X - 14, SLOT_X + 96, a, b, 0, 8, M.hs, true);
          if (b - a >= 10) pattern(SLOT_X - 12, SLOT_X + 94, a + 1, b - 1, 8);
        }
      }
      box(SLOT_X + 96, cx1, firstSlot + 8, top, 0, 9, M.hs, true);
      pattern(SLOT_X + 96, cx1, firstSlot + 8, top, 9);
      box(cx0, cx1 - 4, cy0, cy1, 9, 11, M.hs2);
      pattern(cx0, cx1 - 4, cy0, cy1, 11, L.label);
      if (L.chipLight) box(cx0 + 4, cx1 - 8, cy1 - 4, cy1 - 2, 11, 11.6, light);
      if (L.accent) box(SLOT_X + 98, SLOT_X + 100, firstSlot + 14, top - 6, 9, 9.4, M.accent!);
    } else if (L.lower === 'shields') {
      box(cx0, cx1, cy0, cy1, 0, 10, M.hs, true);
      box(cx0 + 2, cx1 - 2, cy0 + 2, cy1 - 2, 10, 10.6, M.hs2);
      pattern(cx0 + 2, cx1 - 2, cy0 + 2, cy1 - 2, 10.6, L.label);
      if (L.chipLight) box(cx0 + 3, cx1 - 3, cy1 - 1.5, cy1, 3, 9, light);
    } else {
      // A small finned chipset sink.
      sink(cx0 + 8, cx0 + 38, cy0, cy0 + 30, 9, 'fins');
    }
    // CMOS battery (CR2032), where it is not under a plate.
    if (L.lower !== 'plate') {
      const by = firstSlot + pitch * 1.5;
      if (!ys.some((y) => Math.abs(y - by) < 14)) cyl(SLOT_X + 110, by, 10, 0, 3.2, M.steel, 24);
      else cyl(cx1 + 2 - 12, cy1 + 16, 10, 0, 3.2, M.steel, 24);
    }
    // SATA ports at the right-hand edge, right-angled, stacked two high.
    const cols = Math.ceil(c.sata / 2);
    const sy0 = c.ff === 'mATX' ? 0.62 * h : 0.66 * h;
    for (let i = 0; i < cols; i++) {
      const y = sy0 + i * 10;
      if (y + 9 > h - 14) break;
      box(w - 9, w + 0.5, y, y + 8.5, 0, c.sata - i * 2 >= 2 ? 12 : 6, M.plug);
      box(w - 9.5, w - 9, y + 1, y + 7.5, 1, 11, M.slotIn);
    }
    // Headers along the bottom edge: audio, RGB, USB 2.0, fans, front panel.
    const hy0 = h - 9;
    let x = 44;
    const kinds: [number, THREE.Material][] = [
      [13, M.plug],
      [9, M.whitePlug],
      [7, M.plug],
      [13, M.plug],
      [13, M.plug],
      [10, M.whitePlug],
      [13, M.plug],
      [13, M.plug],
    ];
    for (const [len, m] of kinds) {
      if (x + len > w - 34) break;
      box(x, x + len, hy0, hy0 + 5.5, 0, 7, m);
      x += len + 6;
    }
    box(w - 30, w - 16, hy0 - 2, hy0 + 5.5, 0, 7, M.plug);
    // Audio: the codec under its shield and the gold audio capacitors, bottom left.
    const ay0 = firstSlot + 14;
    box(8, 18, ay0, ay0 + 10, 0, 1.6, M.steel);
    for (let i = 0; i < 5; i++) cyl(12 + (i % 2) * 14, ay0 + 18 + Math.floor(i / 2) * 11, 3.2, 0, 8, M.gold, 14);
    // HD audio header.
    box(8, 21, hy0, hy0 + 5.5, 0, 7, M.plug);
  } else {
    // Mini-ITX: SATA and front-panel headers along the bottom right.
    box(w - 9, w + 0.5, h - 70, h - 52, 0, 12, M.plug);
    box(w - 30, w - 16, h - 9, h - 3, 0, 7, M.plug);
  }

  // ----- merge the small pieces -----
  for (const { m, list } of merged.values()) {
    const g = mergeGeometries(list.map((q) => (q.index ? q.toNonIndexed() : q)), false);
    for (const q of list) q.dispose();
    if (!g) continue;
    const mesh = new THREE.Mesh(reg.geo(g), m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  const heightAt = (x0: number, x1: number, y0: number, y1: number) =>
    tall.reduce((z, t) => (t.x1 > x0 && t.x0 < x1 && t.y1 > y0 && t.y0 < y1 ? Math.max(z, t.z) : z), 0);
  return { group, look: L, heightAt };
}
