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
import type { CaseSpecs } from '@pcbuilder/shared';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SLOT_W, type RailSlot } from './caseRails';

/** [u0, v0, u1, v1] in mm. */
export type Rect = [number, number, number, number];
export type FaceId = 'front' | 'back' | 'side' | 'far' | 'top' | 'bottom' | 'tray';
/** A cut-out: a rectangle with corner radius r, a circle, or any outline. */
export type Hole = { r: Rect; rad?: number } | { c: [number, number]; rad: number } | { pts: [number, number][] };
/** An opening for cables: its rectangle, and for one in the power supply's cover how far down that is. */
export interface CableHole {
  r: Rect;
  y?: number;
  /** In a wall that slants back beside the board, this far behind the tray at the opening's middle (KING 65 PRO): for the board's own cable. */
  deep?: number;
  /** Not a hole but a cover over them, standing this far off the tray: cables go in behind its edge. */
  cover?: number;
}
/** Perforation: hole shape, spacing (mm) across and down, and how much of the area is open (0 to 1). */
export interface Pattern {
  k: 'round' | 'dots' | 'cut' | 'hex' | 'square' | 'tri' | 'tri-up' | 'weave' | 'slot' | 'diag' | 'bars' | 'level' | 'pill' | 'brick' | 'y' | 'y-up' | 'half' | 'truss' | 'herring' | 'gem';
  /** Spacing across, and down where it differs. */
  p: number;
  q?: number;
  open?: number;
  /**
   * 'truss' (MSI's Panos): slanting bars with triangles between them, `p` by `q` a repeat: two rows of triangles and one bar
   * ('v'), or two columns ('u'). With `n: 1` only the bars, to lay over the rest a little higher.
   */
  /** 'cut': how many long slots a repeat holds, side by side ('u', running down) or one under the other ('v', running across). */
  n?: number;
  side?: 'u' | 'v';
  /** 'cut' and 'half': how the thin bar crossing the holes leans, once a repeat: 1 down to the right, -1 up (as 'half' does unless told). 'diag': -1 turns the slots the other way. */
  lean?: 1 | -1;
  /** Width (mm) of the bars between triangles. */
  bar?: number;
  /** A point (u, v) where a repeat starts, to line the holes up with a cut-out's edge. */
  at?: [number, number];
}
/** One of the case's sides, or any flat plane (CaseKit.slope). */
export type Face = FaceId | THREE.Matrix4;

export interface CaseRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat<T extends THREE.Material>(m: T): T;
  tex<T extends THREE.Texture>(t: T): T;
}

