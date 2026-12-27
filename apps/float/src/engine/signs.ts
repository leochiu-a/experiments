// Words that stand in the world, drawn once each on a canvas.
import { CanvasTexture, SRGBColorSpace } from "three";

const DISPLAY = '"Bagel Fat One"';
export const signFonts = () => document.fonts.load(`40px ${DISPLAY}`);

type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export function picture(width: number, height: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const redraw = (next: Draw) => {
    ctx.clearRect(0, 0, width, height);
    next(ctx, width, height);
    texture.needsUpdate = true;
  };
  redraw(draw);
  return { texture, redraw };
}

export const plate =
  (text: string, ground: string, ink: string): Draw =>
  (ctx, width, height) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${height * 0.66}px ${DISPLAY}`;
    ctx.fillText(text, width / 2, height * 0.53, width * 0.92);
  };

/** A note, set as large as it will go in three lines. */
export const note =
  (text: string): Draw =>
  (ctx, width, height) => {
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#cfe0ff";
    for (let y = height * 0.2; y < height; y += height * 0.2) ctx.fillRect(0, y, width, 3);
    ctx.fillStyle = "#ff8f9e";
    ctx.fillRect(width * 0.055, 0, 4, height);
    ctx.fillStyle = "#1d2250";
    ctx.textBaseline = "middle";
    const words = text.split(" ");
    for (let size = height * 0.27; size > 20; size -= 4) {
      ctx.font = `${size}px ${DISPLAY}`;
      const lines = [""];
      for (const word of words) {
        const longer = `${lines.at(-1)} ${word}`.trim();
        if (ctx.measureText(longer).width > width * 0.84) lines.push(word);
        else lines[lines.length - 1] = longer;
      }
      if (
        lines.length * size * 1.12 > height * 0.86 ||
        lines.some((l) => ctx.measureText(l).width > width * 0.84)
      )
        continue;
      const top = height / 2 - ((lines.length - 1) * size * 1.12) / 2;
      for (const [i, line] of lines.entries()) ctx.fillText(line, width * 0.095, top + i * size * 1.12);
      return;
    }
  };
