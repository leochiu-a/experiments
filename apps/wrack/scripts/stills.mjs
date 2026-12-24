// The photographs for the still page, and the poster: taken by the page itself, with its words out of the way.
// The page has to be running (pnpm dev).   node scripts/stills.mjs [things water poster]
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const asked = process.argv.slice(2);
const wants = (what) => !asked.length || asked.includes(what);
const to = (...p) => join(import.meta.dirname, "../public/stills", ...p);
const H = 900;
await mkdir(to(), { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

async function open(bare, ratio = 1.5) {
  const page = await browser.newPage({ viewport: { width: 1440, height: H }, deviceScaleFactor: ratio });
  page.setDefaultTimeout(15000);
  await page.goto("http://localhost:3214/wrack/");
  await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
  await page.addStyleTag({ content: ".level, .tools, .site-bar { visibility: hidden !important }" });
  if (bare) {
    // Lettering without size and text without boxes leave the sand alone; the sea measures again when the window changes.
    await page.addStyleTag({
      content:
        ".cut { font-size: 0 !important } [data-ink] { display: none } .staff { right: -300px !important }",
    });
    await page.setViewportSize({ width: 1440, height: H + 1 });
    await page.waitForTimeout(600);
    await page.setViewportSize({ width: 1440, height: H });
  }
  await page.waitForTimeout(1200);
  return page;
}
const go = async (page, v) => {
  await page.evaluate((y) => scrollTo(0, y), v * H);
  await page.waitForTimeout(3500);
};

await Promise.all([
  wants("things") &&
    (async () => {
      const page = await open(true);
      // Just before the walk that follows each ebb.
      const at = { boot: 4.12, forks: 6.4, bottle: 8.62, key: 10.9, chair: 13.4 };
      for (const [id, v] of Object.entries(at)) {
        await go(page, v);
        const box = await page.locator(`[data-thing=${id}]`).boundingBox();
        // Sand all round, for the still page to fade.
        const room = 0.09 * Math.max(box.width, box.height);
        const x = Math.max(0, box.x - room);
        const y = Math.max(0, box.y - room);
        const shot = await page.screenshot({
          clip: {
            x,
            y,
            width: box.x + box.width + room - x,
            height: Math.min(H, box.y + box.height + room) - y,
          },
        });
        await sharp(shot)
          .webp({ quality: 80 })
          .toFile(to(`${id}.webp`));
      }
    })(),
  wants("water") &&
    (async () => {
      const page = await open(true, 1.25);
      await go(page, 1.15);
      const shot = sharp(await page.screenshot());
      const { width, height } = await shot.metadata();
      await shot
        .extract({ left: 0, top: height - Math.floor(height * 0.7), width, height: Math.floor(height * 0.7) })
        .webp({ quality: 74 })
        .toFile(to("water.webp"));
    })(),
  wants("poster") &&
    (async () => {
      const page = await open(false, 1);
      await go(page, 1.32);
      for (const file of ["apps/home/public/posters/wrack.jpg", "docs/screenshots/wrack.jpg"])
        await sharp(await page.screenshot())
          .jpeg({ quality: 84 })
          .toFile(join(import.meta.dirname, "../../..", file));
    })(),
]);
await browser.close();
