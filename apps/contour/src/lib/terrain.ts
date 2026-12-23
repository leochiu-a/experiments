// The Varden Range: one seeded height field that every map, profile, loop and the 3D relief read,
// so the flat canvases and the terrain always agree. Coordinates are kilometres, x east, y south
// (canvas order), on a 24 × 15 km sheet. Pure functions: no DOM, safe on server and client.

import { createNoise2D } from "simplex-noise";

export type Point = { x: number; y: number };

export const RANGE = { width: 24, height: 15 };

// Simplex (gradient) noise, seeded: value noise, even with a quintic fade, has zero slope along
// every lattice line, which hillshading turns into straight seams at close zoom.
const simplex = createNoise2D(seeded(0x5eed));

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise in 0..1. */
export function noise(x: number, y: number) {
  return simplex(x, y) * 0.5 + 0.5;
}

/** Ridged fractal noise in 0..1: sharp crests, the look of eroded mountains. */
function ridged(x: number, y: number) {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let octave = 0; octave < 5; octave += 1) {
    const n = 1 - Math.abs(simplex(x * frequency + octave * 17.3, y * frequency - octave * 9.1));
    sum += n * n * amplitude;
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return sum / 0.97;
}

// Massifs: a broad gaussian each; the named summit is the real high point found near its centre.
const MASSIFS = [
  { name: "Mt. Varden", centre: { x: 15.6, y: 5.0 }, lift: 1, spread: 3.0 },
  { name: "Kessel Horn", centre: { x: 8.2, y: 4.2 }, lift: 0.74, spread: 2.3 },
  { name: "Ostgrat", centre: { x: 19.8, y: 10.4 }, lift: 0.6, spread: 2.5 },
  { name: "Tarnkopf", centre: { x: 4.4, y: 7.6 }, lift: 0.46, spread: 1.9 },
];

function raw({ x, y }: Point) {
  let height = 0;
  for (const peak of MASSIFS) {
    const dx = x - peak.centre.x;
    const dy = y - peak.centre.y;
    height += peak.lift * Math.exp(-(dx * dx + dy * dy) / (2 * peak.spread * peak.spread));
  }
  // The main ridge runs from Kessel Horn to Ostgrat through the summit.
  const ridgeline = Math.abs(y - 4.0 - (x - 8.2) * 0.42);
  height += 0.22 * Math.exp(-(ridgeline * ridgeline) / 3.2);
  // The Lowe valley opens to the south-west.
  const vx = x - 3.5;
  const vy = y - 13.5;
  height -= 0.25 * Math.exp(-(vx * vx + vy * vy) / 14);
  return height + 0.3 * ridged(x / 3.4, y / 3.4) * (0.35 + height);
}

/** The highest point within `radius` km of `centre` (grid search, 50 m steps). */
function summitNear(centre: Point, radius = 1.6): Point {
  let best = centre;
  let height = raw(centre);
  for (let dx = -radius; dx <= radius; dx += 0.05)
    for (let dy = -radius; dy <= radius; dy += 0.05) {
      const point = { x: centre.x + dx, y: centre.y + dy };
      const value = raw(point);
      if (value > height) [best, height] = [point, value];
    }
  return best;
}

export const PEAKS = MASSIFS.map(({ name, centre }) => ({ name, at: summitNear(centre) }));

export const TRAILHEAD: Point = { x: 4.6, y: 12.9 };
const SUMMIT = PEAKS[0].at;

// Two-point calibration: the trailhead sits at 1 120 m and the summit of Mt. Varden at 2 486 m.
const LOW = raw(TRAILHEAD);
const HIGH = raw(SUMMIT);
const SCALE = (2486 - 1120) / (HIGH - LOW);

/** Elevation in metres. */
export const elevation = (point: Point) => 1120 + (raw(point) - LOW) * SCALE;

// ---------------------------------------------------------------------------------------------
// Trails: Catmull-Rom through hand-placed waypoints, resampled evenly by distance.

