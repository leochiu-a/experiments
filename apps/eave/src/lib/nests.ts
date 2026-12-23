// The twenty-five nests of the house. Invented, like the house.

export type NestType = "rafter" | "ledge" | "lintel";

export type Nest = {
  no: number;
  type: NestType;
  wall: string;
  row: number;
  /** How many chicks it holds. */
  chicks: number;
  /** Across the rim, in centimetres. */
  width: number;
  /** Depth of the cup, in centimetres. */
  depth: number;
  /** Above the floor, in metres. */
  height: number;
  /** Year the first mud went on. */
  since: number;
  lining: string;
};

export const TYPES: Record<
  NestType,
  { name: string; plural: string; short: string; text: string; benefits: string[] }
> = {
  rafter: {
    name: "Rafter nest",
    plural: "Rafter nests",
    short: "Between two beams, out of the rain, with company on both sides.",
    text: "A cup set against the wall between two beams. Dry in any wind, warm by nine in the morning, and close enough to the neighbours to hear what they are having.",
    benefits: ["Beams on both sides", "Company within a wing's length", "First sun of the house"],
  },
  ledge: {
    name: "Ledge nest",
    plural: "Ledge nests",
    short: "On a stone shelf in its own arch: the quiet choice, for a pair that likes a view.",
    text: "An open cup on a stone shelf, with an arch around it and nobody next door. The shelf leaves room for five to stand in a row on the day before they fly.",
    benefits: ["An arch of its own", "A shelf to practise on", "Bougainvillea within reach"],
  },
  lintel: {
    name: "Lintel nest",
    plural: "Lintel nests",
    short: "Over the big door, where everything that happens in the house happens first.",
    text: "Three cups under the oldest beam, above a door that has not been shut in spring since the house was built. People walk underneath all day. They look up, then they duck.",
    benefits: ["A door that stays open", "The wire right outside", "Lamp left on until dark"],
  },
};

// [no, type, wall, row, chicks, width, depth, height, since, lining]
type Row = [number, NestType, string, number, number, number, number, number, number, string];
const ROWS: Row[] = [
  [101, "rafter", "South wall", 1, 4, 13, 7, 3.1, 1987, "Feathers"],
  [102, "rafter", "South wall", 1, 5, 15, 8, 3.1, 1987, "Feathers, one ribbon"],
  [103, "rafter", "South wall", 1, 4, 13, 7, 3.1, 1991, "Horsehair"],
  [104, "ledge", "South wall", 1, 5, 17, 9, 2.8, 1994, "Feathers"],
  [105, "rafter", "South wall", 1, 3, 11, 6, 3.1, 2002, "Dry grass"],
  [106, "lintel", "Big door", 1, 5, 16, 8, 2.6, 1979, "Feathers, a bus ticket"],
  [107, "lintel", "Big door", 1, 4, 14, 8, 2.6, 1979, "Horsehair"],
  [108, "lintel", "Big door", 1, 5, 16, 9, 2.6, 1983, "Feathers"],
  [201, "rafter", "Terrace", 2, 4, 14, 7, 5.9, 1998, "Dry grass"],
  [202, "rafter", "Terrace", 2, 4, 14, 7, 5.9, 1998, "Feathers"],
  [203, "rafter", "Terrace", 2, 5, 15, 8, 5.9, 2004, "Feathers"],
  [204, "ledge", "Terrace", 2, 4, 15, 8, 5.4, 2006, "Petals, briefly"],
  [205, "ledge", "Terrace", 2, 5, 18, 9, 5.4, 2006, "Feathers"],
  [206, "rafter", "Terrace", 2, 3, 12, 6, 5.9, 2015, "Dry grass"],
  [207, "rafter", "Terrace", 2, 4, 13, 7, 5.9, 2015, "Half a sock"],
  [208, "lintel", "Garden door", 1, 4, 14, 7, 2.5, 1990, "Horsehair"],
  [209, "lintel", "Garden door", 1, 5, 15, 8, 2.5, 1990, "Feathers"],
  [301, "ledge", "Courtyard", 1, 5, 19, 10, 3.4, 1985, "Feathers, a feather boa"],
  [302, "ledge", "Courtyard", 1, 4, 16, 8, 3.4, 1988, "Dry grass"],
  [303, "rafter", "Courtyard", 2, 4, 13, 7, 5.2, 1999, "Feathers"],
  [304, "rafter", "Courtyard", 2, 5, 15, 8, 5.2, 1999, "Feathers"],
  [305, "rafter", "Courtyard", 2, 3, 11, 6, 5.2, 2011, "Moss"],
  [306, "ledge", "Courtyard", 2, 4, 15, 8, 4.9, 2011, "Dry grass"],
  [401, "lintel", "Bell tower", 3, 3, 12, 6, 8.7, 2018, "Feathers"],
  [402, "ledge", "Bell tower", 3, 4, 16, 8, 8.4, 2018, "Wind, mostly"],
];

export const NESTS: Nest[] = ROWS.map(
  ([no, type, wall, row, chicks, width, depth, height, since, lining]) => ({
    no,
    type,
    wall,
    row,
    chicks,
    width,
    depth,
    height,
    since,
    lining,
  }),
);

/** Four of the same type, nearest in size first. */
export const similarTo = (nest: Nest) =>
  NESTS.filter((other) => other.no !== nest.no && other.type === nest.type)
    .sort((a, b) => Math.abs(a.width - nest.width) - Math.abs(b.width - nest.width) || a.no - b.no)
    .slice(0, 4);
