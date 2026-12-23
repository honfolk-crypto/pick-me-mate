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

import type { MoboLayout, Pt } from './moboLayout';
import type { MoboRegistry } from './moboStyles';

export interface TracedInput {
  layout: MoboLayout;
  photo: HTMLImageElement | null;
  w: number;
  h: number;
  /** Socket type from the catalogue (AM5, AM4, LGA1700, LGA1851). */
  sk: string;
  cpu: boolean;
  /** An M.2 drive is picked: shown where the board's first M.2 slot has no cover. */
  ssd: boolean;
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

/**
 * The photo in black and white with its darks pushed down, so a lit logo keeps its drawing in any colour. Plain white
 * (a white cover round the logo) is left see-through.
 */
function litCopy(img: HTMLImageElement): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth / 2);
  cv.height = Math.round(img.naturalHeight / 2);
  const g = cv.getContext('2d');
  if (!g) return cv;
  g.drawImage(img, 0, 0, cv.width, cv.height);
  const d = g.getImageData(0, 0, cv.width, cv.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.max(d.data[i]!, d.data[i + 1]!, d.data[i + 2]!) / 255;
    const sat = v ? 1 - Math.min(d.data[i]!, d.data[i + 1]!, d.data[i + 2]!) / 255 / v : 0;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * v * v;
    d.data[i + 3] = 255 * (1 - THREE.MathUtils.smoothstep(v, 0.55, 0.8) * (1 - THREE.MathUtils.smoothstep(sat, 0.1, 0.35)));
  }
  g.putImageData(d, 0, 0);
  return cv;
}

/** The photo without the tall parts, which reach over the board beside them in it: plain circuit board there. */
function boardFace(img: HTMLImageElement, L: MoboLayout, w: number, h: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const g = cv.getContext('2d');
  if (!g) return cv;
  g.drawImage(img, 0, 0);
  const M = L.m ?? MARGIN;
  const px = cv.width / (w + M * 2);
  g.fillStyle = g.strokeStyle = L.pcb;
  g.lineWidth = 1.5 * px;
  g.lineJoin = 'round';
  const [cx, cy] = L.cam ?? [w / 2, h / 2];
  const hide = (p: Pt[], z: number) => {
    // Swept from the board up to its top.
    for (let i = 0; i <= 4; i++) {
      const s = 1 / (1 - (L.k * z * i) / 4);
      const [kx, ky] = [((L.shift?.[0] ?? 0) * z * i) / 4, ((L.shift?.[1] ?? 0) * z * i) / 4];
      g.beginPath();
      for (const [x, y] of p) g.lineTo(((x - cx) * s + cx + kx + M) * px, ((y - cy) * s + cy + ky + M) * px);
      g.closePath();
      g.fill();
      g.stroke();
    }
  };
  for (const v of L.covers) hide(v.p, v.h);
  for (const [x, y, a, b, z] of L.boxes) if (z > 8) hide(rect(x, x + a, y, y + b), z);
  return cv;
}

/** Each photo's worked-out copies, kept with it: the viewer redraws the board on every change to the build. */
const copies = new WeakMap<HTMLImageElement, { lit?: HTMLCanvasElement; face?: HTMLCanvasElement }>();
const kept = (img: HTMLImageElement, k: 'lit' | 'face', make: () => HTMLCanvasElement) => {
  const c = copies.get(img) ?? {};
  copies.set(img, c);
  return (c[k] ??= make());
};

/** What a piece of the board wears: the photo, the photo without its tall parts, the light, or a plain "colour:metalness:roughness". */
type Skin = 'photo' | 'face' | 'lit' | `#${string}`;
type Rows = [x0: number, x1: number, y0: number, y1: number][];
type Tall = { x0: number; x1: number; y0: number; y1: number; z: number };
interface Shapes {
  /** `rows`: what the piece really covers, where it isn't a plain rectangle. */
  pieces: { g: THREE.BufferGeometry; m: Skin; shadow: boolean; rows?: Rows }[];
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
  const key = `${c.w}:${c.h}:${c.sk}:${c.cpu}:${c.ssd}:${!!c.photo}`;
  const known = shapes.get(L) ?? new Map<string, Shapes>();
  shapes.set(L, known);
  const s = known.get(key) ?? shape(c);
  known.set(key, s);

