// Packs what the page weaves out of bars into public/weave, and writes src/lib/sprites.ts.
//
//   node scripts/sprites.mjs <folder with the frames of scripts/blender/flock.py>
//
// One pixel is one bar, so a loop of forty-eight frames is a picture smaller than one photograph. Each
// file holds its frames side by side twice: how light every cell is above, how much of it there is below
// (kept apart from the light because a browser throws colours away where alpha is nought).
// The hills, the moon and the river have no model: they are written here as sums of waves.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const [, , from] = process.argv;
if (!from) throw new Error("node scripts/sprites.mjs <folder with the frames>");
const to = join(import.meta.dirname, "../public/weave");
await mkdir(to, { recursive: true });

const SIZE = {
  walker: [170, 118], flock: [200, 150], tree: [150, 100], ricks: [100, 100], clouda: [100, 100],
  cloudb: [100, 100], birds: [100, 100], owl: [100, 100], thistle: [125, 150],
  knoll: [150, 50], branch: [150, 100], shorn: [100, 100], woolly: [100, 100], crossing: [100, 100],
  boat: [100, 100], trio: [150, 125],
}; // prettier-ignore

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const random = (x, y = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Value noise in one or two directions. */
const noise = (x, y = 0) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(0, 1, x - i), smooth(0, 1, y - j)];
  const row = (k) => random(i, k) * (1 - u) + random(i + 1, k) * u;
  return row(j) * (1 - v) + row(j + 1) * v;
};

/** Long grass that grows in from the lower corners and hangs over towards the moon. */
const BLADES = Array.from({ length: 34 }, (_, i) => {
  const side = i % 2;
  const [a, b, c] = [random(i, 1), random(i, 2), random(i, 3)];
  const root = [a * 0.3 - 0.06, 1.04 - 0.1 * b];
  const tip = [root[0] + 0.1 + 0.26 * c, 0.44 + 0.4 * b + 0.1 * a];
  const bend = [root[0] + 0.03 + 0.1 * c, tip[1] - 0.12 - 0.08 * a];
  return Array.from({ length: 41 }, (_, k) => {
    const t = k / 40;
    const at = [0, 1].map((n) => (1 - t) ** 2 * root[n] + 2 * t * (1 - t) * bend[n] + t * t * tip[n]);
    return { x: side ? 1 - at[0] : at[0], y: at[1], r: 0.0085 * (1 - t * 0.72) };
  });
});
const grass = (x, y) =>
  y > 0.3 &&
  BLADES.some((blade) => blade.some((p) => Math.abs(p.x - x) < p.r && Math.abs(p.y - y) < p.r * 1.9))
    ? 1
    : 0;

/** Each returns [light, cover] for a cell; x and y run from 0 to 1, t is the phase of the loop. */
const DRAWN = {
  // A near ridge: bright along its edge, darker down the slope, folds showing as paler bands.
  hill: {
    size: [100, 110],
    frames: 1,
    cell: (x, y) => {
      const ridge = 0.1 + 0.24 * smooth(0.1, 1, x) - 0.1 * Math.sin(x * 5.4 + 0.4) + 0.03 * noise(x * 14);
      const under = y - ridge;
      if (under < 0) return [0, 0];
      const fold = 0.5 + 0.5 * Math.sin(under * 15 - x * 7 + 3 * noise(x * 4, y * 3));
      return [clamp(0.86 - under * 1.35 + 0.3 * fold * Math.exp(-under * 2.4) - 0.14 * noise(x * 60, y * 30)), 1];
    },
  },
  // The one behind it: flatter, and pale all the way down.
  ridge: {
    size: [120, 100],
    frames: 1,
    cell: (x, y) => {
      const ridge = 0.32 - 0.2 * smooth(0, 0.75, x) + 0.12 * Math.sin(x * 8 + 1.2) + 0.025 * noise(x * 20);
      const under = y - ridge;
      return under < 0 ? [0, 0] : [clamp(0.92 - under * 0.95 + 0.08 * noise(x * 40, y * 20)), 1];
    },
  },
  // The moon in the mouth of the fold: a full disk, its light falling off, ferns at the edges.
  moon: {
    size: [150, 110],
    frames: 1,
    cell: (x, y) => {
      const [dx, dy] = [(x - 0.5) * 1.6, y - 0.42];
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      if (d < 0.15) return [1, 1];
      const shine = 0.78 * Math.exp(-(d - 0.15) * 3.1) + 0.1 * noise(x * 26, y * 18) - 0.05;
      const wall = smooth(0.52, 0.86, d + 0.09 * Math.sin(a * 5 + 1) + 0.06 * noise(a * 6 + 9, d * 9));
      return [clamp(shine * (1 - 0.86 * wall) + 0.9 * grass(x, y)), 1];
    },
  },
  // Water going by, and the low hill it goes round.
  river: {
    size: [120, 100],
    frames: 24,
    cell: (x, y, t) => {
      const bank = 0.24 - 0.2 * Math.exp(-((x - 0.55) ** 2) / 0.07);
      if (y < bank) return [0, 0];
      if (y < 0.3) return [clamp(0.72 - (y - bank) * 1.7 + 0.12 * noise(x * 50, y * 9)), 1];
      const near = smooth(0.28, 1, y);
      const turn = 2 * Math.PI * t;
      const k = 30 / (0.28 + near * 1.25);
      const w =
        Math.sin(y * k * 4 + 2.2 * Math.sin(x * 7 + turn) + 5 * noise(x * 3, y * 7)) +
        0.6 * Math.sin(y * k * 7 - x * 9 + 1.4 * Math.sin(turn + x * 12) + turn);
      return [clamp(0.42 + 0.34 * w), 1];
    },
  },
}; // prettier-ignore

