// Every word of the edition that is more than a label. The search in the header looks through `updates`.

export type Update = { name: string; text: string };
export type Chapter = {
  id: string;
  name: string;
  numeral: string;
  cap: string;
  statement: string;
  updates: Update[];
};

export const CHAPTERS: Chapter[] = [
  {
    id: "candle",
    name: "Candle",
    numeral: "I",
    cap: "O",
    statement: "ne flame, one setting, four centuries of steady use. We have added a second setting.",
    updates: [
      {
        name: "Burn forecast",
        text: "The candle tells you when the evening will end. So far it has been right.",
      },
      {
        name: "Eleven ways out",
        text: "Every known method of putting out a candle, tested and in one place.",
      },
      { name: "Reading radius", text: "See how much of the page the light will reach before you sit down." },
      { name: "Second setting", text: "Brighter. The first setting is still called Bright." },
      { name: "Drip memory", text: "Wax remembers the shape of last night's draught." },
      { name: "Quieter wick", text: "Crackling is down by half. The other half was requested." },
      { name: "Saucer alignment", text: "The saucer now sits under the candle, not near it." },
      { name: "Shadow quality", text: "Shadows on the far wall keep their edges for longer." },
      { name: "Moth policy", text: "Moths are warned once, politely, in writing." },
      { name: "Green cable", text: "It charges the candle. Nobody remembers plugging it in." },
    ],
  },
  {
    id: "fruit",
    name: "Fruit",
    numeral: "II",
    cap: "R",
    statement: "ipe from Tuesday noon until late on Thursday. The bowl now sends one reminder.",
    updates: [
      { name: "Ripeness window", text: "Pick a day and see what the pear thinks of it." },
      { name: "Bruise history", text: "Who pressed it, where, and whether they were asked to." },
      {
        name: "Tennis ball",
        text: "It has passed every audit since it was added. Nobody wants to reopen this.",
      },
      { name: "Grape counts", text: "A bunch reports how many are left, not how many you took." },
      { name: "Fly removal", text: "The painted fly can be brushed away. It comes back after varnishing." },
      { name: "Loaf support", text: "Bread is allowed in the bowl's pictures, though not in the bowl." },
      { name: "Peel spirals", text: "A lemon peel holds its curl over the edge of any table." },
      { name: "Wasp hours", text: "Wasps are limited to August afternoons." },
      { name: "Stem direction", text: "All stems lean towards the window. This used to be random." },
      { name: "Cheaper pomegranates", text: "Same seeds, fewer meanings." },
    ],
  },
  {
    id: "glass",
    name: "Glass",
    numeral: "III",
    cap: "H",
    statement: "alf full and half empty were filed as two faults. They are now one preference.",
    updates: [
      { name: "Half and half", text: "Show half of your guests a full glass and the rest an empty one." },
      { name: "Toasts in order", text: "Speeches wait their turn, and the short ones go first." },
      { name: "Window reflections", text: "The glass shows a window whether or not the room has one." },
      { name: "Stem grip", text: "Hold it by the stem. The glass will mention it only once." },
      { name: "Refill threshold", text: "The jug leans in at one third. You can set this lower." },
      { name: "Ring protection", text: "Rings on the tablecloth fade by breakfast." },
      { name: "Clink tuning", text: "Every glass on a table now sounds the same note." },
      { name: "Loop straw", text: "Adds a hand's length to every sip, and one laugh per glass." },
      { name: "Vintage labels", text: "Years before 1600 are written out in full." },
      { name: "Lower meniscus", text: "By one millimetre, after a long discussion." },
    ],
  },
  {
    id: "watch",
    name: "Watch",
    numeral: "IV",
    cap: "I",
    statement:
      "t has shown the same time since it was painted, and it is right twice a day. The green one is always right.",
    updates: [
      { name: "Open case", text: "Scroll to take the movement apart. Scroll back to be forgiven." },
      { name: "A watch that runs", text: "The plastic one on the table shows the time where you are." },
      { name: "Longer chain", text: "Enough to hang over the edge of the table and catch the light." },
      { name: "Key storage", text: "The winding key is kept where you will look for it second." },
      { name: "Louder silence", text: "Between two ticks there is now a clearly marked pause." },
      { name: "Hour markers", text: "Roman, with four strokes for four. We know, and it stays." },
      { name: "Shock rating", text: "Survives a fall from the table, as long as it is a painted fall." },
      { name: "Leap seconds", text: "Collected in a drawer until there are enough for a minute." },
    ],
  },
  {
    id: "flowers",
    name: "Flowers",
    numeral: "V",
    cap: "C",
    statement: "ut on Monday, painted by Friday. Wilting has been moved to a time when nobody is looking.",
    updates: [
      { name: "All seasons at once", text: "Tulips, roses and asters can share a vase, whatever the month." },
      { name: "Pinwheel", text: "Counts as a flower if you do not water it." },
      { name: "Fallen petals", text: "Two per arrangement, placed by hand. A third looks careless." },
      { name: "Water level", text: "The vase admits how long it has been." },
      { name: "Hidden snail", text: "There is one in every bouquet. We will not say where." },
      { name: "Stem lengths", text: "Stems end inside the vase, which was not always the case." },
      { name: "Scent placeholder", text: "Until paint can smell, imagine something here." },
      { name: "Dew", text: "Drops are painted last and dry first." },
    ],
  },
  {
    id: "skull",
    name: "Skull",
    numeral: "VI",
    cap: "R",
    statement: "emember that you will die. This reminder can now be set to weekly.",
    updates: [
      { name: "Headphones", text: "It would rather not hear about it either." },
      { name: "Softer grin", text: "The expression has been reviewed and is now considered neutral." },
      { name: "Hourglass export", text: "Take your remaining sand with you as a plain text file." },
      { name: "Extinguished wick", text: "Smoke now rises for as long as you look at it." },
      { name: "Better jaw", text: "Attached. It used to be a separate download." },
      { name: "Dark mode", text: "It has always been on." },
    ],
  },
];

