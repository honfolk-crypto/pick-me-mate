/**
 * InWin's A1 Prime: a small Mini-ITX tower on a base of smoked plastic with lights in it, a pane of glass for a roof, and a
 * power supply of its own lying across the front of the case, above the side fan. Read off InWin's straight-on pictures of
 * both sides opened, and its photos of the back, the far side and the roof laid flat. The motherboard's screws set the scale
 * inside. Sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import { star } from './caseInwin127';
import { mark } from './caseInwinN515';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { screw } from './casePa602';
import { glassPanel, ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import type * as THREE from 'three';

type Pt = [number, number];
const [D, W, H] = [343, 210, 273];
/** The roof's thickness, where the body ends and the base starts, the floor inside, and how round the upright corners are. */
const [ROOF, BODY, FLOOR, BEND] = [3.5, 231, 226, 9.5];
const HEX: Pattern = { k: 'hex', p: 12.6, open: 0.76 };
const COMB: Pattern = { k: 'hex', p: 29, open: 0.76 };
const at = (xs: number[], ys: number[]): Pt[] => xs.flatMap((x) => ys.map((y): Pt => [x, y]));
/** The middle of the fan beside the board, and of the one at the back [mm from the far side, mm down]. */
const [SIDE, REAR]: [Pt, Pt] = [[258.7, 162], [132.5, 88.5]];
const circle = ([x, y]: Pt, r: number, n = 32): Pt[] => Array.from({ length: n }, (_, i): Pt => [x + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)]);

export const A1P_TRAY: TrayDetails = {
  open: [
    { r: [48.2, 5.7, 98.1, 22.2], rad: 3 },
    { r: [174.9, 117.2, 192.9, 162.3], rad: 6 },
    { r: [140, 183.2, 174.9, 200.7], rad: 6 },
    { r: [25.8, 170.6, 53.9, 193.7], rad: 4 },
  ],
  cuts: [
    { pts: [[43.1, 43.9], [46.4, 40.5], [142, 40.5], [152.4, 52.3], [152.4, 89.5], [142.6, 93.7], [142.6, 134], [152.4, 141.3], [152.4, 175.3], [116.7, 175.9], [93.5, 154.9], [46.4, 154.9], [43.1, 151.8]] },
    { r: [180, 12, 326, 96], rad: 2 },
    { pts: circle(SIDE, 57.5) },
    ...([[183.1, 180.6, 187, 200.2], [183.1, 205.5, 187, 219.8], [191.6, 168.8, 195.3, 181.9], [165.8, 151.8, 168.9, 162.8], [41.8, 206.2, 44.9, 216.7], [25.8, 197.6, 33.5, 223.8]] as Rect[]).map((r): Hole => ({ r, rad: 1.4 })),
    ...at([SIDE[0] - 52.5, SIDE[0] + 52.5], [SIDE[1] - 52.5, SIDE[1] + 52.5]).map((c): Hole => ({ c, rad: 2.2 })),
  ],
  taps: [[25, 34], [162.7, 212], [37.4, 73.3], [37.4, 157], [186, 105.2]],
};

