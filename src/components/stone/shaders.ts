// The stone's shaders, as the original has them (bundle lines 2162–2210 and 10193–10320).

/** The whole screen, as one triangle: the lens pass draws on it. */
export const SCREEN_VERTEX = `#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`;

/** The camera's lens: focus by depth (the scene's alpha), and the look of film. */
export const LENS_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uSize;
uniform float uFocus;     // the distance in focus, as the scene's alpha measures it
uniform float uAperture;  // how quickly things leave focus, in pixels
uniform float uFlat;
uniform float uTime;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 sharp = texelFetch(uScene, here, 0);
  if (uFlat >= 1.0) {
    colour = vec4(sharp.rgb, 1.0);
    return;
  }
  float look = 1.0 - uFlat;
  float blur = min(abs(sharp.a - uFocus) * uAperture, 18.0) * look;
  vec3 sum = sharp.rgb;
  float count = 1.0;
  if (blur > 0.6) {
    // Twenty readings on a spiral: the disc a lens makes of a point that is out of focus.
    float turn = grain(gl_FragCoord.xy) * 6.2831853;
    for (int tap = 1; tap <= 20; tap++) {
      float radius = sqrt(float(tap) / 20.0) * blur;
      float angle = float(tap) * 2.3999632 + turn;
      sum += texture(uScene, (gl_FragCoord.xy + radius * vec2(cos(angle), sin(angle))) / uSize).rgb;
      count += 1.0;
    }
  }
  vec3 seen = sum / count;
  // The look of film: corners fall away, the blacks are a little cold and the lights a little warm, and there is grain.
  vec2 centre = gl_FragCoord.xy / uSize - 0.5;
  float corner = 1.0 - smoothstep(0.35, 0.95, length(centre * vec2(1.0, 0.85))) * 0.75 * look;
  vec3 graded = mix(seen, seen * seen * (3.0 - 2.0 * seen), 0.35 * look);
  graded *= mix(vec3(1.0), mix(vec3(0.92, 0.98, 1.06), vec3(1.05, 1.0, 0.93), dot(seen, vec3(0.333))), look);
  graded += (grain(gl_FragCoord.xy + uTime) - 0.5) * 0.05 * look;
  colour = vec4(graded * corner, 1.0);
}`;

/** Every piece on the stone is a box (or the roller, or the sheet) placed, sized and turned. */
export const STONE_VERTEX = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aUV;
uniform mat4 uView;
uniform vec3 uPlace;
uniform vec3 uSize;
uniform highp vec4 uTurn;
out vec3 vPlace;
out vec3 vNormal;
out vec2 vUV;
out vec3 vOwn;
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  vUV = aUV;
  vOwn = aPosition;
  vPlace = uPlace + turned(aPosition * uSize, uTurn);
  vNormal = turned(aNormal, uTurn);
  gl_Position = uView * vec4(vPlace, 1.0);
}`;

