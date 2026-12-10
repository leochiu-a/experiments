import Lenis from "lenis";
import { useEffect } from "react";
import { useMotion } from "@/lib/proof";

// Smooth scroll (Lenis), only while motion is on. Elements with data-lenis-prevent keep native scroll.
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

/** The smooth scroller, while there is one. */
export function smoothScroller(): Lenis | undefined {
  return lenis;
}

/** Jump straight to a scroll position. */
export function jumpTo(y: number) {
  lenis?.resize();
  lenis?.scrollTo(y, { immediate: true, force: true });
  if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
}

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Glide to a scroll position over `ms`; jumps when there is no smooth scroll. */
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
