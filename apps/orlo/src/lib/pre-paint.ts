// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion or the browser cannot draw WebGL2. With motion off
// (<html data-motion="off">) nothing is pinned or hidden: every section is as tall as what it says, a still from
// the scene lies behind it, and every control works by switching instead of moving.
//
// <html data-loading> stands until the scene is ready to be drawn.

function prePaint() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  reduce.addEventListener("change", () => location.reload());
  let able = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    able = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {}
  const on = able && !reduce.matches;
  root.dataset.motion = on ? "on" : "off";
  if (!on) return;
  history.scrollRestoration = "manual";
  root.dataset.loading = "";
}

export const prePaintScript = `(${prePaint.toString()})();`;
