export const NOISE_GLSL = `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash33(vec3 p3){ p3 = fract(p3 * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }

float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash13(i), b = hash13(i + vec3(1,0,0)), c = hash13(i + vec3(0,1,0)), d = hash13(i + vec3(1,1,0));
  float e = hash13(i + vec3(0,0,1)), g = hash13(i + vec3(1,0,1)), h = hash13(i + vec3(0,1,1)), k = hash13(i + vec3(1,1,1));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(h, k, f.x), f.y), f.z);
}

vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

// simplex noise, worked out (kept for reference: nothing draws with it now — see noisetex.js)
float snoiseA(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

// The noise the shaders use: a lookup into the baked volume (noisetex.js), scaled so it
// has snoise()'s strength and grain. The volume is turned before it's read, so a flat
// surface never cuts it along the way it repeats.
#ifndef T_NOISE
#define T_NOISE
uniform highp sampler3D tNoise;
#endif
const mat3 N_ROT = mat3(0.59138, 0.70098, -0.39861,  -0.46617, 0.70053, 0.54032,  0.65799, -0.13372, 0.74106);
const float N_SCALE = 0.098231; // 1.5717 cells of the volume to one of snoise's units, 16 cells to a tile
// (read two levels sharper than the GPU would pick: grain finer than a pixel is part of how
// stone looks here, and only far past that does it settle for the smaller copies)
// (three defines texture2DLodEXT in a fragment shader's prelude and nowhere else; a vertex
// shader can't ask for a bias, and reads the full-size copy)
#ifdef texture2DLodEXT
  #define N_TEX(c) texture(tNoise, c, -1.0)
#else
  #define N_TEX(c) textureLod(tNoise, c, 0.0)
#endif
float snoise(vec3 v){ return (N_TEX(N_ROT * v * N_SCALE).r - 0.5) * 2.5914; }
// Grain: which copy of the volume to read for a pattern that should stay gritty. l is
// the level the GPU would pick for the pattern at a frequency of one (noiseLevel, below),
// f its frequency. Up close it reads two levels sharper than that — grain finer than a
// pixel is part of how stone looks here; far away, where reading the big copy so sparsely
// only costs time, it settles for the smaller ones.
#ifdef texture2DLodEXT
float noiseLevel(vec3 v){ vec3 c = v * (N_SCALE * 128.0); vec3 dx = dFdx(c), dy = dFdy(c); return 0.5 * log2(max(dot(dx, dx), dot(dy, dy)) + 1e-9); }
#endif
float grainLevel(float l, float f){ l += log2(f); return max(l - 2.0 * (1.0 - smoothstep(1.5, 3.5, l)), 0.0); }
vec4 snoisedL(vec3 v, float lod){ vec4 t = textureLod(tNoise, N_ROT * v * N_SCALE, lod); return vec4((t.r - 0.5) * 2.5914, ((t.gba - 0.5) * 12.342) * N_ROT); }
// the same, with its gradient (yzw: the slope with respect to v)
vec4 snoised(vec3 v){ vec4 t = N_TEX(N_ROT * v * N_SCALE); return vec4((t.r - 0.5) * 2.5914, ((t.gba - 0.5) * 12.342) * N_ROT); }
// …and at a chosen level of detail, for loops and branches where the GPU can't pick one
float snoiseL(vec3 v, float lod){ return (textureLod(tNoise, N_ROT * v * N_SCALE, lod).r - 0.5) * 2.5914; }

float fbm3(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++){ s += a * snoise(p); p = p * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; } return s; }
float fbm5(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * snoise(p); p = p * 2.01 + vec3(7.1, 13.7, 3.2); a *= 0.5; } return s; }
vec4 fbm3d(vec3 p){ float a = 0.5, f = 1.0; vec4 s = vec4(0.0); for (int i = 0; i < 3; i++){ vec4 n = snoised(p); s += vec4(n.x * a, n.yzw * (a * f)); p = p * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; f *= 2.03; } return s; }
// (the same at a chosen level: l is noiseLevel() of the surface, f0 the frequency p was scaled by)
vec4 fbm3dL(vec3 p, float l, float f0){ float a = 0.5, f = 1.0; vec4 s = vec4(0.0); for (int i = 0; i < 3; i++){ vec4 n = snoisedL(p, grainLevel(l, f0 * f)); s += vec4(n.x * a, n.yzw * (a * f)); p = p * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; f *= 2.03; } return s; }
float vfbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.07 + vec3(5.3, 1.7, 8.9); a *= 0.5; } return s / 0.9375; }
`;
export const CURSOR_AWAY_GLSL = `
vec3 cursorAway(vec3 wp, out float dist, out float along){
  vec3 toP = wp - uRayO;
  along = max(dot(toP, uRayD), 0.0);
  vec3 cp = uRayO + uRayD * along;
  vec3 away = wp - cp;
  dist = length(away);
  return away / max(dist, 1e-4);
}
`;
export const PERTURB_NORMAL_HEIGHT_GLSL = `
vec3 perturbNormalH(vec3 surf_pos, vec3 surf_norm, float h){
  vec3 vSigmaX = dFdx(surf_pos);
  vec3 vSigmaY = dFdy(surf_pos);
  vec3 R1 = cross(vSigmaY, surf_norm);
  vec3 R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1);
  vec2 dHdxy = vec2(dFdx(h), dFdy(h));
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
`;
export const PERTURB_NORMAL_GRADIENT_GLSL = `
vec3 perturbNormalG(vec3 surf_pos, vec3 surf_norm, vec3 p, vec3 g, float extra){
  vec3 vSigmaX = dFdx(surf_pos);
  vec3 vSigmaY = dFdy(surf_pos);
  vec3 R1 = cross(vSigmaY, surf_norm);
  vec3 R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1);
  vec2 dHdxy = vec2(dot(g, dFdx(p)) + dFdx(extra), dot(g, dFdy(p)) + dFdy(extra));
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
`;
