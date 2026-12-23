import { href } from "./base-path";

// Pictures rendered by scripts/blender and cut to size by scripts/media.mjs: name → width × height.
export const PICTURES = {
  hero: [1920, 1728],
  "hero-night": [1920, 1728],
  side: [1920, 1440],
  "side-night": [1920, 1440],
  up: [1920, 2112],
  coast: [1920, 1680],
  terrace: [1920, 2400],
  court: [1920, 2560],
  bedroom: [1920, 1280],
  living: [1920, 1440],
  garden: [1440, 1920],
  rafter: [1440, 1920],
  ledge: [1440, 1920],
  lintel: [1440, 1920],
  wire: [1920, 1248],
  mud: [1920, 1248],
} as const;

export type PictureName = keyof typeof PICTURES;

export const SMALL = 960;
export const picture = (name: PictureName, small = false) =>
  href(`/media/${name}-${small ? SMALL : PICTURES[name][0]}.webp`);
