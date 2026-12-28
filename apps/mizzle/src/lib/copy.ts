export type Weather = {
  id: string;
  name: string;
  /** The part of the machine that makes it. */
  part: string;
  colour: string;
  title: [string, string];
  text: string;
  notes: [string, string, string];
  /** What one writes on the card that goes into the slot. */
  recipe: string[];
  /** Weight, in teaspoons. */
  spoons: number;
};

export const WEATHERS: Weather[] = [
  {
    id: "daylight",
    name: "Daylight",
    part: "Lamp",
    colour: "#f7df3e",
    title: ["Noon, on", "request"],
    text: "A small sun goes round the glass once an hour. Shadows in the room follow it, the cat follows the shadows.",
    notes: ["Rises left of the bookcase", "Sets when you say so", "Warm for one lap only"],
    recipe: ["lamp    up slowly", "sun     once round", "shade   long, then short", "stop    at the kettle"],
    spoons: 6,
  },
  {
    id: "drizzle",
    name: "Drizzle",
    part: "Rose",
    colour: "#5c97ff",
    title: ["Rain, but", "politely"],
    text: "Three hundred and one drops, let go one after another so that no two of them land together.",
    notes: ["Too fine for an umbrella", "Too wet to ignore", "Leaves the newspaper alone"],
    recipe: [
      "rose    a quarter open",
      "drops   one by one",
      "rings   let them meet",
      'until   someone says "oh"',
    ],
    spoons: 9,
  },
  {
    id: "gust",
    name: "Gust",
    part: "Fan",
    colour: "#2be3b4",
    title: ["A draught", "with ideas"],
    text: "It goes about the room, tries the door and turns to the page it wanted. Somebody's hat goes with it.",
    notes: ["Four strengths, all rude", "Whistles in the keyhole", "Returns most hats"],
    recipe: ["fan     from a standstill", "curtain out, in, out", "hat     off", "door    slam, optional"],
    spoons: 5,
  },
  {
    id: "cloud",
    name: "Cloud",
    part: "Jars",
    colour: "#9dfa52",
    title: ["Clouds", "come flat"],
    text: "Seven pieces in a drawer. They shuffle about until they agree on a shape, and then they stay up by themselves.",
    notes: ["No tools needed", "One piece is always left over", "Goes back in the drawer"],
    recipe: ["drawer  open", "pieces  in a row", "pieces  in a heap", "heap    let go of it"],
    spoons: 7,
  },
  {
    id: "forecast",
    name: "Forecast",
    part: "Drum",
    colour: "#4fb0ff",
    title: ["Says it,", "then does it"],
    text: "The drum spells out what is coming, a letter at a time. It has never been wrong, because it goes first.",
    notes: ["Reads itself aloud", "Mumbles before eight", "Will not discuss Tuesday"],
    recipe: ["drum    spin", "words   settle left to right", "say     it", "do      it"],
    spoons: 8,
  },
  {
    id: "pressure",
    name: "Pressure",
    part: "Bellows",
    colour: "#22d3e2",
    title: ["Highs, lows", "and the sofa"],
    text: "The lines on the glass are the room, seen from above. Where they crowd together, someone is about to say something.",
    notes: ["Low by the door", "High over the armchair", "Ears may pop at dinner"],
    recipe: [
      "bellows breathe in",
      "lines   draw them close",
      "front   towards the hall",
      "bellows breathe out",
    ],
    spoons: 11,
  },
  {
    id: "hail",
    name: "Hail",
    part: "Hopper",
    colour: "#ffa63a",
    title: ["Ice, in", "one go"],
    text: "Everything in the hopper, all at once, on the lid of the good saucepan. Then a silence, in which it is swept up.",
    notes: ["Square, so it stacks", "Fits most drinks", "Do not lean over the glass"],
    recipe: ["hopper  fill", "lid     off", "ice     everywhere", "sorry   say it"],
    spoons: 10,
  },
  {
    id: "rainbow",
    name: "Rainbow",
    part: "Prism",
    colour: "#1fe08a",
    title: ["Fits any", "window"],
    text: "It bends to suit the wall it is on: low and wide above a sofa, tall and thin in the hall. The ends stay indoors.",
    notes: ["Seven bands, one shy", "No gold, we looked", "Folds for the stairs"],
    recipe: ["prism   out", "wall    measure it", "bow     bend to fit", "ends    tuck in"],
    spoons: 4,
  },
];

/** What is left when all the weather is out: the case, its glass and the handle. */
export const CASE_SPOONS = 13;

export const GLASS = ["cloud", "umbrella", "drop", "sun", "kettle"] as const;

export const EFFECTS = [
  { on: "The carpet", what: "Damp from Monday to Thursday. By Friday it has a small tide." },
  { on: "The cat", what: "Has moved into the airing cupboard and takes meals there." },
  { on: "Upstairs", what: "Knocked, then asked what we were running and whether it came in snow." },
];
