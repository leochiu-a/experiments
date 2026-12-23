import sizes from "./sizes.json" with { type: "json" };

export type CollectionId = "border" | "lawn" | "pond" | "compost" | "signs";
export type Kind = "seats" | "signs" | "shelters" | "fixtures";

/** In the order the first page tells them. */
export const COLLECTIONS: {
  id: CollectionId;
  name: string;
  line: string;
  count: number;
  booklet: boolean;
}[] = [
  {
    id: "border",
    name: "Border",
    line: "Shelters, lamps and stands for busy flower beds",
    count: 0,
    booklet: true,
  },
  {
    id: "compost",
    name: "Compost",
    line: "Lodgings and bins for the back of the garden",
    count: 0,
    booklet: false,
  },
  {
    id: "pond",
    name: "Pond",
    line: "Jetties and chairs for whoever comes out of the water",
    count: 0,
    booklet: false,
  },
  { id: "lawn", name: "Lawn", line: "Benches and tables to sit out the mowing on", count: 0, booklet: true },
  { id: "signs", name: "Signs", line: "Directions for visitors who are 8 mm tall", count: 0, booklet: true },
];

export const KINDS: { id: Kind; name: string; shown: string }[] = [
  { id: "signs", name: "Signs", shown: "finger-post" },
  { id: "shelters", name: "Shelters", shown: "bee-shelter" },
  { id: "seats", name: "Seats", shown: "longlegs-bench" },
  { id: "fixtures", name: "Fixtures", shown: "moth-lamp" },
];

export const PAINTS = [
  { id: "bone", name: "Bone U 01", hex: "#e6dfcd" },
  { id: "slate", name: "Wet slate U 16", hex: "#36434a" },
  { id: "soot", name: "Soot U 22", hex: "#2b2b2d" },
  { id: "pollen", name: "Pollen U 03", hex: "#f0b429" },
  { id: "poppy", name: "Poppy U 04", hex: "#e2512f" },
  { id: "puddle", name: "Puddle U 24", hex: "#4c84b3" },
  { id: "moss", name: "Moss U 19", hex: "#6b9a66" },
];
export type PaintId = (typeof PAINTS)[number]["id"];

export type Piece = {
  slug: string;
  name: string;
  collection: CollectionId;
  kind: Kind;
  /** How its card lies in the grid of the catalogue. */
  card: "one" | "wide" | "tall";
  paint: PaintId;
  /** Sizes it comes in, by the visitor it is made for. */
  fits?: string[];
  what: string;
  made: string;
  good: string[];
};

