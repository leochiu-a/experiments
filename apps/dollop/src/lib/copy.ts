// Every word of the site. The club, its members, its mountains and its huts are invented.

export type Vessel = "boat-top" | "pod-top" | "wafer-top";
export type Peak = {
  path: "/gravy/" | "/greens/" | "/pudding/";
  name: string;
  title: string;
  picture: string;
  claim: string;
  short: string;
  opening: string;
  lead: string;
  more: string;
  vessel: Vessel;
  vesselAlt: string;
  /** What the sea at its foot is made of. */
  deep: [number, number, number];
  shine: [number, number, number];
  ink: "light" | "dark";
  points: { title: string; text: string }[];
  saying: string;
  after: string;
  log: { title: string; notes: string[] };
};

export const HOME = { path: "/" as const, name: "Dollop" };

export const PEAKS: Peak[] = [
  {
    path: "/gravy/",
    name: "Gravy",
    title: "Mount Gravy",
    picture: "gravy",
    claim: "Still active. Goes off whenever somebody passes the jug.",
    short: "The only volcano on the plate.",
    opening: "It rumbles, it tips, and then it is everywhere.",
    lead: "The crater fills at ten past one. From then on the south face is out of bounds and the south face is where the good view is.",
    more: "Old hands wait for the skin to form. Once it wrinkles when you blow on it, it will carry a climber of one centimetre, provided they keep walking and think of something light.",
    vessel: "boat-top",
    vesselAlt: "A white gravy boat seen from above, with a toothpick for a mast",
    deep: [0.2, 0.085, 0.035],
    shine: [0.96, 0.74, 0.5],
    ink: "light",
    points: [
      {
        title: "Cross early",
        text: "Before the second pouring the lake is ankle deep. After it, you will want the boat, and the boat will want a deposit of one pea.",
      },
      {
        title: "Mind the lumps",
        text: "They look like stepping stones. Two of them are. The club keeps a list of the others, and of who found them.",
      },
      {
        title: "Follow the drips",
        text: "Every run leads down to the mash by the shortest way. So will you, if you sit on a tray.",
      },
    ],
    saying: "Nobody has ever fallen in twice, because nobody has ever got all of it off the first time.",
    after:
      "Boots worn on Mount Gravy are not worn anywhere else. They stand in a row behind Rim Hut, and on warm days they can be found from quite a distance.",
    log: {
      title: "From the boat's log",
      notes: [
        "Left the lip at a quarter past one with a crew of four. Thick weather. Rowed towards the smell of onions.",
        "Struck a carrot. No damage to the boat. The carrot has been written to.",
      ],
    },
  },
  {
    path: "/greens/",
    name: "Greens",
    title: "The Greens",
    picture: "greens",
    claim: "Eleven hundred peas, and not one of them holds still.",
    short: "The mountain that rolls away under you.",
    opening: "For every pea you climb, you slide down two.",
    lead: "It is the hill that everybody promises to do first and leaves until last. There is a wood of broccoli halfway up, and the shade in it is excellent.",
    more: "The way up is to go sideways. Choose a pea, be polite to it, shift your weight, choose the next one. A steady party reaches the trees in ten minutes; an unsteady one reaches the carpet.",
    vessel: "pod-top",
    vesselAlt: "An open pea pod seen from above, with eight peas in it and two matches for oars",
    deep: [0.13, 0.235, 0.075],
    shine: [0.86, 0.95, 0.62],
    ink: "light",
    points: [
      {
        title: "Camp in the trees",
        text: "The wood takes two napkin tents. Tie them to a stalk, and do not nibble the stalk you are tied to.",
      },
      {
        title: "No whistling",
        text: "One loose pea takes the next one with it. The great roll of a certain Sunday began with somebody humming.",
      },
      {
        title: "Row the soup",
        text: "What gets squashed at the bottom makes a lake. Eight peas to a pod, two matches to row with.",
      },
    ],
    saying:
      "They say you may not leave the table before you have climbed it. We have looked, and it is not in the rules.",
    after:
      "The club counts the peas on the way up and once more on the way down. The numbers have never agreed, and by now we would be a little sorry if they did.",
    log: {
      title: "From the pod's log",
      notes: [
        "Calm. The third pea from the front would like to swap places with the fifth. Refused; it would never end.",
        "Butter sighted off the bow. All hands to look at it.",
      ],
    },
  },
  {
    path: "/pudding/",
    name: "Pudding",
    title: "Pudding",
    picture: "pudding",
    claim: "Comes last, stands highest, and there is always room for it.",
    short: "One path, round and round, with a cherry at the end.",
    opening: "You cannot lose your way on it. You can only lose your boots.",
    lead: "The path winds up in four and a half turns, each a little narrower. The surface takes a print beautifully, so everybody behind you can see where you stopped to taste.",
    more: "The summit is a cherry and the cherry is polished. The last pitch is done by the stalk: one climber goes up, holds on, and describes the view to the others.",
    vessel: "wafer-top",
    vesselAlt: "A shortbread raft seen from above, carrying three cherries",
    deep: [0.98, 0.82, 0.5],
    shine: [1, 0.97, 0.84],
    ink: "dark",
    points: [
      {
        title: "Come hungry",
        text: "Packs are left at the bottom. What you will need is underfoot, and what you cannot carry you may finish where you stand.",
      },
      {
        title: "Beware of spoons",
        text: "They come from above and without a sound. If the light goes, step to the left and keep your arms in.",
      },
      {
        title: "Drift on custard",
        text: "The raft is shortbread and holds for about a quarter of an hour. Steer with a cherry stalk. Eat it only once you can see land.",
      },
    ],
    saying: "A mountain should be a little too much. This one always has been.",
    after:
      "It is gone by two o'clock, every time. The club keeps one photograph and a spoon with a dent in it, and climbs it again next week.",
    log: {
      title: "From the raft's log",
      notes: [
        "The left corner has gone soft. We have moved the cherries to the right corner, and our meals to the left.",
        "Land, or a very large raisin. Going to look.",
      ],
    },
  },
];

