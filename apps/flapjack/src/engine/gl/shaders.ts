import { GLYPH } from "./kit";

/** A rectangle in CSS pixels of the window. vPx is where in the window, vUv where in the rectangle. */
export const PLACE = /* glsl */ `
layout(location = 0) in vec2 aCorner;
uniform vec4 uRect;   // x, y, width, height
uniform vec2 uView;
out vec2 vPx, vUv;
void main() {
  vUv = aCorner;
  vPx = uRect.xy + aCorner * uRect.zw;
  gl_Position = vec4(vPx.x / uView.x * 2.0 - 1.0, 1.0 - vPx.y / uView.y * 2.0, 0.0, 1.0);
}`;

const HEAD = /* glsl */ `
in vec2 vPx, vUv;
out vec4 outColor;
uniform vec4 uRect;
uniform vec2 uView;
uniform float uScroll, uTime;
uniform vec3 uGround, uGrey, uInk;
uniform sampler2D uField;   // how the pointer has stirred the page: a velocity per 36 px
${GLYPH}
const float CELL = 8.0;
// The grid belongs to the page, so it scrolls with it.
vec2 page() { return vPx + vec2(0.0, uScroll); }
vec2 stir() { return texture(uField, vPx / uView).xy; }
// Where the middle of this pixel's cell, or of its square of the cell, is in the rectangle.
vec2 snap(float size) { return ((floor(page() / size) + 0.5) * size - vec2(0.0, uScroll) - uRect.xy) / uRect.zw; }
float ragged(vec2 cell) { return 0.6 * hash(cell) + 0.4 * cloud(cell * 0.11 + uTime * 0.05); }
`;

/** Under everything: the page's colour, and the glyphs the pointer leaves on it. */
export const GROUND = /* glsl */ `${HEAD}
void main() {
  float tone = min(length(stir()) * 1.1, 0.6);
  outColor = vec4(mix(uGround, uInk, 0.75 * lit(page(), CELL, tone)), 1.0);
}`;

/** A picture as wide as the page. It is made of glyphs, until uFull lets the colours through. */
export const BACKDROP = /* glsl */ `${HEAD}
uniform sampler2D uPicture;
uniform vec4 uCover;      // scale and offset that make the picture fill the rectangle
uniform float uFull, uZoom, uGain, uEnter, uLeave;
vec3 look(vec2 uv, float blur) {
  uv = (uv - 0.5) / uZoom + 0.5;
  uv += stir() * vec2(-0.05, -0.05);
  return textureLod(uPicture, uv * uCover.xy + uCover.zw, blur).rgb;
}
void main() {
  vec2 cell = floor(page() / CELL);
  float n = ragged(cell), stirred = length(stir());
  // Its top and bottom edges crumble as they come and go.
  float soft = uView.y * 0.22;
  float edge = min((vPx.y - uRect.y) / soft + (uEnter - 0.5) * 2.0, (uRect.y + uRect.w - vPx.y) / soft + (0.5 - uLeave) * 2.0);
  edge = clamp(edge, 0.0, 1.0);
  float tone = luma(look(snap(CELL), 2.0)) * uGain * edge * mix(1.0, 0.6 + 0.8 * n, 1.0 - edge);
  vec3 c = mix(uGround, uGrey, lit(page(), CELL, tone));
  float full = clamp(uFull * 1.5 - n * 0.5 - stirred * 1.4, 0.0, 1.0) * edge;
  full = clamp(full * (1.0 + 0.4 * edge) - (1.0 - edge) * n * 0.6, 0.0, 1.0);
  c = mix(c, mix(look(snap(2.0), 1.0), look(vUv, 0.0), step(0.999, full)), lit(page(), CELL, full));
  c = mix(c, uInk, 0.75 * lit(page(), CELL, min(stirred * 0.8, 0.45)));
  outColor = vec4(c, 1.0);
}`;

