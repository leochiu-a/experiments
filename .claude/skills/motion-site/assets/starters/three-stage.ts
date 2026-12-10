// three.js stage with the lifecycle a production motion site needs. Verified against three 0.187
// and @types/three 0.187.
// - Returns null without WebGL2 (three r163+ supports WebGL2 only); the caller shows the fallback.
// - Pixel ratio capped at 2; size follows the host via ResizeObserver.
// - Renders on demand (invalidate) or continuously (setAnimating), and only while the host is on
//   screen and the tab is visible: an idle page costs nothing.
// - Colour: sRGB output, no tone mapping, sRGB textures, so DOM-sampled colours (CSS custom
//   properties, page snapshots) come out of the scene identical to the page around it.
// - destroy() disposes every geometry, material and texture in the scene, then the renderer, and
//   forces context loss so the GPU memory is returned now.
import * as THREE from "three";

export type ThreeStage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Ask for one frame (render on demand). */
  invalidate: () => void;
  /** Run every frame while on screen (true), or only on invalidate (false). */
  setAnimating: (on: boolean) => void;
  destroy: () => void;
};

type Options = {
  /** Called before each render with the time in ms. Mutate the scene here. */
  onFrame?: (time: number, stage: ThreeStage) => void;
  alpha?: boolean;
  fov?: number;
};

export const hasWebGL2 = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

export function createThreeStage(host: HTMLElement, { onFrame, alpha = false, fov = 30 }: Options = {}): ThreeStage | null {
  if (!hasWebGL2()) return null;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 1, 10000);
  let animating = false;
  let seen = false;
  let frame = 0;

  const stage: ThreeStage = {
    renderer,
    scene,
    camera,
    invalidate: () => {
      if (seen && !document.hidden) frame ||= requestAnimationFrame(render);
    },
    setAnimating: (on) => {
      animating = on;
      stage.invalidate();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", stage.invalidate);
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };

  function render(time: number) {
    frame = 0;
    onFrame?.(time, stage);
    renderer.render(scene, camera);
    if (animating) stage.invalidate();
  }

  const sizes = new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    stage.invalidate();
  });
  sizes.observe(host);
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    stage.invalidate();
  });
  sight.observe(host);
  document.addEventListener("visibilitychange", stage.invalidate);
  return stage;
}

/** Disposes geometries, materials and every texture a material holds, for a whole subtree. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const material of materials) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
  });
}

/**
 * A texture from a 2D canvas (a page snapshot, text, a halftone). Set `texture.needsUpdate = true`
 * after redrawing the canvas. Anisotropy keeps text legible on planes seen at an angle.
 */
export function canvasTexture(canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/** Camera distance at which a plane `height` world units tall exactly fills the view (fov in degrees). */
export const facingDistance = (height: number, fovDegrees: number) =>
  height / 2 / Math.tan(THREE.MathUtils.degToRad(fovDegrees) / 2);
