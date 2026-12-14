// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion or the browser has no WebGL2 (the scene
// samples 3D textures, which need it). Written to <html data-motion>, which the still styles read
// (styles/still.css); the engine only starts when it says "on" (lib/motion.ts). A change of the
// system setting reloads the page, so nothing is left half-animated.
//
// With motion on, the page starts behind the original's gate (<html class="gate">: the loader and
// its two enter buttons), at the top, and the site bar waits until the reader has entered.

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
