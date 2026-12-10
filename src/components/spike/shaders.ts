// The basket's shaders, as the original has them (bundle 8817–9188): the floor, the wire basket and
// the sheets of paper in one program, and the camera's lens after it.

import { BALL, BASKET, SHEET } from "./sizes";

/** Floor (kind 0), steel wire (kind 1) and paper (kind 2): a sheet is screwed up or smoothed out here. */
export const BASKET_VERTEX = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aUV;
uniform mat4 uView;
uniform highp int uKind;  // 0 floor, 1 steel, 2 paper
uniform vec3 uPlace;      // a sheet: where its middle is
uniform highp vec4 uTurn; // and how it is turned
uniform highp float uOpen;  // 0 screwed up, 1 smoothed out
uniform highp float uSeed;
uniform highp vec2 uShape;  // a sheet that is not the usual size: how much wider and taller it is, lying flat
out vec3 vPlace;
out vec3 vNormal;
out vec2 vUV;

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// How far it is to the nearest of a scatter of points. Crumpled paper is dented between its ridges, and this is the dent.
float cells(vec3 p) {
  vec3 whole = floor(p);
  vec3 part = fract(p);
  float nearest = 1.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 cell = vec3(float(x), float(y), float(z));
    vec3 to = cell + hash3(whole + cell) - part;
    nearest = min(nearest, dot(to, to));
  }
  return sqrt(nearest);
}
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

