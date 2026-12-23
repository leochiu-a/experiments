import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { isWide, motionOn } from "@/lib/motion";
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

/** Once the wheel rests with more than half of a whole-screen section in view, the page settles on it. */
export function settle(root: Element) {
  const sections = [...root.querySelectorAll<HTMLElement>("[data-snap]")];
  if (!lenis || !sections.length) return () => {};
  let timer = 0;
  const rest = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!isWide() || !lenis || lenis.isStopped) return;
      const best = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        const share = (Math.min(bottom, innerHeight) - Math.max(top, 0)) / innerHeight;
        return share > 0.5 && Math.abs(top) > 1;
      });
      if (best) lenis.scrollTo(best, { duration: SLOW, easing: gsap.parseEase("Ease") });
    }, 60);
  };
  lenis.on("scroll", rest);
  return () => {
    clearTimeout(timer);
    lenis?.off("scroll", rest);
  };
}
