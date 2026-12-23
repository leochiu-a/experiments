// The little of WebGL2 both canvases need. Everything returns null instead of throwing: the page is
// whole without it.

import { ORDER } from "@/lib/glyph";

export type Program = {
  use: () => void;
  set: (name: string, ...value: number[]) => void;
  unit: (name: string, unit: number) => void;
};

/** What every shader shares: the glyph, its order, and the noise that makes its edges ragged. */
export const GLYPH = /* glsl */ `
const float ORDER[16] = float[16](${ORDER.flat()
  .map((n) => n.toFixed(1))
  .join(", ")});
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Is this square of its cell lit at this tone? 0 lights none of the sixteen, 1 lights them all.
float lit(vec2 at, float cell, float tone) {
  ivec2 s = ivec2(mod(floor(at / (cell * 0.25)), 4.0));
  return step((ORDER[s.y * 4 + s.x] + 0.5) / 16.0, tone);
}
float luma(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
`;

export function context(canvas: HTMLCanvasElement, alpha: boolean) {
  return canvas.getContext("webgl2", {
    alpha,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
}

export function program(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program | null {
  const made = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\nprecision highp int;\n${source}`);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null;
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
    return places.get(name) ?? null;
  };
  return {
    use: () => gl.useProgram(made),
    set: (name, ...value) => {
      if (value.length === 1) gl.uniform1f(at(name), value[0]);
      else if (value.length === 2) gl.uniform2f(at(name), value[0], value[1]);
      else if (value.length === 3) gl.uniform3f(at(name), value[0], value[1], value[2]);
      else gl.uniform4f(at(name), value[0], value[1], value[2], value[3]);
    },
    unit: (name, unit) => gl.uniform1i(at(name), unit),
  };
}

/** The square 0..1 every draw is made of. */
export function square(gl: WebGL2RenderingContext) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

export function texture(gl: WebGL2RenderingContext, mips: boolean) {
  const made = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return made;
}

/** A CSS colour as three numbers. */
export function colour(css: string): [number, number, number] {
  const hex = css.trim().replace("#", "");
  const n = parseInt(hex, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
