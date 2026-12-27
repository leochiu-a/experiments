// What runs in <head> before the first paint. Server-safe.
//
// Motion is on unless the reader asked for reduced motion. With motion off (<html data-motion="off">) the first
// screen is one drawing, the boxes lie in a list and the chapter is a column of pages. A change of the system
// setting reloads the page, so nothing is left half-animated.
//
// <html data-loading> keeps the cover down until fonts and first drawings are in (engine/passage.ts).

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
