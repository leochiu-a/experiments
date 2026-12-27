// One sheet of the comic on a canvas: paper, panels, and room round it for whatever leaves the paper.
import { drawCover } from "@/art/covers";
import { box, dice, PAPER, Pen, type Pt } from "@/art/pen";
import { drawPage, type Zoom } from "@/art/pages";
import { PAGES } from "@/lib/story";

/** Room on each side, as a part of the sheet's side. */
export const BLEED = 0.16;

/** Draws sheet `index` on the whole canvas. After the last page comes the next box. */
export function paintSheet(p: Pen, index: number, zoom?: Zoom) {
  const { ctx } = p;
  const { width } = ctx.canvas;
  const unit = width / (1000 * (1 + BLEED * 2));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, ctx.canvas.height);
  ctx.setTransform(unit, 0, 0, unit, 1000 * BLEED * unit, 1000 * BLEED * unit);
  if (index >= PAGES.length) {
    p.wash = (color) => color;
    drawCover(p, 1);
    return;
  }
  p.lw = 5;
  const roll = dice(index + 70);
  p.trace(box(0, 0, 1000, 1000).map(([x, y]): Pt => [x + (roll() - 0.5) * 7, y + (roll() - 0.5) * 7]));
  ctx.fillStyle = PAPER;
  ctx.fill();
  drawPage(p, index, zoom);
}
