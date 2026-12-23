// The surface of the clay as the magnifier shows it: cells in grey, and it meets itself at the edges.
//
//   node scripts/cells.mjs        → public/pictures/cells.webp
import { join } from "node:path";
import sharp from "sharp";

const [W, H, N] = [1024, 512, 460];
let s = 5;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const seeds = Array.from({ length: N }, () => [rnd() * W, rnd() * H, rnd()]);
const out = Buffer.alloc(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    let [a, b, tone] = [1e9, 1e9, 0];
    const wx = x + 5 * Math.sin((y / H) * 6 * Math.PI * 2) + 3 * Math.sin((x / W) * 22 * Math.PI * 2);
    const wy = y + 5 * Math.sin((x / W) * 10 * Math.PI * 2);
    for (const [px, py, t] of seeds) {
      const dx = Math.abs(wx - px) % W;
      const dy = Math.abs(wy - py) % H;
      const d = Math.min(dx, W - dx) ** 2 + Math.min(dy, H - dy) ** 2;
      if (d < a) [b, a, tone] = [a, d, t];
      else if (d < b) b = d;
    }
    const gap = Math.sqrt(b) - Math.sqrt(a);
    const ridge = Math.exp(-((gap / 3.4) ** 2));
    out[y * W + x] = Math.min(
      255,
      255 * (0.1 + 0.16 * tone + 0.012 * Math.sqrt(a) + 0.5 * ridge) + (rnd() - 0.5) * 34,
    );
  }
await sharp(out, { raw: { width: W, height: H, channels: 1 } })
  .webp({ quality: 78 })
  .toFile(join(import.meta.dirname, "../public/pictures/cells.webp"));
