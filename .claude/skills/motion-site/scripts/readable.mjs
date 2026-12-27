// Contrast of every line of text against the pixels really behind it, at many scroll positions. For words over
// canvases, pictures and moving scenes, where no stylesheet can tell. Judged by the worst fifth of the pixels, as those
// are the letters one stumbles over: 4.5:1, or 3:1 for large type. Text shadows count as background.
//
// Usage: node <skill>/scripts/readable.mjs <url> [--width 1440 --height 900 --step 450] [--ready '<js>']
//        [--skip '<selector>'] [--top 0] [--wait 700]
//   --ready  true once the opening is over, e.g. '!("loading" in document.documentElement.dataset)'
//   --skip   text that is meant to be hard to read, or controls checked elsewhere
//   --wait   milliseconds after each step; longer than the reveals, or lines still under their cover are reported
//   --top    height of an opaque bar at the top; text under it is not looked at
import { GPU_LAUNCH, load, parseArgs } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [url] = positional;
if (!url) {
  console.error("Usage: readable.mjs <url> [--width 1440 --height 900 --step 450 --ready <js> --skip <selector> --top 0]");
  process.exit(1);
}
const { chromium } = load("playwright");
const sharp = load("sharp");
const [width, height, step, bar] = [options.width ?? 1440, options.height ?? 900, options.step ?? 450, options.top ?? 0].map(Number);
const browser = await chromium.launch(GPU_LAUNCH);
const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

const findText = ({ skip, bar }) => {
  const found = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const text = walk.currentNode.data.trim();
    const element = walk.currentNode.parentElement;
    if (!text || element.closest("script, style, noscript") || (skip && element.closest(skip))) continue;
    const style = getComputedStyle(element);
    let seen = style.visibility === "visible" ? 1 : 0;
    for (let e = element; e; e = e.parentElement) seen *= Number(getComputedStyle(e).opacity);
    if (seen < 0.9) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    for (const r of range.getClientRects()) {
      if (r.width < 6 || r.height < 6 || r.top < bar || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) continue;
      // Clipped, or something lies over it: there is nothing to read.
      const over = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const place = over.indexOf(element);
      const covered = over.slice(0, Math.max(0, place)).some((e) => !e.contains(element) && !element.contains(e) && getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)");
      if (covered) continue;
      const size = parseFloat(style.fontSize);
      const ink = element.namespaceURI.endsWith("svg") ? style.fill : style.color;
      // color-mix() computes to `color(srgb …)`, whose parts run from 0 to 1.
      const scale = ink.startsWith("color(") ? 255 : 1;
      const colour = ink.match(/[\d.]+/g).map((v, n) => (n < 3 ? v * scale : Number(v)));
      found.push({ text: text.slice(0, 44), x: r.left, y: r.top, w: r.width, h: r.height, colour, large: size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700) });
    }
  }
  return found;
};

async function look(share, of) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });
  await page.goto(url, { waitUntil: "load" });
  if (options.ready) await page.waitForFunction(options.ready, null, { timeout: 20000 });
  await page.addStyleTag({ content: ".blind *{color:transparent!important;transition:none!important}.blind text{fill:transparent!important}" });
  await page.waitForTimeout(2600);
  const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const stops = Math.ceil(end / step) + 1;
  const low = [];
  let lines = 0;
  for (let i = Math.floor((stops / of) * share); i < Math.floor((stops / of) * (share + 1)); i += 1) {
    const y = Math.min(end, i * step);
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(lines ? Number(options.wait ?? 700) : 1800);
    const texts = await page.evaluate(findText, { skip: options.skip, bar });
    await page.evaluate(() => document.documentElement.classList.add("blind"));
    const { data, info } = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await page.evaluate(() => document.documentElement.classList.remove("blind"));
    for (const t of texts) {
      lines += 1;
      const ratios = [];
      const alpha = t.colour[3] ?? 1;
      for (let py = Math.floor(t.y); py < Math.min(info.height, t.y + t.h); py += 2)
        for (let px = Math.floor(t.x); px < Math.min(info.width, t.x + t.w); px += 2) {
          const at = (py * info.width + px) * 3;
          const back = [data[at], data[at + 1], data[at + 2]];
          const front = back.map((v, n) => t.colour[n] * alpha + v * (1 - alpha));
          const [a, b] = [luminance(back), luminance(front)];
          ratios.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
        }
      const ratio = ratios.sort((a, b) => a - b)[Math.floor(ratios.length * 0.2)];
      if (ratio < (t.large ? 3 : 4.5)) low.push(`${String(y).padStart(7)}  ${ratio.toFixed(2).padStart(5)}  ${t.text}`);
    }
  }
  await page.close();
  return { low, lines };
}

const parts = await Promise.all([0, 1, 2, 3].map((n) => look(n, 4)));
await browser.close();
const low = parts.flatMap((p) => p.low);
if (low.length) console.log(` scroll  ratio  text\n${low.join("\n")}`);
console.log(`${parts.reduce((n, p) => n + p.lines, 0)} lines looked at, ${low.length} hard to read`);
