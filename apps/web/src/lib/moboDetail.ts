/**
 * The small shapes that make a measured motherboard (moboTraced.ts) more than its photo: hollow plugs with their pins,
 * finned heatsink sides, rear ports you can look into, SATA mouths, the CPU socket's frame, and the board's underside.
 * Their places come from the board's layout; their own shapes are the standard ones of each connector, so they are the
 * same on every board (see docs/MOBO_LOOKS.md).
 *
 * Same frame as moboTraced.ts: x from the rear I/O edge, y down the board (three.js -y), z off its face.
 */
import * as THREE from 'three';
import type { MoboLayout, MoboPort, Pt } from './moboLayout';

type Geo = THREE.BufferGeometry;
type Plug = MoboLayout['boxes'][number];
/** One shape and its plain colour, "colour:metalness:roughness". */
export type Bit = [colour: `#${string}`, g: Geo];

export const STEEL = '#b4b8be:0.85:0.32' as const;
export const GOLD = '#c9a04a:0.9:0.32' as const;
export const HOLLOW = '#08080a:0:0.9' as const;
const PLASTIC = ':0:0.85';

export const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Geo =>
  new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2);

/** Always anticlockwise: three.js turns the walls of a hole inside out when the outline round it runs clockwise. */
const ring = (p: Pt[]) => {
  const q = p.map(([x, y]) => new THREE.Vector2(x, y));
  return area(p) < 0 ? q.reverse() : q;
};
const area = (p: Pt[]) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * y, 0) / 2;

/** An outline pulled in by d on every side, or null where it is too narrow for that. */
export function inset(q: Pt[], d: number): Pt[] | null {
  const p = q.filter(([x, y], i) => Math.hypot(x - q[(i + 1) % q.length]![0], y - q[(i + 1) % q.length]![1]) > 0.05);
  const n = p.length;
  if (n < 3) return null;
  const way = Math.sign(area(p));
  const dir = p.map(([x, y], i) => {
    const [a, b] = p[(i + 1) % n]!;
    const l = Math.hypot(a - x, b - y);
    return [(a - x) / l, (b - y) / l] as Pt;
  });
  const out = p.map(([x, y], i): Pt => {
    const [a, b] = [dir[(i + n - 1) % n]!, dir[i]!];
    // Inward normals of the two edges that meet here, and the point d away from both.
    const [n0, n1] = [[-a[1] * way, a[0] * way], [-b[1] * way, b[0] * way]] as [Pt, Pt];
    const k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    const s = d / Math.max(0.3, k);
    return [x + (n0[0] + n1[0]) * s, y + (n0[1] + n1[1]) * s];
  });
  const ok = out.every(([x, y], i) => {
    const [a, b] = out[(i + 1) % n]!;
    return (a - x) * dir[i]![0] + (b - y) * dir[i]![1] > 0;
  });
  return ok && Math.sign(area(out)) === way ? out : null;
}

/** An upright shape from an outline with holes through it, z0 to z1. */
export function upright(p: Pt[], z0: number, z1: number, holes: Pt[][] = []): Geo {
  const flip = (q: Pt[]) => ring(q.map(([x, y]) => [x, -y]));
  const s = new THREE.Shape(flip(p));
  s.holes = holes.map((q) => new THREE.Path(flip(q)));
  return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0);
}
const square = (x: number, y: number, r: number): Pt[] => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
const circle = (x: number, y: number, r: number, n = 14): Pt[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);

/** The sides of a VRM heatsink below its top plate: a core with fins round it. Null for an outline too narrow. */
export function fins(p: Pt[], h: number, plate: number): Geo[] | null {
  const core = inset(p, 2.2);
  if (!core) return null;
  const out = [upright(core, 0, h - plate)];
  const n = Math.max(1, Math.floor((h - plate - 3) / 4));
  const step = (h - plate - 3) / n;
  for (let i = 0; i < n; i++) out.push(upright(p, 3 + i * step, 3 + i * step + step * 0.58));
  return out;
}

