// Takes every photograph in public/photos: node scripts/photos.mjs [name …]
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { FONT, motif } from "./photos/motifs.mjs";
import { SHOTS } from "./photos/shots.mjs";
import { develop, fragment } from "./photos/tracer.mjs";

const out = new URL("../public/photos/", import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const shots = SHOTS.filter(({ name }) => !only.length || only.some((part) => name.startsWith(part)));

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("console", (message) => console.log(message.text()));
await page.addScriptTag({ content: `window.motif = ${motif}; window.FONT = ${JSON.stringify(FONT)};` });

for (const shot of shots) {
  const began = Date.now();
  const url = await page.evaluate(take, {
    shot,
    source: shot.scene === "poster" ? "" : fragment(shot.scene),
    develop,
  });
  const photo = sharp(Buffer.from(url.split(",")[1], "base64"));
  await photo.webp({ quality: 82 }).toFile(`${out}${shot.name}.webp`);
  console.log(shot.name, `${((Date.now() - began) / 1000).toFixed(1)}s`);
}
await browser.close();

/** Runs in the page: one photograph, as a data address. */
async function take({ shot, source, develop }) {
  const [w, h] = shot.size;
  const cells = window.motif(shot, window.FONT);
  if (shot.scene === "poster") {
    const canvas = new OffscreenCanvas(w, h);
    const c = canvas.getContext("2d");
    c.fillStyle = shot.paint;
    c.fillRect(0, 0, w, h);
    const cell = (w - 80) / shot.w;
    cells.forEach((on, i) => {
      const x = 40 + ((i % shot.w) + 0.5) * cell;
      const y = h - 110 - (Math.floor(i / shot.w) + 0.5) * cell;
      c.fillStyle = shot.back;
      c.beginPath();
      if (on > 0.5) c.arc(x, y, cell * 0.46, 0, 7);
      else c.ellipse(x, y, cell * 0.3, cell * 0.035, -Math.PI / 4, 0, 7);
      c.fill();
    });
    return read(canvas);
  }
  const canvas = new OffscreenCanvas(w, h);
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_float_blend");
  const build = (text) => {
    const program = gl.createProgram();
    for (const [type, code] of [
      [
        gl.VERTEX_SHADER,
        "#version 300 es\nlayout(location=0) in vec2 a; void main() { gl_Position = vec4(a, 0, 1); }",
      ],
      [gl.FRAGMENT_SHADER, text],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.log(gl.getProgramInfoLog(program));
    return { program, at: (name) => gl.getUniformLocation(program, name) };
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  };
  texture(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, shot.w, shot.h, 0, gl.RED, gl.FLOAT, new Float32Array(cells));
  texture(1);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
  const sum = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, sum);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    gl.getParameter(gl.TEXTURE_BINDING_2D),
    0,
  );
  const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const trace = build(source);
  gl.useProgram(trace.program);
  gl.uniform1i(trace.at("uMotif"), 0);
  gl.uniform2f(trace.at("uSize"), w, h);
  gl.uniform2f(trace.at("uCells"), shot.w, shot.h);
  gl.uniform3fv(trace.at("uPaint"), linear(shot.paint));
  gl.uniform3fv(trace.at("uBack"), linear(shot.back));
  gl.uniform3fv(trace.at("uSet"), linear(shot.set));
  gl.uniform3fv(trace.at("uAccent"), linear(shot.accent));
  gl.uniform3fv(trace.at("uEye"), shot.eye);
  gl.uniform3fv(trace.at("uAim"), shot.aim);
  gl.uniform1f(trace.at("uLens"), shot.lens);
  gl.uniform1f(trace.at("uAperture"), shot.aperture);
  gl.uniform1f(trace.at("uFocus"), shot.focus);
  gl.uniform1f(trace.at("uSeed"), shot.seed);
  gl.uniform3fv(trace.at("uLightAt"), shot.light);
  gl.uniform1f(trace.at("uLightSize"), 0.55);
  gl.uniform3f(trace.at("uLightHue"), shot.power * 0.32, shot.power * 0.29, shot.power * 0.24);
  gl.uniform3f(trace.at("uSky"), shot.sky * 0.9, shot.sky, shot.sky * 1.12);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.viewport(0, 0, w, h);
  const one = new Uint8Array(4);
  for (let i = 0; i < shot.spp; i++) {
    gl.uniform1i(trace.at("uFrame"), i);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (i % 4 === 3) {
      // Waits for the card, so the queue never grows long enough to be cut off.
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
      await new Promise((done) => setTimeout(done, 4));
    }
  }
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const print = build(develop);
  gl.useProgram(print.program);
  gl.uniform1i(print.at("uSum"), 1);
  gl.uniform1f(print.at("uCount"), shot.spp);
  gl.uniform1f(print.at("uGain"), 1);
  gl.uniform2f(print.at("uSize"), w, h);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
  const url = await read(canvas);
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return url;

  async function read(from) {
    const blob = await from.convertToBlob({ type: "image/png" });
    return new Promise((done) => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result);
      reader.readAsDataURL(blob);
    });
  }
}
