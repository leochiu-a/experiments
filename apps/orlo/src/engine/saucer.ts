import {
  BufferGeometry,
  CanvasTexture,
  Color,
  LatheGeometry,
  Matrix3,
  Matrix4,
  Mesh,
  NoColorSpace,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { LOGO, LOGO_PATH } from "@/lib/logo";
import { NOISE, VOID } from "./glsl";
import { MIDDLE, PROFILE } from "./profile";
import { paint, shared } from "./shared";

export function saucerGeometry(around = 128): BufferGeometry {
  const at = [0];
  for (let i = 1; i < PROFILE.length; i++)
    at.push(at[i - 1] + Math.hypot(PROFILE[i][0] - PROFILE[i - 1][0], PROFILE[i][1] - PROFILE[i - 1][1]));
  const end = at[at.length - 1];
  const stops = [...new Set([...at, ...Array.from({ length: 60 }, (_, i) => (i * end) / 59)])].sort(
    (a, b) => a - b,
  );
  const points = stops.map((s) => {
    let i = 1;
    while (i < at.length - 1 && at[i] < s) i++;
    const t = (s - at[i - 1]) / (at[i] - at[i - 1]);
    return new Vector2(
      PROFILE[i - 1][0] + (PROFILE[i][0] - PROFILE[i - 1][0]) * t,
      PROFILE[i - 1][1] + (PROFILE[i][1] - PROFILE[i - 1][1]) * t,
    );
  });
  const round = points.map((p, i) => {
    if (!i || i === points.length - 1) return p;
    return new Vector2(
      (points[i - 1].x + 2 * p.x + points[i + 1].x) / 4,
      (points[i - 1].y + 2 * p.y + points[i + 1].y) / 4 - MIDDLE,
    );
  });
  round[0] = new Vector2(0, points[0].y - MIDDLE);
  round[round.length - 1] = new Vector2(0, points[points.length - 1].y - MIDDLE);
  return new LatheGeometry(round, around);
}

const VERTEX = /* glsl */ `
varying vec3 vAt, vNormal, vWorld;
void main() {
  vAt = position;
  vNormal = normal;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uSun, uSunColor, uSky, uGround, uClayA, uClayB, uEye, uRainbow;
uniform float uFine, uStamped, uLidded;
uniform sampler2D uStamp;
uniform mat3 uSpin;
varying vec3 vAt, vNormal, vWorld;
${NOISE}
${VOID}
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
const mat3 ASKEW = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
// Holes where a grain has fallen out: a ball in some cells of a lattice, small enough never to leave its own.
float holes(vec3 p, float some) {
  vec3 c = floor(p);
  vec3 at = vec3(hash1(c), hash1(c + 17.3), hash1(c + 41.7));
  float size = 0.12 + 0.2 * fract(at.x * 7.13 + at.y * 3.7);
  float d = length(p - c - 0.34 - 0.32 * at);
  return step(fract(at.z * 9.7 + at.x * 5.1), some) * smoothstep(size, size * 0.35, d);
}
float pits(vec3 p) {
  vec3 q = ASKEW * p;
  float g = noise3(q * 34.0) * 0.5 + noise3(q.zxy * 71.0) * 0.32;
  float hole = 0.9 * holes(q * 13.0 + 7.0, 0.55) + 0.9 * holes(q.yzx * 24.0 + 3.0, 0.6);
  if (uFine > 0.01) {
    g += uFine * (noise3(p * 150.0) * 0.30 + noise3(q * 320.0) * 0.12);
    hole += uFine * holes(q.zxy * 52.0 + 1.0, 0.8);
  }
  return g - hole * 0.6;
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = normalize(uEye - vAt);
  vec3 sun = normalize(uSun);
  float bump = pits(vAt);
  // The relief is turned into a slope on the surface as the screen sees it.
  vec3 dx = dFdx(vAt), dy = dFdy(vAt);
  float bx = pits(vAt + dx) - bump, by = pits(vAt + dy) - bump;
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 slope = sign(det) * (bx * r1 + by * r2);
  float far = clamp(length(dx) * 30.0, 0.0, 1.0);
  vec3 m = normalize(abs(det) * n - slope * (0.0055 + 0.004 * uFine) * (1.0 - far * 0.75));

  float r = length(vAt.xz);
  float h = vAt.y + ${MIDDLE.toFixed(2)};
  float inside = smoothstep(0.905, 0.87, r) * smoothstep(0.07, 0.085, h) * step(-0.2, n.y);
  // Its own shadow: a ray towards the sun leaves the dish over the rim, or meets it.
  float lit = 1.0;
  if (inside > 0.0) {
    float t = (0.436 - h) / max(sun.y, 0.02);
    float over = length(vAt.xz + sun.xz * t);
    lit = mix(1.0, smoothstep(0.93 + 0.10 * t, 0.90 - 0.05 * t, over) * step(0.0, sun.y), inside);
  }
  // Under the collar.
  lit *= mix(1.0, smoothstep(0.02, 0.10, 0.25 - h) + step(0.25, h) + step(r, 0.8), step(0.0, sun.y) * 0.8);
  float open = mix(1.0, 0.62 + 0.38 * smoothstep(0.0, 0.32, h - 0.05) + 0.12 * smoothstep(0.8, 0.2, r), inside);
  open *= mix(1.0, 0.35, uLidded * inside);

  float mottle = fbm3(vAt * 2.1 + 2.0);
  vec3 clay = mix(uClayA, uClayB, smoothstep(0.32, 0.68, mottle));
  clay *= 0.80 + 0.36 * smoothstep(-0.5, 0.75, bump);
  clay *= 1.0 - 0.5 * smoothstep(0.24, -0.1, bump);
  clay = mix(clay, vec3(0.62, 0.30, 0.15), 0.32 * smoothstep(0.58, 0.8, fbm3(vAt * 1.7 + 11.0)));
  if (uStamped > 0.0 && n.y < -0.5) {
    vec4 mark = texture2D(uStamp, vec2(vAt.x, vAt.z) / 1.24 + 0.5);
    clay = mix(clay, clay * vec3(0.24, 0.19, 0.17), mark.a * uStamped * smoothstep(0.62, 0.6, r));
  }

  float nl = max(dot(m, sun), 0.0) * lit;
  vec3 w = normalize(uSpin * m);
  vec3 light = uSunColor * nl + mix(uGround, uSky, w.y * 0.5 + 0.5) * open;
  vec3 half_ = normalize(sun + eye);
  float shine = pow(max(dot(m, half_), 0.0), 18.0) * 0.06 * lit;
  float rim = pow(1.0 - max(dot(m, eye), 0.0), 3.0);
  vec3 c = clay * light + shine * uSunColor + rim * 0.05 * uSky;
  // The coloured glass at the edge of the window shines on it.
  if (uRainbow.x > 0.0) {
    vec2 p = gl_FragCoord.xy / uView - 0.5;
    c += uRainbow.x * hue(atan(p.y, p.x) / 6.2831 + uRainbow.y) * (0.05 + 0.5 * rim + 0.07 * max(-m.y, 0.0)) * clay * 2.4;
  }
  c = c / (1.0 + c * 0.22);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(graded(c, 0.10 + 0.16 * uLidded + 0.05 * inside), 1.0);
}`;

/** The mark under the foot: the word, or whatever has been written. */
export class Stamp {
  readonly texture: CanvasTexture;
  private context: CanvasRenderingContext2D;
  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    this.context = canvas.getContext("2d")!;
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = NoColorSpace;
    this.texture.anisotropy = 8;
    this.word("");
  }
  word(text: string) {
    const c = this.context;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 1024, 1024);
    c.fillStyle = "#000";
    if (!text) {
      const k = 470 / LOGO.width;
      c.setTransform(k, 0, 0, k, 512 - 235, 512 - (LOGO.height * k) / 2);
      c.fill(new Path2D(LOGO_PATH), "evenodd");
    } else {
      c.textAlign = "center";
      c.textBaseline = "middle";
      let size = 190;
      do {
        c.font = `800 ${size}px "Hanken Grotesk Variable", sans-serif`;
        size -= 6;
      } while (c.measureText(text).width > 780 && size > 40);
      c.fillText(text, 512, 520);
    }
    this.texture.needsUpdate = true;
  }
}