// ----- plugs and headers -----

export type PlugKind = 'power' | 'sata' | 'sataUp' | 'shroud' | 'usbC' | 'pins' | null;
/** What a box in the layout is, told by the size and height the importer gives each kind (tools/boards/layouts.py). */
export function plugKind([, , a, b, z]: Plug): PlugKind {
  const [s, l] = [Math.min(a, b), Math.max(a, b)];
  if (z === 12.6 && s > 9 && s < 12) return 'power';
  if ((z === 14 && l > 13) || (z === 7 && b === 16 && a < 6.1)) return 'sata';
  if (z === 9 && s >= 5.5 && s <= 8.3 && l > 15 && l < 17.5) return 'sataUp';
  if ((z === 9 && s >= 4.5 && l > 18) || (z === 8 && s >= 6.5 && l > 12)) return 'shroud';
  if (z === 6.5 && s >= 4.5 && l > 11) return 'usbC';
  if (z === 7 && s >= 1.8 && s <= 8 && l >= 4.5) return 'pins';
  return null;
}

/** Contact places in a box: `n` along its long side, `rows` across, `pitch` apart, centred. */
function grid([x, y, a, b]: Plug, n: number, rows: number, pitch: number): Pt[] {
  const flat = a >= b;
  const [cx, cy] = [x + a / 2, y + b / 2];
  return Array.from({ length: n * rows }, (_, i) => {
    const [u, v] = [((i % n) - (n - 1) / 2) * pitch, (Math.floor(i / n) - (rows - 1) / 2) * pitch];
    return flat ? [cx + u, cy + v] : [cx + v, cy + u];
  });
}
const box4 = ([x, y, a, b]: Plug, by = 0): Pt[] => [[x + by, y + by], [x + a - by, y + by], [x + a - by, y + b - by], [x + by, y + b - by]];

/** Where a power plug's or header's pins go through the board. */
export function pinsOf(o: Plug): Pt[] {
  const [, , a, b] = o;
  const [s, l] = [Math.min(a, b), Math.max(a, b)];
  switch (plugKind(o)) {
    case 'power':
      return grid(o, Math.max(2, Math.round((l - 1) / 4.2)), 2, 4.2);
    case 'shroud':
      // USB 3 has two rows of ten; the taller-pitched ones are USB 2, audio, serial and front panel.
      return o[4] === 9 ? grid(o, 10, 2, 2) : grid(o, l > 25 ? 10 : 5, 2, 2.54);
    case 'pins':
      // Fan and light headers have one row; USB, audio and front panel headers two.
      return grid(o, Math.max(2, Math.floor((l + 0.4) / 2.54)), s >= 5 && !(l < 10.6 && s < 6.5) ? 2 : 1, 2.54);
    default:
      return [];
  }
}

const rgbOf = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** A power plug: a square hole round every pin, and the ledge the cable's clip hooks on. Its full height is `z`. */
export function powerPlug(o: Plug): Bit[] {
  const [x, y, a, b, z, c] = o;
  const pins = pinsOf(o);
  // The photo looks into the holes, so its middle colour is only a guide: black, or white on white boards.
  const col = Math.min(...rgbOf(c)) > 120 ? '#d6d7d9' : '#1b1b1e';
  const flat = a >= b;
  const [cx, cy] = [x + a / 2, y + b / 2];
  return [
    [`${col}${PLASTIC}`, upright(box4(o, 0.1), 0, z, pins.map(([u, v]) => square(u, v, 1.6)))],
    [`${col}${PLASTIC}`, flat ? slab(cx - 2.2, cx + 2.2, y + b - 0.1, y + b + 0.9, 5, z - 2) : slab(x - 0.8, x + 0.1, cy - 2.2, cy + 2.2, 5, z - 2)],
    [HOLLOW, slab(x + 0.5, x + a - 0.5, y + 0.5, y + b - 0.5, 0, 3)],
    ...pins.map(([u, v]): Bit => [GOLD, slab(u - 0.5, u + 0.5, v - 0.5, v + 0.5, 3, z - 2.6)]),
  ];
}

