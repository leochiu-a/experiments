const VERTEX = `precision highp float;
attribute vec4 a_p;
uniform float u_w;
attribute vec2 a_t;
varying vec2 t;
void main() {
  gl_Position = vec4(a_p.xy / u_w, 0.0, 1.0);
  t = a_t;
}`;

const FRAGMENT = `precision highp float;
varying vec2 t;
uniform sampler2D a;
uniform float u_b;
uniform float u_c;
void main() {
  gl_FragColor = mix(vec4(u_c, u_c, u_c, 1.0), texture2D(a, t), u_b);
}`;

const PORTRAIT = {
  speed: 1,
  dpr: 2,
  intro: { duration: 1.6, rise: 100, zoom: 0.17 },
  color: 11 / 255,
};

const WIN_GL = 2 * Math.tan((45 * Math.PI) / 180 / 2) * 5;

const o6 = (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));
const o4 = (t) => 1 - (t - 1) ** 4;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

export class Portrait {
  constructor(canvas, slot, image) {
    this.canvas = canvas;
    this.slot = slot;
    const gl = (this.gl =
      canvas.getContext("webgl2", { antialias: true, alpha: true }) ||
      canvas.getContext("webgl", { antialias: true, alpha: true }));
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    this.loc = {
      p: gl.getAttribLocation(program, "a_p"),
      t: gl.getAttribLocation(program, "a_t"),
    };
    this.u = Object.fromEntries(["w", "b", "c"].map((k) => [k, gl.getUniformLocation(program, `u_${k}`)]));
    this.posBuffer = gl.createBuffer();
    this.texBuffer = gl.createBuffer();

    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const mips = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.ratio = image.naturalWidth / image.naturalHeight;

    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(this.u.w, WIN_GL / 2);
    gl.uniform1f(this.u.c, PORTRAIT.color);

    this.intro = { prog: 0, opacity: 0, tr: 0, scale: 1 };
    this.resize();
  }

  resize(scrollY = 0) {
    const { canvas, gl } = this;
    const ratio = Math.min(window.devicePixelRatio || 1, PORTRAIT.dpr);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    const r = this.slot.getBoundingClientRect();
    this.box = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
    this.win = { w: window.innerWidth, h: window.innerHeight };
    this.size = [
      canvas.width,
      canvas.height,
      this.box.x,
      this.box.y,
      this.box.w,
      this.box.h,
      this.win.w,
      this.win.h,
    ].join();
  }

  show(instant = false) {
    const { intro } = this;
    const set = () => {
      const e = 1 - o6(intro.prog);
      intro.tr = PORTRAIT.intro.rise * e;
      intro.opacity = o4(intro.prog);
      intro.scale = 1 + PORTRAIT.intro.zoom * e;
    };
    if (instant) {
      intro.prog = 1;
      set();
      return;
    }
    window.gsap.to(intro, { prog: 1, duration: PORTRAIT.intro.duration, ease: "none", onUpdate: set });
  }

  geometry(scrollY) {
    const { box, win, ratio } = this;
    const kx = WIN_GL / win.w;
    const ky = WIN_GL / win.h;
    const half = WIN_GL / 2;
    const left = box.x * kx - half;
    const right = left + box.w * kx;
    const top = half - (box.y + this.intro.tr - scrollY * PORTRAIT.speed) * ky;
    const bottom = top - box.h * ky;

    const shape = box.w / box.h;
    const scale = this.intro.scale;
    const sw = ratio < shape ? scale : (scale * ratio) / shape;
    const sh = ratio < shape ? (scale / ratio) * shape : scale;
    const u0 = (1 - 1 / sw) / 2;
    const u1 = 1 / sw + u0;
    const v0 = (1 - 1 / sh) / 2;
    const vTop = v0;
    const vBottom = 1 - v0;

    return {
      pos: [left, bottom, right, bottom, left, top, left, top, right, bottom, right, top],
      tex: [u0, vBottom, u1, vBottom, u0, vTop, u0, vTop, u1, vBottom, u1, vTop],
    };
  }

  update(now, scrollY) {
    const { gl, box, win, intro } = this;
    const y = box.y + intro.tr - scrollY * PORTRAIT.speed;
    const offscreen = y > win.h || y + box.h < 0;
    const key = offscreen ? "off" : `${scrollY}|${intro.tr}|${intro.opacity}|${intro.scale}|${this.size}`;
    if (key === this.drawn) return;
    this.drawn = key;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (offscreen) return;

    const g = this.geometry(scrollY);
    gl.uniform1f(this.u.b, intro.opacity);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.tex), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.loc.t);
    gl.vertexAttribPointer(this.loc.t, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.pos), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.loc.p);
    gl.vertexAttribPointer(this.loc.p, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}
