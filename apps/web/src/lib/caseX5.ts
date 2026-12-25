/**
 * Montech's X5 and X5M: a towering mesh front with nine pressed ribs in a bevelled frame with woven carbon at its foot, on a
 * plain steel body. The X5 has a mesh panel under its glass and three 140 mm fans, the smaller X5M glass all the way down and
 * three 120 mm ones. Read off a reviewer's photographs of both; sources and guesses in docs/CASE_LOOKS.md. All sizes in mm.
 */
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Pattern, Rect } from './caseKit';
import { line } from './casePa602';
import { glassPanel, ports, thumb } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { pill, screw } from './caseTr100';

type Pt = [number, number];
type P3 = [number, number, number];

const HEX: Pattern = { k: 'hex', p: 5.7, open: 0.6 };
/** 1.5 mm holes 2.25 mm apart (a reviewer's figures), a little coarser here so they stay visible. */
const MESH: Pattern = { k: 'round', p: 2.6, open: 0.33 };

export const X5_TRAY: TrayDetails = {
  open: [{ r: [43.9, 83.4, 230.6, 216.8], rad: 5 }],
  cuts: [
    { r: [44.3, 33.6, 109.2, 54.2], rad: 3.5 },
    { r: [163.7, 33.6, 228.7, 54.2], rad: 3.5 },
    { r: [45.5, 313.2, 109.9, 334.1], rad: 3.5 },
    { r: [164.7, 313.2, 229.4, 334.1], rad: 3.5 },
    { r: [257.6, 72.3, 278.5, 156.6], rad: 3.5 },
    { r: [257.6, 237.7, 278.8, 322.0], rad: 3.5 },
    { r: [305.1, 107.5, 326.3, 191.5], rad: 3.5 },
  ],
  tiesV: [[243.3, 57.4, 19], [243.3, 149.9, 19], [243.3, 242.8, 19], [243.3, 335.4, 19], [288.9, 57.4, 19], [288.9, 149.9, 19], [288.9, 242.8, 19], [288.9, 335.4, 19], [29.0, 58.0, 19], [29.0, 157.9, 19], [29.7, 257.4, 19], [336.2, 117.6, 19], [336.2, 181.0, 19]],
  tiesU: [[136.2, 53.3, 19], [67.1, 356.9, 19], [136.8, 356.9, 19], [206.5, 356.9, 19], [316.5, 352.5, 19]],
  taps: [[22.7, 273.9], [176.7, 273.9], [201.8, 283.7], [231.6, 283.7], [176.7, 294.1], [344.1, 269.7], [405.6, 269.7], [344.1, 345.8], [405.6, 345.8]],
  screws: [[308.9, 20.0], [397.3, 20.0], [42.0, 369.6], [161.5, 369.6], [281.0, 369.6], [400.5, 369.6]],
};

export const X5M_TRAY: TrayDetails = {
  open: [{ r: [41.9, 74.7, 205.4, 216.2], rad: 4 }],
  cuts: [
    { r: [37.6, 26.5, 105.4, 57.6], rad: 3.5 },
    { r: [181.1, 26.5, 249.0, 57.6], rad: 3.5 },
    { r: [344.7, 26.5, 412.6, 57.6], rad: 3.5 },
    { r: [255.1, 107.6, 284.7, 175.8], rad: 3.5 },
    { r: [255.1, 232.6, 284.7, 300.8], rad: 3.5 },
  ],
  tiesV: [[251.1, 81.9, 14], [285.1, 81.9, 14], [251.1, 204.7, 14], [285.1, 204.7, 14]],
  tiesU: [[131.9, 41.9, 14], [293.6, 41.9, 14], [45.4, 315.8, 14], [267.9, 315.8, 14]],
  taps: [[118.6, 66.2], [148.3, 66.2], [267.9, 66.2], [287.2, 66.2], [287.2, 223.0], [322.6, 14.0], [331.1, 14.0], [322.6, 20.1], [331.1, 20.1], [24.0, 288.0], [238.6, 288.0], [176.9, 268.3]],
  screws: [[50.1, 271.2], [43.6, 322.2], [157.6, 322.2], [271.1, 322.2], [385.4, 322.2]],
};