/** A USB 3 or other boxed header: a shroud with its pins standing in it. */
export function shroud(o: Plug): Bit[] {
  const z = o[4];
  return [
    [`${o[5]}${PLASTIC}` as Bit[0], upright(box4(o), 0, z, [box4(o, 1.1)])],
    [HOLLOW, slab(o[0] + 1, o[0] + o[2] - 1, o[1] + 1, o[1] + o[3] - 1, 0, 1.6)],
    ...pinsOf(o).map(([u, v]): Bit => [GOLD, slab(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 1.6, z - 2)]),
  ];
}

/** A front USB-C header: a steel shell with a tongue standing in it. The box in the layout has the board's print round it. */
export function usbC([x, y, a, b, z]: Plug): Bit[] {
  const flat = a >= b;
  const [cx, cy] = [x + a / 2, y + b / 2];
  const around = (l: number, t: number): Pt[] => {
    const [u, v] = flat ? [l / 2, t / 2] : [t / 2, l / 2];
    return [[cx - u, cy - v], [cx + u, cy - v], [cx + u, cy + v], [cx - u, cy + v]];
  };
  return [
    [STEEL, upright(around(11.4, 4.8), 0, z, [around(10.4, 3.8)])],
    [HOLLOW, upright(around(10.6, 4), 0, 1.4)],
    [`#1b1b1e${PLASTIC}`, upright(around(8.4, 1), 1.4, z - 0.8)],
  ];
}

/** Bare pins above a header's low base (the base itself wears the photo). */
export const headerPins = (o: Plug): Bit[] =>
  pinsOf(o).map(([u, v]): Bit => [STEEL, slab(u - 0.32, u + 0.32, v - 0.32, v + 0.32, 2.4, 7.9)]);

/** A SATA plug's L-shaped mouth in a frame `w` long and `t` across, centred on the origin. */
const sataMouth = (w: number, t: number): { hole: Pt[]; tongue: Pt[] } => {
  const [u, v] = [w / 2 - 1.6, t / 2 - 1];
  return {
    hole: [[-u, -v], [u, -v], [u, v], [u - 2, v], [u - 2, v - 0.9], [-u, v - 0.9]],
    tongue: [[-u + 1, -0.6], [u - 1, -0.6], [u - 1, 0.4], [-u + 1, 0.4]],
  };
};
/** Turns a shape drawn in (along the edge, off the board) and pushed out along +z so that it faces the right-hand or bottom edge. */
const facing = (side: 'right' | 'bottom') =>
  side === 'right'
    ? new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))
    : new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0));
const DEEP = 5;

/** A block of SATA plugs lying at the board's edge, two high or one. */
export function sataBlock(o: Plug, w: number): Bit[] {
  const [x, y, a, b, z, c] = o;
  const side = x + a > w - 3 ? 'right' : 'bottom';
  const long = side === 'right' ? b : a;
  const n = Math.max(1, Math.round(long / 16));
  const turn = facing(side);
  const high = z > 10 ? 2 : 1;
  const out: Bit[] = [[`${c}${PLASTIC}` as Bit[0], side === 'right' ? slab(x, x + a - DEEP, y, y + b, 0, z) : slab(x, x + a, y, y + b - DEEP, 0, z)]];
  for (let i = 0; i < n; i++) for (let lvl = 0; lvl < high; lvl++) {
    const m = sataMouth(long / n, z / high);
    const f = new THREE.Shape(ring([[-long / n / 2, -z / high / 2], [long / n / 2, -z / high / 2], [long / n / 2, z / high / 2], [-long / n / 2, z / high / 2]]));
    f.holes = [new THREE.Path(ring(m.hole))];
    const along = (i + 0.5) * (long / n);
    const at = side === 'right' ? new THREE.Matrix4().makeTranslation(x + a - DEEP, -(y + along), (z * (lvl + 0.5)) / high) : new THREE.Matrix4().makeTranslation(x + along, -(y + b - DEEP), (z * (lvl + 0.5)) / high);
    const put = (g: Geo) => g.applyMatrix4(turn).applyMatrix4(at);
    out.push([`${c}${PLASTIC}` as Bit[0], put(new THREE.ExtrudeGeometry(f, { depth: DEEP, bevelEnabled: false }))]);
    out.push([HOLLOW, put(new THREE.ShapeGeometry(new THREE.Shape(ring(m.hole))).translate(0, 0, 0.05))]);
    out.push([`#26262a${PLASTIC}`, put(new THREE.ExtrudeGeometry(new THREE.Shape(ring(m.tongue)), { depth: DEEP - 1, bevelEnabled: false }))]);
  }
  return out;
}

