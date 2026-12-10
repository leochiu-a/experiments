// The press's drawing tools, for other parts of the paper that print through it (the colophon's end roll).

import { cameraMatrix, createPress, type Press, type Shot } from "./press-gl";
import { rasterize, type Rasterized } from "./rasterize";

export type { Press, Shot, Rasterized };

/** The original's `B(false, height)`: a press one screen tall (`height` defaults to the window's). */
export const createStage = (height?: number): Press | null => createPress(false, height);

/** The original's `E(elements, width, height, gap, scale, top)`: the laid-out band of the page, as a canvas. */
export const printViews = (
  elements: Element[],
  width: number,
  height: number,
  gap: number,
  scale: number,
  top = 0,
): Rasterized => rasterize(elements, width, height, gap, scale, top);

/** The original's `I(press, shot)`: the view-projection matrix of a camera on the press. */
export const viewProjection = cameraMatrix;
