// The shaders. Every picture is drawn from its layers into a target of its own (layer, flame, dust, soft), then
// `compose` puts two pictures and the paper together, and `finish` lays the glow of the front over the result.

export const SCREEN = `#version 300 es
layout(location = 0) in vec2 aCorner;
out vec2 vUv;
void main() { vUv = aCorner * 0.5 + 0.5; gl_Position = vec4(aCorner, 0.0, 1.0); }`;

/** A quad given by its corner and its two sides, in pixels of the picture; uView takes those to the screen. */
export const QUAD = `#version 300 es
layout(location = 0) in vec2 aCorner;
uniform mat3 uView;
uniform vec2 uAt, uAcross, uDown;
out vec2 vUv;
out vec2 vAt;
void main() {
  vUv = aCorner;
  vAt = uAt + uAcross * aCorner.x + uDown * aCorner.y;
  gl_Position = vec4((uView * vec3(vAt, 1.0)).xy, 0.0, 1.0);
}`;

export const LAYER = `#version 300 es
precision highp float;
uniform sampler2D uPicture;
uniform vec4 uPart;      // which part of the texture: offset, size
uniform vec4 uLamp;      // a flame in the picture: place, reach, strength
uniform float uHalo;     // an outline of light round the cut-out
uniform float uGone;
uniform vec2 uTexel;
in vec2 vUv;
in vec2 vAt;
out vec4 colour;
void main() {
  vec2 uv = uPart.xy + vUv * uPart.zw;
  vec4 c = texture(uPicture, uv);
  if (uLamp.w > 0.0) {
    vec2 d = (vAt - uLamp.xy) / uLamp.z;
    c.rgb *= mix(vec3(1.0), vec3(1.0 + uLamp.w, 1.0 + uLamp.w * 0.72, 1.0 + uLamp.w * 0.4), exp(-dot(d, d)));
  }
  if (uHalo > 0.0) {
    float a = 0.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) * 0.5236;
      a += texture(uPicture, uv + vec2(cos(t), sin(t)) * uTexel).a;
    }
    float ring = smoothstep(0.0, 0.5, a / 12.0) * (1.0 - c.a);
    c += vec4(0.99, 1.0, 0.9, 1.0) * ring * uHalo;
  }
  colour = c * (1.0 - uGone);
}`;

/** Drawn light and shade: 0 a flame, 1 a soft ellipse of shadow, 2 a thread. */
export const SHAPE = `#version 300 es
precision highp float;
uniform int uKind;
uniform float uTime, uForce;
in vec2 vUv;
out vec4 colour;
float hash(float n) { return fract(sin(n) * 43758.5453); }
float wobble(float t) { float i = floor(t), f = fract(t); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)) * 2.0 - 1.0; }
void main() {
  if (uKind == 1) {
    vec2 p = vUv * 2.0 - 1.0;
    colour = vec4(0.0, 0.0, 0.0, 1.0) * uForce * smoothstep(1.0, 0.0, length(p));
    return;
  }
  if (uKind == 2) {
    float x = abs(vUv.x * 2.0 - 1.0);
    colour = vec4(vec3(0.84, 0.77, 0.6) * (1.0 - 0.5 * x), 1.0) * smoothstep(1.0, 0.55, x);
    return;
  }
  // The flame stands in the lower middle of its quad; y runs upwards here.
  vec2 p = vec2(vUv.x * 2.0 - 1.0, 1.0 - vUv.y);
  float h = (p.y - 0.34) / 0.36;
  float sway = (wobble(uTime * 1.7) * 0.6 + wobble(uTime * 4.3 + 9.0) * 0.4) * (0.03 + 0.05 * abs(uForce));
  float x = p.x - (sway + uForce * 0.16) * max(h, 0.0) * max(h, 0.0);
  float tall = 1.0 + wobble(uTime * 2.3 + 4.0) * 0.07;
  float k = clamp(h / tall, 0.0, 1.0);
  float w = 0.125 * pow(k, 0.5) * pow(1.0 - k, 0.8) * 1.75;
  float body = smoothstep(w, w * 0.35, abs(x)) * step(0.0, h) * smoothstep(1.02, 0.85, h / tall);
  float core = smoothstep(w * 0.75, 0.0, abs(x)) * smoothstep(0.02, 0.3, k) * (1.0 - smoothstep(0.55, 0.95, k));
  vec3 c = mix(vec3(1.0, 0.46, 0.1), vec3(1.0, 0.86, 0.5), smoothstep(0.0, 0.7, core)) * body;
  c = mix(c, vec3(1.0, 0.98, 0.86), core * 0.9);
  c += vec3(0.1, 0.2, 0.6) * body * (1.0 - smoothstep(0.0, 0.16, k));
  float halo = exp(-dot(vec2(x, (h - 0.4) * 0.42), vec2(x, (h - 0.4) * 0.42)) * 7.0);
  c += vec3(1.0, 0.55, 0.2) * halo * (0.32 + 0.04 * wobble(uTime * 5.0)) * smoothstep(1.0, 0.6, length(vUv * 2.0 - 1.0));
  colour = vec4(c, body);
}`;