/** SATA plugs standing up. */
export function sataUp(o: Plug): Bit[] {
  const [x, y, a, b, z, c] = o;
  const flat = a >= b;
  const [long, t] = [Math.max(a, b), Math.min(a, b)];
  const n = Math.max(1, Math.round(long / 17));
  const place = (q: Pt[], i: number): Pt[] => q.map(([u, v]) => (flat ? [x + (i + 0.5) * (long / n) + u, y + t / 2 + v] : [x + t / 2 + v, y + (i + 0.5) * (long / n) + u]));
  const holes = Array.from({ length: n }, (_, i) => place(sataMouth(long / n, t).hole, i));
  return [
    [`${c}${PLASTIC}` as Bit[0], upright(box4(o), 0, z, holes)],
    [HOLLOW, slab(x + 0.6, x + a - 0.6, y + 0.6, y + b - 0.6, 0, 2)],
    ...holes.map((_, i): Bit => [`#26262a${PLASTIC}`, upright(place(sataMouth(long / n, t).tongue, i), 2, z - 1)]),
  ];
}

// ----- rear ports -----

/** How far the ports' metal shells stand out of the plate they come through. */
export const PORT_OUT = 1.6;
/** Turns a shape drawn in (down the board, off it) and pushed out along +z to face the rear. */
const REAR = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0));

const cut = ([a, b, c, d]: [number, number, number, number], r: [number, number, number, number]): Pt[] =>
  // Corners cut off, from the first one round.
  [[a + r[0], b], [c - r[1], b], [c, b + r[1]], [c, d - r[2]], [c - r[2], d], [a + r[3], d], [a, d - r[3]], [a, b + r[0]]];

/**
 * The board's rear ports as seen from behind the case: shells, their dark insides and what is in them. `seen`: their
 * picture lies behind them (boards/rear/), so only the shells that stand out are drawn, and it shows what is inside.
 */
