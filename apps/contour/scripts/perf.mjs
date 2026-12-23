// Frame times on the machine's GPU (not SwiftShader): during the intro and while scrolling
// through the flight. Usage: node scripts/perf.mjs [base=http://localhost:3201/contour/]
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("playwright");
const base = process.argv[2] ?? "http://localhost:3201/contour/";
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto(base, { waitUntil: "load" });
const result = await page.evaluate(async () => {
  const gl = document.createElement("canvas").getContext("webgl2");
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown";
  const measure = (ms, during) =>
    new Promise((resolve) => {
      const times = [];
      const start = performance.now();
      const tick = (t) => {
        times.push(t);
        during?.(t - start);
        if (t - start < ms) requestAnimationFrame(tick);
        else {
          const gaps = times
            .slice(1)
            .map((v, i) => v - times[i])
            .sort((a, b) => a - b);
          const pick = (q) => +gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))].toFixed(1);
          resolve({
            fps: Math.round((times.length - 1) / (ms / 1000)),
            p50: pick(0.5),
            p95: pick(0.95),
            worst: pick(1),
          });
        }
      };
      requestAnimationFrame(tick);
    });
  await new Promise((resolve) => {
    const wait = () => (document.documentElement.dataset.intro === "run" ? resolve() : setTimeout(wait, 10));
    wait();
  });
  const intro = await measure(3000);
  await new Promise((r) => setTimeout(r, 800));
  const gap = document.querySelector(".ridge-gap");
  const top = gap.getBoundingClientRect().top + scrollY;
  const range = gap.offsetHeight - document.querySelector(".ridge-sheet").offsetHeight;
  // Scroll through the whole flight in 4 s, one step per frame, like a steady wheel.
  const flight = await measure(4000, (t) => window.scrollTo(0, top + Math.min(1, t / 4000) * range));
  return { renderer, dpr: devicePixelRatio, intro, flight };
});
console.log(JSON.stringify(result, null, 2));
await browser.close();
