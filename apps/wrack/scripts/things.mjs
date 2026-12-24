// Packs what scripts/blender/things.py rendered into two pictures for each thing: its colour, and its shape (r how far
// it stands out of the sand, g the shadow it throws). --look also lays them on sand for a check.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const at = (...p) => join(import.meta.dirname, "..", ...p);
const NAMES = ["boot", "forks", "bottle", "key", "chair"];
await mkdir(at("public/things"), { recursive: true });
const cells = [];
for (const name of NAMES) {
  const from = (what) => at("renders", `${name}-${what}.png`);
  await sharp(from("colour"))
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(at("public/things", `${name}.webp`));
  const { width, height } = await sharp(from("colour")).metadata();
  const red = await sharp(from("height")).flatten({ background: "#000" }).extractChannel(0).raw().toBuffer();
  const green = await sharp(from("shadow")).ensureAlpha().extractChannel(3).raw().toBuffer();
  const shape = Buffer.alloc(width * height * 3);
  for (let n = 0; n < width * height; n++) {
    shape[n * 3] = red[n];
    shape[n * 3 + 1] = green[n];
  }
  await sharp(shape, { raw: { width, height, channels: 3 } })
    .webp({ lossless: true })
    .toFile(at("public/things", `${name}-shape.webp`));
  const shade = await sharp(green, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();
  const dark = await sharp({ create: { width, height, channels: 3, background: "#4a3038" } })
    .joinChannel(shade)
    .png()
    .toBuffer();
  cells.push(
    await sharp({ create: { width, height, channels: 3, background: "#d9b8a2" } })
      .composite([{ input: dark }, { input: from("colour") }])
      .png()
      .toBuffer(),
  );
}
if (process.argv.includes("--look")) {
  const row = await Promise.all(
    cells.map((cell) => sharp(cell).resize({ height: 560 }).toBuffer({ resolveWithObject: true })),
  );
  let left = 0;
  const placed = row.map(({ data, info }) => ({
    input: data,
    top: 0,
    left: (left += info.width) - info.width,
  }));
  await sharp({ create: { width: left, height: 560, channels: 3, background: "#fff" } })
    .composite(placed)
    .jpeg()
    .toFile(at("renders/look.jpg"));
}
