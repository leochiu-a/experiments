import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";

// Wind in the flowers. Each branch is one flat picture; a shader moves its pixels by slow noise, more
// the further they are from where the branch leaves the edge of the page. A browser keeps few WebGL
// contexts alive, so all branches share one, and each has a plain canvas the result is copied to.
// Without WebGL the pictures stay as they are.

/** Where each branch is held, as shares of its picture from the top left. */
const HELD: Record<string, [number, number]> = {
  1: [0, 0.1],
  2: [1, 0.35],
  3: [0.4, 0],
  4: [0.65, 0],
  5: [0.1, 1],
  6: [0.85, 1],
  7: [0.5, 0],
};
const MOST = 900;

const VERTEX = `#version 300 es
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
  at = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec2 held;
uniform float time;
in vec2 at;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
             mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y) - 0.5;
}
void main() {
  vec2 p = vec2(at.x, 1.0 - at.y);
  float loose = smoothstep(0.0, 1.0, distance(p, held));
  // A gust that moves the whole branch, and leaves that tremble on their own.
  vec2 gust = vec2(noise(vec2(time * 0.35, 3.0) + p * 0.8), noise(vec2(time * 0.3, 9.0) + p * 0.8));
  vec2 leaf = vec2(noise(p * 9.0 + time * 0.9), noise(p * 9.0 + 40.0 - time * 0.8));
  color = texture(picture, p + loose * (gust * 0.05 + leaf * 0.009));
}`;

type Branch = {
  box: HTMLElement;
  image: HTMLImageElement;
  context?: CanvasRenderingContext2D;
  texture?: WebGLTexture;
  visible: boolean;
  phase: number;
};

function start() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const [held, time] = [gl.getUniformLocation(program, "held"), gl.getUniformLocation(program, "time")];

  const upload = (image: HTMLImageElement) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  };
  const draw = (branch: Branch, now: number) => {
    const { context, texture, box } = branch;
    if (!context || !texture || gl.isContextLost()) return false;
    const size = context.canvas.width;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    gl.viewport(0, 0, size, size);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2fv(held, HELD[box.dataset.sway ?? 1]);
    gl.uniform1f(time, now + branch.phase);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    context.clearRect(0, 0, size, size);
    context.drawImage(canvas, 0, 0);
    return true;
  };
  return { gl, upload, draw };
}

let wind: ReturnType<typeof start>;

export function sway(root: Element) {
  const boxes = [...root.querySelectorAll<HTMLElement>("[data-sway]")];
  if (!motionOn() || !boxes.length) return () => {};
  wind ??= start();
  if (!wind) return () => {};
  const { gl, upload, draw } = wind;

  const branches: Branch[] = boxes.map((box, i) => ({
    box,
    image: box.querySelector("img") as HTMLImageElement,
    visible: false,
    phase: i * 17,
  }));
  const view = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const branch = branches.find(({ box }) => box === target);
        if (branch) branch.visible = isIntersecting;
      }
    },
    { rootMargin: "10%" },
  );
  for (const { box } of branches) view.observe(box);

  // The wind is slow: every other frame is enough.
  let skip = false;
  const tick = (now: number) => {
    skip = !skip;
    if (skip) return;
    for (const branch of branches) {
      if (!branch.visible || !branch.image.complete || !branch.image.naturalWidth) continue;
      if (!branch.context) {
        const canvas = document.createElement("canvas");
        const size = branch.box.offsetWidth * Math.min(2, devicePixelRatio);
        canvas.width = canvas.height = Math.min(MOST, Math.round(size));
        branch.context = canvas.getContext("2d") ?? undefined;
        branch.texture = upload(branch.image);
        if (!draw(branch, now)) continue;
        branch.box.append(canvas);
        branch.image.style.visibility = "hidden";
      } else if (!draw(branch, now)) {
        branch.image.style.visibility = "";
        branch.context.canvas.remove();
      }
    }
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    view.disconnect();
    for (const { texture, context, image } of branches) {
      if (texture) gl.deleteTexture(texture);
      context?.canvas.remove();
      image.style.visibility = "";
    }
  };
}