  const group = new THREE.Group();
  const picture = (src: TexImageSource & (HTMLImageElement | HTMLCanvasElement)) => {
    const t = reg.tex(new THREE.Texture(src));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  const made = new Map<Skin, THREE.Material>();
  const material = (m: Skin): THREE.Material => {
    const img = c.photo;
    if (m === 'photo') return reg.mat({ map: picture(img!), metalness: 0, roughness: 0.55 });
    if (m === 'face') return reg.mat({ map: picture(kept(img!, 'face', () => boardFace(img!, L, c.w, c.h))), metalness: 0, roughness: 0.6 });
    if (m === 'lit') {
      const lit = reg.light() as THREE.MeshStandardMaterial;
      if (img) {
        lit.transparent = true;
        lit.emissiveMap = lit.map = picture(kept(img, 'lit', () => litCopy(img)));
      }
      return lit;
    }
    const [color, metalness, roughness] = m.split(':');
    return reg.mat({ color, metalness: Number(metalness), roughness: Number(roughness) });
  };
  for (const { g, m, shadow, rows } of s.pieces) {
    if (!made.has(m)) made.set(m, material(m));
    const o = new THREE.Mesh(reg.geo(g), made.get(m));
    o.castShadow = shadow;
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
  const mesh = (g: THREE.BufferGeometry, m: Skin, rows?: Rows) => {
    pieces.push({ g, m, shadow: true, rows });
  };
  /**
   * Lay the photo over a shape whose top is at height z. Things nearer the camera look spread out from the photo's
   * centre, so the higher the part, the further out its picture is.
   */
  const wear = (g: THREE.BufferGeometry, z: number) => {
    const pos = g.attributes.position!;
    const uv = new Float32Array(pos.count * 2);
    const s = 1 / (1 - L.k * z);
    const [cx, cy] = L.cam ?? [w / 2, h / 2];
    const [kx, ky] = [(L.shift?.[0] ?? 0) * z, (L.shift?.[1] ?? 0) * z];
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = ((pos.getX(i) - cx) * s + cx + kx + M) / (w + M * 2);
      uv[i * 2 + 1] = 1 - ((-pos.getY(i) - cy) * s + cy + ky + M) / (h + M * 2);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  };
  /** Split a shape into what a camera above it sees, which wears the photo, and its sides in their own colour. */
  const dress = (g0: THREE.BufferGeometry, z: number, col: string, solo: boolean, rows?: Rows) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (g !== g0) g0.dispose();
    const pos = g.attributes.position!.array;
    const nor = g.attributes.normal!.array;
    const part = { top: { p: [] as number[], n: [] as number[] }, side: { p: [] as number[], n: [] as number[] } };
    for (let i = 0; i < pos.length; i += 9) {
      const nz = nor[i + 2]!;
      if (nz < -0.5) continue; // Lies on the board.
      const t = nz > 0.3 ? part.top : part.side;
      for (let j = i; j < i + 9; j++) (t.p.push(pos[j]!), t.n.push(nor[j]!));
    }
    g.dispose();
    for (const [t, m] of [[part.top, skin(col)], [part.side, mat(col, 0.35, 0.5)]] as const) {
      if (!t.p.length) continue;
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
      q.setAttribute('normal', new THREE.Float32BufferAttribute(t.n, 3));
      wear(q, z);
      if (solo) mesh(q, m, rows);
      else put(m, q);
    }
  };
  /** An upright shape from an outline, z0 to z1, with its top edge taken off. */
  const block = (p: Pt[], z0: number, z1: number, col: string, solo = z1 > 8) => {
    const bev = Math.min(0.7, (z1 - z0) * 0.25);
    const shape = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, -y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0 - bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 1 });
    // Press the bevel at the foot flat, and leave out what lies on the board.
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.max(0, pos.getZ(i)) + z0);
    const rows = solo ? rowsOf(p) : undefined;
    if (z1 > 8) for (const [x0, x1, y0, y1] of rows ?? rowsOf(p)) tall.push({ x0, x1, y0, y1, z: z1 });
    dress(g, z1, col, solo, rows);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, col: string, own?: Skin) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2);
    if (z1 > 8) tall.push({ x0, x1, y0, y1, z: z1 });
    if (!own) dress(g, z1, col, z1 > 8);
    else if (z1 > 8) mesh(g, own);
    else put(own, g);
  };
  const round = (x: number, y: number, r: number, z: number, col: string) => {
    const g = new THREE.CylinderGeometry(r, r, z, 18);
    g.rotateX(Math.PI / 2);
    g.translate(x, -y, z / 2);
    dress(g, z, col, false);
  };

  // ----- circuit board -----
  const outline: Pt[] = [[0, 0], ...(L.edge ?? [[w, 0], [w, h]]), [0, h]];
  const pcb = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, -y))), { depth: 2, bevelEnabled: false });
  pcb.translate(0, 0, -2);
  pieces.push({ g: wear(pcb, 0), m: c.photo ? 'face' : skin(L.pcb), shadow: false });

  // ----- heatsinks and covers -----
  for (const v of L.covers) {
    // Kept to the board: a real I/O cover reaches a few mm past its edge, into the case's rear opening.
    const onBoard = (p: Pt[]) => p.map(([x, y]) => [Math.min(w, Math.max(0, x)), Math.min(h, Math.max(0, y))] as Pt);
    block(onBoard(v.p), 0, v.h, v.c, true);
    for (const s of v.steps ?? []) if (s.h > v.h) block(onBoard(s.p), v.h - 0.1, s.h, v.c, true);
    for (const p of v.light ?? []) {
      const b = bbox(p);
      const [mx, my] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
      const over = (v.steps ?? []).filter((s) => inside(s.p, mx, my)).map((s) => s.h);
      const z = Math.max(v.h, ...over);
      const g = new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(Math.max(0.5, x), -Math.max(0.5, y)))));
      g.translate(0, 0, z + 0.15);
      put('lit', wear(g, z));
    }
  }

  // ----- CPU socket -----
  const [sx, sy] = L.socket;
  const black = '#17181b';
  const steel = '#9ba0a7';
  const am4 = c.sk === 'AM4';
  const intel = c.sk.startsWith('LGA');
  if (am4) {
    box(sx - 20.5, sx + 20.5, sy - 22, sy + 22, 0, 4, black);
    for (const s of [-1, 1]) box(sx - 34, sx + 34, sy + s * 46 - 6, sy + s * 46 + 6, 0, 6, black);
  } else {
    const [ox, oy] = intel ? [27, 34] : [27, 31];
    block([[sx - ox + 3, sy - oy], [sx + ox - 3, sy - oy], [sx + ox, sy - oy + 3], [sx + ox, sy + oy - 3], [sx + ox - 3, sy + oy], [sx - ox + 3, sy + oy], [sx - ox, sy + oy - 3], [sx - ox, sy - oy + 3]], 0, 4.2, steel);
    // The cover (or, on some photos, the contacts) in the load plate's window.
    if (!c.cpu) box(sx - 18, sx + 18, sy - (intel ? 22 : 19), sy + (intel ? 22 : 19), 4.2, 5, black);
    if (!intel) for (const s of [-1, 1]) box(sx - 30, sx + 30, sy + s * 43 - 4, sy + s * 43 + 4, 0, 5, black);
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
  for (const x of L.dimm) {
    box(x - 3.2, x + 3.2, L.dimmY[0], L.dimmY[1], 0, 4, L.dimmC);
    for (const [a, b] of [[L.dimmY[0] - 5, L.dimmY[0]], [L.dimmY[1], L.dimmY[1] + 5]] as const) box(x - 3.2, x + 3.2, Math.max(0, a), Math.min(h, b), 0, 8, L.dimmC);
  }
  for (const s of L.slots) {
    const r = s.a ? 4.2 : 3.8;
    const x1 = Math.min(w, s.x + SLOT_LEN[s.s]);
    box(s.x, x1, s.y - r, s.y + r, 0, 11, s.a ? steel : (s.c ?? black));
    if (s.s === 16) box(x1 + 0.5, x1 + 8, s.y - 4, s.y + 4, 0, 8, s.c ?? black);
  }

  // ----- plugs, headers, chokes, capacitors -----
  for (const [x, y, a, b, z, col] of L.boxes) box(Math.max(0, x), Math.min(w + 0.5, x + a), Math.max(0, y), Math.min(h, y + b), 0, z, col);
  for (const [x, y, r, z, col] of L.rounds) round(Math.min(w - r, Math.max(r, x)), Math.min(h - r, Math.max(r, y)), r, z, col);

  if (c.ssd && L.ssd) {
    const [x, y] = L.ssd;
    box(x, x + 80, y - 11, y + 11, 2, 2.8, '', mat('#101114', 0, 0.6));
    box(x + 8, x + 70, y - 9.5, y + 9.5, 2.8, 4.2, '', mat('#24272d', 0.1, 0.5));
  }

  for (const [m, list] of merged) {
    const g = mergeGeometries(list, false);
    list.forEach((q) => q.dispose());
    if (g) mesh(g, m);
  }
  return { pieces, tall };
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