export type Trail = {
  name: string;
  slug: string;
  points: Point[];
  /** Cumulative distance in km at each point. */
  distance: number[];
  length: number;
  heights: number[];
  ascent: number;
};

function spline(waypoints: Point[], perSegment = 24): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const p0 = waypoints[Math.max(0, i - 1)];
    const p1 = waypoints[i];
    const p2 = waypoints[i + 1];
    const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)];
    for (let step = 0; step < perSegment; step += 1) {
      const t = step / perSegment;
      const along = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push({ x: along(p0.x, p1.x, p2.x, p3.x), y: along(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(waypoints[waypoints.length - 1]);
  return out;
}

function makeTrail(name: string, slug: string, waypoints: Point[], samples = 240): Trail {
  const dense = spline(waypoints);
  const cumulative = [0];
  for (let i = 1; i < dense.length; i += 1)
    cumulative.push(cumulative[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
  const length = cumulative[cumulative.length - 1];
  const points: Point[] = [];
  const distance: number[] = [];
  let j = 1;
  for (let i = 0; i <= samples; i += 1) {
    const want = (length * i) / samples;
    while (j < dense.length - 1 && cumulative[j] < want) j += 1;
    const t = (want - cumulative[j - 1]) / (cumulative[j] - cumulative[j - 1] || 1);
    points.push({
      x: dense[j - 1].x + (dense[j].x - dense[j - 1].x) * t,
      y: dense[j - 1].y + (dense[j].y - dense[j - 1].y) * t,
    });
    distance.push(want);
  }
  const heights = points.map(elevation);
  let ascent = 0;
  for (let i = 1; i < heights.length; i += 1) ascent += Math.max(0, heights[i] - heights[i - 1]);
  return { name, slug, points, distance, length, heights, ascent };
}

export const RIDGE_ROUTE = makeTrail("Ridge Route", "ridge", [
  TRAILHEAD,
  { x: 6.6, y: 12.4 },
  { x: 8.4, y: 11.3 },
  { x: 9.4, y: 9.9 },
  { x: 10.9, y: 9.2 },
  { x: 11.9, y: 8.0 },
  { x: 13.4, y: 7.6 },
  { x: 14.9, y: 7.3 },
  { x: 15.7, y: 6.75 },
  SUMMIT,
]);

export const TRAILS: Trail[] = [
  RIDGE_ROUTE,
  makeTrail("Tarn Loop", "tarn", [
    { x: 3.2, y: 11.6 },
    { x: 2.6, y: 9.6 },
    { x: 3.4, y: 7.9 },
    { x: 5.2, y: 7.2 },
    { x: 6.4, y: 8.6 },
    { x: 5.6, y: 10.4 },
    { x: 3.9, y: 11.2 },
  ]),
  makeTrail("Kessel Traverse", "kessel", [
    { x: 5.0, y: 6.4 },
    { x: 6.6, y: 5.2 },
    { x: 8.2, y: 4.4 },
    { x: 10.0, y: 3.6 },
    { x: 11.6, y: 3.0 },
    { x: 13.6, y: 2.6 },
  ]),
];

export const HUTS = [
  { name: "Lowe Hut", at: 0.36 },
  { name: "Grat Hut", at: 0.74 },
].map((hut) => ({ ...hut, point: pointAlong(RIDGE_ROUTE, hut.at) }));

/** The point and height at `fraction` (0–1) of a trail's length. */
export function pointAlong(trail: Trail, fraction: number) {
  const f = Math.min(1, Math.max(0, fraction)) * (trail.points.length - 1);
  const i = Math.min(trail.points.length - 2, Math.floor(f));
  const t = f - i;
  const a = trail.points[i];
  const b = trail.points[i + 1];
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    height: trail.heights[i] + (trail.heights[i + 1] - trail.heights[i]) * t,
    km: trail.distance[i] + (trail.distance[i + 1] - trail.distance[i]) * t,
  };
}

// ---------------------------------------------------------------------------------------------
// Views and contours.

/** Maps canvas CSS pixels to kilometres: km = origin + px × scale. */
export type View = { x0: number; y0: number; scale: number };

/** A view that shows `box` (km) inside a w × h canvas, centred, with `pad` (share of the canvas) around it. */
export function fitView(
  w: number,
  h: number,
  box: { x: number; y: number; width: number; height: number },
  pad = 0,
  cover = false,
): View {
  const sx = box.width / (w * (1 - pad * 2));
  const sy = box.height / (h * (1 - pad * 2));
  const scale = cover ? Math.min(sx, sy) : Math.max(sx, sy);
  return { x0: box.x + box.width / 2 - (w / 2) * scale, y0: box.y + box.height / 2 - (h / 2) * scale, scale };
}

export function boundsOf(points: Point[]) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** Heights sampled on a grid of `cell` CSS px over a w × h canvas; (cols + 1) × (rows + 1) values. */
export function sampleGrid(w: number, h: number, view: View, cell: number) {
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const values = new Float32Array((cols + 1) * (rows + 1));
  for (let row = 0; row <= rows; row += 1)
    for (let col = 0; col <= cols; col += 1)
      values[row * (cols + 1) + col] = elevation({
        x: view.x0 + col * cell * view.scale,
        y: view.y0 + row * cell * view.scale,
      });
  return { cols, rows, cell, values };
}

export type Grid = ReturnType<typeof sampleGrid>;

/**
 * Marching squares: the iso-line at `level` as line segments [x1, y1, x2, y2, …] in CSS px.
 * Saddle cells are resolved by the cell centre, which keeps lines from crossing.
 */
export function contour({ cols, rows, cell, values }: Grid, level: number): Float32Array {
  const out: number[] = [];
  const at = (col: number, row: number) => values[row * (cols + 1) + col];
  const cross = (a: number, b: number) => (level - a) / (b - a);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const tl = at(col, row);
      const tr = at(col + 1, row);
      const br = at(col + 1, row + 1);
      const bl = at(col, row + 1);
      const code = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const x = col * cell;
      const y = row * cell;
      const top = [x + cross(tl, tr) * cell, y];
      const right = [x + cell, y + cross(tr, br) * cell];
      const bottom = [x + cross(bl, br) * cell, y + cell];
      const left = [x, y + cross(tl, bl) * cell];
      const centreHigh = (tl + tr + br + bl) / 4 > level;
      const pairs: number[][][] = {
        1: [[left, bottom]],
        2: [[bottom, right]],
        3: [[left, right]],
        4: [[top, right]],
        5: centreHigh
          ? [
              [top, left],
              [bottom, right],
            ]
          : [
              [top, right],
              [left, bottom],
            ],
        6: [[top, bottom]],
        7: [[top, left]],
        8: [[top, left]],
        9: [[top, bottom]],
        10: centreHigh
          ? [
              [top, right],
              [left, bottom],
            ]
          : [
              [top, left],
              [bottom, right],
            ],
        11: [[top, right]],
        12: [[left, right]],
        13: [[bottom, right]],
        14: [[left, bottom]],
      }[code as 1]!;
      for (const [a, b] of pairs) out.push(a[0], a[1], b[0], b[1]);
    }
  }
  return new Float32Array(out);
}

/** Contour interval and the levels that fall inside a grid. */
export const INTERVAL = 100;
export const INDEX_EVERY = 500;

export function levelsIn(grid: Grid) {
  let low = Infinity;
  let high = -Infinity;
  for (const value of grid.values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  const levels: number[] = [];
  for (let level = Math.ceil(low / INTERVAL) * INTERVAL; level < high; level += INTERVAL) levels.push(level);
  return levels;
}

// ---------------------------------------------------------------------------------------------

const THIN = " "; // narrow no-break space: "2 486 m"
export const metres = (value: number) =>
  `${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, THIN)}${THIN}m`;
export const km = (value: number) => `${value.toFixed(1)}${THIN}km`;
