// Written by scripts/sprites.mjs: cells across and down, frames, and how the file lays them out.
export const SPRITES = {
  walker: { w: 170, h: 118, frames: 24, cols: 6, rows: 4 },
  flock: { w: 200, h: 150, frames: 48, cols: 9, rows: 6 },
  tree: { w: 150, h: 100, frames: 24, cols: 6, rows: 4 },
  ricks: { w: 100, h: 100, frames: 1, cols: 2, rows: 1 },
  clouda: { w: 100, h: 100, frames: 24, cols: 7, rows: 4 },
  cloudb: { w: 100, h: 100, frames: 24, cols: 7, rows: 4 },
  birds: { w: 100, h: 100, frames: 16, cols: 6, rows: 3 },
  owl: { w: 100, h: 100, frames: 16, cols: 6, rows: 3 },
  thistle: { w: 125, h: 150, frames: 36, cols: 10, rows: 4 },
  knoll: { w: 150, h: 50, frames: 32, cols: 5, rows: 7 },
  branch: { w: 150, h: 100, frames: 32, cols: 7, rows: 5 },
  shorn: { w: 100, h: 100, frames: 32, cols: 8, rows: 4 },
  woolly: { w: 100, h: 100, frames: 32, cols: 8, rows: 4 },
  crossing: { w: 100, h: 100, frames: 32, cols: 8, rows: 4 },
  boat: { w: 100, h: 100, frames: 32, cols: 8, rows: 4 },
  trio: { w: 150, h: 125, frames: 48, cols: 9, rows: 6 },
  hill: { w: 100, h: 110, frames: 1, cols: 2, rows: 1 },
  ridge: { w: 120, h: 100, frames: 1, cols: 2, rows: 1 },
  moon: { w: 150, h: 110, frames: 1, cols: 2, rows: 1 },
  river: { w: 120, h: 100, frames: 24, cols: 7, rows: 4 },
} satisfies Record<string, { w: number; h: number; frames: number; cols: number; rows: number }>;
export type SpriteName = keyof typeof SPRITES;
