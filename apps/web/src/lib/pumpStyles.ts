/**
 * Screen AIO pump heads drawn in their own look: the block's shape and finish, the screen's shape (flat, round,
 * curved round a corner, on a stand, two panels, or the TRYX HOLO's floating image) and bezel, and where the lights
 * are. Built from the maker's spec pages, line drawings and product renders (docs/AIO_LOOKS.md); which catalogue
 * coolers use which look is in pumpLookList.ts.
 *
 * Local frame: x towards the front of the case, y up, z off the CPU towards the glass, origin on the CPU's top face
 * at the middle of the socket. The head fits the catalogue's pump size (w along x, d along y, h along z).
 *
 * Memory starts 48.5 mm or more in front of the socket's middle on the boards measured (moboLayouts.json), and stands up to 44 mm tall; the rear
 * I/O cover and VRM heatsinks behind it stand 14 to 24 mm. Heads wider than the pump block (a curved screen, the
 * HOLO's display box, a screen on a bracket) are laid out so nothing below 46 mm reaches past 48 mm in front, and
 * nothing behind the socket comes lower than 26 mm (16 mm close in), so they clear both. pumpStyles.test.ts holds
 * every look to that.
 */
import type { PumpFace, PumpSide } from './tubeRoute';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { screenMm, type PumpScreen } from '@pcbuilder/shared';

import { hueStrip, spun, turned } from './fanKit';
import { merge } from './fanModel';
import type { PumpLookId } from './pumpLookList';
import { atmosScreenHead, corsairScreenHead, legs, strixScreenHead, lmHead, msiScreenHead, mystiqueHead, RYUJIN_SCREEN, ryujinHead, spaceScreenHead, titanPanelHead } from './pumpMeasured';

export interface PumpRegistry {
  geo<T extends THREE.BufferGeometry>(g: T): T;
  mat<T extends THREE.Material>(m: T): T;
  tex<T extends THREE.Texture>(t: T): T;
}

export interface PumpInput {
  look: PumpLookId;
  finish: 'black' | 'white';
  /** Trim colour for versions sold with coloured trim (red Frozen Warframe grips). */
  accent?: string;
  /** Head size from the catalogue, mm. */
  pump: { w: number; d: number; h: number };
  lcd: PumpScreen;
  /** What the screen shows (painted by pumpScreen.ts at screenCanvas's pixel size), or null for dark glass. */
  screen: THREE.Texture | null;
}

export interface StyledPump {
  group: THREE.Group;
  /** Shared rainbow textures used by the lit strips (for the viewer to drift). */
  hueMaps: THREE.Texture[];
  /**
   * Where the tubes come in (local), and how far from there the block's faces are along x and along y: the tube
   * fittings stand out of those faces.
   */
  tube: { at: THREE.Vector3; face: PumpFace; sides?: readonly PumpSide[] };
}

/** Furthest forward (mm from the socket's middle) a head may reach below memory height, and that height. */
export const RAM_CLEAR_X = 48;
export const RAM_CLEAR_Z = 46;

/**
 * The pixel size to paint the screen at. The Stage paints one wide picture for its two panels; every other screen is
 * painted at the maker's own resolution.
 */
export function screenCanvas(look: PumpLookId, l: PumpScreen): PumpScreen {
  // The Stage's two panels show one picture across both, as TRYX's own art does.
  if (look === 'stage') return { sh: 'rect', in: l.in, px: [l.px[0] * 2, l.px[1]] };
  return l;
}

// ---------- shapes ----------

/** A rectangle w × d centred on the origin with corners rounded r. */
function rrect(w: number, d: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = d / 2;
  const R = Math.max(0.01, Math.min(r, x - 0.01, y - 0.01));
  s.moveTo(-x + R, -y);
  s.lineTo(x - R, -y);
  s.absarc(x - R, -y + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x, y - R);
  s.absarc(x - R, y - R, R, 0, Math.PI / 2, false);
  s.lineTo(-x + R, y);
  s.absarc(-x + R, y - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + R);
  s.absarc(-x + R, -y + R, R, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A rectangle w × d with its corners cut off c mm: the Frozen Warframe's armoured block. */
function chamfered(w: number, d: number, c: number): THREE.Shape {
  const x = w / 2;
  const y = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-x + c, -y);
  s.lineTo(x - c, -y);
  s.lineTo(x, -y + c);
  s.lineTo(x, y - c);
  s.lineTo(x - c, y);
  s.lineTo(-x + c, y);
  s.lineTo(-x, y - c);
  s.lineTo(-x, -y + c);
  s.closePath();
  return s;
}

/** Shape s pushed up from z0 to z1, with a soft edge of `bevel` mm. */
function extrude(s: THREE.Shape, z0: number, z1: number, bevel = 0): THREE.BufferGeometry {
  const b = Math.min(bevel, (z1 - z0) / 3);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.2, z1 - z0 - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.8, bevelOffset: -b * 0.8, bevelSegments: 3, curveSegments: 12 });
  g.translate(0, 0, z0 + b);
  return g;
}

/**
 * A flat ring from r0 to r1 facing +z, with u running round it (so a hue strip goes round as a colour wheel).
 */
function ringGeo(r0: number, r1: number, seg = 72): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pos.push(c * r0, s * r0, 0, c * r1, s * r1, 0);
    uv.push(i / seg, 0, i / seg, 1);
    if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setIndex(idx);
  return g;
}

/** Where a wrap-round panel runs, in the x-z plane: along the top from x0 to the corner, round it, and down the side. */
interface WrapPath {
  /** Start of the flat part on the face towards the glass. */
  x0: number;
  /** Corner centre and radius. */
  xc: number;
  zc: number;
  r: number;
  /** Where the part down the side ends. */
  zEnd: number;
}

/** Points along a wrap path (x, z), the outward normal at each, and the distance along it. */
function wrapPoints(p: WrapPath): { x: number; z: number; nx: number; nz: number; s: number }[] {
  const out: { x: number; z: number; nx: number; nz: number; s: number }[] = [];
  const push = (x: number, z: number, nx: number, nz: number) => {
    const last = out[out.length - 1];
    out.push({ x, z, nx, nz, s: last ? last.s + Math.hypot(x - last.x, z - last.z) : 0 });
  };
  push(p.x0, p.zc + p.r, 0, 1);
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI / 2 - (i / 16) * (Math.PI / 2);
    push(p.xc + p.r * Math.cos(a), p.zc + p.r * Math.sin(a), Math.cos(a), Math.sin(a));
  }
  push(p.xc + p.r, p.zEnd, 1, 0);
  return out;
}

/**
 * A strip following a wrap path from y0 to y1, `off` mm out from it. uv: u along the path and v up y.
 */
