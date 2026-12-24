// Frames of the running page at given moments of the tide, on the real GPU, and a sheet of all of them.
//
//   node scripts/frames.mjs <out> --at 0,0.9,1.6 [--width 1440] [--height 900] [--draw] [--address http://…]
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import sharp from "sharp";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    at: { type: "string", default: "0" },
    width: { type: "string", default: "1440" },
    height: { type: "string" },
    ratio: { type: "string", default: "1" },
    draw: { type: "boolean" },
    address: { type: "string", default: "http://localhost:3214/wrack/" },
  },
});
const out = positionals[0];
const width = Number(values.width);
const height = Number(values.height ?? (width < 700 ? 844 : 900));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const moments = values.at.split(",").map(Number);
const shots = moments.map((at) => join(out, `${width}-${at.toFixed(2).padStart(5, "0")}.png`));
// Three pages side by side, unless one reader has to write first and be seen losing it.
const pages = values.draw ? 1 : Math.min(3, moments.length);
await Promise.all(
  Array.from({ length: pages }, async (_, first) => {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: Number(values.ratio),
    });
    page.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 1500)),
    );
    page.on("pageerror", (e) => console.log("pageerror", e.message));
    page.setDefaultTimeout(12000);
    await page.goto(values.address);
    await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
    await page.waitForTimeout(900);
    let drawn = !values.draw;
    for (let n = first; n < moments.length; n += pages) {
      if (!drawn && moments[n] > 13) {
        drawn = true;
        await write(page, 13.3);
      }
      await page.evaluate((y) => scrollTo(0, y), moments[n] * height);
      await page.waitForTimeout(1300);
      await page.screenshot({ path: shots[n] });
    }
  }),
);
await browser.close();

/** A word in the wet sand, by mouse. */
async function write(page, at) {
  await page.evaluate((y) => scrollTo(0, y), at * height);
  await page.waitForTimeout(1200);
  const lines = [
    [0, 0, 0, 1, 0.5, 0.6, 1, 1, 1, 0],
    [1.4, 0.5, 1.9, 0.1, 2.3, 0.5, 1.9, 1, 1.4, 0.5],
  ];
  for (const line of lines) {
    const to = (n) => [width * 0.3 + line[n] * width * 0.12, height * 0.36 + line[n + 1] * height * 0.16];
    await page.mouse.move(...to(0));
    await page.mouse.down();
    for (let n = 2; n < line.length; n += 2) await page.mouse.move(...to(n), { steps: 14 });
    await page.mouse.up();
  }
}

const w = width < 700 ? 260 : 640;
const h = Math.round((w * height) / width);
const across = Math.min(shots.length, width < 700 ? 6 : 3);
const cells = await Promise.all(
  shots.map(async (file, n) => ({
    input: await sharp(file).resize(w, h).toBuffer(),
    left: (n % across) * (w + 6),
    top: Math.floor(n / across) * (h + 6),
  })),
);
await sharp({
  create: {
    width: across * (w + 6),
    height: Math.ceil(shots.length / across) * (h + 6),
    channels: 3,
    background: "#fff",
  },
})
  .composite(cells)
  .jpeg({ quality: 88 })
  .toFile(join(out, `sheet-${width}.jpg`));
