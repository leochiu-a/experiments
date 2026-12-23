// Usage: node scripts/slice.mjs <png> <sliceHeight> -> writes <png-base>-sNN.png via playwright canvas
import { chromium } from "playwright";
import fs from "node:fs";
const [file, hArg = "1800"] = process.argv.slice(2);
const sliceH = Number(hArg);
const b64 = fs.readFileSync(file).toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage();
const parts = await page.evaluate(
  async ({ b64, sliceH }) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const out = [];
    for (let y = 0, i = 0; y < img.height; y += sliceH, i++) {
      const h = Math.min(sliceH, img.height - y);
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = h;
      c.getContext("2d").drawImage(img, 0, y, img.width, h, 0, 0, img.width, h);
      out.push(c.toDataURL("image/png").split(",")[1]);
    }
    return out;
  },
  { b64, sliceH },
);
parts.forEach((p, i) =>
  fs.writeFileSync(file.replace(/\.png$/, `-s${String(i).padStart(2, "0")}.png`), Buffer.from(p, "base64")),
);
console.log(parts.length, "slices");
await browser.close();
