// Every place on the beach is given in CSS pixels, x from the left, y down from the top of the beach.

/** The waves, shared by what remembers them (wet film, foam) and what draws them. */
export const WAVES = `
uniform float uTime, uLine, uReach;
uniform sampler2D uNoise;
float wave1(float n) { return fract(sin(n * 91.17) * 43758.5); }
// One train of waves: how far it has run up the sand (x) and how far out the next crest still is (y), as shares of the reach.
vec2 train(float x, float t, float seed) {
  float at = t + 0.34 * textureLod(uNoise, vec2(x / 5200.0, seed), 0.0).g;
  float k = floor(at), f = at - k;
  float along = textureLod(uNoise, vec2(x / 2100.0 + k * 0.137, seed + k * 0.31), 0.0).g;
  float amp = (0.5 + 0.6 * wave1(k + seed * 7.0)) * (1.0 + 0.9 * along);
  float up = f < 0.3 ? sin(f / 0.3 * 1.5708) : pow(max(0.0, 0.5 + 0.5 * cos((f - 0.3) / 0.7 * 3.14159)), 1.35);
  float next = f < 0.3 ? 1.0 : 1.0 - pow((f - 0.3) / 0.7, 1.3);
  return vec2(amp * up, next);
}
// x: the edge of the water here and now. y, z: distance below still water of the two crests on their way in.
vec4 waves(float x) {
  vec2 a = train(x, uTime / 7.3, 0.13), b = train(x, uTime / 10.7 + 0.4, 0.71);
  float run = uReach * (0.72 * a.x + 0.55 * b.x);
  return vec4(uLine - run, a.y, b.y, run);
}
`;

