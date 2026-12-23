// Turns the renders of scripts/blender into the files the page loads.
//
//   node scripts/media.mjs <folder with the renders>
//
// The renders have no sky: it is painted here, behind them, so one set can stand in a morning, in the
// blue hour, or (side) in front of the page's own colour.
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [, , from] = process.argv;
if (!from) throw new Error("node scripts/media.mjs <folder with the renders>");
const to = join(import.meta.dirname, "../public/media");
await mkdir(to, { recursive: true });

// Top, middle and foot of the sky, and how far down the picture its foot is.
const DAY = ["#17438c", "#3f82c8", "#b9dcec"];
const NIGHT = ["#232f66", "#56659d", "#c09a9f"];
const SKIES = {
  hero: [DAY, 0.74],
  "hero-night": [NIGHT, 0.74],
  side: null,
  "side-night": [NIGHT, 0.67],
  up: [["#2c62ae", "#5c97d4", "#b9dcec"], 0.75],
  coast: [["#2f86c8", "#6fb4dc", "#d5e8ee"], 0.16],
  terrace: [DAY, 0.53],
  court: [DAY, 0.36],
  bedroom: [["#4b93d4", "#8fc3e4", "#cfe6ee"], 0.56],
  living: [["#4b93d4", "#8fc3e4", "#cfe6ee"], 0.57],
  garden: [DAY, 0.5],
  rafter: [DAY, 0.6],
  ledge: [DAY, 0.6],
  lintel: [DAY, 0.6],
  wire: [["#5d93c8", "#a9cbdf", "#f1d9c6"], 0.7],
  mud: [DAY, 0.5],
};

const sky = ([top, middle, foot], horizon, width, height) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="${horizon * 0.6}" stop-color="${middle}"/><stop offset="${horizon}" stop-color="${foot}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );

async function picture(name) {
  const file = join(from, `${name}.png`);
  if (!existsSync(file)) return console.warn(`no ${name}`);
  const { width, height } = await sharp(file).metadata();
  const behind = SKIES[name];
  const whole = behind
    ? await sharp(sky(behind[0], behind[1], width, height))
        .composite([{ input: file }])
        .removeAlpha()
        .png()
        .toBuffer()
    : file;
  // The air over the bay is thick in the render; the page lays its own haze over it.
  const clear = name === "coast" ? [1.22, -30] : [1, 0];
  for (const size of [width, 960])
    await sharp(whole)
      .resize({ width: size })
      .linear(...clear)
      .webp({ quality: 80, effort: 5 })
      .toFile(join(to, `${name}-${size}.webp`));
}

/** The sprays come out of the renderer crimson; bougainvillea leans to violet. Leaves are left alone. */
async function spray(n) {
  const { data, info } = await sharp(join(from, `spray${n}.png`))
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const petal = Math.min(1, Math.max(0, (Math.min(r, b * 1.6) - g * 1.15) / 40));
    data[i + 2] = Math.min(255, b + petal * (r - b) * 0.42);
    data[i + 1] = g * (1 - petal * 0.14);
  }
  await sharp(data, { raw: info })
    .webp({ quality: 82, alphaQuality: 90, effort: 5 })
    .toFile(join(to, `spray-${n}.webp`));
}

/** Clouds are white with a shape: everything grey in the render becomes how much of them there is. */
async function cloud(n) {
  const file = join(from, `cloud${n}.png`);
  if (!existsSync(file)) return console.warn(`no cloud ${n}`);
  const { data, info } = await sharp(file)
    .resize({ width: 1600 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4)
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, 255 - (255 - data[i + c]) * 0.42);
  await sharp(data, { raw: info })
    .webp({ quality: 78, alphaQuality: 85, effort: 5 })
    .toFile(join(to, `cloud-${n}.webp`));
}

await Promise.all([
  ...Object.keys(SKIES).map(picture),
  ...[1, 2, 3, 4, 5, 6, 7].map(spray),
  ...[1, 2, 3].map(cloud),
]);
