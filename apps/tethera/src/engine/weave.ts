import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { type SpriteName, SPRITES } from "@/lib/sprites";
import { type Colour, COLOURS, type Layer, SCENES, type SceneName } from "@/lib/scenes";
import { gsap } from "./gsap";

// Pictures made of upright threads. A scene is a canvas with a few layers on it; a layer is a sprite of
// one light value per cell (lib/sprites.ts), and every cell is drawn as one bar as wide as it is light.
// `black` and `white` say which light is no bar and which is a full one; tweening them on scroll is what
// makes a hill fill up or a moon flood the page. One WebGL context draws every scene and copies it out.

const VERTEX = `#version 300 es
in vec2 at; uniform vec4 box; uniform vec2 page; out vec2 uv;
void main() {
  uv = at;
  vec2 p = (box.xy + at * box.zw) / page * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0, 1);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 colour;
uniform sampler2D cells; uniform vec2 size; uniform vec2 sheet; uniform vec2 frames; uniform float between;
uniform float black; uniform float white; uniform vec3 ink; uniform vec4 paper; uniform float flip;
vec2 cell(float frame, ivec2 at) {
  ivec2 to = ivec2(int(mod(frame, sheet.x)), int(frame / sheet.x)) * ivec2(size) + at;
  int down = int(sheet.y * size.y);
  return vec2(texelFetch(cells, to, 0).r, texelFetch(cells, to + ivec2(0, down), 0).r);
}
void main() {
  vec2 p = vec2(flip > 0.5 ? 1.0 - uv.x : uv.x, uv.y) * size;
  ivec2 at = ivec2(min(p, size - 1.0));
  vec2 v = mix(cell(frames.x, at), cell(frames.y, at), between);
  if (v.y < 0.4) discard;
  float tone = clamp((v.x - black) / (white - black), 0.0, 1.0);
  float edge = abs(fract(p.x) - 0.5) - tone * 0.5;
  float soft = fwidth(p.x) * 0.5;
  // Both neighbours of a full cell are full: no hairline between them.
  float bar = tone >= 0.985 ? 1.0 : 1.0 - smoothstep(-soft, soft, edge);
  if (tone <= 0.012) bar = 0.0;
  float a = mix(paper.a, 1.0, bar);
  colour = vec4(mix(paper.rgb, ink, bar) * a, a);
}`;

type Loom = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  at: (name: string) => WebGLUniformLocation | null;
};
let loom: Loom | null | undefined;

function makeLoom(): Loom | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const found = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    canvas,
    at: (name) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
      return found.get(name) ?? null;
    },
  };
}

type Sheet = { texture?: WebGLTexture };
const sheets = new Map<SpriteName, Sheet>();

function sheet(name: SpriteName, { gl }: Loom) {
  const known = sheets.get(name);
  if (known) return known;
  const made: Sheet = {};
  sheets.set(name, made);
  const image = new Image();
  image.src = href(`/weave/${name}.webp`);
  void image.decode().then(
    () => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      made.texture = texture;
    },
    () => undefined,
  );
  return made;
}

const rgb = (name: Colour) => {
  const hex = COLOURS[name];
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
};

