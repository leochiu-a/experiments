import { gsap } from "gsap";
import { Camera, Renderer, Transform } from "ogl";
import { onResize, viewport } from "./viewport.js";

export const stage = {
  gl: null,
  renderer: null,
  camera: null,
  scene: null,
  items: new Set(),
  supported: false,
};
export function createStage() {
  if (stage.renderer || document.documentElement.classList.contains("no-gl")) return stage;
  let e;
  try {
    e = new Renderer({
      alpha: true,
      antialias: false,
      dpr: viewport.dpr,
      powerPreference: "high-performance",
    });
  } catch {
    return (document.documentElement.classList.add("no-gl"), stage);
  }
  let t = e.gl;
  t.canvas.classList.add("stage");
  (document.querySelector(".page") ?? document.body).prepend(t.canvas);
  let n = new Camera(t, { near: -1e3, far: 1e3 }),
    r = new Transform();
  return (
    Object.assign(stage, { gl: t, renderer: e, camera: n, scene: r, supported: true }),
    document.documentElement.classList.add("has-gl"),
    resizeStage(),
    onResize(resizeStage),
    gsap.ticker.add(renderStage),
    stage
  );
}
function resizeStage() {
  let { renderer: e, camera: t } = stage;
  e &&
    ((e.dpr = viewport.dpr),
    e.setSize(viewport.width, viewport.height),
    t.orthographic({
      left: -viewport.width / 2,
      right: viewport.width / 2,
      top: viewport.height / 2,
      bottom: -viewport.height / 2,
    }),
    stage.items.forEach((e) => e.resize?.()));
}
function renderStage(e) {
  let { renderer: t, scene: n, camera: r, items: i } = stage;
  i.forEach((t) => t.update(e));
  t.render({ scene: n, camera: r });
}
export function addToStage(e) {
  return (stage.items.add(e), () => stage.items.delete(e));
}
