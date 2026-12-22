/**
 * Drawing tools for cases drawn in their own look (caseStyles.ts): plates with real cut-outs, perforated areas with the
 * maker's hole shape and spacing, boxes, discs and lettering, placed on any side of the case.
 *
 * Every side is drawn in its own flat frame, in mm: u runs from the left as you face that side from outside, v runs down
 * from the top, and d stands out of the case (0 is the case's outer face, negative is inwards).
 *   front  left = the glass side          back   right = the glass side
 *   side   the glass side, left = rear    far    the panel behind the motherboard tray, left = front
 *   top    left = rear, v from the far side panel towards the glass (0 = far side); bottom the same
 *   tray   the motherboard tray seen through the glass, left = rear, d towards the glass
 *
 * Pieces of one material are joined into one mesh at the end, so a detailed case costs few draws.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** [u0, v0, u1, v1] in mm. */
export type Rect = [number, number, number, number];
export type FaceId = 'front' | 'back' | 'side' | 'far' | 'top' | 'bottom' | 'tray';
/** A cut-out: a rectangle with corner radius r, a circle, or any outline. */
export type Hole = { r: Rect; rad?: number } | { c: [number, number]; rad: number } | { pts: [number, number][] };
/** Perforation: hole shape, spacing (mm) across and down, and how much of the area is open (0 to 1). */
export interface Pattern {
  k: 'round' | 'hex' | 'square' | 'tri' | 'slot' | 'diag';
  /** Spacing across, and down where it differs. */
  p: number;
  q?: number;
  open?: number;
}

export interface CaseRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat<T extends THREE.Material>(m: T): T;
  tex<T extends THREE.Texture>(t: T): T;
}

