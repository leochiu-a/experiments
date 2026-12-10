"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/proof";
import { reelMode, runReels } from "./reels";

/**
 * The reels of Page 2. Render it right after the page's `[data-taxi-view]`: it is the spacer that keeps
 * the page's place on the roll while the page is held still between the reels. With motion off the page
 * scrolls as printed.
 */
export function WebReels() {
  const spacerRef = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const spacer = spacerRef.current;
    const view = spacer?.previousElementSibling;
    if (!motion || !spacer || !(view instanceof HTMLElement) || !view.querySelector(".sheet[data-reels]")) return;
    const mode = reelMode();
    if (mode === "none") return;
    return runReels(view, spacer, mode);
  }, [motion]);

  return <div ref={spacerRef} aria-hidden="true" hidden />;
}
