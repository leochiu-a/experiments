// The printing press in WebGL (bundle 2060–2824): a web of paper running over steel rollers in a
// dark room, printed from a plate (a canvas of the page), seen through a camera with depth of field.

import type { Vec3 } from "./motion-maths";

const SCENE_VERTEX = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aWeb;
uniform mat4 uView;
out vec3 vNormal;
out vec2 vWeb;
out vec3 vPlace;
void main() {
  vNormal = aNormal;
  vWeb = aWeb;
  vPlace = aPosition;
  gl_Position = uView * vec4(aPosition, 1.0);
}`;

const SCENE_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vWeb;
in vec3 vPlace;
uniform sampler2D uPlate;
uniform int uKind;        // 0 paper, 1 roller, 2 frame, 3 floor
uniform float uCopies;    // how many pages the plate carries, one above another
uniform float uOffset;    // where the web is, in copies
uniform float uOld;       // with two pages on the plate: the copy, counted down the web, that is the old page
uniform float uSmear;     // how far the paper moves in one exposure, in copies
uniform float uSoft;      // how much each reading of the plate is softened, in mip levels
uniform float uInk;       // 0 before the plate is ready, 1 when it prints at full strength
uniform float uFlat;      // 0 beside the press, 1 facing the paper
uniform float uDepth;     // where the machine fades into the room
uniform float uReach;     // the distance that counts as far, for focus
uniform float uSpin;      // how far the rollers have turned
uniform float uLoose;     // 1 for a copy cut from the web, whose back may be seen: it is bare paper
uniform vec3 uPaper;
uniform vec3 uRoom;
uniform vec3 uEye;
uniform vec3 uLamp;       // the pool of light over the machine: x, z, and its radius
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.3, 0.8, 0.52));

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(uEye - vPlace);
  float away = smoothstep(uDepth * 0.5, uDepth, -vPlace.z) * (1.0 - uFlat);
  vec2 fromLamp = (vPlace.xz - uLamp.xy) / uLamp.z;
  float pool = mix(0.2 + 0.8 * exp(-dot(fromLamp, fromLamp)), 1.0, uFlat);
  vec3 shade;

  if (uKind == 0) {
    // Sixteen readings along the web, spread over the distance it moved in one exposure.
    // A little noise hides the steps between them.
    float jitter = grain(gl_FragCoord.xy) - 0.5;
    vec3 sum = vec3(0.0);
    for (int tap = 0; tap < 16; tap++) {
      float along = (float(tap) + 0.5 + jitter) / 16.0 - 0.5;
      float copy = vWeb.y + uOffset + along * uSmear;
      // One page: it repeats down the web. Two: every copy is the new page, in the upper half of
      // the plate, but for the one being left, which is in the lower half. More than two: the whole
      // paper, a page to a copy, in order up the web, so the next page is the next one to come down.
      float down = uCopies < 1.5 ? copy
        : uCopies > 2.5 ? (mod(-floor(copy), uCopies) + fract(copy)) / uCopies
        : (floor(copy) == uOld ? 0.5 + fract(copy) * 0.5 : fract(copy) * 0.5);
      sum += texture(uPlate, vec2(vWeb.x, down), uSoft).rgb;
    }
    vec3 printed = mix(uPaper, sum / 16.0, uInk);
    // The back of a loose sheet has nothing printed on it. It is lit from its own side, and is
    // in the shade of the sheet.
    if (uLoose > 0.5 && dot(normal, toEye) < 0.0) {
      printed = uPaper * 0.7;
      normal = -normal;
    }
    float lit = 0.34 + 0.66 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    float sheen = pow(clamp(dot(normal, normalize(LIGHT + toEye)), 0.0, 1.0), 36.0) * 0.16;
    shade = printed * mix(lit * pool, 1.0, uFlat) + sheen * pool * (1.0 - uFlat);
  } else if (uKind == 1) {
    // Polished steel. It shows the room: two long lamps overhead, the dark, and the pale paper.
    vec3 seen = reflect(-toEye, normal);
    float lamps = smoothstep(0.5, 0.82, seen.y) * (0.55 + 0.45 * smoothstep(0.25, -0.25, abs(seen.x) - 0.45));
    lamps += 0.3 * smoothstep(0.07, 0.0, abs(seen.y - 0.28));
    float below = smoothstep(0.15, -0.7, seen.y) * 0.2;
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
    float brushed = (grain(vec2(floor(vPlace.x * 0.8), 7.0)) - 0.5) * 0.045;
    // One faint seam along each roller shows that it is turning.
    float round = fract(atan(normal.y, normal.z) / 6.2831853 + uSpin);
    float seam = smoothstep(0.012, 0.0, abs(round - 0.5)) * 0.1 * (1.0 - abs(normal.x));
    shade = vec3(0.04, 0.04, 0.043) + lamps * vec3(1.0, 0.95, 0.88) * 0.9 + below * uPaper + edge * 0.1 + brushed - seam;
    shade *= 0.35 + 0.65 * pool;
  } else if (uKind == 2) {
    float lit = 0.55 + 0.45 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    shade = vec3(0.085, 0.08, 0.076) * lit * (0.7 + 0.6 * vWeb.y) * (0.3 + 0.7 * pool);
  } else {
    // The floor: dark, with the lamp's pool on it.
    shade = uRoom * 1.3 + vec3(0.07, 0.062, 0.052) * exp(-dot(fromLamp, fromLamp) * 0.7);
    away = max(away, smoothstep(uDepth * 0.6, uDepth * 1.4, length(vPlace.xz)) * (1.0 - uFlat));
  }
  // The alpha carries how far away this is, for the camera's focus.
  colour = vec4(mix(shade, uRoom, away), clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`;

