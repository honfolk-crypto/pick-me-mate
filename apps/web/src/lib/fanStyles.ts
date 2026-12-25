/**
 * Case fans drawn in their own look. Most are measured from makers' pictures (fanMeasured.ts); the Formula V Line Air
 * Fusion is built here from its product pages and photos. Sources are in docs/FAN_LOOKS.md, and which
 * catalogue fans use which look is in fanLookList.ts.
 *
 * Same local frame as fanModel.ts: axis z, air towards +z, the open blade side (the face people look at) at -z,
 * struts at +z, centred on the origin. Local x runs along the fan row, so lights on the "joining" edges sit at ±y.
 *
 * Rainbow lighting is a hue gradient, as addressable LEDs show it, not one flat colour: strips carry a hue ramp
 * along their length, and lit blade discs a colour wheel round the hub. The two shared textures are returned in
 * `hueMaps` for the viewer to drift slowly.
 */
import * as THREE from 'three';
import { FAN_COLORS, type FanSlot } from '@pcbuilder/shared';

import { hueStrip, ribbon, sideLine, slab, spun, squirclePath, withHole } from './fanKit';
import { bladeGeometry, merge, roundedSquare } from './fanModel';
import type { FanLookId, MeasuredLookId } from './fanLookList';
import { isMeasured, measuredFan } from './fanMeasured';

export interface StyledFan {
  group: THREE.Group;
  rotor: THREE.Group;
  /** Shared rainbow textures this fan uses (empty unless its lights are in rainbow). */
  hueMaps: THREE.Texture[];
  /** Reverse blades are already drawn, so the fan must not be mirrored to show them (that would mirror its name). */
  ownReverse?: boolean;
}

/** Adds a geometry or material to the scene's dispose list and hands it back. */
export interface Registry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat<T extends THREE.Material>(m: T): T;
  /** A canvas texture showing the fan's LCD (TL LCD), made once per scene. */
  screen?: () => THREE.Texture | null;
}

// ---------- the looks ----------

interface Spec {
  frame: 'squircle' | 'uni-squircle';
  blades: number;
  /** Hub cap radius as a share of the size. */
  cap: number;
  /** Thin lit ring round the hub cap. */
  hubRing?: boolean;
  outline?: boolean;
  struts: number;
}

const SPECS: Record<Exclude<FanLookId, MeasuredLookId>, Spec> = {
  // Formula V Line Air Fusion 1: rounded block, no screws, front outline light, stacked side lines, lit hub ring.
  'air-fusion': { frame: 'squircle', blades: 9, cap: 0.135, hubRing: true, outline: true, struts: 3 },
  // Formula V Line Air Fusion 3: the Air Fusion block for three fans, rounded-square openings, one lit outline round
  // all three, stacked side lines on the long sides and the ends.
  'air-fusion-3': { frame: 'uni-squircle', blades: 9, cap: 0.135, hubRing: true, struts: 3 },
};

/**
 * A frame outline for one fan's share of a one-piece frame: x from x0 to x1, y from -hy to hy, corners rounded (radius
 * r) only at the ends of the whole frame.
 */
function segShape(x0: number, x1: number, hy: number, r: number, left: boolean, right: boolean): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(left ? x0 + r : x0, -hy);
  if (right) {
    s.lineTo(x1 - r, -hy);
    s.absarc(x1 - r, -hy + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x1, hy - r);
    s.absarc(x1 - r, hy - r, r, 0, Math.PI / 2, false);
  } else {
    s.lineTo(x1, -hy);
    s.lineTo(x1, hy);
  }
  if (left) {
    s.lineTo(x0 + r, hy);
    s.absarc(x0 + r, hy - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x0, -hy + r);
    s.absarc(x0 + r, -hy + r, r, Math.PI, Math.PI * 1.5, false);
  } else {
    s.lineTo(x0, hy);
  }
  s.closePath();
  return s;
}

/** Points along a quarter circle, for open light paths round a frame's rounded ends. */
function arc(cx: number, cy: number, r: number, a0: number, a1: number, n = 8): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / n), cy + r * Math.sin(a0 + ((a1 - a0) * i) / n)] as [number, number]);
}

/**
 * Build one fan in a look. `slot` gives the frame colour and the lighting; `phase` (in hue turns) offsets a strip's
 * rainbow so a row of fans reads as one long gradient. `seg` is this fan's place in a one-piece frame (i of n, along
 * local +x), for the looks that are one. `rev` asks for reverse blades; only measured fans draw them themselves.
 */
