// A still of every moving picture, for readers without WebGL and for touch screens: public/photos/<slug>-0.webp.
import { chromium } from "playwright";
import sharp from "sharp";
import { runnerImport } from "vite";

const at = (path) => new URL(path, import.meta.url).pathname;
const load = async (path) =>
  (await runnerImport(at(path), { configFile: false, resolve: { alias: { "@": at("../src") } } })).module;
const { FILM, FLAT } = await load("../src/engine/gl/shaders.ts");
const { colour } = await load("../src/engine/gl/kit.ts");
const { PROJECTS } = await load("../src/lib/projects.ts");

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
for (const { slug, film, dance } of PROJECTS) {
  const url = await page.evaluate(
    ({ FILM, FLAT, colours, dance }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 800;
      const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
      const program = gl.createProgram();
      for (const [type, source] of [
        [gl.VERTEX_SHADER, FLAT],
        [gl.FRAGMENT_SHADER, FILM],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, `#version 300 es\nprecision highp float;\nprecision highp int;\n${source}`);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const at = (name) => gl.getUniformLocation(program, name);
      for (const [name, value] of [
        ["uTime", 9.5],
        ["uShape", 1.5],
        ["uRows", 12],
        ["uDance", dance],
        ["uLight", 0.95],
      ])
        gl.uniform1f(at(name), value);
      ["uFront", "uBack", "uBehind", "uGlow"].forEach((name, i) => gl.uniform3fv(at(name), colours[i % 3]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return canvas.toDataURL("image/png");
    },
    { FILM, FLAT, colours: film.map(colour), dance },
  );
  await sharp(Buffer.from(url.split(",")[1], "base64"))
    .webp({ quality: 80 })
    .toFile(at(`../public/photos/${slug}-0.webp`));
}
await browser.close();