/** The four upright corners, as quarters of a tube standing between two heights. */
function corners(k: CaseKit, v0: number, v1: number, thick: number, m: THREE.Material, out = 0) {
  for (const front of [true, false])
    for (const glass of [true, false]) {
      const arc = (r: number): Pt[] =>
        Array.from({ length: 7 }, (_, i): Pt => {
          const t = (i * Math.PI) / 12;
          const [a, b] = [BEND - r * Math.cos(t), BEND - r * Math.sin(t)];
          return [front ? D - a : a, glass ? W - b : b];
        });
      k.plate('top', [...arc(BEND + out), ...arc(BEND + out - thick).reverse()], -v1, -v0, m);
    }
}
/** One side of the base, `l` long: cut back along the top in the middle, and underneath between the feet. */
const skirt = (l: number, t0: number, t1: number, f0: number, f1: number): Pt[] => [
  [BEND, BODY], [t0, BODY], [t0 + 7, BODY + 8], [l - t1 - 7, BODY + 8], [l - t1, BODY], [l - BEND, BODY],
  [l - BEND, H - 0.4], [l - f1, H - 0.4], [l - f1 - 12, H - 13], [f0 + 12, H - 13], [f0, H - 0.4], [BEND, H - 0.4],
];
/** The far panel's vent: parts of the sides of a field of six-sided cells, three together like a Y. */
const vent = (): Hole[] => {
  const p = 30.6;
  const side = p / Math.sqrt(3);
  const out: Hole[] = [];
  for (let c = 0; c < 5; c++)
    for (let j = -1; j < 6; j++) {
      const low = c % 2 === 0;
      const v = (low ? 73.5 : 58.2) + j * p;
      const last = low ? 4 : 5;
      const [top, foot] = [j < 0, j === last];
      if (j > last || (!low && (top || foot)) || (c === 0 && (top || foot))) continue;
      out.push({ pts: star(28.6 + c * side * 1.54, v, c === 0 ? [60, 300] : top ? [60, 180] : foot ? [180, 300] : [60, 180, 300], side * 0.86, 5) });
    }
  return out;
};