const patternCache = new Map<string, HTMLCanvasElement>();
/** One repeat of a perforation as an alpha map: white metal, black holes. */
function patternCanvas(k: Pattern['k'], ratio: number, open: number, slots: { n: number; side: 'u' | 'v'; lean: 1 | -1 }): HTMLCanvasElement {
  const key = `${k}:${ratio.toFixed(2)}:${open}${k === 'cut' ? Object.values(slots).join() : k === 'half' || k === 'diag' ? slots.lean : k === 'truss' ? Object.values(slots).join() : ''}`;
  const hit = patternCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  const fine = k === 'truss' || k === 'weave' || k === 'herring' || k === 'cut' || k === 'y-up';
  const w = fine ? 256 : 64;
  const h = Math.max(16, Math.min(fine ? 512 : 256, 2 ** Math.round(Math.log2(w * ratio))));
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
    // The picture's sides are powers of two, so a round hole is an ellipse in it.
    const a = (open * w * h) / 2 / Math.PI;
    const squash = h / w / ratio;
    for (const [x, y] of spots) {
      g.beginPath();
      g.ellipse(x, y, Math.sqrt(a / squash), Math.sqrt(a * squash), 0, 0, Math.PI * 2);
      g.fill();
    }
  } else if (k === 'hex') {
    if (ratio < 1) {
      // Repeating closer down than across: the hexagons have a corner at each side instead of at the top.
      const r = Math.sqrt(open / Math.sqrt(3) / 2 / 2.598);
      for (const [x, y] of spots) {
        g.beginPath();
        for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i * Math.PI) / 3) * r * w, y + Math.sin((i * Math.PI) / 3) * r * Math.sqrt(3) * h);
        g.closePath();
        g.fill();
      }
    } else {
      const r = Math.sqrt((open * w * w * Math.sqrt(3)) / 2 / 2.598);
      for (const [x, y] of spots) poly(x, y, r, 6, Math.PI / 2);
    }
  } else if (k === 'square') {
    const s = Math.sqrt(open);
    g.fillRect((w * (1 - s)) / 2, (h * (1 - s)) / 2, w * s, h * s);
  } else if (k === 'gem') {
    // Squares standing on a corner, two staggered rows a repeat.
    for (const [x, y] of spots) poly(x, y, (w * Math.sqrt(open)) / 2, 4, 0);
  } else if (k === 'truss') {
    // Drawn for rows with the bars rising to the right; turned and mirrored for the others.
    g.fillRect(0, 0, w, h);
    if (slots.side === 'u') g.transform(0, h / w, w / h, 0, 0, 0);
    if (slots.lean > 0) (g.translate(w, 0), g.scale(-1, 1));
    g.strokeStyle = '#fff';
    const run = (list: [number, number, number, number][], wide: number) => {
      g.lineWidth = wide * Math.min(w, h);
      for (const [a, b, c, d] of list) for (const dx of [-1, 0, 1]) (g.beginPath(), g.moveTo((a + dx) * w, b * h), g.lineTo((c + dx) * w, d * h), g.stroke());
    };
    run([[-0.2, 1.2, 1.2, -0.2]], 0.24);
    if (slots.n !== 1) run([[0, 0, 1, 0], [0, 0.5, 1, 0.5], [0, 1, 1, 1], [0, 0, 0.5, 0.5], [0.5, 0.5, 1, 1]], 0.15);
  } else if (k === 'half') {
    // Antec's: a square cut in two by a diagonal.
    const s = Math.sqrt(open);
    g.fillRect((w * (1 - s)) / 2, (h * (1 - s)) / 2, w * s, h * s);
    g.strokeStyle = '#fff';
    g.lineWidth = w * (1 - s);
    g.beginPath();
    g.moveTo(0, slots.lean > 0 ? 0 : h);
    g.lineTo(w, slots.lean > 0 ? h : 0);
    g.stroke();
  } else if (k === 'dots') {
    // One round hole a repeat, in straight rows.
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * Math.sqrt(open / Math.PI), h * Math.sqrt(open / Math.PI), 0, 0, Math.PI * 2);
    g.fill();
  } else if (k === 'cut') {
    // Lian Li's long slots with thin bars leaning across them.
    const [a, b] = slots.side === 'v' ? [h, w] : [w, h];
    for (let i = 0; i < slots.n; i++) {
      const at = ((i + (1 - open) / 2) * a) / slots.n;
      const wide = (a * open) / slots.n;
      if (slots.side === 'v') g.fillRect(0, at, b, wide);
      else g.fillRect(at, 0, wide, b);
    }
    g.strokeStyle = '#fff';
    g.lineWidth = Math.min(w, h) * 0.1;
    for (const o of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(-w, slots.lean > 0 ? (o - 1) * h : (o + 2) * h);
      g.lineTo(2 * w, slots.lean > 0 ? (o + 2) * h : (o - 1) * h);
      g.stroke();
    }
  } else if (k === 'bars') {
    g.fillRect((w * (1 - open)) / 2, 0, w * open, h);
  } else if (k === 'pill') {
    // Long round-ended slots standing upright, one above the other, the next column half a step along.
    const [sw, gap] = [(w / 2) * open, (w / 2) * (1 - open) * 0.5];
    g.lineCap = 'round';
    g.lineWidth = sw;
    g.strokeStyle = '#000';
    for (const [x, y] of [[w / 4, h / 2], [(w * 3) / 4, 0], [(w * 3) / 4, h]] as [number, number][]) {
      g.beginPath();
      g.moveTo(x, y - h / 2 + sw / 2 + gap);
      g.lineTo(x, y + h / 2 - sw / 2 - gap);
      g.stroke();
    }
  } else if (k === 'level') {
    // Louvres lying level, one a repeat.
    g.fillRect(0, (h * (1 - open)) / 2, w, h * open);
  } else if (k === 'brick') {
    // Two rows a repeat, every other one shifted by half a brick.
    const [bw, bh] = [w * 0.82, (h / 2) * 0.62];
    for (const [x, y] of [[w / 2, h / 4], [0, (h * 3) / 4], [w, (h * 3) / 4]] as [number, number][]) g.fillRect(x - bw / 2, y - bh / 2, bw, bh);
  } else if (k === 'y') {
    // Corsair's three-armed holes, each arm bending the same way round, in staggered rows (`open` is the arm's width here,
    // as a part of the spacing).
    g.strokeStyle = '#000';
    g.lineWidth = open * w;
    g.lineCap = g.lineJoin = 'round';
    for (const [x, y] of spots) {
      g.save();
      g.translate(x, y);
      g.scale(1, h / (w * Math.sqrt(3)));
      for (let i = 0; i < 3; i++) {
        g.rotate((Math.PI * 2) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, w * 0.27);
        g.lineTo(w * 0.09, w * 0.36);
        g.stroke();
      }
      g.restore();
    }
  } else if (k === 'y-up') {
    // Its later ones: straight arms, one pointing down (the canvas is upside down), the next column half a step along (`open` is the arm's width again).
    g.strokeStyle = '#000';
    g.lineWidth = open * w;
    g.lineCap = 'round';
    const arm = w * (0.105 + open / 2);
    for (const [x, y] of spots)
      for (const a of [30, 150, 270]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos((a * Math.PI) / 180) * arm, y + ((Math.sin((a * Math.PI) / 180) * arm) / w) * h * Math.sqrt(3));
        g.stroke();
      }
  } else if (k === 'tri') {
    // Upright bars crossed by two diagonals: triangles pointing left and right in turn (`open` is the bar's width here,
    // as a part of the repeat across).
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = open * w;
    const line = (x0: number, y0: number, x1: number, y1: number) => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    };
    for (const x of [0, w / 2, w]) line(x, -h, x, 2 * h);
    // Drawn at the canvas's own proportions, so bars stay even when it isn't quite the repeat's shape.
    for (const y of [-h, 0, h, 2 * h]) {
      line(-w, y - h, 2 * w, y + 2 * h);
      line(-w, y + h, 2 * w, y - 2 * h);
    }
  } else if (k === 'tri-up') {
    // The same turned: level bars, triangles pointing up and down in turn, two rows a repeat.
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = open * w;
    const line = (x0: number, y0: number, x1: number, y1: number) => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    };
    for (const y of [0, h / 2, h]) line(-w, y, 2 * w, y);
    for (const x of [-w, 0, w, 2 * w]) {
      line(x - w, -h, x + w, h);
      line(x, 0, x + w, h);
      line(x + w, -h, x - w, h);
      line(x + w, 0, x, h);
    }
  } else if (k === 'herring') {
    // The Elite 502's front: two columns a repeat, each of slanting slots in pairs that lean one way and then the other, with
    // a dot between pairs. The second column runs a fifth of a repeat lower.
    g.lineCap = 'round';
    g.strokeStyle = '#000';
    g.lineWidth = 0.212 * w;
    const line = (x: number, y: number, dx: number, dy: number) => (g.beginPath(), g.moveTo((x - dx) * w, (y - dy) * h), g.lineTo((x + dx) * w, (y + dy) * h), g.stroke());
    for (const [x, down] of [[0.25, 0], [0.75, 0.2]] as const) for (const y of [down - 1, down]) {
      for (const [t, lean] of [[0, -1], [0.3, 1], [0.5, 1], [0.8, -1], [1, -1], [1.3, 1]] as const) line(x, y + t, 0.123, 0.0488 * lean);
      for (const [t, side] of [[0.15, 1], [0.65, -1], [1.15, 1]] as const) line(x + side * 0.123, y + t, 0, 0.0001);
    }
  } else if (k === 'weave') {
    // Fractal's slanted slots: a lattice of diamonds, some joined to the next one along either slant. Four across and
    // eight half-rows down a repeat (`open` is how much of its cell each diamond fills across).
    const [dx, dy] = [w / 4, h / 8];
    const [rx, ry] = [(open * dx) / 2, open * dy];
    /** Diamonds joined to one in the next half-row: [column, half-row, which way]. */
    const joins = [[0, 0, 1], [2, 0, 1], [3, 0, 1], [1, 1, 1], [0, 2, 0], [3, 2, 1], [1, 3, 0], [2, 3, 1], [0, 4, 1], [2, 4, 0], [3, 5, 1], [1, 5, 1], [2, 6, 0], [0, 6, 1], [3, 7, 0], [1, 7, 1]];
    for (const ox of [-w, 0, w])
      for (const oy of [-h, 0, h]) {
        const at = (c: number, r: number): [number, number] => [(c + (r % 2 ? 0.5 : 0)) * dx + ox, r * dy + oy];
        const fill = (p: [number, number][]) => {
          g.beginPath();
          for (const [x, y] of p) g.lineTo(x, y);
          g.closePath();
          g.fill();
        };
        for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
          const [x, y] = at(c, r);
          fill([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]]);
        }
        for (const [c, r, right] of joins as [number, number, number][]) {
          const [x, y] = at(c, r);
          const e = right ? 1 : -1;
          const [u, v] = [x + (e * dx) / 2, y + dy];
          fill([[x + e * rx, y], [x, y + ry], [u - e * rx, v], [u, v - ry]]);
        }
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
    if (slots.lean < 0) (g.translate(w, 0), g.scale(-1, 1));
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
  // Small corners, a slot's ends above all, look round with few edges; there are thousands of them.
  const n = r <= 3.2 ? 4 : r <= 10 ? 7 : 16;
  const turn = (x: number, y: number, from: number) => {
    for (let i = 0; i <= n; i++) s.lineTo(x + r * Math.cos(from + (i * Math.PI) / 2 / n), y + r * Math.sin(from + (i * Math.PI) / 2 / n));
  };
  s.moveTo(a + r, b);
  turn(c - r, b + r, -Math.PI / 2);
  turn(c - r, d - r, 0);
  turn(a + r, d - r, Math.PI / 2);
  turn(a + r, b + r, Math.PI);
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
  /** Motherboard standoffs. */
  brass: THREE.Material;
  /** Lettering and small marks. */
  logo: THREE.Material;
  /** USB 3 blue, and small lamps. */
  lamp: THREE.Material;
  wood: THREE.Material;
  /** The maker's accent colour, for USB tongues and tabs. */
  accent: THREE.Material;
}

