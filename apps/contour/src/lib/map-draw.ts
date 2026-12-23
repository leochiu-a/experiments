// Draws Varden Range maps on a 2D canvas: hillshade, contours, trails, peaks, huts. The same
// function paints the DOM maps and the texture of the 3D sheet, so the two are identical.
import {
  contour,
  elevation,
  HUTS,
  INDEX_EVERY,
  levelsIn,
  metres,
  PEAKS,
  RIDGE_ROUTE,
  sampleGrid,
  TRAILHEAD,
  TRAILS,
  type Grid,
  type Point,
  type View,
} from "./terrain";

export type Palette = {
  paper: string;
  ink: string;
  inkSoft: string;
  sepia: string;
  trail: string;
  snow: string;
  display: string;
  mono: string;
};

export function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const value = (name: string) => style.getPropertyValue(name).trim();
  return {
    paper: value("--paper"),
    ink: value("--ink"),
    inkSoft: value("--ink-soft"),
    sepia: value("--sepia"),
    trail: value("--trail"),
    snow: value("--snow"),
    display: value("--font-display"),
    mono: value("--font-mono"),
  };
}

export type MapModel = {
  width: number;
  height: number;
  view: View;
  grid: Grid;
  levels: { level: number; index: boolean; segments: Float32Array }[];
  shade: HTMLCanvasElement;
};

/** Everything about a map that depends only on its size and view: computed once per resize. */
export function buildMap(width: number, height: number, view: View, cell = 3): MapModel {
  const grid = sampleGrid(width, height, view, cell);
  const levels = levelsIn(grid).map((level) => ({
    level,
    index: level % INDEX_EVERY === 0,
    segments: contour(grid, level),
  }));
  return { width, height, view, grid, levels, shade: hillshade(grid, view) };
}

