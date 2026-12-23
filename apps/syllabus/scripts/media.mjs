// Builds public/media from the experiments on experiments.leochiu.com: nothing of the original's
// photographs or film is used.
//
// 1. Shoots each experiment at a few scroll depths (1440 × 900 at 2x) into a shots folder.
// 2. Cuts every card's picture from one shot at the original's pixel size (the layout's crops are
//    measured for those), in grayscale like the original's photographs: media/pictures/NN.webp.
// 3. Records a scroll through each experiment and joins them into the trailer: media/trailer.mp4.
//
//   node scripts/media.mjs [shotsDir]   (shots are kept there; a second run reuses them)
//
// Needs magick (ImageMagick) and ffmpeg on PATH.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "public/media");
const shots = process.argv[2] ?? join(tmpdir(), "syllabus-shots");
mkdirSync(shots, { recursive: true });
mkdirSync(join(out, "pictures"), { recursive: true });

const SITE = "https://experiments.leochiu.com";
const HIDE_BAR = ".site-bar { display: none !important; }";
const VIEW = { width: 1440, height: 900 };

// What to shoot: the page, how far down (fractions of its scroll), or which view of Orbit.
const SHOTS = {
  home: { path: "/", stops: [0, 1] },
  contour: { path: "/contour/", stops: [0, 0.35, 0.45, 0.55, 0.65] },
  fold: { path: "/fold/", stops: [0, 0.08, 0.25, 0.35, 0.55, 0.85] },
  crumb: { path: "/crumb/", stops: [0, 0.16, 0.45, 0.65, 0.85] },
  orbit: { path: "/orbit/", views: ["slider", "orbit"] },
};

// Card n's picture: its size on the original, the shot it is cut from, and where in that shot the
// cut is centred (fractions of its width and height).
const CARDS = [
  { size: [662, 442], shot: "orbit-00", at: [0.5, 0.5] }, // 00 the trailer
  { size: [1440, 1800], shot: "home-01", at: [0.28, 0.5] },
  { size: [1008, 1800], shot: "crumb-00", at: [0.66, 0.5] },
  { size: [1800, 900], shot: "fold-00", at: [0.5, 0.45] },
  { size: [1440, 1800], shot: "fold-03", at: [0.5, 0.5] },
  { size: [1440, 1800], shot: "crumb-01", at: [0.5, 0.5] },
  { size: [1440, 1800], shot: "contour-00", at: [0.28, 0.5] },
  { size: [1440, 1800], shot: "crumb-02", at: [0.55, 0.5] },
  { size: [1440, 1800], shot: "fold-01", at: [0.3, 0.5] },
  { size: [1440, 1800], shot: "fold-02", at: [0.3, 0.5] },
  { size: [1637, 1800], shot: "fold-04", at: [0.35, 0.5] },
  { size: [1440, 1800], shot: "contour-01", at: [0.5, 0.5] },
  { size: [1316, 1052], shot: "contour-03", at: [0.5, 0.5] },
  { size: [1320, 1650], shot: "contour-04", at: [0.45, 0.5] },
  { size: [656, 820], shot: "orbit-01", at: [0.5, 0.5] },
  { size: [684, 908], shot: "contour-02", at: [0.55, 0.5] },
  { size: [648, 788], shot: "fold-05", at: [0.5, 0.5] },
  { size: [1336, 1258], shot: "crumb-04", at: [0.4, 0.5] },
];

// The trailer: this long a scroll through each, in this order.
const FILM = [
  { name: "crumb", seconds: 9 },
  { name: "contour", seconds: 9 },
  { name: "fold", seconds: 9 },
  { name: "orbit", seconds: 6 },
];

const pad = (n) => String(n).padStart(2, "0");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Wheel down to `fraction` of the page's scroll with real input (the pages smooth-scroll). */
async function scrollTo(page, fraction) {
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const target = fraction * max;
  for (let i = 0; i < 60; i++) {
    const y = await page.evaluate(() => scrollY);
    if (Math.abs(y - target) < 150) break;
    await page.mouse.wheel(0, Math.sign(target - y) * Math.min(600, Math.abs(target - y)));
    await wait(120);
  }
  await wait(1800);
}

