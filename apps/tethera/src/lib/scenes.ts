import type { SpriteName } from "./sprites";

// What is woven where. Places are percentages of the scene's own box. `wide` is the desktop layout.

export const COLOURS = { heather: "#bfa5b2", plum: "#291e2c" };
export type Colour = keyof typeof COLOURS;

export type Layer = {
  sprite: SpriteName;
  x: number;
  y: number;
  w: number;
  /** Height as a percentage of the scene… */
  h?: number;
  /** …or as a part of the layer's own width. */
  ratio?: number;
  /** The light that gives no bar, and the light that gives a full one. */
  black: number;
  white: number;
  ink: Colour;
  /** What the gaps are filled with, where the thing should hide what is behind it. */
  paper?: Colour;
  flip?: boolean;
  fps?: number;
  phase?: number;
  /** Where in the loop it stands, 0 to 1, when something other than the clock moves it. */
  at?: number;
  off?: boolean;
};

const HEAVEN = { ink: "heather", paper: "plum" } as const;
/** On the light page things are cut out in the dark colour, shadows heaviest. */
const DAY = { ink: "plum", black: 0.86, white: 0.12 } as const;

const flock = (wide: boolean): Layer => ({
  sprite: "flock", ...HEAVEN, black: 0.08, white: 0.72, fps: 9,
  ...(wide ? { x: -3, y: 73, w: 74, ratio: 0.555 } : { x: -14, y: 62, w: 150, ratio: 0.72 }),
}); // prettier-ignore

