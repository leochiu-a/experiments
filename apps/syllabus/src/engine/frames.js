// Every frame of the page comes from gsap's ticker: Lenis, the WebGL stage and each tween ride it.
// The original keeps it running forever; here it sleeps once nothing moves, and input wakes it.
// A new tween wakes it too (gsap does that itself), so code-started motion needs nothing extra.
import { gsap } from "gsap";
import { scroll } from "./scroll.js";

const CALM_FRAMES = 3;
const WAKERS = ["wheel", "pointermove", "pointerdown", "keydown", "touchstart", "scroll", "resize"];
const moving = new Set();

// Register a check that is true while something outside gsap's tweens still moves.
export function keepAwakeWhile(check) {
  moving.add(check);
  return () => moving.delete(check);
}

const tweening = () => gsap.globalTimeline.getChildren(false, true, true).some((t) => t.isActive());
const busy = () => Boolean(scroll.lenis?.isScrolling) || tweening() || [...moving].some((check) => check());

export function sleepWhenIdle() {
  let calm = 0;
  let asleep = false;
  const wake = () => {
    if (!asleep) return;
    asleep = false;
    calm = 0;
    // Lenis measures its step from its last frame: without this the first one jumps the whole sleep.
    if (scroll.lenis) scroll.lenis.time = 0;
    gsap.ticker.wake();
  };
  gsap.ticker.add(() => {
    asleep = false;
    calm = busy() ? 0 : calm + 1;
    if (calm < CALM_FRAMES) return;
    asleep = true;
    gsap.ticker.sleep();
  });
  for (const type of WAKERS) window.addEventListener(type, wake, { passive: true, capture: true });
}
