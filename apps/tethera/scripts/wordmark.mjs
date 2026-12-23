// Weaves the name out of upright threads: src/components/wordmark-path.ts.
//
//   node scripts/wordmark.mjs
//
// Unbounded Black (SIL OFL) is drawn, read column by column, and every run of ink is written back as one
// thread whose ends are pulled out or let in a little, the way wool sits on a loom.
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import sharp from "sharp";

const file = readFileSync(
  new URL("../node_modules/@fontsource/unbounded/files/unbounded-latin-900-normal.woff", import.meta.url),
);
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const random = (n) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};

function weave(text, { size, thread, fray, track }) {
  let x = 10;
  let d = "";
  for (const letter of text) {
    const glyph = font.charToGlyph(letter);
    d += glyph.getPath(x, size, size).toPathData(1);
    x += (glyph.advanceWidth * size) / font.unitsPerEm + track;
  }
  return { d, width: Math.ceil(x + 10), size, thread, fray };
}

async function threads(name, options) {
  const { d, width, size, thread, fray } = weave(name, options);
  const height = Math.ceil(size * 1.3);
  const { data } = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="${d}" fill="#fff"/></svg>`,
    ),
  )
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const runs = [];
  for (let c = 0; c * thread < width; c++) {
    const x = Math.min(width - 1, Math.round((c + 0.5) * thread));
    let start = -1;
    for (let y = 0; y <= height; y++) {
      const ink = y < height && data[y * width + x] > 127;
      if (ink && start < 0) start = y;
      if (!ink && start >= 0) {
        // Every other thread is a long one, so an edge reads as a fringe.
        const pull = (k) => (c % 2 ? fray : -fray * 0.35) * (0.45 + 0.9 * random(c * 7 + k + start));
        runs.push([c * thread, start - pull(1), y + pull(2)]);
        start = -1;
      }
    }
  }
  const [x0, x1] = [Math.min(...runs.map((r) => r[0])), Math.max(...runs.map((r) => r[0])) + thread];
  const [y0, y1] = [Math.min(...runs.map((r) => r[1])), Math.max(...runs.map((r) => r[2]))];
  const n = (v) => +v.toFixed(1);
  return {
    box: `0 0 ${n(x1 - x0)} ${n(y1 - y0)}`,
    path: runs
      .map(([x, a, b]) => `M${n(x - x0)} ${n(a - y0)}h${n(thread * 1.04)}v${n(b - a)}h-${n(thread * 1.04)}z`)
      .join(""),
  };
}

const large = await threads("TETHERA", { size: 100, thread: 2.6, fray: 5, track: 0 });
const small = await threads("TETHERA", { size: 100, thread: 3.4, fray: 0, track: 2 });
writeFileSync(
  new URL("../src/components/wordmark-path.ts", import.meta.url),
  `// Written by scripts/wordmark.mjs.
export const LARGE = ${JSON.stringify(large)};
export const SMALL = ${JSON.stringify(small)};
`,
);
console.log(large.box, large.path.length, small.box, small.path.length);
