// The three.js stage the boxes and the pages stand on. One unit is one CSS pixel at z = 0, with the origin in the
// middle of the window, so scene and page are laid out in the same numbers. Behind everything lies one shader.
import * as THREE from "three";

export type Stage = ReturnType<typeof createStage>;

const FOV = 24;

export function createStage(
  host: HTMLElement,
  ground: { fragment: string; uniforms: Record<string, THREE.IUniform> },
) {
  // Asked first, because three.js writes errors to the console when it is refused.
  if (!document.createElement("canvas").getContext("webgl2")) return null;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const dpr = Math.min(2, devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 12000);
  const size = new THREE.Vector2();
  const uniforms = { ...ground.uniforms, uSize: { value: size }, uDpr: { value: dpr } };
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `uniform vec2 uSize; uniform float uDpr;\n${GRAIN}\n${ground.fragment}`,
    }),
  );
  sheet.frustumCulled = false;
  sheet.renderOrder = -1;
  scene.add(sheet);

  const fit = () => {
    size.set(host.clientWidth, host.clientHeight);
    renderer.setSize(size.x, size.y);
    camera.aspect = size.x / size.y;
    camera.position.z = size.y / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
  };
  fit();
  const sizes = new ResizeObserver(fit);
  sizes.observe(host);
  const caster = new THREE.Raycaster();
  return {
    renderer,
    scene,
    camera,
    size,
    render: () => renderer.render(scene, camera),
    /** What lies under a point of the window. */
    hit(x: number, y: number, among: THREE.Object3D[]) {
      caster.setFromCamera(new THREE.Vector2((x / size.x) * 2 - 1, 1 - (y / size.y) * 2), camera);
      return caster.intersectObjects(among)[0] as THREE.Intersection | undefined;
    },
    destroy() {
      sizes.disconnect();
      scene.traverse((object) => {
        const { geometry, material } = object as THREE.Mesh;
        geometry?.dispose();
        for (const each of [material].flat()) {
          if (!each) continue;
          for (const value of Object.values(each)) if (value instanceof THREE.Texture) value.dispose();
          each.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

// Colours are mixed as the numbers CSS uses: the shader writes them out untouched. A soft edge is a scatter of dots
// of the two colours, never a blur, as in a cheap print.
const GRAIN = `
float grain(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float speckle(float edge) {
  return step(grain(floor(gl_FragCoord.xy / uDpr * 1.0) + 7.0), edge);
}`;

/** A CSS colour as the plain numbers the ground shaders want. */
export const plain = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