/** Height of the sand over the even slope of the beach. Needs uFeatures (window) and uMemory (beach). */
export const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uSize;   // the window
uniform float uCam, uBeach, uSlope;
`;

export const NOISE = `#version 300 es
precision highp float;
out vec4 o;
// r: many octaves, g: one octave, b: distance to the middle of the nearest bubble, a: grain. All of it repeats.
vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
vec2 dir(vec2 p, float n) { float a = hash2(mod(p, n)).x * 6.28318; return vec2(cos(a), sin(a)); }
float grad(vec2 p, float n) {
  vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(dir(i, n), f), b = dot(dir(i + vec2(1, 0), n), f - vec2(1, 0));
  float c = dot(dir(i + vec2(0, 1), n), f - vec2(0, 1)), d = dot(dir(i + 1.0, n), f - 1.0);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.5;
}
float bubble(vec2 p, float n) {
  vec2 i = floor(p), f = p - i;
  float best = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + 0.15 + 0.7 * hash2(mod(i + g, n)) - f;
    best = min(best, length(r) * (0.8 + 0.5 * hash2(mod(i + g, n) + 71.0).x));
  }
  return best;
}
void main() {
  vec2 uv = gl_FragCoord.xy / 512.0;
  float sum = 0.0, amp = 0.5, n = 4.0;
  for (int k = 0; k < 6; k++) { sum += amp * grad(uv * n, n); amp *= 0.5; n *= 2.0; }
  o = vec4(sum * 1.6, grad(uv * 8.0, 8.0), bubble(uv * 16.0, 16.0), hash2(gl_FragCoord.xy).y);
}`;

/** What the sand remembers, on a coarse map of the whole beach: r wet film, g foam, b the reader's marks. */
export const MEMORY = `${HEAD}${WAVES}
uniform sampler2D uBefore;
uniform float uTexel, uDt;
uniform vec4 uStroke[12];
uniform float uPress[12];
uniform int uStrokes;
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy * uTexel;
  vec4 was = texelFetch(uBefore, ivec2(gl_FragCoord.xy), 0);
  vec4 w = waves(p.x);
  float d = p.y - w.x;
  float under = smoothstep(-3.0, 3.0, d);
  float film = max(was.r - uDt / 6.5, under);
  float foam = was.g * exp(-uDt / mix(1.7, 3.4, under));
  // The edge while it runs up, and the crests on their way in.
  float still = p.y - uLine;
  float rushing = smoothstep(0.15, 0.6, w.w / uReach);
  foam = max(foam, smoothstep(16.0, 2.0, abs(d - 6.0)) * mix(0.35, 0.95, rushing));
  float ragged = 34.0 * texture(uNoise, p / vec2(1700.0, 900.0)).g + 9.0 * texture(uNoise, p / vec2(420.0, 300.0)).g;
  for (int k = 0; k < 2; k++) {
    float out_ = k == 0 ? w.y : w.z;
    float crest = out_ * uReach * 4.2 - 0.25 * uReach + ragged;
    float wide = mix(30.0, 9.0, out_);
    foam = max(foam, smoothstep(wide, 0.0, abs(still - crest)) * smoothstep(0.92, 0.35, out_) * 0.9);
  }
  float mark = was.b;
  mark -= uDt * 0.9 * smoothstep(4.0, 30.0, d);
  for (int k = 0; k < uStrokes; k++) {
    vec2 a = uStroke[k].xy, b = uStroke[k].zw, ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-3), 0.0, 1.0);
    float r = 18.0;
    mark = max(mark, uPress[k] * (1.0 - length(p - a - ab * t) / r));
  }
  o = vec4(film, foam, max(mark, 0.0), 1.0);
}`;

/** Quads on the beach: letters, things, and the calm places under text. */
export const QUAD_VERTEX = `${HEAD}
layout(location = 0) in vec2 aCorner;
uniform vec4 uBox;   // middle, half size
uniform float uTurn;
uniform vec4 uCut;   // in the texture
out vec2 vUv;
out vec2 vIn;
out vec2 vPlace;
void main() {
  vec2 q = aCorner * uBox.zw;
  float c = cos(uTurn), s = sin(uTurn);
  vec2 p = uBox.xy + vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  vIn = aCorner * uBox.zw;
  vPlace = uBox.xy + q;
  vUv = mix(uCut.xy, uCut.zw, aCorner * 0.5 + 0.5);
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - (p.y - uCam) / uSize.y * 2.0, 0.0, 1.0);
}`;

/** r: how far a thing stands out, g: how deep a letter is cut, b: calm to 1 and the lip of a letter over it, a: shadow thrown. */
export const FEATURE = `#version 300 es
precision highp float;
uniform int uKind;
uniform sampler2D uMap, uNoise;
uniform float uScale, uDepth, uRise;
uniform vec4 uBox;
in vec2 vUv;
in vec2 vIn;
in vec2 vPlace;
out vec4 o;
void main() {
  o = vec4(0.0);
  if (uKind == 0) {
    // Px inside the letter. The map has 255 steps; without the average they show as teeth on every slope.
    vec2 e = 2.2 / vec2(textureSize(uMap, 0));
    float d = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) d += texture(uMap, vUv + e * vec2(x, y)).r / 9.0;
    d = (d - 0.4) * uScale;
    vec2 at = vPlace;
    d += min(1.0, uScale / 40.0) * (3.0 * texture(uNoise, at / 700.0).r + 1.5 * texture(uNoise, at / 210.0).r);   // sand does not cut clean
    float wall = uDepth * 1.25;
    float t = clamp(d / wall, 0.0, 1.0);
    o.g = uDepth * (1.0 - (1.0 - t) * (1.0 - t));
    float lip = 0.075 * uDepth * smoothstep(-0.32 * wall, -0.04 * wall, d) * smoothstep(0.2 * wall, -0.04 * wall, d);
    o.b = smoothstep(-0.56 * wall, -0.3 * wall, d) + lip;
  } else if (uKind == 1) {
    vec4 t = texture(uMap, vUv);
    o.r = uRise * t.r;
    vec2 rim = min(vUv, 1.0 - vUv);
    o.a = max(0.0, t.g - 0.02) * smoothstep(0.0, 0.03, min(rim.x, rim.y));
    o.b = smoothstep(0.0, 0.1, t.r);
  } else {
    vec2 q = abs(vIn) - uBox.zw + 34.0;
    o.b = 0.85 * smoothstep(34.0, 0.0, length(max(q, 0.0)));
  }
}`;

/** The shape of the sand in the window: r height, gb its slope, a how much sun gets there. */
export const RELIEF = `${HEAD}
uniform sampler2D uNoise, uFeatures, uMemory;
uniform float uRatio;
out vec4 o;
// Things stand out of the water, but their light and shadow are in their pictures already.
float height(vec2 p, bool ripples, bool things) {
  vec2 s = vec2(p.x, p.y - uCam) / uSize;
  vec4 f = texture(uFeatures, vec2(s.x, 1.0 - s.y));
  float m = texture(uMemory, p / vec2(uSize.x, uBeach)).b;
  float h = max(f.b - 1.0, 0.0) - f.g;
  if (things) h += f.r;
  f.b = min(f.b, 1.0);
  h += -13.0 * smoothstep(0.3, 1.0, m) + 3.2 * smoothstep(0.02, 0.22, m) * smoothstep(0.48, 0.24, m);
  if (ripples) {
    // Ripples lie along the water, fork, and run out.
    float bend = texture(uNoise, p / vec2(2600.0, 1500.0)).g, wide = texture(uNoise, p / vec2(1500.0, 900.0) + 0.3).r;
    float nib = texture(uNoise, p / vec2(900.0, 460.0) + 0.7).g;
    float phase = p.y / 21.0 + p.x / 460.0 + 1.9 * bend + 1.1 * wide + 0.55 * nib;
    float saw = fract(phase);
    float ridge = 0.5 - 0.5 * cos(6.28318 * pow(saw, 0.72));
    float here = smoothstep(-0.25, 0.5, texture(uNoise, p / vec2(3100.0, 1700.0) + 0.6).g + 0.8 * wide);
    h += (2.1 * (ridge - 0.5) * here) * (1.0 - f.b) + 0.5 * nib;
    h += 6.0 * wide * (1.0 - 0.7 * f.b);
  }
  return h;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio + vec2(0.0, uCam);
  float h = height(p, true, true), sand = height(p, true, false);
  vec2 slope = vec2(height(p + vec2(1.2, 0.0), true, false), height(p + vec2(0.0, 1.2), true, false)) - sand;
  // Walk towards the sun and see whether anything stands in its way.
  float lit = 1.0;
  float base = height(p, false, false);
  float j = 0.5 + 0.5 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  for (int k = 0; k < 9; k++) {
    float far = (float(k) + j) * 4.2;
    float over = height(p - vec2(0.76, 0.65) * far, false, false) - base - far * 0.46;
    lit = min(lit, 1.0 - smoothstep(0.0, 2.6, over));
  }
  o = vec4(h, slope / 1.2, lit);
}`;

/** The picture. */
export const PICTURE = `${HEAD}${WAVES}
uniform sampler2D uRelief, uFeatures, uMemory, uInkA, uInkB, uStaff, uThingA, uThingB;
uniform float uRatio, uSilt;
uniform vec4 uInkBox;           // top of A, top of B, strength of A, of B
uniform vec4 uBoxA, uBoxB;      // middle, half size of the two things in view
uniform vec2 uTurns;
uniform vec4 uStaffBox;         // left, width, top, height
uniform vec4 uRing[4];          // x, y, age, strength
uniform vec3 uDry, uWet, uDeep, uShallow, uFoam, uInk, uSky;
out vec4 o;