function draw(canvas: HTMLCanvasElement, layers: Layer[], time: number) {
  if (!loom) return false;
  const { gl, at } = loom;
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return false;
  // Bars are wide; past one and a half pixels per point nothing more is seen of them.
  const k = Math.min(devicePixelRatio, 1.5);
  const [W, H] = [Math.round(w * k), Math.round(h * k)];
  if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
  if (loom.canvas.width < W) loom.canvas.width = W;
  if (loom.canvas.height < H) loom.canvas.height = H;
  const [full, tall] = [loom.canvas.width, loom.canvas.height];
  gl.viewport(0, tall - H, W, H);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, tall - H, W, H);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(at("page"), w, h);
  let whole = true;
  for (const layer of layers) {
    if (layer.off) continue;
    const { texture } = sheet(layer.sprite, loom);
    if (!texture) {
      whole = false;
      continue;
    }
    const { w: across, h: down, frames, cols, rows } = SPRITES[layer.sprite];
    const x = (layer.x / 100) * w;
    const y = (layer.y / 100) * h;
    const width = (layer.w / 100) * w;
    // A height is a share of the scene, or follows the width so that the drawing keeps its shape.
    const height = layer.ratio ? width * layer.ratio : ((layer.h ?? 100) / 100) * h;
    if (x > w || x + width < 0 || y > h || y + height < 0) continue;
    const run = layer.at ?? ((time * (layer.fps ?? 12)) / frames + (layer.phase ?? 0)) % 1;
    const f = layer.at === undefined ? run * frames : Math.min(run, 1) * (frames - 1);
    const from = Math.floor(f) % frames;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform4f(at("box"), x, y, width, height);
    gl.uniform2f(at("size"), across, down);
    gl.uniform2f(at("sheet"), cols, rows);
    gl.uniform2f(
      at("frames"),
      from,
      layer.at === undefined ? (from + 1) % frames : Math.min(from + 1, frames - 1),
    );
    gl.uniform1f(at("between"), f - Math.floor(f));
    gl.uniform1f(at("black"), layer.black);
    gl.uniform1f(at("white"), layer.white === layer.black ? layer.black + 0.001 : layer.white);
    gl.uniform3f(at("ink"), ...rgb(layer.ink));
    gl.uniform4f(at("paper"), ...rgb(layer.paper ?? layer.ink), layer.paper ? 1 : 0);
    gl.uniform1f(at("flip"), layer.flip ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const pen = canvas.getContext("2d");
  if (!pen || !full) return false;
  pen.clearRect(0, 0, W, H);
  pen.drawImage(loom.canvas, 0, 0, W, H, 0, 0, W, H);
  return whole;
}

/** The layers of each scene now on the page, for the timelines of engine/scenes.ts to tween. */
const live = new Map<HTMLCanvasElement, Layer[]>();
export const layersOf = (canvas: Element) => live.get(canvas as HTMLCanvasElement) ?? [];

/** Weaves every `canvas[data-scene]` under `root` while it is near the window. */
export function weave(root: ParentNode, wide: boolean) {
  loom ??= makeLoom();
  if (!loom) return () => {};
  const near = new Set<HTMLCanvasElement>();
  const still = new Set<HTMLCanvasElement>();
  const own = [...root.querySelectorAll<HTMLCanvasElement>("canvas[data-scene]")];
  const view = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        near[isIntersecting ? "add" : "delete"](target as HTMLCanvasElement);
    },
    { rootMargin: "150% 0px" },
  );
  for (const canvas of own) {
    const layers: Layer[] = SCENES[canvas.dataset.scene as SceneName](wide);
    // What would grow is grown.
    if (!motionOn()) for (const layer of layers) if (layer.at === 0) layer.at = 1;
    live.set(canvas, layers);
    view.observe(canvas);
  }
  // Without motion each scene is drawn once, as it stands half way through its loop.
  const frame = (time: number) => {
    for (const canvas of near) {
      const layers = live.get(canvas);
      if (!layers) continue;
      const { top, bottom } = canvas.getBoundingClientRect();
      if (top > innerHeight || bottom < 0) {
        // Not in sight yet: have its sprites here by the time it is.
        for (const { off, sprite } of layers) if (!off && loom) sheet(sprite, loom);
        continue;
      }
      if (motionOn()) draw(canvas, layers, time);
      else if (!still.has(canvas) && draw(canvas, layers, 0.5)) still.add(canvas);
    }
  };
  const redraw = () => still.clear();
  addEventListener("resize", redraw);
  gsap.ticker.add(frame);
  return () => {
    gsap.ticker.remove(frame);
    removeEventListener("resize", redraw);
    view.disconnect();
    for (const canvas of own) live.delete(canvas);
  };
}
/** Draws again what stands still: a control changed a layer (motion off). */
export const redrawStill = () => dispatchEvent(new Event("resize"));
