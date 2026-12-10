"use client";

// A picture printed as a halftone: a scene drawn in code, screened into dots on a canvas.
// STUB from the foundation step. The halftone builder replaces the body with the real renderer;
// the props and the rendered <canvas> attributes are the contract the page components rely on.

export type HalftoneScene =
  | "front"
  | "web"
  | "markup"
  | "leading"
  | "cut"
  | "clock"
  | "correct"
  | "candle"
  | "glass"
  | "bell"
  | "links"
  | "tag"
  | "leads"
  | "paste";

export type HalftoneProps = {
  scene: HalftoneScene;
  /** Second ink printed with black. */
  duo?: "yellow" | "cyan" | "magenta";
  /** Dot pitch in CSS px. Defaults to the paper's --dot-pitch. */
  pitch?: number;
  /** Seconds in one loop of an animated scene. Still scenes have none. */
  loop?: number;
  label: string;
};

export function Halftone({ scene, duo, pitch, loop, label }: HalftoneProps) {
  return (
    <canvas
      data-halftone={scene}
      data-duo={duo}
      data-pitch={pitch}
      data-loop={loop}
      role="img"
      aria-label={label}
    />
  );
}
