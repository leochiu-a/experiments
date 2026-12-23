import * as THREE from "three";
import { NOISE } from "./glsl";

// The canvas. Colours stay in display space the whole way (textures are read as they are, blending
// happens as in CSS), acts draw into half-float targets, and one last pass puts them on screen with
// what belongs to all of them: the hold turning red, the ripple, cuts, vignette, grain.

export type Frame = {
  t: number;
  dt: number;
  /** Window size in CSS pixels, its proportion, and whether it is a tall, narrow one. */
  w: number;
  h: number;
  asp: number;
  narrow: boolean;
  /** The pointer, eased, -1..1 with y up; and how fast it moves, 0..1. */
  px: number;
  py: number;
  /** Progress through the act, 0..1, and through the hold at its end. */
  p: number;
  hold: number;
  /** Seconds since the act was entered from the one before it. */
  since: number;
};

export type Act = {
  update(f: Frame): void;
  /** Draw into the target. Nothing else is bound or cleared around it. */
  draw(stage: Stage, target: THREE.WebGLRenderTarget): void;
  dispose(): void;
};

/** In front of this camera one unit is half the window's height, at z = 0. */
export const EYE = 1 / Math.tan((15 * Math.PI) / 180);

export const QUAD = new THREE.PlaneGeometry(2, 2);
export const screenVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** A shader over the whole window. */
export function backdrop(uniforms: Record<string, THREE.IUniform>, body: string, order = -10) {
  const mesh = new THREE.Mesh(
    QUAD,
    new THREE.ShaderMaterial({
      uniforms: {
        uT: { value: 0 },
        uAsp: { value: 1 },
        uPointer: { value: new THREE.Vector2() },
        ...uniforms,
      },
      vertexShader: screenVertex,
      fragmentShader: `varying vec2 vUv; uniform float uT, uAsp; uniform vec2 uPointer;\n${NOISE}\n${body}`,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}
export function follow(mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, f: Frame) {
  const u = mesh.material.uniforms;
  u.uT.value = f.t;
  u.uAsp.value = f.asp;
  u.uPointer.value.set(f.px * f.asp, f.py);
}

const FINAL = /* glsl */ `
uniform sampler2D uA, uB;
uniform float uMix, uRed, uCut, uGrain, uVig;
uniform vec3 uCutColor;
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  float r = length(c);
  vec2 uv = vUv;
  // The hold: a ripple runs out from the centre while everything drains to red, then black.
  if (uRed > 0.0) {
    float wave = sin(r * 26.0 - uT * 9.0) * exp(-r * 1.6);
    uv += normalize(c + 1e-4) * wave * 0.010 * uRed * vec2(1.0 / uAsp, 1.0);
  }
  vec3 col = texture2D(uA, uv).rgb;
  if (uMix > 0.0) {
    float n = fbm2(c * 2.4 + 7.0) * 0.7 + r * 0.22;
    float k = smoothstep(n - 0.22, n + 0.22, uMix * 1.5 - 0.22);
    col = mix(col, texture2D(uB, uv).rgb, k);
  }
  if (uRed > 0.0) {
    float l = dot(col, vec3(0.35, 0.45, 0.2));
    vec3 red = mix(vec3(0.0), vec3(1.0, 0.06, 0.03), smoothstep(0.25 + uRed * 0.4, 1.15, l) * 1.1);
    col = mix(col, red, smoothstep(0.05, 0.6, uRed));
    col *= 1.0 - smoothstep(0.35, 1.0, uRed + (r - 0.6) * 0.35 + (fbm2(c * 3.0 + uT * 0.2) - 0.5) * 0.3);
  }
  col *= 1.0 - uVig * smoothstep(0.5, 1.9, length(c / vec2(max(uAsp, 0.7), 1.0)) * 1.15);
  float g = hash2(gl_FragCoord.xy + fract(uT * 7.31) * 311.0) - 0.5;
  col += g * uGrain;
  col = mix(col, uCutColor, uCut);
  gl_FragColor = vec4(col, 1.0);
}`;

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  readonly a: THREE.WebGLRenderTarget;
  readonly b: THREE.WebGLRenderTarget;
  /** A copy of what is behind the glass. */
  readonly back: THREE.WebGLRenderTarget;
  readonly final = backdrop(
    {
      uA: { value: null },
      uB: { value: null },
      uMix: { value: 0 },
      uRed: { value: 0 },
      uCut: { value: 0 },
      uCutColor: { value: new THREE.Color("#fff") },
      uGrain: { value: 0.03 },
      uVig: { value: 0 },
    },
    FINAL,
  );
  private screen = new THREE.Scene().add(this.final);
  private sharp = 1;
  private slow = 0;
  w = 1;
  h = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.autoClear = false;
    this.renderer.debug.onShaderError = (gl, _p, vs, fs) => {
      throw new Error(`shader: ${gl.getShaderInfoLog(vs) ?? ""}${gl.getShaderInfoLog(fs) ?? ""}`);
    };
    const target = (samples: number) =>
      new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples, depthBuffer: true });
    [this.a, this.b, this.back] = [target(4), target(4), target(4)];
    this.camera.position.z = EYE;
    this.resize();
  }
  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    const dpr = Math.min(devicePixelRatio, 1.5) * this.sharp;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.w, this.h, false);
    for (const t of [this.a, this.b, this.back])
      t.setSize(Math.round(this.w * dpr), Math.round(this.h * dpr));
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
  }
  /** Draw fewer pixels on a machine that cannot keep up. */
  pace(dt: number) {
    this.slow = dt > 0.024 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 50 || this.sharp < 0.55) return;
    this.sharp *= 0.8;
    this.slow = -60;
    this.resize();
  }
  into(target: THREE.WebGLRenderTarget | null, scene: THREE.Scene, camera: THREE.Camera, clear = true) {
    this.renderer.setRenderTarget(target);
    if (clear) this.renderer.clear();
    this.renderer.render(scene, camera);
  }
  show(f: Frame) {
    follow(this.final, f);
    const u = this.final.material.uniforms;
    u.uA.value = this.a.texture;
    u.uB.value = this.b.texture;
    this.into(null, this.screen, this.camera);
  }
  dispose() {
    for (const t of [this.a, this.b, this.back]) t.dispose();
    this.final.material.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** Free everything a scene holds. */
export function free(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (m.geometry !== QUAD) m.geometry.dispose();
    for (const mat of [m.material].flat()) {
      for (const u of Object.values((mat as THREE.ShaderMaterial).uniforms ?? {}))
        if ((u.value as THREE.Texture)?.isTexture) (u.value as THREE.Texture).dispose();
      mat.dispose();
    }
  });
}

/** A colour as written, for shaders that work in display space. */
export const tint = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
export async function picture(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const map = new THREE.Texture(image);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
