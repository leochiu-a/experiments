// Is every word that has come out of the water free of foam? Scrolls down with the wheel, looks while it moves, right
// after a stop and 1.4 s later, goes back up and down again on the way, and measures the foam on each word.
//
//   node scripts/readable.mjs <out> [--widths 1440,390] [--address http://…]
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import sharp from "sharp";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    widths: { type: "string", default: "1440,390" },
    address: { type: "string", default: "http://localhost:3214/wrack/" },
  },
});
const out = positionals[0];
await mkdir(out, { recursive: true });
/** A word is hidden when this share of its box is foam. */
const HIDDEN = 0.06;
const END = 19.85;
const PARTS = 4;
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

/** Every word above still water and inside the window, with its paragraph. */
const words = (page) =>
  page.evaluate(() => {
    const ended = document.documentElement.dataset.turn === "end";
    const rising = document.documentElement.dataset.turn === "rising";
    const line = new DOMMatrix(getComputedStyle(document.querySelector("[data-level]")).transform).f;
    if (rising || line <= 28) return [];
    const found = [];
    for (const section of document.querySelectorAll("[data-section]")) {
      if ((section.id === "high" && ended) || (section.id === "end" && !ended)) continue;
      for (const [n, block] of [...section.querySelectorAll("[data-ink]")].entries()) {
        const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        for (let node = walk.nextNode(); node; node = walk.nextNode())
          for (const word of node.data.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, word.index);
            range.setEnd(node, word.index + word[0].length);
            const { x, y, width, height } = range.getBoundingClientRect();
            if (y >= 0 && y + height < line)
              found.push({ at: `${section.id} ${n + 1}`, word: word[0], x, y, width, height });
          }
      }
    }
    return found;
  });

const results = [];
async function look(page, width, v, when) {
  const before = await words(page);
  const shot = await page.screenshot();
  const after = await words(page);
  const file = `${width}-${v.toFixed(2).padStart(5, "0")}-${when}.png`;
  await sharp(shot).toFile(join(out, file));
  // While the ground itself moves nobody knows where a word was in the picture.
  const held = before.filter((a) => after.some((b) => b.x === a.x && b.y === a.y));
  const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // A picture taken in mid-scroll can sit lower than the page, under a strip of the page's own background.
  let slip = 0;
  while (slip < 60 && data[slip * info.width * 3] < 40) slip++;
  for (const { at, word, x, y: top, width: w, height: h } of held) {
    const y = top + slip;
    let foam = 0;
    let all = 0;
    for (let py = Math.round(y); py < Math.min(info.height, y + h); py++)
      for (let px = Math.round(x); px < x + w; px++) {
        const [r, g, b] = data.subarray((py * info.width + px) * 3);
        all++;
        if (r > 200 && g / r > 0.945 && b / r > 0.88 && b / r < 1) foam++;
      }
    results.push({ width, when, at, word, file, foam: foam / all });
  }
}

await Promise.all(
  values.widths.split(",").flatMap((w) =>
    Array.from({ length: PARTS }, async (_, part) => {
      const width = Number(w);
      const height = width < 700 ? 844 : 900;
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(values.address);
      await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
      await page.mouse.move(width - 8, height / 2);
      const from = (END / PARTS) * part;
      await page.evaluate((y) => scrollTo(0, y), from * height);
      await page.waitForTimeout(700);
      const now = () => page.evaluate(() => scrollY / innerHeight);
      const wheel = async (windows) => {
        for (let n = 0; n < 6; n++) {
          await page.mouse.wheel(0, (windows * height) / 6 / 0.9);
          await page.waitForTimeout(30);
        }
      };
      for (let stop = 1; ; stop++) {
        const moving = wheel(0.33);
        await page.waitForTimeout(110);
        await look(page, width, await now(), "a-moving");
        await moving;
        await page.waitForTimeout(350);
        const v = await now();
        await look(page, width, v, "b-stopped");
        await page.waitForTimeout(1400);
        await look(page, width, v, "c-later");
        if (stop % 3 === 0) {
          await wheel(-0.6);
          await page.waitForTimeout(500);
          await wheel(0.6);
          await page.waitForTimeout(350);
          await look(page, width, v, "d-again");
        }
        if (v > Math.min(END - 0.02, from + END / PARTS)) break;
      }
      await page.close();
    }),
  ),
);
await browser.close();

const table = {};
for (const r of results) {
  const row = (table[`${r.width} ${r.at}`] ??= { looks: 0, hidden: 0, worst: 0, word: "", file: "" });
  row.looks++;
  if (r.foam > HIDDEN) row.hidden++;
  if (r.foam > row.worst) Object.assign(row, { worst: +r.foam.toFixed(3), word: r.word, file: r.file });
}
console.table(Object.fromEntries(Object.entries(table).sort()));
const by = Object.groupBy(
  results.filter((r) => r.foam > HIDDEN),
  (r) => r.when,
);
for (const when in by) console.log(when, by[when].length, "words hidden");
process.exitCode = Object.keys(by).length ? 1 : 0;
