/**
 * Graphics cards drawn as the real thing, in their line's own look (gpuLookList.ts, gpuShrouds.ts): a shaped shroud
 * with deep round fan wells, swept fan blades, a heatsink of separate fins with heat pipes, a slotted backplate with its
 * screws, the circuit board with its gold slot contacts, the power sockets, and the lights where the card has them.
 *
 * Local frame, in mm: x along the card from the bracket (0) to the far end (len), y across it from the bottom of the
 * slot contacts (0) to the top edge (h), z through it from the backplate's outer face (0) to the fan side (th).
 * Everything stays inside that box, which is the size the fit and overlap tests use, apart from lights and trim
 * standing up to 1.5 mm proud. The makers' heights take in the slot contacts, so the shroud starts about 10 mm up.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { badgeCanvas, badgeFor, type Badge } from './gpuBadges';
import { GPU_LOOKS, type GpuLook, type GpuLookId, type PowerPlugs } from './gpuLookList';
import { cutRound, gpuBlades, plate, ribbon, solid, turned, type Pt } from './gpuShapes';
import { SHROUDS, type Kit, type Paint, type Shroud } from './gpuShrouds';

export interface GpuRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  tex<T extends THREE.Texture>(t: T): T;
  /** The card's light: an RGB (rainbow) or white glow. */
  light(): THREE.Material;
}

export interface GpuInput {
  look: GpuLookId | null;
  len: number;
  h: number;
  th: number;
  /** Catalogue colour of the shroud; white cards keep it whatever their look. */
  colour: string;
  white: boolean;
  /** Fan count and size, as the scene works them out (Founders Edition: one at each end). */
  fans: number;
  fanSize: number;
  fe: boolean;
  /** Lighting the card has (catalogue); a look's lights show only when it has some. */
  led: 'rgb' | 'white' | undefined;
  plugs: PowerPlugs;
  /** Longer than the case allows: shown in red. */
  over: boolean;
  /** The chip family, in plain lettering on the top edge. */
  family?: string;
}

export interface StyledGpu {
  group: THREE.Group;
  rotors: THREE.Object3D[];
}

const TAU = Math.PI * 2;
/** Depth of the fan layer, how far the shroud's body sits behind its raised panels, and the backplate's thickness. */
const FAN_D = 13;
const RAISE = 3;
const BACK = 2;

/** The look used for cards whose line has none: plain black shroud, no trim. */
const PLAIN: GpuLook = { ring: false, hub: '#2a2d33', lights: [], bp: '#22252d', cut: 0.25, open: true, plug: { at: 0.6 } };
const PLAIN_SHROUD: Shroud = { corners: [{ cut: 6 }, { cut: 6 }, { cut: 6 }, { cut: 6 }], face: () => {} };

