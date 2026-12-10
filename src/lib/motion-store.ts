"use client";
// One source of truth for "is motion on", readable outside React (by imperative scene code) and
// inside it (by components that must tear their effects down when motion goes off).
//
// State lives as attributes on <html>, written before first paint by PRE_PAINT_SCRIPT below and
// changed later by switches. Whoever changes one dispatches STATE_EVENT on <html>.
// Rename the prefix ("site") per project; keep the shape.
import { useSyncExternalStore } from "react";

import { REDUCED, STATE_EVENT, STORAGE_KEY } from "./pre-paint";

export { STATE_EVENT };

/** Motion is on unless the reader switched it off or the OS asks for reduced motion. */
export function motionOn(): boolean {
  if (typeof window === "undefined") return true;
  return document.documentElement.getAttribute("data-motion") !== "off" && !matchMedia(REDUCED).matches;
}

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const media = matchMedia(REDUCED);
  root.addEventListener(STATE_EVENT, onChange);
  media.addEventListener("change", onChange);
  return () => {
    root.removeEventListener(STATE_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}

/** Re-renders when motion turns on or off. Server snapshot is "on" so markup matches the default. */
export function useMotion(): boolean {
  return useSyncExternalStore(subscribe, motionOn, () => true);
}

/** Switch motion and tell everyone. */
export function setMotion(on: boolean) {
  const root = document.documentElement;
  if (on) root.removeAttribute("data-motion");
  else root.setAttribute("data-motion", "off");
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, motion: on ? undefined : "off" }));
  } catch {}
  root.dispatchEvent(new CustomEvent(STATE_EVENT));
}
