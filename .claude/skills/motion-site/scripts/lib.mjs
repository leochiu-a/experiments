// Shared helpers for the motion-site scripts. Dependencies (playwright, htmlparser2) are resolved
// from the project in the current working directory, so run the scripts from the project root.
import { createRequire } from "node:module";

const fromProject = createRequire(`${process.cwd()}/`);

export function load(name) {
  try {
    return fromProject(name);
  } catch {
    console.error(`Cannot find "${name}" from ${process.cwd()}. Run from the project root after: npm i -D ${name}`);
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
