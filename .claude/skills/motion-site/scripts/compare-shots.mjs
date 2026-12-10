// Side-by-side images (reference left, build right, red gutter) for every screenshot the two
// directories share, plus a height table from their heights-<width>.json files.
//
// Usage: node <skill>/scripts/compare-shots.mjs <referenceDir> <buildDir> <outDir> [--half 640]
//
// Open the pair-*.png files with the Read tool and look at them: numbers alone miss wrong fonts,
// missing pictures and broken stacking.
import fs from "node:fs";
import path from "node:path";
import { load, parseArgs } from "./lib.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [refDir, buildDir, outDir] = positional;
if (!refDir || !buildDir || !outDir) {
  console.error("Usage: compare-shots.mjs <referenceDir> <buildDir> <outDir> [--half 640]");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

// Heights first: the cheapest signal that layout matches.
for (const file of fs.readdirSync(refDir).filter((name) => /^heights-\d+\.json$/.test(name))) {
  const other = path.join(buildDir, file);
  if (!fs.existsSync(other)) continue;
  const ref = JSON.parse(fs.readFileSync(path.join(refDir, file), "utf8"));
  const build = new Map(JSON.parse(fs.readFileSync(other, "utf8")).map((row) => [row.name, row.height]));
  console.log(`\n${file.replace(".json", "")}`);
  for (const row of ref) {
    const got = build.get(row.name);
    const delta = got === undefined ? "missing" : `${got - row.height >= 0 ? "+" : ""}${got - row.height}px`;
    console.log(`  ${row.name.padEnd(24)} ref ${String(row.height).padStart(6)}  build ${String(got ?? "-").padStart(6)}  ${delta}`);
  }
}

const shared = fs.readdirSync(refDir).filter((name) => name.endsWith(".png") && fs.existsSync(path.join(buildDir, name)));
if (!shared.length) {
  console.log("\nNo screenshots with the same name in both directories.");
  process.exit(0);
}
const { chromium } = load("playwright");
const browser = await chromium.launch();
const page = await browser.newPage();
for (const name of shared) {
  const a = fs.readFileSync(path.join(refDir, name)).toString("base64");
  const b = fs.readFileSync(path.join(buildDir, name)).toString("base64");
  const wide = Number(name.match(/-(\d+)\.png$/)?.[1] ?? 1440);
  const half = Number(options.half ?? (wide > 800 ? 640 : wide));
  const dataUrl = await page.evaluate(
    async ({ a, b, half }) => {
      const image = (src) =>
        new Promise((resolve, reject) => {
          const element = new Image();
          element.onload = () => resolve(element);
          element.onerror = reject;
          element.src = `data:image/png;base64,${src}`;
        });
      const [left, right] = await Promise.all([image(a), image(b)]);
      const scale = (img) => half / img.width;
      const canvas = document.createElement("canvas");
      canvas.width = half * 2 + 12;
      canvas.height = Math.ceil(Math.max(left.height * scale(left), right.height * scale(right)));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#e33";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(left, 0, 0, half, left.height * scale(left));
      ctx.drawImage(right, half + 12, 0, half, right.height * scale(right));
      return canvas.toDataURL("image/png");
    },
    { a, b, half },
  );
  fs.writeFileSync(path.join(outDir, `pair-${name}`), Buffer.from(dataUrl.split(",")[1], "base64"));
}
console.log(`\nWrote ${shared.length} pair-*.png to ${outDir}`);
await browser.close();
