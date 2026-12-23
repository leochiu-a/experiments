// Plating a halftone (bundle 6201–6349): the scene is drawn per plate onto small sample canvases,
// screened into dots onto an offscreen "rest" canvas, and the rest is copied to the page's canvas.
// A posed scene (a loop, the front page, a desk figure) is re-screened from cheaper "coarse"
// samples; the loupe screens a finer, half-pitch picture inside a circle under the pointer.
//
// Everything is keyed by the <canvas data-halftone> element, so any such canvas can be plated,
// including ones outside React (e.g. a cloned page in the press view).

import type { Faces, Painter, Plate, Pose } from "./kit";
import { isScene, scenes } from "./scenes";
import { screenPlate, type Circle } from "./screen";

type Ink = { plate: Plate; degrees: number; ink: string };
type Samples = { scale: number; sources: ImageData[] };
export type Point = { x: number; y: number };

type Plating = {
  w: number;
  h: number;
  pitch: number;
  ratio: number;
  gain: boolean;
  painter: Painter;
  faces: Faces;
  inks: Ink[];
  overprint: GlobalCompositeOperation;
  /** The ring round the loupe. */
  rim: string;
  /** The screened picture at rest, at device resolution. */
  rest: HTMLCanvasElement;
  pose?: Pose;
  /** Sample canvases kept while the scene is being posed, so each pose doesn't allocate. */
  scratch?: HTMLCanvasElement[];
  coarse?: Samples;
  fine?: Samples;
  posedAt?: number;
  sharpen?: number;
};

const platings = new WeakMap<HTMLCanvasElement, Plating>();
const poses = new WeakMap<HTMLCanvasElement, Pose>();
const loupes = new WeakMap<HTMLCanvasElement, Point>();

/** After a pose, the loupe waits this long (ms) before drawing its fine screen. */
const SETTLE = 160;

const release = (canvas: HTMLCanvasElement) => {
  canvas.width = 0;
  canvas.height = 0;
};

function retire(plating: Plating | undefined) {
  if (!plating) return;
  release(plating.rest);
  plating.scratch?.forEach(release);
  plating.fine = undefined;
  plating.coarse = undefined;
  clearTimeout(plating.sharpen);
}

/** Draws every plate's grey scene at a resolution that is enough for screening at `pitch`. */
function sample(plating: Plating, pitch: number): Samples {
  const scale = Math.min(1, 3 / pitch);
  const w = Math.max(1, Math.round(plating.w * scale));
  const h = Math.max(1, Math.round(plating.h * scale));
  return {
    scale,
    sources: plating.inks.map(({ plate }, index) => {
      const canvas = plating.scratch?.[index] ?? document.createElement("canvas");
      if (plating.scratch) plating.scratch[index] = canvas;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      ctx.scale(scale, scale);
      plating.painter(ctx, plating.w, plating.h, plate, plating.pose, plating.faces);
      const image = ctx.getImageData(0, 0, w, h);
      if (!plating.scratch) release(canvas);
      return image;
    }),
  };
}

/** Screens every plate, the second ink first and black overprinting it. */
function print(
  ctx: CanvasRenderingContext2D,
  plating: Plating,
  samples: Samples,
  pitch: number,
  within?: Circle,
) {
  plating.inks.forEach(({ plate, degrees, ink }, index) => {
    ctx.globalCompositeOperation =
      plate === "k" && plating.inks.length > 1 ? plating.overprint : "source-over";
    screenPlate(
      ctx,
      samples.sources[index],
      samples.scale,
      plating.w,
      plating.h,
      pitch,
      degrees,
      ink,
      plating.gain,
      within,
    );
  });
  ctx.globalCompositeOperation = "source-over";
}

function css(style: CSSStyleDeclaration, name: string) {
  return style.getPropertyValue(name).trim();
}

