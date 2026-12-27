// Everything besides the layers: node scripts/extras.mjs <folder of all renders>. Run after media.mjs, which measures
// the paintings. Needs ffmpeg for the film. Makes the rolling ball, the watch frames, whole pictures for motion off,
// grounds and cut-outs for the tiles, and the film of the pear.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import sharp from "sharp";

const from = process.argv[2];
const pub = new URL("../public/", import.meta.url).pathname;
const paintings = JSON.parse(readFileSync(new URL("../src/lib/paintings.json", import.meta.url), "utf8"));
const LAYERS = {
  opening: ["ground", "trees", "lemon", "quince", "pear", "sill", "snail", "pomegranate", "grapes", "yoyo"],
  candle: ["ground", "books", "candle"],
  fruit: ["ground", "bowl", "front", "ball"],
  glass: ["ground", "jug", "glass"],
  watch: ["ground", "back", "watch", "digital"],
  flowers: ["ground", "back", "vase", "pinwheel"],
  skull: ["ground", "back", "skull", "phones"],
};
const layer = (scene, name) => `${from}/scenes/${scene}/${name}.png`;
for (const d of ["still", "ground", "cut", "film", "works/s"]) mkdirSync(pub + d, { recursive: true });
const webp = (s, to, quality = 82) =>
  s.webp({ quality, alphaQuality: 90, effort: 5 }).toFile(`${pub}${to}.webp`);

