// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// <html data-motion="on|off">: on (the island) unless the reader asked for reduced motion, chose the paper round on an
// earlier visit, opened ?motion=off, or the browser cannot draw WebGL2. Off shows the same places as a page.
// <html data-able>: the browser can draw it, so the paper page may offer the drive. Reduced motion only sets the default:
// whoever presses the button wants it.
// <html data-loading> stands until the island is ready, <html data-driving> while the float is out.

export const PAPER_KEY = "float:paper";

function prePaint(key: string) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const asked = new URLSearchParams(location.search).get("motion");
  let chosen: string | null = null;
  try {
    chosen = localStorage.getItem(key);
  } catch {}
  let able = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    able = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {}
  const paper = asked ? asked === "off" : reduce || chosen === "1";
  if (able) root.dataset.able = "";
  root.dataset.motion = able && !paper ? "on" : "off";
  if (root.dataset.motion === "off") return;
  root.dataset.loading = "";
  // If the scripts never come, there is still the page.
  setTimeout(() => {
    if (!("loading" in root.dataset) || "running" in root.dataset) return;
    delete root.dataset.loading;
    root.dataset.motion = "off";
    root.dispatchEvent(new Event("site:state"));
  }, 12000);
}

export const prePaintScript = `(${prePaint.toString()})(${JSON.stringify(PAPER_KEY)});`;