export const DUST_VERTEX = `#version 300 es
layout(location = 0) in vec4 aGrain;
uniform vec2 uSize, uDrift;
uniform float uTime, uRatio;
out float vLight;
void main() {
  vec2 p = aGrain.xy + vec2(sin(uTime * 0.07 * (0.5 + aGrain.w) + aGrain.z * 40.0), cos(uTime * 0.05 + aGrain.w * 50.0)) * 0.05;
  p.y -= uTime * 0.006 * (0.4 + aGrain.z);
  p = fract(p + uDrift * (0.3 + aGrain.z));
  vLight = (0.15 + 0.6 * aGrain.w * aGrain.w) * smoothstep(0.0, 0.1, p.y) * (0.6 + 0.4 * sin(uTime * (0.4 + aGrain.z) + aGrain.w * 60.0));
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  gl_PointSize = (1.2 + 3.2 * aGrain.z * aGrain.z * aGrain.z) * uRatio;
}`;

export const DUST = `#version 300 es
precision mediump float;
uniform float uForce;
in float vLight;
out vec4 colour;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0);
  colour = vec4(vec3(1.0, 0.93, 0.78) * vLight * uForce * smoothstep(1.0, 0.1, d), 0.0);
}`;

/**
 * Two pictures and the paper. Near the front that passes from one picture to the other, both fall back to the drawing
 * under their paint: chalk on a dark ground. The paper has torn edges and is placed by the page's own layout, in pixels.
 */
