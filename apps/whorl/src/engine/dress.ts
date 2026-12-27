import { gsap } from "./gsap";
import { createStage, SCREEN_VERTEX } from "./gl2-stage";
import { LINES } from "./glsl";

// Two photographs from one camera, Otis bare and Otis dressed. Where the pointer has just been, the second shows.
//
// The trail is a small texture of heights. Each step lowers all of it by the same amount, pushes it about a little
// and stamps a cone from the last place of the pointer to the new one. The page cuts it at half height: a hard edge that
// draws in from the sides as the cone sinks, like something wet.

const TRAIL = `#version 300 es
precision highp float;
uniform sampler2D uOld; uniform vec2 uSize; uniform vec4 uStroke; uniform vec2 uReach; uniform float uTime, uSink;
out vec4 colour;
${LINES}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize, p = uv * vec2(uSize.x / uSize.y, 1.0);
  vec2 drift = vec2(noise(vec3(p * 3.2, uTime * 0.25)), noise(vec3(p * 3.2 + 17.0, uTime * 0.25)));
  float height = texture(uOld, uv + drift * vec2(0.0045, 0.0022)).r - uSink;
  vec2 a = uStroke.xy, b = uStroke.zw - a;
  float along = clamp(dot(p - a, b) / max(dot(b, b), 1e-7), 0.0, 1.0);
  height = max(height, uReach.y * (1.0 - distance(p, a + b * along) / uReach.x));
  colour = vec4(clamp(height, 0.0, 1.0));
}`;

const PAGE = `#version 300 es
precision highp float;
uniform sampler2D uBare, uKit, uGhost, uTrail;
uniform vec2 uSize; uniform vec4 uBox; uniform float uTime, uAll;
out vec4 colour;
${LINES}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize, p = uv * vec2(uSize.x / uSize.y, 1.0);
  // The heights come in 256 steps; the mean of five places makes their edge smooth again.
  vec2 near = 1.2 / vec2(textureSize(uTrail, 0));
  float height = texture(uTrail, uv).r * 0.2;
  for (int i = 0; i < 4; i++) height += texture(uTrail, uv + near * vec2(i % 2 * 2 - 1, i / 2 * 2 - 1)).r * 0.2;
  // Dressed for good: a ragged round opening from the middle of the head.
  vec2 middle = vec2(uSize.x / uSize.y * 0.5, 0.55);
  float wide = length(p - middle) + noise(vec3(p * 2.4, uTime * 0.2)) * 0.13;
  height = max(height, clamp((uAll * 1.95 - 0.25 - wide) * 2.0 + 0.5, 0.0, 1.0));
  float edge = max(fwidth(height), 0.002);
  float in_ = smoothstep(0.5 - edge, 0.5 + edge, height);

  vec4 page = vec4(0.07, 0.19, 0.16, 1.0) * (0.17 * lines(p, uTime) + 0.055 * in_);
  vec2 q = (uv - uBox.xy) / uBox.zw;
  vec4 bare = texture(uBare, q), kit = texture(uKit, q), ghost = texture(uGhost, q);
  float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
  // The outline of the kit passes over him from the crown down and back.
  float at = 0.55 + 0.62 * sin(uTime * 0.55);
  ghost *= smoothstep(0.2, 0.0, abs(q.y - at)) * (1.0 - in_) * 0.8;
  vec4 him = mix(bare, kit, in_) * inside;
  ghost *= inside;
  colour = him + page * (1.0 - him.a);
  colour = ghost + colour * (1.0 - ghost.a);
}`;

const loaded = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

