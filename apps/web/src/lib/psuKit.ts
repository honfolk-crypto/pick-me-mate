/**
 * Drawing tools for power supplies drawn from measured pictures (psuMeasured.ts): the casing with its perforated fan and
 * AC sides, the fan behind the grille, wire grilles, AC socket and switch, cable sockets and print.
 *
 * Every side is drawn in the frame of its own measured picture (docs/PSU_LOOKS.md): mm from the picture's top left
 * corner, u right and v down, d standing out of the casing. The unit itself is in psuStyles.ts's local frame: x from the
 * AC end (0) to the cable end, y up from the fan side (0), z across.
 */
import * as THREE from 'three';
import { CaseKit, type CaseMats, type Face, type Hole, type Rect } from './caseKit';
import { bladeGeometry } from './fanModel';
import type { Draw } from './fanMarks';

type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];
/** Which edge of the picture is the fan side (ends and long sides). */
export type FanEdge = 'fan-up' | 'fan-down';
/** Which edge of the fan side's picture is the AC end. */
export type AcEdge = 'left' | 'right' | 'top' | 'bottom';

/** Local frames [right, up, origin] of each picture; the outward side is right x up. */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const frame = (r: THREE.Vector3, up: THREE.Vector3, o: THREE.Vector3) => new THREE.Matrix4().makeBasis(r, up, new THREE.Vector3().crossVectors(r, up)).setPosition(o);

export function psuFrames(len: number, h: number, w: number) {
  const end = (ac: boolean, fan: FanEdge) => {
    const s = (ac ? 1 : -1) * (fan === 'fan-down' ? 1 : -1);
    return frame(V(0, 0, s), V(0, fan === 'fan-down' ? 1 : -1, 0), V(ac ? 0 : len, fan === 'fan-down' ? h : 0, s > 0 ? 0 : w));
  };
  return {
    ac: (fan: FanEdge) => end(true, fan),
    cables: (fan: FanEdge) => end(false, fan),
    /** The long sides: 'near' is the one facing the glass of a case with the unit at the back, fan down. */
    side: (which: 'near' | 'far', fan: FanEdge) => {
      const s = (which === 'near' ? 1 : -1) * (fan === 'fan-down' ? 1 : -1);
      return frame(V(s, 0, 0), V(0, fan === 'fan-down' ? 1 : -1, 0), V(s > 0 ? 0 : len, fan === 'fan-down' ? h : 0, which === 'near' ? w : 0));
    },
    fan: (ac: AcEdge) =>
      ac === 'left' ? frame(V(1, 0, 0), V(0, 0, 1), V(0, 0, w))
      : ac === 'right' ? frame(V(-1, 0, 0), V(0, 0, -1), V(len, 0, 0))
      : ac === 'top' ? frame(V(0, 0, 1), V(-1, 0, 0), V(0, 0, 0))
      : frame(V(0, 0, -1), V(1, 0, 0), V(len, 0, w)),
    /** The side facing away from the fan, AC end at the left. Sunk a hair, so its print stays inside the unit's height. */
    top: frame(V(1, 0, 0), V(0, 0, -1), V(0, h - 0.2, 0)),
  };
}

// ----- painting -----

/** Pixels a mm. */
const PX = 7;
const canvases = new Map<string, HTMLCanvasElement>();
/** A side painted once and kept while it is in recent use: the view is rebuilt on every change to a build. */
function painted(key: string, [w, h]: Pt, draw: Draw): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  let c = canvases.get(key);
  if (c) {
    canvases.delete(key);
  } else {
    c = document.createElement('canvas');
    c.width = Math.round(w * PX);
    c.height = Math.round(h * PX);
    const g = c.getContext('2d');
    if (!g) return null;
    g.scale(PX, PX);
    draw(g);
    if (canvases.size > 24) canvases.delete(canvases.keys().next().value!);
  }
  canvases.set(key, c);
  return c;
}