export const COUNT = CHAPTERS.reduce((n, c) => n + c.updates.length, 0);

export const WAYS_OUT: Update[] = [
  { name: "pinch", text: "Two fingers, licked. Quick, a little proud, and it leaves a mark on one of you." },
  { name: "blow", text: "Works across a table. Also works on the salt." },
  { name: "snuffer", text: "A small hat on a stick. No smoke, no wax, no drama." },
  { name: "wait", text: "The oldest method, and the only one with a perfect record." },
  { name: "wish", text: "Same as blowing, once a year, with people singing at you." },
  { name: "jar", text: "Lower it slowly and watch the flame think about it." },
  {
    name: "draught",
    text: "Somebody opens a door in another room. Not recommended before the end of a chapter.",
  },
  { name: "sneeze", text: "Unplanned. Say sorry to the candle." },
  { name: "dip", text: "Bend the wick into the wax and stand it up again. It lights better tomorrow." },
  { name: "spoon", text: "The back of it, held for three seconds. Then find another spoon." },
  { name: "wave", text: "A flat hand and a confident face. Practise when you are alone." },
];

export const TOASTS = [
  { to: "the host", by: "from the left of the table", state: "Now" },
  { to: "absent friends", by: "said standing", state: "Next" },
  { to: "whoever washed these", by: "whispered", state: "Waiting" },
  { to: "the wallpaper", by: "from the end by the wall", state: "Waiting" },
  { to: "the weather, finally", by: "said sitting", state: "Waiting" },
  { to: "one more, then home", by: "third time tonight", state: "Held" },
  { to: "the painter", by: "said without moving", state: "Waiting" },
  { to: "Thursday", by: "nobody asked", state: "Held" },
];

export const PAST = [
  { season: "Winter '26", name: "The Still Life Edition", here: true },
  { season: "Summer '26", name: "The Open Window Edition" },
  { season: "Winter '25", name: "The Long Corridor Edition" },
  { season: "Summer '25", name: "The Unfinished Edition" },
];
