// Raw WebGL2 stage: the lifecycle every hand-written scene needs, done once and correctly.
// - Returns null when WebGL2, a shader or the framebuffer is unavailable: the caller shows the
//   still/DOM fallback. Never throw out of scene setup.
// - Backing store at min(2, devicePixelRatio): sharp on retina, 4x cheaper than dpr 3 on phones.
// - Two-pass: draw the scene into an offscreen target (colour texture + depth), then a full-screen
//   triangle post pass (lens blur, grading, grain) to the canvas.
// - The stage creates its own canvas inside `host` and removes it on destroy(): loseContext() makes
//   a canvas unable to get a WebGL context ever again, so a canvas must never be reused across
//   starts (motion off → on would silently give no scene).
// - destroy() frees GPU memory now (loseContext) instead of waiting for GC.

export type Program = { program: WebGLProgram; at: (uniform: string) => WebGLUniformLocation | null };
export type Target = {
  framebuffer: WebGLFramebuffer;
  colour: WebGLTexture;
  resize: (w: number, h: number) => void;
};

export type Stage = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** CSS pixels. */
  width: number;
  height: number;
  ratio: number;
  program: (vertex: string, fragment: string) => Program | null;
  /** Offscreen colour + depth target the size of the backing store. */
  target: () => Target | null;
  /** Draws a full-screen triangle with whatever program is bound (attribute 0 = clip-space xy). */
  fullscreen: () => void;
  /** Uploads a canvas/image as a mipmapped, clamped, sRGB-as-stored texture on `unit`. */
  texture: (source: TexImageSource, unit: number, texture?: WebGLTexture) => WebGLTexture;
  resize: (width: number, height: number) => void;
  destroy: () => void;
};

/** A full-screen triangle vertex shader: covers the viewport with 3 vertices, no quad seam. */
export const SCREEN_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }`;

export function createStage(
  host: HTMLElement,
  width: number,
  height: number,
  attributes: WebGLContextAttributes = {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  },
  onLost?: () => void,
): Stage | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  const gl = canvas.getContext("webgl2", attributes);
  if (!gl) return null;
  host.append(canvas);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const stage: Partial<Stage> = { gl, canvas, ratio };
  const targets = new Set<Target>();

  // A lost context (GPU reset, too many contexts, tab in background on mobile) kills every
  // resource. Prevent default so it can be restored; the owner rebuilds by creating a new stage.
  const lost = (event: Event) => {
    event.preventDefault();
    onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const resize = (w: number, h: number) => {
    stage.width = w;
    stage.height = h;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    for (const target of targets) target.resize(canvas.width, canvas.height);
  };
  resize(width, height);

  const program = (vertex: string, fragment: string): Program | null => {
    const linked = gl.createProgram();
    if (!linked) return null;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        // Shader errors are silent unless logged: always print the log with the source line numbers.
        console.warn(
          gl.getShaderInfoLog(shader),
          source
            .split("\n")
            .map((line, i) => `${i + 1}: ${line}`)
            .join("\n"),
        );
        return null;
      }
      gl.attachShader(linked, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(linked);
    if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(linked));
      return null;
    }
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
  gl.bindVertexArray(null);

  const target = (): Target | null => {
    const colour = gl.createTexture();
    const depth = gl.createRenderbuffer();
    const framebuffer = gl.createFramebuffer();
    if (!colour || !depth || !framebuffer) return null;
    const size = (w: number, h: number) => {
      gl.bindTexture(gl.TEXTURE_2D, colour);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    };
    size(canvas.width, canvas.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!complete) return null;
    const made: Target = { framebuffer, colour, resize: size };
    targets.add(made);
    return made;
  };

  const texture = (source: TexImageSource, unit: number, existing?: WebGLTexture) => {
    const made = existing ?? gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); // canvas rows run top-down; GL's v runs bottom-up
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Text on a plane seen at a grazing angle smears without anisotropic filtering.
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso)
      gl.texParameterf(
        gl.TEXTURE_2D,
        aniso.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
    return made;
  };

  return Object.assign(stage, {
    program,
    target,
    fullscreen: () => {
      gl.bindVertexArray(triangle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    texture,
    resize,
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.width = 0;
      canvas.height = 0;
      canvas.remove();
    },
  }) as Stage;
}

/**
 * The scale at which a tall source (e.g. a page rasterised from the DOM) fits the GPU's texture
 * limit. Pass the result as the rasteriser's scale; never upload a canvas larger than this.
 */
export function textureScale(gl: WebGL2RenderingContext, width: number, height: number, cap = 4096) {
  const most = Math.min(cap, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
  return Math.min(Math.min(2, window.devicePixelRatio || 1), most / width, most / height);
}
