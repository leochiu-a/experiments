// What the end roll needs from the rest of the paper. The last copy is cut and folded on the same
// WebGL press that runs the paper at the start (bundle `B`), printed from the page by the press's
// DOM-to-canvas printer (`E`), and when thrown away it lands on the spike (`di`).

import { handToSpike } from "@/components/front/last-copy";
import { createStage, printViews, viewProjection, type Press, type Shot } from "@/components/press/stage";

export type PressStage = Press;
export type PressCamera = Pick<Shot, "eye" | "target">;

export const endRollPress = {
  /** A stage the height of the last copy, or null when there is no WebGL. */
  createStage: (height: number) => createStage(height),
  /** Print the page views as they stand from `top` (viewport px) down, at `scale`. */
  printViews: (views: Element[], width: number, height: number, gap: number, scale: number, top: number) =>
    printViews(views, width, height, gap, scale, top).canvas,
  viewProjection,
  handToSpike,
};

export type EndRollPress = typeof endRollPress;
