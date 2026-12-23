import { bezier } from "./ease.js";

const { gsap } = window;

const TILE_ORDER = [20, 19, 2, 12, 8, 18, 3, 9, 14, 13, 5, 16, 10, 1, 6, 11, 4, 17, 15, 7];
const WORK_CELLS = { "0,0": 0, "-1,-1": 1, "2,1": 2, "1,-2": 3, "-2,2": 4 };
const SEGMENTS = 32;

export const PARAMS = {
  duration: 2.2,
  wall: { cols: 16, rows: 2, gapX: 0.3, gapY: 0.4 },
  camera: { focal: 0.65, sweep: 4, yaw: -0.12 },
  size: { wall: 0.18, open: 0.45, straight: 0.75 },
  timing: { appear: 0.2, sweepEnd: 1.03, approachStart: 0.6, fadeStart: 1, fadeEnd: 1.5 },
  ease: { sweep: [0.3, 0.45, 0.45, 1], approach: [0.4, 0.02, 0.4, 1], fade: [0.4, 0, 0.2, 1] },
  cues: { title: 0.87, ui: 1, unlock: 1 },
};

const iLerp = (a, b, v) => Math.min(Math.max((v - a) / (b - a), 0), 1);
const lerp = (a, b, t) => a * (1 - t) + b * t;

export function shouldPreload() {
  return !document.documentElement.classList.contains("is-preloaded");
}

export async function loadBytes(srcs, onProgress) {
  const loaded = srcs.map(() => 0);
  const total = srcs.map(() => 0);
  const known = srcs.map(() => false);
  const finished = srcs.map(() => false);
  let shown = 0;
  const report = () => {
    if (!known.every(Boolean)) return;
    const sizes = total.filter((t) => t > 0);
    const guess = sizes.length ? sizes.reduce((a, b) => a + b, 0) / sizes.length : 1;
    let sum = 0;
    let got = 0;
    total.forEach((t, i) => {
      const size = t > 0 ? t : guess;
      sum += size;
      got += t > 0 ? Math.min(loaded[i], t) : finished[i] ? size : 0;
    });
    shown = Math.max(shown, sum > 0 ? got / sum : 0);
    onProgress(shown);
  };
  const results = await Promise.all(
    srcs.map(async (src, i) => {
      try {
        const response = await fetch(src);
        const length = Number(response.headers.get("content-length")) || 0;
        total[i] = length;
        known[i] = true;
        report();
        if (!response.body || !length) {
          const blob = await response.blob();
          finished[i] = true;
          report();
          return URL.createObjectURL(blob);
        }
        const reader = response.body.getReader();
        const chunks = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          loaded[i] += value.length;
          report();
        }
        finished[i] = true;
        const type = response.headers.get("content-type") || "";
        return URL.createObjectURL(new Blob(chunks, { type }));
      } catch {
        known[i] = finished[i] = true;
        report();
        return src;
      }
    }),
  );
  onProgress(1);
  return results;
}

const VERTEX = `
attribute vec2 position;
uniform vec2 uRes;
uniform vec4 uCell;
uniform vec3 uCamera;
uniform float uRadius;
uniform vec4 uRect;
uniform float uFlat;
uniform float uBend;
varying vec2 vUv;

void main() {
    vUv = vec2(position.x, 1.0 - position.y);
    float u = uCell.x + position.x * uCell.z;
    float v = uCell.y + position.y * uCell.w;
    float a = u / uRadius;
    float x = mix(u, uRadius * sin(a), uBend);
    float z = uRadius * (1.0 - cos(a)) * uBend - uCamera.x;
    float c = cos(uCamera.y);
    float s = sin(uCamera.y);
    float cx = x * c + z * s;
    float cz = x * s - z * c;
    vec2 px = 0.5 * uRes + uCamera.z * vec2(cx, v) / cz;
    px = mix(px, uRect.xy + position * uRect.zw, uFlat);
    float w = mix(cz, 1.0, uFlat);
    gl_Position = vec4(vec2(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0) * w, 0.0, w);
}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uCover;
uniform float uScale;
uniform vec3 uOverlayColor;
uniform float uOverlayOpacity;
uniform float uFade;
varying vec2 vUv;

void main() {
    vec2 uv = (vUv - 0.5) / (uCover * uScale) + 0.5;
    vec3 color = texture2D(uTexture, uv).rgb;
    color = mix(color, uOverlayColor, uOverlayOpacity);
    gl_FragColor = vec4(mix(color, uOverlayColor, uFade), 1.0);
}`;

function program(gl, vs, fs) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u, position: gl.getAttribLocation(p, "position") };
}

