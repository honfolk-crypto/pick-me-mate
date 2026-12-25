import { describe, expect, it } from 'vitest';
import { cutRound, solid, type Pt } from './gpuShapes';

/** How much of the solid's front face lies inside a circle (mm²). */
function covered(g: ReturnType<typeof solid>, x: number, y: number, r: number): number {
  const p = (g.index ? g.toNonIndexed() : g).getAttribute('position');
  let sum = 0;
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k): Pt => [p.getX(i + k), p.getY(i + k)]) as [Pt, Pt, Pt];
    const [mx, my] = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    if (Math.hypot(mx - x, my - y) < r * 0.95) sum += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  }
  return sum;
}

describe('shroud plates', () => {
  // Fans that nearly touch each other or the edge used to be closed over when the plate's edges were softened.
  it.each([
    ['side by side', 101, 60],
    ['close to the edge', 110, 50.4],
  ])('leaves the fans open when they sit %s', (_, step, half) => {
    const fans = [0, 1, 2].map((i) => ({ x: 60 + i * step, y: 0, r: 50 }));
    const outer: Pt[] = [[2, -half], [118 + step * 2, -half], [118 + step * 2, half], [2, half]];
    for (const q of cutRound(outer, fans)) {
      const g = solid(q, 0, 3, { bevel: 1.2 });
      for (const f of fans) expect(covered(g, f.x, f.y, f.r)).toBe(0);
    }
  });
});
