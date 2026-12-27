// The opening's shaders. Reserved words and backticks stay out of the comments.

/** The film, covering the window, sinking into the dark. */
export const FILM_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uFilm;
uniform vec2 uSize, uCover;
uniform float uLight;
out vec4 colour;
void main() {
  vec2 at = (gl_FragCoord.xy / uSize - 0.5) * uCover + 0.5;
  vec3 c = texture(uFilm, vec2(at.x, 1.0 - at.y)).rgb;
  float edge = smoothstep(1.25, 0.35, length(gl_FragCoord.xy / uSize - vec2(0.5, 0.56)));
  // Bright things go last.
  float grey = dot(c, vec3(0.3, 0.6, 0.1));
  float k = smoothstep(0.0, 1.0, uLight * 1.7 - (1.0 - grey) * 0.7);
  colour = vec4(c * k * mix(0.62, 1.0, edge), 1.0);
}`;

const CAMERA = `
uniform mat4 uView;
uniform vec4 uLens;      // x and y scale, focus distance, blur in pixels
uniform vec2 uSize;
uniform vec3 uTrain;     // where the engine is; the scan spreads from it
uniform float uReach, uLate, uRatio;
vec3 seen(vec4 p) {
  vec3 at = p.xyz / 400.0;
  if (abs(p.w - 1.0) < 0.5) at.x += uTrain.x;
  return at;
}
float hash(vec3 p) { return fract(sin(dot(floor(p * 7.0), vec3(12.99, 78.23, 37.72))) * 43758.5453); }
// How long ago the scan went over a place: below 0 not yet.
float since(vec3 at) { return uReach - length((at - uTrain) * vec3(1.0, 1.0, 0.6)) - hash(at) * 5.0; }
float blur(float z) { return min(uLens.w * abs(1.0 / max(z, 0.05) - 1.0 / uLens.z), 46.0 * uRatio); }
`;

/** Each wire is a strip as wide as its blur. */
export const WIRE_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aFrom;
layout(location = 1) in vec4 aTo;
${CAMERA}
out float vAcross, vLight, vFresh;
void main() {
  vec3 a = seen(aFrom), b = seen(aTo);
  vec3 p = (uView * vec4(a, 1.0)).xyz, q = (uView * vec4(b, 1.0)).xyz;
  float end = float(gl_VertexID & 1), side = float(gl_VertexID >> 1) * 2.0 - 1.0;
  float ages[2] = float[2](since(a), since(b));
  float age = max(ages[int(end)], 0.0);
  const float NEAR = 0.12;
  vAcross = side; vLight = 0.0; vFresh = 0.0;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  // Both ends have to agree on whether the wire is drawn, or one of them flies off to the corner.
  if (max(ages[0], ages[1]) < 0.0 || (p.z < NEAR && q.z < NEAR)) return;
  if (p.z < NEAR) p = mix(p, q, (NEAR - p.z) / (q.z - p.z));
  if (q.z < NEAR) q = mix(q, p, (NEAR - q.z) / (p.z - q.z));
  vec2 s = p.xy * uLens.xy / p.z * uSize * 0.5, t = q.xy * uLens.xy / q.z * uSize * 0.5;
  vec2 along = t - s;
  float len = length(along);
  if (len < 0.01) return;
  along /= len;
  float z = mix(p.z, q.z, end);
  float soft = blur(z);
  float width = 1.5 * uRatio + soft;
  vec2 at = mix(s - along * soft * 0.5, t + along * soft * 0.5, end) + vec2(-along.y, along.x) * side * width * 0.5;
  gl_Position = vec4(at / (uSize * 0.5), 0.0, 1.0);
  float home = abs(aFrom.w - 1.0) < 0.5 ? 0.85 : 0.62;
  vLight = home * smoothstep(0.0, 1.5, age) * min(1.0, 2.2 * uRatio / width) * smoothstep(52.0, 16.0, z) * uLate;
  // Far behind the focus the wires of a whole train fall on top of each other.
  vLight *= mix(1.0, 0.3, smoothstep(1.2, 3.5, z / uLens.z));
  vFresh = exp(-age * 0.5);
}`;

export const WIRE_FRAGMENT = `#version 300 es
precision highp float;
in float vAcross, vLight, vFresh;
out vec4 colour;
void main() {
  float k = vLight * (1.0 - vAcross * vAcross);
  colour = vec4(mix(vec3(0.62, 0.76, 1.0), vec3(0.88, 1.0, 0.45), vFresh) * k, 1.0);
}`;

