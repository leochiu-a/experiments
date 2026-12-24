// Reads the page as the browser laid it out and turns it into things the sea can draw: letters to cut into the sand,
// sheets of small text, boxes. The DOM stays the only place where anything is positioned.
import TinySDF from "@mapbox/tiny-sdf";
import { STRETCHES, YEARS } from "@/lib/story";
import type { Box, Letter } from "./sea";
import { LOW } from "./tide";

const EM = 160;
const RADIUS = 34;
const PAD = 16;
type Glyph = {
  cut: Letter["cut"];
  left: number;
  top: number;
  width: number;
  height: number;
  advance: number;
};

/** Distance fields of every letter that is cut anywhere, on one sheet. */
export function cutFont(family: string, text: string) {
  const maker = new TinySDF({ fontSize: EM, buffer: PAD, radius: RADIUS, cutoff: 0.6, fontFamily: family });
  const sheet = document.createElement("canvas");
  sheet.width = 1536;
  sheet.height = 1024;
  const ctx = sheet.getContext("2d")!;
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  const glyphs = new Map<string, Glyph>();
  let x = 0;
  let y = 0;
  let row = 0;
  for (const letter of new Set(text.replace(/\s/g, ""))) {
    const g = maker.draw(letter);
    if (x + g.width > sheet.width) ((x = 0), (y += row), (row = 0));
    const image = ctx.createImageData(g.width, g.height);
    for (let n = 0; n < g.data.length; n++) {
      image.data.fill(g.data[n]!, n * 4, n * 4 + 3);
      image.data[n * 4 + 3] = 255;
    }
    ctx.putImageData(image, x, y);
    glyphs.set(letter, {
      cut: [x / sheet.width, y / sheet.height, (x + g.width) / sheet.width, (y + g.height) / sheet.height],
      left: g.glyphLeft - PAD,
      top: g.glyphTop + PAD,
      width: g.width,
      height: g.height,
      advance: g.glyphAdvance,
    });
    x += g.width;
    row = Math.max(row, g.height);
  }
  return { sheet, glyphs };
}

export type Row = { text: string; letters: Letter[] };

const range = () => document.createRange();

/** Every letter of a cut line where it stands in the page, row by row. `ground` is the moving layer. */
export function cutRows(line: Element, ground: Element, glyphs: Map<string, Glyph>): Row[] {
  const origin = ground.getBoundingClientRect();
  return [...line.querySelectorAll("[data-row]")].map((row) => {
    const node = row.firstChild as Text;
    const size = parseFloat(getComputedStyle(row).fontSize);
    const scale = size / EM;
    const letters: Letter[] = [];
    const at = range();
    const ascent = ascentOf(getComputedStyle(row), size);
    for (let n = 0; n < node.length; n++) {
      const glyph = glyphs.get(node.data[n]!.toUpperCase());
      if (!glyph) continue;
      at.setStart(node, n);
      at.setEnd(node, n + 1);
      const box = at.getBoundingClientRect();
      const w = glyph.width * scale;
      const h = glyph.height * scale;
      letters.push({
        x: box.left - origin.left + glyph.left * scale + w / 2,
        y: box.top - origin.top + ascent - glyph.top * scale + h / 2,
        w,
        h,
        turn: 0,
        scale: RADIUS * scale,
        cut: glyph.cut,
        // Deep enough to hold water, never deeper than half a stroke.
        depth: Math.min(17, size * 0.105),
      });
    }
    return { text: node.data, letters };
  });
}

const pen = () => (measure ??= document.createElement("canvas").getContext("2d")!);
let measure: CanvasRenderingContext2D | undefined;
/** From the top of a line's box, as Range reports it, to the baseline. */
function ascentOf(style: CSSStyleDeclaration, size: number) {
  const ctx = pen();
  ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  return ctx.measureText("H").fontBoundingBoxAscent;
}

/** The small text of one section, white on black, word by word where the browser put it. */
export function inkSheet(section: Element, width: number, height: number, ratio: number) {
  const scale = Math.min(ratio, 4096 / Math.max(width, height));
  const sheet = document.createElement("canvas");
  sheet.width = Math.round(width * scale);
  sheet.height = Math.round(height * scale);
  const ctx = sheet.getContext("2d", { alpha: false })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.scale(sheet.width / width, sheet.height / height);
  ctx.fillStyle = "#fff";
  const origin = section.getBoundingClientRect();
  const at = range();
  for (const block of section.querySelectorAll("[data-ink]")) {
    const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      const style = getComputedStyle(node.parentElement!);
      const size = parseFloat(style.fontSize);
      const ascent = ascentOf(style, size);
      ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      for (const word of node.data.matchAll(/\S+/g)) {
        at.setStart(node, word.index);
        at.setEnd(node, word.index + word[0].length);
        const box = at.getClientRects()[0];
        if (!box) continue;
        ctx.fillText(word[0], box.left - origin.left, box.top - origin.top + ascent);
        if (style.textDecorationLine.includes("underline"))
          ctx.fillRect(box.left - origin.left, box.top - origin.top + ascent + size * 0.12, box.width, 1.5);
      }
    }
  }
  return sheet;
}

export function boxOf(element: Element, ground: Element, grow = 0): Box {
  const a = element.getBoundingClientRect();
  const b = ground.getBoundingClientRect();
  return {
    x: a.left - b.left + a.width / 2,
    y: a.top - b.top + a.height / 2,
    w: a.width + grow * 2,
    h: a.height + grow * 2,
  };
}

/** The year at a height of the beach, in stretches. */
export const yearAt = (line: number) => YEARS.top - (Math.max(0, line) / LOW) * (YEARS.top - YEARS.low);

/** The staff: a painted board as long as the beach, one block to a year, marked like a tide gauge. */
export function staffSheet(width: number, beach: number, colours: { board: string; ink: string }) {
  const total = STRETCHES.length + 1;
  const h = 4096;
  const k = h / beach;
  const w = Math.max(48, Math.round(width * 2));
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const ctx = sheet.getContext("2d", { alpha: false })!;
  ctx.fillStyle = colours.board;
  ctx.fillRect(0, 0, w, h);
  const year = ((beach / total) * LOW * k) / (YEARS.top - YEARS.low);
  ctx.textBaseline = "middle";
  for (let n = 0; n * year < h; n++) {
    const y = n * year;
    const label = YEARS.top - n;
    // The E of a tide board: a spine and three arms, on the left and on the right by turns.
    ctx.fillStyle = colours.ink;
    const side = n % 2;
    const arm = year / 5;
    const x = side ? w * 0.54 : 0;
    for (const a of [0, 2, 4]) ctx.fillRect(x, y + a * arm, w * 0.46, arm);
    ctx.fillRect(side ? w * 0.87 : 0, y, w * 0.13, arm * 5);
    // Numbers are squeezed the way the board is: the sheet has fewer rows to a pixel than columns.
    ctx.save();
    ctx.translate(side ? w * 0.27 : w * 0.73, y + year / 2);
    ctx.scale(1, k / (w / width));
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.font = `700 ${w * 0.38}px "Atkinson Hyperlegible Next Variable"`;
    ctx.fillText(String(label), 0, 0);
    ctx.restore();
  }
  return sheet;
}
