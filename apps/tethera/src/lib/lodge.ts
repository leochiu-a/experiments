import type { PictureName } from "./pictures";

// Everything the lodge says about itself. It does not exist: a rest house for the sheep that people count
// when they cannot sleep. "Yan, tan, tethera" is how shepherds in the north of England counted to three.

export const NUMBERS = ["Yan", "Tan", "Tethera", "Methera", "Pip", "Sethera", "Lethera", "Hovera", "Dovera"];

export const PLACES: { minutes: string; by: string; to: string; picture: PictureName }[] = [
  { minutes: "3", by: "at a trot to", to: "the seven stones", picture: "stones" },
  { minutes: "1", by: "downhill to", to: "the dew pond", picture: "pond" },
  { minutes: "9", by: "in single file to", to: "the spruce wood", picture: "ridge" },
  { minutes: "2", by: "if nobody stops to eat to", to: "the lantern path", picture: "gate" },
  { minutes: "12", by: "and one short leap to", to: "the stile", picture: "meadow" },
];

/** On the map: name, note, and where, in parts of the map. */
export const PINS: { name: string; note?: string; x: number; y: number; side: "left" | "right" | "over" }[] =
  [
    { name: "The spruce wood", x: 9, y: 11, side: "right" },
    { name: "Seven stones", note: "or eight", x: 29, y: 33, side: "over" },
    { name: "Dew pond", x: 51, y: 37, side: "right" },
    { name: "The stile", x: 55, y: 57, side: "right" },
    { name: "Lantern path", x: 24, y: 63, side: "left" },
    { name: "Somebody's pillow", note: "4 h", x: 90, y: 79, side: "left" },
  ];

export const CARDS: { title: string; text: string; picture: PictureName; tilt: number; rise: number }[] = [
  {
    title: "The warm pool",
    text: "Round, chest deep, and never hurried. A fleece takes until morning to dry, so nobody who has been in is asked to jump again that night.",
    picture: "bath",
    tilt: 5,
    rise: 55,
  },
  {
    title: "Breakfast at any hour",
    text: "Porridge, seeded bread and hay cut on the south side. The table is laid when the first guest comes home and cleared when the last one has stopped chewing.",
    picture: "table",
    tilt: -4,
    rise: -30,
  },
  {
    title: "The wool loft",
    text: "Every ball on the shelves was shorn on a named night. The grey ones are from before exams.",
    picture: "loft",
    tilt: 7,
    rise: 60,
  },
  {
    title: "A round room for talk",
    text: "One bench, one fire, no first or last seat. It was built this way so that sitting down could not be mistaken for a count.",
    picture: "hearth",
    tilt: -6,
    rise: -40,
  },
  {
    title: "Holes for lambs",
    text: "Five round beds in a wall. Lambs are not counted until their second winter; until then they come along to watch.",
    picture: "bunks",
    tilt: 4,
    rise: 45,
  },
  {
    title: "The fire on the hill",
    text: "Lit when a whole house down in the valley has fallen asleep at once. It happens about twice a year.",
    picture: "fire",
    tilt: -7,
    rise: -50,
  },
  {
    title: "The mark",
    text: "Three strokes and one across: yan, tan, tethera, and the gate shut behind them. It is stitched into every blanket.",
    picture: "felt",
    tilt: 3,
    rise: 25,
  },
];

export const YEAR = [
  ["Counting out", "at dusk"],
  ["First house asleep", "about eleven"],
  ["Last one home", "before the birds"],
];

export const ROOMS: {
  id: string;
  name: string;
  size: string;
  note: string;
  tags: string[];
  text: string;
  pictures: PictureName[];
}[] = [
  {
    id: "yan",
    name: "Yan",
    size: "14",
    note: "One sheep, lying across the bed",
    tags: ["for one", "window seat", "faces west", "hay on request", "no fence"],
    text: "A small room for a sheep who has been first over the stile all week and would like to be last at something.",
    pictures: ["yan", "yan2"],
  },
  {
    id: "tan",
    name: "Tan",
    size: "21",
    note: "Two sheep, or one and a coat",
    tags: ["for two", "stone bath", "arched windows", "candles", "one shared blanket"],
    text: "Two who jump one after the other get to know each other's backs very well. Here they may face the same way.",
    pictures: ["tan", "tan2"],
  },
  {
    id: "methera",
    name: "Methera",
    size: "33",
    note: "Four sheep and a ladder",
    tags: ["for four", "upper bunk", "round window", "boarded in larch", "dark by eight"],
    text: "The ladder is short and has been tried by every guest. All of them got up it; the lodge keeps a longer one for getting down.",
    pictures: ["methera", "methera2"],
  },
  {
    id: "pip",
    name: "Pip",
    size: "52",
    note: "Five sheep and their quarrels",
    tags: ["for five", "stove", "stone walls", "door to the roof garden", "five separate rugs"],
    text: "The largest room, under the grass of the roof. In summer the neighbours upstairs can be heard eating it.",
    pictures: ["pip", "pip2"],
  },
];

export const FIGURES = {
  since: ["No count", "without rest"],
  data: [
    ["Jumps in a night, at most", "300"],
    ["Then off duty for", "3 days"],
    ["Fences climbed for show", "none"],
    ["Guests who fell asleep first", "from 30%"],
  ],
  forecast: [
    ["A sleeper needs", "≈ 47 sheep"],
    ["A worried sleeper needs", "≈ 212"],
  ],
  more: [
    "Three meals and a second breakfast for everybody who has jumped that night",
    "The lodge is open all the year round, because so is not sleeping",
    "Nobody here will ask you what comes after dovera",
  ],
};

export const SEASONS = {
  summer:
    "In summer the wool comes off, the jumps grow longer, and whole families go up on the crag in the evening to see who is still awake.",
  winter:
    "In winter nobody jumps very high. They go over the stile like clouds, one at a time, and people sleep longer for it.",
};

export const COUNTS = [
  ["40+", "winters without losing one, or without noticing"],
  ["2", "gates, both of them left open"],
  ["33", "rooms round one yard"],
  ["7", "stones, on most evenings"],
];

export const QUESTIONS = [
  [
    "Do the sheep know they are being counted?",
    "Yes. They say it feels like a hand passed quickly over the back.",
  ],
  ["What happens if I lose count?", "Begin again at yan. The sheep have already gone round and do not mind."],
  [
    "Can I stay here myself?",
    "The lodge is made up, and so is its guest book. You may stay as long as this page is open.",
  ],
  [
    "Why three, and not a hundred?",
    "Because by three most of the work is done. The rest are there to keep them company.",
  ],
  [
    "Is anybody ever counted twice?",
    "The one with the dark face, often. It walks round behind the wall and enjoys it.",
  ],
  ["Do black sheep count?", "Twice, on Thursdays."],
  ["Who keeps the lodge?", "A keeper who has not been able to sleep since the day it opened."],
  ["What do they do when everybody is asleep?", "They stand very still and count people."],
  ["May I bring a dog?", "Only one who has retired."],
];

export const GALLERY: { picture: PictureName; alt: string }[] = [
  {
    picture: "meadow",
    alt: "The lodge at dusk, a ring of stepped timber terraces, with sheep grazing in front of it",
  },
  { picture: "night", alt: "The lodge at night from the hill, its windows lit round the yard and the pond" },
  {
    picture: "ridge",
    alt: "The outside of the ring seen from above the spruce wood, grass growing on the roofs",
  },
  { picture: "gate", alt: "The path with lanterns that leads through the gap in the ring" },
  { picture: "above", alt: "The ring from straight above: terraces, yard and round pond" },
];
