// What runs in <head> before the first paint. Server-safe.
//
// Motion is on unless the reader asked for reduced motion or the browser has no WebGL2. With motion off
// (<html data-motion="off">) the page is a plain document with still pictures. A change of the system setting
// reloads the page, so nothing is left half-animated.
//
// <html data-loading> shows the ring being wound until the machine stands behind it (engine/main.ts).

function prePaint() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  reduce.addEventListener("change", () => location.reload());
  root.dataset.motion = reduce.matches || !("WebGL2RenderingContext" in window) ? "off" : "on";
  if (root.dataset.motion === "off") return;
  root.dataset.loading = "";
  // Should the script never arrive, the page is shown still.
  setTimeout(() => {
    if (!("loading" in root.dataset)) return;
    delete root.dataset.loading;
    root.dataset.motion = "off";
  }, 7000);
}

export const prePaintScript = `(${prePaint.toString()})();`;
