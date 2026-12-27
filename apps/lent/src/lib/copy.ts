// Every word of the story. Pottle Row, its people, its things and its register are invented, and so are all the figures.
// The figures agree with the pictures: the crowd is 1,053 things, one for every four of the 4,211 loans.

export const LOANS = 4211;

export const OPENING = {
  kicker: "Sixty years of borrowing on one street",
  title: "This is the Lent Register of Pottle Row, and it knows who has your ladder.",
};

/** The life of one pot: the year on the scale, and the line under the picture. */
export const LIFE: { year: number; text: string }[] = [
  {
    year: 1961,
    text: "In 1961 Ada Quillet of No. 9 bought *The Blue Casserole* with eleven weeks of egg money.",
  },
  {
    year: 1962,
    text: "She lent it to No. 12 for one evening. There was a christening, and the stew went well.",
  },
  {
    year: 1968,
    text: "For six years nobody says where it was. At No. 12 they had painted over the hook.",
  },
  { year: 1974, text: "It turned up at the street party with a chipped lid and somebody else’s initials." },
  { year: 1979, text: "Hector Loam at No. 31 swears it was in the oven when he moved in." },
  { year: 1986, text: "His sister carried it to No. 4, full of plums, and walked home without it." },
  { year: 1990, text: "Very few pots are stolen. They go back with something in them," },
  { year: 1990, text: "and the something goes back in something else." },
  { year: 1993, text: "By 1993 it stood on a high shelf at No. 22, where Cass Underhay kept it for best." },
];

export const LEDGER = {
  first: "The next spring Cass lent it to No. 9, “only till Sunday”.",
  second: "No. 9 is Ada Quillet’s house. She had borrowed her own pot.",
  row: "The entry in the register: 18 April, blue casserole, from No. 22 to No. 9, only till Sunday.",
};

export const AFTER_LEDGER = [
  "She wrote it down, as she wrote down everything, and on the Monday she took it back to No. 22.",
  "Every thing on the street has a route like this one: bought, lent, forgotten, found, lent again.",
  "Now and then one of them gets home. The register is there to say how.",
];

export const REST = [
  "The register holds 4,211 loans. Each one ties a thing to two front doors and a date.",
  "Read enough of it and you can tell who was on good terms, and what it cost them in teaspoons.",
];

export const CORKSCREW = {
  text: [
    "In 1971 Benno Thripp borrowed *The Good Corkscrew* from Isolde Pennywhit, for one bottle. She has not asked for it back. She mentions wine.",
  ],
  from: "Isolde Pennywhit",
  to: "Benno Thripp",
};

export const CHAIRS = {
  text: [
    "Ten years earlier, Wilf Tansley lent his lodger two deck chairs for a week of sun.",
    "They were put out on the front step that August and are there now. The step is thought to belong to the chairs.",
  ],
  from: "Wilf Tansley",
  to: "Moss Arkle",
};

export const DEALERS = {
  text: "Once a street runs on loans, somebody starts to lend what is not theirs.",
  pair: "Odile and Percy Marrack are married and live next door to each other, so that each can borrow from the other. What reached No. 14 by lunch had left No. 16 by dark. *The Red Wheelbarrow* went through both.",
};

export const BARROW = {
  owner: "Dora Fennimore",
  hands: [
    "Odile Marrack",
    "Percy Marrack",
    "Gil Hobday",
    "Nan Sorrel",
    "Rafe Ottery",
    "Winnie Clapp",
    "Cass Underhay",
  ],
  nobody: "Nobody",
  text: "Then for eleven months it stood in the top field, lent to no one. It filled with rain, and after that with a duck.",
  full: [
    "In 1988 the duck left. The wheelbarrow was rinsed, painted and wheeled home to Dora Fennimore,",
    "who had bought another one by then. She lent them both.",
  ],
};

export type Person = { name: string; at: string; note: string };
export const BORROWERS: Person[] = [
  { name: "Winnie Clapp", at: "No. 2", note: "Umbrellas, chiefly" },
  { name: "Rafe Ottery", at: "No. 8", note: "Always at supper time" },
  { name: "Ada Quillet", at: "No. 9", note: "Keeps the register, and is in it" },
  { name: "Nan Sorrel", at: "No. 11", note: "A cup of this, and the cup" },
  { name: "Odile Marrack", at: "No. 14", note: "From next door" },
  { name: "Percy Marrack", at: "No. 16", note: "From next door" },
  { name: "Isolde Pennywhit", at: "No. 17", note: "Glasses. Returns them polished" },
  { name: "Benno Thripp", at: "No. 20", note: "Anything loud" },
  { name: "Dora Fennimore", at: "No. 27", note: "Garden tools, after dark" },
  { name: "Gil Hobday", at: "No. 35", note: "Things he already owns" },
];
export const BETWEEN: Person[] = [
  { name: "Percy Marrack", at: "No. 16", note: "Lends what his wife has borrowed" },
  { name: "Moss Arkle", at: "No. 5a", note: "Knows somebody who has one" },
  { name: "Cass Underhay", at: "No. 22", note: "Has never asked whose it was" },
  { name: "The bench", at: "outside No. 20", note: "Leave it there, they will find it" },
  { name: "Odile Marrack", at: "No. 14", note: "Borrows what her husband has lent" },
];

export const PLACES: [string, number][] = [
  ["The cupboard under the stairs", 352],
  ["The shed, at the back", 296],
  ["On top of the wardrobe", 228],
  ["The boot of the car", 184],
  ["Somebody’s sister’s", 156],
  ["The loft, possibly", 132],
  ["Holding a door open", 112],
  ["The garden, all winter", 96],
  ["A different shed", 80],
  ["In use", 48],
];

export const CROWD = [
  "Most of the borrowing was done by the same few people.",
  "The register shows it as plainly as a ring on a table.",
  "These ten front doors account for half of everything lent.",
  "Then there are the go-betweens. Two loans in three went through one of these five, and not one of them kept a thing.",
  "Four loans in ten were last seen in one of these places.",
  "This is all of it. Every picture here stands for four loans.",
  "So far about one in a hundred has ended with the thing going home.",
  "The rest are not lost. Somebody is using them, or sitting on them, or has told the children they are heirlooms.",
  "Follow any one of them and you end up in a kitchen, being offered tea.",
];

export const OPEN = "The register is still open. People still knock, mostly about the ladder.";

export const END = {
  kicker: "The Lent Register",
  before: "A slow and honest record of the",
  words: ["hungry", "forgetful", "generous", "nosy", "sunburnt"],
  after: "people of Pottle Row.",
  rules: [
    "Ask first. Knocking counts as asking.",
    "Bring it back cleaner, or at least with something in it.",
    "If it breaks, say so on the doorstep, before the tea.",
    "After thirty years you may call it yours, but not in front of the owner.",
  ],
};

export const CHAPTERS = [
  { id: "casserole", label: "The Blue Casserole" },
  { id: "street", label: "The rest of the street" },
  { id: "loans", label: "4,211 loans" },
];
