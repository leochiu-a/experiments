import {
  CanvasTexture,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  NoColorSpace,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { LOGO, LOGO_PATH } from "@/lib/logo";
import { NOISE, VOID } from "./glsl";
import { paint, shared } from "./shared";

// What hangs in the dark around the saucer. The flat things are measured in pixels of the window, with y down
// from the top, as the page is.

const FLAT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FULL = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`;

const plane = new PlaneGeometry(1, 1);
const flat = (material: ShaderMaterial, order: number) => {
  const mesh = new Mesh(plane, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  material.depthTest = material.depthWrite = false;
  return mesh;
};
/** Puts a flat thing at a rectangle of the window. */
export const lay = (mesh: Mesh, x: number, y: number, w: number, h: number) => {
  mesh.position.set(x + w / 2, -y - h / 2, 0);
  mesh.scale.set(w, h, 1);
};

/** The dark itself, and the cream daylight that takes its place above `uSplit`. */
export function backdrop(shade: Texture) {
  const uniforms = {
    ...shared,
    uCream: { value: 0 },
    uSplit: { value: 0 },
    uShade: { value: shade },
  };
  const mesh = flat(
    new ShaderMaterial({
      uniforms,
      vertexShader: FULL,
      fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform float uCream, uSplit;
uniform sampler2D uShade;
${NOISE}
${VOID}
void main() {
  vec3 c = voidAt();
  if (uCream > 0.0 && gl_FragCoord.y > uSplit) {
    vec2 p = vUv;
    // Its upper right corner is the window's.
    p = 1.0 - (1.0 - p) * uView / max(uView.x, uView.y * 0.7);
    p += vec2(sin(uTime * 0.6 + p.y * 3.0), cos(uTime * 0.5 + p.x * 4.0)) * 0.008;
    p += (vec2(noise2(p * 7.0 + uTime * 0.3), noise2(p * 7.0 - uTime * 0.25)) - 0.5) * 0.012;
    float leaf = texture2D(uShade, p).r * smoothstep(0.25, 0.85, vUv.x);
    vec3 day = mix(vec3(1.0, 0.93, 0.843), vec3(0.80, 0.70, 0.60), leaf * 0.9);
    c = mix(c, day, uCream);
  }
  gl_FragColor = vec4(c, 1.0);
}`,
    }),
    -10,
  );
  return { mesh, uniforms };
}

