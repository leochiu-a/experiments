// The photographs of public/media: width and height of the large file. scripts/media.mjs makes them.
export const PICTURES = {
  tall: [1000, 1800],
  terraces: [1920, 1200],
  court: [1920, 760],
  ridge: [1920, 1000],
  night: [1920, 1000],
  gate: [1920, 1000],
  above: [1920, 1000],
  meadow: [1920, 1200],
  stones: [1100, 1500],
  pond: [1100, 1500],
  bath: [1100, 1520],
  table: [1100, 1520],
  loft: [1100, 1520],
  hearth: [1100, 1520],
  bunks: [1100, 1520],
  fire: [1100, 1520],
  felt: [1100, 1520],
  yan: [1100, 1520],
  yan2: [1100, 1520],
  tan: [1100, 1520],
  tan2: [1100, 1520],
  methera: [1100, 1520],
  methera2: [1100, 1520],
  pip: [1100, 1520],
  pip2: [1100, 1520],
} satisfies Record<string, [number, number]>;
export type PictureName = keyof typeof PICTURES;
export const SMALL = 720;
/** The film of the opening: frames of a camera that rises over the lodge. */
export const FILM = 72;
