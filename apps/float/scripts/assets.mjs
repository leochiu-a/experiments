// The files the island is dressed with, made from things in this repository:
//   src/engine/letters.json  outlines of the word FLOAT, from Bagel Fat One (OFL), for the loose letters
//   public/board/*.webp      the experiments' own posters, cut for the noticeboard
//
// Run from apps/float: node scripts/assets.mjs
import { readFile, writeFile } from "node:fs/promises";
import opentype from "opentype.js";
import sharp from "sharp";
import { BOARD } from "../src/lib/board.ts";

const file = await readFile(
  "node_modules/@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff",
);
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const letters = {};
for (const letter of "FLOAT") {
  const path = font.getPath(letter, 0, 0, 100);
  letters[letter] = { d: path.toPathData(2), advance: font.getAdvanceWidth(letter, 100) };
}
await writeFile("src/engine/letters.json", `${JSON.stringify(letters, null, 2)}\n`);

for (const { slug } of BOARD)
  await sharp(`../home/public/posters/${slug}.jpg`)
    .resize(960, 600, { fit: "cover" })
    .webp({ quality: 74 })
    .toFile(`public/board/${slug}.webp`);
