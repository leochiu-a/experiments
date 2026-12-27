// Looks at the page the way a reader scrolls it: node scripts/shots.mjs <out folder> [--w 1440 --h 900 --at 0,700,1400 --url … --motion off]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const opt = (name, or) =>
  process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : or;
const out = process.argv[2];
const [width, height] = [Number(opt("w", 1440)), Number(opt("h", 900))];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu"] });
const motion = opt("motion", "");
const url = `${opt("url", "http://localhost:3216/vanitas/")}${motion ? `?motion=${motion}` : ""}`;
async function open(first) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 700,
    hasTouch: width < 700,
    deviceScaleFactor: 1,
  });
  if (first) {
    page.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text(), m.location().url),
    );
    page.on("pageerror", (e) => console.log("pageerror", e.message));
  }
  const t0 = Date.now();
  await page.goto(url);
  await page.waitForFunction(() => !("loading" in document.documentElement.dataset), null, {
    timeout: 15000,
  });
  if (first) console.log("content after", Date.now() - t0, "ms");
  await page.waitForTimeout(2600);
  return page;
}
const pages = await Promise.all([open(true), open(false), open(false)]);
const all = await pages[0].evaluate(() => document.documentElement.scrollHeight);
const wide = (await pages[0].evaluate(() => innerWidth)) - width;
console.log("page", all, "sticks out sideways by", wide);
const step = Number(opt("step", 0));
const stops = step
  ? Array.from({ length: Math.ceil((all - height) / step) + 1 }, (_, i) => Math.min(all - height, i * step))
  : opt("at", "0").split(",").map(Number);
const share = Math.ceil(stops.length / pages.length);
await Promise.all(
  pages.map(async (page, k) => {
    let at = 0;
    for (const y of stops.slice(k * share, (k + 1) * share)) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(Math.abs(y - at) > height * 2 ? 1800 : 650);
      at = y;
      await page.screenshot({
        path: `${out}/${String(stops.indexOf(y)).padStart(3, "0")}-${y}.jpg`,
        quality: 80,
        type: "jpeg",
      });
    }
  }),
);
await browser.close();
