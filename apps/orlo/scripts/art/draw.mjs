// Draws the flat pictures that the Blender scenes and the page put on things: the mat, the pegboard, the pot's
// pattern, stickers, and the engineer's sketches. Everything is SVG, set in free type and shot by a browser.
//
//   node scripts/art/draw.mjs        → scripts/art/out/*.png (not in git) and public/pictures/sketches.webp
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const app = join(import.meta.dirname, "../..");
const out = join(import.meta.dirname, "out");
await mkdir(out, { recursive: true });
await mkdir(join(app, "public/pictures"), { recursive: true });

const font = async (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${(
    await readFile(join(app, "node_modules", file))
  ).toString("base64")})}`;
const css = [
  await font(
    "Hanken",
    "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2",
    "100 900",
  ),
  await font("Hand", "@fontsource/caveat/files/caveat-latin-500-normal.woff2", 500),
].join("");

let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
};
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

/** The potting mat: 8 × 5.4 units, a line every half unit. */
function mat() {
  const u = 400;
  const [w, h] = [8 * u, 5.4 * u];
  const m = 0.35 * u;
  const step = 0.25 * u;
  const lines = [];
  const nx = Math.floor((w - 2 * m) / step);
  const ny = Math.floor((h - 2 * m) / step);
  for (let i = 0; i <= nx; i++) {
    const x = m + i * step;
    lines.push(
      `<path d="M${x} ${m}V${m + ny * step}" stroke-width="${i % 2 ? 1.6 : 5}" opacity="${i % 2 ? 0.45 : 0.95}"/>`,
    );
  }
  for (let i = 0; i <= ny; i++) {
    const y = m + i * step;
    lines.push(
      `<path d="M${m} ${y}H${m + nx * step}" stroke-width="${i % 2 ? 1.6 : 5}" opacity="${i % 2 ? 0.45 : 0.95}"/>`,
    );
  }
  const num = (x, y, t, r = 0) =>
    `<text x="${x}" y="${y}" font-size="38" text-anchor="middle" transform="rotate(${r} ${x} ${y})">${t}</text>`;
  return {
    w,
    h,
    svg: `<rect width="${w}" height="${h}" fill="#127058"/>
      <g stroke="#e8f3da" fill="none">${lines.join("")}<rect x="${m}" y="${m}" width="${nx * step}" height="${ny * step}" stroke-width="7"/>
      ${range(nx * 5, (i) => `<path d="M${m + (i * step) / 5} ${m + ny * step}v${i % 5 ? 14 : 26}M${m + (i * step) / 5} ${m}v-${i % 5 ? 14 : 26}" stroke-width="2.4"/>`)}
      ${range(ny * 5, (i) => `<path d="M${m} ${m + (i * step) / 5}h-${i % 5 ? 14 : 26}" stroke-width="2.4"/>`)}
      <circle cx="${w * 0.8}" cy="${h * 0.24}" r="${u * 0.62}" stroke-width="5"/><circle cx="${w * 0.8}" cy="${h * 0.24}" r="${u * 0.37}" stroke-width="3"/>
      <path d="M${w * 0.62} ${h - m}L${w - m} ${h * 0.45}" stroke-width="4"/></g>
      <g fill="#e8f3da" font-family="Hanken" font-weight="600">
      ${range(Math.floor(nx / 2), (i) => num(m + (i + 1) * 2 * step, h - m + 74, (i + 1) * 10))}
      ${range(Math.floor(ny / 2), (i) => num(m - 58, h - m - (i + 1) * 2 * step + 12, (i + 1) * 10, -90))}
      <text x="${w - m}" y="${m - 44}" font-size="46" text-anchor="end" letter-spacing="6">ORLO POTTING MAT — NOT FOR FOOD</text></g>`,
  };
}

/** The pegboard: a field of upright slots. */
function board() {
  const [w, h] = [2560, 1024];
  const dx = 64;
  const dy = 64;
  let holes = "";
  for (let j = 0; j < h / dy; j++)
    for (let i = 0; i < w / dx + 1; i++)
      holes += `<rect x="${i * dx + (j % 2 ? dx / 2 : 0) - 8}" y="${j * dy + 12}" width="16" height="40" rx="8"/>`;
  return {
    w,
    h,
    svg: `<rect width="${w}" height="${h}" fill="#d9d2bd"/><g fill="#40382c">${holes}</g>
      <g fill="#8d846f"><rect x="${w * 0.36}" width="6" height="${h}"/><rect x="${w * 0.76}" width="6" height="${h}"/></g>`,
  };
}

/** The pattern round the pot: a sun with a leaf in it, twice. */
function band() {
  const [w, h] = [2048, 760];
  const sun = (cx) => `<g transform="translate(${cx} ${h * 0.52})">
    ${range(64, (i) => {
      const a = (i / 64) * Math.PI * 2;
      const long = 300 + 150 * Math.abs(Math.sin(i * 2.7)) + (i % 2) * 60;
      const [x1, y1] = polar(120, a - 0.035);
      const [x2, y2] = polar(120, a + 0.035);
      const [x3, y3] = polar(long, a);
      return `<path d="M${x1} ${y1}L${x3} ${y3}L${x2} ${y2}Z"/>`;
    })}
    <circle r="112" fill="#efe6d2"/><circle r="92"/>
    <path d="M0 62C-52 20-44-34 0-64C44-34 52 20 0 62ZM0 62V-30" fill="#efe6d2" stroke="#2c2620" stroke-width="7"/></g>`;
  return {
    w,
    h,
    svg: `<rect width="${w}" height="${h}" fill="#efe6d2"/><g fill="#2c2620">${sun(w * 0.25)}${sun(w * 0.75)}
      <rect y="0" width="${w}" height="26"/><rect y="${h - 30}" width="${w}" height="30"/></g>`,
  };
}

/** A bright pattern for the pot on the radiator. */
function shapes() {
  const [w, h] = [2048, 700];
  const c = ["#1f7a5c", "#f3ead4", "#c8321f", "#e9a21c", "#15395c"];
  const s = h / 2;
  let g = "";
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const [x, y] = [i * (w / 6), j * s];
      const k = (i * 3 + j * 2) % 5;
      const e = w / 6;
      g += `<rect x="${x}" y="${y}" width="${e + 1}" height="${s + 1}" fill="${c[k]}"/>`;
      const f = c[(k + 1 + ((i + j) % 3)) % 5];
      if ((i + j) % 3 === 0) g += `<path d="M${x} ${y}h${e}L${x} ${y + s}Z" fill="${f}"/>`;
      else if ((i + j) % 3 === 1)
        g += `<path d="M${x} ${y}A${e} ${s} 0 0 1 ${x + e} ${y + s}H${x}Z" fill="${f}"/>`;
      else g += `<ellipse cx="${x + e / 2}" cy="${y + s / 2}" rx="${e * 0.4}" ry="${s * 0.4}" fill="${f}"/>`;
    }
  return { w, h, svg: g };
}

const petals = (n, r, q, fill) =>
  `<g fill="${fill}">${range(n, (i) => {
    const [x, y] = polar(r, (i / n) * Math.PI * 2);
    return `<circle cx="${x}" cy="${y}" r="${q}"/>`;
  })}</g>`;
const face = (r, tongue) =>
  `<g fill="none" stroke="#1d1a1a" stroke-width="7" stroke-linecap="round"><path d="M${-r * 0.5} ${r * 0.15}Q0 ${r * 0.75} ${r * 0.5} ${r * 0.15}"/></g>
   <ellipse cx="${-r * 0.3}" cy="${-r * 0.2}" rx="${r * 0.1}" ry="${r * 0.17}" fill="#1d1a1a"/><ellipse cx="${r * 0.3}" cy="${-r * 0.2}" rx="${r * 0.1}" ry="${r * 0.17}" fill="#1d1a1a"/>
   ${tongue ? `<path d="M${-r * 0.02} ${r * 0.42}q${r * 0.14} ${r * 0.42} ${r * 0.26} -${r * 0.06}Z" fill="#e2445a" stroke="#1d1a1a" stroke-width="5"/>` : ""}`;
const STICKERS = [
  () => petals(8, 52, 30, "#ff8fc0") + `<circle r="46" fill="#ffd23c"/>${face(46)}`,
  () => `<circle r="78" fill="#35d08b"/>${face(78, true)}`,
  () =>
    `<path d="M-84 6A84 78 0 0 1 84 6Q0 34 -84 6Z" fill="#e5322d"/><path d="M-26 20Q-34 84 0 84T26 20Z" fill="#fff1dc"/><g fill="#fff"><circle cx="-38" cy="-26" r="13"/><circle cx="8" cy="-46" r="15"/><circle cx="46" cy="-18" r="11"/></g>`,
  () =>
    `<path d="M0 84C-10 20-90 10-80-60C-20-70 0-20 0 10C0-30 24-84 84-72C92 0 14 12 0 84Z" fill="#58b83b"/><path d="M0 70V0M0 20L-46-34M0 26L46-40" stroke="#1f5a1e" stroke-width="6" fill="none"/>`,
  () => `<circle r="80" fill="#2f57ff"/>${face(80)}`,
  () =>
    `<path d="M0-88L22-28L86-26L36 14L54 78L0 42L-54 78L-36 14L-86-26L-22-28Z" fill="#ffcf24"/>${face(40)}`,
  () =>
    `<path d="M-60 60Q-90-60 0-84Q90-60 60 60Q0 86-60 60Z" fill="#ff6a2b"/><path d="M0-84Q-6-112 26-116" stroke="#2f7a33" stroke-width="12" fill="none"/>${face(52, true)}`,
  () => petals(6, 46, 34, "#fff") + `<circle r="36" fill="#ff9d1c"/>`,
  () =>
    `<path d="M-90 20Q-60-60 20-50Q100-40 88 30Q0 60-90 20Z" fill="#a774ff"/><circle cx="60" cy="-52" r="26" fill="#a774ff"/><circle cx="66" cy="-58" r="6" fill="#1d1a1a"/><path d="M-20-6a26 26 0 1 1-26 26" fill="none" stroke="#fff" stroke-width="8"/>`,
  () =>
    `<rect x="-92" y="-36" width="184" height="72" rx="36" fill="#1d1a1a"/><text y="17" text-anchor="middle" font-family="Hanken" font-weight="800" font-size="48" fill="#ffd23c">ORLO</text>`,
];
/** A sheet of stickers with nothing between them. */
function stickers() {
  const s = 2048;
  let g = "";
  const placed = [];
  for (let tries = 0, i = 0; tries < 9000 && i < 62; tries++) {
    const [x, y, k] = [rnd(60, s - 60), rnd(60, s - 60), rnd(1.05, 1.5)];
    if (placed.some(([a, b, q]) => Math.hypot(a - x, b - y) < 84 * (k + q))) continue;
    placed.push([x, y, k]);
    g += `<g transform="translate(${x} ${y}) rotate(${rnd(-40, 40)}) scale(${k})">${STICKERS[i++ % STICKERS.length]()}</g>`;
  }
  // A white edge round each: the same drawing, grown.
  return {
    w: s,
    h: s,
    svg: `<defs><filter id="e" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="g"/><feGaussianBlur in="g" stdDeviation="2.4" result="b"/><feComponentTransfer in="b" result="c"><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer><feFlood flood-color="#fffaf0"/><feComposite in2="c" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#e)">${g}</g>`,
  };
}

