// Motion-on smoke test of every route: loads each with WebGL available, scrolls to the bottom and
// reports HTTP status, page errors, console errors, requests still open after load, and where the
// page ended up. Run after every merge or integration step, not only at the end.
//
// Usage: node <skill>/scripts/smoke.mjs <baseUrl> <path> [path...] [--width 1440] [--reduced]
//          [--state "document.documentElement.dataset"]   (an expression to print per route)
//          [--allow "api/weather|/no-such-page/"]          (regex of URLs whose HTTP errors are expected)
import { load, parseArgs, WEBGL_ARGS } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [base, ...paths] = positional;
if (!base || !paths.length) {
  console.error("Usage: smoke.mjs <baseUrl> <path> [path...] [--width 1440] [--reduced] [--state <js expression>]");
  process.exit(1);
}
const allow = typeof options.allow === "string" ? new RegExp(options.allow) : null;
const { chromium } = load("playwright");
const browser = await chromium.launch({ args: WEBGL_ARGS });
let failed = false;

for (const route of paths) {
  const page = await browser.newPage({
    viewport: { width: Number(options.width ?? 1440), height: 900 },
    reducedMotion: options.reduced ? "reduce" : "no-preference",
  });
  const problems = [];
  const open = new Map();
  page.on("pageerror", (error) => problems.push(`pageerror: ${String(error).slice(0, 240)}`));
  page.on("console", (message) => {
    // Resource failures are reported below with their URL; the console copy has none.
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource"))
      problems.push(`console: ${message.text().slice(0, 240)}`);
  });
  page.on("request", (request) => open.set(request, request.url()));
  page.on("requestfinished", (request) => open.delete(request));
  page.on("requestfailed", (request) => {
    if (!allow?.test(request.url())) problems.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ""}`);
    open.delete(request);
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && !allow?.test(response.url())) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });

  const response = await page.goto(base.replace(/\/$/, "") + route, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const openedAt = await page.evaluate(() => Math.round(window.scrollY));
  await page.evaluate(async () => {
    for (let y = window.scrollY; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  await page.waitForTimeout(1200);
  const state = await page.evaluate((expression) => {
    const out = { title: document.title, path: location.pathname, canvases: document.querySelectorAll("canvas").length };
    if (expression) {
      try {
        out.state = JSON.parse(JSON.stringify((0, eval)(expression)));
      } catch (error) {
        out.state = `error: ${error}`;
      }
    }
    return out;
  }, typeof options.state === "string" ? options.state : "");
  const pending = [...open.values()];
  if (problems.length || pending.length) failed = true;
  console.log(`\n${route}  HTTP ${response?.status()}  opened at y=${openedAt}`);
  console.log(`  ${JSON.stringify(state)}`);
  for (const line of problems) console.log(`  ! ${line}`);
  for (const url of pending) console.log(`  ! still open after load: ${url} (an unread body or stream; hangs networkidle)`);
  if (!problems.length && !pending.length) console.log("  ok");
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
