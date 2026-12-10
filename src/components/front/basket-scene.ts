// The basket on the spiked page: a wire wastepaper basket under the press room's lamp, with the
// pages of this edition screwed up into balls in it, drawn in WebGL (bundle `Mr`, 9367–9700).
// The scene belongs with the stone's metal-type renderer (src/components/stone/), which shares its
// lighting and paper. This is the seam the spiked page builds it through.

import type { LastCopy } from "./last-copy";

export type SpikedEntry = {
  hed: string;
  /** Page number, or "" for the way back to the front. */
  page: string;
  href: string;
  /** The ball that is not a page of this edition: the last copy, or the way to the front. */
  lost?: boolean;
};

export type BasketSceneOptions = {
  /** The `[data-spike]` section, laid out as the stage (`data-live`). The scene draws inside it. */
  stage: HTMLElement;
  pages: SpikedEntry[];
  /** The last copy thrown from the end roll, with its box relative to the stage. */
  arriving?: Pick<LastCopy, "print" | "box">;
  /** A ball has been smoothed out and is being read, or put back (null). */
  onRead(entry: SpikedEntry | null): void;
  /** The reader asked to follow the page being read. */
  onFollow(): void;
};

export type BasketScene = {
  /** Screw the page being read up again and drop it back in the basket. */
  putBack(): void;
  destroy(): void;
};

/**
 * Builds the basket in the stage, or returns null when it can't be (no WebGL, or the scene is not
 * in this build), in which case the page falls back to the 2D basket of halftone balls.
 */
export function buildBasketScene(options: BasketSceneOptions): BasketScene | null {
  void options;
  return null;
}
