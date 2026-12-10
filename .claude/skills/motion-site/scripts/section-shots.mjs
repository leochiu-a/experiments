// Element screenshots of each top-level section of a page, plus their heights.
// Run the same command against the reference and the build, then compare with compare-shots.mjs.
//
// Usage: node <skill>/scripts/section-shots.mjs <url> <outDir> [--width 1440] [--height 900]
//          [--selector "main > *"] [--name-attr data-path] [--motion] [--wait 1500]
//          [--hide "header.nav,.toast"] [--keep-fixed]
//
// Fixed elements outside the captured sections (a nav bar, a HUD) would be painted over every element
// screenshot, so they are hidden during the shots; --keep-fixed keeps them, --hide adds more.
//
// Defaults to reduced motion so shots are deterministic; pass --motion to shoot with motion on.
// Each file is <outDir>/<name>-<width>.png, the name taken from --name-attr, then id, then index.
import fs from "node:fs";
import path from "node:path";
import { load, parseArgs, settle, waitForContent, WEBGL_ARGS } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [url, outDir] = positional;
if (!url || !outDir) {
  console.error("Usage: section-shots.mjs <url> <outDir> [--width 1440] [--selector 'main > *'] [--motion]");
  process.exit(1);
}
const width = Number(options.width ?? 1440);
const height = Number(options.height ?? 900);
const selector = options.selector ?? "main > *";
const nameAttr = options["name-attr"] ?? "data-path";
fs.mkdirSync(outDir, { recursive: true });

const { chromium } = load("playwright");
const browser = await chromium.launch({ args: WEBGL_ARGS });
const page = await browser.newPage({
  viewport: { width, height },
  reducedMotion: options.motion ? "no-preference" : "reduce",
});
// "load" plus a bounded wait, not a bare "networkidle": one request left open (an unread response
// body, a stream) would hang networkidle forever (smoke.mjs lists such requests), while sections
// stitched in by JS after load must still be waited for.
await page.goto(url, { waitUntil: "load" });
await waitForContent(page, selector);
await settle(page);
await waitForContent(page, selector);
await page.waitForTimeout(Number(options.wait ?? 1500));

await page.evaluate(
  ({ selector, hide, keepFixed }) => {
    const sections = [...document.querySelectorAll(selector)];
    const inside = (element) => sections.some((section) => section.contains(element));
    const hidden = hide ? [...document.querySelectorAll(hide)] : [];
    if (!keepFixed)
      for (const element of document.querySelectorAll("body *"))
        if (getComputedStyle(element).position === "fixed" && !inside(element)) hidden.push(element);
    for (const element of hidden) element.style.setProperty("visibility", "hidden", "important");
  },
  { selector, hide: typeof options.hide === "string" ? options.hide : "", keepFixed: !!options["keep-fixed"] },
);

const sections = await page.$$(selector);
const report = [];
for (const [index, section] of sections.entries()) {
  const meta = await section.evaluate(
    (element, nameAttr) => ({
      raw: element.getAttribute(nameAttr) || element.id || "",
      height: Math.round(element.getBoundingClientRect().height),
    }),
    nameAttr,
  );
  if (!meta.height) continue;
  const name = meta.raw.replace(/^\/|\/$/g, "").replace(/[^a-z0-9-]+/gi, "-") || (meta.raw ? "root" : `section-${index}`);
  await section.screenshot({ path: path.join(outDir, `${name}-${width}.png`) });
  report.push({ name, height: meta.height });
}
fs.writeFileSync(path.join(outDir, `heights-${width}.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
await browser.close();