export const at = (g: Ctx, x: number, y: number, d: Draw, turn = 0) => {
  g.save();
  g.translate(x, y);
  if (turn) g.rotate(turn);
  d(g);
  g.restore();
};
export const SANS = 'Inter, Helvetica, Arial, sans-serif';
export const COND = '"DIN Alternate", "Roboto Condensed", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif';
/** Words stretched to fill a measured rectangle (capital letters touch its top and bottom). */
export function words(g: Ctx, s: string, [x0, y0, x1, y1]: Rect, ink: string, style = '700', family = SANS) {
  g.save();
  g.font = `${style} 100px ${family}`;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  const m = g.measureText(s);
  const [l, wide] = [m.actualBoundingBoxLeft, m.actualBoundingBoxLeft + m.actualBoundingBoxRight];
  const up = m.actualBoundingBoxAscent;
  g.translate(x0, y1);
  g.scale((x1 - x0) / wide, (y1 - y0) / up);
  g.fillStyle = ink;
  g.fillText(s, l, 0);
  g.restore();
}
/** Words `h` mm tall, centred on (x, y). */
export function label(g: Ctx, s: string, x: number, y: number, h: number, ink: string, style = '600') {
  g.save();
  g.font = `${style} 100px ${SANS}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.translate(x, y);
  g.scale(h / 72, h / 72);
  g.fillStyle = ink;
  g.fillText(s, 0, 4);
  g.restore();
}
export const line = (g: Ctx, ink: string, w: number, ...runs: Pt[][]) => {
  g.strokeStyle = ink;
  g.lineWidth = w;
  g.lineJoin = 'miter';
  for (const r of runs) {
    g.beginPath();
    r.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
};
export const area = (g: Ctx, ink: string, ...shapes: Pt[][]) => {
  g.fillStyle = ink;
  for (const s of shapes) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  }
};
export const block = (g: Ctx, ink: string, [a, b, c, d]: Rect, rad = 0) => {
  g.fillStyle = ink;
  g.beginPath();
  g.roundRect(a, b, c - a, d - b, rad);
  g.fill();
};
export const outline = (g: Ctx, ink: string, w: number, [a, b, c, d]: Rect, rad = 0) => {
  g.strokeStyle = ink;
  g.lineWidth = w;
  g.beginPath();
  g.roundRect(a, b, c - a, d - b, rad);
  g.stroke();
};
/** A rectangle with its corners cut off, `c` mm along each side. */
export const cutRect = ([a, b, x, y]: Rect, c: number): Pt[] => [[a + c, b], [x - c, b], [x, b + c], [x, y - c], [x - c, y], [a + c, y], [a, y - c], [a, b + c]];

// ----- holes: painted black on white, black being open -----

type Inside = (x: number, y: number) => boolean;
export const inRects = (...rs: Rect[]): Inside => (x, y) => rs.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
export const inCut = ([a, b, x1, y1]: Rect, c: number): Inside => (x, y) => x >= a && x <= x1 && y >= b && y <= y1 && Math.min(x - a, x1 - x) + Math.min(y - b, y1 - y) >= c;
export const inRound = (x0: number, y0: number, r: number): Inside => (x, y) => Math.hypot(x - x0, y - y0) <= r;
/** Whole holes only, in staggered rows, wherever their middle is inside. */
function staggered([w, h]: Pt, p: number, q: number, inside: Inside, hole: (x: number, y: number) => void) {
  for (let j = 0, y = q / 2; y < h; j++, y += q) for (let x = j % 2 ? p : p / 2; x < w; x += p) if (inside(x, y)) hole(x, y);
}
export type Holes = (size: Pt, inside: Inside) => Draw;
/** Six-sided holes `p` apart with `bar` mm of metal between; `tall` stretches them down the picture. */
export const hexes = (p: number, bar: number, tall = 1): Holes => (size, inside) => (g) => {
  const r = (p - bar) / Math.sqrt(3);
  staggered(size, p, p * 0.866 * tall, inside, (x, y) => area(g, '#000', [0, 1, 2, 3, 4, 5].map((i): Pt => [x + r * Math.sin((i * Math.PI) / 3), y + r * tall * Math.cos((i * Math.PI) / 3)])));
};
/** A pattern turned on its side: the rows run down the picture. */
export const turned = (holes: Holes): Holes => ([w, h], inside) => (g) => {
  g.save();
  g.transform(0, 1, 1, 0, 0, 0);
  holes([h, w], (x, y) => inside(y, x))(g);
  g.restore();
};
export const squares = (p: number, s: number, rad = 0.4, x0 = 0, y0 = 0): Holes => ([w, h], inside) => (g) => {
  for (let y = y0 + p / 2; y < h; y += p) for (let x = x0 + p / 2; x < w; x += p) if (inside(x, y)) block(g, '#000', [x - s / 2, y - s / 2, x + s / 2, y + s / 2], rad);
};
/** Round-ended slots `l` x `t` in rows `q` apart, every other row shifted by half. */
export const slots = (l: number, t: number, p: number, q: number): Holes => (size, inside) => (g) =>
  staggered(size, p, q, inside, (x, y) => block(g, '#000', [x - l / 2, y - t / 2, x + l / 2, y + t / 2], t / 2));
/** Corsair's three-armed holes, standing like a Y in columns `p` apart, each foot nested between the arms of the one `q` below. */
export const ys = (p: number, q: number, t: number): Holes => ([w, h], inside) => (g) => {
  g.strokeStyle = '#000';
  g.lineWidth = t;
  g.lineCap = 'round';
  const arm = q * 0.36;
  for (let i = 0, x = p / 2; x < w; i++, x += p)
    for (let y = i % 2 ? q : q / 2; y < h; y += q) {
      if (!inside(x, y)) continue;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + arm * Math.sin(a), y + arm * Math.cos(a));
        g.stroke();
      }
    }
};
/** Triangles pointing up and down in turn. */
export const triangles = (p: number, bar: number): Holes => ([w, h], inside) => (g) => {
  const q = p * 0.866;
  const r = (p * 0.866 * 2) / 3 - bar;
  for (let j = 0, y = q / 2; y < h; j++, y += q)
    for (let i = 0, x = p / 2; x < w; i++, x += p / 2) {
      const up = (i + j) % 2 ? 1 : -1;
      const yc = y + (up * p) / 6 / 1.7;
      if (inside(x, yc)) area(g, '#000', [0, 1, 2].map((n): Pt => [x + r * Math.sin((n * 2 * Math.PI) / 3), yc - up * r * Math.cos((n * 2 * Math.PI) / 3)]));
    }
};

// ----- the unit -----

export interface PsuMats {
  steel: THREE.Material;
  dark: THREE.Material;
  black: THREE.Material;
  /** The fan's frame, in the shade behind the grille. */
  duct: THREE.Material;
  plastic: THREE.Material;
  /** Cable sockets: matt, so their wells stay dark. */
  socket: THREE.Material;
  screw: THREE.Material;
  pin: THREE.Material;
}
export interface PsuKitRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  own<T extends THREE.Material>(m: T): T;
  tex<T extends THREE.Texture>(t: T): T;
}

/** How round the casing's folded edges are, mm. */
export const FOLD = 1;
/** The paint's grain: a square of fine bumps this many mm wide, repeated. */
const GRAIN = 24;
const BUMP = 0.15;
let grainCanvas: HTMLCanvasElement | null = null;
function grain(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined' || typeof ImageData === 'undefined') return null;
  if (!grainCanvas) {
    const n = 128;
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    if (!g) return null;
    const d = new ImageData(n, n);
    // The same speckle every time, so two pictures of one unit match.
    let seed = 7;
    for (let i = 0; i < n * n; i++) {
      seed = (seed * 16807) % 2147483647;
      d.data.set([seed % 256, seed % 256, seed % 256, 255], i * 4);
    }
    g.putImageData(d, 0, 0);
    grainCanvas = c;
  }
  const t = new THREE.CanvasTexture(grainCanvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export class PsuKit extends CaseKit {
  readonly F: ReturnType<typeof psuFrames>;
  readonly p: PsuMats;
  constructor(readonly len: number, readonly h: number, readonly w: number, private key: string, steel: THREE.Material, private r: PsuKitRegistry) {
    super({ D: len, H: h, W: w, trayZ: 0, floor: 0, rx: 0 }, { shell: steel, glass: r.own(new THREE.MeshStandardMaterial({ color: '#dfe6ee', transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0, depthWrite: false })) } as Partial<CaseMats> as CaseMats, { geo: (g) => r.geo(g), mat: (m) => r.own(m), tex: (t) => r.tex(t) });
    this.F = psuFrames(len, h, w);
    const bumps = grain();
    if (bumps) {
      const m = steel as THREE.MeshStandardMaterial;
      m.bumpMap = r.tex(bumps);
      m.bumpScale = BUMP;
    }
    this.p = {
      steel,
      dark: this.paint('#050506', { roughness: 1, metalness: 0 }),
      duct: this.paint('#0a0a0b', { roughness: 1, metalness: 0 }),
      black: this.paint('#0f1011', { roughness: 0.45 }),
      plastic: this.paint('#1f2022', { roughness: 0.5 }),
      socket: this.paint('#121315', { roughness: 0.9, metalness: 0, envMapIntensity: 0.6 }),
      screw: this.paint('#3a3c40', { roughness: 0.35, metalness: 0.7 }),
      pin: this.paint('#b9a77a', { roughness: 0.35, metalness: 0.8 }),
    };
  }

  /** Bare casing carries its grain at its real size: texture units are GRAIN mm, whatever the piece's shape. */
  override put(f: Face, g: THREE.BufferGeometry, m: THREE.Material) {
    if (m === this.p?.steel) {
      const p = g.attributes.position!;
      const uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) uv.set([(p.getX(i) + p.getZ(i)) / GRAIN, (p.getY(i) + p.getZ(i)) / GRAIN], i * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    super.put(f, g, m);
  }

  /** The folded edges and corners of the casing, for sides that stop FOLD mm short of them. */
  folds(m: THREE.Material = this.p.steel, len = this.len) {
    const size = [len, this.h - 0.2, this.w];
    const pos: number[] = [];
    const nor: number[] = [];
    const R = FOLD;
    const N = 4;
    type P = { p: number[]; n: number[] };
    const tri = (a: P, b: P, c: P) => {
      const [u, v] = [b.p.map((x, i) => x - a.p[i]!), c.p.map((x, i) => x - a.p[i]!)] as [number[], number[]];
      const x = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      const out = x[0]! * a.n[0]! + x[1]! * a.n[1]! + x[2]! * a.n[2]! + x[0]! * b.n[0]! + x[1]! * b.n[1]! + x[2]! * b.n[2]!;
      for (const q of out > 0 ? [a, b, c] : [a, c, b]) (pos.push(...q.p), nor.push(...q.n));
    };
    /** A point on the fold round the corner or edge at `c`, its normal pointing along n. */
    const on = (c: number[], n: number[]): P => ({ p: c.map((x, i) => x + R * n[i]!), n });
    const near = (axis: number, s: number) => (s > 0 ? size[axis]! - R : R);
    for (let a = 0; a < 3; a++) {
      const [j, l] = [(a + 1) % 3, (a + 2) % 3];
      for (const sj of [-1, 1])
        for (const sl of [-1, 1]) {
          const at = (t: number, x: number) => {
            const [c, n] = [[0, 0, 0], [0, 0, 0]];
            c[a] = x;
            c[j] = near(j, sj);
            c[l] = near(l, sl);
            n[j] = Math.cos(t) * sj;
            n[l] = Math.sin(t) * sl;
            return on(c, n);
          };
          for (let i = 0; i < N; i++) {
            const [t0, t1] = [(i * Math.PI) / 2 / N, ((i + 1) * Math.PI) / 2 / N];
            const [x0, x1] = [R, size[a]! - R];
            tri(at(t0, x0), at(t1, x0), at(t1, x1));
            tri(at(t0, x0), at(t1, x1), at(t0, x1));
          }
        }
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const sz of [-1, 1]) {
          const c = [near(0, sx), near(1, sy), near(2, sz)];
          const at = (i: number, k: number) => {
            const [t, q] = [(i * Math.PI) / 2 / N, (k * Math.PI) / 2 / N];
            return on(c, [Math.cos(t) * Math.cos(q) * sx, Math.sin(q) * sy, Math.sin(t) * Math.cos(q) * sz]);
          };
          for (let i = 0; i < N; i++)
            for (let k = 0; k < N; k++) {
              tri(at(i, k), at(i + 1, k), at(i + 1, k + 1));
              if (k < N - 1) tri(at(i, k), at(i + 1, k + 1), at(i, k + 1));
            }
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    this.put(new THREE.Matrix4(), g, m);
  }

  /** Something painted over a whole side: print (see-through where nothing is drawn). */
  print(name: string, f: THREE.Matrix4, size: Pt, draw: Draw, d = 0.1) {
    const c = painted(`${this.key}:${name}`, size, draw);
    if (!c) return;
    const t = this.r.tex(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = this.r.own(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.55, metalness: 0.05, depthWrite: false }));
    this.sheet(f, size, d, m);
  }
  /** Something lit, in its own colours. Set behind a perforated side, it shines through the holes. */
  lit(name: string, f: THREE.Matrix4, size: Pt, draw: Draw, d: number) {
    const c = painted(`${this.key}:${name}`, size, draw);
    if (!c) return;
    const t = this.r.tex(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    this.sheet(f, size, d, this.r.own(new THREE.MeshStandardMaterial({ color: '#000000', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 1.25, transparent: true, depthWrite: false })));
  }
  /** A side of sheet metal with holes painted black on white. */
  holed(name: string, f: THREE.Matrix4, size: Pt, draw: Draw, d = 0, base = this.p.steel) {
    const c = painted(`${this.key}:${name}`, size, (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, ...size);
      draw(g);
    });
    const m = this.r.own((base as THREE.MeshStandardMaterial).clone());
    if (c) {
      const t = this.r.tex(new THREE.CanvasTexture(c));
      t.anisotropy = 8;
      m.alphaMap = t;
      m.transparent = true;
      m.alphaTest = 0.02;
      if (m.bumpMap) {
        const b = this.r.tex(m.bumpMap.clone());
        b.repeat.set(size[0] / GRAIN, size[1] / GRAIN);
        m.bumpMap = b;
      }
      if (d === 0) {
        // The cut edges of the sheet: the same holes again, a little further in each time, in the metal's shaded colour.
        const cut = this.r.own(new THREE.MeshStandardMaterial({ color: m.color.clone().multiplyScalar(0.55), roughness: 0.8, metalness: 0.1, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide }));
        for (const x of [-0.35, -0.7, -1.05]) this.sheet(f, size, x, cut);
      }
    }
    this.sheet(f, size, d, m);
  }
  /** A flat picture over a side, stopping where the casing's edges fold over. */
  private sheet(f: THREE.Matrix4, [w, h]: Pt, d: number, m: THREE.Material) {
    const [iw, ih] = [w - 2 * FOLD, h - 2 * FOLD];
    const g = new THREE.PlaneGeometry(iw, ih);
    const uv = g.attributes.uv!;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * iw + FOLD) / w, (uv.getY(i) * ih + FOLD) / h);
    g.translate(w / 2, -h / 2, d);
    this.put(f, g, m);
  }

  /** The fan behind the grille: its square frame, hub and blades. */
  fan(f: THREE.Matrix4, u: number, v: number, r: number, n: number, color?: string, hub = r * 0.32) {
    const m = color ? this.paint(color, { roughness: 0.6 }) : this.paint('#0d0e0f', { roughness: 0.55, metalness: 0 });
    const s = Math.min(r + 2, u - 2, v - 2);
    this.plate(f, [u - s, v - s, u + s, v + s], -5, -4, this.p.duct, [{ c: [u, v], rad: Math.min(r, s - 0.6) }], 4);
    this.disc(f, u, v, hub, -24, -6, m);
    const one = bladeGeometry(hub - 1, Math.min(r, s) - 1.5, 17, n);
    const blade = one.index ? one.toNonIndexed() : one;
    blade.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((blade.attributes.position!.count) * 2), 2));
    for (let i = 0; i < n; i++) {
      const b = blade.clone();
      b.rotateZ((i / n) * Math.PI * 2);
      b.translate(u, -v, -14);
      this.put(f, b, m);
    }
    blade.dispose();
    // The arms that hold the motor, on the far side.
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + 0.3 + (i * Math.PI) / 2;
      const [c, e] = [Math.cos(a), Math.sin(a)];
      this.wire(f, [u + c * hub * 0.9, v + e * hub * 0.9], [u + c * (r + 1), v + e * (r + 1)], 3.4, -25.5, this.p.duct);
    }
  }

  screwHead(f: THREE.Matrix4, u: number, v: number, r = 3.2, m = this.p.screw) {
    this.disc(f, u, v, r, 0, 0.7, m, r * 0.85);
    this.box(f, [u - r * 0.55, v - 0.4, u + r * 0.55, v + 0.4], 0.7, 0.75, this.p.black);
    this.box(f, [u - 0.4, v - r * 0.55, u + 0.4, v + r * 0.55], 0.7, 0.75, this.p.black);
  }
  /** A straight wire. */
  wire(f: THREE.Matrix4, [a, b]: Pt, [c, e]: Pt, t: number, d: number, m: THREE.Material) {
    const l = Math.hypot(c - a, e - b);
    const g = new THREE.CylinderGeometry(t / 2, t / 2, l, 6);
    g.rotateZ(Math.atan2(-(e - b), c - a) - Math.PI / 2);
    g.translate((a + c) / 2, -(b + e) / 2, d);
    this.put(f, g, m);
  }
  /** Wires along an outline, closed. */
  loop(f: THREE.Matrix4, pts: Pt[], t: number, d: number, m: THREE.Material) {
    pts.forEach((p, i) => this.wire(f, p, pts[(i + 1) % pts.length]!, t, d, m));
  }

  /**
   * The AC socket: its black surround `r` (with screw ears along or across), a sunk opening and three blades. The
   * opening is where the end's sheet must be left open: `acOpening`.
   */
  acSocket(f: THREE.Matrix4, r: Rect, ears?: 'h' | 'v') {
    const [a, b, c, e] = r;
    const o = acOpening(r);
    const upright = e - b > c - a;
    const x = 9;
    const shape: Pt[] =
      ears === 'h' ? [[a, b], [c, b], [c + x, (b + e) / 2 - 4], [c + x, (b + e) / 2 + 4], [c, e], [a, e], [a - x, (b + e) / 2 + 4], [a - x, (b + e) / 2 - 4]]
      : ears === 'v' ? [[a, b], [(a + c) / 2 - 4, b - x], [(a + c) / 2 + 4, b - x], [c, b], [c, e], [(a + c) / 2 + 4, e + x], [(a + c) / 2 - 4, e + x], [a, e]]
      : cutRect(r, 0.8);
    this.plate(f, shape, 0, 1.3, this.p.plastic, [{ pts: o }]);
    if (ears) for (const s of [-1, 1]) this.screwHead(f, ears === 'h' ? (a + c) / 2 + s * ((c - a) / 2 + 4.5) : (a + c) / 2, ears === 'v' ? (b + e) / 2 + s * ((e - b) / 2 + 4.5) : (b + e) / 2, 2);
    const [u, v] = [(a + c) / 2, (b + e) / 2];
    this.box(f, [a + 2, b + 2, c - 2, e - 2], -11, -10, this.p.black);
    // Its own walls, so the coils beside it don't show through the opening.
    this.plate(f, [a + 2, b + 2, c - 2, e - 2], -10, 0, this.p.black, [{ pts: o }]);
    for (const [du, dv] of [[-7, 2], [7, 2], [0, -3]] as Pt[]) {
      const [x0, y0] = upright ? [u + dv, v + du] : [u + du, v + dv];
      this.box(f, upright ? [x0 - 2, y0 - 1, x0 + 2, y0 + 1] : [x0 - 1, y0 - 2, x0 + 1, y0 + 2], -10, -2, this.p.pin);
    }
  }
  /** A rocker switch in its frame, pressed at one end, marked I and O. */
  rocker(f: THREE.Matrix4, [a, b, c, e]: Rect, m: THREE.Material = this.p.black) {
    this.plate(f, [a, b, c, e], 0, 0.8, this.p.plastic, [], 1);
    const upright = e - b > c - a;
    const i = 1.8;
    if (upright) {
      this.taper(f, [a + i, b + i, c - i, (b + e) / 2], [a + i, b + i, c - i, (b + e) / 2], 0.5, 1.4, m);
      this.box(f, [a + i, (b + e) / 2, c - i, e - i], 0.5, 1, m);
    } else {
      this.box(f, [a + i, b + i, (a + c) / 2, e - i], 0.5, 1.4, m);
      this.box(f, [(a + c) / 2, b + i, c - i, e - i], 0.5, 1, m);
    }
    const [u, v] = [(a + c) / 2, (b + e) / 2];
    const mark = this.paint('#d8dadd');
    const q = (upright ? e - b : c - a) * 0.22;
    if (upright) this.flat(f, [u - 0.25, v - q - 1.6, u + 0.25, v - q + 1.6], 1.45, mark);
    else this.flat(f, [u - q - 1.6, v - 0.25, u - q + 1.6, v + 0.25], 1.45, mark);
    const o = new THREE.RingGeometry(1.1, 1.6, 16);
    o.translate(upright ? u : u + q, upright ? -(v + q) : -v, 1.05);
    this.put(f, o, mark);
  }

  /**
   * A cable socket: a black block of `cols` x `rows` wells, `deep` mm down to a pin each, with a latch on side `tab`.
   * The panel must be left open behind it (`socketOpening`). Every other well has two corners cut, the keying that keeps
   * a plug from going in the wrong way; which ones differs between sockets, so the pattern here is only typical.
   */
  socket(f: THREE.Matrix4, [a, b, c, e]: Rect, cols: number, rows: number, tab: 't' | 'b' | 'l' | 'r' | null, sense = false, m: THREE.Material = this.p.socket, deep = 6.5) {
    const [u, v] = [(a + c) / 2, (b + e) / 2];
    const [pw, ph] = [(c - a - 1.2) / cols, (e - b - 1.2) / rows];
    const wells: Hole[] = [];
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const [x, y] = [a + 0.6 + (i + 0.5) * pw, b + 0.6 + (j + 0.5) * ph];
        const [hw, hh] = [pw / 2 - 0.35, ph / 2 - 0.35];
        const [x0, y0, x1, y1] = [x - hw, y - hh, x + hw, y + hh];
        const q = Math.min(hw, hh) * 0.55;
        wells.push({ pts: sense || (i + j) % 2 ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : j < rows / 2 ? [[x0 + q, y0], [x1 - q, y0], [x1, y0 + q], [x1, y1], [x0, y1], [x0, y0 + q]] : [[x0, y0], [x1, y0], [x1, y1 - q], [x1 - q, y1], [x0 + q, y1], [x0, y1 - q]] });
        const t = Math.min(0.55, hw * 0.4);
        this.box(f, [x - t, y - t, x + t, y + t], -deep, -Math.min(0.8, deep * 0.3), this.p.pin);
      }
    this.plate(f, [a, b, c, e], -deep, 1, m, wells);
    this.flat(f, [a, b, c, e], -deep, this.p.dark);
    const t = sense ? 2.2 : 3;
    const l = 2.6;
    // The ledge the plug's latch snaps over: it slopes up from the panel to a lip.
    if (tab === 't') this.taper(f, [u - l, b - t, u + l, b], [u - l, b - t * 0.45, u + l, b], 0, 1.4, m);
    if (tab === 'b') this.taper(f, [u - l, e, u + l, e + t], [u - l, e, u + l, e + t * 0.45], 0, 1.4, m);
    if (tab === 'l') this.taper(f, [a - t, v - l, a, v + l], [a - t * 0.45, v - l, a, v + l], 0, 1.4, m);
    if (tab === 'r') this.taper(f, [c, v - l, c + t, v + l], [c, v - l, c + t * 0.45, v + l], 0, 1.4, m);
  }
  flat(f: THREE.Matrix4, [a, b, c, e]: Rect, d: number, m: THREE.Material) {
    const g = new THREE.PlaneGeometry(c - a, e - b);
    g.translate((a + c) / 2, -(b + e) / 2, d);
    this.put(f, g, m);
  }
}

/** The opening of an AC socket with surround `r`: a rectangle with two corners cut, as on every C14 inlet. */
export function acOpening([a, b, c, e]: Rect): Pt[] {
  const i = 3;
  const [x0, y0, x1, y1] = [a + i, b + i, c - i, e - i];
  return e - b > c - a ? [[x0 + 4, y0], [x1, y0], [x1, y1], [x0 + 4, y1], [x0, y1 - 5], [x0, y0 + 5]] : [[x0 + 5, y0], [x1 - 5, y0], [x1, y0 + 4], [x1, y1], [x0, y1], [x0, y0 + 4]];
}

/** What a panel must leave open for a socket: a hair inside its outline, so the socket's rim covers the cut. */
export const socketOpening = ([a, b, c, e]: Rect): Hole => ({ r: [a + 0.25, b + 0.25, c - 0.25, e - 0.25] });
