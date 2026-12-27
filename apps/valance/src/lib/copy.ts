// Every word on the site. Valance, its railway, its stops and its cat are invented; it sells nothing.

export type To = { label: string; to: "/" | "/signal/"; hash?: string };

export type Entry = To & { text: string; img: string };
export const MENUS: { label: string; entries: Entry[] }[] = [
  {
    label: "The line",
    entries: [
      {
        label: "All the stops",
        to: "/",
        hash: "stops",
        img: "floor",
        text: "Twenty places a train can wait between the wall and the rug.",
      },
      {
        label: "Laying it out",
        to: "/",
        hash: "size",
        img: "loop",
        text: "One loop, one shed, or the whole floor and an apology.",
      },
      {
        label: "The yard office",
        to: "/",
        hash: "office",
        img: "shed",
        text: "What we do all evening, seen from the bedsprings.",
      },
      {
        label: "Who does what",
        to: "/",
        hash: "posts",
        img: "buffers",
        text: "Four posts. Three of them are filled.",
      },
    ],
  },
  {
    label: "Posts",
    entries: [
      {
        label: "At the signal",
        to: "/signal/",
        img: "signal",
        text: "The post beside the far leg, where every train is looked at twice.",
      },
      {
        label: "Questions",
        to: "/",
        hash: "questions",
        img: "tunnel",
        text: "Asked through the gap, answered in chalk.",
      },
    ],
  },
  {
    label: "Tonight",
    entries: [
      {
        label: "How late?",
        to: "/",
        hash: "late",
        img: "night",
        text: "Count your marbles and we will say when the train gets in.",
      },
      {
        label: "Write a ticket",
        to: "/",
        hash: "ticket",
        img: "shed",
        text: "It is good for one journey and any amount of dust.",
      },
    ],
  },
];

export const SAID = [
  "There is a railway under the bed. It has never once run on time.",
  "So we lie down with a torch and count every wheel on the floor…",
  "until the whole evening fits in one timetable.",
];

export const STOPS = [
  "Skirting",
  "Rug End",
  "Left Slipper",
  "Odd Sock",
  "Sockets",
  "Radiator",
  "Marble Drop",
  "Button Halt",
  "Splinter",
  "Dust Central",
  "Cat’s Elbow",
  "Cold Patch",
  "Bookend",
  "Nail Head",
  "Cotton Wharf",
  "Lamp Cord",
  "Far Leg",
  "Near Leg",
  "Penny",
  "Underdrawer",
];

export const SIZES: { mark: string; title: string; text: string; img: string; alt: string; link: To }[] = [
  {
    mark: "01 one loop",
    title: "It goes round",
    text: "An oval on the rug and a single engine. Nobody is ever lost, because nobody ever leaves. Up in ten minutes, down by bedtime.",
    img: "loop",
    alt: "A toy train on an oval of track on a red rug, seen from above",
    link: { label: "Is it late?", to: "/", hash: "late" },
  },
  {
    mark: "02 a loop and a shed",
    title: "It has somewhere to be",
    text: "Three roads, a shoebox with doors cut in it and a second engine to be jealous of the first. Now there is a queue.",
    img: "shed",
    alt: "Two toy engines looking out of a shoebox shed onto curved track",
    link: { label: "Meet the signal", to: "/signal/" },
  },
  {
    mark: "03 the whole floor",
    title: "It has got out of hand",
    text: "Every plank has a line on it and the slippers have been moved to the landing. You will want an office. That is us.",
    img: "floor",
    alt: "Rows of toy wagons and engines filling a wooden floor, seen from above",
    link: { label: "See the office", to: "/", hash: "office" },
  },
];

export const STEPS = [
  {
    title: "We stop everything",
    text: "Nothing passes the far leg until somebody has looked along the line. Marbles roll. Marbles do not whistle.",
  },
  {
    title: "We find it a road",
    text: "Three doors in the shoebox, one of them empty. The chalk says which. If the chalk is gone, the cat has been.",
  },
  {
    title: "We mind the others",
    text: "While you watched that one, four more moved. We keep a finger on each until we run out of fingers.",
  },
  {
    title: "We wave it off",
    text: "Lamp up, points over, away round the bend. Then we write down the time, which is wrong, and start again.",
  },
];