/** Lines that a hand drew twice. */
function rough(points, close = false) {
  const path = (k) => {
    const p = points.map(([x, y]) => [x + rnd(-k, k), y + rnd(-k, k)]);
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length; i++) {
      const q = p[i - 1];
      d += `Q${q[0]} ${q[1]} ${(q[0] + p[i][0]) / 2} ${(q[1] + p[i][1]) / 2}`;
    }
    return d + (close ? `L${p[0][0]} ${p[0][1]}` : `L${p.at(-1)[0]} ${p.at(-1)[1]}`);
  };
  return `<path d="${path(1.6)}"/><path d="${path(3)}" opacity=".55"/>`;
}
const oval = (cx, cy, rx, ry, a = 0, b = Math.PI * 2.06, n = 44) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  });
const note = (x, y, t, size = 40, r = -6) =>
  `<text x="${x}" y="${y}" font-family="Hand" font-size="${size}" fill="currentColor" stroke="none" transform="rotate(${r} ${x} ${y})">${t}</text>`;
const dish = (x, y, r, k = 0.34, h = 0.42) =>
  rough(oval(x, y, r, r * k)) +
  rough(oval(x, y, r * 0.88, r * k * 0.86)) +
  rough(oval(x, y + r * 0.1, r * 0.8, r * k * 0.76, Math.PI * 1.05, Math.PI * 1.95)) +
  rough(oval(x, y + r * 0.17, r * 0.97, r * k, 0.02, Math.PI - 0.02)) +
  rough(oval(x, y + r * h, r * 0.8, r * k * 0.84, 0.05, Math.PI - 0.05)) +
  rough([
    [x - r * 0.95, y + r * 0.17],
    [x - r * 0.8, y + r * h],
  ]) +
  rough([
    [x + r * 0.95, y + r * 0.17],
    [x + r * 0.8, y + r * h],
  ]);
