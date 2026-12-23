// The still page's pictures, the poster and the screenshot, taken from the running app:
//   pnpm dev, then node scripts/stills.mjs
// Needs cwebp and magick. Run it again after changing a scene.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const URL = "http://localhost:3208/spare/";
const root = new globalThis.URL("../../..", import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), "spare-"));
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const shot = async (at, name, hide = true) => {
  await page.goto("about:blank");
  await page.goto(`${URL}#at=${at}`);
  await page.waitForSelector(".hud", { state: "attached" });
  if (hide) await page.addStyleTag({ content: ".live { visibility: hidden }" });
  await page.mouse.move(760, 330);
  await page.waitForTimeout(at.startsWith("4") ? 4500 : 2500);
  const file = join(tmp, `${name}.png`);
  await page.screenshot({ path: file });
  return file;
};
for (const [i, at] of ["0.79", "1.57", "2.23", "3.81", "4.0"].entries())
  execFileSync("cwebp", ["-quiet", "-q", "80", await shot(at, i), "-o", `public/stills/${i + 1}.webp`]);
execFileSync("magick", [
  await shot("0.79", "poster"),
  "-resize",
  "1440x",
  "-quality",
  "82",
  join(root, "apps/home/public/posters/spare.jpg"),
]);
execFileSync("magick", [
  await shot("1.57", "readme", false),
  "-resize",
  "1440x",
  "-quality",
  "82",
  join(root, "docs/screenshots/spare.jpg"),
]);
await browser.close();
