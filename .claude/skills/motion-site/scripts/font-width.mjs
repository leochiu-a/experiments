// Measures how wide each font renders the same text on two pages (reference and build), so a
// substitute font can be scaled to the original's measure (size-adjust, or font-stretch on a
// variable font with a wdth axis). Width, not x-height, decides where lines break.
//
// Usage: node <skill>/scripts/font-width.mjs <referenceUrl> <buildUrl>
//          --fonts="--font-hed,--font-text,Georgia" [--weights=400,700] [--text="..."]
// A font starting with "--" is read as a CSS custom property on <html> on each page.
import { load, parseArgs } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [refUrl, buildUrl] = positional;
if (!refUrl || !buildUrl || typeof options.fonts !== "string") {
  console.error('Usage: font-width.mjs <referenceUrl> <buildUrl> --fonts="--font-hed,--font-text" [--weights=400,700]');
  process.exit(1);
}
const fonts = options.fonts.split(",").map((font) => font.trim());
const weights = String(options.weights ?? "400,700").split(",").map(Number);
const text = typeof options.text === "string" ? options.text : "The quick brown fox jumps over the lazy dog 0123456789";

const { chromium } = load("playwright");
const browser = await chromium.launch();
const measure = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  const result = await page.evaluate(
    ({ fonts, weights, text }) => {
      const css = getComputedStyle(document.documentElement);
      return fonts.map((font) => {
        const family = font.startsWith("--") ? css.getPropertyValue(font).trim() : font;
        const widths = weights.map((weight) => {
          const probe = document.createElement("span");
          probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-family:${family};font-size:100px;font-weight:${weight}`;
          probe.textContent = text;
          document.body.append(probe);
          const width = probe.getBoundingClientRect().width;
          probe.remove();
          return width;
        });
        return { font, family: family.slice(0, 60), widths };
      });
    },
    { fonts, weights, text },
  );
  await page.close();
  return result;
};
const [ref, build] = [await measure(refUrl), await measure(buildUrl)];
for (const [index, row] of ref.entries()) {
  console.log(`\n${row.font}\n  reference: ${row.family}\n  build:     ${build[index].family}`);
  for (const [w, weight] of weights.entries()) {
    const ratio = build[index].widths[w] / row.widths[w];
    console.log(
      `  weight ${weight}: build/ref = ${ratio.toFixed(3)}  -> multiply the build's current size-adjust (or font-stretch, wdth axis only) by ${(1 / ratio).toFixed(3)}`,
    );
  }
}
await browser.close();