function wrapGeo(p: WrapPath, y0: number, y1: number, off: number): THREE.BufferGeometry {
  const pts = wrapPoints(p);
  const L = pts[pts.length - 1]!.s || 1;
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  pts.forEach((q, i) => {
    for (const [y, v] of [
      [y0, 0],
      [y1, 1],
    ] as const) {
      pos.push(q.x + q.nx * off, y, q.z + q.nz * off);
      nrm.push(q.nx, 0, q.nz);
      uv.push(q.s / L, v);
    }
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** A block whose x-z outline has one rounded corner (top front, radius r) and soft other corners, y0..y1 deep. */
function cornerBlock(x0: number, x1: number, z0: number, z1: number, r: number, y0: number, y1: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const k = 2;
  s.moveTo(x0 + k, z0);
  s.lineTo(x1 - k, z0);
  s.quadraticCurveTo(x1, z0, x1, z0 + k);
  s.lineTo(x1, z1 - r);
  s.absarc(x1 - r, z1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + k, z1);
  s.quadraticCurveTo(x0, z1, x0, z1 - k);
  s.lineTo(x0, z0 + k);
  s.quadraticCurveTo(x0, z0, x0 + k, z0);
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 16 });
  // Shape x stays x, shape y becomes z, the extrusion runs down y.
  g.rotateX(Math.PI / 2);
  g.translate(0, y1, 0);
  return g;
}

/** A printed word as a texture (white on clear), for wordmarks such as THERMALRIGHT or TRYX. */
function labelTexture(text: string, spaced = false): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const g = cv.getContext('2d');
  if (g) {
    g.clearRect?.(0, 0, 512, 64);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 40px system-ui, sans-serif';
    g.fillText?.(spaced ? text.split('').join('  ') : text, 256, 34);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- the builder ----------

export function styledPump(inp: PumpInput, reg: PumpRegistry): StyledPump {
  const { look, finish } = inp;
  const { w: W, d: D, h: H } = inp.pump;
  const group = new THREE.Group();
  const hueMaps: THREE.Texture[] = [];
  const white = finish === 'white';
  const [lw, lh] = screenMm(inp.lcd);

  const std = (p: THREE.MeshStandardMaterialParameters) => reg.mat(new THREE.MeshStandardMaterial(p));
  const body = std(white ? { color: '#e6e8ec', metalness: 0.12, roughness: 0.42 } : { color: '#1b1e25', metalness: 0.45, roughness: 0.42 });
  const dark = std({ color: white ? '#c9cdd4' : '#0e1015', metalness: 0.35, roughness: 0.5 });
  const black = std({ color: '#0c0d11', metalness: 0.3, roughness: 0.45 });
  const glass = std({ color: '#04050a', metalness: 0.4, roughness: 0.06 });
  const metal = (color: string, roughness = 0.28) => std({ color, metalness: 0.92, roughness });
  const gold = metal('#c9a24a', 0.32);
  const lit = (): THREE.Material => {
    const t = hueStrip();
    if (!hueMaps.includes(t)) hueMaps.push(t);
    return reg.mat(new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }));
  };
  const screenM = inp.screen ? reg.mat(new THREE.MeshBasicMaterial({ map: inp.screen, toneMapped: false })) : glass;
  const label = (text: string, colour: string, spaced = false) =>
    reg.mat(new THREE.MeshBasicMaterial({ map: reg.tex(labelTexture(text, spaced)), color: colour, transparent: true, depthWrite: false, toneMapped: false }));

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = group) => {
    const o = new THREE.Mesh(reg.geo(g), m);
    o.position.set(x, y, z);
    o.castShadow = true;
    parent.add(o);
    return o;
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, parent: THREE.Object3D = group) =>
    mesh(new THREE.BoxGeometry(Math.max(0.2, x1 - x0), Math.max(0.2, y1 - y0), Math.max(0.2, z1 - z0)), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent);
  /** Rounded block w × d from z0 to z1, centred on (x, y). */
  const rbox = (w: number, d: number, z0: number, z1: number, r: number, m: THREE.Material, x = 0, y = 0, bevel = 0.8, parent: THREE.Object3D = group) =>
    mesh(extrude(rrect(w, d, r), z0, z1, bevel), m, x, y, 0, parent);
  /** A flat face at height z, facing the glass. */
  const face = (w: number, d: number, z: number, m: THREE.Material, x = 0, y = 0, parent: THREE.Object3D = group) => mesh(new THREE.PlaneGeometry(w, d), m, x, y, z, parent);
  const disc = (r: number, z: number, m: THREE.Material, x = 0, y = 0) => mesh(new THREE.CircleGeometry(r, 64), m, x, y, z);
  const cyl = (r: number, z0: number, z1: number, m: THREE.Material, x = 0, y = 0) => {
    const g = new THREE.CylinderGeometry(r, r, z1 - z0, 64);
    g.rotateX(Math.PI / 2);
    return mesh(g, m, x, y, (z0 + z1) / 2);
  };
  /** A frame of four bars t wide round a w × d rectangle (outside it), from z0 to z1. */
  const frame = (w: number, d: number, t: number, z0: number, z1: number, m: THREE.Material, x = 0, y = 0) => {
    box(x - w / 2 - t, x + w / 2 + t, y + d / 2, y + d / 2 + t, z0, z1, m);
    box(x - w / 2 - t, x + w / 2 + t, y - d / 2 - t, y - d / 2, z0, z1, m);
    box(x - w / 2 - t, x - w / 2, y - d / 2, y + d / 2, z0, z1, m);
    box(x + w / 2, x + w / 2 + t, y - d / 2, y + d / 2, z0, z1, m);
  };
  /** The flat screen: dark glass a little bigger than the picture, then the picture. */
  const flatScreen = (z: number, x = 0, y = 0, border = 1.5) => {
    face(lw + border * 2, lh + border * 2, z + 0.15, glass, x, y);
    face(lw, lh, z + 0.3, screenM, x, y);
  };
  const thermalright = (y: number, z: number, x = 0, size = 30) => face(size, size / 8, z + 0.35, label('THERMALRIGHT', white ? '#3a3f48' : '#d9dde3'), x, y);

  let tube: StyledPump['tube'] = { at: new THREE.Vector3(0, 0, H * 0.55), face: [W / 2, D / 2] };

  /**
   * A curved panel wrapping from the face towards the glass round a rounded corner onto the front-facing side, on a
   * block from x0 to x1 and z0 to H. Half the panel faces the glass and half the side where the block is tall enough.
   */
  const wrapHead = (o: { x0: number; x1: number; z0: number; d: number; r: number; edge: 'tb' | 'all' | 'glow'; parent?: THREE.Object3D; fillTop?: boolean }) => {
    const parent = o.parent ?? group;
    const [L, wd] = [lw, lh];
    mesh(cornerBlock(o.x0, o.x1, o.z0, H, o.r, -o.d / 2, o.d / 2), body, 0, 0, 0, parent);
    const arc = (Math.PI / 2) * o.r;
    // Split the panel half and half between the two faces, or (fillTop) run it to the back edge of the face towards
    // the glass and let the rest go down the side.
    const topMax = o.x1 - o.r - o.x0 - 2;
    const side = o.fillTop ? Math.min(L - arc - topMax, H - o.r - o.z0 - 3) : Math.min((L - arc) / 2, H - o.r - o.z0 - 3);
    const top = Math.min(L - arc - side, topMax);
    const p: WrapPath = { x0: o.x1 - o.r - top, xc: o.x1 - o.r, zc: H - o.r, r: o.r, zEnd: H - o.r - side };
    const black2 = reg.mat(new THREE.MeshStandardMaterial({ color: '#05060a', metalness: 0.4, roughness: 0.08, side: THREE.DoubleSide }));
    // Dark glass a little wider than the picture, the picture, and the frame or light along its long edges.
    mesh(wrapGeo(p, -wd / 2 - 1.5, wd / 2 + 1.5, 0.25), black2, 0, 0, 0, parent);
    mesh(wrapGeo(p, -wd / 2, wd / 2, 0.5), screenM, 0, 0, 0, parent);
    if (o.edge === 'glow') {
      const m = lit();
      mesh(wrapGeo(p, wd / 2 + 1.5, wd / 2 + 3, 0.45), m, 0, 0, 0, parent);
      mesh(wrapGeo(p, -wd / 2 - 3, -wd / 2 - 1.5, 0.45), m, 0, 0, 0, parent);
    } else {
      const fm = reg.mat(new THREE.MeshStandardMaterial({ color: '#111318', metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide }));
      mesh(wrapGeo(p, wd / 2 + 1.5, wd / 2 + 4, 0.6), fm, 0, 0, 0, parent);
      mesh(wrapGeo(p, -wd / 2 - 4, -wd / 2 - 1.5, 0.6), fm, 0, 0, 0, parent);
      if (o.edge === 'all') {
        // Ends of the frame: across the face at the start, and across the side at the bottom.
        box(p.x0 - 3, p.x0, -wd / 2 - 4, wd / 2 + 4, H - 0.2, H + 0.6, fm, parent);
        box(p.xc + o.r - 0.2, p.xc + o.r + 0.6, -wd / 2 - 4, wd / 2 + 4, p.zEnd - 3, p.zEnd, fm, parent);
      }
    }
    return p;
  };
  /** The cold plate and pump under a head that is wider than it. */
  const base = (z1: number, x = 0, s = 60) => rbox(s, s, 0, z1, 6, dark, x, 0);

  switch (look) {
    // ----- Lian Li -----
    case 'galahad-lcd': {
      // Near-cube with soft edges; brushed silver face on white, black on black; screen inset in a 5 mm flat frame;
      // ARGB strips down the left and right front corners.
      rbox(W, D, 0, H - 1.6, 8, body, 0, 0, 2);
      rbox(W - 1.5, D - 1.5, H - 2, H, 7.5, white ? metal('#c8ccd3', 0.35) : std({ color: '#22252c', metalness: 0.6, roughness: 0.35 }));
      flatScreen(H, 0, 0, 1.2);
      const m = lit();
      for (const sg of [-1, 1]) box(sg * (W / 2 - 3.6) - 1.6, sg * (W / 2 - 3.6) + 1.6, -D / 2 + 7, D / 2 - 7, H - 7, H + 0.25, m);
      break;
    }
    case 'hs2-lcd-c': {
      // Round cap: screen, thin black mask, a rainbow ring about 3 mm wide, then the polished turning dial.
      const R = W / 2;
      const r = lw / 2;
      cyl(R - 1.5, 0, H - 5, body);
      cyl(R, H - 5, H, white ? metal('#d5d9df', 0.18) : metal('#4a4f58', 0.22));
      disc(r + 6.8, H + 0.1, black);
      mesh(ringGeo(r + 3.4, r + 6.4), lit(), 0, 0, H + 0.2);
      disc(r, H + 0.35, screenM);
      tube.face = [R - 1.5, R - 1.5];
      tube.sides = ['top'];
      break;
    }
    // ----- NZXT -----
    case 'kraken':
    case 'kraken-elite': {
      // A smooth cylinder. Kraken: a wide flat matt rim round dark glass, the picture in its middle, no lights. Elite: a
      // frosted lit ring at the edge of the glass.
      const R = W / 2;
      const elite = look === 'kraken-elite';
      const matt = std({ color: white ? '#eceef1' : '#232427', metalness: white ? 0.05 : 0.15, roughness: 0.6 });
      const z0 = elite ? H - 45 : 3;
      if (elite) rbox(62, 62, 3, z0 + 1, 8, matt);
      cyl(R, z0, H - 0.6, matt);
      const rim = elite ? R - 1.75 : 28;
      mesh(turned([[R, H - 0.6], [R - 0.6, H], [rim, H]]), matt);
      if (elite) mesh(ringGeo(41, rim), lit(), 0, 0, H - 0.1);
      disc(elite ? 41 : 28, H - 0.05, glass);
      disc(lw / 2, H + 0.15, screenM);
      const plate: THREE.BufferGeometry[] = [extrude(rrect(56, 56, 6), 0, 3)];
      legs({ put: (_, ...g) => plate.push(...g) }, Math.min(R, 34));
      mesh(merge(plate), black);
      tube = { at: new THREE.Vector3(0, 0, 18), face: elite ? [31, 31] : [R, R] };
      break;
    }
    // ----- Corsair -----
    case 'titan-lcd':
    case 'nautilus-lcd': {
      // The round screen in the middle of Corsair's rounded square cap: frosted and lit on the TITAN, plain on the NAUTILUS.
      const head = corsairScreenHead(look === 'titan-lcd', inp.pump, white, reg);
      group.add(head.group);
      hueMaps.push(...head.hueMaps);
      disc(lw / 2, H + 0.02, screenM);
      tube = head.tube;
      break;
    }
    case 'titan-ii-lcd': {
      const head = titanPanelHead(inp.pump, white, reg);
      group.add(head.group);
      hueMaps.push(...head.hueMaps);
      face(lw, lh, H - 2.5, screenM);
      tube = head.tube;
      break;
    }
    // ----- Cooler Master and ASUS -----
    case 'atmos-lcd':
    case 'strix-lcd': {
      const head = (look === 'atmos-lcd' ? atmosScreenHead : strixScreenHead)(inp.pump, white, reg);
      group.add(head.group);
      hueMaps.push(...head.hueMaps);
      disc(lw / 2, H, screenM);
      tube = head.tube;
      break;
    }
    case 'ryujin-iii':
    case 'ryujin-iii-x': {
      const x = look === 'ryujin-iii-x';
      const head = ryujinHead(x, inp.pump, white, reg);
      group.add(head.group);
      face(lw, lh, H - (x ? 1.5 : 0.4), screenM, ...RYUJIN_SCREEN);
      tube = head.tube;
      break;
    }
    case 'msi-p22':
    case 'msi-p13': {
      const head = msiScreenHead(look === 'msi-p13', inp.pump, white, reg);
      group.add(head.group);
      disc(lw / 2, H - (look === 'msi-p13' ? 0 : 0.35), screenM);
      tube = head.tube;
      break;
    }
    case 'id-space': {
      const head = spaceScreenHead(inp.pump, white, reg);
      group.add(head.group);
      hueMaps.push(...head.hueMaps);
      disc(lw / 2, H - 0.5, screenM);
      tube = head.tube;
      break;
    }
    case 'mystique':
    case 'deepcool-lm': {
      const head = (look === 'mystique' ? mystiqueHead : lmHead)(inp.pump, white, reg);
      group.add(head.group);
      hueMaps.push(...head.hueMaps);
      // The LM's screen sits at the bottom of a sloping bezel.
      face(lw, lh, look === 'mystique' ? H + 0.05 : H - 8.4, screenM);
      tube = head.tube;
      break;
    }
    case 'hs2-lcd-s': {
      // A low skirted block under a square slab screen with a thin rainbow-lit frame all round.
      rbox(W, D, 0, 9, 9, body, 0, 0, 1.5);
      rbox(W - 14, D - 14, 9, H - 11, 6, body);
      tube.face = [(W - 14) / 2, (D - 14) / 2];
      tube.sides = ['top'];
      const s = lw + 6;
      rbox(s, s, H - 10, H, 3, white ? body : black, 0, 0, 1);
      frame(s - 1, s - 1, 2.4, H - 9.5, H - 0.6, lit());
      flatScreen(H, 0, 0, 1.5);
      break;
    }
    case 'hs-lcd': {
      // The first HydroShift LCD: a plain square block (72 mm) with a brushed frame that slopes in to the screen, held
      // by a bracket with a chunky cut-cornered foot at each corner, joined by thin rails. The tubes leave the block
      // over the top rail.
      const s = 72;
      rbox(s, s, 0, H - 3.6, 3, body);
      const brushed = reg.mat(new THREE.MeshStandardMaterial({ color: white ? '#c9cdd3' : '#2b2e34', metalness: 0.85, roughness: 0.38, flatShading: true }));
      const [a, b] = [s / 2 - 0.4, lw / 2 + 1];
      const slope = new THREE.CylinderGeometry(b * Math.SQRT2, a * Math.SQRT2, 3.6, 4, 1, true);
      slope.rotateY(Math.PI / 4).rotateX(Math.PI / 2);
      mesh(slope, brushed, 0, 0, H - 1.8);
      flatScreen(H - 0.6, 0, 0, 0.9);
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          const [x, y] = [sx * (W / 2 - 8), sy * (D / 2 - 8)];
          mesh(extrude(chamfered(16, 16, 3.6), 2, 31, 1), body, x, y);
          mesh(extrude(chamfered(11, 11, 2.4), 31, 31.8, 0), white ? body : black, x, y);
        }
      for (const sg of [-1, 1]) {
        box(-W / 2 + 14, W / 2 - 14, sg * (D / 2 - 8) - 2.5, sg * (D / 2 - 8) + 2.5, 14, 25, body);
        box(sg * (W / 2 - 8) - 2.5, sg * (W / 2 - 8) + 2.5, -D / 2 + 14, D / 2 - 14, 14, 25, body);
      }
      tube = { at: new THREE.Vector3(0, 0, 40), face: [s / 2, s / 2], sides: ['top'] };
      break;
    }
    case 'hs2-oled': {
      // Curved OLED wrapping round to the front-facing side, a lit line round the panel, on a separate low base.
      const x1 = Math.min(W / 2, RAM_CLEAR_X);
      base(30);
      // The OLED runs to the back edge of the face towards the glass (Lian Li's photos), the rest down the side.
      wrapHead({ x0: x1 - W, x1, z0: 30, d: D, r: 15, edge: 'glow', fillTop: true });
      tube = { at: new THREE.Vector3(0, 0, 18), face: [30, 30], sides: ['top'] };
      break;
    }

    // ----- be quiet! -----
    case 'light-loop-lcd': {
      // Light Loop IO LCD: a dark ribbed cover over a lit body. The ribs run in from the sides to a bright ring round
      // the screen, so the light shows in the slots between them, on the face and down the sides.
      const [w, d] = [W, 62];
      const [hw, hd] = [w / 2, d / 2];
      const rim = 9;
      /** The cover's edge, `inset` mm in, seen from the middle at this angle. */
      const edge = (a: number, inset: number): [number, number] => {
        const [c, sn] = [Math.cos(a), Math.sin(a)];
        const [x, y, r] = [hw - inset, hd - inset, rim - inset];
        const t = Math.min(x / Math.max(Math.abs(c), 1e-6), y / Math.max(Math.abs(sn), 1e-6));
        const [ex, ey] = [Math.abs(c) * t - (x - r), Math.abs(sn) * t - (y - r)];
        if (ex <= 0 || ey <= 0) return [c * t, sn * t];
        const [qx, qy] = [x - r, y - r];
        const b = Math.abs(c) * qx + Math.abs(sn) * qy;
        const far = b + Math.sqrt(Math.max(0, b * b - (qx * qx + qy * qy - r * r)));
        return [c * far, sn * far];
      };
      rbox(w - 8, d - 8, 0, 10, 8, body, 0, 0, 0.8);
      rbox(w - 0.4, d - 0.4, 9, 17, rim, body, 0, 0, 0.8);
      rbox(w - 3.6, d - 3.6, 17, H - 2.2, rim - 1.8, dark, 0, 0, 0.6);
      const glow = lit();
      const seg = 96;
      const strip = (at: (a: number) => [number[], number[]]) => {
        const g = ringGeo(1, 2, seg);
        const pos = g.getAttribute('position');
        for (let i = 0; i <= seg; i++) at((i / seg) * Math.PI * 2).forEach((v, j) => pos.setXYZ(i * 2 + j, v[0]!, v[1]!, v[2]!));
        g.computeVertexNormals();
        return g;
      };
      const R = 22.6;
      mesh(strip((a) => [[Math.cos(a) * R, Math.sin(a) * R, H - 1.6], [...edge(a, 1.6), H - 1.6]]), glow);
      mesh(strip((a) => [[...edge(a, 1.6), H - 1.6], [...edge(a, 1.6), 18]]), glow);
      // Rib starts evenly spaced round the edge, each leaning a little on its way to the ring.
      const ribs = 48;
      const pts = Array.from({ length: 720 }, (_, i) => edge((i / 720) * Math.PI * 2, 0));
      const bars: THREE.BufferGeometry[] = [];
      const run = [0];
      pts.forEach((q, i) => run.push(run[i]! + Math.hypot(pts[(i + 1) % 720]![0] - q[0], pts[(i + 1) % 720]![1] - q[1])));
      for (let i = 0; i < ribs; i++) {
        const want = ((i + 0.5) / ribs) * run[720]!;
        const a = (run.findIndex((v) => v >= want) / 720) * Math.PI * 2;
        const [x, y] = edge(a, 0.8);
        const a1 = a + 0.1;
        const [ix, iy] = [Math.cos(a1) * (R + 0.6), Math.sin(a1) * (R + 0.6)];
        const [dx, dy] = [x - ix, y - iy];
        const len = Math.hypot(dx, dy);
        const [nx, ny] = [-dy / len, dx / len];
        const bar = new THREE.Shape([[ix + nx * 0.7, iy + ny * 0.7], [ix - nx * 0.7, iy - ny * 0.7], [x - nx * 1.25, y - ny * 1.25], [x + nx * 1.25, y + ny * 1.25]].map(([u, v]) => new THREE.Vector2(u, v)));
        bars.push(extrude(bar, H - 2.2, H, 0.3));
        const wall = new THREE.Shape([[x - dx / len * 1.9 + nx * 1.25, y - dy / len * 1.9 + ny * 1.25], [x - dx / len * 1.9 - nx * 1.25, y - dy / len * 1.9 - ny * 1.25], [x - nx * 1.25, y - ny * 1.25], [x + nx * 1.25, y + ny * 1.25]].map(([u, v]) => new THREE.Vector2(u, v)));
        bars.push(extrude(wall, 16, H - 0.4, 0));
      }
      mesh(mergeGeometries(bars)!, body);
      bars.forEach((g) => g.dispose());
      mesh(ringGeo(R - 2.6, R + 0.4), glow, 0, 0, H - 0.4);
      cyl(R - 2.4, H - 4, H - 0.6, black);
      disc(R - 2.8, H - 0.3, screenM);
      // A tab with a cross-head screw at the top and the bottom.
      for (const sg of [-1, 1]) {
        rbox(12, 8, 10, 14, 2, body, 0, sg * (hd + 3), 0.4);
        cyl(3.4, 14, 16.4, dark, 0, sg * (hd + 3.4));
      }
      tube = { at: new THREE.Vector3(0, 0, 24), face: [hw - 0.4, hd - 0.4] };
      break;
    }

    // ----- Thermalright -----
    case 'warframe':
    case 'warframe-pro': {
      // Armoured block with chamfered corners and grip panels on the sides. The Warframe's screen sits in a gold
      // rounded frame with a gold tab above (black on the white version, with dark slate grips); the Pro's is bigger
      // and squarer, in a cyan (white) or dark inner frame.
      const pro = look === 'warframe-pro';
      // The body is drawn 1 mm inside the maker's outline so the raised grip panels on its sides stay within it.
      mesh(extrude(chamfered(W - 2, D, 9), 0, H - 2, 1.2), body);
      tube.face = [W / 2 - 1, D / 2];
      mesh(extrude(chamfered(W - 3, D - 3, 8), H - 2.5, H, 0.5), white ? body : black);
      const grip = inp.accent ? std({ color: inp.accent, metalness: 0.3, roughness: 0.4 }) : pro && white ? std({ color: '#86dde8', metalness: 0.2, roughness: 0.4 }) : white ? std({ color: pro ? '#c3c8cf' : '#4a525d', roughness: 0.5 }) : black;
      for (const sg of [-1, 1]) box(Math.min(sg * (W / 2 - 1.8), sg * (W / 2 - 0.2)), Math.max(sg * (W / 2 - 1.8), sg * (W / 2 - 0.2)), -D / 2 + 13, D / 2 - 13, 10, H - 12, grip);
      const sy = pro ? 3 : 5;
      if (pro) {
        rbox(lw + 5, lh + 5, H, H + 0.5, 3, white ? std({ color: '#9fe6ef', roughness: 0.35 }) : std({ color: '#2a2e36', metalness: 0.6, roughness: 0.3 }), 0, sy);
      } else {
        const trim = white ? black : gold;
        rbox(lw + 8, lh + 8, H, H + 0.6, 4, trim, 0, sy);
        box(-7, 7, sy + lh / 2 + 4, sy + lh / 2 + 8.5, H - 0.5, H + 0.8, trim);
      }
      flatScreen(H + 0.5, 0, sy, 0.6);
      // The band under the screen: black with light letters, white with dark letters on the plain white version.
      const band = white && !pro && !inp.accent;
      box(-W / 2 + 10, W / 2 - 10, -D / 2 + 3, -D / 2 + 11, H - 0.5, H + 1, band ? body : black);
      face(W - 26, (W - 26) / 9, H + 1.1, label('THERMALRIGHT', band ? '#3a3f48' : '#d9dde3'), 0, -D / 2 + 7);
      break;
    }
    case 'grand-vision': {
      // Tall square block; black glass (white on the white version) over the whole front with the screen behind it
      // and THERMALRIGHT at the bottom; a thin rainbow strip round the edge between the glass and the body.
      rbox(W, D, 0, H - 5, 5, body, 0, 0, 1.5);
      frame(W - 1.2, D - 1.2, 0.8, H - 5, H - 3, lit());
      rbox(W, D, H - 3, H, 5, white ? std({ color: '#eef0f3', metalness: 0.1, roughness: 0.08 }) : glass, 0, 0, 0.6);
      flatScreen(H, 0, 1.6, 0.5);
      thermalright(-D / 2 + 2.8, H, 0, 24);
      break;
    }
    case 'hyper-vision': {
      // The screen is a slab on top of an open U-shaped frame with perforated sides, a lit strip between the two.
      const dots = reg.tex(dotTexture(white));
      dots.repeat.set(8, 6);
      const grille = std({ map: dots, color: white ? '#ffffff' : '#9aa0aa', metalness: 0.4, roughness: 0.5 });
      for (const sg of [-1, 1]) box(sg * (W / 2) - (sg > 0 ? 3 : 0), sg * (W / 2) + (sg < 0 ? 3 : 0), -D / 2, D / 2, 0, H - 12, grille);
      box(-W / 2 + 3, W / 2 - 3, -D / 2, -D / 2 + 3, 0, H - 12, body);
      cyl(26, 0, H - 13, dark);
      // The tubes leave low down on the side below the lettering.
      tube = { at: new THREE.Vector3(0, 0, 18), face: [W / 2, D / 2], sides: ['bottom'] };
      frame(W - 2, D - 2, 1, H - 12, H - 10, lit());
      rbox(W, D, H - 10, H, 3, white ? body : black, 0, 0, 1);
      flatScreen(H, 0, 0, 1.5);
      break;
    }
    case 'trofeo': {
      // A wide flat screen panel with a thin bezel and a chin carrying THERMALRIGHT, on a small pump under its middle.
      rbox(60, 60, 0, H - 12, 7, body, 0, 0, 1.5);
      rbox(W, D, H - 12, H, 4, white ? body : black, 0, 0, 1.2);
      const sy = D / 2 - 3.5 - lh / 2;
      flatScreen(H, 0, sy, 1.5);
      thermalright(-D / 2 + (D - lh - 7) / 2, H, 0, 40);
      tube = { at: new THREE.Vector3(0, 0, 28), face: [30, 30], sides: ['bottom'] };
      break;
    }
    case 'wonder-vision': {
      // Curved screen wrapping from the front round one side, rounded corners and a black frame.
      const x1 = Math.min(W / 2, RAM_CLEAR_X);
      base(26);
      // The screen covers the whole face towards the glass (Thermalright's photos and drawing) and curves a little way round.
      // The block stops 1.5 mm short at the back so the frame's end across the face stays inside the head size.
      wrapHead({ x0: x1 - W + 1.5, x1, z0: 26, d: D, r: 16, edge: 'all', fillTop: true });
      tube = { at: new THREE.Vector3(0, 0, 16), face: [30, 30], sides: ['bottom'] };
      break;
    }
    case 'core-matrix': {
      // Small black block with the screen in the top half and a gold plate at one corner (silver on the white version).
      rbox(W, D, 0, H, 5, body, 0, 0, 1.5);
      const sy = D / 2 - 6 - lh / 2;
      flatScreen(H, 0, sy, 2);
      rbox(16, 16, H, H + 0.8, 2, white ? metal('#c9ccd2', 0.3) : gold, -W / 2 + 11, -D / 2 + 11, 0.3);
      thermalright(-D / 2 + 20, H, 6, 30);
      break;
    }

    // ----- Thermaltake (pump sizes are estimates: Thermaltake doesn't publish them) -----
    case 'magfloe': {
      // Square box; the screen covers the face to the edge on three sides, with a deeper black strip down the side
      // towards the front of the case, beside the tube fittings (Thermaltake's photos); a thin copper line along
      // the top and bottom edges.
      rbox(W, D, 0, H - 3, 4, body, 0, 0, 1);
      rbox(W, D, H - 3, H, 4, glass, 0, 0, 0.5);
      face(lw, lh, H + 0.3, screenM, -W / 2 + 1.2 + lw / 2, 0);
      const cu = metal('#c98a5e', 0.3);
      for (const sg of [-1, 1]) box(-W / 2 + 4, W / 2 - 4, sg * (D / 2) - 0.5, sg * (D / 2) + 0.5, H - 4, H - 3, cu);
      break;
    }
    case 'th-v3': {
      // Square block with the screen behind a thin black bezel and a rainbow strip along the top front edge.
      rbox(W, D, 0, H - 2.5, 4, body, 0, 0, 1);
      rbox(W - 1, D - 1, H - 2.5, H, 3.5, glass, 0, 0, 0.5);
      face(lw, lh, H + 0.3, screenM);
      box(-W / 2 + 4, W / 2 - 4, D / 2 - 3, D / 2 + 0.3, H - 7, H + 0.2, lit());
      break;
    }
    case 'lb-ultra': {
      // A low pump with a fluted body under a thin square screen slab bigger than the block.
      rbox(W - 14, D - 14, 0, H - 8, 6, body, 0, 0, 1.2);
      tube.face = [(W - 14) / 2, (D - 14) / 2];
      for (let i = 0; i < 9; i++) {
        const y = -D / 2 + 10 + i * ((D - 20) / 8);
        for (const sg of [-1, 1]) box(sg * (W / 2 - 7) - 1, sg * (W / 2 - 7) + 1, y - 0.8, y + 0.8, 4, H - 10, dark);
      }
      rbox(W, D, H - 8, H, 3, white ? body : black, 0, 0, 1);
      flatScreen(H, 0, 0, 1.5);
      break;
    }
    case 'magcurve': {
      // A box on a dark plinth; the 6.67" AMOLED lies landscape on the face towards the glass and curves round the
      // block's front side (towards the memory), framed in black all round, as in Thermaltake's photos.
      const x1 = Math.min(W / 2, RAM_CLEAR_X);
      base(26);
      // The block stops 1.5 mm short at the back so the frame's end across the face stays inside the head size.
      wrapHead({ x0: x1 - W + 1.5, x1, z0: 26, d: D, r: 18, edge: 'all' });
      // Two elbows on the block's upper side, low down behind the screen (Thermaltake's picture of the cold plate side).
      tube = { at: new THREE.Vector3(0, 0, 16), face: [30, 30], sides: ['top'] };
      break;
    }

    // ----- TRYX -----
    case 'panorama': {
      // A near-cube block sitting straight on the cold plate (TRYX's photos): the 6.67" AMOLED covers the whole face
      // towards the glass, to its back edge, and wraps round a smooth corner down the side facing the front of the
      // case, framed only on its long edges. Below the screen on that side a narrow strip carries the spaced TRYX
      // name, with the ARGB line along its foot by the mounting ears; the faces above and below the screen are ribbed.
      // 118 mm off the CPU (TRYX's "CPU clearance") and 92 mm square.
      const x1 = Math.min(W / 2, RAM_CLEAR_X);
      const x0 = x1 - W;
      const z0 = 8;
      base(z0, (x0 + x1) / 2);
      const p = wrapHead({ x0, x1, z0, d: D, r: 14, edge: 'tb', fillTop: true });
      // The TRYX strip below the screen's end, and the light line at its foot.
      const strip = p.zEnd - 1.5 - z0;
      const tx = mesh(new THREE.PlaneGeometry(Math.min(40, D - 30), Math.min(5, strip * 0.5)), label('TRYX', white ? '#59606b' : '#c9ced6', true), x1 + 0.3, 0, z0 + strip * 0.55);
      tx.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      box(x1 - 0.2, x1 + 0.4, -D / 2 + 6, D / 2 - 6, z0 + 0.6, z0 + 2, lit());
      // Ribs along the faces above and below the screen.
      const rib = std(white ? { color: '#d3d6dc', metalness: 0.15, roughness: 0.5 } : { color: '#2a2e37', metalness: 0.5, roughness: 0.4 });
      for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) {
        const z = z0 + 14 + i * ((H - z0 - 30) / 4);
        box(x0 + 8, x1 - 16, sg * (D / 2) - (sg > 0 ? 0 : 0.4), sg * (D / 2) + (sg > 0 ? 0.4 : 0), z - 0.6, z + 0.6, rib);
      }
      tube = { at: new THREE.Vector3((x0 + x1) / 2, 0, 20), face: [(x1 - x0) / 2, D / 2], sides: ['bottom'] };
      break;
    }
    case 'panorama-se': {
      // A faceted pump box, 62 mm tall, and a detachable screen module: a panel folded round a rounded corner into an
      // open L. One leg stands on a hinge at the side of the box facing the front of the case and the other reaches
      // back over the box, 125 mm off the CPU (TRYX's "CPU cooler clearance"), so from the glass the screen hides it.
      const x1 = Math.min(W / 2, RAM_CLEAR_X);
      const bw = 66;
      const bh = 62;
      base(20, 0, 56);
      mesh(extrude(chamfered(bw, bw, 9), 14, bh, 1.2), body, -4, 0, 0);
      rbox(40, 36, bh - 0.6, bh + 0.8, 3, dark, -4, 0, 0.4);
      face(30, 4.3, bh + 0.95, label('TRYX', white ? '#3c424c' : '#dfe3e8', true), -4, 8);
      face(28, 3.5, bh + 0.95, label('PANORAMA SE', white ? '#6a717c' : '#9aa1ab'), -4, 1);
      const r = 12;
      const [L, wd] = [lw, lh];
      const top = W - r - 4;
      const side = L - (Math.PI / 2) * r - top;
      const p: WrapPath = { x0: x1 - r - top, xc: x1 - r, zc: H - r - 0.6, r, zEnd: H - r - side };
      const foot = p.zEnd - 14;
      const hd = wd / 2 + 4;
      // The shell the panel is set in: the L in outline, 5 mm thick, as deep as the panel and its rims.
      const shell = new THREE.Shape();
      shell.moveTo(x1 - W, p.zc + r);
      shell.lineTo(p.xc, p.zc + r);
      shell.absarc(p.xc, p.zc, r, Math.PI / 2, 0, true);
      shell.lineTo(x1, foot);
      shell.lineTo(x1 - 5, foot);
      shell.lineTo(x1 - 5, p.zc);
      shell.absarc(p.xc, p.zc, r - 5, 0, Math.PI / 2, false);
      shell.lineTo(x1 - W, p.zc + r - 5);
      shell.closePath();
      const sg = new THREE.ExtrudeGeometry(shell, { depth: hd * 2, bevelEnabled: false, curveSegments: 16 });
      sg.rotateX(Math.PI / 2);
      sg.translate(0, hd, 0);
      mesh(sg, body);
      mesh(wrapGeo(p, -wd / 2 - 1.5, wd / 2 + 1.5, 0.15), glass);
      mesh(wrapGeo(p, -wd / 2, wd / 2, 0.35), screenM);
      // TRYX on the strip under the panel's end, and the hinge that carries the module.
      const tx = mesh(new THREE.PlaneGeometry(40, 5), label('TRYX', white ? '#59606b' : '#c9ced6', true), x1 + 0.2, 0, foot + 7);
      tx.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      for (const y of [-hd + 14, hd - 14]) box(28, x1 - 4, y - 5, y + 5, foot + 1, foot + 11, body);
      // The fittings are on the pump's lower side, under the box.
      tube = { at: new THREE.Vector3(0, 0, 20), face: [bw / 2, bw / 2], sides: ['bottom'] };
      break;
    }
    case 'stage': {
      // An open box you look into (TRYX's photos from every side, and Tom's Hardware's of one in a build): one square
      // screen faces the glass, 41 mm off the CPU, and the other stands at right angles to it along the side by the
      // rear of the case, its face towards the front. Between them lies a mirror floor. The pump is behind.
      const xa = -37.5;
      const xb = 44;
      const yb = -31;
      const yt = 59;
      const zb = 41;
      const wall = 4.5;
      const floor = yb + 9;
      rbox(66, 66, 6, zb - 5, 5, body, 0, 4);
      base(12, 0, 60);
      const rib = std(white ? { color: '#d3d6dc', metalness: 0.15, roughness: 0.55 } : { color: '#2a2e37', metalness: 0.5, roughness: 0.45 });
      for (let z = 10; z < zb - 7; z += 3) box(33, 33.4, -25, 33, z, z + 1.4, rib);
      // The hinge housing at the rear side of the block.
      box(xa - 9, xa + 4, 14, 34, 14, 32, body);
      box(xa, xb, yb, yt, zb - 5, zb, body);
      box(xa, xa + wall, yb, yt, zb, H, body);
      box(xa, xb, yb, floor - 0.4, zb, H, body);
      box(xa + wall, xb - 2, floor - 0.4, floor, zb, H - 2, std({ color: white ? '#e4e8ee' : '#cfd5de', metalness: 1, roughness: 0.04 }));
      const tx = mesh(new THREE.PlaneGeometry(34, 4), label('TRYX', white ? '#59606b' : '#c9ced6', true), xb + 0.15, yt - 24, zb - 2.5);
      tx.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      // The picture runs across both screens: the left half on the side wall, the right half on the one behind.
      const half = (right: boolean) => {
        const g = new THREE.PlaneGeometry(lw, lw);
        const uv = g.getAttribute('uv') as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (right ? 0.5 : 0));
        return g;
      };
      const ys = floor + 1 + lw / 2;
      const xi = xa + wall;
      face(xb - xi - 1, yt - floor - 2, zb + 0.15, glass, (xi + xb) / 2, (yt + floor) / 2);
      mesh(half(true), screenM, xi + 1.5 + lw / 2, ys, zb + 0.3);
      const sideGlass = mesh(new THREE.PlaneGeometry(H - zb - 1, yt - floor - 2), glass, xi + 0.15, (yt + floor) / 2, (H + zb) / 2);
      const sideScreen = mesh(half(false), screenM, xi + 0.3, ys, zb + 1.5 + lw / 2);
      sideGlass.rotation.y = sideScreen.rotation.y = Math.PI / 2;
      tube = { at: new THREE.Vector3(0, 0, 18), face: [33, 37, 33, 29], sides: ['bottom'] };
      break;
    }
    case 'holo': {
      // From TRYX's straight-on photo, its size (125 mm off the CPU, 94 tall, 92 wide; a review measured the same way
      // round, 35 mm of it the pump and 90 the display) and photos of the display from both sides. An open display box
      // on a square pump. A closed bar along the top (brushed panel, spaced TRYX name) holds the 3.5" screen, facing
      // down; a glass sheet slopes back at 45 degrees from the lip at the bottom front to the back of the bar and
      // mirrors it, so the picture floats behind the glass. The side plates are cut along that slope. The box sits
      // 11 mm nearer the rear of the case than the pump, whose tube fittings come out underneath it.
      const x0 = -57.5 + 2;
      const x1 = x0 + W - 4;
      const t = 4;
      const z0 = 35;
      const yTop = D / 2;
      const yBar = yTop - 18;
      const yBot = yTop - 82;
      const zLip = H - 4;
      // Where the slope meets the bar: 45 degrees back from the lip.
      const zs = zLip - (yBar - yBot - 6);
      rbox(66, 66, 8, z0, 4, body, 0, 0);
      base(12, 0, 60);
      const rib = std(white ? { color: '#23262d', metalness: 0.4, roughness: 0.5 } : { color: '#2a2e37', metalness: 0.5, roughness: 0.45 });
      for (let z = 11; z < z0 - 2; z += 3.2) box(33, 33.5, -30, 30, z, z + 1.6, rib);
      const plate = roundedPoly(
        [
          [z0, yTop],
          [H, yTop],
          [H, yBar],
          [zs, yBar],
          [zLip, yBot + 6],
          [zLip, yBot],
          [z0, yBot],
        ],
        [3, 3, 2, 4, 3, 3, 3],
      );
      for (const x of [x0 + t, x1]) {
        const g = new THREE.ExtrudeGeometry(plate, { depth: t - 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 2, curveSegments: 10 });
        g.translate(0, 0, 0.5);
        g.rotateY(-Math.PI / 2);
        mesh(g, body, x, 0, 0);
      }
      const screw = metal(white ? '#8d929b' : '#3a3e46', 0.3);
      for (const x of [x0 - 0.7, x1 + 0.7])
        for (const [z, y] of [
          [z0 + 6, yTop - 8],
          [z0 + 6, yBot + 7],
          [zLip - 8, yBot + 6],
          [H - 9, yTop - 9],
        ] as const) {
          const g = new THREE.CylinderGeometry(2.4, 2.4, 2, 16);
          g.rotateZ(Math.PI / 2);
          mesh(g, screw, x, y, z);
        }
      // The bar: brushed panel set in a thin dark line, TRYX at the right.
      const ix0 = x0 + t;
      const ix1 = x1 - t;
      const xm = (ix0 + ix1) / 2;
      box(ix0, ix1, yBar, yTop - 0.3, z0, H - 0.3, body);
      face(ix1 - ix0 - 1, yTop - yBar - 4, H - 0.15, black, xm, (yTop + yBar) / 2);
      const br = reg.tex(brushedTexture(white));
      br.repeat.set(3, 1);
      face(ix1 - ix0 - 2.4, yTop - yBar - 5.4, H, std({ map: br, metalness: 0.75, roughness: 0.4 }), xm, (yTop + yBar) / 2);
      face(44, 5.5, H + 0.15, label('TRYX', white ? '#f4f5f7' : '#c8ccd3', true), ix1 - 18, (yTop + yBar) / 2);
      // Dark ribbed back, the floor, and the lip along the bottom front.
      box(ix0, ix1, yBot + 3, yBar, z0, z0 + 2, black);
      const groove = std({ color: '#16181d', metalness: 0, roughness: 0.95 });
      for (let x = ix0 + 5; x < ix1 - 3; x += 5) box(x - 0.8, x + 0.8, yBot + 4, yBar - 1, z0 + 2, z0 + 2.8, groove);
      box(ix0, ix1, yBot, yBot + 2, z0, zLip - 1, black);
      box(ix0, ix1, yBot, yBot + 5, zLip - 4, zLip, body);
      // The glass, in a thin dark frame.
      const run = zLip - 4 - zs;
      const gw = ix1 - ix0 - 0.6;
      const gl = new THREE.Group();
      gl.position.set(xm, yBar - run / 2, zs + run / 2);
      gl.rotation.x = -Math.PI / 4;
      group.add(gl);
      const gs = Math.SQRT2 * run;
      mesh(
        new THREE.PlaneGeometry(gw, gs),
        reg.mat(new THREE.MeshStandardMaterial({ color: '#b8c8d6', metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })),
        0,
        0,
        0,
        gl,
      ).castShadow = false;
      const gf = std({ color: '#121418', metalness: 0.4, roughness: 0.35 });
      box(-gw / 2, gw / 2, gs / 2 - 1.5, gs / 2, -0.6, 0.6, gf, gl);
      box(-gw / 2, gw / 2, -gs / 2, -gs / 2 + 1.5, -0.6, 0.6, gf, gl);
      box(-gw / 2, -gw / 2 + 1.5, -gs / 2, gs / 2, -0.6, 0.6, gf, gl);
      box(gw / 2 - 1.5, gw / 2, -gs / 2, gs / 2, -0.6, 0.6, gf, gl);
      // The floating picture, as large as the 3.5" screen it mirrors (71 x 53 mm): light only (black shows nothing).
      const fl = inp.screen
        ? reg.mat(new THREE.MeshBasicMaterial({ map: inp.screen, toneMapped: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }))
        : glass;
      face(lw, lh, zs, fl, xm, (yBar + yBot + 3) / 2).castShadow = false;
      tube = { at: new THREE.Vector3(0, 0, 18), face: [33, 33], sides: ['bottom'] };
      break;
    }
  }
  return { group, hueMaps, tube };
}

