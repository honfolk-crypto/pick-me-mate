/**
 * What the Lancool 217 INF has in place of the 217's wooden front and ridged roof: a mirrored glass front lit from inside,
 * with the two fans in round openings, and a flat mesh roof with three buttons. Measured from Lian Li's CAD file and
 * photos; the chassis behind it is the Lancool 217's (caseStyles.ts). All sizes in mm.
 */
import * as THREE from 'three';
import type { CaseKit, Rect } from './caseKit';
import type { CaseStyle } from './caseStyle';
import { hueStrip } from './fanKit';

/** Where the front bezel begins. */
const B = 452;
/** The mirror's opening in the bezel, and how far down the two fans' middles are. */
const PANE: Rect = [16, 15.5, 222, 475.5];
const FANS = [144.4, 357.6];

/** A band sloping between two outlines with the same number of corners, [across, down] at depths d0 and d1. */
function slopedBand(k: CaseKit, from: [number, number][], d0: number, to: [number, number][], d1: number, m: THREE.Material) {
  const p: number[] = [];
  from.forEach((a, i) => {
    const [b, c, e] = [from[(i + 1) % from.length]!, to[(i + 1) % to.length]!, to[i]!];
    const v = (q: [number, number], d: number) => [q[0], -q[1], d];
    p.push(...v(a, d0), ...v(e, d1), ...v(c, d1), ...v(a, d0), ...v(c, d1), ...v(b, d0));
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.computeVertexNormals();
  k.put('front', g, m);
}

/** One pass of the light around the mirror's edge, the colours running once round. */
function lightLine(k: CaseKit, [a, b, c, d]: Rect, depth: number, wide: number, m: THREE.Material) {
  const [w, h] = [c - a, d - b];
  const round = 2 * (w + h);
  const side = (r: Rect, from: number, long: number, flip: boolean) => {
    const g = new THREE.PlaneGeometry(r[2] - r[0], r[3] - r[1]);
    g.translate((r[0] + r[2]) / 2, -(r[1] + r[3]) / 2, depth);
    const [p, uv] = [g.attributes.position!, g.attributes.uv!];
    const across = r[2] - r[0] > r[3] - r[1];
    for (let i = 0; i < p.count; i++) {
      const t = across ? (p.getX(i) - a) / w : (-p.getY(i) - b) / h;
      uv.setXY(i, (from + (flip ? 1 - t : t) * long) / round, 0.5);
    }
    k.put('front', g, m);
  };
  side([a, b, c, b + wide], 0, w, false);
  side([c - wide, b, c, d], w, h, false);
  side([a, d - wide, c, d], w + h, w, true);
  side([a, b, a + wide, d], 2 * w + h, h, true);
}

export const INF: Pick<CaseStyle, 'front' | 'top'> = {
  front(k, _L, o) {
    const { W, D, m } = k;
    const white = o.white;
    const outer: [number, number][] = [[13.4, 0], [W - 13.4, 0], [W, 13.4], [W, 491.6], [W - 9.4, 501], [9.4, 501], [0, 491.6], [0, 13.4]];
    const lip: [number, number][] = [[16, 5.2], [W - 16, 5.2], [W - 5.2, 16], [W - 5.2, 488.5], [W - 12.4, 495.8], [12.4, 495.8], [5.2, 488.5], [5.2, 16]];
    k.plate('front', outer, B - D, 0, m.shell, [{ pts: lip }]);
    // The silvery bevel down to the mirror, broad along the foot where the name stands.
    const bevel = k.paint(white ? '#dfe2e6' : '#4a4e56', { metalness: 0.35, roughness: 0.42 });
    const [a, b, c, d] = PANE;
    slopedBand(k, lip, -0.4, [[a + 1, b], [c - 1, b], [c, b + 1], [c, d - 1], [c - 1, d], [a + 1, d], [a, d - 1], [a, b + 1]], -7, bevel);
    k.text('front', 'LIAN LI', W / 2, 485.5, 8, -2.6, { color: white ? '#8b9098' : '#c4c8ce', weight: 800, spacing: 0.12 });
    // The mirror, with the light's reflections stepping away into it, under a pane of glass.
    const holes = FANS.map((v) => ({ pts: circle(W / 2, v, 86) }));
    k.plate('front', [a - 2, b - 2, c + 2, d + 2], -25, -23.5, k.paint('#0b0c0f', { metalness: 0.92, roughness: 0.12 }), holes);
    for (const [i, bright] of [1.5, 1, 0.65, 0.4, 0.22].entries()) {
      const at = 1.2 + i * 3.2;
      const lit = k.reg.mat(new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: hueStrip(), emissiveIntensity: bright, roughness: 0.5 }));
      lightLine(k, [a + at, b + at, c - at, d - at], -8.5 - i * 3.2, 1.3, lit);
    }
    k.plate('front', PANE, -7.4, -7, m.glass, holes);
    // Each fan sits behind a bright ring and a domed mesh filter.
    const chrome = k.paint('#b9bec6', { metalness: 0.85, roughness: 0.25 });
    for (const v of FANS) {
      k.plate('front', circle(W / 2, v, 92.5), -7, -3.3, m.dark, [{ pts: circle(W / 2, v, 91) }]);
      slopedBand(k, circle(W / 2, v, 91), -3.5, circle(W / 2, v, 84.8), -10, chrome);
      slopedBand(k, circle(W / 2, v, 86), -10, circle(W / 2, v, 86), -25, m.dark);
      k.mesh('front', circle(W / 2, v, 85.5), -8, { k: 'hex', p: 2.6, open: 0.6 }, [], 0, m.dark);
    }
  },
  top(k, _L, o) {
    const white = o.white;
    const { W, m } = k;
    const z = (w: number) => W - w;
    // Rounded-off long edges, as on the front.
    for (const g of [0, 1]) k.plate('front', ([[0, 13.4], [13.4, 0], [19.6, 0], [19.6, 4], [4, 19], [0, 19]] as [number, number][]).map(([w, h]) => [g ? W - w : w, h]), -k.D, B - k.D, m.shell);
    // One mesh roof, stepped round the cover on the far side that the ports can move to.
    const roof: [number, number][] = [[7, 19.6], [428, 19.6], [428, z(156)], [434, z(151)], [434, z(87)], [428, z(82)], [428, z(34)], [392, z(34)], [383, z(43)], [281, z(43)], [271, z(34)], [257, z(19.6)], [7, z(19.6)]];
    k.plate('top', [[0, 19.6], [B, 19.6], [B, z(19.6)], [0, z(19.6)]], -3.6, 0, m.shell, [{ pts: roof }]);
    k.mesh('top', roof, -3.6, { k: 'hex', p: 2.6, open: 0.5 }, [], 0);
    k.plate('top', [274, z(31), 390, z(4)], -0.1, 0.3, m.trim, [], 2);
    // The fan plate under it: three openings between long slots.
    k.plate('top', [4, 18, 420, W - 18], -7.2, -6, m.inner, [
      ...[[31, 145], [157, 272], [284, 398]].map(([a, b]) => ({ r: [a!, z(132), b!, z(45)] as Rect, rad: 3 })),
    ]);
    // Front light, power and fan light buttons in one strip.
    k.plate('top', [[436, z(150)], [449, z(144)], [449, z(94)], [436, z(88)]], -0.2, 0.3, m.trim);
    const key = k.paint(white ? '#c9cdd3' : '#2c3038', { metalness: 0.6, roughness: 0.3 });
    k.plate('top', [441.5, z(106), 448.5, z(95.5)], 0.3, 0.8, key, [], 0.8);
    k.plate('top', [441, z(132), 449, z(108)], 0.3, 1, key, [], 0.8);
    k.plate('top', [441.5, z(144.5), 448.5, z(134)], 0.3, 0.8, key, [], 0.8);
    k.box('top', [444.5, z(121.5), 447, z(116.5)], 1, 1.1, k.paint('#eaf4ff', { emissive: '#cfe6ff', emissiveIntensity: 0.8 }));
    k.box('top', [-11, z(167), 2, z(72)], -8, -3, m.shell);
  },
};

const circle = (u: number, v: number, r: number): [number, number][] => Array.from({ length: 72 }, (_, i) => [u + r * Math.cos((i * Math.PI) / 36), v + r * Math.sin((i * Math.PI) / 36)]);
