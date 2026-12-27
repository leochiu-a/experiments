// Raw WebGL2 stage, from the motion-site skill's starter without its depth target and post pass.
// It returns null where there is no WebGL2 (the page then keeps its still pictures), makes its own canvas inside
// `host` (a canvas never gets a second context after loseContext) and frees the GPU at once on destroy().

export type Program = { program: WebGLProgram; at: (uniform: string) => WebGLUniformLocation | null };

/** A full-screen triangle. */
export const SCREEN_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }`;

export function createStage(
  host: HTMLElement,
  width: number,
  height: number,
  attributes: WebGLContextAttributes,
  cap = 2,
) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", attributes);
  if (!gl) return null;
  host.append(canvas);
  const ratio = Math.min(cap, devicePixelRatio || 1);

  const resize = (w: number, h: number) => {
    canvas.width = Math.max(1, Math.round(w * ratio));
    canvas.height = Math.max(1, Math.round(h * ratio));
  };
  resize(width, height);

  const program = (vertex: string, fragment: string): Program | null => {
    const linked = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(
          gl.getShaderInfoLog(shader),
          source.replace(/^/gm, () => "| "),
        );
        return null;
      }
      gl.attachShader(linked, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(linked);
    if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) return null;
    const cache = new Map<string, WebGLUniformLocation | null>();
    return {
      program: linked,
      at: (name) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(linked, name));
        return cache.get(name) ?? null;
      },
    };
  };

  const triangle = gl.createVertexArray();
  gl.bindVertexArray(triangle);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number, clamp = true) => {
    const made = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (clamp) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return made;
  };

  /** A picture with transparency, colours already multiplied by it. */
  const picture = (source: HTMLImageElement, unit: number) => {
    const made = texture(unit);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return made;
  };

  return {
    gl,
    canvas,
    program,
    texture,
    picture,
    resize,
    fullscreen: () => {
      gl.bindVertexArray(triangle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.width = canvas.height = 0;
      canvas.remove();
    },
  };
}
