/**
 * Popular RGB and premium case fans drawn in their own look: the frame outline, blade count and colour, the hub cap
 * and, most of all, where the lights are, so a Lian Li SL-INF row reads as glowing blade discs with lit "< >" edges
 * and a TL row as two long lit rails. Built from the maker's product pages and photos (docs/FAN_LOOKS.md); which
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

import { hueStrip, hueWheel, octPath, octagon, ribbon, sideLine, slab, spun, squirclePath, whiteDisc, withHole } from './fanKit';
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
  frame: 'octagon' | 'pads' | 'squircle' | 'open' | 'uni-square' | 'uni-squircle';
  /** Corner chamfer as a share of the size (octagon frames). */
  chamfer?: number;
  blades: number;
  /** Milky see-through blades lit from the hub. */
  milky?: boolean;
  /** Blade colour on black and white frames when not milky (defaults to the frame's). */
  bladeCol?: [string, string];
  hub: 'brushed' | 'spun' | 'spun-dark' | 'sticker' | 'plain' | 'white' | 'black' | 'gold' | 'frost';
  /** Hub cap radius as a share of the size. */
  cap: number;
  /** Lit blade disc. */
  disc?: boolean;
  /** Thin lit ring round the hub cap. */
  hubRing?: boolean;
  outline?: boolean;
  /** Front and back lit rings round the duct (be quiet! Light Wings). */
  rings?: boolean;
  struts: number;
  /** TRYX FOBR's lights: a ring round each opening and a long bar down each long side. */
  fobr?: boolean;
  /** A thin light line along all four outer sides of a one-piece frame, short of the corners (NZXT RGB Core). */
  edgeLine?: boolean;
  /** One lit ring round the duct on the front (Thermaltake SWAFAN EX's outer ring). */
  ductRing?: boolean;
  /** A lit outline round the whole front face, its corners cut at 45° (Thermaltake TOUGHFAN EX). */
  faceOutline?: boolean;
  /** Short lit arcs in each corner of the front, round the duct (Thermalright Hyper Vision, Trofeo, Wonder Vision fans). */
  cornerArcs?: boolean;
  /** A lit band round all four side faces (Phanteks D30's lighting ring, seen from every side). */
  sideBand?: boolean;
}

