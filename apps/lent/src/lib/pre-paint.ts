// What runs in <head> before the first paint. Server-safe.
//
// Motion is on unless the reader asked for reduced motion. With motion off (<html data-motion="off">) every
// picture stands still, every line of text is there and nothing covers the page. A change of the system
// setting reloads the page, so nothing is left half-animated.
//
// <html data-loading> keeps the cover down until the pictures of the things and the fonts are in (engine/story.ts).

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
  }, 7000);
}

export const prePaintScript = `(${prePaint.toString()})();`;