const plan = (x, y, r) =>
  rough(oval(x, y, r, r)) +
  rough(oval(x, y, r * 0.88, r * 0.88)) +
  rough(oval(x, y, r * 0.74, r * 0.74)) +
  rough([
    [x - r * 1.25, y],
    [x + r * 1.25, y],
  ]) +
  rough([
    [x, y - r * 1.25],
    [x, y + r * 1.25],
  ]);
const dim = (x1, y1, x2, y2) =>
  rough([
    [x1, y1],
    [x2, y2],
  ]) + `<circle cx="${x1}" cy="${y1}" r="4"/><circle cx="${x2}" cy="${y2}" r="4"/>`;
function flower(x, y, s) {
  let g = rough([
    [x, y],
    [x + 6 * s, y - 60 * s],
    [x - 4 * s, y - 130 * s],
  ]);
  for (let i = 0; i < 9; i++) {
    const [a, b] = polar(46 * s, (i / 9) * Math.PI * 2);
    g += rough(oval(x - 4 * s + a, y - 150 * s + b, 20 * s, 12 * s, 0, 6.4, 14));
  }
  return g + rough(oval(x + 34 * s, y - 60 * s, 32 * s, 12 * s, 0, 6.4, 16));
}
/** The engineer's wall: left and right halves of one wide drawing. */
function sketches() {
  const [w, h] = [2880, 1500];
  const g =
    dish(560, 640, 300) +
    note(300, 350, "one (1) dish", 62) +
    dim(260, 800, 860, 800) +
    note(500, 860, "wide enough??", 50) +
    plan(330, 1130, 150) +
    note(110, 1390, "perfectly round (trust me)", 52) +
    dish(900, 1180, 190, 0.5) +
    note(760, 1420, "tilt = chaos", 50, 4) +
    flower(1010, 420, 1.5) +
    note(1080, 260, "client", 60, 5) +
    note(1240, 150, "100 % dirt", 74) +
    note(1290, 220, "0 % cloud", 60) +
    rough([
      [1300, 520],
      [1380, 400],
      [1500, 380],
      [1600, 470],
      [1610, 610],
    ]) +
    note(1330, 660, "drip goes HERE", 54, 3) +
    plan(1980, 460, 220) +
    dim(1980, 460, 2180, 370) +
    note(2010, 390, "r = r", 56) +
    note(2150, 160, "still round from here", 54) +
    dish(2480, 880, 250, 0.22) +
    dish(2480, 1010, 250, 0.22) +
    dish(2480, 1140, 250, 0.22) +
    note(2350, 760, "Pro Max (3x)", 64, -4) +
    dish(1900, 1130, 230, 0.62) +
    note(1720, 1440, "underside: secret", 54) +
    rough([
      [2300, 300],
      [2420, 210],
      [2560, 240],
      [2640, 340],
    ]) +
    note(2520, 200, "ask legal", 50, 8) +
    rough(
      [
        [1330, 860],
        [1520, 860],
        [1500, 1160],
        [1350, 1160],
      ],
      true,
    ) +
    rough(
      [
        [1310, 800],
        [1540, 800],
        [1530, 860],
        [1320, 860],
      ],
      true,
    ) +
    flower(1420, 800, 1.1) +
    dish(1425, 1160, 150, 0.2) +
    note(1240, 1330, "elevation: +1 saucer", 54);
  return {
    w,
    h,
    svg: `<g color="#fff" stroke="#fff" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${g}</g>`,
    clear: true,
  };
}