void main() {
  vUV = aUV;
  if (uKind != 2) {
    vPlace = aPosition;
    vNormal = aNormal;
    gl_Position = uView * vec4(aPosition, 1.0);
    return;
  }
  // The sheet lying flat. It is never quite flat again once it has been screwed up.
  vec2 across = aUV - 0.5;
  float crease = cells(vec3(aUV * vec2(5.0, 7.0), uSeed)) - 0.45;
  vec3 lying = vec3(across.x * ${SHEET.wide.toFixed(3)} * uShape.x, across.y * ${SHEET.tall.toFixed(3)} * uShape.y, crease * 0.0022);
  // The same sheet wrapped round a ball: its middle on the near side, its edges meeting at the back.
  vec2 e = across * 2.0;
  vec3 way = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  if (way.z < 0.0) way.xy = (1.0 - abs(way.yx)) * vec2(way.x < 0.0 ? -1.0 : 1.0, way.y < 0.0 ? -1.0 : 1.0);
  way = normalize(way);
  float dent = cells(way * 2.7 + uSeed * 7.31);
  float small = cells(way * 6.3 + uSeed * 3.17);
  vec3 ball = way * ${BALL.toFixed(3)} * (1.06 - 0.36 * dent - 0.1 * small);
  // It does not open all at once. The edges of the sheet let go first and its middle last, as a ball of paper is opened by its corners.
  float late = 0.4 * (1.0 - min(1.0, length(across) * 1.7)) + 0.1 * dent;
  float share = clamp(uOpen * 1.5 - late, 0.0, 1.0);
  share = share * share * (3.0 - 2.0 * share);
  vec3 local = mix(ball, lying, share);
  vPlace = uPlace + turned(local, uTurn);
  vNormal = turned(mix(way, vec3(0.0, 0.0, 1.0), share), uTurn);
  gl_Position = uView * vec4(vPlace, 1.0);
}`;

/** How each of them takes the lamp, the room and the reader's eye. */
export const BASKET_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPlace;
in vec3 vNormal;
in vec2 vUV;
uniform sampler2D uPrint;
uniform highp int uKind;
uniform int uSelf;        // which ball this is, so it does not shade itself
uniform highp float uOpen;
uniform highp float uSeed;
uniform highp vec4 uTurn;
uniform highp vec2 uShape;  // a sheet that is not the usual size: its creases are the same size as anyone's
uniform vec3 uEye;
uniform vec3 uGround;      // the page's paper: the floor
uniform float uNight;      // 1 in the night edition, when the lamp is what lights the floor
uniform float uHeld;       // how far a sheet is held up to be read: the floor is dimmed behind it
uniform vec2 uSize;
uniform float uReach;
uniform vec4 uBalls[8];   // where each ball is, and how far it is opened
uniform int uCount;
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.22, 0.86, 0.42));
const float TALL = ${BASKET.tall.toFixed(3)};
const float FOOT = ${BASKET.foot.toFixed(3)};
const float RIM = ${BASKET.rim.toFixed(3)};
const float BALL = ${BALL.toFixed(3)};

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}
vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
// Smooth, slow unevenness: the swell left in a sheet that has been flattened by hand.
float swell(vec2 p) {
  vec2 whole = floor(p);
  vec2 part = fract(p);
  part = part * part * (3.0 - 2.0 * part);
  return mix(mix(hash2(whole).x, hash2(whole + vec2(1.0, 0.0)).x, part.x), mix(hash2(whole + vec2(0.0, 1.0)).x, hash2(whole + vec2(1.0, 1.0)).x, part.x), part.y);
}
float hash1(vec2 p) {
  return fract(sin(dot(p, vec2(41.37, 289.13))) * 43758.5453);
}
// A sheet screwed up into a ball and smoothed out again keeps a net of creases: straight folds that
// meet at points, with flat triangles between them, each tipped its own way. Points scattered near
// the points of a grid, each at its own height, joined into triangles, make that net. Until 23
// November it was a patchwork of cells, each with a line all round it, and Ross saw cracked
// plaster in it, not paper.
const float FLATS = 0.55;
const float BENDS = 1.3;
vec3 knot(vec2 g, float seed) {
  vec2 j = hash2(g + seed * 13.7);
  return vec3(g + (j - 0.5) * 0.8, hash1(g + seed * 7.1) - 0.5);
}
// The flat a point is on: its slope, and the nearest of its edges, as how far off it is and which way is out.
struct Flat { vec2 slope; float edge; vec2 out_; };
bool onFlat(vec2 p, vec3 a, vec3 b, vec3 c, inout Flat f) {
  vec2 e0 = b.xy - a.xy;
  vec2 e1 = c.xy - b.xy;
  vec2 e2 = a.xy - c.xy;
  float s = sign(e0.x * (c.y - a.y) - e0.y * (c.x - a.x));
  float w0 = (e0.x * (p.y - a.y) - e0.y * (p.x - a.x)) * s;
  float w1 = (e1.x * (p.y - b.y) - e1.y * (p.x - b.x)) * s;
  float w2 = (e2.x * (p.y - c.y) - e2.y * (p.x - c.x)) * s;
  if (min(w0, min(w1, w2)) < -1e-5) return false;
  vec2 u = b.xy - a.xy;
  vec2 v = c.xy - a.xy;
  float du = b.z - a.z;
  float dv = c.z - a.z;
  f.slope = vec2(du * v.y - dv * u.y, dv * u.x - du * v.x) / (u.x * v.y - u.y * v.x);
  // A long thin flat would be steep: paper is not, and it is held to a slope of one in one.
  float steep = length(f.slope);
  if (steep > 1.0) f.slope /= steep;
  float d0 = w0 / length(e0);
  float d1 = w1 / length(e1);
  float d2 = w2 / length(e2);
  f.edge = d0;
  f.out_ = normalize(vec2(e0.y, -e0.x)) * s;
  if (d1 < f.edge) { f.edge = d1; f.out_ = normalize(vec2(e1.y, -e1.x)) * s; }
  if (d2 < f.edge) { f.edge = d2; f.out_ = normalize(vec2(e2.y, -e2.x)) * s; }
  return true;
}
Flat flatAt(vec2 p, float seed) {
  vec2 n = floor(p + 0.5);
  Flat f = Flat(vec2(0.0), 1.0, vec2(0.0, 1.0));
  for (int y = -1; y <= 0; y++) for (int x = -1; x <= 0; x++) {
    vec2 g = n + vec2(float(x), float(y));
    vec3 a = knot(g, seed);
    vec3 b = knot(g + vec2(1.0, 0.0), seed);
    vec3 c = knot(g + vec2(1.0, 1.0), seed);
    vec3 d = knot(g + vec2(0.0, 1.0), seed);
    bool across = hash1(g + seed * 3.3) < 0.5;
    if (across ? (onFlat(p, a, b, c, f) || onFlat(p, a, c, d, f)) : (onFlat(p, a, b, d, f) || onFlat(p, b, c, d, f))) return f;
  }
  return f;
}
// One set of creases at one size, turned by 'turn': the slope of the paper at p, and how dark the
// fold of a valley is. Each crease is a narrow bend, not a corner: across it the paper leans one
// way and then the other, so it shows light on one side of its line and shade on the other, which
// side by where the lamp is.
vec3 creaseSet(vec2 p, float size, mat2 turn, float seed) {
  vec2 at = turn * p * size + seed * 3.1;
  Flat here = flatAt(at, seed);
  Flat there = flatAt(at + here.out_ * (here.edge + 0.03), seed);
  float bend = clamp(dot(there.slope - here.slope, here.out_), -1.5, 1.5);
  // The bend is about a pixel and a half wide on the screen, however near the sheet is.
  float pixel = max(fwidth(at.x) + fwidth(at.y), 1e-5);
  float near = clamp(1.0 - here.edge / (pixel * 1.4), 0.0, 1.0);
  // The flats are tipped less than the bends between them: smoothed out, the sheet is nearly flat, and the folds still show.
  vec2 slope = here.slope * FLATS - here.out_ * bend * near * BENDS;
  // Creases closer together on the screen than a few pixels would only shimmer: they fade out.
  float seen = smoothstep(5.0, 12.0, 1.0 / pixel);
  return vec3(transpose(turn) * slope, max(bend, 0.0) * near) * seen;
}
// The slope of the paper and how dark its folds are, at a point on a sheet measured in widths of
// the usual sheet. Some parts were crushed harder than others: the fine creases come and go.
vec3 crumpled(vec2 sheet, float seed) {
  float crushed = smoothstep(0.25, 0.75, swell(sheet * 2.2 + seed));
  vec3 big = creaseSet(sheet, 4.5, mat2(0.94, 0.34, -0.34, 0.94), seed);
  vec3 small = creaseSet(sheet, 10.35, mat2(0.6, -0.8, 0.8, 0.6), seed + 1.0);
  vec3 least = creaseSet(sheet, 22.95, mat2(0.24, 0.97, -0.97, 0.24), seed + 2.0);
  return big + small * 0.5 * mix(0.35, 1.0, crushed) + least * 0.25 * crushed;
}

void main() {
  vec3 toEye = normalize(uEye - vPlace);
  float out_ = length(vPlace.xz);
  // The lamp hangs over the basket, and its light falls away across the floor.
  float pool = 0.2 + 0.8 * exp(-dot(vPlace.xz, vPlace.xz) / 1.4);
  vec3 shade;

  if (uKind == 0) {
    // The floor. Each ball throws a shadow under itself, sharper the nearer it is to the floor, and the basket throws one too.
    float dark = 0.0;
    for (int index = 0; index < 8; index++) {
      if (index >= uCount) break;
      vec4 ball = uBalls[index];
      float up = max(0.0, ball.y - BALL);
      float size = BALL * (0.9 + ball.w * 1.2);
      float under = 1.0 - smoothstep(size * 0.35, size * (1.5 + up * 7.0), length(vPlace.xz - ball.xz - vec2(-0.05, -0.1) * up));
      dark = max(dark, under * 0.78 / (1.0 + up * 5.0));
    }
    float ring = (1.0 - smoothstep(FOOT * 0.8, FOOT * 2.3, out_)) * 0.6;
    // The wire's shadow is a faint lattice thrown outward from the foot.
    float spoke = 0.5 + 0.5 * cos(atan(vPlace.z, vPlace.x) * 22.0 + out_ * 14.0);
    float lattice = smoothstep(0.55, 0.95, spoke) * smoothstep(RIM * 3.4, FOOT * 1.1, out_) * smoothstep(FOOT * 0.95, FOOT * 1.3, out_) * 0.12;
    // The floor is the page's own paper. By night the lamp warms it under the basket.
    vec3 boards = uGround + vec3(0.2, 0.172, 0.14) * exp(-dot(vPlace.xz, vPlace.xz) / 0.3) * 0.55 * uNight;
    boards *= 1.0 + 0.05 * (grain(floor(vPlace.xz * 420.0)) - 0.5);
    // By day the whole room is light, and shadows are thinner for it.
    float thin = mix(0.6, 1.0, uNight);
    shade = boards * (1.0 - max(dark, ring) * thin) * (1.0 - lattice * thin);
    // The picture has no edge. Far off, and toward the edges of the stage, the floor is the page and nothing else.
    vec2 on = gl_FragCoord.xy / uSize;
    // A sheet held up to be read has the floor behind it in its shade: a round of it, about the middle of the stage.
    float behind = 1.0 - smoothstep(0.22, 0.62, length((on - vec2(0.5, 0.56)) * vec2(uSize.x / uSize.y, 1.0)));
    shade *= 1.0 - 0.2 * uHeld * behind;
    float within = smoothstep(0.0, 0.1, min(on.x, 1.0 - on.x)) * smoothstep(0.0, 0.1, on.y) * smoothstep(0.0, 0.14, 1.0 - on.y);
    shade = mix(uGround, shade, within * (1.0 - smoothstep(1.4, 4.2, out_)));
  } else if (uKind == 1) {
    // Steel wire. It shows the lamp overhead and the dark of the room.
    vec3 normal = normalize(vNormal);
    if (dot(normal, toEye) < 0.0) normal = -normal;
    vec3 seen = reflect(-toEye, normal);
    float lamps = smoothstep(0.35, 0.9, seen.y);
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 2.0);
    float lit = 0.4 + 0.6 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    shade = vec3(0.2, 0.196, 0.188) * lit + lamps * vec3(1.0, 0.95, 0.86) * 0.8 + edge * 0.16;
    // The far side of the basket, seen through the near side, is in the basket's own shade.
    shade *= 0.5 + 0.5 * smoothstep(-RIM, RIM, dot(vPlace.xz, normalize(uEye.xz)));
    shade *= 0.45 + 0.55 * pool;
  } else {
    // Paper. Its creases are read from the mesh itself, so every facet of a ball catches the light its own way.
    vec3 facet = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
    if (dot(facet, toEye) < 0.0) facet = -facet;
    vec3 smoothed = normalize(vNormal);
    bool back = dot(smoothed, toEye) < 0.0 && uOpen > 0.5;
    vec2 at = back ? vec2(1.0 - vUV.x, vUV.y) : vUV;
    vec3 printed = texture(uPrint, vec2(at.x, 1.0 - at.y)).rgb;
    if (back) printed = mix(printed, vec3(0.86, 0.84, 0.8), 0.55);
    // Smoothed out, the sheet is flat but for its creases.
    float flatness = smoothstep(0.35, 1.0, uOpen);
    // The creases, read where the sheet is being smoothed out. Flattened paper is nearly one tone,
    // and the creases show by how each flat and each bend takes the light: tipped far, each flat
    // showed as a patch of its own grey (Ross's screenshot, 16 November, "like a giraffe's hide").
    vec3 crumple = vec3(0.0);
    if (flatness > 0.0) crumple = crumpled(vUV * vec2(uShape.x, uShape.y * ${(SHEET.tall / SHEET.wide).toFixed(3)}), uSeed);
    vec3 lying = turned(vec3(0.0, 0.0, 1.0), uTurn);
    if (dot(lying, toEye) < 0.0) lying = -lying;
    vec3 seen = normalize(mix(facet, lying, flatness));
    float lit = 0.34 + 0.66 * clamp(dot(seen, LIGHT), 0.0, 1.0);
    // Held up to be read it is turned to the reader and not to the lamp, and is lit for reading.
    lit = mix(lit, (0.8 + 0.5 * (dot(seen, normalize(smoothed + vec3(0.0, 0.5, 0.0))) - 0.82)) * mix(1.12, 1.0, uNight), flatness);
    // The crumple in the sheet's own terms: a lamp above it and to the left, and the folds of the valleys a little darker.
    vec3 bent = normalize(vec3(-crumple.xy * 0.14, 1.0));
    vec3 lamp = normalize(vec3(-0.45, 0.65, 1.0));
    float relief = dot(bent, lamp) / lamp.z - 1.0 - crumple.z * 0.085;
    // And the sheet is not quite even: a slow swell across it, and the tooth of newsprint.
    float uneven = (swell(vUV * vec2(2.6, 3.6) + uSeed) - 0.5) * 0.05 + (grain(floor(gl_FragCoord.xy * 0.75)) - 0.5) * 0.022;
    lit *= 1.0 + flatness * (relief + uneven);
    // A crease is darker in its fold.
    float fold = clamp(dot(facet, smoothed), 0.0, 1.0);
    lit *= mix(mix(0.72, 1.0, fold * fold), 1.0, flatness);
    // Down in the basket less light gets in, and where two balls touch they shade each other.
    float inside = (1.0 - smoothstep(FOOT, RIM * 1.05, out_)) * smoothstep(TALL * 1.05, TALL * 0.2, vPlace.y);
    float shut = inside * 0.5;
    for (int index = 0; index < 8; index++) {
      if (index >= uCount || index == uSelf) continue;
      vec4 ball = uBalls[index];
      shut += (1.0 - smoothstep(BALL * 0.9, BALL * 2.1, length(vPlace - ball.xyz))) * 0.38 * (1.0 - ball.w);
    }
    shut += (1.0 - smoothstep(0.0, BALL * 0.9, vPlace.y)) * 0.3;
    lit *= 1.0 - min(0.74, shut) * (1.0 - uOpen) * mix(0.7, 1.0, uNight);
    float held = smoothstep(0.0, 1.0, uOpen);
    // By night a ball away from the lamp is in the dark. By day it is not.
    float far = mix(0.82, 0.5, uNight);
    shade = printed * lit * mix(far + (1.0 - far) * pool, 1.0, held);
  }
  // The alpha carries how far away this is, for the camera's focus.
  colour = vec4(shade, clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`;

