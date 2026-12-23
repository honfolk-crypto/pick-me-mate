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
/** Height of a standard module's board. */
const PCB_H = 31.25;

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
  paint: { metalness: 0.25, roughness: 0.5 },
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
    const geo = parts.length === 1 ? parts[0]! : mergeGeometries(parts)!;
    if (parts.length > 1) for (const q of parts) q.dispose();
    const mesh = new THREE.Mesh(reg.geo(geo), m);
    mesh.castShadow = mesh.receiveShadow = shadow;
    g.add(mesh);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const mid = STICK_T / 2;
  const [b0, b1] = [mid - PCB / 2, mid + PCB / 2];

  // ----- circuit board and its gold contacts, either side of the key notch -----
  const bare = c.look === 'crucial-bare';
  const top = Math.min(bare ? h : h - 1, PCB_H - SEAT);
  const key = len * 0.505;
  add([box(0, len, 0, top, b0, b1), box(0, key - 1.5, -SEAT, 0, b0, b1), box(key + 1.5, len, -SEAT, 0, b0, b1)], reg.mat({ color: bare ? '#1f4a2c' : '#101216', roughness: 0.6 }));
  const pins: THREE.BufferGeometry[] = [];
  for (const [x0, x1] of [[2.6, key - 2.6], [key + 2.6, len - 2.6]] as const) {
    const n = Math.floor((x1 - x0) / 1.7);
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      pins.push(box(x, x + 1.25, -SEAT + 0.3, -0.5, b0 - 0.05, b1 + 0.05));
    }
  }
  add(pins, reg.mat({ color: '#d2a64b', metalness: 0.75, roughness: 0.3 }), false);

  if (bare) {
    // The memory chips on both faces, the power chip in the middle and the maker's sticker.
    const chips: THREE.BufferGeometry[] = [];
    for (const [z0, z1] of [[b1, b1 + 1], [b0 - 1, b0]] as const) {
      for (let i = 0; i < 8; i++) {
        const x = 7 + i * 13 + (i > 3 ? 17 : 0);
        chips.push(box(x, x + 9.5, 4, 15, z0, z1));
      }
      chips.push(box(mid + 60, mid + 65, 8, 13, z0, z1));
    }
    add(chips, reg.mat({ color: '#15161a', roughness: 0.45 }));
    add([box(20, 52, 17, 25, b1, b1 + 0.1)], reg.mat({ color: '#e9ebee', roughness: 0.6 }), false);
    return out;
  }

  const pale = new THREE.Color(c.colour).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
  const D = RAM_DESIGNS[c.look!]?.(pale) ?? PLAIN;
  const [fx0, fx1, fy0, fy1] = D.frame;
  const X = (x: number) => Math.min(len, Math.max(0, ((x - fx0) / (fx1 - fx0)) * len));
  const Y = (y: number) => Math.min(h, ((fy0 - y) / (fy0 - fy1)) * (h + SEAT) - SEAT);
  const shape = (pts: Pt[]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(X(x), Y(y))));
  /** A block of this outline from z0 to z1, its edges eased inwards so it stays inside the outline. */
  const block = (pts: Pt[], z0: number, z1: number, ease = 0.3) => {
    const e = Math.min(ease, (z1 - z0) / 3);
    return new THREE.ExtrudeGeometry(shape(pts), { depth: z1 - z0 - 2 * e, bevelEnabled: e > 0, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1 }).translate(0, 0, z0 + e);
  };

  // ----- heatspreader -----
  const lit = c.rgb && !!D.light;
  const colour = D.base ?? c.colour;
  const spread = reg.mat({ color: colour, ...FINISH.paint });
  const same = [block(D.body, INSET, STICK_T - INSET)];
  const others = new Map<string, THREE.BufferGeometry[]>();
  for (const r of D.raised ?? []) {
    const d = INSET * r.up * 0.95;
    const both = [block(r.pts, STICK_T - INSET - 0.3, STICK_T - INSET + d, 0.2), block(r.pts, INSET - d, INSET + 0.3, 0.2)];
    if (!r.col && (r.finish ?? 'paint') === 'paint') same.push(...both);
    else {
      const id = `${r.col ?? colour}|${r.finish ?? 'paint'}`;
      others.set(id, [...(others.get(id) ?? []), ...both]);
    }
  }
  add(same, spread);
  for (const [id, parts] of others) {
    const [color, finish] = id.split('|') as [string, Finish];
    add(parts, reg.mat({ color, ...FINISH[finish], ...(finish === 'brushed' ? { map: brushed() } : {}) }));
  }
  add((D.fins ?? []).map((f) => block(f, INSET, STICK_T - INSET, 0.2)), reg.mat({ color: pale ? '#d9dce1' : '#0c0d10', ...FINISH.gloss }));

  // ----- light bar: frosted plastic with the colours running along it -----
  if (D.light) {
    const parts = D.light.map((l) => {
      const q = block(l, INSET - 0.15, STICK_T - INSET + 0.15, 0.3);
      const at = q.getAttribute('position');
      const uv = q.getAttribute('uv');
      for (let i = 0; i < at.count; i++) uv.setXY(i, (at.getX(i) / len) * 0.8, 0.5);
      return q;
    });
    add(parts, lit ? reg.light() : reg.mat({ color: '#d9dce1', roughness: 0.4 }));
  }

  // ----- print on both faces -----
  if (D !== PLAIN) {
    const H = h + SEAT;
    const ink = pale ? '#17191d' : '#f2f3f5';
    for (const back of [false, true]) {
      const t = printTexture(`ram|${c.look}|${pale}|${back}|${H}|${len}`, len, H, (g2) => {
        const k = len / (fx1 - fx0);
        g2.translate(-len / 2, -H / 2);
        const px = (x: number) => ((x - fx0) / (fx1 - fx0)) * len;
        const py = (y: number) => ((y - fy1) / (fy0 - fy1)) * H;
        D.art(pen(g2, back ? (x) => len - px(x) : px, py, k, back), ink);
      }, 1024);
      if (!t) continue;
      const face = new THREE.PlaneGeometry(len, H);
      if (back) face.rotateY(Math.PI);
      face.translate(len / 2, h - H / 2, back ? 0 : STICK_T);
      add([face], reg.mat({ map: t, transparent: true, depthWrite: false, roughness: 0.45, metalness: 0.1 }), false);
    }
  }
  return out;
}
