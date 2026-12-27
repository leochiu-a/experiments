// The words, shared by the drawings and by the transcript that screen readers get. No drawing here.

export type Chapter = {
  title: string;
  minutes: string;
  /** The two colours of its ground. */
  ground: [string, string];
  ready: boolean;
};

export const CHAPTERS: Chapter[] = [
  { title: "Wrong Way Up", minutes: "7 pages", ground: ["#58c7a2", "#ffcf4a"], ready: true },
  { title: "The Borrowed Lamp", minutes: "still in pencil", ground: ["#8a6cf0", "#ff8b97"], ready: false },
  { title: "Some Length of Worm", minutes: "still in pencil", ground: ["#ff8b97", "#ffcf4a"], ready: false },
  { title: "Exact Change Only", minutes: "still in pencil", ground: ["#ff7f50", "#58c7a2"], ready: false },
  { title: "Low Moon", minutes: "still in pencil", ground: ["#7d90ff", "#8fd8ff"], ready: false },
];

export const chapterName = (i: number) => `${i + 1}. ${CHAPTERS[i].title}`;

export type Panel = {
  /** What is seen, for those who cannot see it. */
  alt: string;
  /** Captions, speech and noises, in reading order. */
  words?: string[];
};

/** Chapter one, page by page. */
export const PAGES: Panel[][] = [
  [
    { alt: "Dot, a star-nosed mole in a hard hat, very close.", words: ["My nose is a star."] },
    { alt: "Morris the worm, in a bowler hat, unmoved.", words: ["It is a nose."] },
    {
      alt: "Dot's bedroom, a round hole deep in the soil, with drawings of stars pinned to the wall. Morris leans in through the ceiling.",
      words: ["Under Tansy Hill, a Tuesday."],
    },
  ],
  [
    { alt: "An old field guide, open at a page of stars.", words: ["Stars. Mostly found overhead."] },
    { alt: "Dot looks up at once and hits the ceiling with her hat.", words: ["Bonk"] },
    { alt: "Her great pink hand, pointing.", words: ["Then I'll dig up."] },
    { alt: "Morris closes his eyes.", words: ["Moles dig down, Dot."] },
  ],
  [{ alt: "Dot tears upwards through the soil. Stones and earth fly out of the page.", words: ["Skrrrt"] }],
  [
    {
      alt: "The hill cut open: a shaft climbs past a boot, a teapot, a fish bone and a great many spoons.",
      words: ["Past the lost spoons."],
    },
    { alt: "A stag beetle with a lantern bars the way.", words: ["Toll."] },
    { alt: "Dot's hand, with a large yellow button in it.", words: ["It's my best button."] },
  ],
  [
    { alt: "A drop falls from a root.", words: ["Plink"] },
    { alt: "Morris hangs down the shaft, stretched thin.", words: ["That's all of me."] },
    { alt: "Dot pushes at the ceiling with both hands. It cracks.", words: ["Nnnngh"] },
    { alt: "Darkness, and a small hole in it in the shape of a star. Light comes in." },
  ],
  [
    {
      alt: "In full colour: Dot bursts out of the hill into a blue night under an enormous moon.",
      words: ["Oh."],
    },
  ],
  [
    {
      alt: "The three of them sit on the hill under the stars. In the brightest figure of stars there is a gap.",
      words: ["There's one missing."],
    },
    { alt: "Dot holds her nose with both hands.", words: ["Do they want it back?"] },
    { alt: "Morris and Mrs Klopp look at each other.", words: ["Nobody say anything."] },
  ],
];
