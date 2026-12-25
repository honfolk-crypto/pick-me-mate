/**
 * Memory sticks drawn as their line's real ones (ramDesigns.ts): the circuit board with its gold contacts, the
 * heatspreader's outline with its raised parts and print on both faces, and the rainbow light bar. Kits of an unknown line
 * keep a plain spreader.
 *
 * Local frame, in mm: x along the stick (0 to len), y up from the top of the slot (0 to h), z through it (0 to 7). The
 * contacts reach SEAT mm further down, into the slot.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { printTexture } from './fanMarks';
import { RAM_DESIGNS, type Finish, type Pen, type Pt, type RamDesign } from './ramDesigns';
import { techWord } from './ramLetters';
import type { RamLookId } from './ramLookList';

export interface RamRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  /** The rainbow light. Its picture runs along u, one turn of the colours per unit. */
  light(): THREE.Material;
}

export interface RamInput {
  look: RamLookId | null;
  len: number;
  h: number;
  colour: string;
  rgb: boolean;
}

/** Thickness of a stick with its spreaders. */
export const STICK_T = 7;
/** How far the contacts reach into the slot. */
export const SEAT = 4;
/** The body stands this far in from the stick's full thickness, which the raised parts then use. */
const INSET = 0.8;
const PCB = 1.3;
/** Thickness of each heatspreader plate. */
const PLATE = 1.2;
/** Height of a standard module's board. */
const PCB_H = 31.25;

/** Where the key notch sits along the board seen from the face with the names, as a share of its length. */
const KEY = { ddr5: 0.509, ddr4: 0.466 };
/** Heights of the clip notches in the board's ends, and how deep they go. */
const CLIPS = [[4.2, 6.6], [10.9, 13.7]] as const;
const CLIP_DEEP = 2;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const PLAIN: RamDesign = { frame: [0, 400, 100, 0], body: [[8, 0], [392, 0], [392, 86], [8, 86]], art: () => {} };

let brushedTex: THREE.DataTexture | null = null;
/** Fine streaks along the stick, for brushed metal. */
function brushed(): THREE.DataTexture {
  if (brushedTex) return brushedTex;
  const W = 64;
  const H = 128;
  const px = new Uint8Array(W * H * 4);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < H; y++) {
    const row = 205 + rnd() * 50;
    for (let x = 0; x < W; x++) {
      const v = Math.min(255, row + (rnd() - 0.5) * 10);
      px.set([v, v, v, 255], (y * W + x) * 4);
    }
  }
  brushedTex = new THREE.DataTexture(px, W, H);
  brushedTex.wrapS = brushedTex.wrapT = THREE.RepeatWrapping;
  brushedTex.magFilter = THREE.LinearFilter;
  brushedTex.minFilter = THREE.LinearMipmapLinearFilter;
  brushedTex.generateMipmaps = true;
  brushedTex.repeat.set(1 / 60, 1 / 14);
  brushedTex.colorSpace = THREE.SRGBColorSpace;
  brushedTex.needsUpdate = true;
  return brushedTex;
}

const FINISH: Record<Finish, THREE.MeshStandardMaterialParameters> = {
  paint: { metalness: 0.12, roughness: 0.62 },
  satin: { metalness: 0.5, roughness: 0.42 },
  brushed: { metalness: 0.55, roughness: 0.36 },
  gloss: { metalness: 0.1, roughness: 0.16 },
};

