import type { FigureName } from "@/figures/index.ts";
import type { ThingName } from "@/figures/things.ts";

/** A picture: a figure seen through its own window, on a wall of one colour. */
export type Shot = {
  figure: FigureName;
  view: [x: number, y: number, w: number, h: number];
  wall: string;
  floor?: string;
};

export type Link = { label: string; to: "/" | "/carrying/"; hash?: string };

export const COVERS = {
  lamp: { figure: "climber", view: [0, 30, 460, 420], wall: "#b99cff" },
  map: { figure: "lost", view: [20, 70, 580, 420], wall: "#ffb0d6" },
  corner: { figure: "warden", view: [40, 0, 440, 440], wall: "#8cc8ff" },
  wrap: { figure: "popper", view: [40, 70, 380, 380], wall: "#cdeb5a" },
  cup: { figure: "packer", view: [20, 130, 480, 400], wall: "#ffb0d6" },
  honk: { figure: "horns", view: [0, 0, 560, 440], wall: "#ffb22e" },
  house: { figure: "house", view: [1020, 170, 430, 420], wall: "#8cc8ff" },
  sprint: { figure: "runner", view: [40, 10, 560, 560], wall: "#ffb0d6" },
  piano: { figure: "piano", view: [500, -40, 380, 420], wall: "#b99cff" },
  plates: { figure: "plates", view: [30, 60, 380, 430], wall: "#cdeb5a" },
} satisfies Record<string, Shot>;
export type CoverName = keyof typeof COVERS;

export type Menu = { label: string; cover: CoverName; to: Link; links: Link[] };
const part = (label: string, hash: string): Link => ({ label, to: "/carrying/", hash });

export const MENUS: Menu[] = [
  {
    label: "Carrying",
    cover: "lamp",
    to: { label: "How we carry", to: "/carrying/" },
    links: [
      part("The look round", "look"),
      part("The wrapping", "wrap"),
      part("The stairs", "stairs"),
      part("The road", "road"),
      part("The corners", "corners"),
      part("The putting down", "down"),
    ],
  },
  {
    label: "The road",
    cover: "corner",
    to: { label: "See the road", to: "/", hash: "road" },
    links: [
      { label: "Four floors up", to: "/", hash: "stairs-card" },
      { label: "The wrong map", to: "/", hash: "map-card" },
      { label: "Thumbs and paper", to: "/", hash: "thumbs-card" },
      { label: "The last mile", to: "/", hash: "last-card" },
    ],
  },
  {
    label: "Notebook",
    cover: "cup",
    to: { label: "Read the notebook", to: "/", hash: "notebook" },
    links: [
      { label: "Counted twice", to: "/", hash: "counted" },
      { label: "What has been carried", to: "/", hash: "carried" },
      { label: "Where to find us", to: "/", hash: "depots" },
    ],
  },
];

export const TO_DEPOTS: Link = { label: "Depots", to: "/", hash: "depots" };
export const MORE: { label: string; cover: CoverName; to: Link }[] = [
  { label: "Notebook", cover: "honk", to: { label: "Notebook", to: "/", hash: "notebook" } },
  { label: "Counted", cover: "piano", to: { label: "Counted", to: "/", hash: "counted" } },
  { label: "Depots", cover: "house", to: TO_DEPOTS },
];

export type Card = {
  id: string;
  title: string;
  text: string;
  link: Link;
  colour: string;
};
export const CARDS: Record<"stairs" | "map" | "thumbs" | "last", Card> = {
  stairs: {
    id: "stairs-card",
    title: "It starts upstairs.",
    text: "Your lamp lives on the fourth floor and the lift has been resting since March. We send a goat. She takes the outside of the building, because the inside has a pram in it, and she is down again before the kettle has boiled.",
    link: part("The stairs", "stairs"),
    colour: "#ff5b3a",
  },
  map: {
    id: "map-card",
    title: "Then we get lost.",
    text: "Only a little, and always early on, while everybody is still fresh. The map was drawn by someone who had been told about the area. After the second bridge we fold it up and ask a postman.",
    link: part("The road", "road"),
    colour: "#cdeb5a",
  },
  thumbs: {
    id: "thumbs-card",
    title: "One bear pops.",
    text: "Forty metres of bubble wrap go round your glasses, and one length goes to the bear. We tried not giving him any. This is cheaper, and he has not sat on a box since. You will hear him about a street before you see him.",
    link: part("The wrapping", "wrap"),
    colour: "#8cc8ff",
  },
  last: {
    id: "last-card",
    title: "Somebody runs.",
    text: "On the last mile a hare goes ahead with your overnight case, to open the windows and find out which switch is the hall. When the rest of us come up the path there is a light on, and it already looks like yours.",
    link: part("The putting down", "down"),
    colour: "#b99cff",
  },
};