/** `host` is the first screen's card. It holds the still pictures, whose place the canvas takes from the page. */
export async function dress(host: HTMLElement, signal: AbortSignal) {
  const still = host.querySelector<HTMLImageElement>("[data-bare]")!;
  const other = host.querySelector<HTMLImageElement>("[data-kit]")!;
  const [bare, kit, ghost] = await Promise.all([
    still.decode().then(() => loaded(still.currentSrc)),
    other.decode().then(() => loaded(other.currentSrc)),
    loaded(host.dataset.ghost!),
  ]);
  if (signal.aborted) return;
  const stage = createStage(host, host.clientWidth, host.clientHeight, { alpha: true, antialias: false }, 2);
  const trail = stage?.program(SCREEN_VERTEX, TRAIL);
  const page = stage?.program(SCREEN_VERTEX, PAGE);
  if (!stage || !trail || !page) return stage?.destroy();
  const { gl } = stage;
  stage.picture(bare, 0);
  stage.picture(kit, 1);
  stage.picture(ghost, 2);

  const pads = [3, 4].map((unit) => ({ unit, texture: stage.texture(unit), frame: gl.createFramebuffer() }));
  let small = [1, 1];
  const fit = () => {
    const [w, h] = [host.clientWidth, host.clientHeight];
    if (!w || !h) return;
    stage.resize(w, h);
    const scale = 560 / Math.max(w, h);
    small = [Math.round(w * scale), Math.round(h * scale)];
    for (const { unit, texture, frame } of pads) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, small[0], small[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  fit();
  const resize = new ResizeObserver(fit);
  resize.observe(host);

  // Places are in units of the card's height, y up.
  const hand = { x: 0, y: 0, at: -10 };
  const last = { x: 0, y: 0, on: false };
  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    hand.x = (event.clientX - box.left) / box.height;
    hand.y = 1 - (event.clientY - box.top) / box.height;
    hand.at = gsap.ticker.time;
  };
  addEventListener("pointermove", move, { passive: true });

  /** Left alone, the trail wanders over his face by itself, stroke by stroke. */
  const wander = (time: number) => {
    const beat = time * 0.42;
    const part = beat % 1;
    const n = Math.floor(beat);
    if (part > 0.62) return null;
    const way = n % 2 ? 1 - part / 0.62 : part / 0.62;
    const middle = host.clientWidth / host.clientHeight / 2;
    const reach = Math.min(0.46, middle * 1.1);
    return {
      x: middle + (way * 2 - 1) * reach,
      y: 0.55 + 0.24 * Math.sin(n * 2.4) + 0.1 * Math.sin(way * 5 + n),
    };
  };

  let shown = true;
  const watch = new IntersectionObserver(([entry]) => (shown = entry.isIntersecting));
  watch.observe(host);
  let all = host.dataset.dressed === "true" ? 1 : 0;
  let owed = 0;

  const step = (time: number) => {
    const free = time - hand.at > 1.4;
    const to = free ? wander(time) : hand;
    const jump = !to || !last.on || Math.hypot(to.x - last.x, to.y - last.y) > (free ? 0.3 : 0.9);
    const speed = !to || jump ? 0 : Math.hypot(to.x - last.x, to.y - last.y);
    const [from, into] = pads;
    gl.viewport(0, 0, small[0], small[1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into.frame);
    gl.useProgram(trail.program);
    gl.uniform1i(trail.at("uOld"), from.unit);
    gl.uniform2f(trail.at("uSize"), small[0], small[1]);
    gl.uniform1f(trail.at("uTime"), time);
    gl.uniform1f(trail.at("uSink"), 3 / 255);
    if (to && !jump) gl.uniform4f(trail.at("uStroke"), last.x, last.y, to.x, to.y);
    // A hand at rest leaves nothing; a quick one leaves a broad stroke.
    gl.uniform2f(trail.at("uReach"), 0.17 + Math.min(0.13, speed * 4), speed > 0.0008 ? 1 : 0);
    stage.fullscreen();
    pads.reverse();
    last.on = to !== null;
    if (to) [last.x, last.y] = [to.x, to.y];
  };

  const draw = (time: number, delta: number) => {
    if (!shown || document.hidden) return;
    // Sixty steps a second whatever the screen does, so the trail lasts equally long everywhere.
    owed = Math.min(owed + delta, 60);
    for (; owed >= 16; owed -= 16.6) step(time);
    all += ((host.dataset.dressed === "true" ? 1 : 0) - all) * 0.045;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, stage.canvas.width, stage.canvas.height);
    gl.useProgram(page.program);
    gl.uniform1i(page.at("uBare"), 0);
    gl.uniform1i(page.at("uKit"), 1);
    gl.uniform1i(page.at("uGhost"), 2);
    gl.uniform1i(page.at("uTrail"), pads[0].unit);
    gl.uniform2f(page.at("uSize"), stage.canvas.width, stage.canvas.height);
    const { clientWidth: w, clientHeight: h } = host;
    const s = still.offsetWidth;
    gl.uniform4f(page.at("uBox"), still.offsetLeft / w, 1 - (still.offsetTop + s) / h, s / w, s / h);
    gl.uniform1f(page.at("uTime"), time);
    gl.uniform1f(page.at("uAll"), all);
    stage.fullscreen();
  };
  gsap.ticker.add(draw);
  draw(gsap.ticker.time, 17);
  host.dataset.live = "";

  const stop = () => {
    gsap.ticker.remove(draw);
    removeEventListener("pointermove", move);
    resize.disconnect();
    watch.disconnect();
    stage.destroy();
    delete host.dataset.live;
  };
  signal.addEventListener("abort", stop);
}
