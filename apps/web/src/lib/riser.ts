/**
 * Riser cables: the flat ribbons that join the motherboard's slot to a graphics card standing upright, with the plug in
 * the board's slot and the slot the card pushes into. Sources in docs/GPU_KITS.md.
 *
 * Built in the scene's own directions, in mm: x to the front of the case, y up, z to the glass. Both ends of a ribbon
 * run along x, so it bends in the plane of y and z and only slides a little sideways between them.
 */
import * as THREE from 'three';
import { cubes, Pile, type GpuRegistry } from './gpuStyles';

export type Reg = Pick<GpuRegistry, 'geo' | 'mat' | 'tex'>;

/** One riser's ribbons: each [from, to] across the slot's 89 mm (0 in the middle), how thick, and their colours. */
export interface RiserLook {
  bands: [number, number][];
  thick: number;
  colour: string;
  /** Colour of the first ribbon, where it differs (Cooler Master's grey one). */
  first?: string;
  /** Pale seams between ribbons that lie side by side. */
  seam?: string;
}

const even = (n: number, w: number, gap: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const pitch = w / n;
    return [-w / 2 + i * pitch + gap / 2, -w / 2 + (i + 1) * pitch - gap / 2];
  });

const BLACK = '#1a1b1e';
export const RISERS = {
  /** Three ribbons with gaps: HYTE's, NZXT's, and the ones in small cases. */
  three: { bands: [[-37, -24], [-15, 6], [18, 39]], thick: 2.6, colour: BLACK },
  phanteks: { bands: even(7, 88, 0.9), thick: 3.6, colour: '#1d1e21', seam: '#6d7076' },
  lianLi: { bands: even(4, 90, 0.5), thick: 3, colour: '#151619' },
  coolerMaster: { bands: even(6, 90, 1), thick: 2.4, colour: '#1b1c1f', first: '#a9a9a5', seam: '#c9c9c6' },
  /** Lian Li SUP 01: five wide ribbons in the case's colour. */
  sup: { bands: even(5, 90, 1), thick: 2, colour: '#17191d' },
} satisfies Record<string, RiserLook>;

/** Middle of the slot contacts along a card, from its bracket; and of their thickness, from its backplate. */
export const CARD_SLOT_X = 87.5;
export const CARD_SLOT_Z = 4.4;

export interface RiserRun {
  /** Where the cable leaves the board's end, and which way. */
  from: THREE.Vector3;
  out: THREE.Vector3;
  /** Where it reaches the card's end, and which way it is going there. */
  to: THREE.Vector3;
  into: THREE.Vector3;
  /** The cable's length (mm). Slack makes a deeper bow; a cable that is too short for the way is drawn nearly straight. */
  length: number;
  /** Whether a point (y, z) of the middle of the ribbon is in the open. */
  open: (y: number, z: number) => boolean;
}

/** The bow a cable of this length takes: of the bends that stay in the open, the one nearest its length. */
export function riserCurve(o: RiserRun): THREE.CubicBezierCurve3 {
  const straight = o.from.distanceTo(o.to);
  let best: THREE.CubicBezierCurve3 | null = null;
  let score = Infinity;
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const was = new THREE.Vector3();
  for (let i = 1; i <= 14; i++)
    for (let j = 1; j <= 14; j++) {
      const [a, b] = [i * 0.09 * straight, j * 0.09 * straight];
      const c = new THREE.CubicBezierCurve3(o.from, o.from.clone().addScaledVector(o.out, a), o.to.clone().addScaledVector(o.into, -b), o.to);
      let [len, bad, turn] = [0, 0, 0];
      was.set(0, 0, 0);
      p.copy(o.from);
      for (let k = 1; k <= 24; k++) {
        c.getPoint(k / 24, q);
        len += q.distanceTo(p);
        dir.subVectors(q, p).normalize();
        if (k > 1) turn = Math.max(turn, dir.angleTo(was));
        was.copy(dir);
        if (k < 24 && !o.open(q.y, q.z)) bad++;
        p.copy(q);
      }
      // Even bends look best: a hard kink, which a real ribbon can't take, counts against a way.
      const s = Math.abs(len - o.length) + bad * 60 + Math.abs(a - b) * 0.12 + Math.max(0, turn - 0.15) * 150;
      if (s < score) [score, best] = [s, c];
    }
  return best!;
}

/** Distance between two of a ribbon's wires, each drawn as a soft ridge by its shading alone. */
const WIRE = 1.9;
const STEPS = 34;

