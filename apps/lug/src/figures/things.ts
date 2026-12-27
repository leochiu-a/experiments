import { box, C, oval, path, pen, type Shape } from "./kit.ts";

/** What has been carried so far. Each is drawn in a 100 × 100 square. */
export const THINGS = {
  lamp: [
    pen("M50 84V44", C.ink, 5),
    oval(50, 87, 20, 5, C.ink),
    path("M36 12H64L78 46H22Z", C.lime),
    pen("M44 14l-6 30M56 14l6 30"),
  ],
  kettle: [
    pen("M30 40C30 8 72 8 72 40", C.ink, 6),
    path("M22 86C16 50 28 38 50 38C72 38 84 50 78 86Z", C.tomato),
    path("M76 58L96 42L92 40L72 48Z", C.tomato),
    oval(50, 37, 7, 5, C.ink),
    pen("M32 56q-4 10 -3 20", C.white, 4),
  ],
  clock: [
    oval(50, 50, 42, 42, C.blue),
    oval(50, 50, 32, 32, C.white),
    pen("M50 50V28M50 50L66 58", C.ink, 5),
    oval(50, 50, 4, 4, C.tomato),
  ],
  plant: [
    pen("M50 62V22M50 50C34 48 28 36 28 24M50 42C66 40 74 28 74 14", C.mint, 6),
    oval(28, 24, 11, 17, C.mint, -24),
    oval(74, 18, 11, 17, C.mint, 26),
    oval(50, 18, 10, 16, C.mint),
    path("M28 60H72L66 94H34Z", C.pink),
    box(24, 54, 52, 13, 4, C.pink),
    pen("M30 68H70"),
  ],
  fish: [
    path("M20 28H80C98 50 90 90 50 90C10 90 2 50 20 28Z", C.sky),
    oval(50, 28, 30, 8, C.white),
    path("M34 60C44 46 64 48 70 60C64 72 44 74 34 60L20 50V70Z", C.tomato),
    oval(61, 58, 2.6, 2.6, C.ink),
    oval(78, 46, 3, 3, C.white),
  ],
  crate: [
    path("M12 34L50 20L88 34V80L50 94L12 80Z", C.sand),
    path("M12 34L50 48L88 34L50 20Z", C.white),
    pen("M50 48V94M31 27L69 41V56"),
    pen("M22 62l12 5M22 70l8 3", C.tomato, 4),
  ],
  chair: [
    pen("M30 12V88M70 52V88M30 52H70", C.ink, 7),
    path("M26 10H42V46H26Z", C.lilac),
    box(24, 46, 52, 12, 5, C.lilac),
  ],
  globe: [
    pen("M66 12C96 34 92 78 54 84M52 84V92M34 94H70", C.ink, 6),
    oval(46, 46, 32, 32, C.sky),
    path(
      "M30 24C46 20 50 30 42 38C32 44 26 52 20 44C20 34 24 28 30 24ZM52 50C66 44 76 52 70 62C64 72 52 74 50 64Z",
      C.mint,
    ),
  ],
  keys: [
    pen("M34 34a15 15 0 1 0 .1 0", C.ink, 7),
    pen("M44 58L80 90M66 78l8 -9M74 85l8 -8", C.ink, 7),
    path("M42 12L74 6L84 34L58 44Z", C.pink),
    pen("M52 20l16 -3M56 29l14 -3"),
  ],
  cactus: [
    path("M40 74V26C40 10 62 10 62 26V74Z", C.mint),
    pen("M40 54H28V40M62 46H75V30", C.mint, 13),
    path("M28 70H74L68 94H34Z", C.tomato),
    pen("M51 26v6M51 42v6M51 58v6", C.white, 3),
    oval(51, 14, 7, 5, C.pink),
  ],
  book: [
    path("M10 26C26 18 40 20 50 28C60 20 74 18 90 26V80C74 72 60 74 50 82C40 74 26 72 10 80Z", C.white),
    pen("M50 28V82M20 38q12 -4 22 2M20 50q12 -4 22 2M58 40q12 -6 22 -2M58 52q12 -6 22 -2"),
    pen("M10 26V80C26 72 40 74 50 82C60 74 74 72 90 80V26", C.blue, 5),
  ],
  bath: [
    path("M8 44H92C92 74 82 82 50 82C18 82 8 74 8 44Z", C.white),
    box(4, 38, 92, 10, 5, C.white),
    pen("M26 82l-6 10M74 82l6 10M84 38V20q0 -8 -10 -6", C.ink, 5),
    oval(34, 32, 11, 11, C.pink),
    oval(52, 28, 14, 14, C.sky),
    oval(68, 34, 8, 8, C.pink),
    pen("M10 46H90"),
  ],
  peanut: [
    path(
      "M14 58C2 36 28 26 38 40C46 50 54 44 58 34C70 14 98 30 86 52C76 68 62 58 52 66C40 78 22 76 14 58Z",
      C.white,
    ),
  ],
  streamer: [
    path(
      "M20 10C40 14 26 34 42 38C62 42 44 60 60 64C80 68 66 92 82 96L66 98C48 92 62 74 46 72C26 68 44 50 28 46C10 42 24 20 8 14Z",
      C.pink,
    ),
  ],
  sheet: [
    path("M14 14L64 8C58 34 70 52 92 60L46 90C20 78 10 46 14 14Z", C.white),
    pen("M26 28l24 -3M27 42l26 -3M34 56l24 -4"),
    pen("M46 90q2 -16 14 -22"),
  ],
} satisfies Record<string, Shape[]>;
export type ThingName = keyof typeof THINGS;
