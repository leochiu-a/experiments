// Motion-on screenshots of the moments a spec's key frames name: an intro at given times after it
// starts, a scroll scene at given progress values (each shot taken only once the scene is at rest),
// a pixel diff between pairs of those shots (the DOM ↔ WebGL hand-off must be near zero), and the
// colour at a sample point (catches colour-space mistakes). Open the PNGs with the Read tool and
// compare them with the spec's key frames.
//
// Usage: node <skill>/scripts/motion-shots.mjs <url> <outDir> [--widths 1440,390]
//          [--intro-ms 900,2000,3600] [--intro-attr data-intro] [--intro-start '<js, true once it runs>']
//          [--scene ".flight-gap"] [--at 0,0.03,0.5,0.97,1]
//          [--rest 'document.querySelector("[data-progress]")?.dataset.progress']
//          [--diff 0:0.03,1:0.97] [--sample 0.5,0.08] [--no-webgl]
//
// --scene: a tall element whose scroll drives the scene; p = share of (its height − viewport) scrolled.
// --rest: an expression whose value stops changing when the scene is at rest (expose the eased value
//   as a data attribute; scroll-drive's onRest is a good place). Default: the scroll position.
// --intro-attr: the root attribute present while the intro runs; shots wait for it to go away.
// --intro-start: when the intro's clock starts (default: when --intro-attr appears), e.g.
//   'document.documentElement.dataset.intro === "run"'. Under SwiftShader shots land late: lateMs
//   reports by how much; judge timing with perf.mjs on the real GPU instead.
import fs from "node:fs";
import path from "node:path";
import { load, NO_WEBGL_ARGS, parseArgs, waitForStill, WEBGL_ARGS } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [url, outDir] = positional;
if (!url || !outDir) {
  console.error("Usage: motion-shots.mjs <url> <outDir> [--intro-ms 900,2000] [--scene <selector> --at 0,0.5,1] [--diff 0:0.03]");
  process.exit(1);
}
const list = (value, fallback) => (typeof value === "string" ? value.split(",").map((item) => item.trim()) : fallback);
const widths = list(options.widths, ["1440", "390"]).map(Number);
const introMs = list(options["intro-ms"], []).map(Number);
const introAttr = typeof options["intro-attr"] === "string" ? options["intro-attr"] : "data-intro";
const introStart = typeof options["intro-start"] === "string" ? options["intro-start"] : `document.documentElement.hasAttribute(${JSON.stringify(introAttr)})`;
const scene = typeof options.scene === "string" ? options.scene : null;
const at = list(options.at, ["0", "0.25", "0.5", "0.75", "1"]).map(Number);
const rest = typeof options.rest === "string" ? options.rest : "Math.round(scrollY)";
const pairs = list(options.diff, []).map((pair) => pair.split(":").map(Number));
const sample = list(options.sample, null)?.map(Number);
fs.mkdirSync(outDir, { recursive: true });

const { chromium } = load("playwright");
const browser = await chromium.launch({ args: options["no-webgl"] ? NO_WEBGL_ARGS : WEBGL_ARGS });
const report = {};
const tag = (p) => String(p).replace(".", "_");

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  const row = (report[width] = { intro: {}, scene: {}, errors });
  await page.goto(url, { waitUntil: "load" });

  if (introMs.length) {
    const started = await page
      .waitForFunction((expression) => (0, eval)(expression) && (window.__introAt ??= performance.now()), introStart, { polling: 16, timeout: 10000 })
      .then(() => true, () => false);
    if (!started) row.intro.error = "the intro never started (motion off, reduced motion, or a deep link?)";
    else
      for (const ms of introMs) {
        await page.waitForFunction((ms) => performance.now() - window.__introAt >= ms, ms, { polling: 16, timeout: 20000 });
        // Read the state before the screenshot: under SwiftShader a screenshot can take over a second.
        const before = await page.evaluate(({ ms, attr }) => ({ lateMs: Math.round(performance.now() - window.__introAt - ms), attr: document.documentElement.getAttribute(attr) }), { ms, attr: introAttr });
        await page.screenshot({ path: path.join(outDir, `intro-${ms}-${width}.png`) });
        const doneMs = await page.evaluate(() => Math.round(performance.now() - window.__introAt));
        row.intro[ms] = { ...before, shotDoneAtMs: doneMs };
      }
  }
  await page.waitForFunction((attr) => !document.documentElement.hasAttribute(attr), introAttr, { timeout: 20000 }).catch(() => {
    row.introStuck = true;
  });

  const shots = {};
  if (scene) {
    const box = await page.evaluate((selector) => {
      const element = document.querySelector(selector);
      return element && { top: element.getBoundingClientRect().top + scrollY, height: element.offsetHeight, viewport: innerHeight };
    }, scene);
    if (!box) row.scene.error = `no element matches ${scene}`;
    else
      for (const p of at) {
        const y = Math.round(box.top + p * Math.max(0, box.height - box.viewport));
        await page.evaluate((y) => window.scrollTo(0, y), y);
        const settled = await waitForStill(page, rest, { stableMs: 500, maxMs: 30000 });
        const file = path.join(outDir, `scene-${tag(p)}-${width}.png`);
        await page.screenshot({ path: file });
        shots[p] = file;
        row.scene[p] = { y, settled, rest: await page.evaluate((expression) => (0, eval)(expression) ?? null, rest) };
      }
  }

  // Pixel work happens in the page: decode PNGs onto a canvas.
  const png = (file) => fs.readFileSync(file).toString("base64");
  const measured = await page.evaluate(
    async ({ pairs, samples, point }) => {
      const decode = (src) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            resolve({ data: ctx.getImageData(0, 0, image.width, image.height).data, width: image.width, height: image.height });
          };
          image.src = `data:image/png;base64,${src}`;
        });
      const out = { diff: {}, sample: {} };
      for (const [name, a, b] of pairs) {
        const [x, y] = await Promise.all([decode(a), decode(b)]);
        let over = 0;
        let worst = 0;
        for (let i = 0; i < x.data.length; i += 4) {
          const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2]));
          worst = Math.max(worst, d);
          if (d > 8) over += 1;
        }
        out.diff[name] = { pixelsOver8: over, share: `${((over / (x.data.length / 4)) * 100).toFixed(3)}%`, worst };
      }
      if (point)
        for (const [name, src] of samples) {
          const image = await decode(src);
          const i = (Math.round(point[1] * (image.height - 1)) * image.width + Math.round(point[0] * (image.width - 1))) * 4;
          out.sample[name] = [image.data[i], image.data[i + 1], image.data[i + 2]];
        }
      return out;
    },
    {
      pairs: pairs.filter(([a, b]) => shots[a] && shots[b]).map(([a, b]) => [`p${a} vs p${b}`, png(shots[a]), png(shots[b])]),
      samples: Object.entries(shots).map(([p, file]) => [`p${p}`, png(file)]),
      point: sample,
    },
  );
  Object.assign(row, measured);
  await page.close();
}
fs.writeFileSync(path.join(outDir, "motion-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
