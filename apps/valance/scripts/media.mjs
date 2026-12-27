// Turns the renders of scripts/blender/all.sh into what the page loads: node scripts/media.mjs <folder with renders>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const from = process.argv[2];
const pub = new URL("../public/", import.meta.url).pathname;
for (const folder of ["img", "scan", "film/wide", "film/tall"])
  fs.mkdirSync(pub + folder, { recursive: true });
const save = (name, out, width, quality = 76, then = (picture) => picture) =>
  then(sharp(path.join(from, name)).resize({ width, withoutEnlargement: true }))
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(`${pub}${out}.webp`);

for (const view of ["loop", "shed", "floor", "night", "signal", "tunnel", "buffers"]) {
  await save(`${view}.png`, `img/${view}`, view === "night" ? 2000 : 1200, view === "night" ? 70 : 76);
  await save(`${view}.png`, `img/${view}-small`, 600, 70);
  // The posts stand on the same pictures out of focus.
  await save(`${view}.png`, `img/${view}-soft`, 300, 60, (picture) => picture.blur(9));
}
await save("ground.png", "img/ground", 2000, 70);
await sharp(path.join(from, "ground.png"))
  .extract({ left: 700, top: 500, width: 1167, height: 1400 })
  .resize(1000)
  .webp({ quality: 74, effort: 6 })
  .toFile(`${pub}img/yard.webp`);
for (const file of fs.readdirSync(path.join(from, "sprites")))
  await save(`sprites/${file}`, `img/car-${file.slice(0, -4)}`, 640, 80);
for (const file of fs.readdirSync(path.join(from, "scan")))
  fs.copyFileSync(path.join(from, "scan", file), `${pub}scan/${file}`);

for (const [folder, name, step, quality] of [
  ["film", "wide", 1, 60],
  ["tall", "tall", 2, 58],
]) {
  if (!fs.existsSync(path.join(from, folder))) continue;
  for (const file of fs.readdirSync(path.join(from, folder)))
    if (parseInt(file, 10) % step === 0)
      await save(`${folder}/${file}`, `film/${name}/${file.slice(0, -4)}`, 1440, quality);
}
await save("film/000.png", "img/opening", 1440, 78);
await save("tall/000.png", "img/opening-tall", 720, 78);
