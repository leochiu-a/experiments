// The lifecycle of a WebGL2 canvas. Returns null when there is none to be had: the caller shows its still pictures.
// - Backing store at min(1.5, devicePixelRatio): steam covers the window many times over, and nothing in it is sharp.
// - The stage makes its own canvas and removes it on destroy(): after loseContext() a canvas never gets a context again.

export type Program = { program: WebGLProgram; at: (uniform: string) => WebGLUniformLocation | null };

export function createStage(host: HTMLElement, onLost: () => void) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", onLost);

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

  const stage = {
    gl,
    canvas,
    /** CSS pixels. */
    width: 0,
    height: 0,
    program,
    resize() {
      const ratio = Math.min(1.5, devicePixelRatio);
      stage.width = innerWidth;
      stage.height = innerHeight;
      canvas.width = Math.round(innerWidth * ratio);
      canvas.height = Math.round(innerHeight * ratio);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
  stage.resize();
  return stage;
}
