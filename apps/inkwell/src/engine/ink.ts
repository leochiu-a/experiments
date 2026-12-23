import * as THREE from "three";
import { LINES, makeLines, makeNoise } from "./textures";

// Everything in the story is drawn with one material: flat colour, black lines that swell as the
// light falls away, and a second render target (normal, id, depth) that the page composite turns
// into outlines. Colours are written as they appear on screen; there is no tone mapping.
THREE.ColorManagement.enabled = false;

export const INK = 0x121212;
export const PAPER = 0xf4f4f3;
export const TAN = 0xaa9468;
export const RED = 0xc3241d;
export const WINE = 0x552020;
export const CREAM = 0xece9e0;
export const NIGHT = 0x2b2b2e;

/** Uniforms every material shares; the stage moves them once per frame. */
export const shared = {
  tLines: { value: null as THREE.Texture | null },
  tNoise: { value: null as THREE.Texture | null },
  uTime: { value: 0 },
  /** Time in eighths of a second: the drawing is re-inked eight times a second. */
  uStep: { value: 0 },
  /** World units per pixel at distance 1. */
  uPixel: { value: 0.001 },
  /** Pixels between two lines. */
  uPeriod: { value: 8 },
  /** The ink the reader picked. */
  uDye: { value: new THREE.Color(0x57b7ea) },
};
export function loadTextures() {
  shared.tLines.value ??= makeLines();
  shared.tNoise.value ??= makeNoise();
}

export const GLSL = /* glsl */ `
uniform sampler2D tLines, tNoise;
uniform float uTime, uStep, uPixel, uPeriod;
uniform vec3 uDye;
const vec3 INK = vec3(${(0x12 / 255).toFixed(4)});
const vec3 PAPER = vec3(0.957, 0.957, 0.953);
float aastep(float t, float v) { float w = length(vec2(dFdx(v), dFdy(v))) * 0.7071 + 1e-5; return smoothstep(t - w, t + w, v); }
float hash1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float cloud(vec2 p) { return texture(tNoise, p).r; }
// Lines of a constant weight on the page: across.x runs over the lines, .y along them; unit is the
// size of a pixel in those coordinates. Returns -1..1.
float hatch(vec2 across, float unit) {
  float l = log2(unit * uPeriod);
  float s = exp2(floor(l)) * ${LINES}.0;
  float f = smoothstep(0.35, 0.65, fract(l));
  vec2 slip = vec2(0.0, hash1(uStep) * 0.31);
  float a = texture(tLines, across / vec2(s, s * 3.0) + slip).r;
  float b = texture(tLines, across / vec2(s * 2.0, s * 6.0) + slip).r;
  return mix(a, b, f) * 2.0 - 1.0;
}
`;

export type InkOptions = {
  color?: number;
  /** Which way the lines cross the surface, in the object's own space. */
  axis?: [number, number, number];
  along?: [number, number, number];
  /** World-space direction towards the light. */
  light?: [number, number, number];
  /** Where light turns to line: higher is darker. */
  turn?: number;
  /** How much the lines feather the turn. */
  feather?: number;
  /** Above this the colour burns out to paper (for skin and stone). */
  burn?: number;
  occlusion?: number;
  /** Scales the distance between lines. */
  period?: number;
  /** 0: behind the frame. 1: may stand out over it. */
  pop?: number;
  /** Tints the lines; black unless a scene inverts the drawing. */
  ink?: number;
  side?: THREE.Side;
  /** Inside of a cloth. */
  back?: number;
  /** GLSL: may change `vec3 pos` and `vec3 nor`. */
  vertex?: string;
  /** GLSL: may change `vec3 base` before the lines go on; has vP, vUv, vN. */
  paint?: string;
  /** GLSL: may change `vec3 col` and `float opacity` after the lines. */
  finish?: string;
  head?: string;
  uniforms?: Record<string, THREE.IUniform>;
};

let ids = 1;
/** Things that must be outlined against each other need different ids; one per material here. */
const nextId = () => (ids = (ids % 480) + 1);

const VERTEX = (o: InkOptions) => /* glsl */ `
in vec4 aAo;
out vec3 vP, vN, vV, vW; out vec2 vUv; out float vAo, vDepth;
uniform vec3 uAxis, uAlong, uColor;
#define VERTEX_STAGE
// The helpers are shared with the fragment shader; only there do they have derivatives.
#define dFdx(x) 0.0
#define dFdy(x) 0.0
#define fwidth(x) 0.0
${GLSL}
${o.head ?? ""}
void main() {
  vec3 pos = position; vec3 nor = normal;
  #ifdef USE_INSTANCING
  mat4 model = modelMatrix * instanceMatrix;
  #else
  mat4 model = modelMatrix;
  #endif
  vUv = uv; vAo = aAo.w;
  ${o.vertex ?? ""}
  vP = pos;
  vec4 world = model * vec4(pos, 1.0);
  vW = world.xyz;
  vN = mat3(model) * nor;
  vV = mat3(viewMatrix) * vN;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}`;

