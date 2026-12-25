/**
 * HYTE's X50 and X50 Air: a rounded steel body, a one-piece mesh front, and the power supply under a canopy at the top.
 * Read from HYTE's straight-on photos and the drawings in its manual; sources and guesses in docs/CASE_LOOKS.md. All
 * sizes in mm.
 */
import * as THREE from 'three';
import type { CaseLookId } from './caseLookList';
import type { CaseKit, Pattern, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';

type Pt3 = [number, number, number];

/** The outer sheets' round holes, in staggered rows. */
const MICRO: Pattern = { k: 'round', p: 3.3, open: 0.4 };
const FACE: Pattern = { ...MICRO, open: 0.3 };
const LOUVRE: Pattern = { k: 'level', p: 4.5, open: 0.55 };
const DUST: Pattern = { k: 'square', p: 1.6, open: 0.5 };

/** The body seen end-on: a rounded rectangle, 42 mm at the corners. */
const R = 42;
const W = 255;
const H = 485;
const ARC = (R * Math.PI) / 2;
/** How far round the body the corners start and end, from the middle of the floor towards the far side, up, and over. */
const RUNS = [W / 2 - R, ARC, H - 2 * R, ARC, W - 2 * R, ARC, H - 2 * R, ARC, W / 2 - R];
const ENDS = RUNS.map((_, i) => RUNS.slice(0, i + 1).reduce((a, b) => a + b, 0));
const ALL = ENDS[8]!;
/** The point that far round [mm from the far side, mm down], and which way is out there. */
function around(s: number): [number, number, number, number] {
  const i = Math.max(0, ENDS.findIndex((e) => s <= e + 1e-6));
  const t = s - (ENDS[i]! - RUNS[i]!);
  const a = t / R;
  const [c, n] = [Math.cos(a), Math.sin(a)];
  if (i === 0) return [W / 2 - t, H, 0, 1];
  if (i === 1) return [R - R * n, H - R + R * c, -n, c];
  if (i === 2) return [0, H - R - t, -1, 0];
  if (i === 3) return [R - R * c, R - R * n, -c, -n];
  if (i === 4) return [R + t, 0, 0, -1];
  if (i === 5) return [W - R + R * n, R - R * c, n, -c];
  if (i === 6) return [W, R + t, 1, 0];
  if (i === 7) return [W - R + R * c, H - R + R * n, c, n];
  return [W - R - t, H, 0, 1];
}
/** How far round a height on the far side is, a place on the roof, and a height on the glass side. */
const farAt = (y: number) => ENDS[1]! + (H - R - y);
const roofAt = (z: number) => ENDS[3]! + (z - R);
const nearAt = (y: number) => ENDS[5]! + (y - R);

/** Steps from a to b: along straight runs and corners alike, no further apart than `most`, with every corner's ends in it. */
function steps(a: number, b: number, most: number): number[] {
  const marks = [a, ...ENDS.filter((e) => e > a + 0.01 && e < b - 0.01), b];
  const out = [a];
  for (let i = 0; i + 1 < marks.length; i++) {
    const [p, q] = [marks[i]!, marks[i + 1]!];
    const corner = Math.abs(around((p + q) / 2)[2] * around((p + q) / 2)[3]) > 0.01;
    const n = Math.max(1, Math.ceil((q - p) / (corner ? 6 : most)));
    for (let j = 1; j <= n; j++) out.push(p + ((q - p) * j) / n);
  }
  return out;
}

interface Shell {
  /** Where it starts and ends round the body, and along it (mm from the back). */
  s: [number, number];
  x: [number, number];
  /** How far its rear edge (by how much the skin faces down there) and its front edge roll over. */
  rear?: (down: number) => number;
  front?: number;
  pat?: Pattern;
  /** Set in from the outside (mm). */
  inset?: number;
}
/** A piece of the body's skin. */
function wrap(k: CaseKit, m: THREE.Material, { s: [a, b], x: [x0, x1], rear, front, pat, inset = 0 }: Shell) {
  const lines = steps(a, b, rear ? 8 : 500);
  const turn = (n: number) => Array.from({ length: n + 1 }, (_, i) => (i / n) * (Math.PI / 2));
  const at: [number, number][][] = [];
  const rows = lines.map((s): Pt3[] => {
    const [z, y, nz, ny] = around(s);
    const uv: [number, number][] = [];
    const p = (x: number, i: number, u: number): Pt3 => {
      uv.push([s, u]);
      return [x, y - ny * (i + inset), z - nz * (i + inset)];
    };
    const row: Pt3[] = [];
    if (rear) {
      const r = rear(ny);
      // From the edge that faces back, round to the side.
      for (const f of turn(6)) row.push(p(x0 + r * (1 - Math.cos(f)), r * (1 - Math.sin(f)), x0 + r * f));
    } else row.push(p(x0, 0, x0));
    if (front) for (const f of turn(8)) row.push(p(x1 - front + front * Math.sin(f), front * (1 - Math.cos(f)), x1 - front + front * f));
    else row.push(p(x1, 0, x1));
    at.push(uv);
    return row;
  });
  k.skin(rows, m, pat && { pat, at });
}

/** The canopy round the power supply, seen from above: from the back along the glass, round its corner, to the tray. */
function canopy(k: CaseKit) {
  const { m, rx, trayZ } = k;
  const [x1, z1, top, foot, r] = [273.5, 246, 4, 95, 46];
  /** Its upper edge is rounder at the front than along the glass. */
  const roll = (p: { nx: number }) => 20 + 16 * p.nx;
  const line: { x: number; z: number; nx: number; nz: number }[] = [{ x: rx, z: z1, nx: 0, nz: 1 }];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    line.push({ x: x1 - r + r * Math.sin(a), z: z1 - r + r * Math.cos(a), nx: Math.sin(a), nz: Math.cos(a) });
  }
  line.push({ x: x1, z: trayZ, nx: 1, nz: 0 });
  const ring = (a: number) =>
    line.map((p): Pt3 => {
      const q = roll(p) * (1 - Math.sin(a));
      return [p.x - p.nx * q, top + roll(p) * (1 - Math.cos(a)), p.z - p.nz * q];
    });
  const rows = Array.from({ length: 9 }, (_, i) => ring((i / 8) * (Math.PI / 2)));
  k.skin([...rows, line.map((p): Pt3 => [p.x, foot, p.z])], m.shell);
  const flat = (a: number) => ring(a).map(([x, , z]): [number, number] => [x, z]);
  k.plate('top', [...flat(0), [rx, trayZ]], -top - 1, -top, m.shell);
  // Its underside, with the opening for the power supply's fan.
  k.plate('top', [...flat(Math.PI / 2), [rx, trayZ]], -foot - 1.4, -foot, m.shell, [{ c: [98, (trayZ + 255) / 2], rad: 65 }]);
  for (const [x, z] of [[40, 236], [120, 236], [212, 236], [262, 190], [262, 90]] as const) k.disc('top', x, z, 2, -foot - 2.4, -foot - 1.4, m.dark);
}

