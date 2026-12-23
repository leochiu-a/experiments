// Builds public/fonts/eave-didone.otf: Bodoni Moda Bold (SIL OFL 1.1) pressed to half its width.
// A heavy cut keeps its stems when squeezed, so what comes out reads as a drawn condensed Didone.
// Only what the headings use: capitals (lowercase maps to them), figures, punctuation.
//   node scripts/font.mjs
import fs from "node:fs";
import opentype from "opentype.js";

const WIDTH = 0.5;
const CAP = 0.72; // cap height as a part of the em
const AIR = 7; // added to both sides of a letter: squeezing took their side bearings too

const read = (path) => {
  const b = fs.readFileSync(new URL(path, import.meta.url));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
};
const base = opentype.parse(
  read("../node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-700-normal.woff"),
);
const em = 1000;
const sy = (CAP * em) / base.charToGlyph("H").getBoundingBox().y2;
const sx = sy * WIDTH;

const glyphs = [
  new opentype.Glyph({ name: ".notdef", unicode: 0, advanceWidth: 400, path: new opentype.Path() }),
];
for (const ch of " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&.,:;!?'’“”-–—()+°/·É") {
  const g = base.charToGlyph(ch);
  if (!g.index) continue;
  const path = new opentype.Path();
  path.commands = g.path.commands.map((c) => {
    const out = { type: c.type };
    for (const [k, v] of Object.entries(c)) if (k !== "type") out[k] = k[0] === "x" ? v * sx + AIR : v * sy;
    return out;
  });
  const lower = ch.toLowerCase();
  const glyph = new opentype.Glyph({
    name: g.name,
    unicode: ch.codePointAt(0),
    advanceWidth: Math.round(g.advanceWidth * sx + 2 * AIR),
    path,
  });
  if (lower !== ch) glyph.unicodes = [ch.codePointAt(0), lower.codePointAt(0)];
  glyphs.push(glyph);
}
const font = new opentype.Font({
  familyName: "Eave Didone",
  styleName: "Regular",
  unitsPerEm: em,
  ascender: 900,
  descender: -200,
  license: "SIL Open Font License 1.1. Derived from Bodoni Moda by Owen Earl.",
  licenseURL: "https://scripts.sil.org/OFL",
  glyphs,
});
fs.mkdirSync(new URL("../public/fonts/", import.meta.url), { recursive: true });
fs.writeFileSync(
  new URL("../public/fonts/eave-didone.otf", import.meta.url),
  Buffer.from(font.toArrayBuffer()),
);