export const SCENES = {
  overture: (): Layer[] => [
    { sprite: "walker", x: 0, y: 0, w: 100, h: 100, ink: "heather", black: 0.06, white: 0.7, fps: 20 },
  ],
  heroOver: (wide: boolean): Layer[] => [
    {
      sprite: "hill",
      x: 0,
      y: wide ? 45 : 22,
      w: 100,
      h: wide ? 55 : 78,
      ...HEAVEN,
      black: 0.05,
      white: 0.95,
    },
    { sprite: "ricks", x: 55, y: 65, w: 15, h: 12, ...HEAVEN, black: 0.12, white: 0.85, off: !wide },
    { sprite: "tree", x: 71, y: 41, w: 41, h: 54, ...HEAVEN, black: 0.2, white: 0.8, fps: 6, off: !wide },
    flock(wide),
    {
      sprite: "clouda",
      x: wide ? -6 : 3,
      y: wide ? 24 : 8,
      w: wide ? 65 : 130,
      ratio: 0.69,
      ...HEAVEN,
      black: 0.18,
      white: 0.84,
      fps: 2.5,
    },
    {
      sprite: "birds",
      x: -34,
      y: 30,
      w: wide ? 30 : 60,
      ratio: 1,
      ink: "plum",
      black: 0.05,
      white: 0.35,
      fps: 16,
    },
  ],
  heroBehind: (): Layer[] => [
    { sprite: "ridge", x: 0, y: 40, w: 100, h: 62, ...HEAVEN, black: 0.02, white: 1 },
    { sprite: "cloudb", x: 32, y: 0, w: 62, ratio: 0.69, ...HEAVEN, black: 0.18, white: 0.84, fps: 2.5 },
    {
      sprite: "birds",
      x: -34,
      y: 2,
      w: 28,
      ratio: 1,
      ink: "plum",
      black: 0.05,
      white: 0.35,
      fps: 16,
      phase: 0.4,
    },
  ],
  prologue: (): Layer[] => [
    { sprite: "thistle", x: -10, y: 3, w: 40, h: 97, ink: "heather", black: 0.05, white: 0.62, at: 0 },
    {
      sprite: "thistle",
      x: 70,
      y: 3,
      w: 40,
      h: 97,
      ink: "heather",
      black: 0.05,
      white: 0.62,
      at: 0,
      flip: true,
    },
  ],
  about: (): Layer[] => [
    { sprite: "birds", x: -34, y: 10, w: 28, ratio: 1, ink: "plum", black: 0.05, white: 0.35, fps: 16 },
    { sprite: "owl", x: 100, y: 62, w: 34, ratio: 0.9, ink: "plum", black: 0.9, white: 0.1, fps: 14 },
  ],
  moon: (wide: boolean): Layer[] => [
    {
      sprite: "moon",
      x: wide ? 0 : -60,
      y: 0,
      w: wide ? 100 : 220,
      h: wide ? 128 : 100,
      ...HEAVEN,
      black: 0.04,
      white: 0.88,
    },
    {
      sprite: "flock",
      x: wide ? 48 : 5,
      y: wide ? 64 : 66,
      w: wide ? 60 : 125,
      ratio: 0.62,
      ...HEAVEN,
      black: 0.08,
      white: 0.72,
      fps: 9,
    },
    {
      sprite: "owl",
      x: wide ? 8 : -10,
      y: 14,
      w: wide ? 34 : 70,
      ratio: 0.9,
      ink: "plum",
      black: 0.0,
      white: 0.2,
      fps: 14,
    },
  ],
  stay: (wide: boolean): Layer[] => [
    { sprite: "knoll", x: -8, y: 56, w: 68, h: 46, ...DAY, black: 0.02, white: -0.6 },
    { sprite: "branch", x: 34, y: -6, w: 78, h: 88, ink: "plum", black: 1.1, white: 1, flip: true, at: 0 },
    {
      sprite: "birds",
      x: -34,
      y: 4,
      w: wide ? 30 : 100,
      ratio: 1,
      ink: "plum",
      black: 0.05,
      white: 0.35,
      fps: 16,
    },
  ],
  ricks: (wide: boolean): Layer[] => [
    {
      sprite: "ricks",
      x: wide ? 23 : 0,
      y: 2,
      w: wide ? 52 : 100,
      h: 98,
      ink: "heather",
      black: 0.16,
      white: 0.8,
    },
  ],
  seasons: (wide: boolean): Layer[] => [
    {
      sprite: "shorn",
      x: wide ? 16 : -30,
      y: 0,
      w: wide ? 84 : 130,
      h: 100,
      ink: "heather",
      black: 0.1,
      white: 0.72,
      fps: 9,
    },
    {
      sprite: "woolly",
      x: wide ? 53 : 0,
      y: -4,
      w: wide ? 52 : 100,
      h: 104,
      ink: "heather",
      black: 1,
      white: 1.01,
      fps: 9,
    },
  ],
  keeperOver: (): Layer[] => [
    { sprite: "clouda", x: 34, y: 0, w: 62, ratio: 0.69, ...HEAVEN, black: 0.18, white: 0.84, fps: 2.5 },
  ],
  keeperBehind: (): Layer[] => [
    { sprite: "cloudb", x: 5, y: 35, w: 65, ratio: 0.69, ink: "heather", black: 0.18, white: 0.84, fps: 2.5 },
    { sprite: "birds", x: -34, y: 5, w: 28, ratio: 1, ink: "heather", black: 0.05, white: 0.35, fps: 16 },
    {
      sprite: "clouda",
      x: 38,
      y: 58,
      w: 62,
      ratio: 0.69,
      ink: "heather",
      black: 0.18,
      white: 0.84,
      fps: 2.5,
      flip: true,
      phase: 0.5,
    },
  ],
  river: (wide: boolean): Layer[] => [
    {
      sprite: "river",
      x: wide ? 0 : -30,
      y: 0,
      w: wide ? 100 : 160,
      h: 100,
      ...HEAVEN,
      black: 0.18,
      white: 0.9,
      fps: 8,
    },
    {
      sprite: "crossing",
      x: wide ? 40 : 20,
      y: 26,
      w: wide ? 56 : 120,
      ratio: 0.44,
      ink: "heather",
      black: 0.1,
      white: 0.75,
      fps: 9,
      paper: "plum",
    },
    {
      sprite: "boat",
      x: wide ? 18 : -5,
      y: wide ? 42 : 48,
      w: wide ? 33 : 80,
      ratio: 0.95,
      ...HEAVEN,
      black: 0.08,
      white: 0.7,
      fps: 9,
    },
  ],
  letters: (wide: boolean): Layer[] => [
    {
      sprite: "birds",
      x: -34,
      y: wide ? 8 : 70,
      w: wide ? 24 : 60,
      ratio: 1,
      ink: "heather",
      black: 0.05,
      white: 0.35,
      fps: 16,
    },
  ],
  trio: (): Layer[] => [
    { sprite: "trio", x: 0, y: 0, w: 100, h: 100, ...HEAVEN, black: 0.06, white: 0.74, fps: 10 },
  ],
  menu: (wide: boolean): Layer[] => [
    {
      sprite: "thistle",
      x: wide ? -10 : -34,
      y: 6,
      w: wide ? 40 : 90,
      h: 96,
      ink: "heather",
      black: 0.05,
      white: 0.62,
      at: 0,
    },
    {
      sprite: "thistle",
      x: wide ? 70 : 44,
      y: 6,
      w: wide ? 40 : 90,
      h: 96,
      ink: "heather",
      black: 0.05,
      white: 0.62,
      at: 0,
      flip: true,
    },
  ],
  dream: (): Layer[] => [
    { sprite: "moon", x: -5, y: -5, w: 110, h: 118, ...HEAVEN, black: 0.05, white: 0.8 },
    { sprite: "boat", x: 34, y: 34, w: 40, ratio: 0.95, ...HEAVEN, black: 0.1, white: 0.7, fps: 9 },
  ],
  lost: (wide: boolean): Layer[] => [
    {
      sprite: "moon",
      x: wide ? -25 : -110,
      y: -36,
      w: wide ? 150 : 320,
      h: 190,
      ...HEAVEN,
      black: 0.1,
      white: 1,
    },
    {
      sprite: "flock",
      x: wide ? 26 : -10,
      y: 66,
      w: wide ? 58 : 130,
      ratio: 0.6,
      ...HEAVEN,
      black: 0.08,
      white: 0.72,
      fps: 9,
    },
    {
      sprite: "birds",
      x: 6,
      y: 58,
      w: wide ? 24 : 60,
      ratio: 1,
      ink: "heather",
      black: 0.05,
      white: 0.35,
      fps: 16,
    },
  ],
} satisfies Record<string, (wide: boolean) => Layer[]>;
export type SceneName = keyof typeof SCENES;
