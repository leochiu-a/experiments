// The picture of this experiment on the index and in the README: node scripts/poster.mjs, with a preview running.
import { chromium } from "playwright";
import sharp from "sharp";

const root = new URL("../../../", import.meta.url).pathname;
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3216/vanitas/");
await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
await page.addStyleTag({ content: ".site-bar{display:none!important}" });
await page.waitForTimeout(3000);
const shot = await page.screenshot();
await browser.close();
for (const to of ["apps/home/public/posters/vanitas.jpg", "docs/screenshots/vanitas.jpg"])
  await sharp(shot)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(root + to);
