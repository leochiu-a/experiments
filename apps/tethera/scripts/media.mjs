// Turns the renders of scripts/blender into the files the page loads.
//
//   node scripts/media.mjs <folder with the renders, the film in film/>
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { FILM, PICTURES, SMALL } from "../src/lib/pictures.ts";

const [, , from] = process.argv;
if (!from) throw new Error("node scripts/media.mjs <folder with the renders>");
const to = (name) => join(import.meta.dirname, "../public", name);
await Promise.all([mkdir(to("media"), { recursive: true }), mkdir(to("film"), { recursive: true })]);

/** The renders keep a little headroom; the page wants them with some contrast. */
const graded = (file) => sharp(file).linear(1.06, -5);

/** Rooms are rendered without a sky: what is seen through their windows is this evening. */
const evening = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1520"><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#cbbcdc"/><stop offset=".6" stop-color="#f3d2c9"/><stop offset="1" stop-color="#e9b7a4"/></linearGradient><rect width="1100" height="1520" fill="url(#g)"/></svg>`,
);
const ROOMS = 1520;

await Promise.all(
  Object.keys(PICTURES).map(async (name) => {
    const file = join(from, `${name}.png`);
    if (!existsSync(file)) return console.warn(`no ${name}`);
    const [, height] = PICTURES[name];
    const whole =
      height === ROOMS
        ? await sharp(evening)
            .composite([{ input: await graded(file).png().toBuffer() }])
            .png()
            .toBuffer()
        : await graded(file).png().toBuffer();
    await sharp(whole)
      .webp({ quality: 76, alphaQuality: 85, effort: 5 })
      .toFile(to(`media/${name}.webp`));
    await sharp(whole)
      .resize({ width: SMALL })
      .webp({ quality: 74, effort: 5 })
      .toFile(to(`media/${name}-small.webp`));
  }),
);
for (let i = 0; i < FILM; i++) {
  const file = join(from, "film", `${String(i).padStart(3, "0")}.png`);
  if (!existsSync(file)) {
    console.warn(`no film frame ${i}`);
    continue;
  }
  await graded(file)
    .resize({ width: 1440 })
    .webp({ quality: 58, effort: 5 })
    .toFile(to(`film/${String(i).padStart(2, "0")}.webp`));
}
