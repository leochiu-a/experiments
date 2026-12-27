// Turns the renders of scripts/blender/all.sh into what the page loads: node scripts/media.mjs <folder with renders>
import fs from "node:fs";
import sharp from "sharp";

const from = process.argv[2];
const img = new URL("../public/img/", import.meta.url).pathname;
fs.mkdirSync(img, { recursive: true });

const save = (picture, name, width, quality) =>
  sharp(picture)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(`${img}${name}.webp`);
/** For wide windows, and at a smaller size for phones. */
const both = async (picture, name, [wide, small], quality) => {
  await save(picture, name, wide, quality);
  await save(picture, `${name}-s`, small, quality);
};

for (const name of ["mash", "gravy", "greens", "pudding"])
  await both(`${from}/${name}.png`, name, [1800, 1000], 82);
for (const name of ["boat", "boat-top", "pod-top", "wafer-top"])
  await both(`${from}/${name}.png`, name, [1500, 800], 82);
await both(`${from}/herbs.png`, "herbs", [1600, 900], 74);
await both(`${from}/sprout.png`, "sprout", [2048, 1024], 78);
await both(`${from}/sprout-relief.png`, "sprout-relief", [2048, 1024], 84);
for (const name of ["flag", "camp", "fork"])
  await save(`${from}/photo-${name}.png`, `photo-${name}`, 860, 78);

// Six puffs of steam below each other: the layers of one texture array.
const puffs = await Promise.all(
  [0, 1, 2, 3, 4, 5].map(async (n) => ({
    input: await sharp(`${from}/steam-${n}.png`).resize(512).png().toBuffer(),
    left: 0,
    top: n * 512,
  })),
);
await sharp({ create: { width: 512, height: 3072, channels: 4, background: "#0000" } })
  .composite(puffs)
  .webp({ quality: 80, alphaQuality: 92, effort: 6 })
  .toFile(`${img}steam.webp`);

// The sprout as a ball, for readers without WebGL: seen from the front, lit from the upper left.
const pixels = (name) => sharp(`${from}/${name}.png`).resize(2048, 1024).removeAlpha().raw().toBuffer();
const [skin, relief] = [await pixels("sprout"), await pixels("sprout-relief")];
const size = 1100;
const ball = Buffer.alloc(size * size * 4);
for (let py = 0; py < size; py++)
  for (let px = 0; px < size; px++) {
    const [x, y] = [(px + 0.5) / (size / 2) - 1, 1 - (py + 0.5) / (size / 2)];
    const r = Math.hypot(x, y);
    if (r > 1) continue;
    const z = Math.sqrt(1 - r * r);
    const u = Math.min(2047, Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 0.62) * 2048));
    const v = Math.min(1023, Math.floor((0.5 - Math.asin(y) / Math.PI) * 1024));
    const at = (v * 2048 + u) * 3;
    const slope = (n) => Math.atanh(Math.max(-0.98, Math.min(0.98, relief[at + n] / 127.5 - 1)));
    const sun = Math.max(0, -0.62 * (x - slope(0)) + 0.62 * (y - slope(1)) + 0.5 * z);
    const light = (0.3 + sun) * (0.35 + (0.65 * relief[at + 2]) / 255);
    for (let n = 0; n < 3; n++) ball[(py * size + px) * 4 + n] = Math.min(255, skin[at + n] * light);
    ball[(py * size + px) * 4 + 3] = 255 * Math.min(1, (1 - r) * size * 0.5);
  }
await save(
  await sharp(ball, { raw: { width: size, height: size, channels: 4 } })
    .png()
    .toBuffer(),
  "sprout-still",
  1100,
  78,
);
