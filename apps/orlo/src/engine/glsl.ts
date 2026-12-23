// Shared by the shaders. Everything is worked out in the colours of the screen: the bench was photographed with
// its light, and what is lit live is matched to it.

export const NOISE = /* glsl */ `
float hash1(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash1(i), hash1(i + vec3(1,0,0)), f.x), mix(hash1(i + vec3(0,1,0)), hash1(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash1(i + vec3(0,0,1)), hash1(i + vec3(1,0,1)), f.x), mix(hash1(i + vec3(0,1,1)), hash1(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float noise2(vec2 x) {
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1,0)), f.x), mix(hash2(i + vec2(0,1)), hash2(i + vec2(1,1)), f.x), f.y);
}
float fbm3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise3(p); p = p * 2.03 + 3.1; a *= 0.5; } return s / 0.9375; }
float fbm2(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise2(p); p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.03 + 3.1; a *= 0.5; } return s / 0.9375; }
`;

/** The dark the story is told in, with a warm lamp somewhere at its edge. Things on the bench fade into it. */
export const VOID = /* glsl */ `
uniform vec2 uView;
uniform vec3 uVoid, uLamp;
uniform vec3 uLampAt;
uniform float uTime, uDark, uGrey, uHeat;
float grain(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z) - 0.5; }
vec3 voidAt() {
  vec2 p = gl_FragCoord.xy / uView;
  float wide = uView.x / uView.y;
  vec2 d = (p - uLampAt.xy) * vec2(wide, 1.0);
  float l = exp(-dot(d, d) / (uLampAt.z * uLampAt.z));
  return uVoid + uLamp * l + grain(gl_FragCoord.xy) * 0.011;
}
/** Warm things in the colours of a thermal camera. */
vec3 heat(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(vec3(0.05, 0.04, 0.16), vec3(0.20, 0.07, 0.50), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.62, 0.10, 0.45), smoothstep(0.22, 0.48, t));
  c = mix(c, vec3(0.96, 0.34, 0.14), smoothstep(0.45, 0.66, t));
  c = mix(c, vec3(1.0, 0.74, 0.10), smoothstep(0.64, 0.84, t));
  return mix(c, vec3(1.0, 0.98, 0.72), smoothstep(0.86, 1.0, t));
}
vec3 graded(vec3 c, float warm) {
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  c = mix(c, heat(warm + l * 0.16), uHeat);
  c = mix(c, vec3(pow(l, 1.25) * 0.62), uGrey);
  return mix(c, voidAt(), uDark);
}
`;