const SPECS: Record<Exclude<FanLookId, MeasuredLookId>, Spec> = {
  // TRYX ROTA SL ARGB: milky blades (on both colours) lit from 8 hub LEDs, spun aluminium cap, grey corner pads.
  'rota-sl': { frame: 'pads', blades: 9, milky: true, hub: 'spun', cap: 0.11, disc: true, struts: 4 },
  'rota-pro': { frame: 'pads', blades: 9, bladeCol: ['#2a2d33', '#8b9098'], hub: 'sticker', cap: 0.12, struts: 4 },
  // Formula V Line Air Fusion 1: rounded block, no screws, front outline light, stacked side lines, lit hub ring.
  'air-fusion': { frame: 'squircle', blades: 9, hub: 'spun-dark', cap: 0.135, hubRing: true, outline: true, struts: 3 },
  // TRYX FOBR ARGB 360: one plain frame for three fans, a thin light ring round each opening, a long light bar on each
  // long side, scimitar blades in the frame colour, small hub cap with a lit ring.
  fobr: { frame: 'uni-square', blades: 9, hub: 'plain', cap: 0.11, hubRing: true, struts: 4, fobr: true },
  // Formula V Line Air Fusion 3: the Air Fusion block for three fans, rounded-square openings, one lit outline round
  // all three, stacked side lines on the long sides and the ends.
  'air-fusion-3': { frame: 'uni-squircle', blades: 9, hub: 'spun-dark', cap: 0.135, hubRing: true, struts: 3 },
  // be quiet! Light Wings: a bright front ring and a softer back ring round the duct.
  'light-wings': { frame: 'open', blades: 9, hub: 'plain', cap: 0.15, rings: true, struts: 4 },
  // Phanteks D30-120: 30 mm thick, 7 blades, a lighting ring in the frame seen from every side ("HALOS" ring at the
  // front and back, a band round the sides). Phanteks' text gives no strip layout, so the band is a best guess.
  // ARCTIC P12 / P14 PWM PST A-RGB: standard frame, 12 LEDs in the hub lighting milky blades; frame not lit. Blade
  // count isn't published: 5, as on the plain P12 / P14, is a best guess.
  'p12-argb': { frame: 'open', blades: 5, milky: true, hub: 'white', cap: 0.15, disc: true, struts: 4 },
  // Thermaltake SWAFAN EX (MAGFloe): corner pads, translucent blades, two lit rings (round the duct and round the hub),
  // TT logo cap.
  'swafan-ex': { frame: 'pads', blades: 9, milky: true, hub: 'white', cap: 0.13, ductRing: true, hubRing: true, struts: 4 },
  // Thermaltake TOUGHFAN EX ARGB (MAGCurve): solid black blades, a lit outline round the frame face with cut corners.
  'toughfan-ex': { frame: 'octagon', chamfer: 0.1, blades: 9, hub: 'black', cap: 0.14, faceOutline: true, struts: 4 },
  // Thermaltake TH360 V3 / LB360 Ultra: one frame for three fans, milky blades lit in rainbow, white TT caps.
  'tt-uni': { frame: 'uni-square', blades: 9, milky: true, hub: 'white', cap: 0.12, disc: true, struts: 4 },
  // Thermalright TL-P12 ARGB (Frozen Warframe): dark blades, a glowing ring round the hub.
  'tl-p12': { frame: 'open', blades: 9, hub: 'plain', cap: 0.14, hubRing: true, struts: 4 },
  // Thermalright TL-H12-X28 (Grand Vision): 28 mm, lit translucent blades, small gold centre.
  'tl-h12': { frame: 'open', blades: 9, milky: true, hub: 'gold', cap: 0.13, disc: true, struts: 4 },
  // Thermalright Hyper Vision fans: solid black blades, short curved light arcs in the frame's corners.
  'tr-arc': { frame: 'open', blades: 9, hub: 'plain', cap: 0.14, cornerArcs: true, struts: 4 },
  // Thermalright TL-UB36 and the Wonder Vision unibody: one frame for three fans, black blades, short lit corner strips.
  'tr-uni': { frame: 'uni-square', blades: 9, hub: 'plain', cap: 0.13, cornerArcs: true, struts: 4 },
  // NZXT F240 and F360 RGB Core (Kraken RGB): one frame for two or three fans, milky blades, a bright ring round each hub.
  'f240-core': { frame: 'uni-square', blades: 7, milky: true, hub: 'frost', cap: 0.14, disc: true, struts: 4, edgeLine: true },
  'f360-core': { frame: 'uni-square', blades: 7, milky: true, hub: 'frost', cap: 0.14, disc: true, struts: 4, edgeLine: true },
  'f240-rgb-core': { frame: 'uni-square', blades: 7, milky: true, hub: 'frost', cap: 0.14, disc: true, struts: 4, edgeLine: true },
  // NZXT F360P and F420P (Kraken Core without lights): one plain black frame, nothing on the hubs.
  f360p: { frame: 'uni-square', blades: 7, hub: 'plain', cap: 0.145, bladeCol: ['#232427', '#232427'], struts: 4 },
  'f360-rgb-core': { frame: 'uni-square', blades: 7, milky: true, hub: 'frost', cap: 0.14, disc: true, struts: 4, edgeLine: true },
  // Lian Li Galahad II LCD's RGB fans: lit translucent blades in a colour wheel, metal hub cap.
  'galahad-rgb': { frame: 'open', blades: 9, milky: true, hub: 'brushed', cap: 0.13, disc: true, struts: 4 },
};