const whole = {};
for (const [scene, names] of Object.entries(LAYERS)) {
  whole[scene] = await sharp(layer(scene, "ground"))
    .removeAlpha()
    .composite(names.slice(1).map((n) => ({ input: layer(scene, n) })))
    .png({ compressionLevel: 1 })
    .toBuffer();
}
// The engine draws the flame; a photograph needs one of its own.
{
  const [W, H] = paintings.candle.size;
  const [x, y] = [paintings.candle.marks.flame[0] * W, paintings.candle.marks.flame[1] * H];
  const flame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <radialGradient id="h"><stop offset="0" stop-color="#ffb35a" stop-opacity=".62"/><stop offset=".4" stop-color="#ff9a3c" stop-opacity=".2"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="f" cy=".74" r=".62"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#ffe7a2"/><stop offset="1" stop-color="#ff9630"/></radialGradient>
    <filter id="b"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <circle cx="${x}" cy="${y - 60}" r="330" fill="url(#h)"/>
    <path d="M${x} ${y + 8}c-34 0-36-46-22-84 10-28 26-60 30-108 22 44 34 78 32 112-2 48-12 80-40 80Z" fill="url(#f)" filter="url(#b)"/></svg>`);
  whole.candle = await sharp(whole.candle)
    .composite([{ input: flame }])
    .png({ compressionLevel: 1 })
    .toBuffer();
}
/** A part of a painting by fractions, from the whole or from one layer. */
const part = (source, [W, H], [x, y, w, h]) =>
  sharp(source).extract({
    left: Math.round(x * W),
    top: Math.round(y * H),
    width: Math.round(w * W),
    height: Math.round(h * H),
  });
const size = (scene) => paintings[scene].size;

await Promise.all(
  Object.entries(whole).flatMap(([scene, image]) => {
    const wide = sharp(image).resize(1920);
    // Phones look at the part with the subject in it.
    const [W, H] = size(scene);
    const x = {
      opening: 0.27,
      candle: 0.45,
      fruit: 0.5,
      glass: 0.46,
      watch: 0.52,
      flowers: 0.47,
      skull: 0.47,
    }[scene];
    const tall = part(image, [W, H], [x, 0, 0.46, 1]).resize({ height: 1300 });
    return [webp(wide, `still/${scene}`), webp(tall, `still/${scene}-s`, 76)];
  }),
);

// Out of focus walls and tables to put things in front of.
const GROUNDS = {
  oak: ["skull", [0.02, 0.66, 0.4, 0.22]],
  candle: ["candle", [0.52, 0.1, 0.42, 0.74]],
  fruit: ["fruit", [0.05, 0, 0.5, 0.6]],
  glass: ["glass", [0.05, 0.02, 0.5, 0.58]],
  flowers: ["flowers", [0.02, 0.05, 0.46, 0.62]],
  skull: ["skull", [0, 0.02, 0.42, 0.56]],
};
await Promise.all(
  Object.entries(GROUNDS).map(([to, [scene, box]]) =>
    webp(
      part(to === "candle" ? whole[scene] : layer(scene, "ground"), size(scene), box)
        .removeAlpha()
        .resize(1100)
        .modulate({ brightness: to === "candle" ? 1.1 : 1.5 }),
      `ground/${to}`,
      74,
    ),
  ),
);

const cut = (scene, name, to, w) =>
  sharp(layer(scene, name))
    .trim({ threshold: 4 })
    .toBuffer()
    .then((b) => webp(sharp(b).resize(w), `cut/${to}`));
await cut("flowers", "pinwheel", "pinwheel", 720);
{
  // The two that hang: without their threads, which end where the leaves begin.
  for (const [name, to, y] of [
    ["pear", "pear", 0.185],
    ["lemon", "lemon", 0.095],
  ]) {
    const [W, H] = size("opening");
    const top = Math.round(y * H);
    const b = await sharp(layer("opening", name))
      .extract({ left: 0, top, width: W, height: H - top })
      .png()
      .toBuffer();
    await webp(
      sharp(await sharp(b).trim({ threshold: 4 }).toBuffer()).resize(to === "pear" ? 420 : 440),
      `cut/${to}`,
    );
  }
  const [W, H] = size("flowers");
  const vase = await sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } })
    .composite([{ input: layer("flowers", "vase") }, { input: layer("flowers", "pinwheel") }])
    .png()
    .toBuffer();
  await webp(sharp(await sharp(vase).trim({ threshold: 4 }).toBuffer()).resize(760), "cut/vase");
}
await webp(part(whole.glass, size("glass"), [0.3, 0.03, 0.66, 0.78]).resize(1500), "cut/half");
await webp(part(whole.glass, size("glass"), [0.605, 0.22, 0.17, 0.22]).resize(1000), "cut/window");

// ---------------------------------------------------------------- the ball: 32 turns, eight to a row
{
  // The renderer already cut each turn to the ball and an eighth more.
  const cells = (n) =>
    Promise.all(
      Array.from({ length: 32 }, (_, i) =>
        sharp(`${from}/roll/${String(i).padStart(2, "0")}/ball.png`)
          .resize(n, n)
          .toBuffer(),
      ),
    );
  for (const [n, name] of [
    [288, "ball-roll"],
    [176, "ball-roll-s"],
  ]) {
    const all = await cells(n);
    await webp(
      sharp({ create: { width: n * 8, height: n * 4, channels: 4, background: "#0000" } }).composite(
        all.map((input, i) => ({ input, left: (i % 8) * n, top: Math.floor(i / 8) * n })),
      ),
      `paint/fruit/${name}`,
    );
    if (n === 288) await webp(sharp(all[0]), "cut/ball");
  }
}

// ---------------------------------------------------------------- the watch, taken apart
await Promise.all(
  Array.from({ length: 48 }, async (_, i) => {
    const n = String(i).padStart(2, "0");
    const file = `${from}/works/${n}/watch.png`;
    await Promise.all([
      webp(sharp(file), `works/${n}`, 78),
      webp(sharp(file).resize(680), `works/s/${n}`, 74),
    ]);
    if (i === 47) await webp(sharp(file).trim({ threshold: 4 }), "works/apart");
  }),
);

// ---------------------------------------------------------------- one pear, one take: the light moves, the pear does not
{
  const dir = mkdtempSync(`${tmpdir()}/pear-`);
  const [W, H] = size("opening");
  await part(whole.opening, [W, H], [0.2, 0.14, 0.3, 0.27]).resize(1280, 720).png().toFile(`${dir}/pear.png`);
  const light =
    "eq=brightness='0.018*sin(2*PI*t/4)+0.012*sin(2*PI*t/1.5)':contrast='1+0.03*sin(2*PI*t/6)':eval=frame";
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-loop",
    "1",
    "-t",
    "12",
    "-r",
    "24",
    "-i",
    `${dir}/pear.png`,
    "-vf",
    `${light},noise=alls=5:allf=t,format=yuv420p`,
    "-c:v",
    "libx264",
    "-crf",
    "27",
    "-preset",
    "slow",
    "-movflags",
    "+faststart",
    `${pub}film/pear.mp4`,
  ]);
  await webp(sharp(`${dir}/pear.png`).resize(640), "film/pear");
  rmSync(dir, { recursive: true });
}