export const COMPOSE = `#version 300 es
precision highp float;
uniform sampler2D uOld, uNew, uNoise;
uniform vec2 uSize;       // css pixels
uniform float uRatio, uTime;
uniform float uPass;      // 0 old picture .. 1 new picture
uniform vec3 uBurst;      // where a ring of light opens, and whether it does
uniform vec4 uPaper;      // top and bottom of up to two sheets, css pixels from the top
uniform vec3 uPaperColour;
uniform vec4 uSketch;     // pen on paper: centre, aspect-true radius, on
uniform vec2 uShade;      // darker towards the left, darker in the middle
in vec2 vUv;
out vec4 colour;

const vec3 LUMA = vec3(0.299, 0.587, 0.114);
float light(sampler2D t, vec2 uv) { return dot(texture(t, uv).rgb, LUMA); }

float lines(sampler2D t, vec2 uv) {
  vec2 e = 1.1 / (uSize * min(uRatio, 1.4));
  float x = light(t, uv + vec2(e.x, 0.0)) - light(t, uv - vec2(e.x, 0.0));
  float y = light(t, uv + vec2(0.0, e.y)) - light(t, uv - vec2(0.0, e.y));
  return length(vec2(x, y));
}

vec3 chalk(sampler2D t, vec2 uv, float grain) {
  float l = lines(t, uv);
  float k = smoothstep(0.012, 0.16, l) * 1.05 + smoothstep(0.004, 0.05, l) * 0.22 * grain;
  return vec3(0.03, 0.027, 0.026) + vec3(0.95, 0.92, 0.86) * k + texture(t, uv).rgb * 0.045;
}

/** How far a torn edge strays from its straight line at this x. */
float tear(float x, float seed) {
  float wide = texture(uNoise, vec2(x / 2100.0 + seed, seed * 1.7)).r - 0.5;
  float mid = texture(uNoise, vec2(x / 520.0 + seed * 3.1, seed + 0.37)).r - 0.5;
  float fine = texture(uNoise, vec2(x / 130.0, seed * 2.3 + 0.11)).g - 0.5;
  return wide * 190.0 + mid * 62.0 + fine * 17.0;
}

vec3 sheet(vec3 under, float x, float y, float top, float bottom, float seed) {
  float a = top + tear(x, seed), b = bottom + tear(x, seed + 0.5);
  float rag = texture(uNoise, vec2(x / 210.0 + seed, y / 210.0)).g;
  float lipA = 6.0 + 30.0 * texture(uNoise, vec2(x / 330.0 + seed, 0.71)).r * rag + 6.0 * rag;
  float lipB = 5.0 + 24.0 * texture(uNoise, vec2(x / 330.0 + seed, 0.23)).r * rag;
  if (y < a || y > b) {
    float off = y < a ? a - y : y - b;
    return under * (1.0 - 0.5 * exp(-off / 9.0) - 0.18 * exp(-off / 46.0));
  }
  // Read twice, askew, or the squares of the noise would show.
  vec2 p = vec2(x, y);
  vec2 q = vec2(0.8 * x - 0.6 * y, 0.6 * x + 0.8 * y);
  float grain = texture(uNoise, q / 170.0).g + texture(uNoise, vec2(q.y, -p.x) / 83.0).g - 1.0;
  float cloud = texture(uNoise, q / 1900.0).r + texture(uNoise, p / 1240.0).r - 1.0;
  vec3 paper = uPaperColour * (1.0 + grain * 0.02 + cloud * 0.028);
  float inside = min((y - a) / lipA, (b - y) / lipB);
  vec3 fibre = vec3(0.985, 0.98, 0.965) - 0.1 * abs(grain);
  float fold = exp(-abs(inside - 1.0) * 9.0);
  return mix(fibre, paper, smoothstep(0.85, 1.05, inside)) - 0.045 * fold;
}

void main() {
  vec2 css = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float aspect = uSize.x / uSize.y;
  vec4 n = texture(uNoise, vec2(vUv.x * aspect, vUv.y) * 0.5 + vec2(uTime * 0.004, -uTime * 0.006));
  float bristle = texture(uNoise, vec2(vUv.x * aspect * 2.6, vUv.y * 0.5)).g - 0.5;
  vec3 c;
  float hot = 0.0;
  if (uPass <= 0.0) c = texture(uOld, vUv).rgb;
  else if (uPass >= 1.0) c = texture(uNew, vUv).rgb;
  else {
    float t;
    if (uBurst.z > 0.5) {
      float d = length((vUv - uBurst.xy) * vec2(aspect, 1.0));
      t = d * 0.78 + (n.r - 0.5) * 0.5 * smoothstep(0.0, 0.35, d) + bristle * 0.05;
      t = t * 0.95 + 0.02;
    } else {
      t = vUv.y * 0.66 + vUv.x * 0.22 + (n.r - 0.5) * 0.52 + bristle * 0.12 + 0.06;
    }
    float e = uPass * 1.24 - 0.1 - t;
    float near = exp(-abs(e) * 7.0);
    float oldLines = clamp(max(near * smoothstep(0.0, 0.12, uPass), smoothstep(0.08, 0.6, uPass)), 0.0, 1.0);
    float newLines = clamp(max(near * 1.2, 1.0 - smoothstep(0.35, 0.95, uPass)) * (1.0 - smoothstep(0.86, 1.0, uPass)), 0.0, 1.0);
    // Out of the light the new picture comes already painted, not as a drawing.
    if (uBurst.z > 0.5) newLines *= 1.0 - smoothstep(0.03, 0.26, e);
    vec3 a = mix(texture(uOld, vUv).rgb, chalk(uOld, vUv, n.g), oldLines);
    vec3 b = mix(texture(uNew, vUv).rgb, chalk(uNew, vUv, n.g), newLines);
    c = mix(a, b, smoothstep(-0.006, 0.006, e + bristle * 0.03));
    float alive = smoothstep(0.0, 0.04, uPass) * (1.0 - smoothstep(0.82, 1.0, uPass));
    float strength = uBurst.z > 0.5 ? mix(14.0, 2.6, smoothstep(0.02, 0.3, uPass)) : 1.9;
    // The front only catches where there is a line to burn.
    float fuel = 0.12 + 2.6 * smoothstep(0.01, 0.12, max(lines(uOld, vUv), lines(uNew, vUv))) + smoothstep(0.62, 0.8, n.g);
    hot = strength * alive * exp(-abs(e) * (uBurst.z > 0.5 ? mix(16.0, 40.0, smoothstep(0.0, 0.25, uPass)) : 46.0)) * fuel;
  }
  c *= 1.0 - uShade.x * smoothstep(0.62, 0.0, vUv.x) - uShade.y * exp(-pow(length((vUv - 0.5) * vec2(aspect, 1.1)) * 2.3, 4.0));
  c *= 1.0 - 0.34 * smoothstep(0.86, 1.0, vUv.y);
  // The threads of the canvas under the paint.
  vec2 weave = sin(css * 2.1);
  c *= 1.0 + 0.02 * weave.x * weave.y + (n.g - 0.5) * 0.03;
  if (uSketch.w > 0.0) {
    float d = length((vUv - uSketch.xy) * vec2(aspect, 1.0)) + (n.r - 0.5) * 0.3 + bristle * 0.05;
    float on = smoothstep(0.012, -0.012, d - uSketch.z);
    float l = lines(uOld, vUv);
    float tone = light(uOld, vUv);
    float hatch = smoothstep(0.35, 0.65, 0.5 + 0.5 * sin((css.x + css.y) * 1.35 + n.r * 5.0)) * smoothstep(0.2, 0.02, tone) * 0.13;
    vec3 pen = uPaperColour * 1.04 - vec3(0.8, 0.79, 0.74) * clamp(smoothstep(0.008, 0.1, l) * 0.85 + hatch, 0.0, 1.0);
    c = mix(c, pen, on);
    hot += exp(-abs(d - uSketch.z) * 60.0) * step(0.02, uSketch.z) * step(uSketch.z, 2.2) * 1.5;
  }
  vec3 glow = vec3(1.0, 0.95, 0.86) * hot;
  if (uPaper.y > uPaper.x) { c = sheet(c + glow, css.x, css.y, uPaper.x, uPaper.y, 0.13); glow *= 0.0; }
  if (uPaper.w > uPaper.z) c = sheet(c, css.x, css.y, uPaper.z, uPaper.w, 0.61);
  colour = vec4(c + glow, 1.0);
}`;

