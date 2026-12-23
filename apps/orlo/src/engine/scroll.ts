import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { motionOn } from "@/lib/motion";

// One smooth scroll for the visit. It is not made where motion is off. engine/story.ts turns it.

let lenis: Lenis | undefined;

export function startScroll() {
  if (motionOn()) lenis ??= new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
  return lenis;
}

export function endScroll() {
  lenis?.destroy();
  lenis = undefined;
}

export function scrollTo(y: number, jump = false) {
  if (lenis) lenis.scrollTo(y, { immediate: jump, force: true, duration: 1.6 });
  else window.scrollTo(0, y);
}

let holds = 0;
/** Holds the page still while something lies over it. Returns what lets it go. */
export function hold() {
  let held = true;
  holds++;
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
  return () => {
    if (!held) return;
    held = false;
    if (--holds) return;
    document.documentElement.style.overflow = "";
    lenis?.start();
  };
}
