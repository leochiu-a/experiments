// A pair of scissors in WebGL (bundle 3759–4089): two steel blades with black enamel bows, on a screw.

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

type Point3 = [number, number, number];
type Vertex = [Point3, Point3];

/** One half of the pair: a blade (mirrored by `side`) at depth `z`, and its bow. Seven floats a vertex. */
function half(side: number, z: number) {
  const data: number[] = [];
  const thick = 0.016;
  const put = (place: Point3, normal: Point3, kind: number) =>
    data.push(place[0], place[1] * side, place[2], normal[0], normal[1] * side, normal[2], kind);
  // Mirroring flips the winding, so the corners are taken the other way round.
  const triangle = (a: Vertex, b: Vertex, c: Vertex, kind: number) =>
    (side === 1 ? [a, b, c] : [a, c, b]).forEach(([place, normal]) => put(place, normal, kind));
  const slab = (outline: [number, number][], normals: Point3[]) => {
    const front = z + thick;
    for (let i = 1; i < outline.length - 1; i += 1) {
      const corners = [0, i, i + 1];
      const [a, b, c] = corners.map((k) => [[outline[k][0], outline[k][1], front], normals[k]] as Vertex);
      triangle(a, b, c, 0);
      const [d, e, f] = corners.map(
        (k) =>
          [
            [outline[k][0], outline[k][1], z],
            [0, 0, -1],
          ] as Vertex,
      );
      triangle(d, f, e, 0);
    }
    outline.forEach((point, k) => {
      const next = outline[(k + 1) % outline.length];
      const length = Math.hypot(next[0] - point[0], next[1] - point[1]) || 1;
      const out: Point3 = [(next[1] - point[1]) / length, -(next[0] - point[0]) / length, 0];
      const at = (p: [number, number], depth: number): Vertex => [[p[0], p[1], depth], out];
      triangle(at(point, z), at(next, z), at(next, front), 0);
      triangle(at(point, z), at(next, front), at(point, front), 0);
    });
  };
  const up: Point3 = [0, 0, 1];
  const bevel: Point3 = [0, -0.55, 0.835];
  slab(
    [
      [-0.06, 0],
      [0.64, 0],
      [0.3, 0.06],
      [-0.06, 0.075],
    ],
    [bevel, bevel, up, up],
  );
  slab(
    [
      [-0.06, 0],
      [-0.06, 0.075],
      [-0.3, -0.045],
      [-0.3, -0.105],
    ],
    [up, up, up, up],
  );
  // The bow: a torus, a little oval.
  const centre: Point3 = [-0.395, -0.105, z + thick / 2];
  const ring = 0.098;
  const tube = 0.029;
  const torus = (around: number, across: number): Vertex => {
    const a = (around / 28) * Math.PI * 2;
    const b = (across / 10) * Math.PI * 2;
    const normal: Point3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
    return [
      [
        centre[0] + Math.cos(a) * (ring * 1.12 + tube * Math.cos(b)),
        centre[1] + Math.sin(a) * (ring + tube * Math.cos(b)),
        centre[2] + tube * Math.sin(b),
      ],
      normal,
    ];
  };
  for (let i = 0; i < 28; i += 1) {
    for (let j = 0; j < 10; j += 1) {
      triangle(torus(i, j), torus(i + 1, j), torus(i + 1, j + 1), 1);
      triangle(torus(i, j), torus(i + 1, j + 1), torus(i, j + 1), 1);
    }
  }
  return new Float32Array(data);
}

