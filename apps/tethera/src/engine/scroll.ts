import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger, SLOW } from "./gsap";

// One smooth scroll for the whole visit. It is not made where motion is off.

let lenis: Lenis | undefined;

export function scroller() {
  if (!lenis && motionOn()) {
    lenis = new Lenis({
      duration: SLOW,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      touchMultiplier: 2,
      anchors: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return lenis;
}

export function scrollTo(y: number, jump = false) {
  if (lenis) lenis.scrollTo(y, { immediate: jump, force: true });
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
