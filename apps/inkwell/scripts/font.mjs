// Builds public/fonts/colourless.otf: Amarante (Sorkin Type, SIL OFL 1.1) with its round
// capitals redrawn as full circles whose counter is a tilted ellipse, close to the lettering of the
// site this app recreates. "Amarante" is a reserved font name, so the derivative has its own.
//   node scripts/font.mjs
import fs from "node:fs";
import opentype from "opentype.js";
import clip from "polygon-clipping";

const src = fs.readFileSync(
  new URL("../node_modules/@fontsource/amarante/files/amarante-latin-400-normal.woff", import.meta.url),
);
const base = opentype.parse(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength));
const H = base.charToGlyph("H").getBoundingBox();
const cap = H.y2;
const over = cap * 0.015;
const R = cap / 2 + over;
const SIDE = cap * 0.035;
const cx = R + SIDE;
const cy = cap / 2;

const ellipse = (x, y, a, b, tilt, n = 120) => {
  const ring = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const [u, v] = [a * Math.cos(t), b * Math.sin(t)];
    ring.push([x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)]);
  }
  return [ring];
};
const poly = (...pts) => [[...pts, pts[0]]];
// The counter leans left: the stroke is heavy at lower left and upper right, a hairline between.
const ring = clip.difference(ellipse(cx, cy, R, R, 0), ellipse(cx, cy, R * 0.68, R * 0.975, 0.62));
const at = (deg, r = R) => [
  cx + r * Math.cos((deg * Math.PI) / 180),
  cy + r * Math.sin((deg * Math.PI) / 180),
];

const mouth = (from, to) => poly([cx, cy], at(from, R * 1.8), at((from + to) / 2, R * 2.4), at(to, R * 1.8));
// C and G end in a tall wedge serif, like the face's own.
const beak = (top) => {
  const [x, y] = at(38);
  const h = cap * 0.17;
  return top
    ? poly(
        [x - 4, y + cap * 0.1],
        [x + cap * 0.035, y + cap * 0.1],
        [x + cap * 0.035, y - h],
        [x + 2, y - h],
        [x - cap * 0.09, y + 6],
      )
    : null;
};
const C = clip.union(clip.difference(ring, mouth(-30, 38)), beak(true));
const stem = cap * 0.135;
const gx = cx + R * 0.52;
const G = clip.union(
  clip.difference(ring, mouth(-48, 38)),
  beak(true),
  poly([gx, cap * 0.02], [gx + stem, cap * 0.1], [gx + stem, cap * 0.44], [gx, cap * 0.44]),
  poly(
    [gx - cap * 0.1, cap * 0.44],
    [gx + stem + cap * 0.08, cap * 0.44],
    [gx + stem + cap * 0.08, cap * 0.47],
    [gx - cap * 0.1, cap * 0.47],
  ),
);
const Q = clip.union(
  ring,
  poly(
    [cx - 10, cap * 0.2],
    [cx + cap * 0.1, cap * 0.2],
    [cx + R * 1.02, -cap * 0.16],
    [cx + R * 0.8, -cap * 0.16],
  ),
);

const toPath = (multi) => {
  const path = new opentype.Path();
  for (const p of multi)
    for (const r of p) {
      r.slice(0, -1).forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.close();
    }
  return path;
};
const round = { O: ring, C, G, Q };
const width = { O: 2 * cx, Q: 2 * cx, C: 2 * cx - R * 0.16, G: 2 * cx - R * 0.02 };
const keep = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&.,:;!?'’-–—()";
const glyphs = [
  new opentype.Glyph({ name: ".notdef", unicode: 0, advanceWidth: cap, path: new opentype.Path() }),
];
for (const ch of keep) {
  const g = base.charToGlyph(ch);
  const lower = ch.toLowerCase();
  const unicodes = lower !== ch ? [ch.charCodeAt(0), lower.charCodeAt(0)] : [ch.charCodeAt(0)];
  const glyph = new opentype.Glyph({
    name: g.name,
    unicode: unicodes[0],
    // Amarante is set wide for text; at display size its capitals sit closer.
    advanceWidth: Math.round(round[ch] ? width[ch] : g.advanceWidth - cap * (ch === " " ? 0 : 0.03)),
    path: round[ch] ? toPath(round[ch]) : g.path,
  });
  glyph.unicodes = unicodes;
  glyphs.push(glyph);
}
const font = new opentype.Font({
  familyName: "Colourless Display",
  styleName: "Regular",
  unitsPerEm: base.unitsPerEm,
  ascender: base.ascender,
  descender: base.descender,
  license: "SIL Open Font License 1.1. Derived from a typeface by Sorkin Type Co.",
  licenseURL: "https://scripts.sil.org/OFL",
  glyphs,
});
fs.mkdirSync(new URL("../public/fonts/", import.meta.url), { recursive: true });
fs.writeFileSync(
  new URL("../public/fonts/colourless.otf", import.meta.url),
  Buffer.from(font.toArrayBuffer()),
);
console.log(
  "cap",
  cap,
  "upm",
  base.unitsPerEm,
  fs.statSync(new URL("../public/fonts/colourless.otf", import.meta.url)).size,
);
