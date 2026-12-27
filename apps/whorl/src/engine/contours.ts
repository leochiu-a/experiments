import { gsap } from "./gsap";
import { createStage, SCREEN_VERTEX } from "./gl2-stage";
import { LINES } from "./glsl";

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uTime, uScroll; uniform vec4 uInk;
out vec4 colour;
${LINES}
void main() {
  vec2 p = gl_FragCoord.xy / uSize.y;
  p.y -= uScroll;
  colour = vec4(uInk.rgb, 1.0) * uInk.a * lines(p, uTime);
}`;

const DARK = [0.67, 0.86, 0.77, 0.16];
const PAPER = [0.07, 0.19, 0.16, 0.17];

/** The lines behind every page. They drift by themselves and lag a little behind the scroll. */
export function contours(host: HTMLElement) {
  const stage = createStage(host, innerWidth, innerHeight, { alpha: true, antialias: false }, 1.5);
  const lines = stage?.program(SCREEN_VERTEX, FRAGMENT);
  if (!stage || !lines) {
    stage?.destroy();
    return () => {};
  }
  const { gl } = stage;
  const ink = [...PAPER];
  let odd = false;
  const draw = (time: number) => {
    // A slow drift needs no more than every second frame.
    if ((odd = !odd) || document.hidden) return;
    const goal = document.documentElement.dataset.ground === "paper" ? PAPER : DARK;
    for (let i = 0; i < 4; i += 1) ink[i] += (goal[i] - ink[i]) * 0.12;
    gl.viewport(0, 0, stage.canvas.width, stage.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(lines.program);
    gl.uniform2f(lines.at("uSize"), stage.canvas.width, stage.canvas.height);
    gl.uniform1f(lines.at("uTime"), time);
    gl.uniform1f(lines.at("uScroll"), (scrollY / innerHeight) * 0.35);
    gl.uniform4fv(lines.at("uInk"), ink);
    stage.fullscreen();
  };
  const fit = new ResizeObserver(() => stage.resize(host.clientWidth, host.clientHeight));
  fit.observe(host);
  gsap.ticker.add(draw);
  return () => {
    gsap.ticker.remove(draw);
    fit.disconnect();
    stage.destroy();
  };
}
