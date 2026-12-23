// Pictures for the still page (reduced motion, no WebGL2): each scene and each bottle, taken from the
// running app. Usage: start the app, then `node scripts/stills.mjs [http://localhost:3207/inkwell/]`.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:3207/inkwell/";
// Section, and how far into it (in viewport heights) the picture is taken.
const SCENES = {
  wander: 1.45,
  profile: 0.05,
  approach: 0.5,
  portal: 1.1,
  hand: 0.1,
  gate: 0.3,
  dark: 0.5,
  hall: 1.75,
  choice: 1.55,
  pour: 0.5,
  drift: 0.62,
  crack: 0.12,
  ruin: 1.95,
};
const out = new URL("../public/stills/", import.meta.url).pathname;
const raw = mkdtempSync(join(tmpdir(), "stills-"));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(url);
await page.waitForSelector('.gate-screen[data-phase="ask"]', { timeout: 60000 });
await page.click(".gate-screen__choice button");
await page.addStyleTag({
  content:
    ":is(.head, .site-bar, .read, .sound, .disc, .caption) { display: none !important; } .bare :is(html, body, .shelf) { background: none !important; } .bare .shelf > * { visibility: hidden; }",
});
await page.waitForTimeout(3500);
const go = (name, at) =>
  page.evaluate(
    ([n, f]) =>
      scrollTo(
        0,
        document.querySelector(`[data-scene="${n}"]`).getBoundingClientRect().top + scrollY + f * innerHeight,
      ),
    [name, at],
  );
const save = (name, width) =>
  execFileSync("magick", [
    join(raw, `${name}.png`),
    "-resize",
    `${width}x`,
    "-quality",
    "80",
    join(out, `${name}.webp`),
  ]);

for (const [name, at] of Object.entries(SCENES)) {
  await go(name, at);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: join(raw, `${name}.png`) });
  save(name, 1200);
}
await go("shelf", 0);
await page.addStyleTag({
  content: "html, body, .shelf { background: none !important; } .shelf > * { visibility: hidden; }",
});
for (const no of ["01", "02", "03"]) {
  await page.waitForTimeout(1600);
  await page.screenshot({
    path: join(raw, `ink-${no}.png`),
    omitBackground: true,
    clip: { x: 660, y: 0, width: 420, height: 800 },
  });
  save(`ink-${no}`, 420);
  await page.evaluate(() => document.querySelector(".shelf__turn button:last-child").click());
}
await browser.close();
