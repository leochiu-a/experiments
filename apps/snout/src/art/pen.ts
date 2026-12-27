// An ink pen for a 2D canvas. Every shape is a list of points; the outline is a second, slightly larger shape in
// ink lying under the colour, so its weight swells and thins like a brush. `beat` is the drawing the pen is on:
// change it about eight times a second and the lines breathe as in a hand-drawn film.

export type Pt = readonly [number, number];

export const INK = "#1b1130";
export const PAPER = "#fff3dc";

type ShapeOptions = {
  /** Outline weight; 0 for none. */
  lw?: number;
  ink?: string;
  /** A darker (or lighter) tone over the part of the shape that lies outside itself moved by (dx, dy). */
  shade?: { color: string; dx: number; dy: number };
  /** Drawn on the colour, cut to the shape. */
  inside?: () => void;
};

export class Pen {
  /** Seconds. */
  t = 0;
  /** Which drawing of the boil this is. */
  beat = 0;
  /** Weight of an ordinary outline. */
  lw = 5;
  /** Changes every colour on its way to the page (a picture in fewer inks). */
  wash: (color: string) => string = (color) => color;

  constructor(readonly ctx: CanvasRenderingContext2D) {}

  /** Moves the origin for `draw`. */
  at(x: number, y: number, scale: number | Pt, turn: number, draw: () => void) {
    const { ctx } = this;
    const [sx, sy] = typeof scale === "number" ? [scale, scale] : scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(sx, sy);
    draw();
    ctx.restore();
  }

  trace(points: readonly Pt[]) {
    const { ctx } = this;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
  }

  shape(points: readonly Pt[], fill: string | CanvasGradient | null, options: ShapeOptions = {}) {
    const { ctx } = this;
    const { lw = this.lw, ink = INK, shade, inside } = options;
    if (lw) {
      this.trace(swell(points, lw, this.beat));
      ctx.fillStyle = this.wash(ink);
      ctx.fill();
    }
    if (!fill) return;
    this.trace(points);
    ctx.fillStyle = typeof fill === "string" ? this.wash(fill) : fill;
    ctx.fill();
    if (!shade && !inside) return;
    ctx.save();
    ctx.clip();
    if (shade) {
      this.trace(points.map(([x, y]) => [x + shade.dx, y + shade.dy]));
      ctx.rect(-4000, -4000, 8000, 8000);
      ctx.fillStyle = this.wash(shade.color);
      ctx.fill("evenodd");
    }
    inside?.();
    ctx.restore();
  }

  /** A stroke that starts and ends thin. */
  line(points: readonly Pt[], lw = this.lw, color = INK, taper = 0.75) {
    const path = curve(points);
    const last = path.length - 1;
    const outline = tube(
      path,
      (k) => (lw / 2) * (1 - taper + taper * Math.sin(Math.PI * Math.min(1, k + 0.12)) ** 0.6),
    );
    if (last < 1) return;
    this.trace(outline);
    this.ctx.fillStyle = this.wash(color);
    this.ctx.fill();
  }

  dot(x: number, y: number, r: number, color = INK) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    ctx.fillStyle = this.wash(color);
    ctx.fill();
  }

  /** Light that thins out to nothing at `r`. */
  glow(x: number, y: number, r: number, color: string, strength = 0.75) {
    const { ctx } = this;
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    const alpha = Math.round(strength * 255)
      .toString(16)
      .padStart(2, "0");
    light.addColorStop(0, `${color}${alpha}`);
    light.addColorStop(1, `${color}00`);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = light;
    ctx.fill();
  }
}