export function styledFan(look: FanLookId, size: number, depth: number, slot: FanSlot, phase: number, reg: Registry, seg: { i: number; n: number } = { i: 0, n: 1 }, rev = false): StyledFan {
  if (isMeasured(look)) return measuredFan(look, size, depth, slot, phase, reg, rev, seg);
  const sp = SPECS[look];
  const h = size / 2;
  const d = depth;
  const z0 = -d / 2;
  const z1 = d / 2;
  // Blade opening radius: the rounded block leaves a thick rim round it.
  const R = h - 5;
  // These fans are sold in black or white only.
  const white = slot.color === 'White';
  const frameCol = FAN_COLORS[white ? 'White' : 'Black'];
  const lit = slot.rgb !== 'none';
  const rainbow = slot.rgb === 'rainbow';
  const hueMaps: THREE.Texture[] = [];
  const group = new THREE.Group();
  const rotor = new THREE.Group();

  const std = (p: THREE.MeshStandardMaterialParameters) => reg.mat(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p }));
  const frameM = std({ color: frameCol, roughness: sp.frame === 'squircle' ? 0.85 : 0.55, metalness: 0.08 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(reg.geo(g), m);
    to.add(mesh);
    return mesh;
  };

  // Lights: rainbow strips carry the hue ramp, one-colour lights their colour, and switched-off lights look like the
  // frosted diffuser they are.
  const offM = std({ color: white ? '#f4f5f7' : '#3b3f47', roughness: 0.3, transparent: true, opacity: 0.9 });
  const glowCol = new THREE.Color(slot.glow);
  const stripM = (dim = 1): THREE.Material => {
    if (!lit) return offM;
    if (rainbow) {
      const t = hueStrip();
      if (!hueMaps.includes(t)) hueMaps.push(t);
      return reg.mat(new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(dim, dim, dim), toneMapped: false, side: THREE.DoubleSide }));
    }
    return reg.mat(new THREE.MeshBasicMaterial({ color: glowCol.clone().multiplyScalar(dim), toneMapped: false, side: THREE.DoubleSide }));
  };

  // ----- frame -----
  const hole = R + 1.2;
  /** This fan's share of a one-piece frame starts or ends the whole frame. */
  const leftEnd = seg.i === 0;
  const rightEnd = seg.i === seg.n - 1;
  const k = 1 / (size * 3); // rainbow: a hue turn every three fans along a row
  if (sp.frame === 'squircle') {
    // One rounded block with a smooth closed cover: no screws show.
    add(slab(withHole(roundedSquare(h - 2.5, size * 0.15), hole), z0 + 0.2, z1 - 0.2, 48, 2.5), frameM);
  } else {
    // The rounded Air Fusion block: a smooth front cover with rounded-square openings over a block with round ones.
    // Where two fans' shares meet, the bevels run inside each other and the faces meet flush, so it reads as one piece.
    const bv = 2.5;
    const openPath = () => {
      const o = roundedSquare(h - 6, size * 0.14);
      return new THREE.Path(o.getPoints(12));
    };
    const cover = segShape(leftEnd ? -h + bv : -h, rightEnd ? h - bv : h, h - bv, size * 0.15, leftEnd, rightEnd);
    cover.holes.push(openPath());
    add(slab(cover, z0 + 0.2, z0 + 6.2, 32, bv), frameM);
    const body = segShape(leftEnd ? -h + 0.6 : -h, rightEnd ? h - 0.6 : h, h - 0.6, size * 0.15, leftEnd, rightEnd);
    add(slab(withHole(body, hole), z0 + 5, z1 - 0.2, 32), frameM);
  }
  // Round duct round the blades.
  const duct = new THREE.CylinderGeometry(hole, hole, d - 0.4, 64, 1, true);
  duct.rotateX(Math.PI / 2);
  add(duct, std({ color: frameCol, roughness: 0.6, side: THREE.BackSide }));

  // ----- stator: motor cup and struts on the outlet side -----
  const hubR = Math.max(size * sp.cap, R * 0.3);
  {
    const parts: THREE.BufferGeometry[] = [];
    const cup = new THREE.CylinderGeometry(hubR * 0.98, hubR * 0.98, 4, 40);
    cup.rotateX(Math.PI / 2);
    cup.translate(0, 0, z1 - 3);
    parts.push(cup);
    for (let i = 0; i < sp.struts; i++) {
      const len = hole - hubR;
      const s = new THREE.BoxGeometry(len, size * 0.035, 3);
      s.translate(hubR + len / 2, 0, z1 - 2.5);
      s.rotateZ((i / sp.struts) * Math.PI * 2 + Math.PI / 4);
      parts.push(s);
    }
    add(merge(parts), frameM);
  }

  // ----- rotor: blades and hub -----
  const bladeDepth = Math.min(d * 0.7, 18);
  // All blades in one mesh: one draw call, and a bounding box as big as the impeller really is.
  const blades: THREE.BufferGeometry[] = [];
  for (let i = 0; i < sp.blades; i++) {
    const b = bladeGeometry(hubR - 0.5, R - 1, bladeDepth, sp.blades);
    b.translate(0, 0, -1);
    b.rotateZ((i * Math.PI * 2) / sp.blades);
    blades.push(b);
  }
  const blade = reg.geo(merge(blades));
  const bladeM = std({ color: white ? frameCol : '#262931', roughness: 0.5, metalness: 0.05 });
  rotor.add(new THREE.Mesh(blade, bladeM));
  const hubLen = Math.min(d - 8, 16);
  const hubFront = -hubLen / 2 - 1.5;
  const body = new THREE.CylinderGeometry(hubR, hubR, hubLen + 1.5, 48);
  body.rotateX(Math.PI / 2);
  body.translate(0, 0, -0.75);
  add(body, frameM, rotor);
  const capAt = (r: number, m: THREE.Material, dz = 0) => {
    const g = new THREE.CircleGeometry(r, 64);
    g.rotateY(Math.PI); // face -z
    g.translate(0, 0, hubFront - 0.2 - dz);
    return add(g, m, rotor);
  };
  const ringAt = (r: number, tube: number, m: THREE.Material, z: number, to: THREE.Object3D = rotor) => {
    const g = new THREE.TorusGeometry(r, tube, 8, 72);
    g.translate(0, 0, z);
    return add(g, m, to);
  };
  capAt(hubR - 1.4, std({ map: spun('dark'), metalness: 0.8, roughness: 0.35 }));
  if (sp.hubRing) ringAt(hubR - 0.6, 0.7, stripM(), hubFront - 0.2, group);
  group.add(rotor);

  // ----- frame lights -----
  if (sp.outline) {
    // Air Fusion: a thin line following the rounded outline just in from the front edge, and three stacked lines in a
    // dark slot along each side face.
    add(ribbon(squirclePath(h - 5, size * 0.15 - 3), 1.3, z0 + 0.1, phase, k, true), stripM());
    const slotM = std({ color: white ? '#c9cdd3' : '#08090b', roughness: 0.6 });
    const L = size * 0.62;
    for (const axis of ['x', 'y'] as const)
      for (const sgn of [1, -1] as const) {
        const turn = axis === 'x' ? -Math.PI / 2 : 0;
        const slot2 = sideLine(sgn, h + 0.1, -L / 2, L / 2, 0, d * 0.5, 0, 0);
        slot2.rotateZ(turn);
        add(slot2, slotM);
        for (let i = 0; i < 3; i++) {
          const sl = sideLine(sgn, h + 0.2, -L / 2 + 2, L / 2 - 2, (i - 1) * d * 0.15, 1, phase, k);
          sl.rotateZ(turn);
          add(sl, stripM());
        }
      }
  }
  if (sp.frame === 'uni-squircle') {
    // Air Fusion 3: one outline round all the fans on the front, and three stacked lines in a dark slot along the long
    // sides and across both ends.
    const H = h - 5;
    const r = size * 0.15 - 3;
    const X0 = leftEnd ? -h + 5 : -h;
    const X1 = rightEnd ? h - 5 : h;
    const zf = z0 + 0.1;
    for (const sgn of [1, -1] as const) {
      const a = leftEnd ? X0 + r : -h;
      const b = rightEnd ? X1 - r : h;
      add(ribbon([[a, sgn * H], [b, sgn * H]], 1.3, zf, phase + (a + h) * k, k), stripM());
    }
    if (leftEnd) add(ribbon([...arc(X0 + r, H - r, r, Math.PI / 2, Math.PI), ...arc(X0 + r, -H + r, r, Math.PI, Math.PI * 1.5)], 1.3, zf, phase, k), stripM());
    if (rightEnd) add(ribbon([...arc(X1 - r, H - r, r, Math.PI / 2, 0), ...arc(X1 - r, -H + r, r, 0, -Math.PI / 2)], 1.3, zf, phase, k), stripM());
    const slotM = std({ color: white ? '#c9cdd3' : '#08090b', roughness: 0.6 });
    const lines = (sgn: 1 | -1, a: number, b: number, turn: number) => {
      const sl = sideLine(sgn, h + 0.1, a, b, 0, d * 0.5, 0, 0);
      sl.rotateZ(turn);
      add(sl, slotM);
      for (let i = 0; i < 3; i++) {
        const ln = sideLine(sgn, h + 0.2, a + (turn ? 2 : 0), b - (turn ? 2 : 0), (i - 1) * d * 0.15, 1, phase + (a + h) * k, k);
        ln.rotateZ(turn);
        add(ln, stripM());
      }
    };
    for (const sgn of [1, -1] as const) lines(sgn, leftEnd ? -h + 20 : -h, rightEnd ? h - 20 : h, 0);
    // The ends: -x face on the first fan, +x on the last (sideLine draws on ±y; a quarter turn puts it on ∓x).
    const L = size * 0.62;
    if (leftEnd) lines(1, -L / 2, L / 2, Math.PI / 2);
    if (rightEnd) lines(-1, -L / 2, L / 2, Math.PI / 2);
  }

  return { group, rotor, hueMaps };
}