/** Shadow of a sun in the north-west at 45°, relief exaggerated 2×, as ink with alpha. */
function hillshade({ cols, rows, cell, values }: Grid, view: View) {
  const canvas = document.createElement("canvas");
  canvas.width = cols + 1;
  canvas.height = rows + 1;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(cols + 1, rows + 1);
  const step = cell * view.scale * 1000; // metres between samples
  const light = [-0.5, -0.5, Math.SQRT1_2]; // from the north-west (canvas y runs south), 45° up
  const at = (col: number, row: number) =>
    values[Math.min(rows, Math.max(0, row)) * (cols + 1) + Math.min(cols, Math.max(0, col))];
  for (let row = 0; row <= rows; row += 1) {
    for (let col = 0; col <= cols; col += 1) {
      const dx = ((at(col + 1, row) - at(col - 1, row)) / (2 * step)) * 2;
      const dy = ((at(col, row + 1) - at(col, row - 1)) / (2 * step)) * 2;
      const length = Math.hypot(dx, dy, 1);
      const lit = (-dx * light[0] - dy * light[1] + light[2]) / length;
      const alpha = Math.min(1, Math.max(0, (0.78 - lit) * 0.55));
      const i = (row * (cols + 1) + col) * 4;
      image.data[i] = 29;
      image.data[i + 1] = 42;
      image.data[i + 2] = 46;
      image.data[i + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export type MapState = {
  /** Alpha of contour level i (0–1); all 1 when omitted. */
  levelAlpha?: (index: number, count: number) => number;
  /** Share of the Ridge Route drawn (0–1). */
  trail?: number;
  /** Labels and map furniture. */
  labels?: boolean;
  /** Scale bar and north arrow (the ridge sheet). */
  furniture?: boolean;
};

export function drawMap(
  ctx: CanvasRenderingContext2D,
  model: MapModel,
  palette: Palette,
  state: MapState = {},
) {
  const { width, height, view, grid, levels, shade } = model;
  const { levelAlpha, trail = 1, labels = true, furniture = false } = state;
  const toPx = (point: Point) =>
    [(point.x - view.x0) / view.scale, (point.y - view.y0) / view.scale] as const;

  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(shade, 0, 0, grid.cols * grid.cell, grid.rows * grid.cell);

  ctx.lineCap = "round";
  ctx.strokeStyle = palette.sepia;
  levels.forEach(({ index, segments }, i) => {
    const alpha = levelAlpha ? levelAlpha(i, levels.length) : 1;
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha * (index ? 0.95 : 0.6);
    ctx.lineWidth = index ? 1.25 : 0.6;
    ctx.beginPath();
    for (let s = 0; s < segments.length; s += 4) {
      ctx.moveTo(segments[s], segments[s + 1]);
      ctx.lineTo(segments[s + 2], segments[s + 3]);
    }
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  const path = (points: Point[]) => {
    ctx.beginPath();
    points.forEach((point, i) => (i ? ctx.lineTo(...toPx(point)) : ctx.moveTo(...toPx(point))));
  };

  // Other trails: dashed ink.
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = palette.inkSoft;
  ctx.lineWidth = 1.3;
  for (const other of TRAILS.slice(1)) {
    path(other.points);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // The Ridge Route: paper casing, then red.
  if (trail > 0) {
    const count = Math.max(2, Math.round(trail * (RIDGE_ROUTE.points.length - 1)) + 1);
    const drawn = RIDGE_ROUTE.points.slice(0, count);
    ctx.lineJoin = "round";
    ctx.strokeStyle = palette.paper;
    ctx.lineWidth = 5;
    path(drawn);
    ctx.stroke();
    ctx.strokeStyle = palette.trail;
    ctx.lineWidth = 2.4;
    path(drawn);
    ctx.stroke();
  }

  if (!labels) return;
  ctx.textBaseline = "middle";

  for (const peak of PEAKS) {
    const [x, y] = toPx(peak.at);
    if (x < -40 || y < -40 || x > width + 40 || y > height + 40) continue;
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 4.5, y + 3);
    ctx.lineTo(x - 4.5, y + 3);
    ctx.closePath();
    ctx.fill();
    const name = `italic 500 14px ${palette.display}`;
    const figure = `400 10.5px ${palette.mono}`;
    const altitude = metres(elevation(peak.at));
    ctx.font = name;
    const nameWidth = ctx.measureText(peak.name).width;
    ctx.font = figure;
    const labelWidth = Math.max(nameWidth, ctx.measureText(altitude).width);
    // Near the right edge the label goes on the peak's left, so it is never cut off.
    const left = x + 9 + labelWidth > width - 6;
    ctx.textAlign = left ? "right" : "left";
    const labelX = left ? x - 9 : x + 9;
    ctx.font = name;
    ctx.fillText(peak.name, labelX, y - 6);
    ctx.font = figure;
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(altitude, labelX, y + 9);
    ctx.textAlign = "left";
  }

  for (const hut of HUTS) {
    const [x, y] = toPx(hut.point);
    ctx.fillStyle = palette.paper;
    ctx.fillRect(x - 4.5, y - 4.5, 9, 9);
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x - 4.5, y - 4.5, 9, 9);
    ctx.fillStyle = palette.ink;
    ctx.font = `500 10.5px ${palette.mono}`;
    ctx.fillText(hut.name.toUpperCase(), x + 9, y);
  }

  const [hx, hy] = toPx(TRAILHEAD);
  ctx.fillStyle = palette.trail;
  ctx.beginPath();
  ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.ink;
  ctx.font = `500 10.5px ${palette.mono}`;
  ctx.fillText("TRAILHEAD", hx + 9, hy);

  if (!furniture) return;
  // Scale bar (2 km) and north arrow, bottom left.
  const bar = 2 / view.scale;
  const left = 28;
  const base = height - 34;
  ctx.fillStyle = palette.ink;
  ctx.fillRect(left, base, bar / 2, 3);
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(left + bar / 2, base + 0.5, bar / 2, 2);
  ctx.font = `400 10px ${palette.mono}`;
  ctx.fillText("0", left - 3, base - 9);
  ctx.fillText("2 km", left + bar - 12, base - 9);
  ctx.beginPath();
  ctx.moveTo(left + bar + 28, base - 18);
  ctx.lineTo(left + bar + 33, base + 3);
  ctx.lineTo(left + bar + 28, base - 2);
  ctx.lineTo(left + bar + 23, base + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillText("N", left + bar + 24.5, base - 27);
}
