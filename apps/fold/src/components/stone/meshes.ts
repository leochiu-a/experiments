// The pieces on the stone and the pictures printed on them (bundle 10186–10192, 10341–10472).
// A vertex is eight floats: position (3), normal (3), uv (2).

import { add, scale, type Vec3 } from "./maths";
import type { GridGame } from "@/lib/puzzles/grid-game";

/** The width of a piece of type, in metres of the scene. */
export const BODY = 0.03;
/** How tall a piece of type stands. */
export const HEIGHT = 0.024;
/** The camera's field of view. */
export const FIELD = (30 * Math.PI) / 180;
/** The farthest the camera's focus measures. */
export const REACH = 3;
/** Every figure and letter there is a face for, in the order of the faces texture: six to a row. */
export const FACES = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** The proof: how much of its width the grid takes, and how far down the grid starts. */
export const PROOF = { grid: 0.72, top: 0.16 };

const PAPER = "#eeeae3";
const INK = "#2d2926";

/** A box one unit across, standing on y = 0: every piece of type and spacing, the chase and the stone. */
export function blockMesh(): Float32Array {
  const data: number[] = [];
  const side = (normal: Vec3, across: Vec3, along: Vec3) => {
    const corner = (u: number, v: number) => {
      const at = add(add(scale(normal, 0.5), scale(across, u - 0.5)), scale(along, v - 0.5));
      data.push(at[0], at[1] + 0.5, at[2], normal[0], normal[1], normal[2], u, v);
    };
    corner(0, 0);
    corner(1, 0);
    corner(0, 1);
    corner(1, 0);
    corner(1, 1);
    corner(0, 1);
  };
  side([0, 1, 0], [1, 0, 0], [0, 0, -1]);
  side([0, -1, 0], [1, 0, 0], [0, 0, 1]);
  side([0, 0, 1], [1, 0, 0], [0, 1, 0]);
  side([0, 0, -1], [-1, 0, 0], [0, 1, 0]);
  side([1, 0, 0], [0, 0, -1], [0, 1, 0]);
  side([-1, 0, 0], [0, 0, 1], [0, 1, 0]);
  return new Float32Array(data);
}

/** The ink roller: a cylinder of radius one along z, one unit long, with its ends closed. */
export function rollerMesh(): Float32Array {
  const data: number[] = [];
  const steps = 28;
  for (let step = 0; step < steps; step += 1) {
    const from = (step / steps) * Math.PI * 2;
    const to = ((step + 1) / steps) * Math.PI * 2;
    const round = (angle: number, z: number) =>
      data.push(Math.cos(angle), Math.sin(angle), z, Math.cos(angle), Math.sin(angle), 0, 0, 0);
    round(from, -0.5);
    round(to, -0.5);
    round(from, 0.5);
    round(to, -0.5);
    round(to, 0.5);
    round(from, 0.5);
    for (const end of [-0.5, 0.5]) {
      data.push(
        0,
        0,
        end,
        0,
        0,
        end * 2,
        0,
        0,
        Math.cos(from),
        Math.sin(from),
        end,
        0,
        0,
        end * 2,
        0,
        0,
        Math.cos(to),
        Math.sin(to),
        end,
        0,
        0,
        end * 2,
        0,
        0,
      );
    }
  }
  return new Float32Array(data);
}

/** The proof: a sheet one unit square, facing +z. */
export function sheetMesh(): Float32Array {
  return new Float32Array([
    -0.5, -0.5, 0, 0, 0, 1, 0, 0, 0.5, -0.5, 0, 0, 0, 1, 1, 0, -0.5, 0.5, 0, 0, 0, 1, 0, 1, 0.5, -0.5, 0, 0,
    0, 1, 1, 0, 0.5, 0.5, 0, 0, 0, 1, 1, 1, -0.5, 0.5, 0, 0, 0, 1, 0, 1,
  ]);
}

/** Every face of type, white on clear, one to a square of 128 pixels, six to a row. */
export function drawFaces(font: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 768;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.font = `600 94.72px ${font}`;
  [...FACES].forEach((glyph, index) => {
    const measure = pen.measureText(glyph);
    const tall = measure.actualBoundingBoxAscent - measure.actualBoundingBoxDescent;
    pen.fillText(glyph, (index % 6) * 128 + 64, Math.floor(index / 6) * 128 + 64 + tall / 2);
  });
  return canvas;
}

/** The proof pulled from the forme: the solved grid in ink, a little uneven, with its title, time and day. */
export function drawProof(game: GridGame, font: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1040;
  const pen = canvas.getContext("2d")!;
  const { width, height } = canvas;
  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = INK;
  pen.strokeStyle = INK;

  const cells = game.cells();
  const size = game.puzzle.size;
  const grid = width * PROOF.grid;
  const left = (width - grid) / 2;
  const top = height * PROOF.top;
  const square = grid / size;
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.font = `600 ${square * 0.7}px ${font}`;
  cells.forEach((cell, index) => {
    const x = left + (index % size) * square;
    const y = top + Math.floor(index / size) * square;
    if (cell.block) {
      pen.fillRect(x + 2, y + 2, square - 4, square - 4);
      return;
    }
    const measure = pen.measureText(cell.glyph);
    pen.fillText(
      cell.glyph,
      x + square / 2,
      y + square / 2 + (measure.actualBoundingBoxAscent - measure.actualBoundingBoxDescent) / 2,
    );
  });
  pen.lineWidth = 3;
  pen.strokeRect(left - 8, top - 8, grid + 16, grid + 16);

  // The ink does not take evenly: a few specks are pale, and all of it is a little grey.
  const pixels = pen.getImageData(0, 0, width, height);
  for (let at = 0; at < pixels.data.length; at += 4) {
    if (pixels.data[at] > 200) continue;
    const pale = Math.random() < 0.035 ? 70 : Math.random() * 16;
    pixels.data[at] += pale;
    pixels.data[at + 1] += pale;
    pixels.data[at + 2] += pale;
  }
  pen.putImageData(pixels, 0, 0);

  pen.textAlign = "left";
  pen.font = `500 34px ${font}`;
  pen.fillText("The Fold", left - 8, top - 44);
  pen.textAlign = "right";
  pen.font = "500 20px Helvetica, Arial, sans-serif";
  pen.fillText(`${game.puzzle.title} · Proof`, left + grid + 8, top - 46);
  pen.textAlign = "center";
  pen.font = `500 44px ${font}`;
  pen.fillText(`Solved in ${game.time()}`, width / 2, top + grid + 96);
  pen.font = "500 22px Helvetica, Arial, sans-serif";
  pen.fillText(game.day.words, width / 2, top + grid + 138);
  return canvas;
}
