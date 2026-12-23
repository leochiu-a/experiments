// Motion-on smoke test of every route: loads each with WebGL available, scrolls to the bottom with
// real wheel input and waits for scrolling to settle, then reports HTTP status, page errors, console
// errors, requests still open after load, a window left covered by one flat colour, and where the page ended up. Run after every merge or
// integration step, not only at the end.
//
// Usage: node <skill>/scripts/smoke.mjs <baseUrl> <path> [path...] [--width 1440] [--reduced]
//          [--state "document.documentElement.dataset"]   (an expression to print per route)
//          [--expect-404 /no-such-page/,/gone/]            (routes whose document must be a 404)
//          [--allow "api/weather"]                         (regex of URLs whose HTTP errors are expected;
//                                                            matched against every URL in a redirect chain)
import { load, parseArgs, wheelThrough, WEBGL_ARGS } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [base, ...paths] = positional;
if (!base || !paths.length) {
  console.error("Usage: smoke.mjs <baseUrl> <path> [path...] [--width 1440] [--reduced] [--state <js expression>]");
  process.exit(1);
}
const allowPattern = typeof options.allow === "string" ? new RegExp(options.allow) : null;
const expect404 = new Set(typeof options["expect-404"] === "string" ? options["expect-404"].split(",") : []);
// Next.js and others redirect /x/ → /x: test every URL the request passed through.
const chain = (request) => {
  const urls = [];
  for (let at = request; at; at = at.redirectedFrom()) urls.push(at.url());
  return urls;
};
const allowed = (request) => !!allowPattern && chain(request).some((url) => allowPattern.test(url));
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
    if (!allowed(request)) problems.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ""}`);
    open.delete(request);
  });
  const wants404 = expect404.has(route);
  page.on("response", (response) => {
    const request = response.request();
    const isDocument = request.isNavigationRequest() && request.frame() === page.mainFrame();
    if (isDocument && wants404 && response.status() === 404) return;
    if (response.status() >= 400 && !allowed(request)) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });

  const response = await page.goto(base.replace(/\/$/, "") + route, { waitUntil: "load" });
  if (wants404 && response?.status() !== 404) problems.push(`expected a 404 document, got HTTP ${response?.status()}`);
  await page.waitForTimeout(2500);
  const openedAt = await page.evaluate(() => Math.round(window.scrollY));
  await wheelThrough(page);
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
  // A cover that nobody lifted has no errors: the window is one flat colour and compresses to almost nothing.
  // A long opening looks the same for a while, so look again before saying so.
  const flat = async () => (await page.screenshot()).length < 9000;
  if ((await flat()) && (await page.waitForTimeout(6000), await flat())) problems.push("the window is one flat colour (a cover left down?)");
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
