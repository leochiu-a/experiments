// The small pictures: trail elevation profiles and the three condition loops. Each paints a pose
// (profile: `open` 0–1; loops: `phase` 0–1) in CSS pixels; the still frame is a fixed pose.
import { buildMap, drawMap, type MapModel, type Palette } from "./map-draw";
import { contour, fitView, metres, noise, PEAKS, pointAlong, RIDGE_ROUTE, type Trail } from "./terrain";

// ---------------------------------------------------------------------------------------------
// Elevation profile. One vertical scale for every trail, so the cards compare honestly.

const FLOOR = 1000;
const CEILING = 2600;

export function paintProfile(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  trail: Trail,
  open: number,
  palette: Palette,
  highlight: boolean,
) {
  const left = 40;
  const right = 8;
  const top = 10;
  const bottom = 24;
  const x = (distance: number) => left + (distance / trail.length) * (w - left - right);
  const y = (height: number) => top + (1 - (height - FLOOR) / (CEILING - FLOOR)) * (h - top - bottom);

  ctx.clearRect(0, 0, w, h);
  ctx.font = `400 10px ${palette.mono}`;
  ctx.textBaseline = "middle";
  ctx.lineWidth = 1;
  for (let level = FLOOR; level <= CEILING; level += 500) {
    ctx.strokeStyle = palette.inkSoft;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(left, Math.round(y(level)) + 0.5);
    ctx.lineTo(w - right, Math.round(y(level)) + 0.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`${level}`, 0, y(level));
  }

  const shown = Math.max(1, Math.round(open * (trail.points.length - 1)));
  const end = trail.distance[shown];
  // Fill under the drawn part.
  ctx.beginPath();
  ctx.moveTo(x(0), y(FLOOR));
  for (let i = 0; i <= shown; i += 1) ctx.lineTo(x(trail.distance[i]), y(trail.heights[i]));
  ctx.lineTo(x(end), y(FLOOR));
  ctx.closePath();
  ctx.fillStyle = palette.sepia;
  ctx.globalAlpha = 0.2;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  for (let i = 0; i <= shown; i += 1) ctx[i ? "lineTo" : "moveTo"](x(trail.distance[i]), y(trail.heights[i]));
  ctx.strokeStyle = highlight ? palette.trail : palette.ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Kilometre ticks every 2 km, shown once the line has passed them.
  ctx.fillStyle = palette.inkSoft;
  ctx.textAlign = "center";
  for (let mark = 0; mark <= trail.length; mark += 2) {
    if (mark > end + 0.01) break;
    ctx.fillRect(Math.round(x(mark)), h - bottom + 2, 1, 4);
    ctx.fillText(
      mark === 0 ? "0 km" : `${mark}`,
      Math.min(w - 14, Math.max(left + 10, x(mark))),
      h - bottom + 14,
    );
  }
  ctx.textAlign = "start";

  if (open < 1) {
    ctx.fillStyle = highlight ? palette.trail : palette.ink;
    ctx.beginPath();
    ctx.arc(x(end), y(trail.heights[shown]), 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------------------------
// Condition loops. Each tile shows a 4 km square of the range under one kind of weather.

export type LoopKind = "wind" | "snowline" | "cloud";

/** Pose shown with motion off (spec: wind phase 0, snowline 1 950 m, cloud centred). */
export const STILL_PHASE: Record<LoopKind, number> = { wind: 0, snowline: 0, cloud: 0.5 };
/** Seconds per cycle. */
export const PERIOD: Record<LoopKind, number> = { wind: 6, snowline: 8, cloud: 10 };

// Snowline sits on the upper Ridge Route, where the slope spans the snowline's whole range.
const AREA: Record<LoopKind, { x: number; y: number; size: number }> = {
  wind: { ...PEAKS[2].at, size: 4 },
  snowline: { ...pointAlong(RIDGE_ROUTE, 0.78), size: 5 },
  cloud: { ...PEAKS[1].at, size: 4 },
};

export type LoopBase = { model: MapModel; base: HTMLCanvasElement };

/** The map under the weather: drawn once per size into an offscreen canvas. */
export function loopBase(kind: LoopKind, w: number, h: number, palette: Palette): LoopBase {
  const { x, y, size } = AREA[kind];
  const view = fitView(w, h, { x: x - size / 2, y: y - size / 2, width: size, height: size }, 0, true);
  const model = buildMap(w, h, view, 2);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const base = document.createElement("canvas");
  base.width = Math.round(w * ratio);
  base.height = Math.round(h * ratio);
  const ctx = base.getContext("2d")!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawMap(ctx, model, palette, { labels: false });
  return { model, base };
}

export function paintLoop(
  kind: LoopKind,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  { model, base }: LoopBase,
  palette: Palette,
) {
  ctx.drawImage(base, 0, 0, w, h);
  if (kind === "wind") paintWind(ctx, w, h, phase, palette);
  else if (kind === "snowline") paintSnow(ctx, w, h, phase, model, palette);
  else paintCloud(ctx, w, h, phase, palette);
}

const TAU = Math.PI * 2;

function paintWind(ctx: CanvasRenderingContext2D, w: number, h: number, phase: number, palette: Palette) {
  const lanes = 34;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  for (let i = 0; i < lanes; i += 1) {
    const lane = (i + 0.5) / lanes;
    const start = (i * 0.618) % 1;
    const path = (t: number) => {
      const across = ((start + t) % 1) * (w + 80) - 40;
      return [across, lane * h + 9 * Math.sin(TAU * (across / w) * 1.3 + i * 0.9)] as const;
    };
    const head = phase;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    for (let k = 0; k <= 6; k += 1) {
      const [px, py] = path(head - k * 0.012);
      if (k && Math.abs(px - path(head - (k - 1) * 0.012)[0]) > w / 2) break; // wrapped: stop the tail
      ctx[k ? "lineTo" : "moveTo"](px, py);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function paintSnow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  model: MapModel,
  palette: Palette,
) {
  const level = 1950 + 350 * Math.sin(TAU * phase);
  const { cols, rows, cell, values } = model.grid;
  const mask = document.createElement("canvas");
  mask.width = cols + 1;
  mask.height = rows + 1;
  const mctx = mask.getContext("2d")!;
  const image = mctx.createImageData(cols + 1, rows + 1);
  const snow = [251, 250, 246];
  for (let i = 0; i < values.length; i += 1) {
    const cover = Math.min(1, Math.max(0, (values[i] - level) / 60));
    image.data[i * 4] = snow[0];
    image.data[i * 4 + 1] = snow[1];
    image.data[i * 4 + 2] = snow[2];
    image.data[i * 4 + 3] = Math.round(cover * 0.72 * 255);
  }
  mctx.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(mask, 0, 0, cols * cell, rows * cell);

  const line = contour(model.grid, level);
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  for (let s = 0; s < line.length; s += 4) {
    ctx.moveTo(line[s], line[s + 1]);
    ctx.lineTo(line[s + 2], line[s + 3]);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, `SNOWLINE ${metres(level)}`, w, h, palette);
}

function paintCloud(ctx: CanvasRenderingContext2D, w: number, h: number, phase: number, palette: Palette) {
  const cx = (-0.3 + 1.6 * phase) * w;
  const cy = 0.5 * h;
  const pitch = 7;
  const angle = Math.PI / 4;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const reach = Math.hypot(w, h);
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  // A screen rotated 45°: walk a rotated lattice that covers the tile.
  for (let u = -reach; u < reach; u += pitch) {
    for (let v = -reach; v < reach; v += pitch) {
      const x = w / 2 + u * cos - v * sin;
      const y = h / 2 + u * sin + v * cos;
      if (x < -pitch || y < -pitch || x > w + pitch || y > h + pitch) continue;
      const dx = (x - cx) / (0.42 * w);
      const dy = (y - cy) / (0.3 * h);
      // The cloud's shape travels with it: noise in cloud-relative coordinates.
      const lumpy = 0.55 + 0.45 * noise((x - cx) / 38 + 11, y / 38);
      const density = Math.exp(-(dx * dx + dy * dy) * 1.6) * lumpy;
      if (density < 0.04) continue;
      const radius = (pitch / 2) * Math.sqrt(Math.min(1, density));
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, TAU);
    }
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}

function label(ctx: CanvasRenderingContext2D, text: string, w: number, h: number, palette: Palette) {
  ctx.font = `500 10.5px ${palette.mono}`;
  ctx.textBaseline = "middle";
  const width = ctx.measureText(text).width;
  ctx.fillStyle = palette.paper;
  ctx.fillRect(10, h - 30, width + 12, 20);
  ctx.fillStyle = palette.ink;
  ctx.fillText(text, 16, h - 20);
}