/** A smooth curve through the points (Catmull-Rom), as many short pieces. */
export function curve(points: readonly Pt[], closed = false, steps = 9): Pt[] {
  const n = points.length;
  if (n < 3 && !closed) return points.slice();
  const pick = (i: number) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const out: Pt[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const [a, b, c, d] = [pick(i - 1), pick(i), pick(i + 1), pick(i + 2)];
    for (let s = 0; s < steps; s += 1) {
      const u = s / steps;
      const on = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
      out.push([on(0), on(1)]);
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

export const blob = (points: readonly Pt[]) => curve(points, true);

export function oval(x: number, y: number, rx: number, ry = rx, turn = 0): Pt[] {
  const out: Pt[] = [];
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const pieces = Math.max(24, Math.min(120, Math.round((rx + ry) / 5) * 4));
  for (let i = 0; i < pieces; i += 1) {
    const a = (i / pieces) * Math.PI * 2;
    const [px, py] = [Math.cos(a) * rx, Math.sin(a) * ry];
    out.push([x + px * c - py * s, y + px * s + py * c]);
  }
  return out;
}

/** The upper half of an oval, as an open line: a handle. */
export const arch = (x: number, y: number, rx: number, ry: number): Pt[] =>
  Array.from({ length: 21 }, (_, i): Pt => {
    const a = Math.PI + (i / 20) * Math.PI;
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });

/** Corners joined by straight sides, cut into pieces so that the outline can swell along them. */
export function poly(corners: readonly Pt[]): Pt[] {
  return corners.flatMap(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % corners.length];
    const pieces = Math.max(1, Math.min(24, Math.round(Math.hypot(nx - x, ny - y) / 22)));
    return Array.from({ length: pieces }, (_, k): Pt => [
      x + ((nx - x) * k) / pieces,
      y + ((ny - y) * k) / pieces,
    ]);
  });
}

export const box = (x: number, y: number, w: number, h: number) =>
  poly([
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ]);

/** The outline of something thick along a path, with round ends. `half` gives half its width at 0..1. */
export function tube(path: readonly Pt[], half: (k: number) => number): Pt[] {
  const last = path.length - 1;
  const left: Pt[] = [];
  const right: Pt[] = [];
  let ends: [Pt[], Pt[]] = [[], []];
  for (let i = 0; i <= last; i += 1) {
    const [ax, ay] = path[Math.max(0, i - 1)];
    const [bx, by] = path[Math.min(last, i + 1)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const [dx, dy] = [(bx - ax) / long, (by - ay) / long];
    const w = half(i / last);
    const [x, y] = path[i];
    left.push([x + dy * w, y - dx * w]);
    right.push([x - dy * w, y + dx * w]);
    if (i === 0 || i === last) {
      const from = Math.atan2(dy, dx) + (i === 0 ? Math.PI / 2 : -Math.PI / 2);
      const cap = [1, 2, 3, 4, 5].map((k): Pt => [
        x + Math.cos(from + (k / 6) * Math.PI) * w,
        y + Math.sin(from + (k / 6) * Math.PI) * w,
      ]);
      ends[i === 0 ? 0 : 1] = cap;
    }
  }
  return [...left, ...ends[1], ...right.reverse(), ...ends[0]];
}

/** The points pushed outwards by about `by`, more here and less there. */
function swell(points: readonly Pt[], by: number, beat: number): Pt[] {
  const n = points.length;
  let area = 0;
  for (let i = 0; i < n; i += 1) {
    const [ax, ay] = points[i];
    const [bx, by_] = points[(i + 1) % n];
    area += ax * by_ - bx * ay;
  }
  const side = area > 0 ? 1 : -1;
  let along = 0;
  return points.map(([x, y], i) => {
    const [ax, ay] = points[(i + n - 1) % n];
    const [bx, by_] = points[(i + 1) % n];
    along += Math.hypot(x - ax, y - ay);
    const long = Math.hypot(bx - ax, by_ - ay) || 1;
    const seed = beat * 2.4 + n;
    const w = by * (1 + 0.3 * Math.sin(along * 0.021 + seed) + 0.16 * Math.sin(along * 0.067 + seed * 1.7));
    return [x + (side * (by_ - ay) * w) / long, y - (side * (bx - ax) * w) / long];
  });
}

/** Seeded random numbers, the same on every redraw. */
export function dice(seed: number) {
  let a = seed * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
