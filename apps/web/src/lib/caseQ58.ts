/**
 * Lian Li's Q58, a 14 litre Mini-ITX case split across the middle on both sides: a glass door over a perforated one. The
 * motherboard hangs upside down on a wall down the middle, the graphics card stands on the other side of it. Read from
 * Lian Li's straight-on photos of the frame, back and front and the drawings in its manual; see docs/CASE_LOOKS.md. It is
 * drawn with its bracket for an SFX power supply. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { sandwichRiser } from './caseTerra';

type Pt = [number, number];
const D = 342;
const W = 170;
/** With its feet: the body is 250 mm tall. */
const H = 270;
const BODY = 250;
/** Where the glass doors end and the perforated ones start. */
const SEAM = 126;
/** A place on the wall in the photo of the frame, as the motherboard reads (turned over). */
const px = (x: number, y: number): Pt => [14 + (836 - x) / 2.407, H - 80.1 - (y - 226) / 2.388];
const box = (x0: number, y0: number, x1: number, y1: number): Rect => [px(x1, y1)[0], px(x1, y1)[1], px(x0, y0)[0], px(x0, y0)[1]];
/** A place on the back [from the far side, down], as the motherboard reads. */
const over = ([a, b, c, d]: Rect): Rect => [W - c, H - d, W - a, H - b];

export const Q58_TRAY: TrayDetails = {
  open: [
    { pts: ([[475, 283], [500, 258], [779, 258], [804, 283], [804, 545], [779, 570], [500, 570], [475, 545]] as Pt[]).map(([x, y]) => px(x, y)) },
    // Where the riser passes on its way down.
    { r: box(487, 593, 775, 617), rad: 1.5 },
  ],
  cuts: [
    { r: box(511, 229, 553, 246), rad: 1 },
    { r: box(757, 229, 801, 246), rad: 1 },
    // Slots for a 2.5 inch drive on the power supply's half.
    ...[217.9, 275.8].map((x): Hole => ({ r: [x - 1.2, H - 184, x + 1.2, H - 174], rad: 1.2 })),
  ],
  // The bracket's screws: a pair at each corner, for the two lengths of power supply.
  holes: [...[190.8, 304.5].flatMap((x) => [109, 118.5, 181, 191].map((y): [number, number, number] => [x, H - y, 1.8])), [217.9, H - 103.9, 1.8], [275.8, H - 103.9, 1.8]],
};

/** A slot cover's vents: two columns of short slots, their ends slanted, each a step below the other. */
const slant = (u: number): Hole[] =>
  Array.from({ length: 7 }, (_, i) => i).flatMap((i): Hole[] => {
    const v = 146 + i * 11.8;
    return [
      { pts: [[u - 3.8, v + 3], [u - 0.6, v], [u - 0.6, v + 5.6], [u - 3.8, v + 8.6]] },
      { pts: [[u + 0.6, v + 4.5], [u + 3.8, v + 1.5], [u + 3.8, v + 7.1], [u + 0.6, v + 10.1]] },
    ];
  });
const COVERS = [109.9, 130.8, 151.4];

/** A fan opening of the roof's bracket: wide between the corners that carry the screws, and long past them. */
const cross = (x0: number, x1: number, a: number, b: number): Pt[] => [
  [a, 27.3], [b, 27.3], [b, 48], [b + 5, 53], [x1, 53], [x1, 117], [b + 5, 117], [b, 122], [b, 142.7], [a, 142.7], [a, 122], [a - 5, 117], [x0, 117], [x0, 53], [a - 5, 53], [a, 48],
];
/** The slots a fan is screwed through: three rows on each side, in three groups. */
const FAN_SLOTS: Hole[] = [-63, -53, -42.5, 42.5, 53, 63].flatMap((q) => [[21.3, 60.2], [132.3, 188.5], [261.4, 312.6]].map(([a, b]): Hole => ({ r: [a!, 82.6 + q, b!, 87.4 + q], rad: 2.4 })));