/** A flat ribbon along a curve, from `a` to `b` across it, its wires showing as fine ridges. */
function ribbonAlong(curve: THREE.Curve<THREE.Vector3>, a: number, b: number, thick: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const n = Math.max(1, Math.round((b - a) / WIRE));
  const X = new THREE.Vector3(1, 0, 0);
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = curve.getTangent(i / STEPS);
    return { at: curve.getPoint(i / STEPS), up: new THREE.Vector3().crossVectors(t, X).normalize() };
  });
  /** A strip running the length of the cable between two lines, each [across, off the middle, normal across, normal out]. */
  const strip = (p: number[], q: number[]) => {
    const base = pos.length / 3;
    for (const f of frames)
      for (const [u, h, nx, nu] of [p, q] as [number, number, number, number][]) {
        pos.push(f.at.x + u, f.at.y + f.up.y * h, f.at.z + f.up.z * h);
        const l = Math.hypot(nx, nu);
        nor.push(nx / l, (f.up.y * nu) / l, (f.up.z * nu) / l);
      }
    for (let i = 0; i < STEPS; i++) {
      const k = base + i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  };
  const h = thick / 2;
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
    strip([u1, h, 0.42, 1], [u0, h, -0.42, 1]);
    strip([u0, -h, -0.42, -1], [u1, -h, 0.42, -1]);
  }
  strip([a, h, -1, 0], [a, -h, -1, 0]);
  strip([b, -h, 1, 0], [b, h, 1, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** The ribbons of a riser along a curve. */
export function riserRibbons(curve: THREE.Curve<THREE.Vector3>, look: RiserLook, reg: Reg): THREE.Group {
  const g = new THREE.Group();
  g.userData.ribbon = curve;
  const pile = new Pile();
  const side = (color: string) => reg.mat({ color, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
  const main = side(look.colour);
  look.bands.forEach(([a, b], i) => pile.add(i === 0 && look.first ? side(look.first) : main, ribbonAlong(curve, a, b, look.thick)));
  if (look.seam) {
    const m = side(look.seam);
    for (let i = 1; i < look.bands.length; i++) pile.add(m, ribbonAlong(curve, look.bands[i - 1]![1], look.bands[i]![0], look.thick * 0.55));
  }
  pile.into(g, reg);
  return g;
}

/** The plug in the board's slot, standing off it from z0 to z1 (from the slot's middle at x 0, y 0), with a cover's lip. */
export function riserPlug(z0: number, z1: number, reg: Reg): THREE.Group {
  const g = new THREE.Group();
  const pile = new Pile();
  const body = reg.mat({ color: '#141518', roughness: 0.6 });
  const pcb = reg.mat({ color: '#0d0f12', roughness: 0.5, metalness: 0.2 });
  const metal = reg.mat({ color: '#a9aeb6', metalness: 0.85, roughness: 0.3 });
  pile.add(pcb, cubes([[-47, 52, -0.9, 0.9, z0, z0 + 6]]));
  pile.add(body, cubes([[-48, 48, -5.4, 5.4, z0 + 3.5, z1 - 1], [-46.6, 46.6, -4.2, 4.2, z1 - 1, z1]]));
  const heads = [-43, 0, 43].map((x) => new THREE.CylinderGeometry(1.8, 1.8, 0.5, 14).translate(x, 5.6, (z0 + 3.5 + z1) / 2));
  pile.add(metal, ...heads);
  pile.into(g, reg);
  return g;
}

/**
 * The slot a card pushes into, in the card's own frame (gpuStyles.ts) moved to the middle of its contacts: x along it,
 * y up into the card, z towards its fans. On its small board, with the clip that holds the card.
 */
export function riserSocket(reg: Reg): THREE.Group {
  const g = new THREE.Group();
  const pile = new Pile();
  const body = reg.mat({ color: '#1b1c20', roughness: 0.5 });
  const dark = reg.mat({ color: '#070809', roughness: 0.8 });
  const pcb = reg.mat({ color: '#0f1215', roughness: 0.5, metalness: 0.2 });
  const metal = reg.mat({ color: '#b4b8bf', metalness: 0.9, roughness: 0.28 });
  pile.add(pcb, cubes([[-54, 68, -5, -3.4, -11, 11]]));
  pile.add(body, cubes([[-44.5, 44.5, -3.4, 7.4, -3.9, -1.1], [-44.5, 44.5, -3.4, 7.4, 1.1, 3.9], [-44.5, -42.6, -3.4, 7.4, -1.1, 1.1], [42.6, 44.5, -3.4, 7.4, -1.1, 1.1]]));
  // Ribs down both long faces.
  pile.add(body, cubes(Array.from({ length: 21 }, (_, i) => [-42.5 + i * 4.15, -40.3 + i * 4.15, -2.6, 6.4, 3.9, 4.5] as [number, number, number, number, number, number])));
  pile.add(body, cubes(Array.from({ length: 21 }, (_, i) => [-42.5 + i * 4.15, -40.3 + i * 4.15, -2.6, 6.4, -4.5, -3.9] as [number, number, number, number, number, number])));
  pile.add(dark, cubes([[-42.6, 42.6, -3.4, 0.4, -1.1, 1.1]]));
  // The clip at the far end.
  pile.add(body, cubes([[44.5, 50, -3.4, 5, -3.2, 3.2], [50, 56, -2.4, 0.4, -4.6, 4.6]]));
  for (const x of [-50.5, 63]) pile.add(metal, new THREE.CylinderGeometry(2.7, 2.7, 1.3, 18).translate(x, -2.8, 0));
  pile.into(g, reg);
  return g;
}

/** The riser in a case's box, where its look is known: its ribbons, and the case's own cover over the board's slot. */
export interface CaseRiser {
  look: RiserLook;
  /** Cover over the plug, in case mm: its lower edge (from the case top), and from where to where off the tray. */
  cover?: { y: number; z0: number; z1: number };
}

/** By the case's slug. Measured from the photos the case models were drawn from (docs/CASE_LOOKS.md). */
export function caseRiser(slug: string, white: boolean): CaseRiser | null {
  if (/hyte-y60/.test(slug)) return { look: RISERS.three, cover: { y: 243, z0: 62, z1: 96 } };
  if (/hyte-y70/.test(slug)) return { look: RISERS.three, cover: { y: 270, z0: 26, z1: 62 } };
  if (/hyte-y40/.test(slug)) return { look: RISERS.three, cover: { y: 207, z0: 58, z1: 92 } };
  if (/lian-li-sup-01/.test(slug)) return { look: { ...RISERS.sup, ...(white ? { colour: '#e4e6ea' } : {}) }, cover: { y: 240, z0: 8, z1: 68 } };
  return null;
}