/** What is brighter than white, smaller; then blurred along one axis at a time. */
export const BRIGHT = `#version 300 es
precision highp float;
uniform sampler2D uFrom;
in vec2 vUv;
out vec4 colour;
void main() { colour = vec4(max(texture(uFrom, vUv).rgb - 1.0, 0.0) * 0.9, 1.0); }`;

export const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uFrom;
uniform vec2 uStep;
in vec2 vUv;
out vec4 colour;
void main() {
  vec3 c = texture(uFrom, vUv).rgb * 0.196;
  c += (texture(uFrom, vUv + uStep * 1.41).rgb + texture(uFrom, vUv - uStep * 1.41).rgb) * 0.297;
  c += (texture(uFrom, vUv + uStep * 3.29).rgb + texture(uFrom, vUv - uStep * 3.29).rgb) * 0.094;
  c += (texture(uFrom, vUv + uStep * 5.2).rgb + texture(uFrom, vUv - uStep * 5.2).rgb) * 0.0105;
  colour = vec4(c, 1.0);
}`;

export const FINISH = `#version 300 es
precision highp float;
uniform sampler2D uFrom, uNear, uFar;
in vec2 vUv;
out vec4 colour;
void main() {
  vec3 c = min(texture(uFrom, vUv).rgb, 1.6) + texture(uNear, vUv).rgb * 0.8 + texture(uFar, vUv).rgb * 0.9;
  colour = vec4(c, 1.0);
}`;
