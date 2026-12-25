/**
 * The pump heads whose screen bends round a corner: TRYX Panorama, Panorama SE and SE V2, Lian Li HydroShift II OLED
 * Curved, Thermalright Wonder Vision and Thermaltake MAGCurve. Shapes are read off the makers' own photos, and off
 * Thermalright's scale drawing for the Wonder Vision (docs/AIO_LOOKS.md). Same frame as pumpStyles.ts.
 */
import * as THREE from 'three';
import type { PumpRegistry, StyledPump } from './pumpStyles';

/** What styledPump hands over: the head's size, the screen, and its ways of adding pieces. */
export interface HeadKit {
  W: number;
  D: number;
  H: number;
  /** The front edge (x): as far forward as memory allows. */
  x1: number;
  /** The picture's size, mm. */
  pic: [number, number];
  white: boolean;
  reg: PumpRegistry;
  body: THREE.Material;
  dark: THREE.Material;
  screen: THREE.Material;
  std: (p: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial;
  metal: (color: string, roughness?: number) => THREE.MeshStandardMaterial;
  lit: () => THREE.Material;
  label: (text: string, colour: string, spaced?: boolean) => THREE.Material;
  mesh: (g: THREE.BufferGeometry, m: THREE.Material, x?: number, y?: number, z?: number) => THREE.Mesh;
  box: (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => THREE.Mesh;
  rbox: (w: number, d: number, z0: number, z1: number, r: number, m: THREE.Material, x?: number, y?: number, bevel?: number) => THREE.Mesh;
}

export type CurvedLook = 'panorama' | 'panorama-se' | 'panorama-se-v2' | 'hs2-oled' | 'wonder-vision' | 'magcurve';

type P2 = [number, number];
const HALF_PI = Math.PI / 2;

// ---------- the bent path ----------

/** Where a panel runs, in the x-z plane: along the face towards the glass from x0, round the corner, and down the front. */
interface Wrap {
  x0: number;
  /** Corner centre and radius. */
  xc: number;
  zc: number;
  r: number;
  /** Where the part down the front ends. */
  zEnd: number;
}
const wrapOf = (x0: number, x1: number, z1: number, r: number, zEnd: number): Wrap => ({ x0, xc: x1 - r, zc: z1 - r, r, zEnd });
const lengthOf = (p: Wrap) => p.xc - p.x0 + HALF_PI * p.r + p.zc - p.zEnd;

/** The point s mm along the path, and the way out from it there. */
function along(p: Wrap, s: number): { x: number; z: number; nx: number; nz: number } {
  const flat = p.xc - p.x0;
  if (s <= flat) return { x: p.x0 + s, z: p.zc + p.r, nx: 0, nz: 1 };
  const bend = HALF_PI * p.r;
  if (s >= flat + bend) return { x: p.xc + p.r, z: p.zc - (s - flat - bend), nx: 1, nz: 0 };
  const a = HALF_PI - (s - flat) / p.r;
  return { x: p.xc + p.r * Math.cos(a), z: p.zc + p.r * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) };
}

/** A sheet bent along the path from s0 to s1 and y0 to y1, `off` mm out from it, with corners rounded rc; u runs along the path and v up y. */
function sheet(p: Wrap, s0: number, s1: number, y0: number, y1: number, off: number, rc = 0): THREE.BufferGeometry {
  const flat = p.xc - p.x0;
  const stops = new Set([s0, s1]);
  for (let i = 0; i <= 20; i++) stops.add(flat + (i / 20) * HALF_PI * p.r);
  if (rc) for (let i = 1; i <= 6; i++) for (const d of [rc * (1 - Math.cos((i / 6) * HALF_PI))]) stops.add(s0 + d).add(s1 - d);
  const at = [...stops].filter((s) => s >= s0 && s <= s1).sort((a, b) => a - b);
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  at.forEach((s, i) => {
    const q = along(p, s);
    const d = Math.min(s - s0, s1 - s);
    const cut = d < rc ? rc - Math.sqrt(Math.max(0, rc * rc - (rc - d) ** 2)) : 0;
    for (const y of [y0 + cut, y1 - cut]) {
      pos.push(q.x + q.nx * off, y, q.z + q.nz * off);
      nrm.push(q.nx, 0, q.nz);
      uv.push((s - s0) / (s1 - s0), (y - y0) / (y1 - y0));
    }
    if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** A flat line t mm wide on the side of the head (at y, facing sg), following the path `inset` mm in from it. */
function edgeLine(p: Wrap, inset: number, t: number, y: number, sg: number): THREE.BufferGeometry {
  const L = lengthOf(p);
  const flat = p.xc - p.x0;
  const at = [0, ...Array.from({ length: 13 }, (_, i) => flat + (i / 12) * HALF_PI * p.r), L];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  at.forEach((s, i) => {
    const q = along(p, s);
    for (const d of [inset, inset + t]) {
      pos.push(q.x - q.nx * d, y, q.z - q.nz * d);
      uv.push(s / L, d === inset ? 1 : 0);
    }
    const a = i * 2 - 2;
    if (i) idx.push(...(sg > 0 ? [a, a + 2, a + 1, a + 1, a + 2, a + 3] : [a, a + 1, a + 2, a + 1, a + 3, a + 2]));
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------- solids drawn from the side ----------

/** An outline in x and z. */
const outline = (pts: P2[]): THREE.Shape => new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));

/** The outline of a block under the path, down to `under` (points from the front's lower end back to the start). */
function under(p: Wrap, rest: P2[]): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(p.x0, p.zc + p.r);
  s.lineTo(p.xc, p.zc + p.r);
  s.absarc(p.xc, p.zc, p.r, HALF_PI, 0, true);
  s.lineTo(p.xc + p.r, p.zEnd);
  for (const [x, z] of rest) s.lineTo(x, z);
  s.closePath();
  return s;
}

/** The outline of a band t mm thick along the path. */
function band(p: Wrap, t: number): THREE.Shape {
  const s = under(p, [[p.xc + p.r - t, p.zEnd]]);
  // The inner line back again, round the inside of the corner.
  s.curves.pop();
  s.currentPoint.set(p.xc + p.r - t, p.zEnd);
  s.lineTo(p.xc + p.r - t, p.zc);
  s.absarc(p.xc, p.zc, p.r - t, 0, HALF_PI, false);
  s.lineTo(p.x0, p.zc + p.r - t);
  s.closePath();
  return s;
}

/** An x-z outline made solid from y0 to y1, with edges softened by `bevel` mm. */
function solid(s: THREE.Shape, y0: number, y1: number, bevel = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 16 });
  g.rotateX(HALF_PI);
  g.translate(0, y1 - bevel, 0);
  return g;
}

/** A strip with a sawtooth edge towards the board (z), n teeth from y0 to y1. */
function teeth(x0: number, x1: number, y0: number, y1: number, zTip: number, z1: number, n: number, deep: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const step = (y1 - y0) / n;
  s.moveTo(y0, z1);
  for (let i = 0; i < n; i++) {
    s.lineTo(y0 + i * step, zTip + deep);
    s.lineTo(y0 + (i + 0.35) * step, zTip);
    s.lineTo(y0 + (i + 0.65) * step, zTip);
    s.lineTo(y0 + (i + 1) * step, zTip + deep);
  }
  s.lineTo(y1, z1);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  g.translate(x0, 0, 0);
  return g;
}

/** A face at y (sg up or down) that swells in waves from zA to zB, ridges running along x and trimmed to the path's corner. */
function waves(p: Wrap, x0: number, y: number, sg: number, zA: number, zB: number, n: number, amp: number): THREE.BufferGeometry {
  const rows = n * 8;
  const pos: number[] = [];
  const idx: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) => idx.push(...(sg > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d]));
  for (let i = 0; i <= rows; i++) {
    const z = zA + ((zB - zA) * i) / rows;
    const out = y + sg * amp * Math.abs(Math.sin((i / rows) * n * Math.PI)) ** 0.8;
    const xr = z <= p.zc ? p.xc + p.r : p.xc + Math.sqrt(Math.max(0, p.r ** 2 - (z - p.zc) ** 2));
    // The swell, and its two ends closed down to the face.
    pos.push(x0, out, z, xr, out, z, x0, out, z, x0, y, z, xr, out, z, xr, y, z);
    if (!i) continue;
    const [a, b] = [(i - 1) * 6, i * 6];
    quad(a, b, a + 1, b + 1);
    quad(a + 2, a + 3, b + 2, b + 3);
    quad(a + 4, b + 4, a + 5, b + 5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Lines of small print on a clear strip, `px` high letters on a canvas cw x ch. */
function print(k: HeadKit, lines: [text: string, y: number, px: number][], cw: number, ch: number, colour: string, x = 0): THREE.Material {
  const cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const g = cv.getContext('2d');
  if (g) {
    g.clearRect(0, 0, cw, ch);
    g.fillStyle = '#ffffff';
    g.textAlign = x ? 'left' : 'center';
    g.textBaseline = 'middle';
    for (const [t, y, px] of lines) {
      g.font = `600 ${px}px system-ui, sans-serif`;
      g.fillText(t, x || cw / 2, y, cw * 0.98);
    }
  }
  const t = k.reg.tex(new THREE.CanvasTexture(cv));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return k.reg.mat(new THREE.MeshBasicMaterial({ map: t, color: colour, transparent: true, depthWrite: false, toneMapped: false }));
}

/** A flat label w x h centred at `c`, reading along `right`, facing `out`. */
function decal(k: HeadKit, w: number, h: number, m: THREE.Material, c: THREE.Vector3, right: THREE.Vector3, out: THREE.Vector3) {
  const o = k.mesh(new THREE.PlaneGeometry(w, h), m);
  const r = right.clone().normalize();
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, new THREE.Vector3().crossVectors(out, r), out));
  o.position.copy(c);
  o.castShadow = false;
  return o;
}

// ---------- shared pieces ----------

/**
 * The curved screen: one piece of black glass with rounded corners from s0 to s1 along the path, the picture centred
 * in it, and the shine of the glass over both. `label` mm of glass at the lower end is left out of the centring.
 */
function curvedGlass(k: HeadKit, p: Wrap, s0: number, s1: number, half: number, rc: number, label = 0) {
  const black = k.reg.mat(new THREE.MeshBasicMaterial({ color: '#050609' }));
  // Only what a sheet of clear glass reflects, added over the picture.
  const shine = k.reg.mat(new THREE.MeshStandardMaterial({ color: '#000000', metalness: 0, roughness: 0.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  k.mesh(sheet(p, s0, s1, -half, half, 0.2, rc), black);
  const room = s1 - label - s0;
  const f = Math.min(1, (room - 3) / k.pic[0], (half * 2 - 3) / k.pic[1]);
  const mid = s0 + room / 2;
  k.mesh(sheet(p, mid - (k.pic[0] * f) / 2, mid + (k.pic[0] * f) / 2, (-k.pic[1] * f) / 2, (k.pic[1] * f) / 2, 0.45, 1.5), k.screen).castShadow = false;
  k.mesh(sheet(p, s0, s1, -half, half, 0.7, rc), shine).castShadow = false;
}

/** The mounting frame: a black cross with a sprung thumb screw at each corner, `reach` mm out. */
function sprung(k: HeadKit, reach: number, z0: number) {
  const steel = k.std({ color: '#17181c', metalness: 0.6, roughness: 0.4 });
  const len = reach * 2 * Math.SQRT2;
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const g = new THREE.BoxGeometry(len, 9, 2.4);
    g.rotateZ(a);
    k.mesh(g, steel, 0, 0, z0);
  }
  const line: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 5; i++) line.push(new THREE.Vector2(2.7, i * 1.5), new THREE.Vector2(3.5, i * 1.5 + 0.75));
  line.push(new THREE.Vector2(3.9, 8.6), new THREE.Vector2(3.9, 14), new THREE.Vector2(3.3, 14.6), new THREE.Vector2(0, 14.6));
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const g = new THREE.LatheGeometry(line, 18);
      g.rotateX(HALF_PI);
      k.mesh(g, steel, x * reach, y * reach, z0 + 1);
    }
}

const FRONT = new THREE.Vector3(1, 0, 0);
const OUT = new THREE.Vector3(0, 0, 1);

/** The spaced TRYX name on the front, running down it. */
const tryxDown = (k: HeadKit, x: number, z: number, h: number, colour: string) => decal(k, h * 8, h, k.label('TRYX', colour, true), new THREE.Vector3(x, 0, z), new THREE.Vector3(0, -1, 0), FRONT);

// ---------- the heads ----------

export function curvedHead(look: CurvedLook, k: HeadKit): StyledPump['tube'] {
  const { W, D, H, x1, white, body, dark } = k;
  const x0 = x1 - W;
  const hd = D / 2;
  const trim = k.std(white ? { color: '#d9dce2', metalness: 0.15, roughness: 0.5 } : { color: '#262a32', metalness: 0.5, roughness: 0.42 });
  const ink = white ? '#5f656f' : '#8d939d';

  switch (look) {
    case 'panorama': {
      // A near-cube: glass over the whole face towards the glass and most of the front, set in a thin rim of the body;
      // waves across the faces above and below it; a strip below the screen's end with TRYX down it, cut back at the
      // corners and toothed along its foot, over the light line; sprung screws at the mount.
      const z0 = 12;
      const zEnd = 21.5;
      const rim = 1.5;
      const wave = 1.5;
      const hy = hd - wave;
      const outer = wrapOf(x0, x1, H, 14, zEnd);
      const core = wrapOf(x0, x1 - 0.8, H - 0.8, 13.2, zEnd);
      k.rbox(60, 60, 0, z0, 6, dark, (x0 + x1) / 2);
      sprung(k, 38.5, 4);
      k.mesh(solid(under(core, [[x1 - 0.8, z0 + 4], [x0, z0 + 4]]), -hy + rim, hy - rim), body);
      for (const sg of [-1, 1]) {
        const [a, b] = sg > 0 ? [hy - rim, hy] : [-hy, -hy + rim];
        k.mesh(solid(under(outer, [[x1, z0 + 10], [x1 - 4, z0 + 4], [x0, z0 + 4]]), a, b), body);
        k.mesh(waves(outer, x0 + 0.3, sg * hy, sg, zEnd - 1, H - 1.2, 9, wave), body);
      }
      k.box(x0, x0 + rim, -hy, hy, H - 3, H, body);
      // The strip, cut back at both ends, and its toothed foot.
      const strip = new THREE.Shape([[-hy, zEnd], [-hy, zEnd - 2], [-hy + 6, z0 + 3], [hy - 6, z0 + 3], [hy, zEnd - 2], [hy, zEnd]].map(([y, z]) => new THREE.Vector2(y, z)));
      const sg = new THREE.ExtrudeGeometry(strip, { depth: 6, bevelEnabled: false });
      sg.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), OUT, FRONT));
      k.mesh(sg, body, x1 - 6);
      k.mesh(teeth(x1 - 5, x1 - 0.2, -hy + 7, hy - 7, z0 + 0.6, z0 + 4, 26, 1.8), trim);
      k.box(x1 - 6, x1 - 5, -hy + 8, hy - 8, z0 + 0.8, z0 + 2.4, k.lit());
      tryxDown(k, x1 + 0.15, zEnd - 3.6, 5, ink);
      curvedGlass(k, core, rim - 0.2, lengthOf(core), hy - rim, 4);
      return { at: new THREE.Vector3((x0 + x1) / 2, 0, 20), face: [W / 2, hd], sides: ['bottom'] };
    }
    case 'panorama-se':
    case 'panorama-se-v2': {
      const v2 = look === 'panorama-se-v2';
      // The screen shell is an open L standing on a hinge at the pump's front side, its long leg reaching back over the
      // pump, 125 mm off the CPU. The first SE is a plain band; the V2 has a web with two windows across the inside of
      // the corner on both edges, lettered along its edge, and its glass runs on down over the TRYX name.
      const r = 13;
      const foot = 31;
      const zEnd = v2 ? foot + 1.5 : foot + 12;
      const t = 6;
      const rim = 1.6;
      const shell = wrapOf(x0, x1, H, r, foot);
      const core = wrapOf(x0, x1 - 0.8, H - 0.8, r - 0.8, foot);
      k.mesh(solid(band(core, t), -hd + rim, hd - rim), body);
      for (const [a, b] of [[-hd, -hd + rim], [hd - rim, hd]] as P2[]) k.mesh(solid(band(shell, t + 1), a, b, 0.3), body);
      k.box(x0, x0 + rim, -hd, hd, H - t, H, body);
      k.box(x1 - t, x1, -hd, hd, foot, zEnd, body);
      const len = lengthOf(core) - (zEnd - foot);
      curvedGlass(k, core, rim - 0.2, len, hd - rim, 4.5, v2 ? 11 : 0);
      tryxDown(k, x1 + 0.15, foot + (v2 ? 7 : 6), 5, v2 ? '#6b7079' : ink);
      // Ribbed lining on the inside of the front leg.
      for (let i = 0; i < 14; i++) k.box(x1 - t - 1.6, x1 - t - 0.6, -hd + 8 + i * ((D - 17) / 13), -hd + 9 + i * ((D - 17) / 13), foot + 6, H - 34, trim);
      sprung(k, 38.5, 4);
      if (!v2) {
        // Pump: a round collar and a block with cut corners, chevrons in relief on the face under the corner of the L.
        k.rbox(56, 56, 0, 9, 6, dark);
        const collar = new THREE.CylinderGeometry(33, 33, 14, 48);
        collar.rotateX(HALF_PI);
        k.mesh(collar, body, 0, 0, 13);
        k.mesh(solid(outline([[-33, 20], [33, 20], [33, 46], [22, 60], [-33, 60]]), -27, 27, 1.2), body);
        k.mesh(solid(outline([[-33, 20], [27, 20], [27, 42], [16, 53], [-33, 53]]), -33, 33, 1), body);
        for (let i = 0; i < 4; i++)
          for (const sg of [-1, 1]) {
            const g = new THREE.BoxGeometry(26, 2.6, 1.6);
            g.rotateZ(-sg * 0.7);
            k.mesh(g, trim, -14 + i * 7, sg * 8.4, 60.4);
          }
        for (const sg of [-1, 1])
          for (const a of [0.62, -0.62]) {
            const g = new THREE.BoxGeometry(24, 0.8, 1.6);
            g.rotateY(a);
            k.mesh(g, trim, -4, sg * 33, 36);
          }
        for (const y of [-20, 20]) k.box(26, x1 - t, y - 6, y + 6, 32, 42, body);
      } else {
        k.rbox(60, 60, 0, 12, 6, dark);
        // Pump: a box with cut corners, a step round it, and a grained plate with the name set into its face.
        const cut = (w: number, c: number) => new THREE.Shape([[-w, -w + c], [-w + c, -w], [w - c, -w], [w, -w + c], [w, w - c], [w - c, w], [-w + c, w], [-w, w - c]].map(([x, y]) => new THREE.Vector2(x, y)));
        const block = (w: number, c: number, a: number, b: number, m: THREE.Material, e = 1.4) => {
          const g = new THREE.ExtrudeGeometry(cut(w, c), { depth: b - a - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1 });
          return k.mesh(g, m, 0, 0, a + e);
        };
        block(33, 9, 10, 40, body);
        block(31, 11, 38, 61, body, 2.5);
        block(25.5, 9, 60, 61.6, k.std({ color: white ? '#a9adb4' : '#3a3e46', metalness: 0.55, roughness: 0.6 }), 0.3);
        decal(k, 44, 27.5, print(k, [['T  R  Y  X', 60, 44], ['PANORAMA SE', 116, 40], ['.V2', 160, 40], ['EMPOWERING', 226, 26], ['POSSIBILITIES', 256, 26]], 512, 320, white ? '#6d727a' : '#9aa0a9', 16), new THREE.Vector3(1, 0, 61.75), FRONT, OUT);
        // The hinge: two slotted pins between lugs on the pump and on the shell.
        for (const sg of [-1, 1]) {
          k.box(28, x1 - t, sg * 27 - 6, sg * 27 + 6, 40, 47, body);
          const pin = k.mesh(new THREE.CylinderGeometry(4.6, 4.6, 6, 28), body, 37, sg * 34, 44);
          pin.rotation.set(0, 0, 0);
          k.box(34, 40, sg * 37 - 0.4, sg * 37 + 0.4, 43.5, 44.5, dark);
        }
        // The webs across the corner, each with two windows, and the lettered band along their inner edge.
        const A: P2 = [x0 + 13, H - t];
        const B: P2 = [x1 - t, foot + 17];
        const C: P2 = [x1 - t, H - t];
        const mix = (p: P2, q: P2, f: number): P2 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
        const M = mix(A, B, 0.5);
        const web = outline([[A[0], A[1] + 2], [C[0] + 0.8, C[1] + 0.8], [B[0] + 2, B[1]], B, A]);
        const window = (pts: P2[]) => {
          const g: P2 = [(pts[0]![0] + pts[1]![0] + pts[2]![0]) / 3, (pts[0]![1] + pts[1]![1] + pts[2]![1]) / 3];
          const q = pts.map((c) => mix(g, c, 0.5));
          const h = new THREE.Path();
          // Rounded at each corner.
          q.forEach((c, i) => {
            const [a, b] = [mix(c, q[(i + 2) % 3]!, 0.22), mix(c, q[(i + 1) % 3]!, 0.22)];
            if (i) h.lineTo(...a);
            else h.moveTo(...a);
            h.quadraticCurveTo(...c, ...b);
          });
          h.closePath();
          return h;
        };
        web.holes.push(window([A, C, M]), window([C, B, M]));
        const n = new THREE.Vector3(B[0] - A[0], 0, B[1] - A[1]).normalize();
        const words = print(k, [['6.67" AMOLED 2K   “PANORAMA SE V2”   DESIGNED BY TRYX   COOLED BY ASETEK', 16, 24]], 1024, 32, ink);
        const span = Math.hypot(B[0] - A[0], B[1] - A[1]);
        for (const sg of [-1, 1]) {
          const [a, b] = sg > 0 ? [hd - 4.5, hd - 0.4] : [-hd + 0.4, -hd + 4.5];
          k.mesh(solid(web, a, b, 0.5), body);
          const c = new THREE.Vector3((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2).add(new THREE.Vector3(-n.z, 0, n.x).multiplyScalar(2.2)).setY(sg * (hd - 0.25));
          decal(k, span * 0.86, span * 0.86 * (32 / 1024), words, c, sg > 0 ? n : n.clone().negate(), new THREE.Vector3(0, sg, 0));
        }
      }
      return { at: new THREE.Vector3(0, 0, 20), face: [33, 33], sides: ['bottom'] };
    }
    case 'hs2-oled': {
      // Glass over the whole face towards the glass and down the front, a light line along both its edges, over a thick
      // band; behind the corner a solid web ribbed on the slant; a corrugated lower housing with a foot at each corner.
      const zEnd = 36;
      const outer = wrapOf(x0, x1, H, 17, zEnd);
      const core = wrapOf(x0, x1 - 0.6, H - 0.6, 16.4, zEnd);
      const hw = 33.5;
      k.rbox(58, 58, 0, 6, 6, dark);
      k.mesh(solid(band(core, 13), -hd + 1, hd - 1, 0.6), body);
      k.mesh(solid(band(wrapOf(x0 + 1.5, x1 - 7, H - 7, 11, zEnd), 8), -hd, hd, 0.8), body);
      // The web: the corner filled in back to the pump.
      const A: P2 = [x0 + 10, H - 12];
      const B: P2 = [x1 - 12, zEnd + 1];
      const C: P2 = [x1 - 12, H - 12];
      const wy = hd - 5;
      k.mesh(solid(outline([A, C, B, [-hw + 8, zEnd + 1], [-hw + 8, 68], [x0 + 16, H - 16]]), -wy + 3, wy - 3, 0.6), body);
      k.mesh(solid(outline([A, C, B]), -wy, wy, 0.6), trim);
      const mix = (p: P2, q: P2, f: number): P2 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      for (let i = 0; i < 8; i++) {
        const [a, b] = [mix(A, C, 0.05 + i * 0.105), mix(B, C, 0.05 + i * 0.105)];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (const sg of [-1, 1]) {
          const g = new THREE.BoxGeometry(len - 4, 2, 2.6);
          g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0]));
          k.mesh(g, body, (a[0] + b[0]) / 2, sg * (wy + 0.6), (a[1] + b[1]) / 2);
        }
      }
      // The lower housing, corrugated round its sides, and its feet.
      k.rbox(hw * 2 + 6, hw * 2, 8, zEnd + 1, 4, body, x1 - 1 - hw - 3);
      for (let z = 12; z < zEnd - 1; z += 4.4) k.rbox(hw * 2 + 7.6, hw * 2 + 1.6, z, z + 2.4, 4.5, trim, x1 - 1 - hw - 3, 0, 0);
      for (const x of [x1 - 8, x1 - 8 - 2 * hw + 9])
        for (const y of [-1, 1]) k.rbox(12, 12, 4, 15, 3.5, body, x, y * (hw - 0.5), 1.2);
      const lights = k.lit();
      const L = lengthOf(core);
      for (const sg of [-1, 1]) {
        k.mesh(sheet(outer, 2, L - 2, sg > 0 ? hd - 3 : -hd + 1.4, sg > 0 ? hd - 1.4 : -hd + 3, -0.1), lights).castShadow = false;
        k.mesh(edgeLine(core, 3.4, 1.7, sg * (hd - 0.9), sg), lights).castShadow = false;
      }
      curvedGlass(k, core, 0.8, L - 0.5, hd - 3.4, 3.5);
      return { at: new THREE.Vector3(0, 0, 18), face: [30, 30], sides: ['top'] };
    }
    case 'wonder-vision': {
      // Off Thermalright's scale drawing (0.18 mm a pixel): a screen shell with a slanted tip reaching back past the
      // pump and a leg 51 mm off the CPU at the front, and inside it, across a 4 mm gap, a housing that follows it.
      const r = 18;
      const zEnd = 50.7;
      const outer = wrapOf(x0, x1, H, r, zEnd);
      const core = wrapOf(x0, x1 - 0.7, H - 0.7, r - 0.7, zEnd);
      const shape = (p: Wrap) => {
        const s = under(p, [[x1 - 7.3, zEnd], [x1 - 7.3, 80]]);
        s.curves.pop();
        s.currentPoint.set(x1 - 7.3, 80);
        s.quadraticCurveTo(x1 - 7.3, 95, x1 - 22, 95);
        s.lineTo(x0 + 3.6, 95);
        s.lineTo(x0, H - 4);
        s.closePath();
        return s;
      };
      const rim = 1.2;
      k.mesh(solid(shape(core), -hd + rim, hd - rim), body);
      for (const [a, b] of [[-hd, -hd + rim], [hd - rim, hd]] as P2[]) k.mesh(solid(shape(outer), a, b, 0.3), trim);
      k.box(x0, x0 + rim, -hd, hd, H - 3.5, H, trim);
      k.box(x1 - 6, x1, -hd, hd, zEnd, zEnd + rim, trim);
      const hy = hd - 1.2;
      const housing: P2[] = [[-67, 90.7], [23, 90.7], [39.8, 76], [39.8, 49], [36, 46], [-36, 46], [-39.8, 49], [-39.8, 73], [-33, 76], [-41, 81], [-59, 80]];
      k.mesh(solid(outline(housing), -hy, hy, 0.8), body);
      // What joins the two.
      k.box(-40, 26, -hy + 6, hy - 6, 90, 96, dark);
      k.box(38, x1 - 6, -hy + 8, hy - 8, 54, 74, dark);
      // The pump block under a seam, with a waist, clip slots at its sides, the foot and the cold plate.
      k.rbox(79.6, D - 2.4, 29, 45.4, 3, body, 0, 0, 0.8);
      k.rbox(78, D - 4, 45, 46.4, 3, dark, 0, 0, 0.2);
      k.rbox(79.6, D - 2.4, 13, 28.4, 3, body, 0, 0, 0.8);
      k.rbox(66, 66, 6.5, 13.4, 4, dark);
      k.rbox(55, 55, 0, 6.6, 3, k.metal('#b87048', 0.35));
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) k.box(sx * 39.8 - 0.5, sx * 39.8 + 0.5, sy * 28 - 4, sy * 28 + 4, 34, 38, dark);
      for (const sg of [-1, 1]) {
        const o = new THREE.Vector3(0, sg, 0);
        const right = new THREE.Vector3(sg, 0, 0);
        // The mark (a window of three panes) over the name.
        for (const [x, z, w, h] of [[0, 77.2, 8, 3], [-2.2, 72.6, 3.6, 4], [2.2, 72.6, 3.6, 4]] as const) k.box(x - w / 2, x + w / 2, sg * hy - 0.25, sg * hy + 0.25, z - h / 2, z + h / 2, trim);
        decal(k, 30, 3.75, k.label('THERMALRIGHT', ink), new THREE.Vector3(0, sg * (hy + 0.15), 66), right, o);
        // The bow of the sprung screw at the middle of each side.
        k.box(-7, 7, sg * (hy - 1.1) - 1.4, sg * (hy - 1.1) + 1.4, 14, 27, dark);
        const line = [[0, 0], [2.4, 0], [3.2, 1.4], [2.4, 2.8], [3.2, 4.2], [2.4, 5.6], [3.6, 6], [3.6, 9.5], [0, 9.5]].map(([a, b]) => new THREE.Vector2(a, b));
        const g = new THREE.LatheGeometry(line, 16);
        g.rotateX(HALF_PI);
        k.mesh(g, k.metal('#9a9ea6', 0.35), 0, sg * (hy - 3.4), 15);
      }
      curvedGlass(k, core, rim - 0.2, lengthOf(core) - rim, hd - rim, 5);
      return { at: new THREE.Vector3(0, 0, 16), face: [30, 30], sides: ['bottom'] };
    }
    case 'magcurve': {
      // The glass lies sunk between two plates that follow its curve, with a bar across its rear end and another at the
      // foot of the front. Behind, the housing reaches back only so far: the rear of the plates hangs over on a brace.
      const zEnd = 34;
      const r = 20;
      const outer = wrapOf(x0, x1, H, r, zEnd);
      const deep = 2.2;
      const core = wrapOf(x0 + 5, x1 - deep, H - deep, r - deep, zEnd + 4);
      const plate = 3;
      const back = x1 - 74;
      const side = under(outer, [[x1, 27], [back, 27], [back, 50], [x0, H - 14]]);
      for (const [a, b] of [[-hd, -hd + plate], [hd - plate, hd]] as P2[]) k.mesh(solid(side, a, b, 0.5), body);
      k.mesh(solid(under(core, [[x1 - deep, 27], [back + 1, 27], [back + 1, 50], [x0 + 5, H - 12]]), -hd + plate, hd - plate), body);
      // The rear bar is slanted off, as the end of the plates is.
      k.mesh(solid(outline([[x0, H - 14], [x0, H - 1], [x0 + 1, H], [x0 + 5, H], [x0 + 7, H - deep], [x0 + 7, H - 14]]), -hd, hd, 0.3), trim);
      k.box(x1 - 6, x1 - 0.3, -hd + plate - 0.5, hd - plate + 0.5, 27, zEnd + 4, trim);
      // The lower block: a step in from the housing, clips along its edge, and the round-cornered cold plate.
      k.rbox(68, 70, 12, 27.4, 5, body, 5, 0, 1);
      k.rbox(60, 62, 4, 12.4, 5, dark, 3, 0, 0.6);
      k.rbox(57, 57, 0, 4.2, 10, k.metal('#c98a68', 0.35), 0, 0, 0.4);
      k.box(-22, 32, -hd + 6, hd - 6, 20, 27.5, body);
      for (const x of [-10, 18]) for (const sg of [-1, 1]) k.box(x - 2, x + 2, sg * (hd - 6) - 0.4, sg * (hd - 6) + 0.4, 21, 26, dark);
      // The TT mark in relief on the front strip, as beside the memory in Thermaltake's photos.
      const tt = k.label('tt', ink);
      for (const sg of [-1, 1]) decal(k, 40, 5, tt, new THREE.Vector3(5, sg * (hd - 5.4), 23.5), new THREE.Vector3(sg, 0, 0), new THREE.Vector3(0, sg, 0));
      curvedGlass(k, core, 1.6, lengthOf(core), hd - plate, 1);
      return { at: new THREE.Vector3(0, 0, 16), face: [30, 30], sides: ['top'] };
    }
  }
}
