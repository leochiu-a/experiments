"use client";

import { useEffect } from "react";
import { useFitText } from "@/components/shell/fit-text";
import { announceProof } from "@/components/shell/proof-settings";
import { useRoll } from "@/components/shell/roll";
import { useSmoothScroll } from "@/components/shell/smooth-scroll";
import type { RollPath } from "@/lib/pages";

/** The slug bar comes up once its face has loaded. */
function useBarUp() {
  useEffect(() => {
    const root = document.documentElement;
    const face = getComputedStyle(root).getPropertyValue("--ff-agate").trim() || "sans-serif";
    const up = () => root.setAttribute("data-bar", "");
    document.fonts.load(`700 12px ${face}`).then(up, up);
  }, []);
}

/** A night edition that follows the device changes with it. */
function useDeviceEdition() {
  useEffect(() => {
    const dark = matchMedia("(prefers-color-scheme: dark)");
    dark.addEventListener("change", announceProof);
    return () => dark.removeEventListener("change", announceProof);
  }, []);
}

// What the paper does as a whole, not any one page: smooth scroll, the roll, headline fitting.
// The smooth scroll comes first so the roll opens with it in place.
export function ShellEffects({ at }: { at: RollPath | null }) {
  useSmoothScroll();
  useRoll(at);
  useFitText();
  useBarUp();
  useDeviceEdition();
  return null;
}