const patternCache = new Map<string, HTMLCanvasElement>();
/** One repeat of a perforation as an alpha map: white metal, black holes. */
function patternCanvas(k: Pattern['k'], ratio: number, open: number): HTMLCanvasElement {
  const key = `${k}:${ratio.toFixed(2)}:${open}`;
  const hit = patternCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  const w = 64;
  const h = Math.max(16, Math.min(256, 2 ** Math.round(Math.log2(64 * ratio))));
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#000';
  /** Holes at the centre and the four corners: two staggered rows a repeat. */
  const spots: [number, number][] = [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]];
  const poly = (x: number, y: number, r: number, n: number, turn: number) => {
    g.beginPath();
    for (let i = 0; i < n; i++) g.lineTo(x + Math.cos(turn + (i * 2 * Math.PI) / n) * r, y + Math.sin(turn + (i * 2 * Math.PI) / n) * r * ((h / w) * (k === 'hex' ? 1 / Math.sqrt(3) : 1)));
    g.closePath();
    g.fill();
  };
  if (k === 'round') {
    // Two holes a repeat, so each covers half the open area.
    const r = Math.sqrt((open * w * h) / 2 / Math.PI);
    for (const [x, y] of spots) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  } else if (k === 'hex') {
    const r = Math.sqrt((open * w * w * Math.sqrt(3)) / 2 / 2.598);
    for (const [x, y] of spots) poly(x, y, r, 6, Math.PI / 2);
  } else if (k === 'square') {
    const s = Math.sqrt(open);
    g.fillRect((w * (1 - s)) / 2, (h * (1 - s)) / 2, w * s, h * s);
  } else if (k === 'tri') {
    // Triangles pointing up and down in turn.
    const m = (1 - Math.sqrt(open)) * 0.5;
    const tri = (x: number, y: number, a: number, b: number, up: boolean) => {
      const [i, j] = [a * m, b * m];
      g.beginPath();
      if (up) (g.moveTo(x + a / 2, y + j * 1.6), g.lineTo(x + a - i * 1.4, y + b - j * 0.8), g.lineTo(x + i * 1.4, y + b - j * 0.8));
      else (g.moveTo(x + a / 2, y + b - j * 1.6), g.lineTo(x + a - i * 1.4, y + j * 0.8), g.lineTo(x + i * 1.4, y + j * 0.8));
      g.closePath();
      g.fill();
    };
    for (const row of [0, 1])
      for (let n = -1; n < 2; n++) {
        const y = (row * h) / 2;
        const off = row ? w / 2 : 0;
        tri(n * w + off, y, w, h / 2, true);
        tri(n * w + off + w / 2, y, w, h / 2, false);
      }
  } else if (k === 'slot') {
    // Round-ended slots standing upright, each row half a step along from the last.
    const sw = w * Math.min(0.72, Math.sqrt(open) * 0.8);
    const sh = Math.min(h / 2 - 6, (open * w * h) / 2 / sw);
    for (const [x, y] of [[w / 2, h / 4], [0, (h * 3) / 4], [w, (h * 3) / 4]] as [number, number][]) {
      g.fillRect(x - sw / 2, y - sh / 2 + sw / 4, sw, sh - sw / 2);
      g.beginPath();
      g.ellipse(x, y - sh / 2 + sw / 4, sw / 2, sw / 4, 0, 0, Math.PI * 2);
      g.ellipse(x, y + sh / 2 - sw / 4, sw / 2, sw / 4, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // Slanted slots.
    g.lineWidth = w * open * 0.7;
    for (const o of [-w, 0, w]) {
      g.beginPath();
      g.moveTo(o - 4, h + 4);
      g.lineTo(o + w + 4, -4);
      g.stroke();
    }
  }
  patternCache.set(key, c);
  return c;
}

/** A rounded rectangle as a path. */
function rrect<T extends THREE.Path>(s: T, [a, b, c, d]: Rect, rad = 0): T {
  const r = Math.max(0, Math.min(rad, (c - a) / 2, (d - b) / 2));
  if (r < 0.2) {
    s.moveTo(a, b);
    s.lineTo(c, b);
    s.lineTo(c, d);
    s.lineTo(a, d);
    s.lineTo(a, b);
    return s;
  }
  s.moveTo(a + r, b);
  s.lineTo(c - r, b);
  s.absarc(c - r, b + r, r, -Math.PI / 2, 0, false);
  s.lineTo(c, d - r);
  s.absarc(c - r, d - r, r, 0, Math.PI / 2, false);
  s.lineTo(a + r, d);
  s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(a, b + r);
  s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
const outline = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

export interface CaseMats {
  /** Painted panels in the case's colour. */
  shell: THREE.Material;
  /** Plastic trim in the case's colour, a shade off the steel. */
  trim: THREE.Material;
  /** The frame and tray inside. */
  inner: THREE.Material;
  dark: THREE.Material;
  rubber: THREE.Material;
  glass: THREE.Material;
  /** The black printed border on the back of glass panels. */
  frit: THREE.Material;
  metal: THREE.Material;
  /** Lettering and small marks. */
  logo: THREE.Material;
  /** USB 3 blue, and small lamps. */
  lamp: THREE.Material;
  wood: THREE.Material;
}

export class CaseKit {
  readonly group = new THREE.Group();
  private bins = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private meshMats = new Map<string, THREE.MeshStandardMaterial>();

  constructor(
    readonly D: number,
    readonly H: number,
    readonly W: number,
    /** Case-frame z of the motherboard tray's face. */
    readonly trayZ: number,
    readonly m: CaseMats,
    private reg: CaseRegistry,
  ) {}

  /** The size [across, down] of a side. */
  size(f: FaceId): [number, number] {
    return f === 'front' || f === 'back' ? [this.W, this.H] : f === 'top' || f === 'bottom' ? [this.D, this.W] : [this.D, this.H];
  }

  /** Matrix from a side's (u, v, d) to model space. Right-handed, so faces keep their outward side. */
  private frame(f: FaceId): THREE.Matrix4 {
    const { D, H, W } = this;
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // Local axes as model directions: u, then up (v is turned to point down when shapes are made), then outwards.
    const at: Record<FaceId, [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3]> = {
      front: [V(0, 0, -1), V(0, 1, 0), V(1, 0, 0), V(D / 2, H / 2, W / 2)],
      back: [V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0), V(-D / 2, H / 2, -W / 2)],
      side: [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), V(-D / 2, H / 2, W / 2)],
      far: [V(-1, 0, 0), V(0, 1, 0), V(0, 0, -1), V(D / 2, H / 2, -W / 2)],
      tray: [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), V(-D / 2, H / 2, this.trayZ - W / 2)],
      top: [V(1, 0, 0), V(0, 0, -1), V(0, 1, 0), V(-D / 2, H / 2, -W / 2)],
      // Seen from below; mirrored so u and v match the top's (made right-handed again in put()).
      bottom: [V(1, 0, 0), V(0, 0, -1), V(0, -1, 0), V(-D / 2, -H / 2, -W / 2)],
    };
    const [x, y, z, o] = at[f];
    return new THREE.Matrix4().makeBasis(x, y, z).setPosition(o);
  }

  /** Add a geometry made in case-frame-like axes (u, -v, d) to a side. */
  put(f: FaceId | THREE.Matrix4, g: THREE.BufferGeometry, m: THREE.Material) {
    const mx = typeof f === 'string' ? this.frame(f) : f;
    const h = g.index ? g.toNonIndexed() : g;
    if (h !== g) g.dispose();
    h.applyMatrix4(mx);
    if (mx.determinant() < 0) {
      // Mirrored frame: turn each triangle round so it still faces outwards.
      for (const a of Object.values(h.attributes) as THREE.BufferAttribute[])
        for (let i = 0; i < a.count; i += 3)
          for (let c = 0; c < a.itemSize; c++) {
            const t = a.getComponent(i + 1, c);
            a.setComponent(i + 1, c, a.getComponent(i + 2, c));
            a.setComponent(i + 2, c, t);
          }
    }
    for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k);
    this.bins.set(m, [...(this.bins.get(m) ?? []), h]);
  }

  /** A box on a side: its rectangle, from depth d0 to d1. */
  box(f: FaceId, [a, b, c, d]: Rect, d0: number, d1: number, m: THREE.Material) {
    const g = new THREE.BoxGeometry(Math.max(0.2, c - a), Math.max(0.2, d - b), Math.max(0.2, d1 - d0));
    g.translate((a + c) / 2, -(b + d) / 2, (d0 + d1) / 2);
    this.put(f, g, m);
  }

  private shape(o: Rect | [number, number][], rad: number, holes: Hole[]): THREE.Shape {
    const s = typeof o[0] === 'number' ? rrect(new THREE.Shape(), o as Rect, rad) : new THREE.Shape(outline(o as [number, number][]));
    for (const h of holes) {
      if ('r' in h) s.holes.push(rrect(new THREE.Path(), h.r, h.rad));
      else if ('c' in h) {
        const p = new THREE.Path();
        p.absarc(h.c[0], h.c[1], h.rad, 0, Math.PI * 2, false);
        s.holes.push(p);
      } else s.holes.push(new THREE.Path(outline(h.pts)));
    }
    return s;
  }

  /** A flat plate with cut-outs, from depth d0 to d1: an outline (rectangle with corner radius, or points). */
  plate(f: FaceId, o: Rect | [number, number][], d0: number, d1: number, m: THREE.Material, holes: Hole[] = [], rad = 0) {
    const g = new THREE.ExtrudeGeometry(this.shape(o, rad, holes), { depth: d1 - d0, bevelEnabled: false, curveSegments: 8 });
    // Shapes are laid out with v pointing down: flip to the side's up axis.
    g.scale(1, -1, 1);
    flip(g);
    g.translate(0, 0, d0);
    this.put(f, g, m);
  }

  /** A perforated sheet at depth d: the holes really let the inside show. */
  mesh(f: FaceId, o: Rect | [number, number][], d: number, pat: Pattern, holes: Hole[] = [], rad = 0, base: THREE.Material = this.m.shell) {
    const g = new THREE.ShapeGeometry(this.shape(o, rad, holes), 8);
    g.scale(1, -1, 1);
    flip(g);
    g.translate(0, 0, d);
    this.put(f, g, this.perforated(pat, base));
  }

  /** The material of a perforated sheet, its holes at their real spacing (shape outlines carry mm as texture units). */
  private perforated(pat: Pattern, base: THREE.Material): THREE.Material {
    const q = pat.q ?? (pat.k === 'hex' || pat.k === 'round' ? pat.p * Math.sqrt(3) : pat.k === 'tri' ? pat.p * Math.sqrt(3) : pat.p);
    const key = `${base.uuid}:${JSON.stringify(pat)}`;
    let m = this.meshMats.get(key);
    if (!m) {
      const t = this.reg.tex(new THREE.CanvasTexture(patternCanvas(pat.k, q / pat.p, pat.open ?? 0.5)));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      t.repeat.set(1 / pat.p, 1 / q);
      m = this.reg.mat((base as THREE.MeshStandardMaterial).clone());
      m.alphaMap = t;
      m.map = null;
      m.transparent = true;
      m.alphaTest = 0.02;
      m.side = THREE.DoubleSide;
      this.meshMats.set(key, m);
    }
    return m;
  }

  /** A round piece standing on a side: a button, a socket, a foot. */
  disc(f: FaceId, u: number, v: number, r: number, d0: number, d1: number, m: THREE.Material, r2 = r) {
    const g = new THREE.CylinderGeometry(r2, r, d1 - d0, 28);
    g.rotateX(Math.PI / 2);
    g.translate(u, -v, (d0 + d1) / 2);
    this.put(f, g, m);
  }
  ring(f: FaceId, u: number, v: number, r: number, tube: number, d: number, m: THREE.Material) {
    const g = new THREE.TorusGeometry(r, tube, 6, 36);
    g.translate(u, -v, d);
    this.put(f, g, m);
  }

  /** Painted or engraved lettering, h mm tall, centred on (u, v). Drawn on a canvas, lying just off the panel. */
  text(f: FaceId, s: string, u: number, v: number, h: number, d: number, o: { color?: string; weight?: number; spacing?: number; turn?: number } = {}) {
    const c = document.createElement('canvas');
    const g = c.getContext('2d')!;
    const px = 64;
    const font = `${o.weight ?? 700} ${px}px Inter, Helvetica, Arial, sans-serif`;
    g.font = font;
    const gap = (o.spacing ?? 0.08) * px;
    const w = Math.ceil([...s].reduce((n, ch) => n + (g.measureText(ch)?.width ?? px * 0.6) + gap, 0) + 8) || 64;
    c.width = w;
    c.height = px * 1.25;
    g.font = font;
    g.fillStyle = '#fff';
    g.textBaseline = 'middle';
    let x = 4;
    for (const ch of s) {
      g.fillText(ch, x, px * 0.66);
      x += (g.measureText(ch)?.width ?? 0) + gap;
    }
    const t = this.reg.tex(new THREE.CanvasTexture(c));
    t.anisotropy = 8;
    const m = this.reg.mat(new THREE.MeshStandardMaterial({ color: o.color ?? '#c9ccd2', alphaMap: t, transparent: true, roughness: 0.5, metalness: 0.2, depthWrite: false }));
    // Capital letters are about 0.72 of the font size.
    const hh = (h / 0.72) * 1.25;
    const pg = new THREE.PlaneGeometry((hh * w) / (px * 1.25), hh);
    if (o.turn) pg.rotateZ(o.turn);
    pg.translate(u, -v, d);
    this.put(f, pg, m);
  }

  /** Join the pieces drawn since the last call into one mesh per material, and add them to a group. */
  flush(into: THREE.Object3D = this.group): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [m, gs] of this.bins) {
      const g = this.reg.geo(mergeGeometries(gs)!);
      for (const q of gs) q.dispose();
      const mesh = new THREE.Mesh(g, m);
      const clear = m === this.m.glass;
      mesh.castShadow = !clear;
      mesh.receiveShadow = !clear;
      if (clear) mesh.renderOrder = 2;
      into.add(mesh);
      out.push(mesh);
    }
    this.bins.clear();
    return out;
  }
}

/** Turn every triangle round (after mirroring one axis) and fix the normals. */
function flip(g: THREE.BufferGeometry) {
  const ix = g.index;
  if (ix) for (let i = 0; i < ix.count; i += 3) {
    const t = ix.getX(i + 1);
    ix.setX(i + 1, ix.getX(i + 2));
    ix.setX(i + 2, t);
  }
  else
    for (const a of Object.values(g.attributes) as THREE.BufferAttribute[])
      for (let i = 0; i < a.count; i += 3)
        for (let c = 0; c < a.itemSize; c++) {
          const t = a.getComponent(i + 1, c);
          a.setComponent(i + 1, c, a.getComponent(i + 2, c));
          a.setComponent(i + 2, c, t);
        }
  g.computeVertexNormals();
}
