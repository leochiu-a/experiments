import * as THREE from "three";
import { GLSL, PAPER, loadTextures, shared } from "./ink";
import type { Trail } from "./trail";

// The page is a long strip of paper; each section of it is a small 3D world whose z = 0 plane scrolls
// exactly with the document. A section draws one or more views: the main one covers the section, the
// insets are the small panels laid over it. Every view is rendered to one shared target and then
// inked onto the page by the composite below: outlines, hand-drawn frame, paper.

/** Height of the viewport in world units, on the plane that scrolls with the page. */
export const H = 10;
const FOV = 32;
export const DISTANCE = H / 2 / Math.tan((FOV * Math.PI) / 360);

export type Frame = {
  time: number;
  dt: number;
  /** Viewport width in world units, and whether the layout is the narrow one. */
  W: number;
  narrow: boolean;
  /** World y of the viewport's middle, in the section. */
  y: number;
  /** 0 as the section's top enters the viewport's bottom edge, 1 as its bottom leaves the top. */
  p: number;
  /** The section's height in viewports. */
  tall: number;
  /** Pointer in the section's world, on z = 0; `down` while held. */
  pointer: { x: number; y: number; down: boolean; speed: number };
};

/** A hand-drawn quadrilateral: world corners, counted from the top left, clockwise. */
export type Panel = {
  corners: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
  /** Popped-out things show only above this world height (default: everywhere). */
  popAbove?: number;
  line?: number;
  /** Cuts a round hole (or keeps only the disc): centre x, y, radius in world units. */
  circle?: { x: number; y: number; r: number; keep: boolean };
  /** Splits the panel by a cross this wide. */
  cross?: number;
};
export type Inset = { x: number; y: number; w: number; h: number };
export type View = {
  scene: THREE.Scene;
  /** Insets bring their own camera; the main view uses the section's. */
  camera?: THREE.PerspectiveCamera;
  inset?: () => Inset;
  panel: () => Panel | null;
  /** Colour outside the frame; null leaves the page see-through. */
  paper: number | null;
  outline?: number;
  visible?: () => boolean;
};

const COMPOSITE = /* glsl */ `
precision highp float;
out vec4 frag;
uniform sampler2D tColor, tData, tTrail;
uniform vec2 uOrigin, uTarget, uScreen, uDrawn;
uniform vec2 uQuad[4];
uniform vec4 uCircle, uPaper;
uniform float uHasPanel, uPopAbove, uLine, uDpr, uCross, uOutline, uSeed;
${GLSL}
float segment(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return ((p.x - a.x) * e.y - (p.y - a.y) * e.x) / length(e); }
void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 css = px / uDpr;
  // The hand: lines wander by a pixel or so and shift each time they are re-inked.
  float boil = hash1(uStep + uSeed) * 7.0;
  vec2 wander = vec2(cloud(css / 640.0 + boil), cloud(css.yx / 640.0 + boil + 0.4)) - 0.5;
  vec2 at = px + wander * 3.0 * uDpr;
  vec2 uv = (at - uOrigin) / uTarget;
  vec2 lo = vec2(0.5) / uTarget;
  vec2 hi = (uDrawn - 0.5) / uTarget;
  uv = clamp(uv, lo, hi);
  vec4 color = texture(tColor, uv);
  vec4 c = texture(tData, uv);
  float weight = (0.75 + cloud(css / 150.0 + boil * 0.1) * 0.9) * uDpr * uOutline;
  float edge = 0.0;
  if (color.a > 0.02) {
    for (int i = 0; i < 4; i++) {
      float a = float(i) * 0.7854;
      vec2 o = vec2(cos(a), sin(a)) * weight / uTarget;
      vec4 l = texture(tData, clamp(uv - o, lo, hi)), r = texture(tData, clamp(uv + o, lo, hi));
      float ids = step(0.5, abs(l.z - r.z));
      float bend = (l.w + r.w - 2.0 * c.w) / max(c.w, 0.01);
      edge = max(edge, ids);
      edge = max(edge, smoothstep(0.012, 0.022, abs(bend)) * step(0.5, min(l.z, r.z)));
      edge = max(edge, smoothstep(0.75, 1.0, length(l.xy - r.xy)) * step(0.5, min(l.z, r.z)));
    }
  }
  vec3 col = mix(color.rgb, INK, edge);
  float alpha = color.a;
  if (uHasPanel > 0.5) {
    vec2 pen = vec2(cloud(css / 2900.0 + 0.13 * uSeed + hash1(boil) * 0.02), cloud(css / 420.0 + boil)) - 0.5;
    float trail = texture(tTrail, px / uScreen).r;
    float push = (pen.x * 15.0 + pen.y * 1.2 + trail * 34.0 * (0.35 + cloud(css / 40.0 + uTime * 0.2))) * uDpr;
    float d = 1e5;
    for (int i = 0; i < 4; i++) d = min(d, segment(px, uQuad[i], uQuad[(i + 1) % 4]));
    if (uCross > 0.0) d = min(d, min(abs(px.x - uCircle.x), abs(px.y - uCircle.y)) - uCross);
    if (uCircle.z > 0.0) {
      float r = uCircle.z - length(px - uCircle.xy);
      d = min(d, uCircle.w > 0.5 ? r : -r);
    }
    d += push;
    float inside = smoothstep(-0.7, 0.7, d);
    float line = 1.0 - smoothstep(uLine * uDpr - 0.7, uLine * uDpr + 0.7, abs(d) - pen.y * 1.4 * uDpr);
    float popped = step(511.5, c.z) * step(uPopAbove, px.y) * step(0.02, color.a);
    vec3 page = mix(uPaper.rgb, col, max(inside, popped));
    page = mix(page, INK, line * (1.0 - popped));
    // An outline that falls just outside a popped shape still belongs to it.
    page = mix(page, INK, edge * step(uPopAbove, px.y) * step(511.5, max(c.z, texture(tData, max(uv + vec2(weight) / uTarget, lo)).z)) * (1.0 - inside));
    alpha = max(uPaper.a, max(line, max(inside, popped)));
    col = page;
  } else {
    col = mix(uPaper.rgb, col, color.a);
    alpha = max(uPaper.a, color.a);
  }
  // Tooth of the paper.
  float grain = fract(sin(dot(floor(css), vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.03 + (cloud(css / 97.0) - 0.5) * 0.012;
  frag = vec4(col * alpha, alpha);
}`;

