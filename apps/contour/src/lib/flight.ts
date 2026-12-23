// The Ridge Route flight (spec effect 7). The DOM map sheet becomes a WebGL plane exactly one
// viewport in size, the plane rises into terrain read from the same height field, the camera flies
// the trail, and everything returns flat so the last frame is the DOM map again.
//
// Built on gl2-stage (lifecycle, null on failure) and camera-path (Catmull-Rom keys). Returns
// null when WebGL2 or the shaders are unavailable; the caller then removes the gap.
import { cameraAlong, degrees, facingDistance, type CameraKey, type Vec3 } from "./camera-path";
import { createStage, textureScale, type Stage } from "./gl2-stage";
import { readPalette } from "./map-draw";
import { clamp01, smootherstep } from "./scroll-drive";
import { elevation, pointAlong, RIDGE_ROUTE, type View } from "./terrain";

/** Relief at full lift: the highest point on the sheet stands this share of the viewport height. */
const RELIEF = 0.22;
const FACING_FOV = 30;

/** Terrain lift and "look" (shading, fog, vignette) at progress p: rises 0.04–0.30, falls 0.80–0.96. */
export const liftAt = (p: number) => smootherstep((p - 0.04) / 0.26) * (1 - smootherstep((p - 0.8) / 0.16));
/** Share of the trail walked at progress p (0.30–0.80). */
export const walkedAt = (p: number) => clamp01((p - 0.3) / 0.5);