/** The screw that holds the halves together. */
function screw() {
  const data: number[] = [];
  const radius = 0.024;
  const head = 0.03;
  for (let i = 0; i < 20; i += 1) {
    const a0 = (i / 20) * Math.PI * 2;
    const a1 = ((i + 1) / 20) * Math.PI * 2;
    const p: Point3 = [Math.cos(a0) * radius, Math.sin(a0) * radius, 0];
    const q: Point3 = [Math.cos(a1) * radius, Math.sin(a1) * radius, 0];
    data.push(
      0,
      0,
      0.034,
      0,
      0,
      1,
      0,
      p[0],
      p[1],
      head,
      p[0] * 8,
      p[1] * 8,
      0.98,
      0,
      q[0],
      q[1],
      head,
      q[0] * 8,
      q[1] * 8,
      0.98,
      0,
    );
    data.push(
      p[0],
      p[1],
      -0.012,
      p[0],
      p[1],
      0,
      0,
      q[0],
      q[1],
      -0.012,
      q[0],
      q[1],
      0,
      0,
      q[0],
      q[1],
      head,
      q[0],
      q[1],
      0,
      0,
    );
    data.push(
      p[0],
      p[1],
      -0.012,
      p[0],
      p[1],
      0,
      0,
      q[0],
      q[1],
      head,
      q[0],
      q[1],
      0,
      0,
      p[0],
      p[1],
      head,
      p[0],
      p[1],
      0,
      0,
    );
  }
  return new Float32Array(data);
}

export type Scissors = {
  canvas: HTMLCanvasElement;
  long: number;
  screw: { x: number; y: number };
  draw: (open: number, tilt?: number) => void;
  destroy: () => void;
};

/** Makes a pair `long` CSS pixels long, on its own transparent canvas. */
export function makeScissors(long: number): Scissors | null {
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
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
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
  const at = (name: string) => gl.getUniformLocation(program, name);
  const mesh = (data: Float32Array) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    (
      [
        ["aPosition", 3, 0],
        ["aNormal", 3, 12],
        ["aKind", 1, 24],
      ] as const
    ).forEach(([name, size, offset]) => {
      const location = gl.getAttribLocation(program, name);
      if (location < 0) return;
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 28, offset);
    });
    return { array, count: data.length / 7 };
  };
  const upper = mesh(half(1, 0.002));
  const lower = mesh(half(-1, -0.016));
  const pin = mesh(screw());
  const paper = (() => {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return [0.93, 0.92, 0.89];
    ctx.fillStyle =
      getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#eeeae3";
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  })();
  const screwAt = { x: width * 0.44, y: height * 0.5 };
  const yaw = 0.3;
  const pitch = 0.2;
  const tiltMatrix = (roll: number) => {
    const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
    const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
    const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
    const aboutX = [1, 0, 0, 0, cp, sp, 0, -sp, cp];
    const aboutY = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
    const aboutZ = [cr, sr, 0, -sr, cr, 0, 0, 0, 1];
    const multiply = (a: number[], b: number[]) => {
      const out = Array<number>(9).fill(0);
      for (let column = 0; column < 3; column += 1)
        for (let row = 0; row < 3; row += 1)
          for (let k = 0; k < 3; k += 1) out[column * 3 + row] += a[k * 3 + row] * b[column * 3 + k];
      return out;
    };
    return new Float32Array(multiply(aboutZ, multiply(aboutY, aboutX)));
  };
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform2f(at("uScale"), (long / width) * 2, (long / height) * 2);
  gl.uniform2f(at("uScrew"), (screwAt.x / width) * 2 - 1, 1 - (screwAt.y / height) * 2);
  gl.uniform1f(at("uOff"), 3.4);
  gl.uniform3fv(at("uPaper"), paper);
  gl.uniform3f(at("uInk"), 0.075, 0.07, 0.066);
  return {
    canvas,
    long,
    screw: screwAt,
    draw(open, tilt = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(at("uTilt"), false, tiltMatrix(tilt));
      gl.uniform1f(at("uTurn"), -open / 2);
      gl.bindVertexArray(lower.array);
      gl.drawArrays(gl.TRIANGLES, 0, lower.count);
      gl.uniform1f(at("uTurn"), open / 2);
      gl.bindVertexArray(upper.array);
      gl.drawArrays(gl.TRIANGLES, 0, upper.count);
      gl.uniform1f(at("uTurn"), 0);
      gl.bindVertexArray(pin.array);
      gl.drawArrays(gl.TRIANGLES, 0, pin.count);
    },
    destroy() {
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
