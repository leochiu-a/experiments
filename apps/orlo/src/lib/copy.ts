// What the page says. Orlo is made up, and so is everybody who praises it.

export const REPO = "https://github.com/leochiu-a/experiments/tree/main/apps/orlo";

/** Sections of the menu, and the window (counted from the top) each begins with. */
export const NAV = [
  { id: "intro", name: "Intro", at: 0, from: 0 },
  { id: "features", name: "Features", at: 22.4, from: 21.6 },
  { id: "product", name: "Product", at: 0, from: 0 },
  { id: "contact", name: "Contact", at: 0, from: 0 },
];

export type Worn = { name: string; alt: string };
/** In the order they pass; the first stands in the scene and the last is a live window on the bench. */
export const WORN: Worn[] = [
  { name: "gnome-worn", alt: "A garden gnome in a brown coat with a saucer for a belt buckle" },
  { name: "flamingo", alt: "A plastic flamingo standing on one leg in a saucer" },
  { name: "snowman", alt: "A snowman with a saucer as a beret" },
  { name: "bald", alt: "An empty saucer against a red wall" },
  { name: "shades", alt: "A cactus wearing two saucers as sunglasses" },
  { name: "snail", alt: "A snail carrying a saucer where its shell would be" },
  { name: "pocket", alt: "A saucer in the pocket of a red knitted cardigan" },
];

export const FEATURES = [
  {
    id: "lift",
    line: "Dry feet",
    title: "Up one\nwhole floor",
    text: "A pot on Orlo stands clear of its own puddle, and sees a little more of the street. Most plants do not mention it.",
    note: ["Measured with a ruler, from below"],
  },
  {
    id: "heat",
    line: "Has been hotter",
    title: "Calm by\nthe heater",
    text: "It spent a night in the kiln before it ever met a radiator. A south window in August is its idea of a holiday.",
    note: ["Colours chosen by eye", "No thermometer was involved"],
  },
  {
    id: "round",
    line: "Seen from above",
    title: "No corners\nto speak of",
    text: "We walked round it twice with a compass. Both times the compass came back to where it had started, and we took that as a yes.",
    note: ["One, if it is a circle", "Ours says one, nearly"],
  },
];

export const GREETINGS = [
  "Good girl",
  "Well grown",
  "Merci",
  "Look at you",
  "謝謝",
  "Danke",
  "New leaf!",
  "Gracias",
  "Sorry, again",
  "ありがとう",
  "Drink up",
  "Grazie",
];

export type Review = {
  picture: string;
  alt: string;
  stars: number;
  /** The part in asterisks is set in orange. */
  quote: string;
  who: string;
  what: string;
};
export const REVIEWS: Review[] = [
  {
    picture: "moon",
    alt: "A potted plant under a glass helmet on the moon, on a saucer",
    stars: 5,
    quote: "“One small drip for a fig. *Caught.*”",
    who: "Ficus L.",
    what: "First fig on the moon",
  },
  {
    picture: "island",
    alt: "A saucer standing in a chest full of gold on a beach",
    stars: 4.5,
    quote: "“Three days of digging. Gold, gold, gold, and then at last *something for the fern*.”",
    who: "Capt. Fern",
    what: "Semi-retired buccaneer",
  },
  {
    picture: "stream",
    alt: "A wide-eyed cactus with headphones in a neon studio, holding up a saucer",
    stars: 5,
    quote: "“*It is clay, chat.* You can stop asking. I licked it.”",
    who: "Spike",
    what: "Streams to 14 other cacti",
  },
  {
    picture: "mirror",
    alt: "A smiling cactus with two saucers as glasses",
    stars: 5,
    quote: "“I wore two. People stopped *touching me*.”",
    who: "Opuntia M.",
    what: "Private person",
  },
  {
    picture: "lecture",
    alt: "A cactus giving a lecture to rows of potted plants",
    stars: 5,
    quote: "“Forty years of lectures on level ground, and nobody told me about *the rim*.”",
    who: "Dr. Haworth",
    what: "Professor of flat places",
  },
];

export type Card = {
  id: string;
  /** Width of the window it is seen through and of the picture, for a height of 1080. */
  seen: number;
  wide: number;
  title?: string[];
  notes?: string[];
  alt: string;
  front?: boolean;
};
export const CARDS: Card[] = [
  {
    id: "edge",
    seen: 1500,
    wide: 1700,
    title: ["One more inch,", "then a broom"],
    notes: ["Please push it back."],
    alt: "A saucer at the very edge of a wooden table",
  },
  { id: "stickers", seen: 700, wide: 900, alt: "A saucer covered in stickers" },
  {
    id: "night",
    seen: 1720,
    wide: 1920,
    title: ["Night shift"],
    notes: ["Somebody has to stay under the cactus."],
    alt: "A cactus on a saucer on a bench under the stars, a greenhouse behind it",
    front: true,
  },
  { id: "colours", seen: 700, wide: 900, alt: "A leaning stack of glazed saucers in nine colours" },
  {
    id: "radiator",
    seen: 2050,
    wide: 2250,
    title: ["Warm", "feet"],
    notes: ["The best seat in the house, November to March"],
    alt: "A patterned pot on a saucer on a white cast-iron radiator",
    front: true,
  },
  {
    id: "rim",
    seen: 700,
    wide: 900,
    notes: ["Round on purpose"],
    alt: "The rim of a saucer, very close",
  },
  {
    id: "drop",
    seen: 1935,
    wide: 2135,
    title: ["It fell", "once"],
    notes: ["From: the table", "By: the cat", "Pieces: several"],
    alt: "A saucer hitting concrete, crumbs of clay flying",
    front: true,
  },
  { id: "patches", seen: 700, wide: 900, alt: "Stickers on clay, very close" },
  {
    id: "legacy",
    seen: 2050,
    wide: 2250,
    title: ["Old friends"],
    notes: ["Pots were standing on something long before anybody wrote it down"],
    alt: "Four antique vessels, each on a new saucer",
    front: true,
  },
];

export const MODELS = [
  {
    name: "Orlo",
    text: "The one it started with. It sits under a pot and has no further ambitions.",
    good: ["One saucer of lift", "Catches the drip", "Stays where it is put"],
    lead: "For a pot, and the ring it would have left.",
    best: "One plant you talk to",
  },
  {
    name: "Orlo Pro",
    text: "Two of them. The second is there in case the first one feels alone at the top.",
    good: ["Two saucers of lift", "A spare, already in place", "Twice as much edge"],
    lead: "The same thing, and then the same thing again.",
    best: "Plants with a view to defend",
  },
  {
    name: "Orlo Pro Max",
    text: "Three. Nobody has ever needed three. You can tell by looking at it.",
    good: ["Three saucers of lift", "Visible from the street", "Hard to knock over quietly"],
    lead: "A tower, technically. Mind the cat.",
    best: "Ferns with a podcast",
  },
];
