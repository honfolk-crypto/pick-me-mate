/**
 * Motherboards drawn from a measured layout (moboLayout.ts): every heatsink and cover in its own outline, and every
 * socket, slot, plug, header and capacitor where it sits on the real board, all wearing the maker's straight-on photo
 * (boardPhotos.ts). Until the photo is there the same shapes show in plain colours.
 *
 * Local frame, in mm: x from the rear I/O edge, y down the board (drawn at three.js -y), z off the board's face.
 * One photo and one material serve the whole board. Low parts are merged into one mesh; tall ones stay separate, so
 * the fit tests see their real outline.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { fins, headerPins, HOLLOW, plugKind, PORT_OUT, powerPlug, rearPorts, sataBlock, sataUp, shroud, usbC, slab, STEEL, underside, upright, type Bit } from './moboDetail';
import { REAR_VIEW, type MoboLayout, type Pt } from './moboLayout';
import { lightMask, quiet, shinesUnder, SPREAD } from './moboLight';
import type { MoboRegistry } from './moboStyles';

export interface TracedInput {
  layout: MoboLayout;
  photo: HTMLImageElement | null;
  /** The maker's picture of the rear ports, for boards that have one. */
  rear?: HTMLImageElement | null;
  w: number;
  h: number;
  /** Socket type from the catalogue (AM5, AM4, LGA1700, LGA1851). */
  sk: string;
  cpu: boolean;
  /** An M.2 drive is picked: shown where the board's first M.2 slot has no cover. */
  ssd: boolean;
  /** Screw holes through the board (boardHoles.ts). */
  holes?: readonly (readonly [number, number])[];
}

/** Room round the board in the photo, mm (layouts can say otherwise). */
const MARGIN = 8;
export const SLOT_LEN = { 16: 89, 4: 39, 1: 25 } as const;

const bbox = (p: Pt[]) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const rect = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Where the photo shows a point of the board that stands z off it: things nearer the camera look spread out, or lean. */
function seenAt(L: MoboLayout, w: number, h: number) {
  const [cx, cy] = L.cam ?? [w / 2, h / 2];
  const [kx, ky] = L.shift ?? [0, 0];
  return ([x, y]: Pt, z: number): Pt => {
    const s = 1 / (1 - L.k * z);
    return [(x - cx) * s + cx + kx * z, (y - cy) * s + cy + ky * z];
  };
}

/** The photo without the tall parts, which reach over the board beside them in it: plain circuit board there. */
function boardFace(img: HTMLImageElement | HTMLCanvasElement, L: MoboLayout, w: number, h: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height];
  const g = cv.getContext('2d');
  if (!g) return cv;
  g.drawImage(img, 0, 0);
  const M = L.m ?? MARGIN;
  const px = cv.width / (w + M * 2);
  g.fillStyle = g.strokeStyle = L.pcb;
  g.lineWidth = 1.5 * px;
  g.lineJoin = 'round';
  const at = seenAt(L, w, h);
  const hide = (p: Pt[], z: number) => {
    // Swept from the board up to its top.
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      for (const q of p) {
        const [x, y] = at(q, (z * i) / 4);
        g.lineTo((x + M) * px, (y + M) * px);
      }
      g.closePath();
      g.fill();
      g.stroke();
    }
  };
  for (const v of L.covers) hide(v.p, v.h);
  for (const [x, y, a, b, z] of L.boxes) if (z >= 7) hide(rect(x, x + a, y, y + b), z);
  for (const [x, y, r, z] of L.rounds) if (z > 6) hide(Array.from({ length: 16 }, (_, i): Pt => [x + r * Math.cos((i * Math.PI) / 8), y + r * Math.sin((i * Math.PI) / 8)]), z);
  return cv;
}

/** Each photo's worked-out copies, kept with it: the viewer redraws the board on every change to the build. */
const copies = new WeakMap<HTMLImageElement, { lit?: HTMLCanvasElement; face?: HTMLCanvasElement; under?: HTMLCanvasElement; quiet?: HTMLCanvasElement }>();
const kept = (img: HTMLImageElement, k: 'lit' | 'face' | 'under' | 'quiet', make: () => HTMLCanvasElement) => {
  const c = copies.get(img) ?? {};
  copies.set(img, c);
  return (c[k] ??= make());
};