/** A pen on a canvas in picture pixels; `back` mirrors places left to right but keeps words readable. */
function pen(g: CanvasRenderingContext2D, across: (x: number) => number, Y: (y: number) => number, k: number, back: boolean): Pen {
  let X = across;
  const path = (pts: Pt[]) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  };
  return {
    poly: (col, ...shapes) => {
      g.fillStyle = col;
      for (const s of shapes) {
        path(s);
        g.closePath();
        g.fill();
      }
    },
    fade: ([x0, y0, c0], [x1, y1, c1], ...shapes) => {
      const f = g.createLinearGradient(X(x0), Y(y0), X(x1), Y(y1));
      f.addColorStop(0, c0);
      f.addColorStop(1, c1);
      g.fillStyle = f;
      for (const s of shapes) {
        path(s);
        g.closePath();
        g.fill();
      }
    },
    line: (col, w, ...runs) => {
      g.strokeStyle = col;
      g.lineWidth = w * k;
      g.lineJoin = 'round';
      for (const r of runs) {
        path(r);
        g.stroke();
      }
    },
    dots: (col, r, at) => {
      g.fillStyle = col;
      for (const [x, y] of at) {
        g.beginPath();
        g.arc(X(x), Y(y), r * k, 0, Math.PI * 2);
        g.fill();
      }
    },
    word: (text, x, y, w, col, o = {}) => {
      g.save();
      g.font = `${o.slant ? 'italic ' : ''}${o.weight ?? 700} 100px Inter, "Helvetica Neue", Arial, sans-serif`;
      const gap = (o.gap ?? 0) * 100;
      const chars = gap ? [...text] : [text];
      const wide = chars.map((c) => g.measureText(c).width);
      const total = wide.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
      const s = (w * k) / total;
      g.translate(X(x), Y(y));
      g.rotate((((back ? -1 : 1) * (o.turn ?? 0)) * Math.PI) / 180);
      g.scale(s, s * (o.tall ?? 1));
      g.fillStyle = col;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      let at = -total / 2;
      chars.forEach((c, i) => {
        g.fillText(c, at, 6);
        at += wide[i]! + gap;
      });
      g.restore();
    },
    tech: (text, x, y, w, col, o = {}) => {
      g.save();
      g.translate(X(x), Y(y));
      g.rotate((((back ? -1 : 1) * (o.turn ?? 0)) * Math.PI) / 180);
      g.scale(k, k);
      techWord(g, text, w, col, o);
      g.restore();
    },
    group: (cx, draw) => {
      X = (x) => across(cx) + (x - cx) * k;
      draw();
      X = across;
    },
    mark: (x, y, draw) => {
      g.save();
      g.translate(X(x), Y(y));
      g.scale(k, k);
      draw(g);
      g.restore();
    },
  };
}

/**
 * Paint the edges of parts pressed out of the plate (`up`) or into it, as light from above shows them: an edge facing the
 * light is bright and one facing away is dark. The steps themselves are too shallow to build.
 */
function pressed(p: Pen, shapes: Pt[][], up: boolean, pale: boolean, dim: boolean, w: number) {
  for (const s of shapes) {
    if (!up) p.poly(pale ? 'rgba(40,46,58,0.08)' : `rgba(0,0,0,${dim ? 0.3 : 0.12})`, s);
    const turn = Math.sign(s.reduce((a, [x, y], i) => a + x * s[(i + 1) % s.length]![1] - s[(i + 1) % s.length]![0] * y, 0));
    s.forEach((a, i) => {
      const b = s[(i + 1) % s.length]!;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-6) return;
      // How far the edge faces up and to the left.
      const lit = ((turn * ((a[0] - b[0]) * 0.94 - (b[1] - a[1]) * 0.34)) / l) * (up ? 1 : -1);
      const k = Math.abs(lit);
      if (k > 0.08) p.line(lit > 0 ? `rgba(255,255,255,${(pale ? 0.9 : 0.24) * k})` : pale ? `rgba(60,66,80,${0.45 * k})` : `rgba(0,0,0,${0.85 * k})`, w, [a, b]);
    });
  }
}

