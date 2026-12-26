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

import { BACKS, EDGES, type Back, type BackPen, type TextOpts } from './gpuBacks';
import { badgeCanvas, badgeFor, type Badge, type Draw } from './gpuBadges';
import { fanFor } from './gpuFans';
import { GPU_LOOKS, type GpuLook, type GpuLookId, type PowerPlugs } from './gpuLookList';
import { cutRound, gpuBlades, inside, plate, ribbon, solid, turned, type Pt } from './gpuShapes';
import { ENDS } from './gpuEnds';
import { coverAt, GPU_TOPS } from './gpuTops';
import { SHROUDS, type Kit, type Paint, type Shroud } from './gpuShrouds';

export interface GpuRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  tex<T extends THREE.Texture>(t: T): T;
  /** The card's light: an RGB (rainbow) or white glow. A rainbow is an emissive map, spread along the card. */
  light(): THREE.MeshStandardMaterial;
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
  /** The chip family and number, as printed on the card: 'GEFORCE RTX' and '5070 Ti'. */
  family?: string;
  chip?: string;
}

export interface StyledGpu {
  group: THREE.Group;
  rotors: THREE.Object3D[];
}

const TAU = Math.PI * 2;
/** Depth of the fan layer, how far the shroud's body sits behind its raised panels, and the backplate's thickness. */
const FAN_D = 13;
const HUE_MM = 280;
const RAISE = 3;
const BACK = 2;

/** The look used for cards whose line has none: plain black shroud, no trim. */
const PLAIN: GpuLook = { ring: false, hub: '#2a2d33', lights: [], open: true, plug: { at: 0.6 } };
const PLAIN_BACK: Back = { col: '#2f3239', box: [0, 0, 100, 100], draw: (b) => b.window([74, 12], [95, 12], [95, 88], [74, 88]) };
const PLAIN_SHROUD: Shroud = { corners: [{ cut: 6 }, { cut: 6 }, { cut: 6 }, { cut: 6 }], face: () => {} };

/** Merged solids, one mesh per material, so a detailed card still draws quickly. */
export class Pile {
  private byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Material, ...gs: THREE.BufferGeometry[]) {
    const list = this.byMat.get(m) ?? [];
    this.byMat.set(m, list);
    for (const g of gs) {
      const n = g.index ? g.toNonIndexed() : g;
      if (n !== g) g.dispose();
      // Textures (brushed metal, carbon) are laid flat over the card in mm; plain materials need no map positions.
      n.deleteAttribute('uv');
      const { map, emissiveMap } = m as THREE.MeshStandardMaterial;
      if (map || emissiveMap) {
        const p = n.getAttribute('position');
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          // A rainbow runs once along about 280 mm of card.
          uv[i * 2] = map ? p.getX(i) : (p.getX(i) + p.getY(i) * 0.4) / HUE_MM;
          uv[i * 2 + 1] = p.getY(i) + p.getZ(i);
        }
        n.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      }
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', ...((m as THREE.MeshStandardMaterial).vertexColors ? ['color'] : [])].includes(k)) n.deleteAttribute(k);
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
export function cubes(list: Box[]): THREE.BufferGeometry {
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

/**
 * Heatsink fins that go dark a little way in from the open edges (backplate side, bottom and top), as a real stack does
 * because its fins shade each other.
 */
function shadedFins(list: Box[], deep = 4.5, dark = 0.06): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  type V = [x: number, y: number, z: number, light: number];
  const quad4 = (a: V, b: V, c: V, d: V, n: [number, number, number]) => {
    for (const [x, y, z, l] of [a, b, c, a, c, d]) {
      pos.push(x, y, z);
      nor.push(...n);
      col.push(l, l, l);
    }
  };
  for (const [x0, x1, y0, y1, z0, z1] of list) {
    const ys = [y0, y0 + deep, y1 - deep, y1];
    const zs = [z0, Math.min(z0 + deep, z1), z1];
    const lit = (i: number, k: number) => (i % 3 && k ? dark : 0.42);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
      const at = (x: number, di: number, dk: number): V => [x, ys[i + di]!, zs[k + dk]!, lit(i + di, k + dk)];
      quad4(at(x1, 0, 0), at(x1, 1, 0), at(x1, 1, 1), at(x1, 0, 1), [1, 0, 0]);
      quad4(at(x0, 0, 0), at(x0, 0, 1), at(x0, 1, 1), at(x0, 1, 0), [-1, 0, 0]);
    }
    quad4([x0, y0, z0, 1.25], [x0, y1, z0, 1.25], [x1, y1, z0, 1.25], [x1, y0, z0, 1.25], [0, 0, -1]);
    quad4([x0, y1, z0, 1.25], [x0, y1, z1, 1.25], [x1, y1, z1, 1.25], [x1, y1, z0, 1.25], [0, 1, 0]);
    quad4([x0, y0, z0, 1.25], [x1, y0, z0, 1.25], [x1, y0, z1, 1.25], [x0, y0, z1, 1.25], [0, -1, 0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const rod = (r: number, l: number, seg = 14) => new THREE.CylinderGeometry(r, r, l, seg);
/** A solid drawn in (x, z) standing from height y0 to y1. */
const upright = (p: Pt[], y0: number, y1: number, slots?: Pt[][], bevel = 0.4) => solid({ outer: p, holes: [] }, 0, y1 - y0, { slots, bevel }).rotateX(Math.PI / 2).translate(0, y1, 0);
/** A solid drawn in (y, z) running along the card from x0 to x1. */
const alongX = (p: Pt[], x0: number, x1: number) => solid({ outer: p, holes: [] }, 0, x1 - x0, { bevel: 0.2 }).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))).translate(x0, 0, 0);
/** A framed grille of slanted and level bars, facing up at height y. `arch` leaves room for the power plug: from, to and how far in. */
function lattice(x0: number, x1: number, z0: number, z1: number, y: number, arch?: [from: number, to: number, deep: number]): THREE.BufferGeometry[] {
  const rows = 4;
  const a = (z1 - z0) / rows;
  const n = Math.round((x1 - x0) / (a * 1.15));
  const p = (x1 - x0) / n;
  const bar = (ax: number, az: number, bx: number, bz: number, w: number) =>
    new THREE.BoxGeometry(Math.hypot(bx - ax, bz - az), 0.9, Math.max(w, 0.1)).rotateY(-Math.atan2(bz - az, bx - ax)).translate((ax + bx) / 2, y - 0.45, (az + bz) / 2);
  const out: THREE.BufferGeometry[] = [];
  // How far along a level line the arch's slanted sides stand at depth z.
  const side = (z: number): Pt | null => {
    if (!arch || z >= z0 + arch[2]) return null;
    const lean = (1 - (z - z0) / arch[2]) * arch[2] * 0.8;
    return [arch[0] + arch[2] * 0.8 - lean, arch[1] - arch[2] * 0.8 + lean];
  };
  for (let j = 0; j <= rows; j++) {
    const z = z0 + j * a;
    const w = j % rows ? 1.1 : 5;
    const gap = side(z);
    if (gap) out.push(bar(x0 - 1, z, gap[0], z, w), bar(gap[1], z, x1 + 1, z, w));
    else out.push(bar(x0 - 1, z, x1 + 1, z, w));
  }
  for (const x of [x0, x1]) out.push(bar(x, z0 - 2.5, x, z1 + 2.5, 5));
  if (arch) {
    const [[l0, r0], [l1, r1], top] = [[arch[0], arch[1]], [arch[0] + arch[2] * 0.8, arch[1] - arch[2] * 0.8], z0 + arch[2]];
    out.push(bar(l0, z0 - 0.8, l1, top, 4), bar(l1 - 1.5, top, r1 + 1.5, top, 4), bar(r1, top, r0, z0 - 0.8, 4));
  }
  // Zigzags, mirrored from row to row.
  for (let j = 0; j < rows; j++) {
    const [foot, tip] = j % 2 ? [z0 + (j + 1) * a, z0 + j * a] : [z0 + j * a, z0 + (j + 1) * a];
    for (let i = 0; i < n; i++) {
      const [l, m, r] = [x0 + i * p, x0 + (i + 0.5) * p, x0 + (i + 1) * p];
      for (const [ax, az, bx, bz] of [[l, foot, m, tip], [m, tip, r, foot]] as const) {
        // Bars that would cross the arch are left out.
        const cut = [0.15, 0.5, 0.85].some((t) => {
          const gap = side(az + (bz - az) * t);
          const x = ax + (bx - ax) * t;
          return gap && x > gap[0] && x < gap[1];
        });
        if (!cut) out.push(bar(ax, az, bx, bz, 1.4));
      }
    }
  }
  return out;
}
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

/** A see-through picture drawn in mm, `w` by `h`, at `px` pixels a mm. Null where there is no canvas (tests). */
function picture(w: number, h: number, px: number, draw: (g: CanvasRenderingContext2D) => void, reg: GpuRegistry): THREE.Texture | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * px));
  cv.height = Math.max(1, Math.round(h * px));
  const g = cv.getContext?.('2d');
  if (!g?.fillText) return null;
  g.scale(cv.width / w, cv.height / h);
  draw(g);
  const t = reg.tex(new THREE.CanvasTexture(cv));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Words `w` wide about (x, y). Returns how tall the capitals came out. */