export const PIECES: Piece[] = [
  {
    slug: "map-board",
    name: "Roofed map board",
    collection: "signs",
    kind: "signs",
    card: "one",
    paint: "moss",
    fits: ["S", "M"],
    what: "A map of the garden under a small roof. It shows the pond, the beds and one red dotted line, which is the way the ants already take.",
    made: "Oak lath offcuts, stained walnut. Painted tin roof. Printed panel behind clear lacquer.",
    good: [
      "Readable from 90 mm away",
      "Roof keeps dew off the print",
      "Panel lifts out when the beds change",
    ],
  },
  {
    slug: "dusk-clock",
    name: "Dusk clock",
    collection: "signs",
    kind: "signs",
    card: "tall",
    paint: "soot",
    fits: ["S", "M", "L"],
    what: "A clock for people who start work when the light goes. It has the usual twelve hours, though most of its readers only use four of them.",
    made: "Twin oak posts. Turned tin case, enamelled face.",
    good: [
      "Face on one side, warm back on the other",
      "Hands glow for an hour after sunset",
      "Runs a season on one button cell",
    ],
  },
  {
    slug: "frog-chair",
    name: "Frog chair",
    collection: "pond",
    kind: "seats",
    card: "one",
    paint: "puddle",
    what: "A low chair with wide arms, for sitting very still until something flies past. The slats are set apart so that wet guests dry from both sides.",
    made: "Larch slats, oiled. Folded steel frame, painted.",
    good: ["Seat drains in seconds", "Arms wide enough for a landing", "Stacks four high in winter"],
  },
  {
    slug: "longlegs-bench",
    name: "Longlegs bench",
    collection: "lawn",
    kind: "seats",
    card: "one",
    paint: "poppy",
    fits: ["120", "186"],
    what: "Five slats on three bent legs. It stands above uncut grass and takes a row of beetles, or one snail lying down.",
    made: "Larch slats, oiled. Bent flat steel, painted.",
    good: [
      "Slats swap out one at a time",
      "Three legs share one jig",
      "Stands level on moss",
      "Carries 40 g along its length",
    ],
  },
  {
    slug: "woodlouse-stile",
    name: "Woodlouse stile",
    collection: "compost",
    kind: "fixtures",
    card: "one",
    paint: "poppy",
    what: "Steps up one side of a fallen twig and down the other, with a rail at the top for anyone with fourteen legs and no head for heights.",
    made: "Oak lath, stained walnut. Painted wire rail.",
    good: ["Fits twigs up to 90 mm thick", "Treads wide enough to pass on", "No footings needed"],
  },
  {
    slug: "root-bridge",
    name: "Root bridge",
    collection: "compost",
    kind: "fixtures",
    card: "wide",
    paint: "moss",
    fits: ["180", "266"],
    what: "An arched footbridge for gullies, roots and the gap beside the hose. The deck rises gently, so a load of leaf can be carried over without stopping.",
    made: "Larch deck, oiled. Laminated side beams, painted.",
    good: [
      "Spans 240 mm without a post",
      "Grooved deck grips in the wet",
      "Carries a line of ants both ways",
    ],
  },
  {
    slug: "beetle-hotel",
    name: "Beetle hotel",
    collection: "compost",
    kind: "shelters",
    card: "one",
    paint: "pollen",
    what: "Three floors of cane, drilled logs and bark, open to the south. Rooms are let for the winter and nobody has to check out before March.",
    made: "Walnut-stained oak carcass. Cane, birch rounds and bark. Painted tin roof.",
    good: ["Forty-one single rooms", "Each floor slides out to be cleaned", "Dry down to the ground floor"],
  },
  {
    slug: "pond-lectern",
    name: "Pond lectern",
    collection: "signs",
    kind: "signs",
    card: "one",
    paint: "soot",
    what: "A slanted table for reading about the view while standing in it. Two legs lean back so it stays put when a wagtail lands on the top edge.",
    made: "Oak legs, stained walnut. Folded steel tray. Printed panel.",
    good: [
      "Slanted for readers with eyes on stalks",
      "Rain runs off the front",
      "Panel printed for one garden at a time",
    ],
  },
  {
    slug: "newt-jetty",
    name: "Newt jetty",
    collection: "pond",
    kind: "fixtures",
    card: "wide",
    paint: "pollen",
    fits: ["S", "M"],
    what: "Seventeen boards over the shallow end, with a rail on the deep side. The low side is left open, which is how most visitors arrive.",
    made: "Larch boards, oiled. Oak piles. Painted rails and caps.",
    good: [
      "Joins to a second one end to end",
      "Piles cut to the depth of the pond",
      "Boards can be lifted by hand",
    ],
  },
  {
    slug: "moth-lamp",
    name: "Moth lamp",
    collection: "border",
    kind: "fixtures",
    card: "tall",
    paint: "soot",
    fits: ["S", "M"],
    what: "A street lamp that is meant to be flown around. The hood throws the light down and leaves a dark ring above for coming and going.",
    made: "Turned steel post, painted. Opal glass. Larch cladding at landing height.",
    good: ["Warm light, 1800 K", "Glass stays cool to the wing", "Goes out by itself at two"],
  },
  {
    slug: "leaf-bin",
    name: "Leaf bin",
    collection: "compost",
    kind: "fixtures",
    card: "one",
    paint: "soot",
    what: "A slatted bin with a hood. What goes in at the top comes out at the bottom as soil, roughly by the following spring.",
    made: "Larch slats, oiled. Folded steel drum, hood and bands.",
    good: ["Holds eleven whole leaves", "Hood keeps the blackbirds out", "Base is left open to the ground"],
  },
  {
    slug: "clover-table",
    name: "Clover table",
    collection: "lawn",
    kind: "seats",
    card: "one",
    paint: "puddle",
    what: "A table and two benches in one piece. It seats eight ladybirds, or three and their coats.",
    made: "Larch boards, oiled. Bent flat steel, painted.",
    good: ["Nothing to fold or lose", "Benches low enough to climb", "Boards swap out one at a time"],
  },
  {
    slug: "bee-shelter",
    name: "Bee shelter",
    collection: "border",
    kind: "shelters",
    card: "one",
    paint: "poppy",
    fits: ["150", "210"],
    what: "A roof, a back and a seat beside the flower bed, for showers that were not forecast. Nothing stops here, but it is a good place to wait.",
    made: "Larch cladding and roof, oiled. Painted steel frame.",
    good: [
      "Dry in rain from three sides",
      "Roof slopes away from the queue",
      "Letter on the flag is free to choose",
    ],
  },
  {
    slug: "leap-marker",
    name: "Leap marker",
    collection: "lawn",
    kind: "signs",
    card: "wide",
    paint: "poppy",
    what: "Tells you how far is left, counted in leaps. Pick the number and the animal it is counted for; a frog's fifty is not a flea's.",
    made: "Solid larch wedge, stained walnut. Enamelled plate.",
    good: ["Read from above or head on", "Heavy enough to stay in a gale", "Numbers from 1 to 900"],
  },
  {
    slug: "lifebuoy-post",
    name: "Lifebuoy post",
    collection: "pond",
    kind: "fixtures",
    card: "one",
    paint: "poppy",
    what: "A ring on a post at the edge of the pond. It floats, it throws well with two or more, and it has been used twice.",
    made: "Oak post, stained walnut. Cork ring, painted. Enamelled plates.",
    good: ["Ring weighs less than a leaf", "Reaches 300 mm with the line", "Seen from anywhere on the water"],
  },
  {
    slug: "finger-post",
    name: "Finger post",
    collection: "signs",
    kind: "signs",
    card: "tall",
    paint: "poppy",
    fits: ["2", "3", "5"],
    what: "Three arms on one post, with distances in whatever your visitors use. Arms turn, so it can follow a path that moves.",
    made: "Oak post, stained walnut. Enamelled arms.",
    good: ["Arms set by hand, held by one screw", "Lettered on both sides", "Up to five arms"],
  },
  {
    slug: "cricket-stand",
    name: "Cricket stand",
    collection: "lawn",
    kind: "seats",
    card: "one",
    paint: "moss",
    fits: ["3", "5"],
    what: "Three rows of seats for summer evenings. The players sit in the stand and the audience lies in the grass, so it faces the wrong way on purpose.",
    made: "Larch boards, oiled. Welded steel frame, painted.",
    good: [
      "Boards ring true in dry weather",
      "Every row sees over the last",
      "Bolts to a second one side by side",
    ],
  },
  {
    slug: "dew-fountain",
    name: "Dew fountain",
    collection: "lawn",
    kind: "fixtures",
    card: "one",
    paint: "soot",
    what: "One drop at a time, at drinking height. The basin catches what is missed and lets it into the grass.",
    made: "Folded steel post, painted. Larch cladding. Spun steel basin.",
    good: ["Fills itself before sunrise", "Basin low enough for beetles", "No pipe, no pump"],
  },
  {
    slug: "reed-screen",
    name: "Reed screen",
    collection: "pond",
    kind: "shelters",
    card: "one",
    paint: "moss",
    what: "Uprights on two sides of a rail, set so that you see through it only when you walk past. Good for changing skins behind.",
    made: "Larch laths, oiled. Painted steel posts and rails.",
    good: ["Lets the wind through", "Joins at any angle", "Laths can be left to go silver"],
  },
  {
    slug: "bud-planter",
    name: "Bud planter",
    collection: "border",
    kind: "fixtures",
    card: "one",
    paint: "soot",
    what: "A box for one good clump. At this height three tulips make a wood, and someone will move in by June.",
    made: "Larch boards, oiled. Steel corner posts, painted.",
    good: ["Drains through the floor", "Feet keep it off the soil", "Boards slide out for repotting"],
  },
  {
    slug: "butterfly-rack",
    name: "Butterfly rack",
    collection: "border",
    kind: "fixtures",
    card: "one",
    paint: "pollen",
    what: "Six pegs round a post, for wings that need airing after rain. Pegs climb in a spiral so nobody hangs over anybody.",
    made: "Oak post, stained walnut. Painted steel foot and pegs.",
    good: ["Pegs end in a round knob", "Heavy foot, no fixing", "Turns with the sun by hand"],
  },
];
for (const c of COLLECTIONS) c.count = PIECES.filter((p) => p.collection === c.id).length;

export const collectionOf = (id: CollectionId) => COLLECTIONS.find((c) => c.id === id)!;
export const paintOf = (id: PaintId) => PAINTS.find((p) => p.id === id)!;
/** Width, depth and height in mm, measured from the model (scripts/blender/drawings.py). */
export const sizeOf = (slug: string) => (sizes as Record<string, number[]>)[slug];
export const pieceOf = (slug: string) => PIECES.find((p) => p.slug === slug);