/** The lens: focus by depth (the scene's alpha), and grain where the picture is not the page. */
export const BASKET_LENS = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uSize;
uniform float uFocus;     // the distance in focus, as the scene's alpha measures it
uniform float uAperture;  // how quickly things leave focus, in pixels
uniform float uTime;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec4 sharp = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0);
  float blur = min(abs(sharp.a - uFocus) * uAperture, 18.0);
  vec3 sum = sharp.rgb;
  float count = 1.0;
  if (blur > 0.6) {
    float turn = grain(gl_FragCoord.xy) * 6.2831853;
    for (int tap = 1; tap <= 20; tap++) {
      float radius = sqrt(float(tap) / 20.0) * blur;
      float angle = float(tap) * 2.3999632 + turn;
      sum += texture(uScene, (gl_FragCoord.xy + radius * vec2(cos(angle), sin(angle))) / uSize).rgb;
      count += 1.0;
    }
  }
  vec3 seen = sum / count;
  // Grain, but none where the picture runs out into the page.
  vec2 on = gl_FragCoord.xy / uSize;
  float within = smoothstep(0.0, 0.1, min(on.x, 1.0 - on.x)) * smoothstep(0.0, 0.1, on.y) * smoothstep(0.0, 0.14, 1.0 - on.y);
  seen += (grain(gl_FragCoord.xy + uTime) - 0.5) * 0.035 * within;
  colour = vec4(seen, 1.0);
}`;
