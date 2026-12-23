// Turns the renders of scripts/blender into the files the page loads.
//
//   node scripts/media.mjs <folder with cutouts/, photos/, models/ and drawings.json>
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const [, , from] = process.argv;
if (!from) throw new Error("node scripts/media.mjs <folder with the renders>");
const app = join(import.meta.dirname, "..");
const to = (...path) => join(app, "public", ...path);
for (const folder of ["pieces", "photos", "models", "tunnel", "shade"])
  await mkdir(to(folder), { recursive: true });
await mkdir(join(app, "src/lib/drawings"), { recursive: true });

const slugs = (await readdir(join(from, "models"))).map((f) => f.replace(".glb", ""));

/** A piece keeps its shadow, but not the grey the floor has all over, nor the edge of the picture. */
async function lift(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const floor = Math.max(
    ...[2, w - 3]
      .flatMap((x) => [2, h - 3].map((y) => data[(y * w + x) * 4 + 3]))
      .toSorted((a, b) => a - b)
      .slice(0, 2),
  );
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4 + 3;
      if (data[i] === 255) continue;
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y) / (w * 0.11);
      const near = Math.min(1, edge) ** 1.5;
      data[i] = Math.max(0, (data[i] - floor - 6) / (249 - floor)) * 255 * near * 0.62;
    }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer();
}
const cut = new Map();
for (const slug of slugs) {
  const whole = await lift(join(from, "cutouts", `${slug}.png`));
  cut.set(slug, whole);
  await sharp(whole)
    .webp({ quality: 82, alphaQuality: 80, effort: 5 })
    .toFile(to("pieces", `${slug}-large.webp`));
  await sharp(whole)
    .resize(640)
    .webp({ quality: 78, alphaQuality: 75, effort: 5 })
    .toFile(to("pieces", `${slug}.webp`));
  await copyFile(join(from, "models", `${slug}.glb`), to("models", `${slug}.glb`));
}

const graded = (file) => sharp(file).linear(1.05, -4);
for (const file of await readdir(join(from, "photos"))) {
  const name = file.replace(".png", "").replace("_", "-");
  const picture = join(from, "photos", file);
  await graded(picture)
    .webp({ quality: 74, effort: 5 })
    .toFile(to("photos", `${name}.webp`));
  const { width } = await sharp(picture).metadata();
  // A phone sees the middle of a wide picture, so that is all it gets.
  const small = width > 2000 ? { width: 900, height: 1300, fit: "cover" } : { width: Math.min(width, 700) };
  await graded(picture)
    .resize(small)
    .webp({ quality: 70, effort: 5 })
    .toFile(to("photos", `${name}-small.webp`));
}

// ---------------------------------------------------------------- drawings
const drawings = JSON.parse(await readFile(join(from, "drawings.json"), "utf8"));
await writeFile(
  join(app, "src/lib/sizes.json"),
  `${JSON.stringify(Object.fromEntries(slugs.map((s) => [s, drawings[s].size])), null, 2)}\n`,
);
for (const slug of slugs) {
  const { front, side, top } = drawings[slug].views;
  await writeFile(join(app, "src/lib/drawings", `${slug}.json`), `${JSON.stringify({ front, side, top })}\n`);
}

// ---------------------------------------------------------------- the opening
const W = 512;
const on = async (color, slug) => {
  const input = await sharp(cut.get(slug)).resize(420).png().toBuffer();
  return sharp({ create: { width: 420, height: W, channels: 4, background: color } }).composite([{ input }]);
};
const sketch = (slug) => {
  const { w, h, d } = drawings[slug].views.whole;
  const k = Math.min(340 / w, 420 / h);
  return sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="${W}"><rect width="420" height="${W}" fill="#fbfaf7"/><g transform="translate(${(420 - w * k) / 2} ${(W - h * k) / 2}) scale(${k})"><path d="${d}" fill="none" stroke="#2b2729" stroke-width="${1.6 / k}" stroke-linecap="round"/></g></svg>`,
    ),
  );
};
const crop = (name, position) =>
  graded(join(from, "photos", `${name}.png`)).resize({ width: 420, height: W, fit: "cover", position });
const alone = async (slug) =>
  sharp(
    await sharp(cut.get(slug))
      .trim({ threshold: 40 })
      .resize({ width: W, height: W, fit: "inside" })
      .png()
      .toBuffer(),
  );
const tunnel = [
  await alone("leaf-bin"),
  await on("#f76c46", "dusk-clock"),
  crop("pond", "centre"),
  sketch("bee-shelter"),
  await on("#ffffff", "longlegs-bench"),
  await alone("beetle-hotel"),
  await on("#bacfa3", "finger-post"),
  crop("portrait", "centre"),
  sketch("clover-table"),
  crop("compost", "left"),
];
await Promise.all(
  tunnel.map((p, i) =>
    p.webp({ quality: 80, alphaQuality: 85, effort: 5 }).toFile(to("tunnel", `${i}.webp`)),
  ),
);

// ---------------------------------------------------------------- shadows of leaves
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (b - a) * (seed / 2147483647);
};
const leaf = (x, y, turn, l, w) =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0C${l * 0.3} ${-w} ${l * 0.75} ${-w * 0.8} ${l} 0C${l * 0.75} ${w * 0.8} ${l * 0.3} ${w} 0 0Z"/>`;
/** Twigs with leaves on both sides, hanging in from the top and the right. */
function branches() {
  let s = "";
  for (const [x0, y0, a0, n] of [
    [-40, 60, 18, 13],
    [330, -60, 62, 11],
    [1090, 120, 158, 13],
    [1080, 520, 190, 11],
    [-50, 640, -14, 9],
    [760, -60, 96, 9],
  ]) {
    let [x, y, a] = [x0, y0, a0];
    for (let i = 0; i < n; i++) {
      const [px, py] = [x, y];
      a += rnd(-9, 9);
      x += 52 * Math.cos((a * Math.PI) / 180);
      y += 52 * Math.sin((a * Math.PI) / 180);
      s += `<path d="M${px} ${py}L${x} ${y}" stroke="#fff" stroke-width="5"/>${leaf(x, y, a + (i % 2 ? 48 : -48) + rnd(-14, 14), rnd(95, 150), rnd(26, 42))}`;
    }
  }
  return s;
}
/** Three fronds from the lower left. */
function fronds() {
  let s = "";
  for (const [x0, y0, a0, len, bend] of [
    [-60, 1010, -52, 1050, 34],
    [260, 1100, -66, 1150, 30],
    [620, 1120, -48, 900, 26],
  ]) {
    for (let i = 4; i < 46; i++) {
      const t = i / 46;
      const a = ((a0 + bend * t) * Math.PI) / 180;
      const [x, y] = [x0 + len * t * Math.cos(a), y0 + len * t * Math.sin(a)];
      const l = 330 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)) ** 0.7;
      for (const side of [-1, 1]) s += leaf(x, y, a0 + bend * t * 1.8 + side * (62 - 30 * t), l, 9);
    }
  }
  return s;
}
for (const [name, shapes] of [
  ["branches", branches()],
  ["fronds", fronds()],
])
  await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024"/><g fill="#fff">${shapes}</g></svg>`,
    ),
  )
    .blur(name === "branches" ? 10 : 6)
    .toColourspace("b-w")
    .webp({ quality: 80 })
    .toFile(to("shade", `${name}.webp`));