/** The stone, the chase, the type and spacing, the proof and the roller. */
export const STONE_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
in vec3 vPlace;
in vec3 vNormal;
in vec2 vUV;
in vec3 vOwn;
uniform sampler2D uFaces;   // every figure and letter, one to a square
uniform sampler2D uPrint;   // the proof
uniform int uKind;          // 0 stone, 1 steel, 2 type, 3 spacing, 4 paper, 5 roller
uniform vec4 uGlyph;        // where this piece's face is among the faces, or x < 0 for none
uniform vec4 uState;        // inked, wrong, the reader is on it, in its company
uniform vec3 uEye;
uniform vec3 uRoom;
uniform float uReach;
uniform float uHalf;        // half the width of the forme
uniform float uInked;       // how far across the forme the roller has been
uniform float uWood;        // spacing that is a black square
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.25, 0.86, 0.38));
const vec3 CYAN = vec3(0.13, 0.58, 0.72);
const vec3 MAGENTA = vec3(0.77, 0.37, 0.53);

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(uEye - vPlace);
  float pool = 0.24 + 0.76 * exp(-dot(vPlace.xz, vPlace.xz) / 0.16);
  float lit = 0.3 + 0.7 * clamp(dot(normal, LIGHT), 0.0, 1.0);
  vec3 seen = reflect(-toEye, normal);
  float lamp = smoothstep(0.45, 0.95, seen.y);
  vec3 shade;

  if (uKind == 0) {
    // The stone: smooth, dark and a little flecked. The forme throws a soft shadow round itself.
    vec2 off = max(abs(vPlace.xz) - vec2(uHalf), 0.0);
    float near = 1.0 - smoothstep(0.0, 0.05, length(off));
    float fleck = grain(floor(vPlace.xz * 900.0)) * 0.05 + grain(floor(vPlace.xz * 260.0)) * 0.04;
    shade = (uRoom * 1.6 + vec3(0.2, 0.19, 0.175) * pool) * (0.92 + fleck) * (1.0 - near * 0.62);
    shade += lamp * 0.035 * pool;
    shade = mix(shade, uRoom, smoothstep(0.5, 1.5, length(vPlace.xz)));
  } else if (uKind == 1) {
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
    shade = vec3(0.13, 0.128, 0.125) * lit + lamp * vec3(1.0, 0.96, 0.88) * 0.42 + edge * 0.08;
    shade *= 0.5 + 0.5 * pool;
  } else if (uKind == 2 || uKind == 3) {
    bool top = normal.y > 0.5;
    vec3 metal = uKind == 2 ? vec3(0.62, 0.62, 0.635) : mix(vec3(0.21, 0.21, 0.22), vec3(0.2, 0.125, 0.07), uWood);
    if (!top) {
      // The sides of a piece of type stand close against the next, and little light gets down between them.
      float streak = grain(vec2(floor(vOwn.y * 140.0), 3.0)) * 0.08;
      shade = metal * (0.34 + streak) * lit * (0.25 + 0.75 * smoothstep(0.35, 1.0, vOwn.y));
      if (uWood > 0.5) shade *= 0.8 + 0.3 * grain(vec2(floor(vOwn.x * 60.0), 1.0));
    } else if (uKind == 3) {
      float board = uWood > 0.5 ? 0.8 + 0.35 * grain(vec2(floor(vUV.x * 46.0), 2.0)) : 1.0;
      shade = metal * board * (0.5 + 0.5 * lit) * 0.7;
    } else {
      // The face. The figure stands up from the shoulder of the piece, and is inked: black where the
      // puzzle printed it, the pencil's blue where the reader set it, magenta where it does not fit.
      // The roller, when the proof is pulled, inks them all black.
      vec2 at = vec2(vUV.x, 1.0 - vUV.y);
      float cover = 0.0;
      float thrown = 0.0;
      if (uGlyph.x >= 0.0) {
        cover = texture(uFaces, uGlyph.xy + at * uGlyph.zw).a;
        // The figure's shadow on the shoulder, away from the lamp.
        thrown = texture(uFaces, uGlyph.xy + clamp(at + vec2(-0.022, -0.034), 0.0, 1.0) * uGlyph.zw).a;
      }
      float raised = smoothstep(0.38, 0.56, cover);
      float rolled = step(vPlace.x, uInked);
      vec3 shoulder = metal * (0.78 + 0.22 * lit) * (1.0 - 0.34 * smoothstep(0.3, 0.6, thrown)) + lamp * 0.05;
      vec3 black = vec3(0.03, 0.028, 0.027);
      vec3 ink = mix(mix(CYAN * 0.82, black, uState.x), MAGENTA * 0.9, uState.y);
      ink = mix(ink, black, rolled);
      vec3 face = ink + lamp * 0.16;
      // The edge of the figure catches the light.
      float rim = smoothstep(0.26, 0.4, cover) * (1.0 - smoothstep(0.44, 0.6, cover));
      shade = mix(shoulder, face, raised) + rim * 0.2;
      shade += metal * 0.07 * uState.w * (1.0 - raised);
      // The bevel round the face of the piece.
      vec2 from = abs(vUV - 0.5);
      shade *= 1.0 - 0.3 * smoothstep(0.455, 0.5, max(from.x, from.y));
    }
    // The square the reader is on is ringed.
    if (top && uState.z > 0.5) {
      vec2 from = abs(vUV - 0.5);
      float ring = smoothstep(0.38, 0.41, max(from.x, from.y));
      shade = mix(shade, CYAN * 1.25, ring);
    }
    shade *= 0.55 + 0.45 * pool;
  } else if (uKind == 4) {
    // The proof. Its printed side is the one that is turned to the reader at the end.
    bool printed = dot(normal, toEye) > 0.0;
    vec3 sheet = printed ? texture(uPrint, vec2(vUV.x, 1.0 - vUV.y)).rgb : vec3(0.9, 0.885, 0.86);
    float light = 0.55 + 0.45 * abs(dot(normal, LIGHT));
    shade = sheet * mix(light * (0.6 + 0.4 * pool), 1.0, uState.x);
  } else {
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 2.0);
    shade = vec3(0.03, 0.028, 0.027) + lamp * 0.22 + edge * 0.05;
  }
  colour = vec4(shade, clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`;
