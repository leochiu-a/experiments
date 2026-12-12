// Shared helpers for the motion-site scripts. Dependencies (playwright, htmlparser2) are resolved
// from the project in the current working directory, so run the scripts from the package that has them.
import { createRequire } from "node:module";

const fromProject = createRequire(`${process.cwd()}/`);

export function load(name) {
  try {
    return fromProject(name);
  } catch {
    console.error(`Cannot find "${name}" from ${process.cwd()}. Add it as a dev dependency (npm i -D / pnpm add -D ${name}) and run from that package.`);
    process.exit(1);
  }
}

/** Chromium flags that give headless Chromium a working WebGL2 (software, via SwiftShader). */
export const WEBGL_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

/** Parses `--key=value`, `--key value` and `--flag`. Use `--key=value` when the value starts with "--". */
export function parseArgs(argv) {
  const positional = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) positional.push(arg);
    else if (arg.includes("=")) options[arg.slice(2, arg.indexOf("="))] = arg.slice(arg.indexOf("=") + 1);
    else if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) options[arg.slice(2)] = true;
    else options[arg.slice(2)] = argv[(i += 1)];
  }
  return { positional, options };
}

/** Launch args that make every WebGL request fail, to check the no-WebGL fallbacks. */
export const NO_WEBGL_ARGS = ["--disable-webgl", "--disable-3d-apis"];

/**
 * Real-GPU launch for frame-time measurements. SwiftShader (WEBGL_ARGS) is for pixels only: it is
 * far too slow for timing. Needs Playwright's full Chromium (`npx playwright install chromium`).
 */
export const GPU_LAUNCH = { channel: "chromium", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] };

/**
 * Resolves once `expression` (evaluated in the page) returns the same JSON for `stableMs` AND for
 * `frames` animation frames. Counting frames matters under SwiftShader, where one frame can take
 * longer than stableMs and a value that is still easing looks "still" between two frames.
 * Default: the scroll position, so smooth scroll (Lenis) has finished easing. For a scroll scene,
 * pass its eased value, e.g. 'document.querySelector("[data-progress]")?.dataset.progress'.
 */
export async function waitForStill(page, expression = "Math.round(scrollY)", { stableMs = 500, frames = 12, maxMs = 15000 } = {}) {
  await page.evaluate(() => {
    window.__stillValue = undefined;
  });
  return page
    .waitForFunction(
      ({ expression, stableMs, frames }) => {
        const now = JSON.stringify((0, eval)(expression) ?? null);
        if (now !== window.__stillValue) {
          window.__stillValue = now;
          window.__stillSince = performance.now();
          window.__stillFrames = 0;
        }
        window.__stillFrames += 1;
        return window.__stillFrames >= frames && performance.now() - window.__stillSince >= stableMs;
      },
      { expression, stableMs, frames },
      { polling: "raf", timeout: maxMs },
    )
    .then(() => true, () => false);
}

/** Scrolls to the bottom with real wheel input (smooth-scroll libraries own scrolling; scrollTo can bypass them). */
export async function wheelThrough(page, { step = 400, pause = 30 } = {}) {
  const { width, height } = page.viewportSize();
  await page.mouse.move(width / 2, height / 2);
  for (let guard = 0; guard < 2000; guard += 1) {
    const atEnd = await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2);
    if (atEnd) break;
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(pause);
  }
  await waitForStill(page);
}

/**
 * Waits for a page whose content arrives after "load" (sections fetched and stitched in by JS):
 * network idle if it comes within `idleMs` (a stuck request must not hang us), then until the
 * number of `selector` matches stops changing for `stableMs`.
 */
export async function waitForContent(page, selector, { idleMs = 10000, stableMs = 1200, maxMs = 20000 } = {}) {
  await page.waitForLoadState("networkidle", { timeout: idleMs }).catch(() => {});
  const started = Date.now();
  let count = -1;
  let since = Date.now();
  while (Date.now() - started < maxMs) {
    const now = await page.locator(selector).count();
    if (now !== count) {
      count = now;
      since = Date.now();
    } else if (Date.now() - since >= stableMs) break;
    await page.waitForTimeout(200);
  }
  return count;
}

/**
 * Scrolls the whole page in steps so lazy content, observers and fonts settle, then returns to the
 * top. Repeats while the page keeps growing (sections appended as the bottom comes near).
 */
export async function settle(page, step = 600, pause = 60, rest = 1500, passes = 8) {
  await page.evaluate(
    async ({ step, pause, rest, passes }) => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      let height = 0;
      for (let pass = 0; pass < passes && document.documentElement.scrollHeight !== height; pass += 1) {
        height = document.documentElement.scrollHeight;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await wait(pause);
        }
        window.scrollTo(0, document.documentElement.scrollHeight);
        await wait(rest);
      }
      window.scrollTo(0, 0);
      await document.fonts.ready;
    },
    { step, pause, rest, passes },
  );
}
