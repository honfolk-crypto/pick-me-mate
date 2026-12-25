import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { shadeGrid } from './occlude3d';

/** How full the cells are round a point (mm). */
const at = (s: NonNullable<ReturnType<typeof shadeGrid>>, x: number, y: number, z: number) => {
  const { data, width, height } = s.uniforms.shadeGrid.value.image as { data: Uint8Array; width: number; height: number };
  const c = new THREE.Vector3(x, y, z).sub(s.box.min).divideScalar(s.uniforms.shadeCell.value).floor();
  return data[c.x + width * (c.y + height * c.z)];
};

describe('the grid behind the soft shade', () => {
  it('notes the walls of a box, without gaps, and leaves its inside and the air round it open', () => {
    const s = shadeGrid([{ g: new THREE.BoxGeometry(480, 490, 240) }])!;
    for (let x = -235; x <= 235; x += 10) for (let y = -240; y <= 240; y += 10) expect(at(s, x, y, 119.9)).toBe(255);
    expect(at(s, 0, 0, 0)).toBe(0);
    expect(at(s, 0, 0, 130)).toBe(0);
  });

  it('puts a piece where its place says', () => {
    const box = new THREE.BoxGeometry(20, 20, 20);
    const s = shadeGrid([{ g: box }, { g: box, at: new THREE.Matrix4().makeTranslation(300, 0, 0) }])!;
    expect(at(s, 310, 0, 0)).toBe(255);
    expect(at(s, 150, 0, 0)).toBe(0);
  });

  it('has nothing to do for a model without solid pieces', () => {
    expect(shadeGrid([])).toBeNull();
  });
});