const style: CaseStyle = {
  front1: D - 11,
  trayEnd: 331,
  trayPast: 1,
  inner: '#1c1d20',
  back: {
    slots: 2,
    slotW: 95,
    covers: { k: 'round', p: 4.6, open: 0.42 },
    coverMat: 'dark',
    vent: HEX,
    ventPts: [[92, 33], [104, 30.6], [158, 30.6], [170, 35], [187.6, 65], [189, 91], [188, 115], [172, 144], [160, 150.6], [106, 150.6], [92, 144], [75, 119], [74.4, 55]],
    outline: [[BEND, ROOF], [W - BEND, ROOF], [W - BEND, BODY], [BEND, BODY]],
  },
  tray: {},
  shroud: { top: [], side: [] },
  front(k) {
    const { m } = k;
    // One plain sheet, bent round to the sides at both edges.
    k.plate('front', [BEND, ROOF, W - BEND, BODY], -1.4, 0, m.shell);
    corners(k, ROOF, BODY, 1.4, m.shell);
    k.text('front', 'InWin', 107, 34, 13, 0.1, { color: '#c9ccd2', weight: 800, spacing: 0.24 });
  },
  top(k, _L, o) {
    const { m } = k;
    // The roof is a pane with round corners. A plate of brushed metal at the front of its far edge has the button and ports.
    const r = 11;
    const turn = (x: number, z: number, a0: number): Pt[] => [0, 1, 2, 3, 4, 5].map((i): Pt => [x + r * Math.cos(a0 + (i * Math.PI) / 10), z + r * Math.sin(a0 + (i * Math.PI) / 10)]);
    const plan = (e: number): Pt[] => [...turn(D - r - e, W - r - e, 0), ...turn(r + e, W - r - e, Math.PI / 2), ...turn(r + e, r + e, Math.PI), ...turn(D - r - e, r + e, 1.5 * Math.PI)];
    k.plate('top', plan(1.6), -ROOF - 1, -ROOF, m.shell);
    k.plate('top', plan(0.6), -ROOF, -ROOF + 0.7, m.dark);
    const pane = o.colour === 'White' ? k.paint('#eceef0', { roughness: 0.14 }) : o.colour === 'Pink' ? k.paint('#efb9c4', { roughness: 0.2 }) : k.paint('#0b0d11', { roughness: 0.08 });
    k.plate('top', plan(0), -ROOF + 0.7, 0, pane);
    const alu = k.paint('#b9bcc1', { metalness: 0.75, roughness: 0.4 });
    k.plate('top', [[174, 0.2], [195, 36.6], [198.6, 40.4], [202, 41.4], [D + 0.1, 41.4], ...turn(D - r, r, 1.5 * Math.PI).reverse()], -ROOF + 0.9, 0.25, alu);
    const z = 20.5;
    ports(k, 'top', 'u', z, [['jack', 228.5], ['jack', 244], ['usb', 262.4], ['usb', 283.6]], 0.25);
    for (const x of [297.2, 306]) k.disc('top', x, z - 1.4, 0.7, 0.25, 0.3, m.dark);
    k.ring('top', 319.4, z, 7.6, 0.5, 0.25, m.dark);
    k.disc('top', 319.4, z, 7.1, 0.25, 1.1, alu, 6.8);
    // The name, in the same metal.
    const p = (list: number[]): Pt[] => list.reduce<Pt[]>((n, v, i) => (i % 2 ? n : [...n, [list[i + 1]! / 4 - 4, 214 - v / 4]]), []);
    k.plate('top', p([315, 705, 432, 540, 460, 540, 460, 637, 389, 637, 341, 705]), 0, 0.12, alu, [{ pts: p([434, 566, 434, 613, 402, 613]) }]);
    k.plate('top', p([490, 540, 525, 540, 525, 637, 499, 637, 499, 562, 490, 562]), 0, 0.12, alu);
    k.text('top', 'Prime', 164, 93.5, 11.5, 0.12, { color: '#b9bcc1', weight: 500, turn: Math.PI / 2 });
  },
  bottom(k, _L, o) {
    const { m } = k;
    // The floor, with large six-sided holes over the two fans under it.
    const net: Rect = [47, 36, 299, 164];
    const up = FLOOR - k.floor;
    k.plate('bottom', [1.4, 1.4, D - 1.4, W - 1.4], up - 1.2, up, m.shell, [{ r: net, rad: 3 }]);
    k.mesh('bottom', net, up - 0.6, COMB, [], 3, m.shell);
    // The base: a skirt of smoked plastic, open along its upper edge and between its feet.
    const smoke = k.paint('#5b4d42', { transparent: true, opacity: 0.42, roughness: 0.12, depthWrite: false });
    const front = skirt(W, 42, 40, 44, 40);
    k.plate('front', front, -3.4, -0.4, smoke);
    // Its back has a notch for the mains socket.
    k.plate('back', [[BEND, BODY], [36, BODY], [43, BODY + 8], [72, BODY + 8], [72, H - 13], [49, H - 13], [37, H - 0.4], [BEND, H - 0.4]], -3.4, -0.4, smoke);
    k.plate('back', [[122, BODY + 8], [154, BODY + 8], [161, BODY], [W - BEND, BODY], [W - BEND, H - 0.4], [165, H - 0.4], [153, H - 13], [122, H - 13]], -3.4, -0.4, smoke);
    k.plate('side', skirt(D, 42, 49, 35, 30), -3.4, -0.4, smoke);
    k.plate('far', skirt(D, 49, 42, 30, 35), -3.4, -0.4, smoke);
    corners(k, BODY, H - 0.4, 3, smoke, -0.4);
    // A foot in each corner, a slanted web of the same plastic.
    for (const [x, z] of at([5, D - 5], [5, W - 5])) {
      const [sx, sz] = [x < 100 ? 1 : -1, z < 100 ? 1 : -1];
      k.plate('bottom', [[x, z], [x + 24 * sx, z], [x, z + 24 * sz]], H - k.floor - 3, H - k.floor - 1.2, smoke);
      k.box('bottom', [Math.min(x + 3 * sx, x + 13 * sx), Math.min(z + 3 * sz, z + 13 * sz), Math.max(x + 3 * sx, x + 13 * sx), Math.max(z + 3 * sz, z + 13 * sz)], H - k.floor - 1.2, H - k.floor, m.rubber);
    }
    // Inside it a tub that carries the lights in two lines all round, with the fans' filter for a lid.
    const [x0, x1, z0, z1] = [24, D - 22, 21, W - 21];
    const lit = o.light();
    const tub = (e: number, d0: number, d1: number, mat: THREE.Material) => {
      const [a, b, c, d] = [x0 + e, z0 + e, x1 - e, z1 - e];
      k.plate('bottom', [a, b, c, d], d0, d1, mat, [{ r: [a + 2, b + 2, c - 2, d - 2], rad: 12 }], 14);
    };
    tub(1, 0, 9, m.dark);
    tub(-1, 9, 12.4, lit);
    tub(0, 12.4, 22, k.paint('#6a5a4e', { transparent: true, opacity: 0.55, roughness: 0.15, depthWrite: false }));
    tub(-1, 22, 25, lit);
    tub(1, 25, 29, m.dark);
    k.plate('bottom', [x0 + 3, z0 + 3, x1 - 3, z1 - 3], 27.6, 29, m.dark, [172 - 62, 172 + 62].map((x): Hole => ({ pts: circle([x, W / 2 - 5], 55) })), 12);
    k.mesh('bottom', [40, 40, 304, 160], 27.2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.dark);
  },
  sides(k, _L, o) {
    const { m } = k;
    const pink = o.colour === 'Pink';
    const black = k.paint('#17181b', { roughness: 0.5 });
    const trim = pink ? k.paint('#f1efef', { roughness: 0.4 }) : black;
    for (const f of ['side', 'far'] as const) {
      const far = f === 'far';
      const x = (a: number) => (far ? D - a : a);
      const r = (a: number, b: number, c: number, e: number): Rect => (far ? [D - c, b, D - a, e] : [a, b, c, e]);
      // The body's edge above and below the panel, and the frame the panel lies on.
      k.plate(f, r(BEND, ROOF, D - BEND, BODY), -1.4, 0, m.shell, [{ r: r(10, 14, 332.4, 218.4) }]);
      const e = -4;
      const rail: Pt[] = [[10, 14], [332.4, 14], [332.4, 35.4], [286, 35.4], [270, 20], [71.7, 20], [55.2, 35.4], [10, 35.4]];
      const low: Pt[] = [[10, 199.4], [34.9, 199.4], [49.4, 212.6], [293.6, 212.6], [307, 199.4], [332.4, 199.4], [332.4, 218.4], [10, 218.4]];
      const slot: Hole = { pts: ([[29.5, 15.4], [42.6, 15.4], [42.6, 21.4], [40.6, 26], [36, 27.8], [31.4, 26], [29.5, 21.4]] as Pt[]).map(([a, b]): Pt => [x(a), b]) };
      k.plate(f, rail.map(([a, b]): Pt => [x(a), b]), e - 1.2, e, m.shell, [slot, ...([[55.2, 23.8, 4.2], [287.4, 23.8, 3.8], [308.7, 23.8, 1.6], [49.4, 32, 1.4], [293.6, 32, 1.4]] as const).map(([a, b, q]): Hole => ({ c: [x(a), b], rad: q }))]);
      k.plate(f, low.map(([a, b]): Pt => [x(a), b]), e - 1.2, e, m.shell);
      k.plate(f, r(10, 35.4, 17, 199.4), e - 1.2, e, m.shell);
      k.plate(f, r(320.7, 35.4, 332.4, 199.4), e - 1.2, e, m.shell);
      for (const [a, b] of [[27, 32.2], [315.9, 31.8], [27, 205], [316, 204.4], [326, 44], [326, 81]] as Pt[]) screw(k, f, x(a), b, e, 1.8);
      if (far) {
        // The far panel: plain steel with a vent beside the fan, and two black knobs.
        k.plate('far', r(10.3, 14.3, 332.1, 218.1), -1.2, 0, m.shell, vent());
        for (const a of [39, 291.4]) {
          k.disc('far', x(a), 24, 3, 0, 2, black);
          k.disc('far', x(a), 24, 7.4, 2, 7, black, 7.1);
        }
        continue;
      }
      if (o.open) continue;
      // The glass: a painted band along its upper and lower edges, and two flat knobs with InWin's mark.
      glassPanel(k, 'side', [10.3, 14.3, 332.1, 218.1], -3.4, 0, [1.6, 21.8, 2.4, 22.8], 1, trim);
      for (const a of [53.7, 289]) {
        k.disc('side', a, 21, 9.3, 0, 6.8, trim, 9);
        mark(k, 'side', a - 6.4, 17.8, 12.8, 6.8, k.paint(pink ? '#d9d5d6' : '#3a3c42'));
      }
    }
  },
  inside(k, _L, o) {
    const { m } = k;
    const z = k.trayZ;
    const pink = o.colour === 'Pink';
    const trim = pink ? k.paint('#f1efef', { roughness: 0.4 }) : k.paint('#222327', { roughness: 0.55 });
    // The cover in front of the power supply: a plate with InWin's mark, folded back at its rear edge and underneath.
    const [a, e] = [164.5, 325.5];
    k.plate('side', [a, 20.4, e, 101.8], -7, -5.8, trim, [], 1);
    k.box('side', [a, 20.4, a + 1.2, 101.8], -24, -7, trim);
    k.box('side', [a, 100.6, e, 101.8], -24, -7, trim);
    mark(k, 'side', 263, 62, 46, -5.8, k.paint(pink ? '#e2dedf' : '#101114'));
    k.ring('side', 205.6, 94, 4, 0.5, -5.8, m.dark);
    screw(k, 'side', 205.6, 94, -5.8, 2.6);
    // The shelf the power supply lies on, open under its fan.
    k.plate('top', [176, z + 2, 330, W - 14], -100, -98.8, k.m.inner, [{ pts: circle([252, 105], 60) }]);
    // Two plates for small drives behind the tray, seen through its opening.
    for (const y of [40.5, 122.5]) {
      const r: Rect = [44.9, y, 152.4, y + 68];
      k.plate('tray', r, -4.2, -3, trim, [], 2);
      mark(k, 'tray', r[0] + 32, y + 24, 36, -3, k.paint(pink ? '#e2dedf' : '#303238'));
      for (const [u, v] of at([r[0] + 12, r[2] - 20], [y + 4.6, y + 62])) (k.disc('tray', u, v, 4.6, -3, -2, trim, 4.2), k.disc('tray', u, v, 1.7, -2, -1.8, m.dark));
      for (const u of [r[0] + 12, r[2] - 20]) k.disc('tray', u, y + 33, 2.8, -3, -2.8, m.dark);
    }
    // The bar for a heavy card, on the tray under the board.
    if (!o.card) {
      k.plate('tray', [177.4, 188.4, 191.6, 212], 0, 2, k.m.inner, [], 5);
      k.box('tray', [105.1, 209.4, 190.4, 212.5], 0.4, 14, m.dark);
    }
    // On the back: the cover over the slots' screws, the mains socket under it, and the body's rivets.
    k.plate('back', [144, 164.6, 168, 215.6], 0, 1.2, m.shell, [], 1);
    k.box('back', [119.6, 164.6, 145.2, 218], 0, 8, m.shell);
    screw(k, 'back', 161.6, 193, 1.2, 3.4);
    k.box('back', [76, BODY - 0.6, 119, 262], -14, 1.6, m.dark);
    k.box('back', [82, 236, 112, 257], 1.6, 3.2, m.dark);
    k.plate('back', [[86, 239.4], [108, 239.4], [108, 250], [104, 254], [90, 254], [86, 250]], 3.2, 3.4, k.paint('#050506'));
    for (const [u, v] of [[97, 243], [91.6, 247.4], [102.4, 247.4]] as Pt[]) k.box('back', [u - 0.9, v - 2, u + 0.9, v + 2], 3.4, 5, m.metal);
    for (const [u, v] of [[12, 36], [12, 134], [187, 206]] as Pt[]) screw(k, 'back', u, v, 0, 1.8);
  },
};
export const A1_PRIME: CaseStyle = { ...style, versions: { Pink: { ...style, inner: 'shell', back: { ...style.back, coverMat: 'shell' } } } };
