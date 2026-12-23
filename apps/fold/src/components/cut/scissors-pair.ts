// A pair of editor's scissors drawn in WebGL2: two steel blades with black enamel bows, turned on a screw.
// Ported from the original bundle (`He`, `Ue`, `We`, `Ge`, `Ke`).

const VERTEX = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in float aKind;
uniform float uTurn;   // how far this half is turned on the screw
uniform mat3 uTilt;    // how the pair is held
uniform vec2 uScale;   // what one of its own units is on the picture
uniform vec2 uScrew;   // where the screw is on the picture
uniform float uOff;    // how far off the eye is
out vec3 vNormal;
out vec3 vPlace;
out vec3 vOwn;
out float vKind;
void main() {
  float c = cos(uTurn);
  float s = sin(uTurn);
  vec3 place = vec3(c * aPosition.x - s * aPosition.y, s * aPosition.x + c * aPosition.y, aPosition.z);
  vec3 normal = vec3(c * aNormal.x - s * aNormal.y, s * aNormal.x + c * aNormal.y, aNormal.z);
  vPlace = uTilt * place;
  vNormal = uTilt * normal;
  vOwn = aPosition;
  vKind = aKind;
  // What is nearer the eye is drawn larger.
  float w = 1.0 - vPlace.z / uOff;
  gl_Position = vec4((vPlace.xy * uScale + uScrew * w), -vPlace.z * 0.5 * w, w);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPlace;
in vec3 vOwn;
in float vKind;
uniform float uOff;
uniform vec3 uPaper;
uniform vec3 uInk;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = -normal;
  vec3 toEye = normalize(vec3(0.0, 0.0, uOff) - vPlace);
  vec3 seen = reflect(-toEye, normal);
  // The room it shows: a lamp overhead and a little behind, a long window to one side, and the paper under it.
  float lamp = smoothstep(0.62, 0.97, dot(seen, normalize(vec3(-0.22, 0.38, 0.9))));
  float window = smoothstep(0.16, 0.0, abs(seen.y + 0.34)) * smoothstep(-0.1, 0.5, seen.z);
  float under = smoothstep(0.2, -0.6, seen.z);
  float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
  vec3 shade;
  if (vKind < 0.5) {
    // Steel, ground along the blade.
    float brushed = (grain(vec2(floor(vOwn.y * 900.0), 3.0)) - 0.5) * 0.05;
    shade = vec3(0.4, 0.4, 0.42) + lamp * vec3(1.0, 0.97, 0.9) * 0.7 + window * 0.34 + under * uPaper * 0.3 + edge * 0.14 + brushed;
  } else {
    // Black enamel: it shows the lamp sharply and little else.
    float glint = smoothstep(0.86, 0.99, dot(seen, normalize(vec3(-0.22, 0.38, 0.9))));
    shade = uInk * (0.75 + 0.5 * clamp(normal.z, 0.0, 1.0)) + glint * vec3(1.0, 0.97, 0.9) * 0.85 + window * 0.1 + edge * 0.1;
  }
  colour = vec4(shade, 1.0);
}`;

type Vec3 = [number, number, number];
type Vertex = [position: Vec3, normal: Vec3];
/** Material of a vertex: 0 steel, 1 enamel. */
type Kind = 0 | 1;

/** Floats per vertex: position (3), normal (3), kind (1). */
const STRIDE = 7;
const BLADE_THICKNESS = 0.016;

/**
 * One half of the pair: a blade, its shank, and the bow at its end.
 * `side` mirrors the half across the blade line (1 upper, -1 lower); `depth` is where it sits on the screw.
 */
function halfGeometry(side: 1 | -1, depth: number): Float32Array {
  const floats: number[] = [];
  const vertex = ([position, normal]: Vertex, kind: Kind) =>
    floats.push(position[0], position[1] * side, position[2], normal[0], normal[1] * side, normal[2], kind);
  // Mirroring flips the winding; keep every triangle facing out.
  const triangle = (a: Vertex, b: Vertex, c: Vertex, kind: Kind) =>
    (side === 1 ? [a, b, c] : [a, c, b]).forEach((v) => vertex(v, kind));

  /** A flat slab of steel: the outline as a fan on top and bottom, and a wall around its edge. */
  const slab = (outline: [number, number][], topNormals: Vec3[]) => {
    const top = depth + BLADE_THICKNESS;
    for (let k = 1; k < outline.length - 1; k += 1) {
      const fan = [0, k, k + 1];
      const [a, b, c] = fan.map((at): Vertex => [[outline[at][0], outline[at][1], top], topNormals[at]]);
      triangle(a, b, c, 0);
      const [d, e, f] = fan.map((at): Vertex => [
        [outline[at][0], outline[at][1], depth],
        [0, 0, -1],
      ]);
      triangle(d, f, e, 0);
    }
    outline.forEach((from, k) => {
      const to = outline[(k + 1) % outline.length];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
      const normal: Vec3 = [(to[1] - from[1]) / length, -(to[0] - from[0]) / length, 0];
      const at = (point: [number, number], z: number): Vertex => [[point[0], point[1], z], normal];
      triangle(at(from, depth), at(to, depth), at(to, top), 0);
      triangle(at(from, depth), at(to, top), at(from, top), 0);
    });
  };

  const flat: Vec3 = [0, 0, 1];
  const bevel: Vec3 = [0, -0.55, 0.835];
  // The blade, ground to an edge along its lower side.
  slab(
    [
      [-0.06, 0],
      [0.64, 0],
      [0.3, 0.06],
      [-0.06, 0.075],
    ],
    [bevel, bevel, flat, flat],
  );
  // The shank, down to the bow.
  slab(
    [
      [-0.06, 0],
      [-0.06, 0.075],
      [-0.3, -0.045],
      [-0.3, -0.105],
    ],
    [flat, flat, flat, flat],
  );

  // The bow: an oval torus of enamel.
  const centre: Vec3 = [-0.395, -0.105, depth + BLADE_THICKNESS / 2];
  const ring = 0.098;
  const tube = 0.029;
  const bow = (around: number, across: number): Vertex => {
    const u = (around / 28) * Math.PI * 2;
    const v = (across / 10) * Math.PI * 2;
    return [
      [
        centre[0] + Math.cos(u) * (ring * 1.12 + tube * Math.cos(v)),
        centre[1] + Math.sin(u) * (ring + tube * Math.cos(v)),
        centre[2] + tube * Math.sin(v),
      ],
      [Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)],
    ];
  };
  for (let around = 0; around < 28; around += 1)
    for (let across = 0; across < 10; across += 1) {
      triangle(bow(around, across), bow(around + 1, across), bow(around + 1, across + 1), 1);
      triangle(bow(around, across), bow(around + 1, across + 1), bow(around, across + 1), 1);
    }
  return new Float32Array(floats);
}

/** The screw the halves turn on: a domed head over a short barrel. */
function screwGeometry(): Float32Array {
  const floats: number[] = [];
  const radius = 0.024;
  const height = 0.03;
  for (let k = 0; k < 20; k += 1) {
    const a = (k / 20) * Math.PI * 2;
    const b = ((k + 1) / 20) * Math.PI * 2;
    const from = [Math.cos(a) * radius, Math.sin(a) * radius];
    const to = [Math.cos(b) * radius, Math.sin(b) * radius];
    floats.push(
      0,
      0,
      0.034,
      0,
      0,
      1,
      0,
      from[0],
      from[1],
      height,
      from[0] * 8,
      from[1] * 8,
      0.98,
      0,
      to[0],
      to[1],
      height,
      to[0] * 8,
      to[1] * 8,
      0.98,
      0,
    );
    floats.push(
      from[0],
      from[1],
      -0.012,
      from[0],
      from[1],
      0,
      0,
      to[0],
      to[1],
      -0.012,
      to[0],
      to[1],
      0,
      0,
      to[0],
      to[1],
      height,
      to[0],
      to[1],
      0,
      0,
    );
    floats.push(
      from[0],
      from[1],
      -0.012,
      from[0],
      from[1],
      0,
      0,
      to[0],
      to[1],
      height,
      to[0],
      to[1],
      0,
      0,
      from[0],
      from[1],
      height,
      from[0],
      from[1],
      0,
      0,
    );
  }
  return new Float32Array(floats);
}

/** A CSS colour as linear 0–1 RGB, read through a 2D canvas. */
function rgbOf(colour: string, fallback: Vec3): Vec3 {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return fallback;
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

/** Column-major 3×3 product a·b, as the original computes it. */
function multiply(a: number[], b: number[]): number[] {
  const out: number[] = Array(9).fill(0);
  for (let column = 0; column < 3; column += 1)
    for (let row = 0; row < 3; row += 1)
      for (let k = 0; k < 3; k += 1) out[column * 3 + row] += a[k * 3 + row] * b[column * 3 + k];
  return out;
}

const LEAN = 0.3;
const PITCH = 0.2;

/** How the pair is held: turned by `turn` in the page, leaned and pitched a little towards the eye. */
function tiltMatrix(turn: number): Float32Array {
  const [ct, st] = [Math.cos(turn), Math.sin(turn)];
  const [cl, sl] = [Math.cos(LEAN), Math.sin(LEAN)];
  const [cp, sp] = [Math.cos(PITCH), Math.sin(PITCH)];
  const pitch = [1, 0, 0, 0, cp, sp, 0, -sp, cp];
  const lean = [cl, 0, -sl, 0, 1, 0, sl, 0, cl];
  const roll = [ct, st, 0, -st, ct, 0, 0, 0, 1];
  return new Float32Array(multiply(roll, multiply(lean, pitch)));
}

export type ScissorsPair = {
  canvas: HTMLCanvasElement;
  /** Length of the pair in CSS px. */
  long: number;
  /** Where the screw is on the canvas, in CSS px. */
  screw: { x: number; y: number };
  /** Draw the pair open by `open` radians and turned by `turn` radians in the page. */
  draw(open: number, turn?: number): void;
  destroy(): void;
};

/** Make a pair `long` CSS px long, or null when WebGL2 is not there. */
export function createScissorsPair(long: number): ScissorsPair | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const width = Math.round(long * 1.7);
  const height = Math.round(long * 1.15);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.setAttribute("aria-hidden", "true");

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("The scissors could not be made.", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);

  const mesh = (floats: Float32Array) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, floats, gl.STATIC_DRAW);
    for (const [name, size, offset] of [
      ["aPosition", 3, 0],
      ["aNormal", 3, 12],
      ["aKind", 1, 24],
    ] as const) {
      const location = gl.getAttribLocation(program, name);
      if (location < 0) continue;
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * 4, offset);
    }
    return { array, count: floats.length / STRIDE };
  };
  const upper = mesh(halfGeometry(1, 0.002));
  const lower = mesh(halfGeometry(-1, -0.016));
  const screwHead = mesh(screwGeometry());
  const paper = rgbOf(
    getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#eeeae3",
    [0.93, 0.92, 0.89],
  );
  const screw = { x: width * 0.44, y: height * 0.5 };

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform2f(uniform("uScale"), (long / width) * 2, (long / height) * 2);
  gl.uniform2f(uniform("uScrew"), (screw.x / width) * 2 - 1, 1 - (screw.y / height) * 2);
  gl.uniform1f(uniform("uOff"), 3.4);
  gl.uniform3fv(uniform("uPaper"), paper);
  gl.uniform3f(uniform("uInk"), 0.075, 0.07, 0.066);

  return {
    canvas,
    long,
    screw,
    draw(open, turn = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(uniform("uTilt"), false, tiltMatrix(turn));
      gl.uniform1f(uniform("uTurn"), -open / 2);
      gl.bindVertexArray(lower.array);
      gl.drawArrays(gl.TRIANGLES, 0, lower.count);
      gl.uniform1f(uniform("uTurn"), open / 2);
      gl.bindVertexArray(upper.array);
      gl.drawArrays(gl.TRIANGLES, 0, upper.count);
      gl.uniform1f(uniform("uTurn"), 0);
      gl.bindVertexArray(screwHead.array);
      gl.drawArrays(gl.TRIANGLES, 0, screwHead.count);
    },
    destroy() {
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