/**
 * The turn from the way a case's specs are given (its motherboard the usual way up, facing the glass side) to how it
 * really stands, where the two differ (CaseSpecs.inv and stand).
 */
export function caseTurn(C: Pick<CaseSpecs, 'inv' | 'stand'>): THREE.Matrix4 | null {
  if (C.inv) return new THREE.Matrix4().makeRotationX(Math.PI);
  if (!C.stand) return null;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const x = V(0, C.stand.io === 'bottom' ? 1 : -1, 0);
  const y = { front: V(1, 0, 0), back: V(-1, 0, 0), left: V(0, 0, 1), right: V(0, 0, -1) }[C.stand.up];
  return new THREE.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y));
}

export class CaseKit {
  readonly group = new THREE.Group();
  /** The floor (mm below the top) and how far the back panel sits in. */
  readonly floor: number;
  readonly rx: number;
  /** Screw slots for fans and radiators, cut through whichever plates lie against them (caseRails.ts). */
  rails: RailSlot[] = [];
  /** The openings a cable can come through, as drawn: in the tray [x, y], and in the power supply's cover [x, z] at height `y`. */
  cableHoles: CableHole[] = [];
  /**
   * Set where the build is worked out with the case turned (CaseSpecs.inv and stand): the turn back to how it stands. The outside is drawn
   * in its true position and turned over here to meet the parts; the tray, always, and the back's openings, while
   * `asBuilt` is on, are given the way the motherboard reads.
   */
  readonly over: THREE.Matrix4 | null;
  private readonly back: THREE.Matrix4 | null;
  /** The size the way the motherboard reads, where that is not the case's own (CaseSpecs.stand). */
  readonly built: { D: number; H: number; W: number; rx: number };
  asBuilt = false;
  private bins = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private meshMats = new Map<string, THREE.MeshStandardMaterial>();

  readonly D: number;
  readonly H: number;
  readonly W: number;
  /** Case-frame z of the motherboard tray's face. */
  readonly trayZ: number;

  constructor(
    size: { D: number; H: number; W: number; trayZ: number; floor: number; rx: number; over?: THREE.Matrix4 | null; built?: { D: number; H: number; W: number; rx: number } },
    readonly m: CaseMats,
    readonly reg: CaseRegistry,
  ) {
    ({ D: this.D, H: this.H, W: this.W, trayZ: this.trayZ, floor: this.floor, rx: this.rx } = size);
    this.over = size.over ?? null;
    this.back = this.over?.clone().invert() ?? null;
    this.built = size.built ?? size;
  }