export class Preloader {
  constructor({ root, renderer, media, overlay }) {
    this.root = root;
    this.no = root.querySelector("[data-load-no]");
    this.bg = root.querySelector("[data-load-bg]");
    this.renderer = renderer;
    this.gl = renderer.gl;
    this.media = media;
    this.overlay = overlay;
    this.active = false;
    this.progress = 0;
    this.shown = -1;

    this.buildCells();
    this.tiles = [];

    this.prog = program(this.gl, VERTEX, FRAGMENT);
    const n = SEGMENTS;
    const vertices = [];
    for (let i = 0; i < n; i++) {
      const a = i / n;
      const b = (i + 1) / n;
      vertices.push(a, 0, b, 0, a, 1, a, 1, b, 0, b, 1);
    }
    this.count = vertices.length / 2;
    this.mesh = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mesh);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(vertices), this.gl.STATIC_DRAW);

    gsap.set(this.no, { y: 0, yPercent: 0 });
  }

  buildCells() {
    const { cols, rows } = PARAMS.wall;
    const half = Math.floor(cols / 2);
    this.cells = [];
    for (let r = -rows; r <= rows; r++) {
      for (let c = -half; c < cols - half; c++)
        this.cells.push({ c, r, work: 0, centre: c === 0 && r === 0 });
    }
  }

  setProgress(p) {
    const value = Math.max(Math.round(p * 100), this.shown);
    if (value === this.shown) return;
    this.shown = value;
    this.no.textContent = `${value}%`;
  }

  layout() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    this.tile = { w: 1, h: H / W };
    const { cols, gapX, gapY } = PARAMS.wall;
    this.pitch = { x: 1 + gapX, y: this.tile.h * (1 + gapY) };
    this.radius = (cols * this.pitch.x) / (2 * Math.PI);
    this.focal = PARAMS.camera.focal * W;
    this.full = { x: -1, y: -1, w: W + 2, h: H + 2 };
  }

  assign() {
    this.pool = [...this.media, ...this.tiles];
    const n = this.media.length;
    let free = 0;
    this.cells.forEach((cell) => {
      const key = `${cell.c},${cell.r}`;
      cell.work = key in WORK_CELLS ? WORK_CELLS[key] : n + TILE_ORDER[free++ % TILE_ORDER.length] - 1;
    });
  }

  play(onDone, cues = []) {
    this.assign();
    this.layout();
    this.active = true;
    this.progress = 0;
    gsap.set(this.bg, { opacity: 0 });
    this.root.style.pointerEvents = "none";
    this.timeline = gsap.timeline({
      onComplete: () => {
        this.active = false;
        onDone();
      },
    });
    this.timeline.to(this.no, { autoAlpha: 0, duration: 1, ease: "power2" }, 0);
    this.timeline.to(this, { progress: 1, duration: PARAMS.duration, ease: "none" }, 0);
    cues.forEach(([at, fn]) => this.timeline.call(fn, null, at * PARAMS.duration));
  }

  render() {
    if (!this.active) return;
    const gl = this.gl;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const { duration, camera, size: sizes, timing, ease } = PARAMS;
    const s = this.progress * duration;
    const phase = (a, b) => iLerp(a, b, s);

    const appear = phase(0, timing.appear);
    const sweep = bezier(...ease.sweep)(phase(0, timing.sweepEnd));
    const approach = bezier(...ease.approach)(phase(timing.approachStart, duration));
    const fade = bezier(...ease.fade)(phase(timing.fadeStart, timing.fadeEnd));

    const size = lerp(sizes.wall, 1, approach);
    const zoom = iLerp(sizes.open, 1, size);
    const flat = zoom;
    const bend = 1 - iLerp(sizes.open, Math.max(sizes.straight, sizes.open + 0.01), size);
    const distance = camera.focal / size;
    const yaw = camera.yaw * (1 - sweep);
    const pan = (1 - sweep) * camera.sweep * this.pitch.x;

    gl.useProgram(this.prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh);
    gl.enableVertexAttribArray(this.prog.position);
    gl.vertexAttribPointer(this.prog.position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(this.prog.u.uRes, W, H);
    gl.uniform1i(this.prog.u.uTexture, 0);
    gl.uniform3fv(this.prog.u.uOverlayColor, this.overlay.color);
    gl.uniform3f(this.prog.u.uCamera, distance, yaw, this.focal);
    gl.uniform1f(this.prog.u.uRadius, this.radius);
    gl.uniform1f(this.prog.u.uBend, bend);
    gl.uniform4f(this.prog.u.uRect, this.full.x, this.full.y, this.full.w, this.full.h);
    gl.activeTexture(gl.TEXTURE0);

    const { w, h } = this.tile;
    this.cells.forEach((cell) => {
      const hidden = cell.centre ? 1 - appear : Math.max(1 - appear, fade);
      if (hidden >= 1) return;
      const m = this.pool[cell.work];
      let mx = m.width / m.height / (w / h);
      let my = 1;
      if (mx < 1) {
        my = 1 / mx;
        mx = 1;
      }
      gl.bindTexture(gl.TEXTURE_2D, (m.uploaded && m.texture) || this.renderer.blank);
      gl.uniform4f(
        this.prog.u.uCell,
        cell.c * this.pitch.x + pan - w / 2,
        cell.r * this.pitch.y - h / 2,
        w,
        h,
      );
      gl.uniform2f(this.prog.u.uCover, mx, my);
      gl.uniform1f(this.prog.u.uScale, cell.centre ? lerp(1, m.zoom, zoom) : 1);
      gl.uniform1f(this.prog.u.uOverlayOpacity, cell.centre ? lerp(0, this.overlay.opacity, zoom) : 0);
      gl.uniform1f(this.prog.u.uFade, hidden);
      gl.uniform1f(this.prog.u.uFlat, cell.centre ? flat : 0);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    });
  }
}

export function maskUI(elements) {
  return elements.map((el) => {
    const inner = document.createElement("span");
    inner.className = "ui-in";
    while (el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);
    el.classList.add("ui-mask");
    gsap.set(inner, { yPercent: 110 });
    return inner;
  });
}

export function revealUI(inners, delay, onDone) {
  const n = inners.length;
  const total = 1.5 / (1 - (n - 1) * 0.05);
  gsap.to(inners, {
    yPercent: 0,
    duration: 1.5,
    ease: "expo.out",
    delay,
    stagger: total * 0.05,
    onComplete: () => {
      inners.forEach((inner) => {
        if (gsap.getProperty(inner, "yPercent") === 0) inner.parentElement.classList.remove("ui-mask");
      });
      if (onDone) onDone();
    },
  });
}