export const POSTS: { tab: string; title: string; text: string; img: string; link: To }[] = [
  {
    tab: "At the signal",
    title: "One arm, two answers",
    text: "Up means go. Down means wait. Halfway means the elastic has perished, and the driver should use their own judgement and a low gear.",
    img: "signal",
    link: { label: "Go and see", to: "/signal/" },
  },
  {
    tab: "In the shed",
    title: "Everybody gets wound up here",
    text: "Eleven turns of the key for an engine, nine if it is only going to Penny. Past twelve it will not stop at anything, the wall included.",
    img: "shed",
    link: { label: "Watch the yard", to: "/", hash: "office" },
  },
  {
    tab: "At the buffers",
    title: "Where the line gives up",
    text: "Two matches and a stub of red pencil hold back the whole of the evening traffic. They are inspected by driving into them.",
    img: "buffers",
    link: { label: "Ask about it", to: "/", hash: "questions" },
  },
  {
    tab: "Under the books",
    title: "A tunnel is a promise",
    text: "What goes in at the atlas comes out at the cookery. We have checked this with a ruler, a torch and, on one bad night, a coat hanger.",
    img: "tunnel",
    link: { label: "Write a ticket", to: "/", hash: "ticket" },
  },
];

export const KIT = ["Torch", "Chalk", "Ruler", "Whistle", "String"];

export const QUOTE = {
  text: "I have lain down on the main line eleven times. Each time they lit a lamp, stopped the express and waited for me to finish.",
  by: "The cat",
  post: "Fourth post, never applied",
};

export const QUESTIONS: { tab: string; list: [string, string][] }[] = [
  {
    tab: "The railway",
    list: [
      [
        "What does Valance do?",
        "We are the yard office for the railway under one particular bed. We hold trains, find them a road, and tell everybody it will be about ten minutes.",
      ],
      [
        "Why under the bed?",
        "It is dark by six, the weather is mild and nobody steps on the points. The ceiling is low, but so are the passengers.",
      ],
      [
        "Is it a real company?",
        "No. There is nothing to buy, nobody to ring, and the numbers are made up by the page you are reading.",
      ],
      ["Who drives?", "A spring does. The driver leans out of the window and takes the credit."],
    ],
  },
  {
    tab: "The cat",
    list: [
      [
        "Is the cat dangerous?",
        "To timetables. She has never derailed anything on purpose, which is what she would say.",
      ],
      ["Can the line go round her?", "It did, in March. She moved."],
      ["Does she have a ticket?", "She has eaten several."],
    ],
  },
  {
    tab: "Dust",
    list: [
      ["How much dust is too much?", "When the wagons leave a wake. Below that it is scenery."],
      ["What are the grey things by the far leg?", "Residents."],
      ["Do you sweep?", "Once, before the opening. We lost a bridge and a very good button."],
    ],
  },
  {
    tab: "Lost property",
    list: [
      ["I have lost a marble.", "It is at Marble Drop. They all are. Bring a spoon."],
      ["Did you find one sock?", "Only ever one."],
      [
        "What happens to things nobody claims?",
        "After a month they are given a wheel at each corner and put to work.",
      ],
    ],
  },
];

export const SIGNAL = {
  lead: "Beside the far leg there is one post with one arm on it, and nothing on this floor moves without asking it first.",
  trouble: [
    [
      "Everyone arrives at once",
      "Four trains leave four stops at a quarter to seven, because that is when supper is and they all want to be home.",
    ],
    [
      "Nobody can see",
      "The nearest lamp is on the landing. A driver knows the next plank and takes the one after it on trust.",
    ],
    [
      "Things roll",
      "The floor slopes to the window by the thickness of a playing card. A marble finds that out before you do.",
    ],
    ["The cat", "See the cat."],
  ] as [string, string][],
  ways: [
    {
      title: "Look along the floor",
      text: "Cheek on the boards, one eye shut. From down there a marble is a boulder and a splinter is a hill. Anything taller than a sleeper gets the arm put down in front of it.",
      img: "signal",
      alt: "The signal with its arm lowered, trains waiting behind it",
    },
    {
      title: "Listen at the tunnel",
      text: "Put an ear to the cookery book. An engine under there hums; two engines argue. If it is quiet, count to twenty, because it may only be the spring running out.",
      img: "tunnel",
      alt: "A red engine coming out from under a stack of books, past a glass marble",
    },
    {
      title: "Hold the line at the pencil",
      text: "When there is no road free we send them to the buffers to think. It takes the weight off the main line and it teaches the wagons patience.",
      img: "buffers",
      alt: "A yellow wagon full of sugar lumps standing against red buffers",
    },
  ],
  whistles: [
    ["1", "Long whistle. I am here and I would like to be elsewhere."],
    ["2", "Short ones. Thank you, going now."],
    ["∞", "The key has stuck. Please lift me off the track."],
  ] as [string, string][],
  rules: [
    [
      "Lamp first",
      "Light the lamp before you move the arm. In the dark they are only guessing which way you mean.",
    ],
    [
      "Never wave",
      "An arm goes up or it goes down. Waving is for the last wagon, and only if you know somebody on it.",
    ],
    ["Two looks", "Once along the rail and once at the cat."],
    ["Write it down", "Chalk, on the inside of the bed frame. The ink one came through the sheet."],
  ] as [string, string][],
};