async function pack(name, [w, h], frames) {
  const cols = Math.ceil(Math.sqrt((frames.length * h * 2) / w));
  const rows = Math.ceil(frames.length / cols);
  const [W, H] = [cols * w, rows * h];
  const out = Buffer.alloc(W * H * 2);
  frames.forEach((frame, i) => {
    const [ox, oy] = [(i % cols) * w, Math.floor(i / cols) * h];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const at = (oy + y) * W + ox + x;
        out[at] = frame[(y * w + x) * 2];
        out[W * H + at] = frame[(y * w + x) * 2 + 1];
      }
  });
  const file = await sharp(out, { raw: { width: W, height: 2 * H, channels: 1 } })
    .webp({ quality: 82, effort: 6 })
    .toFile(join(to, `${name}.webp`));
  return {
    name,
    line: `  ${name}: { w: ${w}, h: ${h}, frames: ${frames.length}, cols: ${cols}, rows: ${rows} },`,
    bytes: file.size,
  };
}

async function modelled(name) {
  const files = (await readdir(join(from, name))).filter((file) => file.endsWith(".png")).sort();
  const [w, h] = SIZE[name];
  const frames = await Promise.all(
    files.map(async (file) => {
      const data = await sharp(join(from, name, file))
        .resize(w, h, { fit: "fill" })
        .ensureAlpha()
        .raw()
        .toBuffer();
      const cells = Buffer.alloc(w * h * 2);
      for (let i = 0; i < w * h; i++) {
        cells[i * 2] = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
        cells[i * 2 + 1] = data[i * 4 + 3];
      }
      return cells;
    }),
  );
  return pack(name, [w, h], frames);
}

function drawn(name) {
  const { size, frames, cell } = DRAWN[name];
  const [w, h] = size;
  return pack(
    name,
    size,
    Array.from({ length: frames }, (_, f) => {
      const cells = Buffer.alloc(w * h * 2);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const [light, cover] = cell((x + 0.5) / w, (y + 0.5) / h, f / frames);
          cells[(y * w + x) * 2] = 255 * light;
          cells[(y * w + x) * 2 + 1] = 255 * cover;
        }
      return cells;
    }),
  );
}

const made = await Promise.all([...Object.keys(SIZE).map(modelled), ...Object.keys(DRAWN).map(drawn)]);
await writeFile(
  join(import.meta.dirname, "../src/lib/sprites.ts"),
  `// Written by scripts/sprites.mjs: cells across and down, frames, and how the file lays them out.
export const SPRITES = {
${made.map(({ line }) => line).join("\n")}
} satisfies Record<string, { w: number; h: number; frames: number; cols: number; rows: number }>;
export type SpriteName = keyof typeof SPRITES;
`,
);
console.log(made.map(({ name, bytes }) => `${name} ${(bytes / 1024).toFixed(0)}k`).join("  "));