const FRAGMENT = (o: InkOptions) => /* glsl */ `
precision highp float;
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gData;
in vec3 vP, vN, vV, vW; in vec2 vUv; in float vAo, vDepth;
uniform vec3 uAxis, uAlong, uColor, uLight, uInk, uBack;
uniform float uTurn, uFeather, uBurn, uOcc, uLinePeriod, uId, uScale;
${GLSL}
${o.head ?? ""}
void main() {
  vec3 n = normalize(vN);
  bool back = false;
  float opacity = 1.0;
  #ifdef TWO_SIDED
  back = !gl_FrontFacing;
  if (back) n = -n;
  #endif
  vec3 base = back ? uBack : uColor;
  float turn = uTurn, feather = uFeather, burn = uBurn, shade = 0.0;
  float unit = uPixel * vDepth / uScale * uLinePeriod;
  vec2 across = vec2(dot(vP, uAxis), dot(vP, uAlong));
  ${o.paint ?? ""}
  float lines = hatch(across, unit);
  float light = dot(n, uLight) - vAo * uOcc - shade;
  float bright = max(0.0, light);
  float mid = aastep(turn, light + lines * feather);
  float high = aastep(burn, light + lines * 0.09);
  float grit = cloud(across / (unit * 180.0));
  float broken = aastep(-0.72, lines + bright * 0.7 + (grit - 0.35) * bright * 1.4);
  vec3 col = mix(uInk, base, mid);
  col = mix(col, PAPER, high);
  col = mix(uInk, col, broken);
  ${o.finish ?? ""}
  gColor = vec4(col, opacity);
  gData = vec4(normalize(vV).xy, uId, vDepth);
}`;

export type InkMaterial = THREE.ShaderMaterial;

export function ink(o: InkOptions = {}): InkMaterial {
  const axis = new THREE.Vector3(...(o.axis ?? [1, 0, 0])).normalize();
  const along = o.along
    ? new THREE.Vector3(...o.along).normalize()
    : new THREE.Vector3(0, 1, 0.001).addScaledVector(axis, -axis.y).normalize();
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERTEX(o),
    fragmentShader: FRAGMENT(o),
    side: o.back !== undefined ? THREE.DoubleSide : (o.side ?? THREE.DoubleSide),
    defines: o.back !== undefined ? { TWO_SIDED: 1 } : {},
    uniforms: {
      ...shared,
      uAxis: { value: axis },
      uAlong: { value: along },
      uColor: { value: new THREE.Color(o.color ?? PAPER) },
      uBack: { value: new THREE.Color(o.back ?? INK) },
      uInk: { value: new THREE.Color(o.ink ?? INK) },
      uLight: { value: new THREE.Vector3(...(o.light ?? [-0.75, 0.45, 0.5])).normalize() },
      uTurn: { value: o.turn ?? 0.12 },
      uFeather: { value: o.feather ?? 0.42 },
      uBurn: { value: o.burn ?? 2 },
      uOcc: { value: o.occlusion ?? 0.7 },
      uLinePeriod: { value: o.period ?? 1 },
      uScale: { value: 1 },
      uId: { value: nextId() + (o.pop ? 512 : 0) },
      ...o.uniforms,
    },
  });
  return material;
}

/** A plane painted by a GLSL body that sets `vec3 col` (and may `discard`); vP is its position. */
export function painted(body: string, o: Omit<InkOptions, "finish"> & { flat?: boolean } = {}) {
  const material = ink({ ...o, finish: body });
  // Painted planes carry no outline of their own unless asked.
  if (o.flat !== false) material.uniforms.uId.value = o.pop ? 512 : 0;
  return material;
}

/** Lines keep their weight when an object is scaled: tell its materials how large it is drawn. */
export function setScale(root: THREE.Object3D) {
  root.updateWorldMatrix(true, true);
  const s = new THREE.Vector3();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.getWorldScale(s);
    const m = mesh.material as THREE.ShaderMaterial;
    if (m.uniforms?.uScale) m.uniforms.uScale.value = Math.abs(s.x);
  });
}

/** Geometry that has no baked occlusion still needs the attribute. */
export function withAo<T extends THREE.BufferGeometry>(g: T): T {
  if (!g.getAttribute("aAo")) {
    g.setAttribute(
      "aAo",
      new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 4), 4),
    );
  }
  return g;
}
export const mesh = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M) => {
  const out = new THREE.Mesh(withAo(g), m);
  out.frustumCulled = false;
  return out;
};
