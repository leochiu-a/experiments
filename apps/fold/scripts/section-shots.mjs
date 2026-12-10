// Usage: node scripts/section-shots.mjs <url> <outPrefix> <width>
// Element screenshots of each page in the roll + the slug bar.
import { chromium } from "playwright";

const [url, out, wArg = "1440"] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(wArg), height: 900 },
  reducedMotion: "reduce",
});
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(async () => {
  for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1500);

const views = await page.$$("main#stories > [data-taxi-view]");
const info = [];
for (const v of views) {
  const meta = await v.evaluate((el) => ({
    path: el.dataset.path,
    page: el.dataset.page,
    order: el.dataset.order,
    h: Math.round(el.getBoundingClientRect().height),
  }));
  if (!meta.h) continue;
  const name = (meta.path || "/").replace(/\//g, "") || "front";
  await v.screenshot({ path: `${out}-${name}-${wArg}.png` });
  info.push({ name, ...meta });
}
const slug = await page.$("footer.slug");
if (slug) await slug.screenshot({ path: `${out}-slug-${wArg}.png` });
console.log(JSON.stringify(info));
await browser.close();
