"use client";
// Lenis smooth scroll, alive only while motion is on, plus the two moves every motion site needs:
// jump (instant, e.g. restoring a position) and glide (eased, e.g. a link to another section).
// Verified against lenis 1.3.x types: options lerp, autoRaf, anchors, prevent; scrollTo(target,
// { immediate, force, duration, easing, onComplete }). Elements with data-lenis-prevent scroll natively.
import Lenis from "lenis";
import { useEffect } from "react";
import { useMotion } from "./motion-store";

let lenis: Lenis | undefined;

export function useSmoothScroll() {
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const instance = new Lenis({ autoRaf: true, anchors: true, lerp: 0.14 });
    lenis = instance;
    return () => {
      instance.destroy();
      if (lenis === instance) lenis = undefined;
    };
  }, [motion]);
}

export const smoothScroller = () => lenis;

/** Straight to `y`. Works with or without Lenis. */
export function jumpTo(y: number) {
  lenis?.resize();
  lenis?.scrollTo(y, { immediate: true, force: true });
  if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
}

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Ease to `y` over `ms`; resolves on arrival (or after a timeout, so callers never hang). */
export function glideTo(y: number, ms: number): Promise<void> {
  const scroller = lenis;
  if (!scroller) {
    jumpTo(y);
    return Promise.resolve();
  }
  scroller.resize();
  return new Promise((resolve) => {
    const giveUp = window.setTimeout(resolve, ms + 600);
    scroller.scrollTo(y, {
      duration: ms / 1000,
      easing: easeInOutQuad,
      force: true,
      onComplete: () => {
        window.clearTimeout(giveUp);
        resolve();
      },
    });
  });
}