/** What a piece of the board wears: the photo, the photo without its tall parts, the painted underside, the rear ports' picture, the light, or a plain "colour:metalness:roughness". */
type Skin = 'photo' | 'plastic' | 'face' | 'under' | 'rear' | 'lit' | `#${string}`;
type Rows = [x0: number, x1: number, y0: number, y1: number][];
type Tall = { x0: number; x1: number; y0: number; y1: number; z: number };
interface Shapes {
  /** `rows`: what the piece really covers, where it isn't a plain rectangle. */
  pieces: { g: THREE.BufferGeometry; m: Skin; rows?: Rows }[];
  tall: Tall[];
}
/** An outline as rows of rectangles, 5 mm high at most: a cover with a cut-off corner doesn't fill its whole box. */
function rowsOf(p: Pt[]): Rows {
  const b = bbox(p);
  const n = Math.ceil((b.y1 - b.y0) / 5);
  const out: Rows = [];
  for (let i = 0; i < n; i++) {
    const [ya, yb] = [b.y0 + ((b.y1 - b.y0) * i) / n, b.y0 + ((b.y1 - b.y0) * (i + 1)) / n];
    const xs: number[] = [];
    p.forEach(([x0, y0], j) => {
      const [x1, y1] = p[(j + 1) % p.length]!;
      if (Math.max(y0, y1) < ya || Math.min(y0, y1) > yb) return;
      const at = (y: number) => (y0 === y1 ? x0 : x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
      const [lo, hi] = [Math.max(ya, Math.min(y0, y1)), Math.min(yb, Math.max(y0, y1))];
      xs.push(...(y0 === y1 ? [x0, x1] : [at(lo), at(hi)]));
    });
    if (xs.length) out.push([Math.min(...xs), Math.max(...xs), ya, yb]);
  }
  return out;
}

/** The space a part of the board takes up, as boxes: its measured outline where it has one, or else its own box. */
export function boardBoxes(o: THREE.Object3D): THREE.Box3[] {
  const b = new THREE.Box3().setFromObject(o);
  const rows = o.userData.rows as Rows | undefined;
  if (!rows) return [b];
  const at = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  return rows.map(([x0, x1, y0, y1]) => new THREE.Box3(new THREE.Vector3(at.x + x0, at.y - y1, b.min.z), new THREE.Vector3(at.x + x1, at.y - y0, b.max.z)));
}

/** Each board's shapes, worked out once: the same board is drawn again on every change to the build. */
const shapes = new WeakMap<MoboLayout, Map<string, Shapes>>();

export function tracedMobo(c: TracedInput, reg: MoboRegistry) {
  const L = c.layout;
  const key = `${c.w}:${c.h}:${c.sk}:${c.cpu}:${c.ssd}:${!!c.photo}:${!!c.rear}`;
  const known = shapes.get(L) ?? new Map<string, Shapes>();
  shapes.set(L, known);
  const s = known.get(key) ?? shape(c);
  known.set(key, s);

  const group = new THREE.Group();
  /** One texture for each picture, however many skins wear it: a board photo takes some 25 MB of graphics memory. */
  const pictures = new Map<HTMLImageElement | HTMLCanvasElement, THREE.Texture>();
  const picture = (src: HTMLImageElement | HTMLCanvasElement) => {
    const had = pictures.get(src);
    if (had) return had;
    const t = reg.tex(new THREE.Texture(src));
    pictures.set(src, t);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  /** Its grooves, fins, screws and printing catch the light: what is dark in the photo lies deeper. */
  const relief = (map: THREE.Texture, bumpScale: number) => ({ map, bumpMap: map, bumpScale });
  const made = new Map<Skin, THREE.Material>();
  const M = L.m ?? MARGIN;
  const at = seenAt(L, c.w, c.h);
  const lights = L.lit || L.covers.some((v) => v.light);
  // Pale metal shows its fine grain too; at full depth that looks like sandpaper from the side.
  const depth = L.covers.filter((v) => new THREE.Color(v.c).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace).l > 0.5).length * 2 > L.covers.length ? 0.4 : 1.1;
  const plain = () => (lights ? kept(c.photo!, 'quiet', () => quiet(c.photo!, L, c.w, M, at)) : c.photo!);
  const material = (m: Skin): THREE.Material => {
    const img = c.photo;
    // Part metal: black parts then keep their black in the studio's light, and bare metal shines in its own colour.
    if (m === 'photo') return reg.mat({ ...relief(picture(plain()), depth), metalness: 0.45, roughness: 0.46 });
    // Matt, or a black slot turns grey in the light from the side.
    if (m === 'plastic') return reg.mat({ ...relief(picture(plain()), 0.8), metalness: 0, roughness: 0.85 });
    if (m === 'face') return reg.mat({ ...relief(picture(kept(img!, 'face', () => boardFace(plain(), L, c.w, c.h))), 0.5), metalness: 0.3, roughness: 0.55 });
    if (m === 'under') return reg.mat({ map: picture(kept(img!, 'under', () => underside(L, c.w, c.h, c.holes ?? []))), metalness: 0.1, roughness: 0.55 });
    if (m === 'rear') return reg.mat({ map: picture(c.rear!), alphaTest: 0.5, metalness: 0, roughness: 0.9 });
    if (m === 'lit') {
      const lit = reg.light() as THREE.MeshStandardMaterial;
      if (img) {
        const mask = reg.tex(new THREE.Texture(kept(img, 'lit', () => lightMask(img, L, c.w, c.h, M, at))));
        mask.channel = 1;
        mask.needsUpdate = true;
        lit.alphaMap = mask;
        lit.transparent = true;
        lit.depthWrite = false;
      }
      return lit;
    }
    const [color, metalness, roughness] = m.split(':');
    return reg.mat({ color, metalness: Number(metalness), roughness: Number(roughness) });
  };
  for (const { g, m, rows } of s.pieces) {
    if (!made.has(m)) made.set(m, material(m));
    const o = new THREE.Mesh(reg.geo(g), made.get(m));
    o.castShadow = true;
    o.receiveShadow = true;
    if (rows) o.userData.rows = rows;
    group.add(o);
  }
  const heightAt = (x0: number, x1: number, y0: number, y1: number) =>
    s.tall.reduce((z, t) => (t.x1 > x0 && t.x0 < x1 && t.y1 > y0 && t.y0 < y1 ? Math.max(z, t.z) : z), 0);
  return { group, heightAt };
}

/** Works out the board's shapes, and what each wears. */
function shape(c: TracedInput): Shapes {
  const L = c.layout;
  const { w, h } = c;
  const M = L.m ?? MARGIN;
  const pieces: Shapes['pieces'] = [];
  const tall: Tall[] = [];
  const mat = (color: string, metalness = 0.1, roughness = 0.6) => `${color}:${metalness}:${roughness}` as Skin;
  /** What a part wears: the photo, or its own colour while there is none. */
  const skin = (col: string): Skin => (c.photo ? 'photo' : mat(col, 0.3, 0.55));

  const merged = new Map<Skin, THREE.BufferGeometry[]>();
  const put = (m: Skin, g: THREE.BufferGeometry) => {
    const q = g.index ? g.toNonIndexed() : g;
    if (q !== g) g.dispose();
    merged.set(m, [...(merged.get(m) ?? []), q]);
  };
  /** Tall details of one height share a mesh per colour too, which remembers the floor space of each. */
  const mergedTall = new Map<string, { m: Skin; list: THREE.BufferGeometry[]; rows: Rows }>();
  const putTall = (bits: Bit[], z: number, at: Rows[number]) => {
    const [x0, x1, y0, y1] = at;
    if (z > 8) tall.push({ x0, x1, y0, y1, z });
    const seen = new Set<string>();
    for (const [m, g] of bits) {
      const q = g.index ? g.toNonIndexed() : g;
      if (q !== g) g.dispose();
      if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position!.count * 2), 2));
      const k = `${m}|${z}`;
      const e = mergedTall.get(k) ?? { m, list: [], rows: [] };
      mergedTall.set(k, e);
      e.list.push(q);
      if (!seen.has(k)) e.rows.push(at);
      seen.add(k);
    }
  };
  const mesh = (g: THREE.BufferGeometry, m: Skin, rows?: Rows) => {
    pieces.push({ g, m, rows });
  };
  const at = seenAt(L, w, h);
  /** Lay the photo over a shape: each point wears what the camera saw there, at its own height. */
  const wear = (g: THREE.BufferGeometry, name = 'uv') => {
    const pos = g.attributes.position!;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const [x, y] = at([pos.getX(i), -pos.getY(i)], pos.getZ(i));
      uv[i * 2] = (x + M) / (w + M * 2);
      uv[i * 2 + 1] = 1 - (y + M) / (h + M * 2);
    }
    g.setAttribute(name, new THREE.BufferAttribute(uv, 2));
    return g;
  };
  /** Split a shape into what a camera above it sees, which wears the photo, and its sides in their own colour. */
  const dress = (g0: THREE.BufferGeometry, col: string, solo: boolean, rows?: Rows, matt = false) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (g !== g0) g0.dispose();
    const pos = g.attributes.position!.array;
    const nor = g.attributes.normal!.array;
    const plastic = matt && new THREE.Color(col).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace).l < 0.3;
    const part = { top: { p: [] as number[], n: [] as number[] }, side: { p: [] as number[], n: [] as number[] } };
    for (let i = 0; i < pos.length; i += 9) {
      const nz = nor[i + 2]!;
      if (nz < -0.5) continue; // Lies on the board.
      const t = nz > 0.3 ? part.top : part.side;
      for (let j = i; j < i + 9; j++) (t.p.push(pos[j]!), t.n.push(nor[j]!));
    }
    g.dispose();
    for (const [t, m] of [[part.top, plastic && c.photo ? 'plastic' : skin(col)], [part.side, plastic ? mat(col, 0, 0.85) : mat(col, 0.35, 0.5)]] as const) {
      if (!t.p.length) continue;
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
      q.setAttribute('normal', new THREE.Float32BufferAttribute(t.n, 3));
      wear(q);
      if (solo) mesh(q, m, rows);
      else put(m, q);
    }
  };
  /** An upright shape from an outline, z0 to z1, with its top edge taken off. */
  const block = (p: Pt[], z0: number, z1: number, col: string, solo = z1 > 8, edge = 0.7, matt = false) => {
    const q = bbox(p);
    const bev = Math.min(edge, (z1 - z0) * 0.3, Math.min(q.x1 - q.x0, q.y1 - q.y0) * 0.12);
    const shape = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, -y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0 - bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: edge > 1 ? 3 : 1, curveSegments: 1 });
    // Press the bevel at the foot flat, and leave out what lies on the board.
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.max(0, pos.getZ(i)) + z0);
    const rows = solo ? rowsOf(p) : undefined;
    if (z1 > 8) for (const [x0, x1, y0, y1] of rows ?? rowsOf(p)) tall.push({ x0, x1, y0, y1, z: z1 });
    dress(g, col, solo, rows, matt);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, col: string, own?: Skin) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2);
    if (z1 > 8) tall.push({ x0, x1, y0, y1, z: z1 });
    if (!own) dress(g, col, z1 > 8, undefined, true);
    else if (z1 > 8) mesh(g, own);
    else put(own, g);
  };
  const round = (x: number, y: number, r: number, z: number, col: string) => {
    const g = new THREE.CylinderGeometry(r, r, z, 18);
    g.rotateX(Math.PI / 2);
    g.translate(x, -y, z / 2);
    dress(g, col, false);
  };

  // ----- circuit board -----
  const outline = rounded([[0, 0], ...(L.edge ?? ([[w, 0], [w, h]] as Pt[])), [0, h]], 2.5);
  const holes = c.holes ?? [];
  {
    const drill = holes.map(([x, y]) => Array.from({ length: 16 }, (_, i): Pt => [x + 2 * Math.cos((i / 8) * Math.PI), y + 2 * Math.sin((i / 8) * Math.PI)]));
    const pcb = upright(outline, -2, 0, drill);
    const pos = pcb.attributes.position!.array;
    const nor = pcb.attributes.normal!.array;
    const part = { face: [] as number[], under: [] as number[], edge: [] as number[] };
    for (let i = 0; i < pos.length; i += 9) part[nor[i + 2]! > 0.5 ? 'face' : nor[i + 2]! < -0.5 ? 'under' : 'edge'].push(...pos.slice(i, i + 9));
    pcb.dispose();
    for (const [k, m] of [['face', c.photo ? 'face' : skin(L.pcb)], ['under', c.photo ? 'under' : mat(L.pcb)], ['edge', mat(L.pcb)]] as const) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(part[k], 3));
      g.computeVertexNormals();
      if (k === 'under') g.setAttribute('uv', new THREE.Float32BufferAttribute(part.under.flatMap((v, i, a) => (i % 3 ? [] : [v / w, 1 + a[i + 1]! / h])), 2));
      else wear(g);
      pieces.push({ g, m });
    }
  }

  // ----- lights -----
  /** A lit area at height z, with room round it for its glow, which fades out before the edge. */
  const shine = (p: Pt[], z: number, room: number, x0: number) => {
    const b = bbox(p);
    const far = c.photo ? room : 0;
    const [lx, ly] = [[Math.max(x0, b.x0 - far), Math.min(w, b.x1 + far)], [Math.max(0, b.y0 - far), Math.min(h, b.y1 + far)]] as [Pt, Pt];
    if (lx[1] - lx[0] < 1 || ly[1] - ly[0] < 1) return;
    const g = new THREE.PlaneGeometry(lx[1] - lx[0], ly[1] - ly[0]).translate((lx[0] + lx[1]) / 2, -(ly[0] + ly[1]) / 2, z);
    wear(g, 'uv1');
    // The colours run across the board, one round of them every 160 mm.
    const [pos, uv] = [g.attributes.position!, g.attributes.uv!];
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - pos.getY(i) * 0.7) / 160, 0.5);
    put('lit', g);
  };
  for (const p of L.lit ?? []) shine(p, 0.2, 8, 0);

  // ----- heatsinks and covers -----
  for (const v of L.covers) {
    // Kept to the board: a real I/O cover reaches a few mm past its edge, into the case's rear opening.
    // It starts behind the plate its ports come through.
    const io0 = v.k === 'io' && L.ports?.length ? PORT_OUT : 0;
    const onBoard = (p: Pt[]) => p.map(([x, y]) => [Math.min(w, Math.max(io0, x)), Math.min(h, Math.max(0, y))] as Pt);
    const plate = Math.min(9, v.h * 0.28);
    const sides = v.k === 'vrm' && v.h >= 14 ? fins(onBoard(v.p), v.h, plate) : null;
    if (sides) {
      const g = mergeGeometries(sides, false)!;
      sides.forEach((q) => q.dispose());
      mesh(g, mat(v.c, 0.45, 0.45), rowsOf(onBoard(v.p)));
    }
    block(onBoard(v.p), sides ? v.h - plate : 0, v.h, v.c, true, v.k === 'io' || v.k === 'vrm' ? 2.2 : 1.2);
    for (const s of v.steps ?? []) if (s.h > v.h) block(onBoard(s.p), v.h - 0.1, s.h, v.c, true);
    for (const p of v.light ?? []) {
      const b = bbox(p);
      const under = shinesUnder(v, p);
      const [mx, my] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
      const over = (v.steps ?? []).filter((s) => inside(s.p, mx, my)).map((s) => s.h);
      // Light from under a cover lies on the board.
      if (under) shine(p, 0.2, SPREAD * 1.5, 0);
      else shine(p, Math.max(v.h, ...over) + 0.15, 8, io0);
    }
  }

  // ----- CPU socket -----
  const [sx, sy] = L.socket;
  const black = '#17181b';
  const steel = '#83868b';
  const am4 = c.sk === 'AM4';
  const intel = c.sk.startsWith('LGA');
  if (am4) {
    box(sx - 20.5, sx + 20.5, sy - 22, sy + 22, 0, 4, black);
    for (const s of [-1, 1]) box(sx - 34, sx + 34, sy + s * 46 - 6, sy + s * 46 + 6, 0, 6, black);
  } else {
    // A steel load plate with a window: the contacts (or, on some photos, the cover over them) lie lower in it.
    const [ox, oy] = intel ? [27, 34] : [28, 34];
    const [ix, iy] = intel ? [17.5, 21.5] : [18.5, 18.5];
    const corner = (x: number, y: number, q: number): Pt[] => [[sx - x + q, sy - y], [sx + x - q, sy - y], [sx + x, sy - y + q], [sx + x, sy + y - q], [sx + x - q, sy + y], [sx - x + q, sy + y], [sx - x, sy + y - q], [sx - x, sy - y + q]];
    dress(upright(corner(ox, oy, 3), 0, 4.2, [corner(ix, iy, 1.5)]), steel, false);
    if (!c.cpu) dress(upright(corner(ix, iy, 1.5), 0, 3), black, false);
    // The lever that holds it down, along the right-hand side.
    const rod = new THREE.CylinderGeometry(0.95, 0.95, oy * 1.75, 8).translate(sx + ox + 2.6, -sy, 3);
    put(STEEL, rod);
    put(STEEL, new THREE.CylinderGeometry(0.95, 0.95, 5, 8).rotateZ(Math.PI / 2).translate(sx + ox + 0.4, -(sy + oy * 0.87), 3));
    if (!intel) {
      // The cooler brackets: a bar with a round ear and its screw at each end.
      for (const t of [-1, 1]) {
        const y = sy + t * 45;
        box(sx - 24, sx + 24, y - 3.6, y + 3.6, 0, 5.4, black);
        for (const e of [-1, 1]) (round(sx + e * 27, y, 6, 6, black), round(sx + e * 27, y, 3.1, 7.4, steel));
      }
    }
  }
  if (c.cpu) {
    const z = am4 ? 4 : 4.2;
    const [px, py] = intel ? [18.7, 22.5] : [20, 20];
    box(sx - px, sx + px, sy - py, sy + py, z, z + 0.6, '', mat('#24402f', 0, 0.6));
    const lid: Pt[] = intel
      ? [[-14, -19], [14, -19], [14, -14], [17, -14], [17, 14], [14, 14], [14, 19], [-14, 19], [-14, 14], [-17, 14], [-17, -14], [-14, -14]]
      : am4
        ? rect(-18, 18, -18, 18)
        : [[-18, -18], [-7, -18], [-7, -15], [7, -15], [7, -18], [18, -18], [18, -7], [15, -7], [15, 7], [18, 7], [18, 18], [7, 18], [7, 15], [-7, 15], [-7, 18], [-18, 18], [-18, 7], [-15, 7], [-15, -7], [-18, -7]];
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(lid.map(([x, y]) => new THREE.Vector2(sx + x, -(sy + y)))), { depth: 2, bevelEnabled: false });
    g.translate(0, 0, z + 0.6);
    put(mat('#c7ccd3', 0.9, 0.26), g);
  }

  // ----- memory and expansion slots -----
  // Memory slots are channels: two walls with the contacts' gap between them, and a clip at each end.
  // Measured from clip to clip: between them is room for a 133.35 mm stick.
  const middle = (L.dimmY[0] + L.dimmY[1]) / 2;
  const reach = Math.max(71.5, (L.dimmY[1] - L.dimmY[0]) / 2);
  for (const x of L.dimm) {
    const [y0, y1] = [middle - 66.9, middle + 66.9];
    for (const v of [-1, 1]) box(x + v * 2 - 1.2, x + v * 2 + 1.2, y0, y1, 0, 4, L.dimmC);
    put(HOLLOW, slab(x - 0.9, x + 0.9, y0, y1, 0, 1.4));
    for (const [a, b, out] of [[middle - reach, y0, -1], [y1, middle + reach, 1]] as const) {
      const [p, q] = [Math.max(0, a), Math.min(h, b)];
      if (q - p < 1) continue;
      // Tallest next to the stick, sloping away from it.
      const [near, far] = out < 0 ? [q, p] : [p, q];
      const side = new THREE.Shape([[near, 0], [near, 8], [near + (far - near) * 0.45, 8], [far, 5], [far, 0]].map(([u, v]) => new THREE.Vector2(u, v)));
      const g = new THREE.ExtrudeGeometry(side, { depth: 5.8, bevelEnabled: false });
      g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0))).translate(x + 2.9, 0, 0);
      dress(g, L.dimmC, false, undefined, true);
    }
  }
  // Card slots likewise, with the bar that keys the card a little way in.
  for (const s of L.slots) {
    const r = s.a ? 4.2 : 3.8;
    const x1 = Math.min(w, s.x + SLOT_LEN[s.s]);
    const col = s.a ? steel : (s.c ?? black);
    const at: Rows[number] = [s.x, x1, s.y - r, s.y + r];
    const key = s.x + 14;
    const wall = upright(rect(s.x, x1, s.y - r, s.y + r), 0, 11, [rect(s.x + 1.6, key, s.y - 1, s.y + 1), rect(key + 1.8, x1 - 1.6, s.y - 1, s.y + 1)]);
    tall.push({ x0: at[0], x1: at[1], y0: at[2], y1: at[3], z: 11 });
    dress(wall, col, true, [at], true);
    put(HOLLOW, slab(s.x + 1, x1 - 1, s.y - 1.2, s.y + 1.2, 0, 4));
    // The clip that holds a graphics card: a neck, and the paddle you press, split down its middle.
    const pad = x1 + 11;
    if (s.s === 16 && !s.open && x1 + 17 < w && !L.covers.some((v) => rowsOf(v.p).some(([u0, u1, v0, v1]) => pad > u0 && pad < u1 && s.y > v0 && s.y < v1))) {
      const col = s.c ?? black;
      const paddle: Pt[] = { square: [[9, 5.6], [17, 5.6]], slim: [[5, 3.6], [16, 3.6]], wide: [[4.8, 2.8], [9.5, 7], [17, 7]] }[L.latch ?? 'wide'] as Pt[];
      const foot = paddle[0]![0];
      box(x1 + 0.3, x1 + foot, s.y - 2.8, s.y + 2.8, 0, 6, col);
      const side = (k: number) => paddle.map(([u, v]): Pt => [x1 + u, Math.min(h, s.y + v * k)]);
      block([...side(-1), ...side(1).reverse(), [x1 + foot, s.y + 1], [x1 + 13.6, s.y + 1], [x1 + 13.6, s.y - 1], [x1 + foot, s.y - 1]], 0, 8, col, false, 0.7, true);
    }
  }

  // ----- rear ports, and the plate they come through where the board has a cover -----
  const ports = L.ports ?? [];
  const io = L.covers.filter((v) => v.k === 'io' && v.h > 25);
  if (ports.length) {
    const top = Math.max(...ports.map((p) => p.z1));
    const span: Rows[number] = [0, PORT_OUT, Math.max(0, Math.min(...ports.map((p) => p.y)) - 1), Math.min(h, Math.max(...ports.map((p) => p.y + p.h)) + 1)];
    putTall(rearPorts(ports.map((p) => ({ ...p, y: Math.max(0.2, p.y) })), !!c.rear), top, span);
    // Ports standing in the open need a body behind their mouth, where the layout has none: one for each stack.
    // It ends where a cover over the ports begins.
    const coverFrom = (y0: number, y1: number) => Math.min(...L.covers.filter((v) => v.h > 25).flatMap((v) => rowsOf(v.p).flatMap(([x, , a, b]) => (b > y0 && a < y1 ? [x] : []))), Infinity);
    const backed = (y0: number, y1: number) =>
      coverFrom(y0, y1) < 5 ||
      L.boxes.some(([x, y, , b, z]) => z > 9 && x < 12 && y < y1 && y + b > y0);
    const stacks: { y0: number; y1: number; z: number; audio: boolean }[] = [];
    for (const p of [...ports].sort((a, b) => a.y - b.y)) {
      const last = stacks[stacks.length - 1];
      const audio = /audio|spdif/i.test(p.t);
      if (last && p.y < last.y1 - 1) Object.assign(last, { y1: Math.max(last.y1, p.y + p.h), z: Math.max(last.z, p.z1), audio: last.audio && audio });
      else stacks.push({ y0: p.y, y1: p.y + p.h, z: p.z1, audio });
    }
    for (const q of stacks) if (!backed(q.y0, q.y1)) box(PORT_OUT, Math.min(q.audio ? 13 : 18, coverFrom(q.y0, q.y1)), Math.max(0, q.y0 - 0.3), Math.min(h, q.y1 + 0.3), 0, q.z + 0.5, black, mat(q.audio ? '#1d1d20' : '#b4b8be', q.audio ? 0.05 : 0.8, q.audio ? 0.55 : 0.36));
    if (c.rear) {
      // The maker's picture of the plate, or on the fronts of the bare ports, facing the rear.
      const V = REAR_VIEW;
      const plate = L.rear === 'plate';
      const [y0, y1, z0, z1] = [Math.max(0, V.y0), Math.min(h, V.y1), plate ? -3 : 0, V.z1];
      const x = plate ? PORT_OUT - 0.75 : PORT_OUT - 0.04;
      const g = new THREE.PlaneGeometry(y1 - y0, z1 - z0);
      const uv = g.attributes.uv!;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (y0 + uv.getX(i) * (y1 - y0) - V.y0) / (V.y1 - V.y0), (z0 + uv.getY(i) * (z1 - z0) - V.z0) / (V.z1 - V.z0));
      g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0))).translate(x, -(y0 + y1) / 2, (z0 + z1) / 2);
      mesh(g, 'rear', [[x, x + 0.1, y0, y1]]);
      if (plate) mesh(slab(x + 0.02, PORT_OUT, 0.4, Math.min(h, 156.6), -1.9, 42), mat(L.shield ?? '#1c1c1e', 0.3, 0.5), [[x, PORT_OUT, 0.4, 156.6]]);
    }
    for (const v of c.rear && L.rear === 'plate' ? [] : io) {
      const b = bbox(v.p);
      if (b.x0 > 4) continue;
      const [y0, y1] = [Math.max(0, b.y0), Math.min(h, b.y1)];
      mesh(slab(PORT_OUT - 0.7, PORT_OUT, y0, y1, 0, v.h - 1), mat(L.shield ?? '#1c1c1e', 0.3, 0.5), [[PORT_OUT - 0.7, PORT_OUT, y0, y1]]);
    }
  }

  // ----- plugs, headers, chokes, capacitors -----
  for (const o of L.boxes) {
    const [x, y, a, b, z, col] = o;
    const [x0, x1, y0, y1] = [Math.max(0, x), Math.min(w + 0.5, x + a), Math.max(0, y), Math.min(h, y + b)];
    const whole = x0 === x && y0 === y && x1 === x + a && y1 === y + b;
    const kind = whole ? plugKind(o) : null;
    const at: Rows[number] = [x0, x1, y0, y1];
    if (kind === 'power') putTall(powerPlug(o), z, at);
    else if (kind === 'sata' && (x + a > w - 3 || y + b > h - 3)) {
      putTall(sataBlock(o, w), z, at);
      // Its top as the photo shows it.
      if (c.photo) put('photo', wear(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, -(y0 + y1) / 2, z + 0.05)));
    } else if (kind === 'sataUp') putTall(sataUp(o), z, at);
    else if (kind === 'shroud') putTall(shroud(o), z, at);
    else if (kind === 'usbC') putTall(usbC(o), z, at);
    else if (kind === 'pins') {
      box(x0, x1, y0, y1, 0, 2.4, col);
      for (const [m, g] of headerPins(o)) put(m, g);
    } else {
      // A bare port's body stops short of the edge, where its mouth is (rearPorts).
      const port = z > 9 && x0 < PORT_OUT && ports.some((p) => p.y < y1 && p.y + p.h > y0);
      box(port ? PORT_OUT : x0, x1, y0, y1, 0, z, col);
    }
  }
  // A coin battery sits in a holder.
  for (const [x, y, r] of L.rounds) if (r > 8) round(Math.min(w - r - 0.9, Math.max(r + 0.9, x)), Math.min(h - r - 0.9, y), r + 0.9, 3.4, black);
  for (const [x, y, r, z, col] of L.rounds) round(Math.min(w - r, Math.max(r, x)), Math.min(h - r, Math.max(r, y)), r, z, col);

  if (c.ssd && L.ssd) {
    const [x, y] = L.ssd;
    box(x, x + 80, y - 11, y + 11, 2, 2.8, '', mat('#101114', 0, 0.6));
    box(x + 8, x + 70, y - 9.5, y + 9.5, 2.8, 4.2, '', mat('#24272d', 0.1, 0.5));
  }

  // The plate behind the socket that the cooler's screws go into, at the standard places.
  const back = am4 || !intel ? [32, 51] : [35, 45];
  const under: Pt[] = [[-back[0]!, -back[1]! + 8], [-back[0]! + 8, -back[1]!], [back[0]! - 8, -back[1]!], [back[0]!, -back[1]! + 8], [back[0]!, back[1]! - 8], [back[0]! - 8, back[1]!], [-back[0]! + 8, back[1]!], [-back[0]!, back[1]! - 8]].map(([x, y]) => [sx + x!, sy + y!]);
  pieces.push({ g: upright(under, -3.6, -2, [rect(sx - 13, sx + 13, sy - 13, sy + 13)]), m: mat(intel ? '#8f949b' : '#1d1e21', 0.6, 0.45) });

  for (const { m, list, rows } of mergedTall.values()) {
    const g = mergeGeometries(list, false);
    list.forEach((q) => q.dispose());
    if (g) mesh(g, m, rows);
  }
  for (const [m, list] of merged) {
    const g = mergeGeometries(list, false);
    list.forEach((q) => q.dispose());
    if (g) mesh(g, m);
  }
  return { pieces, tall };
}

/** An outline with its square corners rounded off. */
function rounded(p: Pt[], r: number): Pt[] {
  const n = p.length;
  return p.flatMap(([x, y], i): Pt[] => {
    const [a, b] = [p[(i + n - 1) % n]!, p[(i + 1) % n]!];
    const [u, v] = [Math.hypot(a[0] - x, a[1] - y), Math.hypot(b[0] - x, b[1] - y)];
    const [ax, ay, bx, by] = [(a[0] - x) / u, (a[1] - y) / u, (b[0] - x) / v, (b[1] - y) / v];
    if (!(u > r * 2 && v > r * 2) || Math.abs(ax * bx + ay * by) > 0.1) return [[x, y]];
    const [cx, cy] = [x + (ax + bx) * r, y + (ay + by) * r];
    return Array.from({ length: 7 }, (_, k): Pt => {
      const t = (k / 6) * (Math.PI / 2);
      return [cx - (bx * Math.cos(t) + ax * Math.sin(t)) * r, cy - (by * Math.cos(t) + ay * Math.sin(t)) * r];
    });
  });
}

function inside(p: Pt[], x: number, y: number) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
