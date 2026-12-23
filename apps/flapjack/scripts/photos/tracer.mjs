// The fragment shader every photograph is taken with: a small path tracer over signed distances.
// One draw is one sample per pixel; the page adds them up. SCENE picks what stands in front of the lens.

export const SCENES = { room: 0, object: 1, macro: 2, tower: 3, crates: 4, disc: 5, stacks: 6, bench: 7 };

export const fragment = (scene) => /* glsl */ `#version 300 es
precision highp float;
precision highp int;
#define SCENE ${SCENES[scene]}
out vec4 outColor;
uniform vec2 uSize;
uniform int uFrame;
uniform sampler2D uMotif;      // one texel is one disc
uniform vec2 uCells;
uniform vec3 uPaint, uBack, uSet, uAccent;
uniform vec3 uEye, uAim;
uniform float uLens, uAperture, uFocus, uSeed;
uniform vec3 uLightAt, uLightHue, uSky;
uniform float uLightSize;

uint state;
float rnd() { state = state * 747796405u + 2891336453u; uint w = ((state >> ((state >> 28) + 4u)) ^ state) * 277803737u; return float((w >> 22) ^ w) / 4294967295.0; }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21) + uSeed * 0.137); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float tube(vec3 p, float r, float h) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// What the nearest thing is: x the distance, y the material, zw where on it.
vec4 near(vec4 a, vec4 b) { return a.x < b.x ? a : b; }

vec3 tilt(vec3 q, float a) {
  // A disc turns about the diagonal it hangs from.
  float s = 0.70710678;
  q.xy = vec2(q.x + q.y, q.y - q.x) * s;
  q.yz = turn(a) * q.yz;
  q.xy = vec2(q.x - q.y, q.y + q.x) * s;
  return q;
}
float motif(vec2 id) { return texelFetch(uMotif, ivec2(clamp(id, vec2(0.0), uCells - 1.0)), 0).r; }

// A board of discs facing +z, its middle at the origin, one disc every c.
vec4 board(vec3 p, float c, vec2 cells, vec2 shift) {
  vec2 half_ = cells * c * 0.5;
  float rim = c * 0.9;
  vec4 hit = vec4(box(p + vec3(0, 0, c * 0.9), vec3(half_ + rim, c * 0.4), c * 0.1), 1.0, 0, 0);
  float ring = max(box(p + vec3(0, 0, c * 0.2), vec3(half_ + rim, c * 0.8), c * 0.12), -box(p, vec3(half_, 9.0), 0.0));
  hit = near(hit, vec4(ring, 1.0, 0, 0));
  // Far off, the discs are one slab: without it a long step lands behind them.
  float slab = max(p.z - c * 0.5, max(abs(p.x) - half_.x, abs(p.y) - half_.y));
  if (slab > c) { hit.x = min(hit.x, slab); return hit; }
  vec2 g = (p.xy + half_) / c;
  vec2 id = clamp(floor(g), vec2(0.0), cells - 1.0);
  vec3 q = vec3((g - id - 0.5) * c, p.z);
  float v = motif(id + shift);
  float a = (1.0 - v) * 3.14159 + (hash(id) - 0.5) * 0.12;
  q = tilt(q, a);
  float d = max(length(q.xy) - c * 0.45, abs(q.z) - c * 0.025);
  vec2 edge = 0.5 - abs(g - id - 0.5);
  float gap = min(edge.x, edge.y) * c + c * 0.06;
  hit = near(hit, vec4(d, q.z > 0.0 ? 2.0 : 3.0, id));
  if (max(abs(p.x) - half_.x, abs(p.y) - half_.y) < 0.0) hit.x = min(hit.x, max(gap, abs(p.z) - c * 0.5));
  return hit;
}

vec4 map(vec3 p) {
  vec4 hit = vec4(1e3, 0, 0, 0);
#if SCENE == 0
  hit = near(vec4(p.y, 4.0, p.xz), vec4(p.z, 5.0, p.xy));
  hit = near(hit, vec4(5.4 - p.y, 5.0, p.xy));
  hit = near(hit, vec4(p.x + 5.6, 5.0, p.zy));
  float c = 4.6 / uCells.x;
  hit = near(hit, board(p - vec3(0.2, 2.75, 0.28), c, uCells, vec2(0)));
  hit = near(hit, vec4(min(tube(p - vec3(-1.4, 4.6, 0.3), 0.012, 1.0), tube(p - vec3(1.8, 4.6, 0.3), 0.012, 1.0)), 1.0, 0, 0));
  // a bench, two stools and a ball for scale
  vec3 q = p - vec3(-1.0, 0.0, 1.1);
  hit = near(hit, vec4(box(q - vec3(0, 0.46, 0), vec3(1.35, 0.045, 0.24), 0.02), 6.0, q.xz));
  hit = near(hit, vec4(box(vec3(abs(q.x) - 1.1, q.y - 0.22, q.z), vec3(0.035, 0.22, 0.2), 0.01), 1.0, 0, 0));
  q = p - vec3(2.1, 0.0, 1.5);
  hit = near(hit, vec4(tube(q - vec3(0, 0.55, 0), 0.21, 0.03), 7.0, 0, 0));
  hit = near(hit, vec4(tube(q - vec3(0, 0.27, 0), 0.03, 0.27), 1.0, 0, 0));
  hit = near(hit, vec4(tube(q - vec3(0, 0.012, 0), 0.17, 0.012), 1.0, 0, 0));
  q = p - vec3(3.0, 0.0, 0.9);
  hit = near(hit, vec4(tube(q - vec3(0, 0.55, 0), 0.21, 0.03), 7.0, 0, 0));
  hit = near(hit, vec4(tube(q - vec3(0, 0.27, 0), 0.03, 0.27), 1.0, 0, 0));
  hit = near(hit, vec4(length(p - vec3(-3.6, 0.42, 1.3)) - 0.42, 7.0, 0, 0));
#elif SCENE == 1
  float sweep = min(p.y, p.z + 2.6);
  { vec2 k = max(1.4 - vec2(p.y, p.z + 2.6), 0.0); sweep = max(min(p.y, p.z + 2.6), 1.4 - length(k)) ; if (p.y > 1.4 || p.z + 2.6 > 1.4) sweep = min(p.y, p.z + 2.6); }
  hit = vec4(sweep, 8.0, 0, 0);
  vec3 q = p; q.xz = turn(0.42) * q.xz;
  float c = 1.9 / uCells.x; float h = uCells.y * c * 0.5;
  q.y -= h + c * 1.4 + 0.16;
  hit = near(hit, board(q, c, uCells, vec2(0)));
  hit = near(hit, vec4(box(q + vec3(0, 0, 0.2), vec3(0.95 + c, h + c, 0.14), 0.05), 7.0, 0, 0));
  hit = near(hit, vec4(box(vec3(abs(q.x) - 0.6, q.y + h + c * 1.4 + 0.06, q.z + 0.12), vec3(0.06, 0.1, 0.14), 0.02), 1.0, 0, 0));
  hit = near(hit, vec4(length(p - vec3(1.35, 0.3, 0.75)) - 0.3, 9.0, 0, 0));
  hit = near(hit, vec4(tube(p - vec3(-1.45, 0.12, 0.7), 0.36, 0.12) - 0.01, 7.0, 0, 0));
#elif SCENE == 2
  hit = board(p, 0.1, uCells, vec2(0));
#elif SCENE == 3
  hit = near(vec4(p.y, 10.0, p.xz), vec4(p.z + 6.0, 5.0, p.xy));
  hit = near(hit, vec4(p.x + 7.0, 5.0, p.zy));
  float R = 1.25, c = 6.2831853 * R / uCells.x;
  float a = atan(p.x, p.z);
  hit = near(hit, board(vec3(a * R, p.y - uCells.y * c * 0.5 - 0.35, (length(p.xz) - R)), c, uCells, vec2(0)));
  hit = near(hit, vec4(tube(p - vec3(0, 0.12, 0), R + 0.12, 0.12), 1.0, 0, 0));
  hit = near(hit, vec4(tube(p - vec3(0, uCells.y * c + 0.6, 0), R + 0.12, 0.14), 1.0, 0, 0));
  hit = near(hit, vec4(tube(p, 0.95 * R, 30.0), 1.0, 0, 0));
  hit = near(hit, vec4(box(vec3(abs(p.x) - 4.2, p.y, p.z + 3.4), vec3(0.4, 30.0, 0.4), 0.02), 5.0, p.xy));
#elif SCENE == 4
  hit = vec4(p.y, 8.0, 0, 0);
  vec3 q = p - vec3(-0.35, 0.62, 0.0); q.xz = turn(0.5) * q.xz;
  hit = near(hit, vec4(box(q, vec3(0.95, 0.62, 0.7), 0.012), 11.0, q.xy / vec2(0.95, 0.62)));
  q = p - vec3(0.05, 1.56, 0.05); q.xz = turn(0.2) * q.xz;
  hit = near(hit, vec4(box(q, vec3(0.62, 0.32, 0.5), 0.012), 11.0, q.xy / vec2(0.62, 0.32)));
  q = p - vec3(1.35, 0.4, 0.75); q.xz = turn(-0.35) * q.xz;
  hit = near(hit, vec4(box(q, vec3(0.55, 0.4, 0.42), 0.012), 11.0, q.xy / vec2(0.55, 0.4)));
#elif SCENE == 5
  hit = vec4(min(p.y + 1.5, p.z + 3.0), 8.0, 0, 0);
  vec3 q = tilt(p, 0.95);
  float d = max(length(q.xy) - 1.15, abs(q.z) - 0.045) - 0.012;
  d = max(d, -(length(q.xy - vec2(0.62, -0.62)) - 0.12));
  hit = near(hit, vec4(d, q.z > 0.0 ? 2.0 : 3.0, 0, 0));
  vec3 r = p; r.xy = turn(-0.785398) * r.xy;
  hit = near(hit, vec4(tube(r, 0.03, 1.9), 12.0, 0, 0));
  hit = near(hit, vec4(length(p - vec3(-1.5, -0.98, 0.7)) - 0.5, 9.0, 0, 0));
#elif SCENE == 6 || SCENE == 7
  hit = vec4(p.y, 6.0, p.xz);
  vec2 g = p.xz / 0.62; vec2 id = floor(g);
  vec2 mid = (id + 0.5) * 0.62 + (vec2(hash(id), hash(id + 7.0)) - 0.5) * 0.1;
  float tall = floor(hash(id + 3.0) * 13.0) * 0.045;
#if SCENE == 7
  if (id.y < -3.0 || (id.x > -2.0 && id.x < 1.0)) tall = 0.0;
#endif
  vec3 q = vec3(p.x - mid.x, p.y, p.z - mid.y);
  float lvl = clamp(floor(q.y / 0.045), 0.0, max(tall / 0.045 - 1.0, 0.0));
  float d = 1e3;
  // Each disc sits a little off the one under it, so the ones above and below are asked too.
  for (float i = max(lvl - 1.0, 0.0); i <= lvl + 1.0; i++) {
    if ((i + 0.5) * 0.045 > tall) break;
    vec2 off = (vec2(hash(id + i), hash(id - i)) - 0.5) * 0.02;
    d = min(d, tube(vec3(q.x + off.x, q.y - (i + 0.5) * 0.045, q.z + off.y), 0.235, 0.018));
  }
  vec2 e = 0.5 - abs(fract(g) - 0.5);
  hit = near(hit, vec4(d, 13.0, id + vec2(lvl * 0.13, 0.0)));
  if (p.y < 0.75) hit.x = min(hit.x, min(e.x, e.y) * 0.62 + 0.014);
#if SCENE == 7
  hit = near(hit, vec4(p.z + 3.0, 5.0, p.xy));
  // boards on test, hung in rows
  vec2 w = vec2(1.9, 1.35), at = vec2(p.x, p.y - 0.75), n = clamp(floor(at / w), vec2(-3, 0), vec2(2, 3));
  vec3 b = vec3(at - (n + 0.5) * w, p.z + 2.86);
  float bc = 1.6 / uCells.x;
  vec4 bd = board(b, bc, uCells, vec2(0));
  if (bd.y > 1.5) bd.y = 20.0 + mod(n.x + n.y * 2.0 + 9.0, 4.0) + (bd.y > 2.5 ? 10.0 : 0.0);
  hit = near(hit, bd);
  hit.x = min(hit.x, max(0.12, b.z - 0.2));
  hit = near(hit, vec4(tube(p - vec3(-0.5, 0.03, 0.2), 0.24, 0.03), 1.0, 0, 0));
  hit = near(hit, vec4(tube(p - vec3(-0.5, 0.75, 0.2), 0.018, 0.75), 12.0, 0, 0));
  hit = near(hit, vec4(abs(max(length(p - vec3(-0.5, 1.45, 0.35)) - 0.36, 1.45 - p.y)) - 0.01, 9.0, 0, 0));
#endif
#endif
  return hit;
}

vec3 normal(vec3 p, float e) {
  vec2 k = vec2(1, -1) * e;
  return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x);
}
vec4 march(vec3 o, vec3 d, float far) {
  float t = 0.0005; vec4 hit = vec4(0);
  for (int i = 0; i < 240; i++) {
    hit = map(o + d * t);
    if (hit.x < 0.00035 + t * 0.00012) return vec4(t, hit.yzw);
    t += hit.x * 0.86;
    if (t > far) break;
  }
  return vec4(-1.0);
}

vec3 stackHue(vec2 id) {
  float h = hash(floor(id) + 11.0);
  return h < 0.3 ? uPaint : h < 0.5 ? uAccent : h < 0.7 ? vec3(0.86, 0.83, 0.76) : h < 0.85 ? uBack : uSet;
}
// Colour in rgb, gloss in a.
vec4 surface(float m, vec2 at, vec3 p, inout vec3 n) {
  if (m >= 30.0) return vec4(0.02, 0.02, 0.022, 0.06);
  if (m >= 20.0) { float k = m - 20.0; return vec4(k < 0.5 ? uPaint : k < 1.5 ? uAccent : k < 2.5 ? vec3(0.9, 0.87, 0.8) : uSet, 0.05); }
  if (m < 1.5) return vec4(0.022, 0.022, 0.025, 0.12);
  if (m < 2.5) return vec4(uPaint, 0.05);
  if (m < 3.5) return vec4(uBack, 0.08);
  if (m < 4.5) { // boards of a wooden floor
    vec2 g = vec2(at.x / 0.22, at.y / 1.9); g.y += hash(vec2(floor(g.x), 3.0));
    float k = hash(floor(g)); float grain = 0.5 + 0.5 * sin(at.x * 160.0 + sin(at.y * 9.0 + k * 20.0) * 3.0);
    vec2 e = abs(fract(g) - 0.5); float seam = step(0.488, e.x) + step(0.4985, e.y);
    return vec4(mix(vec3(0.36, 0.2, 0.1), vec3(0.5, 0.31, 0.17), k) * (0.88 + 0.12 * grain) * (1.0 - 0.7 * min(seam, 1.0)), 0.16);
  }
  if (m < 5.5) return vec4(uSet * (0.96 + 0.04 * hash(floor(at * 90.0))), 0.0);
  if (m < 6.5) { float g = sin(at.y * 46.0 + sin(at.x * 5.0) * 2.4) * 0.5 + 0.5; return vec4(mix(vec3(0.42, 0.24, 0.12), vec3(0.56, 0.36, 0.2), g * 0.5 + 0.25), 0.08); }
  if (m < 7.5) return vec4(uAccent, 0.06);
  if (m < 8.5) return vec4(uSet, 0.03);
  if (m < 9.5) return vec4(uPaint, 0.12);
  if (m < 10.5) { vec2 g = fract(at / 0.9); float seam = step(min(g.x, g.y), 0.008); return vec4(vec3(0.3, 0.3, 0.31) * (1.0 - 0.6 * seam), 0.3); }
  if (m < 11.5) { // card, printed on its faces
    vec3 card = vec3(0.56, 0.36, 0.2) * (0.95 + 0.05 * hash(floor(p.xy * 300.0)));
    vec2 uv = at * 0.5 + 0.5; uv = (uv - 0.5) * vec2(1.18, 1.3) + 0.5;
    if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 && n.z > 0.5) {
      vec2 g = uv * uCells; float dotted = step(length(fract(g) - 0.5), 0.46);
      card = mix(card, uPaint * 0.92, dotted * step(0.5, motif(floor(g))));
    }
    return vec4(card, 0.0);
  }
  if (m < 12.5) return vec4(0.6, 0.6, 0.62, 0.5);
  return vec4(stackHue(at), 0.1);
}

vec3 around(vec3 n) { float z = rnd() * 2.0 - 1.0, a = rnd() * 6.2831853, r = sqrt(1.0 - z * z); return normalize(n + vec3(r * cos(a), r * sin(a), z) * 0.999); }

void main() {
  state = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(uFrame) * 26699u + 1u; rnd(); rnd();
  vec2 uv = (gl_FragCoord.xy + vec2(rnd(), rnd()) - 0.5 * uSize) / uSize.y;
  vec3 f = normalize(uAim - uEye), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
  vec3 d = normalize(f * uLens + r * uv.x + u * uv.y);
  vec3 o = uEye;
  float a = rnd() * 6.2831853, k = sqrt(rnd()) * uAperture;
  vec3 mark = o + d * (uFocus / dot(d, f));
  o += (r * cos(a) + u * sin(a)) * k;
  d = normalize(mark - o);
  vec3 sum = vec3(0), through = vec3(1);
  for (int bounce = 0; bounce < 4; bounce++) {
    vec4 hit = march(o, d, 40.0);
    if (hit.x < 0.0) { sum += through * uSky * (0.55 + 0.45 * d.y); break; }
    vec3 p = o + d * hit.x, n = normal(p, 0.0006 + hit.x * 0.00015);
    if (dot(n, d) > 0.0) n = -n;
    vec4 s = surface(hit.y, hit.zw, p, n);
    vec3 from = p + n * 0.0025;
    float shine = s.a + (1.0 - s.a) * pow(1.0 - max(dot(n, -d), 0.0), 5.0) * min(1.0, s.a * 4.0);
    // the lamp: a ball of light, asked directly
    vec3 lamp = uLightAt + around(vec3(0, 0, 0.0001)) * uLightSize;
    vec3 to = lamp - from; float far = length(to); to /= far;
    float facing = max(dot(n, to), 0.0);
    if (facing > 0.0 && march(from, to, far).x < 0.0) {
      sum += through * s.rgb * (1.0 - shine) * uLightHue * facing / (1.0 + far * far * 0.12);
      vec3 h = normalize(to - d); sum += through * uLightHue * pow(max(dot(n, h), 0.0), 90.0) * s.a * 3.0 / (1.0 + far * far * 0.12);
    }
    if (rnd() < shine) { d = normalize(reflect(d, n) + around(n) * (hit.y == 12.0 ? 0.05 : 0.09)); }
    else { through *= s.rgb; d = around(n); }
    o = from;
    if (max(through.r, max(through.g, through.b)) < 0.02) break;
  }
  outColor = vec4(min(sum, vec3(12.0)), 1.0);
}`;

export const develop = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSum; uniform float uCount, uGain; uniform vec2 uSize; out vec4 outColor;
void main() {
  vec3 c = texelFetch(uSum, ivec2(gl_FragCoord.xy), 0).rgb / uCount * uGain;
  vec2 q = gl_FragCoord.xy / uSize - 0.5; c *= 1.0 - dot(q, q) * 0.45;
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(c, 1.0);
}`;
