// Packs the rendered layers for the browser: node scripts/media.mjs <folder of renders>
// Every layer is cut to what it shows. public/paint gets one webp per layer and one at 60% for small screens;
// src/lib/paintings.json says where each piece belongs and where the marks lie.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const from = process.argv[2];
const only = process.argv[3]?.split(",");
const out = new URL("../public/paint/", import.meta.url).pathname;
const list = new URL("../src/lib/paintings.json", import.meta.url).pathname;
let paintings = {};
try {
  paintings = JSON.parse(readFileSync(list, "utf8"));
} catch {}

for (const scene of readdirSync(from)) {
  if (only && !only.includes(scene)) continue;
  const marks = JSON.parse(readFileSync(`${from}/${scene}/marks.json`, "utf8"));
  mkdirSync(`${out}${scene}`, { recursive: true });
  const layers = {};
  let size;
  await Promise.all(
    readdirSync(`${from}/${scene}`)
      .filter((f) => f.endsWith(".png"))
      .map(async (file) => {
        const name = file.slice(0, -4);
        const { data, info } = await sharp(`${from}/${scene}/${file}`)
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        const { width: w, height: h } = info;
        size = [w, h];
        let [x0, y0, x1, y1] = [w, h, 0, 0];
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (data[(y * w + x) * 4 + 3] > 6) {
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y);
            }
        // Two clear pixels round a cut-out, so its edge can be smoothed when it turns.
        const solid = name === "ground";
        const pad = solid ? 0 : 2;
        const box = { left: Math.max(0, x0 - pad), top: Math.max(0, y0 - pad), width: 0, height: 0 };
        box.width = Math.min(w, x1 + 1 + pad) - box.left;
        box.height = Math.min(h, y1 + 1 + pad) - box.top;
        const cut = sharp(data, { raw: info }).extract(box);
        const save = (s, to) => {
          const c = cut.clone().resize(Math.round(box.width * s));
          return (solid ? c.removeAlpha() : c)
            .webp({ quality: 84, alphaQuality: 92, effort: 5 })
            .toFile(`${out}${scene}/${to}.webp`);
        };
        const [a] = await Promise.all([save(1, name), save(0.6, `${name}-s`)]);
        layers[name] = {
          x: box.left / w,
          y: box.top / h,
          w: box.width / w,
          h: box.height / h,
          kb: Math.round(a.size / 1024),
        };
      }),
  );
  paintings[scene] = { size, layers, marks };
  console.log(
    scene,
    Object.entries(layers)
      .map(([k, v]) => `${k} ${v.kb}K`)
      .join(", "),
  );
}
writeFileSync(list, `${JSON.stringify(paintings, null, 2)}\n`);