export function rearPorts(ports: MoboPort[], seen = false): Bit[] {
  const out: Bit[] = [];
  const add = (m: Bit[0], p: Pt[], from: number, to: number, hole?: Pt[]) => {
    if (seen && !hole) return;
    const s = new THREE.Shape(ring(p));
    if (hole) s.holes = [new THREE.Path(ring(hole))];
    out.push([m, new THREE.ExtrudeGeometry(s, { depth: to - from, bevelEnabled: false }).applyMatrix4(REAR).translate(PORT_OUT - from, 0, 0)]);
  };
  for (const p of ports) {
    const [y0, y1, z0, z1] = [p.y, p.y + p.h, p.z0, p.z1];
    const [cy, cz] = [(y0 + y1) / 2, (z0 + z1) / 2];
    const [w, h] = [y1 - y0, z1 - z0];
    const r = Math.min(w, h) / 2;
    const inner = `${p.c ?? '#1a1a1c'}:0.05:0.5` as Bit[0];
    const lying = w >= h;
    /** A bar along the port's long side, `across` of the way over. */
    const bar = (end: number, across: number, thick: number): Pt[] => {
      const v = (lying ? z0 : y0) + across * (lying ? h : w);
      return lying ? [[y0 + end, v - thick / 2], [y1 - end, v - thick / 2], [y1 - end, v + thick / 2], [y0 + end, v + thick / 2]] : [[v - thick / 2, z0 + end], [v + thick / 2, z0 + end], [v + thick / 2, z1 - end], [v - thick / 2, z1 - end]];
    };
    const shell = (outer: Pt[], mouth: Pt[], m: Bit[0] = STEEL) => {
      add(m, outer, 0, PORT_OUT, mouth);
      add(HOLLOW, mouth, 0, 0.1);
    };
    const boxed = (r0: [number, number, number, number], t = 0.7) => {
      const f = r0.map((v) => Math.max(0.05, v - t * 0.4)) as typeof r0;
      return [cut([y0, z0, y1, z1], r0), cut([y0 + t, z0 + t, y1 - t, z1 - t], f)] as const;
    };
    if (/usb-?c|thunderbolt|usb4/i.test(p.t)) {
      const c = r * 0.62;
      shell(...boxed([c, c, c, c], 0.5));
      add(`#2a2a2e${PLASTIC}`, bar(r, 0.5, 0.7), 0.1, 1.2);
    } else if (/usb/i.test(p.t)) {
      shell(...boxed([0.2, 0.2, 0.2, 0.2], 0.6));
      add(inner, bar(1.3, 0.64, 1.9), 0.1, 1.2);
    } else if (/hdmi/i.test(p.t)) {
      const c = Math.min(w, h) * 0.32;
      shell(...boxed(lying ? [c, c, 0.2, 0.2] : [c, 0.2, 0.2, c]));
      add(`#2a2a2e${PLASTIC}`, bar(2.4, 0.5, 1.2), 0.1, 1.2);
    } else if (/dp|displayport/i.test(p.t)) {
      shell(...boxed([Math.min(w, h) * 0.4, 0.2, 0.2, 0.2]));
      add(`#2a2a2e${PLASTIC}`, bar(2, 0.5, 1.2), 0.1, 1.2);
    } else if (/lan/i.test(p.t)) {
      // The clip's notch is on the board's side; gold contacts opposite.
      const n = Math.min(2.6, h * 0.2);
      shell(boxed([0.2, 0.2, 0.2, 0.2])[0], [[y0 + 1.3, z0 + 1 + n], [cy - 3, z0 + 1 + n], [cy - 3, z0 + 1], [cy + 3, z0 + 1], [cy + 3, z0 + 1 + n], [y1 - 1.3, z0 + 1 + n], [y1 - 1.3, z1 - 1.4], [y0 + 1.3, z1 - 1.4]]);
      for (let i = 0; i < 8; i++) add(GOLD, square(cy + (i - 3.5) * 1.05, z1 - 3, 0.28), 0.1, 1);
      for (const [y, c] of [[y0 + 2.6, '#3f9a4a'], [y1 - 2.6, '#c08a2a']] as const) add(`${c}:0:0.4`, cut([y - 1.1, z0 + 0.4, y + 1.1, z0 + 1.6], [0.1, 0.1, 0.1, 0.1]), 0, PORT_OUT - 0.02);
    } else if (/wifi|antenna/i.test(p.t)) {
      // The newer clip-on aerial plug is one wide socket; screw-on ones are a brass thread each.
      if (Math.abs(w - h) > 3) {
        const c = r * 0.9;
        shell(...boxed([c, c, c, c], 1.1), `#1a1a1c${PLASTIC}`);
        for (const e of [-1, 1]) add(STEEL, lying ? circle(cy + (e * w) / 4, cz, 1.1, 10) : circle(cy, cz + (e * h) / 4, 1.1, 10), 0.1, 1.2);
        continue;
      }
      add(GOLD, circle(cy, cz, r * 0.86, 18), 0, PORT_OUT, circle(cy, cz, r * 0.62, 18));
      add(`#e8e2d2${PLASTIC}`, circle(cy, cz, r * 0.62, 18), 0, 0.6);
      add(GOLD, circle(cy, cz, r * 0.16, 8), 0.6, 1.4);
    } else if (/audio|jack|ps\/?2/i.test(p.t)) {
      const big = /ps/i.test(p.t);
      shell(circle(cy, cz, r, 20), circle(cy, cz, r * (big ? 0.8 : 0.5), 20), inner);
      if (big) for (let i = 0; i < 6; i++) add(HOLLOW, circle(cy + r * 0.45 * Math.cos(i), cz + r * 0.45 * Math.sin(i), 0.5, 6), 0.1, 0.12);
    } else if (/button/i.test(p.t)) {
      add(STEEL, circle(cy, cz, r + 0.5, 16), 0, 0.3);
      add(inner, circle(cy, cz, r * 0.85, 16), 0.3, 1.1);
    } else if (/spdif/i.test(p.t)) {
      shell(...boxed([1, 1, 0.2, 0.2], 1.4), `#1a1a1c${PLASTIC}`);
      add(`#3a1416:0:0.3`, square(cy, cz, r * 0.4), 0.1, 0.6);
    } else {
      // VGA and DVI: a wide socket with its face in plastic.
      const c = Math.min(w, h) * 0.2;
      shell(...boxed([c, c, c, c]));
      add(/vga/i.test(p.t) ? `#2a4fa8${PLASTIC}` : `#e4e4e2${PLASTIC}`, cut([y0 + 1.4, z0 + 1.4, y1 - 1.4, z1 - 1.4], [c, c, c, c]), 0.1, 0.9);
    }
  }
  return out;
}

