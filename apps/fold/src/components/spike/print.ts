// What is printed on a ball of paper, so it can be read when smoothed out (bundle `kr`, 9197–9253):
// the folio, the page's headline (or 404 for the way back), a halftone picture and columns of type.

import { INK, PAPER } from "./sizes";

export type PrintedPage = { hed: string; page: string; lost?: boolean };

export function printPage(page: PrintedPage, face: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 896;
  const ctx = canvas.getContext("2d")!;
  const { width, height } = canvas;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.textBaseline = "alphabetic";

  ctx.font = `500 30px ${face}`;
  ctx.fillText("The Fold", 44, 70);
  ctx.font = "500 17px Helvetica, Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(page.lost ? "No such page" : `Page ${page.page}`, width - 44, 68);
  ctx.textAlign = "left";
  ctx.fillRect(44, 86, width - 88, 2);

  let y = 104;
  if (page.lost) {
    ctx.font = `500 250px ${face}`;
    ctx.textAlign = "center";
    ctx.fillText("404", width / 2, 330);
    ctx.font = `500 44px ${face}`;
    ctx.fillText("Spiked", width / 2, 400);
    ctx.textAlign = "left";
    y = 440;
  } else {
    ctx.font = `500 66px ${face}`;
    const lines: string[] = [];
    let line = "";
    for (const word of page.hed.split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > width - 88) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    if (line) lines.push(line);
    for (const set of lines.slice(0, 4)) {
      y += 68.64;
      ctx.fillText(set, 44, y);
    }
    y += 34;
  }
  ctx.fillRect(44, y, width - 88, 1);
  y += 26;

  // A halftone picture in the first column.
  const column = (width - 88 - 24) / 2;
  const picture = Math.min(210, height - y - 150);
  if (picture > 80)
    for (let row = 0; row < picture / 7; row += 1)
      for (let dot = 0; dot < column / 7; dot += 1) {
        const tone =
          0.5 + 0.5 * Math.sin(dot * 0.31 + row * 0.17 + page.hed.length) * Math.cos(row * 0.23 - dot * 0.08);
        ctx.beginPath();
        ctx.arc(44 + dot * 7 + (row % 2 ? 3.5 : 0) + 3, y + row * 7 + 3, 0.6 + 2.5 * tone, 0, Math.PI * 2);
        ctx.fill();
      }

  // Two columns of type, with a short line now and then where a paragraph ends.
  let state = page.hed.length * 97 + 13;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  ctx.globalAlpha = 0.78;
  for (const [left, top] of [
    [44, y + Math.max(0, picture) + 22],
    [44 + column + 24, y],
  ])
    for (let line = top; line < height - 44; line += 15) {
      const short = random() < 0.12;
      ctx.fillRect(
        left + (short && random() < 0.5 ? 18 : 0),
        line,
        column * (short ? 0.4 + random() * 0.4 : 1),
        5,
      );
    }
  ctx.globalAlpha = 1;
  return canvas;
}
