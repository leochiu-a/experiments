// A page of this edition, screwed up into a ball and thrown in the basket on the spiked page
// (bundle 5495). `open` smooths it out: 0 is a ball, 1 the page lying flat with its type showing.
// `seed` picks which ball, so each page crumples its own way. Black only.

import { castShadow, clamp01, clearShadow, seeded, tone, toneGradient, type Painter } from "../kit";

const COLUMNS = 6;
const ROWS = 7;

export const spiked: Painter = (ctx, width, height, plate, pose) => {
  if (plate !== "k") return;
  const open = clamp01(pose?.open ?? 1);
  const flat = open * open * (3 - 2 * open);
  const random = seeded((pose?.seed ?? 1) * 7919 + 13);

  // The floor of the basket, darker towards the front.
  ctx.fillStyle = toneGradient(ctx, 0, 0, 0, height, [
    [0, 0.24],
    [1, 0.4],
  ]);
  ctx.fillRect(0, 0, width, height);

  // The sheet as a grid of points: crumpled round the middle, drawn out to a page as it is smoothed.
  const pageHeight = height * 0.86;
  const pageWidth = Math.min(width * 0.82, pageHeight * 0.74);
  const cx = width / 2;
  const cy = height / 2;
  const ballRadius = Math.min(width, height) * 0.3;
  const spin = (random() - 0.5) * 0.5 * (1 - flat);
  const points: [number, number][] = [];
  for (let row = 0; row <= ROWS; row += 1)
    for (let column = 0; column <= COLUMNS; column += 1) {
      const px = (column / COLUMNS - 0.5) * pageWidth;
      const py = (row / ROWS - 0.5) * pageHeight;
      const reach = Math.min(1, Math.hypot(px / (pageWidth / 2), py / (pageHeight / 2)));
      const angle = Math.atan2(py, px) + (random() - 0.5) * 1.1;
      const radius = ballRadius * reach * (0.62 + random() * 0.5);
      const bx = Math.cos(angle) * radius;
      const by = Math.sin(angle) * radius * 0.88 + height * 0.05;
      const x = bx + (px - bx) * flat;
      const y = by + (py - by) * flat;
      points.push([
        cx + x * Math.cos(spin) - y * Math.sin(spin),
        cy + x * Math.sin(spin) + y * Math.cos(spin),
      ]);
    }
  const at = (column: number, row: number) => points[row * (COLUMNS + 1) + column];

  // Its outline, with the shadow it throws on the floor.
  ctx.save();
  castShadow(ctx, 0.62, height * 0.09, height * 0.02, height * (0.05 + 0.03 * (1 - flat)));
  ctx.fillStyle = tone(0.3);
  ctx.beginPath();
  ctx.moveTo(...at(0, 0));
  for (let column = 1; column <= COLUMNS; column += 1) ctx.lineTo(...at(column, 0));
  for (let row = 1; row <= ROWS; row += 1) ctx.lineTo(...at(COLUMNS, row));
  for (let column = COLUMNS - 1; column >= 0; --column) ctx.lineTo(...at(column, ROWS));
  for (let row = ROWS - 1; row >= 1; --row) ctx.lineTo(...at(0, row));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  clearShadow(ctx);

  // The creases: every facet shaded on its own, deeper the more it is crumpled.
  const depth = 0.62 * (1 - flat) + 0.06;
  for (let row = 0; row < ROWS; row += 1)
    for (let column = 0; column < COLUMNS; column += 1) {
      const quad = [at(column, row), at(column + 1, row), at(column + 1, row + 1), at(column, row + 1)];
      for (const [a, b, c] of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const shade = random();
        ctx.fillStyle = tone(0.012 + shade * shade * depth);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(...quad[a]);
        ctx.lineTo(...quad[b]);
        ctx.lineTo(...quad[c]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

  // Smoothed out, the page shows what it was: a head, a rule, a headline, a picture and columns.
  const legible = Math.max(0, (flat - 0.72) / 0.28);
  if (legible <= 0) return;
  const left = cx - pageWidth / 2 + pageWidth * 0.08;
  const measure = pageWidth * 0.84;
  const top = cy - pageHeight / 2;
  const ink = (coverage: number) => tone(coverage * legible);
  ctx.fillStyle = ink(0.9);
  ctx.fillRect(cx - measure * 0.22, top + pageHeight * 0.06, measure * 0.44, pageHeight * 0.05);
  ctx.fillRect(left, top + pageHeight * 0.14, measure, pageHeight * 0.008);
  ctx.fillRect(left, top + pageHeight * 0.19, measure * (0.7 + random() * 0.3), pageHeight * 0.06);
  ctx.fillRect(left, top + pageHeight * 0.27, measure * (0.4 + random() * 0.4), pageHeight * 0.06);
  ctx.fillStyle = ink(0.5);
  ctx.fillRect(left, top + pageHeight * 0.37, measure * 0.56, pageHeight * 0.26);
  ctx.fillStyle = ink(0.42);
  for (let line = 0; line < 9; line += 1)
    ctx.fillRect(
      left + measure * 0.62,
      top + pageHeight * (0.375 + line * 0.03),
      measure * (line % 4 === 3 ? 0.24 : 0.38),
      pageHeight * 0.012,
    );
  for (let column = 0; column < 3; column += 1)
    for (let line = 0; line < 8; line += 1)
      ctx.fillRect(
        left + column * measure * 0.345,
        top + pageHeight * (0.67 + line * 0.03),
        measure * (line === 7 ? 0.2 : 0.31),
        pageHeight * 0.012,
      );
};
