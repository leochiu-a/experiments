// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion. With motion off (<html data-motion="off">)
// nothing is hidden, wiped or scrambled, and every control works by switching instead of moving.
// A change of the system setting reloads the page, so nothing is left half-animated.
//
// <html data-intro> is the black sheet with the count on it. engine/wipe.ts takes it off.

function prePaint() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  reduce.addEventListener("change", () => location.reload());
  root.dataset.motion = reduce.matches ? "off" : "on";
  if (reduce.matches) return;
  history.scrollRestoration = "manual";
  root.dataset.intro = "";
}

export const prePaintScript = `(${prePaint.toString()})();`;