function words(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, colour: string, o: TextOpts = {}, tallest = Infinity) {
  const st = o.stretch ?? 1;
  g.save();
  g.font = `${o.style ?? '700'} 100px Arial, "Liberation Sans", Roboto, sans-serif`;
  const k = Math.min(w / (g.measureText(text).width * st), tallest / 72);
  g.translate(x, y);
  g.rotate(((o.rot ?? 0) * Math.PI) / 180);
  g.scale(k * st, k);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = g.strokeStyle = colour;
  if (o.hollow) {
    g.lineWidth = o.hollow / k;
    g.strokeText(text, 0, 36);
  } else g.fillText(text, 0, 36);
  g.restore();
}
/** Printing laid just over a surface. */
const ink = (map: THREE.Texture): THREE.MeshStandardMaterialParameters => ({ map, transparent: true, metalness: 0.1, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

/** Founders Edition: where the slanted sides of the bays start and end along the card, the frame's width at the edges and at the slants. */
const FE_X = [0.315, 0.472] as const;
const FE_RIM = 4.5;
const FE_BAND = 4.6;

export function fanCentres(len: number, n: number, fs: number, fe: boolean): number[] {
  return Array.from({ length: n }, (_, i) => (fe ? (i === 0 ? fs / 2 + 8 : len - fs / 2 - 8) : 4 + (len - 8) * ((i + 0.5) / n)));
}

export function styledGpu(c: GpuInput, reg: GpuRegistry): StyledGpu {
  const L = c.look ? GPU_LOOKS[c.look] : PLAIN;
  const S = c.look ? SHROUDS[c.look] : PLAIN_SHROUD;
  const { len, h, th } = c;
  const F = fanFor(c.look, c.fans, c.chip);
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
  // The two fan cards fit smaller fans than there is room for, nearer the size of the three fan ones.
  const fs = c.fe ? yt - yb - 14 : Math.min(c.fanSize, yt - yb - 7, (len - 8) / c.fans - 8, c.fans === 2 ? len * (F.size ?? 0.39) : Infinity);
  const r = fs / 2;
  const xs = fanCentres(len, c.fans, fs, c.fe);
  const gaps = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]!) / 2);
  const zBody = th - RAISE;
  const sinkTop = th - FAN_D - 3;
  const wells = xs.map((x) => ({ x, y: fy, r: r + 0.9 }));
  const outline = S.outline ? S.outline(len, yb, yt) : plate(0, len, yb, yt, S.corners ?? [0, 0, 0, 0]);
  const B = c.look ? BACKS[c.look] : PLAIN_BACK;
  const T0 = c.look ? GPU_TOPS[c.look] : undefined;
  const T = T0?.chips?.[c.chip ?? ''] ?? (c.fans < 3 && T0?.two ? T0.two : T0);
  const E = c.look ? ENDS[c.look] : undefined;
  /** The front edge's rounding where it rolls over into the top edge. */
  const rolled = T?.roll ?? T?.facet?.size;
  const roll = rolled ? Math.max(0, Math.min(rolled, yt - (fy + r + 3.4), zBody - sinkTop - 2)) : 0;
  const plugX = (L.plug.chips?.[c.chip ?? ''] ?? (c.fans < 3 && L.plug.two ? L.plug.two : (/GEFORCE/i.test(c.family ?? '') && L.plug.geforce) || L.plug.at)) * len;
  const plugW = c.plugs === '16pin' ? 22 : 24 * Number(c.plugs[0]) - 1;
  /** The end's metal sheet bending round from the backplate, and where the backplate or bare board stops. */
  const wrap = E?.wrap ?? 0;
  const plateEnd = B.bare ? len * B.bare : len - wrap;

  const back = readBack();
  /** Where the fins start to show through the backplate. */
  const cutX = Math.min(len, ...back.windows.flat().map(([x]) => x - 4), back.fan ? back.fan.x - back.fan.r - 4 : len);

  // ----- shroud body: rounded slab with the fan wells through it -----
  if (c.fe) founders();
  else {
    const face = roll ? outline.map(([x, y]): Pt => [x, Math.min(y, yt - roll)]) : outline;
    for (const reg0 of cutRound(face, wells)) pile.add(body, solid(reg0, sinkTop + 1.5, zBody, { bevel: 1.6, round: true }));
    if (roll) {
      const bend: Pt[] = T?.facet ? [[yt - roll, zBody], [yt, zBody - roll]] : Array.from({ length: 13 }, (_, i) => [yt - roll + Math.sin((i / 12) * (Math.PI / 2)) * roll, zBody - roll + Math.cos((i / 12) * (Math.PI / 2)) * roll]);
      pile.add(body, alongX([[yt - roll - 0.6, sinkTop + 1.5], [yt - roll - 0.6, zBody], ...bend, [yt, sinkTop + 1.5]], 0.6, len - 0.6));
    }
    const lipOf = (i: number) => paint({ ...(S.lastLip && i === xs.length - 1 ? S.lastLip : (S.lip ?? bodyP)), ...(c.white && S.lip ? { col: tone(S.lip.col) } : {}) });
    xs.forEach((x, i) => {
      const thick = S.lastLip && i === xs.length - 1 ? 1.5 : 0;
      // Lip rolling over into a deep well.
      const lip = S.dish
        ? turned([[r + 3, zBody - 0.4], [r + 3, th - 0.95], [r + 2.2, th - 1.05], [r + 1.2, th - 1.5], [r + 0.4, th - 2.4], [r - 0.1, th - 3], [r - 0.8, th - 3.6]], 72)
        : S.flat ? turned([[r + 1.5, zBody - 0.4], [r + 1.4, zBody + 0.2], [r + 0.4, zBody + 0.1], [r - 0.5, zBody - 1], [r - 0.8, th - 3.6]], 72) : turned([[r + 2.8, zBody - 0.4], [r + 2.8, th - 1.8], [r + 2.4, th - 0.7], [r + 1.3 - thick * 0.2, th - 0.4], [r + 0.3 - thick * 0.4, th - 1], [r - 0.5, th - 2.6], [r - 0.8, th - 3.6]], 72);
      pile.add(lipOf(i), lip.translate(x, fy, 0));
      // The well itself is dark, and a narrow shelf closes the gap behind the blade tips.
      pile.add(dark, turned([[r - 0.8, th - 3.6], [r - 0.9, th - 5], [r - 0.9, sinkTop + 1.6], [r - 2.8, sinkTop + 1.2]], 72).translate(x, fy, 0));
    });
  }

  // ----- sides: closed at the ends, wrapping round the fins at a few points along the long edges -----
  {
    const wraps: [number, number][] = L.open ? [0, ...gaps, len].map((x) => [x - 13, x + 13]) : [[-9, len + 9]];
    /** How far down the side reaches at x: 1 to the backplate, 0 just past the fans. */
    const reach = (x: number, top: boolean) => {
      let k = Math.max(0, ...wraps.map(([a, b]) => Math.min(1, Math.max(0, Math.min(x - a, b - x) / 7))));
      if (top && !L.plug.hidden && !L.plug.end) k = Math.min(k, Math.max(0, Math.min(1, (Math.abs(x - plugX) - plugW / 2 - 2.5) / 3)));
      return k;
    };
    const bent = (x: number) => (wrap && x > len - wrap ? wrap - Math.sqrt(Math.max(0, wrap ** 2 - (x - len + wrap) ** 2)) : 0);
    const zHigh = sinkTop + 3;
    const low = (x: number, y: number) => {
      const zLow = Math.max(BACK + 0.6, bent(x));
      // Cut or rounded corners belong to the ends.
      const end = x < 1.5 || x > len - 1.5 || (Math.abs(x - len / 2) > len / 2 - 32 && y > yb + 0.4 && y < yt - 0.4);
      if (end) return x > len / 2 && E?.cover ? th * (1 - E.cover) : zLow;
      if (T && y > fy) {
        // The line's own edge, opened up round the power plugs.
        const z = Math.max(zLow, Math.min(zHigh, th * (1 - coverAt(T, x / len))));
        const near = L.plug.hidden || L.plug.end ? 0 : Math.max(0, Math.min(1, (plugW / 2 + 5.5 - Math.abs(x - plugX)) / 3));
        return Math.max(z, z + (Math.min(zHigh, BACK + 16) - z) * near);
      }
      return zHigh - (zHigh - zLow) * reach(x, y > fy);
    };
    const pos: number[] = [];
    outline.forEach(([x0, y0], i) => {
      const [x1, y1] = outline[(i + 1) % outline.length]!;
      if (x0 < 0.5 && x1 < 0.5) return; // the bracket end
      const l = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.ceil(l / (T && y0 > fy ? 1.2 : 2.5)));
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
    for (const [a, b, w] of T?.struts ?? []) {
      const [z0, z1] = [BACK + 0.4, th * (1 - coverAt(T!, a)) + 1];
      pile.add(body, upright([[b * len - w / 2, z0], [b * len + w / 2, z0], [a * len + w / 2, z1], [a * len - w / 2, z1]], h - 1.6, h - 0.1));
    }
    const metal = T?.railDark ? body : paint({ col: c.white && !B.pale ? '#cfd1d6' : B.col, fin: B.fin ?? 'plastic' });
    for (const [a, b, cover] of T?.rail ?? []) {
      // Where the backplate folds over the edge, its corners cut at a slant.
      const z1 = BACK + th * cover;
      pile.add(metal, upright([[a * len, BACK], [b * len, BACK], [b * len - 8, z1], [a * len + 8, z1]], h - 1.4, h + 0.1));
    }
    if (T?.under) {
      // Notched where the power socket sits.
      const in0 = B.round ?? 1;
      const up = (x: number, share: number): Pt => [Math.min(len - in0, Math.max(in0, x)), BACK + (th - BACK) * share];
      const [a, b] = [plugX - plugW / 2 - 0.6, plugX + plugW / 2 + 0.6];
      const far = T.under.filter(([x]) => x * len > b).reverse().map(([x, s]) => up(x * len, s));
      const near = T.under.filter(([x]) => x * len < a).reverse().map(([x, s]) => up(x * len, s));
      const at = near[0]![1];
      pile.add(metal, upright([[in0, BACK], [len - in0, BACK], ...far, [b, at], [b, BACK + 2.6], [a, BACK + 2.6], [a, at], ...near], h - 1.4, h + 0.05));
    }
    if (T?.bar) {
      const [x0, x1, z0, z1] = [T.bar[0] * len, T.bar[1] * len, th * (1 - T.bar[3]), th * (1 - T.bar[2])];
      const pill = (d: number) => plate(x0 - d, x1 + d, z0 - d, z1 + d, Array.from({ length: 4 }, () => ({ round: (z1 - z0) / 2 + d - 0.05 })));
      const gloss = paint({ col: '#131416', fin: 'gloss' });
      pile.add(gloss, upright(quad(3, x1 + 12, z0 - 6, th - 3), h - 0.8, h + 0.1), upright(pill(3.2), h, h + 1.1, [pill(0)], 0.3));
      pile.add(lens, upright(pill(0), h, h + 0.6, undefined, 0.1));
    }
    if (T?.sign) {
      const [x0, x1, z0, z1] = [T.sign[0] * len, T.sign[1] * len, th * (1 - T.sign[3]), th * (1 - T.sign[2])];
      const tip = x1 - (z1 - z0) * 0.4;
      pile.add(paint({ col: '#08090b', fin: 'gloss' }), upright([[x0, z0], [tip, z0], [x1, (z0 + z1) / 2], [tip, z1], [x0, z1]], h - 0.6, h + 0.5));
      pile.add(lens, upright(ribbon([[x0, z0 + 0.8], [tip, z0 + 0.8], [x1 - 1, (z0 + z1) / 2], [tip, z1 - 0.8]], 1.4), h, h + 0.7, undefined, 0.1));
    }
    if (T?.frame) {
      const [x0, x1, z0, z1] = [T.frame[0] * len, T.frame[1] * len, th * (1 - T.frame[3]), th * (1 - T.frame[2])];
      const cut = (z1 - z0) * 0.62;
      const [a, b, za, zb] = [x0 + (z1 - z0) * 0.44, x1 - (z1 - z0) * 0.62, z0 + (z1 - z0) * 0.24, z1 - (z1 - z0) * 0.17];
      const window = (d: number): Pt[] => [[a - d, za + 3], [a + 3, za - d], [b - 3, za - d], [b + d, za + 3], [b + d, zb - 3], [b - 3, zb + d], [a + 3, zb + d], [a - d, zb - 3]];
      const outer: Pt[] = [[x0 + cut, z0], [x1 - cut, z0], [x1 - 1, z0 + cut], [x1 - 1, z1], [x0, z1], [x0, z0 + cut]];
      pile.add(body, upright(outer, h - 0.6, h + 0.95, [window(0.6)], 0.5));
      pile.add(light ?? paint(T.window ? { col: T.window } : { col: '#a9adb4', fin: 'mesh' }), upright(window(0.5), h, h + 0.6, undefined, 0.1));
      for (const x of [(x0 + a) / 2 - 0.5, (x1 + b) / 2]) pile.add(steel, ...screw(1.9).map((g) => g.translate(x, h + 0.95, z1 - (z1 - z0) * 0.36)));
    }
    for (const { p, up = 0.7, long, ...q } of T?.pieces ?? []) if (!long || xs.length > 2) pile.add(paint(c.white ? { col: '#e6e7ea' } : q), upright(p.map(([x, v]): Pt => [x * len, th * (1 - v)]), h - 0.8, h + up, undefined, 0.3));
    for (const [x, v] of T?.screws ?? []) pile.add(steel, ...screw(1.9).map((g) => g.translate(x * len, h + 0.95, th * (1 - v))));
    if (T?.ribs) {
      const [x0, x1, z0, z1, n] = [T.ribs[0] * len, T.ribs[1] * len, th * (1 - T.ribs[3]), th * (1 - T.ribs[2]), T.ribs[4]];
      const w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) pile.add(body, upright([[x0 + i * w, z0], [x0 + (i + 1) * w - 1, z0], [x0 + (i + 1) * w - 1, z1 - 2], [x0 + (i + 1) * w + 1, z1], [x0 + i * w + 2, z1], [x0 + i * w, z1 - 2]], h - 0.4, h + 0.9, undefined, 0.4));
    }
    if (T?.lattice) {
      const [x0, x1, z0, z1] = [2.6, len - 2.6, 2.6, zBody - 1.5];
      const arch = T.arch && ([T.arch[0] * len, T.arch[1] * len, (z1 - z0) * T.arch[2]] as [number, number, number]);
      pile.add(dark, upright(quad(x0, x1, zHigh - 1, z1), h - 0.4, h + 0.05));
      pile.add(skin, ...lattice(x0, x1, z0, z1, h + 0.75, arch));
      for (const f of [0.13, 0.5, 0.87]) for (const z of [z0, z1]) if (!arch || z > z0 || f * len < arch[0] || f * len > arch[1]) pile.add(steel, ...screw(1.7).map((g) => g.translate(f * len, h + 0.75, z)));
    }
    // The far end: the line's own pieces, seams and support bracket holes.
    if (E) {
      const flat = outline.filter(([x]) => x > len - 0.6).map(([, y]) => y);
      const [e0, e1] = [Math.min(...flat), Math.max(...flat)];
      const on = ([u, v]: Pt): Pt => [e0 + 0.6 + (e1 - e0 - 1.2) * u, th * (1 - v)];
      const strip = (p: Pt[], w: number) => alongX(ribbon(p.map(on), w), len - 0.4, len + 0.2);
      for (const { p, up = 0.35, ...q } of E.pieces ?? []) pile.add(paint({ ...q, col: tone(q.col) }), alongX(p.map((q) => on(q)), len - 0.6, len + up));
      for (const { p, w = 0.6, col = '#0f1012' } of E.lines ?? []) pile.add(paint({ col: c.white ? '#a9adb5' : col }), strip(p, w));
      for (const q of E.holes ?? []) {
        const [y, z] = on(q);
        pile.add(steel, new THREE.CylinderGeometry(2.5, 2.7, 0.7, 24).rotateZ(-Math.PI / 2).translate(len + 0.08, y, z));
        pile.add(dark, new THREE.CylinderGeometry(1.45, 1.45, 0.72, 18).rotateZ(-Math.PI / 2).translate(len + 0.12, y, z));
      }
      for (const q of E.screws ?? []) {
        const [y, z] = on(q);
        pile.add(steel, ...screw(3.1).map((g) => g.rotateZ(-Math.PI / 2).translate(len - 0.55, y, z)));
      }
      if (wrap) {
        // A quarter round of the same sheet, from the backplate to the end.
        const arc = (r0: number) => Array.from({ length: 11 }, (_, i): Pt => [len - wrap + Math.sin((i / 10) * (Math.PI / 2)) * r0, wrap - Math.cos((i / 10) * (Math.PI / 2)) * r0]);
        const seam = th * (1 - (E.lines?.[0]?.p[0]![1] ?? 0.5));
        pile.add(metal, cube(len - 0.3, len + 0.12, e0, e1, wrap, seam), solid({ outer: [...arc(wrap), ...arc(wrap - BACK).reverse()], holes: [] }, 0, e1 - e0).rotateX(Math.PI / 2).translate(0, e1, 0));
      }
      for (const e of E.prints ?? []) {
        const [w, tall] = [(e1 - e0) * e.w, th * e.tall];
        const t = picture(w, tall, 8, (g) => {
          if (!e.d) return words(g, e.s!, w / 2, tall / 2, w * 0.98, tone(e.ink), e, tall * 0.8);
          const k = Math.min(w, tall) / 2;
          g.translate(w / 2, tall / 2);
          g.scale(k, k);
          e.d(g, tone(e.ink));
        }, reg);
        if (!t) continue;
        const mesh = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(w, tall)), reg.mat(ink(t)));
        // Facing out of the end, the backplate at the top.
        mesh.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0)));
        const [y, z] = on(e.at);
        mesh.position.set(len + 0.48, y, z);
        group.add(mesh);
      }
      if (E.cover) {
        // The heatsink's end plate, with the ends of its pipes.
        const nickel = reg.mat({ color: '#8a8c90', metalness: 0.8, roughness: 0.4 });
        const [z0, z1] = [BACK + 4.5, th * (1 - E.cover) + 2];
        const { plates = [], pipes = [], copper } = E.sink ?? {};
        for (const { p, ...q } of plates) pile.add(paint(q), alongX(p.map(on), len - 4, len - 0.2));
        const cu = copper ? reg.mat({ color: '#c0703c', metalness: 0.9, roughness: 0.3 }) : nickel;
        for (const [u, v, r0 = 3] of pipes) {
          const [y, z] = on([u, v]);
          // The closed end of a pipe, drawn out to a tip.
          const shape: Pt[] = copper ? [[r0, 0], [r0, 9], [r0 * 0.9, 10.4], [r0 * 0.5, 11.6], [r0 * 0.36, 12.4], [r0 * 0.3, 13.6], [0.01, 14]] : [[r0, 0], [r0, 1.6], [r0 * 0.7, 3], [0.01, 3.6]];
          pile.add(cu, turned(shape, 20).rotateY(Math.PI / 2).translate(len - (copper ? 15 : 5), y, z));
        }
        pile.add(E.sink ? dark : nickel, cube(len - 5, len - 4.4, yb + 9, yt - 9, z0, z1));
        if (!E.sink) for (let i = 0; i < 5; i++) pile.add(nickel, new THREE.SphereGeometry(3, 16, 8).translate(len - 4.4, yb + (yt - yb) * (0.18 + i * 0.16), z0 + (z1 - z0) * (i % 2 ? 0.72 : 0.42)));
      }
    }
  }

  // ----- the line's own front -----
  if (!c.fe) {
    const over = (p: Pt[], m: THREE.Material, z0: number, z1: number, bevel: number, slope?: (x: number, y: number) => number) => {
      for (const q of cutRound(p, wells.map((w) => ({ ...w, r: r + 2.9 })))) trim.add(m, solid(q, z0, z1, { bevel, slope }));
    };
    const prints: Record<'panel' | 'body' | 'high', ((g: CanvasRenderingContext2D) => void)[]> = { panel: [], body: [], high: [] };
    /** Pieces too narrow for a full bevel. */
    const small = (p: Pt[]) => [0, 1].some((a) => Math.max(...p.map((q) => q[a]!)) - Math.min(...p.map((q) => q[a]!)) < 3.2);
    const kit: Kit = {
      white: c.white,
      len,
      yb,
      yt,
      fy,
      xs,
      r,
      gaps,
      panel: (p, col, o = {}) => over(p, paint({ ...col, col: tone(col.col) }), zBody - 1.6, th - (o.down ?? 0) - 0.1, o.bevel ?? (small(p) ? 0.12 : 0.8), o.slope),
      line: (p, w, col) => over(ribbon(p, w), paint({ ...col, col: tone(col.col) }), th - 1.2, th + 0.35, 0.2),
      pen: (p, w, col, deep) =>
        void prints[deep ? 'body' : 'panel'].push((g) => {
          g.strokeStyle = tone(col);
          g.lineWidth = w;
          g.lineJoin = 'round';
          g.beginPath();
          for (const [x, y] of p) g.lineTo(x, yt - y);
          g.stroke();
        }),
      lamp: (p) => over(p, lens, th - 1.4, th + 0.6, 0.4),
      text: (t, x, y, w, col, o) => void prints[o?.deep ? 'body' : o?.high ? 'high' : 'panel'].push((g) => words(g, t, x, yt - y, w, tone(col), o)),
      mark: (d, x, y, size, col) =>
        void prints.panel.push((g) => {
          g.save();
          g.translate(x, yt - y);
          g.scale(size / 2, size / 2);
          d(g, tone(col));
          g.restore();
        }),
      screw: (x, y) => trim.add(steel, ...screw(2.3).map((g) => g.rotateX(Math.PI / 2).translate(x, y, th + 0.1))),
      // A turned aluminium head with a small hexagon socket.
      bolt: (x, y) => {
        trim.add(steel, turned([[4, 0], [4, 0.6], [3.6, 1], [1.3, 1], [1.3, 0.2]], 32).translate(x, y, th));
        trim.add(dark, new THREE.CircleGeometry(1.35, 6).translate(x, y, th + 0.55));
      },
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
    for (const [z, list] of [[th + 0.05, prints.panel], [zBody + 0.12, prints.body], [th + 0.68, prints.high]] as const) {
      if (!list.length) continue;
      const t = picture(len, yt - yb, 5, (g) => {
        list.forEach((f) => f(g));
        if (!S.dish) return;
        // Nothing hangs over openings that dip in.
        g.globalCompositeOperation = 'destination-out';
        for (const x of xs) {
          g.beginPath();
          g.arc(x, yt - fy, r + 2.9, 0, TAU);
          g.fill();
        }
      }, reg);
      if (!t) continue;
      const m = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(len, yt - yb)), reg.mat(ink(t)));
      m.position.set(len / 2, fy, z);
      group.add(m);
    }
  }

  // ----- heatsink: separate thin fins in two stacks, heat pipes crossing the gap between them -----
  {
    // The offset keeps fins seen exactly edge-on from bleeding through the plates in front of them.
    const finM = reg.mat({ color: c.fe || c.look === 'intel-le' || c.look === 'rog-astral' ? '#1f2023' : '#6a6660', metalness: 0.75, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: 2, vertexColors: !c.fe });
    const top = c.fe ? th - 6.2 : sinkTop;
    const mid = c.fe ? len / 2 : (gaps[0] ?? len * 0.7);
    const half = c.fe ? len * 0.05 : 4;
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
    const pitch = c.fe ? 2.1 : 1.9;
    // Over the board the fins stand clear of its parts, with the pipes running between.
    const lift = Math.max(BACK + 4.4, Math.min(BACK + 15, sinkTop - 9));
    if (!c.fe && lift > BACK + 9 && !B.board) boardParts(Math.min(cutX - 3, len - 8), mid - half, lift);
    // The card's middle falls between two fins, so none is seen exactly edge-on from straight behind.
    for (let x = 5 + ((len / 2 - 5 + pitch / 2) % pitch); x < len - 5; x += pitch) {
      if (Math.abs(x - mid) < half) continue;
      const z0 = x > cutX ? (L.backFan ? BACK + 17 : BACK + 0.4) : L.plug.end && x > plugX - 24 ? Math.max(lift, BACK + 15) : lift;
      if (c.fe) {
        // The Founders fins stop at the fans, which sit down among them.
        const near = xs.find((f) => Math.abs(x - f) < r + 0.5);
        const d = near === undefined ? 0 : Math.sqrt(Math.max(0, (r + 0.5) ** 2 - (x - near) ** 2));
        fins.push([x - 0.25, x + 0.25, yb + 4, yt - 4, BACK, sinkTop]);
        if (fy - d > yb + 6) fins.push([x - 0.25, x + 0.25, yb + 4, fy - d, sinkTop, top], [x - 0.25, x + 0.25, fy + d, yt - 4, sinkTop, top]);
      } else fins.push([x - 0.2, x + 0.2, span(x)[0] + 2.5, span(x)[1] - 2.5, z0, sinkTop]);
    }
    // Beside a board that stops short of the edge they reach right up to the plate.
    if (B.board) {
      const [a, b] = back.notch ?? [cutX, cutX];
      for (let x = 8; x < cutX - 4; x += pitch) if (x < a - 3 || x > b + 3) fins.push([x - 0.2, x + 0.2, yt - B.board * (yt - yb) + 1, yt - 2.5, BACK + 1, lift]);
    }
    pile.add(finM, c.fe ? cubes(fins) : shadedFins(fins));
    // Closes the sliver between the last fin and the frame.
    if (c.fe) pile.add(finM, cube(len - 7.4, len - 3, yb + 5, yt - 5, BACK, sinkTop));
    // Between the fins it goes dark a little way in, as it does in a real stack.
    if (!c.fe) {
      const deep = reg.mat({ color: '#08090a', roughness: 1, polygonOffset: true, polygonOffsetFactor: 2 });
      // Behind an open window the fan shows through the fins, so it stays open there.
      for (const [a, b] of [[5, mid - half], [mid + half, L.backFan ? len - 5 : Math.min(len - 5, cutX - 2)]] as const) {
        if (b - a < 6) continue;
        const z0 = a > mid && L.backFan ? BACK + 20 : Math.max(BACK + 7, a < cutX ? lift + 3 : 0);
        if (sinkTop - 4 - z0 <= 1) continue;
        // Follows cut corners, so it never pokes out through them.
        const at = [a, ...outline.map(([x]) => x).filter((x) => x > a && x < b), b].sort((p, q) => p - q);
        const [low, high] = [at.map((x): Pt => [x, span(x)[0] + 5]), at.map((x): Pt => [x, span(x)[1] - 5])];
        pile.add(deep, solid({ outer: [...low, ...high.reverse()], holes: [] }, z0, sinkTop - 4));
      }
    }
    if (!c.fe) {
      const pipeM = reg.mat({ color: c.look === 'intel-le' ? '#232427' : '#7d7a76', metalness: 0.9, roughness: 0.42 });
      const n = h > 90 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const y = yb + 9 + ((yt - yb - 18) * i) / (n - 1);
        pile.add(pipeM, rod(3, half * 2 + 6).rotateZ(Math.PI / 2).translate(mid, y, Math.max(BACK + 8, sinkTop - 6)));
      }
      // The pipes running on through the fins behind the window.
      if (len - 9 - cutX > 20 && !L.backFan) for (let i = 0; i < n - 1; i++) {
        const y = yb + 15 + ((yt - yb - 30) * i) / (n - 2);
        pile.add(pipeM, rod(3, len - 9 - cutX).rotateZ(Math.PI / 2).translate((cutX + len - 9) / 2, y, BACK + 6.5 + (i % 2) * 4));
      }
      // A nickel base plate under the stacks, over the chip.
      pile.add(reg.mat({ color: '#4d4a46', metalness: 0.7, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: 2 }), cube(Math.max(20, mid - 60), Math.min(cutX - 4, mid + 40), yb + 14, yt - 14, BACK + 4.4, BACK + 6.4));
    }
  }

  /** What shows between the board and the fins along the top edge: chokes, capacitors, small chips and two bent pipes. */
  function boardParts(end: number, gapX: number, lift: number) {
    const z = BACK + 3.2;
    const tall = Math.min(5, lift - z - 1);
    const choke = reg.mat({ color: '#3f4247', metalness: 0.3, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: 2 });
    const can = reg.mat({ color: '#9da0a6', metalness: 0.85, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: 2 });
    const clear = (x: number) => L.plug.hidden || L.plug.end || Math.abs(x - plugX) > plugW / 2 + 5;
    const boxes: Box[] = [];
    const chips: Box[] = [];
    for (const [y, shift] of [[yt - 7.5, 0], [yt - 18, 3]] as const) {
      for (let x = 14, i: number = shift; x < end - 6; i++) {
        const kind = i % 9;
        if (!clear(x)) x += 4;
        else if (kind < 3) {
          boxes.push([x - 3.4, x + 3.4, y - 3.4, y + 3.4, z, z + tall * 0.8]);
          x += 8.2;
        } else if (kind < 7) {
          pile.add(dark, cube(x - 2.7, x + 2.7, y - 2.7, y + 2.7, z, z + 0.7));
          pile.add(can, new THREE.CylinderGeometry(2.5, 2.5, tall - 0.7, 12).rotateX(Math.PI / 2).translate(x, y, z + 0.7 + (tall - 0.7) / 2));
          x += 6.4;
        } else {
          for (let k = 0; k < 3; k++) chips.push([x - 2 + k * 2.4, x - 0.8 + k * 2.4, y - 1, y + 1, z, z + 0.8]);
          x += 8;
        }
      }
    }
    pile.add(choke, cubes(boxes));
    if (chips.length) pile.add(paint({ col: '#a98a62', fin: 'metal' }), cubes(chips));
    // Dark further in, so nobody looks straight through the card.
    pile.add(reg.mat({ color: '#08090a', roughness: 1, polygonOffset: true, polygonOffsetFactor: 2 }), cube(6, end, yb + 5, yt - 26, z + 0.2, lift + 3.5));
    if (lift < BACK + 13 || gapX < 70) return;
    const pipeM = reg.mat({ color: c.look === 'intel-le' ? '#232427' : '#7d7a76', metalness: 0.9, roughness: 0.42 });
    for (const [y, x0] of [[yt - 13, 34], [yt - 21, 26]] as const) {
      const [a, b] = [BACK + 11.4, Math.min(sinkTop - 5, lift + 9)];
      const way = new THREE.CatmullRomCurve3([[x0, a], [gapX - 24, a], [gapX - 14, a + 0.4], [gapX - 3, (a + b) / 2], [gapX + 7, b - 0.4], [gapX + 20, b]].map(([x, q]) => new THREE.Vector3(x, y, q)), false, 'centripetal');
      pile.add(pipeM, new THREE.TubeGeometry(way, 26, 3, 10), new THREE.SphereGeometry(3, 10, 8).translate(x0, y, a));
    }
  }

  // ----- circuit board, its slot contacts and the retention hook -----
  {
    const pcb = reg.mat({ color: '#101a15', metalness: 0.2, roughness: 0.55 });
    const gold = reg.mat({ color: '#d9ad4d', metalness: 0.9, roughness: 0.28 });
    const z0 = BACK + 1.6;
    const z1 = z0 + 1.6;
    const end = Math.min(cutX - 3, plateEnd - 2, len - 8);
    const top = yt - Math.max(1.8, (B.board ?? 0) * (yt - yb));
    const b: Pt[] = [[2, 6.5], [40, 6.5], [40, 9], [45, 9], [45, 1], [46, 0], [56, 0], [57, 1], [57, 8], [59, 8], [59, 1], [60, 0], [129, 0], [130, 1], [130, 9], [133, 9], [133, 4], [142, 4], [142, 8], [138, 8], [138, yb + 2], [end, yb + 2], [end, top], [2, top]];
    pile.add(pcb, solid({ outer: b, holes: [] }, z0, z1, { bevel: 0.1 }));
    const pads: Box[] = [];
    for (let x = 46.2; x < 129; x += 1) if (x < 56 || x > 60) pads.push([x, x + 0.7, 0.6, 7, z0 - 0.08, z1 + 0.08]);
    pile.add(gold, cubes(pads));
    // Small parts along the board edge.
    for (let i = 0; i < 9; i++) pile.add(dark, cube(8 + i * 3.4, 10 + i * 3.4, 7.4, 9.2, z1, z1 + 1));
  }

  // ----- backplate: the line's own cut-outs, slots, bracket and printing -----
  {
    const springs = back.springs.map((q) => ({ ...q, hole: spring(q, 1.5) }));
    const corner = B.round ? { round: B.round } : { cut: B.cut ?? 4 };
    const far = B.far ? { round: B.far } : corner;
    const whole = c.fe ? outline : plate(0, plateEnd, yb, yt, wrap ? [corner, 0, 0, corner] : [corner, far, far, corner]);
    const outer = back.notch ? notched(whole, ...back.notch) : whole;
    const slots = c.fe ? xs.map((_, i) => feOpening(i === 1, FE_RIM)) : [...back.windows, ...back.slots, ...springs.map((q) => q.hole)];
    pile.add(paint({ col: c.white && !B.pale ? '#cfd1d6' : B.col, fin: B.fin ?? 'plastic' }), solid({ outer, holes: back.fan ? [back.fan] : [] }, 0, BACK, { bevel: B.bare ? 0.1 : 0.5, slots }));
    // The board's pale raw edge.
    if (B.bare) pile.add(paint({ col: '#c9b98f' }), solid({ outer: plate(0, plateEnd + 0.15, yb - 0.15, yt + 0.15, [corner, corner, corner, corner]), holes: [] }, 0.25, BACK - 0.25));
    for (const q of springs) {
      const m = paint({ col: B.pale ? q.colour : tone(q.colour), fin: 'metal' });
      const [w, h2] = [q.hx * 0.42, q.hy * 0.4];
      const eye = plate(q.x - w, q.x + w, q.y - h2, q.y + h2, [{ round: 3 }, { round: 3 }, { round: 3 }, { round: 3 }]);
      pile.add(m, solid({ outer: spring(q, 0), holes: [] }, -0.25, 1.1, { bevel: 0.35, slots: [eye] }));
      // The small parts on the board behind the chip.
      const bits: Box[] = [];
      for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) if ((i * 5 + j * 3) % 7) bits.push([q.x - w + 1.6 + (i * (2 * w - 3)) / 6, q.x - w + 3.2 + (i * (2 * w - 3)) / 6, q.y - h2 + 1.6 + (j * (2 * h2 - 3)) / 7, q.y - h2 + 2.7 + (j * (2 * h2 - 3)) / 7, BACK + 0.9, BACK + 1.7]);
      pile.add(paint({ col: '#a98a62', fin: 'metal' }), cubes(bits));
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) back.screws.push({ x: q.x + sx * (q.hx - 3), y: q.y + sy * (q.hy - 3), z: -0.05 });
    }
    for (const q of back.raised) pile.add(q.paint.col === 'lamp' ? lens : paint({ ...q.paint, col: tone(q.paint.col) }), solid({ outer: q.p, holes: [] }, -0.4, 0.6, { bevel: 0.2 }));
    // Screws at the corners too, where the plate has room for them.
    const solidAt = (x: number, y: number) => [...slots, ...back.raised.map((q) => q.p)].every((p) => [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([a, b]) => !inside(p, x + a!, y + b!)) ) && (!back.fan || Math.hypot(x - back.fan.x, y - back.fan.y) > back.fan.r + 4) && [[4, 4], [-4, 4], [4, -4], [-4, -4]].every(([a, b]) => inside(outer, x + a!, y + b!));
    if (!c.fe) for (const x of [7, len * 0.32, len - 7]) for (const y of [yb + 7, yt - 7]) if (solidAt(x, y) && !back.words.some(([wx, wy, hx, hy]) => Math.abs(x - wx) < hx && Math.abs(y - yb - wy) < hy) && !back.screws.some((q) => Math.hypot(q.x - x, q.y - y) < 14)) back.screws.push({ x, y, z: 0 });
    const blackened = reg.mat({ color: '#66696f', metalness: 0.85, roughness: 0.35 });
    for (const q of back.screws) {
      if (q.washer) pile.add(paint({ col: q.washer, fin: 'metal' }), turned([[2, 0.3], [2, -0.1], [3.9, -0.1], [4.1, 0.3]], 28).translate(q.x, q.y, q.z));
      pile.add(blackened, ...screw(2.1).map((g) => g.rotateX(-Math.PI / 2).translate(q.x, q.y, q.z + 0.1)));
    }
    // Through a deep gap the back of the board shows: the power plugs' soldered pins, small parts, a bare copper edge.
    if (back.notch && back.notch[2] > 16 && !L.plug.hidden && !B.board) {
      const [xa, xb, d] = back.notch;
      const z = BACK + 1.6;
      const lean = back.notch[3] ?? leanOf(d);
      const n = c.plugs === '16pin' ? 1 : Number(c.plugs[0]);
      const [cols, pitch] = c.plugs === '16pin' ? [6, 3] : [4, 4.2];
      const pins: Box[] = [];
      const bits: Box[] = [];
      for (let i = 0; i < n; i++)
        for (let a = 0; a < cols; a++)
          for (const y of [yt - 6, yt - 11]) {
            const x = plugX + (i - (n - 1) / 2) * 24 + (a - (cols - 1) / 2) * pitch;
            if (x > xa + lean + 1 && x < xb - lean - 1) pins.push([x - 0.8, x + 0.8, y - 0.8, y + 0.8, z - 0.5, z]);
          }
      for (let x = xa + lean + 3, i = 0; x < xb - lean - 3; x += 3.6 + (i++ % 3) * 1.7) bits.push([x - 0.7, x + 0.7, yt - d + 2.2, yt - d + 3.4, z - 0.6, z]);
      pile.add(paint({ col: '#b9bbbd', fin: 'metal' }), cubes(pins));
      pile.add(paint({ col: '#a98a62', fin: 'metal' }), cubes(bits), cube(xa + 1, xb - 1, yt - 2.4, yt - 1.7, z - 0.12, z));
    }
    // Printing: one picture under the raised pieces, cut away over the openings, and one over everything.
    const wide = yt - yb;
    const holes = [...slots, ...(back.notch ? [gapOf(yt, ...back.notch)] : [])];
    const print = (list: ((g: CanvasRenderingContext2D) => void)[], z: number, cut: boolean) => {
      if (!list.length) return;
      const t = picture(len, wide, 4, (g) => {
        g.lineJoin = 'round';
        for (const f of list) f(g);
        if (!cut) return;
        g.globalCompositeOperation = 'destination-out';
        for (const p of holes) {
          g.beginPath();
          for (const [x, y] of p) g.lineTo(x, y - yb);
          g.fill();
        }
        if (back.fan) {
          g.beginPath();
          g.arc(back.fan.x, back.fan.y - yb, back.fan.r, 0, TAU);
          g.fill();
        }
        // Nothing past the plate's own corners.
        g.globalCompositeOperation = 'destination-in';
        g.beginPath();
        for (const [x, y] of whole) g.lineTo(x, y - yb);
        g.fill();
      }, reg);
      if (!t) return;
      const g = reg.geo(new THREE.PlaneGeometry(len, wide));
      // Read from behind with the slot contacts up, so left stays the bracket end.
      const m = new THREE.Mesh(g, reg.mat(ink(t)));
      m.rotation.x = Math.PI;
      m.position.set(len / 2, fy, z);
      m.receiveShadow = true;
      group.add(m);
    };
    print(back.prints, -0.08, true);
    print(back.over, -0.48, false);
  }

  // ----- power sockets on the top edge, on the board just above the backplate -----
  if (!L.plug.hidden) {
    const n = c.plugs === '16pin' ? 1 : Number(c.plugs[0]);
    const z0 = BACK + 3.4;
    const pins = reg.mat({ color: '#c9a357', metalness: 0.9, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: 2 });
    const plastic = reg.mat({ color: c.white && !L.plug.dark ? '#e4e6ea' : '#191a1e', roughness: 0.85, polygonOffset: true, polygonOffsetFactor: 2 });
    const socket = new Pile();
    const sockets = new THREE.Group();
    // Where the power cables plug in, in the card's own frame (cables.ts).
    group.userData.plug = { at: new THREE.Vector3(plugX, h - 0.4, z0 + 5), kind: c.plugs, end: L.plug.end };
    if (L.plug.deep) {
      sockets.position.y = -L.plug.deep;
      group.userData.plug.at.y -= L.plug.deep;
    }
    if (L.plug.end) {
      // The same socket turned to face the far end, close to the top edge.
      sockets.rotation.z = -Math.PI / 2;
      sockets.position.set(plugX - h + 0.4, yt - plugW / 2 - 1 + plugX, 0);
      group.userData.plug.at.set(plugX, yt - plugW / 2 - 1, z0 + 5);
    }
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
          socket.add(pins, cube(px - 0.45, px + 0.45, h - 10, h - 3, pz - 0.45, pz + 0.45));
        }
      if (small) for (let a = 0; a < 4; a++) slots.push(quad(x + (a - 1.5) * 1.9 - 0.6, x + (a - 1.5) * 1.9 + 0.6, z0 + 1, z0 + 2.2));
      socket.add(plastic, upright(quad(x - w / 2, x + w / 2, z0, z0 + d), h - 12, h - 0.4, slots, 0.35));
      socket.add(dark, cube(x - w / 2 + 0.6, x + w / 2 - 0.6, h - 13, h - 11, z0 + 0.5, z0 + d - 0.5));
      // The clip's catch.
      socket.add(plastic, cube(x - 2.6, x + 2.6, h - 7, h - 1, z0 + d - 0.1, z0 + d + 1.2));
    }
    socket.into(sockets, reg);
    group.add(sockets);
  }

  // ----- fans -----
  const lamps = L.lights.filter((l) => l.k === 'hubs');
  const disc = reg.mat({ color: c.white && !L.hubRing ? '#cfd2d8' : L.hub, metalness: 0.75, roughness: 0.3 });
  const hubRing = L.hubRing ? reg.mat({ color: L.hubRing, roughness: 0.4 }) : null;
  const bladeP = { color: c.white ? '#c9ccd1' : '#24262b', roughness: F.gloss ? 0.18 : 0.42, metalness: F.gloss ? 0.35 : 0.1, side: THREE.DoubleSide };
  const bladeM = reg.mat(bladeP);
  // Walls seen at a glancing angle would shine white in a glossy finish.
  const wallM = reg.mat({ ...bladeP, roughness: 0.85, metalness: 0, envMapIntensity: 0.45 });
  const clearM = light && lamps.length ? reg.mat({ color: c.white ? '#aeb9c0' : '#5d6470', emissive: light.emissive, emissiveMap: light.emissiveMap, emissiveIntensity: 0.4, roughness: 0.3, transparent: true, opacity: 0.8, side: THREE.DoubleSide }) : null;
  const bladeSets = new Map<string, THREE.BufferGeometry>();
  const makeRotor = (rad: number, lit: boolean, badge: Badge | null, hand: 1 | -1) => {
    const hr = rad * F.hub;
    const q = F.cap ?? 0.8;
    const rotor = new THREE.Group();
    const p = new Pile();
    const bm = lit && clearM ? clearM : bladeM;
    // The fans of a card that turn the same way share one set of blades.
    const set = `${rad}|${hand}`;
    let bg = bladeSets.get(set);
    if (!bg) {
      const parts = gpuBlades(hr - 0.6, rad - (L.ring ? 0.6 : 0), FAN_D - 3.5, F, hand);
      bg = reg.geo(mergeGeometries(parts)!);
      // Clear blades carry the rainbow outwards from the hub.
      const at = bg.getAttribute('position');
      const uv = new Float32Array(at.count * 2);
      for (let i = 0; i < at.count; i++) uv[i * 2] = (Math.hypot(at.getX(i), at.getY(i)) / rad) * 0.7;
      bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      bladeSets.set(set, bg);
    }
    const bladesMesh = new THREE.Mesh(bg, bm);
    bladesMesh.castShadow = bladesMesh.receiveShadow = true;
    rotor.add(bladesMesh);
    if (L.ring) p.add(bm === bladeM ? wallM : bm, turned([[rad - 0.9, -2.6], [rad - 0.1, -2.8], [rad - 0.1, 2.2], [rad - 0.9, 2]], 72));
    // Hub: a cup with a rounded shoulder and a stepped cap, facing the inlet (-z).
    const f = -FAN_D / 2 + 0.6;
    p.add(wallM, turned([[hr, 4], [hr, f + 2.2]], 48));
    p.add(bladeM, turned([[hr, f + 2.2], [hr - 0.5, f + 0.9], [F.cap ? hr * (q + 0.07) : hr - 1.6, f + 0.25], [hr * (q + 0.06), f + 0.2], [hr * (q + 0.03), f + 0.9], [0, f + 0.9]], 48));
    const cap = (c.white && badge?.white) || badge?.disc;
    p.add(cap ? reg.mat({ color: cap, metalness: 0.6, roughness: 0.35 }) : lit && light ? light : disc, turned([[0.01, f], [hr * (q - 0.06), f], [hr * (q - 0.01), f + 0.3], [hr * q, f + 0.9]], 48));
    p.add(hubRing ?? (F.rim ? steel : dark), turned([[hr * q, f + 0.3], [hr * (q + 0.01), f - 0.05], [hr * (q + 0.04), f - 0.05], [hr * (q + 0.05), f + 0.3]], 48));
    p.into(rotor, reg);
    const cv = badge && badgeCanvas(badge, c.white && !badge.disc && !badge.keep && !L.hubRing ? '#24262b' : badge.ink);
    if (cv) {
      const t = reg.tex(new THREE.CanvasTexture(cv));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const plane = new THREE.Mesh(
        reg.geo(new THREE.PlaneGeometry(hr * 1.825 * q, hr * 1.825 * q)),
        reg.mat({ map: t, transparent: true, metalness: 0.2, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }),
      );
      plane.rotation.x = Math.PI;
      plane.position.z = f - 0.08;
      rotor.add(plane);
    }
    rotor.userData.dir = hand;
    rotors.push(rotor);
    return rotor;
  };
  const stator = (x: number, z: number, rad: number, out: 1 | -1, y = fy) => {
    // Motor mount and three slim curved arms behind the blades.
    const hr = rad * F.hub;
    const zs = z - out * (FAN_D / 2 - 1.2);
    pile.add(dark, rod(hr, 2.4, 32).rotateX(Math.PI / 2).translate(x, y, zs));
    for (let i = 0; i < 3; i++) pile.add(dark, cube(hr - 1, rad, -1.6, 1.6, -0.9, 0.9).rotateZ((i / 3) * TAU + 0.5).translate(x, y, zs));
  };
  xs.forEach((x, i) => {
    const lit = !!clearM && lamps.some((l) => l.only === undefined || l.only === i);
    // Built with its inlet at -z, then turned so the inlet faces out of the card.
    const g = new THREE.Group();
    // Seen from the front the tips lean anticlockwise, except on a mirrored middle fan.
    g.add(makeRotor(r - 1.6, lit, badgeFor(c.look, i, xs.length), F.counter && xs.length === 3 && i === 1 ? 1 : -1));
    g.rotation.x = Math.PI;
    g.position.set(x, fy, th - FAN_D / 2 - 1.6);
    group.add(g);
    stator(x, th - FAN_D / 2 - 1.6, r - 1.6, 1);
  });
  if (L.backFan && back.fan) {
    const br = back.fan.r - 1;
    const bx = back.fan.x;
    const g = new THREE.Group();
    g.add(makeRotor(br, false, badgeFor(c.look, 0), -1));
    g.position.set(bx, back.fan.y, FAN_D / 2 + 0.6);
    group.add(g);
    stator(bx, FAN_D / 2 + 0.6, br, -1, back.fan.y);
    pile.add(steel, turned([[br + 0.4, 6], [br + 0.4, 0], [br + 1.4, -0.3], [br + 2.4, 0], [br + 2.4, 1]], 72).translate(bx, back.fan.y, 0));
    if (c.look === 'rog-astral') {
      // Bright round the far side only, with the letters of its name spread along it.
      const [a0, a1] = [(-57 * Math.PI) / 180, (150 * Math.PI) / 180];
      const arc = new THREE.RingGeometry(br - 2, br + 2.4, 72, 1, Math.PI - a1, a1 - a0);
      const at = (g: THREE.BufferGeometry, z: number) => g.rotateY(Math.PI).translate(bx, back.fan!.y, z);
      pile.add(reg.mat({ color: '#dfe0e2', metalness: 0.55, roughness: 0.3 }), at(arc, -0.35));
      const side = 2 * br + 6;
      const t = picture(side, side, 8, (g) => {
        g.translate(side / 2, side / 2);
        const name = 'REPUBLIC OF GAMERS';
        for (const [i, ch] of [...name].entries()) {
          g.save();
          g.rotate((a0 + ((i + 1) / (name.length + 1)) * (a1 - a0)) + Math.PI);
          g.translate(br + 0.2, 0);
          g.rotate(-Math.PI / 2);
          words(g, ch, 0, 0, 2, '#2b2d31', { style: '700', stretch: 1.3 }, 2.4);
          g.restore();
        }
      }, reg);
      if (t) {
        const m = new THREE.Mesh(at(reg.geo(new THREE.PlaneGeometry(side, side)), -0.45), reg.mat(ink(t)));
        group.add(m);
      }
    }
  }

  // ----- lights and lettering on the top edge -----
  {
    const z0 = sinkTop + 4;
    const z1 = zBody - 2.5;
    const band = [z0, z1];
    const bar = (x0: number, x1: number, m: THREE.Material, a = z0 + 1.5, b = z1 - 1) => pile.add(m, upright([[x0 + 2, a], [x1 - 2, a], [x1, b], [x0, b]], h - 0.6, h + 0.7));
    for (const l of L.lights) {
      if (l.k === 'edge') {
        const [z, t] = l.v === undefined ? [(z0 + z1) / 2, 1.6] : [th * (1 - l.v), Math.max(0.6, (th * (l.tall ?? 0.05)) / 2)];
        // Behind the Nitro+'s lattice; on the edge itself on the others.
        if (T?.lattice) pile.add(lens, upright(quad(l.x0 * len, l.x1 * len, z - t, z + t), h - 0.6, h + 0.15, undefined, 0.1));
        else bar(l.x0 * len, l.x1 * len, lens, z - t, z + t);
      }
      else if (l.k === 'screen' && light) pile.add(reg.mat({ color: '#05070c', emissive: '#28508c', emissiveIntensity: 0.22, roughness: 0.15 }), upright(quad(l.x0 * len, l.x1 * len, T ? th * (1 - coverAt(T, l.x0)) + 4 : BACK + 3, zBody - 4), h - 0.5, h + 0.45));
      else if (l.k === 'rings' && light && !(l.geforce && !/GEFORCE/i.test(c.family ?? '')))
        xs.forEach((x, i) => {
          // Fewer, longer arcs leave wide gaps; many short ones sit nearly end to end.
          const each = (TAU / l.arcs) * (l.fill ?? (l.arcs > 6 ? 0.72 : 0.5));
          for (let a = 0; a < l.arcs; a++) pile.add(light, new THREE.RingGeometry(r - 1, r + 1.3, Math.ceil(each * 12), 1, (a / l.arcs) * TAU + 0.5 + i * 0.7, each).translate(x, fy, th));
        });
    }
    if (T?.facet && roll) {
      const deep = roll * Math.SQRT2;
      const lit = solid({ outer: T.facet.lit.map(([x, s]): Pt => [x * len, s * deep]), holes: [] }, -0.4, 0.45, { bevel: 0.15 });
      pile.add(lens, lit.rotateX(-Math.PI / 4).translate(0, yt - roll, zBody));
    }
    // Names wrapped round the rolled front edge, on a strip bent to follow it.
    const wraps = roll && c.look ? EDGES[c.look].filter((e) => e.wrap) : [];
    if (wraps.length) {
      const slope = T?.facet ? Math.SQRT1_2 : 0;
      const arc = slope ? roll / slope : (roll * Math.PI) / 2;
      const deep = slope ? arc : arc + 7;
      const t = picture(len, deep, 6, (g) => {
        for (const e of wraps) {
          const text = e.s?.replace('{family}', c.family ?? '').trim();
          const [x, w] = [e.x * len, e.w * len];
          if (e.d) {
            g.save();
            g.translate(x, deep / 2);
            g.scale(w / 2, w / 2);
            e.d(g, e.ink ?? '#ffffff');
            g.restore();
          }
          if (!text) continue;
          if (e.patch) {
            g.fillStyle = tone(e.patch);
            g.fillRect(x - w / 2 - 3, 1.2, w + 6, deep - 3.4);
          }
          words(g, text, x, slope ? deep / 2 : deep - arc * 0.62, w, e.ink ? tone(e.ink) : c.white ? '#4a4e56' : '#e3e5e8', e, deep * 0.66);
        }
      }, reg);
      if (t) {
        const g = reg.geo(new THREE.PlaneGeometry(len, deep, 1, 16));
        const p = g.getAttribute('position') as THREE.BufferAttribute;
        const nor = g.getAttribute('normal') as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) {
          const s = p.getY(i) + deep / 2;
          if (slope) {
            p.setXYZ(i, p.getX(i) + len / 2, yt - roll + (s + 0.65) * slope, zBody - (s - 0.65) * slope);
            nor.setXYZ(i, 0, slope, slope);
            continue;
          }
          const a = Math.min(s, arc) / roll;
          p.setXYZ(i, p.getX(i) + len / 2, yt - roll + Math.sin(a) * (roll + 0.1), zBody - roll + Math.cos(a) * (roll + 0.1) - Math.max(0, s - arc));
          nor.setXYZ(i, 0, Math.sin(a), Math.cos(a));
        }
        group.add(new THREE.Mesh(g, reg.mat(ink(t))));
      }
    }
    // The names and marks printed or lit on the edge.
    for (const e of (c.look && EDGES[c.look]) || []) {
      const text = e.s?.replace('{family}', c.family ?? '').replace('{chip}', c.chip ?? '').trim();
      if (!e.d && !text) continue;
      if ((e.wrap && roll) || (e.fans && e.fans !== (c.fans < 3 ? 2 : 3)) || (e.of && !c.family?.startsWith(e.of)) || (e.chip && (e.chip[0] === '!' ? e.chip.slice(1) === c.chip : e.chip !== c.chip))) continue;
      const w = e.w * len;
      // Between the shroud's lower edge under this name and the front.
      const cover = T ? Math.min(...[-0.5, -0.25, 0, 0.25, 0.5].map((k) => coverAt(T, Math.min(1, Math.max(0, e.x + e.w * k))))) : 0;
      const half = e.tall ? (th * e.tall) / 2 : 6;
      const [z0, z1] = e.v && (T || c.fe) ? [th * (1 - e.v) - half, th * (1 - e.v) + half] : T ? [Math.min(th * (1 - cover) + 1, th - 13), th - 4] : band;
      const tall = z1 - z0;
      let up = 0.08;
      if (T?.bar || T?.sign || T?.frame) up = 0.66;
      if (T?.rail && !T.railDark && (e.v ?? 0) > 0.7) up = 0.18;
      for (const q of T?.pieces ?? []) if (e.x > Math.min(...q.p.map(([x]) => x)) && e.x < Math.max(...q.p.map(([x]) => x))) up = Math.max(up, (q.up ?? 0.7) + 0.08);
      if (e.plate) {
        const [wide, zm] = [(w * e.plate) / 2, (z0 + z1) / 2];
        const solidOne = !!T?.lattice;
        pile.add(solidOne ? skin : reg.mat({ color: '#9fb4c8', metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.4 }), upright([[e.x * len - wide + (solidOne ? 0 : 7), zm - 5.5], [e.x * len + wide - (solidOne ? 0 : 7), zm - 5.5], [e.x * len + wide, zm + 5.5], [e.x * len - wide, zm + 5.5]], h - 0.6, h + 0.9));
        up = 0.98;
      }
      if (e.strip) {
        pile.add(paint({ col: e.strip, fin: 'metal' }), upright([[Math.max(3, e.x * len - w / 2 - 5), z0], [e.x * len + w / 2 + 5, z0], [e.x * len + w / 2 + 5 + tall * 0.6, z1], [Math.max(3, e.x * len - w / 2 - 5), z1]], h - 0.6, h + 0.8));
        up = 0.88;
      }
      const lit = !!e.lit && !!light;
      const colour = lit ? '#ffffff' : (e.ink ?? (c.white ? '#4a4e56' : '#dfe2e6'));
      const t = picture(w, tall, 10, (g) => {
        if (e.d) {
          const k = e.full ? w / 2 : w > tall * 1.4 ? Math.min(w / 2, tall) : Math.min(w, tall) / 2;
          g.translate(w / 2, tall / 2);
          g.scale(k, k);
          e.d(g, colour);
        } else words(g, text!, w / 2, tall / 2, w * 0.98, colour, e, tall * 0.62);
      }, reg);
      if (!t) continue;
      const g = reg.geo(new THREE.PlaneGeometry(w, tall));
      let m: THREE.Material;
      if (lit) {
        // The letters cut the shape out; the light's own colours run through them.
        t.channel = 1;
        const uv = g.getAttribute('uv') as THREE.BufferAttribute;
        g.setAttribute('uv1', uv.clone());
        for (let i = 0; i < uv.count; i++) uv.setX(i, (e.x * len + (uv.getX(i) - 0.5) * w + h * 0.4) / HUE_MM);
        m = reg.mat({ ...ink(t), emissive: light!.emissive, emissiveMap: light!.emissiveMap, emissiveIntensity: light!.emissiveIntensity });
      } else m = reg.mat(ink(t));
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(e.x * len, h + up, (z0 + z1) / 2);
      group.add(mesh);
    }
  }

  pile.into(group, reg);
  trim.into(group, reg, false);
  return { group, rotors };

  /** The line's backplate drawing read into the card's own mm. */
  function readBack() {
    let [x0, y0, x1, y1] = B.box;
    let [kx, ky, k] = [1, 1, 1];
    const from = (...b: Back['box']) => {
      [x0, y0, x1, y1] = b;
      [kx, ky] = [len / (x1 - x0), (yt - yb) / (y1 - y0)];
      k = Math.min(kx, ky);
    };
    from(...B.box);
    const at = ([x, y]: Pt): Pt => [(x - x0) * kx, yb + (y - y0) * ky];
    /** The same point in the printing, which starts at the slot edge. */
    const on = (p: Pt): Pt => [at(p)[0], at(p)[1] - yb];
    const shade = (col: string) => {
      if (!c.white || B.pale) return col;
      const { s, l } = new THREE.Color(col).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
      return s > 0.3 ? col : l > 0.5 ? '#4a4e56' : '#aeb2b9';
    };
    const windows: Pt[][] = [];
    const slots: Pt[][] = [];
    const screws: { x: number; y: number; z: number; washer?: string }[] = [];
    /** Where words are printed: middle and half size. */
    const printed: [number, number, number, number][] = [];
    const springs: Spring[] = [];
    const raised: { p: Pt[]; paint: Paint }[] = [];
    const prints: ((g: CanvasRenderingContext2D) => void)[] = [];
    const over: ((g: CanvasRenderingContext2D) => void)[] = [];
    let fan: { x: number; y: number; r: number } | null = null;
    let to = prints;
    const pen: BackPen = {
      fans: c.fans,
      len,
      family: c.family ?? '',
      chip: c.chip ?? '',
      from,
      window: (...p) => void windows.push(p.map(at)),
      slot: (...p) => void slots.push(p.map(at)),
      screws: (list, washer) => screws.push(...list.map(at).map(([x, y]) => ({ x, y, z: 0, washer }))),
      spring: (a, b, d, e, colour = '#2b2c30') => {
        const [[p, q], [u, v]] = [at([a, b]), at([d, e])];
        // A chip's bracket doesn't shrink with a short card, so its width follows the height too.
        const hx = Math.max((u - p) / 2, Math.min(((d - a) / 2) * ky * 0.85, (p + u) / 2 - 4));
        springs.push({ x: (p + u) / 2, y: (q + v) / 2, hx, hy: (v - q) / 2, colour });
      },
      fan: (x, y, rad) => {
        const [fx, fz] = at([x, y]);
        fan = { x: fx, y: fz, r: Math.min(rad * k, len - fx - 4, yt - fz - 4, fz - yb - 4) };
      },
      raise: (col, fin, ...p) => void raised.push({ p: p.map(at), paint: { col, fin } }),
      // The printing is drawn later, so its places are worked out now, while this photo's box holds.
      poly: (col, ...p) => {
        const q = p.map(on);
        to.push((g) => {
          g.fillStyle = shade(col);
          g.beginPath();
          for (const [x, y] of q) g.lineTo(x, y);
          g.fill();
        });
      },
      line: (col, w, ...p) => {
        const q = p.map(on);
        const lw = w * k;
        to.push((g) => {
          g.strokeStyle = shade(col);
          g.lineWidth = lw;
          g.beginPath();
          for (const [x, y] of q) g.lineTo(x, y);
          g.stroke();
        });
      },
      text: (t, x, y, w, col, o) => {
        const [px, py] = on([x, y]);
        // Upright words keep to the height scale, so they still fill a short card's edge.
        const size = w * (Math.abs(o?.rot ?? 0) === 90 ? ky : k);
        const [long, deep] = [size / 2 + 3, size / Math.max(3, t.length) + 3];
        printed.push(Math.abs(o?.rot ?? 0) === 90 ? [px, py, deep, long] : [px, py, long, deep]);
        to.push((g) => words(g, t, px, py, size, shade(col), o));
      },
      mark: (d: Draw, x, y, size, col) => {
        const [px, py] = on([x, y]);
        const half = (size * k) / 2;
        to.push((g) => {
          g.save();
          g.translate(px, py);
          g.scale(half, half);
          d(g, shade(col));
          g.restore();
        });
      },
      over: () => void (to = over),
    };
    B.draw(pen);
    // A gap in the edge where the power plug sits, unless the plate covers it.
    const gap = typeof B.gap === 'function' ? B.gap(c.chip ?? '') : B.gap;
    const notch: [number, number, number, number?] | null = B.closed || c.fe || L.plug.hidden || h < 90 ? null : gap ? gap[2] === 0 ? null : [gap[0] * len, gap[1] * len, gap[2] * (yt - yb), gap[3]] : [plugX - plugW / 2 - 4, plugX + plugW / 2 + 4, 13];
    const clear = (p: Pt[]) => !notch || p.every(([x, y]) => x < notch[0] - 1 || x > notch[1] + 1 || y < yt - notch[2] - 1.5);
    return { windows, slots: slots.filter(clear), screws: screws.filter((q) => clear([[q.x - 3, q.y + 3], [q.x + 3, q.y + 3]])), springs, raised, prints, over, notch, words: printed, fan: fan as { x: number; y: number; r: number } | null };
  }

  /** One of the two big openings of a Founders Edition, its inner corners cut away towards the middle. */
  function feOpening(right: boolean, m: number): Pt[] {
    const [edge, inner] = [len * FE_X[0], len * FE_X[1]];
    const p: Pt[] = plate(m, 60, yb + m, yt - m, [{ round: 9 }, 0, 0, { round: 9 }]);
    const left = p.filter(([x]) => x < 40);
    const lowEnd = left.filter(([, y]) => y < fy).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const highEnd = left.filter(([, y]) => y >= fy).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    // The slanted sides meet the long ones and the blunt tip in soft corners.
    const corner = (a: Pt, b: Pt, c: Pt, k: number): Pt[] => {
      const to = (q: Pt): Pt => {
        const l = Math.hypot(q[0] - b[0], q[1] - b[1]);
        return [b[0] + ((q[0] - b[0]) * k) / l, b[1] + ((q[1] - b[1]) * k) / l];
      };
      const [u, v] = [to(a), to(c)];
      return [0, 0.25, 0.5, 0.75, 1].map((t) => [(1 - t) ** 2 * u[0] + 2 * t * (1 - t) * b[0] + t * t * v[0], (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * b[1] + t * t * v[1]]);
    };
    const [a, b, c, d]: [Pt, Pt, Pt, Pt] = [[edge, yb + m], [inner, fy - 6], [inner, fy + 6], [edge, yt - m]];
    const q: Pt[] = [...lowEnd, ...corner([20, yb + m], a, b, 9), ...corner(a, b, c, 5), ...corner(b, c, d, 5), ...corner(c, d, [20, yt - m], 9), ...highEnd];
    return right ? q.map(([x, y]): Pt => [len - x, y]).reverse() : q;
  }

  /** Founders Edition: a thin metal frame round two bays, crossing in the middle, black plates between and round the fans. */
  function founders() {
    const m = len / 2;
    const [edge, inner] = [len * FE_X[0], len * FE_X[1]];
    const black = paint({ col: '#1a1b1e', fin: 'coated' });
    const bays = [feOpening(false, FE_RIM), feOpening(true, FE_RIM)];
    pile.add(paint(bodyP), solid({ outer: outline, holes: [] }, sinkTop, th - 0.6, { bevel: 1.4, round: true, slots: bays }));
    for (const b of bays) for (const q of cutRound(b, xs.map((x) => ({ x, y: fy, r: r + 1.6 })))) pile.add(black, solid(q, th - 6, th - 3, { bevel: 0.25 }));
    // The middle: black above and below the crossing, on the front, the back and round both long edges.
    const slant = (inner - edge) / (fy - 6 - yb - FE_RIM);
    const side = (y: number) => edge + (y - yb - FE_RIM) * slant + FE_BAND * Math.hypot(1, slant);
    const tip = (m - side(yb)) / slant + yb - fy;
    const half: Pt[] = [[side(yb), -(fy - yb) - 0.15], ...[0, 0.25, 0.5, 0.75, 1].map((t): Pt => {
      const [x0, y0] = [side(fy + tip - 9), tip - 9];
      return [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * m + t * t * (len - x0), (1 - t) ** 2 * y0 + 2 * t * (1 - t) * tip + t * t * y0];
    }), [len - side(yb), -(fy - yb) - 0.15]];
    const lower = half.map(([x, y]): Pt => [x, fy + y]).reverse();
    const upper = half.map(([x, y]): Pt => [x, fy - y]);
    for (const p of [lower, upper]) pile.add(black, solid({ outer: p, holes: [] }, th - 3, th - 0.4, { bevel: 0.5 }), solid({ outer: p, holes: [] }, -0.25, 1.5, { bevel: 0.2 }));
    const [a, b] = [side(yb), len - side(yb)];
    const socket = quad(plugX - plugW / 2 - 1.6, plugX + plugW / 2 + 1.6, BACK + 2.4, BACK + 15);
    // Two long grooves beside the power socket.
    const grooves = [0.36, 0.56].map((v) => plate(a + 5, plugX - plugW / 2 - 6, th * v - 1.3, th * v + 1.3, [{ round: 1.2 }, { round: 1.2 }, { round: 1.2 }, { round: 1.2 }]));
    pile.add(black, upright(quad(a, b, 0.4, th - 1.2), h - 1, h + 0.2, [socket, ...grooves], 0.2), upright(quad(a, b, 0.4, th - 1.2), yb - 0.2, yb + 1));
    pile.add(dark, upright(quad(a + 3, plugX - plugW / 2 - 4, th * 0.3, th * 0.62), h - 2.4, h - 1.6));
    // The light runs along the inside of each bay, round its tip.
    for (const s of [-1, 1]) {
      const at = (t: number, up: number): Pt => [m + s * (m - inner + 0.7 + t * (inner - edge)), fy + up * (6 + t * (fy - 6 - yb - FE_RIM))];
      pile.add(lens, solid({ outer: ribbon([at(0.66, 1), at(0, 1), at(0, -1), at(0.66, -1)], 1.3), holes: [] }, th - 2.8, th - 0.5, { bevel: 0.1 }));
    }
    for (const x of xs) pile.add(paint({ col: '#141518', fin: 'gloss' }), turned([[r + 2, th - 4], [r + 1.9, th - 2.7], [r + 1.5, th - 2.2], [r + 1, th - 2.5], [r - 0.2, th - 4.5], [r - 0.4, sinkTop]], 72).translate(x, fy, 0));
    // The chip's name on the frame's lower left arm.
    const t = c.chip ? picture(26, 4, 12, (g) => words(g, `RTX ${c.chip}`, 13, 2, 17, '#1b1b1c', { style: '600' }), reg) : null;
    if (t) {
      const name = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(26, 4)), reg.mat(ink(t)));
      const y = yb + FE_RIM + 0.27 * (fy - 6 - yb - FE_RIM);
      name.rotation.z = Math.atan(1 / slant);
      name.position.set(side(y) - (FE_BAND / 2) * Math.hypot(1, slant), y, th - 0.5);
      group.add(name);
    }
  }
}

