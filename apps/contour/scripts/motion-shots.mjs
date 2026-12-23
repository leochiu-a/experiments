// Motion-on key frames for the spec (docs/motion-spec.md, "Key frames" and "Acceptance"):
// intro at 0.9 / 2.0 / 3.6 s after it starts, the flight at p = 0, 0.2, 0.45, 0.75, 1, and the
// DOM ↔ WebGL handoff measured as a pixel diff at both ends, plus a paper-colour check.
//
// Usage: node scripts/motion-shots.mjs [base=http://localhost:3201/contour/] [outDir=qa/motion] [--no-webgl]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("playwright");
const args = process.argv.slice(2);
const webgl = !args.includes("--no-webgl");
const [base = "http://localhost:3201/contour/", outDir = "qa/motion"] = args.filter(
  (arg) => !arg.startsWith("--"),
);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  args: webgl
    ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : ["--disable-webgl", "--disable-3d-apis"],
});
const report = { webgl };

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto(base, { waitUntil: "load" });
  const row = (report[width] = { intro: {}, flight: {}, errors });

  if (webgl) {
    // Record when the intro starts (data-intro becomes "run"), to within one polling frame.
    await page.waitForFunction(
      () => document.documentElement.dataset.intro === "run" && (window.__introAt = performance.now()),
      null,
      { polling: 16, timeout: 15000 },
    );
    for (const at of [900, 2000, 3600]) {
      await page.waitForFunction((at) => performance.now() - window.__introAt >= at, at, {
        polling: 16,
        timeout: 15000,
      });
      const took = await page.evaluate(() => Math.round(performance.now() - window.__introAt));
      await page.screenshot({ path: path.join(outDir, `intro-${at}-${width}.png`) });
      row.intro[at] = {
        shotAtMs: took,
        intro: await page.evaluate(() => document.documentElement.dataset.intro ?? null),
      };
    }
  }
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, {
    timeout: 15000,
  });

  const geometry = await page.evaluate(() => {
    const gap = document.querySelector(".ridge-gap");
    const sheet = document.querySelector(".ridge-sheet");
    return {
      top: gap.getBoundingClientRect().top + scrollY,
      gap: gap.offsetHeight,
      sheet: sheet.offsetHeight,
      flight: document.documentElement.dataset.flight ?? null,
    };
  });
  row.geometry = geometry;
  const shots = {};
  for (const p of [0, 0.03, 0.2, 0.45, 0.75, 0.97, 1]) {
    const y = Math.round(geometry.top + p * (geometry.gap - geometry.sheet));
    await page.evaluate((y) => window.scrollTo(0, y), y);
    // At rest: the eased progress matches the target for 500 ms; at the ends, the DOM map is back.
    const want = geometry.gap > geometry.sheet ? p : 0;
    await page
      .waitForFunction(
        (want) => {
          const sheet = document.querySelector(".ridge-sheet");
          const now = sheet.dataset.progress === undefined ? want : Number(sheet.dataset.progress);
          const end = want === 0 || want === 1;
          const settled = end ? !sheet.hasAttribute("data-flying") : Math.abs(now - want) < 0.0015;
          window.__still = settled ? (window.__still ?? performance.now()) : undefined;
          return window.__still !== undefined && performance.now() - window.__still > 500;
        },
        want,
        { polling: 50, timeout: 30000 },
      )
      .catch(() => {});
    const file = path.join(outDir, `flight-${String(p).replace(".", "_")}-${width}.png`);
    await page.screenshot({ path: file });
    shots[p] = file;
    row.flight[p] = await page.evaluate(() => ({
      progress: document.querySelector(".ridge-sheet").dataset.progress ?? null,
      flying: !!document.querySelector("[data-flying]"),
      hud: document.querySelector(".ridge-hud-value").textContent,
    }));
  }

  // Pixel comparisons, decoded in the page: handoff frames and the paper colour of the clear area.
  const png = (file) => fs.readFileSync(file).toString("base64");
  row.handoff = await page.evaluate(
    async ({ pairs, sky }) => {
      const decode = (src) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            resolve(ctx.getImageData(0, 0, image.width, image.height).data);
          };
          image.src = `data:image/png;base64,${src}`;
        });
      const out = {};
      for (const [name, a, b] of pairs) {
        const [x, y] = await Promise.all([decode(a), decode(b)]);
        let differ = 0;
        let total = 0;
        let worst = 0;
        for (let i = 0; i < x.length; i += 4) {
          const d = Math.max(
            Math.abs(x[i] - y[i]),
            Math.abs(x[i + 1] - y[i + 1]),
            Math.abs(x[i + 2] - y[i + 2]),
          );
          total += d;
          worst = Math.max(worst, d);
          if (d > 8) differ += 1;
        }
        const pixels = x.length / 4;
        out[name] = {
          pixelsOver8: differ,
          share: `${((differ / pixels) * 100).toFixed(3)}%`,
          meanDiff: +(total / pixels).toFixed(3),
          worst,
        };
      }
      // Clear colour (sky above the sheet) at p = 0.75, 70 px below the top centre: must equal --paper.
      const skyPixels = await decode(sky.src);
      const i = (70 * sky.width + Math.round(sky.width / 2)) * 4;
      out.sky = [skyPixels[i], skyPixels[i + 1], skyPixels[i + 2]];
      return out;
    },
    {
      pairs: [
        ["start: DOM p0 vs WebGL p0.03", png(shots[0]), png(shots[0.03])],
        ["end: DOM p1 vs WebGL p0.97", png(shots[1]), png(shots[0.97])],
      ],
      sky: { src: png(shots[0.75]), width },
    },
  );
  await page.close();
}
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