vec2 swell(vec2 p) {
  float t = uTime;
  vec2 e = vec2(3.0, 0.0);
  vec2 g = vec2(0.0);
  vec2 a = vec2(t * 0.007, -t * 0.016), b = vec2(-t * 0.011, -t * 0.012), c = vec2(t * 0.02, -t * 0.028);
  #define F(q) (1.7 * texture(uNoise, (q) / vec2(2500.0, 1250.0) + a).g + 0.5 * texture(uNoise, (q) / vec2(1300.0, 800.0) + b).g + 0.055 * texture(uNoise, (q) / vec2(420.0, 330.0) + c).g)
  float h = F(p);
  g = vec2(F(p + e.xy), F(p + e.yx)) - h;
  for (int k = 0; k < 4; k++) {
    vec4 r = uRing[k];
    if (r.w <= 0.0) continue;
    vec2 away = p - r.xy;
    float l = length(away), front = l - r.z * 150.0;
    g += away / max(l, 1.0) * sin(front * 0.16) * exp(-front * front / 900.0) * exp(-r.z * 2.4) * 0.05 * r.w;
  }
  return g * 24.0;
}

vec4 thing(sampler2D map, vec4 box, float turn, vec2 p) {
  if (box.z <= 0.0) return vec4(0.0);
  vec2 q = p - box.xy;
  float c = cos(-turn), s = sin(-turn);
  q = vec2(c * q.x - s * q.y, s * q.x + c * q.y) / box.zw;
  // Sampled before the test: a sample behind a branch has no slope at the border, and draws it as a line.
  vec4 t = texture(map, q * 0.5 + 0.5);
  return t * step(max(abs(q.x), abs(q.y)), 0.995);
}

