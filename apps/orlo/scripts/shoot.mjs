// Pictures the page takes of itself: stills for when motion is off, the cover for the row of thumbnails, the film.
// The page has to be running (pnpm dev).
//
//   node scripts/shoot.mjs stills | film [address]
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const [what, address = "http://localhost:3213/orlo/"] = process.argv.slice(2);
const to = (...p) => join(import.meta.dirname, "../public", ...p);
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

/** The page with only its scene on it. */
async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(address);
  await page.addStyleTag({
    content:
      "html:not([data-dressed]) body *:not(.page, .stage, .curve, :has(.stage)) { visibility: hidden !important }",
  });
  await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
  await page.waitForTimeout(2500);
  return page;
}
const go = (page, at) =>
  page.evaluate((at) => {
    const box = typeof at === "string" && document.querySelector(at.split("+")[0]);
    const y = box
      ? box.getBoundingClientRect().top + scrollY + Number(at.split("+")[1]) * innerHeight
      : at * innerHeight;
    scrollTo(0, y);
  }, at);

if (what === "stills") {
  await mkdir(to("stills"), { recursive: true });
  const page = await open(1440, 900);
  const list = {
    hero: 0,
    powered: 4.8,
    worn: 3.45,
    lift: 23,
    heat: 24.7,
    round: 25.95,
    flip: 33.8,
    grip: 37,
    reviews: ".reviews+0",
    product: ".product+0.89",
  };
  for (const [name, at] of Object.entries(list)) {
    await go(page, at);
    await page.waitForTimeout(1300);
    await sharp(await page.screenshot())
      .webp({ quality: 76 })
      .toFile(to("stills", `${name}.webp`));
  }
  // The cover is a window on the bench, so its thumbnail is taken from there.
  await go(page, 18.9);
  await page.evaluate(() => (document.documentElement.dataset.dressed = ""));
  await page.waitForTimeout(1300);
  const box = await page.locator(".frame").boundingBox();
  await sharp(await page.screenshot({ clip: box }))
    .resize({ width: 400 })
    .webp({ quality: 78 })
    .toFile(to("pictures", "cover.webp"));
}

if (what === "film") {
  await mkdir(to("film"), { recursive: true });
  const folder = await mkdtemp(join(tmpdir(), "orlo-"));
  const FPS = 24;
  // From, to, seconds.
  const cuts = [
    [0.9, 3.4, 3],
    [9.35, 11.1, 2.4],
    [24, 25.7, 2.2],
    [31.6, 33.1, 1.9],
    [40.6, 42.3, 2.5],
  ];
  const frames = cuts.flatMap(([a, b, s]) =>
    Array.from({ length: Math.round(s * FPS) }, (_, i) => a + ((b - a) * i) / (s * FPS)),
  );
  // Three pages share the work.
  const share = Math.ceil(frames.length / 3);
  await Promise.all(
    [0, 1, 2].map(async (k) => {
      const page = await open(960, 540);
      for (let i = k * share; i < Math.min(frames.length, (k + 1) * share); i++) {
        await go(page, frames[i]);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        await page.screenshot({
          path: join(folder, `${String(i).padStart(4, "0")}.jpg`),
          type: "jpeg",
          quality: 92,
        });
      }
    }),
  );
  execFileSync("ffmpeg", [
    ..."-y -loglevel error -framerate".split(" "),
    String(FPS),
    "-i",
    join(folder, "%04d.jpg"),
    ..."-c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart".split(" "),
    to("film", "orlo.mp4"),
  ]);
  await sharp(join(folder, "0014.jpg"))
    .extract({ left: 240, top: 135, width: 480, height: 270 })
    .webp({ quality: 78 })
    .toFile(to("film", "orlo.webp"));
  await rm(folder, { recursive: true });
}
await browser.close();