/** A chart of leaves for the wall. */
function chart() {
  const [w, h] = [700, 940];
  let g = "";
  for (let i = 0; i < 9; i++) {
    const [x, y] = [140 + (i % 3) * 210, 300 + Math.floor(i / 3) * 210];
    const k = 0.7 + (i % 4) * 0.16;
    g += `<g transform="translate(${x} ${y}) rotate(${i * 11 - 40}) scale(${k})" fill="${["#54713f", "#8c9a4c", "#35543c"][i % 3]}"><path d="M0 80C-60 20-46-50 0-90C46-50 60 20 0 80Z"/><path d="M0 100V-60" stroke="#efe6d2" stroke-width="5"/></g>`;
  }
  return {
    w,
    h,
    svg: `<rect width="${w}" height="${h}" fill="#efe6d2"/>${g}<text x="60" y="120" font-family="Hanken" font-weight="700" font-size="72" fill="#2c2620">LEAVES</text><text x="60" y="165" font-family="Hanken" font-weight="500" font-size="27" fill="#2c2620">that have met an Orlo (artist’s impression)</text>`,
  };
}

const browser = await chromium.launch();
const page = await browser.newPage();
const drawings = { mat, board, band, shapes, stickers, sketches, chart };
for (const [name, draw] of Object.entries(drawings)) {
  const { w, h, svg, clear } = draw();
  await page.setViewportSize({ width: w, height: Math.round(h) });
  await page.setContent(
    `<style>${css}body{margin:0;background:none}</style><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(out, `${name}.png`),
    omitBackground: Boolean(clear) || name === "stickers",
  });
}
await browser.close();
await sharp(join(out, "sketches.png"))
  .flatten({ background: "#000" })
  .greyscale()
  .resize(2048)
  .webp({ quality: 60 })
  .toFile(join(app, "public/pictures/sketches.webp"));
