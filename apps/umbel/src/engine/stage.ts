import {
  Color,
  type Material,
  type Mesh,
  type Object3D,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";

export type Stage = {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  /** Asks for one frame. */
  draw: () => void;
  destroy: () => void;
};

type Options = {
  /** Before each frame, with the seconds since the last one. Return true to be called again. */
  frame: (seconds: number, now: number) => boolean;
  sized?: (width: number, height: number) => void;
  fov?: number;
  ratio?: number;
};

/** A three.js canvas that fills `host`, draws only while it is in the window, and rests when nothing moves.
    Returns undefined without WebGL2: the page under it then has to do. */
export function makeStage(
  host: HTMLElement,
  { frame, sized, fov = 45, ratio = 2 }: Options,
): Stage | undefined {
  // Asked for here, because three.js writes errors to the console where there is none.
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    antialias: ratio > 1,
    alpha: true,
    powerPreference: "high-performance",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(ratio, devicePixelRatio || 1));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(new Color(0), 0);
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 200);
  let seen = false;
  let asked = 0;
  let last = 0;

  const render = (now: number) => {
    asked = 0;
    // After a rest the first frame counts as a short one.
    const seconds = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    const more = frame(seconds, now / 1000);
    renderer.render(scene, camera);
    last = more ? now : 0;
    if (more) draw();
  };
  const draw = () => {
    if (seen && !document.hidden) asked ||= requestAnimationFrame(render);
  };
  const size = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    sized?.(width, height);
    // Setting the size empties the canvas, so it is drawn at once and not a frame later.
    if (seen) renderer.render(scene, camera);
    draw();
  });
  size.observe(host);
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    last = 0;
    draw();
  });
  sight.observe(host);
  document.addEventListener("visibilitychange", draw);

  return {
    renderer,
    scene,
    camera,
    draw,
    destroy() {
      cancelAnimationFrame(asked);
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", draw);
      free(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

function free(root: Object3D) {
  root.traverse((object) => {
    const { geometry, material } = object as Mesh;
    geometry?.dispose();
    for (const one of [material].flat().filter(Boolean) as Material[]) {
      for (const value of Object.values(one)) if (value instanceof Texture) value.dispose();
      one.dispose();
    }
  });
}
