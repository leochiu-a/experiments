import { NOISE_GLSL } from "./glsl-lib.js";

export const FULLSCREEN_VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const AURA_GLSL = `
uniform vec3 uEgg;
uniform vec4 uWaveR, uWaveA;
uniform float uAura;
// nebula round a hoop: violet into magenta, cyan where two slow bands cross (linear RGB)
vec3 nebula(float ang){
  float h = 0.5 + 0.5 * sin(ang * 2.0 + uTime * 0.5);
  vec3 c = mix(vec3(0.254, 0.107, 1.0), vec3(1.0, 0.078, 0.686), smoothstep(0.15, 0.85, h));
  float h2 = 0.5 + 0.5 * sin(ang * 3.0 - uTime * 0.37 + 1.3);
  return mix(c, vec3(0.078, 0.686, 1.0), smoothstep(0.6, 0.95, h2) * 0.85);
}
// The hoops: flat rings of light in the egg's horizontal plane, spreading outward. Across
// a hoop the light is a soft gaussian that widens as it grows, and it fades above and
// below the plane. d: distance from the egg's vertical axis; y: height above its middle.
float hoops(float d, float y, float hBase){
  vec4 x = (vec4(d) - uWaveR) / (0.24 + uWaveR * 0.035);
  vec4 v = vec4(y) / (hBase + uWaveR * 0.03);
  return dot(exp(-x * x - v * v), uWaveA);
}
// The hoops in the air, each a soft glowing ring: found where the ray crosses the
// cylinder of its radius round the egg's axis (near side and far side), lit by how close
// to the egg's plane it is there, and brighter toward the hoop's sides, where you look
// along it. A hoop fades as it reaches the lens, so one passing the camera doesn't fill
// the frame.
vec3 hoopsAir(vec3 ro, vec3 rd, float tS){
  vec2 o2 = ro.xz - uEgg.xz, d2 = rd.xz;
  float dd2 = dot(d2, d2);
  if (dd2 < 1e-4) return vec3(0.0);
  float il = inversesqrt(dd2);
  float ts = -dot(o2, d2) / dd2; // where the ray passes closest to the axis
  float dmin = length(o2 + d2 * ts);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float R = uWaveR[i], A = uWaveA[i];
    if (A <= 0.0) continue;
    float w = 0.28 + R * 0.04, h = 0.14 + R * 0.014;
    float side = sqrt(w / R);
    float k = R * R - dmin * dmin;
    if (k > 0.0) {
      float sq = sqrt(k);
      float bright = 1.0 / max(sq / R, side);
      for (int j = 0; j < 2; j++) {
        float t = ts + (j == 0 ? -sq : sq) * il;
        if (t <= 0.0 || t >= tS) continue;
        vec3 q = ro + rd * t;
        float v = (q.y - uEgg.y) / h;
        // a bright core and a soft glow round it, above and below
        float vv = exp(-v * v) + 0.3 * exp(-v * v * 0.0625);
        acc += nebula(atan(q.z - uEgg.z, q.x - uEgg.x)) * (A * vv * bright * smoothstep(0.8, 4.0, t));
      }
    } else if (ts > 0.0 && ts < tS) {
      // skimming past the outside of the hoop: just its soft edge (the two sides meet here)
      vec3 q = ro + rd * ts;
      float v = (q.y - uEgg.y) / h, x = (dmin - R) / w;
      float vv = exp(-v * v) + 0.3 * exp(-v * v * 0.0625);
      acc += nebula(atan(q.z - uEgg.z, q.x - uEgg.x)) * (A * vv * exp(-x * x) * 2.0 / side * smoothstep(0.8, 4.0, ts));
    }
  }
  return acc;
}
`;
const DEPTH_UNPROJECT_GLSL = `
uniform mat4 uInvProj, uCamWorld;
uniform vec3 uCamPos;
vec3 worldAt(vec2 uv, float z){
  vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
  return (uCamWorld * vec4(v.xyz / v.w, 1.0)).xyz;
}
`;
export const VAPOUR_FRAG = `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform float uTime, uAmt, uScale, uRange;
uniform vec3 uAmb;
uniform vec3 uLPos[7];
uniform vec4 uLCol[7]; // rgb: colour × intensity (pre-scaled), a: 1 / range²
${NOISE_GLSL}
${DEPTH_UNPROJECT_GLSL}
${AURA_GLSL}
float mist(vec3 p){
  vec3 q = p * uScale + vec3(uTime * 0.045, uTime * 0.011, -uTime * 0.027);
  float n = vnoise(q) * 0.66 + vnoise(q * 2.4 + vec3(7.1, 3.3, 1.7)) * 0.34;
  return smoothstep(0.48, 0.84, n);
}
void main(){
  vec3 wp = worldAt(vUv, texture2D(tDepth, vUv).r);
  vec3 rd = wp - uCamPos;
  float tEnd = min(length(rd), uRange);
  rd = normalize(rd);
  float dt = tEnd / float(STEPS);
  // (interleaved-gradient dither: even, so the blur after this hides it)
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float T = 1.0;
  vec3 L = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + j) * dt;
    vec3 p = uCamPos + rd * t;
    // thin right at the lens (no blobs filling the frame), gone by the far end of its range
    float d = mist(p) * smoothstep(0.5, 3.5, t) * smoothstep(uRange, uRange * 0.55, t);
    if (d < 0.002) continue;
    vec3 Li = uAmb;
    for (int k = 0; k < 7; k++) {
      vec3 v = uLPos[k] - p;
      float d2 = dot(v, v);
      float w = clamp(1.0 - d2 * uLCol[k].a, 0.0, 1.0);
      Li += uLCol[k].rgb * (w * w / (d2 + 1.0));
    }
    if (uAura > 0.0) {
      vec2 e2 = p.xz - uEgg.xz;
      Li += nebula(atan(e2.y, e2.x)) * hoops(length(e2), p.y - uEgg.y, 0.5) * uAura * 1.6;
    }
    float a = 1.0 - exp(-d * uAmt * 0.06 * dt);
    L += T * a * Li;
    T *= 1.0 - a;
  }
  gl_FragColor = vec4(L, T);
}
`;
export const BOX_BLUR_FRAG = `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uStep;
void main(){
  vec2 o = uTexel * uStep;
  gl_FragColor = 0.25 * (texture2D(tSrc, vUv + vec2(-o.x, -o.y)) + texture2D(tSrc, vUv + vec2(o.x, -o.y))
                       + texture2D(tSrc, vUv + vec2(-o.x, o.y)) + texture2D(tSrc, vUv + vec2(o.x, o.y)));
}
`;
export const LIQUID_FRAG = `
varying vec2 vUv;
uniform sampler2D tPrev;
uniform vec2 uTexel;
uniform vec2 uA, uB;
uniform float uSplat, uRadius, uAspect, uDamp, uVisc;
void main(){
  vec4 c = texture2D(tPrev, vUv);
  float n = texture2D(tPrev, vUv + vec2(uTexel.x, 0.0)).r + texture2D(tPrev, vUv - vec2(uTexel.x, 0.0)).r
          + texture2D(tPrev, vUv + vec2(0.0, uTexel.y)).r + texture2D(tPrev, vUv - vec2(0.0, uTexel.y)).r;
  float h = (n * 0.5 - c.g) * uDamp;
  // viscosity: thick enough that the wake holds together as a tail behind the pointer
  // and relaxes slowly, instead of scattering into thin rings
  h = mix(h, n * 0.25, uVisc);
  if (uSplat > 0.0) {
    vec2 asp = vec2(uAspect, 1.0);
    vec2 pa = (vUv - uA) * asp, ba = (uB - uA) * asp;
    float k = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
    vec2 q = pa - ba * k;
    h += uSplat * exp(-dot(q, q) / (uRadius * uRadius));
  }
  gl_FragColor = vec4(h, c.r, 0.0, 1.0);
}
`;
export const AO_FRAG = `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform mat4 uInvProj;
uniform vec2 uTexel, uPixel;
uniform float uRadius, uProjScale, uIntensity;
vec3 vpos(vec2 uv){
  float z = texture2D(tDepth, uv).r;
  vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
  return v.xyz / v.w;
}
void main(){
  if (texture2D(tDepth, vUv).r >= 0.99999) { gl_FragColor = vec4(1.0, 1e4, 0.0, 1.0); return; }
  vec3 P = vpos(vUv);
  // the surface's normal, from whichever neighbours are on the same surface (no halo
  // round silhouettes)
  vec3 pr = vpos(vUv + vec2(uTexel.x, 0.0)), pl = vpos(vUv - vec2(uTexel.x, 0.0));
  vec3 pu = vpos(vUv + vec2(0.0, uTexel.y)), pd = vpos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(pr.z - P.z) < abs(P.z - pl.z) ? pr - P : P - pl;
  vec3 dy = abs(pu.z - P.z) < abs(P.z - pd.z) ? pu - P : P - pd;
  vec3 N = normalize(cross(dx, dy));
  // the radius on screen, in pixels; far away it shrinks to nothing and the effect with it
  float ssR = min(uRadius * uProjScale / max(-P.z, 0.01), 90.0);
  if (ssR < 2.0) { gl_FragColor = vec4(1.0, -P.z, 0.0, 1.0); return; }
  float ang = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float r2 = uRadius * uRadius;
  // (bias and the softening term keep small bumps — a scan's creases, a rock's grain —
  // from reading as hollows; the depth also gets coarser further off)
  float bias = 0.03 + 0.002 * -P.z;
  float eps = 0.04 * r2;
  float sum = 0.0;
  for (int i = 0; i < AO_N; i++) {
    float a = (float(i) + 0.5) / float(AO_N);
    float th = ang + a * 7.0 * 6.2831853; // seven turns of the spiral
    vec2 off = vec2(cos(th), sin(th)) * (2.0 + a * ssR) * uPixel;
    vec3 v = vpos(vUv + off) - P;
    float vv = dot(v, v), vn = dot(v, N);
    float f = max(r2 - vv, 0.0);
    sum += f * f * f * max((vn - bias) / (eps + vv), 0.0);
  }
  float ao = max(0.32, 1.0 - sum * uIntensity * 5.0 / (r2 * r2 * r2 * float(AO_N)));
  // (fade out with distance, where the depth gets coarse, and right at the lens, where it
  // would read a shirt's creases as grime)
  ao = mix(ao, 1.0, smoothstep(40.0, 70.0, -P.z) + smoothstep(6.0, 3.0, -P.z));
  gl_FragColor = vec4(ao, -P.z, 0.0, 1.0);
}
`;
export const AO_BLUR_FRAG = `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uDir;
void main(){
  vec2 c = texture2D(tSrc, vUv).rg;
  float sum = c.r, w = 1.0;
  for (int i = -5; i <= 5; i++) {
    if (i == 0) continue;
    vec2 q = texture2D(tSrc, vUv + uDir * float(i) * 1.5).rg;
    float g = exp(-float(i * i) / 14.0) * max(0.0, 1.0 - abs(q.g - c.g) / (0.04 * c.g + 0.03));
    sum += q.r * g; w += g;
  }
  gl_FragColor = vec4(sum / w, c.g, 0.0, 1.0);
}
`;
const OCCLUDE_GLSL = `
uniform sampler2D tAO;
uniform float uAO;
vec3 occlude(vec3 c, vec2 uv){
  if (uAO <= 0.0) return c;
  if (uAO > 1.5) return vec3(texture2D(tAO, uv).r * 0.45); // (debug: the occlusion itself)
  float ao = mix(1.0, texture2D(tAO, uv).r, uAO);
  return c * mix(ao, 1.0, smoothstep(0.9, 3.5, max(c.r, max(c.g, c.b))));
}
`;
export const COC_FRAG = `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform float uNear, uFar, uFocus, uAperture, uFarMax, uNearMax;
${OCCLUDE_GLSL}
float linZ(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
void main(){
  vec3 c = occlude(texture2D(tColor, vUv).rgb, vUv);
  float d0 = texture2D(tDepth, vUv + uTexel * vec2(-0.5, -0.5)).r;
  float d1 = texture2D(tDepth, vUv + uTexel * vec2( 0.5, -0.5)).r;
  float d2 = texture2D(tDepth, vUv + uTexel * vec2(-0.5,  0.5)).r;
  float d3 = texture2D(tDepth, vUv + uTexel * vec2( 0.5,  0.5)).r;
  float z = linZ(min(min(d0, d1), min(d2, d3)));
  float coc = clamp(uAperture * (1.0 - uFocus / max(z, 0.001)), -uNearMax, uFarMax);
  if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0);
  gl_FragColor = vec4(min(c, vec3(80.0)), coc);
}
`;
export const BOKEH_FRAG = `
varying vec2 vUv;
uniform sampler2D tCoc;
uniform vec2 uTexel;
uniform float uMaxR;
void main(){
  vec4 c0 = texture2D(tCoc, vUv);
  float cs = abs(c0.a);
  vec3 acc = c0.rgb;
  float tot = 1.0;
  float radius = 1.0;
  float ang = 0.0;
  float nearCover = 0.0;
  for (int i = 0; i < 72; i++) {
    if (radius >= uMaxR) break;
    vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTexel * radius;
    vec4 s = texture2D(tCoc, tc);
    float ss = abs(s.a);
    if (s.a > c0.a) ss = min(ss, cs * 2.0);
    float m = smoothstep(radius - 0.5, radius + 0.5, ss);
    acc += mix(acc / tot, s.rgb, m);
    tot += 1.0;
    if (s.a < -0.6) nearCover = max(nearCover, m);
    ang += 2.39996323;
    radius += 1.0 / radius;
  }
  float blend = max(smoothstep(0.25, 1.4, cs), nearCover);
  gl_FragColor = vec4(acc / tot, blend);
}
`;
export const BLOOM_DOWN_FRAG = `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uThreshold, uKnee, uPrefilter;
vec3 pf(vec3 c){
  if (uPrefilter < 0.5) return c;
  float br = max(c.r, max(c.g, c.b));
  float rq = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  rq = rq * rq / (4.0 * uKnee + 1e-4);
  return c * max(rq, br - uThreshold) / max(br, 1e-4);
}
vec3 S(vec2 o){ return pf(texture2D(tSrc, vUv + o * uTexel).rgb); }
void main(){
  vec3 a = S(vec2(-2.0, 2.0)), b = S(vec2(0.0, 2.0)), c = S(vec2(2.0, 2.0));
  vec3 d = S(vec2(-2.0, 0.0)), e = S(vec2(0.0, 0.0)), f = S(vec2(2.0, 0.0));
  vec3 g = S(vec2(-2.0, -2.0)), h = S(vec2(0.0, -2.0)), i = S(vec2(2.0, -2.0));
  vec3 j = S(vec2(-1.0, 1.0)), k = S(vec2(1.0, 1.0)), l = S(vec2(-1.0, -1.0)), m = S(vec2(1.0, -1.0));
  vec3 o = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  gl_FragColor = vec4(o, 1.0);
}
`;
export const BLOOM_UP_FRAG = `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uRadius, uWeight;
void main(){
  vec2 d = uTexel * uRadius;
  vec3 s = texture2D(tSrc, vUv + vec2(-d.x, -d.y)).rgb
         + texture2D(tSrc, vUv + vec2(0.0, -d.y)).rgb * 2.0
         + texture2D(tSrc, vUv + vec2(d.x, -d.y)).rgb
         + texture2D(tSrc, vUv + vec2(-d.x, 0.0)).rgb * 2.0
         + texture2D(tSrc, vUv).rgb * 4.0
         + texture2D(tSrc, vUv + vec2(d.x, 0.0)).rgb * 2.0
         + texture2D(tSrc, vUv + vec2(-d.x, d.y)).rgb
         + texture2D(tSrc, vUv + vec2(0.0, d.y)).rgb * 2.0
         + texture2D(tSrc, vUv + vec2(d.x, d.y)).rgb;
  gl_FragColor = vec4(s * (uWeight / 16.0), 1.0);
}
`;
export const STREAK_FRAG = `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uStep, uThresh;
void main(){
  vec3 s = vec3(0.0);
  float w = 0.0;
  for (int i = -7; i <= 7; i++) {
    float fi = float(i);
    float wi = exp(-fi * fi / 20.0);
    vec3 c = texture2D(tSrc, vUv + vec2(fi * uStep * uTexel.x, 0.0)).rgb;
    c = max(c - uThresh, 0.0);
    s += c * wi;
    w += wi;
  }
  gl_FragColor = vec4(s / w, 1.0);
}
`;
export const COMPOSITE_FRAG = `
varying vec2 vUv;
uniform sampler2D tSharp;
uniform sampler2D tDof;
uniform sampler2D tBloom;
uniform sampler2D tStreak;
uniform sampler2D tDirt;
uniform vec2 uRes;
uniform float uTime;
uniform float uLens, uCA, uFbm, uSpeed, uBloom, uStreak, uDirt, uExposure, uContrast, uSaturation, uVignette, uGrain, uFlashAmt, uLetterbox;
uniform vec3 uLift, uGain, uTint, uFlashColor, uStreakTint;
uniform vec2 uCursorUv;
uniform float uCursorAmt;
uniform sampler2D tDepth;
uniform sampler2D tVapour;
uniform sampler2D tLiquid;
uniform vec2 uLiquidTexel;
uniform float uVapour, uLiquid, uBreath;
${OCCLUDE_GLSL}
#define BREATH_N 3
#define BREATH_LIFE 6.6
${NOISE_GLSL}
${DEPTH_UNPROJECT_GLSL}
${AURA_GLSL}
vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){
  const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  return clamp(OUT * RRTAndODTFit(IN * c), 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  vec2 uv = vUv;
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (uv - 0.5) * asp;
  float r2 = dot(p, p);
  vec2 pd = p * (1.0 + uLens * r2 + uLens * 0.6 * r2 * r2);
  vec3 nq = vec3(p * 2.1, uTime * 0.11);
  vec2 warp = vec2(snoise(nq), snoise(nq + vec3(19.1, 7.3, 3.3)));
  vec3 nq2 = vec3(p * 8.5, uTime * 0.55);
  warp += 0.4 * vec2(snoise(nq2), snoise(nq2 + vec3(5.0, 2.0, 1.0)));
  pd += warp * uFbm;
  // Liquid. The pointer's wake: the frame bends with the slope of the height field, and
  // a little of the light catches on it.
  vec2 lq = vec2(0.0);
  float sheen = 0.0;
  if (uLiquid > 0.0) {
    vec2 tx = vec2(uLiquidTexel.x, 0.0), ty = vec2(0.0, uLiquidTexel.y);
    vec2 g = vec2(texture2D(tLiquid, uv + tx).r - texture2D(tLiquid, uv - tx).r, texture2D(tLiquid, uv + ty).r - texture2D(tLiquid, uv - ty).r);
    lq = g * uLiquid;
    sheen = dot(g, vec2(-0.6, 0.8)) * uLiquid * 9.0;
  }
  // …and the swell: slow, heavy rings rolling out from the middle one after another
  // (BREATH_N on screen at once, each taking BREATH_LIFE seconds to cross the frame), their
  // fronts bent by fbm so they move like something thick rather than drawn circles
  if (uBreath > 0.0) {
    float d = length(p);
    vec2 dir = p / max(d, 1e-4);
    vec2 wq = p * 1.7;
    float wn = snoise(vec3(wq, uTime * 0.06)) * 0.62 + snoise(vec3(wq * 2.3 + 4.0, uTime * 0.09)) * 0.28 + snoise(vec3(wq * 5.1 + 9.0, uTime * 0.13)) * 0.1;
    float dw = d + wn * (0.035 + d * 0.07);
    for (int i = 0; i < BREATH_N; i++) {
      float ph = fract(uTime / BREATH_LIFE - float(i) / float(BREATH_N));
      float br = 1.45 * (1.0 - (1.0 - ph) * (1.0 - ph) * 0.35) * ph;
      float bw = 0.07 + 0.2 * ph;
      float x = (dw - br) / bw;
      float amp = uBreath * smoothstep(0.0, 0.2, ph) * (1.0 - ph) * (1.0 - ph);
      lq += dir * x * exp(-x * x) * amp;
    }
  }
  // colour splits a little where the liquid bends it: red bends least, blue most
  float ca = uCA * (0.25 + r2 * 2.4);
  vec2 uvG = (pd + lq) / asp + 0.5;
  // Aura: hoops of light leave the egg flat and level, and spread out through the set,
  // catching whatever stands in their plane
  vec3 aura = vec3(0.0);
  if (uAura > 0.001) {
    float z = texture2D(tDepth, uvG).r;
    vec3 wp = worldAt(uvG, z);
    vec3 rd = wp - uCamPos;
    float tS = length(rd);
    rd /= max(tS, 1e-4);
    if (z < 0.99999) {
      vec2 e2 = wp.xz - uEgg.xz;
      aura += nebula(atan(e2.y, e2.x)) * hoops(length(e2), wp.y - uEgg.y, 0.35) * 0.5;
    }
    aura += hoopsAir(uCamPos, rd, tS) * 0.24;
    aura *= uAura;
  }
  vec2 uvR = (pd * (1.0 + ca) + lq * 0.62) / asp + 0.5;
  vec2 uvB = (pd * (1.0 - ca) + lq * 1.38) / asp + 0.5;
  float blend = texture2D(tDof, uvG).a;
  vec3 col;
  if (uSpeed > 0.0015) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float sc = 1.0 - float(i) * uSpeed;
      vec2 r = (uvR - 0.5) * sc + 0.5;
      vec2 g = (uvG - 0.5) * sc + 0.5;
      vec2 b = (uvB - 0.5) * sc + 0.5;
      vec3 sh = occlude(vec3(texture2D(tSharp, r).r, texture2D(tSharp, g).g, texture2D(tSharp, b).b), g);
      acc += mix(sh, vec3(texture2D(tDof, r).r, texture2D(tDof, g).g, texture2D(tDof, b).b), blend);
    }
    col = acc / 8.0;
  } else {
    vec3 sh = occlude(vec3(texture2D(tSharp, uvR).r, texture2D(tSharp, uvG).g, texture2D(tSharp, uvB).b), uvG);
    col = mix(sh, vec3(texture2D(tDof, uvR).r, texture2D(tDof, uvG).g, texture2D(tDof, uvB).b), blend);
  }
  // the mist sits between the lens and the scene; the scan's light is on top of both
  if (uVapour > 0.0) {
    vec4 vap = texture2D(tVapour, uvG);
    col = col * vap.a + vap.rgb;
  }
  col += aura;
  col *= 1.0 + sheen;
  vec3 bl = vec3(texture2D(tBloom, uvR).r, texture2D(tBloom, uvG).g, texture2D(tBloom, uvB).b);
  col += bl * uBloom;
  col += texture2D(tStreak, uvG).rgb * uStreakTint * uStreak;
  col += bl * texture2D(tDirt, uv).rgb * uDirt;
  col *= uExposure;
  col = mix(col, uFlashColor, uFlashAmt);
  vec3 s = toSRGB(aces(col));
  s = s * uGain + uLift * (1.0 - s);
  float l = dot(s, vec3(0.2126, 0.7152, 0.0722));
  s = mix(vec3(l), s, uSaturation);
  s = (s - 0.5) * uContrast + 0.5;
  s *= uTint;
  float v = smoothstep(1.35, 0.15, length(p * vec2(0.92, 1.08)));
  s *= mix(1.0, v, uVignette);
  float lb = smoothstep(uLetterbox, uLetterbox + 0.002, uv.y) * smoothstep(uLetterbox, uLetterbox + 0.002, 1.0 - uv.y);
  s *= lb;
  float gr = hash12(floor(uv * uRes) + fract(uTime * 13.7) * 311.0) - 0.5;
  s += gr * uGrain * (0.5 + 0.5 * (1.0 - l));
  s += (hash12(uv * uRes + 71.3) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(s, 0.0, 1.0), 1.0);
}
`;
