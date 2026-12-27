import { SIZES } from "@/lib/register";
import { createStage } from "./gl2-stage";

// Up to some twelve hundred pictures in one draw call: one square, repeated, with its place, size and picture per
// copy. The sixty-four pictures are the layers of one texture array, so none can bleed into another.

/** cx, cy, w, h, layer, alpha, pale (a blank sheet), outline, then the picture's share of its tile. */
export const STRIDE = 10;

const VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aRect;
layout(location = 2) in vec4 aLook;
layout(location = 3) in vec2 aShare;
uniform vec2 uWindow;
out vec2 vUv;
out vec2 vPixel;
flat out vec2 vSize;
flat out vec4 vLook;
void main() {
  vUv = 0.5 + aCorner * aShare;
  vPixel = (aCorner + 0.5) * aRect.zw;
  vSize = aRect.zw;
  vLook = aLook;
  vec2 at = (aRect.xy + aCorner * aRect.zw) / uWindow * 2.0 - 1.0;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uThings;
in vec2 vUv;
in vec2 vPixel;
flat in vec2 vSize;
flat in vec4 vLook;
out vec4 colour;
void main() {
  vec4 picture = texture(uThings, vec3(vUv, vLook.x));
  vec4 blank = vec4(vec3(0.94), 1.0);
  vec2 edge = min(vPixel, vSize - vPixel);
  vec4 line = vec4(vec3(0.72), 1.0) * (1.0 - smoothstep(0.6, 1.3, min(edge.x, edge.y)));
  colour = mix(mix(picture, blank, vLook.z), line, vLook.w) * vLook.y;
}`;

export type Sprites = {
  data: Float32Array;
  draw: (count: number) => void;
  resize: () => void;
  destroy: () => void;
};

/** Null without WebGL2; the page then goes without its crowd and says the same in words. */
export async function createSprites(
  host: HTMLElement,
  most: number,
  sheets: string[],
  progress: (part: number) => void,
): Promise<Sprites | null> {
  const stage = createStage(host, innerWidth, innerHeight, {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  const program = stage?.program(VERTEX, FRAGMENT);
  if (!stage || !program) {
    stage?.destroy();
    return null;
  }
  const { gl } = stage;

  const cols = sheets.length === 1 ? 8 : 4;
  const size = sheets.length === 1 ? 256 : 512;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(size) + 1, gl.RGBA8, size, size, 64);
  const premultiplyAlpha = "premultiply";
  let come = 0;
  try {
    await Promise.all(
      sheets.map(async (url, n) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        const sheet = await createImageBitmap(await response.blob(), { premultiplyAlpha });
        for (let i = 0; i < cols * cols; i++) {
          const tile = await createImageBitmap(
            sheet,
            (i % cols) * size,
            Math.floor(i / cols) * size,
            size,
            size,
            {
              premultiplyAlpha,
            },
          );
          gl.texSubImage3D(
            gl.TEXTURE_2D_ARRAY,
            0,
            0,
            0,
            n * cols * cols + i,
            size,
            size,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            tile,
          );
          tile.close();
        }
        sheet.close();
        progress(++come / sheets.length);
      }),
    );
  } catch {
    stage.destroy();
    return null;
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const data = new Float32Array(most * STRIDE);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [at, count, offset] of [
    [1, 4, 0],
    [2, 4, 4],
    [3, 2, 8],
  ] as const) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, count, gl.FLOAT, false, STRIDE * 4, offset * 4);
    gl.vertexAttribDivisor(at, 1);
  }
  gl.useProgram(program.program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    data,
    draw: (count) => {
      gl.viewport(0, 0, stage.canvas.width, stage.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!count) return;
      gl.uniform2f(program.at("uWindow"), stage.width, stage.height);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    },
    resize: () => stage.resize(innerWidth, innerHeight),
    destroy: stage.destroy,
  };
}

export const shareOf = (layer: number) => SIZES[layer];
