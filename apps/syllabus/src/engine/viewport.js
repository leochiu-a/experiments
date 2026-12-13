const DESIGN_WIDTH = 1440;
const resizeListeners = new Set();
const clientWidth = () => document.documentElement.clientWidth || window.innerWidth;
export const viewport = {
  width: clientWidth(),
  height: window.innerHeight,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  scale: clientWidth() / DESIGN_WIDTH,
};
export function onResize(e) {
  return (resizeListeners.add(e), () => resizeListeners.delete(e));
}
function measureViewport() {
  viewport.width = clientWidth();
  viewport.height = window.innerHeight;
  viewport.dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewport.scale = viewport.width / DESIGN_WIDTH;
  document.documentElement.style.setProperty("--vw", `${viewport.width}px`);
  document.documentElement.style.setProperty("--vh", `${viewport.height}px`);
}
export function watchViewport() {
  measureViewport();
  let e,
    t = () => {
      clearTimeout(e);
      e = setTimeout(() => {
        (viewport.width !== clientWidth() || viewport.height !== window.innerHeight) &&
          (measureViewport(), resizeListeners.forEach((e) => e(viewport)));
      }, 100);
    };
  window.addEventListener("resize", t);
  new ResizeObserver(t).observe(document.documentElement);
}
