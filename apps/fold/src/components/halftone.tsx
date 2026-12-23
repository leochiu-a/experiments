// A picture printed as a halftone: a scene drawn in code, screened into dots on a canvas.
// The renderer and the scenes live in `@/lib/halftone`; this component wires one canvas to them:
// - plates it when it comes within reach of the viewport (and frees it when far away), re-plates on
//   resize, on `fold:proof` (edition, pitch) and once the fonts are in, and on `fold:plating`;
// - lets the loupe follow the pointer over it;
// - with motion on, poses it: `loop` scenes run on the shared loop clock, the front picture follows
//   the scroll and pointer, and the desk figures (markup, leading, cut) play out as they scroll.
//   With motion off every scene shows its still.

import { useEffect, useRef } from "react";
import { driveDesk, driveFront } from "@/lib/halftone/drive";
import { runLoop } from "@/lib/halftone/loop";
import { followPointer } from "@/lib/halftone/loupe";
import { isPlated, plate, unplate, unpose } from "@/lib/halftone/plate";
import type { SceneName } from "@/lib/halftone/scenes";
import { PROOF_EVENT, useMotion } from "@/lib/proof";

export type HalftoneScene = SceneName;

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

const DESK_FIGURES: ReadonlySet<HalftoneScene> = new Set(["markup", "leading", "cut"]);

export function Halftone({ scene, duo, pitch, loop, label }: HalftoneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  // Plating. Declared first so that on unmount it frees the canvas before the pose is dropped.
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const root = document.documentElement;
    let frame = 0;
    let live = true;
    const replate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (isPlated(canvas)) plate(canvas);
      });
    };
    // Plate within a viewport and a half of the screen; free the canvas beyond that.
    const reach = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) unplate(canvas);
          else if (!isPlated(canvas)) plate(canvas);
        }
      },
      { rootMargin: "150% 0px" },
    );
    reach.observe(canvas);
    // Something is about to show this picture out of the ordinary flow (a page turn, the press):
    // plate it now, then let the observer decide again.
    let recheck = 0;
    const onPlating = (event: Event) => {
      const detail = (event as CustomEvent<Node | null>).detail;
      if (detail && !detail.contains(canvas)) return;
      if (!isPlated(canvas)) plate(canvas);
      recheck = window.setTimeout(() => {
        reach.unobserve(canvas);
        reach.observe(canvas);
      }, 0);
    };
    const resize = new ResizeObserver(replate);
    resize.observe(canvas);
    root.addEventListener("fold:plating", onPlating);
    root.addEventListener(PROOF_EVENT, replate);
    document.fonts.ready.then(() => live && replate());
    const stopLoupe = followPointer(canvas);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      clearTimeout(recheck);
      reach.disconnect();
      resize.disconnect();
      root.removeEventListener("fold:plating", onPlating);
      root.removeEventListener(PROOF_EVENT, replate);
      stopLoupe();
      unplate(canvas);
    };
  }, [scene, duo, pitch]);

  // Posing, with motion on only. Dropping the pose brings back the still.
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !motion) return;
    let stop: (() => void) | undefined;
    if (loop) stop = runLoop(canvas, loop);
    else if (scene === "front") stop = driveFront(canvas);
    else if (
      DESK_FIGURES.has(scene) &&
      !canvas.closest("[data-taxi-view]")?.querySelector(".sheet[data-reels]")
    )
      stop = driveDesk(canvas);
    return () => {
      stop?.();
      unpose(canvas);
    };
  }, [scene, loop, motion]);

  return (
    <canvas
      ref={ref}
      data-halftone={scene}
      data-duo={duo}
      data-pitch={pitch}
      data-loop={loop}
      role="img"
      aria-label={label}
    />
  );
}
