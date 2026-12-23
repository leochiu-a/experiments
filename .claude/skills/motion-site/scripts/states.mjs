// The fallback states every motion site owes, in one report: motion on, no WebGL, reduced motion,
// motion off (?motion=off), deep links, and switching motion at runtime mid-page. For each it
// counts the WebGL contexts the page asked for, canvases, errors and where the page sits.
//
// Usage: node <skill>/scripts/states.mjs <baseUrl> <path> [path...]
//          [--toggle 'document.querySelector("[data-motion-switch]").click()']
//          [--deep "/#work,/about/#team"] [--state 'document.documentElement.dataset'] [--width 1440]
//          [--ready '!("loading" in document.documentElement.dataset)']   (wait for this, up to 20 s)
//
// Read the report against the spec's "Fallbacks and states": under reduced motion and motion off,
// expect 0 WebGL contexts and no intro; without WebGL, no errors and the still versions shown;
// after toggling, the same canvas count as before and the reader on the same line.
import { load, NO_WEBGL_ARGS, parseArgs, waitForStill, WEBGL_ARGS } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [base, ...paths] = positional;
if (!base || !paths.length) {
  console.error("Usage: states.mjs <baseUrl> <path...> [--toggle <js>] [--deep '/#a,/b/#c'] [--state <js>]");
  process.exit(1);
}
const root = base.replace(/\/$/, "");
const width = Number(options.width ?? 1440);
const stateExpression = typeof options.state === "string" ? options.state : "({ ...document.documentElement.dataset })";
const { chromium } = load("playwright");
const withGl = await chromium.launch({ args: WEBGL_ARGS });
const withoutGl = await chromium.launch({ args: NO_WEBGL_ARGS });

async function visit(browser, url, context = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, ...context });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error).slice(0, 200)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text().slice(0, 200)));
  await page.addInitScript(() => {
    window.__contexts = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (type === "webgl2" || type === "webgl") window.__contexts += 1;
      return original.call(this, type, ...rest);
    };
  });
  await page.goto(url, { waitUntil: "load" });
  if (typeof options.ready === "string") {
    await page.waitForFunction(options.ready, null, { timeout: 20000 }).catch(() => errors.push("never ready"));
  }
  await page.waitForTimeout(1500);
  return { page, errors };
}

const snapshot = (page, errors) =>
  page.evaluate(
    (expression) => ({
      y: Math.round(scrollY),
      webglContexts: window.__contexts,
      canvases: document.querySelectorAll("canvas").length,
      state: (() => {
        try {
          return JSON.parse(JSON.stringify((0, eval)(expression)));
        } catch (error) {
          return `error: ${error}`;
        }
      })(),
    }),
    stateExpression,
  ).then((out) => ({ ...out, errors }));

const report = {};
const modes = {
  motion: [withGl, {}, ""],
  noWebgl: [withoutGl, {}, ""],
  reduced: [withGl, { reducedMotion: "reduce" }, ""],
  motionOff: [withGl, {}, "?motion=off"],
};
for (const [mode, [browser, context, query]] of Object.entries(modes)) {
  report[mode] = {};
  for (const route of paths) {
    const { page, errors } = await visit(browser, root + route + query, context);
    report[mode][route] = await snapshot(page, errors);
    await page.close();
  }
}

const deep = typeof options.deep === "string" ? options.deep.split(",") : [];
report.deepLinks = {};
for (const link of deep) {
  const { page, errors } = await visit(withGl, root + link);
  await waitForStill(page);
  report.deepLinks[link] = await snapshot(page, errors);
  await page.close();
}

if (typeof options.toggle === "string") {
  // Mid-page on the first route: switch motion 6 times (ends where it started) and compare.
  const { page, errors } = await visit(withGl, root + paths[0]);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.4));
  await waitForStill(page);
  const before = await snapshot(page, [...errors]);
  const steps = [];
  for (let i = 0; i < 6; i += 1) {
    await page.evaluate((code) => (0, eval)(code), options.toggle);
    await page.waitForTimeout(700);
    await waitForStill(page);
    steps.push(await page.evaluate(() => ({ y: Math.round(scrollY), canvases: document.querySelectorAll("canvas").length, motion: document.documentElement.getAttribute("data-motion") })));
  }
  report.toggle = { before, steps, after: await snapshot(page, errors) };
  await page.close();
}

console.log(JSON.stringify(report, null, 2));
await withGl.close();
await withoutGl.close();