/** A closed outline through the points with each corner rounded by its radius. */
function roundedPoly(pts: [number, number][], radii: number[]): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const a = pts[(i + n - 1) % n]!;
    const b = pts[(i + 1) % n]!;
    const r = radii[i] ?? 0;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const k = Math.min(r, la / 2, lb / 2);
    const s0: [number, number] = [p[0] + ((a[0] - p[0]) / la) * k, p[1] + ((a[1] - p[1]) / la) * k];
    const s1: [number, number] = [p[0] + ((b[0] - p[0]) / lb) * k, p[1] + ((b[1] - p[1]) / lb) * k];
    if (i === 0) s.moveTo(...s0);
    else s.lineTo(...s0);
    s.quadraticCurveTo(p[0], p[1], ...s1);
  }
  s.closePath();
  return s;
}

/** Fine horizontal brush lines, for the HOLO's top-bar panel. */
function brushedTexture(white: boolean): THREE.DataTexture {
  const N = 64;
  const d = new Uint8Array(N * N * 4);
  let r = 12345;
  const rows: number[] = [];
  for (let y = 0; y < N; y++) {
    r = (r * 1103515245 + 12345) >>> 0;
    rows.push(((r >>> 16) % 40) - 20);
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const v = Math.max(0, Math.min(255, (white ? 200 : 70) + rows[y]! + ((x * 7 + y * 13) % 9) - 4));
      d.set([v, v, v + 4, 255], (y * N + x) * 4);
    }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Fine dots on a plate, for perforated grilles. */
function dotTexture(white: boolean): THREE.DataTexture {
  const N = 16;
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const hole = Math.hypot(x - 7.5, y - 7.5) < 4.2;
      const v = hole ? (white ? 90 : 8) : white ? 230 : 60;
      d.set([v, v, v + 3, 255], (y * N + x) * 4);
    }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