/** Plates (or re-plates) a canvas at its current size, pitch and inks. */
export function plate(canvas: HTMLCanvasElement) {
  const scene = canvas.dataset.halftone;
  const box = canvas.getBoundingClientRect();
  const w = Math.round(box.width);
  const h = Math.round(box.height);
  if (!isScene(scene) || w === 0 || h === 0) return;

  const style = getComputedStyle(canvas);
  const pitch = Number(canvas.dataset.pitch) || Number(css(style, "--dot-pitch")) || 6;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const inks: Ink[] = [{ plate: "k", degrees: 45, ink: css(style, "--ink-soft") }];
  const duo = canvas.dataset.duo;
  if (duo) inks.unshift({ plate: "second", degrees: 75, ink: css(style, `--${duo}`) });

  const rest = document.createElement("canvas");
  rest.width = w * ratio;
  rest.height = h * ratio;
  const pose = poses.get(canvas);
  const plating: Plating = {
    w,
    h,
    pitch,
    ratio,
    gain: canvas.dataset.gain !== "off",
    painter: scenes[scene],
    faces: {
      mast: css(style, "--font-mast") || "Georgia, serif",
      hed: css(style, "--font-hed") || "Georgia, serif",
    },
    inks,
    overprint: (css(style, "--overprint") || "multiply") as GlobalCompositeOperation,
    rim: css(style, "--ink"),
    rest,
    pose,
    scratch: pose ? [] : undefined,
  };
  const ctx = rest.getContext("2d")!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  print(ctx, plating, sample(plating, pitch), pitch);

  retire(platings.get(canvas));
  platings.set(canvas, plating);
  canvas.width = rest.width;
  canvas.height = rest.height;
  present(canvas);
}

/** Frees a canvas's plating (it draws nothing until plated again). */
export function unplate(canvas: HTMLCanvasElement) {
  retire(platings.get(canvas));
  platings.delete(canvas);
  release(canvas);
}

export const isPlated = (canvas: HTMLCanvasElement) => platings.has(canvas);

/** Poses the scene and redraws it from coarse samples. Remembered for when the canvas is (re)plated. */
export function pose(canvas: HTMLCanvasElement, next: Pose) {
  poses.set(canvas, next);
  const plating = platings.get(canvas);
  if (!plating) return;
  plating.pose = next;
  plating.scratch ??= [];
  plating.fine = undefined;
  plating.coarse = sample(plating, plating.pitch);
  plating.posedAt = performance.now();
  const ctx = plating.rest.getContext("2d")!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, plating.rest.width, plating.rest.height);
  ctx.setTransform(plating.ratio, 0, 0, plating.ratio, 0, 0);
  print(ctx, plating, plating.coarse, plating.pitch);
  present(canvas);
}

/** Drops the pose: the scene goes back to its still, full-quality picture. */
export function unpose(canvas: HTMLCanvasElement) {
  if (!poses.delete(canvas)) return;
  if (platings.has(canvas)) plate(canvas);
}

/** Puts the loupe at a point in the canvas (CSS px), or takes it away. */
export function setLoupe(canvas: HTMLCanvasElement, at: Point | null) {
  if (at) loupes.set(canvas, at);
  else if (!loupes.delete(canvas)) return;
  present(canvas);
}

export const hasLoupe = (canvas: HTMLCanvasElement) => loupes.has(canvas);

function drawRest(canvas: HTMLCanvasElement) {
  const plating = platings.get(canvas);
  if (!plating) return undefined;
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(plating.rest, 0, 0);
  return plating;
}

/** Copies the picture to the page, with the loupe over it if there is one. */
export function present(canvas: HTMLCanvasElement) {
  const at = loupes.get(canvas);
  if (at) drawLoupe(canvas, at);
  else drawRest(canvas);
}

function drawLoupe(canvas: HTMLCanvasElement, at: Point) {
  const plating = drawRest(canvas);
  if (!plating) return;
  const finePitch = Math.max(2, plating.pitch / 2);
  const settling =
    plating.coarse !== undefined && performance.now() - (plating.posedAt ?? -Infinity) < SETTLE;
  clearTimeout(plating.sharpen);
  // While the scene moves, magnify the coarse samples; sharpen once it has been still a moment.
  if (settling) plating.sharpen = window.setTimeout(() => present(canvas), 180);
  else plating.fine ??= sample(plating, finePitch);
  const samples = plating.fine ?? plating.coarse!;
  const r = Math.min(72, Math.max(40, Math.min(plating.w, plating.h) * 0.34));

  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(plating.ratio, 0, 0, plating.ratio, 0, 0);
  ctx.save();
  ctx.beginPath();
  ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.clearRect(at.x - r, at.y - r, r * 2, r * 2);
  print(ctx, plating, samples, finePitch, { x: at.x, y: at.y, r });
  ctx.restore();
  ctx.beginPath();
  ctx.arc(at.x, at.y, r - 0.5, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = plating.rim;
  ctx.stroke();
}
