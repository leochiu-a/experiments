import data from "./paintings.json";

// How the paintings are put together and what moves in them. Where each piece lies in its picture was measured by the
// renderer (paintings.json: fractions of the picture); this file only says how far away it is and how it behaves.

export type Point = readonly [number, number];
export type Piece = { x: number; y: number; w: number; h: number };
type Painting = { size: number[]; layers: Record<string, Piece>; marks: Record<string, number[]> };
export const PAINTINGS = data as unknown as Record<string, Painting>;

export type LayerSpec = {
  name: string;
  /** 0 is the wall, 1 the thing nearest to the reader. */
  depth: number;
  /** Hangs from a mark and swings: how far (radians) and how fast (radians a second). */
  swing?: { from: string; by: number; pace: number };
  /** What the engine does with it besides (engine/easel.ts). */
  act?: "yoyo" | "snail" | "ball" | "pinwheel" | "phones";
  /** Pushed sideways on tall screens, as a fraction of the picture, so that it stays in sight. */
  narrow?: number;
  /** The same on wide ones. */
  wide?: number;
};

export type SceneSpec = {
  id: string;
  layers: LayerSpec[];
  /** What the middle of the window looks at, on wide and on tall screens. */
  focus: { wide: Point; tall: Point };
  /** How much closer than "just covers the window". */
  zoom?: { wide: number; tall: number };
  dust: number;
};

export const SCENES: SceneSpec[] = [
  {
    id: "opening",
    focus: { wide: [0.5, 0.5], tall: [0.5, 0.5] },
    dust: 0.5,
    layers: [
      { name: "ground", depth: 0 },
      { name: "trees", depth: 0.1 },
      { name: "lemon", depth: 0.42, swing: { from: "lemon", by: 0.02, pace: 0.9 }, narrow: -0.36 },
      { name: "quince", depth: 0.5, swing: { from: "quince", by: 0.018, pace: 0.8 }, narrow: 0.04 },
      { name: "pear", depth: 0.5, swing: { from: "pear", by: 0.024, pace: 1.05 }, narrow: 0.03 },
      { name: "sill", depth: 0.7 },
      { name: "snail", depth: 0.72, act: "snail", narrow: 0.06 },
      {
        name: "pomegranate",
        depth: 0.85,
        swing: { from: "pomegranate", by: 0.016, pace: 0.72 },
        narrow: -0.24,
      },
      { name: "grapes", depth: 0.9, swing: { from: "grapes", by: 0.014, pace: 0.66 }, narrow: 0.21 },
      { name: "yoyo", depth: 1, act: "yoyo", wide: -0.094 },
    ],
  },
  {
    id: "candle",
    focus: { wide: [0.52, 0.5], tall: [0.68, 0.5] },
    dust: 1,
    layers: [
      { name: "ground", depth: 0 },
      { name: "books", depth: 0.35 },
      { name: "candle", depth: 0.7 },
    ],
  },
  {
    id: "fruit",
    focus: { wide: [0.52, 0.5], tall: [0.69, 0.5] },
    dust: 0.7,
    layers: [
      { name: "ground", depth: 0 },
      { name: "bowl", depth: 0.35 },
      { name: "front", depth: 0.7 },
      { name: "ball", depth: 0.75, act: "ball", narrow: 0.3 },
    ],
  },
  {
    id: "glass",
    focus: { wide: [0.52, 0.5], tall: [0.68, 0.48] },
    dust: 0.8,
    layers: [
      { name: "ground", depth: 0 },
      { name: "jug", depth: 0.3 },
      { name: "glass", depth: 0.65 },
    ],
  },
  {
    id: "watch",
    focus: { wide: [0.52, 0.5], tall: [0.72, 0.5] },
    dust: 0.6,
    layers: [
      { name: "ground", depth: 0 },
      { name: "back", depth: 0.25 },
      { name: "watch", depth: 0.55 },
      { name: "digital", depth: 0.8, narrow: 0.12 },
    ],
  },
  {
    id: "flowers",
    focus: { wide: [0.52, 0.48], tall: [0.7, 0.45] },
    dust: 0.7,
    layers: [
      { name: "ground", depth: 0 },
      { name: "back", depth: 0.25 },
      { name: "vase", depth: 0.5 },
      { name: "pinwheel", depth: 0.62, act: "pinwheel" },
    ],
  },
  {
    id: "skull",
    focus: { wide: [0.54, 0.52], tall: [0.71, 0.5] },
    dust: 0.9,
    layers: [
      { name: "ground", depth: 0 },
      { name: "back", depth: 0.3 },
      { name: "skull", depth: 0.6 },
      { name: "phones", depth: 0.6, act: "phones" },
    ],
  },
];

export const sceneIndex = (id: string) => SCENES.findIndex((s) => s.id === id);
