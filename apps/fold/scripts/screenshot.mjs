// Usage: node scripts/screenshot.mjs <url> <outPrefix> [widths=1440,390] [--dark]
import { chromium } from "playwright";
const [url, out, widthsArg = "1440,390", ...flags] = process.argv.slice(2);
const widths = widthsArg.split(",").map(Number);
const browser = await chromium.launch();
for (const w of widths) {
  const page = await browser.newPage({
    viewport: { width: w, height: 900 },
    colorScheme: flags.includes("--dark") ? "dark" : "light",
    reducedMotion: flags.includes("--motion") ? "no-preference" : "reduce",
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
  await page.screenshot({ path: `${out}-${w}.png`, fullPage: true });
  console.log(`${out}-${w}.png`, await page.evaluate(() => document.documentElement.scrollHeight));
  await page.close();
}
await browser.close();