export const Q58: CaseStyle = {
  front1: D - 5,
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: [[1, H - BODY], [W - 1, H - BODY], [W - 1, H - 1.5], [1, H - 1.5]],
    cuts: [
      { r: over([93.9, 114.7, 161.9, 246]), rad: 3.5 },
      { r: over([52.6, 36.4, 117.7, 47]), rad: 0.5 },
      ...[[91.6, 93.5], [91.6, 246.5], [9.5, 243], [30.5, 22.5], [140.5, 22.5]].map(([u, v]): Hole => ({ c: [W - u!, H - v!], rad: 1.3 })),
    ],
  },
  tray: {
    outline: [[3, H - 245], [172.5, H - 245], [172.5, H - 196], [309, H - 196], [309, H - 95], [172.5, H - 95], [172.5, H - 74.3], [163, H - 74.3], [163, H - 69.5], [153, H - 69.5], [153, H - 74.3], [3, H - 74.3]],
  },
  front(k, _L, { white }) {
    const { m } = k;
    // Two aluminium plates in black, sand-blasted over brushed; one painted white.
    const low = white ? m.shell : k.paint('#1d1e21', { roughness: 0.42, metalness: 0.55 });
    k.box('front', [0.3, 0.3, W - 0.3, SEAM], -5, 0, m.shell);
    k.box('front', [0.3, white ? SEAM : SEAM + 0.3, W - 0.3, BODY], -5, 0, low);
    k.disc('front', 22.5, 164, 5.9, 0, 0.1, m.dark);
    k.disc('front', 22.5, 164, 5.5, 0.1, 0.8, low);
    k.disc('front', 22.5, 164, 0.5, 0.8, 0.9, m.logo);
    ports(k, 'front', 'v', 22.5, [['jack', 180], ['c', 195.6], ['usb', 216.6]], 0);
  },
  top(k) {
    const { m } = k;
    const r: Rect = [14, 12, D - 12, W - 12];
    k.plate('top', [0.5, 0.5, D - 5, W - 0.5], -1.5, 0, m.shell, [{ r }]);
    k.mesh('top', r, -0.7, { k: 'round', p: 6.4, open: 0.42 });
    // The fan bracket under it: slots in three rows for the screws, a bar between the two fans.
    k.plate('top', [[20, 11.5], [314, 11.5], [318.5, 16], [318.5, 154], [314, 158.5], [20, 158.5], [15.5, 154], [15.5, 16]], -6.6, -5.4, m.inner, [
      { pts: cross(18.4, 163.5, 62.3, 130.2) }, { pts: cross(168.3, 315.6, 190.6, 259.3) }, ...FAN_SLOTS,
    ]);
    for (const z of [11.5, 157.3]) k.box('top', [20, z, 314, z + 1.2], -18, -6.6, m.inner);
  },
  bottom(k) {
    const { m } = k;
    const slots = ([x0, z0, x1, z1]: Rect, row: number): Hole[] =>
      Array.from({ length: Math.floor((z1 - z0) / row) }, (_, i) => i).flatMap((i) => {
        const z = z0 + (i + 0.5) * row;
        const n = Math.round((x1 - x0) / 21);
        const p = (x1 - x0) / n;
        // Every other row half a step over, its ends cut short.
        return Array.from({ length: n + (i % 2) }, (_, j): Hole => {
          const a = Math.max(x0, x0 + j * p - (i % 2 ? p / 2 : 0) + 1.6);
          return { r: [a, z - 1.5, Math.min(x1, x0 + (j + 1) * p - (i % 2 ? p / 2 : 0) - 1.6), z + 1.5], rad: 1.45 };
        });
      });
    // The floor, with a drop-in tray for a fan or a drive under the power supply.
    k.plate('bottom', [2, 2, D - 5, W - 2], -1.2, 0, m.inner, [{ r: [178, 21, 306, 148] }, ...slots([36, 30, 166, 140], 7.8)]);
    k.plate('bottom', [176, 19, 308, 150], 5.4, 6.6, m.inner, slots([188, 30, 296, 139], 7.8));
    k.box('bottom', [176, 19, 177.2, 150], -1, 5.4, m.inner);
    k.box('bottom', [306.8, 19, 308, 150], -1, 5.4, m.inner);
    k.box('bottom', [176, 19, 308, 20.2], -1, 5.4, m.inner);
    k.box('bottom', [176, 148.8, 308, 150], -1, 5.4, m.inner);
    k.plate('bottom', [162, 77, 176, 93], 0, 1.2, m.inner, [], 1);
    k.disc('bottom', 169, 85, 4.6, 1.2, 8, m.dark);
    // Four feet, wider at the top.
    for (const [a, b] of [[13, 52], [D - 54, D - 13]] as Pt[]) for (const z of [11.6, W - 30.5]) {
      k.taper('bottom', [a, z, b, z + 18.9], [a < 100 ? a + 1.5 : a + 4, z + 2, a < 100 ? b - 4 : b - 1.5, z + 16.9], 0, 18.6, m.inner);
      k.box('bottom', [a + 4, z + 2.4, b - 4, z + 16.5], 18.6, 20, m.rubber);
    }
  },
  sides(k, L, { open }) {
    const { m } = k;
    for (const f of ['side', 'far'] as const) {
      const r = (x0: number, y0: number, x1: number, y1: number): Rect => (f === 'side' ? [x0, y0, x1, y1] : [D - x1, y0, D - x0, y1]);
      const u = (x: number) => (f === 'side' ? x : D - x);
      if (!open) {
        const glass = r(0.5, 1.8, D - 5.3, SEAM - 0.4);
        k.plate(f, glass, -3, 0, m.glass);
        k.plate(f, glass, -3.5, -3.1, m.frit, [{ r: r(15.5, 24, D - 20, SEAM - 2) }]);
        const g = r(0.5, SEAM + 0.4, D - 5.3, BODY);
        const field = r(4, SEAM + 4, D - 8.8, BODY - 4);
        k.plate(f, g, -1.4, 0, m.shell, [{ r: field }]);
        k.mesh(f, field, -0.6, { k: 'round', p: 3, open: 0.42 });
      }
      // The frame the doors close on: rails, uprights, their magnets and screws.
      const e = -5;
      k.box(f, r(1.5, 2.3, D - 5, 18.9), e - 1.2, e, m.inner);
      k.box(f, r(1.5, 235.7, D - 5, BODY), e - 1.2, e, m.inner);
      const post = (x0: number, x1: number, slots: number[]) => k.plate(f, r(x0, 18.9, x1, 235.7), e - 1.2, e, m.inner, [
        ...[100.5, 144.8].map((v): Hole => ({ c: [u((x0 + x1) / 2), v], rad: 3.8 })),
        ...slots.map((v): Hole => ({ r: r((x0 + x1) / 2 - 2.6, v - 6.5, (x0 + x1) / 2 + 2.6, v + 6.5), rad: 0.6 })),
      ]);
      post(1.5, 14, [40, 180]);
      post(324.7, D - 5, []);
      for (const x of [7.7, 330.8]) {
        k.plate(f, r(x - 2.6, 117, x + 2.6, 128.6), e, e + 1, m.metal, [], 0.6);
        for (const v of [7, 27, 112.5, 133, 229, 243.5]) screw(k, f, u(x), v, e);
      }
      for (const x of [123.3, 207.6]) {
        k.plate(f, r(x - 7, 240.3, x + 7, 245.6), e, e + 0.6, m.dark, [], 0.8);
        k.box(f, r(x - 4, 241.3, x + 4, 244.6), e + 0.6, e + 1.4, m.metal);
      }
      for (const x of [57.8, 77.8, 88.6, 98.2, 241.9, 262, 274.7, 283.9]) screw(k, f, u(x), 243, e);
      for (const x of [88, 97, 274.7, 283.9]) screw(k, f, u(x), 10, e);
    }
    // The covers of the three slots, those a graphics card leaves, and the shelf they are screwed to.
    COVERS.forEach((c, i) => {
      if (L.taken && i >= L.taken[0] && i <= L.taken[1]) return;
      k.plate('back', [c - 9.3, 130, c + 9.3, 246], -1.2, -0.1, m.inner, slant(c));
      k.plate('back', [c - 6, 141, c + 6, 233], -0.1, 0.4, m.inner, [{ r: [c - 5.2, 141.8, c + 5.2, 232.2], rad: 1.5 }], 2);
    });
    k.box('back', [94.5, 129.4, 161.3, 130.8], -6, 5.4, m.inner);
    for (const c of COVERS) screw(k, 'top', 2 + k.rx - 5, c - 5, -129.4, 4.6);
    // A door over the hub for fans and lights, with Lian Li's name, and the tab under it.
    k.plate('back', [28.5, 27, 142.4, 58], 0, 0.6, m.inner, [{ r: [52.6, 36.4, 117.7, 47], rad: 0.5 }], 1);
    k.box('back', [52.6, 36.4, 117.7, 47], -1.2, -0.6, m.shell);
    k.text('back', 'LIAN LI', 85, 41.7, 6.6, -0.5, { weight: 900, spacing: 0.02 });
    k.plate('back', [[44.5, 58.6], [48, 58.6], [48, 62.5], [122.5, 62.5], [122.5, 58.6], [126, 58.6], [126, 66.2], [44.5, 66.2]], 0, 3, m.inner);
    k.plate('back', [44.5, 5.5, 125.6, 17.5], 0, 0.4, m.dark, [{ r: [46, 7, 124.1, 17.4], rad: 3 }], 4);
    // The roof's thumbscrew, and one at each top corner for the doors.
    for (const [a, b, q] of [[85, 11.2, 4.6], [10.8, 7.6, 5.4], [159.2, 7.6, 5.4]] as [number, number, number][]) {
      k.disc('back', a, b, q, 0, 5, m.dark, q - 0.4);
      k.disc('back', a, b, q * 0.45, 5, 5.1, m.metal);
    }
    // The power socket, lying flat, between its screws.
    k.plate('back', [118.6, 66.5, 150.8, 90.5], 0, 0.7, m.inner, [{ r: [120.6, 68.5, 148.8, 88.5], rad: 4 }], 5);
    k.plate('back', [120.6, 68.5, 148.8, 88.5], -1.5, 0.4, m.rubber, [{ pts: [[122.7, 86.5], [122.7, 76.5], [128.7, 70.5], [140.7, 70.5], [146.7, 76.5], [146.7, 86.5]] }], 4);
    k.box('back', [122.7, 70.5, 146.7, 86.5], -15, -13, m.dark);
    for (const [a, b] of [[134.7, 75.6], [127.9, 81], [141.5, 81]] as Pt[]) k.box('back', [a - 0.7, b - 2.2, a + 0.7, b + 2.2], -13, -1, m.metal);
    for (const a of [115, 154.6]) screw(k, 'back', a, 78.6, 0);
  },
  inside(k, _L, { white }) {
    const { m } = k;
    // The lead inside is white in the white case.
    const lead = white ? k.paint('#e4e6e9', { roughness: 0.6 }) : m.rubber;
    sandwichRiser(k, -6.6, -5.9, -24.5);
    // The hub behind its door.
    k.box('back', [30, 24, 141, 60], -5, -3.4, k.paint('#101114'));
    for (let i = 0; i < 8; i++) k.box('back', [36 + i * 12.6, 30, 44 + i * 12.6, 38], -12, -5, m.rubber);
    // The bracket round an SFX power supply: its sockets up, a grille over its fan.
    const z = 157.4 - k.trayZ;
    const top = H - 101.4;
    const near: Rect = [197, H - 198, 324, top];
    k.plate('tray', near, z, z + 1.2, m.inner, [
      { r: [293, H - 172, 304.5, H - 108], rad: 1.5 },
      ...Array.from({ length: 17 }, (_, i): Hole => {
        const x = 218 + i * 4.45;
        const h = Math.sqrt(Math.max(0, 41.5 ** 2 - (x - 253.6) ** 2));
        return { r: [x - 1.35, H - 147.5 - Math.max(24, h), x + 1.35, H - 147.5 + Math.max(24, h)], rad: 1.3 };
      }),
    ]);
    k.plate('tray', [294, H - 171, 303.5, H - 109], z + 0.2, z + 0.8, m.inner, [], 1);
    k.text('far', 'LIAN LI', D - 298.7, 140, 7.4, 157.4 + 0.9 - W, { weight: 900, spacing: 0.02, turn: Math.PI / 2, color: white ? '#8d9299' : '#c9ccd2' });
    for (const x of [207, 314]) for (const y of [111, 190]) (k.disc('tray', x, H - y, 3.2, z + 1.2, z + 2.4, m.inner), k.disc('tray', x, H - y, 1.3, z + 2.4, z + 2.5, m.dark));
    k.plate('top', [196, 11, 326, 81], -101.4, -100.2, m.inner, [{ r: [203, 13.5, 319, 74], rad: 1 }]);
    k.box('top', [196, 9, 326, 10.2], -107.8, -100.2, m.inner);
    // Clips for the leads along its side.
    k.box('tray', [195.4, H - 198, 196.6, top], z - 60, z + 1.2, m.inner);
    for (const y of [121, 157, 193]) k.box('tray', [180, H - y - 5, 195.4, H - y + 5], 20, 34, m.rubber);
    // The holder a 2.5 inch drive slides into, behind the front.
    k.plate('front', [33, 14, 137, 96], -20, -18.8, m.inner, [{ r: [62, 26, 108, 60], rad: 2 }], 4);
    k.box('front', [37, 18, 133, 92], -18.8, -8, m.inner);
    k.box('front', [62, 26, 108, 60], -18.8, -18.7, m.dark);
    k.plate('front', [50, 66, 120, 88], -21, -20, m.inner, [], 3);
    // The lead from the socket at the back to the power supply, its plug from above.
    const path: [number, number, number][] = [[18, 78.6, 134.7], [34, 78.6, 134], [70, 77, 118], [140, 74, 96], [215, 78, 74], [254, 86, 54], [270, 90, 45]];
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(([x, y, w]) => new THREE.Vector3(x, -y, w - W)), false, 'centripetal'), 60, 3.6, 10);
    k.put('side', g, lead);
    k.box('back', [122.7, 70.5, 146.7, 86.5], -34, -15, lead);
    k.box('top', [266, 34, 292, 54], -100.2, -83, lead);
  },
};

function screw(k: CaseKit, f: 'front' | 'back' | 'side' | 'far' | 'top', u: number, v: number, d: number, l = 0.8) {
  k.disc(f, u, v, 2.6, d, d + l, k.m.metal, 2.3);
  k.disc(f, u, v, 1.1, d + l, d + l + 0.1, k.m.dark);
}
