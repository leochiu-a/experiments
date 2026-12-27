/** Everything flat: a rectangle in pixels of the window, turned about its middle. */
export const QUAD = `#version 300 es
layout(location = 0) in vec2 aCorner;
uniform vec2 uWindow;
uniform vec4 uRect;
uniform float uTurn;
out vec2 vUv;
out vec2 vPixel;
void main() {
  vUv = aCorner + 0.5;
  vec2 p = aCorner * uRect.zw;
  float c = cos(uTurn), s = sin(uTurn);
  vPixel = uRect.xy + vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  vec2 at = vPixel / uWindow * 2.0 - 1.0;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
}`;

export const SCREEN = `#version 300 es
layout(location = 0) in vec2 aCorner;
out vec2 vUv;
void main() {
  vUv = vec2(aCorner.x + 0.5, 0.5 - aCorner.y);
  gl_Position = vec4(aCorner * 2.0, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2DArray;
out vec4 colour;`;

const NOISE = `
uniform sampler2DArray uSteam;
float puff(vec2 p, float layer) {
  // A puff thins out towards its border, so two of them, half a tile apart, make an even field.
  vec2 a = fract(p), b = fract(p + 0.5);
  float wa = smoothstep(0.0, 0.3, min(min(a.x, 1.0 - a.x), min(a.y, 1.0 - a.y)));
  float one = textureLod(uSteam, vec3(a, layer), 1.0).a;
  float two = textureLod(uSteam, vec3(b, mod(layer + 1.0, 6.0)), 1.0).a;
  return mix(two, one, wa);
}`;

/** 0 inside the boxes of words that have to stay readable, 1 `soft` pixels from them. */
const CLEAR = `
uniform vec4 uClear[8];
float away(vec2 pixel, float soft) {
  float far = 1.0;
  for (int i = 0; i < 8; i++) {
    vec2 d = max(uClear[i].xy - pixel, pixel - uClear[i].zw);
    far = min(far, smoothstep(0.0, soft, max(d.x, d.y)));
  }
  return far;
}`;

const TONES = `
struct Tone { vec3 top, bottom, light, shade; };
uniform Tone uA, uB;
uniform float uLine;`;

/** The ground behind everything, brightest where the steam is lit. */
export const GROUND = `${HEAD}
${NOISE}
${TONES}
in vec2 vUv;
uniform vec2 uWindow;
void main() {
  float down = smoothstep(0.0, 0.75, vUv.y);
  float y = vUv.y * uWindow.y - uLine + (puff(vec2(vUv.x * uWindow.x, vUv.y * uWindow.y - uLine) / uWindow.y, 2.0) - 0.5) * 260.0;
  vec3 c = mix(mix(uA.top, uA.bottom, down), mix(uB.top, uB.bottom, down), smoothstep(-90.0, 90.0, y));
  colour = vec4(c, 1.0);
}`;

/** A mountain or a vessel. */
export const PICTURE = `${HEAD}
${NOISE}
${CLEAR}
in vec2 vUv;
in vec2 vPixel;
uniform sampler2D uPicture;
uniform float uAlpha;
uniform float uFlip;
uniform vec4 uHaze;      // colour of the steam, how much of it lies in between
uniform float uColour;   // 0 drawn in grey, 1 in its colours; they come down from the top
uniform float uFoot;     // fades into the steam below this height of the picture
uniform float uKeep;     // how much is left behind them
void main() {
  vec4 c = texture(uPicture, vec2(mix(vUv.x, 1.0 - vUv.x, uFlip), vUv.y));
  float cloud = puff(vUv * vec2(1.7, 1.3), 1.0);
  float line = uColour * 1.9 - 0.45 + (cloud - 0.5) * 0.5;
  float come = 1.0 - smoothstep(line - 0.12, line + 0.12, vUv.y);
  float grey = dot(c.rgb, vec3(0.3, 0.59, 0.11));
  vec3 pencil = vec3(grey) * vec3(0.96, 0.98, 1.0);
  c.rgb = mix(pencil, c.rgb, come);
  float edge = smoothstep(0.0, 0.1, come) * (1.0 - smoothstep(0.5, 1.0, come)) * step(0.001, uColour) * (1.0 - step(1.0, uColour));
  c.rgb = mix(c.rgb, vec3(c.a), edge * 0.5);
  c.rgb = mix(c.rgb, uHaze.rgb * c.a, uHaze.a);
  float foot = 1.0 - smoothstep(uFoot - 0.28, uFoot, vUv.y + (cloud - 0.5) * 0.22);
  float side = smoothstep(0.06, 0.24, min(vUv.x, 1.0 - vUv.x));
  float left = mix(uKeep, 1.0, away(vPixel, 70.0));
  colour = c * uAlpha * left * (uFoot < 2.0 ? foot * side : 1.0);
}`;

