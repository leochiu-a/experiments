/** The island in numbers. One unit is about half a metre; x runs right, z towards the reader. */
export const WORLD = 200;

export type PlaceId = "gate" | "board" | "notes" | "skittles" | "dairy" | "churns";
type Place = {
  id: PlaceId;
  name: string;
  /** Where the float is set down when the place is picked on the map, and which way it faces. */
  at: [x: number, z: number];
  heading: number;
  /** One line for the map and the paper page. */
  line: string;
};

export const PLACES: Place[] = [
  {
    id: "gate",
    name: "The gate",
    at: [0, 0],
    heading: 0.5,
    line: "Where the float is kept, with its name out front. The letters are not nailed down.",
  },
  {
    id: "board",
    name: "Noticeboard",
    at: [31, -3],
    heading: 2.6,
    line: "Eight other experiments, pinned up out of the rain.",
  },
  {
    id: "notes",
    name: "Notes Lane",
    at: [17, 13],
    heading: 1.5,
    line: "Seven notes left out for whoever brings the milk.",
  },
  {
    id: "skittles",
    name: "Skittles",
    at: [-27, 46],
    heading: 1.57,
    line: "Ten bottles at one end, a waxed cheese at the other.",
  },
  {
    id: "dairy",
    name: "The dairy",
    at: [-35, -7],
    heading: 3.0,
    line: "The round starts here: six doorsteps before the sun is up.",
  },
  {
    id: "churns",
    name: "Churn yard",
    at: [40, 40],
    heading: 0,
    line: "Cream that was left standing. Do not touch it. It goes off.",
  },
];

/** What people left under the empties. Kept short: each is read from a moving float. */
export const NOTES: string[] = [
  "Two pints please. The cat is lying about breakfast.",
  "None today. We are away. Do not tell the hens.",
  "You whistle at five, and flat. Try it in G.",
  "One pint, one apology for Tuesday.",
  "The door sticks. So does the dog. Leave it by the wall.",
  "Is this still the right island?",
  "Nothing needed. I only like hearing you go past.",
];

/** The road of the round, a closed curve that starts and ends at the dairy. */
export const LOOP: [number, number][] = [
  [-36, -4],
  [-62, -7],
  [-78, -28],
  [-71, -56],
  [-44, -69],
  [-16, -59],
  [6, -67],
  [30, -67],
  [47, -56],
  [40, -41],
  [18, -36],
  [-2, -31],
  [-16, -18],
];
export const ROAD_HALF = 4.6;

/** Doorsteps, as shares of the way round. */
export const STEPS = [0.13, 0.28, 0.43, 0.57, 0.71, 0.86];
export const SUNRISE = 60;
