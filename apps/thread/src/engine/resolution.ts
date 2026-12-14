// Adaptive render scale. The scene is fill-rate bound, so the pixel ratio is the one lever that
// moves frame time. Each change reallocates every post-processing target, so it moves in few,
// coarse steps: down after one slow second, up only after several fast ones, and never up again
// once it has stepped down twice (a GPU on the edge would otherwise flip between two sizes).
const STEPS = [1, 1.25, 1.5, 1.75, 2];
const START = 1.25; // on hi-DPI screens; 1.5 costs ~30% more frame time for little visible gain
const SLOW = 1 / 50; // mean frame interval that steps down
const FAST = 1 / 58; // mean frame interval that counts towards stepping up
const FAST_WINDOWS = 4;
const STALL = 0.25; // a single frame this long is a stall (upload, GC), not load

export function createResolution(max: number) {
  const steps = STEPS.filter((v) => v < max).concat(max);
  let index = steps.findLastIndex((v) => v <= START);
  if (index < 0) index = 0;
  let sum = 0,
    frames = 0,
    fast = 0,
    drops = 0;
  return {
    get pixelRatio() {
      return steps[index];
    },
    // Feed the real interval between frames, in seconds; returns true when the pixel ratio changed.
    update(interval: number) {
      if (interval > STALL) return false;
      sum += interval;
      frames++;
      if (sum < 1) return false;
      const mean = sum / frames;
      sum = 0;
      frames = 0;
      if (mean > SLOW && index > 0) {
        index--;
        drops++;
        fast = 0;
        return true;
      }
      fast = mean < FAST ? fast + 1 : 0;
      if (fast >= FAST_WINDOWS && drops < 2 && index < steps.length - 1) {
        index++;
        fast = 0;
        return true;
      }
      return false;
    },
  };
}
