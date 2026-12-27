// What runs in <head> before the first paint. Server-safe.
//
// Motion is on unless the reader asked for reduced motion. With motion off (<html data-motion="off">) every
// drawing stands in its first pose, the whole road is there and nothing is hidden. A change of the system
// setting reloads the page, so nothing is left half-animated.
//
// <html data-loading> keeps the cover down until the fonts are in (engine/cover.ts).

function prePaint() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  reduce.addEventListener("change", () => location.reload());
  root.dataset.motion = reduce.matches ? "off" : "on";
  if (reduce.matches) return;
  root.dataset.loading = "";
  // Should the script never arrive, the page is shown still.
  setTimeout(() => {
    if (!("loading" in root.dataset)) return;
    delete root.dataset.loading;
    root.dataset.motion = "off";
  }, 6000);
}

export const prePaintScript = `(${prePaint.toString()})();`;
