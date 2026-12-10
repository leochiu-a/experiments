// Frame times on this machine's real GPU (SwiftShader timings mean nothing): the first N ms after
// load (intros) and a steady scroll through the whole page. Reports the GPU, fps, p50, p95, worst.
// Budget: p95 ≤ 16.7 ms on a laptop; then check a mid phone in remote devtools.
//
// Usage: node <skill>/scripts/perf.mjs <url> [--intro-ms 3000] [--scroll-ms 6000] [--width 1440]
import { GPU_LAUNCH, load, parseArgs } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [url] = positional;
if (!url) {
  console.error("Usage: perf.mjs <url> [--intro-ms 3000] [--scroll-ms 6000]");
  process.exit(1);
}
const { chromium } = load("playwright");
const browser = await chromium.launch(GPU_LAUNCH);
const page = await browser.newPage({ viewport: { width: Number(options.width ?? 1440), height: 900 }, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: "commit" });
const result = await page.evaluate(
  async ({ introMs, scrollMs }) => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "no WebGL2";
    const measure = (ms, during) =>
      new Promise((resolve) => {
        const times = [];
        const start = performance.now();
        const tick = (now) => {
          times.push(now);
          during?.((now - start) / ms);
          if (now - start < ms) requestAnimationFrame(tick);
          else {
            const gaps = times.slice(1).map((value, i) => value - times[i]).sort((a, b) => a - b);
            const pick = (q) => +gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))].toFixed(1);
            resolve({ fps: Math.round((times.length - 1) / (ms / 1000)), p50: pick(0.5), p95: pick(0.95), worst: pick(1) });
          }
        };
        requestAnimationFrame(tick);
      });
    const intro = await measure(introMs);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const range = document.documentElement.scrollHeight - innerHeight;
    const scroll = await measure(scrollMs, (share) => window.scrollTo(0, Math.min(1, share) * range));
    return { gpu, intro, scroll };
  },
  { introMs: Number(options["intro-ms"] ?? 3000), scrollMs: Number(options["scroll-ms"] ?? 6000) },
);
console.log(JSON.stringify(result, null, 2));
await browser.close();