/** A foot: one bent tube with its ends under the body. */
function tubeFoot(k: CaseKit, front: boolean) {
  const x = (v: number) => (front ? 499 - v : v);
  const half: Pt3[] = [[108, 481, 52], [84, 482, 47], [62, 485, 41], [46, 494, 36], [37, 503, 34], [35.5, 505, 42]].map(([a, b, c]) => [x(a!), b!, c!]);
  const path = [...half, ...half.map(([a, b, c]): Pt3 => [a, b, 255 - c]).reverse()];
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(([a, b, c]) => new THREE.Vector3(a - k.D / 2, k.H / 2 - b, c - k.W / 2)), false, 'centripetal'), 70, 5.5, 10);
  k.put(new THREE.Matrix4(), g, k.m.shell);
  for (const z of [52, 163]) k.plate('bottom', [x(35.5) - 4, z, x(35.5) + 4, z + 40], 25, 26.5, k.m.rubber, [], 3);
}
/** The Milk colours stand on four balls. */
function pawFoot(k: CaseKit, x: number, z: number) {
  const g = new THREE.SphereGeometry(18, 24, 16);
  g.translate(x - k.D / 2, k.H / 2 - 494, z - k.W / 2);
  k.put(new THREE.Matrix4(), g, k.m.shell);
}

/** The side fans' plate beside the tray, close to the far panel: an opening that narrows at each screw slot. */
function sidePlate(k: CaseKit) {
  const { m } = k;
  const deep = 50;
  const [n0, n1, w0, w1] = [334, 405, 317, 423];
  const pts: [number, number][] = [[n0, 48], [n1, 48]];
  const wide: [number, number][] = [[106, 141], [227, 262], [348, 383]];
  for (const [a, b] of wide) pts.push([n1, a], [w1 - 6, a], [w1, a + 6], [w1, b - 6], [w1 - 6, b], [n1, b]);
  pts.push([n1, 418], [n0, 418]);
  for (const [a, b] of [...wide].reverse()) pts.push([n0, b], [w0 + 6, b], [w0, b - 6], [w0, a + 6], [w0 + 6, a], [n0, a]);
  const slots = [[47, 101], [150, 220], [271, 341], [392, 428]].flatMap(([a, b]) => [317.6, 422.8].map((x): { r: Rect; rad: number } => ({ r: [x - 2.4, a!, x + 2.4, b!], rad: 2.4 })));
  k.plate('tray', [306, 4, 466, 471], -deep, 1.5 - deep, m.inner, [{ pts }, ...slots]);
  for (const { r } of slots) k.plate('tray', [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4], 1.5 - deep, 2.6 - deep, m.inner, [{ r, rad: 2.4 }], 6);
  // The step between the tray and that plate, with three openings for cables.
  const step = k.corner([274.5, W - k.trayZ], [306, W - k.trayZ + deep]);
  const long = Math.hypot(31.5, deep);
  k.plate(step, [0, 4, long, 471], -1.2, 0, m.inner, [[60, 135], [150, 292], [310, 420]].map(([a, b]) => ({ r: [10, a!, long - 10, b!] as Rect, rad: 16 })));
}