/** The board's outline: clip notches in both ends, cut top corners, the key notch and a contact edge that bows a little. */
function boardShape(len: number, top: number, key: number): THREE.Shape {
  const s = new THREE.Shape();
  const end = (x: number, d: number, up: boolean) => {
    const at = CLIPS.map(([a, b]) => [[x, a], [x + d, a], [x + d, b], [x, b]] as Pt[]);
    for (const p of up ? at.flat() : at.reverse().flatMap((q) => q.reverse())) s.lineTo(...p);
  };
  s.moveTo(0.4, -SEAT + 0.15);
  s.quadraticCurveTo(key * 0.6, -SEAT - 0.05, key - 1.2, -SEAT + 0.05);
  s.lineTo(key - 1.2, -0.6);
  s.absarc(key, -0.6, 1.2, Math.PI, 0, true);
  s.lineTo(key + 1.2, -SEAT + 0.05);
  s.quadraticCurveTo(key + (len - key) * 0.4, -SEAT - 0.05, len - 0.4, -SEAT + 0.15);
  s.lineTo(len, -SEAT + 0.55);
  end(len, -CLIP_DEEP, true);
  s.lineTo(len, top - 1.4);
  s.lineTo(len - 1.4, top);
  s.lineTo(1.4, top);
  s.lineTo(0, top - 1.4);
  end(0, CLIP_DEEP, false);
  s.lineTo(0, -SEAT + 0.55);
  s.closePath();
  for (const x of [1.7, len - 1.7]) {
    const hole = new THREE.Path();
    hole.absarc(x, 0.1, 0.75, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  return s;
}

export function styledRam(c: RamInput, reg: RamRegistry): THREE.Group {
  const { len, h } = c;
  const out = new THREE.Group();
  const g = new THREE.Group();
  // Drawn with the face in the makers' pictures towards +z, then turned so that face looks the way the stick is seen in
  // a case (from the front, through the glass).
  g.rotation.y = Math.PI;
  g.position.set(len, 0, STICK_T);
  out.add(g);
  const add = (parts: THREE.BufferGeometry[], m: THREE.Material, shadow = true) => {
    if (!parts.length) return;
    // Rounded parts come with an index and extruded ones without; merging needs them alike.
    const flat = parts.map((q) => {
      const f = q.index ? q.toNonIndexed() : q;
      if (f !== q) q.dispose();
      return f;
    });
    const geo = flat.length === 1 ? flat[0]! : mergeGeometries(flat)!;
    if (flat.length > 1) for (const q of flat) q.dispose();
    const mesh = new THREE.Mesh(reg.geo(geo), m);
    mesh.castShadow = mesh.receiveShadow = shadow;
    g.add(mesh);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const mid = STICK_T / 2;
  const [b0, b1] = [mid - PCB / 2, mid + PCB / 2];

  const bare = c.look === 'crucial-bare';
  const { l: light, s: strong } = new THREE.Color(c.colour).getHSL({ h: 0, s: 0, l: 0 });
  const pale = light > 0.6;
  /** Black and grey kits: a coloured one's grooves are shaded less. */
  const dim = !pale && strong < 0.35;
  const D = (c.look && RAM_DESIGNS[c.look]?.(pale)) || PLAIN;

  // ----- circuit board and its gold contacts, 144 a side, either side of the key notch -----
  const top = Math.min(bare ? h : h - 1.2, PCB_H - SEAT);
  const key = len * (D.key ?? (D.ddr4 ? KEY.ddr4 : KEY.ddr5));
  add([new THREE.ExtrudeGeometry(boardShape(len, top, key), { depth: PCB, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, b0)], reg.mat({ color: bare ? '#15161a' : '#121418', roughness: 0.55 }));
  // Two faces a contact, not a box: nothing but its front is ever seen. All in one go, as there are 576 of them.
  const at: number[] = [];
  const [p0, p1] = [-SEAT + 0.35, -SEAT + 2.95];
  for (const [x0, x1] of [[3.2, key - 2.2], [key + 2.2, len - 3.2]] as const) {
    const n = Math.round((x1 - x0) / 0.85);
    const p = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [x0 + p * (i + 0.15), x0 + p * (i + 0.85)];
      for (const [u, v, z] of [[a, b, b1 + 0.04], [b, a, b0 - 0.04]] as const) at.push(u, p0, z, v, p0, z, v, p1, z, u, p0, z, v, p1, z, u, p1, z);
    }
  }
  const pins = new THREE.BufferGeometry();
  pins.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  pins.setAttribute('normal', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 < 2 ? 0 : i % 36 < 18 ? 1 : -1)), 3));
  pins.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((at.length / 3) * 2), 2));
  add([pins], reg.mat({ color: '#ecc254', metalness: 0.45, roughness: 0.34 }), false);

  // ----- what sits on the board: memory chips, their small capacitors and the resistors above the contacts -----
  const chips: THREE.BufferGeometry[] = [];
  const caps: THREE.BufferGeometry[] = [];
  const both = (into: THREE.BufferGeometry[], x0: number, x1: number, y0: number, y1: number, d: number) => {
    into.push(box(x0, x1, y0, y1, b1, b1 + d));
    if (!bare) into.push(box(x0, x1, y0, y1, b0 - d, b0));
  };
  for (const x0 of [5.2, 85]) {
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * 11.3;
      both(chips, x, x + 9.1, 1.4, 12.7, 0.85);
      if (bare) for (const y of [2.4, 6, 9, 11.4]) caps.push(box(x + 9.8, x + 10.5, y, y + 1.1, b1, b1 + 0.5));
    }
  }
  if (bare) {
    // The power chip with its two coils and the parts round it.
    chips.push(box(66.4, 70.2, 18.4, 22.2, b1, b1 + 0.8), box(58.5, 61.5, 22.8, 24.8, b1, b1 + 0.9));
    const coils = [box(61.8, 65, 20.4, 23.2, b1, b1 + 1.2), box(61.8, 65, 16.8, 19.6, b1, b1 + 1.2), box(72, 74.6, 20.4, 22.6, b1, b1 + 1.2)];
    add(coils, reg.mat({ color: '#8b857c', metalness: 0.3, roughness: 0.55 }));
    for (const y of [16.6, 18.2, 19.8, 21.6]) caps.push(box(58.4, 60.2, y, y + 0.9, b1, b1 + 0.6));
    for (const x of [65.5, 67, 68.7, 70.3]) caps.push(box(x, x + 0.9, 23.6, 25.4, b1, b1 + 0.6), box(x, x + 0.9, 14.2, 15.9, b1, b1 + 0.6));
    for (const y of [20.2, 21.6]) caps.push(box(76, 77.8, y, y + 0.9, b1, b1 + 0.6));
  } else {
    for (const [x0, x1] of [[7, key - 8], [key + 8, len - 7]] as const) for (let x = x0, i = 0; x < x1; x += 1.7, i++) if (i % 7 < 5) both(caps, x, x + 0.6, 0.1, 1, 0.35);
  }
  add(chips, reg.mat({ color: bare ? '#2e3034' : '#17181b', roughness: 0.6 }), bare);
  if (bare) {
    // Each ceramic part has a bright solder end either side.
    const ends = caps.flatMap((q) => {
      q.computeBoundingBox();
      const { min: a, max: b } = q.boundingBox!;
      const wide = b.x - a.x > b.y - a.y;
      const t = Math.max(b.x - a.x, b.y - a.y) * 0.24;
      const o = 0.04;
      return wide
        ? [box(a.x - o, a.x + t, a.y - o, b.y + o, b1, b.z + o), box(b.x - t, b.x + o, a.y - o, b.y + o, b1, b.z + o)]
        : [box(a.x - o, b.x + o, a.y - o, a.y + t, b1, b.z + o), box(a.x - o, b.x + o, b.y - t, b.y + o, b1, b.z + o)];
    });
    add(ends, reg.mat({ color: '#d5d7da', metalness: 0.55, roughness: 0.35 }), false);
    // The legs of the power chip.
    const legs = range(5).flatMap((i) => [box(66.7 + i * 0.75, 67 + i * 0.75, 18.05, 22.55, b1, b1 + 0.12), box(66.05, 70.55, 18.75 + i * 0.75, 19.05 + i * 0.75, b1, b1 + 0.12)]);
    add(legs, reg.mat({ color: '#c9ccd1', metalness: 0.6, roughness: 0.35 }), false);
  }
  add(caps, reg.mat({ color: bare ? '#b39a72' : '#a39b8c', metalness: 0.35, roughness: 0.45 }), false);

  const H = h + SEAT;
  const [fx0, fx1, fy0, fy1] = D.frame;
  const mm = len / (fx1 - fx0);
  /** A picture for one face, in the design's own pixels. */
  const face = (what: string, draw: (p: Pen, g2: CanvasRenderingContext2D) => void, back = false, px = 1536) =>
    printTexture(`ram|${what}|${c.look}|${pale}|${back}|${H}|${len}`, len, H, (g2) => {
      g2.translate(-len / 2, -H / 2);
      const X = (x: number) => (x - fx0) * mm;
      draw(pen(g2, back ? (x) => len - X(x) : X, (y) => ((y - fy1) / (fy0 - fy1)) * H, mm, back), g2);
    }, px);

  if (bare) {
    const t = face('bare', (p) => D.art(p, '#f2f3f5'));
    const etched = face('etched', (p) => D.relief?.(p));
    for (const [q, z] of [[etched, 0.03], [t, 0.9]] as const) if (q) add([new THREE.PlaneGeometry(len, H).translate(len / 2, h - H / 2, b1 + z)], reg.mat({ map: q, transparent: true, depthWrite: false, roughness: 0.5 }), false);
    // The far side has no chips, only the same copper under its lacquer.
    if (etched) add([new THREE.PlaneGeometry(len, H).rotateY(Math.PI).translate(len / 2, h - H / 2, b0 - 0.05)], reg.mat({ map: etched, transparent: true, depthWrite: false, roughness: 0.5 }), false);
    return out;
  }

  const X = (x: number) => Math.min(len, Math.max(0, (x - fx0) * mm));
  const Y = (y: number) => Math.min(h, ((fy0 - y) / (fy0 - fy1)) * H - SEAT);
  const shape = (pts: Pt[]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(X(x), Y(y))));
  /** Windows cut through the spreader from face to face. */
  const windows = (D.windows ?? []).map((w) => new THREE.Path(w.map(([x, y]) => new THREE.Vector2(X(x), Y(y)))));
  const cut = (s: THREE.Shape) => ((s.holes = windows), s);
  /** A block of this outline from z0 to z1, its edges eased inwards so it stays inside the outline. */
  const block = (pts: Pt[], z0: number, z1: number, ease = 0.3, open = false) => {
    const e = Math.min(ease, (z1 - z0) / 3);
    return new THREE.ExtrudeGeometry(open ? cut(shape(pts)) : shape(pts), { depth: z1 - z0 - 2 * e, bevelEnabled: e > 0, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2 }).translate(0, 0, z0 + e);
  };
  /** A raised part standing `d` out of the plate at z, its sides sloping in by `slope` mm. */
  const rise = (pts: Pt[], z: number, d: number, slope: number) =>
    new THREE.ExtrudeGeometry(shape(pts), { depth: 0.01, bevelEnabled: true, bevelThickness: d, bevelSize: slope, bevelOffset: -slope, bevelSegments: 1 }).translate(0, 0, z);

  /** The same, with its sides reaching out to a foot of any shape. */
  const loft = (pts: Pt[], foot: Pt[], z: number, d: number) => {
    const at: number[] = [];
    const [a, b] = [foot, pts].map((q) => q.map(([x, y]): Pt => [X(x), Y(y)])) as [Pt[], Pt[]];
    const tri = (...q: [number, number, number][]) => at.push(...q.flat());
    const cap = THREE.ShapeUtils.triangulateShape(b.map(([x, y]) => new THREE.Vector2(x, y)), []);
    // Points run clockwise seen from the front, as in the pictures.
    for (const s of [1, -1]) {
      const face = (...q: [number, number, number][]) => (s > 0 ? tri(...q) : tri(...q.reverse()));
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length;
        const [p, q, r, t]: [number, number, number][] = [[...a[i]!, z], [...a[j]!, z], [...b[j]!, z + s * d], [...b[i]!, z + s * d]];
        face(p!, r!, q!);
        face(p!, t!, r!);
      }
      for (const [i, j, k] of cap as [number, number, number][]) {
        const [p, q, r] = [b[i]!, b[j]!, b[k]!];
        const ccw = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
        const [u, v] = ccw ? [q, r] : [r, q];
        face([...p, z + s * d], [...u, z + s * d], [...v, z + s * d]);
      }
    }
    const g3 = new THREE.BufferGeometry();
    g3.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g3.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((at.length / 3) * 2).fill(0), 2));
    g3.computeVertexNormals();
    return g3;
  };

  // ----- heatspreader: a plate either side of the board, closed along the top -----
  const lit = c.rgb && !!D.light;
  const colour = D.base ?? c.colour;
  const [f0, f1] = [INSET, STICK_T - INSET];
  // Fine grain on the paint, with the design's grooves and patterns cut into it.
  const relief = face('relief', (p, g2) => {
    g2.fillStyle = '#808080';
    g2.fillRect(0, 0, len, H);
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26000; i++) {
      g2.fillStyle = rnd() > 0.5 ? '#868686' : '#7a7a7a';
      g2.fillRect(rnd() * len, rnd() * H, 0.16, 0.16);
    }
    D.relief?.(p);
  });
  if (relief) {
    // Surfaces carry millimetres as their picture coordinates.
    relief.colorSpace = THREE.NoColorSpace;
    relief.repeat.set(1 / len, 1 / H);
    relief.offset.set(0, SEAT / H);
  }
  const bump = relief ? { bumpMap: relief, bumpScale: 1.6 } : {};
  const fronts: THREE.BufferGeometry[] = [];
  /** Give parts millimetre picture coordinates and remember them for the print. */
  const mapped = (q: THREE.BufferGeometry, turned = false) => {
    const at = q.getAttribute('position');
    const uv = q.getAttribute('uv');
    for (let i = 0; i < at.count; i++) uv.setXY(i, turned ? len - at.getX(i) : at.getX(i), at.getY(i));
    fronts.push(q);
    return q;
  };
  const twin = !!D.twin || D.twist !== undefined;
  /** The same outline for the far plate: turned about where the plates are twins, or else simply behind the near one. */
  const far = (pts: Pt[]): Pt[] => (!twin ? pts : pts.map(([x, y]): Pt => [fx0 + fx1 - x, y]).reverse());
  const same = [mapped(block(D.body, f1 - PLATE, f1, 0.35, true)), mapped(block(far(D.body), f0, f0 + PLATE, 0.35, true), twin)];
  // The closed top, a little lower than the plates so the seam between them shows.
  const line = Math.min(top + 0.4, h - 1.6);
  const low = D.twist === undefined ? h : Y(D.twist);
  const lid = clipAbove(D.body.map(([x, y]): Pt => [X(x), Math.min(low, Y(y))]), line);
  if (lid.length > 2) same.push(mapped(new THREE.ExtrudeGeometry(cut(new THREE.Shape(lid.map(([x, y]) => new THREE.Vector2(Math.min(len - 0.3, Math.max(0.3, x)), Math.max(line, y - 0.35))))), { depth: STICK_T - 2 * INSET - 0.6, bevelEnabled: false }).translate(0, 0, INSET + 0.3)));
  const others = new Map<string, THREE.BufferGeometry[]>();
  for (const r of D.raised ?? []) {
    const d = INSET * r.up * 0.95;
    for (const back of [false, true]) {
      const place = (pts: Pt[]) => (back ? far(pts) : pts);
      const z = back ? f0 : f1;
      const q = mapped(r.foot ? loft(place(r.pts), place(r.foot), z, d) : rise(place(r.pts), z, d, r.slope ?? 0.2), back && twin);
      const col = (back && r.back?.col) || r.col;
      const finish = (back && r.back?.finish) || r.finish || 'paint';
      if (!col && finish === 'paint') same.push(q);
      else {
        const id = `${col ?? colour}|${finish}`;
        others.set(id, [...(others.get(id) ?? []), q]);
      }
    }
  }
  add(same, reg.mat({ color: colour, ...FINISH.paint, ...bump }));
  for (const [id, parts] of others) {
    const [color, finish] = id.split('|') as [string, Finish];
    add(parts, reg.mat({ color, ...FINISH[finish], ...(finish === 'brushed' ? { map: brushed() } : finish === 'gloss' ? {} : bump) }));
  }
  add((D.fins ?? []).map((f) => mapped(block(f, INSET, STICK_T - INSET, 0.2))), reg.mat({ color: pale ? '#d9dce1' : '#0c0d10', ...FINISH.gloss }));
  const screws = (D.screws ?? []).flatMap(([x, y, r]) =>
    [1, -1].flatMap((s) => {
      const z = s > 0 ? f1 : f0;
      const ring = new THREE.LatheGeometry([[0.45, -0.2], [0.5, 0.3], [0.85, 0.42], [1, 0.25], [1, -0.2]].map(([a, b]) => new THREE.Vector2(a! * r, b!)), 18).rotateX((s * Math.PI) / 2);
      return [ring.translate(X(x), Y(y), z)];
    }),
  );
  add(screws, reg.mat({ color: '#565b65', metalness: 0.75, roughness: 0.35 }));
  add((D.screws ?? []).flatMap(([x, y, r]) => [1, -1].map((s) => new THREE.CircleGeometry(r * 0.5, 6).rotateY(s > 0 ? 0 : Math.PI).translate(X(x), Y(y), (s > 0 ? f1 : f0) + s * 0.1))), reg.mat({ color: '#050506', roughness: 0.8 }), false);

  /** What makes the bar look lit from within: paler where its lamps sit, and its colours falling on the metal beside it. */
  const glow = (light: THREE.Material) => {
    const shapes = D.light!.map((l) => l.map(([x, y]): Pt => [X(x), h - Y(y)]));
    const trace = (g2: CanvasRenderingContext2D, s: Pt[]) => {
      g2.beginPath();
      s.forEach(([x, y], i) => (i ? g2.lineTo(x, y) : g2.moveTo(x, y)));
      g2.closePath();
    };
    const map = (what: string, px: number, draw: (g2: CanvasRenderingContext2D) => void) =>
      printTexture(`ram|${what}|${c.look}|${H}|${len}`, len, H, (g2) => {
        g2.translate(-len / 2, -H / 2);
        g2.fillStyle = '#000';
        g2.fillRect(0, 0, len, H);
        draw(g2);
      }, px);
    const lamps = map('lamps', 512, (g2) => {
      for (const s of shapes) {
        const ys = s.map((q) => q[1]);
        const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
        g2.save();
        trace(g2, s);
        g2.clip();
        for (let x = len / 20; x < len; x += len / 10) {
          const f = g2.createRadialGradient(0, 0, 0, 0, 0, 1);
          f.addColorStop(0, '#6e6e6e');
          f.addColorStop(0.5, '#383838');
          f.addColorStop(1, '#101010');
          g2.save();
          g2.translate(x, (y0 + y1) / 2);
          g2.scale(len / 18, Math.max(2.5, (y1 - y0) * 0.7));
          g2.fillStyle = f;
          g2.fillRect(-0.9, -1, 1.8, 2);
          g2.restore();
        }
        g2.restore();
      }
    });
    const spill = map('spill', 256, (g2) => {
      g2.lineJoin = 'round';
      g2.globalCompositeOperation = 'lighter';
      for (let i = 1; i <= 12; i++) {
        g2.strokeStyle = '#0d0d0d';
        g2.lineWidth = i * 1.5;
        for (const s of shapes) {
          trace(g2, s);
          g2.stroke();
        }
      }
    });
    const hues = (light as THREE.MeshStandardMaterial).emissiveMap;
    const over = { color: '#000000', emissive: '#ffffff', transparent: true, depthWrite: false, roughness: 1, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 } as const;
    const skins = (from: THREE.BufferGeometry[]) => ([1, -1] as const).flatMap((sign) => decal(from, 'z', sign, len, H, !twin) ?? []);
    if (lamps) add(skins(bars), reg.mat({ ...over, emissiveMap: lamps }), false);
    if (!spill || !hues) return;
    // The shape of the glow on one set of picture coordinates, the drifting colours on the other.
    spill.channel = 1;
    const on = skins(fronts);
    for (const q of on) {
      const uv = q.getAttribute('uv') as THREE.BufferAttribute;
      const at = q.getAttribute('position');
      q.setAttribute('uv1', uv.clone());
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (at.getX(i) / len) * 0.8, 0.5);
    }
    add(on, reg.mat({ ...over, emissiveMap: hues, alphaMap: spill, emissiveIntensity: 0.55 * (D.spill ?? 1) }), false);
  };

  // ----- light bar: frosted plastic with the colours running along it -----
  const bars: THREE.BufferGeometry[] = [];
  if (D.light) {
    const hued = (q: THREE.BufferGeometry) => {
      const at = q.getAttribute('position');
      const uv = q.getAttribute('uv');
      for (let i = 0; i < at.count; i++) uv.setXY(i, (at.getX(i) / len) * 0.8, 0.5);
    };
    // Between twin plates the light comes forward over the low part of each, and stops against the high part of the other.
    const at: [Pt[], number, number][] = D.twist === undefined
      ? D.light.map((l) => [l, INSET - 0.15, STICK_T - INSET + 0.15])
      : D.light.flatMap((l): [Pt[], number, number][] => [[l, f0 + PLATE, f1 - 0.1], [far(l), f0 + 0.1, f1 - PLATE]]);
    const parts = at.map(([l, z0, z1]) => {
      const q = block(l, z0, z1, 0.45);
      bars.push(q.clone());
      hued(q);
      return q;
    });
    for (const l of D.lamps ?? []) {
      const q = block(l, f1 - 0.4, f1 + 0.12, 0.05);
      bars.push(q.clone());
      hued(q);
      parts.push(q);
    }
    const light = lit ? reg.light() : null;
    add(parts, light ?? reg.mat({ color: '#d9dce1', roughness: 0.4 }));
    if (light) glow(light);
  }

  // ----- print, laid on the surfaces themselves so it follows every step -----
  if (D !== PLAIN) {
    const ink = pale ? '#17191d' : '#f2f3f5';
    const surfaces = [...fronts, ...bars];
    const print = (t: THREE.Texture | null, axis: 'y' | 'z', sign: 1 | -1) => {
      if (!t) return;
      const q = decal(surfaces, axis, sign, len, H);
      if (q) add([q], reg.mat({ map: t, transparent: true, depthWrite: false, roughness: 0.45, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), false);
    };
    const w = 0.3 / mm;
    for (const back of [false, true])
      print(face(back ? 'back' : 'print', (p) => {
        pressed(p, D.dents ?? [], false, pale, dim, w);
        pressed(p, D.emboss ?? [], true, pale, dim, w);
        (back && D.back ? D.back : D.art)(p, ink);
      }, back && !twin), 'z', back ? -1 : 1);
    if (D.sticker) {
      const [x0, y0, x1, y1] = D.sticker.box;
      const [wide, tall] = [(x1 - x0) * mm, ((y1 - y0) / (fy0 - fy1)) * H];
      const t = printTexture(`ram|sticker|${c.look}|${H}|${len}`, wide, tall, (g2) => {
        g2.translate(-wide / 2, -tall / 2);
        D.sticker!.art(pen(g2, (x) => (x - x0) * mm, (y) => ((y - y0) / (y1 - y0)) * tall, mm, false));
      }, 768);
      // Flat across the highest parts it covers.
      const proud = Math.max(0, ...(D.raised ?? []).map((q) => q.up)) * INSET * 0.95 + 0.04;
      const centre = ((x0 + x1) / 2 - fx0) * mm;
      if (t) add([new THREE.PlaneGeometry(wide, tall).rotateY(Math.PI).translate(twin ? len - centre : centre, Y((y0 + y1) / 2), f0 - proud)], reg.mat({ map: t, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -16 }), false);
    }
    if (D.top) {
      const t = printTexture(`ram|top|${c.look}|${pale}|${len}`, len, STICK_T, (g2) => {
        g2.translate(-len / 2, -STICK_T / 2);
        D.top!(pen(g2, (x) => (x - fx0) * mm, (y) => y, mm, false), ink);
      }, 1536);
      print(t, 'y', 1);
    }
    for (const q of bars) q.dispose();
  }
  return out;
}