interface Spring {
  x: number;
  y: number;
  /** Half its width and height. */
  hx: number;
  hy: number;
  colour: string;
}
/** The sprung bracket's X: a block with an arm to each corner, grown by d. */
function spring({ x, y, hx, hy }: Spring, d: number): Pt[] {
  const [bw, bh] = [hx * 0.6, hy * 0.58];
  const arm: Pt[] = [[bw + d, bh * 0.62], [hx + d, hy - 6.5 - d * 0.4], [hx + d, hy - 1.5], [hx - 1.5, hy + d], [hx - 6.5 - d * 0.4, hy + d], [bw * 0.62, bh + d]];
  const at = (sx: number, sy: number) => arm.map(([a, b]): Pt => [x + a * sx, y + b * sy]);
  return [...at(1, 1), ...at(-1, 1).reverse(), ...at(-1, -1), ...at(1, -1).reverse()];
}
/** How far the sides of the gap lean in: a wide, deep one has slanted ends, unless the line gives its own. */
const leanOf = (d: number) => (d > 16 ? d * 0.55 : 3);
/** The gap itself, up past the top edge. */
const gapOf = (top: number, xa: number, xb: number, d: number, lean = leanOf(d)): Pt[] => [[xa + lean, top - d], [xb - lean, top - d], [xb, top + 1], [xa, top + 1]];
/** An outline (anticlockwise) with a gap cut into its top edge from xa to xb, d deep. */
function notched(p: Pt[], xa: number, xb: number, d: number, lean = leanOf(d)): Pt[] {
  const top = Math.max(...p.map(([, y]) => y));
  const mid = (top + Math.min(...p.map(([, y]) => y))) / 2;
  const out = p.filter(([x, y]) => y < mid || x < xa || x > xb);
  let i = -1;
  out.forEach(([x, y], k) => {
    if (y >= mid && x >= xb && (i < 0 || x < out[i]![0])) i = k;
  });
  if (i < 0) return p;
  const next = out[(i + 1) % out.length]!;
  out.splice(i + 1, 0, [xb, out[i]![1]], [xb - lean, top - d], [xa + lean, top - d], [xa, next[1]]);
  return out;
}