/** Sketches in chalk that show up where somebody looks. */
export function sketches(map: Texture) {
  const uniforms = {
    ...shared,
    uMap: { value: map },
    uSpot: { value: new Vector3(0.5, 0.5, 0.3) },
    uSecond: { value: new Vector3(0.5, 0.5, 0.3) },
    uInk: { value: paint("#c8430f") },
    uLevel: { value: 0 },
  };
  const mesh = flat(
    new ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: FULL,
      fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap;
uniform vec3 uSpot, uSecond, uInk;
uniform float uLevel;
${NOISE}
${VOID}
void main() {
  float wide = uView.x / uView.y;
  vec2 p = vUv;
  // The sheet covers the window.
  vec2 at = wide > 1.6 ? vec2(p.x, (p.y - 0.5) * 1.6 / wide + 0.5) : vec2((p.x - 0.5) * wide / 1.6 + 0.5, p.y);
  float line = texture2D(uMap, at).r;
  float soft = textureLod(uMap, at, 4.0).r;
  vec2 q = vec2(p.x * wide, p.y);
  float a = exp(-pow(distance(q, vec2(uSpot.x * wide, uSpot.y)) / uSpot.z, 2.0));
  float b = exp(-pow(distance(q, vec2(uSecond.x * wide, uSecond.y)) / uSecond.z, 2.0));
  float seen = (0.07 + a * 1.2 + b * 0.7) * uLevel;
  vec3 c = uInk * (line * 1.35 + soft * 0.55) * seen + vec3(1.0, 0.45, 0.25) * line * a * 0.35 * uLevel;
  gl_FragColor = vec4(c, 0.0);
}`,
    }),
    -8,
  );
  const m = mesh.material;
  // Light on dark: it is added.
  m.blending = 5;
  m.blendSrc = 201;
  m.blendDst = 201;
  return { mesh, uniforms };
}

/** A word as wide as the window, that can glow. It is drawn from the page's own type once that has come. */
export class Word {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  readonly uniforms;
  /** Its height for a width of 1, and how much of the picture is margin for the glow. */
  readonly tall: number;
  static MARGIN = 0.09;

  constructor(text: string, weight = 700) {
    const canvas = document.createElement("canvas");
    const c = canvas.getContext("2d")!;
    const font = (size: number) =>
      `${weight} ${size}px "Hanken Grotesk Variable", "Helvetica Neue", sans-serif`;
    c.font = font(100);
    c.letterSpacing = "-3px";
    const size = (100 * 2000) / c.measureText(text).width;
    const margin = 2400 * Word.MARGIN;
    canvas.width = 2000 + margin * 2;
    canvas.height = Math.round(size * 1.12 + margin * 2);
    const draw = (blur: number) => {
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.font = font(size);
      c.letterSpacing = `${-0.03 * size}px`;
      c.fillStyle = "#fff";
      c.shadowColor = "#fff";
      c.shadowBlur = blur;
      c.fillText(text, margin, margin + size * 0.82);
      const copy = document.createElement("canvas");
      const k = blur ? 0.25 : 1;
      copy.width = canvas.width * k;
      copy.height = canvas.height * k;
      copy.getContext("2d")!.drawImage(canvas, 0, 0, copy.width, copy.height);
      const t = new CanvasTexture(copy);
      t.colorSpace = NoColorSpace;
      t.anisotropy = 4;
      return t;
    };
    this.tall = canvas.height / canvas.width;
    this.uniforms = {
      ...shared,
      uMap: { value: draw(0) },
      uGlow: { value: draw(130) },
      uColor: { value: paint("#ffedd7") },
      uShown: { value: 1 },
      uLit: { value: 0 },
      /** From the right: how much of it has been uncovered. */
      uWipe: { value: 1 },
    };
    this.mesh = flat(
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        premultipliedAlpha: true,
        vertexShader: FLAT,
        fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap, uGlow;
uniform vec3 uColor;
uniform float uShown, uLit, uWipe;
void main() {
  float a = texture2D(uMap, vUv).a;
  float g = texture2D(uGlow, vUv).a;
  float w = smoothstep(0.0, 0.45, uWipe * 1.45 - (1.0 - vUv.x));
  vec3 ink = mix(uColor, vec3(1.0), uLit);
  a *= uShown * w;
  vec3 halo = vec3(1.0, 0.86, 0.72) * pow(g, 1.4) * 0.55 * uLit * uShown * w;
  gl_FragColor = vec4(ink * a + halo * (1.0 - a), a);
}`,
      }),
      -5,
    );
  }
  /** Sets the left edge, the middle and the width of the word itself. */
  lay(x: number, middle: number, width: number) {
    const whole = (width * (2000 + 4800 * Word.MARGIN)) / 2000;
    const m = (whole * (2400 * Word.MARGIN)) / (2000 + 4800 * Word.MARGIN);
    lay(this.mesh, x - m, middle - (whole * this.tall) / 2, whole, whole * this.tall);
  }
}

/** A photograph that comes into focus. */
export function photograph(map: Texture) {
  map.generateMipmaps = true;
  map.minFilter = LinearMipmapLinearFilter;
  const uniforms = { uMap: { value: map }, uBlur: { value: 1 }, uShown: { value: 0 } };
  const mesh = flat(
    new ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: FLAT,
      fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uBlur, uShown;
void main() {
  vec3 c = vec3(0.0);
  float turn = 0.0;
  for (int i = 0; i < 20; i++) {
    float r = sqrt((float(i) + 0.5) / 20.0) * uBlur;
    turn += 2.39996;
    c += textureLod(uMap, vUv + vec2(cos(turn), sin(turn) * 0.773) * r * 0.075, uBlur * 4.5).rgb;
  }
  gl_FragColor = vec4(c / 20.0, uShown);
}`,
    }),
    -4,
  );
  return { mesh, uniforms };
}

/** The coloured light that runs round the edge of the window. */
export function glass() {
  const uniforms = { ...shared, uOn: { value: 0 } };
  const mesh = flat(
    new ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: FULL,
      fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform float uOn;
${NOISE}
${VOID}
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  float unit = min(uView.x, uView.y);
  vec2 p = (vUv - 0.5) * uView;
  float r = unit * 0.10;
  vec2 q = abs(p) - uView * 0.5 + r;
  float d = -(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r) / unit;
  float a = atan(p.y / uView.y, p.x / uView.x) / 6.2831;
  float t = a + uTime * 0.11 + 0.08 * sin(a * 12.566 + uTime * 0.7);
  vec3 c = mix(hue(t), vec3(1.0), 0.18 * exp(-max(d, 0.0) * 60.0));
  float breathe = 0.85 + 0.15 * sin(uTime * 1.7 + a * 6.2831);
  float edge = exp(-max(d, 0.0) * 34.0) * breathe;
  float haze = exp(-max(d, 0.0) * 4.6) * 0.30 * breathe;
  float k = clamp(edge + haze, 0.0, 1.0) * uOn;
  gl_FragColor = vec4(c * k, k * 0.8);
}`,
      premultipliedAlpha: true,
    }),
    20,
  );
  return { mesh, uniforms };
}