// How near the next word is: 1 on it, 0 some 60 px away. Two rings of the ink itself, read from small mips, so that it
// follows the words and not their box. The stray moves the outer one about, so that the foam ends in tongues.
float words(sampler2D ink, vec2 uv, float strength, vec2 stray) {
  vec2 px = vec2(1.0 / uSize.x, 1.0 / (uInkBox.y - uInkBox.x));
  if (strength <= 0.0 || abs(uv.y - 0.5) > 0.5 + 60.0 * px.y) return 0.0;
  float size = log2(float(textureSize(ink, 0).x) * px.x);
  float on = textureLod(ink, uv, size + 3.3).r, by = 0.0;
  for (int k = 0; k < 6; k++) {
    float a = float(k) * 1.0472;
    vec2 way = px * vec2(cos(a), sin(a));
    on = max(on, textureLod(ink, uv + 9.0 * way, size + 3.3).r);
    by += textureLod(ink, uv + 32.0 * way.yx + stray * px, size + 5.0).r / 6.0;
  }
  return strength * max(smoothstep(0.01, 0.05, on), 0.9 * smoothstep(0.0, 0.07, by));
}

void main() {
  vec2 sp = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;
  vec2 p = sp + vec2(0.0, uCam);
  #define WIN(q) vec2((q).x / uSize.x, 1.0 - ((q).y - uCam) / uSize.y)

  vec4 w = waves(p.x);
  float d = p.y - w.x;
  float high = texture(uRelief, WIN(p)).r;
  // The water table under the beach sinks slower than the sea, so what is cut into the sand drains last.
  float drain = 21.0 * smoothstep(0.0, 0.62 * uSize.y, -(p.y - uLine)) + 0.6;
  float depth = d > 0.0 ? d * uSlope - high : -high - drain * smoothstep(0.0, 30.0, -d);
  float sea = smoothstep(-6.0, 10.0, d);                // open water, against what is left standing in the letters
  float under = smoothstep(-0.35, 0.35, depth);

  // What lies there, seen through the water.
  vec2 wind = swell(p);
  float bend = max(depth, 0.0);
  vec2 q = p + wind * 17.0 * (1.0 - exp(-bend / 62.0)) * mix(0.1, 1.0, sea);
  vec4 r = texture(uRelief, WIN(q));
  vec4 f = texture(uFeatures, WIN(q));
  vec4 mem = texture(uMemory, p / vec2(uSize.x, uBeach));

  // Sand.
  float up = uLine - p.y;
  float wet = clamp(1.0 - smoothstep(0.03 * uSize.y, 0.66 * uSize.y, up), 0.0, 1.0);
  wet = max(wet, max(under, 0.75 * mem.r));
  wet = max(wet, smoothstep(0.0, 9.0, -r.r) * (1.0 - smoothstep(0.5 * uSize.y, 1.5 * uSize.y, up)));
  vec4 fine = texture(uNoise, q / 173.0), coarse = texture(uNoise, q / 640.0);
  float grain = texture(uNoise, q / 256.0 * 0.97).a - 0.5;
  vec3 sand = mix(uDry, uWet, wet * 0.94);
  sand *= 1.0 + 0.16 * coarse.r + 0.1 * fine.r + grain * mix(0.2, 0.13, wet);
  float shell = step(0.9986, texture(uNoise, floor(q / 1.6) / 512.0 + 0.31).a) * (1.0 - smoothstep(0.0, 12.0, depth));
  sand = mix(sand, uFoam * 0.94, shell * 0.6);

  // One low sun, upper left.
  float face = dot(r.gb, vec2(0.76, 0.65));
  float light = clamp(1.0 + face * 0.72, 0.5, 1.32);
  float sun = min(r.a, 1.0 - f.a * 0.92);
  vec3 lamp = mix(vec3(0.6, 0.52, 0.6), vec3(1.07, 1.04, 1.0), sun);
  sand *= light * lamp;

  // Text, in black mineral sand.
  float ya = q.y - uInkBox.x, yb = q.y - uInkBox.y;
  float inked = 0.0;
  if (ya >= 0.0 && ya < uInkBox.y - uInkBox.x) inked = texture(uInkA, vec2(q.x / uSize.x, ya / (uInkBox.y - uInkBox.x))).r * uInkBox.z;
  else if (yb >= 0.0) inked = texture(uInkB, vec2(q.x / uSize.x, yb / (uInkBox.y - uInkBox.x))).r * uInkBox.w;
  sand = mix(sand, uInk * (1.0 + 0.7 * grain), inked * (0.95 + 0.1 * grain));

  // The staff.
  vec2 st = (q - uStaffBox.xz) / uStaffBox.yw;
  float board = step(0.0, st.x) * step(st.x, 1.0);
  float thrown = smoothstep(uStaffBox.x + uStaffBox.y + 9.0, uStaffBox.x + uStaffBox.y, q.x) * step(1.0, st.x);
  sand *= 1.0 - 0.42 * thrown;
  if (board > 0.0) sand = texture(uStaff, st).rgb * (1.0 + 0.12 * coarse.r + 0.06 * grain) * mix(1.0, 0.72, 0.6 * wet);

  // Things.
  vec4 a = thing(uThingA, uBoxA, uTurns.x, q), b = thing(uThingB, uBoxB, uTurns.y, q);
  float damp = mix(1.0, 0.72, wet);
  sand = sand * (1.0 - a.a) + a.rgb * damp;
  sand = sand * (1.0 - b.a) + b.rgb * damp;
  float solid = max(a.a, b.a);

  // Light through the surface gathers into lines on the bottom.
  float reach = smoothstep(2.0, 30.0, depth) * exp(-max(depth, 0.0) * 0.008);
  vec2 cq = q + wind * 14.0;
  float n1 = texture(uNoise, cq / 1700.0 + vec2(uTime * 0.008, 0.0)).g - texture(uNoise, cq / 1900.0 + vec2(0.37, -uTime * 0.007)).g;
  float n2 = texture(uNoise, cq / 980.0 + vec2(-uTime * 0.009, 0.21)).g - texture(uNoise, cq / 1100.0 + vec2(0.11, uTime * 0.01)).g;
  float net = exp(-abs(n1) * 11.0) + 0.6 * exp(-abs(n2) * 10.0);
  sand *= 1.0 + reach * (net * 0.8 - 0.3) * sea;

  // Water takes the red first, then the rest.
  float deep = max(depth, 0.0) * mix(0.5, 1.0, sea);
  vec3 through = exp(-deep * vec3(0.024, 0.0105, 0.0125));
  vec3 body = mix(uShallow, uDeep, 1.0 - exp(-deep * 0.013));
  vec3 col = mix(sand, sand * through + body * (1.0 - through), under);
  float cloud = uSilt * smoothstep(3.0, 30.0, depth) * (0.62 + 0.55 * texture(uNoise, (p + wind * 60.0) / 1100.0 + vec2(uTime * 0.01, 0.0)).r);
  col = mix(col, mix(uShallow, uDry, 0.42) * 0.82, clamp(cloud * 0.8, 0.0, 0.6));
  col *= 1.0 + sea * under * clamp(0.45 * dot(wind, vec2(-0.76, -0.65)), -1.0, 1.0) * 0.2 * smoothstep(0.0, 40.0, depth);

  // The sky, which is never seen, in everything that shines.
  float glint = smoothstep(0.55, 1.5, dot(wind, vec2(0.6, 0.8)));
  col += uSky * glint * 0.1 * sea * smoothstep(8.0, 60.0, depth);
  float mirror = smoothstep(0.0, 2.2, depth) * (1.0 - sea);
  // Still water in a letter: the bright end of the sky at its foot, the dark end at its head, and a tremble.
  float tilt = 0.5 + 0.35 * sin(p.y / 170.0 + 0.6 * coarse.g) + 0.22 * wind.y + 0.16 * wind.x;
  vec3 sky = mix(uSky * vec3(0.66, 0.68, 0.78), uSky * 1.08, clamp(tilt, 0.0, 1.0));
  float steep = smoothstep(0.25, 1.0, length(r.gb));
  col = mix(col, sky, mirror * 0.9 * (1.0 - 0.8 * inked) * (1.0 - 0.5 * steep) * mix(0.62, 1.0, sun));
  float film = mem.r * mem.r * (1.0 - under) * (1.0 - solid);
  float flat_ = 1.0 / (1.0 + 26.0 * dot(r.gb, r.gb));
  col = mix(col, uSky * 0.96, film * flat_ * 0.4 * (1.0 - 0.8 * inked) * mix(0.5, 1.0, sun));

  // Foam: lace that thins into its own threads.
  vec2 fp = p + wind * 6.0 + 16.0 * vec2(coarse.r, coarse.g) + 5.0 * vec2(fine.r, fine.g);
  float lace = clamp(mem.g * (1.0 + 0.8 * coarse.r) - 0.03, 0.0, 1.0);
  // Black sand lies loose and drinks the foam: above still water it thins towards the words and none stays on them,
  // however often a wave comes back.
  if (up > -12.0 && lace > 0.0) {
    vec2 stray = 34.0 * vec2(textureLod(uNoise, q / 700.0 + 0.2, 0.0).g, textureLod(uNoise, q / 700.0 + 0.7, 0.0).g);
    float dry = max(words(uInkA, vec2(q.x / uSize.x, ya / (uInkBox.y - uInkBox.x)), uInkBox.z, stray),
                    words(uInkB, vec2(q.x / uSize.x, yb / (uInkBox.y - uInkBox.x)), uInkBox.w, stray));
    dry = max(smoothstep(0.92, 1.0, dry), dry * clamp(0.8 + 0.9 * coarse.r + 0.5 * fine.g, 0.0, 1.0));
    lace *= 1.0 - dry * smoothstep(-12.0, 2.0, up);
  }
  #define HOLES(size, off) texture(uNoise, fp / (size) + (off)).b
  float big = smoothstep(-0.07, 0.07, HOLES(900.0, 0.0) - mix(0.84, 0.36, lace));
  float mid = smoothstep(-0.09, 0.09, HOLES(370.0, 0.4) - mix(0.88, 0.26, lace));
  float fizz = smoothstep(-0.14, 0.14, HOLES(150.0, 0.2) - mix(0.98, 0.12, lace));
  float foam = max(max(big, mid * 0.92), fizz * 0.85);
  foam = max(foam, 0.95 * smoothstep(0.7, 0.98, lace)) * smoothstep(0.0, 0.1, lace);
  foam = max(foam, 0.34 * smoothstep(0.1, 0.8, lace) * sea);   // air in the water under it
  foam *= 1.0 - 0.6 * solid * (1.0 - under);
  col = mix(col, uFoam * (0.95 + 0.1 * grain), clamp(foam, 0.0, 1.0) * 0.94);

  o = vec4(col, 1.0);
}`;