/** The part of an outline above a height, in mm. */
function clipAbove(pts: Pt[], y: number): Pt[] {
  const out: Pt[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]!;
    if (p[1] >= y) out.push(p);
    if (p[1] >= y !== q[1] >= y) out.push([p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]), y]);
  });
  return out;
}

/**
 * A skin over every surface facing one way, with picture coordinates across the whole face (or the top edge). The far
 * face's picture is the way round it is read there, unless it is the near one's seen `through` the stick.
 */
function decal(parts: THREE.BufferGeometry[], axis: 'y' | 'z', sign: 1 | -1, len: number, H: number, through = false): THREE.BufferGeometry | null {
  const pos: number[] = [];
  const nor: number[] = [];
  const uvs: number[] = [];
  const n = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (const q of parts) {
    const at = q.getAttribute('position');
    const nn = q.getAttribute('normal');
    for (let i = 0; i < at.count; i += 3) {
      n.fromBufferAttribute(nn, i);
      if (n[axis] * sign < 0.45) continue;
      for (let j = i; j < i + 3; j++) {
        v.fromBufferAttribute(at, j);
        n.fromBufferAttribute(nn, j);
        const x = v.x / len;
        uvs.push(axis === 'y' ? x : sign > 0 || through ? x : 1 - x, axis === 'y' ? 1 - v.z / STICK_T : (v.y + SEAT) / H);
        v.addScaledVector(n, 0.004);
        pos.push(v.x, v.y, v.z);
        nor.push(n.x, n.y, n.z);
      }
    }
  }
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return g;
}
