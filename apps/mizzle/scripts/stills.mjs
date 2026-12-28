// The still pictures for the page without motion, taken from the page itself.
// Usage, with the built page served: node scripts/stills.mjs http://localhost:3224/mizzle/
import { chromium } from "playwright";
import sharp from "sharp";

const FIRST = 5.1;
const STEP = 1.15;
const CARRY = FIRST + 8 * STEP;
const NAMES = ["daylight", "drizzle", "gust", "cloud", "forecast", "pressure", "hail", "rainbow"];
const out = new URL("../public/img/", import.meta.url).pathname;

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.5 });
await page.goto(process.argv[2]);
await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
const only = (css) =>
  page.evaluate((text) => {
    const sheet = document.querySelector("#only") ?? document.head.appendChild(Object.assign(document.createElement("style"), { id: "only" })); // prettier-ignore
    sheet.textContent = text;
  }, css);
const BARE =
  ".tags { display: none !important } .site-bar, .header, [data-cue], .ruler { visibility: hidden !important }";
const at = async (v, wait = 2600) => {
  await page.evaluate((to) => {
    const stage = document.querySelector(".stage");
    scrollTo(0, (to * stage.offsetHeight) / Number(getComputedStyle(stage).getPropertyValue("--stage")));
  }, v);
  await page.waitForTimeout(wait);
};
const take = async (name, clip, width, quality = 80) =>
  sharp(await page.screenshot({ clip })).resize({ width }).webp({ quality }).toFile(`${out}${name}.webp`); // prettier-ignore

await only(BARE);
await at(0, 1600);
await take("hero", { x: 250, y: 50, width: 900, height: 900 }, 1000);
for (const [i, name] of NAMES.entries()) {
  // The clouds shuffle for a while before they agree, and the sun looks best in the morning.
  await at(FIRST + i * STEP, name === "cloud" ? 6200 : 2600);
  await take(name, { x: 290, y: 90, width: 820, height: 820 }, 640);
}
await at(CARRY + 1.75);
await take("weight", { x: 0, y: 60, width: 1400, height: 875 }, 1200);
await at(2.8);
const hole = await page.locator(".desk__hole").boundingBox();
await take("desk", hole, 1000);

// The drawing alone, its darkness turned into light lines on nothing.
await only(`${BARE} .leads, .labels { visibility: hidden !important }`);
const shot = sharp(await page.screenshot({ clip: hole })).greyscale();
const { data, info } = await shot.raw().toBuffer({ resolveWithObject: true });
const lines = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  const ink = Math.min(1, Math.max(0, (214 - data[i * info.channels]) / 110));
  lines.set([181, 175, 166, ink * 255], i * 4);
}
await sharp(lines, { raw: { width: info.width, height: info.height, channels: 4 } }).resize({ width: 900 }).webp({ quality: 80 }).toFile(`${out}drawing.webp`); // prettier-ignore
await browser.close();
