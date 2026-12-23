export const SERVICES = [
  {
    slug: "boards",
    name: "Boards",
    list: ["Departure boards", "Scoreboards", "Shop windows", "Columns", "Kitchen boards", "Boards for owls"],
    title: "Boards that turn heads and discs.",
    tags: ["Drawing", "Building", "Hanging"],
    lead: "We build boards that hold still until there is something to say.",
    small: "No glow. No refresh rate. No update tonight.",
    aside: "Metal discs, one magnet each, black on one side and any colour you like on the other.",
  },
  {
    slug: "words",
    name: "Words",
    list: [
      "Alphabets",
      "What it says",
      "What it says next",
      "Pauses",
      "Small drawings",
      "Apologies",
      "Translations",
    ],
    title: "Letters made of forty dots.",
    tags: ["Alphabets", "Writing", "Timing"],
    lead: "We draw letters small enough to matter and write lines short enough to flip.",
    small: "Seven dots high. No room for adjectives.",
    aside: "A board is mostly waiting. We write the waiting too.",
  },
  {
    slug: "upkeep",
    name: "Upkeep",
    list: [
      "Oiling",
      "Repainting",
      "Lost discs",
      "Night calls",
      "Moving house",
      "Listening for clicks",
      "Retirement",
    ],
    title: "Someone to call when one disc sticks.",
    tags: ["Oiling", "Paint", "Visits"],
    lead: "We come round twice a year with a small brush and a good ear.",
    small: "One disc always sticks. It is never the same one.",
    aside: "Everything unscrews. Everything can be painted again.",
  },
];
export const serviceOf = (slug: string) => SERVICES.find((service) => service.slug === slug);

export const STEPS = [
  {
    name: "Listen",
    note: "Where we stand about",
    list: ["A day on the spot", "Counting who looks up", "One bad idea each"],
    text: "We come and stand where the board will hang. We count who looks up, how far away they are and whether they are carrying something.",
  },
  {
    name: "Draw",
    note: "Where dots go in rows",
    list: ["Size and distance", "An alphabet", "What it says first"],
    text: "Dots on squared paper, at full size, pinned to your wall for a week. If nobody complains it is too small.",
  },
  {
    name: "Flip",
    note: "Where it starts to click",
    list: ["Paint", "Magnets", "Ten thousand turns"],
    text: "Discs are cut, painted and hung. Each board turns over ten thousand times in the workshop before it turns over for you.",
  },
  {
    name: "Hang",
    note: "Where we let go",
    list: ["Ladders", "A key", "A small brush"],
    text: "We put it up, hand you the key and stay for the first message. It is usually a rude one.",
  },
];
