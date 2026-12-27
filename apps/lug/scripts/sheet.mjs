// The drawings as one picture, to look at while drawing: node scripts/sheet.mjs <out.png> [name,name] [t,t,t]
import sharp from "sharp";
import { FIGURES } from "../src/figures/index.ts";
import { THINGS } from "../src/figures/things.ts";

const [out = "sheet.png", names, times = "0"] = process.argv.slice(2);
const kebab = {
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
};
const write = ({ tag, attrs, kids = [] }) =>
  `<${tag} ${Object.entries(attrs)
    .map(([k, v]) => `${kebab[k] ?? k}="${v}"`)
    .join(" ")}>${kids.map(write).join("")}</${tag}>`;
const all = {
  ...FIGURES,
  ...Object.fromEntries(
    Object.entries(THINGS).map(([name, shapes]) => [
      name,
      { size: [-10, -10, 120, 120], draw: () => shapes },
    ]),
  ),
};
const cells = [];
for (const [name, { size, draw }] of Object.entries(all)) {
  if (names && !names.split(",").includes(name)) continue;
  for (const t of times.split(",").map(Number)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${size.join(" ")}" width="640" height="560">${draw(t).map(write).join("")}</svg>`;
    cells.push(await sharp(Buffer.from(svg)).png().toBuffer());
  }
}
const cols = Math.min(3, cells.length);
await sharp({
  create: {
    width: cols * 650,
    height: Math.ceil(cells.length / cols) * 570,
    channels: 3,
    background: "#f6d9a0",
  },
})
  .composite(cells.map((input, i) => ({ input, left: (i % cols) * 650, top: Math.floor(i / cols) * 570 })))
  .png()
  .toFile(out);
