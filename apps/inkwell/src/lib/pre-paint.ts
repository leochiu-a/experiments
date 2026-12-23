// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion or the browser has no WebGL2. Written to
// <html data-motion>: "off" shows the still page (styles/still.css: pictures of the scenes with their
// captions), and the engine never loads. A change of the system setting reloads the page, so nothing
// is left half-animated.
//
// With motion on, the page starts at the top behind the gate (<html class="gate">).

function prePaint(home: boolean) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let gl = false;
  try {
    gl = Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {}
  root.dataset.motion = gl && !reduce.matches ? "on" : "off";
  reduce.addEventListener("change", () => location.reload());
  if (root.dataset.motion !== "on" || !home) return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  root.classList.add("gate");
}

export function prePaintScript(home: boolean) {
  return `(${prePaint.toString()})(${home});`;
}
