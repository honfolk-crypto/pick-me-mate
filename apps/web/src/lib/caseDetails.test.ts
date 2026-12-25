/** Screw points and small cut-outs on the motherboard tray. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { boardSize, buildFanState, trayDepth, type CaseSpecs, type FormFactor, type MoboSpecs, type Part } from '@pcbuilder/shared';
import { boardHoles } from './boardHoles';
import { CASE_DETAILS } from './caseDetails';
import type { Hole } from './caseKit';
import { within, withTabs } from './caseParts';
import { caseLookFor } from './caseLookList';
import type { SceneInput } from './renderSvg';

const ctx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
(globalThis as { document?: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

let buildPcModel: typeof import('./scene3d').buildPcModel;
beforeAll(async () => {
  ({ buildPcModel } = await import('./scene3d'));
});

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../../../../packages/shared/data/parts.json', import.meta.url), 'utf8'));
const cases = parts.filter((p) => p.category === 'case') as Part<CaseSpecs>[];

/** Points along the edge of a cut-out, a few mm apart. */
const edge = (h: Hole): [number, number][] => {
  if ('c' in h) return Array.from({ length: 24 }, (_, i) => [h.c[0] + h.rad * Math.cos((i * Math.PI) / 12), h.c[1] + h.rad * Math.sin((i * Math.PI) / 12)]);
  const pts: [number, number][] = 'r' in h ? [[h.r[0], h.r[1]], [h.r[2], h.r[1]], [h.r[2], h.r[3]], [h.r[0], h.r[3]]] : h.pts;
  return pts.flatMap(([ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length]!;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
    return Array.from({ length: n }, (_, q): [number, number] => [ax + ((bx - ax) * q) / n, ay + ((by - ay) * q) / n]);
  });
};
const meet = (a: Hole, b: Hole) => edge(a).some(([x, y]) => within(b, x, y)) || edge(b).some(([x, y]) => within(a, x, y));

describe('motherboard screw points', () => {
  it('fit on a board of each size', () => {
    for (const ff of ['ITX', 'mATX', 'ATX', 'EATX'] as FormFactor[]) {
      const [w, h] = boardSize({ specs: { ff } } as Part<MoboSpecs>);
      for (const [x, y] of boardHoles(ff)) {
        expect(x > 4 && x < w - 4, `${ff} ${x}`).toBe(true);
        expect(y > 4 && y < h - 4, `${ff} ${y}`).toBe(true);
      }
    }
  });

  it('stand in every case, reaching the back of the board', () => {
    for (const c of cases) {
      const fans = buildFanState(c.specs);
      const m = buildPcModel({ case: c, mobo: null, cpu: null, cool: null, ram: null, gpu: null, stor: null, psu: null, fan: null, radPos: null, fans, selected: null, spin: false } as unknown as SceneInput, { airflow: false });
      m.group.updateMatrixWorld(true);
      const box = new THREE.Box3();
      m.group.traverse((o) => {
        const q = o as THREE.Mesh;
        if (q.isMesh && (q.material as THREE.Material).name === 'standoff') box.expandByObject(q);
      });
      expect(box.isEmpty(), c.slug).toBe(false);
      // The board's back is 6 mm off the tray.
      expect(box.max.z + c.specs.W / 2 - trayDepth(c.specs), c.slug).toBeCloseTo(6.0, 0);
      m.dispose();
    }
  });
});

describe('measured tray details', () => {
  it('lie inside their case, and nothing stands on a cut-out or runs into another', () => {
    for (const c of cases) {
      const look = caseLookFor(c.slug);
      const d = look && CASE_DETAILS[look];
      if (!d) continue;
      const { D, H } = c.specs;
      const spots = [...(d.tiesU ?? []), ...(d.tiesV ?? []), ...(d.hooks ?? []), ...(d.screws ?? []), ...(d.wells ?? []), ...(d.taps ?? []), ...(d.holes ?? []), ...(d.keys ?? [])];
      const cuts = [...(d.open ?? []), ...(d.cuts ?? [])];
      for (const [x, y] of spots) {
        expect(x > 12 && x < D - 20 && y > 12 && y < H - (c.specs.stand ? 12 : 36), `${c.slug} ${x},${y}`).toBe(true);
        expect(cuts.some((h) => within(h, x, y)), `${c.slug} ${x},${y} is in a hole`).toBe(false);
      }
      for (const [x, y] of cuts.flatMap(edge)) expect(x > 10 && x < D - 10 && y > 3 && y < H - 10, `${c.slug} ${x},${y}`).toBe(true);
      cuts.forEach((a, i) => {
        for (const b of cuts.slice(i + 1)) expect(meet(a, b), `${c.slug} ${JSON.stringify([a, b])}`).toBe(false);
      });
    }
  });
});

describe('power supply opening', () => {
  it('leaves steel round each of the four screws', () => {
    // An ATX unit standing up (u across, v down), its fan at the top, and lying the other way round.
    const at: [number, number][] = [[6, 6], [144, 6], [6, 70], [120, 80]];
    for (const [rect, screws] of [
      [[3, 3, 147, 83], at],
      [[3, 3, 83, 147], at.map(([u, v]): [number, number] => [v, 150 - u])],
    ] as [[number, number, number, number], [number, number][]][]) {
      const pts = withTabs(rect, screws);
      for (const [x, y] of screws) for (let i = 0; i < 16; i++) expect(within({ pts }, x + 4.5 * Math.cos((i * Math.PI) / 8), y + 4.5 * Math.sin((i * Math.PI) / 8)), `${x},${y}`).toBe(false);
      expect(within({ pts }, (rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2)).toBe(true);
      const area = Math.abs(pts.reduce((sum, [x, y], i) => sum + x * pts[(i + 1) % pts.length]![1] - pts[(i + 1) % pts.length]![0] * y, 0)) / 2;
      // The four tabs take less than 6 % of the opening.
      expect(area).toBeGreaterThan(144 * 80 * 0.94);
    }
  });
});