export const COUNTED = [
  {
    figure: "28",
    text: "shoes, for fourteen movers. The cat came with a sofa and does not count herself.",
    thing: "clock",
    card: "#ffffff",
  },
  {
    figure: "3 km/h",
    text: "with a piano, on the flat. Downhill is a different conversation.",
    thing: "globe",
    card: "#8cc8ff",
  },
  {
    figure: "0",
    text: "vans. We did look at one. It had nowhere to put a goose.",
    thing: "keys",
    card: "#ffb0d6",
  },
] satisfies { figure: string; text: string; thing: ThingName; card: string }[];

export const NOTES: { title: string; tags: string[]; cover: CoverName; to: Link }[] = [
  {
    title: "The good cup goes last, and it goes by hand",
    tags: ["Wrapping", "Moles"],
    cover: "cup",
    to: part("", "wrap"),
  },
  {
    title: "What a goose is for, and other questions about corners",
    tags: ["Corners"],
    cover: "honk",
    to: part("", "corners"),
  },
  {
    title: "A piano has one good side. Find it first",
    tags: ["Heavy", "Bears"],
    cover: "piano",
    to: part("", "stairs"),
  },
  {
    title: "Eleven plates up: notes on not looking down",
    tags: ["Balance"],
    cover: "plates",
    to: part("", "down"),
  },
];

export const CARRIED: { label: string; thing: ThingName }[][] = [
  [
    { label: "A lamp nobody likes", thing: "lamp" },
    { label: "The whistling kettle", thing: "kettle" },
    { label: "Clock, still going", thing: "clock" },
    { label: "Rubber plant", thing: "plant" },
    { label: "Gerald", thing: "fish" },
  ],
  [
    { label: "Box marked MISC", thing: "crate" },
    { label: "The chair for clothes", thing: "chair" },
    { label: "Globe with two Germanies", thing: "globe" },
    { label: "Keys to somewhere", thing: "keys" },
  ],
  [
    { label: "A cactus, by the pot", thing: "cactus" },
    { label: "One library book", thing: "book" },
    { label: "Bath, run", thing: "bath" },
    { label: "Another lamp", thing: "lamp" },
  ],
];

export const STAGES: {
  id: string;
  name: string;
  title: string;
  text: string;
  cover: CoverName;
}[] = [
  {
    id: "look",
    name: "Look",
    title: "The look round",
    text: "Two of us come on a weekday and open every cupboard. We do not write anything down. We want to know how it all sits, what is on top of what, and which drawer you hope we will not mention.",
    cover: "map",
  },
  {
    id: "wrap",
    name: "Wrap",
    title: "The wrapping",
    text: "A mole wraps. Moles have good hands and no interest in your letters. Glass goes in lime paper, books go in twos, and whatever you drank from this morning stays out until the very end.",
    cover: "cup",
  },
  {
    id: "stairs",
    name: "Stairs",
    title: "The stairs",
    text: "Heavy things go down first, while the bears are in a good mood. Tall things go out of the window with the goat. The banister is wrapped too. It isn't coming, but it will be here when we have gone.",
    cover: "lamp",
  },
  {
    id: "road",
    name: "Road",
    title: "The road",
    text: "We walk in the order things will be wanted: beds in front, then the kettle, then the rest. Anyone from your side may walk along. Most people start at the back and are carrying something by noon.",
    cover: "sprint",
  },
  {
    id: "corners",
    name: "Corners",
    title: "The corners",
    text: "A sofa is longer than most corners. A badger stands in the middle with a sign, two geese let the street know, and for about a minute nothing else in the neighbourhood matters.",
    cover: "corner",
  },
  {
    id: "down",
    name: "Down",
    title: "The putting down",
    text: "Everything goes back the way it was, including the pile on the chair. Then we have tea out of the good cup, to check it, and walk home with empty hands, which feels very strange until about the bridge.",
    cover: "house",
  },
];

export const DEPOTS = [
  {
    place: "Upper Hobble",
    lines: ["The old tram shed, behind the laundry", "In from first light, out until supper"],
  },
  { place: "Nether Hobble", lines: ["Eleven steps down, mind the piano", "Thursdays, and most other days"] },
];
