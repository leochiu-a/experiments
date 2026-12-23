// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion. With motion off (<html data-motion="off">)
// nothing is hidden, pinned or drifting, and every control works by switching instead of moving.
// A change of the system setting reloads the page, so nothing is left half-animated.
//
// <html data-loading> stands until the first page has its fonts and may come in.

function prePaint() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  reduce.addEventListener("change", () => location.reload());
  root.dataset.motion = reduce.matches ? "off" : "on";
  if (reduce.matches) return;
  history.scrollRestoration = "manual";
  root.dataset.loading = "";
}

export const prePaintScript = `(${prePaint.toString()})();`;
