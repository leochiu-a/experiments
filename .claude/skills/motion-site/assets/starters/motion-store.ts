"use client";
// One source of truth for "is motion on", readable outside React (by imperative scene code) and
// inside it (by components that must tear their effects down when motion goes off).
//
// State lives as attributes on <html>, written before first paint by PRE_PAINT_SCRIPT below and
// changed later by switches. Whoever changes one dispatches STATE_EVENT on <html>.
// Rename the prefix ("site") per project; keep the shape.
import { useSyncExternalStore } from "react";

export const STATE_EVENT = "site:state";
const REDUCED = "(prefers-reduced-motion: reduce)";
const STORAGE_KEY = "site-state";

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

/**
 * Inline in <head> (root layout: <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />,
 * and <html suppressHydrationWarning>). It applies saved state before the first paint so nothing
 * flashes, and decides whether the intro runs. `introPaths` lists the routes that have an intro:
 * a 404 or any route without the component that clears the intro attributes must not get them,
 * or its screen stays covered.
 */
export const prePaintScript = (introPaths: string[]) => `(function () {
  var root = document.documentElement;
  try {
    var saved = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) || '{}');
    var query = new URLSearchParams(location.search);
    var motion = query.get('motion') || saved.motion;
    if (motion === 'off') root.setAttribute('data-motion', 'off');
  } catch (error) {}
  try { history.scrollRestoration = 'manual'; } catch (error) {}
  var still = matchMedia(${JSON.stringify(REDUCED)}).matches || root.getAttribute('data-motion') === 'off';
  var path = location.pathname.replace(/\\/?$/, '/');
  if (!still && ${JSON.stringify(introPaths)}.indexOf(path) >= 0 && window.scrollY <= 4) {
    root.setAttribute('data-intro', '');
    // Safety net: never leave the cover up if the intro code fails to load.
    setTimeout(function () { root.removeAttribute('data-intro'); }, 9000);
  }
})();`;
