// Builds public/media/work from pictures of the experiments that are already in the repository:
// Orbit's case-page shots (apps/orbit/public/media/works, 2800 × 2016) and its Crumb film. Nothing of
// the original's media is used. Needs ffmpeg on PATH.
//
//   node scripts/media.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const orbit = join(app, "../orbit/public/media");
const out = join(app, "public/media/work");
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
const dir = (path) => (mkdirSync(dirname(path), { recursive: true }), path);

// A work's screen takes the aspect of its cover; 1600 wide is sharp at the screen's largest.
const webp = (src, dest) => ffmpeg("-i", src, "-vf", "scale=1600:-2", "-quality", "80", dir(dest));

// Our work → which of Orbit's shots (by number) become its cover, 2, 3 and 4.
const WORKS = {
  contour: ["01", "02", "04", "06"],
  fold: ["01", "03", "05", "07"],
  orbit: ["01", "02", "03", "05"],
  crumb: [null, "02", "04", "06"],
};
rmSync(out, { recursive: true, force: true });
for (const [id, shots] of Object.entries(WORKS)) {
  shots.forEach((n, i) => {
    if (!n) return;
    webp(join(orbit, `works/${id}/${n}.avif`), join(out, `${id}/${i === 0 ? "cover" : i + 1}.webp`));
  });
  console.log(id);
}
// Crumb's cover is its film: the oven, looped, without sound.
ffmpeg(
  "-i",
  join(orbit, "crumb.mp4"),
  "-an",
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
  dir(join(out, "crumb/loop.mp4")),
);