async function open(browser, path, options = {}) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 2, ...options });
  await page.goto(SITE + path, { waitUntil: "load" });
  await page.addStyleTag({ content: HIDE_BAR });
  await wait(6000);
  await page.mouse.move(VIEW.width / 2, VIEW.height / 2);
  return page;
}

const browser = await chromium.launch({ args: ["--use-angle=metal"] });

// 1. Shots.
for (const [name, { path, stops, views }] of Object.entries(SHOTS)) {
  const files = (views ?? stops).map((_, i) => join(shots, `${name}-${pad(i)}.png`));
  if (files.every(existsSync)) continue;
  const page = await open(browser, path);
  for (const [i, stop] of (views ?? stops).entries()) {
    if (views) {
      await page.click(`[data-view="${stop}"]`).catch(() => {});
      await wait(3500);
    } else await scrollTo(page, stop);
    await page.screenshot({ path: files[i] });
  }
  await page.close();
  console.log(`shot ${name}`);
}

// 2. Pictures: the largest box of the card's aspect inside the shot, centred on `at`.
for (const [n, { size, shot, at }] of CARDS.entries()) {
  const src = join(shots, `${shot}.png`);
  const [sw, sh] = execFileSync("magick", ["identify", "-format", "%w %h", src])
    .toString()
    .split(" ")
    .map(Number);
  const [w, h] = size;
  const cw = Math.min(sw, Math.round((sh * w) / h));
  const ch = Math.min(sh, Math.round((sw * h) / w));
  const x = Math.round(Math.min(sw - cw, Math.max(0, at[0] * sw - cw / 2)));
  const y = Math.round(Math.min(sh - ch, Math.max(0, at[1] * sh - ch / 2)));
  execFileSync("magick", [
    src,
    "-crop",
    `${cw}x${ch}+${x}+${y}`,
    "+repage",
    "-resize",
    `${w}x${h}!`,
    "-colorspace",
    "Gray",
    "-level",
    "4%,96%",
    "-quality",
    "78",
    join(out, `pictures/${pad(n)}.webp`),
  ]);
}
console.log(`cut ${CARDS.length} pictures`);

// 3. Trailer: Playwright records each page at 1920 × 1080 while it scrolls at an even pace.
const film = mkdtempSync(join(tmpdir(), "syllabus-film-"));
const parts = [];
for (const { name, seconds } of FILM) {
  const size = { width: 1920, height: 1080 };
  const context = await browser.newContext({ viewport: size, recordVideo: { dir: film, size } });
  const page = await context.newPage();
  const recording = Date.now();
  await page.goto(SITE + SHOTS[name].path, { waitUntil: "load" });
  await page.addStyleTag({ content: HIDE_BAR });
  await wait(5000);
  await page.mouse.move(size.width / 2, size.height / 2);
  const started = Date.now();
  if (name === "orbit") {
    for (const view of ["gallery", "orbit"]) {
      await page.click(`[data-view="${view}"]`).catch(() => {});
      await wait((seconds * 1000) / 2);
    }
  } else {
    while (Date.now() - started < seconds * 1000) {
      await page.mouse.wheel(0, 90);
      await wait(50);
    }
  }
  const video = page.video();
  await context.close();
  // Keep the scroll, not the load before it.
  parts.push({ file: await video.path(), from: (started - recording) / 1000, seconds });
}
const list = parts.map(({ file }) => `-i ${file}`).join(" ");
const trims = parts
  .map(
    ({ from, seconds }, i) =>
      `[${i}:v]trim=start=${from.toFixed(2)}:duration=${seconds},setpts=PTS-STARTPTS,fps=30,scale=1600:900[v${i}]`,
  )
  .join(";");
execFileSync(
  "sh",
  [
    "-c",
    `ffmpeg -v error -y ${list} -filter_complex "${trims};${parts.map((_, i) => `[v${i}]`).join("")}concat=n=${parts.length}:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 29 -preset slow -pix_fmt yuv420p -movflags +faststart ${join(out, "trailer.mp4")}`,
  ],
  { stdio: "inherit" },
);
rmSync(film, { recursive: true, force: true });
await browser.close();
const length = parts.reduce((sum, { seconds }) => sum + seconds, 0);
console.log(`trailer: ${length} s (set TRAILER_CARD.time in src/engine/content.js to 00:${pad(length)})`);
console.log(readdirSync(join(out, "pictures")).length, "pictures in", out);