interface Size {
  D: number;
  W: number;
  H: number;
  /** The bottom of the steel body, where the feet start. */
  floor: number;
  /** Where the side panels end and the front starts. */
  seam: number;
  /** The board's top edge, and the power supply cover's top. */
  by: number;
  cover: number;
  slots: number;
  mini: boolean;
  /** The drilled part of the cover's top, and where its top and side end. */
  field: Rect;
  to: [number, number];
}

const both = (k: CaseKit, pts: P3[], m: Parameters<CaseKit['quad']>[1]) => (k.quad(pts, m), k.quad(pts, m, true));

function style(s: Size): CaseStyle {
  const { D, W, floor, seam, by, cover, mini } = s;
  const y0 = mini ? 22 : 25.8;
  const fan = mini ? 131 : 148;
  /** The first slot's middle, and the last one's lower edge. */
  const slot = by + 174.5;
  const last = slot + (s.slots - 1) * 20.32 + 10.5;
  return {
    front1: seam,
    trayEnd: seam - 4,
    inner: 'shell',
    back: {
      slots: s.slots,
      slotW: 104,
      covers: HEX,
      vent: HEX,
      ventPts: [[36.7, y0], [199.5, y0], [199.5, fan - 54], [196, fan - 54], [196, fan - 45], [199.5, fan - 45], [199.5, fan + 54], [93, fan + 54], [93, fan - 45], [96.5, fan - 45], [96.5, fan - 54], [93, fan - 54], [93, y0 + 23], [36.7, y0 + 23]],
      ventScrews: [[92.6, fan - 52.5], [200.6, fan - 52.5], [92.6, fan + 52.5], [200.6, fan + 52.5]],
      screws: [],
      areas: mini ? [] : [{ r: [187.7, 214, 203.4, 367], p: HEX }],
      outline: [[2, 4], [W - 2, 4], [W - 2, floor - 1], [2, floor - 1]],
    },
    tray: { bottom: cover - 1.5 },
    shroud: { edge: 4, top: [{ r: s.field, rad: 3 }], side: [] },
    shroudTo: s.to,
    front(k, _L, o) {
      const { m } = k;
      const foot = floor - 32;
      // In from the panel's outer edge: a flat rim, then a bevel down to the mesh.
      const ring = (a: number, c: number, top: number, low: number): Pt[] => [[a, top + c], [a + c, top], [W - a - c, top], [W - a, top + c], [W - a, low - c], [W - a - c, low], [a + c, low], [a, low - c]];
      const outer = ring(0.4, 11, 13, foot + 8);
      const inner = ring(12.4, 9, 24, foot - 7);
      const at = ([u, v]: Pt, d: number): P3 => [D + d, v, W - u];
      const carbon = o.white ? '#c9ccd2' : '#3b3d42';
      const weave: Pattern = { k: 'brick', p: 5, q: 3.4, open: 0.5 };
      outer.forEach((p, i) => {
        const j = (i + 1) % outer.length;
        // The bevel's lower corners shine; its lower edge is woven carbon.
        const mt = i === 5 ? k.paint(carbon, { roughness: 0.5 }) : i === 4 || i === 6 ? (o.white ? m.shell : k.paint('#8b8f96', { roughness: 0.35, metalness: 0.6 })) : m.shell;
        both(k, [at(p, -0.6), at(outer[j]!, -0.6), at(inner[j]!, -8), at(inner[i]!, -8)], mt);
      });
      // Nine ribs pressed into the mesh, each a ridge between two slanted faces.
      const [top, low, d, rise] = [24, foot - 7, -8, 3.4];
      const lines = Array.from({ length: 9 }, (_, i) => W / 2 + (i - 4) * 17.3);
      const polys: P3[][] = [[[12.4, top, d], [W - 12.4, top, d], [W - 12.4, top + 9, d], [12.4, top + 9, d]], [[12.4, low - 9, d], [W - 12.4, low - 9, d], [W - 12.4, low, d], [12.4, low, d]]];
      const strip = (a: number, da: number, b: number, db: number) => polys.push([[a, top + 9, da], [b, top + 9, db], [b, low - 9, db], [a, low - 9, da]]);
      let from = 12.4;
      for (const u of lines) {
        strip(from, d, u - 5, d);
        strip(u - 5, d, u - 1.6, d + rise);
        strip(u - 1.6, d + rise, u + 1.6, d + rise);
        strip(u + 1.6, d + rise, u + 5, d);
        from = u + 5;
      }
      strip(from, d, W - 12.4, d);
      k.facets('front', polys, MESH, inner, m.shell);
      // Its sides: sloping at the brow, cut back at the foot, with a woven patch in the lower corner.
      const prof: Pt[] = [[seam + 0.4, 0.8], [seam + 10, 0.2], [D - 0.6, 24], [D - 0.6, foot - 3], [seam + 0.4, floor]];
      const patch: Pt[] = [[D - 0.6, foot - 60], [D - 0.6, foot - 3], [seam + 0.8, floor - 0.4], [seam + 0.8, floor - 48]];
      for (const f of ['side', 'far'] as const) {
        const on = (p: Pt[]): Pt[] => p.map(([x, v]) => [f === 'side' ? x : D - x, v]);
        k.plate(f, on(prof), -2.2, 0, m.shell);
        k.plate(f, on(patch), 0, 0.3, k.paint(carbon, { roughness: 0.45, metalness: 0.2 }));
        k.mesh(f, on(patch), 0.5, weave, [], 0, k.paint(o.white ? '#8f939b' : '#1b1c1f', { roughness: 0.4 }));
      }
      const across = (a: Pt, b: Pt, mt = m.shell) => both(k, [[a[0], a[1], 0.4], [b[0], b[1], 0.4], [b[0], b[1], W - 0.4], [a[0], a[1], W - 0.4]], mt);
      across(prof[0]!, prof[1]!);
      // The front's corners are cut off: its top and foot narrow towards the front, with a three-cornered face on each side.
      const woven = k.paint(carbon, { roughness: 0.5 });
      both(k, [[seam + 10, 0.2, 0.4], [D - 5, 7, 7], [D - 5, 7, W - 7], [seam + 10, 0.2, W - 0.4]], m.shell);
      both(k, [[D - 5, 7, 7], [D - 0.6, 13, 11.4], [D - 0.6, 13, W - 11.4], [D - 5, 7, W - 7]], m.shell);
      both(k, [[seam + 0.4, floor, 0.4], [D - 0.6, foot + 8, 11.4], [D - 0.6, foot + 8, W - 11.4], [seam + 0.4, floor, W - 0.4]], woven);
      for (const z of [0, W]) {
        const at = (d: number) => Math.abs(z - d);
        both(k, [[seam + 10, 0.2, at(0.4)], [D - 5, 7, at(7)], [D - 0.6, 13, at(11.4)], [D - 0.6, 24, at(0.4)]], m.shell);
        both(k, [[seam + 0.4, floor, at(0.4)], [(seam + D) / 2, (floor + foot + 8) / 2, at(5.9)], [D - 0.6, foot + 8, at(11.4)], [D - 0.6, foot - 3, at(0.4)]], woven);
      }
      // The steel behind it, open behind the three fans; at the far side the clips' holes, and three for the fans' cables.
      const u = W - 110;
      const size = mini ? 120 : 140;
      const y = mini ? [36, 156, 276] : [28.6, 168.6, 308.6];
      const b = seam - D;
      const cable = (mini ? [100, 215, 330] : [76, 195, 315]).map((v): Hole => ({ r: [W - 26, v - 15, W - 13, v + 15], rad: 1.5 }));
      const clip = [40, 60, floor / 2 - 26, floor / 2 + 6, floor * 0.66, floor * 0.72, floor - 60, floor - 34].map((v): Hole => ({ c: [W - 7, v], rad: 3 }));
      k.plate('front', [2, 4, W - 2, floor - 1], b - 1.4, b, m.inner, [
        ...y.map((v): Hole => ({ c: [u, v + size / 2], rad: size / 2 - 3 })),
        ...y.flatMap((v) => [-1, 1].flatMap((i) => [-1, 1].map((j) => pill([u + i * (size / 2 - 7.5) - 2.2, v + size / 2 + j * (size / 2 - 11) - 6, u + i * (size / 2 - 7.5) + 2.2, v + size / 2 + j * (size / 2 - 11) + 6])))),
        ...cable,
        ...clip,
      ]);
      for (const v of [48, floor / 2 - 10, floor * 0.69, floor - 47]) k.box('front', [W - 11, v - 7, W - 3, v + 7], b, b + 2.4, m.dark);
      for (const q of k.rails) if (q.zone !== 'rear') q.cut = 1;
    },
    top(k, _L, o) {
      const { m } = k;
      const r: Rect = [mini ? 18 : 22, 45, seam - 21, 197];
      const rim: Rect = [r[0] - 10, 40, seam - 11, 204];
      // Pads for the fans' screws: three rows of four long slots.
      const step = (r[2] - r[0] - 77) / 3;
      const pads = [68, 88, 192].flatMap((z) => [0, 1, 2, 3].map((i): Rect => [r[0] - 2 + i * step, z - 5, r[0] + 79 + i * step, z + 5]));
      k.plate('top', [0, 0, seam, W], -2.4, 0, m.shell, [{ r: rim, rad: 5 }], 1);
      k.plate('top', rim, -4, -2.4, m.shell, [{ r }], 5);
      k.mesh('top', r, -3.2, HEX, pads.map((p): Hole => ({ r: [Math.max(p[0], r[0] + 0.3), Math.max(p[1], r[1] + 0.3), Math.min(p[2], r[2] - 0.3), Math.min(p[3], r[3] - 0.3)], rad: 4 })), 0, m.shell);
      for (const p of pads) k.plate('top', p, -4.4, -2.8, m.shell, [pill([p[0] + 5, p[1] + 2.8, p[2] - 5, p[3] - 2.8])], 5);
      // The filter over it holds on by the magnets in its rim.
      const f: Rect = [rim[0] + 1, rim[1] + 1, rim[2] - 1, rim[3] - 1];
      const frame = o.white ? k.paint('#c3c6cc', { roughness: 0.6 }) : m.trim;
      k.plate('top', f, -1.2, 0.5, frame, [{ r: [f[0] + 7, f[1] + 7, f[2] - 7, f[3] - 7], rad: 2 }], 5);
      k.mesh('top', [f[0] + 7, f[1] + 7, f[2] - 7, f[3] - 7], 0, { k: 'round', p: 2, open: 0.36 }, [], 2, m.shell);
      // Along the far side, from the front: power and reset, USB 2, sound, USB 3 and USB-C.
      const z = 18;
      for (const [a, b] of [[17, 35], [39, 52]] as Pt[]) {
        k.plate('top', [seam - b, z - 3.4, seam - a, z + 3.4], 0, 0.2, m.dark, [], 3.4);
        k.plate('top', [seam - b + 0.8, z - 2.7, seam - a - 0.8, z + 2.7], 0.2, 0.8, m.shell, [], 2.7);
        k.plate('top', [seam - b + 3.4, z - 0.6, seam - a - 3.4, z + 0.6], 0.8, 0.9, a < 30 ? o.light() : m.dark, [], 0.6);
      }
      ports(k, 'top', 'u', z, [['usb', seam - 70], ['jack', seam - 90], ['usb3', seam - 107], ['c', seam - 133]], 0.05);
    },
    bottom(k) {
      const { m } = k;
      const d = floor - k.floor;
      const v: Rect = [28, 52, 159, 162];
      const g: Rect = [seam - 121, 63, seam - 41, 173];
      const rings = [seam - 132, seam - 34].flatMap((x) => [79, 124, 156].map((z): Pt => [x, z]));
      const keys = [seam - 54, seam - 70, seam - 173, seam - 189].flatMap((x) => [77, 156].map((z): Rect => [x - 4.6, z - 8, x + 4.6, z + 8]));
      const own = keys.slice(4);
      k.plate('bottom', [0.6, 0.6, seam, W - 0.6], d - 1.6, d, m.shell, [
        { r: v }, { r: g },
        ...rings.map((c): Hole => ({ c, rad: 1.7 })),
        ...own.map((r): Hole => ({ r, rad: 1.5 })),
        ...[seam - 22, seam - 142].flatMap((x) => [46, 56, 166, 176].map((z): Hole => ({ c: [x, z], rad: 1.8 }))),
      ]);
      k.mesh('bottom', v, d - 0.8, HEX, [], 0, m.shell);
      k.mesh('bottom', g, d - 0.8, { k: 'hex', p: 7.6, open: 0.62 }, keys.slice(0, 4).map((r): Hole => ({ r, rad: 1.5 })), 0, m.shell);
      for (const c of rings) k.ring('bottom', ...c, 5.6, 1, d, m.inner);
      for (const x of [seam - 68, seam - 189]) (k.disc('bottom', x, 122, 6, d, d + 2, m.shell, 5), k.disc('bottom', x, 122, 3, d + 2, d + 3, m.metal, 2.4));
      line(k, 'bottom', [[178, 29], [seam - 16, 29], [seam - 16, 181], [178, 181]], d, 1.6, false);
      // The power supply's filter in a honeycomb frame, pulled out at the back.
      const f: Rect = [9, 30, 172, 188];
      const cells: Hole[] = [];
      const hex = (cx: number, cz: number): Pt[] => [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]].map(([a, b]): Pt => [cx + a! * 27, cz + b! * 27]);
      const inside = (p: Pt[]) => p.map(([a, b]): Pt => [Math.min(f[2] - 7, Math.max(f[0] + 7, a)), Math.min(f[3] - 7, Math.max(f[1] + 7, b))]);
      for (const [row, cz] of [[0, 109 - 88], [1, 109 - 44], [0, 109], [1, 109 + 44], [0, 109 + 88]] as Pt[])
        for (let i = -2; i <= 2; i++) {
          const p = inside(hex(90 + (i + (row ? 0.5 : 0)) * 50.8, cz));
          const xs = p.map((q) => q[0]);
          const zs = p.map((q) => q[1]);
          if (Math.max(...xs) - Math.min(...xs) > 9 && Math.max(...zs) - Math.min(...zs) > 9) cells.push({ pts: p.filter((q, n) => p.findIndex((r) => Math.hypot(r[0] - q[0], r[1] - q[1]) < 0.4) === n) });
        }
      k.plate('bottom', f, d + 0.6, d + 2.8, m.shell, cells, 3);
      k.mesh('bottom', [f[0] + 6, f[1] + 6, f[2] - 6, f[3] - 6], d + 1.2, { k: 'square', p: 1.6, open: 0.5 }, [], 0, m.shell);
      k.box('bottom', [2, 86, 9, 134], d + 0.6, d + 5, m.shell);
      for (const x of [36, 142]) for (const z of [28, 190]) k.box('bottom', [x - 11, z - 2, x + 11, z + 2], d, d + 3.6, m.shell);
      // Four rounded feet, each with a long rubber pad.
      const h = s.H - floor;
      for (const x of [7, seam - 69]) for (const z of [3, W - 26]) {
        k.plate('bottom', [x, z, x + 61, z + 23], d, d + h - 2, m.shell, [], 11);
        k.plate('bottom', [x + 13, z + 3.6, x + 47, z + 19.4], d + h - 2, d + h, m.rubber, [], 7.8);
      }
    },
    sides(k, _L, o) {
      const { m } = k;
      const split = mini ? floor : cover + 20;
      if (!o.open) glassPanel(k, 'side', [0.4, 0.6, seam - 0.4, split - 0.6], -4, 0, mini ? [18, 18, 18, 106] : [23, 24.4, 22.6, 21.6]);
      if (!mini) {
        // The perforated panel under the glass, with its plate for the name.
        const r: Rect = [0.4, split + 0.4, seam - 0.4, floor];
        const name: Rect = [seam - 71, floor - 21, seam - 4, floor - 9];
        k.mesh('side', r, -0.8, MESH, [{ r: name, rad: 1.5 }], 0, m.shell);
        k.plate('side', name, -1.2, -0.3, m.shell, [], 1.5);
        k.text('side', 'MONTECH DESIGN', (name[0] + name[2]) / 2, (name[1] + name[3]) / 2, 5.6, -0.25, { weight: 700, spacing: 0.02, color: k.shade(o.white ? -0.14 : 0.14) });
      } else k.text('side', 'MONTECH DESIGN', 376, cover + 29, 5.4, -3.9, { weight: 700, spacing: 0.02, color: k.shade(o.white ? -0.14 : 0.14) });
      k.box('far', [D - seam + 0.4, 0.6, D - 0.4, floor], -2, 0, m.shell);
      // The frame behind: clips in its top edge, screws at its corners.
      const e = -5.4;
      k.plate('side', [2, 1, seam - 1, floor - 1], e - 1.2, e, m.inner, [{ r: mini ? [16, 17, seam - 15, floor - 16] : [14, 17, seam - 14, cover - 1], rad: 1 }]);
      for (const x of [66, seam - 66]) {
        k.box('side', [x - 12, 6, x + 12, 13.6], e, e + 0.3, m.dark);
        for (const n of [-7, 7]) k.box('side', [x + n - 3, 5, x + n + 3, 14.6], e + 0.3, e + 1.8, m.inner);
      }
      for (const x of [98, seam - 98]) k.disc('side', x, 9.6, 3.6, e, e + 0.2, m.dark);
      for (const x of [30, seam - 30]) k.disc('side', x, 10, 1.7, e, e + 0.2, m.dark);
      for (const x of [11, seam - 11]) for (const v of mini ? [10, floor - 9] : [10, cover - 8]) (k.ring('side', x, v, 5, 0.7, e, m.inner), screw(k, 'side', x, v, e));
    },
    inside(k, _L, o) {
      const { m } = k;
      const lines: Pt[][] = mini ? [[[291.1, 72.2], [291.5, 69.7], [292.6, 68.0], [294.4, 66.9], [296.9, 66.5], [415.8, 66.5], [418.3, 66.9], [420.1, 68.0], [421.1, 69.7], [421.5, 72.2], [421.5, 311.2], [421.1, 313.7], [420.1, 315.5], [418.3, 316.5], [415.8, 316.9], [296.9, 316.9], [294.4, 316.5], [292.6, 315.5], [291.5, 313.7], [291.1, 311.2]]] : [[[36.3, 83.1], [36.6, 81.1], [37.4, 79.7], [38.8, 78.9], [40.8, 78.6], [231.3, 78.6], [233.2, 78.9], [234.6, 79.7], [235.4, 81.1], [235.7, 83.1], [235.7, 216.8], [235.4, 218.8], [234.6, 220.1], [233.2, 221.0], [231.3, 221.2], [40.8, 221.2], [38.8, 221.0], [37.4, 220.1], [36.6, 218.8], [36.3, 216.8]],
        [[37.0, 240.3], [37.2, 238.3], [38.1, 236.9], [39.5, 236.1], [41.4, 235.8], [232.2, 235.8], [234.2, 236.1], [235.5, 236.9], [236.4, 238.3], [236.6, 240.3], [236.6, 262.1], [236.4, 264.1], [235.5, 265.5], [234.2, 266.3], [232.2, 266.6], [41.4, 266.6], [39.5, 266.3], [38.1, 265.5], [37.2, 264.1], [37.0, 262.1]],
        [[37.0, 304.9], [37.2, 303.0], [38.1, 301.6], [39.5, 300.8], [41.4, 300.5], [232.2, 300.5], [234.2, 300.8], [235.5, 301.6], [236.4, 303.0], [236.6, 304.9], [236.6, 342.6], [236.4, 344.6], [235.5, 346.0], [234.2, 346.8], [232.2, 347.1], [41.4, 347.1], [39.5, 346.8], [38.1, 346.0], [37.2, 344.6], [37.0, 342.6]],
        [[250.9, 37.1], [251.2, 35.2], [252.0, 33.8], [253.4, 32.9], [255.3, 32.7], [279.1, 32.7], [281.1, 32.9], [282.4, 33.8], [283.3, 35.2], [283.6, 37.1], [283.6, 356.3], [283.3, 358.2], [282.4, 359.6], [281.1, 360.4], [279.1, 360.7], [255.3, 360.7], [253.4, 360.4], [252.0, 359.6], [251.2, 358.2], [250.9, 356.3]],
        [[293.7, 37.1], [294.0, 35.2], [294.8, 33.8], [296.2, 32.9], [298.1, 32.7], [418.3, 32.7], [420.2, 32.9], [421.6, 33.8], [422.4, 35.2], [422.7, 37.1], [422.7, 356.3], [422.4, 358.2], [421.6, 359.6], [420.2, 360.4], [418.3, 360.7], [298.1, 360.7], [296.2, 360.4], [294.8, 359.6], [294.0, 358.2], [293.7, 356.3]],
      ];
      for (const p of lines) line(k, 'tray', p, 0, 1);
      if (mini) {
        // Rubber bushings for four drives in the sunk panel, and two spring clips.
        for (const [x, v] of [[316.9, 102.2], [392.6, 102.2], [316.9, 163.7], [392.6, 163.7], [316.9, 221.2], [392.6, 221.2], [316.9, 282.2], [392.6, 282.2]] as Pt[]) (k.ring('tray', x, v, 3.6, 1.3, 0.6, m.rubber), k.disc('tray', x, v, 1.6, 0, 0.3, m.dark));
        for (const v of [245.5, 296.5]) (line(k, 'tray', [[141.4, v - 10.6], [158.4, v - 10.6], [158.4, v + 10.6], [141.4, v + 10.6]], 0, 1), k.box('tray', [147, v - 5.6, 152.6, v + 5.6], 0, 0.4, m.dark), k.box('tray', [147.6, v - 4.8, 151, v + 4.8], 0.4, 1, m.inner));
      } else {
        // The graphics card's rest slides up and down in its long slot.
        const [x, a] = [316.0, 246.0];
        line(k, 'tray', [[x - 7, a + 30], [x + 7, a + 30], [x + 7, a + 99], [x - 7, a + 99]], 0, 1);
        k.plate('tray', [x - 1.7, a + 32, x + 1.7, a + 95], 0, 0.3, m.dark, [], 1.7);
        k.plate('tray', [x - 11, a, x + 11, a + 32], 0.6, 1.8, m.shell, [{ r: [x - 2.6, a + 18, x + 2.6, a + 27], rad: 1.6 }], 1);
        k.box('tray', [x - 11, a, x + 11, a + 1.4], 1.8, 34, m.shell);
        for (const n of [-11, 9.8]) k.loft('tray', [[x + n, a], [x + n + 1.2, a], [x + n + 1.2, a + 20], [x + n, a + 20]], [[x + n, a], [x + n + 1.2, a], [x + n + 1.2, a + 3], [x + n, a + 3]], 1.8, 33, m.shell);
        k.disc('tray', x, a + 11, 2.4, 1.8, 3.4, m.metal, 2);
      }
      // The power supply's cover is drilled all over, but for its openings for cables.
      const slots: Rect[] = mini ? [[38, 41, 98, 57], [155, 41, 216, 57], [264, 41, 326, 57], [222, 162, 280, 180]] : [[60, 41, 126, 60], [183, 41, 249, 60], [272, 166, 336, 186]];
      const y = -cover - 0.8;
      k.mesh('top', s.field, y, HEX, slots.map((r): Hole => ({ r, rad: 4 })), 0, m.inner);
      for (const r of slots) k.plate('top', [r[0] - 2, r[1] - 2, r[2] + 2, r[3] + 2], y - 0.4, y + 0.6, m.inner, [{ r, rad: 4 }], 5);
      // Beside the floor's front vent: the cage for two drives.
      k.plate('top', [seam - 128, 40, seam - 24, 150], -floor + 56, -floor + 57.2, m.inner, [pill([seam - 110, 70, seam - 40, 76]), pill([seam - 110, 110, seam - 40, 116])]);
      for (const x of [seam - 128, seam - 25.2]) k.plate('tray', [x, floor - 57, x + 1.2, floor - 2], 40 - k.trayZ, 150 - k.trayZ, m.inner);
      // Round the back: the lid's fold, screws, rivets, and the pressed lines.
      k.box('back', [0.4, 0.4, W - 0.4, 11], 0, 0.8, m.shell);
      for (const z of [48.5, 172.4]) k.disc('back', z, 5.7, 3, 0.8, 2, m.metal, 2.4);
      for (const [z, v] of [[25.5, 37], [25.5, by + 142], [25.5, last + 3], [34, cover + 4], [118, cover + 4], [202, cover + 4]] as Pt[]) k.disc('back', z, v, 2.8, 0, 1.2, m.metal, 2);
      for (const v of [57, floor - 55]) (k.disc('back', 8, v, 4.8, 0, 5, m.metal, 4.4), k.box('back', [4.4, v - 0.5, 11.6, v + 0.5], 5, 5.1, m.dark), k.box('back', [7.5, v - 3.6, 8.5, v + 3.6], 5, 5.1, m.dark));
      line(k, 'back', [[15, floor - 7], [15, 16], [W - 11, 16], [W - 11, floor - 7]], 0, 1.2, false);
      line(k, 'back', [[38, last + 6.5], [182, last + 6.5], [182, last + 10.5], [38, last + 10.5]], 0, 0.8);
      line(k, 'back', [[83, fan + 61], [184, fan + 61], [184, fan + 65], [146, fan + 65], [142, fan + 70], [83, fan + 70]], 0, 0.8);
      k.text('back', 'MADE IN CHINA', 112, fan + 65.6, 5, 0.05, { weight: 500, spacing: 0.12, color: k.shade(o.white ? -0.1 : 0.1) });
      // The folded cover over the cards' screws, held by one thumbscrew.
      const [a, b] = [slot - 18, last + 2];
      k.box('back', [149, a + 3, 157, b - 2], 0, 3.4, m.shell);
      k.box('back', [157, a, 184.5, b], 0, 9, m.shell);
      thumb(k, 'back', 178, (a + b) / 2, 14);
      // The far panel's grip, and the tab that lifts the glass off.
      k.box('back', [5, by + 128, 13, by + 230], 0, k.rx + 2.6, m.shell);
      k.box('back', [6, by + 130, 10.6, by + 228], k.rx + 2.6, k.rx + 2.7, m.dark);
      k.box('back', [W - 5.4, 5, W - 0.8, 25], 0, k.rx + 6, m.shell);
      },
  };
}

export const X5 = style({ D: 482, W: 216, H: 496, floor: 478, seam: 436, by: 63, cover: 375, slots: 7, mini: false, field: [22, 40, 355, 192], to: [374, 374] });
export const X5M = style({ D: 468, W: 215, H: 450, floor: 434, seam: 424, by: 60, cover: 329, slots: 5, mini: true, field: [22, 40, 330, 192], to: [345, 418] });