/** A countersunk screw head standing on y = 0: a shallow domed disc with a cross cut into it. */
function screw(r: number): THREE.BufferGeometry[] {
  return [new THREE.CylinderGeometry(r * 0.82, r, 0.5, 20), new THREE.TorusGeometry(r * 0.42, r * 0.16, 6, 6).rotateX(Math.PI / 2).translate(0, 0.25, 0)];
}

/** The air holes in the bracket: rounded bars, PNY's field of triangles, or ASRock's slanted slots. */
export type BracketVents = 'none' | 'weave' | 'bars' | 'triangles' | 'slanted';
export const ventsFor = (look: GpuLookId | null): BracketVents => (look === 'fe' ? 'none' : look?.startsWith('sapphire-nitro-7') || look?.startsWith('zotac') ? 'weave' : look?.startsWith('pny') ? 'triangles' : look?.startsWith('asrock') ? 'slanted' : 'bars');

/** Lines with a black slot bracket; the others have bare steel. */
export const blackBracket = (look: GpuLookId | null): boolean => look === 'fe' || !!look?.startsWith('pny') || !!look?.startsWith('sapphire-nitro-7');

/**
 * The slot bracket at the rear, in the card's frame but starting at x = 0: a steel plate with vent slots, the display
 * outputs beside the board and the forked foot. `z0` to `z1` is the width of the case slots it covers.
 */