/** The seam round a side panel, open at the top where it runs on over the roof: down one side, round two corners and up. */
function seam(k: CaseKit, f: 'side' | 'far', [x0, x1, y0, y1]: Rect, rad: number) {
  const line = (n: number): [number, number][] => {
    const out: [number, number][] = [[x0 + n, y0]];
    for (let i = 0; i <= 8; i++) out.push([x0 + rad - (rad - n) * Math.cos((i / 8) * (Math.PI / 2)), y1 - rad + (rad - n) * Math.sin((i / 8) * (Math.PI / 2))]);
    for (let i = 0; i <= 8; i++) out.push([x1 - rad + (rad - n) * Math.sin((i / 8) * (Math.PI / 2)), y1 - rad + (rad - n) * Math.cos((i / 8) * (Math.PI / 2))]);
    return [...out, [x1 - n, y0]];
  };
  const u = (p: [number, number][]) => (f === 'far' ? p.map(([x, y]): [number, number] => [k.D - x, y]) : p);
  k.plate(f, u([...line(0), ...line(0.8).reverse()]), 0, 0.15, k.m.dark);
}
/** The rounded lower corners of an opening in a side, `rad` mm. */
function corners(k: CaseKit, f: 'side' | 'far', x0: number, x1: number, y1: number, rad: number) {
  for (const [x, way] of [[x0, 1], [x1, -1]] as const) {
    const arc = Array.from({ length: 9 }, (_, i): [number, number] => {
      const a = (i / 8) * (Math.PI / 2);
      return [x + way * rad * (1 - Math.cos(a)), y1 - rad + rad * Math.sin(a)];
    });
    k.plate(f, [[x, y1], ...arc].map(([a, b]): [number, number] => [f === 'far' ? k.D - a! : a!, b!]), -1, 0.05, k.m.shell);
  }
}