const eye = new Vector3();
const back = new Matrix4();
const turn = new Quaternion();

export class Saucer {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  /** Towards the light, in the world. */
  readonly sun = new Vector3(0.62, 0.72, 0.62).normalize();
  readonly uniforms;

  constructor(geometry: BufferGeometry, stamp: Stamp) {
    this.uniforms = {
      ...shared,
      // In the air it has its own light: the dark is for the bench.
      uDark: { value: 0 },
      uSun: { value: new Vector3(0, 1, 0) },
      uSunColor: { value: paint("#ffffff") },
      uSky: { value: paint("#ffffff") },
      uGround: { value: paint("#ffffff") },
      uClayA: { value: new Color("#8a3a1c") },
      uClayB: { value: new Color("#c4683a") },
      uEye: { value: new Vector3() },
      uSpin: { value: new Matrix3() },
      uFine: { value: 0 },
      uStamp: { value: stamp.texture },
      uStamped: { value: 1 },
      uLidded: { value: 0 },
      uRainbow: { value: new Vector3() },
    };
    const material = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    // Light and eye are brought to the saucer, which is where its shadow is worked out.
    this.mesh.onBeforeRender = (_r, _s, camera) => {
      this.uniforms.uSpin.value.setFromMatrix4(this.mesh.matrixWorld);
      back.copy(this.mesh.matrixWorld).invert();
      this.uniforms.uEye.value.copy(eye.setFromMatrixPosition(camera.matrixWorld)).applyMatrix4(back);
      this.mesh.getWorldQuaternion(turn).invert();
      this.uniforms.uSun.value.copy(this.sun).applyQuaternion(turn);
      material.uniformsNeedUpdate = true;
    };
  }
}
