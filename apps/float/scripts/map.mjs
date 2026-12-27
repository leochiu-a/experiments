// The map: sixteen tiles of the running island seen straight from above, put together as public/map.webp.
//
// Run from apps/float while `pnpm dev` serves it: node scripts/map.mjs
import { chromium } from "playwright";
import sharp from "sharp";

const TILE = 500;
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: TILE, height: TILE } });
await page.addInitScript(() => {
  const own = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    return own.call(this, kind, kind === "webgl2" ? { ...options, preserveDrawingBuffer: true } : options);
  };
});
const tiles = [];
for (let row = 0; row < 4; row += 1)
  for (let column = 0; column < 4; column += 1) {
    await page.goto(
      `http://localhost:3217/float/?motion=on&hour=0.1&chart=${column * 50 - 75},${row * 50 - 75}`,
    );
    await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
    await page.waitForTimeout(200);
    const data = await page.evaluate(() => document.querySelector(".stage canvas").toDataURL("image/png"));
    tiles.push({ input: Buffer.from(data.split(",")[1], "base64"), left: column * TILE, top: row * TILE });
  }
await browser.close();
const whole = await sharp({ create: { width: TILE * 4, height: TILE * 4, channels: 3, background: "#000" } })
  .composite(tiles)
  .png()
  .toBuffer();
await sharp(whole).resize(1000, 1000).webp({ quality: 80 }).toFile("public/map.webp");