export function gpuBracket(o: { z0: number; z1: number; y0: number; y1: number; black: boolean; vents?: BracketVents }, reg: GpuRegistry): THREE.Group {
  const g = new THREE.Group();
  const pile = new Pile();
  const steel = reg.mat({ color: o.black ? '#2b2c30' : '#aeacaa', metalness: 0.85, roughness: 0.34 });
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
  const fixings: Pt[] = [];
  if (z1 - v0 > 8) {
    const v1 = z1 - 4;
    if (o.vents === 'none') fixings.push([y0 + 7, z1 - 5], [y1 - 7, z1 - 5], [y0 + 4, zp - 1], [y1 - 5, zp - 1]);
    else if (o.vents === 'triangles') {
      // Rows of small triangles, pointing up and down in turn.
      const size = 4.4;
      for (let v = v0, j = 0; v + size < v1 + 0.6; v += size + 1.3, j++)
        for (let y = y0 + 9, i = 0; y + size < y1 - 6; y += size * 0.5 + 1.4, i++) {
          const up = (i + j) % 2 === 0;
          slots.push(up ? [[y, v], [y + size, v], [y + size / 2, v + size]] : [[y + size / 2, v], [y + size, v + size], [y, v + size]]);
        }
    } else if (o.vents === 'weave') {
      // Two rows of slanted bars, leaning one way and then the other, three at a time.
      const tall = (v1 - v0 - 2) / 2;
      for (const v of [v0, v0 + tall + 2])
        for (let y = y0 + 8, i = 0; y + 4 + tall * 0.8 < y1 - 5; i++) {
          const lean = tall * 0.8;
          const [a, b] = i % 2 ? [0, lean] : [lean, 0];
          for (let k = 0; k < 2 && y + 3.4 + lean < y1 - 5; k++, y += 5.4) slots.push([[y + a, v], [y + a + 3.4, v], [y + b + 3.4, v + tall], [y + b, v + tall]]);
          y += lean + 1;
        }
    } else if (o.vents === 'slanted') {
      const lean = Math.min(9, (v1 - v0) * 0.5);
      for (let y = y0 + 9; y + 5 + lean < y1 - 5; y += 9) slots.push([[y, v0], [y + 5, v0], [y + 5 + lean, v1], [y + lean, v1]]);
    } else {
      // Rounded bars, with a screw into the shroud where one is missed out.
      const pitch = 9.2;
      const count = Math.floor((y1 - y0 - 17) / pitch);
      const c = 1;
      for (let i = 0; i < count; i++) {
        const a = y0 + 9 + i * pitch;
        const b = a + 6.4;
        if (i === 1 || i === count - 2) fixings.push([a + 3.2, (v0 + v1) / 2]);
        else slots.push([[a + c, v0], [b - c, v0], [b, v0 + c], [b, v1 - c], [b - c, v1], [a + c, v1], [a, v1 - c], [a, v0 + c]]);
      }
    }
  }
  const foot: Pt[] = [];
  for (let z = z1; z - 14 > z0 - 2; z -= 20.32) foot.push([y0 + 3, z], [y0 - 5, z - 2], [y0 - 5, z - 7], [y0 + 1, z - 8.5], [y0 - 5, z - 10], [y0 - 5, z - 15], [y0 + 3, z - 17]);
  pile.add(steel, flat([[y1, z0], [y1, z1], ...foot.filter(([, z]) => z >= z0), [y0 + 3, z0]], 0, T, slots));
  for (const [y, z] of fixings) pile.add(dark, ...screw(2.4).map((q) => q.rotateZ(Math.PI / 2).translate(-0.1, y, z)));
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