/** w: 0 still, 1 on the train, 2 parked, 3 a mote in the air. */
export const DOT_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aAt;
${CAMERA}
uniform float uTime, uWarm;
out float vLight, vFresh, vWarm;
void main() {
  vec3 at = seen(aAt);
  bool mote = aAt.w > 2.5;
  float h = hash(at + 3.1);
  if (mote) at += vec3(sin(uTime * 0.13 + h * 40.0), cos(uTime * 0.1 + h * 70.0), sin(uTime * 0.17 + h * 20.0)) * 0.5;
  vec3 p = (uView * vec4(at, 1.0)).xyz;
  float age = mote ? 9.0 : since(at);
  vLight = 0.0; vFresh = 0.0; vWarm = mote ? uWarm : 0.0;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = 1.0;
  if (p.z < 0.15 || age < 0.0) return;
  float size = 1.9 * uRatio + blur(p.z);
  gl_Position = vec4(p.xy * uLens.xy / p.z, 0.0, 1.0);
  gl_PointSize = size;
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + h * 1.7) + h * 60.0);
  vLight = twinkle * min(1.0, 3.4 * uRatio / size) * smoothstep(50.0, 14.0, p.z);
  // The dots show a surface for a moment and thin out; the wires stay.
  vLight *= mote ? 0.8 : (0.35 + 0.9 * exp(-age * 0.16)) * uLate;
  vFresh = mote ? 0.0 : exp(-age * 0.35);
}`;

export const DOT_FRAGMENT = `#version 300 es
precision highp float;
in float vLight, vFresh, vWarm;
out vec4 colour;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float k = vLight * smoothstep(1.0, 0.55, r);
  vec3 c = mix(mix(vec3(0.72, 0.84, 1.0), vec3(0.88, 1.0, 0.45), vFresh), vec3(1.0, 0.82, 0.55), vWarm);
  colour = vec4(c * k, 1.0);
}`;

/** Steam: soft strips that swirl in from the edge, find a crossing of the grid and lie down along it. */
export const STEAM_VERTEX = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uTime, uSettle, uShow, uCell;
out float vAcross, vAlong, vLight;
const float N = 48.0;
float h1(float n) { return fract(sin(n * 91.7) * 43758.5); }
vec2 way(float s, float id, vec2 node, vec2 lie) {
  float a = h1(id) * 6.283, far = length(uSize) * 0.62;
  vec2 from = node + vec2(cos(a), sin(a)) * far;
  vec2 mid = mix(from, node, s);
  vec2 off = vec2(-sin(a), cos(a));
  float sway = sin(s * (5.0 + 4.0 * h1(id + 7.0)) + uTime * 0.35 + id) + 0.5 * sin(s * 11.0 - uTime * 0.5 + id * 2.0);
  vec2 loose = mid + off * sway * far * 0.13 * (1.0 - s) * (0.4 + s);
  return mix(loose, node + lie * uCell * (1.0 - s), uSettle);
}
void main() {
  float id = float(gl_InstanceID);
  float s = floor(float(gl_VertexID) / 2.0) / (N - 1.0), side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec2 node = (floor(vec2(h1(id + 1.0), h1(id + 2.0)) * vec2(9.0, 7.0)) - vec2(4.0, 3.0)) * uCell;
  float turn = floor(h1(id + 3.0) * 4.0) * 1.5708;
  vec2 lie = vec2(cos(turn), sin(turn));
  vec2 p = way(s, id, node, lie), q = way(s + 0.01, id, node, lie);
  vec2 along = normalize(q - p + 1e-4);
  float broad = mix(uCell * 0.62 * pow(1.0 - s, 1.2) + 5.0, 2.2, smoothstep(0.35, 1.0, uSettle));
  p += vec2(-along.y, along.x) * side * broad;
  gl_Position = vec4(p / (uSize * 0.5), 0.0, 1.0);
  vAcross = side; vAlong = s;
  vLight = uShow * (0.35 + 0.65 * h1(id + 5.0));
}`;

export const STEAM_FRAGMENT = `#version 300 es
precision highp float;
uniform float uSettle;
in float vAcross, vAlong, vLight;
out vec4 colour;
void main() {
  float body = pow(1.0 - vAcross * vAcross, 1.6);
  float loose = pow(vAlong, 1.4) * 0.75 * smoothstep(1.0, 0.97, vAlong);
  float k = vLight * body * mix(loose, 0.2 * smoothstep(0.0, 0.3, vAlong), uSettle);
  colour = vec4(mix(vec3(0.5, 0.66, 0.95), vec3(0.95), vAlong * 0.6) * k, 1.0);
}`;

/** The squares of the timetable. Light wanders over them and gathers at the pointer. */
export const GRID_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize, uPointer;
uniform float uTime, uShow, uCell, uRatio;
out vec4 colour;
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float smoothNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = gl_FragCoord.xy - uSize * 0.5;
  vec2 g = p / uCell;
  vec2 near = abs(fract(g + 0.5) - 0.5);            // 0 on a line
  vec2 part = abs(fract(g) - 0.5);                  // 0 in the middle of a side
  vec2 line = smoothstep(vec2(1.1), vec2(0.3), near * uCell / uRatio);
  float open = smoothstep(0.42, 0.36, part.y) * line.x + smoothstep(0.42, 0.36, part.x) * line.y;
  float cloud = smoothstep(0.35, 0.8, smoothNoise(g * 0.35 + vec2(uTime * 0.12, -uTime * 0.07)));
  float hand = exp(-pow(length(gl_FragCoord.xy - uPointer) / (uCell * 1.5), 2.0));
  vec3 c = vec3(0.6, 0.68, 0.85) * (0.07 + 0.3 * cloud) + vec3(0.83, 1.0, 0.24) * hand * 0.9;
  colour = vec4(c * open * uShow, 1.0);
}`;
