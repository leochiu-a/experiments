// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// Motion is on unless the reader asked for reduced motion: written to <html data-motion>, which the
// still styles read (styles/still.css); the page module only starts when it says "on"
// (lib/motion.ts). A change of the system setting reloads the page, so nothing is left
// half-animated. WebGL is not part of the switch: like the original, the page shows its pictures as
// plain images when it has none.
//
// With motion on, the original's own head script follows (start at the top, never restore), and
// <html data-loading> holds the site bar back until the preloader has handed over to the page.

function prePaint(home: boolean) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  root.dataset.motion = reduce.matches ? "off" : "on";
  reduce.addEventListener("change", () => location.reload());
  if (root.dataset.motion !== "on") return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  // Only the page has the preloader that clears it: a 404 must never wait for one.
  if (home) root.dataset.loading = "";
}

export function prePaintScript(home: boolean) {
  return `(${prePaint.toString()})(${home});`;
}
