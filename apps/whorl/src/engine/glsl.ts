/** Gradient noise, and thin lines along its heights like those on a map. */
export const LINES = `
vec3 hash(ivec3 q) {
  uvec3 v = uvec3(q) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3(v & 0xffffu) / 32767.5 - 1.0;
}
float corner(ivec3 c, vec3 f, ivec3 o) { return dot(hash(c + o), f - vec3(o)); }
float noise(vec3 p) {
  vec3 c = floor(p), f = p - c, w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec3 i = ivec3(c);
  vec4 lo = vec4(corner(i, f, ivec3(0)), corner(i, f, ivec3(1, 0, 0)), corner(i, f, ivec3(0, 1, 0)), corner(i, f, ivec3(1, 1, 0)));
  vec4 hi = vec4(corner(i, f, ivec3(0, 0, 1)), corner(i, f, ivec3(1, 0, 1)), corner(i, f, ivec3(0, 1, 1)), corner(i, f, ivec3(1, 1, 1)));
  vec4 z = mix(lo, hi, w.z);
  return mix(mix(z.x, z.y, w.x), mix(z.z, z.w, w.x), w.y);
}
// p in units of the window's height, y up
float lines(vec2 p, float time) {
  float h = noise(vec3(p * 1.15 + vec2(0.0, time * 0.012), time * 0.03)) * 4.5;
  float away = abs(fract(h) - 0.5) / max(fwidth(h), 1e-5);
  return 1.0 - smoothstep(0.3, 1.3, away);
}`;