const VERTEX = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in float aHeight;
layout(location = 2) in vec2 aSlope;
layout(location = 3) in vec2 aUv;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float uLift;
uniform float uRelief;
out vec2 vUv;
out vec3 vNormal;
out vec3 vWorld;
void main() {
  vec3 world = vec3(aPos, aHeight * uRelief * uLift);
  vNormal = normalize(vec3(-aSlope * uLift, 1.0));
  vUv = aUv;
  vWorld = world;
  gl_Position = uProjection * uView * vec4(world, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vNormal;
in vec3 vWorld;
uniform sampler2D uMap;
uniform float uLook;
uniform vec3 uPaper;
uniform vec3 uEye;
uniform vec2 uFog;
uniform vec2 uResolution;
out vec4 colour;
void main() {
  vec3 base = texture(uMap, vUv).rgb;
  vec3 light = normalize(vec3(-0.55, 0.55, 0.65)); // sun in the north-west; plane y points north
  float lit = max(dot(normalize(vNormal), light), 0.0);
  // Lit slopes brighten only a little: paper is already near white, and clipping it reads as glare.
  float shade = clamp(1.0 + (lit - light.z) * uLook * (lit > light.z ? 0.35 : 1.15), 0.42, 1.06);
  vec3 tone = base * shade;
  float fog = smoothstep(uFog.x, uFog.y, distance(vWorld, uEye)) * uLook;
  tone = mix(tone, uPaper, fog);
  float edge = smoothstep(0.42, 0.95, length(gl_FragCoord.xy / uResolution - 0.5) * 1.35);
  tone *= 1.0 - edge * 0.22 * uLook;
  colour = vec4(tone, 1.0);
}`;

// ---------------------------------------------------------------------------------------------
// 4 × 4 column-major matrices, just the two the scene needs.

function perspective(fovY: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovY / 2);
  const range = 1 / (near - far);
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (near + far) * range,
    -1,
    0,
    0,
    2 * near * far * range,
    0,
  ]);
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalise = (a: Vec3): Vec3 => {
  const length = Math.hypot(...a) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** View matrix looking from eye to target; `roll` (radians) banks around the line of sight. */
function lookAt(eye: Vec3, target: Vec3, roll: number) {
  const forward = normalise(sub(eye, target)); // camera z points back toward the viewer
  // "Up" turns smoothly from north (+y, looking straight down at the sheet) to the sky (+z, looking
  // level). The camera always looks north-east along the route, so this never degenerates.
  const hint = normalise([0, forward[2], 1 - forward[2]]);
  let side = normalise(cross(hint, forward));
  let up = cross(forward, side);
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  [side, up] = [
    [side[0] * c + up[0] * s, side[1] * c + up[1] * s, side[2] * c + up[2] * s],
    [up[0] * c - side[0] * s, up[1] * c - side[1] * s, up[2] * c - side[2] * s],
  ];
  return new Float32Array([
    side[0],
    up[0],
    forward[0],
    0,
    side[1],
    up[1],
    forward[1],
    0,
    side[2],
    up[2],
    forward[2],
    0,
    -dot(side, eye),
    -dot(up, eye),
    -dot(forward, eye),
    1,
  ]);
}

// ---------------------------------------------------------------------------------------------

type Sheet = {
  w: number;
  h: number;
  /** Plane coordinates (CSS px, origin at the sheet centre, y north, z up) at full lift. */
  place: (point: { x: number; y: number }) => Vec3;
  keys: CameraKey[];
  vertexArray: WebGLVertexArrayObject;
  buffers: WebGLBuffer[];
  count: number;
};

/** The terrain mesh (≈ 40 000 vertices) and the camera keys for a w × h sheet. */
function buildSheet(gl: WebGL2RenderingContext, w: number, h: number, view: View): Sheet {
  const cell = Math.sqrt((w * h) / 40000);
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const heights = new Float32Array((cols + 1) * (rows + 1));
  let low = Infinity;
  let high = -Infinity;
  for (let row = 0; row <= rows; row += 1)
    for (let col = 0; col <= cols; col += 1) {
      const value = elevation({
        x: view.x0 + Math.min(w, col * cell) * view.scale,
        y: view.y0 + Math.min(h, row * cell) * view.scale,
      });
      heights[row * (cols + 1) + col] = value;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  const relief = RELIEF * h;
  const unit = (value: number) => (value - low) / (high - low);
  const at = (col: number, row: number) =>
    heights[Math.min(rows, Math.max(0, row)) * (cols + 1) + Math.min(cols, Math.max(0, col))];

  // Interleaved: position xy, height 0–1, slope (dz/dx, dz/dy at full lift), uv = 7 floats.
  const data = new Float32Array((cols + 1) * (rows + 1) * 7);
  for (let row = 0; row <= rows; row += 1)
    for (let col = 0; col <= cols; col += 1) {
      const x = Math.min(w, col * cell);
      const y = Math.min(h, row * cell);
      const i = (row * (cols + 1) + col) * 7;
      data[i] = x - w / 2;
      data[i + 1] = h / 2 - y;
      data[i + 2] = unit(at(col, row));
      data[i + 3] = (((at(col + 1, row) - at(col - 1, row)) / (high - low)) * relief) / (2 * cell);
      data[i + 4] = -(((at(col, row + 1) - at(col, row - 1)) / (high - low)) * relief) / (2 * cell);
      data[i + 5] = x / w;
      data[i + 6] = 1 - y / h; // the texture is uploaded flipped: canvas top is v = 1
    }
  const indices = new Uint32Array(cols * rows * 6);
  let n = 0;
  for (let row = 0; row < rows; row += 1)
    for (let col = 0; col < cols; col += 1) {
      const a = row * (cols + 1) + col;
      const b = a + cols + 1;
      indices.set([a, b, a + 1, a + 1, b, b + 1], n);
      n += 6;
    }

  const vertexArray = gl.createVertexArray();
  gl.bindVertexArray(vertexArray);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const stride = 7 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, stride, 8);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 2, gl.FLOAT, false, stride, 20);
  const elements = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  const place = ({ x, y }: { x: number; y: number }): Vec3 => [
    (x - view.x0) / view.scale - w / 2,
    h / 2 - (y - view.y0) / view.scale,
    unit(elevation({ x, y })) * relief,
  ];
  return {
    w,
    h,
    place,
    keys: cameraKeys(w, h, place),
    vertexArray: vertexArray!,
    buffers: [vertices!, elements!],
    count: indices.length,
  };
}

/** The camera holds the facing pose for p ≤ 0.04 and p ≥ 0.96; keys cover the moving part. */
const HOLD_START = 0.04;
const HOLD_END = 0.96;
/** Key position for scroll progress p. */
const keyAt = (p: number) => (p - HOLD_START) / (HOLD_END - HOLD_START);
/** Spline parameter for scroll progress p, clamped so the holds really hold. Catmull-Rom between
 * two equal keys still drifts toward the next key (0.5·(F − next)·t²(1 − t)), so duplicated keys
 * would not keep the camera still. */
export const cameraAt = (p: number) => clamp01(keyAt(p));

/**
 * Keys in screen units (spec "Flight scene phases"): facing at the hold ends, a tilted overview at
 * 0.17, the walk from trailhead to summit at 0.30–0.80, a rising swing back at 0.88.
 */
function cameraKeys(w: number, h: number, place: Sheet["place"]): CameraKey[] {
  const narrow = w < h;
  const facing: Omit<CameraKey, "at"> = {
    eye: [0, 0, facingDistance(h, degrees(FACING_FOV))],
    target: [0, 0, 0],
    fov: FACING_FOV,
    roll: 0,
  };
  const fov = narrow ? 46 : 36;
  const back = h * (narrow ? 0.34 : 0.3);
  // Higher above the trail as it climbs, so near the summit the camera looks across the range.
  const above = (f: number) => h * (0.17 + 0.12 * f);
  const along = (f: number) => place(pointAlong(RIDGE_ROUTE, Math.min(1, Math.max(0, f))));
  const heading = (f: number) => {
    const a = along(f - 0.05);
    const b = along(f + 0.05);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length] as const;
  };
  const walk = (f: number, at: number): CameraKey => {
    const point = along(f);
    const [dx, dy] = heading(Math.min(0.95, f));
    const ahead =
      f < 1 ? along(f + 0.1) : ([point[0] + dx * h * 0.4, point[1] + dy * h * 0.4, point[2]] as Vec3);
    // Bank into bends: the change of heading across the key, capped at ±6°.
    const [ax, ay] = heading(f - 0.06);
    const [bx, by] = heading(f + 0.06);
    const turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
    return {
      at: keyAt(at),
      eye: [point[0] - dx * back, point[1] - dy * back, point[2] + above(f)],
      target: [ahead[0], ahead[1], ahead[2] * 0.4],
      fov,
      roll: Math.max(-degrees(6), Math.min(degrees(6), -turn * 0.5)),
    };
  };
  // A ~35° tilt over the sheet's centre: relief half risen, paper visible past the far edge.
  const overview: CameraKey = {
    at: keyAt(0.17),
    eye: [0, -1.25 * h, 1.45 * h],
    target: [0, 0.05 * h, 0],
    fov: FACING_FOV,
    roll: 0,
  };
  const last = walk(1, 0.8);
  const swing: CameraKey = {
    at: keyAt(0.88),
    eye: [last.eye[0] * 0.45, last.eye[1] * 0.45 - h * 0.35, facing.eye[2] * 0.7],
    target: [last.target[0] * 0.3, last.target[1] * 0.3, 0],
    fov: (fov + FACING_FOV) / 2,
    roll: 0,
  };
  return [
    { at: 0, ...facing },
    overview,
    walk(0, 0.3),
    walk(0.25, 0.425),
    walk(0.5, 0.55),
    walk(0.75, 0.675),
    last,
    swing,
    { at: 1, ...facing },
  ];
}

// ---------------------------------------------------------------------------------------------

export type Flight = {
  /** Draw the frame for progress p (0–1). */
  render: (p: number) => void;
  /** The map canvas was redrawn: upload it again before the next frame. */
  mapChanged: () => void;
  resize: (w: number, h: number, view: View) => void;
  destroy: () => void;
};

export function createFlight(
  canvas: HTMLCanvasElement,
  map: HTMLCanvasElement,
  w: number,
  h: number,
  view: View,
  onLost: () => void,
): Flight | null {
  let stage: Stage | null = null;
  try {
    stage = createStage(
      canvas,
      w,
      h,
      { antialias: true, alpha: false, powerPreference: "high-performance" },
      onLost,
    );
  } catch {
    stage = null;
  }
  if (!stage) return null;
  const { gl } = stage;
  const program = stage.program(VERTEX, FRAGMENT);
  if (!program) {
    stage.destroy();
    return null;
  }

  let sheet = buildSheet(gl, w, h, view);
  let texture: WebGLTexture | undefined;
  let stale = true;
  // Rows of a texture upload are tightly packed; keep a scaled copy when the map is too large.
  let copy: HTMLCanvasElement | undefined;

  const upload = () => {
    if (!map.width || !map.height) return false;
    // textureScale works in CSS size; the map canvas is stored at map.width / sheet.w per CSS px.
    const scale = textureScale(gl, sheet.w, sheet.h) / (map.width / sheet.w);
    let source: HTMLCanvasElement = map;
    if (scale < 1) {
      copy ??= document.createElement("canvas");
      copy.width = Math.floor(map.width * scale);
      copy.height = Math.floor(map.height * scale);
      copy.getContext("2d")!.drawImage(map, 0, 0, copy.width, copy.height);
      source = copy;
    }
    texture = stage.texture(source, 0, texture);
    stale = false;
    return true;
  };

  const paper = (() => {
    const hex = readPalette().paper.replace("#", "");
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  })();

  const render = (p: number) => {
    if (stale && !upload()) return;
    const lift = liftAt(p);
    const pose = cameraAlong(sheet.keys, cameraAt(p));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(paper[0], paper[1], paper[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(program.program);
    const reach = facingDistance(sheet.h, degrees(FACING_FOV));
    gl.uniformMatrix4fv(
      program.at("uProjection"),
      false,
      perspective(degrees(pose.fov), sheet.w / sheet.h, reach * 0.02, reach * 6),
    );
    gl.uniformMatrix4fv(program.at("uView"), false, lookAt(pose.eye, pose.target, pose.roll));
    gl.uniform1f(program.at("uLift"), lift);
    gl.uniform1f(program.at("uRelief"), RELIEF * sheet.h);
    gl.uniform1f(program.at("uLook"), lift);
    gl.uniform3f(program.at("uPaper"), paper[0], paper[1], paper[2]);
    gl.uniform3f(program.at("uEye"), ...pose.eye);
    gl.uniform2f(program.at("uFog"), sheet.h * 0.55, sheet.h * 1.9);
    gl.uniform2f(program.at("uResolution"), canvas.width, canvas.height);
    gl.uniform1i(program.at("uMap"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture!);
    gl.bindVertexArray(sheet.vertexArray);
    gl.drawElements(gl.TRIANGLES, sheet.count, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  };

  const freeSheet = () => {
    gl.deleteVertexArray(sheet.vertexArray);
    for (const buffer of sheet.buffers) gl.deleteBuffer(buffer);
  };

  return {
    render,
    mapChanged: () => {
      stale = true;
    },
    resize: (width, height, next) => {
      stage.resize(width, height);
      freeSheet();
      sheet = buildSheet(gl, width, height, next);
      stale = true;
    },
    destroy: () => {
      freeSheet();
      if (texture) gl.deleteTexture(texture);
      gl.deleteProgram(program.program);
      if (copy) copy.width = copy.height = 0;
      stage.destroy();
    },
  };
}

/** HUD text at progress p: distance walked and the height there. */
export function hudAt(p: number) {
  const point = pointAlong(RIDGE_ROUTE, walkedAt(p));
  return { km: point.km, height: point.height };
}
