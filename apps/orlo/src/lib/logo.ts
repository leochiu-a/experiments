// The word, drawn: two rings, an arm and a corner, on a grid of 24. scripts/art and the scene use the same path.
export const LOGO = { width: 640, height: 174 };
const ring = (x: number) =>
  `M${x - 87} 87a87 87 0 1 1 174 0a87 87 0 1 1 -174 0zM${x - 48} 87a48 48 0 1 0 96 0a48 48 0 1 0 -96 0z`;
/** Centres of its two rings, and their radii. */
export const RINGS = { first: 87, last: 553, y: 87, outer: 87, inner: 48 };
const R =
  "M200 4h78a56 56 0 0 1 22 107l36 59h-46l-31 -54h-19v54h-40zM240 40v41h36a20.500 20.500 0 0 0 0 -41z";
const L = "M352 4h40v130h64v36h-104z";
export const LOGO_PATH = `${ring(RINGS.first)}${R}${L}${ring(RINGS.last)}`;
