// The common kit for drawing a halftone scene (bundle 4903–5008).
//
// A scene is painted as continuous tone in grey, once per plate, onto a white sample canvas; the
// screen then turns each plate's grey into dots. Values here are ink coverage: 0 is bare paper,
// 1 is solid ink.

export type Plate = "k" | "second";

/** Where an animated or driven scene is: `open` is the scene's main parameter (0..1). */
export type Pose = { turn: number; open: number; tilt: number; seed?: number };

/** The faces a scene may set type in (the paper's own masthead and headline faces). */
export type Faces = { mast: string; hed: string };

export type Painter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  plate: Plate,
  pose: Pose | undefined,
  faces: Faces,
) => void;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Smoothstep of a value clamped to 0..1. */
export const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** The grey that prints as the given ink coverage. */
export function tone(coverage: number): string {
  const level = Math.round(255 * (1 - clamp01(coverage)));
  return `rgb(${level},${level},${level})`;
}

/** A linear gradient between ink coverages, stops given as [offset, coverage]. */
export function toneGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<readonly [number, number]>,
): CanvasGradient {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, coverage] of stops) gradient.addColorStop(offset, tone(coverage));
  return gradient;
}

/** A small seeded random generator (a linear congruential one), so a scene draws the same each time. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function castShadow(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  blur: number,
  dx: number,
  dy: number,
) {
  ctx.shadowColor = `rgba(0,0,0,${alpha})`;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = dx;
  ctx.shadowOffsetY = dy;
}

export function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

/** Lines of type as rows of grey word blocks, one row at each fraction of the height in `rows`. */
export function typeRows(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rows: readonly number[],
  seed: number,
  coverage: number,
  lineHeight = 0.055,
) {
  const random = seeded(seed);
  const size = Math.min(width, height * 2.4);
  ctx.fillStyle = tone(coverage);
  for (const row of rows) {
    let x = width * 0.06;
    while (x < width * 0.94) {
      const word = size * (0.04 + random() * 0.09);
      if (x + word > width * 0.94) break;
      ctx.fillRect(x, height * row, word, height * lineHeight);
      x += word + size * 0.02;
    }
  }
}

/**
 * One line of word blocks from `from` to `to` at `y`, in the current fill. Words that would touch
 * `gap` (a [left, right] span) are left out, leaving a space for a word set elsewhere.
 */
export function wordRun(
  ctx: CanvasRenderingContext2D,
  from: number,
  to: number,
  y: number,
  lineHeight: number,
  size: number,
  seed: number,
  gap?: readonly [number, number],
) {
  const random = seeded(seed);
  let x = from;
  while (x < to) {
    const word = size * (0.05 + random() * 0.09);
    if (x + word > to) break;
    if (!gap || x + word < gap[0] || x > gap[1]) ctx.fillRect(x, y, word, lineHeight);
    x += word + size * 0.022;
  }
}