/** A picture in the page: first a grey sheet, then coarse, then itself. */
export const PICTURE = /* glsl */ `${HEAD}
uniform sampler2D uPicture;
uniform vec4 uCover;
uniform float uReveal, uZoom, uSlide, uHold, uGhost;
uniform vec2 uHoldAt;
vec3 look(vec2 uv, float blur) {
  vec2 v = stir();
  uv = (uv - 0.5) / uZoom + 0.5 + vec2(0.0, uSlide);
  uv -= v * 0.05;
  return textureLod(uPicture, uv * uCover.xy + uCover.zw, blur).rgb;
}
float step_(float from, float to, float n) { return clamp((uReveal - from) / (to - from) * 1.5 - n * 0.5, 0.0, 1.0); }
void main() {
  float n = ragged(floor(page() / CELL));
  float held = uHold * (1.0 - smoothstep(0.0, 1.0, length(vPx - uHoldAt) / (uHold * 420.0 + 1.0)));
  float away = min(length(stir()) * 1.3, 0.8) + held * 1.25;
  float sheet = lit(page(), CELL, step_(0.0, 0.45, n));
  if (sheet < 0.5) discard;
  vec3 coarse = textureLod(uPicture, ((snap(CELL) - 0.5) / uZoom + 0.5 + vec2(0.0, uSlide)) * uCover.xy + uCover.zw, 3.0).rgb;
  vec3 dots = mix(uGround, coarse * 1.25 + 0.04, lit(page(), CELL, luma(coarse) * 0.9 + 0.22));
  vec3 c = mix(uGrey * 0.6 + uGround * 0.4, dots, lit(page(), CELL, step_(0.2, 0.75, n)));
  c = mix(c, look(vUv, 0.0), lit(page(), CELL, clamp(step_(0.5, 1.0, n) - away, 0.0, 1.0)));
  c = mix(c, mix(uGround, uGrey, lit(page(), CELL, luma(coarse) * 0.8)), lit(page(), CELL, clamp(uGhost * 1.5 - n * 0.5, 0.0, 1.0)));
  outColor = vec4(c, 1.0);
}`;

export const FLAT = /* glsl */ `
layout(location = 0) in vec2 aCorner;
out vec2 vUv;
void main() { vUv = aCorner; gl_Position = vec4(aCorner * 2.0 - 1.0, 0.0, 1.0); }`;

/** The moving pictures: a wall of discs, each turning on its diagonal. Drawn small, then used as a film. */
export const FILM = /* glsl */ `
in vec2 vUv;
out vec4 outColor;
uniform float uTime, uShape, uRows, uDance, uLight;
uniform vec3 uFront, uBack, uBehind, uGlow;
${GLYPH}
float dance(vec2 id) {
  vec2 p = id / uRows;
  float s;
  if (uDance < 0.5) s = sin(p.x * 4.2 + p.y * 3.1 - uTime * 0.9) + 0.7 * sin(p.y * 6.0 - p.x * 2.0 + uTime * 0.6);
  else if (uDance < 1.5) s = sin(length(p - vec2(uShape * 0.5, 0.5)) * 9.0 - uTime * 1.5);
  else if (uDance < 2.5) s = (cloud(p * 3.4 + vec2(uTime * 0.28, -uTime * 0.12)) - 0.5) * 3.4;
  else s = (0.18 + 0.75 * cloud(vec2(id.x * 0.7, uTime * 1.4)) - abs(p.y - 0.5) * 2.0) * 3.0;
  return smoothstep(-0.55, 0.55, s + (hash(id) - 0.5) * 0.35);
}
void main() {
  vec2 p = vec2(vUv.x * uShape, vUv.y) * uRows;
  vec2 id = floor(p), q = fract(p) - 0.5;
  float a = (1.0 - dance(id)) * 3.14159265;
  float ca = cos(a), sa = sin(a);
  vec2 along = vec2(q.x + q.y, q.y - q.x) * 0.70710678;
  vec3 light = vec3(vec2(sin(uTime * 0.31) * 0.5 + 0.5, cos(uTime * 0.23) * 0.5 + 0.5) * vec2(uShape, 1.0) * uRows, uRows * 0.42);
  vec3 to = light - vec3(p, 0.0);
  float far = length(to) / uRows; to = normalize(to);
  float fall = uLight / (0.55 + far * far * 1.3);
  // what is behind: a dark well with the disc's shadow in it
  vec2 s = along + 0.09;
  float shade = smoothstep(0.46, 0.3, length(vec2(s.x, s.y / max(abs(ca), 0.12))));
  vec3 c = uBehind * 0.16 * (1.0 - 0.75 * shade) * fall;
  float w = 0.45 * max(abs(ca), 0.045);
  float r = length(vec2(along.x / 0.45, along.y / w));
  float px = fwidth(p.x) * 1.5;
  float inside = smoothstep(1.0, 1.0 - px / max(w, 0.02) * 0.6, r);
  vec3 n = normalize(vec3(vec2(-1, 1) * 0.70710678 * sa * sign(ca), abs(ca) + 0.02));
  vec3 paint = ca > 0.0 ? uFront : uBack;
  float facing = max(dot(n, to), 0.0);
  float glint = pow(max(dot(n, normalize(to + vec3(0, 0, 1))), 0.0), 46.0);
  vec3 disc = paint * (0.05 + facing * fall) + mix(vec3(1), uGlow, 0.5) * glint * fall * 0.35;
  disc *= 1.0 - 0.25 * smoothstep(0.8, 1.0, r);
  outColor = vec4(mix(c, disc, inside), 1.0);
}`;
