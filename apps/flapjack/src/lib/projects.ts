// The work: ten boards that were never built, for ten clients who do not exist.
// The first eight are on the home page.

export const KINDS = ["Transport", "Shopfront", "Indoors", "Scoreboard", "Product", "Campaign"] as const;
export type Kind = (typeof KINDS)[number];

export type Project = {
  slug: string;
  name: string;
  kinds: Kind[];
  text: string;
  facts: string[];
  /** Colours of the moving picture: the lit side of a disc, its back, and what stands behind. */
  film: [string, string, string];
  /** Which way the discs of the moving picture go. */
  dance: 0 | 1 | 2 | 3;
  /** The strip: photographs by number, 0 for the moving picture. */
  strip: number[];
  /** Of the photographs, those that stand upright. */
  tall: number[];
};

export const PROJECTS: Project[] = [
  {
    slug: "slow-tide",
    name: "Slow Tide Ferries",
    kinds: ["Transport", "Indoors"],
    text: "A ferry company with four boats and no hurry. We gave the terminal one long board that can only be read at walking pace, and a gate tower that waves you aboard. Nobody has missed a boat since. Nobody has caught one either.",
    facts: ["3,072 discs", "One terminal", "Salt-proof paint"],
    film: ["#f0a23a", "#0a2a2c", "#1d6a69"],
    dance: 0,
    strip: [0, 1, 2, 3, 4],
    tall: [2, 4],
  },
  {
    slug: "rye-and-shine",
    name: "Rye & Shine",
    kinds: ["Shopfront", "Campaign"],
    text: "A bakery that sells out by nine wanted a sign that could say so nicely. The board in the window counts loaves, not hours. When the last one goes it turns itself over, one disc at a time, and takes a nap until four.",
    facts: ["900 discs", "One window", "Wired to the oven"],
    film: ["#ffd84d", "#3a1c10", "#c8622c"],
    dance: 1,
    strip: [1, 2, 0, 3, 4],
    tall: [1, 4],
  },
  {
    slug: "quiet-please",
    name: "Quiet, Please",
    kinds: ["Indoors", "Product"],
    text: "Flip-dots click. A night library asked us for a board that does not. Felt behind every disc, a slower magnet, and an owl that blinks when the reading room gets above a whisper. It is the quietest thing we have ever made, and it judges you.",
    facts: ["3,072 discs", "18 decibels", "One owl"],
    film: ["#d9f08a", "#0d2418", "#234c36"],
    dance: 2,
    strip: [1, 3, 2, 0, 4],
    tall: [3],
  },
  {
    slug: "the-big-dark",
    name: "The Big Dark",
    kinds: ["Indoors", "Campaign"],
    text: "A planetarium needs its lobby dark. A lit screen would ruin the first ten minutes of every show, so the column in the hall is all paint and no light: it catches what the exit signs leave over and tells you which planet is up.",
    facts: ["7,920 discs", "Round, all the way", "No lamps at all"],
    film: ["#f2efe6", "#0c1034", "#1c2470"],
    dance: 3,
    strip: [1, 2, 0, 3, 4],
    tall: [1, 3, 4],
  },
  {
    slug: "cold-feet",
    name: "Cold Feet",
    kinds: ["Scoreboard", "Campaign", "Product"],
    text: "An ice rink with a team that draws a lot. We built the scoreboard, then forty small ones for the kitchens of people who could not come. They all flip together, a second after the goal, which is how the whole town came to groan as one.",
    facts: ["40 kitchens", "Works at minus nine", "One second late"],
    film: ["#ff4a3d", "#e9f4f8", "#9fcfe2"],
    dance: 0,
    strip: [1, 0, 2, 3, 4],
    tall: [2],
  },
  {
    slug: "spin-cycle",
    name: "Spin Cycle",
    kinds: ["Shopfront", "Campaign", "Indoors"],
    text: "A launderette where nobody hears the bell. Each drum has a disc the size of a plate; when the wash is done it turns pink. Above them a board keeps count of the socks that went in as pairs. The gap is now a matter of public record.",
    facts: ["22 drums", "One sock missing", "Pink, on purpose"],
    film: ["#ff8fc0", "#1c3fb8", "#f6b8d4"],
    dance: 1,
    strip: [1, 2, 3, 0, 4],
    tall: [1, 2, 4],
  },
  {
    slug: "leek-week",
    name: "Leek Week",
    kinds: ["Product", "Campaign"],
    text: "An allotment society wanted fewer arguments about rain. The box on the gate answers one question, watering or no watering, and shows a leek when the committee has gone home. We shipped sixty in cardboard. Three have been entered in the show.",
    facts: ["60 boxes", "Sun-powered", "Slug-tested"],
    film: ["#eaf2d0", "#1f5a22", "#7fb23f"],
    dance: 2,
    strip: [2, 1, 3, 0, 4],
    tall: [2],
  },
  {
    slug: "fm-nowhere",
    name: "FM Nowhere",
    kinds: ["Indoors", "Product"],
    text: "A radio station with nine listeners and a very good mast. The board on the studio wall draws the sound as it goes out, so the host can see that someone, somewhere, is being played to. We tuned the discs to the bass. They dance worse than you would hope.",
    facts: ["7,920 discs", "Nine listeners", "Mono"],
    film: ["#ff6a1f", "#0b0b0d", "#2a2a2e"],
    dance: 3,
    strip: [2, 1, 0, 3, 4],
    tall: [2, 3, 4],
  },
  {
    slug: "zugzwang",
    name: "Zugzwang",
    kinds: ["Scoreboard", "Indoors"],
    text: "A chess club plays by post. One game has been going since spring and the members like to look at it. The board on the wall holds the position and, underneath, whose turn it is to feel uneasy.",
    facts: ["3,072 discs", "Two moves a month", "Black is worse"],
    film: ["#f5f2ea", "#111112", "#b9b4a8"],
    dance: 0,
    strip: [1, 2, 3, 0, 4],
    tall: [1, 3],
  },
  {
    slug: "drizzle",
    name: "Drizzle",
    kinds: ["Shopfront", "Product", "Campaign"],
    text: "A shop that lends umbrellas and mostly gets them back. The board outside says how many are left and leaves the rest to you. On dry days it practises.",
    facts: ["212 umbrellas", "Opens when it rains", "Returns, mostly"],
    film: ["#ffe04a", "#1636c9", "#2f55f0"],
    dance: 1,
    strip: [1, 2, 0, 3, 4],
    tall: [1],
  },
];

