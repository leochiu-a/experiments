// Turns the renders of scripts/blender/all.sh into what the page loads: node scripts/media.mjs <folder with renders>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const from = process.argv[2];
const to = new URL("../public/img/", import.meta.url).pathname;
fs.mkdirSync(`${to}/turn`, { recursive: true });
const save = (name, out, width, quality = 78) =>
  sharp(path.join(from, name))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(`${to}${out}.webp`);

for (const [kind, quality] of [
  ["bare", 82],
  ["race", 82],
  ["ghost", 60],
]) {
  await save(`hero-${kind}.png`, `hero-${kind}`, 1700, quality);
  await save(`hero-${kind}.png`, `hero-${kind}-small`, 1000, quality);
}
for (const side of ["on", "off"]) await save(`pair-${side}.png`, side, 1300, 80);
await save("wide.png", "wide", 2200, 76);
await save("wide.png", "wide-small", 1100, 76);
const shots = {
  grid_line: "start",
  egg_cup: "egg-cup",
  visor: "visor",
  eye: "eye",
  trail: "trail",
  rest: "rest",
  leaf: "leaf",
  cupback: "cup",
};
for (const [render, name] of Object.entries(shots)) await save(`${render}.png`, name, 1100, 76);
for (const file of fs.readdirSync(from)) {
  if (file.startsWith("worn-")) await save(file, file.slice(0, -4), 720, 74);
  if (file.startsWith("shell-")) await save(file, file.slice(0, -4), 560, 78);
  if (file.startsWith("turn-")) await save(file, `turn/${file.slice(5, -4)}`, 640, 72);
}
