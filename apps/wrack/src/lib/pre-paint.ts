// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion or the browser cannot draw WebGL2. With motion off
// (<html data-motion="off">) the page is an ordinary one: the sections in their order, a photograph for each thing.
// <html data-loading> stands until the sea has been drawn once.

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
