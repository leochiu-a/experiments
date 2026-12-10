// What the end roll needs from the press. The last copy is cut and folded on the same WebGL press
// that runs the paper at the start (bundle `B`, 2499–2824), printed from the page by the same
// DOM-to-canvas printer (`E`, 1018–2060), and when thrown away it lands on the spike (`di`, 11560).
// Those belong to the press and front builders; plug their implementations in here.

export type Vec3 = [number, number, number];

export type PressCamera = { eye: Vec3; target: Vec3 };

/** One frame of the press, as the original's `render` takes it. */
export type PressShot = PressCamera & {
  roll: number;
  fov: number;
  offset: number;
  speed: number;
  shutter: number;
  ink: number;
  flat: number;
  light: number;
  /** 0..1: how far the copy is cut from the web. */
  cut: number;
  /** Radians: how far the cut copy is folded at its middle. */
  fold: number;
  focus: Vec3;
  aperture: number;
  time: number;
};

/** A press stage (`B(false, height)`): a fixed WebGL canvas drawing the press and one plate. */
export type PressStage = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  gap: number;
  /** Distance of the camera that shows the plate at its natural size. */
  facing: number;
  fov: number;
  plateScale(copies: number): number;
  mount(print: HTMLCanvasElement, copies: number): void;
  render(shot: PressShot): void;
  destroy(): void;
};

export type EndRollPress = {
  /** A stage the height of the last copy, or null when there is no WebGL. */
  createStage(height: number): PressStage | null;
  /** Print the page views as they stand from `top` (viewport px) down, at `scale`. */
  printViews(views: Element[], width: number, height: number, gap: number, scale: number, top: number): HTMLCanvasElement;
  /** The stage's view-projection matrix (column-major, as the original's `I`). */
  viewProjection(stage: PressStage, camera: PressCamera & { roll: number; fov: number }): Float32Array;
  /** Hand the folded copy, at its place on screen, to the spike that catches it. */
  handToSpike(copy: { print: HTMLCanvasElement; box: { left: number; top: number; width: number; height: number } }): void;
};

/** Not wired yet: with no press, the last copy stays flat, as the original's does without WebGL. */
export const endRollPress: EndRollPress | null = null;
