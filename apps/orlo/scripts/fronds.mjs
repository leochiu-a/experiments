// The shadow of palm leaves out of the window, white on black: each leaf blurred by how far away it hangs.
//
//   node scripts/fronds.mjs        → public/pictures/fronds.webp
import { join } from "node:path";
import sharp from "sharp";

const S = 1024;
let s = 21;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

/** A leaf along an arc from its foot: blades on both sides, longest in the middle, no two alike. */
function frond(x, y, angle, long, bend, blur) {
  let d = "";
  const at = (t) => {
    const a = angle + bend * t;
    return [x + Math.cos(a) * long * t, y + Math.sin(a) * long * t + long * 0.16 * t * t, a];
  };
  for (let i = 6; i < 60; i++) {
    const t = i / 60;
    const [px, py, a] = at(t);
    for (const side of [-1, 1]) {
      if (rnd() < 0.12) continue;
      const l = long * 0.36 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.17)) * (0.7 + rnd() * 0.5);
      const b = a + side * (0.55 + 0.25 * rnd()) + 0.12 * rnd();
      const [ex, ey] = [px + Math.cos(b) * l, py + Math.sin(b) * l + l * (0.18 + 0.22 * rnd())];
      const w = long * 0.0085 * (0.7 + rnd() * 0.7);
      const [nx, ny] = [-Math.sin(b) * w, Math.cos(b) * w];
      const [mx, my] = [px + (ex - px) * 0.4, py + (ey - py) * 0.32];
      d += `M${px} ${py}Q${mx + nx} ${my + ny} ${ex} ${ey}Q${mx - nx} ${my - ny} ${px} ${py}z`;
    }
  }
  const stem = Array.from({ length: 24 }, (_, i) =>
    at(i / 23)
      .slice(0, 2)
      .join(" "),
  ).join("L");
  return {
    blur,
    svg: `<path d="${d}" fill="#fff"/><path d="M${stem}" fill="none" stroke="#fff" stroke-width="${long * 0.009}"/>`,
  };
}

const leaves = [
  frond(1150, 60, 2.75, 900, 0.35, 7),
  frond(1120, 330, 2.95, 760, 0.45, 13),
  frond(1100, -60, 2.2, 820, 0.5, 18),
  frond(1160, 640, 3.05, 720, 0.4, 24),
  frond(1080, 200, 2.4, 960, 0.2, 30),
];
let sheet = sharp({ create: { width: S, height: S, channels: 3, background: "#000" } });
const layers = await Promise.all(
  leaves.map(({ svg, blur }) =>
    sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="100%" height="100%"/>${svg}</svg>`,
      ),
    )
      .blur(blur)
      .linear(0.72, 0)
      .png()
      .toBuffer(),
  ),
);
sheet = sheet.composite(layers.map((input) => ({ input, blend: "screen" })));
await sheet.webp({ quality: 74 }).toFile(join(import.meta.dirname, "../public/pictures/fronds.webp"));
