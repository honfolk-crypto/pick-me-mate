/**
 * Follows the angle of the 3D view while the person drags it, and says when it has gone right round once, either way.
 * Going back and forth cancels out.
 */
export function createTurnCounter(onFull: () => void) {
  let last: number | null = null;
  let sum = 0;
  let done = false;
  return {
    /** The view's angle in radians, or null when something other than a drag moved it. */
    at(angle: number | null) {
      if (done || angle === null) {
        last = null;
        return;
      }
      if (last !== null) {
        let step = angle - last;
        if (step > Math.PI) step -= 2 * Math.PI;
        if (step < -Math.PI) step += 2 * Math.PI;
        sum += step;
      }
      last = angle;
      if (Math.abs(sum) >= 2 * Math.PI - 1e-6) {
        done = true;
        onFull();
      }
    },
  };
}