export const PLACES = [
  { name: "Outer Leaf", lon: 6, lat: 34 },
  { name: "Buttermelt", lon: 30, lat: 22 },
  { name: "Fork Landing", lon: 48, lat: 46 },
  { name: "The Crease", lon: 66, lat: 27 },
  { name: "Little Peppercorn", lon: 88, lat: 44 },
  { name: "Stalk End", lon: 108, lat: 24 },
];

export const RULES = [
  "Take turns. The one with the flag goes last and gets the photograph.",
  "Whoever knocks the salt over says so, and then helps to climb it.",
  "Never stand between a fork and a potato.",
  "What you dig up, you finish.",
  "Nobody is left on the plate. We count at the rim, out loud, twice.",
  "If a shadow falls over the range, it is a hand. Lie flat and think of parsley.",
];

export type Icon = "flag" | "rope" | "tent" | "pepper" | "crumb" | "cup" | "steam" | "fork" | "clock";
export const KIT: { name: string; text: string; things: { icon: Icon; name: string }[] }[] = [
  {
    name: "Gear",
    text: "Everything has to fit in half a walnut shell, which is also the rucksack.",
    things: [
      { icon: "rope", name: "Spaghetti, one length" },
      { icon: "flag", name: "Cocktail stick and flag" },
      { icon: "tent", name: "Paper napkin" },
    ],
  },
  {
    name: "Food",
    text: "People do ask why. It is a long way to the top, and one gets tired of mash.",
    things: [
      { icon: "crumb", name: "A crumb of something else" },
      { icon: "cup", name: "A thimble of tea" },
      { icon: "pepper", name: "Peppercorn, to share" },
    ],
  },
  {
    name: "Weather",
    text: "Forty minutes from hot to cold. In that time you get all of it.",
    things: [
      { icon: "steam", name: "Steam until twenty past" },
      { icon: "clock", name: "Skin at half past" },
      { icon: "fork", name: "Forks at any time" },
    ],
  },
];

export const PHOTOS = [
  {
    picture: "photo-flag",
    alt: "A red paper flag on a pat of butter, on the top of a mountain of mashed potato with butter running down it",
    title: "Butter ledge",
    text: "The ledge is two steps wide and moving. The flag was planted, admired, and seen a minute later at the bottom.",
  },
  {
    picture: "photo-camp",
    alt: "Two striped napkin tents and a yellow flag on a slope of peas, between broccoli trees",
    title: "Camp in the broccoli",
    text: "A quiet night, apart from the peas. Both tents had been put up on the same one.",
  },
  {
    picture: "photo-fork",
    alt: "A blue paper flag on the third turn of a tower of whipped cream with a cherry on top",
    title: "Third turn, Pudding",
    text: "The flag marks where the party sat down to discuss the route and was not hungry afterwards.",
  },
];

export const HUTS = [
  {
    name: "Rim Hut",
    place: ["North edge of the plate,", "behind the salt"],
    open: "Open until the washing up",
  },
  {
    name: "Napkin House",
    place: ["Second fold on the left,", "mind the ring"],
    open: "Bring your own pillow",
  },
  {
    name: "Under the Lid",
    place: ["Warm, dark, no view,", "smells of leeks"],
    open: "Knock from the inside",
  },
];