export class Stage {
  renderer: THREE.WebGLRenderer;
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400);
  width = 1;
  height = 1;
  dpr = 1;
  /** Lowered by the main loop on slow machines. */
  quality = 1;
  private target: THREE.WebGLRenderTarget;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private page = new THREE.Scene();
  private uniforms;
  private trail: Trail;
  private point = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, trail: Trail) {
    this.trail = trail;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0);
    loadTextures();
    this.target = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 4 });
    this.target.textures[1].type = THREE.HalfFloatType;
    this.uniforms = {
      ...shared,
      tColor: { value: this.target.textures[0] },
      tData: { value: this.target.textures[1] },
      tTrail: { value: trail.texture },
      uOrigin: { value: new THREE.Vector2() },
      uTarget: { value: new THREE.Vector2() },
      uDrawn: { value: new THREE.Vector2() },
      uScreen: { value: new THREE.Vector2() },
      uQuad: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) },
      uCircle: { value: new THREE.Vector4() },
      uPaper: { value: new THREE.Vector4() },
      uHasPanel: { value: 0 },
      uPopAbove: { value: -1e6 },
      uLine: { value: 1.2 },
      uDpr: { value: 1 },
      uCross: { value: 0 },
      uOutline: { value: 1 },
      uSeed: { value: 0 },
    };
    this.quad.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: COMPOSITE,
      uniforms: this.uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    this.quad.frustumCulled = false;
    this.page.add(this.quad);
    this.camera.position.z = DISTANCE;
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    // The outlines need real pixels; past 1.5 they cost more than they show.
    this.dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 2 : 1.5, 2600 / width) * this.quality;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(width, height, false);
    const { x, y } = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.target.setSize(x, y);
    this.uniforms.uTarget.value.set(x, y);
    this.uniforms.uScreen.value.set(x, y);
    this.uniforms.uDpr.value = this.dpr;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    shared.uPeriod.value = (width < 768 ? 4.6 : 5.6) * this.dpr;
  }

  /** Compiles a view's shaders off the main thread, where the browser can. */
  async compile(view: View) {
    this.renderer.setRenderTarget(this.target);
    await this.renderer.compileAsync(view.scene, view.camera ?? this.camera);
    this.renderer.setRenderTarget(null);
  }

  clear() {
    this.renderer.setRenderTarget(null);
    this.renderer.setScissorTest(false);
    this.renderer.clear();
  }

  /** World (section) to device pixels from the bottom left. */
  private project(v: THREE.Vector3, out: THREE.Vector2) {
    this.point.copy(v).project(this.camera);
    out.set(
      (this.point.x * 0.5 + 0.5) * this.width * this.dpr,
      (this.point.y * 0.5 + 0.5) * this.height * this.dpr,
    );
  }

  /** Draws one view; `top` and `bottom` are the section's edges in viewport pixels. */
  draw(view: View, top: number, bottom: number, cameraY: number, seed: number) {
    if (view.visible && !view.visible()) return;
    const { renderer, uniforms: u, dpr } = this;
    this.camera.position.y = cameraY;
    this.camera.updateMatrixWorld();
    const unit = this.height / H;
    // Viewport pixels: the box on the page this view may touch.
    let box = { x: 0, y: Math.max(0, top), w: this.width, h: 0 };
    box.h = Math.min(this.height, bottom) - box.y;
    const inset = view.inset?.();
    let camera = this.camera;
    let [tw, th] = [this.width, this.height];
    u.uOrigin.value.set(0, 0);
    const panel = view.panel();
    if (inset && view.camera) {
      camera = view.camera;
      tw = inset.w * unit;
      th = inset.h * unit;
      const x = this.width / 2 + inset.x * unit - tw / 2;
      const y = this.height / 2 - (inset.y - cameraY) * unit - th / 2;
      if (y > this.height || y + th < 0 || x > this.width || x + tw < 0) return;
      u.uOrigin.value.set(x * dpr, (this.height - y - th) * dpr);
      const pad = 8;
      const y0 = Math.max(0, y - pad);
      box = { x: Math.max(0, x - pad), y: y0, w: 0, h: Math.min(this.height, y + th + pad) - y0 };
      box.w = Math.min(this.width, x + tw + pad) - box.x;
      camera.aspect = tw / th;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const [l, r, b, t] = [x * dpr, (x + tw) * dpr, (this.height - y - th) * dpr, (this.height - y) * dpr];
      const q = u.uQuad.value;
      q[0].set(l, t);
      q[1].set(r, t);
      q[2].set(r, b);
      q[3].set(l, b);
      u.uHasPanel.value = 1;
    } else if (panel) {
      panel.corners.forEach((c, i) => this.project(c, u.uQuad.value[i]));
      u.uHasPanel.value = 1;
    } else u.uHasPanel.value = 0;
    if (box.h <= 0 || box.w <= 0) return;

    u.uDrawn.value.set(tw * dpr, th * dpr);
    const scale = dpr * unit;
    // Nothing stands out of an inset.
    u.uPopAbove.value = inset
      ? 1e6
      : panel?.popAbove === undefined
        ? -1e6
        : (this.height / 2) * dpr + (panel.popAbove - cameraY) * scale;
    u.uLine.value = panel?.line ?? 1.1;
    u.uCross.value = (panel?.cross ?? 0) * scale * 0.5;
    const circle = panel?.circle;
    if (circle) {
      u.uCircle.value.set(
        (this.width / 2) * dpr + circle.x * scale,
        (this.height / 2) * dpr + (circle.y - cameraY) * scale,
        circle.r * scale,
        circle.keep ? 1 : 0,
      );
    } else u.uCircle.value.set(0, 0, 0, 0);
    const paper = new THREE.Color(view.paper ?? PAPER);
    u.uPaper.value.set(paper.r, paper.g, paper.b, view.paper === null ? 0 : 1);
    u.uOutline.value = view.outline ?? 1;
    u.uSeed.value = seed;
    shared.uPixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (th * dpr);

    // setViewport and setScissor take CSS pixels from the top for the canvas, but raw ones for a target.
    this.target.viewport.set(0, 0, Math.ceil(tw * dpr), Math.ceil(th * dpr));
    if (inset) this.target.scissor.set(0, 0, Math.ceil(tw * dpr), Math.ceil(th * dpr));
    else
      this.target.scissor.set(0, (this.height - box.y - box.h) * dpr - 4, this.width * dpr, box.h * dpr + 8);
    this.target.scissorTest = true;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(view.scene, camera);

    renderer.setRenderTarget(null);
    renderer.setScissorTest(true);
    renderer.setScissor(box.x, this.height - box.y - box.h, box.w, box.h);
    renderer.render(this.page, this.flat);
    renderer.setScissorTest(false);
  }

  dispose() {
    this.target.dispose();
    this.quad.geometry.dispose();
    (this.quad.material as THREE.Material).dispose();
    this.trail.texture.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** An upright rectangle in the section's world; `lean` pushes its top back so it narrows with height. */
export function quad(l: number, r: number, t: number, b: number, lean = 0): Panel["corners"] {
  return [
    new THREE.Vector3(l, t, -lean),
    new THREE.Vector3(r, t, -lean),
    new THREE.Vector3(r, b, 0),
    new THREE.Vector3(l, b, 0),
  ];
}
