// Scroll-driven motion without a library: progress of an element through the viewport, eased
// toward its target every frame, only while on screen, and self-throttling when a frame is slow.
// Use for anything whose pose is a function of scroll (a figure unfolding, a camera along a path).
// Call drive() only while motion is on; call the returned stop() when motion goes off or on unmount,
// then put the element back in its still pose.

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const smoothstep = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
export const smootherstep = (value: number) => {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * 0 when the element's top enters at the bottom of the viewport, 1 when its bottom leaves at the top.
 * Remap a sub-range with `(p - start) / span` and clamp, e.g. clamp01((p - 0.12) / 0.7).
 */
export function viewProgress(element: Element): number {
  const box = element.getBoundingClientRect();
  const viewport = window.innerHeight;
  return clamp01((viewport - box.top) / (viewport + box.height));
}

type DriveOptions = {
  /** Target value for the current scroll (any number; usually built from viewProgress). */
  target: () => number;
  /** Apply the eased value: set a uniform, pose a canvas, write a CSS variable. */
  apply: (value: number) => void;
  /** Fraction of the remaining distance covered per frame (0.2–0.25 feels like the press sites). */
  ease?: number;
  /** A frame of apply() slower than this (ms) makes the next one skip, halving the cost. */
  budget?: number;
  /** Called once each time the value comes to rest (tests wait on this before screenshots). */
  onRest?: (value: number) => void;
};

export function drive(element: Element, { target, apply, ease = 0.25, budget = 9, onRest }: DriveOptions): () => void {
  let current = target();
  let frame = 0;
  let seen = false;
  let slow = false;
  let skip = false;
  let moving = false;
  apply(current);

  const rest = () => {
    if (moving) onRest?.(current);
    moving = false;
  };

  const step = () => {
    frame = 0;
    if (!seen) return;
    const goal = target();
    if (Math.abs(goal - current) < 0.0005) return rest(); // at rest: stop asking for frames
    moving = true;
    current += (goal - current) * ease;
    skip = slow && !skip;
    if (!skip) {
      const started = performance.now();
      apply(current);
      slow = performance.now() - started > budget;
    }
    schedule();
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(step);
  };
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    // Left the viewport mid-ease (a fast scroll, a glide past it): settle at the target now, or
    // coming back later replays the rest of the range on screen from the stale value.
    if (!seen && Math.abs(target() - current) >= 0.0005) {
      apply((current = target()));
      rest();
    }
    schedule();
  });
  sight.observe(element);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    sight.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
