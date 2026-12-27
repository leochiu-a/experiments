// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// <html data-motion="on|off">: on unless the reader asked for reduced motion, pressed "Hold still" on an earlier
// visit, opened ?motion=off, or the browser cannot draw WebGL2. With motion off the page stands on photographs of the
// paintings and every control switches instead of moving.
// <html data-loading> stands until the first painting is ready.

export const STILL_KEY = "vanitas:still";

function prePaint(key: string) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const asked = new URLSearchParams(location.search).get("motion");
  let still = false;
  try {
    still = localStorage.getItem(key) === "1";
  } catch {}
  let able = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    able = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {}
  const on = able && !reduce && asked !== "off" && (!still || asked === "on");
  root.dataset.motion = on ? "on" : "off";
  if (!able || reduce) root.dataset.fixed = "";
  if (!on) return;
  history.scrollRestoration = "manual";
  root.dataset.loading = "";
  // If the scripts never come, the page is still there to read.
  setTimeout(() => {
    if (!("loading" in root.dataset) || "running" in root.dataset) return;
    delete root.dataset.loading;
    root.dataset.motion = "off";
    root.dispatchEvent(new Event("site:state"));
  }, 9000);
}

export const prePaintScript = `(${prePaint.toString()})(${JSON.stringify(STILL_KEY)});`;