/** Steam: many turned copies of six puffs in one call. */
export const PUFF_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aRect;
layout(location = 2) in vec4 aLook;
uniform vec2 uWindow;
out vec3 vUv;
out vec2 vLook;
out float vY;
void main() {
  vUv = vec3(aCorner + 0.5, aLook.x);
  vLook = vec2(aLook.y, aLook.w);
  vec2 p = aCorner;
  float c = cos(aLook.z), s = sin(aLook.z);
  p = vec2(p.x * c - p.y * s, p.x * s + p.y * c) * aRect.zw;
  vY = aRect.y + p.y;
  vec2 at = (aRect.xy + p) / uWindow * 2.0 - 1.0;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
}`;
export const PUFF = `${HEAD}
uniform sampler2DArray uSteam;
${TONES}
in vec3 vUv;
in vec2 vLook;
in float vY;
void main() {
  vec4 c = texture(uSteam, vUv);
  float lit = c.a > 0.004 ? c.r / c.a : 0.0;
  lit = mix(lit, 1.0, vLook.y);
  float below = smoothstep(-110.0, 110.0, vY - uLine);
  colour = vec4(mix(mix(uA.shade, uB.shade, below), mix(uA.light, uB.light, below), smoothstep(0.42, 0.95, lit)), 1.0) * c.a * vLook.x;
}`;

/** The world: a sprout, lit from the upper left, turning under thin steam. */
export const SPROUT = `${HEAD}
${NOISE}
in vec2 vUv;
uniform sampler2D uMap;
uniform sampler2D uRelief;
uniform vec2 uWindow;
uniform vec3 uGlobe;   // middle and radius in pixels
uniform vec2 uSpin;    // turn, tilt
uniform float uCome;
uniform float uNight;
uniform float uTime;
void main() {
  vec2 pixel = vUv * uWindow;
  vec2 p = (pixel - uGlobe.xy) / uGlobe.z;
  p.y = -p.y;
  float r = length(p);
  float cover = puff(pixel / uWindow.y * 0.75, 2.0) * 0.8 + puff(pixel / uWindow.y * 1.9 + 0.3, 4.0) * 0.2;
  float seen = smoothstep(1.3 - uCome * 2.1, 2.1 - uCome * 2.1, cover + 0.25);
  float px = 1.5 / uGlobe.z;
  float inside = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);
  float z = sqrt(max(0.0, 1.0 - min(r, 1.0) * min(r, 1.0)));
  vec3 n = vec3(p, z);                                       // right, up, towards the reader
  float ct = cos(uSpin.y), st = sin(uSpin.y);
  vec3 t = vec3(n.x, n.y * ct + n.z * st, -n.y * st + n.z * ct);
  float cs = cos(uSpin.x), ss = sin(uSpin.x);
  vec3 w = vec3(t.z * cs - t.x * ss, t.z * ss + t.x * cs, t.y); // the sprout's own axes, z to its pole
  float lat = asin(clamp(w.z, -1.0, 1.0));
  vec2 uv = vec2(atan(w.y, w.x) / 6.2831853 + 0.5, 0.5 - lat / 3.1415927);
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= floor(dx.x + 0.5);
  dy.x -= floor(dy.x + 0.5);
  vec3 skin = textureGrad(uMap, uv, dx, dy).rgb;
  vec3 relief = textureGrad(uRelief, uv, dx, dy).rgb;
  vec2 slope = atanh(clamp(relief.rg * 2.0 - 1.0, -0.98, 0.98)) / 1.1;
  vec3 east = normalize(vec3(-w.y, w.x, 0.0) + vec3(0.0, 1e-4, 0.0));
  vec3 north = cross(w, east);
  vec3 bent = normalize(w - 1.5 * (east * slope.x + north * slope.y));
  vec3 sun = normalize(vec3(-0.62, 0.62, 0.5));
  vec3 s1 = vec3(sun.x, sun.y * ct + sun.z * st, -sun.y * st + sun.z * ct);
  vec3 s = vec3(s1.z * cs - s1.x * ss, s1.z * ss + s1.x * cs, s1.y);
  float light = max(0.0, dot(bent, s));
  float glance = pow(max(0.0, dot(bent, normalize(s + vec3(cs, ss, 0.0)))), 26.0);
  vec3 deep = pow(skin, vec3(1.5)) * vec3(0.5, 0.66, 0.6);
  vec3 c = deep * (0.2 + 1.35 * light) * mix(0.35, 1.0, relief.b) + vec3(0.6, 0.72, 0.66) * glance * 0.3;
  float wisp = puff(uv * vec2(5.0, 2.5) + vec2(uTime * 0.004, 0.0), 3.0) * puff(uv * vec2(9.0, 5.0) - vec2(uTime * 0.006, 0.0), 5.0);
  c = mix(c, vec3(0.82, 0.87, 0.84) * (0.25 + light), smoothstep(0.35, 0.9, wisp) * 0.42);
  float limb = pow(1.0 - z, 3.0);
  c = mix(c, vec3(0.70, 0.79, 0.77), limb * 0.75 * smoothstep(-0.6, 0.8, dot(n, sun)));
  float halo = exp(-max(0.0, r - 1.0) * 26.0) * (1.0 - inside) * smoothstep(-0.7, 0.8, dot(normalize(vec3(p, 0.0)), sun));
  vec3 sky = mix(vec3(0.255, 0.33, 0.325), vec3(0.16, 0.225, 0.23), vUv.y);
  sky = mix(sky, vec3(0.78, 0.85, 0.83), halo * 0.75);
  c = mix(sky, c, inside) * (1.0 - uNight);
  c += vec3(0.02, 0.045, 0.045) * uNight;
  colour = vec4(c, 1.0) * seen;
}`;

/** Gravy, pea soup or custard from above, and what a hull does to it. */
export const SEA = `${HEAD}
${NOISE}
${CLEAR}
in vec2 vUv;
uniform vec2 uWindow;
uniform vec3 uDeep;
uniform vec3 uShine;
uniform float uTime;
uniform float uTravel;
uniform float uCome;
uniform vec4 uHull;   // middle in pixels, length, angle
uniform float uWake;
vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
             mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + 1.0), f - 1.0), u.x), u.y);
}
float height(vec2 p) {
  vec2 q = p + 0.5 * vec2(noise(p * 0.7 + uTime * 0.05), noise(p * 0.7 + 7.0));
  return noise(q * vec2(1.1, 1.7) + uTime * 0.07) + 0.45 * noise(q * vec2(2.6, 3.9) - uTime * 0.09) + 0.16 * noise(q * 8.0 + uTime * 0.12);
}
void main() {
  vec2 pixel = vUv * uWindow;
  vec2 p = pixel / uWindow.y * 5.0 + vec2(0.0, uTravel);
  // Behind the hull (its bow points to -x) the surface is drawn out into two arms.
  vec2 d = (pixel - uHull.xy) / uHull.z;
  float c = cos(uHull.w), s = sin(uHull.w);
  vec2 b = vec2(d.x * c + d.y * s, -d.x * s + d.y * c);
  float back = b.x + 0.38;
  float arm = abs(abs(b.y) - 0.10 - back * 0.27);
  float ruffle = noise(p * 5.0 + vec2(uTime * 0.4, 0.0));
  float wake = smoothstep(0.0, 0.12, back) * exp(-back * 0.85) * exp(-pow(arm / (0.022 + back * 0.05), 2.0)) * (0.65 + ruffle);
  float inner = smoothstep(0.75, 0.95, back) * exp(-(back - 0.75) * 1.3) * (1.0 - smoothstep(0.0, 0.14 + back * 0.1, abs(b.y))) * smoothstep(-0.05, 0.4, ruffle);
  float foam = (wake * 0.8 + inner * 0.55) * uWake;
  float e = 0.02;
  float h = height(p), hx = height(p + vec2(e, 0.0)), hy = height(p + vec2(0.0, e));
  vec3 n = normalize(vec3((h - hx) / e, (h - hy) / e, 2.6));
  float glint = pow(max(0.0, dot(n, normalize(vec3(-0.5, -0.62, 1.55)))), 60.0);
  float sheen = smoothstep(0.55, 1.0, dot(n, normalize(vec3(-0.7, -0.7, 0.9))));
  // Pale liquids have pale shadows, and it lies still under words.
  float pale = smoothstep(0.25, 0.7, dot(uDeep, vec3(0.3, 0.59, 0.11)));
  float calm = mix(0.3, 1.0, away(pixel, 110.0));
  vec3 col = uDeep * (mix(0.82, 0.96, pale) + mix(0.35, 0.16, pale) * h * calm) + uShine * (glint * 0.16 + sheen * 0.10) * calm;
  col = mix(col, uShine, clamp(foam, 0.0, 1.0) * 0.62);
  float vig = smoothstep(1.15, 0.25, length(vUv - 0.5));
  col *= mix(mix(0.72, 0.94, pale), 1.0, vig);
  float cover = puff(pixel / uWindow.y * 0.8, 0.0);
  float seen = smoothstep(1.3 - uCome * 2.1, 2.1 - uCome * 2.1, cover + 0.25);
  colour = vec4(col, 1.0) * seen;
}`;

/** Lying under the parsley: leaves that sway, shafts of light, a little pepper in the air. */
export const HERBS = `${HEAD}
in vec2 vUv;
uniform sampler2D uPicture;
uniform vec2 uWindow;
uniform float uTime;
uniform float uCome;
uniform vec2 uPointer;
uniform float uShift;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main() {
  float shape = uWindow.x / uWindow.y / 1.6;
  vec2 uv = vUv - 0.5;
  uv *= shape > 1.0 ? vec2(1.0, 1.0 / shape) : vec2(shape, 1.0);
  uv = uv * 0.88 + 0.5 + vec2(shape < 1.0 ? 0.12 : 0.0, uShift * 0.05) + uPointer * 0.008;
  float sway = (1.0 - vUv.y) * 0.011;
  uv += sway * vec2(sin(uTime * 0.7 + uv.x * 7.0) + 0.5 * sin(uTime * 1.3 + uv.y * 11.0), 0.6 * sin(uTime * 0.9 + uv.x * 9.0));
  vec3 c = texture(uPicture, uv).rgb;
  c = mix(c, vec3(0.05, 0.11, 0.10), 0.44);
  c *= mix(vec3(1.0), vec3(0.72, 0.78, 0.74), smoothstep(0.35, 0.95, dot(c, vec3(0.333)) * 1.4));
  // Shafts from the upper right.
  vec2 q = vec2(vUv.x * uWindow.x / uWindow.y, vUv.y);
  float along = q.x + q.y * 0.55;
  float shaft = 0.0;
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    shaft += pow(0.5 + 0.5 * sin(along * (7.0 + k * 5.3) + k * 2.1 + uTime * (0.10 + 0.04 * k)), 6.0) / (1.0 + k);
  }
  c += vec3(0.95, 0.9, 0.62) * shaft * 0.055 * (1.0 - vUv.y * 0.7);
  for (int i = 0; i < 2; i++) {
    float size = 9.0 + float(i) * 7.0;
    vec2 g = q * size + vec2(uTime * 0.05 * float(i + 1), -uTime * 0.09 + uShift * 0.6 * float(i + 1));
    vec2 cell = floor(g);
    vec2 at = vec2(hash(cell), hash(cell + 7.0)) * 0.7 + 0.15;
    float dot1 = 1.0 - smoothstep(0.0, 0.035, length(fract(g) - at));
    c += dot1 * vec3(1.0, 0.95, 0.75) * 0.5 * step(0.55, hash(cell + 3.0)) * (0.5 + 0.5 * sin(uTime + hash(cell) * 6.0));
  }
  colour = vec4(c, 1.0) * uCome;
}`;

/** Salt, poured while the reader is on the way from one mountain to the next. */
export const SALT = `${HEAD}
in vec2 vUv;
uniform vec2 uWindow;
uniform float uTime;
uniform float uAmount;
uniform float uShift;
float hash(float n) { return fract(sin(n * 91.7) * 43758.5453); }
void main() {
  float sum = 0.0;
  for (int k = 0; k < 2; k++) {
    float wide = k == 0 ? 26.0 : 13.0;
    float x = vUv.x * uWindow.x + uShift * (k == 0 ? 0.5 : 0.9);
    float i = floor(x / wide);
    float r = hash(i + float(k) * 57.0);
    float inside = (fract(x / wide) - 0.2 - 0.6 * hash(i + 3.0)) * wide;
    float line = exp(-inside * inside * (k == 0 ? 0.35 : 1.6));
    float fall = fract(vUv.y * (0.35 + r * 0.3) - uTime * (0.5 + r * 0.7) + r * 9.0);
    float grain = 0.55 + 0.45 * step(0.35, hash(floor((vUv.y * uWindow.y - uTime * 900.0 * (0.6 + r)) / 5.0) + i));
    sum += step(0.62, r) * line * smoothstep(0.0, 0.7, fall) * (1.0 - smoothstep(0.9, 1.0, fall)) * grain;
  }
  float a = sum * uAmount * (1.0 - smoothstep(0.35, 0.8, vUv.y));
  colour = vec4(a);
}`;
