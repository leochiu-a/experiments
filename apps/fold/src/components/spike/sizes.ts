// The sizes of things in the basket's room, in metres (bundle 8810–8818).

/** The radius of a sheet screwed up into a ball. */
export const BALL = 0.068;

/** A sheet of the paper, lying flat. */
export const SHEET = { wide: 0.3, tall: 0.42 };

/** The wire basket: how tall, the radius of its foot and of its rim, and how high its floor is. */
export const BASKET = { tall: 0.36, foot: 0.122, rim: 0.172, base: 0.012 };

/** Where the room's walls are: balls bounce off them. */
export const ROOM = { side: 0.46, back: -0.5, front: 0.5 };

/** Gravity, in metres per second per second. */
export const GRAVITY = 9.8;

/** The camera's field of view. */
export const FOV = (34 * Math.PI) / 180;

/** How far the lens measures depth: alpha 1 is this far from the eye. */
export const REACH = 8;

/** The paper and ink a page is printed in, for the balls' prints. */
export const PAPER = "#eeeae3";
export const INK = "#2d2926";