/** `side`: glass that bends over onto the roof, or the Air's perforated sheet of the same shape. */
function x50(side: 'glass' | 'mesh'): CaseStyle {
  return {
    front1: 466,
    trayEnd: 274.5,
    back: {
      slots: 7,
      slotW: 72,
      vent: LOUVRE,
      ventPts: [[130, 123], [231, 123], [231, 261], [130, 261]],
      covers: LOUVRE,
      coverMat: 'shell',
      areas: [{ r: [197, 268, 242, 436], p: LOUVRE, rad: 2 }],
      rad: 34,
      from: 0,
      cut: 13,
    },
    tray: {},
    top(k) {
      const { m } = k;
      // Painted the same inside and out.
      (m.inner as THREE.MeshStandardMaterial).color.copy((m.shell as THREE.MeshStandardMaterial).color);
      // The roof between the glass and the far panel, over the glass's frame.
      wrap(k, m.shell, { s: [roofAt(63), roofAt(111)], x: [30, 440] });
      if (side === 'mesh') wrap(k, m.shell, { s: [roofAt(111), roofAt(W - R)], x: [30, 440], pat: MICRO });
      else wrap(k, m.glass, { s: [roofAt(111), roofAt(W - R)], x: [30, 440], inset: 1 });
      ports(k, 'top', 'u', 73, [['jack', 333], ['c', 350], ['usb', 368], ['usb', 389]]);
      k.disc('top', 416, 73, 8, 0, 0.7, m.trim);
      k.ring('top', 416, 73, 8.2, 0.5, 0.4, m.dark);
      for (const [z, x0, x1] of [[63, 24, 452], [84, 24, 440], [94, 16, 456]] as const) k.box('top', [x0, z - 0.4, x1, z + 0.4], 0, 0.15, m.dark);
    },
    front(k) {
      const { m } = k;
      // One sheet pressed into a bowl.
      wrap(k, m.shell, { s: [0, ALL], x: [469, 510], front: R - 1, pat: FACE });
      k.mesh('front', [R - 1, R - 1, W - R + 1, H - R + 1], 0, FACE);
      // The frame behind it, and the bracket the fans hang on.
      k.plate('front', [3, 3, W - 3, H - 3], -44, -42.5, m.inner, [{ r: [30, 24, W - 30, H - 24], rad: 14 }], R - 3);
      const mid = W - 137;
      const slots = [118, 257, 392].flatMap((v) => [mid - 67, mid + 67].map((u) => ({ r: [u - 2, v - 34, u + 2, v + 34] as Rect, rad: 2 })));
      k.plate('front', [mid - 74, 22, mid + 74, H - 22], -46, -44.5, m.inner, [{ r: [mid - 59, 32, mid + 59, H - 34], rad: 12 }, ...slots], 6);
    },
    sides(k, _L, { open }) {
      const { m } = k;
      const rear = (down: number) => 9 + (R - 9) * Math.max(0, down);
      // The body's rear and front hoops, its floor and lower sides.
      wrap(k, m.shell, { s: [farAt(416), nearAt(415)], x: [0, 30], rear });
      wrap(k, m.shell, { s: [nearAt(415), ALL], x: [0, 440], rear });
      wrap(k, m.shell, { s: [0, farAt(416)], x: [0, 440], rear });
      wrap(k, m.shell, { s: [0, ALL], x: [440, 468.4] });
      // The far panel, bent over onto the roof, and the glass or the Air's sheet.
      wrap(k, m.shell, { s: [farAt(416), roofAt(63)], x: [30, 440], pat: MICRO });
      const near: Shell = { s: [roofAt(W - R), nearAt(415)], x: [30, 440] };
      if (side === 'mesh' && !open) wrap(k, m.shell, { ...near, pat: MICRO });
      else if (side === 'glass') wrap(k, m.glass, { ...near, inset: 1 });
      corners(k, 'side', 30, 440, 415, 17);
      corners(k, 'far', 30, 440, 416, 5);
      seam(k, 'side', [13, 456, R, 433], 34);
      seam(k, 'far', [11, 459, R, 435], 28);
      // The lips the panels are pulled off by: a step in the glass's lower edge, and a raised one in the far panel's.
      k.plate('side', [[170, 433], [174, 420], [298, 420], [302, 433]], 0, 0.5, m.shell);
      k.plate('far', [[k.D - 304, 416], [k.D - 296, 404], [k.D - 162, 404], [k.D - 154, 416]], -1, 0.05, m.shell);
      k.plate('far', [k.D - 288, 421, k.D - 170, 434], 0, 0.15, m.dark, [{ r: [k.D - 287, 422, k.D - 171, 433], rad: 4 }], 5);
    },
    bottom(k, _L, o) {
      const { m } = k;
      // The floor the fans stand on, with an opening under each, and the filter that pulls out below.
      const at = [102, 222, 342];
      k.plate('bottom', [14, 14, 466, W - 14], -13.5, -12, m.inner, at.map((x) => ({ c: [x, 150] as [number, number], rad: 57 })), 10);
      for (const x of at) k.mesh('bottom', [x - 57, 93, x + 57, 207], -13.6, DUST, [], 57, m.dark);
      if (o.colour?.endsWith('Milk')) for (const x of [76, 423]) for (const z of [46, W - 46]) pawFoot(k, x, z);
      else (tubeFoot(k, false), tubeFoot(k, true));
      k.plate('bottom', [246, 60, 270, 74], 0, 3, m.dark, [], 2);
    },
    inside(k) {
      const { m } = k;
      canopy(k);
      sidePlate(k);
      // The gold coin on the back.
      const gold = k.paint('#d9b63a', { metalness: 0.6, roughness: 0.45 });
      k.disc('back', 38, 40, 13, 0, 1.2, gold);
      for (const r of [[31.5, 33, 34.5, 47], [40.5, 33, 43.5, 47], [36.5, 38.6, 40.5, 41.4]] as Rect[]) k.plate('back', r, 1.2, 1.35, m.dark, [], 1.2);
      // Three straps for cables stand out past the edge of the rear.
      for (const [a, b] of [[178, 201], [268, 290], [358, 378]] as const) k.plate('back', [10, a, 14, b], 0, 11, m.shell, [], 1.5);
      for (const v of [64, 118, 172, 226, 330, 420]) (k.disc('back', 7 + 9, v, 2, 0, 0.8, m.dark), k.disc('back', W - 13, v, 2, 0, 0.8, m.dark));
    },
  };
}

export const HYTE_X50: Record<Extract<CaseLookId, 'x50' | 'x50-air'>, CaseStyle> = {
  x50: x50('glass'),
  'x50-air': x50('mesh'),
};