export const projectOf = (slug: string) => PROJECTS.find((project) => project.slug === slug);
/** Alt text for a photograph of a project. */
export const ALTS: Record<string, string[]> = {
  "slow-tide": [
    "A long departures board on a teal wall above a bench",
    "A small board showing a sailing boat",
    "Discs up close, turning in waves",
    "A round column of discs that reads Gate 4",
  ],
  "rye-and-shine": [
    "A small board showing a loaf",
    "A board on an orange wall that reads Rye now",
    "Three cartons printed with a loaf of dots",
    "A yellow poster of a loaf in dots",
  ],
  "quiet-please": [
    "A board on a green wall that reads Shhh",
    "Discs up close, making an owl",
    "A small board showing an owl",
    "Stacks of loose painted discs",
  ],
  "the-big-dark": [
    "A tall round column of discs in a dark hall",
    "A board on a blue wall with a ringed planet",
    "One large cream disc on its spindle",
    "A cream poster of a ringed planet in dots",
  ],
  "cold-feet": [
    "A scoreboard on a pale blue wall: home 3, away 3",
    "A small red board showing an ice skate",
    "Red discs up close",
    "Cartons printed with a skate of dots",
  ],
  "spin-cycle": [
    "A small pink board showing a sock",
    "A pink poster of a sock in dots",
    "A board on a pink wall that reads Mind the sock",
    "One large pink disc on its spindle",
  ],
  "leek-week": [
    "Cartons printed with a leek of dots",
    "A small board showing a leek",
    "A board on a green wall that says no watering",
    "Discs up close, making a leek",
  ],
  "fm-nowhere": [
    "Orange discs up close, making a radio mast",
    "A small orange board showing a radio mast",
    "A round column that reads On air",
    "An orange poster of a radio mast in dots",
  ],
  zugzwang: [
    "A small board showing a chess knight",
    "A board on a grey wall that reads Black to move",
    "One large cream disc on its spindle",
    "Discs up close, making a knight",
  ],
  drizzle: [
    "A small blue board showing an umbrella",
    "Yellow cartons printed with an umbrella of dots",
    "Yellow discs up close",
    "A board on a blue wall that reads Take one",
  ],
};