/**
 * Build one fan in a look. `slot` gives the frame colour and the lighting; `phase` (in hue turns) offsets a strip's
 * rainbow so a row of fans reads as one long gradient.
 */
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
  // Blade opening radius; the Air Fusion's rounded block leaves a thicker rim round it.
  const R = sp.frame === 'squircle' || sp.frame === 'uni-squircle' ? h - 5 : h - 2.5;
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
  if (sp.frame === 'octagon') {
    const c = size * sp.chamfer!;
    // Body: a square block, closed sides; the chamfered front lip stands 1.5 mm proud so the corner triangles sit lower.
    add(merge([slab(withHole(roundedSquare(h, 1.5), hole), z0 + 1.5, z1, 48), slab(withHole(octagon(h - 0.4, c), hole), z0 + 0.2, z0 + 1.5, 48)]), frameM);
    // Corner triangles in a matt rubber shade, each with its screw hole (TL hides the screws under these covers).
    const padM = std({ color: white ? '#d5d8dd' : '#14161a', roughness: 0.9 });
    const holeM = std({ color: '#050506', roughness: 1 });
    for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
      const t = new THREE.Shape();
      t.moveTo(sx * (h - 0.4), sy * (h - 0.4));
      t.lineTo(sx * (h - 0.4 - c + 0.6), sy * (h - 0.4));
      t.lineTo(sx * (h - 0.4), sy * (h - 0.4 - c + 0.6));
      t.closePath();
      const tg = new THREE.ShapeGeometry(t);
      tg.translate(0, 0, z0 + 1.45);
      add(tg, padM);
      const sh = new THREE.CircleGeometry(2.2, 20);
      sh.translate(sx * (h - c * 0.34), sy * (h - c * 0.34), z0 + 1.4);
      add(sh, holeM);
    }
  } else if (sp.frame === 'squircle') {
    // One rounded block with a smooth closed cover: no screws show.
    add(slab(withHole(roundedSquare(h - 2.5, size * 0.15), hole), z0 + 0.2, z1 - 0.2, 48, 2.5), frameM);
  } else {
    // Square flanges joined by corner posts, as on most fans.
    const flange = Math.max(2.5, d * 0.14);
    const parts: THREE.BufferGeometry[] = [];
    for (const zc of [z0 + 0.4, z1 - flange - 0.4]) parts.push(slab(withHole(roundedSquare(h, size * 0.085), R), zc, zc + flange, 32));
    const postR = size * 0.06;
    for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
      const p = new THREE.CylinderGeometry(postR, postR, d - 2 * flange - 0.8, 12);
      p.rotateX(Math.PI / 2);
      p.translate(x * (h - postR - 1), y * (h - postR - 1), 0);
      parts.push(p);
    }
    add(merge(parts), frameM);
    if (sp.frame === 'pads') {
      // Big light-grey triangular anti-vibration pads in each corner, front and back.
      const padM = std({ color: '#a3a8b0', roughness: 0.95 });
      const L = size * 0.2;
      for (const zz of [z0 + 0.4, z1 - 0.4])
        for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
          const t = new THREE.Shape();
          t.moveTo(sx * (h - 1), sy * (h - 1));
          t.lineTo(sx * (h - 1 - L), sy * (h - 1));
          t.lineTo(sx * (h - 1), sy * (h - 1 - L));
          t.closePath();
          add(slab(t, zz - 0.4, zz + 0.4, 4), padM);
        }
    }
  }
  if (sp.frame === 'uni-square') {
    // One plain frame, its outer corners a little rounded, a round opening for each fan.
    add(slab(withHole(segShape(-h, h, h, size * 0.05, leftEnd, rightEnd), hole), z0 + 0.2, z1 - 0.2, 48), frameM);
  } else if (sp.frame === 'uni-squircle') {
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
  const bladeM = sp.milky
    ? // Lit from the hub, milky plastic takes on the light's colour rather than showing white with a tint over it.
      std({ color: !lit ? '#e9ecf1' : rainbow ? '#8f939b' : new THREE.Color('#e9ecf1').lerp(glowCol, 0.97).multiplyScalar(0.7), roughness: 0.3, transparent: true, opacity: 0.85, emissive: lit && !rainbow ? glowCol : new THREE.Color('#ffffff'), emissiveIntensity: lit ? (rainbow ? 0.05 : 0.6) : 0 })
    : std({ color: sp.bladeCol ? sp.bladeCol[white ? 1 : 0] : white ? frameCol : '#262931', roughness: 0.5, metalness: 0.05 });
  if (sp.milky && lit) bladeM.userData.glow = rainbow ? '#ff2d95' : slot.glow;
  rotor.add(new THREE.Mesh(blade, bladeM));
  const hubLen = Math.min(d - 8, 16);
  const hubFront = -hubLen / 2 - 1.5;
  const body = new THREE.CylinderGeometry(hubR, hubR, hubLen + 1.5, 48);
  body.rotateX(Math.PI / 2);
  body.translate(0, 0, -0.75);
  add(body, sp.milky ? std({ color: white ? '#e8eaee' : '#202329', roughness: 0.5 }) : frameM, rotor);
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
  switch (sp.hub) {
    case 'brushed':
      // Brushed aluminium disc with a slightly raised rim.
      capAt(hubR - 0.6, std({ map: spun('light'), metalness: 0.85, roughness: 0.32 }));
      ringAt(hubR - 0.5, 0.6, std({ color: '#c9ccd2', metalness: 0.9, roughness: 0.25 }), hubFront - 0.3);
      break;
    case 'spun': {
      // Spun aluminium cap, then the wide frosted LED diffuser ring round it.
      capAt(hubR, std({ map: spun('light'), metalness: 0.85, roughness: 0.3 }), 0.1);
      const ring = new THREE.RingGeometry(hubR, size * 0.15, 64);
      ring.rotateY(Math.PI);
      ring.translate(0, 0, hubFront - 0.02);
      add(ring, lit ? stripM(0.9) : std({ color: '#e6e8ec', roughness: 0.25 }), rotor);
      break;
    }
    case 'spun-dark':
      capAt(hubR - 1.4, std({ map: spun('dark'), metalness: 0.8, roughness: 0.35 }));
      break;
    case 'white':
      // Thermaltake's white "TT" caps and ARCTIC's hub, white on both frame colours.
      capAt(hubR - 0.5, std({ color: '#e9ebef', roughness: 0.4 }));
      break;
    case 'frost': {
      // NZXT's plain frosted cap, lit like the blades round it, in a bright ring.
      if (!lit) {
        capAt(hubR - 0.5, std({ color: '#dfe2e7', roughness: 0.4 }));
        break;
      }
      const map = rainbow ? hueWheel() : null;
      if (map && !hueMaps.includes(map)) hueMaps.push(map);
      const g = new THREE.CircleGeometry(hubR - 0.5, 64);
      add(g.rotateY(Math.PI).translate(0, 0, hubFront - 1), reg.mat(new THREE.MeshBasicMaterial({ map, color: map ? '#dcdce4' : glowCol, toneMapped: false })));
      ringAt(hubR - 0.3, 1, reg.mat(new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), hubFront - 1, group);
      break;
    }
    case 'black':
      capAt(hubR - 0.5, std({ color: '#17191d', roughness: 0.7 }));
      break;
    case 'gold':
      capAt(hubR - 0.5, std({ color: white ? '#dfe2e6' : '#22252b', roughness: 0.45 }));
      capAt(hubR * 0.35, std({ color: '#c9a24a', metalness: 0.85, roughness: 0.3 }), 0.05);
      break;
    case 'sticker':
      // Round reflective sticker.
      capAt(hubR - 0.5, std({ color: '#c3c7ce', metalness: 0.75, roughness: 0.28 }));
      break;
    default:
      capAt(hubR - 0.5, std({ color: white ? '#dfe2e6' : '#2b2e35', roughness: 0.45 }));
  }
  if (sp.hubRing) ringAt(hubR - 0.6, 0.7, stripM(), hubFront - 0.2, group);
  group.add(rotor);

  // ----- lit blade disc: a still glow just in front of the blades, so spinning blades read as one lit disc -----
  if (sp.disc && lit) {
    const tex = rainbow ? hueWheel() : whiteDisc();
    if (rainbow && !hueMaps.includes(tex)) hueMaps.push(tex);
    const m = reg.mat(
      new THREE.MeshBasicMaterial({
        map: tex,
        color: rainbow ? '#ffffff' : glowCol,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    for (const [z, o] of [[-1 - bladeDepth / 2 - 0.6, 1], [-1 + bladeDepth / 2 + 0.6, 0.6]] as const) {
      const g = new THREE.CircleGeometry(R - 1, 64);
      g.translate(0, 0, z);
      const mesh = add(g, o === 1 ? m : (() => { const m2 = m.clone(); m2.opacity = 0.35; return reg.mat(m2); })());
      mesh.renderOrder = 2;
    }
  }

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
  if (sp.rings) {
    // Bright ring round the duct at the front, a subtler one at the back.
    for (const [z, dim] of [[z0 + 1.6, 1], [z1 - 1.6, 0.45]] as const) ringAt(hole + 0.3, 1.4, stripM(dim), z, group);
  }

  if (sp.ductRing) ringAt(hole + 0.4, 1.1, stripM(), z0 + 1.4, group);
  if (sp.faceOutline) {
    const c = size * sp.chamfer!;
    add(ribbon(octPath(h - 2.6, Math.max(2, c - 1.5)), 1.6, z0 + 0.1, phase, k, true), stripM());
  }
  if (sp.cornerArcs) {
    // A short arc in each corner, between the duct and the frame's corner, centred on the diagonal.
    const r = hole + (h * Math.SQRT2 - hole) * 0.35;
    for (let q = 0; q < 4; q++) {
      const a = Math.PI / 4 + (q * Math.PI) / 2;
      add(ribbon(arc(0, 0, Math.min(r, h - 3), a - 0.22, a + 0.22, 6), 1.6, z0 + 0.1, phase + q * 0.07, k), stripM());
    }
  }
  if (sp.sideBand) {
    for (const turn of [0, Math.PI / 2])
      for (const sgn of [1, -1] as const) {
        const g = sideLine(sgn, h + 0.15, -h + size * 0.1, h - size * 0.1, 0, d * 0.3, phase, k);
        g.rotateZ(turn);
        add(g, stripM(0.85));
      }
  }

  if (sp.fobr) {
    // FOBR: one thin light loop round all the fans on the front, like a running track: straight along the top and
    // bottom of the frame and turning round the outer side of the end fans (as on TRYX's FOBR photos). And a long
    // light bar along each long side of the frame (its ends rounded off at the frame's ends, a small gap in the middle
    // for the TRYX logo).
    const rl = hole + 0.5;
    const zl = z0 + 0.1;
    const xa = leftEnd ? 0 : -h;
    const xb = rightEnd ? 0 : h;
    if (leftEnd && rightEnd) add(ribbon(arc(0, 0, rl, 0, (Math.PI * 2 * 47) / 48, 47), 0.8, zl, phase, k, true), stripM());
    else {
      for (const sgn of [1, -1] as const) add(ribbon([[xa, sgn * rl], [xb, sgn * rl]], 0.8, zl, phase + (xa + h) * k, k), stripM());
      if (leftEnd) add(ribbon(arc(0, 0, rl, Math.PI / 2, Math.PI * 1.5, 24), 0.8, zl, phase, k), stripM());
      if (rightEnd) add(ribbon(arc(0, 0, rl, Math.PI / 2, -Math.PI / 2, 24), 0.8, zl, phase + h * k, k), stripM());
    }
    const x0 = leftEnd ? -h + 14 : -h;
    const x1 = rightEnd ? h - 14 : h;
    const mid = seg.n % 2 === 1 && seg.i === (seg.n - 1) / 2;
    for (const sgn of [1, -1] as const) {
      const runs: [number, number][] = mid ? [[x0, -5], [5, x1]] : [[x0, x1]];
      for (const [a, b] of runs) add(sideLine(sgn, h + 0.15, a, b, 0, d * 0.22, phase + (a + h) * k, k), stripM());
    }
  }
  if (sp.edgeLine) {
    const inset = size * 0.13;
    const zl = z0 + d * 0.3;
    for (const sgn of [1, -1] as const) add(sideLine(sgn, h + 0.12, leftEnd ? -h + inset : -h, rightEnd ? h - inset : h, zl, 1.1, phase, k), stripM());
    for (const [end, sgn, u] of [[leftEnd, 1, 0], [rightEnd, -1, size]] as const) if (end) add(sideLine(sgn, h + 0.12, -h + inset, h - inset, zl, 1.1, phase + u * k, 0).rotateZ(Math.PI / 2), stripM());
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
