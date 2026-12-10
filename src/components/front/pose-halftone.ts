// Some halftone pictures can be moved: the folded copy on the front page turns and opens as the
// reader scrolls, and the balls in the basket are smoothed out. The renderer (halftone.tsx) owns the
// drawing; this asks it to redraw a canvas in a new pose, as the original's `Dt(canvas, pose)` does.
//
// Contract: the <Halftone> canvas listens for HALFTONE_POSE_EVENT and redraws itself, synchronously,
// with `event.detail` as the scene's pose, keeping that pose for later redraws (resize, fold:proof).

export type HalftonePose = {
  /** Turn of the picture about its upright, in radians. */
  turn: number;
  /** How far it is opened out, 0 to 1. */
  open: number;
  /** Lean towards or away from the reader, added to the view angle, in radians. */
  tilt: number;
  /** Which ball of paper, for the spiked scene. */
  seed?: number;
};

export const HALFTONE_POSE_EVENT = "fold:halftone-pose";

export function poseHalftone(canvas: HTMLCanvasElement, pose: HalftonePose): void {
  canvas.dispatchEvent(new CustomEvent<HalftonePose>(HALFTONE_POSE_EVENT, { detail: pose }));
}
