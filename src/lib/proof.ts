"use client";

import { useSyncExternalStore } from "react";

// The reader's proof settings live as attributes on <html> (set before first paint in layout.tsx,
// changed by the switches in the slug bar). Whoever changes one dispatches `fold:proof` on <html>.
export const PROOF_EVENT = "fold:proof";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Motion is on unless the reader turned it off or the system asks for reduced motion. */
export function motionOn(): boolean {
  if (typeof window === "undefined") return true;
  return document.documentElement.getAttribute("data-motion") !== "off" && !matchMedia(REDUCED).matches;
}

/** The edition being read: day or night. */
export function edition(): "day" | "night" {
  if (typeof window === "undefined") return "day";
  return document.documentElement.getAttribute("data-edition") === "night" ? "night" : "day";
}

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const media = matchMedia(REDUCED);
  root.addEventListener(PROOF_EVENT, onChange);
  media.addEventListener("change", onChange);
  return () => {
    root.removeEventListener(PROOF_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}

export function useMotion(): boolean {
  return useSyncExternalStore(subscribe, motionOn, () => true);
}

export function useEdition(): "day" | "night" {
  return useSyncExternalStore(subscribe, edition, () => "day" as const);
}