/** Two plates of dry earth that draw apart, first at the right. */
export function crust(map: Texture) {
  map.anisotropy = 8;
  const uniforms = {
    ...shared,
    uMap: { value: map },
    uOpen: { value: 0 },
    uBright: { value: 0 },
    uDrift: { value: 0 },
  };
  const material = (side: number) => {
    const m = new ShaderMaterial({
      uniforms: { ...uniforms, uSide: { value: side } },
      transparent: true,
      vertexShader: /* glsl */ `
uniform vec2 uView;
uniform float uSide, uOpen;
varying vec2 vAt;
varying float vLift;
void main() {
  // vAt: along the crack, and away from it.
  vAt = vec2(position.x + 0.5, position.y + 0.5);
  float x = vAt.x;
  float a = clamp(uOpen * 2.1 - (1.0 - x) * 1.1, 0.0, 1.6);
  float lift = a * a * (0.62 + 0.4 * x) + max(0.0, uOpen - 0.75) * 1.3;
  vLift = a;
  vec2 p = vec2(x * 1.04 - 0.02 - a * 0.05, 0.5 + uSide * (vAt.y * 0.56 + lift * 0.62));
  // The far edge leans back as it is lifted.
  p.x += (0.5 - x) * a * 0.25 * vAt.y;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform sampler2D uMap;
uniform float uSide, uBright, uDrift;
varying vec2 vAt;
varying float vLift;
${NOISE}
${VOID}
void main() {
  float wide = uView.x / uView.y;
  float jag = 0.004 + 0.030 * fbm2(vec2(vAt.x * wide * 5.0, uSide * 7.0)) * (1.0 + vLift) - 0.012;
  float d = vAt.y * 0.56 - jag;
  if (d < 0.0) discard;
  vec2 q = vec2((vAt.x - 0.5) * min(1.0, wide / 1.6) + 0.5 + uDrift * 0.03, 0.5 + uSide * vAt.y * 0.47 * min(1.0, 1.6 / wide));
  vec3 c = texture2D(uMap, q).rgb;
  float far = textureLod(uMap, q, 3.0).g;
  c *= uBright * (1.25 - 0.4 * abs(vAt.x - 0.5)) * (0.82 + 0.45 * far);
  // Its broken side is fresh and warm.
  float broken = smoothstep(0.035 + 0.05 * vLift, 0.0, d - 0.006);
  c = mix(c, vec3(0.62, 0.29, 0.11) * (0.45 + 0.9 * noise2(vec2(vAt.x * 60.0, d * 200.0))) * uBright, broken * min(1.0, 0.25 + vLift * 2.0));
  c *= 1.0 - 0.75 * smoothstep(0.02, 0.0, d) * (1.0 - min(1.0, vLift * 3.0));
  gl_FragColor = vec4(c, clamp(uBright * 1.6, 0.0, 1.0));
}`,
    });
    m.side = 2;
    return m;
  };
  const group = new Group();
  const grid = new PlaneGeometry(1, 1, 90, 1);
  for (const side of [1, -1]) {
    const mesh = new Mesh(grid, material(side));
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    (mesh.material as ShaderMaterial).depthTest = false;
    group.add(mesh);
  }
  return { group, uniforms };
}

