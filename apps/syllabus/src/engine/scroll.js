import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";

const LERP = 0.1;
const WHEEL_MULTIPLIER = 1;
export const scroll = { y: 0, velocity: 0, lenis: null };
export function startSmoothScroll() {
  let e = new Lenis({ lerp: LERP, wheelMultiplier: WHEEL_MULTIPLIER, smoothWheel: true, autoRaf: false });
  return (
    (scroll.lenis = e),
    e.on("scroll", (e) => {
      scroll.y = e.scroll;
      scroll.velocity = gsap.utils.clamp(-1, 1, e.velocity / 60);
      ScrollTrigger.update();
    }),
    gsap.ticker.add((t) => e.raf(t * 1e3)),
    gsap.ticker.lagSmoothing(0),
    e
  );
}
export function stopScroll() {
  scroll.lenis?.stop();
}
export function startScroll() {
  scroll.lenis?.start();
}