  /** The size [across, down] of a side. */
  size(f: FaceId): [number, number] {
    return f === 'front' || f === 'back' ? [this.W, this.H] : f === 'top' || f === 'bottom' ? [this.D, this.W] : [this.D, this.H];
  }

  /** Matrix from a side's (u, v, d) to model space. Right-handed, so faces keep their outward side. */
  private frame(f: FaceId): THREE.Matrix4 {
    // The tray and, `asBuilt`, the back's openings are placed the way the motherboard reads.
    const { D, H, W, rx } = f === 'tray' || this.asBuilt ? this.built : this;
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // Local axes as model directions: u, then up (v is turned to point down when shapes are made), then outwards.
    const at: Record<FaceId, [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3]> = {
      front: [V(0, 0, -1), V(0, 1, 0), V(1, 0, 0), V(D / 2, H / 2, W / 2)],
      back: [V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0), V(rx - D / 2, H / 2, -W / 2)],
      side: [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), V(-D / 2, H / 2, W / 2)],
      far: [V(-1, 0, 0), V(0, 1, 0), V(0, 0, -1), V(D / 2, H / 2, -W / 2)],
      tray: [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), V(-D / 2, H / 2, this.trayZ - W / 2)],
      top: [V(1, 0, 0), V(0, 0, -1), V(0, 1, 0), V(-D / 2, H / 2, -W / 2)],
      // Seen from below; mirrored so u and v match the top's (made right-handed again in put()).
      bottom: [V(1, 0, 0), V(0, 0, -1), V(0, -1, 0), V(-D / 2, H / 2 - this.floor, -W / 2)],
    };
    const [x, y, z, o] = at[f];
    return new THREE.Matrix4().makeBasis(x, y, z).setPosition(o);
  }

  /**
   * A slanted plane across the front of the case, through two points of its side outline [mm from the back, mm down]:
   * u runs across from the glass side, v from the first point to the second.
   */
  slope([d0, h0]: [number, number], [d1, h1]: [number, number]): THREE.Matrix4 {
    const down = new THREE.Vector3(d1 - d0, h0 - h1, 0).normalize();
    const x = new THREE.Vector3(0, 0, -1);
    const y = down.negate();
    return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(d0 - this.D / 2, this.H / 2 - h0, this.W / 2);
  }

  /** A panel on the glass side leaning in: from h0 (mm down), in0 mm inside the case, to h1, in1. */
  lean(h0: number, in0: number, h1: number, in1: number): THREE.Matrix4 {
    const x = new THREE.Vector3(1, 0, 0);
    const y = new THREE.Vector3(0, h1 - h0, in1 - in0).normalize();
    return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(-this.D / 2, this.H / 2 - h0, this.W / 2 - in0);
  }

  /** The case's colour, lighter or darker by a part, for lettering pressed into a panel. */
  shade(by: number, of: THREE.Material = this.m.shell): string {
    const c = (of as THREE.MeshStandardMaterial).color;
    // Dark cases read pressed lettering as a lighter edge.
    return `#${(c.getHSL({ h: 0, s: 0, l: 0 }).l < 0.2 ? c.clone().lerp(new THREE.Color('#8a8f99'), Math.abs(by)) : c.clone().multiplyScalar(1 + by)).getHexString()}`;
  }

  /** An upright plane between two points seen from above, [mm from the back, mm from the glass side], left to right. */
  corner([d0, w0]: [number, number], [d1, w1]: [number, number]): THREE.Matrix4 {
    const x = new THREE.Vector3(d1 - d0, 0, w0 - w1).normalize();
    const y = new THREE.Vector3(0, 1, 0);
    return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(d0 - this.D / 2, this.H / 2, this.W / 2 - w0);
  }

  /** A material in a colour of its own, for the odd detail (a leather tab, a brass ring). */
  paint(color: string, o: THREE.MeshStandardMaterialParameters = {}): THREE.Material {
    return this.reg.mat(new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...o }));
  }

  /** Where a side or plane is in the model: turned over with the case where it is (`over`). */
  private place(f: Face): THREE.Matrix4 {
    const mx = typeof f === 'string' ? this.frame(f) : f;
    return this.back && !this.asBuilt && f !== 'tray' ? this.back.clone().multiply(mx) : mx;
  }

  /** Add a geometry made in case-frame-like axes (u, -v, d) to a side. */
  put(f: Face, g: THREE.BufferGeometry, m: THREE.Material) {
    const mx = this.place(f);
    const h = g.index ? g.toNonIndexed() : g;
    if (h !== g) g.dispose();
    h.applyMatrix4(mx);
    if (mx.determinant() < 0) {
      // Mirrored frame: turn each triangle round so it still faces outwards.
      turnTriangles(h);
    }
    for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k);
    const bin = this.bins.get(m);
    if (bin) bin.push(h);
    else this.bins.set(m, [h]);
  }

  /** A box on a side: its rectangle, from depth d0 to d1. */
  box(f: Face, [a, b, c, d]: Rect, d0: number, d1: number, m: THREE.Material) {
    const g = new THREE.BoxGeometry(Math.max(0.2, c - a), Math.max(0.2, d - b), Math.max(0.2, d1 - d0));
    g.translate((a + c) / 2, -(b + d) / 2, (d0 + d1) / 2);
    this.put(f, g, m);
  }

  /** A block on a side whose outline changes evenly from r0 at depth d0 to r1 at d1: a foot with sloping sides. */
  taper(f: Face, r0: Rect, r1: Rect, d0: number, d1: number, m: THREE.Material) {
    const b = new THREE.BoxGeometry(1, 1, 1);
    const g = b.toNonIndexed();
    b.dispose();
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const r = p.getZ(i) > 0 ? r1 : r0;
      p.setXYZ(i, p.getX(i) > 0 ? r[2] : r[0], -(p.getY(i) < 0 ? r[3] : r[1]), p.getZ(i) > 0 ? d1 : d0);
    }
    g.computeVertexNormals();
    this.put(f, g, m);
  }

  private shape(o: Rect | [number, number][], rad: number, holes: Hole[]): THREE.Shape {
    const pts = typeof o[0] === 'number' ? [] : outline(o as [number, number][]);
    // Three.js turns the walls of the holes the right way only where the outline runs anticlockwise.
    if (pts.length && THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    const s = pts.length ? new THREE.Shape(pts) : rrect(new THREE.Shape(), o as Rect, rad);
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

  /** The fan and radiator screw slots that go through a plate: those lying against it, clear of its edges and other openings. */
  private railCuts(f: Face, o: Rect | [number, number][], d0: number, d1: number, holes: Hole[]): Hole[] {
    // The outer skin stays closed: fans are screwed to the steel behind it (only the floor is both).
    if (typeof f === 'string' && f !== 'bottom' && f !== 'tray' && d1 > -1.5) return [];
    const mx = this.place(f);
    const inv = mx.clone().invert();
    const out: { r: Rect; rad: number; line: string }[] = [];
    const lines = new Set<string>();
    for (const s of this.rails) {
      const into = s.into.clone().transformDirection(inv);
      if (Math.abs(into.z) < 0.99) continue;
      const c = s.at.clone().applyMatrix4(inv);
      const gap = into.z < 0 ? d0 - c.z : c.z - d1;
      if (gap < -4 || gap > 3.5) continue;
      const along = s.along.clone().transformDirection(inv);
      const [u, v] = [c.x, -c.y];
      const flat = Math.abs(along.x) > 0.7;
      const [lo, hi] = [Math.min(...s.screws), Math.max(...s.screws)];
      /** The part of the slot from q0 to q1, mm from its middle. */
      const piece = (q0: number, q1: number): Rect => {
        const [x0, x1] = [u + along.x * q0, u + along.x * q1];
        const [y0, y1] = [v - along.y * q0, v - along.y * q1];
        const w = SLOT_W / 2;
        return flat ? [Math.min(x0, x1), v - w, Math.max(x0, x1), v + w] : [u - w, Math.min(y0, y1), u + w, Math.max(y0, y1)];
      };
      const screws = s.screws.map((q): [number, number] => [u + along.x * q, v - along.y * q]);
      // The maker's own slots, drawn with the case, already take these screws.
      if (holes.some((h) => 'r' in h && Math.min(h.r[2] - h.r[0], h.r[3] - h.r[1]) < 14 && screws.every(([x, y]) => x > h.r[0] && x < h.r[2] && y > h.r[1] && y < h.r[3]))) {
        for (const q of this.rails) if (q.line === s.line) q.cut = 1;
        lines.add(s.line);
        continue;
      }
      // As long as there is room for; near an edge or another opening shorter, down to a hole for each screw.
      const clear = (r: Rect) => within(o, r, 1.5) && !holes.some((h) => meets(h, r, 1));
      const tries = [[piece(-s.half, s.half)], [piece(lo - 5, hi + 5)], s.screws.map((q) => piece(q - SLOT_W / 2, q + SLOT_W / 2))];
      const fits = tries.find((c) => c.every((r) => clear(r) && !out.some((h) => meets(h, r, 1))));
      if (!fits) {
        // Two sizes of fan can put their screws within a millimetre or two of each other: one slot, long enough for both.
        const near = tries.find((c) => c.every(clear));
        if (!near) continue;
        const all = near.reduce<{ r: Rect; rad: number; line: string }[] | null>((had, r) => {
          const by = had?.filter((h) => meets(h, r, 1));
          if (!had || !by) return null;
          // Not where they only cross: the screw then goes where the slots meet, if it can.
          if (by.some((h) => Math.abs(flat ? h.r[1] - r[1] : h.r[0] - r[0]) > 2.5 || Math.abs((flat ? h.r[3] - h.r[1] : h.r[2] - h.r[0]) - SLOT_W) > 2.5)) return null;
          const one = by.reduce<Rect>((q, h) => [Math.min(q[0], h.r[0]), Math.min(q[1], h.r[1]), Math.max(q[2], h.r[2]), Math.max(q[3], h.r[3])], r);
          const rest = had.filter((h) => !by.includes(h));
          return clear(one) && !rest.some((h) => meets(h, one, 1)) ? [...rest, { r: one, rad: SLOT_W / 2, line: by[0]?.line ?? s.line }] : null;
        }, out);
        if (!all) continue;
        s.cut = 1;
        out.splice(0, out.length, ...all);
        continue;
      }
      s.cut = 1;
      for (const r of fits) out.push({ r, rad: SLOT_W / 2, line: s.line });
    }
    // A row the maker's own slots already serve gets no more.
    return out.filter((h) => !lines.has(h.line)).map(({ r, rad }) => ({ r, rad }));
  }

  /**
   * The openings in a plate, narrowed where fans are screwed to it: a fan's screws need steel, so the opening ends beside
   * their slots, as on a real bracket. Openings the fans don't sit over are left alone.
   */
  private besideSlots(f: Face, o: Rect | [number, number][], d0: number, d1: number, holes: Hole[]): Hole[] {
    if (typeof f === 'string' && f !== 'bottom' && f !== 'tray' && d1 > -1.5) return holes;
    const inv = this.place(f).clone().invert();
    const lying = this.rails.flatMap((s) => {
      const into = s.into.clone().transformDirection(inv);
      if (Math.abs(into.z) < 0.99) return [];
      const c = s.at.clone().applyMatrix4(inv);
      const gap = into.z < 0 ? d0 - c.z : c.z - d1;
      if (gap < -4 || gap > 3.5) return [];
      const along = s.along.clone().transformDirection(inv);
      const flat = Math.abs(along.x) > 0.7;
      const run = flat ? along.x : -along.y;
      const [at, across] = flat ? [c.x, -c.y] : [-c.y, c.x];
      const ends = s.screws.map((q) => at + run * q);
      return [{ line: s.line, row: s.line.slice(0, s.line.lastIndexOf(':')), flat, across, a: Math.min(...ends), b: Math.max(...ends) }];
    });
    if (!lying.length) return holes;
    const slot = (q: (typeof lying)[number], g: number): Rect => (q.flat ? [q.a - g, q.across - SLOT_W / 2, q.b + g, q.across + SLOT_W / 2] : [q.across - SLOT_W / 2, q.a - g, q.across + SLOT_W / 2, q.b + g]);
    // Rows the maker's own slots serve need nothing.
    const served = new Set(lying.filter((q) => holes.some((h) => 'r' in h && Math.min(h.r[2] - h.r[0], h.r[3] - h.r[1]) < 14 && [q.a, q.b].every((e) => (q.flat ? e > h.r[0] && e < h.r[2] && q.across > h.r[1] && q.across < h.r[3] : e > h.r[1] && e < h.r[3] && q.across > h.r[0] && q.across < h.r[2])))).map((q) => q.line));
    return holes.map((h) => {
      let [x0, y0, x1, y1] = holeBox(h);
      const was: Rect = [x0, y0, x1, y1];
      for (const q of lying) {
        const r = slot(q, 5);
        if (served.has(q.line) || !within(o, r, 1.5) || !meets(h, r, 1)) continue;
        const pair = lying.filter((p) => p.row === q.row);
        const mid = (Math.min(...pair.map((p) => p.across)) + Math.max(...pair.map((p) => p.across))) / 2;
        const [lo, hi] = q.flat ? [was[1], was[3]] : [was[0], was[2]];
        // Only an opening the fans blow through: their middle line runs down it.
        if (Math.abs(mid - q.across) < 20 || hi - lo > 230 || Math.abs(mid - (lo + hi) / 2) > 17) continue;
        const edge = q.across + Math.sign(mid - q.across) * (SLOT_W / 2 + 3.2);
        if (q.flat) edge < mid ? (y0 = Math.max(y0, edge)) : (y1 = Math.min(y1, edge));
        else edge < mid ? (x0 = Math.max(x0, edge)) : (x1 = Math.min(x1, edge));
      }
      if (x0 === was[0] && y0 === was[1] && x1 === was[2] && y1 === was[3]) return h;
      if ('r' in h) return { ...h, r: [x0, y0, x1, y1] as Rect };
      return { pts: clipped(holeOutline(h), [x0, y0, x1, y1]) };
    });
  }

  /** A flat plate with cut-outs, from depth d0 to d1: an outline (rectangle with corner radius, or points). */
  plate(f: Face, o: Rect | [number, number][], d0: number, d1: number, m: THREE.Material, holes: Hole[] = [], rad = 0) {
    if (this.rails.length && m !== this.m.glass && m !== this.m.frit) {
      holes = this.besideSlots(f, o, d0, d1, holes);
      holes = [...holes, ...this.railCuts(f, o, d0, d1, holes)];
    }
    this.put(f, this.slab(o, d0, d1, holes, rad), m);
  }
  /** The solid behind `plate`, its triangles unshared. */
  protected slab(o: Rect | [number, number][], d0: number, d1: number, holes: Hole[] = [], rad = 0): THREE.BufferGeometry {
    const depth = d1 - d0;
    const g = cut([o, rad, holes, depth], () => new THREE.ExtrudeGeometry(this.shape(o, rad, holes), { depth, bevelEnabled: false, curveSegments: 8 }));
    return g.translate(0, 0, d0);
  }

  /** A perforated sheet at depth d: the holes really let the inside show. */
  mesh(f: Face, o: Rect | [number, number][], d: number, pat: Pattern, holes: Hole[] = [], rad = 0, base: THREE.Material = this.m.shell) {
    const g = cut([o, rad, holes], () => new THREE.ShapeGeometry(this.shape(o, rad, holes), 8));
    g.translate(0, 0, d);
    this.put(f, g, this.perforated(pat, base));
  }

  /**
   * A perforated sheet pressed into flat facets: polygons of [u, v, d] points, cut to a convex outline (its points
   * clockwise as seen, v down). Each facet catches the light on its own.
   */
  facets(f: Face, polys: [number, number, number][][], pat: Pattern, to: [number, number][], base: THREE.Material = this.m.shell) {
    const pos: number[] = [];
    const uv: number[] = [];
    for (const p0 of polys) {
      let p = p0;
      to.forEach(([ax, ay], i) => {
        const [bx, by] = to[(i + 1) % to.length]!;
        const side = (q: number[]) => (bx - ax) * (q[1]! - ay) - (by - ay) * (q[0]! - ax);
        const out: [number, number, number][] = [];
        p.forEach((a, j) => {
          const b = p[(j + 1) % p.length]!;
          const [sa, sb] = [side(a), side(b)];
          if (sa >= 0) out.push(a);
          if (sa * sb < 0) {
            const t = sa / (sa - sb);
            out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
          }
        });
        p = out;
      });
      for (let i = 1; i + 1 < p.length; i++) {
        const [a, b, c] = [p[0]!, p[i]!, p[i + 1]!];
        // Facing out of the case.
        const turned = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
        for (const [x, y, z] of turned ? [a, c, b] : [a, b, c]) (pos.push(x, -y, z), uv.push(x, y));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    this.put(f, g, this.perforated(pat, base));
  }

  /** The material of a perforated sheet, its holes at their real spacing (shape outlines carry mm as texture units). */
  private perforated(pat: Pattern, base: THREE.Material): THREE.Material {
    const q = pat.q ?? (pat.k === 'hex' || pat.k === 'round' || pat.k === 'y' ? pat.p * Math.sqrt(3) : pat.k === 'tri' || pat.k === 'y-up' ? pat.p / Math.sqrt(3) : pat.k === 'tri-up' ? pat.p * Math.sqrt(3) : pat.p);
    const key = `${base.uuid}:${JSON.stringify(pat)}`;
    let m = this.meshMats.get(key);
    if (!m) {
      const t = this.reg.tex(new THREE.CanvasTexture(patternCanvas(pat.k, q / pat.p, pat.k.startsWith('tri') ? (pat.bar ?? 2) / pat.p : (pat.open ?? 0.5), { n: pat.n ?? 4, side: pat.side ?? 'u', lean: pat.lean ?? (pat.k === 'half' ? -1 : 1) })));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      t.repeat.set(1 / pat.p, 1 / q);
      if (pat.at) t.offset.set(-pat.at[0] / pat.p, -pat.at[1] / q);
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

  /** A flat four-sided face through points [mm from the back, mm down, mm from the far side], facing out of the case, or into it. */
  quad(pts: [number, number, number][], m: THREE.Material, into = false) {
    const v = pts.map(([x, y, z]) => new THREE.Vector3(x - this.D / 2, this.H / 2 - y, z - this.W / 2));
    const n = new THREE.Vector3().crossVectors(v[1]!.clone().sub(v[0]!), v[2]!.clone().sub(v[0]!));
    const [a, b, c, d] = n.dot(v[0]!) < 0 !== into ? [v[0]!, v[3]!, v[2]!, v[1]!] : [v[0]!, v[1]!, v[2]!, v[3]!];
    const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2));
    g.computeVertexNormals();
    this.put(new THREE.Matrix4(), g, m);
  }

  /**
   * A curved skin through a grid of points [mm from the back, mm down, mm from the far side], shaded smoothly: rows of the
   * same length, seen from outside with the rows one below the other and each row running left to right. With a
   * perforation, `at` gives each point's place (mm) on the flat sheet it was bent from.
   */
  skin(rows: [number, number, number][][], m: THREE.Material, bent?: { pat: Pattern; at: [number, number][][] }) {
    const n = rows[0]!.length;
    const g = new THREE.BufferGeometry().setFromPoints(rows.flat().map(([x, y, z]) => new THREE.Vector3(x - this.D / 2, this.H / 2 - y, z - this.W / 2)));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(bent ? bent.at.flat(2) : new Array(rows.length * n * 2).fill(0), 2));
    const ix: number[] = [];
    for (let i = 0; i + 1 < rows.length; i++)
      for (let j = 0; j + 1 < n; j++) {
        const a = i * n + j;
        ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    g.setIndex(ix);
    g.computeVertexNormals();
    this.put(new THREE.Matrix4(), g, bent ? this.perforated(bent.pat, m) : m);
  }

  /** A flat sheet with real cut-outs and no thickness, seen from both sides: for panels with hundreds of slots. */
  slotted(f: Face, o: Rect | [number, number][], d: number, m: THREE.Material, holes: Hole[], rad = 0) {
    const g = cut([o, rad, holes, 'sheet'], () => new THREE.ShapeGeometry(this.shape(o, rad, holes), 3));
    g.translate(0, 0, d);
    const back = new THREE.BufferGeometry().copy(g);
    turnTriangles(back);
    const n = back.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    this.put(f, g, m);
    this.put(f, back, m);
  }

  /** A block between two outlines of the same number of points, one at depth d0 and one at d1, with an end on each. */
  loft(f: Face, a: [number, number][], b: [number, number][], d0: number, d1: number, m: THREE.Material) {
    const area = a.reduce((n, [x, y], i) => n + x * a[(i + 1) % a.length]![1] - a[(i + 1) % a.length]![0] * y, 0);
    // Counter-clockwise as seen from outside, with v turned up.
    const [p, q] = (area < 0 ? [a, b] : [[...a].reverse(), [...b].reverse()]).map((o) => o.map(([x, y]) => new THREE.Vector2(x, -y))) as [THREE.Vector2[], THREE.Vector2[]];
    const pos: number[] = [];
    p.forEach((p0, i) => {
      const j = (i + 1) % p.length;
      const [p1, q0, q1] = [p[j]!, q[i]!, q[j]!];
      pos.push(p0.x, p0.y, d0, p1.x, p1.y, d0, q1.x, q1.y, d1, p0.x, p0.y, d0, q1.x, q1.y, d1, q0.x, q0.y, d1);
    });
    for (const [o, d, up] of [[p, d0, false], [q, d1, true]] as const)
      for (const t of THREE.ShapeUtils.triangulateShape(o, [])) for (const i of up ? t : [...t].reverse()) pos.push(o[i!]!.x, o[i!]!.y, d);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    g.computeVertexNormals();
    this.put(f, g, m);
  }

  /** A round piece standing on a side: a button, a socket, a foot. */
  disc(f: Face, u: number, v: number, r: number, d0: number, d1: number, m: THREE.Material, r2 = r) {
    const g = new THREE.CylinderGeometry(r2, r, d1 - d0, 28);
    g.rotateX(Math.PI / 2);
    g.translate(u, -v, (d0 + d1) / 2);
    this.put(f, g, m);
  }
  /** A hexagonal post, r mm from its middle to a corner. */
  hex(f: Face, u: number, v: number, r: number, d0: number, d1: number, m: THREE.Material) {
    const g = new THREE.CylinderGeometry(r, r, d1 - d0, 6);
    g.rotateX(Math.PI / 2);
    g.translate(u, -v, (d0 + d1) / 2);
    this.put(f, g, m);
  }
  ring(f: Face, u: number, v: number, r: number, tube: number, d: number, m: THREE.Material) {
    const g = new THREE.TorusGeometry(r, tube, 6, 36);
    g.translate(u, -v, d);
    this.put(f, g, m);
  }

  /** Painted or engraved lettering, h mm tall, centred on (u, v). Drawn on a canvas, lying just off the panel. */
  text(f: Face, s: string, u: number, v: number, h: number, d: number, o: { color?: string; weight?: number; spacing?: number; turn?: number } = {}) {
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

const inPoly = (pts: [number, number][], x: number, y: number) => {
  let on = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [[a, b], [c, d]] = [pts[i]!, pts[j]!];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
  }
  return on;
};
/** Points round a rectangle grown by g mm, about 6 mm apart. */
const round = ([a, b, c, d]: Rect, g: number): [number, number][] => {
  const [n, k] = [Math.ceil((c - a + 2 * g) / 6), Math.ceil((d - b + 2 * g) / 6)];
  const x = (i: number) => a - g + ((c - a + 2 * g) * i) / n;
  const y = (i: number) => b - g + ((d - b + 2 * g) * i) / k;
  return [...Array.from({ length: n + 1 }, (_, i) => [[x(i), b - g], [x(i), d + g]] as [number, number][]).flat(), ...Array.from({ length: k + 1 }, (_, i) => [[a - g, y(i)], [c + g, y(i)]] as [number, number][]).flat()];
};
/** Whether a rectangle lies inside an outline, at least g mm from its edge. */
const within = (o: Rect | [number, number][], r: Rect, g: number) =>
  typeof o[0] === 'number'
    ? r[0] - g > (o as Rect)[0] && r[1] - g > (o as Rect)[1] && r[2] + g < (o as Rect)[2] && r[3] + g < (o as Rect)[3]
    : round(r, g).every(([x, y]) => inPoly(o as [number, number][], x, y)) && !(o as [number, number][]).some(([x, y]) => x > r[0] - g && x < r[2] + g && y > r[1] - g && y < r[3] + g);
/** The rectangle a cut-out fills. */
const holeBox = (h: Hole): Rect => {
  if ('r' in h) return [...h.r];
  if ('c' in h) return [h.c[0] - h.rad, h.c[1] - h.rad, h.c[0] + h.rad, h.c[1] + h.rad];
  const [xs, ys] = [h.pts.map((p) => p[0]), h.pts.map((p) => p[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const holeOutline = (h: Exclude<Hole, { r: Rect }>): [number, number][] => ('c' in h ? Array.from({ length: 64 }, (_, i): [number, number] => [h.c[0] + h.rad * Math.cos((i * Math.PI) / 32), h.c[1] + h.rad * Math.sin((i * Math.PI) / 32)]) : h.pts);
/** An outline cut off at a rectangle's edges. */
const clipped = (pts: [number, number][], r: Rect) =>
  ([[0, r[0], 1], [0, r[2], -1], [1, r[1], 1], [1, r[3], -1]] as const).reduce<[number, number][]>((all, [n, at, s]) => all.flatMap((p, i) => {
    const q = all[(i + 1) % all.length]!;
    const [a, b] = [(p[n] - at) * s, (q[n] - at) * s];
    const on: [number, number] = [p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)];
    return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [on] : [])];
  }), pts);
/** Whether a cut-out comes within g mm of a rectangle. */
const meets = (h: Hole, r: Rect, g: number) => {
  if ('r' in h) return h.r[0] < r[2] + g && h.r[2] > r[0] - g && h.r[1] < r[3] + g && h.r[3] > r[1] - g;
  if ('c' in h) return Math.hypot(h.c[0] - Math.min(Math.max(h.c[0], r[0]), r[2]), h.c[1] - Math.min(Math.max(h.c[1], r[1]), r[3])) < h.rad + g;
  if (h.pts.some(([x, y]) => x > r[0] - g && x < r[2] + g && y > r[1] - g && y < r[3] + g) || round(r, g).some(([x, y]) => inPoly(h.pts, x, y))) return true;
  // Two slots can cross with every corner of each outside the other.
  return h.pts.some(([x0, y0], i) => {
    const [x1, y1] = h.pts[(i + 1) % h.pts.length]!;
    const at = (v: number, v0: number, v1: number, w0: number, w1: number, lo: number, hi: number) => (v0 - v) * (v1 - v) < 0 && ((w) => w > lo - g && w < hi + g)(w0 + ((v - v0) / (v1 - v0)) * (w1 - w0));
    return at(r[0], x0, x1, y0, y1, r[1], r[3]) || at(r[2], x0, x1, y0, y1, r[1], r[3]) || at(r[1], y0, y1, x0, x1, r[0], r[2]) || at(r[3], y0, y1, x0, x1, r[0], r[2]);
  });
};

/** Swap two corners of every triangle of an unindexed geometry, so it faces the other way. */
function turnTriangles(g: THREE.BufferGeometry) {
  for (const a of Object.values(g.attributes) as THREE.BufferAttribute[]) {
    const [v, n] = [a.array, a.itemSize];
    for (let i = n; i < v.length; i += 3 * n)
      for (let c = i; c < i + n; c++) {
        const t = v[c]!;
        v[c] = v[c + n]!;
        v[c + n] = t;
      }
  }
}

/**
 * Cut panels already worked out. The view is rebuilt on every change to the build while the case's panels mostly stay
 * the same, and cutting hundreds of vent holes is the slow part. Emptied when it gets large.
 */
const cuts = new Map<string, THREE.BufferGeometry>();

/** A flat shape made by `make`, laid out with v pointing down, turned to the side's up axis. The caller gets a copy. */
function cut(key: unknown[], make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const k = JSON.stringify(key);
  let g = cuts.get(k);
  if (!g) {
    const raw = make();
    g = raw.index ? raw.toNonIndexed() : raw;
    g.scale(1, -1, 1);
    turnTriangles(g);
    g.computeVertexNormals();
    if (cuts.size > 1500) cuts.clear();
    cuts.set(k, g);
  }
  return new THREE.BufferGeometry().copy(g);
}