const LENS_VERTEX = `#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`;

const LENS_FRAGMENT = `#version 300 es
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

const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalise = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A view-projection matrix: a camera at `eye` looking at `target`, turned by `roll`. */
export function viewMatrix(
  eye: Vec3,
  target: Vec3,
  roll: number,
  fov: number,
  aspect: number,
  near: number,
  far: number,
) {
  const back = normalise(subtract(eye, target));
  const side = normalise(cross([0, 1, 0], back));
  const up0 = cross(back, side);
  const right: Vec3 = [
    side[0] * Math.cos(roll) + up0[0] * Math.sin(roll),
    side[1] * Math.cos(roll) + up0[1] * Math.sin(roll),
    side[2] * Math.cos(roll) + up0[2] * Math.sin(roll),
  ];
  const up = cross(back, right);
  const focal = 1 / Math.tan(fov / 2);
  const depthScale = (far + near) / (near - far);
  const depthShift = (2 * far * near) / (near - far);
  const view = [
    right[0],
    up[0],
    back[0],
    right[1],
    up[1],
    back[1],
    right[2],
    up[2],
    back[2],
    -dot(right, eye),
    -dot(up, eye),
    -dot(back, eye),
  ];
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    const x = view[column * 3];
    const y = view[column * 3 + 1];
    const z = view[column * 3 + 2];
    out[column * 4] = (focal / aspect) * x;
    out[column * 4 + 1] = focal * y;
    out[column * 4 + 2] = depthScale * z + (column === 3 ? depthShift : 0);
    out[column * 4 + 3] = -z;
  }
  return out;
}

export type Shot = {
  eye: Vec3;
  target: Vec3;
  roll: number;
  fov: number;
  offset: number;
  speed: number;
  shutter: number;
  ink: number;
  flat: number;
  light?: number;
  focus: Vec3;
  aperture: number;
  time: number;
  /** With a loose copy cut from the web: how far it is cut (0–1) and how far its lower half is folded up. */
  cut?: number;
  fold?: number;
  old?: number;
  lamp?: number;
};

export const cameraMatrix = (
  press: { width: number; height: number; facing: number },
  shot: Pick<Shot, "eye" | "target" | "roll" | "fov">,
) =>
  viewMatrix(
    shot.eye,
    shot.target,
    shot.roll,
    shot.fov,
    press.width / press.height,
    press.facing * 0.02,
    press.facing * 14,
  );

type Part = { kind: number; first: number; count: number };
export type Machine = {
  unit: number;
  deck: number;
  far: number;
  radius: number;
  second?: { y: number; z: number; copies: number };
};

/** The geometry of the press: the web's path over the rollers, the rollers, the frames and the floor. */
function buildMachine(width: number, height: number, copy: number, webLength: number, copies = 0) {
  const over = height * 0.2;
  const radius = Math.max(34, height * 0.075);
  const unit = Math.min(height, width * 1.3);
  const depth = unit * 4;
  const far = unit * 2.5;
  const low = -copy / 2 - over;
  const high = copy / 2 + over;
  const deck = high + radius;
  const data: number[] = [];
  const parts: Part[] = [];
  const vertex = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
  ) => data.push(x, y, z, nx, ny, nz, u, v);
  let first = 0;
  const part = (kind: number) => {
    parts.push({ kind, first, count: data.length / 8 - first });
    first = data.length / 8;
  };
  type WebPoint = { y: number; z: number; ny: number; nz: number; along: number };
  const web: WebPoint[] = [];
  const quarter = (radius * Math.PI) / 2;
  const top = -over / webLength;
  const start = top - (quarter + far - radius * 2) / webLength;
  const run = unit * 4;
  web.push({ y: deck + radius + run, z: -far, ny: 0, nz: 1, along: start - (quarter + run) / webLength });
  for (let i = 0; i <= 16; i += 1) {
    const angle = Math.PI + (Math.PI / 2) * (i / 16);
    web.push({
      y: deck + radius + radius * Math.sin(angle),
      z: -far + radius + radius * Math.cos(angle),
      ny: -Math.sin(angle),
      nz: -Math.cos(angle),
      along: start - (quarter * (1 - i / 16)) / webLength,
    });
  }
  for (let i = 0; i <= 16; i += 1) {
    const angle = (Math.PI / 2) * (1 - i / 16);
    web.push({
      y: high + radius * Math.sin(angle),
      z: -radius + radius * Math.cos(angle),
      ny: Math.sin(angle),
      nz: Math.cos(angle),
      along: top - (quarter * (1 - i / 16)) / webLength,
    });
  }
  const below = (copy + over) / webLength;
  let secondLow = low;
  let second: Machine["second"];
  let drop = 0;
  if (copies > 0) {
    // A second deck: the web turns down and back under, to a second face lower and nearer.
    drop = copies * webLength - copy - over * 2 - quarter * 2;
    const forward = drop + radius * 2;
    for (let i = 0; i <= 16; i += 1) {
      const angle = (Math.PI / 2) * (i / 16);
      web.push({
        y: low - radius * Math.sin(angle),
        z: radius - radius * Math.cos(angle),
        ny: Math.sin(angle),
        nz: Math.cos(angle),
        along: below + ((i / 16) * quarter) / webLength,
      });
    }
    for (let i = 0; i <= 16; i += 1) {
      const angle = (Math.PI / 2) * (1 - i / 16);
      web.push({
        y: low - radius * 2 + radius * Math.sin(angle),
        z: radius + drop + radius * Math.cos(angle),
        ny: Math.sin(angle),
        nz: Math.cos(angle),
        along: below + (quarter + drop + (i / 16) * quarter) / webLength,
      });
    }
    secondLow = low - radius * 2 - over * 2 - copy;
    const after = below + (quarter * 2 + drop + over * 2 + copy) / webLength;
    for (let i = 0; i <= 16; i += 1) {
      const angle = (i / 16) * -(Math.PI / 2);
      web.push({
        y: secondLow + radius * Math.sin(angle),
        z: forward - radius + radius * Math.cos(angle),
        ny: Math.sin(angle),
        nz: Math.cos(angle),
        along: after + ((i / 16) * quarter) / webLength,
      });
    }
    web.push({
      y: secondLow - radius,
      z: forward - height * 1.2,
      ny: -1,
      nz: 0,
      along: after + (quarter + height * 1.2 - radius) / webLength,
    });
    second = { y: low - radius * 2 - over - copy / 2, z: forward, copies };
  } else {
    for (let i = 0; i <= 16; i += 1) {
      const angle = (i / 16) * -(Math.PI / 2);
      web.push({
        y: low + radius * Math.sin(angle),
        z: -radius + radius * Math.cos(angle),
        ny: Math.sin(angle),
        nz: Math.cos(angle),
        along: below + ((i / 16) * quarter) / webLength,
      });
    }
    web.push({
      y: low - radius,
      z: -height * 1.2,
      ny: -1,
      nz: 0,
      along: below + (quarter + height * 1.2 - radius) / webLength,
    });
  }
  for (const point of web) {
    vertex(-width / 2, point.y, point.z, 0, point.ny, point.nz, 0, point.along);
    vertex(width / 2, point.y, point.z, 0, point.ny, point.nz, 1, point.along);
  }
  part(0);
  const reach = width / 2 + Math.max(40, width * 0.09);
  const roller = (y: number, z: number, r: number) => {
    for (let i = 0; i <= 40; i += 1) {
      const angle = (i / 40) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      vertex(-reach, y + r * sin, z + r * cos, 0, sin, cos, 0, 0);
      vertex(reach, y + r * sin, z + r * cos, 0, sin, cos, 1, 0);
    }
    part(1);
    for (const end of [-1, 1]) {
      for (let i = 0; i <= 20; i += 1) {
        for (const step of [i, 40 - i]) {
          const angle = (step / 40) * Math.PI * 2;
          vertex(end * reach, y + r * Math.sin(angle), z + r * Math.cos(angle), end, 0, 0, 0, 0);
        }
      }
      part(1);
    }
  };
  roller(high, -radius, radius - 1.5);
  if (second) {
    roller(low, radius, radius - 1.5);
    roller(low - radius * 2, radius + drop, radius - 1.5);
    roller(secondLow, second.z - radius, radius - 1.5);
    roller(low - radius * 2.62, radius + drop * 0.5, radius * 0.6);
  } else roller(low, -radius, radius - 1.5);
  roller(deck + radius, -far + radius, radius - 1.5);
  roller(deck - radius * 0.62, -far * 0.36, radius * 0.6);
  roller(deck - radius * 0.62, -far * 0.68, radius * 0.6);
  const quad = (corners: Vec3[], nx: number, ny: number, nz: number, kind = 2) => {
    corners.forEach(([x, y, z], i) => vertex(x, y, z, nx, ny, nz, i < 2 ? 0 : 1, i % 2));
    part(kind);
  };
  const frameDepth = Math.max(60, width * 0.12);
  const floor = secondLow - radius * 3;
  for (const side of [-1, 1]) {
    const x = side * reach;
    const outer = side * (reach + frameDepth);
    const tallest = deck + radius + run;
    if (second) {
      quad(
        [
          [x, floor, second.z - radius * 0.2],
          [x, low - radius * 1.3, second.z - radius * 0.2],
          [x, floor, -radius * 0.2],
          [x, low - radius * 1.3, -radius * 0.2],
        ],
        -side,
        0,
        0,
      );
    }
    quad(
      [
        [x, floor, -radius * 0.2],
        [x, deck - radius * 0.3, -radius * 0.2],
        [x, floor, -depth],
        [x, deck - radius * 0.3, -depth],
      ],
      -side,
      0,
      0,
    );
    quad(
      [
        [x, floor, -far + radius * 2.4],
        [x, tallest, -far + radius * 2.4],
        [outer, floor, -far + radius * 2.4],
        [outer, tallest, -far + radius * 2.4],
      ],
      0,
      0,
      1,
    );
    quad(
      [
        [x, floor, -far + radius * 2.4],
        [x, tallest, -far + radius * 2.4],
        [x, floor, -far - radius * 2],
        [x, tallest, -far - radius * 2],
      ],
      -side,
      0,
      0,
    );
  }
  const room = depth * 3;
  quad(
    [
      [-room, floor, room],
      [room, floor, room],
      [-room, floor, -room],
      [room, floor, -room],
    ],
    0,
    1,
    0,
    3,
  );
  return {
    data: new Float32Array(data),
    parts,
    depth,
    over,
    dims: { unit, deck, far, radius, second } satisfies Machine,
  };
}

/** A CSS colour as RGB in 0–1. */
export function colourToRgb(colour: string): Vec3 {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

const LOOSE_STEPS = 24;

export type Press = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  gap: number;
  copy: number;
  machine: Machine;
  fov: number;
  facing: number;
  /** The scale at which to draw a plate of `copies` pages, within the texture limits. */
  plateScale: (copies: number, limit?: number) => number;
  /** Puts a plate (a canvas of `copies` pages, one above another) on the press. */
  mount: (plate: HTMLCanvasElement, copies: number) => void;
  /** Redraws part of the plate (and its two smaller mip levels). */
  patch: (canvas: HTMLCanvasElement, x: number, y: number) => void;
  render: (shot: Shot) => void;
  destroy: () => void;
};

/**
 * Builds the press. With `tall`, a copy is two screens long (a whole sheet, folded at the middle);
 * `height` defaults to the window's; `copies` > 0 adds a second deck that far down the web.
 */
export function createPress(tall = false, height?: number, copies = 0): Press | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const width = window.innerWidth;
  const screen = height ?? window.innerHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const copy = tall ? screen * 2 : screen;
  const webLength = copy + 40;
  canvas.className = "press";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(screen * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${screen}px`;
  const program = (vertexSource: string, fragmentSource: string) => {
    const linked = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(linked, shader);
    }
    gl.linkProgram(linked);
    if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
      console.warn("The press could not be built.", gl.getProgramInfoLog(linked));
      return null;
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    return {
      program: linked,
      at(name: string) {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(linked, name));
        return locations.get(name) ?? null;
      },
    };
  };
  const scene = program(SCENE_VERTEX, SCENE_FRAGMENT);
  const lens = program(LENS_VERTEX, LENS_FRAGMENT);
  if (!scene || !lens) return null;
  const machine = buildMachine(width, screen, copy, webLength, copies);
  const machineArray = gl.createVertexArray();
  gl.bindVertexArray(machineArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, machine.data, gl.STATIC_DRAW);
  const attribute = (name: string, size: number, offset: number) => {
    const location = gl.getAttribLocation(scene.program, name);
    if (location < 0) return;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset);
  };
  attribute("aPosition", 3, 0);
  attribute("aNormal", 3, 12);
  attribute("aWeb", 2, 24);

  // The loose copy: cut from the web below the deck, its lower half folding up over a curve.
  const loose = new Float32Array(496);
  const looseArray = gl.createVertexArray();
  gl.bindVertexArray(looseArray);
  const looseBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, looseBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, loose.byteLength, gl.DYNAMIC_DRAW);
  attribute("aPosition", 3, 0);
  attribute("aNormal", 3, 12);
  attribute("aWeb", 2, 24);
  const buildLoose = (cut: number, fold: number) => {
    let index = 0;
    const vertex = (
      x: number,
      y: number,
      z: number,
      nx: number,
      ny: number,
      nz: number,
      u: number,
      along: number,
    ) => {
      loose.set([x, y, z, nx, ny, nz, u, along / webLength], index);
      index += 8;
    };
    const half = copy / 2;
    const strip = (from: number, to: number, alongFrom: number, alongTo: number) => {
      vertex(-width / 2, from, 0, 0, 0, 1, 0, alongFrom);
      vertex(width / 2, from, 0, 0, 0, 1, 1, alongFrom);
      vertex(-width / 2, to, 0, 0, 0, 1, 0, alongTo);
      vertex(width / 2, to, 0, 0, 0, 1, 1, alongTo);
    };
    strip(half, 0, 0, half);
    strip(half + machine.over, half + machine.over * cut, -machine.over, -machine.over * cut);
    strip(
      -half - 40 - machine.over * cut,
      -half - machine.over,
      copy + 40 + machine.over * cut,
      copy + machine.over,
    );
    let y = 0;
    let z = 0;
    const step = half / LOOSE_STEPS;
    for (let i = 0; i <= LOOSE_STEPS; i += 1) {
      const t = i / LOOSE_STEPS;
      const angle = fold * (0.9 + 0.2 * t);
      if (i > 0) {
        const mid = fold * (0.9 + 0.2 * (t - 0.5 / LOOSE_STEPS));
        y -= step * Math.cos(mid);
        z -= step * Math.sin(mid);
      }
      vertex(-width / 2, y, z, 0, -Math.sin(angle), Math.cos(angle), 0, half + half * t);
      vertex(width / 2, y, z, 0, -Math.sin(angle), Math.cos(angle), 1, half + half * t);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, looseBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, loose);
  };

  const triangleArray = gl.createVertexArray();
  gl.bindVertexArray(triangleArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(lens.program, "aCorner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const sceneTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const depthBuffer = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, canvas.width, canvas.height);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;

  const paper = colourToRgb(
    getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#eeeae3",
  );
  const room: Vec3 = [0.05, 0.047, 0.045];
  const fov = (30 * Math.PI) / 180;
  const facing = screen / 2 / Math.tan(fov / 2);
  const reach = facing * 5;
  const plate = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, plate);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([...paper.map((value) => Math.round(value * 255)), 255]),
  );
  let plateCopies = 1;
  let plateHeight = 1;
  const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const mipCanvases = new WeakMap<HTMLCanvasElement, [HTMLCanvasElement, HTMLCanvasElement]>();
  const spareCanvases = new Set<HTMLCanvasElement>();

  return {
    canvas,
    width,
    height: screen,
    gap: 40,
    copy,
    machine: machine.dims,
    fov,
    facing,
    plateScale: (count, limit = 4096) => {
      const most = Math.min(limit, maxTexture);
      return Math.min(ratio, most / width, most / (count * webLength));
    },
    mount(image, count) {
      plateCopies = count;
      plateHeight = image.height;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, plate);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      const anisotropic = gl.getExtension("EXT_texture_filter_anisotropic");
      if (anisotropic) {
        gl.texParameterf(
          gl.TEXTURE_2D,
          anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        );
      }
    },
    patch(image, x, y) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, plate);
      let source: HTMLCanvasElement = image;
      let mips = mipCanvases.get(image);
      if (!mips) {
        mips = [document.createElement("canvas"), document.createElement("canvas")];
        mips.forEach((mip) => spareCanvases.add(mip));
        mipCanvases.set(image, mips);
      }
      for (let level = 0; level < 3; level += 1) {
        if (level > 0) {
          const mip = mips[level - 1];
          const w = Math.max(1, image.width >> level);
          const h = Math.max(1, image.height >> level);
          if (mip.width !== w) mip.width = w;
          if (mip.height !== h) mip.height = h;
          const mipCtx = mip.getContext("2d")!;
          mipCtx.globalCompositeOperation = "copy";
          mipCtx.drawImage(source, 0, 0, w, h);
          source = mip;
        }
        gl.texSubImage2D(gl.TEXTURE_2D, level, x >> level, y >> level, gl.RGBA, gl.UNSIGNED_BYTE, source);
      }
    },
    render(shot) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(room[0], room[1], room[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(scene.program);
      gl.bindVertexArray(machineArray);
      gl.uniformMatrix4fv(scene.at("uView"), false, cameraMatrix({ width, height: screen, facing }, shot));
      gl.uniform3fv(scene.at("uEye"), shot.eye);
      gl.uniform3fv(scene.at("uPaper"), paper);
      gl.uniform3fv(scene.at("uRoom"), room);
      gl.uniform3f(
        scene.at("uLamp"),
        0,
        -machine.dims.unit * 0.5 + (shot.lamp ?? 0),
        machine.dims.unit * 2.2,
      );
      gl.uniform1f(scene.at("uDepth"), machine.depth);
      gl.uniform1f(scene.at("uReach"), reach);
      gl.uniform1f(scene.at("uFlat"), shot.light ?? shot.flat);
      gl.uniform1f(scene.at("uCopies"), plateCopies);
      gl.uniform1f(scene.at("uOffset"), plateCopies > 1 ? shot.offset : shot.offset % 1);
      gl.uniform1f(scene.at("uOld"), shot.old ?? -1);
      const smear = shot.speed * shot.shutter;
      gl.uniform1f(scene.at("uSmear"), smear);
      const pixelsPerTap = (smear / 16 / plateCopies) * plateHeight;
      gl.uniform1f(scene.at("uSoft"), pixelsPerTap > 1 ? Math.log2(pixelsPerTap) * 0.6 : 0);
      gl.uniform1f(scene.at("uInk"), shot.ink);
      gl.uniform1f(scene.at("uSpin"), shot.time * 4e-4 * shot.speed);
      gl.uniform1i(scene.at("uPlate"), 0);
      gl.uniform1f(scene.at("uLoose"), 0);
      for (const piece of machine.parts) {
        if (shot.cut !== undefined && piece.kind === 0) continue;
        gl.uniform1i(scene.at("uKind"), piece.kind);
        gl.drawArrays(gl.TRIANGLE_STRIP, piece.first, piece.count);
      }
      if (shot.cut !== undefined) {
        buildLoose(shot.cut, shot.fold ?? 0);
        gl.bindVertexArray(looseArray);
        gl.uniform1i(scene.at("uKind"), 0);
        gl.uniform1f(scene.at("uLoose"), 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.drawArrays(gl.TRIANGLE_STRIP, 4, 4);
        gl.drawArrays(gl.TRIANGLE_STRIP, 8, 4);
        gl.drawArrays(gl.TRIANGLE_STRIP, 12, 50);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(lens.program);
      gl.bindVertexArray(triangleArray);
      gl.uniform1i(lens.at("uScene"), 1);
      gl.uniform2f(lens.at("uSize"), canvas.width, canvas.height);
      gl.uniform1f(lens.at("uFocus"), Math.min(1, Math.hypot(...subtract(shot.eye, shot.focus)) / reach));
      gl.uniform1f(lens.at("uAperture"), shot.aperture * ratio);
      gl.uniform1f(lens.at("uFlat"), shot.flat);
      gl.uniform1f(lens.at("uTime"), (shot.time % 1000) * 0.37);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      canvas.remove();
      for (const spare of spareCanvases) {
        spare.width = 0;
        spare.height = 0;
      }
      spareCanvases.clear();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
