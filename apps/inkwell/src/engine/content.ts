// The words of the story, one caption per line of narration. `at` places a caption's top left corner
// in its section: x in % of the width, y in viewport heights; `w` is its width in characters.
export type Caption = { x: number; y: number; w: number; mx: number; my: number; text: string };

export const SECTIONS = [
  "wander",
  "profile",
  "approach",
  "portal",
  "hand",
  "gate",
  "dark",
  "hall",
  "choice",
  "pour",
  "drift",
  "crack",
  "ruin",
] as const;
export type SectionName = (typeof SECTIONS)[number];

/** Heights in viewports: [wide, narrow]. */
export const HEIGHTS: Record<SectionName, [number, number]> = {
  wander: [2.5, 2.5],
  profile: [1.25, 1.25],
  approach: [1.9, 1.65],
  portal: [2.75, 1.75],
  hand: [1.5, 1.5],
  gate: [1.5, 0.95],
  dark: [1.93, 1.5],
  hall: [3.2, 2.9],
  choice: [2.6, 2.4],
  pour: [4.16, 4.25],
  drift: [1.97, 1.8],
  crack: [1.23, 1.15],
  ruin: [3.27, 3.4],
};

export const CAPTIONS: Partial<Record<SectionName, Caption[]>> = {
  wander: [
    {
      x: 10,
      y: 2.02,
      w: 27,
      mx: 22,
      my: 0.85,
      text: "Nobody finished drawing him. He walks on anyway, through all that white.",
    },
    {
      x: 56,
      y: 2.31,
      w: 42,
      mx: 14,
      my: 1.72,
      text: "Somewhere ahead, a pen scratches. He pushes back his hood to listen, half hoping he imagined it.",
    },
  ],
  profile: [
    {
      x: 13,
      y: 0.43,
      w: 31,
      mx: 34,
      my: 0.62,
      text: "There, at the edge of the sheet: the first thing in this place that has a colour.",
    },
    {
      x: 58.5,
      y: 0.78,
      w: 36,
      mx: 8,
      my: 0.92,
      text: "He stands a little straighter. His outline, for once, holds.",
    },
  ],
  approach: [
    {
      x: 10,
      y: 0.3,
      w: 47,
      mx: 34,
      my: 0.22,
      text: "A slab of stone, taller than the page was meant to be. At its foot, a red disc hums like a wet brush on glass. He stops to be sure he is not a smudge on it.",
    },
    { x: 70, y: 1.44, w: 24, mx: 30, my: 1.12, text: "The page will not wait. Neither should he." },
  ],
  portal: [
    {
      x: 6,
      y: 1.45,
      w: 37,
      mx: 18,
      my: 0.2,
      text: "Closer, the hum gets into his lines and makes them shake. The red swells, settles, swells again.",
    },
    {
      x: 56.5,
      y: 1.98,
      w: 44,
      mx: 8,
      my: 1.2,
      text: "A wind comes off the paper and pulls at his robe. He lifts one hand…",
    },
  ],
  hand: [{ x: 6, y: 0.37, w: 24, mx: 8, my: 0.3, text: "…and almost puts it down again." }],
  gate: [{ x: 19, y: 0.95, w: 22, mx: 8, my: 0.86, text: "One breath. He steps through." }],
  hall: [
    {
      x: 53,
      y: 0.42,
      w: 44,
      mx: 30,
      my: 0.95,
      text: "For a moment there is no line at all, only black. Then columns, then a floor, then the feeling of being looked at by a room.",
    },
  ],
  choice: [
    { x: 6, y: 0.72, w: 31, mx: 6, my: 0.5, text: "On a pedestal, the only three colours left." },
    {
      x: 58,
      y: 1.8,
      w: 42,
      mx: 26,
      my: 1.42,
      text: "Blue, green and yellow, stoppered and waiting. They seem to lean towards him. Point at one, and it is his.",
    },
  ],
  drift: [
    {
      x: 56.5,
      y: 0.9,
      w: 43,
      mx: 14,
      my: 0.35,
      text: "Ink was never meant for drinking. It goes through him like a bell, every line lets go of the paper, and up he drifts.",
    },
  ],
  crack: [
    {
      x: 10,
      y: 0.31,
      w: 41,
      mx: 10,
      my: 0.24,
      text: "He comes down gently, one foot, then the other. His robe has kept the colour.",
    },
    {
      x: 47,
      y: 0.93,
      w: 44,
      mx: 12,
      my: 0.8,
      text: "Then the columns remember they are only drawn, and begin to come apart.",
    },
  ],
};

/** Scenes with something to do, and how far into them the page goes for it, in viewports: [wide, narrow]. */
export const KEY_STOPS: Partial<Record<SectionName, [number, number]>> = {
  hand: [0.25, 0.25],
  choice: [1.6, 1.4],
  pour: [0.6, 0.4],
  drift: [0.66, 0.56],
};
/** Keyboard names for the scenes that are held. */
export const HOLDS: Partial<Record<SectionName, { zone: "move" | "pour" | "hold"; label: string }>> = {
  hand: { zone: "move", label: "Reach out, then move with the arrow keys" },
  pour: { zone: "pour", label: "Pour the ink" },
  drift: { zone: "hold", label: "Drift higher" },
};

/** The three inks, in the order they stand on the shelf. */
export const INK_LIST = [
  { name: ["Harbour", "Thunder", "& Tin"], no: "01", hex: 0x57b7ea },
  { name: ["Verdigris", "Copper", "& Rain"], no: "02", hex: 0x7fdc98 },
  { name: ["Lamp Oil", "Marigold", "& Dusk"], no: "03", hex: 0xf2d95c },
] as const;
