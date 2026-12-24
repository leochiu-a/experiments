// The whole text of the page, from last winter down to the first day, and back.
//
// A cut line is lettering pressed into the sand: a list of rows. The first and the last section are made of the same
// four rows; engine/layout.ts takes the letters of the first and sets them down where the last one has them.

export type Thing = {
  /** Name of the pictures in public/things. */
  id: "boot" | "forks" | "bottle" | "key" | "chair";
  alt: string;
  /** Width by height of the picture, and how far the thing stands out of the sand at its highest, in px of a 1440 window. */
  aspect: number;
  rise: number;
};

export type Stretch = { id: string; cut: string[]; year?: string; text: string[]; thing?: Thing };

/** The years on the staff: at the top of the beach, and at low water. */
export const YEARS = { top: 2026, low: 1998 };

export const OPENING: Stretch = {
  id: "high",
  cut: ["The sea", "left.", "You", "stayed."],
  text: [
    "Twice a day the water goes out and shows what it has been keeping. The further down you walk, the longer ago it was.",
  ],
};

export const STRETCHES: Stretch[] = [
  {
    id: "boot",
    cut: ["One", "boot."],
    year: "2019.",
    text: [
      "Ines’s, the left. You threw it as far as you could, which was eleven metres. The right one is still by your door with its toe pointing in. Nobody comes home for one boot, but you never know.",
    ],
    thing: { id: "boot", alt: "A left rubber boot on its side, half full of sand.", aspect: 0.8, rise: 44 },
  },
  {
    id: "forks",
    cut: ["Five", "forks."],
    year: "2015.",
    text: [
      "There had been six. You gave the sea five, so that the drawer would stop expecting company. It has brought them back three times, once cleaner than you keep them.",
    ],
    thing: {
      id: "forks",
      alt: "Five forks lying across the sand, not quite in a row.",
      aspect: 1.9,
      rise: 12,
    },
  },
  {
    id: "bottle",
    cut: ["One", "reply."],
    year: "2010.",
    text: [
      "You wrote “Come home, I am not angry”, and corked it. It came back from a Mrs Dahl in Bergen, who had corrected the spelling and underlined “not”.",
    ],
    thing: { id: "bottle", alt: "A green bottle with a rolled letter inside.", aspect: 0.72, rise: 34 },
  },
  {
    id: "key",
    cut: ["The old", "key."],
    year: "2005.",
    text: [
      "You changed the lock and threw the key in. A week later you had the old lock put back, in case. The locksmith charged for both and said nothing. Since then two of them can let themselves in, and the sea has done it twice.",
    ],
    thing: { id: "key", alt: "A long iron door key, rusted.", aspect: 2.3, rise: 12 },
  },
  {
    id: "chair",
    cut: ["A chair."],
    year: "1998.",
    text: [
      "The boat was due at low water, so you carried a kitchen chair down to where the sea stops, and sat. It is the one thing here you never threw. You left it out in case Ines came in tired.",
      "Low water lasts twenty minutes. The sand is wet and nobody is looking. Write something.",
    ],
    thing: {
      id: "chair",
      alt: "A wooden kitchen chair standing on the sand, seen from above.",
      aspect: 1.1,
      rise: 60,
    },
  },
];

export const ENDING: Stretch = { id: "end", cut: ["You", "left.", "The sea", "stayed."], text: [] };

/** What the tide took. `metres` is how much the reader wrote. */
export function taken(metres: number) {
  const wrote =
    metres >= 0.1
      ? `The tide took the chair, and ${metres.toFixed(1)} metres of something in your handwriting.`
      : "The tide took the chair. It would have taken anything you wrote as well, but you kept your hands in your pockets.";
  return `${wrote} On your way out you turned the boot by the door around. It points at the road now.`;
}