/** Merged solids, one mesh per material, so a detailed card still draws quickly. */
class Pile {
  private byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Material, ...gs: THREE.BufferGeometry[]) {
    const list = this.byMat.get(m) ?? [];
    this.byMat.set(m, list);
    for (const g of gs) {
      const n = g.index ? g.toNonIndexed() : g;
      if (n !== g) g.dispose();
      // Textures (brushed metal, carbon) are laid flat over the card in mm; plain materials need no map positions.
      n.deleteAttribute('uv');
      if ((m as THREE.MeshStandardMaterial).map) {
        const p = n.getAttribute('position');
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          uv[i * 2] = p.getX(i);
          uv[i * 2 + 1] = p.getY(i) + p.getZ(i);
        }
        n.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      }
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
      n.clearGroups();
      list.push(n);
    }
  }
  into(group: THREE.Object3D, reg: Pick<GpuRegistry, 'geo'>, shadow = true) {
    for (const [m, list] of this.byMat) {
      if (!list.length) continue;
      const mesh = new THREE.Mesh(reg.geo(mergeGeometries(list)!), m);
      for (const g of list) g.dispose();
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
}

type Box = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];
const UNIT = new THREE.BoxGeometry().toNonIndexed();
/** Many plain boxes as one piece (fins, contacts), written straight into one buffer since a card has hundreds. */
function cubes(list: Box[]): THREE.BufferGeometry {
  const up = UNIT.getAttribute('position').array;
  const un = UNIT.getAttribute('normal').array;
  const pos = new Float32Array(list.length * up.length);
  const nor = new Float32Array(list.length * un.length);
  list.forEach((b, k) => {
    const o = k * up.length;
    nor.set(un, o);
    for (let i = 0; i < up.length; i++) {
      const a = (i % 3) * 2;
      pos[o + i] = up[i]! > 0 ? b[a + 1]! : b[a]!;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}
const cube = (...b: Box) => cubes([b]);
const rod = (r: number, l: number, seg = 14) => new THREE.CylinderGeometry(r, r, l, seg);
/** A solid drawn in (x, z) standing from height y0 to y1. */
const upright = (p: Pt[], y0: number, y1: number, slots?: Pt[][], bevel = 0.4) => solid({ outer: p, holes: [] }, 0, y1 - y0, { slots, bevel }).rotateX(Math.PI / 2).translate(0, y1, 0);
const quad = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const GRAINS = new Map<string, Uint8Array<ArrayBuffer>>();
/** Fine brushed streaks, carbon weave or a perforated sheet as a small repeating picture. */
function grain(kind: 'brushed' | 'carbon' | 'mesh', reg: GpuRegistry): THREE.Texture {
  const small = kind !== 'brushed';
  const W = small ? 16 : 64;
  const H = small ? 16 : 128;
  let d = GRAINS.get(kind);
  if (!d) {
    d = new Uint8Array(W * H * 4);
    GRAINS.set(kind, d);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < H; y++) {
      const base = 228 + rnd() * 22;
      for (let x = 0; x < W; x++) {
        const v = kind === 'mesh' ? (Math.min(Math.hypot(x - 3.5, y - 3.5), Math.hypot(x - 11.5, y - 11.5)) < 2.8 ? 120 : 255) : kind === 'carbon' ? (((x >> 2) + (y >> 2)) % 4 < 2 ? 255 : 120) : base + rnd() * 5 - 2;
        d.set([v, v, v, 255], (y * W + x) * 4);
      }
    }
  }
  const t = reg.tex(new THREE.DataTexture(d, W, H));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (kind === 'brushed') t.repeat.set(1 / 90, 1 / 26);
  else t.repeat.setScalar(kind === 'mesh' ? 1 / 2.2 : 1 / 7);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Lettering on a see-through sheet facing +z, w mm wide. Null where there is no canvas (tests). */
function lettering(text: string, w: number, h: number, colour: string, reg: GpuRegistry): THREE.Mesh | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.height = 96;
  cv.width = Math.round((96 * w) / h);
  const g = cv.getContext?.('2d');
  if (!g?.fillText) return null;
  g.fillStyle = colour;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 84;
  do g.font = `700 ${size}px "Arial Narrow", "Roboto Condensed", Arial, sans-serif`;
  while (g.measureText(text).width > cv.width * 0.96 && (size -= 4) > 16);
  g.fillText(text, cv.width / 2, cv.height / 2 + 4);
  const t = reg.tex(new THREE.CanvasTexture(cv));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(w, h)), reg.mat({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
}

export function fanCentres(len: number, n: number, fs: number, fe: boolean): number[] {
  return Array.from({ length: n }, (_, i) => (fe ? (i === 0 ? fs / 2 + 14 : len - fs / 2 - 14) : 4 + (len - 8) * ((i + 0.5) / n)));
}

export function styledGpu(c: GpuInput, reg: GpuRegistry): StyledGpu {
  const L = c.look ? GPU_LOOKS[c.look] : PLAIN;
  const S = c.look ? SHROUDS[c.look] : PLAIN_SHROUD;
  const { len, h, th } = c;
  const group = new THREE.Group();
  const rotors: THREE.Object3D[] = [];
  const pile = new Pile();
  /** Thin pieces lying on the front; their own shadows would only show as speckle. */
  const trim = new Pile();

  // ----- materials -----
  const grains = new Map<string, THREE.Texture>();
  const paints = new Map<string, THREE.MeshStandardMaterial>();
  /** On white cards the greys turn light (a little under full white, so edges and facets still show); real colours (red, gold) stay. */
  const tone = (col: string) => {
    if (!c.white) return col;
    const k = new THREE.Color(col);
    const { s, l } = k.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
    return s > 0.3 ? col : `#${k.setHSL(0.6, 0.04, l > 0.8 ? 0.8 : l > 0.6 ? 0.5 : 0.78 - l, THREE.SRGBColorSpace).getHexString()}`;
  };
  const paint = (p: Paint): THREE.MeshStandardMaterial => {
    const fin = p.fin ?? 'plastic';
    const key = `${p.col}|${fin}`;
    let m = paints.get(key);
    if (!m) {
      const kind = fin === 'carbon' || fin === 'mesh' ? fin : fin === 'brushed' || fin === 'coated' ? 'brushed' : null;
      const tex = kind && (grains.get(kind) ?? grain(kind, reg));
      if (kind && tex) grains.set(kind, tex);
      m = reg.mat({
        color: p.col,
        metalness: { plastic: 0.15, gloss: 0.3, metal: 0.65, brushed: 0.7, coated: 0.25, carbon: 0.4, mesh: 0.5 }[fin],
        roughness: { plastic: 0.55, gloss: 0.22, metal: 0.38, brushed: 0.36, coated: 0.5, carbon: 0.35, mesh: 0.45 }[fin],
        ...(tex ? { map: tex } : {}),
        ...(c.over ? { emissive: '#ff0000', emissiveIntensity: 0.35 } : {}),
      });
      paints.set(key, m);
    }
    return m;
  };
  const bodyP: Paint = c.white ? { col: '#cfd1d6' } : (S.body ?? { col: c.colour });
  const body = paint(bodyP);
  const skin = reg.mat({ color: bodyP.col, metalness: 0.1, roughness: 0.72, side: THREE.DoubleSide, ...(c.over ? { emissive: '#ff0000', emissiveIntensity: 0.35 } : {}) });
  const dark = reg.mat({ color: '#0c0d10', roughness: 0.75 });
  const steel = reg.mat({ color: '#a9adb4', metalness: 0.9, roughness: 0.3 });
  const light = c.led ? reg.light() : null;
  const lens = light ?? paint({ col: tone('#5b5f67'), fin: 'gloss' });

  // ----- layout -----
  const yb = c.h >= 90 ? 10 : 8;
  const yt = h;
  const fy = (yb + yt) / 2;
  // Leave room for the ring round each opening, between fans and along the edges.
  const fs = Math.min(c.fanSize, yt - yb - 7, (len - 8) / c.fans - 8);
  const r = fs / 2;
  const xs = fanCentres(len, c.fans, fs, c.fe);
  const gaps = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]!) / 2);
  const zBody = th - RAISE;
  const sinkTop = th - FAN_D - 3;
  const wells = xs.map((x) => ({ x, y: fy, r: r + 0.9 }));
  const outline = S.outline ? S.outline(len, yb, yt) : plate(0, len, yb, yt, S.corners ?? [0, 0, 0, 0]);
  const plugX = L.plug.at * len;
  const plugW = c.plugs === '16pin' ? 22 : 24 * Number(c.plugs[0]) - 1;

  // ----- shroud body: rounded slab with the fan wells through it -----
  if (c.fe) founders();
  else {
    for (const reg0 of cutRound(outline, wells)) pile.add(body, solid(reg0, sinkTop + 1.5, zBody, { bevel: 1.6, round: true }));
    const lipOf = (i: number) => paint({ ...(S.lastLip && i === xs.length - 1 ? S.lastLip : (S.lip ?? bodyP)), ...(c.white && S.lip ? { col: tone(S.lip.col) } : {}) });
    xs.forEach((x, i) => {
      const thick = S.lastLip && i === xs.length - 1 ? 1.5 : 0;
      // Lip rolling over into a deep well.
      const lip = turned([[r - 0.9, sinkTop + 1.5], [r - 0.9, th - 5], [r - 0.5, th - 2.6], [r + 0.3 - thick * 0.4, th - 1], [r + 1.3 - thick * 0.2, th - 0.4], [r + 2.4, th - 0.7], [r + 2.8, th - 1.8], [r + 2.8, zBody - 0.4]], 72);
      pile.add(lipOf(i), lip.translate(x, fy, 0));
    });
  }

  // ----- sides: closed at the ends, wrapping round the fins at a few points along the long edges -----
  {
    const wraps: [number, number][] = L.open ? [0, ...gaps, len].map((x) => [x - 13, x + 13]) : [[-9, len + 9]];
    /** How far down the side reaches at x: 1 to the backplate, 0 just past the fans. */
    const reach = (x: number, top: boolean) => {
      let k = Math.max(0, ...wraps.map(([a, b]) => Math.min(1, Math.max(0, Math.min(x - a, b - x) / 7))));
      if (top && !L.plug.hidden) k = Math.min(k, Math.max(0, Math.min(1, (Math.abs(x - plugX) - plugW / 2 - 2.5) / 3)));
      return k;
    };
    const zLow = BACK + 0.6;
    const zHigh = sinkTop + 3;
    const low = (x: number, y: number) => {
      const end = x < 1.5 || x > len - 1.5;
      if (end) return zLow;
      return zHigh - (zHigh - zLow) * reach(x, y > fy);
    };
    const pos: number[] = [];
    outline.forEach(([x0, y0], i) => {
      const [x1, y1] = outline[(i + 1) % outline.length]!;
      if (x0 < 0.5 && x1 < 0.5) return; // the bracket end
      const l = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.ceil(l / 2.5));
      const ax = ((y1 - y0) / l) * 0.35;
      const ay = (-(x1 - x0) / l) * 0.35;
      const at = (k: number): Pt => [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n];
      for (let k = 0; k < n; k++) {
        const [px, py] = at(k);
        const [qx, qy] = at(k + 1);
        const zp = low(px, py);
        const zq = low(qx, qy);
        const [pX, pY, qX, qY] = [px - ax, py - ay, qx - ax, qy - ay];
        pos.push(pX, pY, zp, qX, qY, zq, qX, qY, zHigh, pX, pY, zp, qX, qY, zHigh, pX, pY, zHigh);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    pile.add(c.fe ? body : skin, g);
    // Vent slots in the far end.
    if (h > 90 && !c.fe) for (let i = 0; i < 6; i++) pile.add(dark, cube(len - 0.3, len + 0.15, fy - 32 + i * 11, fy - 24.5 + i * 11, BACK + 4, Math.max(BACK + 7, sinkTop - 2)));
  }

  // ----- the line's own front -----
  if (!c.fe) {
    const over = (p: Pt[], m: THREE.Material, z0: number, z1: number, bevel: number, slope?: (x: number, y: number) => number) => {
      for (const q of cutRound(p, wells.map((w) => ({ ...w, r: r + 2.9 })))) trim.add(m, solid(q, z0, z1, { bevel, slope }));
    };
    const kit: Kit = {
      len,
      yb,
      yt,
      fy,
      xs,
      r,
      gaps,
      panel: (p, col, o = {}) => over(p, paint({ ...col, col: tone(col.col) }), zBody - 1.6, th - (o.down ?? 0) - 0.1, o.bevel ?? 0.8, o.slope),
      line: (p, w, col) => over(ribbon(p, w), paint({ ...col, col: tone(col.col) }), th - 1.2, th + 0.35, 0.2),
      lamp: (p) => over(p, lens, th - 1.4, th + 0.6, 0.4),
      screw: (x, y) => trim.add(steel, ...screw(2.3).map((g) => g.rotateX(Math.PI / 2).translate(x, y, th + 0.1))),
      edge: (x0, x1, a, b, col, slant = 0) => {
        const z0 = BACK + 2;
        const z1 = zBody - 1.5;
        const [p, q] = [z0 + (z1 - z0) * a, z0 + (z1 - z0) * b];
        // Slanted ends narrow the shape towards the middle of the card (a flare).
        const mid = (p + q) / 2;
        const t = ((q - p) / 2) * (1 - Math.abs(slant));
        const shape: Pt[] = slant < 0 ? [[x0, p], [x1, mid - t], [x1, mid + t], [x0, q]] : slant > 0 ? [[x0, mid - t], [x1, p], [x1, q], [x0, mid + t]] : quad(x0, x1, p, q);
        pile.add(col === 'lamp' ? lens : paint(col), upright(shape, h - 0.6, h + 0.8));
      },
    };
    S.face(kit);
  }

  // ----- heatsink: separate thin fins in two stacks, heat pipes crossing the gap between them -----
  const cutX = L.cut > 0 && !c.fe ? len * (1 - L.cut) : len;
  {
    // The offset keeps fins seen exactly edge-on from bleeding through the plates in front of them.
    const finM = reg.mat({ color: c.fe ? '#2b2d32' : '#9aa0a8', metalness: 0.8, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: 2 });
    const top = c.fe ? th - 7 : sinkTop;
    const mid = c.fe ? len / 2 : (gaps[0] ?? len * 0.7);
    const half = c.fe ? len * 0.05 : 7;
    const fins: Box[] = [];
    /** The shroud's bottom and top at x, so the fins follow cut and rounded corners. */
    const span = (x: number): Pt => {
      let lo = yt;
      let hi = yb;
      outline.forEach(([x0, y0], i) => {
        const [x1, y1] = outline[(i + 1) % outline.length]!;
        if (Math.min(x0, x1) > x || Math.max(x0, x1) < x || x0 === x1) return;
        const y = y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
      });
      return [lo, hi];
    };
    const pitch = c.fe ? 2.1 : 2.4;
    for (let x = 5; x < len - 5; x += pitch) {
      if (Math.abs(x - mid) < half) continue;
      const z0 = x > cutX ? (L.backFan ? BACK + 17 : BACK + 0.4) : BACK + 4.4;
      if (c.fe) {
        // The Founders fins stop at the fans, which sit down among them.
        const near = xs.find((f) => Math.abs(x - f) < r + 0.5);
        const d = near === undefined ? 0 : Math.sqrt(Math.max(0, (r + 0.5) ** 2 - (x - near) ** 2));
        fins.push([x - 0.25, x + 0.25, yb + 4, yt - 4, BACK, sinkTop]);
        if (fy - d > yb + 6) fins.push([x - 0.25, x + 0.25, yb + 4, fy - d, sinkTop, top], [x - 0.25, x + 0.25, fy + d, yt - 4, sinkTop, top]);
      } else fins.push([x - 0.25, x + 0.25, span(x)[0] + 2.5, span(x)[1] - 2.5, z0, sinkTop]);
    }
    pile.add(finM, cubes(fins));
    if (!c.fe) {
      const pipeM = reg.mat({ color: '#b98a6b', metalness: 0.95, roughness: 0.25 });
      const n = h > 90 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const y = yb + 9 + ((yt - yb - 18) * i) / (n - 1);
        pile.add(pipeM, rod(3, half * 2 + 6).rotateZ(Math.PI / 2).translate(mid, y, Math.max(BACK + 8, sinkTop - 6)));
      }
      // A nickel base plate under the stacks, over the chip.
      pile.add(steel, cube(Math.max(20, mid - 60), Math.min(cutX - 4, mid + 40), yb + 14, yt - 14, BACK + 4.4, BACK + 6.4));
    }
  }

  // ----- circuit board, its slot contacts and the retention hook -----
  {
    const pcb = reg.mat({ color: '#101a15', metalness: 0.2, roughness: 0.55 });
    const gold = reg.mat({ color: '#d9ad4d', metalness: 0.9, roughness: 0.28 });
    const z0 = BACK + 1.6;
    const z1 = z0 + 1.6;
    const end = Math.min(cutX - 3, len - 8);
    const b: Pt[] = [[2, 6.5], [40, 6.5], [40, 9], [45, 9], [45, 1], [46, 0], [56, 0], [57, 1], [57, 8], [59, 8], [59, 1], [60, 0], [129, 0], [130, 1], [130, 9], [133, 9], [133, 4], [142, 4], [142, 8], [138, 8], [138, yb + 2], [end, yb + 2], [end, yt - 1.8], [2, yt - 1.8]];
    pile.add(pcb, solid({ outer: b, holes: [] }, z0, z1, { bevel: 0.1 }));
    const pads: Box[] = [];
    for (let x = 46.2; x < 129; x += 1) if (x < 56 || x > 60) pads.push([x, x + 0.7, 0.6, 7, z0 - 0.08, z1 + 0.08]);
    pile.add(gold, cubes(pads));
    // Small parts along the board edge.
    for (let i = 0; i < 9; i++) pile.add(dark, cube(8 + i * 3.4, 10 + i * 3.4, 7.4, 9.2, z1, z1 + 1));
  }

  // ----- backplate: slotted over the blow-through end, printed lines, screws round the chip -----
  {
    const col: Paint = { col: c.white ? '#cfd1d6' : `#${new THREE.Color(L.bp).lerp(new THREE.Color('#4a4d55'), 0.35).getHexString()}`, fin: 'coated' };
    const slots: Pt[][] = [];
    const m = 9;
    if (cutX < len - 24) {
      const w = 5.2;
      const step = 8.6;
      const mid2 = (yb + yt) / 2;
      const lean = 7;
      for (let x = cutX + 3; x + w < len - m; x += step)
        for (const [y0, y1] of [[yb + m, mid2 - 2.5], [mid2 + 2.5, yt - m]] as const) {
          if (L.backFan) continue;
          if (x + w + lean < len - m) slots.push([[x, y0], [x + w, y0], [x + w + lean, y1], [x + lean, y1]]);
        }
    }
    const holes = L.backFan ? [{ x: (cutX + len - 4) / 2, y: fy, r: Math.min(fs, len - 10 - cutX, yt - yb - 10) / 2 + 1 }] : [];
    const back = c.fe ? xs.map((_, i) => feOpening(i === 1, 7)) : slots;
    pile.add(paint(col), solid({ outer: outline, holes }, 0, BACK, { bevel: 0.5, slots: back }));
    const heads: Pt[] = [[8, yb + 7], [8, yt - 7], [len * 0.5, yb + 5], [len * 0.5, yt - 5]];
    const chip = Math.min(len * 0.38, cutX - 45);
    if (!c.fe) for (const sx of [-1, 1]) for (const sy of [-1, 1]) heads.push([chip + sx * 27, fy + sy * Math.min(26, h * 0.21)]);
    if (cutX < len) heads.push([cutX - 5, yb + 7], [cutX - 5, yt - 7]);
    if (!c.fe) for (const [x, y] of heads) pile.add(steel, ...screw(2.1).map((g) => g.rotateX(-Math.PI / 2).translate(x, y, 0.1)));
    // A shallow pressed frame round the chip, and the line's printed stripes.
    if (!c.fe && h > 90) {
      const q = Math.min(33, h * 0.27);
      const frame = (d: number): Pt[] => plate(chip - q - d, chip + q + d, fy - q - d, fy + q + d, [{ cut: 8 }, { cut: 8 }, { cut: 8 }, { cut: 8 }]);
      pile.add(paint({ col: tone(c.white ? '#8b9098' : '#4b4f57') }), solid({ outer: frame(0.6), holes: [] }, -0.25, 0.3, { bevel: 0.05, slots: [frame(-0.6)] }));
    }
    if (L.bpLines) {
      const lm = paint({ col: L.bpLines });
      for (const y of [0.13, 0.87]) for (const d of [0, 3]) pile.add(lm, solid({ outer: ribbon([[14 + d, yb + (yt - yb) * y + d], [cutX - 22 - d, yb + (yt - yb) * y + d], [cutX - 10 - d, yb + (yt - yb) * y + (y < 0.5 ? -6 : 6) + d]], 1), holes: [] }, -0.3, 0.2, { bevel: 0.05 }));
    }
  }

  // ----- power sockets on the top edge, on the board just above the backplate -----
  if (!L.plug.hidden) {
    const n = c.plugs === '16pin' ? 1 : Number(c.plugs[0]);
    const z0 = BACK + 3.4;
    const pins = reg.mat({ color: '#c9a357', metalness: 0.9, roughness: 0.35 });
    const plastic = reg.mat({ color: c.white ? '#e4e6ea' : '#191a1e', roughness: 0.5 });
    // Where the power cables plug in, in the card's own frame (cables.ts).
    group.userData.plug = { at: new THREE.Vector3(plugX, h - 0.4, z0 + 5), kind: c.plugs };
    for (let i = 0; i < n; i++) {
      const x = plugX - ((n - 1) * 24) / 2 + i * 24;
      const small = c.plugs === '16pin';
      const [w, d, cols, pitch, hole] = small ? [21, 9.4, 6, 3, 2.1] : [20.4, 10.4, 4, 4.2, 3.3];
      const slots: Pt[][] = [];
      for (let a = 0; a < cols; a++)
        for (const b of [0, 1]) {
          const px = x + (a - (cols - 1) / 2) * pitch;
          const pz = z0 + (small ? 4.9 : 2.9) + b * (small ? 2.9 : 4.4);
          slots.push(quad(px - hole / 2, px + hole / 2, pz - hole / 2, pz + hole / 2));
          pile.add(pins, cube(px - 0.45, px + 0.45, h - 10, h - 3, pz - 0.45, pz + 0.45));
        }
      if (small) for (let a = 0; a < 4; a++) slots.push(quad(x + (a - 1.5) * 1.9 - 0.6, x + (a - 1.5) * 1.9 + 0.6, z0 + 1, z0 + 2.2));
      pile.add(plastic, upright(quad(x - w / 2, x + w / 2, z0, z0 + d), h - 12, h - 0.4, slots, 0.35));
      pile.add(dark, cube(x - w / 2 + 0.6, x + w / 2 - 0.6, h - 13, h - 11, z0 + 0.5, z0 + d - 0.5));
      // The clip's catch.
      pile.add(plastic, cube(x - 2.6, x + 2.6, h - 7, h - 1, z0 + d - 0.1, z0 + d + 1.2));
    }
  }

  // ----- fans -----
  const lamps = L.lights.filter((l) => l.k === 'hubs');
  const disc = reg.mat({ color: c.white && !L.hubRing ? '#cfd2d8' : L.hub, metalness: 0.75, roughness: 0.3 });
  const hubRing = L.hubRing ? reg.mat({ color: L.hubRing, roughness: 0.4 }) : null;
  const bladeP = { color: c.white ? '#c9ccd1' : '#24262b', roughness: 0.38, metalness: 0.1, side: THREE.DoubleSide };
  const bladeM = reg.mat(bladeP);
  const clearM = light && lamps.length ? reg.mat({ color: c.white ? '#aeb9c0' : '#5d6470', emissive: '#29b8c8', emissiveIntensity: 0.35, roughness: 0.3, transparent: true, opacity: 0.8, side: THREE.DoubleSide }) : null;
  const bladeSets = new Map<number, THREE.BufferGeometry>();
  const makeRotor = (rad: number, lit: boolean, badge: Badge | null) => {
    const hr = rad * 0.3;
    const rotor = new THREE.Group();
    const p = new Pile();
    const bm = lit && clearM ? clearM : bladeM;
    // The fans of a card share one set of blades.
    let bg = bladeSets.get(rad);
    if (!bg) {
      const parts = gpuBlades(hr - 0.6, rad - (L.ring ? 0.6 : 0), FAN_D - 3.5, L.blades ?? 9);
      if (L.ring) {
        const tip = turned([[rad - 0.9, -2.6], [rad - 0.1, -2.8], [rad - 0.1, 2.2], [rad - 0.9, 2]], 72);
        tip.deleteAttribute('uv');
        parts.push(tip.toNonIndexed());
      }
      bg = reg.geo(mergeGeometries(parts)!);
      bladeSets.set(rad, bg);
    }
    const bladesMesh = new THREE.Mesh(bg, bm);
    bladesMesh.castShadow = bladesMesh.receiveShadow = true;
    rotor.add(bladesMesh);
    // Hub: a cup with a rounded shoulder and a stepped cap, facing the inlet (-z).
    const f = -FAN_D / 2 + 0.6;
    p.add(bladeM, turned([[hr, 4], [hr, f + 2.2], [hr - 0.5, f + 0.9], [hr - 1.6, f + 0.25], [hr * 0.86, f + 0.2], [hr * 0.83, f + 0.9], [0, f + 0.9]], 48));
    p.add(badge?.disc ? reg.mat({ color: badge.disc, metalness: 0.6, roughness: 0.35 }) : lit && light ? light : disc, turned([[0.01, f], [hr * 0.74, f], [hr * 0.79, f + 0.3], [hr * 0.8, f + 0.9]], 48));
    p.add(hubRing ?? steel, turned([[hr * 0.8, f + 0.3], [hr * 0.81, f - 0.05], [hr * 0.84, f - 0.05], [hr * 0.85, f + 0.3]], 48));
    p.into(rotor, reg);
    const cv = badge && badgeCanvas(badge, c.white && !badge.disc && !L.hubRing ? '#24262b' : badge.ink);
    if (cv) {
      const t = reg.tex(new THREE.CanvasTexture(cv));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const plane = new THREE.Mesh(
        reg.geo(new THREE.PlaneGeometry(hr * 1.46, hr * 1.46)),
        reg.mat({ map: t, transparent: true, metalness: 0.2, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }),
      );
      plane.rotation.x = Math.PI;
      plane.position.z = f - 0.08;
      rotor.add(plane);
    }
    rotor.userData.dir = 1;
    rotors.push(rotor);
    return rotor;
  };
  const stator = (x: number, z: number, rad: number, out: 1 | -1) => {
    // Motor mount and three slim curved arms behind the blades.
    const hr = rad * 0.3;
    const zs = z - out * (FAN_D / 2 - 1.2);
    pile.add(dark, rod(hr, 2.4, 32).rotateX(Math.PI / 2).translate(x, fy, zs));
    for (let i = 0; i < 3; i++) pile.add(dark, cube(hr - 1, rad, -1.6, 1.6, -0.9, 0.9).rotateZ((i / 3) * TAU + 0.5).translate(x, fy, zs));
  };
  xs.forEach((x, i) => {
    const lit = !!clearM && lamps.some((l) => l.only === undefined || l.only === i);
    // Built with its inlet at -z, then turned so the inlet faces out of the card.
    const g = new THREE.Group();
    g.add(makeRotor(r - 1.6, lit, badgeFor(c.look, i)));
    g.rotation.x = Math.PI;
    g.position.set(x, fy, th - FAN_D / 2 - 1.6);
    group.add(g);
    stator(x, th - FAN_D / 2 - 1.6, r - 1.6, 1);
  });
  if (L.backFan) {
    const br = Math.min(fs, len - 10 - cutX, yt - yb - 10) / 2;
    const bx = (cutX + len - 4) / 2;
    const g = new THREE.Group();
    g.add(makeRotor(br, false, badgeFor(c.look, 0)));
    g.position.set(bx, fy, FAN_D / 2 + 0.6);
    group.add(g);
    stator(bx, FAN_D / 2 + 0.6, br, -1);
    pile.add(steel, turned([[br + 0.4, 6], [br + 0.4, 0], [br + 1.4, -0.3], [br + 2.4, 0], [br + 2.4, 1]], 72).translate(bx, fy, 0));
  }

  // ----- lights and lettering on the top edge -----
  {
    const z0 = sinkTop + 4;
    const z1 = zBody - 2.5;
    const bar = (x0: number, x1: number, m: THREE.Material, a = z0 + 1.5, b = z1 - 1) => pile.add(m, upright([[x0 + 2, a], [x1 - 2, a], [x1, b], [x0, b]], h - 0.6, h + 0.7));
    let taken: Pt | null = null;
    for (const l of L.lights) {
      if (l.k === 'edge') bar(l.x0 * len, l.x1 * len, lens, (z0 + z1) / 2 - 1.6, (z0 + z1) / 2 + 1.6);
      else if (l.k === 'logo') bar(l.x0 * len, l.x1 * len, lens);
      else if (l.k === 'screen') pile.add(reg.mat({ color: '#0b1020', emissive: '#3a7bd5', emissiveIntensity: 0.9 }), upright(quad(l.x0 * len, l.x1 * len, BACK + 3, zBody - 3), h - 0.5, h + 0.8));
      else if (l.k === 'rings' && light) for (const x of xs) pile.add(light, turned([[r + 1.1, th - 0.8], [r + 1.1, th + 0.3], [r + 2.7, th + 0.3], [r + 2.7, th - 0.8]], 72).translate(x, fy, 0));
      if ('x0' in l) taken = [Math.min(taken?.[0] ?? 1, l.x0), Math.max(taken?.[1] ?? 0, l.x1)];
    }
    const w = Math.min(88, len * 0.3);
    // Words sit in the clear run of the edge, away from the lights.
    const x = !taken ? len * 0.8 : taken[0] > 0.35 ? len * 0.03 + w / 2 : 1 - taken[1] > w / len ? len - w / 2 - 8 : null;
    const t = c.family && x !== null && c.look !== 'xfx-mercury' ? lettering(c.family, w, Math.min(8, z1 - z0), S.ink ?? (c.white ? '#4a4e56' : '#dfe2e6'), reg) : null;
    if (t) {
      t.rotation.x = -Math.PI / 2;
      t.position.set(x!, h + (S.raised ? 0.86 : 0.06), (z0 + z1) / 2);
      group.add(t);
    }
  }

  pile.into(group, reg);
  trim.into(group, reg, false);
  return { group, rotors };

  /** One of the two big openings of a Founders Edition, its inner corners cut away towards the middle. */
  function feOpening(right: boolean, m: number): Pt[] {
    const inner = len * 0.44;
    const p: Pt[] = [...plate(m, 60, yb + m, yt - m, [{ round: 7 }, 0, 0, { round: 7 }]).filter(([x]) => x < 40), [inner - 24, yt - m], [inner, fy + 20], [inner, fy - 20], [inner - 24, yb + m]];
    // The rounded ends come out as bottom-left then top-left; put the run in order round the opening.
    const left = p.filter(([x]) => x < 40);
    const lowEnd = left.filter(([, y]) => y < fy).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const highEnd = left.filter(([, y]) => y >= fy).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    const q: Pt[] = [...lowEnd, [inner - 24, yb + m], [inner, fy - 20], [inner, fy + 20], [inner - 24, yt - m], ...highEnd];
    return right ? q.map(([x, y]): Pt => [len - x, y]).reverse() : q;
  }

  /** Founders Edition: a metal frame round two bays of black fins, crossing in the middle, the fans down in the fins. */
  function founders() {
    const frame = paint(bodyP);
    pile.add(frame, solid({ outer: outline, holes: [] }, sinkTop, th - 1, { bevel: 2, round: true, slots: [feOpening(false, 6), feOpening(true, 6)] }));
    // Raised centre: a darker plate between the bays with light V lines along the slanted edges.
    const m = len / 2;
    const inner = len * 0.44;
    pile.add(paint({ col: '#2e3036', fin: 'metal' }), solid({ outer: [[inner - 16, yt - 7], [inner + 5, fy + 19], [inner + 5, fy - 19], [inner - 16, yb + 7], [len - inner + 16, yb + 7], [len - inner - 5, fy - 19], [len - inner - 5, fy + 19], [len - inner + 16, yt - 7]], holes: [] }, th - 3, th - 0.4, { bevel: 0.6 }));
    for (const s of [-1, 1])
      for (const t of [-1, 1]) pile.add(lens, solid({ outer: ribbon([[m + s * (m - inner + 13), fy + t * (yt - fy - 11)], [m + s * (m - inner - 3), fy + t * 23]], 1.3), holes: [] }, th - 1, th + 0.1, { bevel: 0.1 }));
    for (const x of xs) pile.add(paint({ col: '#191a1d', fin: 'gloss' }), turned([[r - 0.6, sinkTop], [r - 0.6, th - 5], [r, th - 4], [r + 1.4, th - 4], [r + 1.8, th - 5.5]], 72).translate(x, fy, 0));
  }
}

/** A countersunk screw head standing on y = 0: a shallow domed disc with a cross cut into it. */
function screw(r: number): THREE.BufferGeometry[] {
  return [new THREE.CylinderGeometry(r * 0.82, r, 0.5, 20), new THREE.TorusGeometry(r * 0.42, r * 0.16, 6, 6).rotateX(Math.PI / 2).translate(0, 0.25, 0)];
}

/**
 * The slot bracket at the rear, in the card's frame but starting at x = 0: a steel plate with vent slots, the display
 * outputs beside the board and the forked foot. `z0` to `z1` is the width of the case slots it covers.
 */
export function gpuBracket(o: { z0: number; z1: number; y0: number; y1: number; black: boolean }, reg: GpuRegistry): THREE.Group {
  const g = new THREE.Group();
  const pile = new Pile();
  const steel = reg.mat({ color: o.black ? '#34363b' : '#b4b8bf', metalness: 0.85, roughness: 0.34 });
  const dark = reg.mat({ color: '#08090b', roughness: 0.7 });
  const port = reg.mat({ color: '#8f949c', metalness: 0.9, roughness: 0.35 });
  const { z0, z1, y0, y1 } = o;
  const T = 1.4;
  // Drawn in (y, z) and stood on its side.
  const flat = (p: Pt[], x0: number, x1: number, slots: Pt[][] = [], bevel = 0.2) =>
    solid({ outer: p, holes: [] }, 0, x1 - x0, { slots, bevel }).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))).translate(x0, 0, 0);
  const outs: { y: number; w: number }[] = [];
  const room = y1 - y0 - 16;
  const n = room > 84 ? 4 : room > 60 ? 3 : 2;
  // Three DisplayPorts and an HDMI, the usual set.
  for (let i = 0; i < n; i++) outs.push({ y: y0 + 8 + (room * (i + 0.5)) / n, w: i === 0 ? 15 : 16.2 });
  const zp = z0 + 9;
  const slots: Pt[][] = outs.map((p) => quad(p.y - p.w / 2 - 0.6, p.y + p.w / 2 + 0.6, zp - 3.4, zp + 3.4));
  const v0 = zp + 8;
  if (z1 - v0 > 8) for (let y = y0 + 9; y + 4 < y1 - 6; y += 7.2) slots.push([[y, v0], [y + 4, v0], [y + 4, z1 - 4], [y, z1 - 4]]);
  const foot: Pt[] = [];
  for (let z = z1; z - 14 > z0 - 2; z -= 20.32) foot.push([y0 + 3, z], [y0 - 5, z - 2], [y0 - 5, z - 7], [y0 + 1, z - 8.5], [y0 - 5, z - 10], [y0 - 5, z - 15], [y0 + 3, z - 17]);
  pile.add(steel, flat([[y1, z0], [y1, z1], ...foot.filter(([, z]) => z >= z0), [y0 + 3, z0]], 0, T, slots));
  // The lip that takes the case screw.
  pile.add(steel, cube(-0.2, 3, y1 - 1.6, y1, z0, z1));
  for (const [i, p] of outs.entries()) {
    const shell = (d: number): Pt[] => (i === 0 ? [[p.y - p.w / 2 + d, zp + 2.8 - d], [p.y - p.w / 2 + d, zp - 0.8], [p.y - p.w / 2 + 2 + d, zp - 2.8 + d], [p.y + p.w / 2 - 2 - d, zp - 2.8 + d], [p.y + p.w / 2 - d, zp - 0.8], [p.y + p.w / 2 - d, zp + 2.8 - d]] : [[p.y - p.w / 2 + d, zp + 2.8 - d], [p.y - p.w / 2 + d, zp - 2.8 + d], [p.y + p.w / 2 - 2.4 - d, zp - 2.8 + d], [p.y + p.w / 2 - d, zp - 0.6], [p.y + p.w / 2 - d, zp + 2.8 - d]]);
    pile.add(port, flat(shell(0), -0.3, 3, [shell(0.6)], 0.08));
    pile.add(dark, flat(shell(0.5), 1.6, 2.8, [], 0.05), cube(0.2, 2, p.y - p.w / 2 + 2.6, p.y + p.w / 2 - 2.6, zp - 0.5, zp + 0.6));
  }
  pile.into(g, reg);
  return g;
}
