const VERTEX = `
attribute vec2 position;
uniform vec4 uRect;
uniform vec2 uResolution;
varying vec2 vUv;

void main() {
    vUv = position;
    vec2 p = (uRect.xy + position * uRect.zw) / uResolution * 2.0 - 1.0;
    gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uStrength;
uniform float uAlpha;
uniform vec3 uColor;
uniform vec3 uOffset;
uniform vec3 uBottom;
uniform vec3 uTop;
uniform float uMasked;

float random(vec3 scale, float seed) {
    return fract(sin(dot(gl_FragCoord.xyz + seed, scale)) * 43758.5453 + seed);
}

float band(float y, float bottom, float top) {
    return step(bottom, y) * step(y, top);
}

float coverage(vec2 uv) {
    if (uMasked < 0.5) {
        vec3 c = texture2D(uTexture, uv).rgb;
        return max(c.r, max(c.g, c.b));
    }
    float r = texture2D(uTexture, uv + vec2(0.0, uOffset.x)).r * band(uv.y, uBottom.x, uTop.x);
    float g = texture2D(uTexture, uv + vec2(0.0, uOffset.y)).g * band(uv.y, uBottom.y, uTop.y);
    float b = texture2D(uTexture, uv + vec2(0.0, uOffset.z)).b * band(uv.y, uBottom.z, uTop.z);
    return max(r, max(g, b));
}

void main() {
    float m = min(uResolution.x, uResolution.y);
    vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / m;
    vec2 mouse = (uMouse - 0.5 * uResolution) / m;
    float k = pow(clamp(0.5 - length(st - mouse) / 0.5, 0.0, 1.0), 0.82) * uStrength;
    float a;
    if (k <= 0.0) {
        a = coverage(vUv);
    } else {
        vec2 delta = (mouse - st) * k;
        float offset = random(vec3(12.9898, 78.233, 151.7182), 0.0);
        float sum = 0.0;
        float total = 0.0;
        for (float t = -20.0; t <= 20.0; t++) {
            float percent = (t + offset - 0.8) / 20.0;
            float weight = 1.0 - abs(percent);
            sum += coverage(vUv + delta * percent) * weight;
            total += weight;
        }
        a = sum / total;
    }
    a *= uAlpha;
    gl_FragColor = vec4(uColor * a, a);
}`;

const UNMASKED = 1e4;

function shader(gl, type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function drawLetters(ctx, el) {
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const style = getComputedStyle(node.parentElement);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ascent = ctx.measureText("H").fontBoundingBoxAscent;
    const raw = node.textContent;
    const text = style.textTransform === "uppercase" ? raw.toUpperCase() : raw;
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      ctx.fillText(text[i], r.left, r.top + ascent);
    }
  }
}

export class BlurTitle {
  // The original drew its title from outlines of a licensed face; this one draws the page's own
  // text, letter by letter where the layout put it, so the picture is always the words on the page.
  constructor(canvas, lineEls, color) {
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error("webgl");
    this.gl = gl;
    this.canvas = canvas;
    this.lineEls = lineEls;
    this.texCanvas = document.createElement("canvas");
    this.lines = lineEls.map(() => ({ y: 0, masked: false, box: null }));
    this.mouse = [0, 0];
    this.strength = { value: 0 };
    this.target = { x: 0, y: 0 };

    const program = gl.createProgram();
    gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.u = {};
    [
      "uRect",
      "uResolution",
      "uMouse",
      "uStrength",
      "uAlpha",
      "uColor",
      "uOffset",
      "uBottom",
      "uTop",
      "uMasked",
      "uTexture",
    ].forEach((n) => (this.u[n] = gl.getUniformLocation(program, n)));
    gl.uniform3fv(this.u.uColor, color);
    gl.uniform1f(this.u.uAlpha, 1);
    gl.uniform1i(this.u.uTexture, 0);

    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.clearColor(0, 0, 0, 0);
    this.maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  }

  layout(plane, lineBoxes) {
    const { gl, canvas } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(innerWidth * dpr);
    const h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    this.dpr = dpr;
    this.plane = plane;
    this.lines.forEach((l, i) => (l.box = lineBoxes[i]));

    const tex = this.texCanvas;
    const scale = Math.min(dpr, this.maxTexture / Math.max(plane.width, plane.height));
    tex.width = Math.max(1, Math.round(plane.width * scale));
    tex.height = Math.max(1, Math.round(plane.height * scale));
    const ctx = tex.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, tex.width, tex.height);
    ctx.globalCompositeOperation = "lighter";
    const k = tex.width / plane.width;
    ctx.setTransform(k, 0, 0, k, -plane.left * k, -plane.top * k);
    ctx.textBaseline = "alphabetic";
    ["#f00", "#0f0", "#00f"].forEach((fill, i) => {
      ctx.fillStyle = fill;
      drawLetters(ctx, this.lineEls[i]);
    });

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(this.u.uResolution, w, h);
    gl.uniform4f(
      this.u.uRect,
      plane.left * dpr,
      (innerHeight - plane.top - plane.height) * dpr,
      plane.width * dpr,
      plane.height * dpr,
    );
    this.render();
  }

  render() {
    const { gl, plane, lines } = this;
    if (!plane) return;
    const masked = lines.some((l) => l.masked);
    gl.uniform1f(this.u.uMasked, masked ? 1 : 0);
    if (masked) {
      const off = [];
      const bottom = [];
      const top = [];
      lines.forEach(({ y, masked: m, box }) => {
        off.push(((y / 100) * box.height) / plane.height);
        bottom.push(m ? 1 - (box.top + box.height - plane.top) / plane.height : -UNMASKED);
        top.push(m ? 1 - (box.top - plane.top) / plane.height : UNMASKED);
      });
      gl.uniform3fv(this.u.uOffset, off);
      gl.uniform3fv(this.u.uBottom, bottom);
      gl.uniform3fv(this.u.uTop, top);
    }
    gl.uniform2f(this.u.uMouse, this.mouse[0] * this.dpr, this.mouse[1] * this.dpr);
    gl.uniform1f(this.u.uStrength, this.strength.value);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
