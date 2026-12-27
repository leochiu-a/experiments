// Turns the renders of scripts/blender/all.sh into what the page loads: node scripts/media.mjs <folder with renders>
import fs from "node:fs";
import sharp from "sharp";

const from = process.argv[2];
const root = new URL("../", import.meta.url).pathname;
const img = `${root}public/img/`;
fs.mkdirSync(img, { recursive: true });
const register = JSON.parse(fs.readFileSync(`${root}src/lib/register.json`, "utf8"));

// The things, sixteen to a sheet for wide windows and all sixty-four on one for phones and the record card.
// Cut-outs lose their empty border, so that the size on the page is the size of the thing.
const TILE = 512;
const sizes = [];
const tiles = await Promise.all(
  register.map(async ({ id, paper }, i) => {
    const picture = sharp(`${from}/things/${id}.png`);
    const { data, info } = await (paper ? picture : picture.trim({ threshold: 6 }))
      .resize(TILE, TILE, { fit: "inside" })
      .png()
      .toBuffer({ resolveWithObject: true });
    sizes[i] = [info.width / TILE, info.height / TILE].map((n) => +n.toFixed(4));
    return sharp(data).resize(TILE, TILE, { fit: "contain", background: "#0000" }).png().toBuffer();
  }),
);
const sheet = (list, cols, size) =>
  Promise.all(list.map((tile) => sharp(tile).resize(size).toBuffer())).then((parts) =>
    sharp({ create: { width: cols * size, height: cols * size, channels: 4, background: "#0000" } })
      .composite(
        parts.map((input, i) => ({ input, left: (i % cols) * size, top: Math.floor(i / cols) * size })),
      )
      .webp({ quality: 80, alphaQuality: 90, effort: 6 }),
  );
for (let n = 0; n < 4; n++)
  await (await sheet(tiles.slice(n * 16, n * 16 + 16), 4, TILE)).toFile(`${img}things-${n}.webp`);
await (await sheet(tiles, 8, 256)).toFile(`${img}things.webp`);
fs.writeFileSync(`${root}src/lib/tiles.json`, `${JSON.stringify(sizes)}\n`);

const save = (name, out, width, quality, brightness = 1) =>
  sharp(`${from}/${name}.png`)
    .modulate({ brightness })
    .resize({ width, withoutEnlargement: true })
    .flatten({ background: "#fff" })
    .webp({ quality, effort: 6 })
    .toFile(`${img}${out}.webp`);
for (const [name, light] of [
  ["pot", 1],
  ["barrow", 1.14],
]) {
  await save(`large/${name}`, name, 2000, 76, light);
  await save(`large/${name}`, `${name}-small`, 1000, 74, light);
}
await save("large/ledger", "ledger", 2600, 74);
await save("large/ledger", "ledger-small", 1300, 72);
for (const name of ["corkscrew", "chair-a", "chair-b", "door14", "door16"])
  await save(`large/${name}`, name, 900, 78);
for (const name of ["hat", "clock2", "chess", "umbrella2"])
  await save(`things/${name}`, `side-${name}`, 512, 78);
