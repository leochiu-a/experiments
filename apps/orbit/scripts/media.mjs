// Builds public/media from screenshots of the experiments (1400 × 1008 at 2x, named
// <experiment>-NN.png) and the crumb clips in the repository's media/ folder. Needs ffmpeg and
// avifenc on PATH. The pictures keep the original site's sizes, so its layout math holds.
//
//   node scripts/media.mjs <shotsDir>
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = process.argv[2];
if (!shots) throw new Error("usage: node scripts/media.mjs <shotsDir>");
const out = join(app, "public/media");
const clips = join(app, "../../media");

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
const dir = (path) => (mkdirSync(dirname(path), { recursive: true }), path);
const pad = (n) => String(n).padStart(2, "0");

// Fill w × h from the middle of the source, then encode.
const crop = (w, h) => `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`;
function avif(src, dest, w, h, quality = 62) {
  const png = `${dest}.tmp.png`;
  ffmpeg("-i", src, "-vf", crop(w, h), dir(png));
  execFileSync("avifenc", ["-q", String(quality), "-s", "6", png, dest], { stdio: "ignore" });
  rmSync(png);
}
const still = (src, dest, w, h, filter = "") =>
  ffmpeg("-i", src, "-vf", `${crop(w, h)}${filter}`, "-q:v", "3", dir(dest));
const webp = (src, dest, w) => ffmpeg("-i", src, "-vf", `scale=${w}:-2`, "-quality", "78", dir(dest));

// Experiment folder → the work's id in src/engine/data.js.
const WORKS = { crumb: "crumb", contour: "contour", fold: "fold", orbit: "orbit", home: "index" };
const shotsOf = (name) =>
  readdirSync(shots)
    .filter((f) => f.startsWith(`${name}-`) && f.endsWith(".png"))
    .sort()
    .map((f) => join(shots, f));

// Only what this script makes; scripts/assets.mjs owns media/sound.
for (const sub of ["works", "preloader", "profile"]) rmSync(join(out, sub), { recursive: true, force: true });
const tiles = [];
for (const [name, id] of Object.entries(WORKS)) {
  const files = shotsOf(name);
  if (!files.length) {
    console.warn(`no shots for ${name}`);
    continue;
  }
  files.forEach((src, i) => {
    // Case page pictures and their small copies for the orbit's cards.
    avif(src, dir(join(out, `works/${id}/${pad(i + 1)}.avif`)), 2800, 2016);
    avif(src, dir(join(out, `works/${id}/orbit/${pad(i + 1)}.avif`)), 1280, 796, 55);
    tiles.push(src);
  });
  // The slider's picture for every work but crumb, which has a film.
  if (id !== "crumb") still(files[0], join(out, `${id}.jpg`), 2800, 2016);
  console.log(`${id}: ${files.length} pictures`);
}

// Crumb's slide: the oven, looped, without sound.
ffmpeg(
  "-ss",
  "2",
  "-t",
  "8",
  "-i",
  join(clips, "clip-04.mp4"),
  "-an",
  "-vf",
  "scale=1280:720",
  "-c:v",
  "libx264",
  "-crf",
  "24",
  "-preset",
  "slow",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  dir(join(out, "crumb.mp4")),
);

// Twenty tiles for the preloader's wall, taken evenly from every picture.
for (let i = 0; i < 20; i++) {
  const src = tiles[Math.floor((i * tiles.length) / 20)];
  avif(src, dir(join(out, `preloader/${pad(i + 1)}.avif`)), 1440, 900, 50);
}

// Profile: the photo is the croissant in the oven; the hover stacks are each experiment's pages.
ffmpeg(
  "-ss",
  "9",
  "-i",
  join(clips, "clip-04.mp4"),
  "-frames:v",
  "1",
  "-vf",
  crop(696 * 2 * 0.5, 848 * 2 * 0.5),
  "-q:v",
  "2",
  dir(join(out, "profile/portrait.jpg")),
);
const STACKS = { contour: 6, fold: 6, crumb: 5 };
for (const [name, count] of Object.entries(STACKS)) {
  shotsOf(name)
    .slice(0, count)
    .forEach((src, i) => webp(src, join(out, `profile/hover/${name}/${pad(i + 1)}.webp`), 640));
}

if (!existsSync(join(out, "works/orbit")))
  console.warn("orbit has no pictures yet: shoot the built page, then run again");
