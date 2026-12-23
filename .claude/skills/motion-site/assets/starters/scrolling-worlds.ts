// Many 3D scenes in one scrolling page, on one canvas: each `[data-scene]` section is a small world
// whose z = 0 plane moves exactly with the document, so 3D and DOM text line up without a hand-off.
// three 0.187.
// - Units: the viewport is H (10) world units tall. In a section's world y = 0 is its top edge and y
//   goes down (negative); x = 0 is the middle. Things in front of or behind z = 0 get parallax free.
// - The canvas is `position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none` with a
//   z-index above the sections (their backgrounds would cover it) and below captions and buttons.
// - The canvas is transparent where a world draws nothing. Only sections on screen draw,
//   each inside its own scissor box, so neighbours never overlap.
// - The camera moves, not the world: `frame.y` is the viewport's middle in the section's world. Use
//   it to time things to where the reader is ("when the glass is at 40% of the screen").
// - Call `ready()` behind the loading screen: it compiles and draws every world once, otherwise the
//   first scroll into each section drops frames.
// - `update` runs every frame for sections on screen. Return false while nothing in the world moves:
//   when all of them do and the page is at rest, nothing is drawn.
// - For passes of your own (outlines, bloom) give `render`. Draw into your target, then call
//   setRenderTarget(null): the canvas gets its scissor box back.
// - `onLost` runs when the browser takes the context away: call stop() and show the still page.
// - Native scroll or Lenis both work; pass Lenis's `animatedScroll` as `scroll` so the canvas and
//   the document read the same number.
// - Returns null without WebGL2; show the still page then.
import * as THREE from "three";
import { disposeTree } from "./three-stage";

/** Viewport height in world units on the z = 0 plane. */
export const H = 10;
const FOV = 32;
const DISTANCE = H / 2 / Math.tan((FOV * Math.PI) / 360);

export type WorldFrame = {
  /** Seconds since the start, and since the last frame. */
  time: number;
  dt: number;
  /** Viewport width in world units. */
  W: number;
  /** World y of the viewport's middle, in this section. */
  y: number;
  /** Section height in viewports. */
  tall: number;
  /** 0 as the section enters at the bottom, 1 as it leaves at the top. */
  p: number;
};
export type World = { scene: THREE.Scene; update: (frame: WorldFrame) => boolean | void };
export type WorldOptions = {
  scroll?: () => number;
  render?: (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) => void;
  onLost?: () => void;
};
export type Worlds = { ready: () => Promise<void>; stop: () => void };

export function createWorlds(
  canvas: HTMLCanvasElement,
  build: Record<string, () => World>,
  {
    scroll = () => window.scrollY,
    render = (renderer, scene, camera) => renderer.render(scene, camera),
    onLost,
  }: WorldOptions = {},
): Worlds | null {
  let renderer: THREE.WebGLRenderer;
  try {
    if (!document.createElement("canvas").getContext("webgl2")) return null;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400);
  camera.position.z = DISTANCE;

  const strips = [...document.querySelectorAll<HTMLElement>("[data-scene]")]
    .filter((el) => build[el.dataset.scene!])
    .map((el) => ({ el, world: build[el.dataset.scene!](), top: 0, height: 0 }));
  type Strip = (typeof strips)[number];

  let [width, height] = [1, 1];
  let drawnAt = NaN; // the scroll position on the canvas; NaN asks for a redraw
  const measure = () => {
    [width, height] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    for (const s of strips) {
      const box = s.el.getBoundingClientRect();
      s.top = box.top + window.scrollY;
      s.height = box.height;
    }
    drawnAt = NaN;
  };

  const frame: WorldFrame = { time: 0, dt: 0, W: 1, y: 0, tall: 1, p: 0 };
  const update = (s: Strip, at: number) => {
    const top = s.top - at;
    frame.W = (width / height) * H;
    frame.y = (top / height - 0.5) * H;
    frame.tall = s.height / height;
    frame.p = Math.min(1, Math.max(0, (height - top) / (height + s.height)));
    return s.world.update(frame) !== false;
  };
  const draw = (s: Strip, at: number) => {
    const top = s.top - at;
    camera.position.y = (top / height - 0.5) * H;
    const from = Math.max(0, top);
    const to = Math.min(height, top + s.height);
    if (to <= from) return;
    renderer.setScissorTest(true);
    renderer.setScissor(0, height - to, width, to - from);
    render(renderer, s.world.scene, camera);
  };
  const clear = () => {
    renderer.setScissorTest(false);
    renderer.clear();
  };

  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    frame.dt = Math.min(0.05, (now - last) / 1000);
    frame.time += frame.dt;
    last = now;
    const at = scroll();
    const seen = strips.filter((s) => s.top - at < height && s.top + s.height > at);
    const moving = seen.map((s) => update(s, at)).some(Boolean);
    if (!moving && at === drawnAt) return;
    drawnAt = at;
    clear();
    for (const s of seen) draw(s, at);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  // The body changes height when fonts land or text wraps, and every section below moves with it.
  const watch = new ResizeObserver(measure);
  watch.observe(canvas);
  watch.observe(document.body);
  measure();

  const lost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", run);
    onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);

  let stopped = false;
  return {
    async ready() {
      for (const s of strips) {
        await renderer.compileAsync(s.world.scene, camera);
        if (stopped) return;
        const middle = s.top + s.height / 2 - height / 2;
        update(s, middle);
        draw(s, middle);
      }
      clear();
      document.addEventListener("visibilitychange", run);
      run();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", run);
      for (const s of strips) disposeTree(s.world.scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