// ----- underside -----

/**
 * What the underside shows, painted from what is on top: a solder joint under every pin that goes through the board and
 * the tinned ring round every screw hole. Makers publish no photos of most undersides, so it carries no other print.
 */
export function underside(L: MoboLayout, w: number, h: number, holes: readonly (readonly [number, number])[]): HTMLCanvasElement {
  const px = 5;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * px);
  cv.height = Math.round(h * px);
  const g = cv.getContext('2d');
  if (!g) return cv;
  g.fillStyle = L.pcb;
  g.fillRect(0, 0, cv.width, cv.height);
  // The front's colour is read among bright parts and print; the bare board is a shade darker.
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.fillRect(0, 0, cv.width, cv.height);
  const dot = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x * px, y * px, r * px, 0, Math.PI * 2);
    g.fill();
  };
  const joint = (x: number, y: number, r = 0.85) => {
    dot(x, y, r, '#7f8288');
    dot(x - r * 0.2, y - r * 0.2, r * 0.55, '#c9ccd1');
  };
  for (const o of L.boxes) for (const [x, y] of pinsOf(o)) joint(x, y, plugKind(o) === 'power' ? 1.3 : 0.75);
  for (const s of L.slots) {
    const n = s.s === 16 ? 82 : s.s === 4 ? 32 : 18;
    for (let i = 0; i < n; i++) for (const v of [-1, 1]) joint(s.x + 2 + i + (i > 10 ? 2 : 0), s.y + v * (i % 2 ? 1.3 : 3), 0.4);
  }
  for (const x of L.dimm) for (let y = L.dimmY[0] + 2; y < L.dimmY[1] - 1; y += 1.7) for (const v of [-1, 1]) joint(x + v * (Math.round(y / 1.7) % 2 ? 1.1 : 2.4), y, 0.38);
  for (const [x, y, r] of L.rounds) if (r < 6) for (const v of [-1.2, 1.2]) joint(x + v, y, 0.7);
  for (const p of L.ports ?? []) for (const x of [6, 9, 14]) for (const v of [0.25, 0.75]) joint(x, p.y + p.h * v, 0.75);
  for (const [x, y] of holes) dot(x, y, 4, '#a9acb2');
  return cv;
}