/** The packet it is sold in, which tears down the middle. One unit is the radius of the saucer. */
export function packet() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  const word = new Path2D(LOGO_PATH);
  c.fillStyle = "#fff";
  for (let i = -4; i < 8; i++)
    for (let j = -4; j < 8; j++) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.translate(512, 512);
      c.rotate(-Math.PI / 4);
      c.translate((i - 1.5) * 300 + (j % 2) * 150, (j - 1.5) * 181);
      c.scale(180 / LOGO.width, 180 / LOGO.width);
      c.fill(word, "evenodd");
    }
  const map = new CanvasTexture(canvas);
  map.colorSpace = NoColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = 8;
  const uniforms = { ...shared, uMap: { value: map }, uTear: { value: 0 }, uShown: { value: 0 } };
  const group = new Group();
  const halves = [-1, 1].map((side) => {
    const mesh = new Mesh(
      new PlaneGeometry(1.55, 3.0, 36, 60),
      new ShaderMaterial({
        uniforms: { ...uniforms, uSide: { value: side } },
        side: 2,
        vertexShader: /* glsl */ `
uniform float uSide, uTear;
varying vec2 vAt;
varying vec3 vView;
${NOISE}
void main() {
  vec2 p = vec2(position.x + uSide * 0.735, position.y);
  vAt = p;
  float r = length(p);
  vec3 q = vec3(p, -0.30);
  // Tight over what is in it, creased all round.
  q.z += 0.34 * smoothstep(1.22, 1.0, r);
  float ray = noise2(vec2(atan(p.y, p.x) * 7.0, r * 1.5));
  q.z += 0.13 * (ray - 0.5) * smoothstep(0.95, 1.2, r) * smoothstep(1.9, 1.25, r);
  // Torn from the top: the edge in the middle falls away first, then all of it crumples.
  float t = clamp(uTear, 0.0, 1.0);
  float top = smoothstep(-1.6, 1.5, p.y);
  float loose = smoothstep(0.0, 0.5, t * 1.3 - (1.0 - top) * 0.45);
  float from = 1.0 - abs(p.x) / 1.5;
  q.x += uSide * from * loose * 0.55 * (0.4 + t);
  q.z += loose * from * 0.9 * (1.0 - t * 0.5) + t * 0.55 * (noise2(p * 2.6 + uSide * 5.0) - 0.5) * 2.0;
  q.y += t * 0.5 * (noise2(p.yx * 1.9 + 3.0) - 0.5) * 2.0;
  q.y *= 1.0 - 0.45 * t;
  vec4 v = modelViewMatrix * vec4(q, 1.0);
  vView = v.xyz;
  gl_Position = projectionMatrix * v;
}`,
        fragmentShader: /* glsl */ `
uniform sampler2D uMap;
uniform float uSide, uTear, uShown;
varying vec2 vAt;
varying vec3 vView;
${NOISE}
${VOID}
void main() {
  float ragged = 0.05 * (fbm2(vec2(vAt.y * 5.0, 3.0)) - 0.5) * 2.0;
  if ((vAt.x - ragged) * uSide < 0.0) discard;
  float saw = 0.035 * abs(fract(vAt.x * 9.0) - 0.5) * 2.0;
  if (abs(vAt.y) > 1.47 - saw) discard;
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  if (n.z < 0.0) n = -n;
  float fine = noise2(vAt * 16.0) + 0.5 * noise2(vAt * 37.0);
  n = normalize(n + vec3(dFdx(fine), dFdy(fine), 0.0) * 1.1);
  vec3 l = normalize(vec3(0.35, 0.75, 0.55));
  float d = max(dot(n, l), 0.0);
  float s = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 46.0);
  float s2 = pow(max(dot(n, normalize(vec3(-0.7, 0.15, 0.7))), 0.0), 30.0);
  vec3 c = mix(vec3(0.86, 0.23, 0.05), vec3(0.80, 0.72, 0.62), texture2D(uMap, vAt / 3.0 + 0.5).a * 0.85);
  if (!gl_FrontFacing) c = vec3(0.72, 0.66, 0.60);
  c *= 0.42 + 0.72 * d;
  c += vec3(1.0, 0.9, 0.8) * (s * 0.75 + s2 * 0.12);
  float seam = smoothstep(1.30, 1.34, abs(vAt.y));
  c *= 1.0 - 0.18 * seam * step(0.5, fract(vAt.y * 28.0));
  gl_FragColor = vec4(mix(voidAt(), c, uShown), 1.0);
}`,
      }),
    );
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  return { group, halves, uniforms };
}

const SEEDS = 620;
/** Sunflower seeds, adrift. The pointer pushes them and is the only lamp. */
export class Seeds {
  readonly mesh: InstancedMesh;
  readonly lamp = new Vector3(0.3, 0.8, 0);
  readonly uniforms;
  private at: Vector4[] = [];
  private speed: Vector2[] = [];
  private axis: Vector3[] = [];
  private spin: number[] = [];
  private turn: number[] = [];

  constructor() {
    const g = new SphereGeometry(1, 14, 10);
    const p = g.getAttribute("position");
    // A drop, flat, with an edge.
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const narrow = 0.62 * (1 - 0.42 * Math.max(0, y) ** 1.5);
      p.setXYZ(i, p.getX(i) * narrow, y, p.getZ(i) * 0.3 * (1 - 0.4 * y * y));
    }
    g.computeVertexNormals();
    const tone = new Float32Array(SEEDS);
    let s = 11;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < SEEDS; i++) {
      const x = rnd();
      // They lie along a slope from the upper left to the lower right, thick in the middle.
      const y = 0.34 + 0.5 * x + (rnd() + rnd() + rnd() - 1.5) * 0.42;
      this.at.push(new Vector4(x * 1.15 - 0.08, y, rnd() - 0.5, 0.55 + rnd() * 0.6));
      this.speed.push(new Vector2());
      this.axis.push(new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize());
      this.spin.push(rnd() * 6);
      this.turn.push(0.1 + rnd() * 0.35);
      tone[i] = rnd();
    }
    g.setAttribute("aTone", new InstancedBufferAttribute(tone, 1));
    this.uniforms = {
      ...shared,
      uAt: { value: new Vector3() },
      uReach: { value: 1 },
      uShown: { value: 0 },
    };
    this.mesh = new InstancedMesh(
      g,
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        vertexShader: /* glsl */ `
attribute float aTone;
varying vec3 vN, vAt, vP;
varying float vTone;
void main() {
  vP = position;
  vTone = aTone;
  vN = normalize(mat3(instanceMatrix) * normal);
  vec4 w = instanceMatrix * vec4(position, 1.0);
  vAt = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
        fragmentShader: /* glsl */ `
uniform vec3 uAt;
uniform float uReach, uShown;
varying vec3 vN, vAt, vP;
varying float vTone;
void main() {
  float x = vP.x / (0.62 * (1.0 - 0.42 * pow(max(vP.y, 0.0), 1.5)));
  float stripe = smoothstep(0.35, 0.75, abs(sin(x * 4.6 + 0.35 * sin(vP.y * 3.0))));
  vec3 c = mix(vec3(0.70, 0.60, 0.44), vec3(0.13, 0.10, 0.08), stripe);
  c = mix(c, vec3(0.24, 0.13, 0.06), 0.35 * vTone);
  vec3 to = uAt - vAt;
  float near = 1.0 / (1.0 + dot(to, to) / (uReach * uReach) * 5.0);
  vec3 n = normalize(vN);
  float d = max(dot(n, normalize(to)), 0.0);
  float s = pow(max(dot(n, normalize(normalize(to) + vec3(0.0, 0.0, 1.0))), 0.0), 14.0);
  vec3 lamp = vec3(1.0, 0.58, 0.28);
  vec3 o = c * (0.09 + near * near * 4.2 * lamp * (0.2 + d)) + near * near * s * lamp * 0.55;
  gl_FragColor = vec4(pow(o, vec3(0.8)), uShown);
}`,
      }),
      SEEDS,
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  private m = new Matrix4();
  private q = new Quaternion();
  private p = new Vector3();
  private s = new Vector3();
  /** `top` is where their field begins in the window, in pixels; the pointer is in pixels too. */
  update(dt: number, w: number, h: number, top: number, pointer: Vector2, move: Vector2) {
    const size = Math.max(13, Math.min(w, h) * 0.027);
    const reach = Math.min(w, h) * 0.2;
    for (let i = 0; i < SEEDS; i++) {
      const at = this.at[i];
      const v = this.speed[i];
      const x = at.x * w;
      const y = at.y * h + top;
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      if (near > 0) {
        v.x += (move.x * 0.05 + (dx / reach) * 1.4) * near * dt * 9;
        v.y += (move.y * 0.05 + (dy / reach) * 1.4) * near * dt * 9;
        this.spin[i] += near * dt * 5;
      }
      const slow = Math.exp(-dt * 1.6);
      v.multiplyScalar(slow);
      at.x += (v.x * 60 * dt) / w + dt * 0.004;
      at.y += (v.y * 60 * dt) / h + dt * 0.0025;
      if (at.x > 1.1) at.x -= 1.2;
      if (at.x < -0.1) at.x += 1.2;
      this.spin[i] += this.turn[i] * dt;
      this.q.setFromAxisAngle(this.axis[i], this.spin[i]);
      this.p.set(at.x * w, -(at.y * h + top), at.z * 120);
      this.s.setScalar(size * at.w);
      this.mesh.setMatrixAt(i, this.m.compose(this.p, this.q, this.s));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.uniforms.uReach.value = Math.max(w * 0.42, h * 0.5);
  }
}
